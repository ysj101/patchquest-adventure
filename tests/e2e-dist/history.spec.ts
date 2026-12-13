import { expect, test } from './fixtures';

const atBridge = (page: import('@playwright/test').Page) => expect(page.getByRole('heading', { name: '灯橋の街' })).toBeVisible();

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '冒険をはじめる' }).click();
  await page.getByRole('button', { name: 'つづける' }).click();
  await page.getByRole('button', { name: '灯橋へ向かう' }).click();
  await atBridge(page);
});

test('地図やタイトルを開いてからブラウザの戻るを押すと、直前の冒険の場面に戻る', async ({ page }) => {
  await page.getByRole('button', { name: 'つづける' }).click();
  await page.getByRole('button', { name: '橋を動かしてみる' }).click();
  await page.getByRole('button', { name: '地図', exact: true }).click();
  await page.goBack();
  await atBridge(page);
  await expect(page.getByRole('button', { name: '試運転する' })).toBeVisible();
  await page.getByRole('button', { name: 'タイトル' }).click();
  await expect(page.getByRole('heading', { name: 'PatchQuest Adventure' })).toBeVisible();
  await page.goBack();
  await atBridge(page);
});

test('地図からタイトルを開いたときは、戻るごとに一つずつ戻る', async ({ page }) => {
  await page.getByRole('button', { name: '地図', exact: true }).click();
  await page.getByRole('button', { name: 'タイトル' }).click();
  await page.goBack();
  await expect(page.getByRole('heading', { name: '川沿いの地図' })).toBeVisible();
  await page.goBack();
  await atBridge(page);
});

test('画面のボタンで冒険に戻ると、地図やタイトルの履歴が残らない', async ({ page }) => {
  const historyLength = await page.evaluate(() => history.length);
  await page.getByRole('button', { name: '地図', exact: true }).click();
  await page.getByRole('button', { name: '灯橋の街へ戻る' }).click();
  await atBridge(page);
  await page.getByRole('button', { name: 'タイトル' }).click();
  await page.getByRole('button', { name: 'つづきから' }).click();
  await atBridge(page);
  expect(await page.evaluate((): unknown => history.state)).toBeNull();
  await page.getByRole('button', { name: '地図', exact: true }).click();
  await page.goBack();
  await atBridge(page);
  expect(await page.evaluate(() => history.length)).toBe(historyLength + 1);
});

test('冒険の場面が進んでも履歴は積まれず、戻るで解いた場面に戻らない', async ({ page }) => {
  await page.evaluate(() => { localStorage.setItem('patchquest-lantern-journey', 'open'); });
  await page.reload();
  const historyLength = await page.evaluate(() => history.length);
  await page.getByRole('button', { name: 'つづきから' }).click();
  await page.getByRole('button', { name: '川の向こうへ渡る' }).click();
  await expect(page.getByRole('heading', { name: '霧の観測所' })).toBeVisible();
  expect(await page.evaluate((): unknown => history.state)).toBeNull();
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
});

test('依頼を読み返しても電源と焦点が戻る', async ({ page }) => {
  await page.getByText('つづける ▼').click();
  await page.getByText('橋を動かしてみる').click();
  const power = page.getByRole('switch', { name: '電源' });
  await power.click();
  const replay = page.getByText('依頼を読み返す');
  await replay.click();
  await page.getByText('つづける ▼').press('Space');
  await page.getByText('道具に戻る').press('Enter');
  await expect(replay).toBeFocused();
  await expect(power).toBeChecked();
});
