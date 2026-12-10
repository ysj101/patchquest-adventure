import { cp, mkdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { build } from 'esbuild';

const out = 'dist';
const assets = 'docs/design/patchquest-ui-handoff/assets';
const artwork = [
  'backgrounds/overworld.webp', 'backgrounds/cave.webp', 'backgrounds/clear-stage.webp',
  'characters/explorer-idle.png', 'characters/explorer-back.png', 'characters/explorer-celebrate.png',
  'objects/flag.svg', 'objects/chest-open.svg', 'objects/ribbon.svg',
];

await rm(out, { recursive: true, force: true });
await mkdir(join(out, 'assets'), { recursive: true });
await Promise.all([
  build({
    entryPoints: { game: 'game/main.ts' }, outdir: join(out, 'assets'),
    bundle: true, format: 'esm', target: 'es2022',
  }),
  build({
    entryPoints: { game: 'game/game.css' }, outdir: join(out, 'assets'),
    bundle: true, external: ['./adventure/*'],
  }),
  cp('game/art', join(out, 'assets/adventure/world'), { recursive: true }),
  cp('game/index.html', join(out, 'index.html')),
  ...artwork.map(async (file) => {
    const path = join(out, 'assets/adventure', file);
    await mkdir(dirname(path), { recursive: true });
    await cp(join(assets, file), path);
  }),
]);
