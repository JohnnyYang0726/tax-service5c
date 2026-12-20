# tax 參觀統計卡

- 位置：首頁頁尾上方。
- GA4：G-2SRR55SF23，屬性 ID 570983306（已設定 GA4_PROPERTY_ID）。
- API：https://tax-visitor-stats.johnny680726.workers.dev/
- 尚未設定密鑰時，卡片顯示「—」，不會顯示假數字。

## Yang 設定密鑰（白話步驟）

1. 到 Google Cloud Console 建立或選用一個 service account，啟用 Google Analytics Data API，下載 JSON 金鑰。
2. 到 Google Analytics → 管理 → 資源存取管理，把該 service account 的 email 加入「稅務試算」屬性（570983306），權限給「檢視者」。
3. 到 Cloudflare → Workers & Pages → tax-visitor-stats → 設定 → 變數和密鑰 → 新增，類型選「密鑰」，名稱填 GA4_SERVICE_ACCOUNT_JSON，值貼上整份 JSON 內容，按部署。
4. 等約 1 分鐘，重新整理 tax 首頁，卡片應顯示今日／昨日／本月／累計真實數字。

注意：JSON 金鑰不要提交到 GitHub，也不要貼到公開頁面。
Worker 由 Cloudflare 從本儲存庫 main 分支自動部署（wrangler.toml）。
