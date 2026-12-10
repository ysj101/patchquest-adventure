import { INITIAL_FIELDS } from '../../apps/ferry-desk';
import { DRAFT, FERRY_CLERK, FIELD_SELECTION, fields, notices } from '../../apps/ferry-desk/model';
import type { MissionPack, RequestTemplate, Step } from '../../platform/contract';

const appCompatibility = { appId: 'ferry-desk', versions: '1.0.0' };
const hooks = [{ id: INITIAL_FIELDS.id, contract: 1 }];
const readDraft = { method: 'GET', path: DRAFT } satisfies RequestTemplate;
const includesCrewNote = { path: 'announcement.crewNote', is: { exists: true } };
const crewNoteCheck = 'ferry-notice.crew-note-stays-in-office';

export const ferryNoticePack: MissionPack = {
  manifest: {
    schemaVersion: 1,
    id: 'ferry-notice',
    version: '1.0.0',
    kind: 'mission',
    release: 'beta',
    title: '渡し場の掲示札',
    summary: '渡し場の公開前の下書きを見直し、旅人に必要な運航案内だけを残す。',
    learningObjectives: [
      '画面に出す項目と、その画面に渡すデータを確認する',
      'サーバー側で必要な項目だけを選び、不要な項目がなく必要な項目は残ることを確かめる',
    ],
    estimatedMinutes: 4,
    difficulty: 'beginner',
    vulnerability: {
      name: '公開項目の選びすぎ',
      plain: '旅人向けの下書きに係員用の項目まで含まれている',
      fullName: '不要な情報の公開用データへの混入',
      cwe: 'CWE-200',
      category: 'misconfiguration',
    },
    story: {
      requester: { name: 'ユノ', role: '渡し守' },
      incident: '朝の便の札をつくったら、係員の作業メモまで下書きに入ってしまった。',
      goal: '旅人が行き先と出発時刻を読める札に整えよう。',
      protectedAssets: ['係員の作業メモ'],
      normalUse: ['旅人が行き先と出発時刻を確認できる'],
    },
    appCompatibility,
    runtime: { adapter: 'browser', capabilities: ['sqlite', 'dom-preview'] },
    prerequisites: { features: ['notice-draft'] },
    hooks,
    conflicts: [],
    fixtures: { generator: 'ferry-desk.notice', variants: [{ id: 'default', label: '朝の便', recipe: 'extra-draft-field' }] },
    mutationRecipes: [{
      id: 'extra-draft-field',
      version: '1.0.0',
      appliesTo: { ...appCompatibility, hooks },
      apply: [{ hook: INITIAL_FIELDS.id, implementation: 'ferry-notice/all-fields-in-draft' }],
      verify: { probes: ['draft-has-crew-note'] },
      revert: 'baseline',
    }],
    actions: [],
    defenses: [],
    repair: {
      kind: 'record',
      record: { kind: 'request', request: { method: 'PUT', path: FIELD_SELECTION }, response: { status: 200 } },
      noun: '掲示項目の編集',
    },
    probes: [{
      id: 'draft-has-crew-note',
      title: '係員の作業メモは公開前の下書きに入っている',
      steps: [{
        kind: 'request',
        as: FERRY_CLERK,
        request: readDraft,
        expect: { status: 200, body: [includesCrewNote] },
      }],
      detect: { kind: 'request', request: readDraft, response: { status: 200, body: [includesCrewNote] } },
    }],
    tests: {
      target: [crewNoteCheck],
      cases: [
        {
          id: crewNoteCheck,
          title: '係員の作業メモが掲示用のデータに入っていない',
          category: 'security',
          steps: [draftHasField('crewNote', { exists: false })],
        },
        {
          id: 'ferry-notice.travellers-see-the-ride',
          title: '旅人向けの行き先と出発時刻が残っている',
          category: 'normal',
          steps: [
            draftHasField('destination', { equals: notices.destination.value }),
            draftHasField('departure', { equals: notices.departure.value }),
          ],
        },
      ],
    },
    hints: [
      { level: 1, text: '掲示札から、旅人がどの便に乗れるか分かるといいね。' },
      { level: 2, text: '点検室の見本と「掲示札に渡すデータ（JSON）」を見比べよう。' },
      { level: 3, text: '行き先と出発時刻だけを選んで下書きを保存しよう。' },
    ],
    solution: '行き先と出発時刻だけを選んで下書きを保存しよう。作業メモは掲示札に渡すデータから外れる。',
    transferCheck: [{
      id: 'inn-bell',
      situation: '宿屋が玄関に開門時刻を掲示する。宿の台帳には、係員の交代メモもある。',
      prompt: '玄関の掲示板にデータを渡すとき、どうする？',
      choices: [
        { id: 'public-fields', label: '開門時刻だけを掲示板に渡す', correct: true, explanation: '掲示に必要な項目だけを選ぶと、内輪の情報が掲示用のデータに混ざらない。' },
        { id: 'hide-note', label: '両方を渡して、画面で交代メモを隠す', correct: false, explanation: '画面で隠しても、渡したデータには交代メモが残る。' },
      ],
    }],
    debrief: {
      cause: '掲示札のデータに、台帳の全項目を選んでいた。',
      defenseRationale: 'サーバーで公開に必要な項目だけ選ぶと、掲示先に余分な値が届かない。',
      takeaways: ['公開画面に渡すJSONはサーバー側で必要な項目に絞る', '必要な情報が残っていることと、内部情報が入っていないことを両方検査する'],
    },
  },
  implementations: {
    'ferry-notice/all-fields-in-draft': INITIAL_FIELDS.implement(() => [...fields]),
  },
};

function draftHasField(field: keyof typeof notices, condition: { exists: false } | { equals: string }): Step {
  return {
    kind: 'request',
    as: FERRY_CLERK,
    request: readDraft,
    expect: { status: 200, body: [{ path: `announcement.${field}`, is: condition }] },
  };
}
