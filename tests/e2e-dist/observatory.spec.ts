import { expect, test } from './fixtures';

test('観測所の記録から再開し、正常便を止めた条件を調べて外せる', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { localStorage.setItem('patchquest-lantern-journey', 'observatory'); });
  await page.reload();
  await page.getByText('つづきから').click();
  const trial = page.getByText('試運転する');
  await trial.click();
  await expect(page.getByText(/局の鍵で有効：いいえ 添付鍵で有効：はい/)).toBeVisible();
  await page.getByText('2便', { exact: true }).click();
  await expect(page.getByText(/添付鍵で有効：いいえ/)).toBeVisible();
  await page.getByLabel('比較').selectOption({ label: '不一致' });
  await page.getByText('条件を追加').click();
  await trial.click();
  await expect(page.getByText(/必要な合図が届かず/)).toBeVisible();
  await page.getByText('地図', { exact: true }).click();
  await page.getByText('霧の観測所へ戻る').click();
  await page.getByText(/を外す/).click();
  await trial.click();
  await expect(page.getByText(/管理局に記録のない/)).toBeVisible();
});
