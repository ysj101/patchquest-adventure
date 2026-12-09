# Codex / Claude Code に渡す実装依頼

以下をプロンプトとして使う。`<PATH>` を展開先に置換する。

---

独立リポジトリ `ysj101/patchquest-adventure` で PatchQuest の UI/UX をリニューアルする。移行元は `ysj101/patchquest`。`<PATH>/README.md`、`ui-ux-spec.md`、`design/component-spec.md`、`implementation-plan.md`、`design/tokens.json`/`tokens.css`、`assets/manifest.json`、`qa/acceptance.md` を読んでください。`reference/selected-concept.png` が私が選んだ視覚の基準です。4画面のクロップと `preview/index.html`（静的見本）も比較してください。

目的はセキュリティ初心者に、説明を読ませすぎず、実際に操作して脆弱性を調査・再現・対策し、攻撃阻止と正常動作を検証して、理解を深めてもらうことです。選択した画像にできる限り近い、ピクセルアートの冒険者、青空・城、洞窟、宝箱、金色のボタン、ネイビーのヘッダー、白い角丸カードを使用してください。素材はパック内の画像を実際に使い、画面の文字・ボタン・ステップ・達成印はHTML/CSSで組み立ててください。既存の教材アプリを背景やモックで置換しないでください。

最初にリポジトリの `AGENTS.md`、`docs/spec.md`、現行コード、関連Issueと最新mainを確認し、既存の規約に従ってIssue下書き・実装計画と分割方針を作成して提示してください。承認済みの範囲で、素材と共通UI → ホーム → 導入・演習 → 検証・クリア・記録 → QAの順に実装してください。

技術方針：現行TypeScript/DOMの構成を維持し、React/Next等に移行しないこと。既存の MissionPack、Orchestrator、Evaluator、RuntimeAdapter、ProgressStore、達成印、ステージ、画面遷移、プレビュー隔離、保存、URL、ベータ/応用フィルタ、ヒント、再挑戦を維持すること。学習成功を偽装せず、試行・検証の実データに基づいて表示すること。課題ID別のコア分岐、固定コマンド、追加のストリーク、課題ロック、固定XP、外部API/CDNを導入しないこと。原図はLinux学習の見本だが、PatchQuest全体をLinux専用に変更しないこと。

既存の操作で直すLinux等の課題と、対策候補を選ぶWeb課題をどちらも実際に操作できること。長い解説・ログ・テスト詳細は展開可能にし、必須情報は隠さないこと。`sealStates`、`stageStates`、`missionEntries` 等を活用し、既存判定を再実装しないこと。素材のランタイムパスと配布ビルドを検証すること。

実装後、原図と同一比率の1440×810を中心に、ホーム・導入・調査・対策・検証・振り返り・クリアの実際の製品画面を撮影してください。`qa/acceptance.md` に沿って判定の正しさ、キーボード、狭幅、エラー、保存復元、外部通信なし、オフライン、画像パスを確認し、原図との差分と理由、確認したこと・未確認のことを記録してください。テストやルールを緩和せず、`AGENTS.md` に沿って必要なチェック、コミット、PRを進めてください。機能契約に衝突する変更や追加機能が必要な場合は、勝手に変更せず判断事項として提示してください。

---

計画と進行状況は [実装計画](../../../plans/feat-adventure-ui.md) を参照。
