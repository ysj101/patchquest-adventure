// E2E の通信制限と、演習の共通操作を提供する
import { test as base, expect, type Page } from '@playwright/test';
import { MACHINE_TAG } from '../../playwright.config';
import * as zod from 'zod/mini';

/** 演習用の機械（本物の Linux）を起動するテストに付ける印。付けたテストは、ほかのテストと並べずに 1 件ずつ走る（playwright.config.ts） */
export const MACHINE = { tag: MACHINE_TAG };

/** 準備した初期データ（FixtureData）の形 */
export const FixtureBody = zod.object({ refs: zod.record(zod.string(), zod.union([zod.string(), zod.number(), zod.boolean(), zod.null()])), hash: zod.string() });
/** 機械を起動するときに読み込まれる配布物 */
const MACHINE_STATE = /\/linux\.state\.zst$/;

// すべてのE2Eテストで、localhost以外への通信を遮断し、発生したら失敗にする（spec §12, A19）
export const test = base.extend<{ externalRequests: string[]; machineTag: undefined }>({
  // 印のないテストが機械を起動したら失敗にする（並べて走ると、ほかのテストを巻き込んで時間切れになる）
  machineTag: [
    async ({ context }, use, testInfo) => {
      let booted = false;
      context.on('request', (request) => {
        if (MACHINE_STATE.test(new URL(request.url()).pathname)) booted = true;
      });
      await use(undefined);
      if (!testInfo.tags.includes(MACHINE_TAG)) expect(booted, `演習用の機械を起動するテストには、MACHINE（${MACHINE_TAG}）の印を付ける`).toBe(false);
    },
    { auto: true },
  ],
  externalRequests: [
    async ({ context, baseURL }, use) => {
      const origin = new URL(baseURL!).origin;
      const external: string[] = [];
      await context.route(
        (url) => url.origin !== origin && !['data:', 'blob:'].includes(url.protocol),
        (route) => {
          external.push(route.request().url());
          return route.abort('blockedbyclient');
        },
      );
      await use(external);
      expect(external, 'localhost以外への通信が発生した').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** 検証ページ（tests/pages）の準備が終わるまで待つ。再読み込みの後にも使う */
export async function testPageReady(page: Page): Promise<void> {
  await expect(page.locator('body[data-ready="true"]')).toBeAttached();
}

/** 検証ページ（/test/<name>.html）を開き、準備が終わるまで待つ */
export async function openTestPage(page: Page, name: string): Promise<void> {
  await page.goto(`/test/${name}.html`);
  await testPageReady(page);
}


/** 冒険マップから選んだクエストの教材を起動する。 */
export async function startQuest(page: Page, location?: string): Promise<void> {
  await page.goto('/');
  if (location === '青紫の洞窟' || location === '森の書庫') {
    await page.getByRole('checkbox', { name: '試遊クエストを表示' }).check();
  }
  await page.getByRole('button', { name: location ?? 'はじめる', exact: true }).click();
  await page.getByRole('button', { name: '挑戦する', exact: true }).click();
}

export const gamePreview = (page: Page) => page.frameLocator('.game-preview iframe');
