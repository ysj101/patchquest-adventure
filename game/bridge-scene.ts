import { bridgeDown, inspectBridge, type Relay, type Signals } from './bridge';
import { action, element, image } from './dom';

export function lanternBridge(open: () => void): HTMLElement {
  const scene = element('section', 'scene bridge-scene');
  const story = element('p', 'speech', '橋守のミナ「向こう岸で待ってる荷車のために橋を下ろしてくれる？」');
  const direction = element('p', 'instruction', 'ゴール　橋を下ろして向こう岸へ渡る');
  const result = element('p', 'reaction');
  result.setAttribute('role', 'status');
  const repair = element('div', 'console');
  const tryBridge = action('橋を動かしてみる', () => {
    operate();
    result.prepend('電源と許可は入っている', element('br', ''));
    story.textContent = 'ミナ「橋を動かす電源と安全を確認したわたしの許可が必要だよ」';
    tryBridge.remove();
    repair.hidden = false;
    repair.querySelector('button')?.focus();
  }, 'gold');
  repair.hidden = true;
  const operate = installConsole(scene, repair, result, open);
  scene.append(element('h1', 'place-title', '灯橋の街'),
    image('characters/explorer-back.png', 'traveller bridge-traveller'),
    image('world/mina.png', 'traveller keeper', '灯りを持った橋守のミナ'),
    element('div', 'field-notes', direction, story, tryBridge, result, repair));
  return scene;
}

function installConsole(scene: HTMLElement, repair: HTMLElement, result: HTMLElement, open: () => void): () => void {
  const signals = { power: true, keeper: true };
  let relay: Relay = 'disconnected';
  const paintBridge = () => {
    const down = bridgeDown(relay, signals);
    scene.classList.toggle('bridge-down', down);
    result.textContent = down ? '橋が下りた' : '橋は上がったまま';
  };
  const wiring = element('fieldset', 'wiring', element('legend', '', '橋を下ろす条件を選ぼう'));
  for (const [value, label] of [['disconnected', 'つながない'], ['either', '片方でも'], ['both', '両方そろったら']] as const) {
    wiring.append(relayOption(value, label, () => {
      relay = value;
      paintBridge();
    }));
  }
  repair.append(element('div', 'signals', signal('電源', signals, 'power', paintBridge), signal('ミナの許可', signals, 'keeper', paintBridge)),
    wiring, action('試運転する', () => verify(relay, signals, result, open), 'gold'), hint());
  return paintBridge;
}

function relayOption(value: Relay, label: string, update: () => void): HTMLLabelElement {
  const input = element('input', '');
  input.type = 'radio';
  input.name = 'bridge-relay';
  input.checked = value === 'disconnected';
  input.addEventListener('change', update);
  return element('label', 'wire', input, label);
}

function signal(label: string, signals: Signals, key: keyof Signals, update: () => void): HTMLButtonElement {
  const button = action(`${label} 入`, () => {
    signals[key] = !signals[key];
    button.textContent = `${label} ${signals[key] ? '入' : '切'}`;
    button.setAttribute('aria-pressed', String(signals[key]));
    update();
  }, 'signal');
  button.setAttribute('aria-pressed', 'true');
  return button;
}

function verify(relay: Relay, signals: Signals, result: HTMLElement, open: () => void): void {
  const failed = inspectBridge(relay);
  if (!failed) {
    if (bridgeDown(relay, signals)) open();
    else result.textContent = 'ミナ「電源と許可を両方入れてもう一度試運転しよう」';
    return;
  }
  const description = failed.power && failed.keeper
    ? '電源と許可があっても橋が下りない'
    : '片方の合図だけで橋が下りると安全を確かめられない';
  result.replaceChildren(description, element('br', ''), 'つなぎ方を変えてもう一度試運転しよう');
}

function hint(): HTMLElement {
  return element('details', 'hint', element('summary', '', 'ミナに聞く'),
    element('p', '', '電源を入れたまま許可だけ切ると橋はどうなるかな？'));
}
