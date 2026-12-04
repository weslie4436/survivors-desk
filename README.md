# 倖存者們 設計台（門面）

RE4 重製版模組「倖存者們」的技能設計台。手機／平板／桌機同一顆網址：
<https://weslie4436.github.io/survivors-desk/>

在手機上翻所有局內技能（圖示＝遊戲現在用的那一顆），點一張就能提出修改需求：

- **換圖**：從模組既有圖庫挑一張（找卡）
- **改效果／寫短文**：在那張技能的討論串直接打字
- **待辦**：齒輪→待辦，看所有需求與處理狀態

## 兩層

```
iPhone / iPad Safari / 桌機
  → GitHub Pages（這個庫：靜態門面，公開空殼）
  → 家裡保險庫（F:\tools\re-lab\mods\re4-survivor\web_vault + Cloudflare 隧道）
  → 專案裡的技能資料、圖庫、需求紀錄
```

資料、圖示檔、需求、鑰匙都**不在這個庫**。門面只記隧道 origin（`config.js`），鑰匙在裝置。

## 殼

返回、確認、找卡、操作卡、齒輪、愛心、工具列、首頁頭、對話泡、輸入列、繼續、問句卡、
等待豆豆都是共用件，抄自活標本 `E:\FamilyPhotos\web`／`D:\Mybook\web`／`F:\GamePal\web`。
規矩見 skill `fami-shared-ui` 與 `ios-home-web`。這裡只加產品層：技能格子（`.tile-card`）、
卡片詳情、各級數值、圖庫。

## 圖示

`python web/make_icon.py`：用無頭 Chrome 跑 `mark.js` 的 SVG，產生 `icons/mark-*.png` 與 `mark.ico`。
