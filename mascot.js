/* 網站小助手（平面主站）：右下角的角色，跟著操作做動作、講一句話；也會在地圖上走路。
   角色的名字、圖檔、台詞在 mascot-skin.js（window.MASCOT），這裡只有動作，不寫死是誰。
   貼圖當「寶物」：抽籤、走日記路線等時機掉落，收進圖鑑（紀錄只存在瀏覽器的 localStorage）。
   index.html 只在幾個地方呼叫 window.Mascot.*（openCard、setMode、renderDiary、抽籤），不改原本邏輯。 */
(function () {
  "use strict";
  var MC = window.MASCOT;
  if (!MC) return;      // 設定檔沒載到：不放角色，網站其他功能照常
  var BASE = window.MASCOT_BASE || "";      // 子資料夾的頁面（小店）設成 "../"
  var NAME = MC.name, DIR = BASE + MC.dir, TURN_DIR = BASE + MC.turn, S = MC.stickers;
  var TIPS = [
    "點清單上的店，我幫你看評價！",
    "按「📍 附近・現在有開」，找你附近還開著的好店",
    "不知道吃什麼？按「🎲 今天吃什麼」我幫你抽",
    "上面切到「國外旅遊」「台灣旅遊」，看我們的旅行日記",
    "「搜尋助手」可以幫你排行程、找餐廳和景點"
  ];
  var HIDE_KEY = "mascot_hidden_v1";

  // 跟網站資料有關的小知識（點角色時和 TIPS 輪流講）；第一次點才算，避免拖慢開站
  var FACTS = null;
  // 地圖目前畫面裡的店（美食地圖模式才有）：最多的分類、4.5★ 店、現在有開的好店
  function areaFacts() {
    var C = window.MascotCtx, V = C && C.view && C.view(), out = [];
    if (!V || V.length < 3 || V.length > 500) return out;      // 縮太遠（整個台灣／全世界）不講「這附近」
    var cat = {};
    var place = {};      // 分類名稱是地名的（例如「花蓮」「台南美食」）不算料理種類
    V.forEach(function (r) { place[r.region] = place[r.area] = 1; });
    V.forEach(function (r) { var c = r.category; if (c && !place[c] && !/旅遊|美食|夜市|旅行|小吃$/.test(c)) cat[c] = (cat[c] || 0) + 1; });
    var ck = Object.keys(cat).sort(function (a, b) { return cat[b] - cat[a]; })[0];
    out.push("這個畫面裡有 " + V.length + " 家店" + (ck && cat[ck] >= 2 ? "，最多的是「" + ck + "」（" + cat[ck] + " 家）" : ""));
    var top = V.filter(function (r) { return !r.low && C.score(r) >= 4.5; }).sort(function (a, b) { return C.score(b) - C.score(a); });
    if (top.length) out.push("這附近 4.5★ 以上有 " + top.length + " 家，最高分是「" + top[0].name + "」");
    var op = V.filter(function (r) { return !r.low && C.score(r) >= 4 && C.open(r).open === true; }).sort(function (a, b) { return C.score(b) - C.score(a); });
    if (op.length) out.push("畫面裡現在有開的 4★ 以上：「" + op[0].name + "」" + (op.length > 1 ? "等 " + op.length + " 家" : ""));
    return out;
  }
  function facts() {
    var R = window.RESTAURANTS || [], out = [];
    if (!FACTS) {
      FACTS = [];
      var C = window.MascotCtx, sc = function (r) { return C && C.score ? C.score(r) : (r.rating || 0); };
      var top = R.filter(function (r) { return sc(r) >= 4.5; }).length;
      if (R.length) FACTS.push("這裡記錄了 " + R.length.toLocaleString() + " 家店，其中 " + top + " 家是 4.5★ 以上的神店！");
      var best = null;
      R.forEach(function (r) { var n = (r.visits || []).length; if (!r.low && !r.closed && n > 1 && (!best || n > best.n)) best = { r: r, n: n }; });
      if (best) FACTS.push("回訪最多次的是「" + best.r.name + "」：去了 " + best.n + " 次！");
      var g = {};
      R.forEach(function (r) { if (r.group && !/旅遊$/.test(r.group)) g[r.group] = (g[r.group] || 0) + 1; });
      var gk = Object.keys(g).sort(function (a, b) { return g[b] - g[a]; });
      if (gk.length > 1) FACTS.push("記錄最多的是「" + gk[0] + "」（" + g[gk[0]] + " 家），第二名是「" + gk[1] + "」（" + g[gk[1]] + " 家）");
    }
    out = areaFacts().concat(FACTS);
    var D = window.DIARY;
    if (D && D.trips) out.push("旅遊日記有 " + D.trips.length + " 趟旅行、" + (D.spots || []).length.toLocaleString() + " 個景點，切到上面的「國外旅遊／台灣旅遊」看看～");
    var good = R.filter(function (r) { return (r.rating || 0) >= 4.5 && !r.closed && !r.low; });
    if (good.length) { var x = good[Math.floor(Math.random() * good.length)]; out.push("彩蛋推薦：「" + x.name + "」" + x.rating + "★" + (x.category ? "（" + x.category + "）" : "") + "，搜尋框打店名就找得到"); }
    return out;
  }

  function xmas() { var d = new Date(); return d.getMonth() === 11 && d.getDate() >= 20; }
  // 季節造型：聖誕週＝聖誕造型；12～2 月＝冬天造型；其他＝平常
  function night() { var h = new Date().getHours(); return h >= 23 || h < 6; }
  function base() { var m = new Date().getMonth(); return xmas() ? "xmas" : night() ? "sleep" : (m === 11 || m <= 1) ? "winter" : "front"; }
  // 節日問候（開站第一句）；農曆新年日期逐年寫死
  var CNY = { 2027: "02-06", 2028: "01-26", 2029: "02-13", 2030: "02-03", 2031: "01-23" };
  function greet() {
    var d = new Date(), md = ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    if (xmas()) return "聖誕快樂！";
    if (night()) return "夜深了…（打哈欠）宵夜要節制喔。";
    if (md <= "01-03") return "新年快樂！今年也一起吃好吃的！";
    var c = CNY[d.getFullYear()];
    if (c) { var cd = new Date(d.getFullYear() + "-" + c + "T00:00:00"), diff = (d - cd) / 864e5; if (diff >= -1 && diff < 5) return "新春快樂！過年吃好料～"; }
    return "";
  }

  // 大洲造型：依旅行的國家（多國取第一個認得的），認不出來就用標題
  var CONT = [
    [/日本|沖繩|北海道|東京|京都|大阪|九州|奈良/, "japan"],
    [/阿聯酋|杜拜/, "desert"],
    [/肯亞|坦尚尼亞|模里西斯|非洲/, "safari"],
    [/美國|加拿大|美東|美西|美加/, "boss"],
    [/秘魯|智利|阿根廷|巴西|玻利維亞|南美/, "mountain"],
    [/英國|蘇格蘭|法國|德國|義大利|瑞士|奧地利|捷克|匈牙利|斯洛|西班牙|比利時|荷蘭|歐洲/, "europe"],
    [/韓國|濟州|首爾|釜山|香港|澳門|新加坡|泰國|曼谷|清邁|柬埔寨|馬爾地夫/, "lying"]
  ];
  function contOf(t) {
    var txt = [t.country, t.title].join(" ");
    var best = null, pos = 1e9;
    CONT.forEach(function (c) { var m = txt.match(c[0]); if (m && m.index < pos) { pos = m.index; best = c[1]; } });
    return best;
  }

  var root, img, bub, txt, cur = "", hideT = null, tipI = 0, lastTrip = null;

  function css() {
    var st = document.createElement("style");
    st.textContent =
      "#mascot{position:fixed;right:12px;bottom:26px;z-index:900;display:flex;align-items:flex-end;gap:6px;pointer-events:none;font-family:inherit}" +
      "#mascot .mm-img{width:64px;height:64px;object-fit:contain;cursor:pointer;pointer-events:auto;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25));transition:transform .3s}" +
      "#mascot .mm-img:hover{transform:translateY(-3px)}#mascot .mm-img{transform-origin:50% 92%}#mascot.hop .mm-img{animation:mmHop .6s cubic-bezier(.28,.84,.42,1) 2}" +
      "#mascot .mm-book{display:block;margin-top:5px;border:0;background:none;padding:2px 0;font:inherit;font-size:12px;font-weight:700;color:#b5460f;cursor:pointer}#mascot a.mm-shop{width:max-content;margin-top:3px;text-decoration:none}#mascot a.mm-shop:hover{text-decoration:underline}" +
      ".mm-got{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:2600;display:flex;align-items:center;gap:12px;width:max-content;max-width:calc(100vw - 24px);box-sizing:border-box;padding:10px 34px 10px 12px;border-radius:16px;background:#fff;color:#333;border:2px solid #f5b942;box-shadow:0 6px 24px rgba(0,0,0,.28);font-family:inherit}" +
      ".mm-got img{width:84px;height:84px;object-fit:contain;position:relative;z-index:1}.mm-got small,.mm-got b{display:block}.mm-got small{color:#8a5a00;font-size:12px;font-weight:700}.mm-got b{font-size:17px;margin:2px 0 6px}" +
      ".mm-got div button{font:inherit;font-size:13px;min-height:34px;padding:4px 14px;border-radius:999px;border:1px solid #ddd;background:#fff;color:#333;cursor:pointer}.mm-got .mm-x{position:absolute;top:4px;right:6px;border:0;background:none;color:#777;font-size:20px;line-height:1;padding:6px;cursor:pointer}" +
      ".mm-dex{width:min(680px,calc(100vw - 24px));max-height:min(86vh,760px);box-sizing:border-box;padding:0 18px 18px;border:0;border-radius:18px;background:#fffaf3;color:#333;font-family:inherit;box-shadow:0 12px 48px rgba(0,0,0,.4)}.mm-dex::backdrop{background:rgba(0,0,0,.45)}" +
      ".mm-dh{position:sticky;top:0;z-index:1;display:flex;justify-content:space-between;align-items:center;background:#fffaf3;padding:12px 0 6px;font-size:18px}.mm-dh button{font:inherit;font-size:24px;line-height:1;width:40px;height:40px;border:0;background:none;color:inherit;cursor:pointer}" +
      ".mm-dex p{margin:0 0 12px;font-size:13px;color:#666}.mm-dex ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:10px}" +
      ".mm-dex li{background:#fff;border:1px solid #eadfce;border-radius:14px;padding:10px;text-align:center;font-size:12px;line-height:1.45}.mm-dex li img{width:88px;height:88px;object-fit:contain;display:block;margin:0 auto 6px}.mm-dex li b{display:block;font-size:14px}.mm-dex li span{color:#666}" +
      ".mm-dex li.no{background:#f6efe5;border-style:dashed}.mm-dex li.no img{filter:brightness(0);opacity:.2}.mm-dex li.no b{color:#777}" +
      "#mascot.shake .mm-img{animation:mmShake .15s linear 4}" +
      "@keyframes mmShake{0%,100%{transform:rotate(0)}25%{transform:rotate(-12deg)}75%{transform:rotate(12deg)}}" +
      "#mascot .mm-bub{pointer-events:auto;position:relative;max-width:220px;background:#fff;color:#333;border:1px solid #ddd;border-radius:12px;padding:7px 24px 7px 10px;font-size:13px;line-height:1.45;box-shadow:0 2px 8px rgba(0,0,0,.15);margin-bottom:30px;transition:opacity .25s}" +
      "#mascot .mm-bub[hidden]{display:block;opacity:0;visibility:hidden}" +
      "#mascot .mm-name{display:block;font-size:11px;color:#999}" +
      "#mascot .mm-x{position:absolute;top:2px;right:4px;border:0;background:none;color:#999;font-size:15px;cursor:pointer;padding:0 3px;line-height:1}" +
      "#mascot-back{position:fixed;right:12px;bottom:26px;z-index:900;width:30px;height:30px;border-radius:50%;border:1px solid #ccc;background:#fff;font-size:15px;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.2);padding:0}" +
      "@media (max-width:760px){#mascot{right:8px;bottom:18px}#mascot .mm-img{width:52px;height:52px}#mascot .mm-bub{max-width:170px;font-size:12px;margin-bottom:24px}#mascot .mm-book{box-sizing:border-box;min-height:34px;margin-top:0;padding:7px 0}#mascot a.mm-shop{margin-top:0}#mascot-back{right:8px;bottom:18px}" +
      "#mascot{transition:opacity .25s,transform .25s;transform-origin:right bottom}#mascot.mm-dim{opacity:.3;transform:scale(.6)}#mascot.mm-dim .mm-bub{visibility:hidden}}" +
      ".mm-walker{background:none;border:0}.mm-walker .mm-in{position:absolute;inset:0;transform-origin:50% 92%}" +
      ".mm-walker .mm-in img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;filter:drop-shadow(0 2px 2px rgba(0,0,0,.3))}.mm-walker .mm-in img.on{opacity:1}" +
      ".mm-walker .mm-lift{position:absolute;inset:0;transition:transform .32s cubic-bezier(.3,1.6,.5,1)}.mm-walker.up .mm-lift{transform:translateY(calc(var(--up) * -1))}" +
      ".mm-walker .mm-sh{position:absolute;left:14%;right:14%;bottom:1px;height:9px;border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,.4),transparent 70%)}" +
      ".mm-walker .mm-say{position:absolute;left:50%;bottom:calc(100% + 8px + var(--up,0px));transform:translateX(-50%);white-space:nowrap;background:#fff;color:#333;border:1px solid #ddd;border-radius:12px;padding:5px 11px;font:700 13px/1.4 inherit;font-family:inherit;box-shadow:0 2px 8px rgba(0,0,0,.2);opacity:0;transition:opacity .2s}" +
      ".mm-walker.talk .mm-say{opacity:1}" +
      ".mm-walker.follow .mm-say{top:calc(100% + 1px);bottom:auto;white-space:normal;width:max-content;max-width:190px;padding:5px 9px;font-weight:400;font-size:12.5px}" +
      ".mm-walker.tour .mm-say{top:calc(100% + 1px);bottom:auto;white-space:normal;width:max-content;max-width:200px;padding:7px 10px;font-weight:400;font-size:12.5px}" +
      ".mm-walker.tour .mm-say b,.mm-walker.tour .mm-say span{display:block}.mm-walker.tour .mm-say b{font-size:13px}.mm-walker.tour .mm-say img{display:block;width:100%;max-width:180px;height:84px;object-fit:cover;border-radius:8px;margin:4px 0}" +
      "@media (max-width:820px){.mm-walker.tour .mm-say{max-width:176px;font-size:12px;padding:5px 9px}.mm-walker.tour .mm-say img{display:none}}" +
      ".mm-walker.paused .mm-in{animation-play-state:paused!important}" +
      ".mm-walker.walking .mm-in{animation:mmWad .5s ease-in-out infinite}.mm-walker.hop .mm-in{animation:mmHop .75s cubic-bezier(.28,.84,.42,1) .25s infinite}" +
      ".mm-walker.walking.run .mm-in{animation-duration:.26s}" +
      ".mm-fbar{position:absolute;left:8px;bottom:20px;z-index:800;display:flex;gap:4px}.mm-fbar button{font:inherit;font-size:12px;font-weight:700;min-height:32px;padding:3px 11px;border-radius:999px;border:1px solid #ddd;background:#fff;color:#b5460f;box-shadow:0 1px 4px rgba(0,0,0,.2);cursor:pointer}.mm-fbar .mm-fb-x{color:#777;font-size:16px;padding:3px 10px}" +
      "@keyframes mmWad{0%,100%{transform:rotate(-5deg) scale(1.03,.96)}25%,75%{transform:translateY(-5%) scale(.985,1.02)}50%{transform:rotate(5deg) scale(1.03,.96)}}" +
      "@keyframes mmHop{0%,100%{transform:scale(1.06,.92)}45%{transform:translateY(-22%) scale(.97,1.04)}}" +
      "@media (prefers-reduced-motion:reduce){.mm-walker .mm-in{animation:none!important}#mascot.shake .mm-img,#mascot.hop .mm-img{animation:none}.mm-walker .mm-lift{transition:none}#mascot .mm-img{transition:none}}";
    if (MC.css) st.textContent += MC.css;
    document.head.appendChild(st);
  }

  // 右下角的角色：換圖（載好才換，避免閃一下）
  var face = "";
  function look(u) {
    if (u === face) return;
    face = u;
    var i = new Image();
    i.onload = function () { if (face === u) img.src = u; };
    i.src = u;
  }
  // 心情用動作表示：難吃／維修＝搖頭，轉身＝背面，其他＝跳一下
  function setImg(k) {
    cur = S[k] ? k : base();
    look(MC.faces && cur !== "front" ? DIR + S[cur][0] : TURN_DIR + (cur === "back" ? "back" : "front") + ".webp");
    var c = cur === "bad" || cur === "repair" || cur === "draw" ? "shake" : cur === "back" || cur === "sleep" ? "" : "hop";
    root.classList.remove("shake", "hop"); void root.offsetWidth;
    if (c) root.classList.add(c);
  }
  var lastSay = null;
  function say(k, text, ms) {
    if (!root) return;
    lastSay = { a: [k, text, ms], t: Date.now() };
    if (W && W.kind === "follow") {      // 跟班在地圖上：話講在跟班腳下（還沒出場就先記著）
      if (!W.k) { W.pend = [k, text, ms]; return; }
      var f = W, line = text || (S[k] || S[base()])[2];
      f.k.say.textContent = line; f.k.el.classList.add("talk");
      clearTimeout(f.sayT); f.sayT = setTimeout(function () { if (f.k) f.k.el.classList.remove("talk"); }, ms || 4500);
      return;
    }
    setImg(k);
    txt.innerHTML = "";
    var nm = document.createElement("span"); nm.className = "mm-name"; nm.textContent = NAME;
    txt.appendChild(nm); txt.appendChild(document.createTextNode(text || S[cur][2]));
    var bk = document.createElement("button"); bk.type = "button"; bk.className = "mm-book"; bk.textContent = "📖 寶物圖鑑 " + total() + "／" + KEYS.length;
    bk.addEventListener("click", book); txt.appendChild(bk);
    if (MC.shop) {
      var sp = document.createElement("a"); sp.className = "mm-book mm-shop"; sp.href = BASE + MC.shop; sp.textContent = "🏠 來我的小店玩";
      sp.addEventListener("click", function () { if (window.MascotCtx && MascotCtx.track) MascotCtx.track("mascot_shop_open"); });
      txt.appendChild(sp);
    }
    bub.hidden = false;
    clearTimeout(hideT);
    hideT = setTimeout(function () { bub.hidden = true; }, ms || 4500);
  }

  function hide() {
    try { localStorage.setItem(HIDE_KEY, "1"); } catch (e) {}
    say("back", S.back[2], 1400);
    setTimeout(function () { root.style.display = "none"; back().style.display = ""; }, 1300);
  }
  function show() {
    try { localStorage.removeItem(HIDE_KEY); } catch (e) {}
    back().style.display = "none"; root.style.display = "";
    say(base(), "我回來了！" + TIPS[0]);
    setTimeout(function () { collect("back"); }, 900);
  }
  var backBtn = null;
  function back() {
    if (!backBtn) {
      backBtn = document.createElement("button");
      backBtn.id = "mascot-back"; backBtn.type = "button"; backBtn.textContent = MC.icon;
      backBtn.title = "叫" + NAME + "出來"; backBtn.setAttribute("aria-label", "叫" + NAME + "出來");
      backBtn.style.display = "none";
      backBtn.addEventListener("click", show);
      document.body.appendChild(backBtn);
    }
    return backBtn;
  }

  function build() {
    css();
    if (window.MASCOT_BOOK_ONLY) return;      // 小店：只要圖鑑，不放右下角的角色
    root = document.createElement("div"); root.id = "mascot"; root.setAttribute("role", "complementary");
    bub = document.createElement("div"); bub.className = "mm-bub"; bub.hidden = true;
    txt = document.createElement("div"); txt.setAttribute("aria-live", "polite");
    var x = document.createElement("button"); x.type = "button"; x.className = "mm-x"; x.textContent = "×";
    x.title = "收起" + NAME; x.setAttribute("aria-label", "收起" + NAME);
    x.addEventListener("click", hide);
    bub.appendChild(txt); bub.appendChild(x);
    img = document.createElement("img"); img.className = "mm-img"; img.decoding = "async";
    img.setAttribute("role", "button"); img.tabIndex = 0; img.alt = NAME; img.draggable = false;
    root.setAttribute("aria-label", NAME + "小助手");
    function tip() {
      var F = facts(), line = tipI % 2 ? F[Math.floor(tipI / 2) % F.length] : TIPS[Math.floor(tipI / 2) % TIPS.length];
      line = line || TIPS[0];
      if (line.charAt(0) === "") { say("treasure", line.slice(1), 6500); collect("treasure"); } else say(cur || base(), line, 6500);
      tipI++;
    }
    img.addEventListener("click", tip);
    img.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tip(); } });
    root.appendChild(bub); root.appendChild(img);
    document.body.appendChild(root);
    // 手機：捲動時縮小＋半透明，停下 1.2 秒後恢復（清單在面板內捲動，所以用 capture 監聽所有捲動）
    var dimT = 0;
    document.addEventListener("scroll", function () {
      if (window.innerWidth > 760) return;
      root.classList.add("mm-dim");
      clearTimeout(dimT);
      dimT = setTimeout(function () { root.classList.remove("mm-dim"); }, 1200);
    }, { capture: true, passive: true });
    var hidden = false;
    try { hidden = localStorage.getItem(HIDE_KEY) === "1"; } catch (e) {}
    if (hidden) { setImg(base()); root.style.display = "none"; back().style.display = ""; }
    else {
      say(base(), greet() + TIPS[0], 5000); tipI = 1;
      setTimeout(function () { if (night()) collect("sleep"); if (xmas()) collect("xmas"); }, 6000);
    }
  }

  // ---- 寶物：去背貼圖當收集品 ----
  // 怎麼拿到（圖鑑裡還沒拿到的只顯示黑影＋這句提示）
  var HINT = MC.hints;
  var KEYS = Object.keys(HINT), BAG_KEY = "mascot_stickers_v1", bag = null, queue = [], showing = false;
  function load() {
    if (bag) return bag;
    try { bag = JSON.parse(localStorage.getItem(BAG_KEY)); } catch (e) {}
    if (!bag || typeof bag !== "object") bag = {};
    if (!bag.got || typeof bag.got !== "object") bag.got = {};
    if (!Array.isArray(bag.top)) bag.top = [];
    bag.draws = Number(bag.draws) || 0;
    return bag;
  }
  function save() { try { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); } catch (e) {} }
  function total() { var g = load().got; return KEYS.filter(function (k) { return g[k]; }).length; }
  function collect(k) {
    if (!root || root.style.display === "none" || !HINT[k] || load().got[k]) return;
    bag.got[k] = new Date().toISOString().slice(0, 10); save();
    queue.push([k, total()]);
    if (fb && fb.parentNode) fbar(true);      // 地圖左下角的圖鑑數字跟著更新
    if (window.MascotCtx && MascotCtx.track) MascotCtx.track("mascot_sticker", { sticker: k, total: total() });
    if (!showing) drop();
  }
  function reach(name, score, low) {      // 走到一家店
    collect("front");
    if (typeof score !== "number" || !score) { if (low) collect("bad"); return; }
    if (score < 3.5) collect("bad");
    else if (score < 4.5) collect("notbad");
    else {
      if (load().top.length < 3 && bag.top.indexOf(name) < 0) { bag.top.push(name); save(); }
      collect("verygood");
      if (bag.top.length >= 3) collect("excellent");
    }
  }
  // 寶物從角色腳下跳出來，落到畫面下方的卡片
  function drop() {
    var q = queue.shift(); showing = !!q;
    if (!q) return;
    var k = q[0], d = document.createElement("div"); d.className = "mm-got"; d.setAttribute("role", "status");
    d.innerHTML = '<img alt=""><div><small></small><b></b><button type="button">看圖鑑</button></div><button type="button" class="mm-x" aria-label="關閉">×</button>';
    var im = d.querySelector("img"), from = (W && W.marker ? W.marker.getElement().querySelector(".mm-in") : img).getBoundingClientRect(), t = 0;
    d.querySelector("small").textContent = "獲得寶物　" + q[1] + "／" + KEYS.length;
    d.querySelector("b").textContent = S[k][1] + "！";
    function end() { clearTimeout(t); if (!d.parentNode) return; d.remove(); setTimeout(drop, 250); }
    d.querySelector("div button").addEventListener("click", function () { queue = []; end(); book(); });
    d.querySelector(".mm-x").addEventListener("click", end);
    im.onload = im.onerror = function () {
      im.onload = im.onerror = null;
      document.body.appendChild(d);
      if (im.animate && !reduced()) {
        var to = im.getBoundingClientRect(), x = from.left + from.width / 2 - to.left - to.width / 2, y = from.top + from.height / 2 - to.top - to.height / 2;
        im.animate([
          { transform: "translate(" + x + "px," + y + "px) scale(.2)", opacity: 0 },
          { transform: "translate(" + x * 0.9 + "px," + (y - 70) + "px) scale(1) rotate(-12deg)", opacity: 1, offset: 0.35, easing: "ease-in" },
          { transform: "translate(0,0) scale(1.12) rotate(6deg)", offset: 0.85 }, { transform: "none" }
        ], { duration: 1100, easing: "ease-out" });
      }
      t = setTimeout(end, queue.length ? 3600 : 5500);
    };
    im.src = DIR + S[k][0];
  }
  // 圖鑑
  function book() {
    var d = document.createElement("dialog"), g = load().got, n = total();
    d.className = "mm-dex"; d.setAttribute("aria-label", NAME + "寶物圖鑑");
    if (!d.showModal) return;
    d.innerHTML = '<div class="mm-dh"><b>' + NAME + '寶物圖鑑 ' + n + "／" + KEYS.length + '</b><button type="button" aria-label="關閉圖鑑">×</button></div><p>' +
      (n === KEYS.length ? MC.done : "抽籤、跟" + NAME + "走日記路線，就會撿到寶物。") + " 紀錄只存在這台裝置的瀏覽器。</p><ul></ul>";
    var ul = d.querySelector("ul");
    KEYS.forEach(function (k) {
      var li = document.createElement("li"), i = document.createElement("img"), b = document.createElement("b"), s = document.createElement("span");
      if (!g[k]) li.className = "no";
      i.loading = "lazy"; i.alt = g[k] ? S[k][1] : "還沒拿到"; i.src = DIR + S[k][0]; i.draggable = false;
      b.textContent = g[k] ? S[k][1] : "？？？"; s.textContent = g[k] ? S[k][2] : HINT[k];
      li.appendChild(i); li.appendChild(b); li.appendChild(s); ul.appendChild(li);
    });
    d.addEventListener("click", function (e) { if (e.target === d || e.target.closest(".mm-dh button")) d.close(); });
    d.addEventListener("close", function () { d.remove(); });
    document.body.appendChild(d); d.showModal();
    if (window.MascotCtx && MascotCtx.track) MascotCtx.track("mascot_book", { total: n });
  }

  // ---- 角色在地圖上走路（抽籤帶路用；之後日記路線也可以用同一套）----
  // 八方向照片：0 正面（朝下走）、1 前右、2 右、3 後右、4 背面（朝上走）、5 後左、6 左、7 前左
  var TURN = ["front", "front_right", "right", "back_right", "back", "back_left", "left", "front_left"], turnReady = null, W = null;
  function reduced() { return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function loadTurn() {      // 第一次要走路才載入（約 220 KB）
    if (!turnReady) turnReady = Promise.all(TURN.map(function (v) {
      return new Promise(function (ok, no) { var i = new Image(); i.onload = ok; i.onerror = no; i.src = TURN_DIR + v + ".webp"; });
    })).catch(function (e) { turnReady = null; throw e; });
    return turnReady;
  }
  function grade(r, score) {
    if (r.closed && S.cry) return "cry";
    if (r.low || !score) return "peek";
    return score >= 4.5 ? "excellent" : score >= 4.0 ? "verygood" : score >= 3.5 ? "notbad" : score < 3.0 ? "bad" : "peek";
  }
  var lastFollow = null;      // 跟班角色剛被收掉的位置：抽籤帶路就從這裡出發，不用跑回右下角
  function stopWalk() {      // 收掉地圖上的角色，右下角的回來（同一時間只會有一隻）
    var w = W; W = null;
    if (!w) return;
    if (w.kind === "follow" && w.marker) lastFollow = { ll: w.marker.getLatLng(), t: Date.now() };
    if (w.kind === "follow") fbar(false);
    cancelAnimationFrame(w.raf); clearTimeout(w.timer);
    if (w.onClose) w.map.off("popupclose", w.onClose);
    if (w.marker) w.marker.remove();
    if (root) root.style.visibility = "";
    if (w.closed) w.closed();
  }
  var PIN = 37;      // 大頭針的高度：角色站在針頂
  function size() { return window.innerWidth <= 820 ? 56 : 74; }
  // 在地圖上放一隻會走路的角色：走路時腳踩座標，到了就跳到標記上面（perch）
  function makeWalker(map, at, sz, dx) {      // dx＝{x,y}：往右／往下站開幾 px（跟班站在標記旁邊、腳踩標記底，不擋食評泡泡）
    var mk = L.marker(at, {
      keyboard: false, zIndexOffset: 5000, title: "", icon: L.divIcon({
        className: "mm-walker", iconSize: [sz, sz], iconAnchor: [sz / 2 - (dx ? dx.x : 0), Math.round(sz * 0.93) - (dx ? dx.y : 0)],
        html: '<div class="mm-lift"><i class="mm-sh"></i><div class="mm-in">' + TURN.map(function (v) { return '<img alt="" draggable="false" src="' + TURN_DIR + v + '.webp">'; }).join("") +
          '</div></div><span class="mm-say"></span>'
      })
    }).addTo(map);
    var el = mk.getElement(), im = el.querySelectorAll(".mm-in img"), view = -1;
    function on(k) { if (k === view) return; if (view >= 0) im[view].classList.remove("on"); im[k].classList.add("on"); view = k; }
    root.style.visibility = "hidden"; bub.hidden = true;
    return {
      marker: mk, el: el, say: el.querySelector(".mm-say"), face: on,
      perch: function (h) { on(0); el.style.setProperty("--up", h + "px"); el.classList.remove("walking"); el.classList.add("up", "hop"); },
      leave: function () { el.classList.remove("up", "hop"); },
      toward: function (a, b) {      // 依畫面上的方向選照片：往下＝正面、往右＝右側、往上＝背面
        on(Math.round(((Math.atan2(b.x - a.x, b.y - a.y) * 180 / Math.PI + 360) % 360) / 45) % 8);
      }
    };
  }
  // 走到 ll（店的座標），跳到標記上一直跳；到了呼叫 o.arrive()，收掉時呼叫 o.closed()
  function walk(map, ll, o) {
    stopWalk();
    var w = W = { map: map, id: o.shop && o.shop.id, closed: o.closed }, from = lastFollow && Date.now() - lastFollow.t < 20000 ? lastFollow.ll : null;
    lastFollow = null;
    function fail() { if (W === w) { stopWalk(); o.arrive(); } }
    var late = setTimeout(fail, 4000);                 // 照片載太久就不走了，直接開食評
    loadTurn().then(function () { clearTimeout(late); if (W === w) go(); }, function () { clearTimeout(late); fail(); });
    function go() {
      var sz = size(), box = map.getContainer().getBoundingClientRect(), c = img.getBoundingClientRect();
      var end = map.latLngToContainerPoint(ll);
      // 起點：右下角角色站的位置；手機的地圖在上半部，就從地圖右下角走進來
      var sx = Math.min(box.width - sz / 2, Math.max(sz / 2, c.left + c.width / 2 - box.left)), sy = Math.min(box.height - 6, Math.max(sz, c.bottom - box.top));
      var start = L.point(sx, sy);
      if (from) { var fp = map.latLngToContainerPoint(from); if (fp.x > 0 && fp.y > 0 && fp.x < box.width && fp.y < box.height) start = fp; }      // 跟班剛剛站的地方還在畫面裡：從那裡出發
      var d = end.subtract(start);
      var bend = L.point(start.x + d.x * 0.75, start.y + d.y * 0.15);      // 先橫著走、再往上轉，會看到不同角度
      var A = map.containerPointToLatLng(start), B = map.containerPointToLatLng(bend), C = map.containerPointToLatLng(end);
      var dur = Math.max(1800, Math.min(3800, start.distanceTo(end) / 0.17));
      var k = makeWalker(map, A, sz), el = k.el, sayEl = k.say;
      w.marker = k.marker; sayEl.textContent = "跟我來！";
      el.classList.add("walking", "talk");
      var prev = 0, p = 0, skip = false;
      w.marker.on("click", function () { skip = true; });      // 點角色＝加速跑過去
      function at(t) {
        var u = 1 - t;
        return L.latLng(u * u * A.lat + 2 * u * t * B.lat + t * t * C.lat, u * u * A.lng + 2 * u * t * B.lng + t * t * C.lng);
      }
      k.face(6);
      w.raf = requestAnimationFrame(function step(ts) {
        if (W !== w) return;
        p = Math.min(1, p + (prev ? Math.min(80, ts - prev) : 0) / dur * (skip ? 5 : 1)); prev = ts;
        var t = p < 0.5 ? p + p * (1 - 2 * p) * -0.3 : p;
        var a = map.latLngToContainerPoint(at(Math.min(0.98, t))), b = map.latLngToContainerPoint(at(Math.min(1, t + 0.02)));
        w.marker.setLatLng(at(t));
        if (p > 0.3) el.classList.remove("talk");
        if (p < 1) {
          k.toward(a, b);
          w.raf = requestAnimationFrame(step);
          return;
        }
        // 到了：跳上標記、一直跳，掉寶物 → 開食評
        k.perch(PIN);
        if (o.shop) reach(o.shop.name, o.score, o.shop.low);
        sayEl.textContent = o.text || "就是這家！";
        el.classList.add("talk");
        w.timer = setTimeout(function () {
          if (W !== w) return;
          el.classList.remove("talk");
          o.arrive();
          w.onClose = function () { if (W === w) stopWalk(); };      // 關掉泡泡，角色就回右下角
          w.timer = setTimeout(function () { if (W === w) map.on("popupclose", w.onClose); }, 900);
        }, 1300);
      });
    }
  }

  // ---- 跟角色走一遍：沿著 stops（[{lat,lng,title,text,photo,score?,shop?,go}]）一站一站走 ----
  // stop.lift＝標記高度（角色跳上去站的位置）。o：stop(i)、end()、closed()。回傳 {toggle, next, paused}；減少動畫時不走路，直接換站
  function tour(map, stops, o) {
    stopWalk();
    if (!root || !window.L || stops.length < 2) return null;
    var w = W = { map: map, closed: o.closed }, calm = reduced(), i = 0, paused = false, hurry = false, phase = "", left = 0, p = 0, dur = 1, last = 0, k = null;
    function ll(n) { return L.latLng(stops[n].lat, stops[n].lng); }
    function lift(n) { return stops[n].lift || PIN; }
    // 這一段的兩端都要在畫面裡、距離也夠走；不然才移動地圖，避免每一站都縮放
    function camera(a, b) {
      var s = map.getSize(), small = s.x < 500, px = small ? 90 : 130, top = small ? 84 : 120, bot = small ? 130 : 190;
      function ok(q) { return q.x >= px * 0.8 && q.x <= s.x - px * 0.8 && q.y >= top - 10 && q.y <= s.y - bot + 10; }
      var A = map.latLngToContainerPoint(a), B = map.latLngToContainerPoint(b);
      if (ok(A) && ok(B) && (A.distanceTo(B) >= 80 || map.getZoom() >= 16)) return false;
      map.fitBounds(L.latLngBounds([a, b]), { paddingTopLeft: [px, top], paddingBottomRight: [px, bot], maxZoom: 16, animate: !calm });
      return true;
    }
    function talk(t, x, photo) {
      k.say.innerHTML = "";
      var b = document.createElement("b"); b.textContent = t; k.say.appendChild(b);
      if (photo) { var g = document.createElement("img"); g.alt = ""; g.src = photo; g.onerror = function () { g.remove(); }; k.say.appendChild(g); }
      if (x) { var e = document.createElement("span"); e.textContent = x; k.say.appendChild(e); }
    }
    // 到站時角色或對話泡泡超出地圖邊緣，就把地圖挪一點，讓整段話看得到
    function intoView() {
      var m = map.getContainer().getBoundingClientRect(), a = k.el.getBoundingClientRect(), b = k.say.getBoundingClientRect(), g = 8;
      var x0 = Math.min(a.left, b.left) - m.left, x1 = Math.max(a.right, b.right) - m.left, y1 = Math.max(a.bottom, b.bottom) - m.top, y0 = a.top - lift(i) - m.top;
      var dx = x0 < g ? x0 - g : x1 > m.width - g ? x1 - m.width + g : 0;
      var dy = y1 > m.height - 22 ? y1 - m.height + 22 : y0 < 56 ? y0 - 56 : 0;      // 下方留給地圖版權列、上方留給控制列
      if (dx || dy) map.panBy([dx, dy], { animate: !calm });
    }
    function arrive() {
      var s = stops[i];
      phase = "stop"; hurry = false; k.marker.setLatLng(ll(i)); k.perch(lift(i)); k.el.classList.add("talk");
      talk((i + 1) + ". " + s.title, s.text, s.photo);
      left = Math.max(3000, Math.min(6500, 2400 + (s.text || "").length * 75 + (s.photo ? 700 : 0)));
      p = 0;
      o.stop(i);
      intoView();
      if (s.shop) reach(s.title, s.score, s.shop.low);
    }
    function depart() {
      if (i >= stops.length - 1) {
        phase = "end"; collect("front"); talk("走完了！", "今天走了 " + stops.length + " 站，辛苦囉～"); o.end(); return;
      }
      k.leave(); k.toward(map.latLngToContainerPoint(ll(i)), map.latLngToContainerPoint(ll(i + 1)));
      talk("下一站：" + stops[i + 1].title, stops[i + 1].go);
      phase = "cam"; left = camera(ll(i), ll(i + 1)) ? 900 : 350;
    }
    function step(dt) {
      if (phase === "stop") {
        left -= dt;
        if (left <= 0) depart();
      } else if (phase === "cam") {
        left -= dt;
        if (left <= 0) {
          if (calm) { i++; arrive(); return; }
          phase = "leg"; p = 0; k.el.classList.add("walking");
          dur = Math.max(1300, Math.min(3800, map.latLngToContainerPoint(ll(i)).distanceTo(map.latLngToContainerPoint(ll(i + 1))) / 0.14));
        }
      } else if (phase === "leg") {
        p += dt / dur * (hurry ? 5 : 1);
        if (p >= 1) { i++; arrive(); return; }
        var a = ll(i), b = ll(i + 1);
        k.toward(map.latLngToContainerPoint(a), map.latLngToContainerPoint(b));
        var c = map.options.crs, A = c.project(a), B = c.project(b);      // 用投影座標內插，遠距離也會走在畫好的直線上
        k.marker.setLatLng(c.unproject(L.point(A.x + (B.x - A.x) * p, A.y + (B.y - A.y) * p)));
      }
    }
    var ctl = {
      paused: false,
      toggle: function () { paused = ctl.paused = !paused; if (k) k.el.classList.toggle("paused", paused); return paused; },
      next: function () {
        if (W !== w || !k || phase === "end") return;
        if (paused) ctl.toggle();
        if (phase === "stop") depart(); else hurry = true;      // 走到一半再按：加速跑完，不用瞬移
      }
    };
    function go() {
      if (W !== w) return;
      camera(ll(0), ll(1));
      k = makeWalker(map, ll(0), size()); w.marker = k.marker;
      k.el.classList.add("tour");
      k.marker.on("click", function () { ctl.next(); if (o.sync) o.sync(); });
      arrive();
      w.raf = requestAnimationFrame(function tick(ts) {
        if (W !== w) return;
        var dt = last ? Math.min(80, ts - last) : 0; last = ts;
        if (!paused) step(dt);
        w.raf = requestAnimationFrame(tick);
      });
    }
    loadTurn().then(go, function () { if (W === w) stopWalk(); });
    return ctl;
  }

  // ---- 跟班：點開任何標記（店、景點、日記餐廳、行程助手），角色就從現在的位置走過去，站在標記右邊（像寶可夢的跟班）----
  // 抽籤帶路、跟角色走一遍進行中不搶；不發寶物（點一下不算走到）。關掉泡泡角色也留在原地，換模式／換篩選才回右下角。
  function clampIn(p, to, s, g) {      // p 在畫面外：沿著 p→to 的線拉回畫面邊緣
    var t = 0;
    ["x", "y"].forEach(function (a) {
      var v = p[a], e = to[a], lo = g, hi = s[a] - g;
      if (v < lo && e !== v) t = Math.max(t, (lo - v) / (e - v));
      if (v > hi && e !== v) t = Math.max(t, (v - hi) / (v - e));
    });
    t = Math.min(1, t);
    return L.point(p.x + (to.x - p.x) * t, p.y + (to.y - p.y) * t);
  }
  // src＝被點的標記、done＝走到後要做的事（打開小視窗）。回傳 true＝角色會走過去、走到才呼叫 done；false＝不走，呼叫端直接開
  // 跟班在地圖上時右下角那隻是藏起來的：地圖左下角放「📖 寶物圖鑑」和「×（角色回右下角）」
  var fb = null;
  function fbar(on) {
    if (!on) { if (fb) fb.remove(); return; }
    if (!W || !W.map) return;
    if (!fb) {
      fb = document.createElement("div"); fb.className = "mm-fbar";
      fb.innerHTML = '<button type="button" class="mm-fb-book"></button><button type="button" class="mm-fb-x" title="' + NAME + '回右下角" aria-label="' + NAME + '回右下角">×</button>';
      fb.querySelector(".mm-fb-book").addEventListener("click", book);
      fb.querySelector(".mm-fb-x").addEventListener("click", function () {
        stopWalk(); lastFollow = null;
        say(base(), "我回角落囉！點我可以再看寶物圖鑑，點地圖上的店我就跟過去～", 6000);      // 泡泡裡有 📖 按鈕
      });
      if (window.L) { L.DomEvent.disableClickPropagation(fb); L.DomEvent.disableScrollPropagation(fb); }
    }
    fb.querySelector(".mm-fb-book").textContent = "📖 寶物圖鑑 " + total() + "／" + KEYS.length;
    W.map.getContainer().appendChild(fb);
  }
  function follow(map, src, done) {
    if (!root || !src || !src.getLatLng || !window.Mascot.canWalk()) return false;
    if (W && W.kind !== "follow") return false;      // 抽籤帶路、跟角色走一遍進行中不搶
    var ll = src.getLatLng();
    if (!ll || (src.options && src.options.keyboard === false)) return false;
    var io = (src.options && src.options.icon && src.options.icon.options) || {};
    var isz = io.iconSize ? L.point(io.iconSize) : L.point(26, 26), anc = io.iconAnchor ? L.point(io.iconAnchor) : isz.divideBy(2);
    var sz = size(), off = { x: Math.round(isz.x - anc.x + sz * 0.38), y: Math.max(0, Math.round(isz.y - anc.y)) };
    var w0 = W, from = w0 && w0.marker ? w0.marker.getLatLng() : null;
    if (w0 && w0.at && w0.at.equals(ll)) {
      if (!w0.arrived) { w0.hurry = true; w0.done = done; return true; }      // 還在走又點同一個：加速跑過去
      if (w0.k) { w0.k.el.classList.remove("hop"); void w0.k.el.offsetWidth; w0.k.el.classList.add("hop"); }      // 已經站在這裡：跳一下、直接開
      clearTimeout(w0.timer); w0.timer = setTimeout(function () { if (w0.k) w0.k.el.classList.remove("hop"); }, 1700);
      return false;
    }
    if (w0) { cancelAnimationFrame(w0.raf); clearTimeout(w0.timer); clearTimeout(w0.sayT); if (w0.marker) w0.marker.remove(); W = null; }
    var w = W = { map: map, kind: "follow", at: ll, done: done, hurry: false, arrived: false };
    if (lastSay && Date.now() - lastSay.t < 3000) w.pend = lastSay.a;      // 開卡片時剛講的話（分數、有沒有開）改由跟班講
    function finish() { var d = w.done; w.done = null; w.arrived = true; if (d) d(); }
    var late = setTimeout(function () { if (W === w && !w.k) { stopWalk(); finish(); } }, 1500);      // 照片載太久：不等角色，直接開
    loadTurn().then(go, function () { clearTimeout(late); if (W === w) { stopWalk(); finish(); } });
    function go() {
      clearTimeout(late);
      if (W !== w) return;
      var s = map.getSize(), end = map.latLngToContainerPoint(ll), start;
      if (from) start = clampIn(map.latLngToContainerPoint(from), end, s, sz * 0.5);
      else {      // 第一次：從右下角角色站的位置走進地圖
        var box = map.getContainer().getBoundingClientRect(), c = img.getBoundingClientRect();
        start = L.point(Math.min(s.x - sz / 2, Math.max(sz / 2, c.left + c.width / 2 - box.left)), Math.min(s.y - 6, Math.max(sz, c.bottom - box.top)));
        if (!c.width) start = L.point(s.x - sz / 2, s.y - 6);
      }
      var A = map.containerPointToLatLng(start);
      var k = w.k = makeWalker(map, A, sz, off), el = k.el, crs = map.options.crs, PA = crs.project(A), PB = crs.project(ll);
      w.marker = k.marker; el.classList.add("follow", "walking");
      if (w.pend) { say.apply(null, w.pend); w.pend = null; }
      var dist = start.distanceTo(end), p = 0, prev = 0, dur = Math.max(400, Math.min(1000, 350 + dist * 1.2));      // 小視窗要等角色走到：遠的用跑的，最多 1 秒
      if (dist > 350) el.classList.add("run");
      fbar(true);
      k.marker.on("click", function () {
        if (!w.arrived) { w.hurry = true; return; }      // 走到一半點角色＝加速
        var F = facts(); tipI++;
        say(base(), tipI % 2 ? F[Math.floor(tipI / 2) % F.length] || TIPS[0] : TIPS[Math.floor(tipI / 2) % TIPS.length], 5000);
      });
      k.toward(start, end);
      w.raf = requestAnimationFrame(function step(ts) {
        if (W !== w) return;
        p = Math.min(1, p + (prev ? Math.min(80, ts - prev) : 0) / dur * (w.hurry ? 4 : 1)); prev = ts;
        k.marker.setLatLng(crs.unproject(L.point(PA.x + (PB.x - PA.x) * p, PA.y + (PB.y - PA.y) * p)));
        if (p < 1) { w.raf = requestAnimationFrame(step); return; }
        k.face(0); el.classList.remove("walking", "run"); el.classList.add("hop");      // 到了：轉正面、跳兩下，同時打開小視窗
        finish();
        w.timer = setTimeout(function () { if (W === w) el.classList.remove("hop"); }, 1700);
      });
    }
    return true;
  }

  window.Mascot = {
    tour: tour, collect: collect, book: book, follow: follow,
    followAt: function (ll) { return !!(W && W.kind === "follow" && W.arrived && W.at && W.at.equals(ll)); },      // 跟班已經站在這個標記旁
    headroom: function () { return PIN + size() + 8; },      // 角色站在標記上的總高度：食評泡泡要往上讓這麼多
    // 走完日記的一天：t＝旅行、date＝那天、mtn＝山區行程
    tourDone: function (t, date, mtn) {
      collect(t.group === "台灣" ? "peek" : contOf(t) || "");
      if (mtn) collect("mountain");
      var m = String(date || "").slice(5, 7);
      if (m === "01" || m === "02") collect("winter"); else if (m === "12") collect("xmas");
    },
    canWalk: function () { return !!(root && root.style.display !== "none" && !reduced() && !document.hidden && window.L && window.Promise); },
    walk: walk, stopWalk: stopWalk,
    // 打開店卡片：依分數換表情；3.5★ 以下已遮蔽評語的店（low）和沒分數的店不提分數
    shop: function (r, score, prefix) {
      if (!root || !r) return;
      if (W && W.id !== r.id && W.kind !== "follow") stopWalk();      // 改看別家店：帶路的角色收回來（跟班不收）
      var k = grade(r, score);
      var n = (r.visits || []).length, C = window.MascotCtx, st = C && C.open ? C.open(r) : { open: null };
      var os = r.closed ? "" : st.open === true ? "現在有開" + (st.until ? "（到 " + st.until + "）" : "") : st.open === false ? "現在沒開喔" : "";
      if (prefix && !window.Mascot.canWalk()) reach(r.name, score, r.low);      // 減少動畫、不走路時，抽到就算走到
      say(k, (prefix || "") + S[k][2] + (n >= 3 && !r.low ? "（已經回訪 " + n + " 次了！）" : "") + (os ? "｜" + os : ""));
    },
    mode: function (m, g) {
      if (!root) return;
      stopWalk();
      lastTrip = null;
      if (m === "food") say(base(), "美食地圖：" + TIPS[0]);
      else if (m === "plan") say("lying", "告訴我日期和地點，我幫你排行程～");
      else if (m === "diary") say(g === "台灣" ? "peek" : "boss", g === "台灣" ? "一起逛台灣吧！點一趟旅行看日記" : "出國囉！點一趟旅行看日記");
    },
    trip: function (t) {
      if (!t) { lastTrip = null; return; }
      if (!root || t.id === lastTrip) return;
      lastTrip = t.id;
      if (contOf(t) === "desert") setTimeout(function () { collect("desert"); }, 1200);
      if (t.group === "台灣") return;
      var k = contOf(t);
      if (k) say(k, (t.title || "") + "｜" + S[k][2]);
    },
    empty: function () { if (root) { say("empty", MC.empty, 4000); collect("empty"); } },
    loading: function (fail) { if (root) say("repair", fail ? "載入失敗了…重新整理再試一次？" : MC.loading, fail ? 6000 : 3000); },
    drawStart: function () {
      if (!root) return;
      stopWalk();
      if (!reduced()) loadTurn().catch(function () {});      // 抽籤動畫時先載入走路的照片
      say("draw", S.draw[2], 2000);
      load().draws++; save();
      if (bag.draws >= 3) collect("draw");
    },
    say: say,
    stickers: function () { return { got: total(), all: KEYS.length }; }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
