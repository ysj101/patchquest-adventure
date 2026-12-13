import type { Material, ReceiptRecord } from './receiver';

export type BoatOutcome = '受け取った' | '止めた' | '事故';

const answer = (valid: boolean) => valid ? 'はい' : 'いいえ';

export function orderCard({ evidence }: ReceiptRecord): { material: Material; value: string }[] {
  return [
    { material: '局のはんこと合う', value: answer(evidence.局のはんこと合う) },
    { material: '添えた見本と合う', value: answer(evidence.添えた見本と合う) },
    { material: '出した夜', value: evidence.出した夜 === evidence.今夜 ? '今夜' : '前の夜' },
    { material: '宛先', value: evidence.宛先 },
    { material: 'ノートにある', value: answer(evidence.ノートにある) },
  ];
}

export function boatOutcome(record: ReceiptRecord, failure: ReceiptRecord | undefined): BoatOutcome {
  if (record === failure) return '事故';
  return record.blocked ? '止めた' : '受け取った';
}

export function verdict({ blocked }: ReceiptRecord): string {
  return blocked ? `止めた条件：${blocked.join(' ')}` : '受け取って、ノートに番号を書いた';
}
