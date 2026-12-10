import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { catalog } from '../../catalog/library';
import { adventure, catalog as publicCatalog } from '../../catalog';
import { compatibleApp, validateForApp } from '../../platform/orchestrator/orchestrator';
import { mergeImplementations } from '../../runtimes/browser/registry';

describe('同梱カタログ', () => {
  it.each(catalog.packs)('$manifest.id は契約の検証に合格する', (pack) => {
    const app = compatibleApp(catalog.apps, pack);
    if (!app) throw new Error(`対応する教材アプリがありません: ${pack.manifest.id}`);
    expect(validateForApp(pack, app, catalog.packs.map((candidate) => candidate.manifest.id))).toEqual([]);
  });

  it('課題 ID・アプリ ID は互いに重ならず（実装 ID の名前空間になる）、課題 ID は missions/ のディレクトリ名と一致する', () => {
    const packIds = catalog.packs.map((candidate) => candidate.manifest.id);
    const ids = [...packIds, ...catalog.apps.map((a) => a.descriptor.id)];
    expect(new Set(ids).size).toBe(ids.length);
    expect(packIds.filter((id) => !existsSync(`missions/${id}/index.ts`))).toEqual([]);
  });

  it('教材アプリの実装 ID はアプリ ID で始まる（課題の実装と重ならない）', () => {
    const misnamed = catalog.apps.flatMap((a) => Object.keys(a.implementations).filter((id) => !id.startsWith(`${a.descriptor.id}/`)));
    expect(misnamed).toEqual([]);
  });
});

describe('実装の登録簿', () => {
  it('同じ実装 ID を重ねて登録するとエラーにする', () => {
    const entry = { hook: 'memo.read.authorize', run: () => undefined };
    expect(() => mergeImplementations([{ 'idor/a': entry }, { 'idor/a': entry }])).toThrow('実装 ID「idor/a」が重複して登録されています');
    expect(Object.keys(mergeImplementations([{ 'idor/a': entry }, { 'xss/a': entry }]))).toEqual(['idor/a', 'xss/a']);
  });
});

it('配布カタログにはゲームから選べる教材だけを含める', () => {
  expect(publicCatalog.packs.map(({ manifest }) => manifest.id)).toEqual(adventure.map(({ id }) => id));
  const ids = publicCatalog.packs.map(({ manifest }) => manifest.id);
  for (const pack of publicCatalog.packs) {
    const app = compatibleApp(publicCatalog.apps, pack);
    if (!app) throw new Error(`対応する教材アプリがありません: ${pack.manifest.id}`);
    expect(validateForApp(pack, app, ids)).toEqual([]);
  }
});
