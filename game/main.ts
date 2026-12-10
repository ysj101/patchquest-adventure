import { lanternBridge } from './bridge-scene';
import { action, element, focusHeading, image } from './dom';
import { readStop, saveStop, type Stop } from './journey';
import { mistObservatory } from './observatory';
import { reward, roadMap, title } from './scenes';

const main = element('main', '');
const header = element('header', 'banner');
const status = element('p', 'storage-notice');
status.setAttribute('role', 'status');

let stop = readStop(localStorage);
let atTitle = true;

function display(scene: HTMLElement): void {
  main.replaceChildren(scene);
  header.replaceChildren(element('span', 'brand', image('objects/flag.svg'), 'PatchQuest'));
  if (!atTitle) header.append(action('地図', showMap, 'nav-button'), action('タイトル', showTitle, 'nav-button'));
  const heading = scene.querySelector('h1');
  if (heading) focusHeading(heading);
  window.scrollTo(0, 0);
}

function move(next: Stop): void {
  stop = next;
  if (!saveStop(localStorage, next)) status.textContent = 'このブラウザでは旅を保存できません。';
  showStop();
}

function showTitle(): void {
  atTitle = true;
  display(title(() => move('bridge'), stop ? showStop : undefined));
}

function showMap(): void {
  display(roadMap(stop, showStop));
}

function showStop(): void {
  atTitle = false;
  switch (stop) {
    case 'open':
      display(reward('灯橋が開通した！', 'ミナ「ありがとう。向こう岸へ渡れるよ！」',
        '二つの条件がそろったときだけ動く仕組みを、論理積という。',
        action('川の向こうへ渡る', () => move('observatory'), 'gold')));
      break;
    case 'observatory':
      display(mistObservatory(() => move('complete')));
      break;
    case 'complete':
      display(reward('展望灯がともった！', 'リオ「ありがとう。川を行く船が、灯りを目印にできるよ！」',
        '文面から作った封印を比べると、内容が同じか確かめられる。',
        action('川沿いの地図を見る', showMap, 'gold')));
      break;
    default:
      display(lanternBridge(() => move('open')));
  }
}

document.body.append(header, main, status);
showTitle();
