import type { AttemptRecord } from '../contract';
import { sealStates } from '../progress/stages';
import { seals } from './components';
import { h } from './dom';
import type { NextMission } from './next-missions';

export interface QuestClearActions {
  showList(): void;
  openMission(id: string): void;
}

export function questClear(attempt: AttemptRecord, next: NextMission | undefined, actions: QuestClearActions): HTMLElement {
  return h('section', { class: 'quest-clear', 'aria-labelledby': 'quest-clear-title' },
    h('img', { class: 'clear-chest', alt: '', src: './assets/adventure/objects/chest-open.svg' }),
    h('img', { class: 'clear-explorer', alt: '', src: './assets/adventure/characters/explorer-celebrate.png' }),
    h('h3', { id: 'quest-clear-title', tabIndex: -1 }, 'クエストクリア！'),
    seals(sealStates(attempt, true)),
    h('div', { class: 'actions' },
      h('button', { type: 'button', class: 'button', on: { click: () => actions.showList() } }, '課題一覧へ'),
      next ? h('button', { type: 'button', class: 'button button-primary', on: { click: () => actions.openMission(next.id) } }, `次へ：${next.title}`) : null,
    ),
  );
}
