// ==UserScript==
// @name         LeetRoll: Random LeetCode Problem Picker
// @name:zh-CN   LeetRoll：LeetCode 随机抽题器
// @name:zh-TW   LeetRoll：LeetCode 隨機抽題器
// @namespace    https://github.com/porterlin
// @version      1.0.0
// @description  Pick a random LeetCode problem by contest rating, topic, and contest position (Q1–Q4), with no-repeat history. Ratings from zerotrac/leetcode_problem_rating.
// @description:zh-CN  按竞赛难度分、标签、竞赛题号（Q1–Q4）随机抽 LeetCode 题目，可避免重复。难度分来源：zerotrac/leetcode_problem_rating
// @description:zh-TW  依競賽難度分、標籤、競賽題號（Q1–Q4）隨機抽 LeetCode 題目，可避免重複。難度分來源：zerotrac/leetcode_problem_rating
// @author       Porter Lin
// @license      MIT
// @homepageURL  https://github.com/porterlin/LeetRoll
// @supportURL   https://github.com/porterlin/LeetRoll/issues
// @match        https://leetcode.com/*
// @match        https://leetcode.cn/*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addStyle
// @connect      zerotrac.github.io
// @connect      raw.githubusercontent.com
// @connect      raw.gitmirror.com
// @connect      cdn.jsdelivr.net
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  // ---------- 多語言 ----------
  const I18N = {
    'en': {
      langName: 'EN',
      title: 'LeetRoll',
      any: 'Any',
      topicLabel: 'Topic: ',
      searchTopic: 'Search topics…',
      modeAny: 'Match any',
      modeAll: 'Match all',
      clear: 'Clear',
      loadingTopics: 'Loading topics…',
      newTab: 'Open in new tab',
      noRepeat: 'No repeats',
      splitSites: 'Separate .com / .cn history',
      splitSitesTip: 'When checked, picks on leetcode.com and leetcode.cn are tracked separately. Unchecked, they share one history.',
      skipPaid: 'Skip premium problems',
      skipPaidTip: 'Skip problems that require LeetCode Premium. Uncheck this if you have Premium.',
      premium: 'Premium',
      draw: 'Pick one',
      loadingData: 'Loading problems…',
      reset: 'Reset history',
      refresh: 'Update data',
      noTopic: 'No matching topics',
      sep: ', ',
      more: (shown, n) => `${shown} +${n - 2} more`,
      tagAll: ' (all)',
      tagAny: ' (any)',
      count: (all, left) => `${all} matching, ${left} not picked yet`,
      binInfo: (a, b, n) => `${a}–${b}: ${n} problems`,
      histLabel: 'Problem count by rating. Drag to set a range.',
      emptyHint: 'Drag across the chart or type a range, then pick one.',
      rating: 'Rating',
      reveal: 'Show topics (hint)',
      tagsNotReady: 'Topics are still loading, please wait…',
      noMatch: 'No problems match this range and topics. Try other filters.',
      noMatchAll: 'No problem has all of these topics. Try "Match any" or select fewer topics.',
      allSeen: 'You have picked every matching problem! Click "Reset history" to start over.',
      tagsFail: 'Failed to load topics: ',
      confirmReset: 'Clear your picked-problem history?',
      confirmResetSite: site => `Clear your picked-problem history on ${site}?`,
      updating: 'Updating…',
      updateFail: 'Update failed: ',
      loadFail: 'Failed to load: ',
      noData: 'Could not fetch problem data',
      minLabel: 'Minimum rating',
      qLabel: 'Contest position',
      qTip: q => q === 4 ? 'Q4 (and the rare Q5)' : `Q${q} only`,
      maxLabel: 'Maximum rating',
    },
    'zh-CN': {
      langName: '简体',
      title: 'LeetRoll',
      any: '不限',
      topicLabel: '标签：',
      searchTopic: '搜索标签…',
      modeAny: '符合任一',
      modeAll: '全部符合',
      clear: '清除',
      loadingTopics: '加载标签中…',
      newTab: '在新标签页打开',
      noRepeat: '不重复',
      splitSites: '分开记录 .com / .cn',
      splitSitesTip: '勾选后，leetcode.com 和 leetcode.cn 的已抽记录各自独立；不勾选则两站共用。',
      skipPaid: '跳过会员题',
      skipPaidTip: '跳过需要会员才能做的题目。有会员的话可以取消勾选。',
      premium: '会员题',
      draw: '抽一题',
      loadingData: '加载题库中…',
      reset: '重置已抽记录',
      refresh: '更新题库',
      noTopic: '没有符合的标签',
      sep: '、',
      more: (shown, n) => `${shown} 等 ${n} 个`,
      tagAll: '（全部）',
      tagAny: '（任一）',
      count: (all, left) => `符合条件 ${all} 题，未抽过 ${left} 题`,
      binInfo: (a, b, n) => `${a}–${b}：${n} 题`,
      histLabel: '各难度分的题数分布，可拖曳选择区间。',
      emptyHint: '在分布图上拖曳或输入区间，再点「抽一题」。',
      rating: '难度分',
      reveal: '显示标签（提示）',
      tagsNotReady: '标签数据还在加载，请稍等…',
      noMatch: '没有符合区间和标签的题目，换个条件吧。',
      noMatchAll: '没有同时具备这些标签的题目，可以改用「符合任一」或少选几个标签。',
      allSeen: '符合条件的题都抽过了！可以点「重置已抽记录」。',
      tagsFail: '标签加载失败：',
      confirmReset: '确定要清除已抽过的题目记录？',
      confirmResetSite: site => `确定要清除 ${site} 的已抽记录？`,
      updating: '更新题库中…',
      updateFail: '更新失败：',
      loadFail: '加载失败：',
      noData: '无法获取题库数据',
      minLabel: '最低难度分',
      qLabel: '竞赛题号',
      qTip: q => q === 4 ? 'Q4（含极少数 Q5）' : `只抽 Q${q}`,
      maxLabel: '最高难度分',
    },
    'zh-TW': {
      langName: '繁體',
      title: 'LeetRoll',
      any: '不限',
      topicLabel: '標籤：',
      searchTopic: '搜尋標籤…',
      modeAny: '符合任一',
      modeAll: '全部符合',
      clear: '清除',
      loadingTopics: '載入標籤中…',
      newTab: '在新分頁開啟',
      noRepeat: '不重複',
      splitSites: '分開紀錄 .com / .cn',
      splitSitesTip: '勾選後，leetcode.com 和 leetcode.cn 的已抽紀錄各自獨立；不勾選則兩站共用。',
      skipPaid: '跳過會員題',
      skipPaidTip: '跳過需要會員才能做的題目。有會員的話可以取消勾選。',
      premium: '會員題',
      draw: '抽一題',
      loadingData: '載入題庫中…',
      reset: '重置已抽紀錄',
      refresh: '更新題庫',
      noTopic: '沒有符合的標籤',
      sep: '、',
      more: (shown, n) => `${shown} 等 ${n} 個`,
      tagAll: '（全部）',
      tagAny: '（任一）',
      count: (all, left) => `符合條件 ${all} 題，未抽過 ${left} 題`,
      binInfo: (a, b, n) => `${a}–${b}：${n} 題`,
      histLabel: '各難度分的題數分布，可拖曳選擇區間。',
      emptyHint: '在分布圖上拖曳或輸入區間，再按「抽一題」。',
      rating: '難度分',
      reveal: '顯示標籤（提示）',
      tagsNotReady: '標籤資料還在載入，請稍等…',
      noMatch: '沒有符合區間和標籤的題目，換個條件吧。',
      noMatchAll: '沒有同時具備這些標籤的題目，可以改用「符合任一」或少選幾個標籤。',
      allSeen: '符合條件的題都抽過了！可以按「重置已抽紀錄」。',
      tagsFail: '標籤載入失敗：',
      confirmReset: '確定要清除已抽過的題目紀錄？',
      confirmResetSite: site => `確定要清除 ${site} 的已抽紀錄？`,
      updating: '更新題庫中…',
      updateFail: '更新失敗：',
      loadFail: '載入失敗：',
      noData: '無法取得題庫資料',
      minLabel: '最低難度分',
      qLabel: '競賽題號',
      qTip: q => q === 4 ? 'Q4（含極少數 Q5）' : `只抽 Q${q}`,
      maxLabel: '最高難度分',
    },
  };

  // 沒手動選過就跟瀏覽器語言：zh-TW / zh-HK / zh-Hant → 繁中，其他 zh → 簡中，其餘 → 英文
  function detectLang() {
    const l = (navigator.language || '').toLowerCase();
    if (l.startsWith('zh')) return /tw|hk|mo|hant/.test(l) ? 'zh-TW' : 'zh-CN';
    return 'en';
  }
  let lang = GM_getValue('lcr_lang', '') || detectLang();
  if (!I18N[lang]) lang = 'en';

  function tr(key, ...args) {
    const v = I18N[lang][key];
    return typeof v === 'function' ? v(...args) : v;
  }

  // 依序嘗試，失敗就自動換下一個（不用使用者手動切換）
  const DATA_URLS = [
    'https://zerotrac.github.io/leetcode_problem_rating/data.json',                 // zerotrac 的 GitHub Pages
    'https://raw.githubusercontent.com/zerotrac/leetcode_problem_rating/main/data.json',
    'https://raw.gitmirror.com/zerotrac/leetcode_problem_rating/main/data.json',    // GitHub 鏡像，給連不上 GitHub 的使用者
    'https://cdn.jsdelivr.net/gh/zerotrac/leetcode_problem_rating@main/data.json',
  ];
  const FETCH_TIMEOUT = 8000; // 每個來源最多等 8 秒
  const CACHE_MAX_AGE = 7 * 24 * 3600 * 1000; // 一週更新一次
  const host = location.origin; // 自動配合 .com 或 .cn
  const isCN = host.includes('.cn');
  const TAG_KEY = 'lcr_tags_' + (isCN ? 'cn' : 'com');

  let problems = null;
  let tagData = null;            // { map: {題目slug: [tag slug]}, names: {tag slug: 顯示名稱} }
  let selectedTags = new Set(GM_getValue('lcr_tags_sel', []));
  let selectedQ = new Set(GM_getValue('lcr_q_sel', []));   // 競賽題號：1~4，空的代表不限

  // ---------- 難度分資料 ----------
  function fetchJSON(url) {
    return new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        method: 'GET', url, timeout: FETCH_TIMEOUT,
        onload: r => {
          try { resolve(JSON.parse(r.responseText)); } catch (e) { reject(e); }
        },
        onerror: reject, ontimeout: () => reject(new Error('timeout')),
      });
    });
  }

  async function loadProblems(force = false) {
    const cache = GM_getValue('lcr_data', null);
    const time = GM_getValue('lcr_data_time', 0);
    if (!force && cache && Date.now() - time < CACHE_MAX_AGE) return cache;
    for (const url of DATA_URLS) {
      try {
        const data = await fetchJSON(url);
        if (Array.isArray(data) && data.length) {
          GM_setValue('lcr_data', data);
          GM_setValue('lcr_data_time', Date.now());
          return data;
        }
      } catch (e) { console.warn('[LC 抽題] 下載失敗', url, e); }
    }
    if (cache) return cache;
    throw new Error(tr('noData'));
  }

  // ---------- Topic 資料（從 LeetCode 自己的 GraphQL 抓） ----------
  const PAGE = 100; // LeetCode 每次最多回 100 題
  // 順便取得「是不是會員題」：.cn 的欄位叫 paidOnly，.com 叫 isPaidOnly（用別名統一成 paidOnly）
  const PAID_FIELD = isCN ? 'paidOnly' : 'paidOnly: isPaidOnly';
  function tagQuery(withPaid) {
    const paid = withPaid ? PAID_FIELD + ' ' : '';
    return isCN
      ? `query q($categorySlug:String,$limit:Int,$skip:Int,$filters:QuestionListFilterInput){
           problemsetQuestionList(categorySlug:$categorySlug,limit:$limit,skip:$skip,filters:$filters){
             total questions{titleSlug ${paid}topicTags{name nameTranslated slug}}}}`
      : `query q($categorySlug:String,$limit:Int,$skip:Int,$filters:QuestionListFilterInput){
           questionList(categorySlug:$categorySlug,limit:$limit,skip:$skip,filters:$filters){
             totalNum data{titleSlug ${paid}topicTags{name slug}}}}`;
  }

  async function fetchTagPage(skip, withPaid = true) {
    const r = await fetch('/graphql/', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: tagQuery(withPaid), variables: { categorySlug: '', limit: PAGE, skip, filters: {} } }),
    }).then(r => r.json());
    if (r.errors) throw new Error(r.errors[0].message);
    const x = isCN ? r.data.problemsetQuestionList : r.data.questionList;
    return { total: isCN ? x.total : x.totalNum, list: isCN ? x.questions : x.data };
  }

  // 快取格式版本：v2 起多存了會員題資訊。舊版快取（沒有 v）會被視為過期，自動重抓一次
  const TAG_CACHE_V = 2;
  async function loadTags(force = false, onProgress = () => {}) {
    const cache = GM_getValue(TAG_KEY, null);
    if (!force && cache && cache.v === TAG_CACHE_V && Date.now() - cache.time < CACHE_MAX_AGE) return cache;
    try {
      const map = {}, names = {}, paid = {};
      const add = list => {
        for (const q of list) {
          map[q.titleSlug] = q.topicTags.map(t => t.slug);
          if (q.paidOnly) paid[q.titleSlug] = 1;
          for (const t of q.topicTags) names[t.slug] = (isCN && t.nameTranslated) || t.name;
        }
      };
      // 先試含會員欄位的查詢；如果 LeetCode 不認得這個欄位，就退回原本的查詢（只是沒有會員資訊）
      let withPaid = true, first;
      try { first = await fetchTagPage(0, true); }
      catch (e) { console.warn('[LeetRoll] 取得會員題資訊失敗，改用不含會員資訊的查詢', e); withPaid = false; first = await fetchTagPage(0, false); }
      add(first.list);
      const skips = [];
      for (let s = PAGE; s < first.total; s += PAGE) skips.push(s);
      let done = 1;
      const total = skips.length + 1;
      onProgress(done, total);
      // 一次並行 4 個請求，避免打太兇
      for (let i = 0; i < skips.length; i += 4) {
        const pages = await Promise.all(skips.slice(i, i + 4).map(s => fetchTagPage(s, withPaid)));
        pages.forEach(p => add(p.list));
        done += pages.length;
        onProgress(done, total);
      }
      const data = { v: TAG_CACHE_V, time: Date.now(), map, names, paid, paidKnown: withPaid };
      GM_setValue(TAG_KEY, data);
      return data;
    } catch (e) {
      console.warn('[LC 抽題] topic 載入失敗', e);
      if (cache) return cache;
      throw e;
    }
  }

  // ---------- 段位色 ----------
  // 借用競程圈熟悉的 rating 色階：分數越高顏色越「熱」
  const BANDS = [[2400, 'red'], [2100, 'orange'], [1900, 'violet'], [1600, 'blue'], [1400, 'cyan'], [1200, 'green'], [-Infinity, 'gray']];
  function bandOf(r) { for (const [t, n] of BANDS) if (r >= t) return n; return 'gray'; }

  // ---------- 樣式 ----------
  // 顏色都是 CSS 變數，依 LeetCode 目前的亮／暗主題切換（data-theme）
  GM_addStyle(`
    #lcr-panel,#lcr-fab{
      --bg:#ffffff;--bg2:#f4f4f3;--line:#e4e3e1;--fg:#1b1a19;--fg2:#4f4c49;--fg3:#6b6762;
      --ink:#1b1a19;--on-ink:#ffffff;--ink-hover:#3a3835;--shadow:0 8px 28px rgba(20,18,16,.18),0 1px 3px rgba(20,18,16,.08);
      --b-gray:#6b7280;--b-green:#15803d;--b-cyan:#0e7490;--b-blue:#1d4ed8;--b-violet:#7e22ce;--b-orange:#c2410c;--b-red:#b91c1c;
      --focus:#1d4ed8;
    }
    #lcr-panel[data-theme=dark],#lcr-fab[data-theme=dark]{
      --bg:#232323;--bg2:#2d2d2d;--line:#3b3b3b;--fg:#ededed;--fg2:#c4c4c4;--fg3:#a3a3a3;
      --ink:#ededed;--on-ink:#1a1a1a;--ink-hover:#ffffff;--shadow:0 10px 32px rgba(0,0,0,.55),0 1px 3px rgba(0,0,0,.4);
      --b-gray:#a1a1aa;--b-green:#4ade80;--b-cyan:#22d3ee;--b-blue:#60a5fa;--b-violet:#c084fc;--b-orange:#fb923c;--b-red:#f87171;
      --focus:#60a5fa;
    }
    #lcr-fab{position:fixed;right:20px;bottom:20px;z-index:99999;width:44px;height:44px;border-radius:50%;
      display:grid;place-items:center;background:var(--ink);color:var(--on-ink);border:none;cursor:pointer;
      box-shadow:var(--shadow);transition:transform .15s cubic-bezier(.2,.8,.2,1),background-color .15s}
    #lcr-fab:hover{background:var(--ink-hover);transform:translateY(-1px)}
    #lcr-fab:active{transform:translateY(0) scale(.96)}
    #lcr-fab:focus-visible{outline:2px solid var(--focus);outline-offset:3px}
    #lcr-fab svg{width:22px;height:22px;transition:transform .45s cubic-bezier(.34,1.56,.64,1)}
    #lcr-fab[aria-expanded=true] svg{transform:rotate(180deg)}

    #lcr-panel{position:fixed;right:20px;bottom:74px;z-index:99999;width:320px;box-sizing:border-box;padding:14px 14px 12px;
      border-radius:12px;background:var(--bg);color:var(--fg);border:1px solid var(--line);box-shadow:var(--shadow);
      font:14px/1.45 system-ui,-apple-system,"Segoe UI","PingFang TC","Microsoft JhengHei",sans-serif;
      font-variant-numeric:tabular-nums;display:none;max-height:calc(100vh - 100px);overflow:auto;
      accent-color:var(--fg);color-scheme:light}
    #lcr-panel[data-theme=dark]{color-scheme:dark}
    #lcr-panel.open{display:block;animation:lcr-in .2s cubic-bezier(.2,.8,.2,1);transform-origin:bottom right}
    #lcr-panel.closing{animation:lcr-out .16s cubic-bezier(.4,0,1,1) forwards}
    @keyframes lcr-out{to{opacity:0;transform:translateY(6px) scale(.98)}}
    @media (prefers-reduced-motion:reduce){
      #lcr-fab svg{transition:none}
      #lcr-panel.open,#lcr-panel.closing,#lcr-lang-menu,#lcr-result .card.fresh{animation:none}
    }
    @keyframes lcr-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
    #lcr-panel *{box-sizing:border-box}
    #lcr-panel ::selection{background:color-mix(in srgb,var(--focus) 30%,transparent)}
    #lcr-panel :focus-visible{outline:2px solid var(--focus);outline-offset:1px}

    #lcr-panel .head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px}
    #lcr-panel .ttl{display:flex;align-items:center;gap:7px;font-weight:600;font-size:14px;white-space:nowrap;overflow:hidden;min-width:0}
    #lcr-panel .ttl span{overflow:hidden;text-overflow:ellipsis}
    #lcr-panel .ttl svg{flex-shrink:0;width:18px;height:18px;color:var(--fg2)}
    /* 語言選單：自己畫的下拉選單（原生 <select> 的清單無法改圓角） */
    #lcr-panel .lang{position:relative;flex-shrink:0}
    #lcr-panel #lcr-lang{display:flex;align-items:center;gap:5px;font-size:12px;line-height:1.5;color:var(--fg2);
      background:var(--bg2);border-radius:12px;padding:2px 8px 2px 10px;transition:color .12s,background-color .12s}
    #lcr-panel #lcr-lang:hover,#lcr-panel #lcr-lang[aria-expanded=true]{color:var(--fg);background:var(--line)}
    #lcr-lang svg{width:9px;height:9px;transition:transform .15s}
    #lcr-lang[aria-expanded=true] svg{transform:rotate(180deg)}
    #lcr-lang-menu{position:absolute;top:calc(100% + 6px);right:0;z-index:2;min-width:132px;margin:0;padding:4px;list-style:none;
      background:var(--bg);border:1px solid var(--line);border-radius:10px;box-shadow:var(--shadow);
      transform-origin:top right;animation:lcr-pop .12s cubic-bezier(.2,.8,.2,1)}
    #lcr-lang-menu[hidden]{display:none}
    #lcr-panel #lcr-lang-menu:focus{outline:none}
    @keyframes lcr-pop{from{opacity:0;transform:scale(.96) translateY(-2px)}to{opacity:1;transform:none}}
    #lcr-lang-menu li{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:6px 8px 6px 10px;
      border-radius:6px;font-size:13px;color:var(--fg2);cursor:pointer;white-space:nowrap}
    #lcr-lang-menu li.active{background:var(--bg2);color:var(--fg)}
    #lcr-lang-menu li[aria-selected=true]{color:var(--fg);font-weight:600}
    #lcr-lang-menu li svg{width:14px;height:14px;visibility:hidden}
    #lcr-lang-menu li[aria-selected=true] svg{visibility:visible}

    /* 招牌：難度分分布條 */
    #lcr-hist{position:relative;height:44px;cursor:crosshair;touch-action:none;user-select:none;
      border-bottom:1px solid var(--line)}
    #lcr-hist .bars{position:absolute;inset:0;display:flex;align-items:flex-end;gap:1px}
    #lcr-hist .bar{flex:1;min-width:0;border-radius:1.5px 1.5px 0 0;opacity:.22;transition:opacity .12s}
    #lcr-hist .bar.in{opacity:1}
    #lcr-hist .bar.hover{opacity:1;filter:brightness(1.15)}
    #lcr-hist .bar.b-gray{background:var(--b-gray)}#lcr-hist .bar.b-green{background:var(--b-green)}
    #lcr-hist .bar.b-cyan{background:var(--b-cyan)}#lcr-hist .bar.b-blue{background:var(--b-blue)}
    #lcr-hist .bar.b-violet{background:var(--b-violet)}#lcr-hist .bar.b-orange{background:var(--b-orange)}
    #lcr-hist .bar.b-red{background:var(--b-red)}
    #lcr-hist.loading .bars{background:var(--bg2);border-radius:4px;animation:lcr-pulse 1.2s ease-in-out infinite}
    @keyframes lcr-pulse{50%{opacity:.5}}
    #lcr-hist .sel{position:absolute;bottom:-2px;height:3px;border-radius:2px;background:var(--fg);display:none}
    #lcr-axis{position:relative;height:16px;font-size:10.5px;color:var(--fg3);margin-bottom:8px}
    #lcr-axis span{position:absolute;top:2px;transform:translateX(-50%)}

    #lcr-panel .range{display:flex;align-items:center;gap:6px}
    #lcr-panel input[type=number]{width:84px;padding:5px 8px;border:1px solid var(--line);border-radius:7px;
      color:var(--fg);background:var(--bg);font:inherit;font-size:13px;transition:border-color .15s}
    #lcr-panel input[type=number]:hover{border-color:var(--fg3)}
    #lcr-panel input[type=number]:focus{border-color:var(--focus);outline:none;box-shadow:0 0 0 2px color-mix(in srgb,var(--focus) 25%,transparent)}
    #lcr-panel input::placeholder{color:var(--fg3)}
    #lcr-panel .dash{color:var(--fg3)}
    #lcr-readout{font-size:12px;color:var(--fg3);margin:6px 0 10px;min-height:17px}
    /* 競賽題號：Q1~Q4 分段按鈕，可複選，都不選＝不限 */
    #lcr-panel .qrow{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;font-size:13px;color:var(--fg2)}
    #lcr-q{display:flex;padding:2px;gap:2px;border-radius:8px;background:var(--bg2)}
    #lcr-panel #lcr-q button{min-width:40px;padding:3px 8px;border-radius:6px;background:none;color:var(--fg2);
      font-size:12.5px;font-weight:600;transition:background-color .12s,color .12s}
    #lcr-panel #lcr-q button:hover{color:var(--fg)}
    #lcr-panel #lcr-q button[aria-pressed=true]{background:var(--ink);color:var(--on-ink)}

    #lcr-panel .row{display:flex;gap:6px 12px;align-items:center;flex-wrap:wrap;margin-bottom:10px}
    #lcr-panel label{font-size:12.5px;color:var(--fg2);display:flex;align-items:center;gap:5px;cursor:pointer}
    #lcr-panel button{font:inherit;cursor:pointer;border:none}
    #lcr-panel #lcr-draw{width:100%;padding:8px 12px;border-radius:8px;background:var(--ink);color:var(--on-ink);
      font-weight:600;font-size:14px;transition:background-color .15s,transform .1s}
    #lcr-draw:hover{background:var(--ink-hover)}
    #lcr-draw:active{transform:scale(.985)}
    #lcr-draw:disabled{opacity:.45;cursor:not-allowed;transform:none}
    #lcr-panel .ghost{background:none;color:var(--fg3);font-size:12px;padding:3px 6px;border-radius:6px}
    #lcr-panel .ghost:hover{color:var(--fg);background:var(--bg2)}

    #lcr-topic-head{display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer;font-size:13px;
      padding:6px 0;margin-bottom:4px;user-select:none;border-top:1px solid var(--line);color:var(--fg2)}
    #lcr-topic-head b{color:var(--fg);font-weight:600}
    #lcr-topic-arrow{color:var(--fg3);transition:transform .15s}
    #lcr-topic-head.open #lcr-topic-arrow{transform:rotate(90deg)}
    #lcr-topic-body{display:none;margin-bottom:10px}
    #lcr-topic-body.open{display:block}
    #lcr-tag-search{width:100%;padding:5px 8px;border:1px solid var(--line);border-radius:7px;
      margin-bottom:6px;color:var(--fg);background:var(--bg);font:inherit;font-size:13px}
    #lcr-tag-search:focus{border-color:var(--focus);outline:none}
    #lcr-tags{display:flex;flex-wrap:wrap;gap:4px;max-height:150px;overflow:auto}
    #lcr-tags .chip{font-size:12px;padding:2px 8px;border-radius:12px;background:var(--bg2);color:var(--fg2);cursor:pointer;
      user-select:none;transition:background-color .12s}
    #lcr-tags .chip:hover{color:var(--fg)}
    #lcr-tags .chip i{font-style:normal;color:var(--fg3);margin-left:4px}
    #lcr-tags .chip.on{background:var(--ink);color:var(--on-ink)}
    #lcr-tags .chip.on i{color:inherit;opacity:.7}
    #lcr-tags .chip.zero{opacity:.45}
    #lcr-panel .meta{font-size:12px;color:var(--fg3)}

    #lcr-result{margin-top:10px}
    #lcr-result .card{padding:10px 12px;border-radius:9px;background:var(--bg2)}
    #lcr-result .card.fresh{animation:lcr-in .18s cubic-bezier(.2,.8,.2,1)}
    #lcr-result .top{display:flex;align-items:center;gap:8px;margin-bottom:3px;font-size:12px;color:var(--fg3)}
    #lcr-result .badge{font-weight:700;font-size:13px;padding:0 7px;border-radius:5px;line-height:20px;
      color:var(--b);background:color-mix(in srgb,var(--b) 14%,transparent)}
    #lcr-result .paid{display:inline-flex;align-items:center;gap:3px;margin-left:auto;font-size:11px;font-weight:600;color:var(--b-orange)}
    #lcr-result .paid svg{width:12px;height:12px}
    #lcr-result a{display:block;color:var(--fg);font-weight:600;font-size:14.5px;line-height:1.35;text-decoration:none;
      text-underline-offset:3px;word-break:break-word}
    #lcr-result a:hover{text-decoration:underline}
    #lcr-result .msg{font-size:12.5px;color:var(--fg2);padding:2px 0}
    #lcr-result .tags{margin-top:6px;display:flex;flex-wrap:wrap;gap:4px}
    #lcr-result .tags span{font-size:11px;padding:1px 7px;border-radius:10px;background:var(--bg);color:var(--fg2)}
    #lcr-result .tags .reveal{background:none;padding:0;color:var(--fg3);cursor:pointer;text-decoration:underline;text-underline-offset:2px}
    #lcr-result .tags .reveal:hover{color:var(--fg)}
    #lcr-panel .foot{display:flex;justify-content:flex-end;gap:2px;margin-top:8px}
  `);

  // ---------- 介面 ----------
  // 有 data-i18n 的元素會在 applyLang() 換成對應語言的文字；data-i18n-ph 是 placeholder，data-i18n-al 是 aria-label
  const DICE_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
    <rect x="3.5" y="3.5" width="17" height="17" rx="4"/>
    <circle cx="8.5" cy="8.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor" stroke="none"/>
    <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/></svg>`;

  const fab = document.createElement('button');
  fab.id = 'lcr-fab';
  fab.innerHTML = DICE_SVG;

  const panel = document.createElement('div');
  panel.id = 'lcr-panel';
  panel.innerHTML = `
    <div class="head">
      <span class="ttl">${DICE_SVG}<span data-i18n="title"></span></span>
      <div class="lang">
        <button id="lcr-lang" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="lcr-lang-menu">
          <span></span><svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5"/></svg>
        </button>
        <ul id="lcr-lang-menu" role="listbox" aria-label="Language" hidden></ul>
      </div>
    </div>
    <div id="lcr-hist" class="loading" role="img" data-i18n-al="histLabel"><div class="bars"></div><div class="sel"></div></div>
    <div id="lcr-axis"></div>
    <div class="range">
      <input id="lcr-lo" type="number" step="50" data-i18n-ph="any" data-i18n-al="minLabel">
      <span class="dash">–</span>
      <input id="lcr-hi" type="number" step="50" data-i18n-ph="any" data-i18n-al="maxLabel">
    </div>
    <div id="lcr-readout"></div>
    <div class="qrow"><span data-i18n="qLabel"></span><div id="lcr-q" role="group" data-i18n-al="qLabel"></div></div>
    <div id="lcr-topic-head"><span><span data-i18n="topicLabel"></span><b id="lcr-topic-summary"></b></span><span id="lcr-topic-arrow">›</span></div>
    <div id="lcr-topic-body">
      <input id="lcr-tag-search" type="text" data-i18n-ph="searchTopic">
      <div class="row" style="margin-bottom:6px">
        <label><input type="radio" name="lcr-mode" value="any"> <span data-i18n="modeAny"></span></label>
        <label><input type="radio" name="lcr-mode" value="all"> <span data-i18n="modeAll"></span></label>
        <button class="ghost" id="lcr-tag-clear" style="margin-left:auto" data-i18n="clear"></button>
      </div>
      <div id="lcr-tags"></div>
    </div>
    <div class="row">
      <label><input id="lcr-newtab" type="checkbox"> <span data-i18n="newTab"></span></label>
      <label><input id="lcr-norepeat" type="checkbox"> <span data-i18n="noRepeat"></span></label>
      <label data-i18n-title="skipPaidTip"><input id="lcr-skippaid" type="checkbox"> <span data-i18n="skipPaid"></span></label>
      <label data-i18n-title="splitSitesTip"><input id="lcr-split" type="checkbox"> <span data-i18n="splitSites"></span></label>
    </div>
    <button id="lcr-draw" data-i18n="draw" disabled></button>
    <div id="lcr-result"></div>
    <div class="foot">
      <button class="ghost" id="lcr-reset" data-i18n="reset"></button>
      <button class="ghost" id="lcr-refresh" data-i18n="refresh"></button>
    </div>
  `;
  document.body.append(fab, panel);

  const $ = id => panel.querySelector('#' + id);
  const loEl = $('lcr-lo'), hiEl = $('lcr-hi'), result = $('lcr-result');
  const newTabEl = $('lcr-newtab'), noRepeatEl = $('lcr-norepeat'), splitEl = $('lcr-split'), skipPaidEl = $('lcr-skippaid');
  const tagsEl = $('lcr-tags'), tagSearchEl = $('lcr-tag-search');
  const topicHead = $('lcr-topic-head'), topicBody = $('lcr-topic-body');
  const langEl = $('lcr-lang'), drawEl = $('lcr-draw');
  const histEl = $('lcr-hist'), barsEl = histEl.querySelector('.bars'), selEl = histEl.querySelector('.sel');
  const axisEl = $('lcr-axis'), readoutEl = $('lcr-readout');

  // ---------- 跟著 LeetCode 的亮／暗主題 ----------
  function hostIsDark() {
    const de = document.documentElement;
    if (de.classList.contains('dark') || de.dataset.theme === 'dark' || de.style.colorScheme === 'dark') return true;
    if (de.classList.contains('light') || de.dataset.theme === 'light' || de.style.colorScheme === 'light') return false;
    for (const el of [document.body, de]) {
      const m = (getComputedStyle(el).backgroundColor.match(/[\d.]+/g) || []).map(Number);
      if (m.length >= 3 && (m.length < 4 || m[3] > 0)) return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2] < 128;
    }
    return matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function syncTheme() {
    const t = hostIsDark() ? 'dark' : 'light';
    if (panel.dataset.theme !== t) panel.dataset.theme = fab.dataset.theme = t;
  }
  syncTheme();
  const themeObs = new MutationObserver(syncTheme);
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
  themeObs.observe(document.body, { attributes: true, attributeFilter: ['class', 'style'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncTheme);

  // ---------- 語言選單 ----------
  // 按鈕顯示短名（EN／简体／繁體），清單顯示全名；支援滑鼠和鍵盤（↑↓ 移動、Enter 選、Esc 關）
  const LANG_FULL = { 'en': 'English', 'zh-CN': '简体中文', 'zh-TW': '繁體中文' };
  const CHECK_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5"/></svg>';
  const langMenu = $('lcr-lang-menu');
  const langCodes = Object.keys(I18N);
  let langActive = 0;

  for (const code of langCodes) {
    const li = document.createElement('li');
    li.id = 'lcr-lang-' + code;
    li.setAttribute('role', 'option');
    li.dataset.code = code;
    li.textContent = LANG_FULL[code] || I18N[code].langName;
    li.insertAdjacentHTML('beforeend', CHECK_SVG);
    li.addEventListener('pointermove', () => setLangActive(langCodes.indexOf(code)));
    li.addEventListener('click', () => { setLang(code); closeLangMenu(true); });
    langMenu.appendChild(li);
  }

  function syncLangUI() {
    langEl.querySelector('span').textContent = I18N[lang].langName;
    for (const li of langMenu.children) li.setAttribute('aria-selected', li.dataset.code === lang);
  }
  function setLangActive(i) {
    langActive = (i + langCodes.length) % langCodes.length;
    [...langMenu.children].forEach((li, j) => li.classList.toggle('active', j === langActive));
    langMenu.setAttribute('aria-activedescendant', langMenu.children[langActive].id);
  }
  function openLangMenu() {
    langMenu.hidden = false;
    langEl.setAttribute('aria-expanded', 'true');
    setLangActive(langCodes.indexOf(lang));
    langMenu.tabIndex = -1;
    langMenu.focus();
  }
  function closeLangMenu(refocus) {
    if (langMenu.hidden) return;
    langMenu.hidden = true;
    langEl.setAttribute('aria-expanded', 'false');
    if (refocus) langEl.focus();
  }
  langEl.addEventListener('click', () => (langMenu.hidden ? openLangMenu() : closeLangMenu(true)));
  langEl.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openLangMenu(); }
  });
  langMenu.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setLangActive(langActive + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setLangActive(langActive - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setLang(langCodes[langActive]); closeLangMenu(true); }
    else if (e.key === 'Escape') { e.stopPropagation(); closeLangMenu(true); } // 只關選單，不要讓面板也收到這次 Esc
    else if (e.key === 'Tab') { closeLangMenu(false); }
  });
  // 點選單以外的地方就關掉
  document.addEventListener('pointerdown', e => {
    if (!langMenu.hidden && !e.composedPath().includes(langEl.parentElement)) closeLangMenu(false);
  }, true);

  function applyLang() {
    panel.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = tr(el.dataset.i18n); });
    panel.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = tr(el.dataset.i18nPh); });
    panel.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = tr(el.dataset.i18nTitle); });
    panel.querySelectorAll('[data-i18n-al]').forEach(el => { el.setAttribute('aria-label', tr(el.dataset.i18nAl)); });
    fab.title = tr('title');
    syncQTips();
    fab.setAttribute('aria-label', tr('title'));
  }

  function setLang(code) {
    if (code === lang) return;
    lang = code;
    GM_setValue('lcr_lang', lang);
    syncLangUI();
    applyLang();
    updateTopicSummary();
    if (problems) { refreshAll(); renderCard(); }
    else readoutEl.textContent = tr('loadingData');
  };

  // 還原設定
  // 第一次使用預設空白（不限），使用者輸入過才記住
  loEl.value = GM_getValue('lcr_lo', '');
  hiEl.value = GM_getValue('lcr_hi', '');
  newTabEl.checked = GM_getValue('lcr_newtab', false);
  noRepeatEl.checked = GM_getValue('lcr_norepeat', true);
  splitEl.checked = GM_getValue('lcr_split_sites', false); // 預設兩站共用
  skipPaidEl.checked = GM_getValue('lcr_skip_paid', true); // 預設跳過會員題（大部分人沒有會員）
  if (GM_getValue('lcr_open', false)) panel.classList.add('open');
  fab.setAttribute('aria-expanded', panel.classList.contains('open'));
  if (GM_getValue('lcr_topic_open', false)) { topicBody.classList.add('open'); topicHead.classList.add('open'); }
  let tagMode = GM_getValue('lcr_tag_mode', 'any');
  panel.querySelector(`input[name=lcr-mode][value=${tagMode}]`).checked = true;

  // 存原始字串，留空才能被記住（+'' 會變成 0）
  function saveRange() { GM_setValue('lcr_lo', loEl.value); GM_setValue('lcr_hi', hiEl.value); }
  loEl.onchange = saveRange;
  hiEl.onchange = saveRange;
  newTabEl.onchange = () => GM_setValue('lcr_newtab', newTabEl.checked);
  noRepeatEl.onchange = () => { GM_setValue('lcr_norepeat', noRepeatEl.checked); updateReadout(); };
  splitEl.onchange = () => { GM_setValue('lcr_split_sites', splitEl.checked); updateReadout(); };
  skipPaidEl.onchange = () => { GM_setValue('lcr_skip_paid', skipPaidEl.checked); refreshAll(); };
  // 開關面板：骰子順時針轉半圈打開，逆時針轉回來關掉；關閉時等淡出動畫跑完才真的隱藏
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function isOpen() { return panel.classList.contains('open') && !panel.classList.contains('closing'); }
  function setOpen(open) {
    fab.setAttribute('aria-expanded', open);
    GM_setValue('lcr_open', open);
    if (open) {
      panel.classList.remove('closing');
      panel.classList.add('open');
    } else if (panel.classList.contains('open')) {
      if (reduceMotion.matches) panel.classList.remove('open');
      else panel.classList.add('closing');
    }
  }
  panel.addEventListener('animationend', e => {
    if (e.target === panel && e.animationName === 'lcr-out') panel.classList.remove('open', 'closing');
  });
  fab.onclick = () => setOpen(!isOpen());
  // 按 Esc 關閉面板，條件是使用者「正在用面板」：
  //   1. 焦點在面板裡（例如剛點了輸入框、按鈕），或
  //   2. 滑鼠最後一次點擊是在面板或骰子按鈕上（例如點了分布圖、標籤、空白處，這些地方不會拿到焦點）
  // 之後只要在面板外點擊，或焦點移到面板外（例如進入 LeetCode 的編輯器），就不再算數，Esc 交還給網頁。
  let lastClickInPanel = false;
  const inWidget = node => panel.contains(node) || fab.contains(node);
  document.addEventListener('pointerdown', e => { lastClickInPanel = e.composedPath().some(n => n === panel || n === fab); }, true);
  document.addEventListener('focusin', e => { if (!inWidget(e.target)) lastClickInPanel = false; }, true);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !isOpen()) return;
    if (!inWidget(document.activeElement) && !lastClickInPanel) return;
    e.preventDefault();
    setOpen(false);
    fab.focus();
  });
  topicHead.onclick = () => {
    const open = topicBody.classList.toggle('open');
    topicHead.classList.toggle('open', open);
    GM_setValue('lcr_topic_open', open);
  };
  panel.querySelectorAll('input[name=lcr-mode]').forEach(r => r.onchange = () => {
    tagMode = r.value;
    GM_setValue('lcr_tag_mode', tagMode);
    refreshAll();
  });
  $('lcr-tag-clear').onclick = () => {
    selectedTags.clear();
    GM_setValue('lcr_tags_sel', []);
    refreshAll();
  };
  tagSearchEl.addEventListener('input', renderTags);

  const qEl = $('lcr-q');
  for (let q = 1; q <= 4; q++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Q' + q;
    b.dataset.q = q;
    b.setAttribute('aria-pressed', selectedQ.has(q));
    b.onclick = () => {
      selectedQ.has(q) ? selectedQ.delete(q) : selectedQ.add(q);
      b.setAttribute('aria-pressed', selectedQ.has(q));
      GM_setValue('lcr_q_sel', [...selectedQ]);
      refreshAll();
    };
    qEl.appendChild(b);
  }
  function syncQTips() { for (const b of qEl.children) b.title = tr('qTip', +b.dataset.q); }

  // ---------- 已抽紀錄 ----------
  // 存成 { 題目slug: ['com', 'cn'] }，記下每題是在哪個網站抽到的。
  // 兩站共用時：任一站抽過就算抽過；分開時：只看目前這個網站。這樣切換模式不會遺失資料。
  const SITE = isCN ? 'cn' : 'com';
  function loadSeenMap() {
    let m = GM_getValue('lcr_seen_map', null);
    if (!m) {
      // 舊版存的是單純的 slug 陣列，看不出在哪站抽的，保守起見當成兩站都抽過
      m = {};
      for (const slug of GM_getValue('lcr_seen', [])) m[slug] = ['com', 'cn'];
      GM_setValue('lcr_seen_map', m);
    }
    return m;
  }
  function getSeen() {
    const m = loadSeenMap();
    const split = splitEl.checked;
    return new Set(Object.keys(m).filter(slug => !split || m[slug].includes(SITE)));
  }
  function addSeen(slug) {
    const m = loadSeenMap();
    m[slug] = [...new Set([...(m[slug] || []), SITE])];
    GM_setValue('lcr_seen_map', m);
  }
  function resetSeen() {
    if (!splitEl.checked) { GM_setValue('lcr_seen_map', {}); return; }
    // 分開模式只清目前這個網站
    const m = loadSeenMap();
    for (const slug of Object.keys(m)) {
      m[slug] = m[slug].filter(s => s !== SITE);
      if (!m[slug].length) delete m[slug];
    }
    GM_setValue('lcr_seen_map', m);
  }

  // 上一題存在 sessionStorage：同分頁跳轉、重新整理都還在，關掉分頁就清掉
  const LAST_KEY = 'lcr_last';
  function getLast() {
    try { return JSON.parse(sessionStorage.getItem(LAST_KEY)); } catch (e) { return null; }
  }
  function setLast(p) {
    try { sessionStorage.setItem(LAST_KEY, JSON.stringify(p)); } catch (e) { /* 存不了就算了 */ }
  }

  // 留空代表那一邊不設限：「1700 ~ 空」= 1700 以上，兩邊都空 = 全部題目
  function getRange() {
    const lo = loEl.value === '' ? -Infinity : +loEl.value;
    const hi = hiEl.value === '' ? Infinity : +hiEl.value;
    return lo > hi ? [hi, lo] : [lo, hi];
  }

  function tagsOf(p) { return (tagData && tagData.map[p.TitleSlug]) || []; }
  function tagName(slug) { return (tagData && tagData.names[slug]) || slug; }

  function matchTags(p) {
    if (!selectedTags.size) return true;
    const t = tagsOf(p);
    return tagMode === 'all'
      ? [...selectedTags].every(s => t.includes(s))
      : t.some(s => selectedTags.has(s));
  }

  function inRange() {
    const [lo, hi] = getRange();
    return problems ? problems.filter(p => p.Rating >= lo && p.Rating <= hi) : [];
  }

  // Q1~Q4；資料裡有極少數 Q5，歸到 Q4 一起算
  function qOf(p) { const n = parseInt(String(p.ProblemIndex || '').replace(/\D/g, ''), 10); return n ? Math.min(n, 4) : 0; }
  function matchQ(p) { return !selectedQ.size || selectedQ.has(qOf(p)); }

  // 會員題資訊跟著標籤資料一起來；標籤還沒載入前不知道，就先都當成一般題
  function isPaid(p) { return !!(tagData && tagData.paid && tagData.paid[p.TitleSlug]); }
  function matchPaid(p) { return !skipPaidEl.checked || !isPaid(p); }
  // 除了區間和標籤以外的條件：競賽題號、是否跳過會員題
  function matchBase(p) { return matchQ(p) && matchPaid(p); }

  function candidates() { return inRange().filter(p => matchBase(p) && matchTags(p)); }

  // ---------- 分布條 ----------
  const BIN = 50;
  let axis = null; // { min, max, n }

  function buildAxis() {
    const rs = problems.map(p => p.Rating);
    const min = Math.floor(Math.min(...rs) / 100) * 100;
    const max = Math.ceil(Math.max(...rs) / 100) * 100;
    axis = { min, max, n: Math.max(1, (max - min) / BIN) };
    // 刻度：每 400 分一個，太靠邊的不畫
    axisEl.replaceChildren();
    for (let v = Math.ceil(min / 400) * 400; v <= max; v += 400) {
      const pct = (v - min) / (max - min) * 100;
      if (pct < 4 || pct > 96) continue;
      const s = document.createElement('span');
      s.style.left = pct + '%';
      s.textContent = v;
      axisEl.appendChild(s);
    }
  }

  // 柱高用平方根，讓兩端題數少的區段也看得到
  function renderHist() {
    if (!problems || !axis) return;
    histEl.classList.remove('loading');
    const counts = new Array(axis.n).fill(0);
    for (const p of problems) {
      if (!matchBase(p) || !matchTags(p)) continue;
      const i = Math.min(axis.n - 1, Math.max(0, Math.floor((p.Rating - axis.min) / BIN)));
      counts[i]++;
    }
    const peak = Math.sqrt(Math.max(1, ...counts));
    const [lo, hi] = getRange();
    if (barsEl.children.length !== axis.n) {
      barsEl.replaceChildren();
      for (let i = 0; i < axis.n; i++) barsEl.appendChild(document.createElement('div'));
    }
    for (let i = 0; i < axis.n; i++) {
      const start = axis.min + i * BIN;
      const bar = barsEl.children[i];
      bar.className = `bar b-${bandOf(start)}` + (start + BIN > lo && start <= hi ? ' in' : '');
      bar.style.height = counts[i] ? Math.max(2, Math.sqrt(counts[i]) / peak * 100) + '%' : '0';
      bar.dataset.n = counts[i];
    }
    // 底下那條黑線標出選取範圍；兩邊都不限就不畫
    if (lo === -Infinity && hi === Infinity) { selEl.style.display = 'none'; return; }
    const span = axis.max - axis.min;
    const l = Math.max(0, (Math.max(lo, axis.min) - axis.min) / span);
    const r = Math.min(1, (Math.min(hi, axis.max) - axis.min) / span);
    selEl.style.display = r > l ? 'block' : 'none';
    selEl.style.left = l * 100 + '%';
    selEl.style.width = (r - l) * 100 + '%';
  }

  function binAt(e) {
    const rect = histEl.getBoundingClientRect();
    return Math.min(axis.n - 1, Math.max(0, Math.floor((e.clientX - rect.left) / rect.width * axis.n)));
  }

  // 在分布條上拖曳＝選區間；點一下＝選那一格；點兩下＝清除（不限）
  let dragFrom = null, hoverBar = null;
  function setHover(i) {
    if (hoverBar) hoverBar.classList.remove('hover');
    hoverBar = i == null ? null : barsEl.children[i];
    if (hoverBar) hoverBar.classList.add('hover');
  }
  histEl.addEventListener('pointerdown', e => {
    if (!axis) return;
    histEl.setPointerCapture(e.pointerId);
    dragFrom = binAt(e);
    applyBins(dragFrom, dragFrom);
  });
  histEl.addEventListener('pointermove', e => {
    if (!axis) return;
    const i = binAt(e);
    if (dragFrom != null) applyBins(dragFrom, i);
    setHover(i);
    const a = axis.min + i * BIN;
    readoutEl.textContent = tr('binInfo', a, a + BIN, barsEl.children[i]?.dataset.n || 0);
  });
  histEl.addEventListener('pointerup', () => { if (dragFrom != null) { dragFrom = null; saveRange(); } });
  histEl.addEventListener('pointerleave', () => { if (dragFrom == null) { setHover(null); updateReadout(); } });
  histEl.addEventListener('dblclick', () => { loEl.value = hiEl.value = ''; saveRange(); refreshAll(); });

  function applyBins(a, b) {
    const i0 = Math.min(a, b), i1 = Math.max(a, b);
    loEl.value = axis.min + i0 * BIN;
    hiEl.value = axis.min + (i1 + 1) * BIN;
    renderHist();
    renderTags();
  }

  // ---------- Topic ----------
  // 在 tagsEl 顯示一行灰色訊息（用 textContent，避免錯誤訊息被當成 HTML）
  function setTagsMsg(text) {
    const m = document.createElement('span');
    m.className = 'meta';
    m.textContent = text;
    tagsEl.replaceChildren(m);
  }

  // Topic 標籤列表：顯示區間內每個 topic 的題數，依題數排序
  function renderTags() {
    if (!tagData || !problems) return;
    const counts = {};
    // 標籤旁的數字：
    //   符合任一：區間內有這個標籤的題數（多選只會讓題目變多，所以各算各的）
    //   全部符合：先套用已選的標籤，再算「加上這個標籤之後還剩幾題」。
    //            已選的標籤會顯示目前交集的題數；變成 0 的標籤會被藏起來，避免選出抽不到題的組合。
    let base = inRange().filter(matchBase);
    if (tagMode === 'all' && selectedTags.size) base = base.filter(matchTags);
    for (const p of base) for (const s of tagsOf(p)) counts[s] = (counts[s] || 0) + 1;
    const kw = tagSearchEl.value.trim().toLowerCase();
    const all = Object.keys(tagData.names)
      .filter(s => !kw || tagName(s).toLowerCase().includes(kw) || s.includes(kw))
      .sort((a, b) => (selectedTags.has(b) - selectedTags.has(a)) || ((counts[b] || 0) - (counts[a] || 0)));
    tagsEl.replaceChildren();
    for (const s of all) {
      const c = counts[s] || 0;
      if (!c && !selectedTags.has(s) && !kw) continue; // 區間內沒有的先藏起來（搜尋時才顯示）
      const chip = document.createElement('span');
      chip.className = 'chip' + (selectedTags.has(s) ? ' on' : '') + (c ? '' : ' zero');
      chip.textContent = tagName(s);
      const num = document.createElement('i');
      num.textContent = c;
      chip.appendChild(num);
      chip.onclick = () => {
        selectedTags.has(s) ? selectedTags.delete(s) : selectedTags.add(s);
        GM_setValue('lcr_tags_sel', [...selectedTags]);
        refreshAll();
      };
      tagsEl.appendChild(chip);
    }
    if (!tagsEl.children.length) setTagsMsg(tr('noTopic'));
  }

  function updateTopicSummary() {
    const el = $('lcr-topic-summary');
    if (!selectedTags.size) { el.textContent = tr('any'); return; }
    const names = [...selectedTags].map(tagName);
    const sep = tr('sep');
    el.textContent = (names.length > 2 ? tr('more', names.slice(0, 2).join(sep), names.length) : names.join(sep))
      + (names.length > 1 ? (tagMode === 'all' ? tr('tagAll') : tr('tagAny')) : '');
  }

  function updateReadout() {
    if (!problems) return;
    const seen = getSeen();
    const all = candidates();
    const left = all.filter(p => !seen.has(p.TitleSlug)).length;
    readoutEl.textContent = tr('count', all.length, left);
  }

  // 區間、topic 改變時要更新的東西（結果卡片不動，才不會把已展開的 topic 收回去）
  function refreshAll() {
    renderHist();
    renderTags();
    updateTopicSummary();
    updateReadout();
  }

  // ---------- 結果 ----------
  function setResultMsg(text) {
    const m = document.createElement('div');
    m.className = 'msg';
    m.textContent = text;
    result.replaceChildren(m);
  }

  function renderCard(fresh = false) {
    const last = getLast();
    if (!last) { setResultMsg(tr('emptyHint')); return; }
    result.replaceChildren(renderProblem(last, fresh));
  }

  function renderProblem(p, fresh) {
    const card = document.createElement('div');
    card.className = 'card' + (fresh ? ' fresh' : '');
    const top = document.createElement('div');
    top.className = 'top';
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.style.setProperty('--b', `var(--b-${bandOf(p.Rating)})`);
    badge.textContent = Math.round(p.Rating);
    badge.title = tr('rating');
    const ctx = document.createElement('span');
    ctx.textContent = [p.ContestSlug, p.ProblemIndex].filter(Boolean).join(' · ');
    top.append(badge, ctx);
    if (isPaid(p)) {
      const lock = document.createElement('span');
      lock.className = 'paid';
      lock.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>';
      lock.append(tr('premium'));
      top.appendChild(lock);
    }
    const a = document.createElement('a');
    a.href = `${host}/problems/${p.TitleSlug}/`;
    a.textContent = `${p.ID}. ${isCN ? (p.TitleZH || p.Title) : p.Title}`;
    a.title = p.TitleZH || '';
    card.append(top, a);
    // topic 預設隱藏，避免提前知道解法方向；點了才顯示
    const t = tagsOf(p);
    if (t.length) {
      const box = document.createElement('div');
      box.className = 'tags';
      const btn = document.createElement('span');
      btn.className = 'reveal';
      btn.textContent = tr('reveal');
      btn.onclick = () => {
        btn.remove();
        for (const s of t) {
          const sp = document.createElement('span');
          sp.textContent = tagName(s);
          box.appendChild(sp);
        }
      };
      box.appendChild(btn);
      card.appendChild(box);
    }
    return card;
  }

  function draw() {
    if (!problems) return;
    if (selectedTags.size && !tagData) { setResultMsg(tr('tagsNotReady')); return; }
    const seen = getSeen();
    let pool = candidates();
    if (!pool.length) {
      // 「全部符合」又選了 2 個以上標籤，而區間和題號本身有題目：問題出在標籤組合，給更具體的建議
      const tagsAreTheReason = tagMode === 'all' && selectedTags.size >= 2 && inRange().some(matchBase);
      setResultMsg(tr(tagsAreTheReason ? 'noMatchAll' : 'noMatch'));
      return;
    }
    if (noRepeatEl.checked) {
      pool = pool.filter(p => !seen.has(p.TitleSlug));
      if (!pool.length) { setResultMsg(tr('allSeen')); return; }
    }
    const p = pool[Math.floor(Math.random() * pool.length)];
    addSeen(p.TitleSlug);
    setLast(p);

    const url = `${host}/problems/${p.TitleSlug}/`;
    if (newTabEl.checked) {
      window.open(url, '_blank');
      renderCard(true);
      updateReadout();
    } else {
      location.href = url;
    }
  }

  function startLoadTags(force) {
    setTagsMsg(tr('loadingTopics'));
    return loadTags(force, (d, t) => {
      setTagsMsg(`${tr('loadingTopics')} ${d}/${t}`);
    }).then(d => { tagData = d; refreshAll(); if (problems) renderCard(); checkTagGaps(); })
      .catch(e => { setTagsMsg(tr('tagsFail') + e.message); });
  }

  // 題庫和標籤是分開快取的，可能出現「題庫有新題、標籤資料卻還沒有」的情況
  // （例如在另一站更新了題庫，或比賽後題庫先更新）。發現缺漏時在背景默默重抓這一站的標籤。
  // 標籤快取至少要放了 1 天才重抓，避免某題在這一站真的不存在時一直重抓。
  const TAG_GAP_MIN_AGE = 24 * 3600 * 1000;
  let tagGapChecking = false;
  function checkTagGaps() {
    if (!problems || !tagData || tagGapChecking) return;
    if (Date.now() - tagData.time < TAG_GAP_MIN_AGE) return;
    const missing = problems.filter(p => !(p.TitleSlug in tagData.map)).length;
    if (!missing) return;
    console.info(`[LeetRoll] ${missing} 題缺少標籤資料，背景更新中`);
    tagGapChecking = true;
    loadTags(true)
      .then(d => { tagData = d; refreshAll(); renderCard(); })
      .catch(() => { /* 失敗就沿用舊資料，下次載入頁面再試 */ })
      .finally(() => { tagGapChecking = false; });
  }

  function onProblems(d) {
    problems = d;
    buildAxis();
    drawEl.disabled = false;
    refreshAll();
    renderCard();
    checkTagGaps();
  }

  drawEl.onclick = draw;
  $('lcr-reset').onclick = () => {
    if (!confirm(splitEl.checked ? tr('confirmResetSite', location.hostname) : tr('confirmReset'))) return;
    resetSeen();
    updateReadout();
  };
  $('lcr-refresh').onclick = async () => {
    readoutEl.textContent = tr('updating');
    try { onProblems(await loadProblems(true)); }
    catch (e) { readoutEl.textContent = tr('updateFail') + e.message; }
    startLoadTags(true);
  };
  loEl.addEventListener('input', refreshAll);
  hiEl.addEventListener('input', refreshAll);
  [loEl, hiEl].forEach(el => el.addEventListener('keydown', e => { if (e.key === 'Enter') draw(); }));

  syncLangUI();
  applyLang();
  updateTopicSummary();
  readoutEl.textContent = tr('loadingData');
  loadProblems()
    .then(onProblems)
    .catch(e => { readoutEl.textContent = tr('loadFail') + e.message; });
  startLoadTags(false);
})();
