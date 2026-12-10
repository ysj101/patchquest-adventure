import { test as base, expect } from '@playwright/test';

export const test = base.extend<{ blocked: undefined }>({
  blocked: [async ({ context, baseURL }, use) => {
    if (!baseURL) throw new Error('配布物の確認先が設定されていません');
    const origin = new URL(baseURL).origin;
    const external: string[] = [];
    await context.route((url) => url.origin !== origin, async (route) => {
      external.push(route.request().url());
      await route.abort();
    });
    await use(undefined);
    expect(external).toEqual([]);
  }, { auto: true }],
});
export { expect };
