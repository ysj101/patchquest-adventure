import { h } from './dom';
import type { MissionEntry } from './mission-table';

interface HeaderActions {
  showList: () => void;
  showRecords: () => void;
  openSettings: () => void;
}

export function siteHeader(actions: HeaderActions) {
  const count = h('span', { class: 'quest-count', hidden: true });
  const element = h('header', { class: 'site-header' },
    h('button', {
      type: 'button', class: 'brand', 'aria-label': 'PatchQuest（課題一覧へ戻る）', on: { click: actions.showList },
    }, h('img', { class: 'brand-mark', src: './assets/adventure/objects/flag.svg', alt: '' }), 'PatchQuest'),
    h('nav', { class: 'site-actions', 'aria-label': 'サイト' },
      count,
      h('button', { type: 'button', class: 'button button-quiet', on: { click: actions.showList } }, '課題'),
      h('button', { type: 'button', class: 'button button-quiet', 'aria-label': '学習の記録', on: { click: actions.showRecords } }, '記録'),
      h('button', { type: 'button', class: 'button site-settings', 'aria-label': '設定を開く', on: { click: actions.openSettings } },
        h('img', { src: './assets/adventure/icons/user.svg', alt: '' }),
      ),
    ),
  );
  return { element, updateCount: (entries: readonly MissionEntry[]) => {
    const quests = entries.filter(({ pack }) => pack.manifest.kind !== 'tutorial');
    count.hidden = quests.length === 0;
    count.textContent = `達成 ${quests.filter((entry) => entry.completed).length} / ${quests.length}`;
  } };
}
