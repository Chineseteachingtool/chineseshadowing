# 中文跟讀 Chinese Shadowing

跟著影片，一句一句開口說中文。純靜態網站（HTML + CSS + JavaScript），不需要伺服器，可以直接放在 GitHub Pages。

## 功能

**首頁**
- 依類型（影集／歌曲／Podcast／中文學習／生活對話）和程度（入門～高級）篩選，也能搜尋
- 同一系列的課自動收在一起，可以按 EP 切換
- 卡片上顯示句數、練習次數和進度條
- 有示範句、今日目標（20 句）、10 種主題色，介面有中文、English、ไทย 三種語言

**跟讀頁**
- 一次播一句，播完停下來倒數「換你說」，說完按「說完了 ✓」或等它自動到下一句
- 有兩種模式：逐句跟唸、跟唱（連續播）
- 播放設定：速度 0.5–1.25、每句播 1/2/3/5/∞ 次、換你說的時間（1×–3×）、說完後要不要自動下一句、整課循環、A–B 段落循環
- 快捷鍵：空白鍵播放、R 重聽、← → 換句、F 全螢幕
- 錄音後可以聽自己的聲音，也能「原音 → 我的」對比
- 每個詞都有自動拼音，點一下可以看英文意思（CC-CEDICT 詞典）、聽發音、收藏，或連到萌典
- 句子表可以點任一句跳過去，也能收藏句子、只練收藏的句子，練過的句子會打勾
- 重組句子練習、拼音和翻譯（English／ไทย）可以開關
- 版面可以切換，能匯出筆記（.txt）和分享
- 沒有影片的課會用瀏覽器內建的中文語音朗讀

**做一課**（`create.html`）
- 選 YouTube 影片，或不用影片、只用語音朗讀
- 貼上 SRT/VTT 字幕、YouTube 轉錄稿，或一行一句的文字，網站會自動判斷格式；用 `中文 | English | ไทย` 加翻譯
- 「邊看邊按」對時間：影片播放時，每句開始按一下空白鍵；也能整體調時間 ±0.5／±2 秒
- 句子表可以直接改時間、中文和翻譯，也能試播
- 存在這台裝置，或下載完整的 `lessons.json` 放上 GitHub，變成公開課程

**我的收藏**（`stars.html`）
- 收藏的生字、句子都在這裡
- 字卡複習（記得／還不熟），能匯出 CSV

## 放上 Cloudflare Pages

1. 到 Cloudflare 後台 **Workers & Pages → Create → Pages → Connect to Git**，選 `Chineseteachingtool/chineseshadowing`。
2. 建置設定：Framework preset 選 **None**、Build command **留空**、Build output directory 填 **`/`**。
3. 按 Save and Deploy。之後每次 push 到 `main`，Cloudflare 都會自動更新網站。

## 放上 GitHub Pages（另一個選擇）

1. 在 GitHub 建一個新的 repository（例如 `chinese-shadowing`），設成 Public。
2. 按 **Add file → Upload files**，把這個資料夾裡**所有的檔案和資料夾**拖進去（要包含 `data/`、`js/`、`css/`），然後按 Commit。
3. 到 **Settings → Pages**，Source 選 **Deploy from a branch**，Branch 選 `main`、資料夾選 `/ (root)`，按 Save。
4. 等一兩分鐘，網址會是 `https://你的帳號.github.io/chinese-shadowing/`。

> 直接雙擊 `index.html` 打開的話，瀏覽器會擋掉 `data/` 裡的檔案，所以要放上 GitHub Pages，或用本機伺服器（`python3 -m http.server`）來看。

## 新增公開課程

1. 打開網站的「＋ 做一課」，貼上 YouTube 網址和字幕，填好標題、程度、類型。
2. 按「⬇ 下載完整 lessons.json」。
3. 到 GitHub 的 `data/` 資料夾，上傳這個 `lessons.json` 取代原本的檔案，再按 Commit。

也可以直接編輯 `data/lessons.json`，每一課的格式如下：

```json
{
  "id": "my-first-video",
  "title": "課程標題",
  "series": "系列名稱（選填，同系列會收在一起）",
  "seriesSub": "副標（選填）",
  "ep": 1,
  "level": 1,
  "category": "drama",
  "channel": "頻道名稱",
  "youtubeId": "影片ID（11 碼，沒有就變成語音朗讀課）",
  "start": 12,
  "glossary": { "請客": { "en": "to treat", "th": "เลี้ยง" } },
  "sentences": [
    { "t": 12.3, "e": 14.8, "zh": "你好！", "en": "Hello!", "th": "สวัสดี" }
  ]
}
```

- `level`：0 入門、1 初級、2 中級、3 高級
- `category`：`drama`、`song`、`podcast`、`learning`、`daily`
- `t`／`e`：句子的開始／結束秒數。`e` 可以不填，會自動用下一句的開始時間
- `glossary`：選填，點詞時會優先顯示你寫的解釋

## 檔案結構

```
index.html        首頁
lesson.html       跟讀頁
create.html       做一課
stars.html        我的收藏
css/style.css
js/common.js      共用：語言、主題、斷詞、拼音、詞典、語音
js/index.js / lesson.js / create.js / stars.js
js/vendor/pinyin-pro.js
data/lessons.json 公開課程
data/dict/*.json  中英詞典（CC-CEDICT，分成 128 個小檔，點詞才載入）
data/t2s.json     繁轉簡對照表（讓拼音更準）
```

## 授權與來源

- 詞典：[CC-CEDICT](https://cc-cedict.org/)，授權為 CC BY-SA 4.0
- 拼音：[pinyin-pro](https://github.com/zh-lx/pinyin-pro)，MIT
- 斷詞：瀏覽器內建的 `Intl.Segmenter`
- 影片由 YouTube 播放，版權屬於原頻道
