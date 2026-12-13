import { expect, it } from 'vitest';
import { bridgeState } from '../../game/bridge';
import { readStop, saveStop } from '../../game/journey';

it('両方が入ると橋が下り、それ以外は足りない合図が分かる', () => {
  expect(bridgeState({ power: false, keeper: false })).toBe('off');
  expect(bridgeState({ power: true, keeper: false })).toBe('needsPermission');
  expect(bridgeState({ power: false, keeper: true })).toBe('needsPower');
  expect(bridgeState({ power: true, keeper: true })).toBe('down');
});

it('保存した到達地点だけを読み、未知の記録や保存エラーを扱う', () => {
  for (const stop of ['bridge', 'open', 'observatory', 'complete'] as const) {
    const records = new Map<string, string>();
    expect(saveStop({ setItem: (key, value) => { records.set(key, value); } }, stop)).toBe(true);
    expect(readStop({ getItem: (key) => records.get(key) ?? null })).toBe(stop);
  }
  expect(readStop({ getItem: () => 'other' })).toBeUndefined();
  expect(readStop({ getItem: () => { throw new Error('読めません'); } })).toBeUndefined();
  expect(saveStop({ setItem: () => { throw new Error('書けません'); } }, 'bridge')).toBe(false);
});
