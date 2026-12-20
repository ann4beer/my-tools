# my-tools 開發進度

## 🚀 進行中（MVP 核心）
- [ ] 在瀏覽器確認 Port 5500 畫面，並存檔 SPEC.md 與 TODO.md

## 💡 靈感許願池
- 番茄鐘／首頁整合（pomodoro.js）
- 雙地天氣與一週天氣模組（weather.js）
- 潮汐查詢與 HTML 片段預覽器
- Kindle 價格追蹤與閱讀器收藏紀錄
- 夜間模式與 localStorage 自動存檔
- GitHub Pages 發布
- **小說爬蟲／整理整合（併入 my-tools）**
  - [ ] 製作離線純前端網頁工具 `tools/novel-cleaner.html`（取代 `clean_space.py`）：
    - 支援拖入或貼上 `.txt` 小說檔
    - 清除多餘空行與空白
    - 統一全形／半形標點、自動分章排版
  - [ ] 在 `my-tools` 首頁新增一張「小說爬蟲指令備忘」卡片，記錄本機執行順序（因 GitHub Pages 為純靜態網頁，無法直接執行 `.py` 爬蟲或突破 CORS）：
    - `python spider.py` → `python novel.py` → `python clean_space.py`
  - [ ] 檢查並整理本機 `spider.py`、`novel.py`、`clean_space.py` 與 `links.txt`，補上 `README.txt` 備忘目標網站與抓字規則

## ✅ 已完成
- 解除工作區信任並建立存檔 index.html、style.css、app.js
- 安裝並啟動 Live Server（Port 5500）