import { action, element, image } from './dom';
import type { Stop } from './journey';

export function title(start: () => void, resume?: () => void): HTMLElement {
  const controls = element('div', 'actions', action('冒険をはじめる', start, resume ? 'secondary' : 'gold'));
  if (resume) controls.prepend(action('つづきから', resume, 'gold'));
  return element('section', 'scene title-scene',
    image('characters/explorer-idle.png', 'traveller title-traveller'),
    element('div', 'title-copy',
      element('p', 'eyebrow', '川と灯りの小さな旅'),
      element('h1', '', 'PatchQuest', element('span', '', 'Adventure')),
      element('p', 'title-line', '川の向こうで、まだ知らない誰かが待っている。'),
      controls));
}

export function roadMap(stop: Stop | undefined, travel: () => void): HTMLElement {
  const pastBridge = stop === 'open' || stop === 'observatory' || stop === 'complete';
  const atObservatory = stop === 'observatory' || stop === 'complete';
  return element('section', 'scene map-scene', element('h1', '', '川沿いの地図'),
    element('ol', 'trail',
      mapStop('灯橋の街', bridgeStatus(stop, atObservatory), 'town-point'),
      mapStop('霧の観測所', mapStatus(stop, pastBridge), 'mist-point')),
    action(atObservatory ? '観測所へ戻る' : '旅に戻る', travel, 'gold map-return'));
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

export function reward(heading: string, message: string, lesson: string, next: HTMLButtonElement, location = ''): HTMLElement {
  return element('section', `scene reward-scene ${location}`,
    image('characters/explorer-celebrate.png', 'traveller reward-traveller'),
    image('objects/chest-open.svg', 'open-chest'), element('h1', 'ribbon', heading),
    element('p', 'speech victory-speech', message),
    element('p', 'lesson', lesson), next);
}
