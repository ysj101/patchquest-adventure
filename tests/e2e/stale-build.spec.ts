// 配布の更新より前に開いたページ（画面側と Worker が別のビルド）では、課題を動かさずに、読み込み直しを案内する
import type { Page } from '@playwright/test';
import { expect, gamePreview, startQuest, test } from './fixtures';

const WORKER_SCRIPT = '**/assets/runtime-worker.js?*';
/** 配布の更新のあとに取りに行った Worker を再現する。中身は同じで、埋め込まれたビルドの識別子だけが違う */
async function serveWorkerOfAnotherBuild(page: Page): Promise<void> {
  await page.route(WORKER_SCRIPT, async (route) => {
    const hostBuildId = new URL(route.request().url()).searchParams.get('build');
    if (!hostBuildId) throw new Error(`Worker の URL にビルドの識別子がありません: ${route.request().url()}`);
    const response = await route.fetch();
    const script = await response.text();
    if (!script.includes(hostBuildId)) throw new Error('Worker のスクリプトに、画面側と同じビルドの識別子が入っていません');
    await route.fulfill({ response, body: script.replaceAll(hostBuildId, 'another-build') });
  });
}

test('別の版の実行環境を止め、ページを読み込むと教材が始まる', async ({ page }) => {
  await serveWorkerOfAnotherBuild(page);
  await startQuest(page);
  await expect(page.locator('.game-notice')).toContainText('読み込み直し');
  await expect(page.locator('.game-preview iframe')).toHaveCount(0);

  await page.unrouteAll({ behavior: 'wait' });
  await startQuest(page, 'つづきから挑戦');
  await expect(gamePreview(page).getByRole('heading', { name: 'メモ帳' })).toBeVisible();
});
