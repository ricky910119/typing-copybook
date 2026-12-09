# 英打習字簿 Typing Copybook

English typing practice for Traditional Chinese speakers: everyday sentence patterns, TOEIC/TOEFL word families, code snippets and articles.

給中文使用者的英打練習。一邊練打字，一邊記句型、單字和程式語法。

## 內容

| 類別 | 份量 |
|---|---|
| 指法暖身 | 9 課，從基準鍵到數字與標點；另有隨機組合的常用字與數字 |
| 生活句型 | 20 個主題、80 個句型、960 句，每句附中文翻譯 |
| 多益單字 | 12 個主題、288 組詞態變化（例如 schedule / scheduled / reschedule），每組附例句 |
| 托福單字 | 12 個主題、288 組詞態變化，每組附例句 |
| 程式碼 | 14 課、168 段：符號、Python、JavaScript、TypeScript、SQL、HTML 與 CSS、Git 與 Shell、JSON / YAML / Markdown、正規表示式、演算法，以及 C、Java、Go、Rust、C#、PHP、Kotlin、Swift |
| 文章 | 60 篇短文，逐段附中文翻譯與重點單字 |

## 功能

- 照課程練也會換題：句型、單字、程式碼每課的題庫是一次份量的三倍，每次開課或「再練一次」都重新抽一份（每個句型 4 句、單字 8 組、程式碼 4 段），優先抽練得少的
- 隨機抽題：每次從整個題庫抽一批，優先抽還沒練過的，全部練過一輪才會重複；可以綜合抽，也可以只抽某一類
- 三種練習方式：跟打、默寫（看中文打英文）、聽寫
- 打錯的字要打對才會前進，不必按倒退鍵
- 即時顯示速度（WPM）與正確率，每課結束依正確率評等
- 螢幕鍵盤標出下一個鍵和該用的手指
- 學習紀錄：速度與正確率走勢、每日練習時間、題庫練了多少、容易打錯的鍵，並可針對弱鍵出一份特訓
- 可以貼上自己的文章或程式碼來練習

## 使用方式

線上版：<https://ricky910119.github.io/typing-copybook/>（GitHub Pages，從 `main` 分支根目錄發佈）。

也可以不連網：下載這個 repo，用瀏覽器打開 `index.html` 就能開始，不需要安裝或建置。練習前請把輸入法切到英數模式。

學習紀錄存在瀏覽器的 localStorage，換瀏覽器或清除網站資料後就不會保留。

這個頁面同時發佈為 Claude artifact。在 Claude 裡開啟時，學習紀錄會跟著帳號同步，也可以請 Claude 依主題出題。單獨開啟時沒有這兩項，朗讀改用瀏覽器內建的語音。

## 檔案

| 檔案 | 用途 |
|---|---|
| `index.html`、`style.css` | 版面與樣式 |
| `core.js` | 打字判定、計分、隨機抽題、紀錄合併，不碰畫面 |
| `app-ui.js`、`app-type.js`、`app-progress.js`、`app-cloud.js` | 畫面、鍵盤輸入、學習紀錄圖表、朗讀與同步 |
| `content-*.js` | 練習內容，要增減題目改這幾個檔案；`content-words.js` 是隨機暖身用的常用字和數字句型 |

練習文字只能用美式鍵盤打得出來的字元（ASCII）。
