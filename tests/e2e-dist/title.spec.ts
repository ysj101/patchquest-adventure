import { expect, test } from './fixtures';

const journeyKey = 'patchquest-lantern-journey';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate((key) => { localStorage.setItem(key, 'complete'); }, journeyKey);
  await page.reload();
});

const savedStop = (page: import('@playwright/test').Page) => page.evaluate((key) => localStorage.getItem(key), journeyKey);

test('記録があるタイトルでは、最初からやり直すを押しても確かめるまで記録が消えない', async ({ page }) => {
  await page.getByRole('button', { name: '最初からやり直す' }).click();
  const resume = page.getByRole('button', { name: 'つづきから' });
  await expect(resume).toBeFocused();
  await expect(resume).toHaveAccessibleDescription('これまでの旅の記録が消えます');
  expect(await savedStop(page)).toBe('complete');
  await resume.click();
  await expect(page.getByRole('heading', { name: '展望灯がともった！' })).toBeVisible();
});

test('記録を消すと選んだときだけ、最初の場面から旅をはじめる', async ({ page }) => {
  await page.getByRole('button', { name: '最初からやり直す' }).click();
  await page.getByRole('button', { name: 'これまでの旅を消して最初からはじめる' }).click();
  await expect(page.getByRole('heading', { name: '灯橋の街' })).toBeVisible();
  expect(await savedStop(page)).toBe('bridge');
});
