import type { ReceiptRecord } from './receiver';

export type BoatOutcome = '受け取った' | '止めた' | '事故';
export type LetterItem = 'はんこ' | '見本' | '日付' | '宛先' | '番号';

export function orderCard({ order }: Pick<ReceiptRecord, 'order'>, shift: number): { item: LetterItem; value: string }[] {
  return [
    { item: 'はんこ', value: order.trusted ? '局のと合う' : '合わない' },
    { item: '見本', value: order.sampled ? 'あり' : 'なし' },
    { item: '日付', value: order.issued === shift ? '今夜' : '前の夜' },
    { item: '宛先', value: order.destination },
    { item: '番号', value: `${order.number}番` },
  ];
}

export function boatOutcome(record: ReceiptRecord, failure: ReceiptRecord | undefined): BoatOutcome {
  if (record === failure) return '事故';
  return record.blockedBy ? '止めた' : '受け取った';
}

export function verdict({ blockedBy }: ReceiptRecord): string {
  return blockedBy ? `「${blockedBy}」番が止めた → 合図なし → 船は待つ` : '受け取った → 灯りが点く → 船が進む';
}
