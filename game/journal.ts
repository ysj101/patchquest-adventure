import { action, element } from './dom';
import { prop } from './tools';
import type { Stop } from './journey';

const bridge = ['power-crystal', '電源と許可', '論理積', '橋を下ろすには、電源もミナの許可も必要だった。', 'すべての条件がそろったときにだけ成り立つのが論理積（AND）だ。'] as const;
const observatory = [
  ['authority-stamp', '局の印章', '電子署名', '局の印章に当たるのは、信頼済みの公開鍵で署名を確かめた結果だ。', '手紙に添えた鍵だけでは、別の人も自分の署名を本物に見せられる。'],
  ['night-clock', '出した夜', '有効期限', '発行した当番と今の当番を比べ、前の合図を止めた。', 'ここでは実際の日時を使わず、当番で有効な期間を表している。'],
  ['destination-map', '手紙の宛先', '宛先の確認', '局が出した合図でも、灯橋宛てなら観測所の灯りは動かさない。'],
  ['receipt-ledger', '受信台帳', '再送の防止', '受け取った番号だけを記録して、同じ番号の合図が再び届いたら止める。', '拒んだ便の番号は書かないので、同じ番号の正しい便を受け取れる。'],
] as const;

function entry([icon, name, term, ...lines]: readonly [string, string, string, ...string[]]): HTMLElement {
  return element('section', 'journal-entry', prop(icon),
    element('div', '', element('h3', '', name), element('strong', '', term), ...lines.map((line) => element('p', '', line))));
}

export function journal(stop: Stop): HTMLElement {
  const book = element('dialog', 'journal parchment');
  book.setAttribute('aria-label', '冒険手帳');
  const close = action('閉じる', () => book.close(), 'gold');
  book.append(element('header', 'paper-head', prop('adventure-journal'), element('h2', '', '冒険手帳'), close), entry(bridge));
  if (stop === 'complete') {
    book.append(...observatory.map(entry), element('p', '', 'この物語では証明書の検証や公開鍵の配布は扱っていない。'));
  }
  const open = action('冒険手帳', () => book.showModal(), 'book-tab');
  open.prepend(prop('adventure-journal'));
  return element('div', 'journal-control', open, book);
}
