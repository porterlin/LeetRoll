# LeetRoll

**English** | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md)

A userscript that picks a random LeetCode problem by **contest rating**, **topic**, and **contest position (Q1–Q4)**. Works on leetcode.com and leetcode.cn.

![LeetRoll on a LeetCode problem page](docs/hero-en.png)

## Why

LeetCode's Easy / Medium / Hard labels are coarse: two "Medium" problems can be worlds apart. Contest problems have much finer difficulty ratings (from [zerotrac/leetcode_problem_rating](https://github.com/zerotrac/leetcode_problem_rating)). LeetRoll lets you pick random problems within a rating range that fits your level, so you can sharpen your skills for real contests and interviews.

## Features

<p align="center">
  <img src="docs/screenshot-en.png" alt="Light theme" width="300">
  &nbsp;&nbsp;
  <img src="docs/dark-en.png" alt="Dark theme" width="300">
</p>

<p align="center">
  <img src="docs/demo.gif" alt="Drag across the chart to set a range, choose Q3, then pick a problem" width="400">
</p>

- **Rating range**: type a minimum and maximum, or drag across the chart. Leave a side blank for no limit, e.g. `1700 ~ blank` means 1700 and above.
- **Rating distribution chart**: problem counts per rating bucket, colored in the familiar competitive-programming rank colors (gray, green, cyan, blue, violet, orange, red). Your selected range lights up.
- **Contest position**: practice only Q3, or Q3 + Q4. Multi-select.
- **Topic filter**: "Match any" or "Match all". In "Match all" mode, each topic shows how many problems remain if you add it, so you won't build a combination with zero results.
- **No repeats**: remembers which problems you've picked. Reset anytime.
- **Skip premium problems**: on by default, so you won't get a problem you can't open. If you have Premium, uncheck it; premium problems then show a lock label.
- **Shared or separate history**: picks are shared between leetcode.com and leetcode.cn by default, or tracked separately if you prefer.
- **Topics hidden by default**: after a pick, topics are only shown when you click, so they don't give away the approach.
- **Follows LeetCode's light / dark theme.**
- **Interface languages**: English, 简体中文, 繁體中文. Follows your browser language by default, switchable anytime.
- **Keyboard**: press Enter in the range box to pick; press Esc to close the panel.

## Install

1. Install a userscript manager such as [Tampermonkey](https://www.tampermonkey.net/).
   > In Chrome and some other browsers you may need to turn on "Developer mode" or "Allow user scripts" on the extensions page before userscripts can run.
2. Install LeetRoll (any one):
   - Greasy Fork: [LeetRoll on Greasy Fork](https://greasyfork.org/scripts/610688-leetroll-random-leetcode-problem-picker)
   - Directly from GitHub: [leetroll.user.js](https://github.com/porterlin/LeetRoll/raw/main/leetroll.user.js)

## Usage

1. Open any LeetCode page and click the dice button in the bottom-right corner.
2. Set your filters (all optional):
   - Drag across the chart or type a rating range. Click a single bar to select just that 50-point bucket; double-click the chart to clear the range.
   - Choose contest positions Q1–Q4.
   - Expand "Topic" to choose the topics you want to practice.
3. Click "Pick one". It opens in the current tab by default, or in a new tab if "Open in new tab" is checked.

## FAQ

**The problem list or topics won't load.**
Rating data is fetched from 4 sources in order (GitHub Pages, GitHub raw, a GitHub mirror, jsDelivr); any one that works is enough. If all fail, the panel shows "Failed to load". Try "Update data" again later.

**Why don't some problems have a rating?**
Ratings come from weekly and biweekly contests. Problems that never appeared in a contest have no rating and can't be picked.

**How often is the data updated?**
Rating and topic data refresh automatically once a week, or manually with "Update data". If new problems are missing topics, they're filled in automatically in the background.

## Privacy

- All settings and pick history are stored only in your browser (the userscript manager's storage). Nothing is uploaded anywhere.
- The script only connects to the rating data sources listed above and LeetCode's own API (for topics).

## Data & credits

- Problem ratings: [zerotrac/leetcode_problem_rating](https://github.com/zerotrac/leetcode_problem_rating) (MIT License). LeetRoll reads its public data at runtime and does not copy or modify the data itself.
- Problem topics: LeetCode.

## License

[MIT](LICENSE) © 2026 Porter Lin
