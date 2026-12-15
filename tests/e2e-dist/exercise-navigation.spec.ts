import { expect, test } from './fixtures';

test('灯橋で二つの合図を確かめ、霧の観測所で指令を受け取る', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'PatchQuest Adventure' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'つづきから' })).toHaveCount(0);
  await page.getByRole('button', { name: '冒険をはじめる' }).click();
  await page.getByRole('button', { name: 'つづける' }).click();
  await page.getByRole('button', { name: '灯橋へ向かう' }).click();
  await expect(page.getByText('橋を渡ろう')).toBeVisible();
  await page.getByRole('button', { name: 'つづける' }).click();
  await page.getByRole('button', { name: '橋を動かしてみる' }).click();
  const status = page.locator('.reaction');
  await expect(status).toContainText('上がったまま');
  const power = page.getByRole('switch', { name: '電源' });
  const keeper = page.getByRole('switch', { name: 'ミナの許可' });
  const trial = page.getByRole('button', { name: '試運転する' });
  await expect(page.getByText('条件を追加')).toHaveCount(0);
  await expect(power).not.toBeChecked();
  await expect(keeper).not.toBeChecked();
  await expect(trial).toBeDisabled();
  await power.press('Space');
  await expect(power).toBeChecked();
  await expect(status).toContainText('ミナの許可を入れよう');
  await expect(trial).toBeDisabled();
  await keeper.click();
  await expect(keeper).toBeChecked();
  await expect(page.locator('.bridge-scene')).toHaveClass(/bridge-down/);
  await power.click();
  await expect(page.locator('.bridge-scene')).not.toHaveClass(/bridge-down/);
  await expect(status).toContainText('電源を入れよう');
  await expect(trial).toBeDisabled();
  await power.click();
  await expect(status).toContainText('橋が下りた');
  await trial.click();
  await expect(page.getByRole('heading', { name: '灯橋が開通した！' })).toBeVisible();
  await page.getByRole('button', { name: '地図', exact: true }).click();
  await expect(page.getByText('開通済み・現在地')).toBeVisible();
  await expect(page.getByText('次の行き先')).toBeVisible();
  await page.getByRole('button', { name: '灯橋の街へ戻る' }).click();
  await expect(page.getByRole('heading', { name: '灯橋が開通した！' })).toBeVisible();
  await page.getByRole('button', { name: '川の向こうへ渡る' }).click();
  await page.getByText('つづける ▼').click();
  await page.getByText('見張り台へ').click();
  const send = page.getByRole('button', { name: '船を通す' });
  await send.click();
  await expect(page.getByText(/だれも頼んでいないのに/)).toBeVisible();
  const post = page.getByRole('group', { name: '見張り番' });
  for (const [guard, symptom, clue] of [['はんこを見る', /消えたはずの灯り/, '局のはんこ'], ['日付を見る', /知らない合図/, '今夜の合図'],
    ['宛先を見る', /行ったり来たり/, 'ほかの街'], ['番号を書く', undefined, '一度だけ']] as const) {
    await expect(page.locator('.night-clue')).toContainText(clue);
    await post.getByRole('button', { name: guard }).click();
    await send.click();
    if (symptom) {
      await send.click();
      await expect(page.getByText(symptom)).toBeVisible();
    }
  }
  await page.getByRole('button', { name: '冒険手帳' }).click();
  await expect(page.getByText('電子署名')).toBeVisible();
  await page.getByRole('button', { name: '閉じる' }).click();
  await expect(page.getByRole('heading', { name: '展望灯の合図が元に戻った！' })).toBeVisible();
  await page.getByRole('button', { name: '地図を見る' }).click();
  await expect(page.getByText('復旧済み・現在地')).toBeVisible();
  await page.getByRole('button', { name: '霧の観測所へ戻る' }).click();
  await expect(page.getByRole('heading', { name: '展望灯の合図が元に戻った！' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'つづきから' }).click();
  await expect(page.getByRole('heading', { name: '展望灯の合図が元に戻った！' })).toBeVisible();
  await page.getByRole('button', { name: '川港の街へ' }).click();
  await expect(page.getByRole('heading', { name: '川港の街' })).toBeVisible();
  expect(errors).toEqual([]);
});
