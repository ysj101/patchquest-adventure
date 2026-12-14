import type { Incident, Trouble } from './incident';

export const guards = ['はんこを見る', '見本を見る', '日付を見る', '宛先を見る', '番号を書く'] as const;
export type Guard = typeof guards[number];
type Order = Incident['orders'][number];

export const nights = [
  { name: '一夜目', trouble: '偽物' }, { name: '二夜目', trouble: '前の夜' },
  { name: '三夜目', trouble: 'よそ宛' }, { name: '四夜目', trouble: '二度目' },
] as const satisfies readonly { name: string; trouble: Trouble }[];

const stops: Record<Guard, (order: Order, shift: number, received: ReadonlySet<number>) => boolean> = {
  はんこを見る: (order) => !order.trusted,
  見本を見る: (order) => !order.sampled,
  日付を見る: (order, shift) => order.issued !== shift,
  宛先を見る: (order) => order.destination !== '霧の観測所',
  番号を書く: (order, _, received) => received.has(order.number),
};

export function nightOrders({ orders }: Incident, night: number): Order[] {
  if (!Number.isInteger(night) || night < 0 || night >= nights.length) throw new RangeError(`夜の番号が範囲外です：${night}`);
  const troubles: readonly Trouble[] = nights.slice(0, night + 1).map(({ trouble }) => trouble);
  return orders.filter(({ trouble }) => !trouble || troubles.includes(trouble));
}

export function simulate(incident: Incident, night: number, placed: ReadonlySet<Guard>) {
  const received = new Set<number>();
  const records = nightOrders(incident, night).map((order) => {
    const blockedBy = guards.find((guard) => placed.has(guard) && stops[guard](order, incident.shift, received));
    if (!blockedBy) received.add(order.number);
    return { order, blockedBy };
  });
  const failure = records.find(({ order, blockedBy }) => Boolean(order.trouble) !== Boolean(blockedBy));
  return { records, failure };
}

export type ReceiptRecord = ReturnType<typeof simulate>['records'][number];
