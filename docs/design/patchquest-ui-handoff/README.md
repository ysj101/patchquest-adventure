# PatchQuest UI/UX リニューアル — 実装引き継ぎパック

この納品は参照画像・素材・トークンの保管場所です。現行の遊びと判定の仕様は [灯橋の旅](../adventure-game/spec.md) にあります。

**デザイン版:** Adventure UI v1.0 / 2026-12-10（JST）
**実装先:** [ysj101/patchquest-adventure](https://github.com/ysj101/patchquest-adventure)
**移行元:** [ysj101/patchquest](https://github.com/ysj101/patchquest)
**参照時の main:** `2eb80996a46cdfa6c934d0631f124e8e70d9d9c7`
**仕様の位置づけ:** 実装指示・素材納品。既存アプリの変更、Issue 作成、コミットは未実施。

## 最初に読むもの

1. `reference/selected-concept.png` — ユーザーが選んだ4案目（4画面の原図）。視覚の最上位基準。
2. `ui-ux-spec.md` — プロダクト要件、全画面、状態、文言、レスポンシブ、アクセシビリティ。
3. `design/component-spec.md` — コンポーネント単位のレイアウト、寸法、状態。
4. `design/tokens.json` と `design/tokens.css` — 実装用の数値。CSS を採用する場合は二重管理しない。
5. `assets/manifest.json` — 全ランタイム画像の実ファイル、用途、推奨配置、寸法、由来、ハッシュ。
6. `implementation-plan.md` — 現行コードへの結合、PR分割、テスト。
7. `AGENT-PROMPT.md` — Codex / Claude Code に渡す依頼文。
8. `preview/index.html` — ブラウザで開けるスタイル見本。`reference/01-home.png`〜`04-clear.png` は原図の画面別クロップ。

## すぐに使う

この資料は `docs/design/patchquest-ui-handoff/` に置く。実装手順は `AGENT-PROMPT.md` とリポジトリ直下の `AGENTS.md` を参照。製品で使う素材は `assets/` のみ（manifest は管理用）。`reference/` や `preview/`、QA画像を配布物に同梱しない。

`preview/index.html` を直接開くと画面見本を切り替えられる。ネットワーク不要。これは本番コードでも演習でもなく、静的なデザイン確認用。表示される進捗・教材内容はサンプルであり、実行結果ではない。実装では既存のデータを接続する。

## 視覚の優先順位と差分

選択画像 → `ui-ux-spec.md` の学習要件 → トークン・コンポーネント → HTML見本の順に照合。原図の青いフードの冒険者、青空と城、洞窟、金色の宝箱、ネイビーのヘッダー、黄色の主ボタン、白い丸角カードを維持する。新しいイラストは原図の完全な分離レイヤーではなく、生成し直した素材と自作SVGの組み合わせ。原図の Linux 専用コピー、課題ロック、連続ログイン、固定XPは採用しない。既存製品のセキュリティ学習を維持するための意図的差分。実アプリの画面構造と操作は変更せず、演習画面の左側には洞窟ではなく操作可能な教材を優先表示する。

## 収録ディレクトリ

- `reference/`：原図、各画面クロップ、生成素材の原アトラス（非配布用）
- `assets/backgrounds/`：再利用できる背景 WebP
- `assets/characters/`：透過 PNG、共通座標系の3姿勢
- `assets/objects/`：宝箱、旗、リボンの SVG
- `assets/icons/`：操作・分類・状態アイコンの SVG
- `design/`：トークン、コンポーネント、表示文言、素材ルール
- `preview/`：ローカルで開けるHTML/CSS見本（静的）
- `qa/`：テスト項目、素材・参照検査結果（ブラウザ描画は未検証）

実際の製品への統合後は `qa/acceptance.md` の各項目を確認すること。
