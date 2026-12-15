import { dialogueBox } from './dialogue';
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
  const port = stop === 'port' || stop === 'port-open';
  const pastBridge = stop !== 'bridge' && stop !== undefined;
  const atObservatory = stop === 'observatory' || stop === 'complete';
  const back = atObservatory ? '霧の観測所へ戻る' : '灯橋の街へ戻る';
  return element('section', 'scene map-scene', element('h1', '', '川沿いの地図'),
    element('ol', 'trail',
      mapStop('灯橋の街', bridgeStatus(stop, atObservatory || port), 'town-point'),
      mapStop('霧の観測所', port ? '復旧済み' : mapStatus(stop, pastBridge), 'mist-point'),
      mapStop('川港の街', portStatus(stop), 'port-point')),
    action(port ? '川港の街へ戻る' : back, travel, 'gold map-return'));
}

function portStatus(stop: Stop | undefined): string {
  if (stop === 'port-open') return '再開済み・現在地';
  if (stop === 'port') return '現在地';
  return stop === 'complete' ? '次の行き先' : '川の下流';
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

export function reward(heading: string, message: HTMLElement, journal: HTMLElement, next: HTMLElement, location = ''): HTMLElement {
  return element('section', `scene reward-scene ${location}`,
    image('characters/explorer-celebrate.png', 'traveller reward-traveller'),
    image('objects/chest-open.svg', 'open-chest'), element('h1', 'ribbon', heading),
    message,
    journal, next);
}

export function introduction(enter: () => void): HTMLElement {
  return element('section', 'scene title-scene prologue',
    image('characters/explorer-back.png', 'traveller title-traveller'),
    element('div', 'stage', element('h1', 'prologue-title', '川沿いの街へ'),
      dialogueBox('narrator', [
        ['neutral', 'あなたは壊れた仕掛けを直しながら旅をする冒険者。'],
        ['neutral', '街の橋が上がったまま、荷車が渡れずにいる。'],
      ], '灯橋へ向かう', enter)));
}
