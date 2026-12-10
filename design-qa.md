# 灯橋の旅のプレイとデザイン確認

視覚の基準は [選定コンセプト](docs/design/patchquest-ui-handoff/reference/selected-concept.png)。製品を Chrome で開き、1366 × 768 の表示領域で撮影した。画面全体を記録したため、スクロールがある場面の画像は表示領域より縦が長い。

- [タイトル](docs/design/adventure-game/lantern-screens/title.jpg) は参照の青空、城、青いフード、金色の操作を使い、冒険を始める操作を表に出した。
- [灯橋の街](docs/design/adventure-game/lantern-screens/crossing.jpg) は参照の青い風景を、二つの状態を持つ川辺の街に置き換えた。操作盤を左下に置き、橋と人物を同時に見せた。
- [開通のお礼](docs/design/adventure-game/lantern-screens/reward.jpg) は参照の宝箱、リボン、喜ぶ冒険者を使用した。
- [地図](docs/design/adventure-game/lantern-screens/map.jpg) は開通済みの街と川の向こうを表示する。
- [霧の観測所](docs/design/adventure-game/lantern-screens/observatory.jpg) は便りの内容を確認する場面。[点灯後](docs/design/adventure-game/lantern-screens/lit.jpg) は同じ塔の灯りが変わる。

初回アクセスから、未接続の橋、片方で動く誤った配線、両信号を使う配線、開通、地図、渡橋を通した。観測所では別の便りを拒み、照合が通った便りで点灯することと、再読込後の再開を確認した。操作のラベルと結果の文を頼りに進行できた。到達はゲーム内の操作結果から判定した。

検証は実装者が画面の操作を Chrome から実行したもの。初見の参加者による楽しさ、次の冒険への期待、人が初成功にかかる時間は未検証。操作スクリプトの所要時間は初見の計測値には使わない。

final result: passed
