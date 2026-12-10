import { expect, it } from 'vitest';
import { bridgeDown, inspectBridge } from '../../game/bridge';
import { readStop, saveStop } from '../../game/journey';
import { archiveSeal, letterSeal } from '../../game/seal';

it('両方の合図を受ける橋は、四通りのうち両方が入った時だけ下りる', () => {
  for (const power of [false, true]) {
    for (const keeper of [false, true]) {
      expect(bridgeDown('both', { power, keeper })).toBe(power && keeper);
    }
  }
  expect(inspectBridge('both')).toBeUndefined();
  expect(inspectBridge('either')).toEqual({ power: true, keeper: false });
  expect(inspectBridge('disconnected')).toEqual({ power: true, keeper: true });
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

it('便りの控えの封印は同じ文にだけ合い、一文字変えると一致しない', async () => {
  const original = '霧が明けたら、川沿いの展望灯をともしてください。';
  expect(await letterSeal(original)).toBe(archiveSeal);
  expect(await letterSeal(original.replace('川', '山'))).not.toBe(archiveSeal);
});
