import * as zod from 'zod/mini';
import { Hook, type AppRequest, type AppResponse } from '../../platform/contract';
import type { AppModule, ServerContext } from '../../runtimes/browser/app-module';
import { checked } from '../shared/checked';
import { json } from '../shared/http';
import { DRAFT, FERRY_CLERK, FIELD_SELECTION, FieldList, notices, publicFields, type Field } from './model';
import { render } from './view';

export const INITIAL_FIELDS = new Hook<() => Field[]>('ferry-desk.initial-fields');
const READ_DRAFT = 'SELECT fields FROM draft WHERE id = 1';

function announcement(selected: readonly Field[]): AppResponse {
  return json(200, {
    selected: [...selected],
    announcement: Object.fromEntries(selected.map((field) => [field, notices[field].value])),
  });
}

function handle(ctx: ServerContext, request: AppRequest): AppResponse {
  if (ctx.principal !== FERRY_CLERK) return json(403, { error: '係員の点検室です' });
  if (request.method === 'GET' && request.path === DRAFT) {
    const raw = checked(zod.string(), ctx.db.selectValue(READ_DRAFT), READ_DRAFT);
    return announcement(checked(FieldList, JSON.parse(raw), '掲示札の公開項目'));
  }
  if (request.method === 'PUT' && request.path === FIELD_SELECTION) {
    const selection = zod.safeParse(FieldList, request.body);
    if (!selection.success || selection.data.length !== new Set(selection.data).size) {
      return json(400, { error: '掲示する項目を一つずつ選んでください' });
    }
    ctx.db.exec({ sql: 'UPDATE draft SET fields = ? WHERE id = 1', bind: [JSON.stringify(selection.data)] });
    return announcement(selection.data);
  }
  return json(404, { error: '点検室の操作が見つかりません' });
}

export const ferryDeskApp: AppModule = {
  descriptor: {
    id: 'ferry-desk',
    version: '1.0.0',
    features: ['notice-draft'],
    users: [FERRY_CLERK],
    entryRoute: DRAFT,
    hooks: [{
      id: INITIAL_FIELDS.id,
      realm: 'server',
      contract: 1,
      baseline: 'ferry-desk/public-fields',
      description: '下書きを作るとき、どの項目を掲示するか決める',
    }],
  },
  schema: 'CREATE TABLE draft (id INTEGER PRIMARY KEY, fields TEXT NOT NULL);',
  fixtures: {
    'ferry-desk.notice': (db, _seed, hook) => {
      const selected = hook(INITIAL_FIELDS)();
      db.exec({ sql: 'INSERT INTO draft (id, fields) VALUES (1, ?)', bind: [JSON.stringify(selected)] });
      return {};
    },
  },
  implementations: {
    'ferry-desk/public-fields': INITIAL_FIELDS.implement(() => [...publicFields]),
  },
  tests: [],
  handle,
  render,
};
