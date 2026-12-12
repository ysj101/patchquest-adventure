import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

async function checkScene(page: Page): Promise<void> {
  const bounds = await page.locator('.scene').evaluate((scene) => {
    const rect = scene.getBoundingClientRect();
    return {
      left: rect.left, right: innerWidth - rect.right,
      top: rect.top - (document.querySelector('header')?.getBoundingClientRect().bottom ?? 0),
      bottom: innerHeight - rect.bottom,
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  expect(bounds).toEqual({ left: 0, right: 0, top: 0, bottom: 0, overflow: 0 });
}

for (const viewport of [{ width: 1920, height: 1080 }, { width: 1440, height: 900 }]) {
  test(`幅${viewport.width}で上の帯の下を各場面が埋める`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await checkScene(page);
    for (const stop of ['bridge', 'open', 'observatory', 'complete']) {
      await page.evaluate((value) => { localStorage.setItem('patchquest-lantern-journey', value); }, stop);
      await page.reload();
      await page.getByRole('button', { name: 'つづきから' }).click();
      await checkScene(page);
    }
    await page.getByRole('button', { name: '地図', exact: true }).click();
    await checkScene(page);
  });
}
