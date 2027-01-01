# うさぎとかめタイマー for Google Slides™（Chrome 拡張）

スライドショー画面の下に、🐇（経過時間）と 🐢（スライドの進み具合）のイラストを並べて表示します。

右端のゴールには「現在ページ/最終ページ」の旗が立ちます。

うさぎ（時間）とかめ（スライド）の差がバー全体の10%を超えると、「遅れ」や「早め」を色と一言で知らせます。10%以内なら「順調」です。

緑=順調 / 橙=遅れ / 青=早め / 赤=時間オーバー

![スライドショー画面の下に、うさぎ、かめ、ページ番号の旗が立つゴールが並んでいる](docs/screenshot.png)

（サンプルスライドと模擬した画面で撮影）

## 背景

Ruby 製のプレゼンテーションツール [Rabbit](https://github.com/rabbit-shocker/rabbit)（[rabbit-shocker.org](http://rabbit-shocker.org/)）の、スライドの進みと時間を視覚的に見せるタイマーに影響を受け、Google スライドでも使えるようにした拡張機能です。

Rabbit の開発元とは関係のない、非公式の個人制作です。

## 入れ方

[Chrome ウェブストア](https://chromewebstore.google.com/detail/hdjkhglgemnopclhggpikkjnaaidjbjp) から追加し、拡張のアイコンから持ち時間とイラストを設定して、Google スライドでスライドショーを開始します。

### ソースから入れる場合

1. `npm i && npm run build`
2. `chrome://extensions` でデベロッパーモードをオンにし、「パッケージ化されていない拡張機能を読み込む」で `dist` を選ぶ
3. 拡張のアイコンから持ち時間とイラストを設定し、Google スライドでスライドショーを開始

- 編集画面の「スライドショー」と、`/present` の直接表示のどちらでも動きます。
- 時間表示のクリックで一時停止/再開、ダブルクリックでリセット。スライドショーを終了してもリセットします。
- ソースを直したら `npm run build` のあと、`chrome://extensions` で拡張を再読み込みし、スライドのタブも再読み込みしてください。

## 設定（ポップアップ）

- 持ち時間（分）。既定 10。表示の ON/OFF。
- イラスト: プリセット（かわいい／シンプル）から選択。
- うさぎ・かめ・ゴールを自分の画像に差し替え可能（128px に縮小して `chrome.storage.local` に保存。「戻す」でプリセットに戻る）。

## 仕組みと注意

- ページ番号は Google スライドの内部 DOM から読みます（`src/detect.ts` に隔離）。仕様変更で取れなくなると、タイマーは表示されません。
  - `/present` 直接表示: `.punch-viewer-svgpage-a11yelement` の aria-label（`スライド N/M:`）
  - 編集画面から開始: 発表用 `iframe.punch-present-iframe`（同一オリジン）の中の同じ要素
- Google スライドは Trusted Types を強制するため、`innerHTML` は使わず DOM API で組み立てています。
- 画面下端のバーは、スライドのフッター文字に重なることがあります。

## イラスト

うさぎ・かめ・ゴールは右向きの SVG として `src/core/art.ts`（「かわいい」セットの図形は `src/core/art-cute.ts`）に定義しています。プリセットは `ART_SETS` に追加します。

## 開発

`npm test`（core のユニットテスト）/ `npm run build`

## ライセンス

[MIT](LICENSE)

Google Slides は Google LLC の商標です。
