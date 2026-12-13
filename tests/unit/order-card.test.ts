import { expect, it } from 'vitest';
import { generateIncident } from '../../game/incident';
import { boatOutcome, orderCard, verdict } from '../../game/order-card';
import { type Rule, simulate } from '../../game/receiver';

const solution: Rule[] = [
  ['局のはんこと合う', '＝', 'はい'], ['出した夜', '＝', '今夜'],
  ['宛先', '＝', 'ここ'], ['ノートにある', '＝', 'いいえ'],
];

it('当番が変わっても、便の札は出した夜を今夜か前の夜で示し、大きな当番の数を出さない', async () => {
  for (const shift of [1, 2, 65536]) {
    const { records } = simulate(await generateIncident(shift, 7), solution);
    const cards = records.map(orderCard);
    expect(cards.map((lines) => lines.find(({ material }) => material === '出した夜')?.value))
      .toEqual(['今夜', '今夜', '前の夜', '今夜', '今夜', '今夜', '今夜']);
    expect(cards.flat().some(({ value }) => value.includes(String(shift)))).toBe(false);
  }
});

it('便の札は、はんこと見本の照合、宛先、受け取る前のノートを示す', async () => {
  const { records } = simulate(await generateIncident(9, 40), solution);
  const value = (index: number, material: string) =>
    records[index] && orderCard(records[index]).find((line) => line.material === material)?.value;
  expect([value(0, '局のはんこと合う'), value(0, '添えた見本と合う')]).toEqual(['いいえ', 'はい']);
  expect([value(1, '局のはんこと合う'), value(1, '添えた見本と合う')]).toEqual(['いいえ', 'いいえ']);
  expect(value(3, '宛先')).toBe('灯橋');
  expect([value(4, 'ノートにある'), value(5, 'ノートにある')]).toEqual(['いいえ', 'はい']);
});

it('事故の便、止めた便、受け取った便を分け、止めた条件か受け取ったことを示す', async () => {
  const incident = await generateIncident(3, 100);
  const open = simulate(incident, []);
  expect(open.records.map((record) => boatOutcome(record, open.failure)))
    .toEqual(['事故', '受け取った', '受け取った', '受け取った', '受け取った', '受け取った', '受け取った']);
  const partial = simulate(incident, solution.slice(0, 1));
  expect(partial.records.map((record) => boatOutcome(record, partial.failure)))
    .toEqual(['止めた', '止めた', '事故', '受け取った', '受け取った', '受け取った', '受け取った']);
  expect(partial.records.slice(0, 3).map(verdict))
    .toEqual(['止めた条件：局のはんこと合う ＝ はい', '止めた条件：局のはんこと合う ＝ はい', '受け取って、ノートに番号を書いた']);
  const solved = simulate(incident, solution);
  expect(solved.records.map((record) => boatOutcome(record, solved.failure)))
    .toEqual(['止めた', '止めた', '止めた', '止めた', '受け取った', '止めた', '受け取った']);
});
