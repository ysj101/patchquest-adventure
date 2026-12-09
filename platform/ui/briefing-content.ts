import type { StoryDef } from '../contract';
import { requesterVoice } from './characters';
import { h } from './dom';

const WORKFLOW = [
  { label: '見つける', icon: 'search' },
  { label: '直す', icon: 'wrench' },
  { label: '確かめる', icon: 'check' },
];

export function briefingContent(story: StoryDef, launch: HTMLElement): HTMLElement[] {
  const art = h('div', { class: 'briefing-art', 'aria-hidden': true },
    h('img', { class: 'briefing-chest', src: './assets/adventure/objects/chest-closed.svg', alt: '' }),
    h('img', { class: 'briefing-explorer', src: './assets/adventure/characters/explorer-idle.png', alt: '' }),
  );
  const incident = story.requester
    ? requesterVoice({ ...story.requester, text: story.incident }, 'incident')
    : h('p', { class: 'incident' }, story.incident);
  const details = h('details', { class: 'briefing-details' },
    h('summary', {}, '依頼の詳細'),
    h('h3', {}, '保護する対象'),
    h('ul', {}, ...story.protectedAssets.map((asset) => h('li', {}, asset))),
    h('h3', {}, 'ふだんの使い方'),
    h('ul', {}, ...story.normalUse.map((use) => h('li', {}, use))),
  );
  const workflow = h('ol', { class: 'briefing-flow', 'aria-label': 'クエストの流れ' }, ...WORKFLOW.map(({ label, icon }) =>
    h('li', {}, h('img', { src: `./assets/adventure/icons/${icon}.svg`, alt: '' }), label),
  ));
  return [art, h('div', { class: 'briefing-copy' },
    h('h2', { id: 'briefing-title', class: 'eyebrow' }, 'SECURITY ALERT'),
    h('h3', {}, '依頼'),
    h('p', { class: 'briefing-goal' }, story.goal),
    incident,
    details,
    workflow,
    launch,
  )];
}
