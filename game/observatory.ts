import { objective, requestScene } from './dialogue';
import { prop } from './tools';
import { action, element, image } from './dom';
import { generateIncident, type Incident } from './incident';
import { guardPictures, letterCard } from './letter';
import { type BoatOutcome, boatOutcome } from './order-card';
import { type Guard, guards, nights, type ReceiptRecord, simulate } from './receiver';

const outcomeIcons: Record<BoatOutcome, string> = { 受け取った: 'icons/check.svg', 止めた: 'icons/close.svg', 事故: 'icons/alert.svg' };
const outcomeClass: Record<BoatOutcome, string> = { 受け取った: 'passed', 止めた: 'stopped', 事故: 'accident' };

function tag(guard: Guard): HTMLElement {
  return element('span', 'material', prop(guardPictures[guard]), guard);
}

function labelled(button: HTMLButtonElement, ...content: (Node | string)[]): HTMLButtonElement {
  button.append(...content);
  return button;
}

function guardButton(guard: Guard, placed: Set<Guard>): HTMLButtonElement {
  const button = labelled(action('', toggle, 'chip guard'), tag(guard));
  function toggle(): void {
    if (placed.has(guard)) placed.delete(guard);
    else placed.add(guard);
    paint();
  }
  function paint(): void {
    button.setAttribute('aria-pressed', String(placed.has(guard)));
  }
  paint();
  return button;
}

function guardPost(placed: Set<Guard>): HTMLElement {
  const palette = element('div', 'palette', ...guards.map((guard) => guardButton(guard, placed)));
  palette.setAttribute('role', 'group');
  palette.setAttribute('aria-label', '見張り番');
  return element('div', 'console', element('h2', 'console-title', '見張り番'), palette);
}

function headline(records: ReceiptRecord[], failure: ReceiptRecord | undefined, night: string): HTMLElement {
  if (!failure) return element('p', 'reaction', image('icons/check.svg'), `${night}は、あやしい船を止めて正しい船が着いた！`);
  const problem = failure.order.symptom ?? '正しい船まで止まって、灯りがつかない！';
  return element('p', 'reaction', image('icons/alert.svg'), `${records.indexOf(failure) + 1}便 ${problem}`);
}

function report(records: ReceiptRecord[], failure: ReceiptRecord | undefined, shift: number, night: string): HTMLElement {
  const card = element('div', '');
  const boats = records.map((record, index) => {
    const outcome = boatOutcome(record, failure);
    const boat = labelled(action('', () => { open(index); }, `boat ${outcomeClass[outcome]}`),
      image(outcomeIcons[outcome]), `${index + 1}便`);
    boat.setAttribute('aria-label', `${index + 1}便 ${outcome}`);
    boat.style.setProperty('--order', String(index));
    return boat;
  });
  function open(index: number): void {
    const record = records[index];
    if (!record) throw new RangeError(`便の番号が範囲外です：${index}`);
    card.replaceChildren(letterCard(record, index + 1, shift));
    boats.forEach((boat, position) => boat.setAttribute('aria-pressed', String(position === index)));
  }
  open(failure ? records.indexOf(failure) : 0);
  return element('section', 'receiver-log', headline(records, failure, night),
    element('ol', 'river', ...boats.map((boat) => element('li', '', boat))), card);
}

function nightName(night: number): string {
  const plan = nights[night];
  if (!plan) throw new RangeError(`夜の番号が範囲外です：${night}`);
  return plan.name;
}

function install(desk: HTMLElement, incident: Incident, restore: () => void): void {
  const placed = new Set<Guard>();
  const progress = { night: 0 };
  const lantern = element('p', 'lantern');
  const paintLantern = () => lantern.replaceChildren(prop('lantern-off'), `${nightName(progress.night)}：展望灯は消えている`);
  const results = element('div', '');
  results.setAttribute('role', 'status');
  const send = action('船を通す', () => {
    const night = nightName(progress.night);
    const { records, failure } = simulate(incident, progress.night, placed);
    if (!failure && progress.night === nights.length - 1) {
      restore();
      return;
    }
    if (!failure) progress.night += 1;
    paintLantern();
    results.replaceChildren(report(records, failure, incident.shift, night));
    results.scrollIntoView({ block: 'nearest' });
  }, 'gold trial');
  send.prepend(prop('signal-bell'));
  paintLantern();
  const controls = element('div', 'station', lantern, guardPost(placed), send, results);
  desk.append(objective('船を安全に通そう'), requestScene('rio', [
    ['worried', '灯りが乱れて、船が止まってしまった！'],
    ['neutral', '見張り番を置いて、船を通してみて。'],
  ], '見張り台へ', controls));
}

export function realNames(): HTMLElement {
  const pairs = [['はんこ', '電子署名'], ['日付', '有効期限'], ['宛先', '宛先の確認'], ['番号', '再送の防止']];
  return element('dl', 'real-names', ...pairs.map(([story = '', real = '']) =>
    element('div', '', element('dt', '', story), element('dd', '', real))));
}

export function mistObservatory(restore: () => void): HTMLElement {
  const desk = element('div', 'observatory-desk');
  const scene = element('section', 'scene arrival-scene',
    element('h1', 'place-title', '霧の観測所'),
    image('characters/explorer-back.png', 'traveller observatory-traveller'), desk);
  async function prepare(): Promise<void> {
    const notice = element('p', 'notice', '指令を受信中…');
    notice.setAttribute('role', 'status');
    desk.replaceChildren(notice);
    try {
      const [shift, first] = crypto.getRandomValues(new Uint16Array(2));
      if (shift === undefined || first === undefined) throw new Error('当番と番号を作れません');
      const incident = await generateIncident(shift + 1, first + 1);
      desk.replaceChildren();
      install(desk, incident, restore);
    } catch {
      notice.replaceChildren('署名を準備できませんでした。', element('br', ''), '安全な接続で開いてください。');
      desk.append(action('受信し直す', () => { void prepare(); }));
    }
  }
  void prepare();
  return scene;
}
