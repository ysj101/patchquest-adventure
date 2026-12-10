import { askedQuestions, type VerificationReport } from '../contract';
import type { ExerciseSnapshot } from '../orchestrator/types';
import { button, icon, progress, questLandscape } from './adventure-art';
import { canVerify, type Quest } from './adventure-model';
import { fill, h, renderGuard } from './dom';

export type PlayStep = 'explore' | 'repair' | 'answer';

interface PlayActions {
  advance: () => void;
  test: (defense: string | null) => void;
  answer: (answers: Record<string, string>) => void;
}

const STEPS = ['調べる', '直す', '確かめる'] as const;
const STEP_INDEX = { explore: 0, repair: 1, answer: 2 } as const;

export class QuestPlay {
  private readonly meter = h('div', { class: 'game-play-meter' });
  private readonly heading = h('h2', { class: 'game-step-title' });
  private readonly instruction = h('p');
  private readonly controls = h('div', { class: 'game-controls' });
  private selected: string | null = null;
  private readonly hint = h('details', { class: 'game-hint' });
  private hintStep: PlayStep | undefined;
  private readonly view = renderGuard();
  readonly element: HTMLElement;

  constructor(private readonly quest: Quest, preview: HTMLElement, private readonly actions: PlayActions) {
    this.element = h('section', { class: 'game-play', 'aria-labelledby': 'game-title' },
      h('div', { class: 'game-play-title' }, h('h1', { id: 'game-title', tabIndex: -1 }, quest.place.name), this.meter),
      h('div', { class: 'game-card game-play-grid' }, questLandscape('back', quest.place.landscape),
        h('div', { class: 'game-tool' }, this.heading, this.instruction, preview, this.controls, this.hint)),
    );
  }

  render(snapshot: ExerciseSnapshot, step: PlayStep, busy: boolean): void {
    const index = STEP_INDEX[step];
    const { attempt, defenseCurrent } = snapshot;
    if (!this.view.changed(JSON.stringify([step, busy, attempt.state, attempt.milestones.firstRequestAt, attempt.lastVerification, defenseCurrent]))) return;
    fill(this.meter, progress('クエストの進捗', STEPS.map((name, position) => {
      const upcoming = position === index ? 'current' : 'next';
      return { name, state: position < index ? 'done' : upcoming };
    })));
    this.heading.textContent = STEPS[index];
    this.instruction.hidden = step === 'answer';
    fill(this.instruction, step === 'answer' ? null : this.quest.place[step]);
    this.updateHint(step);
    const explore = () => this.explore(snapshot, busy);
    const repair = () => this.repair(snapshot, busy);
    const answer = () => this.answer(snapshot);
    const content = { explore, repair, answer }[step]();
    fill(this.controls, content);
  }

  private updateHint(step: PlayStep): void {
    if (step === this.hintStep) return;
    this.hintStep = step;
    this.hint.hidden = step === 'answer';
    this.hint.open = false;
    if (step === 'answer') return;
    const [first, next] = this.quest.place.hints[step];
    fill(this.hint, h('summary', {}, icon('bulb'), 'ヒント'), h('p', {}, first),
      h('details', { class: 'game-more-hint' }, h('summary', {}, '具体的なやり方を見る'), h('p', {}, next)));
  }

  private explore(snapshot: ExerciseSnapshot, busy: boolean): HTMLElement {
    return button('修正に進む', this.actions.advance, { primary: true, image: 'wrench', disabled: busy || snapshot.attempt.milestones.firstRequestAt === null });
  }

  private repair(snapshot: ExerciseSnapshot, busy: boolean): HTMLElement {
    const operation = !!snapshot.pack.manifest.repair;
    const readyLabel = operation ? '確かめる' : '修正して確かめる';
    const submit = h('button', { type: 'submit', class: 'game-button game-gold', disabled: busy || (operation && !canVerify(snapshot)) },
      icon('check'), busy ? 'テストしています' : readyLabel);
    const form = h('form', { class: 'game-stack', on: { submit: (event) => {
      event.preventDefault();
      this.actions.test(this.selected);
    } } },
    snapshot.attempt.lastVerification && !snapshot.defenseCurrent ? verificationDetails(snapshot.attempt.lastVerification) : null,
    operation ? null : this.defenseOptions(snapshot, busy),
    submit);
    return form;
  }

  private defenseOptions(snapshot: ExerciseSnapshot, busy: boolean): HTMLElement {
    const options = snapshot.pack.manifest.defenses.map(({ id, label }) =>
      h('label', { class: 'game-option' },
        h('input', { type: 'radio', name: 'defense', value: id, checked: this.selected === id, disabled: busy, required: true,
          on: { change: () => { this.selected = id; } } }),
        h('span', {}, label),
      ),
    );
    return h('fieldset', { class: 'game-options' }, h('legend', { class: 'visually-hidden' }, '試す修正を一つ選ぶ'), ...options);
  }

  private answer(snapshot: ExerciseSnapshot): HTMLElement {
    const form = h('form', { class: 'game-stack', on: { submit: (event) => {
      event.preventDefault();
      this.actions.answer(Object.fromEntries([...new FormData(form)].flatMap(([name, value]) => typeof value === 'string' ? [[name, value]] : [])));
    } } },
    h('p', { class: 'game-success' }, icon('check'), '修正を確認したよ。今のやり方を思い出してみよう。'),
    ...askedQuestions(snapshot.pack.manifest, snapshot.attempt).map((question) =>
      h('fieldset', { class: 'game-options' }, h('legend', {}, question.prompt),
        h('p', {}, question.situation),
        ...question.choices.map(({ id, label }) => h('label', { class: 'game-option' },
          h('input', { type: 'radio', name: question.id, value: id, required: true }),
          h('span', {}, label))))),
    h('button', { type: 'submit', class: 'game-button game-gold' }, icon('check'), '答え合わせ'));
    return form;
  }
}

function verificationDetails(report: VerificationReport): HTMLElement {
  const label = report.passed ? 'テスト結果を確認する' : 'まだ直っていないところを見る';
  return h('details', { class: 'game-result' },
    h('summary', {}, label),
    h('ul', {}, ...report.outcomes.map(({ title, passed, error }) => {
      const result = passed ? '合格' : '要修正';
      return h('li', {}, `${error ? '未確認' : result} · ${title}`);
    })),
  );
}
