import type { Incident } from './incident';

export const materials = ['局の鍵で有効', '添付鍵で有効', '番号が台帳にある', 'はい', 'いいえ', '発行当番', '今の当番', '宛先', '現在地'] as const;
type Material = typeof materials[number];
export type Rule = readonly [Material, '一致' | '不一致', Material];

function inspect(order: Incident['orders'][number], shift: number, ledger: Set<number>) {
  return {
    局の鍵で有効: order.trusted, 添付鍵で有効: order.attached,
    番号が台帳にある: ledger.has(order.number), はい: true, いいえ: false,
    発行当番: order.issued, 今の当番: shift, 宛先: order.destination, 現在地: '霧の観測所',
  };
}

export function simulate({ orders, shift }: Incident, rules: readonly Rule[]) {
  const ledger = new Set<number>();
  const records = orders.map((order) => {
    const evidence = inspect(order, shift, ledger);
    const blocked = rules.find(([left, comparison, right]) =>
      (evidence[left] === evidence[right]) !== (comparison === '一致'));
    const before = [...ledger];
    if (!blocked) ledger.add(order.number);
    return { order, evidence, before, blocked };
  });
  const failure = records.find(({ order, blocked }) => Boolean(order.incident) !== Boolean(blocked));
  return { records, failure };
}
