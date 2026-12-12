import { expect, it } from 'vitest';
import { generateIncident } from '../../game/incident';
import { type Rule, simulate } from '../../game/receiver';

const rules: Rule[] = [
  ['局の鍵で有効', '一致', 'はい'], ['発行当番', '一致', '今の当番'],
  ['宛先', '一致', '現在地'], ['番号が台帳にある', '一致', 'いいえ'],
];

it('当番と番号と鍵が変わっても正しい便だけを一度ずつ通し、拒否した番号は記さない', async () => {
  for (const shift of [1, 2, 19, 65536]) {
    const first = 65537 - shift;
    const incident = await generateIncident(shift, first);
    const { records, failure } = simulate(incident, rules);
    expect(failure).toBeUndefined();
    expect(records.map(({ blocked }) => !blocked)).toEqual([false, false, false, false, true, false, true]);
    expect(records.map(({ before }) => before)).toEqual([[], [], [], [], [], [first], [first]]);
    expect(records.map(({ order }) => [order.trusted, order.attached]).slice(0, 3))
      .toEqual([[false, true], [false, false], [true, true]]);
    const alternative: Rule[] = [['番号が台帳にある', '不一致', 'はい'], ...rules.slice(0, 3)];
    expect(simulate(incident, alternative).failure).toBeUndefined();
    rules.forEach((_, index) => {
      const missing = simulate(incident, rules.filter((__, position) => position !== index));
      expect(missing.failure).toBe(missing.records[[0, 2, 3, 5][index] ?? -1]);
    });
  }
});

it('添付鍵を信じると偽物を通し、全拒否は正常便を止める', async () => {
  const incident = await generateIncident(34, 12);
  const weak = simulate(incident, [['添付鍵で有効', '一致', 'はい'], ...rules.slice(1)]);
  expect(weak.failure).toBe(weak.records[0]);
  expect(weak.records[1]?.blocked).toBeDefined();
  const deny = simulate(incident, [['はい', '一致', 'いいえ']]);
  expect(deny.failure).toBe(deny.records[4]);
});
