# PatchQuest Adventure

川沿いの街を旅して、住民が困っている仕掛けを直すブラウザゲーム。最初の場所は、荷車が向こう岸で待つ灯橋の街です。

[PatchQuest Adventure を遊ぶ](https://ysj101.github.io/patchquest-adventure/) をChromeで開き、「冒険をはじめる」を押してください。到達した場所はそのブラウザに保存されます。

## 開発と配布

Node.js 22、pnpm、Python 3、Chromeを使います。

```sh
pnpm install
pnpm run build
pnpm run serve
pnpm run check
pnpm run package
pnpm run test:dist
```

`pnpm run serve` は `http://127.0.0.1:8000/` で `dist/` を配信します。ZIPを展開して遊ぶ手順は [配布版の案内](docs/local-readme.md) にあります。GitHub PagesはmainのCIが成功した後に同じビルドを公開します。

- [ゲーム仕様](docs/design/adventure-game/spec.md)
- [使用素材と出典](docs/design/adventure-game/artwork.md)

旧教材の実行環境は、撤去作業が完了するまで既存検査のためにソースにあります。通常ビルドとZIPは灯橋の旅を配布します。
