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
    boss:      ["mumu_16_boss_sticker_256.png",      "墨鏡大爺姆",   "今天氣場全開，直接進場享受！"]
  };
  var TIPS = [
    "點清單上的店，我幫你看評價！",
    "按「📍 附近・現在有開」，找你附近還開著的好店",
    "不知道吃什麼？按「🎲 今天吃什麼」我幫你抽",
    "上面切到「國外旅遊」「台灣旅遊」，看我們的旅行日記",
    "「搜尋助手」可以幫你排行程、找餐廳和景點"
  ];
  var HIDE_KEY = "mumu_hidden_v1";

  function xmas() { var d = new Date(); return d.getMonth() === 11 && d.getDate() >= 20; }
  function base() { return xmas() ? "santa" : "front"; }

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
      "@media (max-width:760px){#mumu{right:8px;bottom:18px}#mumu .mm-img{width:52px;height:52px}#mumu .mm-bub{max-width:170px;font-size:12px;margin-bottom:24px}#mumu-back{right:8px;bottom:18px}}" +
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
    root.style.display = "none"; back().style.display = "";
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
    function tip() { say(cur || base(), TIPS[tipI % TIPS.length], 6000); tipI++; }
    img.addEventListener("click", tip);
    img.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tip(); } });
    root.appendChild(bub); root.appendChild(img);
    document.body.appendChild(root);
    var hidden = false;
    try { hidden = localStorage.getItem(HIDE_KEY) === "1"; } catch (e) {}
    if (hidden) { setImg(base()); root.style.display = "none"; back().style.display = ""; }
    else { say(base(), xmas() ? "聖誕快樂！" + TIPS[0] : TIPS[0], 5000); tipI = 1; }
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
      say(k, (prefix || "") + S[k][2]);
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
