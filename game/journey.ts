export type Stop = 'bridge' | 'open' | 'observatory' | 'complete' | 'port' | 'port-open';
const storageKey = 'patchquest-lantern-journey';

export function readStop(storage: Pick<Storage, 'getItem'>): Stop | undefined {
  try {
    const value = storage.getItem(storageKey);
    switch (value) {
      case 'bridge':
      case 'open':
      case 'observatory':
      case 'complete':
      case 'port':
      case 'port-open': return value;
      default: return undefined;
    }
  } catch {
    return undefined;
  }
}

export function saveStop(storage: Pick<Storage, 'setItem'>, stop: Stop): boolean {
  try {
    storage.setItem(storageKey, stop);
    return true;
  } catch {
    return false;
  }
}
