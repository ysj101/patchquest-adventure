import { expect, it } from 'vitest';
import { nextOverlay, readOverlay } from '../../game/overlay-history';

it('地図とタイトルの履歴の記録だけを読み、深さを保つ', () => {
  expect(readOverlay({ overlay: 'map', depth: 1 })).toEqual({ overlay: 'map', depth: 1 });
  expect(readOverlay({ overlay: 'title', depth: 2 })).toEqual({ overlay: 'title', depth: 2 });
});

it('冒険の場面の記録や壊れた記録は、地図でもタイトルでもないと読む', () => {
  for (const state of [
    null, undefined, 'map', 1, [], {}, { overlay: 'map' }, { depth: 1 },
    { overlay: 'bridge', depth: 1 }, { overlay: 'map', depth: 0 }, { overlay: 'map', depth: -1 },
    { overlay: 'map', depth: 1.5 }, { overlay: 'map', depth: '1' }, { overlay: 'map', depth: Number.NaN },
  ]) {
    expect(readOverlay(state), JSON.stringify(state)).toBeUndefined();
  }
});

it('冒険の場面から開くと一段目、重ねて開くと一段深くなる', () => {
  expect(nextOverlay(undefined, 'map')).toEqual({ overlay: 'map', depth: 1 });
  expect(nextOverlay({ overlay: 'map', depth: 1 }, 'title')).toEqual({ overlay: 'title', depth: 2 });
  expect(nextOverlay({ overlay: 'title', depth: 2 }, 'map')).toEqual({ overlay: 'map', depth: 3 });
});

it('今と同じものを開くときは、履歴を積まない', () => {
  expect(nextOverlay({ overlay: 'map', depth: 1 }, 'map')).toBeUndefined();
  expect(nextOverlay({ overlay: 'title', depth: 2 }, 'title')).toBeUndefined();
});
