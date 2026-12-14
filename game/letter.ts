import { element } from './dom';
import { type LetterItem, orderCard, verdict } from './order-card';
import type { Guard, ReceiptRecord } from './receiver';
import { prop } from './tools';

export const guardPictures: Record<Guard, string> = {
  はんこを見る: 'authority-stamp', 見本を見る: 'attached-sample', 日付を見る: 'night-clock',
  宛先を見る: 'destination-map', 番号を書く: 'receipt-ledger',
};
const itemPictures: Record<LetterItem, string> = {
  はんこ: 'authority-stamp', 見本: 'attached-sample', 日付: 'night-clock', 宛先: 'destination-map', 番号: 'receipt-ledger',
};

export function letterCard(record: ReceiptRecord, position: number, shift: number): HTMLElement {
  const lines = orderCard(record, shift).map(({ item, value }) =>
    element('div', 'card-line', element('dt', '', prop(itemPictures[item]), item), element('dd', '', value)));
  const heading = element('header', 'paper-head', prop('letter-open'), element('h3', '', `${position}便の手紙`));
  return element('article', 'letter parchment', heading, element('p', '', `指令：${position}便に灯りで合図を送れ`),
    element('dl', 'card-lines', ...lines), element('p', 'verdict', verdict(record)));
}
