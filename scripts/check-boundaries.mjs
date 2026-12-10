import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

/** @param {Record<string, unknown>} inputs */
export function assertGameBoundary(inputs) {
  const outsideGame = Object.keys(inputs).filter((path) => !path.startsWith('game/'));
  if (outsideGame.length > 0) throw new Error(`ゲームの実行時依存が game/ の外にあります: ${outsideGame.join(', ')}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { metafile } = await build({ entryPoints: ['game/main.ts'], bundle: true, write: false, metafile: true });
  assertGameBoundary(metafile.inputs);
  console.log('ゲームの実行時依存は game/ 内にあります');
}
