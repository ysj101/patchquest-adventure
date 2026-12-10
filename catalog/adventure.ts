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
    incident: '長すぎる伝言も、城のメモ帳に保存されてしまう。',
    goal: '40文字までの題名だけが保存できるようにしよう。',
    explore: 'メモ帳で、題名が40文字を超える新しいメモを保存してみよう。',
    hint: '入力欄で止めても、保存する処理自体の決まりは変わらないよ。',
    repair: '題名をどこで確かめれば、長すぎるメモを残さずに済む？',
    lesson: '入力の決まりは、実際にデータを保存するところで確かめよう。',
  },
  {
    pack: sqlWherePack,
    id: sqlWherePack.manifest.id,
    name: '書庫のすれ違い',
    location: '森の書庫',
    icon: 'folder',
    tone: 'green',
    incident: '言葉で探しても、関係のないメモまで検索結果に混ざる。',
    goal: '自分のメモから、言葉に合うものだけを見つけられるようにしよう。',
    explore: 'メモ帳の検索を開いて、言葉を一つ探そう。',
    hint: '検索語に合うことと、持ち主が正しいことの両方が必要だよ。',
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
    incident: '公開する荷物の置き場に、しまっておくはずの控えが残っている。',
    goal: '公開ページは残し、控えを公開フォルダから片づけよう。',
    explore: '端末で公開フォルダ /var/www/html のファイル名を調べよう。',
    hint: 'ls でファイル名を一覧にできるよ。控えをホームにしまうには mv を使おう。',
    repair: '公開用のファイルは残して、控えだけを公開フォルダから移そう。',
    lesson: '公開するフォルダには、公開してよいファイルだけを置こう。',
  },
] as const;
