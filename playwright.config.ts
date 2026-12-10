import { createHash } from 'node:crypto';

export function portFor(base: number): number {
  const hash = createHash('sha256').update(process.cwd()).digest();
  return base + (hash.readUInt16BE(0) % 499);
}

export const BROWSERS = [{ name: 'chrome', use: { browserName: 'chromium' as const, channel: 'chrome' } }];
