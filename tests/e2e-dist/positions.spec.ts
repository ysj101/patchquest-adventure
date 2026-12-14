import { expect, test } from './fixtures';

for (const width of [390, 768, 1280]) {
  test(`幅${width}で会話と操作中のボタンがずれない`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    await page.getByText('冒険をはじめる').click();
    const advance = page.locator('.advance button');
    const read = async () => {
      await advance.waitFor();
      await page.evaluate(async () => { await document.fonts.ready; });
      const before = await advance.boundingBox();
      await advance.click();
      expect(await advance.boundingBox()).toEqual(before);
      await advance.click();
    };
    await read();
    await read();
    const controls = page.locator('.wood button, .trial');
    const positions = () => controls.evaluateAll((buttons) => buttons.filter((button) => button instanceof HTMLButtonElement).map((button) =>
      [button.offsetLeft, button.offsetTop, button.offsetWidth, button.offsetHeight]));
    const panel = await positions();
    for (const name of ['電源', 'ミナの許可']) {
      await page.getByRole('switch', { name }).click();
      expect(await positions()).toEqual(panel);
    }
    await page.getByRole('button', { name: '試運転する' }).click();
    await page.getByText('川の向こうへ渡る').click();
    await read();
    const desk = await positions();
    for (const name of ['はんこを見る', '日付を見る', '日付を見る', '船を通す', '日付を見る', '船を通す', '宛先を見る', '船を通す']) {
      await page.getByRole('button', { name }).click();
      expect(await positions()).toEqual(desk);
    }
  });
}
