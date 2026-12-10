import { expect, it } from 'vitest';
import { assertGameBoundary } from '../../scripts/check-boundaries.mjs';

it('ゲーム内に閉じたバンドル入力を受け付ける', () => {
  expect(() => assertGameBoundary({ 'game/main.ts': {}, 'game/bridge.ts': {} })).not.toThrow();
});

it('ゲーム外のコードが公開物に含まれるとビルドを止める', () => {
  expect(() => assertGameBoundary({ 'game/main.ts': {}, 'scripts/private-test.mjs': {} })).toThrow('scripts/private-test.mjs');
});
