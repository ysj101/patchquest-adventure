import type { ViewContext } from '../../runtimes/browser/app-module';
import { checked } from '../shared/checked';
import { el } from '../shared/dom';
import { DRAFT, FIELD_SELECTION, fields, NoticeDraft, notices, type Field } from './model';

function showAnnouncement(output: HTMLElement, announcement: NoticeDraft['announcement']): void {
  const rows = fields.flatMap((field) => {
    const value = announcement[field];
    return value === undefined ? [] : [el('li', {}, el('strong', {}, notices[field].label), ' ', value)];
  });
  output.replaceChildren(
    el('h2', { id: 'posted-draft', tabIndex: -1 }, '掲示札の見本'),
    rows.length > 0 ? el('ul', {}, ...rows) : el('p', {}, '今の下書きは空です。'),
    el('details', {},
      el('summary', {}, '掲示札に渡すデータ（JSON）'),
      el('pre', {}, JSON.stringify(announcement, null, 2))),
  );
}

function editor(ctx: ViewContext, output: HTMLElement, say: HTMLElement, selected: Field[]): HTMLElement {
  const inputs = fields.map((field) => ({
    field,
    element: el('input', { type: 'checkbox', checked: selected.includes(field) }),
  }));
  const selection = el('fieldset', {}, el('legend', {}, '掲示する項目'),
    ...inputs.map(({ field, element }) => el('div', {}, el('label', {}, element, notices[field].label))));
  const save = el('button', { type: 'button' }, '下書きを保存');
  save.onclick = () => {
    const body = inputs.filter(({ element }) => element.checked).map(({ field }) => field);
    void run(save, say, async () => {
      const response = await ctx.request({ method: 'PUT', path: FIELD_SELECTION, body });
      if (response.status !== 200) throw new Error('下書きを保存できませんでした。');
      showAnnouncement(output, checked(NoticeDraft, response.body, '保存後の掲示札').announcement);
      say.textContent = '下書きを保存しました。';
    });
  };
  return el('div', {}, selection, save);
}

async function run(button: HTMLButtonElement, status: HTMLElement, work: () => Promise<void>): Promise<void> {
  button.disabled = true;
  status.textContent = '';
  try {
    await work();
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : 'もう一度試してください。';
  } finally {
    button.disabled = false;
  }
}

export function render(root: HTMLElement, route: string, ctx: ViewContext): Promise<void> {
  if (route !== DRAFT) return Promise.resolve();
  const open = el('button', { type: 'button' }, '下書きを見る');
  const output = el('section', { className: 'ferry-paper' });
  output.setAttribute('aria-labelledby', 'posted-draft');
  const edit = el('div');
  const jump = el('button', {
    className: 'link ferry-jump',
    type: 'button',
    hidden: true,
    onclick: () => edit.querySelector('input')?.focus(),
  }, '掲示する項目へ移動');
  const status = el('p');
  status.setAttribute('role', 'status');
  open.onclick = () => {
    void run(open, status, async () => {
      const response = await ctx.request({ method: 'GET', path: DRAFT });
      if (response.status !== 200) throw new Error('下書きを開けませんでした。');
      const draft = checked(NoticeDraft, response.body, '掲示札の下書き');
      showAnnouncement(output, draft.announcement);
      edit.replaceChildren(editor(ctx, output, status, draft.selected));
      open.hidden = true;
      jump.hidden = false;
      output.querySelector('h2')?.focus();
    });
  };
  root.append(el('article', { className: 'ferry-desk stack' },
    el('span', { className: 'badge' }, '青樫の渡し場'),
    el('h1', {}, '渡し場の点検室'),
    el('p', {}, '公開前の練習用の下書きです。'),
    open, jump, el('div', { className: 'ferry-workspace' }, output, edit), status));
  return Promise.resolve();
}
