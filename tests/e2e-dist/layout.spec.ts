import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

async function checkScene(page: Page): Promise<void> {
  const bounds = await page.locator('.scene').evaluate((scene) => {
    const rect = scene.getBoundingClientRect();
    return {
      left: rect.left, right: innerWidth - rect.right,
      top: rect.top - (document.querySelector('header')?.getBoundingClientRect().bottom ?? 0),
      bottom: innerHeight - rect.bottom,
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  expect(bounds).toEqual({ left: 0, right: 0, top: 0, bottom: 0, overflow: 0 });
}

for (const viewport of [{ width: 1920, height: 1080 }, { width: 1440, height: 900 }]) {
  test(`幅${viewport.width}で上の帯の下を各場面が埋める`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await checkScene(page);
    for (const stop of ['bridge', 'open', 'observatory', 'complete']) {
      await page.evaluate((value) => { localStorage.setItem('patchquest-lantern-journey', value); }, stop);
      await page.reload();
      await page.getByRole('button', { name: 'つづきから' }).click();
      await checkScene(page);
    }
    await page.getByRole('button', { name: '地図', exact: true }).click();
    await checkScene(page);
  });
}

async function checkPhone(page: Page): Promise<void> {
  await checkScene(page);
  const problems = await page.locator('.scene').evaluate(async (scene) => {
    await Promise.all([...scene.querySelectorAll('img')].map((image) => image.decode()));
    const errors: string[] = [];
    if (document.documentElement.scrollHeight > innerHeight) errors.push('ページが縦に動く');
    for (const node of [scene, ...scene.querySelectorAll('*')]) {
      if (node.clientWidth && node.scrollWidth > node.clientWidth + 1) errors.push(node.getAttribute('class') || node.tagName);
    }
    const boxes = [...scene.children].map((node) => node.getBoundingClientRect());
    boxes.forEach((box, index) => {
      for (const other of boxes.slice(index + 1)) {
        if (box.left < other.right && other.left < box.right && box.top < other.bottom && other.top < box.bottom) {
          errors.push(`場面の要素が重なる ${index}`);
        }
      }
    });
    const heading = scene.querySelector('.place-title')?.getBoundingClientRect();
    if (heading) {
      for (const actor of scene.querySelectorAll('.traveller')) {
        const ground = innerWidth > innerHeight ? innerHeight : heading.top;
        if (Math.abs(actor.getBoundingClientRect().bottom - ground) > 1) errors.push('人物が地面から離れる');
      }
    }
    return errors;
  });
  expect(problems).toEqual([]);
}

for (const viewport of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
  for (const size of ['100%', '200%']) {
    test(`携帯の幅${viewport.width}で文字${size}でも絵と案内が重ならず横に動かない`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/');
      const check = async () => {
        await page.evaluate((value) => { document.documentElement.style.fontSize = value; }, size);
        await checkPhone(page);
      };
      await check();
      for (const name of ['冒険をはじめる', 'つづける', '灯橋へ向かう', 'つづける', '橋を動かしてみる']) {
        await page.getByRole('button', { name }).click();
        await check();
      }
      if (size === '100%') {
        await expect(page.getByRole('button', { name: '試運転する' })).toBeInViewport({ ratio: 1 });
      }
      for (const stop of ['open', 'observatory', 'complete']) {
        await page.evaluate((value) => { localStorage.setItem('patchquest-lantern-journey', value); }, stop);
        await page.reload();
        await page.getByText('つづきから').click();
        if (stop === 'observatory') {
          await check();
          await page.getByText('つづける ▼').click();
          await page.getByText('見張り台へ').click();
          await page.getByText('船を通す').click();
        }
        await check();
      }
      await page.getByText('地図を見る').click();
      await check();
    });
  }
}
