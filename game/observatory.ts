import { objective, portrait, requestScene } from './dialogue';
import { prop, trialButton } from './tools';
import { action, element, image } from './dom';
import { generateIncident, type Incident } from './incident';
import { letterCard, pictures } from './letter';
import { type BoatOutcome, boatOutcome } from './order-card';
import { type Comparison, type Material, materials, type ReceiptRecord, type Rule, simulate } from './receiver';

const outcomes: Record<BoatOutcome, string> = { 受け取った: '通過', 止めた: '停止', 事故: '事故' };
const outcomeClass: Record<BoatOutcome, string> = { 受け取った: 'passed', 止めた: 'stopped', 事故: 'accident' };
const labels: Record<Material, string> = {
  局のはんこと合う: '局の印章', 添えた見本と合う: '添付の見本', ノートにある: '受信台帳',
  はい: 'はい', いいえ: 'いいえ', 出した夜: '出した夜', 今夜: '今夜', 宛先: '手紙の宛先', ここ: 'この観測所',
};
const comparisonNames: Record<Comparison, string> = { '＝': '同じ', '≠': 'ちがう' };
type Side = 'left' | 'right';

function tag(material: Material): HTMLElement {
  const tile = element('span', 'material', prop(pictures[material]), labels[material]);
  tile.title = material;
  return tile;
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
      const direction = side === 'left' ? '左' : '右';
      slots[side].replaceChildren(material ? tag(material) : `${direction}の札`);
      slots[side].setAttribute('aria-label', `${direction}の札 ${material ? labels[material] : 'まだ選んでいない'}`);
      slots[side].setAttribute('aria-pressed', String(draft.side === side));
    }
    comparison.replaceChildren(element('strong', '', draft.comparison), element('span', '', comparisonNames[draft.comparison]));
    comparison.setAttribute('aria-label', `比べ方 ${comparisonNames[draft.comparison]}`);
    submit.disabled = !(draft.left && draft.right);
  }
  paint();
  return element('div', 'picker', element('div', 'receiver-row', slots.left, comparison, slots.right), palette, submit);
}

function assembly(rules: Rule[]): HTMLElement {
  const list = element('ol', 'rules');
  const empty = element('p', 'empty', '札がないので、どの便も通る。');
  list.setAttribute('aria-live', 'polite');
  function refresh(): void {
    empty.hidden = rules.length > 0;
    list.replaceChildren(...rules.map((rule, index) => {
      const remove = action('外す', () => {
        rules.splice(index, 1);
        refresh();
        const remaining = list.querySelectorAll('button');
        const target = remaining[index] ?? remaining[index - 1] ?? add.querySelector('button');
        target?.focus();
      }, 'remove');
      remove.setAttribute('aria-label', `${labels[rule[0]]} ${rule[1]} ${labels[rule[2]]} を外す`);
      return element('li', 'rule', tag(rule[0]), element('span', 'mark', rule[1]), tag(rule[2]), remove);
    }));
  }
  const add = picker((rule) => {
    rules.push(rule);
    refresh();
  });
  return element('div', 'wood bench', element('h2', '', '受信台'),
    element('p', '', '条件が全部合う便だけ受け取る。'), empty, list, add);
}

function report(records: ReceiptRecord[], failure: ReceiptRecord): HTMLElement {
  const card = element('div', '');
  card.setAttribute('aria-live', 'polite');
  const boats = records.map((record, index) => {
    const outcome = boatOutcome(record, failure);
    const boat = labelled(action('', () => { open(record, index); }, `boat ${outcomeClass[outcome]}`),
      prop('cargo-boat'), `${index + 1}便`, element('span', '', outcomes[outcome]));
    boat.setAttribute('aria-label', `${index + 1}便 ${outcomes[outcome]}`);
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
    element('p', 'reaction', portrait('rio', 'worried'), `${failed + 1}便 ${problem}`),
    element('p', 'mail', prop('letter-sealed'), '船を選んで手紙を読む'),
    element('ol', 'river', ...boats.map((boat) => element('li', '', boat))), card);
}

function install(desk: HTMLElement, incident: Incident, restore: () => void): void {
  const rules: Rule[] = [];
  const results = element('div', '');
  const board = assembly(rules);
  const trial = trialButton(() => {
    const { records, failure } = simulate(incident, rules);
    if (!failure) {
      restore();
      return;
    }
    if (!board.parentElement) trial.before(board);
    results.replaceChildren(report(records, failure));
    const message = results.querySelector('.reaction');
    if (message instanceof HTMLElement) {
      message.tabIndex = -1;
      message.focus();
    }
  });
  const signal = element('p', 'lantern', prop('lantern-off'), '展望灯は消えている');
  const controls = element('div', 'station', element('div', 'evidence', signal, results), element('div', 'workshop', trial));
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
