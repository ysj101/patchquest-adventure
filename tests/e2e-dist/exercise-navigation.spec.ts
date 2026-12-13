import { expect, test } from './fixtures';

test('灯橋で二つの合図を確かめ、霧の観測所で指令を受け取る', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'PatchQuest Adventure' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'つづきから' })).toHaveCount(0);
  await page.getByRole('button', { name: '冒険をはじめる' }).click();
  await page.getByRole('button', { name: '灯橋へ向かう' }).click();
  await expect(page.getByText('操作の練習　橋を下ろして向こう岸へ渡る')).toBeVisible();
  await page.getByRole('button', { name: '橋を動かしてみる' }).click();
  const status = page.locator('.reaction');
  await expect(status).toContainText('上がったまま');
  const add = page.getByText('条件を追加', { exact: true });
  await add.click();
  await page.getByText('電源が入の条件を外す').click();
  await expect(status).toHaveText('橋は上がったまま');
  await add.click();
  const trial = page.getByRole('button', { name: '試運転する' });
  await trial.click();
  await expect(status).toContainText('片方の合図だけで');
  await page.getByLabel('材料').selectOption({ label: 'ミナの許可' });
  await add.click();
  await page.getByRole('button', { name: '電源 入' }).click();
  await trial.click();
  await expect(status).toContainText('電源と許可を両方入れて');
  await page.getByRole('button', { name: '電源 切' }).click();
  await expect(status).toHaveText('橋が下りた');
  await trial.click();
  await expect(page.getByRole('heading', { name: '灯橋が開通した！' })).toBeVisible();
  await page.getByRole('button', { name: '地図', exact: true }).click();
  await expect(page.getByText('開通済み・現在地')).toBeVisible();
  await expect(page.getByText('次の行き先')).toBeVisible();
  await page.getByRole('button', { name: '灯橋の街へ戻る' }).click();
  await expect(page.getByRole('heading', { name: '灯橋が開通した！' })).toBeVisible();
  await page.getByRole('button', { name: '川の向こうへ渡る' }).click();
  await trial.click();
  await expect(page.getByText(/局が出していない合図/)).toBeVisible();
  const cards = page.getByRole('group', { name: '札' });
  for (const [left, right] of [['局のはんこと合う', 'はい'], ['出した夜', '今夜'],
    ['宛先', 'ここ'], ['ノートにある', 'いいえ']] as const) {
    await cards.getByRole('button', { name: left, exact: true }).click();
    await cards.getByRole('button', { name: right, exact: true }).click();
    await page.getByRole('button', { name: '＋ 条件を足す' }).click();
    await trial.click();
  }
  await expect(page.getByText('電子署名')).toBeVisible();
  await expect(page.getByRole('heading', { name: '展望灯がともった！' })).toBeVisible();
  await page.getByRole('button', { name: '地図を見る' }).click();
  await expect(page.getByText('復旧済み・現在地')).toBeVisible();
  await page.getByRole('button', { name: '霧の観測所へ戻る' }).click();
  await expect(page.getByRole('heading', { name: '展望灯がともった！' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'つづきから' }).click();
  await expect(page.getByRole('heading', { name: '展望灯がともった！' })).toBeVisible();
  expect(errors).toEqual([]);
});
