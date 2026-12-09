# コンポーネント・実装寸法・状態契約

参照は `../reference/selected-concept.png`。実装は `tokens.css`（`tokens.json` は同値の機械読取形式）。数値は1440×810のCSS pxで定義する。小さい画面はclamp/gridで縮める。HTML見本のクラスは参考であり、既存の `platform/ui` のクラスを再利用してよい。

## 1. 構図と寸法

|部品|標準|小画面・補足|
|---|---|---|
|AppShell|背景 `#eff3fc`、横100%、最大1440pxのメイン、24px余白|900未満 16px、560未満12px。横スクロール禁止|
|SiteHeader|高72、左右32、ネイビー `#202e4c`、ロゴ旗48、ロゴ文字27 weight 800、右に達成チップ＋設定/記録ボタン|高64、右チップが狭ければ短縮（読み上げは保持）|
|Hero|高480程度、背景cover center 50%、左50%コピー、右44%カード、キャラ左12%/底20|小画面はカードを下に、背景高さauto、文字とカードが重ならない|
|HeroHeading|白 48–52px/1.18 weight 900、2行、黄色下線はCSS幅96|clamp(28px,3.6vw,52px)、画像上可読性のため青系背面|
|NextQuestCard|背景白/薄青、border 2px white、radius24、padding32、最大580×310、上下gap24|幅100%、タイトル折り返し|
|QuestCategoryTile|高96、radius20、padding20、icon48、label20、背景淡青/緑/紫|3列→2列→1列、見えている分類だけ|
|QuestCard|白、radius18、border 1px、padding20、題名20、meta14、達成印|カード全体をボタン化しない。詳細と開始は独立|
|SubHeader|高64目安、左に戻る44＋課題名26、右にステップ|狭い時は進捗を次行。段階ラベルは読み上げ対応|
|StepProgress|5つの円 32、線長42–72、チェック付き緑、現在は金輪、未達グレー輪|直線は背景、listの `aria-current=step`。非操作|
|QuestIntroCard|外枠白 radius28 shadow、padding24、grid 42% 58%、gap28、左絵 min-height380|900未満1列、背景絵高さ180–240。画像は操作を覆わない|
|SceneIllustration|洞窟 `cave.webp` cover、radius24、宝箱は幅32% x65% y62%、冒険者は下左・幅38%|絶対配置で文字と分離、pointer-events:none、alt=""|
|Workbench|外側白 radius24、padding16、gap20、左右 minmax(0,46%) / minmax(0,1fr)|900未満単列。プレビュー最優先。端末主体は左に短い目的と洞窟、右に実端末の変形（42/58）も可。長い端末出力の横スクロールは局所|
|RuntimePane|教材枠 border2 #d4dded、radius18、padding0、min-height330、実端末ならダーク内装（既存）|iframe 高さは現行と比較し縮めない。view変更で再作成しない|
|ActionPane|白/淡青、見出し26、目的1〜2文16、入力と候補、実測結果、footer主CTA|footer stickyはコンテンツを隠さない。タブを増やさない|
|ActionChoice|min-height60、padding16、radius14、border2 #c7d1e6、選択は青枠＋ラジオ|正解を示す緑は検証後のみ。エラーはアイコンと文言|
|PrimaryButton|高さ60–68、radius28（pill）、横padding28、黄色gradient、底影4px、文字20 weight 800|最小44、フォーカス3px＋2px offset。disabledは色＋disabled属性|
|SecondaryButton|高さ52、radius22、薄紫/白、文字16–18|ヒントは左端、色が主CTAに勝たない|
|StatusChip|radius999、h36–42、icon18、label14–16|データなしは表示しない。装飾のみの数値なし|
|ClearView|背景clear-wide cover、min-height640、中央宝箱 180、リボン幅560/高120、報酬カード420×76、2CTA|小画面はリボン幅100%、CTAを縦。左下キャラ幅200程度、内容と重ねない|
|Dialog|max-width600、radius24、padding24、見出し24、閉じる44|画面高を超えたら内容をスクロール、フォーカス管理は既存dialog|

`assets/characters` は512×512の共通余白を持つ。見かけのキャラ身長は約66%（勝利の光線込み70%）。表示高220pxにしたければ画像ボックス高330px程度を使用。crop用に `object-fit:contain` を使い、下端位置を調整する。イラストはモックのUIのスクリーンショットで置き換えない。

## 2. 状態表

|部品|状態|外観/動作|
|---|---|---|
|CTA|default/hover/pressed/focus|金色、hoverで明度+わずか、pressed translateY(2px)、focusリング。モーションOFFで移動なし|
|CTA|disabled/loading|disabled native、薄青グレー、読み上げ「準備中」等。二重送信なし。待機後に復帰|
|QuestCard|未開始/途中/完了/非互換|「はじめる」「つづきから」「もう一度解く」、非互換は再開せず新規開始と理由。カードはロックしない|
|StageDot|done/current/todo|緑チェック/金リング/灰リング。未達は施錠ではない。複数同時到達時も実データ|
|Seal|done/todo/stale|塗り星＋ラベル/輪郭/再テストアイコン＋文言。`defenseCurrent=false` をdoneにしない|
|Runtime|preparing/ready/error|チェックUI→操作可能→原因・再試行。装飾絵に置き換えない|
|Choice|default/selected/applying/applied|中立/ラジオ選択/操作中/適用済み。合否の表示とは別|
|Verification|not-run/running/passed/failed/error/stale|未実行→進捗→成功/具体的失敗/実行異常/再テスト。過去の結果はラベルで区別|
|Hint|closed/level1/2/3/solution|次のヒントを開く。解法は既存確認・記録を維持。減点なし|
|Clear|not-ready/ready/dismissed|3印＋現在防御が条件。readyのみ宝箱と祝福。dismissedは振り返りへ戻れる。進捗に追加保存しない|

## 3. UIコピー・データの対応

|場所|文言/データ|
|---|---|
|ホーム見出し|ゲームで学ぶ セキュリティ|
|ホーム推奨|既存 `nextAction` / `nextEntry` / `resumeTarget` のタイトルと開始操作。例「はじめてのクエスト」「つづきから挑戦」|
|カテゴリ|authorization=アクセスを守る、output-encoding=表示を守る、data-access=データを守る、misconfiguration=設定を見直す、authentication=本人確認、input-validation=入力を確かめる（名称提案）|
|導入|`manifest.title` / `story.incident` / `story.goal` / `story.requester`、保護対象と正常系は詳細|
|調査|`manifest.approach`、`actions`、観測・リクエスト・ヒントを既存パネルから取得。表示する利用者を明示|
|対策|既存 `defenses` または `repair.kind=record`、対策名・説明・適用・リセット|
|検証|「攻撃を防げた」「ふだんの使い方もOK」「まだ直せるところがあるよ」。条件は既存実テスト。回帰失敗・未実行を隠さない|
|振り返り|`debrief`、`transferCheck`、参考コード差分、実測結果|
|クリア|「クエストクリア！」、再現/防御/理解、次のクエストへ、クエスト一覧へ、振り返りを読む|
|ヘルプ|「ヒント」「依頼を読み直す」「詳しく」「操作の履歴」「テストの詳細」|
|エラー|「教材を準備できませんでした」＋既存の原因と修正方法。`errorMessage` を意味が変わらないように扱う|
|安全表示|「学習用の架空サービスです。このブラウザ内で動作します。」＋元の長い説明を詳細へ。外部サービスを診断しているかのように見せない|

## 4. 表示モデルと状態の真実源

次はインターフェースの提案であり型を既存契約から組み立てる。新しい保存モデルや別エンジンではない。

```ts
// 例：既存型の import は実リポジトリの定義に合わせる
import { sealStates, stageStates } from '../progress/stages';
const seals = sealStates(snapshot.attempt, snapshot.defenseCurrent);
const stages = stageStates(snapshot.attempt, snapshot.defenseCurrent);
const clear = snapshot.defenseCurrent && Object.values(seals).every(s => s === 'done');
// clear は既存 exercise/debrief の描画状態。永続化しない。
```

- 一覧は `missionEntries(records, filter)` を使い、`MissionEntry.resumable`, `.completed`, `.latest` を再計算しない。推奨は既存関数を利用。`showAdvanced/showBeta` に反するIDを露出しない。
- 5ステージは `stageStates`、3印は `sealStates`。ホームの完了数は `completed` かつ通常パックのみ。演習中の結果は `snapshot` と関連する現行report。DOMに状態の真実源を持たせない。
- 画面のモードは既存 `Screen`、既存 `ExercisePanels` phase、briefingの表示、実検証の状態から決める。S08の表示は既存のdebrief内で条件付き描画、戻ると元の詳細を表示。新しい永続キーを作らない。
- 実行操作は既存の callback を接続（`start/resume`, `briefed`, `switchUser`, `send`, `applyDefense`, `verify`, `reset`, `answerTransfer`）。操作中の結果・例外・並行処理は現行SerialLatest等を壊さない。
- `data-anchor`、既存見出しID、テストが利用する `work-control-*`、ロゴの accessible name、画面読み上げ、`previewSlot` と `guide` のアンカーを維持。変える場合はテストと移行計画が必要。

## 5. 素材実装のルール

`../assets/manifest.json` が唯一のファイル一覧。製品側は `platform/ui/assets/adventure/{backgrounds,characters,objects,icons}/`（提案）へ必要な素材を配置し、ビルドで `dist/assets/adventure/...` へコピー。CSSが `dist/styles.css` に出るなら `url('./assets/adventure/...')`、HTML/DOMの `img.src` も相対パス `./assets/adventure/...` とする。実際の配置は `scripts/build.mjs` の既存コピー先を確認し、パスを統一する。`/assets/` の絶対パス禁止（GitHub Pagesのサブパス）。参照画像は製品にコピーしない。全素材はローカル。SVGを `innerHTML` で挿入せず、`img` またはCSSで使用する。文字・進捗・ボタンを絵として実装しない。

背景は `object-fit:cover`、キャラと小物は `contain`、アイコンは24/32/48px。装飾は `pointer-events:none`。動く演出は `transform/opacity` に限定。新しい外部フォント、画像CDN、ライブラリを追加しない。`assets/manifest.json` の由来情報を管理用に保持し、正式なリポジトリのライセンス方針に合わせる。
