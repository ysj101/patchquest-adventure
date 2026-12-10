export type Overlay = 'map' | 'title';

export interface OverlayEntry {
  overlay: Overlay;
  depth: number;
}

const isOverlay = (value: unknown): value is Overlay => value === 'map' || value === 'title';

export function readOverlay(state: unknown): OverlayEntry | undefined {
  if (typeof state !== 'object' || state === null) return undefined;
  const overlay: unknown = Reflect.get(state, 'overlay');
  const depth: unknown = Reflect.get(state, 'depth');
  if (!isOverlay(overlay) || typeof depth !== 'number' || !Number.isInteger(depth) || depth < 1) return undefined;
  return { overlay, depth };
}

export function nextOverlay(current: OverlayEntry | undefined, overlay: Overlay): OverlayEntry | undefined {
  if (current?.overlay === overlay) return undefined;
  return { overlay, depth: (current?.depth ?? 0) + 1 };
}
