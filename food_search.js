/* 食物搜尋（2026-12-28）：美食地圖搜尋框、搜尋助手「想吃什麼」共用的比對與排序。純規則、全在瀏覽器執行。
   符合程度（數字越小越前面）：
     1 店名／分類／同一道品項「完整符合」
     2 同一道品項（或店名）包含所有詞（濃厚雞白湯沾麵 ← 雞白湯拉麵）
     3 店的類型＋品項湊齊（拉麵店，品項有「濃厚雞白湯」）
     4 要靠評語才湊齊
     0 只符合一部分 → 放在「其他相關結果」
   詞必須出現在「同一道品項（含它的評語）」或「店名／分類／地點」，不會把 A 品項的抹茶和 B 品項的蛋糕湊成抹茶蛋糕。
   單道評價（2026-12-31）：搜「炒飯」先看「炒飯」那道好不好吃，再看整家店的星等，分三段（FS.TIER）：
     0 這道好吃（≥3.8） 1 普通或沒有單獨評分 2 有賣但不推（≤2.0，放最下面）
     同一道吃過多次以最近一次為準；有好幾種（肉絲蛋、蝦仁）取最好的；專賣店（店名／分類就是它）沒有單道評分時看整家店。
     不從評語的語氣猜好壞。搜店名、地點、價位時不分段。
   要加同義詞：改下面的 LEX（第一個是標準寫法，後面是同義或屬於它的東西；只有左邊找得到右邊，反過來要另外寫一行）。 */
(function () {
  "use strict";
  var FS = window.FoodSearch = {};

  var LEX = [
    // 麵
    "拉麵 ラーメン らーめん ramen 沾麵 つけ麵 tsukemen 中華そば", "沾麵 つけ麵 tsukemen", "雞白湯 雞醬白湯 雞魚白湯 雞腿白湯 雞湯拉麵 toripaitan", "魚白湯", "牛白湯 牛骨白湯", "白湯", "豚骨 とんこつ tonkotsu", "味噌 みそ miso",
    "醬油 しょうゆ shoyu", "鹽味 塩味 塩拉麵 鹽拉麵 shio", "魚介", "擔擔麵 担担麵 担々麵 擔々麵 tantan", "牛肉麵 半筋半肉麵", "清燉 清湯", "清湯 清燉", "紅燒", "烏龍麵 うどん 烏冬 udon", "蕎麥麵 蕎麥 そば soba", "義大利麵 意大利麵 pasta spaghetti linguine tagliatelle",
    "千層麵 lasagna lasagne", "燉飯 risotto", "涼麵", "炒麵", "拌麵", "乾麵", "麵線", "意麵", "米粉", "米線", "河粉 pho", "冬粉", "冷麵", "湯麵", "陽春麵", "刀削麵",
    // 飯、鍋、肉
    "鰻魚飯 鰻重 うな重 鰻丼 鰻魚重 鰻魚丼", "鰻魚 鰻 うなぎ unagi", "丼 丼飯 donburi", "壽司 寿司 すし 鮨 sushi 握壽司", "生魚片 刺身 sashimi", "燒肉 焼肉 yakiniku", "燒鳥 焼き鳥 やきとり yakitori 串燒", "壽喜燒 すき燒 すきやき sukiyaki",
    "火鍋 鍋物 涮涮鍋 しゃぶ 麻辣鍋 壽喜燒 酸菜白肉鍋 hotpot", "麻辣鍋", "牛排 steak ステーキ 沙朗 菲力 ribeye", "威靈頓牛排 威靈頓 wellington", "豬排 とんかつ tonkatsu", "牛舌 牛タン gyutan", "和牛 wagyu 黑毛牛", "漢堡排 ハンバーグ", "漢堡 burger", "披薩 pizza ピザ 比薩",
    "炸雞 唐揚 からあげ karaage 雞排", "雞排", "鹹酥雞 鹽酥雞", "烤鴨", "烤雞", "叉燒 チャーシュー charsiu", "燒臘", "燒鵝", "鵝肉", "鴨肉", "羊肉", "牛肉湯", "牛肉", "豬肉", "豬腳", "排骨", "滷肉飯 魯肉飯 肉燥飯", "炒飯", "雞肉飯", "海南雞飯 海南雞", "蛋包飯 オムライス omurice", "咖哩 curry カレー",
    "天婦羅 天ぷら tempura", "大阪燒 お好み燒 okonomiyaki", "廣島燒", "章魚燒 たこ燒 takoyaki", "關東煮 おでん oden", "鐵板燒 teppanyaki", "懷石 會席 kaiseki", "定食", "無菜單 omakase おまかせ", "飯糰 おにぎり onigiri", "起司鍋 fondue", "居酒屋", "便當", "粥",
    // 海鮮
    "海鮮 seafood", "龍蝦 lobster", "螃蟹 蟹 crab", "生蠔 牡蠣 蚵仔 oyster", "鮭魚 salmon", "鮪魚 tuna まぐろ", "干貝 扇貝 帆立貝 scallop", "海膽 uni うに", "虱目魚", "蝦 shrimp prawn", "花枝", "魷魚",
    // 中式小吃
    "小籠包 小籠湯包 湯包", "水餃", "煎餃 鍋貼", "鍋貼 煎餃", "餃子 gyoza 水餃 煎餃 鍋貼", "餛飩 雲吞 抄手 wonton", "燒賣", "蝦餃", "腸粉", "蘿蔔糕", "生煎包 水煎包", "蔥油餅", "蔥抓餅", "蛋餅", "飯捲", "油條", "豆漿", "燒餅", "臭豆腐", "蚵仔煎", "肉圓", "肉粽 粽子", "刈包 割包", "滷味", "肉羹", "春捲", "碗粿", "米糕", "牛雜", "胡椒餅", "肉骨茶", "叻沙 laksa", "沙嗲 satay",
    "打拋 打拋豬", "綠咖哩", "冬蔭 冬陰 tomyum", "石鍋拌飯", "韓式炸雞", "部隊鍋", "辣炒年糕", "豆腐", "豆腐煲",
    // 甜點
    "甜點 dessert", "蛋糕 cake 蒙布朗", "千層蛋糕 水果千層 抹茶千層 草莓千層 巧克力千層 芋頭千層 millecrepe", "巴斯克 basque", "乳酪蛋糕 起司蛋糕 芝士蛋糕 cheesecake 巴斯克蛋糕 巴斯克起司", "起司 乳酪 芝士 cheese", "提拉米蘇 tiramisu", "蒙布朗 montblanc", "冰淇淋 gelato 霜淇淋 雪糕 icecream softcream アイス ジェラート", "霜淇淋 softcream ソフトクリーム", "gelato 義式冰淇淋",
    "剉冰 刨冰 雪花冰 かき氷 挫冰", "豆花", "湯圓", "大福", "麻糬 もち mochi", "銅鑼燒 どら燒 dorayaki", "蕨餅 わらび餅 warabi", "布丁 pudding プリン 烤布蕾", "烤布蕾 焦糖布蕾 brulee", "泡芙 シュークリーム creampuff", "可頌 croissant クロワッサン", "肉桂捲 cinnamonroll cinnamon シナモン", "吉拿棒 churro",
    "鬆餅 pancake waffle パンケーキ", "舒芙蕾 souffle スフレ", "可麗餅 crepe クレープ 法式薄餅", "馬卡龍 macaron", "司康 scone", "甜甜圈 donut doughnut ドーナツ", "布朗尼 brownie", "餅乾 cookie 曲奇", "蛋塔 葡撻", "車輪餅 紅豆餅", "雞蛋仔", "雞蛋糕", "蛋捲", "鳳梨酥", "月餅", "太陽餅", "檸檬塔 lemontart", "水果塔", "麵包 bread パン", "吐司 toast", "貝果 bagel", "三明治 sandwich サンド", "生巧克力 生チョコ", "巧克力 chocolate ショコラ チョコ schokolade cioccolato 可可", "寒天 羊羹",
    // 口味、飲料
    "抹茶 matcha 宇治", "焙茶 hojicha ほうじ茶", "草莓 strawberry いちご 苺", "芒果 mango", "芋頭 芋泥 芋圓 taro", "紅豆", "花生 peanut", "開心果 pistachio pistacchio", "藍莓 blueberry", "覆盆子 raspberry", "檸檬 lemon", "香草 vanilla", "焦糖 caramel", "哈密瓜 melon", "水蜜桃 peach", "麝香葡萄 shinemuscat", "栗子 marron chestnut", "地瓜 番薯", "黑糖", "松露 truffle", "咖啡 coffee 拿鐵 espresso cappuccino", "拿鐵 latte", "珍珠奶茶 珍奶", "奶茶 milktea", "楊枝甘露", "啤酒 beer", "調酒 cocktail",
    "早午餐 brunch", "早餐 breakfast", "素食 蔬食 vegan vegetarian", "吃到飽 buffet 自助餐 放題", "沙拉 salad", "濃湯", "薯條 fries", "炸物", "生煎", "羊排 lamb", "肋排 ribs 肋眉", "德國豬腳 schweinshaxe", "香腸 sausage wurst"
  ];
  // 地名：不能靠它湊「其他相關結果」（只有「台北」符合不算相關）
  var PLACES = ("台北 新北 雙北 基隆 桃園 新竹 苗栗 台中 彰化 南投 雲林 嘉義 台南 高雄 屏東 宜蘭 花蓮 台東 澎湖 金門 馬祖 北投 淡水 礁溪 羅東 公館 西門 師大 東區 日本 東京 京都 大阪 奈良 神戶 北海道 札幌 函館 小樽 沖繩 福岡 九州 橫濱 鎌倉 箱根 名古屋 金澤 " +
    "韓國 首爾 釜山 濟州 新加坡 香港 澳門 泰國 曼谷 美國 紐約 波士頓 舊金山 洛杉磯 加拿大 多倫多 英國 倫敦 法國 巴黎 德國 柏林 慕尼黑 義大利 羅馬 米蘭 威尼斯 佛羅倫斯 瑞士 奧地利 維也納 捷克 布拉格 荷蘭 阿姆斯特丹 比利時 西班牙 巴塞隆納 歐洲 非洲").split(" ");

  // ---------- 正規化 ----------
  var VAR = { "臺": "台", "区": "區", "義": "義", "义": "義", "门": "門", "华": "華", "兴": "興", "凤": "鳳", "乐": "樂", "汤": "湯", "鶏": "雞", "鷄": "雞", "鸡": "雞", "麺": "麵", "麪": "麵", "焼": "燒", "烧": "燒", "醤": "醬", "酱": "醬", "塩": "鹽", "盐": "鹽", "寿": "壽", "鰻": "鰻", "鳗": "鰻", "広": "廣", "栄": "榮", "氷": "冰", "豬": "豬", "猪": "豬", "饭": "飯", "鱼": "魚", "虾": "蝦", "龙": "龍", "锅": "鍋", "饺": "餃", "饼": "餅", "黒": "黑", "国": "國", "湾": "灣", "沢": "澤", "浜": "濱", "峡": "峽", "ヶ": "ケ" };
  var CJK = "\u3040-\u30ff\u3400-\u9fff々ー";
  var RE_B1 = new RegExp("([" + CJK + "])([a-z0-9])", "g"), RE_B2 = new RegExp("([a-z0-9])([" + CJK + "])", "g");
  function spaced(s) {      // 小寫、異體字、標點變空白、中英文之間補空白
    s = String(s || "").normalize("NFKC").toLowerCase();
    if (/[\u00c0-\u024f]/.test(s)) s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");
    s = s.replace(/[^\x00-\x7f]/g, function (c) { return VAR[c] || c; }).replace(/(拉|牛肉|炒|沾|拌|乾|湯)面/g, "$1麵");
    s = s.replace(new RegExp("[^a-z0-9." + CJK + "ㄅ-ㄩ]+", "g"), " ");
    return s.replace(RE_B1, "$1 $2").replace(RE_B2, "$1 $2").trim();
  }
  function squeeze(s) { return s.replace(/\s+/g, ""); }
  function key(s) { return squeeze(spaced(s)); }
  FS.key = key;
  function field(s) { var sp = spaced(s); return { k: squeeze(sp), s: " " + sp }; }
  var LATIN = /^[a-z0-9.]+$/;
  // 英文只比字首（ham 不會中 champagne），或去空白後相同（ice cream＝icecream）；中文、日文比包含
  function has(f, alt) {
    if (!f.k) return false;
    if (f.k.indexOf(alt) < 0) return false;
    if (!LATIN.test(alt)) return true;
    if (f.s.indexOf(" " + alt) >= 0) return true;
    return f.s.indexOf(" ") >= 0 && f._j !== undefined ? f._j.indexOf(alt) >= 0 : (f._j = joined(f.s)).indexOf(alt) >= 0;
  }
  function joined(s) { var w = s.trim().split(" "), out = "|"; for (var i = 0; i < w.length - 1; i++) out += w[i] + w[i + 1] + "|"; return out; }      // 相鄰兩個字接起來（ice cream → icecream）
  function hasAny(f, alts) { for (var i = 0; i < alts.length; i++) if (has(f, alts[i])) return true; return false; }

  // ---------- 詞庫 ----------
  var DICT = Object.create(null), MAXW = 2;      // 寫法 → {c: 標準寫法, alts, place}
  function addWord(w, e) { if (!DICT[w]) { DICT[w] = e; MAXW = Math.max(MAXW, w.length); } }
  var ENTRIES = LEX.map(function (l) { var raw = l.split(" "); return { c: raw[0], alts: raw.map(key).filter(function (x, i, a) { return x && a.indexOf(x) === i; }), place: false }; });
  ENTRIES.forEach(function (e) { addWord(e.alts[0], e); });      // 標準寫法優先（「沾麵」是自己的詞，不是「拉麵」）
  ENTRIES.forEach(function (e) { e.alts.slice(1).forEach(function (a) { addWord(a, { c: a, alts: /^[\u3400-\u9fff]+$/.test(a) ? [a] : e.alts, place: false }); }); });      // 中文別名：只找它自己（搜「芋泥」不要出現全部芋頭）；外文別名＝整組
  PLACES.forEach(function (p) { addWord(key(p), { c: p, alts: [key(p)], place: true }); });

  function cut(run) {      // 一段連續的字切成詞：沒認出的字越少越好，其次詞越少越好
    var n = run.length, best = [0], from = [null], i, l;
    for (i = 1; i <= n; i++) {
      best[i] = best[i - 1] + 10; from[i] = [i - 1, null];
      for (l = 1; l <= Math.min(MAXW, i); l++) { var w = run.substr(i - l, l), e = DICT[w]; if (e && best[i - l] + 1 < best[i]) { best[i] = best[i - l] + 1; from[i] = [i - l, e]; } }
    }
    var out = []; i = n;
    while (i > 0) { var f = from[i], t = run.slice(f[0], i); if (!f[1] && out.length && !out[0].e) out[0].t = t + out[0].t; else out.unshift({ t: t, e: f[1] }); i = f[0]; }
    return out;
  }

  // ---------- 每家店的索引 ----------
  var IDX = new WeakMap();
  FS.extra = null;      // index.html 給的附加欄位（私房、價位…）
  function idx(r) {
    var x = IDX.get(r); if (x) return x;
    var area = r.area || "", addr = r.address || "";
    x = { name: field(r.name), cat: field((r.category || "") + " " + (r.group || "")), cat1: field(/、/.test(r.category || "") ? "" : r.category), units: [] };
    x.place = field([addr, r.region, area, !addr && area === "雙北" ? "台北 新北" : "", FS.extra ? FS.extra(r) : ""].join(" "));
    var push = function (o, line, dish) { var u = { d: dish ? field(o) : null, o: dish ? o : "", line: line, t: [], raw: [] }; x.units.push(u); return u; };
    if (r.summary) { var su = push("", null, false); su.raw.push(r.summary); }
    (r.info || []).forEach(function (n) { if (typeof n === "string") push("", null, false).raw.push(n); });
    (r.visits || []).forEach(function (v) {
      var cur = null;
      (v.lines || []).forEach(function (l) {
        if (!l) return;
        if (l.t === "dish") cur = push(l.name, l, true);
        else { var t = typeof l === "string" ? l : l.text; if (!t) return; if (!cur) cur = push("", null, false); cur.raw.push(t); }
      });
    });
    var all = [x.name.k, x.cat.k, x.place.k];
    x.units.forEach(function (u) { u.f = field(u.raw.join(" ")); all.push(u.d ? u.d.k : "", u.f.k); });
    x.all = all.join("|");
    IDX.set(r, x); return x;
  }
  function pool() { return window.RESTAURANTS || []; }
  var DF = Object.create(null);
  function df(alts, core) {      // 幾家店提到；core＝只算店名、分類、品項
    var k = (core ? "c:" : "") + alts.join("/"); if (DF[k] != null) return DF[k];
    var n = 0; pool().forEach(function (r) {
      var x = idx(r);
      if (!alts.some(function (a) { return x.all.indexOf(a) >= 0; })) return;
      if (core ? hasAny(x.name, alts) || hasAny(x.cat, alts) || x.units.some(function (u) { return u.d && hasAny(u.d, alts); }) : true) n++;
    });
    return (DF[k] = n);
  }

  // ---------- 解析查詢 ----------
  var QC = Object.create(null);
  FS.parse = function (q) {
    q = String(q || ""); if (QC[q]) return QC[q];
    var toks = [];
    spaced(q).split(" ").forEach(function (run) {
      if (!run || run === "的") return;
      if (LATIN.test(run)) { var e = DICT[run]; toks.push({ t: run, alts: e ? e.alts : [run], known: !!e, place: false }); return; }
      cut(run).forEach(function (p) {
        if (p.e) { toks.push({ t: p.t, alts: p.e.alts, known: true, place: p.e.place }); return; }
        var t = p.t.replace(/^的|的$/g, ""); if (!t) return;
        if (t.length >= 4 && !df([t])) {      // 整串沒人提到：從中間切成兩個都有人提到的詞
          var bi = 0, bn = 0;
          for (var i = 2; i <= t.length - 2; i++) { var n = Math.min(df([t.slice(0, i)]), df([t.slice(i)])); if (n > bn) { bn = n; bi = i; } }
          if (bi) { toks.push({ t: t.slice(0, bi), alts: [t.slice(0, bi)] }, { t: t.slice(bi), alts: [t.slice(bi)] }); return; }
        }
        toks.push({ t: t, alts: [t] });
      });
    });
    // 兩個英文字合起來是一個詞（ice cream、soft cream）
    for (var i = 0; i < toks.length - 1; i++) { var j = toks[i].t + toks[i + 1].t; if (LATIN.test(j) && DICT[j]) toks.splice(i, 2, { t: j, alts: DICT[j].alts, known: true, place: false }); }
    var seen = {}; toks = toks.filter(function (t) { if (seen[t.t]) return false; seen[t.t] = 1; return true; });
    var food = toks.filter(function (t) { return !t.place; });
    var Q = { q: q.trim(), key: key(q), foodKey: food.map(function (t) { return t.t; }).join(""), toks: toks, food: food };
    return (QC[q] = Q);
  };

  // ---------- 比對 ----------
  function rate(l) { return l && typeof l.rating === "number" ? l.rating : 0; }
  function phrase(f, k) { return !!f.k && (k.length < 3 && LATIN.test(k) ? has(f, k) : f.k.indexOf(k) >= 0); }
  function snippet(u, toks) {
    var o = u.raw.join(" ").replace(/\s+/g, " "), low = o.toLowerCase().replace(/[^\x00-\x7f]/g, function (c) { return VAR[c] || c; }), p = -1, len = 0;
    toks.some(function (t) { return t.alts.some(function (a) { p = low.indexOf(a); len = a.length; return p >= 0; }); });
    if (p < 0) return "";
    var s = Math.max(0, p - 10), e = Math.min(o.length, p + len + 14);
    return (s ? "…" : "") + o.slice(s, e) + (e < o.length ? "…" : "");
  }
  function placeWhy(r, alts) {      // 地點原因只寫真的有那個字的欄位（「私房」標籤、價位不是地點，就不寫）
    var t = [r.address, r.region, r.area].filter(function (v) { var k = key(v); return k && alts.some(function (a) { return k.indexOf(a) >= 0; }); })[0];
    return { k: "地點", t: t || "" };
  }
  function near(k, toks) {      // 評語裡的幾個詞要在 30 個字以內（長長一串菜單裡各出現一次的不算）
    if (toks.length < 2) return true;
    var first = toks[0].alts, i, p;
    for (i = 0; i < first.length; i++) for (p = k.indexOf(first[i]); p >= 0; p = k.indexOf(first[i], p + 1)) {
      var w = k.slice(Math.max(0, p - 30), p + first[i].length + 30);
      if (toks.every(function (t) { return t.alts.some(function (a) { return w.indexOf(a) >= 0; }); })) return true;
    }
    return false;
  }
  // ---------- 單道評價 ----------
  var GRADE = { "上上上": 4.85, "上上": 4.5, "上": 4, "中上": 3.35, "中": 2.5, "中下": 1.5, "下": 0.5 };      // 等級 → 分數，取使用者區間的中間值（2026-12-31 確認：上 3.8–4.2、上上 4.3–4.7、上上上 4.8–4.9；「中」2.0–3.0 算普通）
  var GOOD = 3.8, BAD = 2.0, UNRATED = 3.5;
  FS.TIER = ["這道好吃（3.8★ 以上）", "普通，或沒有單獨評分", "有賣，但這道我不推（2.0★ 以下）"];
  function dishScore(l) { return rate(l) || GRADE[l.grade] || 0; }
  function tierOf(s) { return s >= GOOD ? 0 : s > BAD ? 1 : 2; }
  function verdict(r, x, Q, m) {      // 補上 tier（哪一段）、s（排序用分數）、judged（有單道評分）、byName（搜的是店名）
    var F = Q.food; m.tier = 0; m.s = 0;
    if (!F.length || /^約?nt\d/.test(Q.key)) return m;      // 只搜地點、價位
    if (x.name.k === Q.key || (phrase(x.name, Q.key) && F.some(function (t) { return !t.known; }))) { m.byName = true; return m; }
    var full = function (f) { return phrase(f, Q.foodKey) || (F.length === 1 && hasAny(f, F[0].alts)); };
    var left = F.filter(function (t) { return !hasAny(x.name, t.alts) && !hasAny(x.cat, t.alts); });
    var tests = [full, function (f) { return F.every(function (t) { return hasAny(f, t.alts); }); }];
    if (left.length && left.length < F.length) tests.push(function (f) { return left.every(function (t) { return hasAny(f, t.alts); }); });
    var best = null;
    tests.some(function (test) {
      var seen = {};      // 造訪由新到舊：同一道只看最近一次有評分的
      x.units.forEach(function (u) {
        if (!u.d || !test(u.d)) return;
        var s = dishScore(u.line), k = key(cleanDish(u.o)) || u.d.k; if (!s || seen[k]) return;
        seen[k] = 1; if (!best || s > best.s) best = { u: u, s: s };
      });
      return best;
    });
    if (best) {
      m.judged = true; m.s = best.s; m.tier = tierOf(best.s);
      m.why = { k: "品項", t: best.u.o, star: rate(best.u.line), grade: best.u.line.grade || "", pre: m.why.pre || "" };
      if (m.tier === 2 && starOf(r) >= best.s + 0.5) m.why.shop = (r.est || !r.rating ? "約" : "") + "★" + starOf(r).toFixed(1);
      return m;
    }
    var own = full(x.name) || full(x.cat1), st = starOf(r);
    m.s = own && st ? st : UNRATED; m.tier = tierOf(m.s);
    if (m.why.k !== "評語") m.why.none = own && st ? "依整家店評價" : "沒有單獨評分";
    return m;
  }
  FS.match = function (r, Q) {
    if (typeof Q === "string") Q = FS.parse(Q);
    var m = match(r, Q);
    return m && m.lv ? verdict(r, idx(r), Q, m) : m;
  };
  // 回傳 null 或 {lv, w（部分符合的分量）, why:{k, t, star, pre}}
  function match(r, Q) {
    if (!Q.toks.length) return null;
    var x = idx(r), T = Q.toks, i, u, miss = 0;
    if (/^約?nt\d/.test(Q.key)) return x.place.k.indexOf(Q.key) >= 0 ? { lv: 3, why: placeWhy(r, []) } : null;      // 價位（NT$100-300）：整串比，不拆
    for (i = 0; i < T.length; i++) if (!T[i].alts.some(function (a) { return x.all.indexOf(a) >= 0; })) { if (T[i].place) return null; miss++; }
    if (miss === T.length) return null;
    if (!miss) {
      var one = T.length === 1, inPlace = function (t) { return hasAny(x.place, t.alts); };
      var rest = T.filter(function (t) { return !(t.place && inPlace(t)); });      // 地點對了，剩下要在店名／品項裡找的詞
      if (!rest.length) rest = T;
      var rk = rest.map(function (t) { return t.t; }).join("");
      var full = function (f) { return phrase(f, Q.key) || phrase(f, rk) || (rest.length === 1 && hasAny(f, rest[0].alts)); };
      var allIn = function (f) { return rest.every(function (t) { return hasAny(f, t.alts); }); };
      var head = rest.filter(function (t) { return hasAny(x.name, t.alts) || hasAny(x.cat, t.alts) || inPlace(t); }), left = rest.filter(function (t) { return head.indexOf(t) < 0; });
      var pick = function (test) { var b = null; x.units.forEach(function (v) { if (v.d && test(v.d) && (!b || rate(v.line) > rate(b.line))) b = v; }); return b; };
      var dishWhy = function (v, pre) { return { k: "品項", t: v.o, star: rate(v.line), grade: v.line.grade || "", pre: pre || "" }; };
      var nameFull = full(x.name), catFull = full(x.cat1), dFull = pick(full);
      if (nameFull || catFull || dFull) return { lv: 1 + (rest.length === 1 && !nameFull && !catFull ? 0.5 : 0), why: dFull ? dishWhy(dFull) : nameFull ? { k: "店名", t: r.name } : { k: "分類", t: r.category } };      // 只搜一個詞（拉麵）：專賣店排在「菜單剛好有一道」的店前面
      var dAll = pick(allIn);
      if (dAll) return { lv: 2, why: dishWhy(dAll) };
      if (allIn(x.name)) return { lv: 2, why: { k: "店名", t: r.name } };
      var by = head.some(function (t) { return hasAny(x.cat, t.alts); }) ? "分類：" + (r.category || r.group) : head.length ? "店名" : "";
      if (!left.length) return { lv: 3, why: rest.every(inPlace) ? placeWhy(r, rest[0].alts) : { k: hasAny(x.cat, rest[0].alts) ? "分類" : "店名", t: hasAny(x.cat, rest[0].alts) ? r.category || r.group : r.name } };
      var dLeft = pick(function (f) { return left.every(function (t) { return hasAny(f, t.alts); }); });
      if (dLeft) return { lv: 3, why: dishWhy(dLeft, by) };
      for (i = 0; i < x.units.length; i++) {
        u = x.units[i];
        var inText = left.filter(function (t) { return !u.d || !hasAny(u.d, t.alts); });
        if (inText.every(function (t) { return hasAny(u.f, t.alts); }) && near(u.f.k, inText)) return { lv: 4, why: { k: "評語", t: (u.o ? u.o + "：" : "") + snippet(u, inText) } };
      }
    }
    if (phrase(x.place, Q.key)) return { lv: 3, why: placeWhy(r, [Q.key]) };      // 完整地址
    // 只符合一部分：至少一個食物詞在店名、分類或品項；越少見的詞（雞白湯）分量越重
    if (Q.food.length < 2) return null;
    var w = 0, got = [], dish = null;
    Q.food.forEach(function (t) {
      if (!t.known && t.t.length < 2) return;
      var d = null; x.units.forEach(function (v) { if (v.d && hasAny(v.d, t.alts) && (!d || rate(v.line) > rate(d.line))) d = v; });
      if (!d && !hasAny(x.name, t.alts) && !hasAny(x.cat, t.alts)) return;
      var tw = Math.log(1 + pool().length / (1 + df(t.alts, true))); w += tw; got.push(t);
      if (d && (!dish || tw > dish.w)) dish = { v: d, w: tw };
    });
    if (!got.length) return null;
    return { lv: 0, w: w, got: got.map(function (t) { return t.t; }), why: dish ? { k: "品項", t: dish.v.o, star: rate(dish.v.line), grade: dish.v.line.grade || "", part: true } : { k: "店名／分類", t: got.map(function (t) { return t.t; }).join("、"), part: true } };
  };

  function starOf(r) { return r.rating || r.score || 0; }
  // 多個查詢（想吃 A、B）：mode "all"＝每個都要有；其他＝有一個就好（符合越多個越前面）
  FS.rank = function (rows, queries, mode) {
    var Qs = queries.map(FS.parse).filter(function (Q) { return Q.toks.length; });
    var main = [], more = [];
    if (!Qs.length) return { main: rows.slice(), more: [], hits: new Map() };
    var hits = new Map();
    rows.forEach(function (r) {
      var ms = [], part = [];
      Qs.forEach(function (Q) { var m = FS.match(r, Q); if (!m) return; m.q = Q.q; if (m.lv) ms.push(m); else part.push(m); });
      var ok = mode === "all" ? ms.length === Qs.length : ms.length > 0;
      if (ok) {
        ms.sort(function (a, b) { return a.tier - b.tier || a.lv - b.lv || b.s - a.s; });
        var all = mode === "all", most = function (k) { return Math.max.apply(null, ms.map(function (m) { return m[k]; })); };
        hits.set(r, { n: ms.filter(function (m) { return m.tier < 2; }).length, tier: all ? most("tier") : ms[0].tier, lv: all ? most("lv") : ms[0].lv, s: all ? Math.min.apply(null, ms.map(function (m) { return m.s; })) : ms[0].s,
          judged: ms.some(function (m) { return m.judged; }), byName: ms.some(function (m) { return m.byName; }), whys: ms.map(function (m) { return m.why; }) }); main.push(r);
      } else if (ms.length || part.length) {
        hits.set(r, { n: ms.length, lv: 0, w: ms.length * 100 + part.reduce(function (a, m) { return a + m.w; }, 0), whys: ms.concat(part).map(function (m) { return m.why; }) }); more.push(r);
      }
    });
    main.sort(function (a, b) { var x = hits.get(a), y = hits.get(b); return (x.tier === 2) - (y.tier === 2) || y.n - x.n || x.tier - y.tier || x.lv - y.lv || y.s - x.s || starOf(b) - starOf(a); });
    more.sort(function (a, b) { var x = hits.get(a), y = hits.get(b); return y.w - x.w || starOf(b) - starOf(a); });
    var hs = main.map(function (r) { return hits.get(r); });
    var split = hs.some(function (h) { return h.judged; }) && !hs.some(function (h) { return h.byName; });      // 要不要分三段顯示
    return { main: main, more: more, hits: hits, split: split };
  };
  FS.whyText = function (h, max) {      // 「符合品項：濃厚雞白湯拉麵 ★4.6」
    if (!h) return "";
    var seen = {};
    return h.whys.map(function (w) {
      var none = w && w.none ? "（" + w.none + "）" : "";
      if (!w || !w.t || (w.k === "店名" && !w.pre)) return w && w.k === "店名" ? "店名符合" + none : "";
      var s = w.star ? " ★" + (Math.round(w.star * 10) / 10).toFixed(1) : w.grade ? "（" + w.grade + "）" : "";
      return (w.part ? "只符合" : w.k === "評語" ? "評語提到" : "符合") + (w.k === "評語" ? "" : (w.pre ? w.pre + "＋" : "") + w.k) + "：" + w.t + s + none + (w.shop ? "，但整家店 " + w.shop : "");
    }).filter(function (t) { if (!t || seen[t]) return false; seen[t] = 1; return true; }).slice(0, max || 2).join("；");
  };

  // ---------- 打字建議 ----------
  var CAND = null;
  function cleanDish(n) { return String(n || "").replace(/[（(].*$/, "").replace(/[\$¥€£₩]\s?[\d,.]+.*$|\d+\s*元.*$|\s*[*×xX+]\s*\d+.*$/g, "").replace(/^[^\w\u3040-\u30ff\u3400-\u9fff]+/, "").trim(); }
  function buildCand() {
    var M = Object.create(null), D = Object.create(null);
    var add = function (label, k, n) { var c = M[k] || (M[k] = { label: label, k: k, n: 0, alts: [k] }); c.n += n; return c; };
    ENTRIES.forEach(function (e) { if (df(e.alts, true)) add(e.c, e.alts[0], 1).alts = e.alts; });
    pool().forEach(function (r) {
      var mine = {};
      idx(r).units.forEach(function (u) {
        if (!u.d) return;
        u.d.s.split(" ").forEach(function (run) {
          if (!run || LATIN.test(run)) return;
          var seg = cut(run), i = 0;
          while (i < seg.length) {
            var j = i; while (j < seg.length && seg[j].e && !seg[j].e.place) j++;
            for (var a = i; a < j; a++) for (var b = a + 1; b <= Math.min(j, a + 3); b++) mine[seg.slice(a, b).map(function (s) { return s.t; }).join("")] = 1;      // 濃厚［雞白湯］［拉麵］→ 雞白湯、拉麵、雞白湯拉麵
            i = j + 1;
          }
        });
        var cn = cleanDish(u.o), ck = key(cn); if (ck.length >= 2 && cn.length <= 16) (D[ck] || (D[ck] = { label: cn, k: ck, n: 0, alts: [ck], raw: true })).n++;
      });
      Object.keys(mine).forEach(function (k) { add(k, k, 1); });
    });
    CAND = Object.keys(M).map(function (k) { return M[k]; });
    Object.keys(D).forEach(function (k) { if (!M[k]) CAND.push(D[k]); });
  }
  // rows＝目前條件（目的地、星等、預算）下的店；數字是選了之後真的會列出的家數
  FS.suggest = function (text, rows, max) {
    var k = key(text); if (!k) return [];
    if (!CAND) buildCand();
    var c = CAND.filter(function (x) { return x.alts.some(function (a) { return a.indexOf(k) >= 0; }); });
    var pos = function (x) { return x.k === k ? 0 : x.k.indexOf(k) === 0 ? 1 : x.k.indexOf(k) > 0 ? 2 : 1; };
    c.sort(function (a, b) { return (a.raw ? 1 : 0) - (b.raw ? 1 : 0) || pos(a) - pos(b) || b.n - a.n; });
    var out = [], take = max || 8;
    for (var i = 0; i < c.length && i < 24 && out.length < take; i++) { var n = FS.count(c[i].label, rows); if (n) out.push({ label: c[i].label, n: n }); }
    return out;
  };
  FS.warm = function () { if (!CAND) buildCand(); };      // 先建好建議清單，第一次打字才不會頓
  FS.count = function (q, rows) { var Q = FS.parse(q), n = 0; rows.forEach(function (r) { var m = FS.match(r, Q); if (m && m.lv) n++; }); return n; };
  FS.known = function (w) { var e = DICT[key(w)]; return !!e && !e.place; };
  FS.words = function () { return Object.keys(DICT).filter(function (w) { return !DICT[w].place && w.length >= 2 && !LATIN.test(w); }).sort(function (a, b) { return b.length - a.length; }); };
  FS.coreCount = function (w) { return df([key(w)], true); };
})();
