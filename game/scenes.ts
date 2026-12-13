import { action, element, image } from './dom';
import type { Stop } from './journey';

export function title(start: () => void, resume?: () => void): HTMLElement {
  const controls = element('div', 'actions');
  if (resume) {
    controls.append(action('つづきから', resume, 'gold'), action('最初からやり直す', () => { confirmRestart(controls, start, resume); }));
  } else {
    controls.append(action('冒険をはじめる', start, 'gold'));
  }
  return element('section', 'scene title-scene',
    image('characters/explorer-idle.png', 'traveller title-traveller'),
    element('div', 'title-copy',
      element('p', 'eyebrow', '川と灯りの小さな旅'),
      element('h1', '', 'PatchQuest', element('span', '', 'Adventure')),
      element('p', 'title-line', '川の向こうで、まだ知らない誰かが待っている。'),
      controls));
}

function confirmRestart(controls: HTMLElement, start: () => void, resume: () => void): void {
  const warning = element('p', 'restart-warning', 'これまでの旅の記録が消えます');
  warning.id = 'restart-warning';
  const keep = action('つづきから', resume, 'gold');
  const erase = action('これまでの旅を消して最初からはじめる', start);
  for (const choice of [keep, erase]) choice.setAttribute('aria-describedby', warning.id);
  controls.replaceChildren(warning, keep, erase);
  keep.focus();
}

export function roadMap(stop: Stop | undefined, travel: () => void): HTMLElement {
  const pastBridge = stop === 'open' || stop === 'observatory' || stop === 'complete';
  const atObservatory = stop === 'observatory' || stop === 'complete';
  return element('section', 'scene map-scene', element('h1', '', '川沿いの地図'),
    element('ol', 'trail',
      mapStop('灯橋の街', bridgeStatus(stop, atObservatory), 'town-point'),
      mapStop('霧の観測所', mapStatus(stop, pastBridge), 'mist-point')),
    action(atObservatory ? '霧の観測所へ戻る' : '灯橋の街へ戻る', travel, 'gold map-return'));
}

function bridgeStatus(stop: Stop | undefined, atObservatory: boolean): string {
  if (atObservatory) return '開通済み';
  if (stop === 'open') return '開通済み・現在地';
  return '現在地';
}

function mapStatus(stop: Stop | undefined, pastBridge: boolean): string {
  if (stop === 'complete') return '復旧済み・現在地';
  if (stop === 'observatory') return '現在地';
  return pastBridge ? '次の行き先' : '橋の向こう';
}

function mapStop(name: string, status: string, location: string): HTMLLIElement {
  return element('li', `map-point ${location}`, image('objects/flag.svg'), element('strong', '', name), element('small', '', status));
}

export function reward(heading: string, message: string, lesson: Node | string, next: HTMLButtonElement, location = ''): HTMLElement {
  return element('section', `scene reward-scene ${location}`,
    image('characters/explorer-celebrate.png', 'traveller reward-traveller'),
    image('objects/chest-open.svg', 'open-chest'), element('h1', 'ribbon', heading),
    element('p', 'speech victory-speech', message),
    element('div', 'lesson', lesson), next);
}

export function introduction(enter: () => void): HTMLElement {
  return element('section', 'scene title-scene',
    image('characters/explorer-back.png', 'traveller title-traveller'),
    element('div', 'field-notes',
      element('h1', 'instruction', '川沿いの街へ'),
      element('p', 'speech', 'あなたは壊れた仕掛けを直しながら旅をする冒険者。', element('br', ''),
        '川沿いの街に着くと、操作盤の故障で橋が上がったまま。', element('br', ''),
        '荷車が渡れず、橋守のミナが助けを求めている。'),
      action('灯橋へ向かう', enter, 'gold')));
}
