import { element } from './dom';
import { type LetterItem, orderCard, verdict } from './order-card';
import type { Incident } from './incident';
import { type Guard, nightOrders, type ReceiptRecord } from './receiver';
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

export function tonightLetters(incident: Incident, night: number, name: string): HTMLTableElement {
  const letters = nightOrders(incident, night).map((order) => orderCard({ order }, incident.shift));
  const first = letters[0];
  if (!first) throw new Error(`${name}の手紙がありません`);
  const labels = first.map(({ item }) => element('th', '', item));
  const rows = letters.map((lines, index) => element('tr', '',
    element('th', '', `${index + 1}便`), ...lines.map(({ value }) => element('td', '', value))));
  return element('table', '', element('caption', '', `今夜の手紙（${name}）・各便への点灯指令`),
    element('thead', '', element('tr', '', element('th', '', '便'), ...labels)), element('tbody', '', ...rows));
}
