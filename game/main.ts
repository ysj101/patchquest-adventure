import { portReward, riverPort } from './port/scene';
import { journal } from './journal';
import { prop } from './tools';
import { thanks } from './dialogue';
import { lanternBridge } from './bridge-scene';
import { action, element, focusHeading, image } from './dom';
import { readStop, saveStop, type Stop } from './journey';
import { mistObservatory } from './observatory';
import { nextOverlay, type Overlay, readOverlay } from './overlay-history';
import { introduction, reward, roadMap, title } from './scenes';

const main = element('main', '');
const header = element('header', 'banner');
const status = element('p', 'storage-notice');
status.setAttribute('role', 'status');

const journeyStorage = {
  getItem: (key: string) => localStorage.getItem(key),
  setItem: (key: string, value: string) => localStorage.setItem(key, value),
};
let stop = readStop(journeyStorage);
let crossing: HTMLElement | undefined;
let observatory: HTMLElement | undefined;
let port: HTMLElement | undefined;
let arriving = false;
let atTitle = true;

function display(scene: HTMLElement): void {
  main.replaceChildren(scene);
  header.replaceChildren(element('span', 'brand', image('objects/flag.svg'), 'PatchQuest'));
  if (!atTitle && (stop === 'observatory' || stop === 'port')) header.append(journal(stop));
  if (!atTitle) header.append(action('地図', () => { openOverlay('map'); }, 'nav-button'), action('タイトル', () => { openOverlay('title'); }, 'nav-button'));
  const heading = scene.querySelector('h1');
  if (heading) focusHeading(heading);
  window.scrollTo(0, 0);
}

function move(next: Stop): void {
  observatory = undefined;
  port = undefined;
  stop = next;
  if (!saveStop(journeyStorage, next)) status.textContent = 'このブラウザでは旅を保存できません。';
  returnToJourney();
}

function openOverlay(overlay: Overlay): void {
  const entry = nextOverlay(readOverlay(history.state), overlay);
  if (entry) history.pushState(entry, '');
  showView(overlay);
}

function returnToJourney(): void {
  const depth = readOverlay(history.state)?.depth;
  if (depth) history.go(-depth);
  else showStop();
}

function showView(overlay: Overlay | undefined): void {
  if (overlay === 'map') showMap();
  else if (overlay === 'title') showTitle();
  else showStop();
}

function showTitle(): void {
  atTitle = true;
  display(title(() => {
    arriving = true;
    crossing = undefined;
    move('bridge');
  }, stop ? returnToJourney : undefined));
}

function showMap(): void {
  display(roadMap(stop, returnToJourney));
}

function showStop(): void {
  if (arriving) {
    arriving = false;
    display(introduction(showStop));
    return;
  }
  atTitle = false;
  switch (stop) {
    case 'open':
      display(reward('灯橋が開通した！', thanks('mina', 'ありがとう！ 荷車も渡れるね。'),
        journal(stop),
        action('川の向こうへ渡る', () => move('observatory'), 'gold')));
      break;
    case 'observatory':
      observatory ??= mistObservatory(() => move('complete'));
      display(observatory);
      break;
    case 'complete':
      display(reward('展望灯の合図が元に戻った！', element('div', 'restored', prop('lantern-on'), thanks('rio', '灯りを目印に船が動き出したよ！')),
        journal(stop),
        element('div', 'actions', action('川港の街へ', () => move('port'), 'gold'),
          action('地図を見る', () => { openOverlay('map'); })), 'observatory-lit'));
      break;
    case 'port':
      port ??= riverPort(() => move('port-open'));
      display(port);
      break;
    case 'port-open':
      display(portReward(journal(stop), () => { openOverlay('map'); }));
      break;
    default:
      crossing ??= lanternBridge(() => move('open'));
      display(crossing);
  }
}

window.addEventListener('popstate', () => { showView(readOverlay(history.state)?.overlay); });
document.body.append(header, main, status);
showTitle();
