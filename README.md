# 動くテロップメーカー Free

ショート動画用テキストアニメーションを無料で試せるReactサイトです。  
「動くテロップメーカー Pro」への入口として使う想定です。

## できること

- 好きな文字を入力
- アニメーションを選択
- フォント選択
- 横書き / 縦書き
- 文字の横幅・縦幅調整
- Canvasでライブプレビュー（グリーンバック）
- グリーンバックMP4を1本ダウンロード

## フォント選択

無料版では、以下のGoogle Fontsを選択できます。

- Zen Maru Gothic
- Noto Sans JP
- Noto Serif JP
- M PLUS Rounded 1c
- M PLUS 1p Black
- Dela Gothic One
- DotGothic16

フォントはGoogle Fontsから読み込んでいます。

## MP4生成時のフォント

選択したフォントは、プレビューとMP4出力の両方に反映されます。

## 文字方向と縦横比

無料版では、以下を設定できます。

- 横書き / 縦書き
- 文字の横幅
- 文字の縦幅

選択した設定は、CanvasプレビューとMP4出力の両方に反映されます。

縦書きは短い言葉向けです。
長い文章では横書きをおすすめします。

## 追加アニメーション

以下のアニメーションを追加しました。

- Fade In
- Typewriter
- Shuffle Text
- Slide Up
- Scale In
- Blur In
- Glow In
- Bounce

選択したアニメーションは、CanvasプレビューとMP4出力の両方に反映されます。

## 文字色変更

無料版では、単色とグラデーションの文字色を選択できます。

対応例：

- ホワイト
- ブラック
- ピンク
- オレンジ
- ブルー
- グリーン
- ゴールド
- パープル
- レインボーグラデーション
- ピンク×オレンジ
- ブルー×パープル
- ゴールドグラデーション
- 白水色グラデーション

選択した文字色は、CanvasプレビューとMP4出力の両方に反映されます。

## MP4生成について

- MP4生成には `@ffmpeg/ffmpeg` を使用しています
- 初回生成時は変換エンジンの読み込みに時間がかかります（30秒〜1分程度）
- スマホや低スペック端末では処理が重くなる場合があります
- 本格的な台本一括生成はPro版をご利用ください
- Pro版への導線表示
- 無料版 / Pro版の違いを表示

## VS Codeで開く

1. ZIPを解凍
2. VS Codeで `ugoku_telop_free_site` フォルダを開く
3. ターミナルで以下を実行

```bash
npm install
npm run dev
```

表示されたURLをブラウザで開いてください。

## Pro版URLの設定

`src/App.jsx` の上部で `PRO_URL` を管理しています。

```js
const PRO_URL = 'https://ugoku-telop.booth.pm/'
```

## ビルド

```bash
npm run build
```

## 公開先候補

- GitHub Pages
- Cloudflare Pages
- Netlify
- Vercel

## 注意

参考サイトの雰囲気をもとにしたオリジナルUIです。  
参考サイトのコードやデザインをそのままコピーしたものではありません。
