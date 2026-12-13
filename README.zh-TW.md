# LeetRoll

[English](README.md) | [简体中文](README.zh-CN.md) | **繁體中文**

依**競賽難度分**、**標籤**、**競賽題號（Q1–Q4）** 隨機抽一道 LeetCode 題目的使用者腳本，支援 leetcode.com 和 leetcode.cn。

![LeetRoll 在 LeetCode 題目頁上的樣子](docs/hero-zh-TW.png)

## 為什麼做這個

LeetCode 內建的「簡單／中等／困難」分級太粗，同樣是「中等」，難度可以差很多。週賽題目有更精確的難度分（來自 [zerotrac/leetcode_problem_rating](https://github.com/zerotrac/leetcode_problem_rating)），LeetRoll 讓你依難度分區間隨機抽題，挑選適合自己程度的題目，提升實戰能力。

## 功能

<p align="center">
  <img src="docs/screenshot-zh-TW.png" alt="亮色主題" width="300">
  &nbsp;&nbsp;
  <img src="docs/dark-zh-TW.png" alt="暗色主題" width="300">
</p>

<p align="center">
  <img src="docs/demo.gif" alt="在分布圖上拖曳選區間，選擇 Q3，然後抽一題" width="400">
</p>

- **難度分區間**：輸入上下限，或直接在分布圖上拖曳選取。留空代表不限，例如 `1700 ~ 空` 就是 1700 分以上。
- **難度分分布圖**：用競程圈熟悉的段位色（灰、綠、青、藍、紫、橘、紅）顯示各分數段的題數，選取的區間會亮起來。
- **競賽題號**：只練 Q3，或 Q3 + Q4，可以複選。
- **標籤篩選**：支援「符合任一」和「全部符合」。「全部符合」模式下，標籤旁的數字會顯示「再加上這個標籤還剩幾題」，不會選出抽不到題的組合。
- **不重複**：記錄抽過的題目，可以隨時重置。
- **跳過會員題**：預設開啟，不會抽到打不開的會員題。有會員的話可以取消勾選，抽到會員題時會顯示鎖頭標記。
- **兩站紀錄共用或分開**：預設 leetcode.com 和 leetcode.cn 共用已抽紀錄，也可以勾選分開紀錄。
- **標籤預設隱藏**：抽到題目後，標籤要點了才顯示，避免提前知道解法方向。
- **跟著 LeetCode 亮色／暗色主題切換**。
- **介面語言**：繁體中文、简体中文、English，預設跟著瀏覽器語言，也可以手動切換。
- **鍵盤操作**：在區間輸入框按 Enter 直接抽題；按 Esc 關閉面板。

## 安裝

1. 先安裝使用者腳本管理器，例如 [Tampermonkey](https://www.tampermonkey.net/)。
   > Chrome 等瀏覽器可能需要在擴充功能頁面開啟「開發人員模式」或「允許使用者指令碼」，腳本才能執行。
2. 安裝 LeetRoll（任選一個）：
   - Greasy Fork：[LeetRoll – Greasy Fork](https://greasyfork.org/scripts/610688-leetroll-random-leetcode-problem-picker)
   - 直接從 GitHub 安裝：[leetroll.user.js](https://github.com/porterlin/LeetRoll/raw/main/leetroll.user.js)

## 使用方法

1. 打開 LeetCode 任一頁面，點右下角的骰子按鈕打開面板。
2. 設定條件（都是選填）：
   - 在分布圖上拖曳，或輸入難度分區間。點一下某根柱子只選那 50 分；雙擊分布圖清除區間。
   - 選擇競賽題號 Q1–Q4。
   - 展開「標籤」選擇想練的題型。
3. 按「抽一題」。預設在目前頁面跳轉，勾選「在新分頁開啟」則另開分頁。

## 常見問題

**題庫或標籤一直載入不出來？**
難度分資料會依序嘗試 4 個來源（GitHub Pages、GitHub raw、GitHub 鏡像、jsDelivr），任一個連得上就能用。如果全部失敗，面板會顯示「載入失敗」，可以稍後按「更新題庫」重試。

**為什麼有些題目沒有難度分？**
難度分來自週賽和雙週賽，不是競賽題的題目沒有難度分，所以不會被抽到。

**為什麼 Tampermonkey 裡腳本名稱顯示簡體中文？**
Tampermonkey 只依語言（zh）挑選名稱，分不出簡體和繁體。面板本身的介面語言不受影響。

**資料多久更新一次？**
難度分和標籤資料每週自動更新一次，也可以按「更新題庫」手動更新。如果發現新題缺少標籤，會在背景自動補上。

## 隱私

- 所有設定和已抽紀錄只存在你的瀏覽器裡（使用者腳本管理器的儲存空間），不會上傳到任何地方。
- 腳本只會連線到：難度分資料來源（見上方）以及 LeetCode 自己的 API（取得標籤）。

## 資料來源與致謝

- 題目難度分：[zerotrac/leetcode_problem_rating](https://github.com/zerotrac/leetcode_problem_rating)（MIT License）。LeetRoll 在執行時讀取它的公開資料，沒有複製或修改資料本身。
- 題目標籤：LeetCode / 力扣。

## 授權

[MIT](LICENSE) © 2026 Porter Lin
