import { action, element } from '../dom';
import { gateMap, keyTag, portArt } from './map';
import { canOpen, changeDoor, ends, firstMorning, giveKeys, people, ringBell, rings } from './routes';
import type { Door, Finding, Layout, Lock, Person } from './routes';
import { assignments, names, observation, places, request, settings, thresholds } from './story';

interface Picker {
  title: string;
  note: string;
  current: Lock;
  choices: readonly Lock[];
  choose: (lock: Lock) => void;
}

function pick(root: HTMLElement, spec: Picker): void {
  const popup = element('dialog', 'pq-popup parchment');
  popup.setAttribute('aria-label', spec.title);
  const close = () => { popup.close(); };
  const grid = element('div', 'pq-picks');
  for (const lock of spec.choices) {
    const button = action('', () => { close(); spec.choose(lock); }, 'pq-choice');
    button.append(keyTag(lock));
    button.setAttribute('aria-pressed', String(spec.current === lock));
    button.setAttribute('aria-label', settings[lock]);
    if (lock === 'barred') button.append('板でふさぐ');
    grid.append(button);
  }
  popup.append(element('h2', '', spec.title), element('p', '', spec.note), grid, action('やめる', close, 'secondary'));
  popup.addEventListener('close', () => { popup.remove(); }, { once: true });
  root.append(popup);
  popup.showModal();
  grid.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
}

function crew(layout: Layout, edit: (who: Person) => void, finding?: Finding): HTMLElement {
  const list = element('div', 'pq-crew');
  for (const who of people) {
    const row = action('', () => { edit(who); }, 'pq-member');
    row.dataset.person = who;
    if (finding?.who === who) row.classList.add('pq-witness');
    row.append(portArt(who === 'keeper' ? 'kai-neutral' : who),
      element('span', 'pq-job', element('strong', '', names[who]), assignments[who]), keyTag(layout.keys[who]));
    row.setAttribute('aria-label', `${names[who]}の鍵・${settings[layout.keys[who]]}、仕事は${assignments[who]}`);
    list.append(row);
  }
  return list;
}

function report(finding: Finding, index: number, count: number, next: () => void): HTMLElement {
  const [result, route] = observation(finding);
  const text = element('div', '', element('strong', '', result), element('p', '', route));
  const strip = element('div', 'pq-report pq-issue', text);
  if (count > 1) strip.append(action(`次の足取り ${index + 1} / ${count}`, next, 'pq-light'));
  return strip;
}

function help(root: HTMLElement): void {
  const book = element('dialog', 'pq-popup parchment', element('h2', '', '港番の頼み'),
    element('p', '', request), element('p', '', '道はすべて行き来できる。\n広間は全員、薬庫は薬師と港番、商庫は商人と港番が使う。'),
    element('p', '', '港番は毎朝、薬庫と商庫の間の点検通路も通る。\n扉の「赤と青」は一人で二つ持つと開く。'),
    element('p', '', '鐘を鳴らすと、遠回りも含めて通れる道をみんなが歩く。\n準備は何度でもやり直せる。'));
  book.setAttribute('aria-label', '港番の頼み');
  book.append(action('見取り図に戻る', () => { book.close(); }, 'gold'));
  book.addEventListener('close', () => { book.remove(); }, { once: true });
  root.append(book);
  book.showModal();
}

function doorNote(door: Door, layout: Layout): string {
  const [from, to] = ends[door];
  const canPass = people.filter((who) => canOpen(layout.keys[who], layout.locks[door])).map((who) => names[who]);
  return `${places[from]} ↔ ${places[to]}。\n今の持ち鍵で通れる人は${canPass.join('・') || 'いません'}。\n「赤と青」は両方必要。`;
}

type Commit = (value: Layout, note: string, selector: string) => void;

function editors(desk: HTMLElement, layout: Layout, commit: Commit) {
  function adjust(door: Door): void {
    pick(desk, {
      title: `${thresholds[door]}の錠`, note: doorNote(door, layout), current: layout.locks[door],
      choices: door === 'passage' ? [...rings, 'barred'] : rings,
      choose: (value) => {
        if (value === layout.locks[door]) return;
        commit(changeDoor(layout, door, value), `${thresholds[door]}の錠を「${settings[value]}」にした。`, `[data-door="${door}"]`);
      },
    });
  }
  function equip(who: Person): void {
    pick(desk, {
      title: `${names[who]}の鍵`, note: `担当は${assignments[who]}。\n同じ鍵は何人にも渡せる。`,
      current: layout.keys[who], choices: rings,
      choose: (value) => {
        if (value === 'barred' || value === layout.keys[who]) return;
        commit(giveKeys(layout, who, value), `${names[who]}の鍵を「${settings[value]}」にした。`, `[data-person="${who}"]`);
      },
    });
  }
  return { adjust, equip };
}

function fittings(desk: HTMLElement, test: () => void, rewind: () => void) {
  const run = action('朝の鐘を鳴らす', test, 'gold pq-bell');
  run.prepend(portArt('bell'));
  const undo = action('一手戻す', rewind, 'pq-light');
  const rules = action('依頼を読み返す', () => { help(desk); }, 'pq-light');
  const status = element('div', 'pq-feedback');
  status.setAttribute('role', 'status');
  status.tabIndex = -1;
  const surface = element('div', 'pq-surface');
  const roster = element('div', 'pq-roster');
  const actors = element('aside', 'pq-aside',
    element('h2', '', '朝の当番', element('small', '', '行き先と持ち鍵')), roster,
    element('div', 'pq-smallbar', rules, undo), run);
  desk.append(element('div', 'pq-left', surface, status), actors);
  return { undo, rules, status, surface, roster };
}

export function workbench(deliver: () => void): HTMLElement {
  const desk = element('div', 'pq-desk');
  const changes: Layout[] = [];
  let layout = firstMorning;
  let issues: Finding[] = [];
  let current = 0;
  let message = '扉と人を選んで、錠と鍵を替えよう。\n誰もが荷揚げ場から出発だ。';
  const { undo, rules, status, surface, roster } = fittings(desk, test, rewind);
  function test(): void {
    issues = ringBell(layout);
    current = 0;
    if (!issues.length) { deliver(); return; }
    paint();
    status.focus();
  }
  function rewind(): void {
    const before = changes.pop();
    if (before) apply(before, '一つ前の配置に戻した。');
    if (undo.disabled) rules.focus();
  }
  function next(): void {
    current = (current + 1) % issues.length;
    paint();
    status.querySelector('button')?.focus();
  }
  function apply(value: Layout, note: string, selector?: string): void {
    layout = value;
    issues = [];
    current = 0;
    message = note;
    paint();
    if (selector) desk.querySelector<HTMLElement>(selector)?.focus();
  }
  function paint(): void {
    const { adjust, equip } = editors(desk, layout, (value, note, selector) => {
      changes.push(layout);
      apply(value, note, selector);
    });
    const finding = issues[current];
    surface.replaceChildren(gateMap(layout, adjust, finding));
    roster.replaceChildren(crew(layout, equip, finding));
    undo.disabled = !changes.length;
    status.replaceChildren(finding ? report(finding, current, issues.length, next) :
      element('div', 'pq-report', portArt('kai-neutral'), element('p', '', message)));
  }
  paint();
  return desk;
}
