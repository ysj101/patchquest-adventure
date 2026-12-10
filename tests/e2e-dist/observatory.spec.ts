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

test('4文字を入れずに判断すると、誤りが文字欄の直下に出て、直すと消える', async ({ page }) => {
  await page.getByRole('button', { name: '青い紐の便り' }).click();
  await page.getByRole('button', { name: '封印を計算する' }).click();
  const sample = page.getByRole('textbox', { name: '便りの封印の先頭4文字' });
  const different = page.getByRole('button', { name: '控えと違う' });
  await sample.fill('xyz');
  await different.click();
  const message = '便りの封印の太字を見て先頭の4文字を入れよう';
  await expect(sample).toHaveAccessibleDescription(message);
  await expect(sample).toHaveAttribute('aria-invalid', 'true');
  await expect(sample).toHaveValue('xyz');
  await expect(sample).toBeFocused();
  const error = page.getByText(message);
  const [field, hint, button] = await Promise.all([sample.boundingBox(), error.boundingBox(), different.boundingBox()]);
  if (!field || !hint || !button) throw new Error('文字欄・誤り・ボタンの位置を測れません');
  expect(hint.y).toBeGreaterThanOrEqual(field.y + field.height);
  expect(hint.y + hint.height).toBeLessThanOrEqual(button.y);
  const letterSeal = await page.locator('.archive code').last().textContent() ?? '';
  await sample.fill(letterSeal.slice(0, 4));
  await different.click();
  await expect(error).toHaveCount(0);
  await expect(sample).not.toHaveAttribute('aria-invalid');
});
