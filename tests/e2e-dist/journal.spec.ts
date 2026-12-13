import { expect, test } from './fixtures';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { localStorage.setItem('patchquest-lantern-journey', 'open'); });
  await page.reload();
  await page.getByText('つづきから').click();
  await page.getByText('川の向こうへ渡る').click();
});

test('手帳を開かずに進め、開通の記録からは論理積だけを読み返せる', async ({ page }) => {
  const open = page.getByRole('button', { name: '冒険手帳' });
  await open.press('Enter');
  const book = page.getByRole('dialog', { name: '冒険手帳' });
  await expect(book).toContainText('論理積');
  await expect(book).not.toContainText('電子署名');
  await page.keyboard.press('Escape');
  await expect(open).toBeFocused();
  await expect(page.getByText('灯りが乱れて、船が止まってしまった！')).toBeVisible();
});

test('携帯で手帳と地図とタイトルが同じ行に並ぶ', async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const centers = await page.locator('.banner button:visible').evaluateAll((buttons) => buttons.map((button) => {
      const box = button.getBoundingClientRect();
      return box.top + box.height / 2;
    }));
    expect(centers).toHaveLength(3);
    expect(Math.max(...centers) - Math.min(...centers)).toBeLessThan(1);
  }
});
