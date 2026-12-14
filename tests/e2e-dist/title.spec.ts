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
  await expect(page.getByRole('heading', { name: '展望灯の合図が元に戻った！' })).toBeVisible();
});

test('記録を消すと選んだときだけ、最初の場面から旅をはじめる', async ({ page }) => {
  await page.getByRole('button', { name: '最初からやり直す' }).click();
  await page.getByRole('button', { name: 'これまでの旅を消して最初からはじめる' }).click();
  await page.getByRole('button', { name: 'つづける' }).click();
  await page.getByRole('button', { name: '灯橋へ向かう' }).click();
  await expect(page.getByRole('heading', { name: '灯橋の街' })).toBeVisible();
  expect(await savedStop(page)).toBe('bridge');
});

test('導入中は操作盤を見せず、再開すると灯橋に着く', async ({ page }) => {
  await page.getByText('最初からやり直す').click();
  await page.getByText('これまでの旅を消して最初からはじめる').click();
  await page.getByRole('button', { name: 'つづける' }).press('Enter');
  await expect(page.getByText(/荷車が渡れず/)).toBeVisible();
  await expect(page.getByText('橋を動かしてみる')).toHaveCount(0);
  await page.reload();
  await page.getByText('つづきから').click();
  await expect(page.getByText('旅人さん、ちょっといい？')).toBeVisible();
  await page.getByRole('button', { name: 'つづける' }).press('Space');
  await expect(page.getByText('橋を動かしてみる')).toBeVisible();
});
