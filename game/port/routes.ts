export const rooms = ['dock', 'hall', 'medicine', 'goods'] as const;
export type Room = typeof rooms[number];
export const people = ['sailor', 'herbalist', 'merchant', 'keeper'] as const;
export type Person = typeof people[number];
export const doors = ['entrance', 'front', 'store', 'back', 'passage'] as const;
export type Door = typeof doors[number];
export const rings = ['none', 'red', 'blue', 'both'] as const;
export type Ring = typeof rings[number];
export type Lock = Ring | 'barred';

export interface Layout {
  readonly locks: Readonly<Record<Exclude<Door, 'passage'>, Ring> & { passage: Lock }>;
  readonly keys: Readonly<Record<Person, Ring>>;
}

export const firstMorning: Layout = {
  locks: { entrance: 'both', front: 'red', store: 'blue', back: 'none', passage: 'none' },
  keys: { sailor: 'none', herbalist: 'red', merchant: 'blue', keeper: 'both' },
};
export const ends: Readonly<Record<Door, readonly [Room, Room]>> = {
  entrance: ['dock', 'hall'], front: ['hall', 'medicine'], store: ['hall', 'goods'],
  back: ['dock', 'medicine'], passage: ['medicine', 'goods'],
};

const work: Record<Person, readonly Room[]> = {
  sailor: ['dock', 'hall'], herbalist: ['dock', 'hall', 'medicine'],
  merchant: ['dock', 'hall', 'goods'], keeper: rooms,
};

export function canOpen(keys: Ring, lock: Lock): boolean {
  return lock !== 'barred' && (lock === 'none' || keys === 'both' || keys === lock);
}

export function changeDoor(layout: Layout, door: Door, value: Lock): Layout {
  if (value === 'barred') {
    if (door !== 'passage') throw new Error('板を打てるのは点検通路だけです。');
    return { ...layout, locks: { ...layout.locks, passage: value } };
  }
  return { ...layout, locks: { ...layout.locks, [door]: value } };
}

export function giveKeys(layout: Layout, who: Person, keys: Ring): Layout {
  return { ...layout, keys: { ...layout.keys, [who]: keys } };
}

interface Walk {
  readonly stops: readonly Room[];
  readonly steps: readonly Door[];
}

function neighbor(from: Room, door: Door): Room | undefined {
  const [left, right] = ends[door];
  if (left === from) return right;
  if (right === from) return left;
  return undefined;
}

export function walks(layout: Layout, who: Person): Map<Room, Walk> {
  const paths = new Map<Room, Walk>([['dock', { stops: ['dock'], steps: [] }]]);
  for (const [from, path] of paths) {
    for (const door of doors) {
      const to = neighbor(from, door);
      if (!to || paths.has(to) || !canOpen(layout.keys[who], layout.locks[door])) continue;
      paths.set(to, { stops: [...path.stops, to], steps: [...path.steps, door] });
    }
  }
  return paths;
}

export interface Finding extends Walk {
  readonly who: Person;
  readonly kind: 'extra' | 'missing' | 'inspection';
  readonly target: Room;
  readonly blocked: readonly Door[];
}

function boundary(paths: Map<Room, Walk>): Door[] {
  return doors.filter((door) => {
    const [left, right] = ends[door];
    return paths.has(left) !== paths.has(right);
  });
}

function inspectPerson(layout: Layout, who: Person): Finding[] {
  const paths = walks(layout, who);
  const issues: Finding[] = [];
  for (const target of rooms) {
    const way = paths.get(target);
    const required = work[who].includes(target);
    if (way && !required) issues.push({ who, target, kind: 'extra', ...way, blocked: [] });
    if (!way && required) issues.push({
      who, target, kind: 'missing', stops: [...paths.keys()], steps: [], blocked: boundary(paths),
    });
  }
  if (who === 'keeper' && paths.has('medicine') && paths.has('goods') &&
      !canOpen(layout.keys.keeper, layout.locks.passage)) {
    issues.push({ who, target: 'goods', kind: 'inspection', stops: ['medicine', 'goods'],
      steps: [], blocked: ['passage'] });
  }
  return issues;
}

export function ringBell(layout: Layout): Finding[] {
  return people.flatMap((who) => inspectPerson(layout, who));
}
