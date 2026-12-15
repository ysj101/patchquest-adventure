import { describe, expect, it } from 'vitest';
import { canOpen, changeDoor, firstMorning, giveKeys, ringBell, walks, type Layout } from '../../game/port/routes';

const open: Layout = {
  locks: { entrance: 'none', front: 'red', store: 'blue', back: 'red', passage: 'both' },
  keys: firstMorning.keys,
};

describe('川港の朝', () => {
  it('錠に必要な鍵を同じ人が全部持つ', () => {
    expect(canOpen('none', 'none')).toBe(true);
    expect(canOpen('red', 'both')).toBe(false);
    expect(canOpen('blue', 'red')).toBe(false);
    expect(canOpen('both', 'both')).toBe(true);
    expect(canOpen('both', 'barred')).toBe(false);
  });
  it('朝の配置では、船員は広間に入れず、裏口から薬庫へ入れてしまう', () => {
    const issues = ringBell(firstMorning);
    expect(issues).toContainEqual(expect.objectContaining({
      who: 'sailor', kind: 'missing', target: 'hall', blocked: ['entrance', 'front', 'store'],
    }));
    expect(issues).toContainEqual(expect.objectContaining({
      who: 'sailor', kind: 'extra', target: 'medicine', steps: ['back'],
    }));
  });
  it('担当する場所だけに行けると通る', () => {
    expect(ringBell(open)).toEqual([]);
    expect([...walks(open, 'sailor').keys()]).toEqual(['dock', 'hall']);
  });
  it('薬師が裏口だけを使う配置も正しい', () => {
    expect(ringBell(changeDoor(open, 'front', 'both'))).toEqual([]);
  });
  it('鍵を入れ替えた別解も認める', () => {
    const reversed: Layout = {
      locks: { entrance: 'none', front: 'blue', back: 'both', store: 'red', passage: 'both' },
      keys: { herbalist: 'blue', merchant: 'red', keeper: 'both', sailor: 'none' },
    };
    expect(ringBell(reversed)).toEqual([]);
  });
  it('点検通路を逆向きに通れるとき、商人の薬庫までの実際の道が分かる', () => {
    const loose = changeDoor(open, 'passage', 'blue');
    expect(ringBell(loose)).toEqual([{
      who: 'merchant', target: 'medicine', kind: 'extra', blocked: [],
      stops: ['dock', 'hall', 'goods', 'medicine'], steps: ['entrance', 'store', 'passage'],
    }]);
  });
  it('両倉へ行けても見回りができなければ失敗する', () => {
    const closed = changeDoor(open, 'passage', 'barred');
    expect(ringBell(closed).map((issue) => issue.kind)).toEqual(['inspection']);
    expect(() => changeDoor(open, 'entrance', 'barred')).toThrow('点検通路');
  });
  it('全開放、全封鎖、全員に両方の鍵を渡す配置を退ける', () => {
    for (const key of ['none', 'both'] as const) {
      const locks = { front: key, store: key, back: key, passage: key, entrance: key };
      expect(ringBell({ ...open, locks }).length).toBeGreaterThan(0);
    }
    expect(ringBell({ ...open, keys: { sailor: 'both', herbalist: 'both', merchant: 'both', keeper: 'both' } }).length).toBeGreaterThan(0);
  });
  it('試行を繰り返しても最初の配置は変化しない', () => {
    const altered = giveKeys(open, 'sailor', 'red');
    expect(ringBell(altered)).toEqual(ringBell(altered));
    expect(ringBell(altered)[0]?.who).toBe('sailor');
    expect(open.keys.sailor).toBe('none');
    expect(ringBell(open)).toEqual([]);
  });
});
