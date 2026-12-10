import { bridgeDown, inspectBridge, type Relay, type Signals } from './bridge';
import { action, element, image } from './dom';

export function lanternBridge(open: () => void): HTMLElement {
  const scene = element('section', 'scene bridge-scene');
  const story = element('p', 'speech', '橋守のミナ「橋が動かなくて、向こう岸の荷車が待っているの。」');
  const direction = element('p', 'instruction', 'まず「レバーを引く」で、橋の反応を見よう。');
  const result = element('p', 'reaction');
  result.setAttribute('role', 'status');
  const repair = element('div', 'console');
  const lever = action('レバーを引く', () => {
    operate();
    result.textContent = `二つの合図は届いた。${result.textContent}`;
    direction.textContent = 'ミナ「二つとも来たのにね。橋の操作盤を見てみよう。」';
    lever.remove();
    story.remove();
    repair.hidden = false;
    repair.querySelector('button')?.focus();
  }, 'gold');
  repair.hidden = true;
  const operate = installConsole(scene, repair, result, open);
  scene.append(element('h1', 'place-title', '灯橋の街'),
    image('characters/explorer-back.png', 'traveller bridge-traveller'),
    image('world/mina.png', 'traveller keeper', '灯りを持った橋守のミナ'),
    element('div', 'field-notes', story, direction, lever, repair, result));
  return scene;
}

function installConsole(scene: HTMLElement, repair: HTMLElement, result: HTMLElement, open: () => void): () => void {
  const signals = { power: true, keeper: true };
  let relay: Relay = 'disconnected';
  const paintBridge = () => {
    const down = bridgeDown(relay, signals);
    scene.classList.toggle('bridge-down', down);
    result.textContent = down ? '橋が下りた。' : '橋は上がったまま。';
  };
  const wiring = element('fieldset', 'wiring', element('legend', '', '合図をどうつなぐ？'));
  for (const [value, label] of [['disconnected', 'つながない'], ['either', '片方でも'], ['both', '両方そろったら']] as const) {
    wiring.append(relayOption(value, label, () => {
      relay = value;
      paintBridge();
    }));
  }
  repair.append(element('div', 'signals', signal('電源', signals, 'power', paintBridge), signal('橋守の合図', signals, 'keeper', paintBridge)),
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
    else result.textContent = 'ミナ「点検は通ったよ。二つの合図を入れて、レバーを動かそう。」';
    return;
  }
  const description = failed.power && failed.keeper ? '両方の合図が来ても下りなかった。' : '片方の合図だけで橋が下りてしまった。';
  result.textContent = `ミナ「${description}つなぎ方を変えて、もう一度試そう。」`;
}

function hint(): HTMLElement {
  return element('details', 'hint', element('summary', '', 'ミナに聞く'),
    element('p', '', '電源があっても、わたしが安全を確認するまでは橋を上げておきたいの。'));
}
