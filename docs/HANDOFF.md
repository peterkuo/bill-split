# 專案交接

## 目標與使用情境
- **目標**：打造專攻日常聚餐、外送、合購、唱 K 的純靜態離線分帳 Web App「分帳單（Bill Split）」，並以兼顧「怕丟臉」與「怕當冤大頭」的「心意調節（請客加碼／預算微調）」作為最大賣點。
- **裝置優先順序**：一般全裝置工具（行動裝置單手優先，桌機自動雙欄左編輯＋右即時熱感應收據預覽）。
- **地區分類**：屬 `languages.md` 的 **(C) 可泛化工具**，不加硬地區限定 `data-region`。

## 使用者已確認的偏好、專案例外及原因
- 命名：`bill-split`（繁中「分帳單」、英文 `Bill Split`）。
- 視覺：熱感應收據紙感（`#F4F2EE` 桌面、`#FCFAF7` 紙白、`#1E5B66` 複寫青藍單一主強調色）、100% 極簡 SVG 圖示、等寬數字、零 emoji。
- 版本策略：首版採 `v001 · Beta`（先完整提供繁中／英介面，轉正前補齊全 18 語系並過 5 角色 Persona QA）。
- 4 角色人心圓桌共識全數納入：中性命名（心意調節／預算微調）、傳手機等步盲按＋2 格幾何圖騰暗號（`○ △ □ ◇`）、未湊齊預設全退回不留痕跡、30% 微調上限、願補「至少 2 人願補才生效」、未動用願補靜默歸零、公開零誤差平帳章、一鍵認領品項請客、現金盲袋提示與主揪核銷遮罩。
- 捷徑與多份安裝：不提供 Siri 捷徑與 URL 編碼帳單（保護收款與私密隱私）；改用本機自動保存＋清空 4 秒 Undo。
- 分享歸類（R053）：屬成果型，將「複製明細」與「存收據圖」放於結算收據下方及手機底列拇指區。

## 檔案分工、資料保存、版本與快取機制
- `index.html`、`style.css`、`app.js`：主介面、熱感應收據、拆帳引擎、心意調節與 Pass & Play 彈窗、Canvas 2D PNG 匯出。
- `locales.js`：18 語系共用殼層（`data-text`）；`app.js` 內含 Beta 期繁中／英業務文案（`data-i18n`）。
- `site.js`、`sw.js`、`download.js`、`versions.js`、`version.js`：沿用 `webapp-kit` 瀏覽器自動更新／主畫面手動更新雙快取隔離、離線下載與歷史版本架構。
- 資料保存：僅存本機 `localStorage`（`bill-split.language`、`bill-split.state.v1` 含 `schemaVersion: 1`、`bill-split.prefs.v1` 含本機收款備註與幣別），零後端、零上傳。

## 單檔離線版產生與驗收、授權和素材來源
- `node tools/prepare-preview.mjs` 自動建置 `offline.html`（內嵌 CSS/JS/MIT 授權全文，不含統計與外部連結，僅保留白名單意見箱連結）。
- 圖示由 `tools/icons.mjs` 程式自繪，全專案採 MIT License（`by TaiOne`）。

## 本次更新的通用偏好與範本同步狀態
- 2026-12-26 由最新版 `webapp-kit` `tools/new.mjs` 建立，`.webapp-kit` 基準與 `docs/WEBAPP-RULES.md` 皆為最新。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- **本機測試清單（Local）**：已嘗試透過 `node tools/catalog.mjs --add bill-split "分帳單"` 登記；`--refresh` 因本機 4417 清單服務未啟動回報 `fetch failed`，啟動清單服務後重跑即可。
- **GitHub 公開目錄（webApps）**：尚未同步（待 `peterkuo/bill-split` 建倉與 Pages 上線後，再執行發布與目錄收錄）。

## 本機預覽、測試、建置及發布指令
```powershell
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## GitHub 儲存庫、分支、Pages 來源、正式網址
- **本機 Git**：已完成獨立儲存庫初始化與 `v001 · Beta` 實作提交（`main` 分支，clean）。
- **遠端建倉與 Pages（受阻待續）**：`gh repo create peterkuo/bill-split` 觸發 GitHub `createRepository` 速率限制（`gh-throttle.mjs` 顯示冷卻至 `2026-12-26 16:42 UTC+8`）。待冷卻結束後執行以下指令即可一次完成建倉、推送與 Pages 部署：
  ```powershell
  Set-Location C:\projects\webApp\bill-split
  gh repo create peterkuo/bill-split --public --source=. --remote=origin --push --description "Fast offline bill splitter for dining, delivery, and group hangouts with itemized splits, minimal transfers, and private goodwill adjustments." --homepage "https://peterkuo.github.io/bill-split/"
  gh api -X POST repos/peterkuo/bill-split/pages -f build_type=legacy -f "source[branch]=main" -f "source[path]=/"
  ```
- 預計儲存庫：`https://github.com/peterkuo/bill-split`（公開、`main` 分支根目錄）
- 預計正式網址：`https://peterkuo.github.io/bill-split/`

## 如何查核線上版本與本機待發布內容
- `git rev-parse HEAD` 比對 `git ls-remote origin refs/heads/main`，並核對 `https://peterkuo.github.io/bill-split/version.js`。

## 統計、搜尋驗證及索引狀態
- GoatCounter 共用端點 `https://taione.goatcounter.com/count`，固定路徑 `/bill-split/`，排除本機、離線與私人參數。
- Google Search Console 尚未單獨驗證。

## 已測項目與結果、實機待測項目
- 已測：`node --test tools/verify.mjs`（19/19 PASS）、`node ../webapp-kit/tools/stability-lint.mjs bill-split`（0 errors, 0 warnings）、`node ../webapp-kit/tools/stability-smoke.mjs bill-split`（5/5 gates PASS）。
- 實機待測：iPhone Safari／主畫面頂端安全區、螢幕鍵盤彈出捲動、Android Chrome 安裝與 Web Share PNG 匯出。

## 已知限制與下一步
- 轉正（移除 `Beta`）前需補齊全 18 語系業務文案翻譯，並通過 5 角色黑盒假人驗貨（Persona QA）與實機測試。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T09:35:45.185Z
- **GitHub 儲存庫**：https://github.com/peterkuo/bill-split（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/bill-split/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs bill-split --sync --queue` 投遞至 `webApps` 待合批收錄。
