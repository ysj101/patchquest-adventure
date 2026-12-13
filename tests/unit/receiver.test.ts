import { expect, it } from 'vitest';
import { generateIncident } from '../../game/incident';
import { type Guard, guards, nights, simulate } from '../../game/receiver';

const answers: Guard[][] = [
  ['はんこを見る'], ['はんこを見る', '日付を見る'],
  ['はんこを見る', '日付を見る', '宛先を見る'], ['はんこを見る', '日付を見る', '宛先を見る', '番号を書く'],
];

it('当番と番号と鍵が変わっても、夜ごとに一人ずつ番を足せば、困りごとの船だけを止める', async () => {
  for (const shift of [1, 2, 19, 65536]) {
    const incident = await generateIncident(shift, 65537 - shift);
    answers.forEach((answer, night) => {
      const { records, failure } = simulate(incident, night, new Set(answer));
      expect(failure).toBeUndefined();
      expect(records.map(({ order, blockedBy }) => [order.trouble ?? '正常', blockedBy ?? '受け取った']))
        .toEqual([
          ['偽物', 'はんこを見る'], ['前の夜', '日付を見る'], ['よそ宛', '宛先を見る'],
          ['正常', '受け取った'], ['二度目', '番号を書く'], ['正常', '受け取った'],
        ].filter(([trouble]) => trouble === '正常' || nights.slice(0, night + 1).some((plan) => plan.trouble === trouble)));
    });
  }
});

it('その夜に足すべき番がいないと、その夜の困りごとの船が事故になる', async () => {
  const incident = await generateIncident(7, 300);
  nights.forEach(({ trouble }, night) => {
    const { failure } = simulate(incident, night, new Set(answers[night - 1] ?? []));
    expect(failure?.order.trouble).toBe(trouble);
    expect(failure?.order.symptom).toBeTruthy();
  });
});

it('見本を見る番は偽物を通し、見本のない正しい船を止めるので、全部の番を置くと失敗する', async () => {
  const incident = await generateIncident(34, 12);
  const sample = simulate(incident, 0, new Set(['見本を見る']));
  expect(sample.failure?.order.trouble).toBe('偽物');
  expect(sample.records[1]?.blockedBy).toBe('見本を見る');
  for (const night of nights.keys()) {
    const all = simulate(incident, night, new Set(guards));
    expect(all.failure?.order.trouble).toBeUndefined();
    expect(all.failure?.blockedBy).toBe('見本を見る');
  }
});

it('はんこを見ずに番号を書くと、偽物の番号を記して同じ番号の正しい船を止める', async () => {
  const { records } = simulate(await generateIncident(5, 40), 0, new Set(['番号を書く']));
  expect(records.map(({ blockedBy }) => blockedBy)).toEqual([undefined, '番号を書く', undefined]);
});

it('範囲の外の夜は、はっきり失敗する', async () => {
  const incident = await generateIncident(1, 1);
  for (const night of [-1, nights.length, 0.5, Number.NaN]) {
    expect(() => simulate(incident, night, new Set())).toThrow(RangeError);
  }
});
