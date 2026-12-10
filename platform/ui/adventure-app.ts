import { errorMessage, isInExercise } from '../contract';
import { announce, fill, h } from './dom';
import { art, button } from './adventure-art';
import { loadJourney, questKey, recommend, saveJourney, verified, type Quest } from './adventure-model';
import { QuestPlay, type PlayStep } from './adventure-play';
import { briefing, victory, world } from './adventure-scenes';
import { QuestSession } from './adventure-session';

class AdventureGame {
  private readonly journey = loadJourney();
  private readonly main = h('main', { id: 'main', class: 'game-main' });
  private readonly status = h('p', { class: 'game-notice', role: 'status' });
  private readonly live = h('p', { class: 'visually-hidden', role: 'status' });
  private readonly back = button('冒険マップ', () => { void this.goHome(); }, { image: 'arrow-left' });
  private readonly previewSetting = h('label', { class: 'game-preview-setting' },
    h('input', { type: 'checkbox', checked: this.journey.previews, on: { change: (event) => {
      if (!(event.currentTarget instanceof HTMLInputElement)) return;
      this.journey.previews = event.currentTarget.checked;
      this.persist();
      this.showWorld();
      event.currentTarget.focus();
    } } }),
    '試遊クエストを表示',
  );
  private play: QuestPlay | null = null;
  private session: QuestSession | null = null;
  private quest: Quest | null = null;
  private step: PlayStep = 'explore';
  private busy = false;

  mount(root: HTMLElement): void {
    fill(root,
      h('a', { href: '#main', class: 'skip-link' }, '本文へ移動'),
      h('header', { class: 'game-header' },
        h('button', { type: 'button', class: 'game-brand', on: { click: () => { void this.goHome(); } } }, art('objects/flag.svg'), 'PatchQuest'),
        this.previewSetting, this.back),
      this.main, this.live,
    );
    this.showWorld();
  }

  private show(scene: HTMLElement): void {
    fill(this.main, scene);
    scene.querySelector<HTMLElement>('#game-title')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  private showWorld(): void {
    this.quest = null;
    this.back.hidden = true;
    this.previewSetting.hidden = false;
    this.show(world(this.journey, (quest) => this.pick(quest)));
  }

  private async goHome(): Promise<void> {
    if (this.busy || !this.quest) return;
    await this.run(async () => {
      await this.releaseSession();
      this.showWorld();
    });
  }

  private async releaseSession(): Promise<void> {
    const session = this.session;
    this.session = null;
    this.play = null;
    await session?.close();
  }

  private pick(quest: Quest): void {
    this.quest = quest;
    this.journey.active = quest.place.id;
    this.persist();
    this.status.textContent = '';
    this.back.hidden = false;
    this.previewSetting.hidden = true;
    this.showBriefing();
  }

  private showBriefing(): void {
    const quest = this.quest;
    if (!quest) return;
    this.show(briefing(quest, () => { void this.begin(); }, this.busy, this.status));
  }

  private async begin(): Promise<void> {
    const quest = this.quest;
    if (!quest || this.busy) return;
    await this.run(async () => {
      this.showBriefing();
      const session = new QuestSession(quest, () => this.refreshPlay(), () => {
        this.notice('新しい版が見つかったよ。ページを読み込み直してね。');
      });
      this.session = session;
      const snapshot = await session.prepare();
      if (!isInExercise(snapshot.attempt.state)) {
        throw new Error(snapshot.blocked?.message ?? '教材の準備ができませんでした');
      }
      const play = new QuestPlay(quest, session.preview, {
        advance: () => this.advance(),
        test: (defense) => { void this.test(defense); },
        answer: (answers) => { void this.answer(answers); },
      });
      this.play = play;
      this.step = 'explore';
      this.show(play.element);
      await session.enter();
    }, async () => {
      await this.releaseSession();
    });
    if (!this.play) this.showBriefing();
  }

  private advance(): void {
    if (this.busy || !this.session?.snapshot.attempt.milestones.firstRequestAt) return;
    this.step = 'repair';
    this.refreshPlay();
    this.focusStep();
  }

  private async test(defense: string | null): Promise<void> {
    const session = this.session;
    if (!session || this.step !== 'repair' || this.busy) return;
    await this.run(async () => {
      if (defense) await session.apply(defense);
      const report = await session.verify();
      if (!report) throw new Error(session.snapshot.platformError ?? 'テストをもう一度試してね');
      if (!verified(session.snapshot)) {
        this.notice('まだ直っていないところがあるよ。結果を見て、もう一度試そう。');
        return;
      }
      this.step = 'answer';
    });
    this.focusStep();
  }

  private async answer(answers: Record<string, string>): Promise<void> {
    const session = this.session;
    const quest = this.quest;
    if (!session || !quest || this.step !== 'answer' || this.busy) return;
    await this.run(async () => {
      if (!verified(session.snapshot) || !session.answer(answers)) {
        this.notice('もう一度考えてみよう。');
        return;
      }
      await this.releaseSession();
      const key = questKey(quest);
      if (!this.journey.cleared.includes(key)) this.journey.cleared.push(key);
      this.journey.active = null;
      this.persist();
      const next = recommend(this.journey, quest);
      this.show(victory(quest, () => { void this.goHome(); }, next ? () => this.pick(next) : undefined));
    });
  }

  private async run(action: () => Promise<void>, recover?: () => Promise<void>): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    this.status.textContent = '';
    this.back.disabled = true;
    this.refreshPlay();
    try {
      await action();
    } catch (error) {
      await recover?.();
      this.notice(errorMessage(error));
    } finally {
      this.busy = false;
      this.back.disabled = false;
      this.refreshPlay();
    }
  }

  private refreshPlay(): void {
    if (!this.play || !this.session) return;
    const snapshot = this.session.snapshot;
    if (this.step === 'answer' && !verified(snapshot)) this.step = 'repair';
    this.play.render(snapshot, this.step, this.busy);
  }

  private focusStep(): void {
    const heading = this.play?.element.querySelector<HTMLElement>('.game-step-title');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus();
    }
  }

  private notice(message: string): void {
    this.status.textContent = message;
    announce(this.live, message);
    if (this.play) this.play.element.querySelector('.game-controls')?.after(this.status);
  }

  private persist(): void {
    if (!saveJourney(this.journey)) announce(this.live, 'このブラウザでは旅の記録を保存できません。');
  }
}

export function startAdventure(root: HTMLElement): void {
  new AdventureGame().mount(root);
}
