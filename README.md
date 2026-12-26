# 酒井真彦 ポートフォリオ (Masahiko Sakai — Portfolio)

公開先：<https://portfolio.sakaaaaai.dev/>

## 技術スタック

- React 18（Create React App / `react-scripts` 5）
- WebGL2（ライブラリなし。`src/world/`：4つの糸の束で書いた名前のサイン。ページの背景を通して、欄ごとの形に変わり、最後に名前へ戻る）
- 素の CSS（`src/site.css`）
- Cloudflare Workers の静的配信（`wrangler.jsonc`）

ページは2つです。トップ（`src/App.js`）と、研究の詳細 `/research`（`src/ResearchPage.js`。HTML は `research-page.mjs` がビルドの最後に作る）。

文章とデータは `src/profileData.js` と `src/portfolioData.js` にまとめています。

## コマンド

```bash
npm install
npm start
npm test
node fonts.mjs        # 文章を変えたら、使う文字だけのフォントを取り直す
npm run build
npx wrangler deploy   # build/ を公開する（先に npm run build）
```
