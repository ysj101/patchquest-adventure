import { expect, it } from 'vitest';
import { generateIncident } from '../../game/incident';
import { boatOutcome, orderCard, verdict } from '../../game/order-card';
import { simulate } from '../../game/receiver';

const lastNight = 3;

it('当番が変わっても、手紙は日付を当番の数ではなく今夜か前の夜で示す', async () => {
  for (const shift of [1, 2, 65536]) {
    const { records } = simulate(await generateIncident(shift, 7), lastNight, new Set());
    const cards = records.map((record) => orderCard(record, shift));
    expect(cards.map((lines) => lines.find(({ item }) => item === '日付')?.value))
      .toEqual(['今夜', '前の夜', '今夜', '今夜', '今夜', '今夜']);
  }
});

it('手紙は、はんこ・見本・宛先・番号を示し、見本を添えるのは偽物だけ', async () => {
  const { records } = simulate(await generateIncident(9, 40), lastNight, new Set());
  const values = records.map((record) => orderCard(record, 9).map(({ value }) => value));
  expect(values).toEqual([
    ['合わない', 'あり', '今夜', '霧の観測所', '40番'],
    ['局のと合う', 'なし', '前の夜', '霧の観測所', '41番'],
    ['局のと合う', 'なし', '今夜', '灯橋', '42番'],
    ['局のと合う', 'なし', '今夜', '霧の観測所', '40番'],
    ['局のと合う', 'なし', '今夜', '霧の観測所', '40番'],
    ['局のと合う', 'なし', '今夜', '霧の観測所', '43番'],
  ]);
});

it('事故の便、止めた便、受け取った便を分け、止めた番か受け取ったことを示す', async () => {
  const incident = await generateIncident(3, 100);
  const open = simulate(incident, 0, new Set());
  expect(open.records.map((record) => boatOutcome(record, open.failure))).toEqual(['事故', '受け取った', '受け取った']);
  const strict = simulate(incident, 0, new Set(['はんこを見る', '見本を見る']));
  expect(strict.records.map((record) => boatOutcome(record, strict.failure))).toEqual(['止めた', '事故', '止めた']);
  expect(strict.records.map(verdict)).toEqual(['「はんこを見る」番が止めた → 合図なし → 船は待つ', '「見本を見る」番が止めた → 合図なし → 船は待つ', '「見本を見る」番が止めた → 合図なし → 船は待つ']);
  expect(open.records.map(verdict)).toEqual(Array(3).fill('受け取った → 灯りが点く → 船が進む'));
});
