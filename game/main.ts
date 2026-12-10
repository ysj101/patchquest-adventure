import { lanternBridge } from './bridge-scene';
import { action, element, focusHeading, image } from './dom';
import { readStop, saveStop, type Stop } from './journey';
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
    case 'complete':
      display(element('section', 'scene arrival-scene', element('h1', 'place-title', '霧の観測所'),
        element('p', 'speech', 'ここが川の向こう。奥に、まだ暗い展望灯が見える。')));
      break;
    default:
      display(lanternBridge(() => move('open')));
  }
}

document.body.append(header, main, status);
showTitle();
