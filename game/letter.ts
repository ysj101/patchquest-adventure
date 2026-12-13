import { element } from './dom';
import { orderCard, verdict } from './order-card';
import type { Material, ReceiptRecord } from './receiver';
import { prop } from './tools';

export const pictures: Record<Material, string> = {
  局のはんこと合う: 'authority-stamp', 添えた見本と合う: 'attached-sample', ノートにある: 'receipt-ledger',
  出した夜: 'night-clock', 今夜: 'night-clock', 宛先: 'destination-map', ここ: 'destination-map',
  はい: 'value-yes', いいえ: 'value-no',
};

function ledger(numbers: number[]): HTMLElement {
  const entries = numbers.length ? numbers.map((number) => `${number}番`).join('、') : 'まだ記録はない';
  return element('details', 'ledger', element('summary', '', '受信前の台帳を開く'), entries);
}

export function letterCard(record: ReceiptRecord, position: number): HTMLElement {
  const lines = orderCard(record).map(({ material, value }) =>
    element('div', 'card-line', element('dt', '', prop(pictures[material]), material), element('dd', '', value)));
  const heading = element('header', 'paper-head', prop('letter-open'),
    element('h3', '', `${position}便 ${record.order.number}番`), element('strong', '', record.order.command));
  return element('article', 'letter parchment', heading,
    element('p', '', `今夜の受信場所 ${record.evidence.ここ}`),
    element('dl', 'card-lines', ...lines), ledger(record.before), element('p', 'verdict', verdict(record)));
}
