import { bridgeState, type Signals } from './bridge';
import { action, element, image } from './dom';

const guidance = {
  off: ['橋は上がったまま', '電源とミナの許可を入れよう'],
  needsPower: ['橋は上がったまま', '電源を入れよう'],
  needsPermission: ['橋は上がったまま', 'ミナの許可を入れよう'],
  down: ['橋が下りた', '「試運転する」を押そう'],
} as const;

export function lanternBridge(open: () => void): HTMLElement {
  const scene = element('section', 'scene bridge-scene');
  const story = element('p', 'speech', '橋守のミナ「向こう岸で待ってる荷車のために橋を下ろしてくれる？」');
  const direction = element('p', 'instruction', '操作の練習　橋を下ろして向こう岸へ渡る');
  const tryBridge = action('橋を動かしてみる', () => {
    story.replaceChildren('ミナ「電源は橋を動かす力だよ', element('br', ''), 'わたしの許可は安全を確かめた合図だよ」');
    const panel = switchPanel(scene, open);
    tryBridge.replaceWith(panel);
    panel.querySelector('button')?.focus();
  }, 'gold');
  scene.append(element('h1', 'place-title', '灯橋の街'),
    image('characters/explorer-back.png', 'traveller bridge-traveller'),
    image('world/mina.png', 'traveller keeper', '灯りを持った橋守のミナ'),
    element('div', 'field-notes', direction, story, tryBridge));
  return scene;
}

function switchPanel(scene: HTMLElement, open: () => void): HTMLElement {
  const signals = { power: false, keeper: false };
  const result = element('p', 'reaction');
  result.setAttribute('role', 'status');
  const trial = action('試運転する', open, 'gold');
  const update = () => {
    const state = bridgeState(signals);
    scene.classList.toggle('bridge-down', state === 'down');
    trial.disabled = state !== 'down';
    const [status, next] = guidance[state];
    result.replaceChildren(status, element('br', ''), next);
  };
  update();
  return element('div', 'console', result,
    element('div', 'signals', signal('電源', signals, 'power', update), signal('ミナの許可', signals, 'keeper', update)), trial);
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
    button.replaceChildren(label, element('span', 'switch-track'), signals[key] ? '入' : '切');
  }
  paint();
  return button;
}
