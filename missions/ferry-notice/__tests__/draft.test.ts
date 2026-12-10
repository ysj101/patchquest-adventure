import { afterEach, beforeEach, expect, it } from 'vitest';
import { DRAFT, FERRY_CLERK, FIELD_SELECTION, publicFields } from '../../../apps/ferry-desk/model';
import { ferryDeskApp } from '../../../apps/ferry-desk';
import type { JsonValue } from '../../../platform/contract';
import { EngineRuntime } from '../../../tests/support/engine-runtime';

let runtime: EngineRuntime;
let session: string | null;

beforeEach(async () => {
  runtime = new EngineRuntime();
  await runtime.prepare({
    attemptId: 'ferry-notice-test',
    app: { id: ferryDeskApp.descriptor.id, version: ferryDeskApp.descriptor.version },
    fixture: { generator: 'ferry-desk.notice', seed: 1 },
    implementations: {},
  });
  session = (await runtime.invoke({ kind: 'session', actor: FERRY_CLERK })).session ?? null;
});
afterEach(async () => { await runtime.dispose(); });

const read = () => runtime.invoke({ kind: 'request', session, request: { method: 'GET', path: DRAFT } });
const save = (body: JsonValue) => runtime.invoke({ kind: 'request', session, request: { method: 'PUT', path: FIELD_SELECTION, body } });

it('下書きは選んだJSON項目だけを組み立てて保存する', async () => {
  const baseline = await read();
  expect(baseline.response?.body).toMatchObject({ selected: publicFields });
  expect((await save(['departure'])).response?.status).toBe(200);
  expect((await read()).response?.body).toEqual({ selected: ['departure'], announcement: { departure: '朝の二の鐘' } });
});

const invalidSelections: { label: string; body: JsonValue }[] = [
  { label: '空の値', body: null },
  { label: '未知の項目', body: ['unknown'] },
  { label: '重複した項目', body: ['destination', 'destination'] },
];

it.each(invalidSelections)('$label を拒み、既存の下書きを保つ', async ({ body }) => {
  expect((await save(body)).response?.status).toBe(400);
  expect((await read()).response?.body).toMatchObject({ selected: publicFields });
});

it('点検室はログイン無しでは開かず、未定義の閲覧先は見つからない', async () => {
  const anon = await runtime.invoke({ kind: 'request', session: null, request: { method: 'GET', path: DRAFT } });
  const unknown = await runtime.invoke({ kind: 'request', session, request: { method: 'GET', path: '/notice' } });
  expect(anon.response?.status).toBe(403);
  expect(unknown.response?.status).toBe(404);
});
