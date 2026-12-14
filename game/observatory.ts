import { objective, portrait, requestScene } from './dialogue';
import { prop } from './tools';
import { action, element, image, reserveText } from './dom';
import { generateIncident, type Incident, type Trouble } from './incident';
import { guardPictures, letterCard, tonightLetters } from './letter';
import { type BoatOutcome, boatOutcome } from './order-card';
import { type Guard, guards, nights, type ReceiptRecord, simulate } from './receiver';

const clues: Record<Trouble, string> = {
  偽物: '局のはんこと合う手紙で船を通そう。\n手紙についてきた見本は、送り主が作れるんだ。',
  前の夜: '今夜の合図だけが有効だよ。\n局のはんこが合っても、古い手紙には気をつけて。',
  よそ宛: '霧の観測所宛ての手紙だけ通そう。\nほかの街への手紙も届いているみたい。',
  二度目: '同じ合図で船を動かせるのは一度だけ。\n受け取った番号だけ覚えて、次に同じ番号が来たら止めよう。',
};

const checks: Record<Trouble, string> = {
  偽物: '局のはんこ', 前の夜: '日付', よそ宛: '宛先', 二度目: '番号',
};

const plans = nights.map((night, index) => {
  const previous = nights.slice(0, index).map(({ trouble }) => checks[trouble]);
  const handover = index === 0 ? '最初は手紙の違いを探そう。' : `引き続き確認：${previous.join('・')}`;
  return { ...night, handover };
});

const outcomes: Record<BoatOutcome, string> = { 受け取った: '通過', 止めた: '停止', 事故: '事故' };
const outcomeClass: Record<BoatOutcome, string> = { 受け取った: 'passed', 止めた: 'stopped', 事故: 'accident' };

function labelled(button: HTMLButtonElement, ...content: (Node | string)[]): HTMLButtonElement {
  button.append(...content);
  return button;
}

function guardButton(guard: Guard, placed: Set<Guard>): HTMLButtonElement {
  const button = labelled(action('', toggle, 'chip guard'), element('span', 'material', prop(guardPictures[guard]), guard));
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

function guardPost(placed: Set<Guard>, clue: HTMLElement): HTMLElement {
  const palette = element('div', 'palette', ...guards.map((guard) => guardButton(guard, placed)));
  palette.setAttribute('role', 'group');
  palette.setAttribute('aria-label', '見張り番');
  return element('div', 'wood bench', element('h2', '', '見張り番'), clue, element('p', '', '番を押して置き、もう一度押すと外せるよ。'), palette);
}

function headline(records: ReceiptRecord[], failure: ReceiptRecord | undefined, night: string): HTMLElement {
  if (!failure) return element('p', 'reaction', portrait('rio', 'happy'), `${night}は、あやしい船を止めて正しい船が着いた！`);
  const problem = failure.order.symptom ?? '正しい船まで止まって、灯りがつかない！';
  const retry = failure.blockedBy ? '手紙を見て、止めた番を外そう。' : '事故の手紙とほかの便の手紙を比べよう。';
  const message = element('p', 'reaction', portrait('rio', 'worried'),
    element('span', '', `${records.indexOf(failure) + 1}便 ${problem}`, element('br', ''), retry));
  message.tabIndex = -1;
  return message;
}

function report(records: ReceiptRecord[], failure: ReceiptRecord | undefined, shift: number, night: string): HTMLElement {
  const card = element('div', '');
  card.setAttribute('aria-live', 'polite');
  const boats = records.map((record, index) => {
    const outcome = boatOutcome(record, failure);
    const boat = labelled(action('', () => { open(index); }, `boat ${outcomeClass[outcome]}`),
      prop('cargo-boat'), `${index + 1}便`, element('span', '', outcomes[outcome]));
    boat.setAttribute('aria-label', `${index + 1}便 ${outcomes[outcome]}`);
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
    element('p', 'mail', prop('letter-sealed'), `${night}の結果：船を選んで手紙を読む`),
    element('ol', 'river', ...boats.map((boat) => element('li', '', boat))), card);
}

function nightPlan(night: number) {
  const plan = plans[night];
  if (!plan) throw new RangeError(`夜の番号が範囲外です：${night}`);
  return plan;
}

function focusNext(target: HTMLElement | null): void {
  if (!target) throw new Error('事故の案内が見つかりません');
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'nearest' });
}

function install(desk: HTMLElement, incident: Incident, restore: () => void): void {
  const placed = new Set<Guard>();
  const progress = { night: 0 };
  const lantern = element('p', 'lantern');
  const inbox = element('div', 'inbox parchment');
  inbox.tabIndex = 0;
  inbox.setAttribute('role', 'region');
  inbox.setAttribute('aria-label', '今夜の手紙');
  const heading = element('strong', '');
  const clue = element('p', 'night-clue');
  const ongoing = reserveText(clue, plans.map((plan) => plan.handover));
  clue.append(heading);
  const description = reserveText(clue, Object.values(clues));
  clue.setAttribute('aria-live', 'polite');
  const paintLantern = () => {
    const { name, trouble, handover } = nightPlan(progress.night);
    lantern.replaceChildren(prop('lantern-off'), `${name}：展望灯の合図が乱れている`);
    inbox.replaceChildren(tonightLetters(incident, progress.night, name));
    inbox.scrollTop = 0;
    ongoing.textContent = handover;
    heading.textContent = progress.night === 0 ? '一夜目の手がかり' : `${name}に増える確認`;
    description.textContent = clues[trouble];
  };
  const results = element('div', 'results');
  const send = action('船を通す', () => {
    const night = nightPlan(progress.night).name;
    const { records, failure } = simulate(incident, progress.night, placed);
    if (!failure && progress.night === nights.length - 1) {
      restore();
      return;
    }
    if (!failure) {
      progress.night += 1;
      paintLantern();
    }
    results.replaceChildren(report(records, failure, incident.shift, night));
    focusNext(failure ? results.querySelector<HTMLElement>('.reaction') : inbox);
  }, 'gold trial');
  send.prepend(prop('signal-bell'));
  paintLantern();
  const controls = element('div', 'station', element('div', 'dispatch', lantern, inbox), element('div', 'workshop', guardPost(placed, clue), send), results);
  desk.append(objective('船を安全に通そう'), requestScene('rio', [
    ['worried', '霧の中の船は、展望灯の合図で進むんだ。\n川の管理局から一便ごとに、灯りを点けるよう手紙が届くよ。'],
    ['neutral', 'にせの手紙で灯りが点いて、待つはずの船まで動いたんだ！\n四夜のあいだ、毎晩一つずつ確認が増えるよ。\n前の晩の番も残して、全便の見張り番を選んでくれる？'],
  ], '見張り台へ', controls));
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
