import { cp, mkdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { build } from 'esbuild';
import { assertGameBoundary } from './check-boundaries.mjs';
import { assertDomSafety } from './check-dom-safety.mjs';
import { assertNoExternalRefs } from './check-external-refs.mjs';

const out = 'dist';
const assets = 'docs/design/patchquest-ui-handoff/assets';
const artwork = [
  'backgrounds/overworld.webp', 'backgrounds/clear-stage.webp',
  'characters/explorer-idle.png', 'characters/explorer-back.png', 'characters/explorer-celebrate.png',
  'objects/flag.svg', 'objects/chest-open.svg', 'objects/ribbon.svg',
  'icons/key.svg', 'icons/file.svg', 'icons/book.svg', 'icons/check.svg', 'icons/close.svg',
  'icons/clock.svg', 'icons/map.svg', 'icons/alert.svg',
];

await assertDomSafety();
await rm(out, { recursive: true, force: true });
await mkdir(join(out, 'assets'), { recursive: true });
const [script] = await Promise.all([
  build({
    entryPoints: { game: 'game/main.ts' }, outdir: join(out, 'assets'),
    bundle: true, format: 'esm', target: 'es2022', metafile: true,
  }),
  build({
    entryPoints: { game: 'game/game.css' }, outdir: join(out, 'assets'),
    bundle: true, external: ['./adventure/*'],
  }),
  cp('game/art', join(out, 'assets/adventure/world'), { recursive: true }),
  cp('game/ASSETS.txt', join(out, 'ASSETS.txt')),
  cp('game/index.html', join(out, 'index.html')),
  ...artwork.map(async (file) => {
    const path = join(out, 'assets/adventure', file);
    await mkdir(dirname(path), { recursive: true });
    await cp(join(assets, file), path);
  }),
]);

assertGameBoundary(script.metafile.inputs);
await assertNoExternalRefs(out);
