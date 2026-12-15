import { readStop, saveStop } from '../../game/journey';
import { expect, it } from 'vitest';

it('観測所までの記録と川港の二地点を同じ保存先で往復できる', () => {
  const memory = new Map<string, string>();
  const store = {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, stop: string) => { memory.set(key, stop); },
  };
  for (const place of ['bridge', 'open', 'observatory', 'complete', 'port', 'port-open'] as const) {
    expect(saveStop(store, place)).toBe(true);
    expect(readStop(store)).toBe(place);
  }
  expect([...memory.keys()]).toEqual(['patchquest-lantern-journey']);
});

it('壊れた記録や保存不能のときは勝手にクリアさせない', () => {
  const fail = (): never => { throw new Error('保存不可'); };
  expect(readStop({ getItem: () => 'port-invalid' })).toBeUndefined();
  expect(readStop({ getItem: fail })).toBeUndefined();
  expect(saveStop({ setItem: fail }, 'port-open')).toBe(false);
});
