import type { Door, Finding, Lock, Person, Room } from './routes';

export const arrival = [
  ['worried', '灯りを追って、夜の船が着いたんだ。\nだが、朝には薬箱が一つ消えてた。'],
  ['neutral', '薬庫の表口には、錠がかかってた。\n若葉の印の箱だ。\nいっしょに探してくれ。'],
] as const;
export const names: Record<Person, string> = {
  sailor: '船員', herbalist: '薬師', merchant: '商人', keeper: '港番',
};
export const assignments: Record<Person, string> = {
  sailor: '広間まで', herbalist: '広間と薬庫', merchant: '広間と商庫', keeper: '全室と点検通路',
};
export const places: Record<Room, string> = {
  dock: '荷揚げ場', hall: '広間', medicine: '薬庫', goods: '商庫',
};
export const thresholds: Record<Door, string> = {
  entrance: '広間の戸', front: '薬庫の表口', store: '商庫の戸', back: '薬庫の裏口', passage: '点検通路',
};
export const settings: Record<Lock, string> = {
  none: 'なし', red: '赤', blue: '青', both: '赤と青', barred: '封鎖',
};
export const evidence: Record<Room, readonly [string, string, string]> = {
  dock: ['船員', 'sailor', '昨夜は裏口から薬箱を運び込んだよ。\n川べりの泥に、帰りの荷車の跡はないね。'],
  hall: ['港番のカイ', 'kai-neutral', 'ここで荷札を渡したよ。\n商人の荷車は右の車輪だけ細い。\n変わった造りでね。'],
  medicine: ['薬師', 'herbalist', '棚の下に車輪の跡が二本。\n細い方の跡が、商庫との間の小さな戸まで続いてる。'],
  goods: ['商人', 'merchant', 'この荷車かい？　昨夜は暗くてね。\n布の下に、見慣れない箱が一つあるよ。'],
};
export const discovery = 'あっ、若葉の印だ！　隣の戸が開いてて、奥の箱まで自分の荷だと思ったよ。';
export const request = 'みんな荷揚げ場から出発だ。\n仕事に必要な場所だけに行けるよう、扉と鍵を任せたい。';
export const chapterNotes = [
  ['permission-token', '入れる場所', '認可', '商人が港の仲間でも、薬庫に入っていいとは限らない。', 'だれにどの操作を許すかを決めるのが認可だ。'],
  ['receipt-ledger', '当番と鍵', '最小権限', '仕事に必要な範囲だけを許す。', '薬師には薬庫が必要で、船員は広間まででいい。'],
  ['destination-map', '裏口と点検通路', 'すべての経路での確認', '表口を守っても、別の道が残ることがある。', 'アプリでも、同じ情報にたどり着けるすべての入口で権限を確かめる。'],
] as const;

export function observation(item: Finding): readonly [string, string] {
  const who = names[item.who];
  const destination = places[item.target];
  const trail = item.stops.map((room) => places[room]);
  if (item.kind === 'extra') return [`${who}が${destination}まで入れてしまう。`, trail.join(' → ')];
  if (item.kind === 'inspection') return ['港番が点検通路を通れない。', '両方の倉に入れても、間の戸を通って見回れない。'];
  return [`${who}が${destination}へ行けない。`, `行けた場所は ${trail.join('・')}。\n印の戸で足止めだ。`];
}
