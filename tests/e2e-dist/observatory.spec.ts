import { expect, test } from './fixtures';

test('観測所の記録から再開し、事故の手紙を読み、全部の番を置くと正しい船まで止まる', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { localStorage.setItem('patchquest-lantern-journey', 'observatory'); });
  await page.reload();
  await page.getByText('つづきから').click();
  await expect(page.getByText(/川の管理局から一便ごとに/)).toBeVisible();
  await page.getByText('つづける ▼').click();
  await expect(page.getByText(/待つはずの船まで動いた/)).toBeVisible();
  await page.getByText('見張り台へ').click();
  const scene = page.locator('.arrival-scene');
  await expect(scene.getByText('試運転')).toHaveCount(0);
  await expect(scene.getByText('条件')).toHaveCount(0);
  const send = page.getByRole('button', { name: '船を通す' });
  const clue = page.locator('.night-clue');
  await expect(clue).toContainText('局のはんこ');
  await expect(clue).toContainText('送り主が作れる');
  await send.click();
  await expect(page.getByText(/ほかの便の手紙を比べよう/)).toBeVisible();
  await expect(page.getByText(/だれも頼んでいないのに/)).toBeVisible();
  await expect(page.getByRole('button', { name: '1便 事故' })).toHaveAttribute('aria-pressed', 'true');
  const letter = page.locator('.letter');
  await expect(letter).toContainText('1便に灯りで合図を送れ');
  await expect(letter).toContainText('受け取った → 灯りが点く → 船が進む');
  await expect(letter.locator('.card-line').filter({ hasText: 'はんこ' })).toContainText('合わない');
  await expect(letter.locator('.card-line').filter({ hasText: '見本' })).toContainText('あり');
  await page.getByRole('button', { name: '2便 通過' }).click();
  await expect(letter.locator('.card-line').filter({ hasText: '見本' })).toContainText('なし');
  const post = page.getByRole('group', { name: '見張り番' });
  for (const name of ['はんこを見る', '見本を見る', '日付を見る', '宛先を見る', '番号を書く']) {
    await post.getByRole('button', { name }).click();
    await expect(post.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'true');
  }
  await send.click();
  await expect(page.getByText(/正しい船まで止まって/)).toBeVisible();
  await expect(page.getByText(/止めた番を外そう/)).toBeVisible();
  await expect(letter).toContainText('「見本を見る」番が止めた → 合図なし → 船は待つ');
  await expect(page.getByRole('button', { name: '1便 停止' })).toBeVisible();
  await post.getByRole('button', { name: '見本を見る' }).click();
  await expect(post.getByRole('button', { name: '見本を見る' })).toHaveAttribute('aria-pressed', 'false');
  await send.click();
  await expect(page.getByText(/一夜目は、あやしい船を止めて/)).toBeVisible();
  await expect(clue).toContainText('今夜の合図');
  await expect(page.getByText('二夜目：展望灯の合図が乱れている')).toBeVisible();
});
