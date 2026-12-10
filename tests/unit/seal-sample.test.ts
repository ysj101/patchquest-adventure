import { expect, it } from 'vitest';
import { archiveSeal, matchesSealStart, sealSampleLength } from '../../game/seal';

const fullWidth = (text: string) => text.replace(/[\x21-\x7e]/g, (char) => String.fromCharCode(char.charCodeAt(0) + 0xfee0));
const writings = (start: string) => [
  start, start.toUpperCase(), fullWidth(start), fullWidth(start.toUpperCase()),
  ` ${start} `, `\u3000${fullWidth(start)}\u3000`, `\t${start}\n`,
];

it('封印の先頭4文字は、全角・半角・大文字・前後の空白のどの書き方でも受け付ける', () => {
  const start = archiveSeal.slice(0, sealSampleLength);
  for (const typed of writings(start)) expect(matchesSealStart(typed, archiveSeal), typed).toBe(true);
});

it('先頭4文字と違う文字は、どの書き方でも受け付けない', () => {
  const start = archiveSeal.slice(0, sealSampleLength);
  const others = [start.slice(1), `${start}0`, start.replace(/.$/, '0'), archiveSeal.slice(1, 1 + sealSampleLength), 'zzzz'];
  for (const other of others) {
    for (const typed of writings(other)) expect(matchesSealStart(typed, archiveSeal), typed).toBe(false);
  }
});

it('空の入力や途中に空白を含む入力は受け付けない', () => {
  const start = archiveSeal.slice(0, sealSampleLength);
  for (const typed of ['', '\u3000', ' ', `${start.slice(0, 2)} ${start.slice(2)}`]) {
    expect(matchesSealStart(typed, archiveSeal), typed).toBe(false);
  }
});
