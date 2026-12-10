import { expect, gamePreview, MACHINE, startQuest, test } from './fixtures';

test('保存が止まりすぎると不合格になり、適切な修正と答え合わせで宝箱が開く', async ({ page }) => {
  await startQuest(page);
  const memo = gamePreview(page);
  await expect(page.locator('.game-tool')).toContainText('「＋ 新しいメモ」を押そう');
  const hint = page.locator('.game-hint');
  await expect(hint.getByText(/青い城の伝言/)).toBeHidden();
  await hint.getByText('ヒント', { exact: true }).click();
  await expect(hint.getByText(/決まりは題名にだけ/)).toBeVisible();
  await hint.getByText('具体的なやり方を見る').click();
  await expect(hint.getByText(/青い城の伝言/)).toBeVisible();
  const longTitle = '青い城の伝言'.repeat(8);
  await memo.getByRole('button', { name: /新しいメモ/ }).click();
  await memo.getByLabel('タイトル').fill(longTitle);
  await memo.getByLabel('本文').fill('練習用の伝言');
  await memo.getByRole('button', { name: '保存', exact: true }).click();
  await expect(memo.getByRole('heading', { name: longTitle })).toBeVisible();

  await page.getByRole('button', { name: '修正に進む' }).click();
  await expect(hint.getByText(/入力欄と保存処理/)).toBeHidden();
  await hint.getByText('ヒント', { exact: true }).click();
  await expect(hint.getByText(/入力欄と保存処理/)).toBeVisible();
  const testRepair = page.getByRole('button', { name: '修正して確かめる' });
  await page.getByRole('radio', { name: 'メモの保存をすべて止める' }).check();
  await testRepair.click();
  await expect(page.locator('.game-notice')).toContainText('まだ直っていない');
  await expect(page.getByRole('heading', { name: 'クエストクリア！' })).toHaveCount(0);

  await page.getByRole('radio', { name: '保存するときに文字数を確かめる' }).check();
  await testRepair.click();
  const answer = page.getByRole('button', { name: '答え合わせ' });
  await page.getByRole('radio', { name: '入力欄の上限をもっと小さくする' }).check();
  await answer.click();
  await expect(page.locator('.game-notice')).toHaveText('もう一度考えてみよう。');
  await page.getByRole('radio', { name: 'コメントを保存するときに文字数を確かめる' }).check();
  await answer.click();
  await expect(page.getByRole('heading', { name: 'クエストクリア！' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('button', { name: /城の広場.*クリア済み/ })).toBeVisible();
});

test('Linuxで控えを公開フォルダの外へ移すと宝箱が開く', MACHINE, async ({ page }) => {
  test.setTimeout(180_000);
  await startQuest(page, '青紫の洞窟', true);
  const terminal = gamePreview(page);
  const input = terminal.getByRole('textbox', { name: 'コマンド' });
  const output = terminal.getByRole('log', { name: '端末の出力' });
  const folders = '/var/www/html';
  const advance = page.getByRole('button', { name: '修正に進む' });
  await expect(advance).toBeDisabled({ timeout: 90_000 });
  await input.fill(`ls ${folders}`);
  await input.press('Enter');
  await expect(output).toContainText('config.json.bak');
  await expect(output).toContainText('index.html');
  await advance.click();
  const verify = page.getByRole('button', { name: '確かめる', exact: true });
  await expect(verify).toBeDisabled();

  await input.fill(`mv ${folders}/config.json.bak ~`);
  await input.press('Enter');
  await verify.click({ timeout: 90_000 });
  await page.getByRole('radio', { name: /公開フォルダの外/ }).check({ timeout: 90_000 });
  await page.getByRole('button', { name: '答え合わせ' }).click();
  await expect(page.getByRole('heading', { name: 'クエストクリア！' })).toBeVisible();
});
