import { ferryDeskApp } from '../apps/ferry-desk';
import { memoApp } from '../apps/memo';
import { linuxApp } from '../apps/shell/linux';
import type { Catalog } from '../runtimes/browser/app-module';
import { adventure } from './adventure';

export { adventure };

export const catalog: Catalog = {
  apps: [memoApp, ferryDeskApp, linuxApp],
  // 進み先はゲームの地図が決める。教材ライブラリの旧ナビゲーション情報は配布しない。
  packs: adventure.map(({ pack }) => {
    const manifest = { ...pack.manifest };
    delete manifest.nextMissionIds;
    return { ...pack, manifest };
  }),
};
