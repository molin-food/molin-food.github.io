/* 姆姆小助手（平面主站）：右下角的倉鼠布偶，跟著操作換表情、講一句話。
   index.html 只在幾個地方呼叫 window.Mumu.*（openCard、setMode、renderDiary、抽籤），不改原本邏輯。
   貼圖與台詞沿用 3D 版 atlas/themes.js 的 MUMU_STICKERS（這裡複製一份，主站不載入 3D 版的檔案）。 */
(function () {
  "use strict";
  var DIR = "assets/mumu/";
  var S = {
    front:     ["mumu_01_front_sticker_256.png",     "探險家姆姆",   "準備出發囉！"],
    lying:     ["mumu_02_lying_sticker_256.png",     "悠閒躺躺姆",   "慢旅步調最舒服，先躺平再逛！"],
    hippo:     ["mumu_03_hippo_sticker_256.png",     "河馬探險姆",   "非洲大草原與野生動物我來了！"],
    arab:      ["mumu_04_arab_sticker_256.png",      "沙漠旅人姆",   "沙漠陽光刺眼，記得防曬！"],
    santa:     ["mumu_05_santa_sticker_256.png",     "冬日節慶姆",   "聖誕快樂！逛街喝熱飲最適合～"],
    darkface:  ["mumu_06_darkface_sticker_256.png",  "眼神死姆姆",   "這家口味跟我不太合拍…參考看看就好"],
    battle:    ["mumu_07_battle_sticker_256.png",    "熱血出發姆",   "抽抽抽——！"],
    arthur:    ["mumu_08_arthur_sticker_256.png",    "亞瑟騎士姆",   "穿梭歐洲古城與文藝復興殿堂！"],
    ninja:     ["mumu_09_ninja_sticker_256.png",     "和風忍者姆",   "潛行日本巷弄與古剎神社中～"],
    scarf:     ["mumu_10_scarf_sticker_256.png",     "圍巾保暖姆",   "冷風警報，圍巾圍緊一點！"],
    notbad:    ["mumu_11_notbad_sticker_256.png",    "覺得不錯姆",   "水準在線！這家可以收進口袋名單"],
    verygood:  ["mumu_12_verygood_sticker_256.png",  "覺得很好姆",   "大推！吃完很滿意！"],
    excellent: ["mumu_13_excellent_sticker_256.png", "覺得優秀姆",   "滿分級神店！一定要再回訪！"],
    warrior:   ["mumu_14_warrior_sticker_256.png",   "安地斯戰士姆", "翻山越嶺也要看這片世界級奇景！"],
    peek:      ["mumu_15_peek_sticker_256.png",      "偷看探頭姆",   "巷口好像飄來熟悉的香味…"],
    boss:      ["mumu_16_boss_sticker_256.png",      "墨鏡大爺姆",   "今天氣場全開，直接進場享受！"],
    repair:    ["mumu_17_repair_sticker_256.png",    "維修工程姆",   "敲敲打打…馬上就好！"],
    back:      ["mumu_18_back_sticker_256.png",      "轉身掰掰姆",   "我先去休息囉，想我再按右下角的 🐹"],
    sleep:     ["mumu_19_sleep_sticker_256.png",     "眼罩睡覺姆",   "夜深了…呼嚕呼嚕"],
    egg:       ["mumu_20_egg_sticker_256.png",       "抱蛋發呆姆",   "咦？什麼都沒找到…"],
    eggfront:  ["mumu_21_eggfront_sticker_256.png",  "彩蛋姆姆",     "撿到一顆彩蛋！"]
  };
  var TIPS = [
    "點清單上的店，我幫你看評價！",
    "按「📍 附近・現在有開」，找你附近還開著的好店",
    "不知道吃什麼？按「🎲 今天吃什麼」我幫你抽",
    "上面切到「國外旅遊」「台灣旅遊」，看我們的旅行日記",
    "「搜尋助手」可以幫你排行程、找餐廳和景點"
  ];
  var HIDE_KEY = "mumu_hidden_v1";

  // 跟網站資料有關的小知識（點姆姆時和 TIPS 輪流講）；第一次點才算，避免拖慢開站
  var FACTS = null;
  // 地圖目前畫面裡的店（美食地圖模式才有）：最多的分類、4.5★ 店、現在有開的好店
  function areaFacts() {
    var C = window.MumuCtx, V = C && C.view && C.view(), out = [];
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
      var C = window.MumuCtx, sc = function (r) { return C && C.score ? C.score(r) : (r.rating || 0); };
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
  // 季節造型：聖誕週＝聖誕姆；12～2 月＝圍巾姆；其他＝探險家
  function night() { var h = new Date().getHours(); return h >= 23 || h < 6; }
  function base() { var m = new Date().getMonth(); return xmas() ? "santa" : night() ? "sleep" : (m === 11 || m <= 1) ? "scarf" : "front"; }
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
    [/日本|沖繩|北海道|東京|京都|大阪|九州|奈良/, "ninja"],
    [/阿聯酋|杜拜/, "arab"],
    [/肯亞|坦尚尼亞|模里西斯|非洲/, "hippo"],
    [/美國|加拿大|美東|美西|美加/, "boss"],
    [/秘魯|智利|阿根廷|巴西|玻利維亞|南美/, "warrior"],
    [/英國|蘇格蘭|法國|德國|義大利|瑞士|奧地利|捷克|匈牙利|斯洛|西班牙|比利時|荷蘭|歐洲/, "arthur"],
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
      "#mumu{position:fixed;right:12px;bottom:26px;z-index:900;display:flex;align-items:flex-end;gap:6px;pointer-events:none;font-family:inherit}" +
      "#mumu .mm-img{width:64px;height:64px;object-fit:contain;cursor:pointer;pointer-events:auto;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25));transition:transform .3s}" +
      "#mumu .mm-img:hover{transform:translateY(-3px)}" +
      "#mumu.shake .mm-img{animation:mmShake .15s linear 4}" +
      "@keyframes mmShake{0%,100%{transform:rotate(0)}25%{transform:rotate(-12deg)}75%{transform:rotate(12deg)}}" +
      "#mumu .mm-bub{pointer-events:auto;position:relative;max-width:220px;background:#fff;color:#333;border:1px solid #ddd;border-radius:12px;padding:7px 24px 7px 10px;font-size:13px;line-height:1.45;box-shadow:0 2px 8px rgba(0,0,0,.15);margin-bottom:30px;transition:opacity .25s}" +
      "#mumu .mm-bub[hidden]{display:block;opacity:0;visibility:hidden}" +
      "#mumu .mm-name{display:block;font-size:11px;color:#999}" +
      "#mumu .mm-x{position:absolute;top:2px;right:4px;border:0;background:none;color:#999;font-size:15px;cursor:pointer;padding:0 3px;line-height:1}" +
      "#mumu-back{position:fixed;right:12px;bottom:26px;z-index:900;width:30px;height:30px;border-radius:50%;border:1px solid #ccc;background:#fff;font-size:15px;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.2);padding:0}" +
      "@media (max-width:760px){#mumu{right:8px;bottom:18px}#mumu .mm-img{width:52px;height:52px}#mumu .mm-bub{max-width:170px;font-size:12px;margin-bottom:24px}#mumu-back{right:8px;bottom:18px}" +
      "#mumu{transition:opacity .25s,transform .25s;transform-origin:right bottom}#mumu.mm-dim{opacity:.3;transform:scale(.6)}#mumu.mm-dim .mm-bub{visibility:hidden}}" +
      "@media (prefers-reduced-motion:reduce){#mumu.shake .mm-img{animation:none}#mumu .mm-img{transition:none}}";
    document.head.appendChild(st);
  }

  function setImg(k) {
    if (!S[k]) k = base();
    if (k === cur) return;
    cur = k;
    img.src = DIR + S[k][0];          // 用到才載入（不預載 16 張）
    img.alt = S[k][1];
    root.setAttribute("aria-label", "姆姆小助手：" + S[k][1]);
  }
  function say(k, text, ms) {
    if (!root) return;
    setImg(k);
    txt.innerHTML = "";
    var nm = document.createElement("span"); nm.className = "mm-name"; nm.textContent = S[cur][1];
    txt.appendChild(nm); txt.appendChild(document.createTextNode(text || S[cur][2]));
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
  }
  var backBtn = null;
  function back() {
    if (!backBtn) {
      backBtn = document.createElement("button");
      backBtn.id = "mumu-back"; backBtn.type = "button"; backBtn.textContent = "🐹";
      backBtn.title = "叫姆姆出來"; backBtn.setAttribute("aria-label", "叫姆姆出來");
      backBtn.style.display = "none";
      backBtn.addEventListener("click", show);
      document.body.appendChild(backBtn);
    }
    return backBtn;
  }

  function build() {
    css();
    root = document.createElement("div"); root.id = "mumu"; root.setAttribute("role", "complementary");
    bub = document.createElement("div"); bub.className = "mm-bub"; bub.hidden = true;
    txt = document.createElement("div"); txt.setAttribute("aria-live", "polite");
    var x = document.createElement("button"); x.type = "button"; x.className = "mm-x"; x.textContent = "×";
    x.title = "收起姆姆"; x.setAttribute("aria-label", "收起姆姆");
    x.addEventListener("click", hide);
    bub.appendChild(txt); bub.appendChild(x);
    img = document.createElement("img"); img.className = "mm-img"; img.decoding = "async";
    img.setAttribute("role", "button"); img.tabIndex = 0;
    function tip() {
      var F = facts(), line = tipI % 2 ? F[Math.floor(tipI / 2) % F.length] : TIPS[Math.floor(tipI / 2) % TIPS.length];
      line = line || TIPS[0];
      if (line.charAt(0) === "") say("eggfront", line.slice(1), 6500); else say(cur || base(), line, 6500);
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
    else { say(base(), greet() + TIPS[0], 5000); tipI = 1; }
  }

  window.Mumu = {
    // 打開店卡片：依分數換表情；3.5★ 以下已遮蔽評語的店（low）和沒分數的店不提分數
    shop: function (r, score, prefix) {
      if (!root || !r) return;
      var k;
      if (r.low || !score) k = "peek";
      else if (score >= 4.5) k = "excellent";
      else if (score >= 4.0) k = "verygood";
      else if (score >= 3.5) k = "notbad";
      else if (score < 3.0) k = "darkface";
      else k = "peek";
      var n = (r.visits || []).length, C = window.MumuCtx, st = C && C.open ? C.open(r) : { open: null };
      var os = st.open === true ? "現在有開" + (st.until ? "（到 " + st.until + "）" : "") : st.open === false ? "現在沒開喔" : "";
      say(k, (prefix || "") + S[k][2] + (n >= 3 && !r.low ? "（已經回訪 " + n + " 次了！）" : "") + (os ? "｜" + os : ""));
    },
    mode: function (m, g) {
      if (!root) return;
      lastTrip = null;
      if (m === "food") say(base(), "美食地圖：" + TIPS[0]);
      else if (m === "plan") say("lying", "告訴我日期和地點，我幫你排行程～");
      else if (m === "diary") say(g === "台灣" ? "peek" : "boss", g === "台灣" ? "一起逛台灣吧！點一趟旅行看日記" : "出國囉！點一趟旅行看日記");
    },
    trip: function (t) {
      if (!t) { lastTrip = null; return; }
      if (!root || t.id === lastTrip) return;
      lastTrip = t.id;
      if (t.group === "台灣") return;
      var k = contOf(t);
      if (k) say(k, (t.title || "") + "｜" + S[k][2]);
    },
    empty: function () { if (root) say("egg", "咦？什麼都沒找到…換個關鍵字或篩選試試？", 4000); },
    loading: function (fail) { if (root) say("repair", fail ? "載入失敗了…重新整理再試一次？" : "旅遊資料搬運中，敲敲打打馬上就好！", fail ? 6000 : 3000); },
    drawStart: function () {
      if (!root) return;
      setImg("battle");
      root.classList.remove("shake"); void root.offsetWidth; root.classList.add("shake");
      say("battle", S.battle[2], 2000);
      setTimeout(function () { root.classList.remove("shake"); }, 700);
    },
    say: say
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
