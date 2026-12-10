import { catalog } from '@catalog';
import { ANONYMOUS } from '../contract';
import { DEFAULT_EVALUATOR_LIMITS, Evaluator } from '../evaluator/evaluator';
import { Orchestrator, type ExerciseSnapshot } from '../orchestrator/orchestrator';
import { BrowserRuntimeAdapter } from '../../runtimes/browser/adapter';
import { h } from './dom';
import type { Quest } from './adventure-model';

export class QuestSession {
  readonly preview = h('div', { class: 'game-preview', 'aria-label': '教材' });
  private readonly runtime: BrowserRuntimeAdapter;
  private readonly game: Orchestrator;
  private opening = false;
  private discard: () => void;

  constructor(readonly quest: Quest, update: () => void, onStaleBuild: () => void) {
    this.runtime = new BrowserRuntimeAdapter({
      container: this.preview,
      onStaleBuild,
      onExchange: (exchange) => { void this.game.onExchange(exchange, { initialView: this.opening }); },
    });
    this.game = new Orchestrator({
      apps: catalog.apps,
      packs: catalog.packs,
      exercise: this.runtime,
      evaluator: new Evaluator(() => new BrowserRuntimeAdapter({ onStaleBuild }), DEFAULT_EVALUATOR_LIMITS),
    });
    this.discard = this.game.subscribe(update);
  }

  get snapshot(): ExerciseSnapshot {
    const snapshot = this.game.snapshot;
    if (!snapshot) throw new Error('教材を開始してください');
    return snapshot;
  }

  async prepare(): Promise<ExerciseSnapshot> {
    return this.game.start(this.quest.place.id);
  }

  async enter(): Promise<void> {
    this.game.markBriefed();
    await this.show();
  }

  async apply(defense: string): Promise<void> {
    await this.game.applyDefense(defense);
    await this.show();
  }

  verify() {
    return this.game.verify();
  }

  answer(answers: Record<string, string>): boolean {
    return this.game.answerTransfer(answers);
  }

  async close(): Promise<void> {
    this.discard();
    await this.runtime.dispose();
  }

  private async show(): Promise<void> {
    const app = catalog.apps.find(({ descriptor }) => descriptor.id === this.snapshot.attempt.appId);
    if (!app) throw new Error('この依頼の教材が見つかりません');
    this.opening = true;
    const runId = this.game.newRunId();
    try {
      await this.runtime.showView(app.descriptor.users[0] ?? ANONYMOUS, app.descriptor.entryRoute, runId);
    } finally {
      this.opening = false;
    }
  }
}
