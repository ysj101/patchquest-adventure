import { art, button, icon, progress, questLandscape } from './adventure-art';
import { availableQuests, questKey, recommend, type Journey, type Quest } from './adventure-model';
import { h } from './dom';

function destinationCards(journey: Journey, pick: (quest: Quest) => void): HTMLElement {
  return h('nav', { id: 'destinations', class: 'game-destinations', 'aria-label': '冒険の地点' }, ...availableQuests(journey).map((quest) => {
    const { place } = quest;
    const cleared = journey.cleared.includes(questKey(quest));
    return h('button', {
      type: 'button', class: 'game-destination', 'data-tone': place.tone,
      on: { click: () => pick(quest) },
    },
    h('span', { class: 'game-tile' }, cleared ? art('objects/chest-open.svg') : icon(place.icon)),
    h('span', {}, place.location, cleared ? h('span', { class: 'visually-hidden' }, '（クリア済み）') : null),
    icon('chevron-right'));
  }));
}

export function world(journey: Journey, pick: (quest: Quest) => void): HTMLElement {
  const next = recommend(journey);
  const locations = availableQuests(journey);
  const completed = locations.filter((quest) => journey.cleared.includes(questKey(quest))).length;
  const destinations = destinationCards(journey, pick);
  const startLabel = journey.active || completed > 0 ? 'つづきから挑戦' : 'はじめる';
  return h('section', { class: 'game-world', 'aria-labelledby': 'game-title' },
    h('div', { class: 'game-world-copy' },
      h('h1', { id: 'game-title', tabIndex: -1 }, 'ゲームで学ぶ', h('br'), 'セキュリティ'),
      art('characters/explorer-idle.png', 'game-hero'),
    ),
    h('section', { class: 'game-next' },
      h('h2', {}, h('span', { class: 'game-tile' }, icon('map')), next?.place.name ?? 'すべての地点をクリア！'),
      progress('冒険の進み具合', locations.map((quest) => {
        const nextState = quest === next ? 'current' : 'next';
        return { name: quest.place.location, state: journey.cleared.includes(questKey(quest)) ? 'done' : nextState };
      })),
      next
        ? button(startLabel, () => pick(next), { primary: true, image: 'play' })
        : button('もう一度冒険する', () => destinations.querySelector('button')?.focus(), { primary: true, image: 'play' }),
    ),
    destinations,
  );
}

export function briefing(quest: Quest, start: () => void, busy: boolean, status: HTMLElement): HTMLElement {
  return h('section', { class: 'game-card game-briefing', 'aria-labelledby': 'game-title', 'aria-busy': busy },
    questLandscape('idle', quest.place.landscape),
    h('div', { class: 'game-briefing-copy' },
      h('h1', { id: 'game-title', tabIndex: -1 }, icon(quest.place.icon), quest.place.name),
      h('p', {}, quest.place.incident),
      h('p', { class: 'game-goal' }, quest.place.goal),
      h('ul', { class: 'game-workflow', 'aria-label': 'クエストの流れ' },
        ...([['search', '調べる'], ['wrench', '直す'], ['check', '確かめる']] as const).map(([symbol, label]) =>
          h('li', {}, h('span', { class: 'game-tile' }, icon(symbol)), label))),
      button(busy ? '教材を準備しています' : '挑戦する', start, { primary: true, image: 'play', disabled: busy }),
      status,
    ),
  );
}

export function victory(quest: Quest, goHome: () => void, goNext?: () => void): HTMLElement {
  return h('section', { class: 'game-victory', 'aria-labelledby': 'game-title' },
    art('characters/explorer-celebrate.png', 'game-celebration'),
    art('icons/sparkles.svg', 'game-sparkles game-sparkles-left'),
    art('icons/sparkles.svg', 'game-sparkles game-sparkles-right'),
    art('objects/chest-open.svg', 'game-treasure'),
    h('h1', { id: 'game-title', tabIndex: -1 }, 'クエストクリア！'),
    h('p', { class: 'game-lesson' }, icon('check'), quest.place.lesson),
    h('div', { class: 'game-victory-actions' },
      goNext ? button('冒険マップへ', goHome, { image: 'map' }) : null,
      button(goNext ? '次のクエストへ' : '冒険マップへ', goNext ?? goHome, { primary: true, image: goNext ? 'play' : 'map' }),
    ),
  );
}
