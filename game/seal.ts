export const archiveSeal = '3aba723299be857587cbf72ffa0d02a902b8e47d85289de5d73bc98132fd8b9f';
export const sealSampleLength = 4;

export async function letterSeal(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function matchesSealStart(typed: string, seal: string): boolean {
  return typed.normalize('NFKC').trim().toLowerCase() === seal.slice(0, sealSampleLength);
}
