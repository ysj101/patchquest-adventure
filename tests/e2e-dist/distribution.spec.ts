import { expect, test } from '../e2e/fixtures';

test('配布物にゲームの素材と出典がそろい、旧教材の配布物が含まれない', async ({ request }) => {
  for (const path of [
    '/assets/game.js', '/assets/game.css', '/README.md', '/ASSETS.txt',
    '/assets/adventure/backgrounds/overworld.webp', '/assets/adventure/characters/explorer-celebrate.png',
    '/assets/adventure/objects/chest-open.svg', '/assets/adventure/world/bridge-up.jpg',
    '/assets/adventure/world/bridge-down.jpg', '/assets/adventure/world/observatory-lit.jpg', '/assets/adventure/world/mina.png',
  ]) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
  for (const path of ['/assets/runtime-worker.js', '/assets/sqlite3.wasm', '/assets/linux.state.zst', '/test/runtime.html']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  expect(await (await request.get('/ASSETS.txt')).text()).toContain('assets/manifest.json');
});

test('公開ページのゲームは配信元への動的な通信も遮断する', async ({ page }) => {
  await page.goto('/');
  const outcome = await page.evaluate(async () => {
    try {
      await fetch('./ASSETS.txt');
      return '応答';
    } catch {
      return '遮断';
    }
  });
  expect(outcome).toBe('遮断');
});
