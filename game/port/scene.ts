import { dialogueBox, thanks } from '../dialogue';
import { action, element, focusHeading, image } from '../dom';
import { workbench } from './desk';
import { portArt, searchMap } from './map';
import type { Room } from './routes';
import { arrival, discovery, evidence, places, request } from './story';

function stage(title: string, className: string): HTMLElement {
  return element('section', `scene pq-port ${className}`, element('h1', 'pq-heading', title));
}

function search(finished: () => void): HTMLElement {
  const map = element('div', 'pq-surface');
  const words = element('aside', 'pq-aside pq-hunt');
  const label = element('div', 'pq-comment');
  label.setAttribute('aria-live', 'polite');
  const options = element('div', 'pq-options');
  words.append(label, options);
  function found(): void {
    label.replaceChildren(portArt('box'), element('h2', '', '若葉の薬箱'), element('p', '', discovery));
    const take = action('カイに知らせる', finished, 'gold');
    options.replaceChildren(take);
    take.focus();
  }
  function look(room: Room): void {
    const [who, face, detail] = evidence[room];
    map.replaceChildren(searchMap(room, look));
    label.replaceChildren(portArt(face), element('h2', '', `${places[room]}の${who}`), element('p', '', detail));
    options.replaceChildren();
    if (room === 'goods') options.append(action('荷布をめくる', found, 'gold'));
    map.querySelector<HTMLElement>(`[data-room="${room}"]`)?.focus({ preventScroll: true });
  }
  label.append(portArt('cart'), element('h2', '', '消えた薬箱'),
    element('p', '', '若葉の印の箱が、薬庫から消えた。\n見取り図の建物を選んで、昨夜のことを聞こう。'));
  map.append(searchMap(undefined, look));
  return element('div', 'pq-desk pq-search', map, words);
}

function journeyView(scene: HTMLElement, title: string, content: HTMLElement, className: string): void {
  const heading = element('h1', 'pq-heading', title);
  scene.className = `scene pq-port ${className}`;
  scene.replaceChildren(heading, content);
  scene.scrollTop = 0;
  focusHeading(heading);
}

function traveller(): HTMLImageElement {
  return image('characters/explorer-back.png', 'pq-traveller');
}

export function riverPort(open: () => void): HTMLElement {
  const scene = stage('川港の街', 'pq-arrival');
  function begin(): void {
    journeyView(scene, '若葉の薬箱を探そう', search(found), 'pq-planning');
  }
  function found(): void {
    journeyView(scene, '川港の街', dialogueBox('kai', [
      ['worried', '点検通路から運び出したのか。\n広間の戸は閉めたが、裏口も気になるな。'],
      ['neutral', request],
    ], '鍵を預かる', arrange), 'pq-arrival');
    scene.append(traveller());
  }
  function arrange(): void {
    journeyView(scene, '港の仕事を再開しよう', workbench(done), 'pq-planning');
  }
  function done(): void {
    journeyView(scene, '港に朝の鐘が響いた', dialogueBox('kai', [
      ['happy', 'みんな持ち場に着いたぞ。\n点検通路も、ちゃんと見回れた。'],
      ['happy', '薬師が箱を受け取ったよ。\nほら、診療所行きの船が出るぞ！'],
    ], '薬箱を届ける', open), 'pq-arrival');
    scene.append(portArt('box', 'pq-saved'));
  }
  scene.append(traveller(), dialogueBox('kai', arrival, '倉を見て回る', begin));
  return scene;
}

export function portReward(book: HTMLElement, onMap: () => void): HTMLElement {
  const scene = stage('薬箱が診療所に届いた！', 'pq-finish');
  scene.append(portArt('boat', 'pq-vessel'), image('characters/explorer-celebrate.png', 'pq-traveller'),
    element('div', 'pq-outro', thanks('kai', '朝一番の船に間に合った。\n次の便も、もう岸を離れたよ。'),
      element('div', 'actions', book, action('地図を見る', onMap, 'gold'))));
  return scene;
}
