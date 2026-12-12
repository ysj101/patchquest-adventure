import { action, element, image } from './dom';
import { generateIncident, type Incident } from './incident';
import { materials, type Rule, simulate } from './receiver';

type RecordEntry = ReturnType<typeof simulate>['records'][number];

function selector<Value extends string>(name: string, values: readonly Value[]) {
  const select = element('select', '', ...values.map((value) => element('option', '', value)));
  select.setAttribute('aria-label', name);
  return {
    select,
    read(): Value {
      const value = values[select.selectedIndex];
      if (!value) throw new Error(`${name}が選ばれていません`);
      return value;
    },
  };
}

function assembly(rules: Rule[]) {
  const left = selector('左の材料', materials);
  const comparison = selector('比較', ['一致', '不一致'] as const);
  const right = selector('右の材料', materials);
  const list = element('div', 'receiver-row');
  function refresh(): void {
    list.replaceChildren(...rules.map((rule, index) => action(`${rule.join(' ')} を外す`, () => {
      rules.splice(index, 1);
      refresh();
    })));
  }
  const add = action('条件を追加', () => {
    rules.push([left.read(), comparison.read(), right.read()]);
    refresh();
  });
  return element('div', 'console', '受信台 すべての条件が合うと受け取り、番号を台帳に記す',
    element('div', 'receiver-row', left.select, comparison.select, right.select, add), list);
}

function describe({ order, evidence, before, blocked }: RecordEntry) {
  const answer = (valid: boolean) => valid ? 'はい' : 'いいえ';
  return element('div', 'speech',
    element('p', '', `第${order.number}号 ${order.command} 宛先：${order.destination} 発行当番：${order.issued}`),
    element('p', '', `現在地：${evidence.現在地} 今の当番：${evidence.今の当番} 受信前の台帳：${before.join('、') || '空'}`),
    element('p', '', `署名は局の鍵で有効：${answer(order.trusted)} 添付鍵で有効：${answer(order.attached)}`),
    element('strong', '', blocked ? `拒否 満たさない条件：${blocked.join(' ')}` : '受理して台帳に記録'));
}

function report(records: RecordEntry[], failure: RecordEntry) {
  const detail = element('div', '', describe(failure));
  const choices = records.map((record, index) => action(`${index + 1}便`, () => {
    detail.replaceChildren(describe(record));
    choices.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
  }));
  choices.forEach((button, position) => button.setAttribute('aria-pressed', String(records[position] === failure)));
  const problem = failure.order.incident ?? '必要な合図が届かず船が待っている！';
  return element('section', 'receiver-log',
    element('p', 'reaction', `${records.indexOf(failure) + 1}便目 ${problem}`),
    element('div', 'receiver-row', '前回の受信記録', ...choices), detail);
}

function install(desk: HTMLElement, incident: Incident, restore: () => void): void {
  const rules: Rule[] = [];
  const results = element('div', '');
  results.setAttribute('role', 'status');
  const board = assembly(rules);
  board.hidden = true;
  const trial = action('試運転する', () => {
    const { records, failure } = simulate(incident, rules);
    if (!failure) {
      restore();
      return;
    }
    board.hidden = false;
    results.replaceChildren(report(records, failure));
    results.scrollIntoView({ block: 'nearest' });
  }, 'gold');
  desk.append(element('p', 'speech', '本編 リオ「展望灯が乱れて船が止まった！', element('br', ''),
    '必要な点灯指令だけを一度ずつ届けて」'), results, board, trial);
}

export function mistObservatory(restore: () => void): HTMLElement {
  const desk = element('div', 'observatory-desk');
  const scene = element('section', 'scene arrival-scene',
    element('h1', 'place-title', '霧の観測所'),
    image('characters/explorer-back.png', 'traveller observatory-traveller'), desk);
  async function prepare(): Promise<void> {
    desk.replaceChildren(element('p', 'speech', '指令を受信中…'));
    try {
      const [shift, first] = crypto.getRandomValues(new Uint16Array(2));
      if (shift === undefined || first === undefined) throw new Error('当番と番号を作れません');
      const incident = await generateIncident(shift + 1, first + 1);
      desk.replaceChildren();
      install(desk, incident, restore);
    } catch {
      desk.replaceChildren(element('p', 'speech', '署名を準備できませんでした。', element('br', ''),
        '安全な接続で開いてください。'), action('受信し直す', () => { void prepare(); }));
    }
  }
  void prepare();
  return scene;
}
