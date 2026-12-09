# 実装計画 — Codex / Claude Code

実装先は `ysj101/patchquest-adventure`。元の PatchQuest は移行元として参照する。Issue ごとの範囲は [実装計画](../../../plans/feat-adventure-ui.md) に記載。

## 0. 作業前

- 現行 `AGENTS.md` を最優先。mainの最新状態・差分、関連Issue、既存plansを確認。要求の範囲を既存Issueと照合し、Issue下書き・計画をユーザーへ提示してから作業。必要に応じてPR分割。mainへ直接pushしない。
- 本パックはコミット `2eb80996a46cdfa6c934d0631f124e8e70d9d9c7` を参照。現在のmainが進んでいれば実ファイル名とAPIを確認。新規依存を入れない。既存の `h`, `fill`, `renderGuard`, `announce`, `components.ts` を再利用。
- `docs/spec.md`, `docs/state-machines.md`, `docs/pack-authoring.md`, `AGENTS.md` を読む。現行のホーム、IDOR等の選択式対策、操作記録式Linux、設定/記録、エラー状態を製品ビルドで撮影してベースラインを保存。開発時のChromeと既存テスト用カタログに注意。
- `reference/selected-concept.png` と `preview/index.html` を同時に開く。ユーザーが選んだのは原図の4画面。画像の文言やロック/ストリークを無条件に模倣しない。

## 1. PR分割の提案

### PR-A 共通外観と素材（P0）

1. `assets/` の実ランタイム素材を `platform/ui/assets/adventure/` など既存構成に合う位置へコピー。生成元・ハッシュを記録。`scripts/build.mjs` に既存と同じローカルコピーを追加し、test build/packageでも存在確認。外部通信・SVGスクリプトなし。
2. `platform/styles.css` で色、余白、角丸、影、文字、ボタンをトークン化。既存CSSを段階的に置き換える。上書きの山を作らず重複を削る。既存クラスにスコープを持たせてiframe内を変えない。
3. `platform/ui/app.ts` 共通ヘッダーの旗、タイトル、ローカル記録/設定導線、可視通常課題の達成数を追加。既存ロゴ/課題一覧ナビゲーション、skip-link、保存警告を保持。
4. hover/focus/disabled/reduced-motion、画像失敗時のフォールバック（単色背景・アイコンなしでも操作可）。`qa/acceptance.md` UI01,UI02,UI16,UI18,UI20 を確認。

### PR-B ホームと一覧（P0）

- `platform/ui/mission-list.ts`, `mission-table.ts`, `mission-entries.ts`, `mission-visibility.ts`, `next-missions.ts`, `labels.ts`, `vulnerability-terms.ts` を確認。現在の優先推薦、再開条件、可視フィルタ、詳細情報、難易度順を保持。
- 原図左上のhero＋推薦白カード＋カテゴリタイルを実装。既存一覧をカードとして整理し、フィルタと全一覧を提供（追加の永続状態は不要）。`tableOrder` などの既存の並びを共通化できる場合は流用。
- `mission-entries` やmanifestを増やさず、category/既存データから動的に構築。応用/ベータOFFの課題を表示・直接リンクで開けるようにしない。未クリア課題をロックしない。関連E2E: `logo-home`, `direct-link`, `advanced-missions`, `beta-missions`, `progress`, `mastery`, `mission-briefing`。

### PR-C 導入と演習（P0）

- `platform/ui/preflight.ts`, `exercise.ts`, `exercise-panels.ts`, `stage-progress.ts`, `investigation.ts`, `approach-deck.ts`, `repair.ts`, `request-sender.ts`, `debrief.ts`, `guide.ts`。既存 `ExerciseView.previewSlot` を生かして左右を組む。旧タブ/ボタンの役割、ガイドアンカー、フォーカス、ステージ更新、選択式と記録式修正を保つ。
- `PreflightView` を成功・失敗・準備中のスタイルに整理。`ExerciseView.setup` の briefing 表現を原図右上に、workbenchを左下に近づける。`manifest.story` と既存パックのデータを利用。正解を先に表示しない。
- 5点進捗をコンパクトに、行動の目的・現状・ヒントを整理。長いテスト詳細は展開可能。実際のアプリ/端末を操作できる領域を広く。`repair.kind` 以外に課題固有条件を作らない。
- 関連E2E: `ui-investigation`, `ui-repair`, `ui-shell`, `shell`, `linux-vi`, `guide-viewport`, `tool-panel-layout`, `keyboard`, `approach-cards`, `worked-example`, `mission-briefing`, `stages`, `preview-isolation`, `pages-frame`（helper）。テスト名を現行に照合。

### PR-D 検証・クリア・記録（P0/P1）

- `platform/ui/result-effect-model.ts`, `result-effects.ts`, `debrief.ts`, `verdict.ts`, `security-comparison.ts`, `stage-progress.ts`, `records.ts`, `effect-settings-panel.ts`。
- 検証結果を対象攻撃・正常・回帰に分け、現在の対策と結果を対応付ける。古い結果失効を保持。三つの達成印を全て達成し `defenseCurrent` のときに限り `DebriefPanel` にクリア表示（既存の `resultEffects` との二重通知を避ける）。宝箱・リボン・紙吹雪、実データの印、次/一覧/振り返り。XP・ストリークや採点の変更なし。
- 既存 `EffectSettingsStore` でアニメーション/音制御。記録/設定の見た目の統一。既存 `ProgressStore` の保存・履歴・復元は変更しない。
- 関連E2E: `evaluator`, `result-effects`, `effect-settings`, `achievements`, `security-status`, `progress`, `xp`, `stages`, `mastery`, `habits`（既存機能の非回帰）。

### PR-E 視覚・回帰QA（P0）

- 基準1440×810・1280×720・1024×768・900未満で、ホーム、導入、実教材演習、選択式対策、操作修正型、合格/失敗/古い結果、クリア、設定を実機撮影。
- `qa/acceptance.md` を満たす。静的プレビューはデザインの参照であり、テスト代用不可。原図の構図と余白・色・アセットの差分を説明。確認した実操作と未確認を記録する。製品のスクリーンショットは架空データを使用。

## 2. 実ファイルの結合点

|対象|現在の根拠|変更の種類|
|---|---|---|
|ルート|`platform/ui/route.ts`, `screen.ts`, `address.ts`|既存Route/SCREEN_MACHINEを変更しない|
|UI基盤|`platform/ui/app.ts`, `dom.ts`, `components.ts`|ヘッダー、共通コンポーネント、表示専用関数|
|一覧|`mission-list.ts`, `mission-table.ts`, `mission-entries.ts`, `mission-visibility.ts`|見た目、既存モデル|
|演習|`exercise.ts`, `exercise-panels.ts`, `preflight.ts`, `guide.ts`, `investigation.ts`, `repair.ts`, `debrief.ts`|表示構造、既存要素の再配置|
|進捗|`platform/progress/stages.ts`, `store.ts`, `profile.ts`, `xp.ts`|参照のみ。意味・スキーマを変えない|
|検証|`platform/orchestrator/*`, `platform/evaluator/*`, `platform/contract/*`|変更対象外（UI結果の表示だけ）|
|実教材|`apps/*`, `runtimes/browser/*`|変更対象外。隔離・端末・iframe維持|
|素材|`platform/ui/brand/`, `avatars/`, `scripts/build.mjs`|既存配置を確認しローカル素材を追加。古い未使用素材は参照確認後に扱う|
|スタイル|`platform/styles.css`|トークン・共通・各画面（CSSファイル分割は既存ビルドに合わせる）|
|形式手法|`docs/formal/Navigation.tla`, `Exercise.tla`, `Guide.tla`, `Popover.tla`, `Terminal.tla`, `docs/state-machines.md`|既存遷移と整合すること。状態変更が必要なら計画・承認・モデル更新|

## 3. テストとリリース

`AGENTS.md` の実施条件に従う（参照時は `pnpm run check` 必須、E2E/出荷前検証はmainマージ後CIが原則。原因調査のローカルE2Eは可。機械関連を変更した場合 `check:ci`）。検証目的を明示し、実行していないコマンドは未実施と書く。既存品質ゲートを弱めない。`pnpm run build` で実配布物の画像、相対パス、外部参照・DOM安全性を確認。必要なら既存のテストに「視覚リニューアル後の操作」を追加し、既存機能の期待値を変更して帳尻を合わせない。

対象ユニット: `progress` の既存状態、カテゴリー表示VM、現在の防御判定、完了数集計。状態のロジックを新規に作る場合は単体で全組合せをテスト。対象E2Eは上記と `qa/acceptance.md`。スナップショットを生成・比較できる場合は同一フォント/OS/viewport/モーションOFF、画像差異の許容を人が判断。

PR本文は `AGENTS.md` の順序（変更内容、確かめてほしいこと、手元の検査、PR CI、マージ後CI、依頼内容）。Issueの承認前に作成しない。変更の範囲と検証結果を報告してからPR。マージは人の指示がある場合のみ。

## 4. エージェントが判断に迷ったら

- 実行可能な教材かゲーム装飾か → 教材を優先。原図の絵は装飾に回す。
- UIの簡略化で必須情報を消すか → 詳細展開・短い見出しで保持。パック本文やテストを削らない。
- 既存契約と原図が衝突 → 契約を優先。差分と理由を報告。
- 進捗/XPが不明 → 数値を生成せず、既存計算を用いるか表示を省く。
- デザイン画像にない状態 → 同じトークン・アイコンで作成。判断を文書化。
- 追加機能・課題・依存・ロック・報酬の変更 → 自動追加せず、別提案としてユーザーに相談。
