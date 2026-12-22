# 家計簿 - レシートOCR＆支出管理 (PWA)

スマホのホーム画面にアプリとして追加でき、写真から直接日本語OCR（Tesseract.js）でレシートを読み取って支出を管理できる家計簿アプリです。

## 公開URL（GitHub Pages）

- アプリ本体: https://rokuno690.github.io/kakeibo-pwa/
- レシートOCR直起動ショートカット: https://rokuno690.github.io/kakeibo-pwa/?tab=scanner
- 支出手入力直起動ショートカット: https://rokuno690.github.io/kakeibo-pwa/?add=1

## スマホのホーム画面に追加する方法

### iPhone (Safari)
1. Safariで公開URLを開く
2. 画面下の共有ボタン →「**ホーム画面に追加**」
3. レシート撮影専用のワンタップアイコンを作りたい場合は、iPhoneの「ショートカット」アプリで「URLを開く」に `https://rokuno690.github.io/kakeibo-pwa/?tab=scanner` を設定し、「ホーム画面に追加」してください。

### Android (Chrome)
1. Chromeで公開URLを開く
2. 右上の「⋮」→「**アプリをインストール**」（または設定タブ内の「ホーム画面にインストール」ボタン）

## プライバシーとデータ保存
- 記録した家計簿データはすべてお使いの端末のブラウザ内（`localStorage`）に保存されます。
- レシート写真OCR（Tesseract.js）はブラウザ内で処理されるため、画像が外部サーバーに送信されることはありません。
- 初回OCR時のみ日本語モデルを読み込み、2回目以降はキャッシュによりオフラインでも利用できます。
