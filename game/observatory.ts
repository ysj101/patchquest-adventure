import { objective, requestScene } from './dialogue';
import { prop, trialButton } from './tools';
import { action, element, image } from './dom';
import { generateIncident, type Incident } from './incident';
import { type BoatOutcome, boatOutcome, orderCard, verdict } from './order-card';
import { type Comparison, type Material, materials, type ReceiptRecord, type Rule, simulate } from './receiver';

const icons: Record<Material, string> = {
  局のはんこと合う: 'icons/key.svg', 添えた見本と合う: 'icons/file.svg', ノートにある: 'icons/book.svg',
  はい: 'icons/check.svg', いいえ: 'icons/close.svg', 出した夜: 'icons/clock.svg', 今夜: 'icons/clock.svg',
  宛先: 'icons/map.svg', ここ: 'objects/flag.svg',
};
const outcomeIcons: Record<BoatOutcome, string> = { 受け取った: 'icons/check.svg', 止めた: 'icons/close.svg', 事故: 'icons/alert.svg' };
const outcomeClass: Record<BoatOutcome, string> = { 受け取った: 'passed', 止めた: 'stopped', 事故: 'accident' };
const comparisonNames: Record<Comparison, string> = { '＝': '同じ', '≠': 'ちがう' };
type Side = 'left' | 'right';

function tag(material: Material): HTMLElement {
  return element('span', 'material', image(icons[material]), material);
}

function labelled(button: HTMLButtonElement, ...content: (Node | string)[]): HTMLButtonElement {
  button.append(...content);
  return button;
}

function picker(add: (rule: Rule) => void): HTMLElement {
  const draft: { left?: Material; right?: Material; comparison: Comparison; side: Side } = { comparison: '＝', side: 'left' };
  const slots = { left: action('', () => { draft.side = 'left'; paint(); }, 'slot'), right: action('', () => { draft.side = 'right'; paint(); }, 'slot') };
  const comparison = action('', () => {
    draft.comparison = draft.comparison === '＝' ? '≠' : '＝';
    paint();
  }, 'slot comparison');
  const palette = element('div', 'palette', ...materials.map((material) => labelled(action('', () => {
    draft[draft.side] = material;
    draft.side = draft.side === 'left' ? 'right' : 'left';
    paint();
  }, 'chip'), tag(material))));
  palette.setAttribute('role', 'group');
  palette.setAttribute('aria-label', '札');
  const submit = action('＋ 条件を足す', () => {
    if (draft.left && draft.right) add([draft.left, draft.comparison, draft.right]);
  });
  function paint(): void {
    for (const side of ['left', 'right'] as const) {
      const material = draft[side];
      slots[side].replaceChildren(material ? tag(material) : '？');
      slots[side].setAttribute('aria-label', `${side === 'left' ? '左' : '右'}の札 ${material ?? 'まだ選んでいない'}`);
      slots[side].setAttribute('aria-pressed', String(draft.side === side));
    }
    comparison.textContent = draft.comparison;
    comparison.setAttribute('aria-label', `比べ方 ${comparisonNames[draft.comparison]}`);
    submit.disabled = !(draft.left && draft.right);
  }
  paint();
  return element('div', 'picker', element('div', 'receiver-row', slots.left, comparison, slots.right), palette, submit);
}

function assembly(rules: Rule[]): HTMLElement {
  const list = element('ol', 'rules');
  function refresh(): void {
    list.replaceChildren(...rules.map((rule, index) => {
      const remove = action('外す', () => {
        rules.splice(index, 1);
        refresh();
      }, 'remove');
      remove.setAttribute('aria-label', `${rule.join(' ')} を外す`);
      return element('li', 'rule', tag(rule[0]), element('span', 'mark', rule[1]), tag(rule[2]), remove);
    }));
  }
  const add = picker((rule) => {
    rules.push(rule);
    refresh();
  });
  return element('div', 'console', element('h2', 'console-title', '受信台'),
    element('p', '', '条件が全部合う便だけ受け取る'), list, add);
}

function letterCard(record: ReceiptRecord, position: number): HTMLElement {
  const lines = orderCard(record).map(({ material, value }) =>
    element('div', 'card-line', element('dt', '', tag(material)), element('dd', '', value)));
  return element('article', 'letter',
    element('h3', '', `${position}便 ${record.order.number}番 ${record.order.command}`),
    element('dl', 'card-lines', ...lines), element('p', 'verdict', verdict(record)));
}

function report(records: ReceiptRecord[], failure: ReceiptRecord): HTMLElement {
  const card = element('div', '');
  const boats = records.map((record, index) => {
    const outcome = boatOutcome(record, failure);
    const boat = labelled(action('', () => { open(record, index); }, `boat ${outcomeClass[outcome]}`),
      image(outcomeIcons[outcome]), `${index + 1}便`);
    boat.setAttribute('aria-label', `${index + 1}便 ${outcome}`);
    boat.style.setProperty('--order', String(index));
    return boat;
  });
  function open(record: ReceiptRecord, index: number): void {
    card.replaceChildren(letterCard(record, index + 1));
    boats.forEach((boat, position) => boat.setAttribute('aria-pressed', String(position === index)));
  }
  const failed = records.indexOf(failure);
  open(failure, failed);
  const problem = failure.order.incident ?? '正しい合図が止められて、船が待っている！';
  return element('section', 'receiver-log',
    element('p', 'reaction', image('icons/alert.svg'), `${failed + 1}便 ${problem}`),
    element('ol', 'river', ...boats.map((boat) => element('li', '', boat))), card);
}

function install(desk: HTMLElement, incident: Incident, restore: () => void): void {
  const rules: Rule[] = [];
  const results = element('div', '');
  results.setAttribute('role', 'status');
  const board = assembly(rules);
  const trial = trialButton(() => {
    const { records, failure } = simulate(incident, rules);
    if (!failure) {
      restore();
      return;
    }
    if (!board.parentElement) trial.before(board);
    results.replaceChildren(report(records, failure));
    results.scrollIntoView({ block: 'nearest' });
  });
  const signal = element('p', 'lantern', prop('lantern-off'), '展望灯は消えている');
  const controls = element('div', 'station', signal, results, trial);
  desk.append(objective('船を安全に通そう'), requestScene('rio', [
    ['worried', '灯りが乱れて、船が止まってしまった！'],
    ['neutral', '正しい合図だけを、一度ずつ届けてほしいんだ。'],
  ], '受信台へ', controls));
}

export function realNames(): HTMLElement {
  const pairs = [['局のはんこ', '電子署名'], ['出した夜', '有効期限'], ['宛先', '宛先の確認'], ['使ったノート', '再送の防止']];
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
