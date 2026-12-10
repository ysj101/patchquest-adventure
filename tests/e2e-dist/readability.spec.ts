import { expect, test } from './fixtures';

const minimumTextContrast = 4.5;

function relativeLuminance(color: string): number {
  const match = /^rgba?\((\d+), (\d+), (\d+)/.exec(color);
  if (!match) throw new Error(`色を読めません: ${color}`);
  const linear = (channel: string | undefined) => {
    const ratio = Number(channel) / 255;
    return ratio <= 0.03928 ? ratio / 12.92 : ((ratio + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(match[1]) + 0.7152 * linear(match[2]) + 0.0722 * linear(match[3]);
}

function contrastRatio(foreground: string, background: string): number {
  const first = relativeLuminance(foreground);
  const second = relativeLuminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

test('保存のあるタイトルで、二つ目のボタンの文字が地の色の上で読める', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { localStorage.setItem('patchquest-lantern-journey', 'complete'); });
  await page.reload();
  const restart = page.getByRole('button', { name: '最初からやり直す' });
  const colors = await restart.evaluate((button) => {
    const style = getComputedStyle(button);
    return { foreground: style.color, background: style.backgroundColor };
  });
  expect(contrastRatio(colors.foreground, colors.background)).toBeGreaterThanOrEqual(minimumTextContrast);
});
