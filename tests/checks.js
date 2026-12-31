// 檢查函式：function(res, c, ctx) → null 或 錯誤字串陣列
(function () {
  var WIN = { "下午茶": [870, 1020], "甜點": [870, 1020], "早上": [540, 720], "午餐": [690, 810], "下午": [780, 1020], "傍晚": [990, 1110], "晚餐": [1050, 1230], "晚上": [1110, 1320] };
  var EXACT = { "早餐": [420, 660], "甜點（午餐後）": [780, 1020], "甜點（晚餐後）": [1170, 1320], "宵夜": [1230, 1440] };
  function winOf(label) {
    if (EXACT[label]) return { key: label, w: EXACT[label] };
    var k = ["下午茶", "甜點", "早上", "午餐", "下午", "傍晚", "晚餐", "晚上"];
    for (var i = 0; i < k.length; i++) if (label.indexOf(k[i]) >= 0) return { key: k[i], w: WIN[k[i]] };
    return null;
  }
  function days(res) { return (res && res.plan && res.plan.days) || []; }
  function eachItem(res, fn) {
    days(res).forEach(function (d, di) { (d.sections || []).forEach(function (s) { (s.items || []).forEach(function (it) { fn(it, s, di); }); }); });
  }
  function wantDays(res, c) {
    var r = res && res.plan && res.plan.req;
    return (c.expect && c.expect.days) || (r && r.days) || null;
  }
  function need(res, errs) {
    if (!res) { errs.push("沒有結果（執行時例外）"); return false; }
    if (res.intent !== "plan" || !res.plan) { errs.push("intent 不是 plan：" + res.intent); return false; }
    return true;
  }

  var CH = {};

  CH.basic = function (res, c, ctx) {
    var e = [];
    if (ctx.error) { e.push("例外：" + ctx.error.split("\n")[0].slice(0, 100)); return e; }
    if (!need(res, e)) return e;
    var n = wantDays(res, c), p = res.plan;
    if (n != null && p.days.length + (p.short || 0) !== n) e.push("天數不符：排了 " + p.days.length + " + 少排 " + (p.short || 0) + " ≠ 要求 " + n);
    p.days.forEach(function (d, i) {
      var spots = 0; (d.sections || []).forEach(function (s) { (s.items || []).forEach(function (it) { if (it.type === "spot") spots++; }); });
      if (!spots) e.push("第 " + (i + 1) + " 天沒有景點");
    });
    return e.length ? e : null;
  };

  CH.meals = function (res) {
    var e = [];
    if (!need(res, e)) return e.length ? e : null;
    days(res).forEach(function (d, i) {
      ["午餐", "晚餐"].forEach(function (lb) {
        var secs = (d.sections || []).filter(function (s) { return s.label === lb || (lb === "午餐" && s.label.indexOf("午餐") === 0) || (lb === "晚餐" && s.label.indexOf("晚餐") === 0); });
        var has = secs.some(function (s) { return (s.items || []).some(function (it) { return it.type === "meal" || (it.type === "note" && /自理/.test(it.text || "")); }); });
        if (!has) e.push("第 " + (i + 1) + " 天缺" + lb);
      });
    });
    var SWEET = /蛋糕|冰淇淋|霜淇淋|甜點|鬆餅|可麗餅|布丁|豆花|Gelato|Patisserie|Pâtisserie|Chocolat|Donut|甜甜圈|刨冰|雪花冰|剉冰|珍珠奶茶|手搖|飲料|甜湯|和菓子|パフェ|Waffle|Crepe/i;
    eachItem(res, function (it, s, di) {
      if (it.type === "meal" && (s.label === "午餐" || s.label === "晚餐") && SWEET.test(it.name || "")) e.push("第 " + (di + 1) + " 天" + s.label + "像是甜點／飲料店：" + it.name);
      if (it.type === "meal" && it.far > 25.05) e.push("第 " + (di + 1) + " 天" + s.label + "「" + it.name + "」離行程 " + it.far + " 公里（上限 25）");
      if (it.type !== "meal" || it.dessert !== true) return;
      if (s.label === "午餐" || s.label === "晚餐") e.push("第 " + (di + 1) + " 天" + s.label + "用甜點取代正餐：" + it.name);
      else if (!/^(?:下午茶|甜點)/.test(s.label)) e.push("甜點出現在「" + s.label + "」：" + it.name);
    });
    return e.length ? e : null;
  };

  CH.hours = function (res) {
    var e = [];
    if (!need(res, e)) return e.length ? e : null;
    eachItem(res, function (it, s, di) {
      if (it.type !== "spot" && it.type !== "meal") return;
      var nm = it.name || "", tag = "第 " + (di + 1) + " 天" + s.label + "「" + nm + "」";
      var w = winOf(s.label);
      if (w && it.win && it.win.length >= 2 && !(it.win[0] < w.w[1] && it.win[1] > w.w[0]))
        e.push(tag + " 營業 " + it.win[0] + "-" + it.win[1] + " 與時段不重疊");
      if (it.type === "spot" && /夜市|night\s*market/i.test(nm) && (s.label === "早上" || s.label === "下午")) e.push(tag + " 夜市排在白天");
      if (/居酒屋|燒鳥|酒場|\bBar\b|\bPub\b|Izakaya/i.test(nm) && s.label === "午餐") e.push(tag + " 酒吧/居酒屋排在午餐");
      if (/早餐|早午餐|Brunch|豆漿/i.test(nm) && s.label === "晚餐") e.push(tag + " 早餐店排在晚餐");
    });
    days(res).forEach(function (d, i) {      // 一天最多一個夜市；公休的景點要換掉（只剩它一個景點時才可保留）
      var n = 0, sp = 0, closed = [];
      (d.sections || []).forEach(function (s) { (s.items || []).forEach(function (it) { if (it.type !== "spot") return; sp++; if (/夜市|night\s*market/i.test(it.name || "")) n++; if (it.closed) closed.push(it.name); }); });
      if (n > 1) e.push("第 " + (i + 1) + " 天排了 " + n + " 個夜市");
      if (closed.length && sp > 1) e.push("第 " + (i + 1) + " 天排到公休的景點：" + closed.join("、"));
    });
    return e.length ? e : null;
  };

  CH.nodup = function (res) {
    var e = [];
    if (!need(res, e)) return e.length ? e : null;
    var shops = {}, spots = {};
    function shop(it) {
      if (it.hotel && it.slot === "早餐") return;      // 住的飯店的早餐可以每天吃
      var k = it.shopId != null ? "id:" + it.shopId : "n:" + it.name;
      if (shops[k]) e.push("店重複：" + it.name); shops[k] = 1;
    }
    eachItem(res, function (it, s, di) {
      if (it.type === "meal") shop(it);
      else if (it.type === "spot" && !it.backup) {      // 清晨天氣備案（同一個景點再挑戰一次）不算重複
        var k2 = it.id != null ? it.id : it.name;
        if (spots[k2]) e.push("景點重複：" + it.name); spots[k2] = 1;
        (it.snacks || []).forEach(function (x) { shop(x); if (shops["n:" + x.name]) e.push("順便吃重複：" + x.name); shops["n:" + x.name] = 1; });      // 順便吃的小吃也不能和正餐、其他景點的小吃重複（同名的兩筆也算）
      }
    });
    return e.length ? e : null;
  };

  CH.budget = function (res) {
    var e = [];
    if (!need(res, e)) return e.length ? e : null;
    var b = res.plan.budget;
    if (!b) { e.push("plan.budget 不存在"); }
    else {
      var pp = b.perPerson;
      if (!pp || !(pp.lo > 0)) e.push("budget.perPerson.lo 不大於 0");
      else if (!(pp.hi >= pp.lo)) e.push("budget.perPerson.hi < lo");
      if (!Array.isArray(b.items)) e.push("budget.items 不是陣列");
      else b.items.forEach(function (x, i) { if (!x || x.k == null || typeof x.lo !== "number" || typeof x.hi !== "number") e.push("budget.items[" + i + "] 格式錯誤（需 {k,lo,hi}）"); });
    }
    if ((res.text || "").indexOf("預算") < 0) e.push("res.text 沒有「預算」");
    return e.length ? e : null;
  };

  var PREF = {
    nature: { tags: /自然|風景|公園|山|海|湖|溪|瀑布|森林|花|櫻|楓|步道|濕地|草原|景觀|觀景/, name: /山|海|湖|溪|瀑|森林|公園|步道|濕地|草原|峽谷|島|河|岸|花園|農場|牧場|海灘|海岸/ },
    heritage: { tags: /古蹟|歷史|建築|寺|神社|城|宮|老街|教堂|遺址|博物/, name: /寺|神社|城|宮|廟|古|老街|教堂|大教堂|舊|遺址|故居|宅|館|塔|門/ },
    fun: { tags: /娛樂|遊樂|樂園|親子|動物|水族|體驗|夜景|購物|展望/, name: /樂園|遊樂|動物園|水族|摩天輪|環球|迪士尼|體驗|展望|夢|玩/ }
  };
  function ratio(res, pref) {
    var P = PREF[pref], n = 0, hit = 0;
    eachItem(res, function (it) {
      if (it.type !== "spot") return; n++;
      var tg = (it.tags || []).join(" ");
      if (P.tags.test(tg) || P.name.test(it.name || "")) hit++;
    });
    return n ? hit / n : 0;
  }
  CH.prefs = function (res, c, ctx) {
    var e = [], x = c.expect || {};
    if (!need(res, e)) return e.length ? e : null;
    if (!PREF[x.pref]) return ["未知的 pref：" + x.pref];
    var r = ratio(res, x.pref);
    ctx.info.ratio = Math.round(r * 100) / 100;
    if (x.minRatio != null && r < x.minRatio) e.push("符合「" + x.pref + "」比例 " + r.toFixed(2) + " < " + x.minRatio);
    if (x.base) {
      try {
        var b = window.Planner.run(x.base, ctx.today);
        if (b && b.intent === "plan") {
          var br = ratio(b, x.pref); ctx.info.baseRatio = Math.round(br * 100) / 100;
          if (!(r > br)) e.push("有偏好比例 " + r.toFixed(2) + " 沒有比無偏好對照 " + br.toFixed(2) + " 高");
        }
      } catch (ex) { e.push("對照組例外：" + String(ex).slice(0, 80)); }
    }
    return e.length ? e : null;
  };

  CH.lessMuseum = function (res, c, ctx) {      // 「少一點博物館」：博物館數不能比沒說的時候多
    var e = [], MU = /博物館|美術館|Museum|Museo|Gallery|Galerie|Kunst/i, cnt = function (r) { var n = 0; eachItem(r, function (it) { if (it.type === "spot" && MU.test(it.name || "")) n++; }); return n; };
    if (!need(res, e)) return e.length ? e : null;
    var b = window.Planner.run(String(c.q).replace(/少一點博物館/, ""), ctx.today), n1 = cnt(res), n0 = cnt(b);
    ctx.info.museums = n1 + " vs " + n0;
    if ((res.plan.req.themes || []).indexOf("museum") >= 0) e.push("「少一點博物館」被誤判成博物館主題");
    if (n0 > 0 && n1 >= n0) e.push("博物館沒有變少：" + n1 + "（對照 " + n0 + "）");
    return e.length ? e : null;
  };

  CH.search = function (res, c, ctx) {      // 搜尋：認得行政區與關鍵字，結果都在那個區
    var e = [], x = c.expect || {};
    if (ctx.error) return ["例外：" + ctx.error.split("\n")[0].slice(0, 100)];
    if (!res || res.intent !== "search") return ["intent 不是 search：" + (res && res.intent)];
    var r = res.results, req = r.req;
    if (x.district && (req.districts || []).indexOf(x.district) < 0) e.push("沒認出行政區 " + x.district);
    if (x.kw && req.keywords.indexOf(x.kw) < 0) e.push("沒認出關鍵字 " + x.kw + "（認出：" + req.keywords.join("、") + "）");
    if (x.district) r.shops.forEach(function (s) { if (window.Planner._districtOf(s) !== x.district) e.push("不在 " + x.district + "：" + s.name); });
    if (x.minShops != null && r.totalShops < x.minShops) e.push("結果太少：" + r.totalShops);
    if (x.maxShops != null && r.totalShops > x.maxShops) e.push("結果太多：" + r.totalShops);
    ctx.info.total = r.totalShops; ctx.info.kw = req.keywords.join("、");
    return e.length ? e.slice(0, 5) : null;
  };

  CH.foodSearch = function (res, c, ctx) {      // 前幾名的符合原因要對、符合程度由高到低、不該出現的店沒出現、打字建議的家數＝實際家數
    var e = [], x = c.expect || {}, r = res.results, FS = window.FoodSearch, q = r.req.keywords[0], last = -1;
    r.shops.forEach(function (s, i) {
      var m = FS.match(s, q);
      if (!m || !m.lv) { e.push("沒有完全符合卻列出：" + s.name); return; }
      if (m.tier === 2) e.push("這道不推卻列在推薦：" + s.name);
      if (m.tier * 10 + m.lv < last) e.push("排序錯：" + s.name); last = m.tier * 10 + m.lv;      // 先看那道菜的評價，再看符合程度
      if (x.why && i < (x.top || 5) && !x.why.test(s.why)) e.push("前幾名原因不對：" + s.name + "｜" + s.why);
      if (x.not && x.not.test(s.name)) e.push("不該出現：" + s.name);
    });
    (r.bad || []).forEach(function (s) { var m = FS.match(s, q); if (!m || m.tier !== 2) e.push("不該放進不推：" + s.name); });
    if (x.bad && !(r.bad || []).some(function (s) { return x.bad.test(s.name) && /但整家店/.test(s.why); })) e.push("不推的沒有列出或沒註明");
    if (x.before) { var ns = r.shops.concat(r.bad || []).map(function (s) { return s.name; }), a = ns.indexOf(x.before[0]), b = ns.indexOf(x.before[1]); if (a < 0 || b < 0 || a > b) e.push("應該排在前面：" + x.before.join(" → ") + "（" + a + "、" + b + "）"); }
    if (x.more && !r.more.length) e.push("沒有其他相關結果");
    r.more.forEach(function (s) { if (r.shops.indexOf(s) >= 0) e.push("重複列在其他相關：" + s.name); });
    var pool = window.Planner.shopPool(r.req);
    if (FS.count(q, pool) !== r.totalShops) e.push("建議家數 " + FS.count(q, pool) + " ≠ 結果 " + r.totalShops);
    return e.length ? e.slice(0, 5) : null;
  };

  CH.dishTier = function () {      // 單道評價的規則（用假資料，不受食評更新影響）
    var FS = window.FoodSearch, e = [], mk = function (name, cat, rating, visits, summary) { return { name: name, category: cat, group: "中式料理", rating: rating, summary: summary || "", info: [], visits: visits }; };
    var d = function (n, v) { var o = { t: "dish", name: n }; o[typeof v === "number" ? "rating" : "grade"] = v; return o; }, v = function () { return { lines: [].slice.call(arguments) }; };
    var t = function (what, r, q, tier, why) { var m = FS.match(r, q); if (!m || m.tier !== tier) e.push(what + "：" + (m ? "第 " + m.tier + " 段" : "沒符合")); else if (why && !why.test(FS.whyText({ whys: [m.why] }))) e.push(what + " 原因：" + FS.whyText({ whys: [m.why] })); };
    t("店好但炒飯難吃", mk("甲店", "小吃", 4.5, [v(d("炒飯", 2), d("水餃", 4.8))]), "炒飯", 2, /★2\.0，但整家店 ★4\.5/);
    t("店普通但炒飯好吃", mk("乙店", "小吃", 3.5, [v(d("炒飯", 4.3))]), "炒飯", 0);
    t("等級也算", mk("丙店", "小吃", 4.5, [v(d("蝦仁炒飯", "中下"))]), "炒飯", 2);
    t("「中」算普通", mk("丑店", "小吃", 4.5, [v(d("炒飯", "中"))]), "炒飯", 1);
    t("2.5 分和「中」一樣算普通", mk("寅店", "小吃", 4.5, [v(d("炒飯", 2.5))]), "炒飯", 1);
    t("取最好的一種", mk("丁店", "小吃", 4, [v(d("蝦仁炒飯", 2), d("肉絲炒飯", 4.2))]), "炒飯", 0, /肉絲炒飯/);
    t("以最近一次為準", mk("戊店", "小吃", 4, [v(d("炒飯 $90", 2)), v(d("炒飯 $80", 4.5))]), "炒飯", 2);
    t("沒評分", mk("己店", "小吃", 4.8, [v({ t: "dish", name: "炒飯" })]), "炒飯", 1, /沒有單獨評分/);
    t("只在評語提到", mk("庚店", "小吃", 4.8, [], "炒飯不會太油"), "炒飯", 1, /評語提到/);
    t("專賣店沒單道評分看整家店", mk("辛牛肉麵", "牛肉麵", 4.5, []), "牛肉麵", 0, /依整家店評價/);
    t("搜店名不受單道影響", mk("壬記炒飯", "小吃", 4.5, [v(d("炒飯", 2))]), "壬記炒飯", 0);
    return e.length ? e : null;
  };

  CH.dawn = function (res, c) {      // 清晨景點（逆富士、日出）：只在「清晨」、前一天有過夜提示、清晨那天沒有跨區移動
    var e = [], x = (c.expect || {}).dawn || {};
    if (!need(res, e)) return e;
    var ids = res.plan.dawnIds || {}, ds = days(res), nDawn = 0, tagHit = false, nameHit = false;
    ds.forEach(function (d, i) {
      var tag = "第 " + (i + 1) + " 天", dawnSec = null;
      (d.sections || []).forEach(function (s) {
        if (s.label === "清晨") dawnSec = s;
        (s.items || []).forEach(function (it) {
          if (it.type !== "spot") return;
          if (ids[it.id] && s.label !== "清晨") e.push(tag + "「" + it.name + "」是清晨景點卻排在" + s.label);
          if (s.label !== "清晨") return;
          nDawn++;
          if (x.tag && (it.tags || []).indexOf(x.tag) >= 0) tagHit = true;
          if (x.name && x.name.test(it.name || "")) nameHit = true;
          if (/住[^，；]*(?:Viewpoint|Lookout|觀景台)/i.test(it.note || "")) e.push(tag + "建議住在觀景台附近：" + it.note);
          if (x.sunrise && !x.sunrise.test(it.range || "")) e.push(tag + "清晨的日出時間不對：" + (it.range || "（沒有）"));
          if (x.season && !/日出依季節約 \d:\d\d–\d:\d\d/.test(it.range || "")) e.push(tag + "沒日期時應寫季節範圍：" + (it.range || "（沒有）"));
          if (!/建議前一晚住.+附近/.test(it.note || "")) e.push(tag + "清晨景點沒有「建議前一晚住〇〇附近」");
        });
      });
      if (!dawnSec) return;
      if (d.move) e.push(tag + "有清晨卻排了跨區移動：" + d.move);
      if (i > 0) {
        var lodge = (ds[i - 1].sections || []).some(function (s) { return (s.items || []).some(function (it) { return it.type === "note" && /住.{0,20}附近/.test(it.text || ""); }); });
        if (!lodge) e.push("第 " + i + " 天（清晨前一天）沒有過夜提示");
      }
    });
    if (nDawn < (x.min || 1)) e.push("清晨只排了 " + nDawn + " 次（要 " + (x.min || 1) + "）");
    if (x.tag && !tagHit) e.push("沒有排到「" + x.tag + "」");
    if (x.name && !nameHit) e.push("清晨沒有排到 " + x.name);
    return e.length ? e.slice(0, 6) : null;
  };

  CH.sweetText = function (res) {      // 午餐／晚餐的店：食評只寫甜點（Tiramisu、gelato…）、又沒有人工確認是正餐 → 不行
    var e = [], P = window.Planner, byId = {};
    if (!need(res, e)) return e.length ? e : null;
    P._shops().forEach(function (r) { byId[r.id] = r; });
    eachItem(res, function (it, s, di) {
      if (it.type !== "meal" || (s.label !== "午餐" && s.label !== "晚餐")) return;
      var r = byId[it.shopId]; if (!r) return;
      var dc = P._dishCount(r), k = P._mealKind(r);
      if (dc.d > 0 && dc.m === 0 && k.why !== "人工確認" && !k.review) e.push("第 " + (di + 1) + " 天" + s.label + "「" + it.name + "」食評只寫甜點");
    });
    return e.length ? e : null;
  };

  CH.mealKinds = function () {      // 已知的店：六類要分對（甜點不能被當正餐、居酒屋是宵夜、豆漿店是早餐…）
    var P = window.Planner, e = [], want = { "I Tre Mercanti": "甜點", "GROM": "甜點", "Giolitti": "甜點", "Buonocore Gelateria": "甜點", "LeTAO 總店": "甜點", "Trattoria Cecio": "正餐", "保安路米糕": "正餐", "Ramsay's Kitchen": "正餐", "富士山咖啡": "甜點", "Öfferl": "甜點",
      "老店家臭豆腐": "小吃", "章魚燒日之丸": "小吃", "阿章爌肉飯 筒仔米糕": "正餐", "阜杭豆漿": "早餐", "一鷺串燒居酒屋": "宵夜", "星のや 沖繩": "飯店",
      "第一旭 熊野店": "正餐", "莉莉水果店": "甜點", "切麦や 甚六": "正餐",
      "榮太樓總本鋪 日本橋三越店": "甜點", "Audrey 高島屋橫濱店": "甜點" };      // 2026-11-20：這兩家曾被排成晚餐／午餐（食評沒匯入）      // 2026-11-20 使用者改：第一旭＝正餐、莉莉水果店＝甜點
    var gone = ["Kirimugiya Jinroku"];      // 和「切麦や 甚六」是同一家，已合併（renames.txt）
    var seen = {};
    P._shops().forEach(function (r) {
      if (gone.indexOf(r.name) >= 0) e.push("應該已合併的店還在：" + r.name);
      if (r.name in want) { seen[r.name] = 1; var k = P._mealKind(r); if (k.kind !== want[r.name]) e.push(r.name + " 應該是" + want[r.name] + "，現在是" + k.kind + "（" + k.why + "）"); }
    });
    Object.keys(want).forEach(function (n) { if (!seen[n]) e.push("資料庫找不到測試用的店：" + n); });
    return e.length ? e : null;
  };

  function hav(a, b, c, d) { var R = 6371, x = (c - a) * Math.PI / 180, y = (d - b) * Math.PI / 180, s = Math.sin(x / 2) * Math.sin(x / 2) + Math.cos(a * Math.PI / 180) * Math.cos(c * Math.PI / 180) * Math.sin(y / 2) * Math.sin(y / 2); return 2 * R * Math.asin(Math.sqrt(s)); }
  var OK_KIND = { "早餐": /^(?:早餐|正餐)$/, "午餐": /^正餐$/, "晚餐": /^(?:正餐|宵夜)$/, "宵夜": /^(?:宵夜|正餐|小吃)$/, "甜點（午餐後）": /^甜點$/, "甜點（晚餐後）": /^甜點$/, "下午茶": /^甜點$/ };
  CH.kinds = function (res) {      // 每一餐的店是對的類別；小吃只在景點 300 m 內；飯店只有填了住哪間才出現
    var e = [], P = window.Planner, byId = {};
    if (!need(res, e)) return e.length ? e : null;
    P._shops().forEach(function (r) { byId[r.id] = r; });
    var hotelReq = !!res.plan.req.hotel;
    eachItem(res, function (it, s, di) {
      var tag = "第 " + (di + 1) + " 天" + s.label + "「" + it.name + "」";
      if (it.type === "meal") {
        var r = byId[it.shopId], K = r ? P._mealKind(r).kind : it.kind;
        if (K === "飯店") { if (!hotelReq || !it.hotel) e.push(tag + " 是飯店餐廳，但沒有填住這間飯店"); return; }
        var ok = OK_KIND[s.label];
        if (ok && !ok.test(K)) e.push(tag + " 是" + K + "，不能排在" + s.label);
      }
      if (it.type === "spot") (it.snacks || []).forEach(function (x) {
        var r2 = byId[x.shopId], K2 = r2 ? P._mealKind(r2).kind : x.kind, d = hav(it.lat, it.lng, x.lat, x.lng);
        if (K2 !== "小吃") e.push(tag + " 順便吃的「" + x.name + "」是" + K2);
        if (d > 0.31) e.push(tag + " 順便吃的「" + x.name + "」離景點 " + Math.round(d * 1000) + " m");
      });
    });
    return e.length ? e.slice(0, 6) : null;
  };

  CH.extraMeals = function (res, c, ctx) {      // 早餐／宵夜／甜點頻率／順便吃／飯店：有要求的才排、排在對的位置
    var e = [], x = c.expect || {}, ds = days(res), nDs = 0, nSn = 0, hotelN = 0;
    if (!need(res, e)) return e;
    ds.forEach(function (d, i) {
      var labels = (d.sections || []).map(function (s) { return s.label; }), tag = "第 " + (i + 1) + " 天";
      if (x.breakfast && labels.indexOf("早餐") < 0) e.push(tag + "沒有早餐");
      if (!x.breakfast && labels.indexOf("早餐") >= 0) e.push(tag + "沒要求卻排了早餐");
      if (x.late && labels.indexOf("宵夜") < 0) e.push(tag + "沒有宵夜");
      if (!x.late && labels.indexOf("宵夜") >= 0) e.push(tag + "沒要求卻排了宵夜");
      if (labels.indexOf("早餐") >= 0 && labels.indexOf("早上") >= 0 && labels.indexOf("早餐") > labels.indexOf("早上")) e.push(tag + "早餐排在早上景點之後");
      [["甜點（午餐後）", "午餐"], ["甜點（晚餐後）", "晚餐"]].forEach(function (p) { var a = labels.indexOf(p[0]), b = labels.indexOf(p[1]); if (a >= 0 && b >= 0 && a !== b + 1) e.push(tag + p[0] + "沒有緊接在" + p[1] + "後面"); });
      if (x.dessertLabel && labels.some(function (l) { return /^甜點/.test(l) && l !== x.dessertLabel; })) e.push(tag + "甜點應該只在「" + x.dessertLabel + "」");
      (d.sections || []).forEach(function (s) { (s.items || []).forEach(function (it) {
        if (it.type === "meal" && /^甜點/.test(s.label)) nDs++;
        if (it.type === "meal" && it.hotel) hotelN++;
        if (it.snacks) nSn += it.snacks.length;
      }); });
    });
    ctx.info.desserts = nDs; ctx.info.snacks = nSn; ctx.info.hotelMeals = hotelN;
    var dr = x.dessert || [0, 0];
    if (nDs < dr[0] || nDs > dr[1]) e.push("甜點排了 " + nDs + " 次（應該 " + dr[0] + "～" + dr[1] + "）");
    if (x.snacks && nSn < x.snacks) e.push("順便吃只排了 " + nSn + " 家（至少 " + x.snacks + "）");
    if (x.hotel && !hotelN) e.push("填了住的飯店，卻沒有排它的餐廳");
    return e.length ? e.slice(0, 6) : null;
  };

  CH.sunrise = function () {      // NOAA 日出公式：和氣象單位公布的時間差 5 分鐘內
    var P = window.Planner, e = [], T = [["東京 夏至", 2026, 5, 21, 35.68, 139.77, 265], ["東京 冬至", 2026, 11, 21, 35.68, 139.77, 407], ["倫敦 夏至（夏令時間）", 2026, 5, 21, 51.51, -0.13, 283], ["台北 春分", 2026, 2, 20, 25.03, 121.56, 361]];
    T.forEach(function (t) { var m = P._sunrise(new Date(t[1], t[2], t[3]), t[4], t[5]); if (m == null || Math.abs(m - t[6]) > 5) e.push(t[0] + " 算出 " + m + " 分，應約 " + t[6]); });
    return e.length ? e : null;
  };

  CH.avoid = function (res, c) {      // 「要 A 但不要 B」：B 是地名＝那裡的景點、店、順便吃都不能出現；B 是關鍵字＝名稱不能含 B（2026-11-20 使用者回報避開威尼斯沒用）
    var e = [], x = c.expect || {}, P = window.Planner;
    if (!need(res, e)) return e;
    var req = res.plan.req, A = req.avoidCities || {};
    (x.avoid || []).forEach(function (a) { if (!A[a]) e.push("沒認出要避開 " + a); });
    (x.words || []).forEach(function (w) { if ((req.avoid || []).indexOf(w) < 0) e.push("沒認出避開關鍵字 " + w); });
    if (x.cities && JSON.stringify(req.cities) !== JSON.stringify(x.cities)) e.push("目的地應該是 " + x.cities.join("、") + "，現在是 " + req.cities.join("、"));
    if (x.pace && req.pace !== x.pace) e.push("節奏應該是 " + x.pace + "，現在是 " + req.pace);
    if (x.noAvoid && ((req.avoid || []).length || Object.keys(A).length)) e.push("不該有避開：" + (req.avoid || []).concat(Object.keys(A)).join("、"));
    days(res).forEach(function (d, i) { (d.sections || []).forEach(function (s) { (s.items || []).forEach(function (it) { [it].concat(it.snacks || []).forEach(function (o) {
      var city = typeof o.lat === "number" ? P._cityOf(o.lat, o.lng) : "";
      if (A[city]) e.push("第 " + (i + 1) + " 天排到要避開的 " + city + "：" + o.name);
      if (typeof o.lat === "number" && (req.avoidBoxes || []).some(function (b) { return o.lat >= b[0] && o.lat <= b[1] && o.lng >= b[2] && o.lng <= b[3]; })) e.push("第 " + (i + 1) + " 天排到要避開的地區裡：" + o.name);
      (req.avoid || []).forEach(function (w) { if (o.name && o.name.toLowerCase().indexOf(w) >= 0) e.push("第 " + (i + 1) + " 天名稱含「" + w + "」：" + o.name); });
    }); }); }); });
    return e.length ? e.slice(0, 5) : null;
  };

  function perms(a) { if (a.length <= 1) return [a]; var r = []; a.forEach(function (x, i) { perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { r.push([x].concat(p)); }); }); return r; }
  CH.route = function (res, c) {      // 路線不折返（每天中心點的順序＝總距離最短）、只在要求的地區、指定的城市都有排（2026-11-20：勾歐洲＋德國五日遊排到捷克、德勒斯登→布拉格→柏林）
    var e = [], x = c.expect || {}, P = window.Planner;
    if (!need(res, e)) return e;
    var req = res.plan.req, ds = days(res), seen = {};
    if (x.regions && JSON.stringify(req.regions) !== JSON.stringify(x.regions)) e.push("地區應該是 " + x.regions.join("、") + "，現在是 " + req.regions.join("、"));
    var mem = x.within ? P._regionMembers(x.within) : null;
    eachItem(res, function (it, s, di) {
      if (it.type !== "spot") return;
      var city = P._cityOf(it.lat, it.lng); seen[city] = 1;
      if (mem && mem.indexOf(city) < 0) e.push("第 " + (di + 1) + " 天排到" + x.within + "以外的 " + city + "：" + it.name);
    });
    if (x.allCities) req.cities.forEach(function (ct) { if (!seen[ct]) e.push("指定的 " + ct + " 沒有排到"); });
    if (x.warn && !(res.plan.warn || []).some(function (w) { return x.warn.test(w); })) e.push("應該要提醒：" + x.warn);
    var pts = ds.map(function (d) { return { lat: d.clat, lng: d.clng }; });
    if (pts.length >= 3 && pts.length <= 7) {
      var L = function (o) { var t = 0; for (var i = 1; i < o.length; i++) t += hav(pts[o[i - 1]].lat, pts[o[i - 1]].lng, pts[o[i]].lat, pts[o[i]].lng); return t; };
      var cur = L(pts.map(function (_, i) { return i; })), best = 1e18;
      perms(pts.map(function (_, i) { return i; })).forEach(function (p) { best = Math.min(best, L(p)); });
      if (cur > best * 1.05 + 1) e.push("路線折返：" + Math.round(cur) + " km，最短可以 " + Math.round(best) + " km（" + ds.map(function (d) { return d.city; }).join("→") + "）");
    }
    return e.length ? e.slice(0, 5) : null;
  };

  CH.reviews = function () {      // 食評有匯入（2026-11-20：Google 清單備註沒日期、日記店名太長／沒星等／台灣旅行，食評都曾經遺失）
    var e = [], byName = {};
    (window.RESTAURANTS || []).forEach(function (r) { (byName[r.name] = byName[r.name] || []).push(r); });
    var txt = function (n) { return (byName[n] || []).map(function (r) { return (r.summary || "") + " " + (r.visits || []).map(function (v) { return (v.lines || []).map(function (l) { return l.text || l.name || ""; }).join(" "); }).join(" "); }).join(" "); };
    var want = { "Audrey 高島屋橫濱店": "苦甜巧克力", "Beard Papa's": "草莓泡芙", "Pang Cha Cafe Siam Paragon (World Class Thai Tea)": "冰山", "Gelarto Rosa": "3 scoop", "成功豆花": "豆花", "Kin no Tori kara - Gold from the Bird - Shinkyogoku": "軟嫩" };
    Object.keys(want).forEach(function (n) { if (!byName[n]) e.push("找不到店：" + n); else if (txt(n).indexOf(want[n]) < 0) e.push(n + " 的食評沒有「" + want[n] + "」"); });
    var m = (byName["榮太樓總本鋪 日本橋三越店"] || [])[0];
    if (!m || m.sib !== "榮太樓總本鋪") e.push("榮太樓三越店沒有連到同品牌的食評");
    return e.length ? e : null;
  };
  var SEASON_NAME = /楓|紅葉|もみじ|銀杏|イチョウ|櫻|桜|花見|臥雲橋/, SEASON_TAG = /日楓|夜楓|銀杏|櫻花/;
  CH.season = function (res, c) {      // 日本賞楓 11/10–12/10、賞櫻 3/15–4/15：不在季節（或沒日期也沒指定主題）不能出現
    var e = [], x = c.expect || {}, tags = 0;
    if (!need(res, e)) return e;
    eachItem(res, function (it, s, di) {
      if (it.type !== "spot") return;
      var tg = (it.tags || []).filter(function (g) { return SEASON_TAG.test(g); });
      tags += tg.length;
      if (x.noSeason && (SEASON_NAME.test(it.name || "") || tg.length)) e.push("第 " + (di + 1) + " 天排到非當季的賞楓／賞櫻景點：" + it.name + (tg.length ? "［" + tg.join("、") + "］" : ""));
    });
    if (x.seasonTags && !tags) e.push("當季又指定主題，卻沒有排到賞楓／賞櫻景點");
    if (x.warn && !(res.plan.warn || []).some(function (w) { return x.warn.test(w); })) e.push("應該要提醒：" + x.warn);
    return e.length ? e.slice(0, 5) : null;
  };

  CH.perf = function (res, c, ctx) { return ctx.ms > 8000 ? ["耗時 " + ctx.ms + " ms > 8000"] : null; };

  window.CHECKS = CH;
})();
