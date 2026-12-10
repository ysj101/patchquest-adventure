import { ferryNoticePack } from '../missions/ferry-notice';
import { leftoverBackupPack } from '../missions/leftover-backup';
import { onboardingPack } from '../missions/onboarding';
import { sqlWherePack } from '../missions/sql-where';

export const adventure = [
  {
    pack: onboardingPack,
    id: onboardingPack.manifest.id,
    name: '城の伝言板',
    location: '城の広場',
    icon: 'code',
    tone: 'blue',
    landscape: 'cave',
    incident: '長すぎる伝言も、城のメモ帳に保存されてしまう。',
    goal: '40文字までの題名だけが保存できるようにしよう。',
    explore: 'メモ帳の「＋ 新しいメモ」を押そう。題名に40文字を超える伝言を入れて「保存」を押し、伝言が残るか見よう。',
    hints: {
      explore: ['決まりは題名にだけあるよ。本文は短くて大丈夫。', '題名に「青い城の伝言」を7回続けて入れると42文字になるよ。'],
      repair: ['入力欄と保存処理のどちらで確かめれば、書き方が変わっても同じ決まりが効くかな？', '「保存するときに文字数を確かめる」を選んでテストしよう。'],
    },
    repair: '題名をどこで確かめれば、長すぎるメモを残さずに済む？',
    lesson: '入力の決まりは、実際にデータを保存するところで確かめよう。',
  },
  {
    pack: ferryNoticePack,
    id: ferryNoticePack.manifest.id,
    name: '渡し場の掲示札',
    location: '青樫の渡し場',
    icon: 'flag',
    tone: 'blue',
    landscape: 'overworld',
    incident: '渡し守のユノが、朝の便の札に係員の作業メモまで書き写してしまった。',
    goal: '旅人が行き先と出発時刻を読める札に整えよう。',
    explore: '点検室で「下書きを見る」を押そう。掲示札の見本を見て、旅人に必要な情報と係員用の情報を見比べよう。',
    hints: {
      explore: ['旅人は、どこへ行く便か、いつ出るかを知りたいよ。', '「掲示札に渡すデータ（JSON）」を開くと、札に載るデータをそのまま見られるよ。'],
      repair: ['旅人に必要な行だけを残す。札が空だと、旅人は便を選べないよ。', '係員の作業メモのチェックを外し、行き先と出発時刻を残して「下書きを保存」を押そう。'],
    },
    repair: '「掲示する項目」を選び直して「下書きを保存」を押そう。見本で何が変わったか見てから「確かめる」を押そう。',
    lesson: '掲示札の元は公開用のJSON。渡す側で、必要な項目だけを選んで届けよう。',
  },
  {
    pack: sqlWherePack,
    id: sqlWherePack.manifest.id,
    name: '書庫のすれ違い',
    location: '森の書庫',
    icon: 'folder',
    tone: 'green',
    landscape: 'cave',
    incident: '言葉で探しても、関係のないメモまで検索結果に混ざる。',
    goal: '自分のメモから、言葉に合うものだけを見つけられるようにしよう。',
    explore: 'メモ帳で「検索」を押し、検索語に「週報」と入れて「検索する」を押そう。週報以外も混ざるか見てみよう。',
    hints: {
      explore: ['検索結果の題名を一行ずつ見比べよう。', '料理のレシピは「週報」を探している旅人に必要かな？'],
      repair: ['持ち主が自分であることと、言葉が合うことの両方が必要だよ。', '両方の条件を満たすときだけ結果に残すには「AND」を使おう。'],
    },
    repair: '検索の言葉と持ち主の条件を、どう組み合わせる？',
    lesson: '検索では、言葉が合うことと、持ち主が正しいことを一緒に確かめよう。',
  },
  {
    pack: leftoverBackupPack,
    id: leftoverBackupPack.manifest.id,
    name: '洞窟の片づけ',
    location: '青紫の洞窟',
    icon: 'terminal',
    tone: 'purple',
    landscape: 'cave',
    incident: '公開する荷物の置き場に、しまっておくはずの控えが残っている。',
    goal: '公開ページは残し、控えを公開フォルダから片づけよう。',
    explore: '端末のコマンド欄に ls /var/www/html と入力して Enter を押そう。公開用のファイルと控えの名前を見比べよう。',
    hints: {
      explore: ['ls はフォルダに入っているファイルの名前を並べるコマンドだよ。', '名前の末尾が .bak のファイルは、設定を変える前の控えだよ。中身を開かずに名前で見分けられるよ。'],
      repair: ['mv はファイルを移動するよ。~ は自分のホームを表すよ。', 'mv /var/www/html/config.json.bak ~ と打って Enter を押そう。'],
    },
    repair: '公開用のファイルは残して、控えだけを公開フォルダから移そう。',
    lesson: '公開するフォルダには、公開してよいファイルだけを置こう。',
  },
] as const;
