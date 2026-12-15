import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

async function resume(page: Page): Promise<void> {
  await page.reload();
  await page.getByRole('button', { name: 'つづきから' }).click();
}

async function choose(page: Page, label: string, value: string): Promise<void> {
  const control = page.getByRole('button', { name: new RegExp('^' + label) });
  await control.press('Enter');
  const picker = page.getByRole('dialog');
  await picker.getByRole('button', { name: value, exact: true }).press('Enter');
  await expect(control).toBeFocused();
}

async function findBox(page: Page): Promise<void> {
  for (const name of ['つづける', '倉を見て回る', '商庫', '荷布をめくる', 'カイに知らせる', 'つづける', '鍵を預かる']) {
    await page.getByRole('button', { name }).click();
  }
}

test('復旧済みの旅から川港へ進み、商庫を先に調べて薬箱を届ける', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('patchquest-lantern-journey', 'complete'));
  await resume(page);
  const click = async (name: string) => page.getByRole('button', { name, exact: true }).click();
  await click('川港の街へ');
  await expect(page.getByRole('heading', { name: '川港の街' })).toBeVisible();
  await resume(page);
  await click('冒険手帳');
  await expect(page.getByText('電子署名')).toBeVisible();
  await expect(page.getByText('最小権限')).toHaveCount(0);
  await click('閉じる');
  await findBox(page);
  await click('朝の鐘を鳴らす');
  await expect(page.getByText('船員が広間へ行けない。')).toBeVisible();
  await page.getByRole('button', { name: '次の足取り' }).click();
  await choose(page, '広間の戸', 'なし');
  await choose(page, '薬庫の裏口', '赤');
  await choose(page, '点検通路', '青');
  await click('朝の鐘を鳴らす');
  const detour = page.getByText('荷揚げ場 → 広間 → 商庫 → 薬庫');
  await expect(detour).toBeVisible();
  await click('地図');
  await page.goBack();
  await expect(detour).toBeVisible();
  await click('タイトル');
  await click('つづきから');
  await expect(detour).toBeVisible();
  await choose(page, '点検通路', '封鎖');
  await click('朝の鐘を鳴らす');
  await expect(page.getByText('港番が点検通路を通れない。')).toBeVisible();
  await click('一手戻す');
  await expect(page.getByRole('button', { name: '点検通路・青' })).toBeVisible();
  await choose(page, '点検通路', '赤と青');
  await choose(page, '船員の鍵', '赤');
  await click('朝の鐘を鳴らす');
  await expect(page.getByText('船員が薬庫まで入れてしまう。')).toBeVisible();
  await click('一手戻す');
  await click('朝の鐘を鳴らす');
  await page.getByRole('button', { name: 'つづける' }).click();
  await click('薬箱を届ける');
  const delivered = page.getByRole('heading', { name: '薬箱が診療所に届いた！' });
  await expect(delivered).toBeVisible();
  await resume(page);
  await expect(delivered).toBeVisible();
  await click('冒険手帳');
  await expect(page.getByText('最小権限')).toBeVisible();
  await click('閉じる');
  await click('地図を見る');
  await click('川港の街へ戻る');
  await expect(delivered).toBeVisible();
});

test('川港の到着時に冒険者がカイの名札の上に立つ', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('patchquest-lantern-journey', 'port'));
  await resume(page);
  for (const viewport of [{ width: 320, height: 740 }, { width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    const bottom = await page.locator('.pq-traveller').evaluate(async (actor) => {
      await document.fonts.ready;
      return actor.getBoundingClientRect().bottom;
    });
    const top = await page.locator('.nameplate').evaluate((label) => label.getBoundingClientRect().top);
    expect(bottom).toBeLessThanOrEqual(top);
    expect(top - bottom).toBeLessThan(48);
  }
});
