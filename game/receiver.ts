import type { Incident } from './incident';

export const materials = ['局のはんこと合う', '添えた見本と合う', 'ノートにある', 'はい', 'いいえ', '出した夜', '今夜', '宛先', 'ここ'] as const;
export type Material = typeof materials[number];
export type Comparison = '＝' | '≠';
export type Rule = readonly [Material, Comparison, Material];

function inspect(order: Incident['orders'][number], shift: number, ledger: Set<number>) {
  return {
    局のはんこと合う: order.trusted, 添えた見本と合う: order.attached,
    ノートにある: ledger.has(order.number), はい: true, いいえ: false,
    出した夜: order.issued, 今夜: shift, 宛先: order.destination, ここ: '霧の観測所',
  };
}

export function simulate({ orders, shift }: Incident, rules: readonly Rule[]) {
  const ledger = new Set<number>();
  const records = orders.map((order) => {
    const evidence = inspect(order, shift, ledger);
    const blocked = rules.find(([left, comparison, right]) =>
      (evidence[left] === evidence[right]) !== (comparison === '＝'));
    const before = [...ledger];
    if (!blocked) ledger.add(order.number);
    return { order, evidence, before, blocked };
  });
  const failure = records.find(({ order, blocked }) => Boolean(order.incident) !== Boolean(blocked));
  return { records, failure };
}

export type ReceiptRecord = ReturnType<typeof simulate>['records'][number];
