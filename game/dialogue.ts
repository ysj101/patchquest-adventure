import { action, element, image, reserveText } from './dom';

type Speaker = 'mina' | 'rio' | 'kai' | 'narrator';
type Expression = 'neutral' | 'worried' | 'happy';
type Page = readonly [Expression, string];
const names = { mina: '橋守のミナ', rio: '灯守のリオ', kai: '港番のカイ', narrator: '旅のはじまり' };

export function portrait(speaker: Exclude<Speaker, 'narrator'>, expression: Expression): HTMLImageElement {
  return image(`world/narrative/portraits/${speaker}-${expression}.png`, 'portrait');
}

export function dialogueBox(speaker: Speaker, pages: readonly [Page, ...Page[]], last: string, finish: () => void): HTMLElement {
  const name = element('span', 'nameplate', names[speaker]);
  const line = element('p', 'line');
  line.setAttribute('aria-live', 'polite');
  const count = element('span', 'pages');
  const face = element('div', 'face');
  let index = 0;
  const next = action('', () => {
    const page = pages[index + 1];
    if (!page) { finish(); return; }
    index++;
    paint(page);
  }, 'gold');
  const wordsSlot = reserveText(line, pages.map(([, words]) => words));
  const label = reserveText(next, ['つづける ▼', last]);
  function paint([expression, words]: Page): void {
    if (speaker !== 'narrator') face.replaceChildren(portrait(speaker, expression));
    wordsSlot.textContent = words;
    count.textContent = pages.map((_, position) => index === position ? '●' : '○').join(' ');
    count.setAttribute('aria-label', `${pages.length}ページ中${index + 1}ページ`);
    label.textContent = index + 1 === pages.length ? last : 'つづける ▼';
  }
  paint(pages[0]);
  return element('div', 'dialogue', name, face, element('div', 'words', line, element('div', 'advance', count, next)));
}

export function requestScene(speaker: 'mina' | 'rio', lines: readonly [Page, ...Page[]], label: string, tools: HTMLElement): HTMLElement {
  const stage = element('div', 'stage');
  const replay = action('依頼を読み返す', () => show(true), 'replay');
  function show(reread: boolean): void {
    const conversation = dialogueBox(speaker, lines, reread ? '道具に戻る' : label, () => {
      stage.replaceChildren(tools, replay);
      const target = reread ? replay : tools.querySelector<HTMLElement>('button, [tabindex="0"]');
      target?.focus();
    });
    stage.replaceChildren(conversation);
    if (reread) conversation.querySelector('button')?.focus();
  }
  show(false);
  return stage;
}

export function objective(goal: string): HTMLElement {
  return element('p', 'objective', image('objects/flag.svg'), goal);
}

export function thanks(speaker: 'mina' | 'rio' | 'kai', words: string): HTMLElement {
  return element('div', 'victory', portrait(speaker, 'happy'), element('p', '', element('strong', '', names[speaker]), words));
}
