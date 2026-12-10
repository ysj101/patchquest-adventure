import { expect, gamePreview, startQuest, test } from './fixtures';

test('掲示札を点検して必要な運航案内を残すとクリアできる', async ({ page }) => {
  await startQuest(page, '青樫の渡し場', true);
  const frame = gamePreview(page);
  const advance = page.getByRole('button', { name: '修正に進む' });
  await expect(advance).toBeDisabled();
  await frame.getByRole('button', { name: '下書きを見る' }).click();
  const draft = frame.getByRole('region', { name: '掲示札の見本' });
  await expect(draft).toContainText('係員の作業メモ');
  await draft.getByText('掲示札に渡すデータ（JSON）').click();
  await expect(draft.locator('pre')).toContainText('crewNote');
  await advance.click();

  const selection = frame.getByRole('group', { name: '掲示する項目' });
  const destination = selection.getByRole('checkbox', { name: '行き先' });
  const departure = selection.getByRole('checkbox', { name: '出発時刻' });
  const crewNote = selection.getByRole('checkbox', { name: '係員の作業メモ' });
  const save = frame.getByRole('button', { name: '下書きを保存' });
  const verify = page.getByRole('button', { name: '確かめる', exact: true });

  await expect(verify).toBeDisabled();
  await crewNote.uncheck();
  await departure.uncheck();
  await destination.uncheck();
  await save.click();
  await expect(draft).toContainText('今の下書きは空です。');
  await verify.click();
  await page.getByText('まだ直っていないところを見る').click();
  await expect(page.getByText('要修正 · 旅人向けの行き先と出発時刻が残っている')).toBeVisible();

  await destination.check();
  await departure.check();
  await save.click();
  await expect(draft).toContainText('朝の二の鐘');
  await draft.getByText('掲示札に渡すデータ（JSON）').click();
  await expect(draft.locator('pre')).toContainText('destination');
  await expect(draft.locator('pre')).not.toContainText('crewNote');
  await verify.click();
  await page.getByRole('radio', { name: '開門時刻だけを掲示板に渡す' }).check();
  await page.getByRole('button', { name: '答え合わせ' }).click();
  await expect(page.getByRole('heading', { name: 'クエストクリア！' })).toBeVisible();
});
