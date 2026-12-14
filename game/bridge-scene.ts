import { prop, trialButton } from './tools';
import { objective, requestScene } from './dialogue';
import { bridgeState, type Signals } from './bridge';
import { action, element, image, reserveText } from './dom';

const guidance = {
  off: ['橋は上がったまま', '動かす力と、安全の合図が必要だよ。'],
  needsPower: ['橋は上がったまま', '電源を入れよう'],
  needsPermission: ['橋は上がったまま', 'ミナの許可を入れよう'],
  down: ['橋が下りた', '「試運転する」を押そう'],
} as const;

export function lanternBridge(open: () => void): HTMLElement {
  const scene = element('section', 'scene bridge-scene');
  const stage = requestScene('mina', [
    ['neutral', '旅人さん、ちょっといい？'],
    ['worried', '向こう岸の荷車が待っているの。\n橋を下ろせない？'],
  ], '橋を動かしてみる', switchPanel(scene, open));
  scene.append(element('h1', 'place-title', '灯橋の街'),
    image('characters/explorer-back.png', 'traveller bridge-traveller'),
    image('world/mina.png', 'traveller keeper', '灯りを持った橋守のミナ'),
    element('div', 'bridge-stage', objective('橋を渡ろう'), stage));
  return scene;
}

function switchPanel(scene: HTMLElement, open: () => void): HTMLElement {
  const signals = { power: false, keeper: false };
  const result = element('p', 'reaction');
  result.setAttribute('role', 'status');
  const message = element('span', '');
  const text = reserveText(message, Object.values(guidance).map((lines) => lines.join('\n')));
  const trial = trialButton(open);
  const update = () => {
    const state = bridgeState(signals);
    scene.classList.toggle('bridge-down', state === 'down');
    trial.disabled = state !== 'down';
    const [status, next] = guidance[state];
    text.textContent = [status, next].join('\n');
    result.replaceChildren(prop(state === 'down' ? 'lantern-on' : 'lantern-off'), message);
  };
  update();
  return element('div', 'wood', element('h2', '', '灯橋の操作盤'),
    element('div', 'signals', signal('電源', signals, 'power', update), signal('ミナの許可', signals, 'keeper', update)), result, trial);
}

function signal(label: string, signals: Signals, key: keyof Signals, update: () => void): HTMLButtonElement {
  const button = action(label, () => {
    signals[key] = !signals[key];
    paint();
    update();
  }, 'signal');
  button.setAttribute('role', 'switch');
  button.setAttribute('aria-label', label);
  function paint(): void {
    button.setAttribute('aria-checked', String(signals[key]));
    button.replaceChildren(prop(key === 'power' ? 'power-crystal' : 'permission-token'), label, element('strong', '', signals[key] ? '入' : '切'));
  }
  paint();
  return button;
}
