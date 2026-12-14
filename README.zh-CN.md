# LeetRoll

[English](README.md) | **简体中文** | [繁體中文](README.zh-TW.md)

按**竞赛难度分**、**标签**、**竞赛题号（Q1–Q4）** 随机抽一道 LeetCode 题目的用户脚本，支持 leetcode.cn 和 leetcode.com。

![LeetRoll 在力扣题目页上的样子](docs/hero-zh-CN.png)

## 为什么做这个

LeetCode 自带的「简单／中等／困难」分级太粗，同样是「中等」，难度可以差很多。周赛题目有更精确的难度分（来自 [zerotrac/leetcode_problem_rating](https://github.com/zerotrac/leetcode_problem_rating)），LeetRoll 让你按难度分区间随机抽题，挑选适合自己水平的题目，提升实战能力。

## 功能

<p align="center">
  <img src="docs/screenshot-zh-CN.png" alt="亮色主题" width="300">
  &nbsp;&nbsp;
  <img src="docs/dark-zh-CN.png" alt="暗色主题" width="300">
</p>

<p align="center">
  <img src="docs/demo.gif" alt="在分布图上拖曳选区间，选择 Q3，然后抽一题" width="400">
</p>

- **难度分区间**：输入上下限，或直接在分布图上拖曳选取。留空表示不限，例如 `1700 ~ 空` 就是 1700 分以上。
- **难度分分布图**：用竞赛圈熟悉的段位色（灰、绿、青、蓝、紫、橙、红）显示各分数段的题数，选中的区间会亮起来。
- **竞赛题号**：只练 Q3，或 Q3 + Q4，可以复选。
- **标签筛选**：支持「符合任一」和「全部符合」。「全部符合」模式下，标签旁的数字会显示「再加上这个标签还剩几题」，不会选出抽不到题的组合。
- **不重复**：记录抽过的题目，可以随时重置。
- **跳过会员题**：默认开启，不会抽到打不开的会员题。有会员的话可以取消勾选，抽到会员题时会显示锁头标记。
- **两站记录共用或分开**：默认 leetcode.cn 和 leetcode.com 共用已抽记录，也可以勾选分开记录。
- **标签默认隐藏**：抽到题目后，标签要点了才显示，避免提前知道解法方向。
- **跟随 LeetCode 亮色／暗色主题**。
- **界面语言**：简体中文、繁體中文、English，默认跟随浏览器语言，也可以手动切换。
- **键盘操作**：在区间输入框按 Enter 直接抽题；按 Esc 关闭面板。

## 安装

1. 先安装用户脚本管理器，例如 [Tampermonkey](https://www.tampermonkey.net/) 或 [脚本猫](https://docs.scriptcat.org/)。
   > Chrome 等浏览器可能需要在扩展程序页面打开「开发者模式」或「允许用户脚本」，脚本才能运行。
2. 安装 LeetRoll（任选一个）：
   - 脚本猫脚本站：[LeetRoll – 脚本猫](https://scriptcat.org/script-show-page/9619)（推荐，中国大陆可正常访问）
   - Greasy Fork：[LeetRoll – Greasy Fork](https://greasyfork.org/scripts/610688-leetroll-random-leetcode-problem-picker)
   - 直接从 GitHub 安装：[leetroll.user.js](https://github.com/porterlin/LeetRoll/raw/main/leetroll.user.js)

## 使用方法

1. 打开 LeetCode 任一页面，点右下角的骰子按钮打开面板。
2. 设置条件（都是选填）：
   - 在分布图上拖曳，或输入难度分区间。点一下某个柱子只选那 50 分；双击分布图清除区间。
   - 选择竞赛题号 Q1–Q4。
   - 展开「标签」选择想练的题型。
3. 按「抽一题」。默认在当前页跳转，勾选「在新标签页打开」则另开分页。

## 常见问题

**题库或标签一直加载不出来？**
难度分数据会依次尝试 4 个来源（GitHub Pages、GitHub raw、GitHub 镜像、jsDelivr），任一个连得上就能用。如果全部失败，面板会显示「加载失败」，可以稍后按「更新题库」重试。

**为什么有些题目没有难度分？**
难度分来自周赛和双周赛，不是竞赛题的题目没有难度分，所以不会被抽到。

**为什么 Tampermonkey 里脚本名称是简体中文，但我用的是繁体？**
Tampermonkey 只按语言（zh）挑选名称，分不出简体和繁体。面板本身的界面语言不受影响。

**数据多久更新一次？**
难度分和标签数据每周自动更新一次，也可以按「更新题库」手动更新。如果发现新题缺少标签，会在后台自动补上。

## 隐私

- 所有设置和已抽记录只保存在你的浏览器里（用户脚本管理器的存储空间），不会上传到任何地方。
- 脚本只会连接：难度分数据来源（见上方）以及 LeetCode 自己的接口（获取标签）。

## 数据来源与致谢

- 题目难度分：[zerotrac/leetcode_problem_rating](https://github.com/zerotrac/leetcode_problem_rating)（MIT License）。LeetRoll 在运行时读取它的公开数据，没有复制或修改数据本身。
- 题目标签：LeetCode / 力扣。

## 许可证

[MIT](LICENSE) © 2026 Porter Lin
