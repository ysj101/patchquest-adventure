// ミッション一覧（spec §10）。「PatchQuest の紹介と次の一歩 → 難易度順の課題の表」を置く。
// 習熟度と実績は記録ページ（records.ts）、進捗の書き出し・読み込み・削除は設定にある。
// XP・復習・週間目標の保存値は残すが、このページには出さない。
import type { AttemptRecord } from '../contract';
import { sealStates } from '../progress/stages';
import { seals, settingsButton } from './components';
import { missionTable, nextEntry, resumeTarget, type MissionEntry } from './mission-table';
import type { MasterySummary } from '../progress/mastery';
import { h } from './dom';
import { storageWarningBanner } from './progress-feedback';
import { homeCategories, showQuestList } from './home-categories';

export interface MissionListActions {
  openSettings(): void;
  start(packId: string): void;
  resume(record: AttemptRecord): void;
}

/** トップの紹介。脆弱性の名前は表の各行が示すので、ここでは列挙しない */
const HOME_INTRO = {
  catchphrase: 'セキュリティホールを自分で体験して、なおしてみよう。',
  steps: ['体験する', '直す', 'テストで確かめる'],
} as const;

function recommendation(entries: MissionEntry[]): MissionEntry | undefined {
  const tutorial = entries.find((entry) => entry.pack.manifest.kind === 'tutorial');
  if (tutorial && !tutorial.latest?.badges.understanding.achieved) return tutorial;
  return nextEntry(entries);
}

function recommendationAction(entry: MissionEntry, actions: MissionListActions): { label: string; run: () => void } {
  const { manifest } = entry.pack;
  const start = () => actions.start(manifest.id);
  if (manifest.kind === 'tutorial') return { label: `まずは練習（${manifest.estimatedMinutes} 分）`, run: start };
  const record = resumeTarget(entry);
  if (record) return { label: `続きから：${manifest.vulnerability?.name ?? manifest.title}`, run: () => actions.resume(record) };
  return { label: '挑戦する', run: start };
}

function nextCard(entry: MissionEntry | undefined, actions: MissionListActions, table: HTMLElement | null): HTMLElement {
  const fallback = table ? { label: '課題を選ぶ', run: () => showQuestList(table) } : { label: '設定を開く', run: () => actions.openSettings() };
  const action = entry ? recommendationAction(entry, actions) : fallback;
  const title = entry?.pack.manifest.title ?? '課題の一覧';
  return h('section', { class: 'next-card', 'aria-labelledby': 'next-card-title' },
    h('p', { class: 'eyebrow' }, '次のクエスト'),
    h('h2', { id: 'next-card-title' }, h('img', { src: './assets/adventure/icons/map.svg', alt: '' }), title),
    entry ? seals(sealStates(entry.latest, true), 'small') : null,
    h('button', { type: 'button', class: 'button button-primary button-big', on: { click: action.run } },
      h('img', { src: './assets/adventure/icons/play.svg', alt: '' }), action.label),
  );
}

function hero(entries: MissionEntry[], actions: MissionListActions, table: HTMLElement | null): HTMLElement {
  return h(
    'header',
    { class: 'hero' },
    h(
      'div',
      { class: 'hero-text' },
      h('h1', { id: 'hero-title', tabIndex: -1, 'aria-label': 'PatchQuest' }, 'ゲームで学ぶ', h('br', {}), 'セキュリティ'),
      h('p', { class: 'hero-catch' }, HOME_INTRO.catchphrase),
      h('ol', { class: 'hero-steps', 'aria-label': '練習の流れ' }, ...HOME_INTRO.steps.map((step) => h('li', {}, step))),
      h('img', { class: 'hero-explorer', src: './assets/adventure/characters/explorer-idle.png', alt: '' }),
    ),
    nextCard(recommendation(entries), actions, table),
    table ? homeCategories(entries, table) : null,
  );
}

export interface MissionListOptions {
  /** 分類ごとの習熟度。完了した課題の行に 1 行添える */
  mastery: MasterySummary;
  /** 保存できない理由。あれば先頭に出す */
  storageWarning: string | null;
}

export function missionList(entries: MissionEntry[], actions: MissionListActions, { mastery, storageWarning }: MissionListOptions): HTMLElement {
  const table = missionTable(entries, actions, mastery);
  return h(
    'div',
    { class: 'mission-list', 'data-anchor': 'mission-list' },
    hero(entries, actions, table),
    storageWarning ? storageWarningBanner(storageWarning, () => actions.openSettings()) : null,
    table,
    h('div', { class: 'actions' }, settingsButton(() => actions.openSettings())),
    entries.length === 0 ? h('p', { class: 'empty' }, '同梱されている課題はありません。') : null,
  );
}
