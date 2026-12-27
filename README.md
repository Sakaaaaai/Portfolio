# 酒井真彦 ポートフォリオ (Masahiko Sakai — Portfolio)

公開先：<https://portfolio.sakaaaaai.dev/>

## 技術スタック

- React 18（Create React App / `react-scripts` 5）
- WebGL2（ライブラリなし。`src/world/`：4つの糸の束で書いた名前のサイン。ページの背景を通して、欄ごとの形に変わり、最後に名前へ戻る）
- 素の CSS（`src/site.css`）
- Cloudflare Workers の静的配信（`wrangler.jsonc`）。`worker.mjs` は動画の途中からの再生と、連絡フォームのメール送信（Cloudflare Email Sending）を受け持つ

ページは2つです。トップ（`src/App.js`）と、研究の詳細 `/research`（`src/ResearchPage.js`。HTML は `research-page.mjs` がビルドの最後に作る）。

文章とデータは `src/profileData.js` と `src/portfolioData.js` にまとめています。

## コマンド

```bash
npm install
npm start             # 連絡フォームは送れない。試すときは npm run build のあと npx wrangler dev（メールは模擬で、実際には送られない）
npm test
node --test worker.test.mjs
node fonts.mjs        # 文章を変えたら、使う文字だけのフォントを取り直す
npm run build
npx wrangler deploy   # build/ を公開する（先に npm run build）
```
