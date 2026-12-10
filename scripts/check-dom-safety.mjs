// ゲーム画面への文字列の挿入と評価に、危険な API を使っていないかを確認する。
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { listFiles } from './scan.mjs';

const FORBIDDEN = [/\.innerHTML\s*=/, /\.outerHTML\s*=/, /\.srcdoc\s*=/, /\b(innerHTML|outerHTML|srcdoc)\s*:/, /insertAdjacentHTML/, /document\.write/, /\beval\s*\(/, /new\s+Function\s*\(/];

async function findUnsafeDom() {
  const violations = [];
  for (const path of await listFiles('game', ['.ts'])) {
    const lines = (await readFile(path, 'utf8')).split('\n');
    lines.forEach((line, index) => FORBIDDEN.some((pattern) => pattern.test(line)) && violations.push(`${path}:${index + 1}: ${line.trim()}`));
  }
  return violations;
}

export async function assertDomSafety() {
  const violations = await findUnsafeDom();
  for (const v of violations) console.error(`HTML として挿入する API は使えません: ${v}`);
  if (violations.length > 0) process.exit(1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await assertDomSafety();
  console.log('ゲームに危険な DOM 操作はありません');
}
