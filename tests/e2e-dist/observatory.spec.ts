import { expect, test } from './fixtures';

const fullWidth = (text: string) => text.replace(/[\x21-\x7e]/g, (char) => String.fromCharCode(char.charCodeAt(0) + 0xfee0));

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { localStorage.setItem('patchquest-lantern-journey', 'observatory'); });
  await page.reload();
  await page.getByRole('button', { name: 'つづきから' }).click();
});

test('封印の先頭4文字を全角で入れても、仕分けに進める', async ({ page }) => {
  await page.getByRole('button', { name: '青い紐の便り' }).click();
  await page.getByRole('button', { name: '封印を計算する' }).click();
  const letterSeal = await page.locator('.archive code').last().textContent() ?? '';
  await page.getByRole('textbox', { name: '便りの封印の先頭4文字' }).fill(fullWidth(letterSeal.slice(0, 4)));
  await page.getByRole('button', { name: '控えと違う' }).click();
  await expect(page.locator('.reaction')).toHaveText('封印が控えと違う便りを仕分けたよ');
});
