import { expect, gamePreview, startQuest, test } from '../e2e/fixtures';

test('配布物でクエストを開き、教材内の操作が次の場面を開く', async ({ page }) => {
  await startQuest(page);
  const advance = page.getByRole('button', { name: '修正に進む' });
  await expect(advance).toBeDisabled();
  await gamePreview(page).getByRole('button', { name: /新しいメモ/ }).click();
  await advance.click();
  await expect(page.getByRole('heading', { name: '直す', exact: true })).toBeFocused();
  await expect(page.getByRole('button', { name: '修正して確かめる' })).toBeVisible();
});
