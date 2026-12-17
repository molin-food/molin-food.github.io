// 後台模式：網址有 ?admin=1 時由 index.html 的 PhotoUI 載入（本機或正式網站都可以，2026-12-06 起上傳）。只寫這台瀏覽器的 localStorage、產生文字，不會改網站。
// 正式網站的照片路徑是 photos_web/…（make_public_photos.py 換過），本機是 photos/…，兩種都認。
// 每張照片右上角的 ×：標成「已刪」（再點一次取消），記在這台電腦的瀏覽器（localStorage），可以分好幾次累積。
// 按「產生結果」→「IMG_1234@2022-05-10,IMG_1240@2022-05-10｜略過」的文字 → 貼給 Claude → _tools/photo_admin_apply.py 套用。
(function () {
  "use strict";
  var UI = window.PhotoUI;
  if (!UI || !UI.admin) return;
  var KEY = "photo_admin_del_v1";
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return null; } }   // 讀不到回 null（沿用記憶體裡的）
  var del = load() || {};                              // 網頁圖路徑 f → {t, d, title, i, n, at}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(del)); } catch (e) {} }
  window.addEventListener("storage", function (e) { if (e.key === KEY) { del = load() || del; paint(); } });   // 另一個分頁改了
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // ---- 每張照片在哪家店／哪個景點的第幾張（photos.js 的順序＝店卡片的順序）----
  var PH = window.PHOTOS || {}, NAMES = { shop: {}, spot: {} }, TRIPS = {}, FMAP = {}, PLACES = [];
  (window.RESTAURANTS || []).forEach(function (r) { NAMES.shop[r.id] = r.name; });
  var DI = window.DIARY || {};
  (DI.trips || []).forEach(function (t) { TRIPS[t.id] = t.title; });
  (DI.spots || []).forEach(function (s) { NAMES.spot[s.id] = s.name; });
  ["shop", "spot"].forEach(function (kind) {
    Object.keys(PH[kind] || {}).forEach(function (id) {
      var a = PH[kind][id], name = NAMES[kind][id] || id, trip = "";
      if (kind === "spot") (DI.spots || []).some(function (s) { if (s.id === id) { trip = TRIPS[s.trip] || ""; return true; } });
      PLACES.push({ kind: kind, id: id, name: name, trip: trip, n: a.length, low: (name + " " + trip).toLowerCase() });
      a.forEach(function (p, i) { FMAP[p.f] = { kind: kind, id: id, i: i, n: a.length }; });
    });
  });
  function where(f) { var m = FMAP[f]; return m ? { kind: m.kind, id: m.id, i: m.i, n: m.n, name: NAMES[m.kind][m.id] || m.id } : null; }

  // 已經套用（photos.js 裡已經沒有這張）的自動從清單拿掉；只管照片工具產生的圖（photos/…）
  var applied = 0;
  if (PLACES.length) Object.keys(del).forEach(function (f) { if (/^photos(_web)?\//.test(f) && !FMAP[f]) { delete del[f]; applied++; } });
  if (applied) save();

  // 原圖檔名：photos/<年月>/<原檔名>-<6碼雜湊>.webp（硬碟／雲端）或 photos/<資料夾>/<原檔名>.webp（早期 photos_raw）
  function stemOf(f) {
    var m = /^photos(?:_web)?\/([^\/]+)\/(?:t\/)?([^\/]+)\.webp$/.exec(f || "");
    if (!m) return null;
    return /^(\d{6}|nodate)$/.test(m[1]) ? m[2].replace(/-[0-9a-f]{6}$/, "") : m[2];
  }

  // ---- 樣式（只有後台會加進頁面）----
  var css = document.createElement("style");
  css.textContent =
    ".ph-w{position:relative;flex:none;display:block;line-height:0}" +
    ".ph-x{position:absolute;top:4px;right:4px;z-index:2;width:28px;height:28px;padding:0;border:0;border-radius:999px;cursor:pointer;" +
    "background:rgba(0,0,0,.62);color:#fff;font:700 17px/28px system-ui,sans-serif;text-align:center}" +
    ".ph-x::before{content:'×'}.ph-x:hover{background:#e03131}" +
    ".pop-photos .ph-x{top:2px;right:2px;width:22px;height:22px;font-size:14px;line-height:22px}" +
    ".lb .lb-del{top:14px;left:14px;width:auto;padding:0 14px;font-size:.92rem;font-weight:700}" +
    ".lb.adm-del .lb-del{background:#e03131}.lb.adm-del img{filter:grayscale(1);opacity:.45}" +
    "#adm{position:fixed;left:12px;bottom:12px;z-index:2900;max-width:calc(100vw - 24px);font-size:.88rem;color:var(--ink,#222)}" +
    "#adm .adm-t{border:0;border-radius:999px;padding:8px 14px;background:#343a40;color:#fff;font:inherit;font-weight:700;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.25)}" +
    "#adm .adm-t b{color:#ffa8a8}" +
    "#adm .adm-b{margin-top:8px;width:min(330px,calc(100vw - 24px));box-sizing:border-box;background:var(--panel,#fff);border:1px solid var(--line,#ddd);border-radius:12px;padding:10px 12px;box-shadow:0 4px 18px rgba(0,0,0,.2)}" +
    "#adm .adm-b[hidden]{display:none}#adm p{margin:0 0 8px;line-height:1.5;color:var(--muted,#666)}" +
    "#adm input{width:100%;box-sizing:border-box;font:inherit;padding:6px 10px;border:1px solid var(--line,#ddd);border-radius:8px;background:var(--panel,#fff);color:var(--ink,#222)}" +
    "#adm .adm-r{max-height:180px;overflow:auto;margin:6px 0}#adm .adm-r button{display:block;width:100%;text-align:left;border:0;background:none;color:inherit;font:inherit;padding:5px 4px;border-radius:6px;cursor:pointer}" +
    "#adm .adm-r button:hover{background:var(--accent-soft,#fff1e6)}#adm .adm-r small{color:var(--muted,#666)}" +
    ".adm-act{display:flex;gap:6px;flex-wrap:wrap}.adm-act button,#adm-o button{font:inherit;border:1px solid var(--line,#ddd);background:var(--panel,#fff);color:var(--ink,#222);border-radius:8px;padding:6px 12px;cursor:pointer}" +
    ".adm-act button.main,#adm-o button.main{background:var(--accent,#d9480f);border-color:var(--accent,#d9480f);color:#fff}" +
    "#adm .adm-note{color:#2f9e44}" +
    "#adm-o{position:fixed;inset:0;z-index:2950;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center}#adm-o[hidden]{display:none}" +
    "#adm-o .in{width:min(640px,100vw);max-height:85vh;overflow:auto;box-sizing:border-box;background:var(--panel,#fff);color:var(--ink,#222);border-radius:14px 14px 0 0;padding:14px 16px;font-size:.9rem}" +
    "#adm-o header{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px}" +
    "#adm-o textarea{width:100%;box-sizing:border-box;height:200px;font:12px/1.45 ui-monospace,monospace}" +
    "#adm-o .it{display:flex;align-items:center;gap:10px;padding:6px 0;border-top:1px solid var(--line,#ddd)}" +
    "#adm-o .it img{width:56px;height:56px;object-fit:cover;border-radius:6px;display:block}#adm-o .it .th{padding:0;border:0;background:none;cursor:zoom-in}" +
    "#adm-o .it div{flex:1;min-width:0;overflow-wrap:anywhere}#adm-o .it small{color:var(--muted,#666)}";
  document.head.appendChild(css);
  var dyn = document.createElement("style");           // 已刪的照片：依網頁圖路徑變灰、標「已刪」（之後重畫的縮圖也自動套用）
  document.head.appendChild(dyn);
  function cssStr(s) { return String(s).replace(/["\\]/g, "\\$&").replace(/\n/g, "\\a "); }

  // ---- 面板 ----
  var box = document.createElement("div");
  box.id = "adm";
  box.innerHTML = '<button type="button" class="adm-t" aria-expanded="false">🛠 後台｜照片 <b>0</b>｜店／景點 <b class="pc">0</b>｜價位 <b class="rc">0</b></button>' +
    '<div class="adm-b" hidden>' +
    "<p>點照片右上角的 × 標成「已刪」，再點一次取消；放大檢視左上角也有按鈕（鍵盤按 X）。店卡片、日記景點右上角的 × ＝整家店／整個景點刪掉（重複的店用這個）；店卡片右上角的「$」下拉＝手動改這家店的每人價位（橘色＝已改、還沒套用）。累積好了按「產生結果」，把文字貼給 Claude 套用。</p>" +
    '<input type="search" class="adm-q" placeholder="找店名／景點（朋友回報時用）" aria-label="找店名或景點">' +
    '<div class="adm-r"></div>' +
    '<div class="adm-act"><button type="button" data-a="list">已刪清單</button><button type="button" data-a="gen" class="main">產生結果</button></div>' +
    (applied ? '<p class="adm-note" style="margin:8px 0 0">' + applied + " 張已經不在網站上（套用過了），已從清單移除。</p>" : "") +
    '<p class="adm-note adm-pn" style="margin:8px 0 0" hidden></p>' +
    "</div>";
  document.body.appendChild(box);
  var ov = document.createElement("div");
  ov.id = "adm-o"; ov.hidden = true; ov.setAttribute("role", "dialog");
  document.body.appendChild(ov);
  var lb = document.getElementById("lb"), cap = document.getElementById("lb-cap");
  var lbBtn = document.createElement("button");
  lbBtn.type = "button"; lbBtn.className = "lb-del";
  lb.appendChild(lbBtn);

  function count() { return Object.keys(del).length; }

  // ---- 整家店／整個景點刪掉（2026-12-04）：店卡片、日記景點右上角的 × → 「刪店｜店名＠分類」「刪景點｜旅行id｜景點名」→ _tools/place_admin_apply.py ----
  var PKEY = "place_admin_del_v1";
  function pload() { try { return JSON.parse(localStorage.getItem(PKEY) || "{}") || {}; } catch (e) { return null; } }
  var pdel = pload() || {};                             // "shop:<id>" / "spot:<id>" → {kind, id, name, cat, trip, tt, at}
  function psave() { try { localStorage.setItem(PKEY, JSON.stringify(pdel)); } catch (e) {} }
  var SHOP = {}, SPOT = {};
  (window.RESTAURANTS || []).forEach(function (r) { SHOP[r.id] = r; });
  (DI.spots || []).forEach(function (s) { SPOT[s.id] = s; });
  var papplied = 0;      // 重建後已經不在（套用過了），或景點編號換人了 → 從清單拿掉
  Object.keys(pdel).forEach(function (k) { var e = pdel[k], o = e.kind === "shop" ? SHOP[e.id] : SPOT[e.id]; if (!o || o.name !== e.name) { delete pdel[k]; papplied++; } });
  if (papplied) { psave(); var pn = box.querySelector(".adm-pn"); pn.hidden = false; pn.textContent = papplied + " 個店／景點已經不在網站上（套用過了），已從清單移除。"; }
  function pcount() { return Object.keys(pdel).length; }
  function ptoggle(kind, id) {
    var o = kind === "shop" ? SHOP[id] : SPOT[id], k = kind + ":" + id;
    if (!o) return;
    pdel = pload() || pdel;
    if (pdel[k]) delete pdel[k];
    else pdel[k] = { kind: kind, id: id, name: o.name, cat: o.category || "", trip: o.trip || "", tt: TRIPS[o.trip] || "", at: Date.now() };
    psave(); paint();
  }
  window.addEventListener("storage", function (e) { if (e.key === PKEY) { pdel = pload() || pdel; paint(); } });
  css.textContent += ".pl-x{position:absolute;top:8px;right:8px;z-index:3;width:28px;height:28px;padding:0;border:0;border-radius:999px;cursor:pointer;background:rgba(0,0,0,.55);color:#fff;font:700 16px/28px system-ui,sans-serif;text-align:center}" +
    ".pl-x::before{content:'×'}.pl-x:hover{background:#e03131}.card[data-id],.d-spot[data-spot]{position:relative}.d-spot .pl-x{top:6px;right:6px;width:24px;height:24px;line-height:24px;font-size:14px}" +
    ".card[data-id] .card-head{padding-right:30px}.d-spot[data-spot] .d-spot-h{padding-right:28px}";
  var pdyn = document.createElement("style"); document.head.appendChild(pdyn);
  function decorate(root) {
    (root || document).querySelectorAll('.card[data-id]:not([data-plx]), .d-spot[data-spot]:not([data-plx])').forEach(function (el) {
      var shop = el.hasAttribute("data-id"), id = el.getAttribute(shop ? "data-id" : "data-spot");
      if (shop ? !SHOP[id] : !SPOT[id]) return;
      el.setAttribute("data-plx", "1");
      var b = document.createElement("button");
      b.type = "button"; b.className = "pl-x"; b.title = shop ? "整家店刪掉（後台）" : "整個景點刪掉（後台）";
      b.setAttribute("data-k", shop ? "shop" : "spot"); b.setAttribute("data-pid", id);
      el.insertBefore(b, el.firstChild);
    });
  }
  document.addEventListener("click", function (e) {      // 捕獲階段：不要觸發卡片開合／跳到地圖
    var b = e.target.closest && e.target.closest(".pl-x");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    ptoggle(b.getAttribute("data-k"), b.getAttribute("data-pid"));
  }, true);
  new MutationObserver(function () { decorate(); }).observe(document.body, { childList: true, subtree: true });
  decorate();
  // ---- 手動改店家價位（2026-12-17）：店卡片右上角「$」下拉 → 「價位｜店名＠分類｜300-600」→ place_admin_apply.py → shop_price_overrides.txt ----
  var RKEY = "price_admin_v1";
  function rload() { try { return JSON.parse(localStorage.getItem(RKEY) || "{}") || {}; } catch (e) { return null; } }
  var pr = rload() || {};                               // shop id → {name, cat, band, old}
  function rsave() { try { localStorage.setItem(RKEY, JSON.stringify(pr)); } catch (e) {} }
  var BANDS = window.PRICE_BANDS || [], PK = window.priceKey || function () { return ""; };
  var rapplied = 0;      // 重建後網站的價位已經是指定的 → 套用過了，從清單拿掉
  Object.keys(pr).forEach(function (id) { var o = SHOP[id], e = pr[id]; if (!o || o.name !== e.name || (PK(o.cost) || "清除") === e.band) { delete pr[id]; rapplied++; } });
  if (rapplied) rsave();
  function rcount() { return Object.keys(pr).length; }
  window.addEventListener("storage", function (e) { if (e.key === RKEY) { pr = rload() || pr; paint(); } });
  css.textContent += ".pr-s{display:block;margin-top:4px;height:26px;max-width:100%;border:1px solid #ccc;border-radius:999px;background:rgba(255,255,255,.92);color:#333;font:600 12px system-ui,sans-serif;padding:0 6px;cursor:pointer}" +
    ".pr-s.set{background:#f08c00;border-color:#f08c00;color:#fff}";
  function priceSel(el) {
    var id = el.getAttribute("data-id"), o = SHOP[id];
    var ct = el.querySelector(".card-title");
    if (!o || !ct || ct.querySelector(".pr-s")) return;
    var cur = PK(o.cost), s = document.createElement("select");
    s.className = "pr-s"; s.title = "手動改這家店的價位（每人，後台）"; s.setAttribute("data-pid", id);
    s.innerHTML = '<option value="">$ ' + (cur ? (BANDS.filter(function (b) { return b[0] === cur; })[0] || [0, cur])[1] : "未標價") + "</option>" +
      BANDS.map(function (b) { return '<option value="' + b[0] + '">→ ' + b[1] + "</option>"; }).join("") +
      (cur ? '<option value="清除">→ 不標價／改回自動</option>' : "");
    ct.appendChild(s);
    rpaintOne(s);
  }
  function rpaintOne(s) {
    var e = pr[s.getAttribute("data-pid")];
    s.value = e ? e.band : ""; s.classList.toggle("set", !!e);
  }
  new MutationObserver(function () { document.querySelectorAll('.card[data-id]').forEach(priceSel); }).observe(document.body, { childList: true, subtree: true });
  document.querySelectorAll('.card[data-id]').forEach(priceSel);
  ["click", "mousedown", "pointerdown"].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (e.target.closest && e.target.closest(".pr-s")) e.stopPropagation(); }, true);
  });
  document.addEventListener("change", function (e) {
    var s = e.target.closest && e.target.closest(".pr-s"); if (!s) return;
    var id = s.getAttribute("data-pid"), o = SHOP[id];
    pr = rload() || pr;
    if (!s.value || s.value === PK(o.cost)) delete pr[id];
    else pr[id] = { name: o.name, cat: o.category || "", band: s.value, old: PK(o.cost) };
    rsave(); paint();
  }, true);
  function ppaint() {
    document.querySelectorAll(".pr-s").forEach(rpaintOne);
    var ks = Object.keys(pdel);
    pdyn.textContent = ks.length ? (function () {
      var sel = ks.map(function (k) { var e = pdel[k]; return e.kind === "shop" ? '.card[data-id="' + cssStr(e.id) + '"]' : '.d-spot[data-spot="' + cssStr(e.id) + '"]'; });
      return sel.join(",") + "{opacity:.45;outline:2px dashed #e03131}" +
        sel.map(function (s) { return s + "::after"; }).join(",") + "{content:'已刪（整個）';position:absolute;right:42px;top:10px;padding:2px 8px;border-radius:6px;background:#e03131;color:#fff;font:700 12px/1.4 system-ui,sans-serif;pointer-events:none}" +
        sel.map(function (s) { return s + " > .pl-x::before"; }).join(",") + "{content:'↩'}" +
        sel.map(function (s) { return s + " > .pl-x"; }).join(",") + "{background:#e03131}";
    })() : "";
    box.querySelector(".adm-t .pc").textContent = pcount();
    box.querySelector(".adm-t .rc").textContent = rcount();
  }
  function paint() {
    ppaint();
    var fs = Object.keys(del);
    dyn.textContent = fs.length ? (function () {
      var sel = fs.map(function (f) { return '.ph-w[data-f="' + cssStr(f) + '"]'; });
      return sel.map(function (s) { return s + " img"; }).join(",") + "{filter:grayscale(1);opacity:.35}" +
        sel.map(function (s) { return s + "::after"; }).join(",") +
        "{content:'已刪';position:absolute;left:4px;bottom:4px;padding:2px 6px;border-radius:6px;background:#e03131;color:#fff;font:700 12px/1.3 system-ui,sans-serif;pointer-events:none}" +
        sel.map(function (s) { return s + " .ph-x::before"; }).join(",") + "{content:'↩'}" +
        sel.map(function (s) { return s + " .ph-x"; }).join(",") + "{background:#e03131}";
    })() : "";
    box.querySelector(".adm-t b").textContent = count();
    paintLb();
    if (!ov.hidden && ov.getAttribute("data-v") === "list") showList();
  }
  function paintLb() {
    var c = UI.current();
    if (!c || !c.p) return;
    var on = !!del[c.p.f], stem = stemOf(c.p.f);
    cap.textContent = cap.getAttribute("data-base") + (stem ? " · " + stem : "") + (on ? "（已刪）" : "");
    lb.classList.toggle("adm-del", on);
    lbBtn.textContent = on ? "↩ 取消刪除" : "🗑 刪除這張";
    lbBtn.setAttribute("aria-pressed", on);
  }
  function toggleP(p, title, i, n) {
    if (!p || !p.f) return;
    del = load() || del;                               // 先讀最新的（別的分頁可能也在標）
    if (del[p.f]) delete del[p.f];
    else del[p.f] = { t: p.t || p.f, d: p.d || "", title: title || "", i: i, n: n, at: Date.now() };
    save(); paint();
  }
  function openPlace(kind, id, i) {
    var a = (PH[kind] || {})[id];
    if (!a || !a.length) return;
    var key = "adm:" + kind + ":" + id;
    UI.reg(key, a.slice(), NAMES[kind][id] || id);
    UI.open(key, i || 0);
  }

  lbBtn.addEventListener("click", function () { var c = UI.current(); if (c) toggleP(c.p, c.title, c.i, c.n); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden || e.ctrlKey || e.metaKey || e.altKey || e.repeat || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === "x" || e.key === "X" || e.key === "Delete") { var c = UI.current(); if (c) { e.preventDefault(); toggleP(c.p, c.title, c.i, c.n); } }
  });
  box.querySelector(".adm-t").addEventListener("click", function () {
    var b = box.querySelector(".adm-b"); b.hidden = !b.hidden;
    this.setAttribute("aria-expanded", !b.hidden);
    if (!b.hidden) box.querySelector(".adm-q").focus();
  });
  box.querySelector(".adm-q").addEventListener("input", function () {
    var q = this.value.trim().toLowerCase(), r = box.querySelector(".adm-r");
    if (!q) { r.innerHTML = ""; return; }
    var hit = PLACES.filter(function (p) { return p.low.indexOf(q) >= 0; })
      .sort(function (a, b) { return (a.name.toLowerCase() === q ? -1 : 0) - (b.name.toLowerCase() === q ? -1 : 0) || b.n - a.n; }).slice(0, 15);
    r.innerHTML = hit.length ? hit.map(function (p) {
      return '<button type="button" data-k="' + p.kind + '" data-id="' + esc(p.id) + '">' + (p.kind === "shop" ? "🍴 " : "📍 ") + esc(p.name) +
        " <small>" + (p.trip ? esc(p.trip) + " · " : "") + p.n + " 張</small></button>";
    }).join("") : "<p>網站上沒有這個名稱的照片</p>";
  });
  box.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-k")) openPlace(b.getAttribute("data-k"), b.getAttribute("data-id"), 0);
    else if (b.getAttribute("data-a") === "list") showList();
    else if (b.getAttribute("data-a") === "gen") showOut();
  });

  function items() {
    return Object.keys(del).map(function (f) {
      var e = del[f], w = where(f);
      return { f: f, e: e, w: w, name: w ? w.name : e.title, stem: stemOf(f) };
    }).sort(function (a, b) {
      return a.name.localeCompare(b.name, "zh-Hant") || (a.e.d < b.e.d ? -1 : a.e.d > b.e.d ? 1 : 0) || (a.w && b.w ? a.w.i - b.w.i : 0);
    });
  }
  function pitems() {
    return Object.keys(pdel).map(function (k) { return { k: k, e: pdel[k] }; })
      .sort(function (a, b) { return a.e.kind.localeCompare(b.e.kind) || a.e.name.localeCompare(b.e.name, "zh-Hant"); });
  }
  function showList() {
    var its = items(), ps = pitems();
    ov.setAttribute("data-v", "list");
    ov.innerHTML = '<div class="in"><header><b>已刪 ' + its.length + " 張照片、" + ps.length + " 個店／景點、改價位 " + rcount() + " 家（還沒套用）</b><button type=\"button\" data-a=\"close\">關閉</button></header>" +
      ps.map(function (p) {
        var e = p.e;
        return '<div class="it"><div>' + (e.kind === "shop" ? "🍴 " : "📍 ") + esc(e.name) + "<br><small>整" + (e.kind === "shop" ? "家店・" + esc(e.cat) : "個景點・" + esc(e.tt || e.trip)) + "</small></div>" +
          '<button type="button" data-a="pundo" data-k="' + esc(p.k) + '">取消</button></div>';
      }).join("") +
      Object.keys(pr).map(function (id) {
        var e = pr[id], lab = function (k) { return k === "清除" ? "不標價" : k ? (BANDS.filter(function (b) { return b[0] === k; })[0] || [0, k])[1] : "未標價"; };
        return '<div class="it"><div>💰 ' + esc(e.name) + "<br><small>每人 " + esc(lab(e.old)) + " → <b>" + esc(lab(e.band)) + "</b>・" + esc(e.cat) + "</small></div>" +
          '<button type="button" data-a="rundo" data-k="' + esc(id) + '">取消</button></div>';
      }).join("") +
      (its.length ? its.map(function (it) {
        return '<div class="it"><button type="button" class="th" data-f="' + esc(it.f) + '" aria-label="放大"><img loading="lazy" src="' + esc(it.e.t) + '" alt=""></button>' +
          "<div>" + esc(it.name) + "<br><small>" + esc((it.e.d || "").replace(/-/g, "/")) + (it.w ? " · 第 " + (it.w.i + 1) + " / " + it.w.n + " 張" : "") +
          (it.stem ? " · " + esc(it.stem) : "") + "</small></div>" +
          '<button type="button" data-a="undo" data-f="' + esc(it.f) + '">取消</button></div>';
      }).join("") + '<div class="adm-act" style="margin-top:10px"><button type="button" data-a="gen" class="main">產生結果</button><button type="button" data-a="clear">全部取消</button></div>'
        : (ps.length || rcount() ? '<div class="adm-act" style="margin-top:10px"><button type="button" data-a="gen" class="main">產生結果</button></div>' : "<p>還沒有標成已刪的照片、店、景點或改過的價位。</p>")) + "</div>";
    ov.hidden = false;
  }
  function genText() {
    var t = genPhotoText(), ps = pitems(), out = [];
    if (count()) out.push(t);
    if (ps.length) {
      out.push("# 後台刪掉整家店／整個景點 " + ps.length + " 個（_tools/place_admin_apply.py 套用）");
      ps.forEach(function (p) { var e = p.e; out.push(e.kind === "shop" ? "刪店｜" + e.name + "＠" + e.cat : "刪景點｜" + e.trip + "｜" + e.name); });
    }
    var rs = Object.keys(pr).map(function (id) { return pr[id]; }).sort(function (a, b) { return a.name.localeCompare(b.name, "zh-Hant"); });
    if (rs.length) {
      out.push("# 後台手動改價位 " + rs.length + " 家（每人；_tools/place_admin_apply.py 套用）");
      rs.forEach(function (e) { out.push("價位｜" + e.name + "＠" + e.cat + "｜" + e.band + (e.old ? "" : "")); });
    }
    return out.join("\n");
  }
  function genPhotoText() {
    var its = items(), groups = [], bad = [], cur = null, n = 0;
    its.forEach(function (it) {
      if (!it.stem || /[,@｜\n]/.test(it.stem)) { bad.push(it); return; }   // 這些字元會讓 overrides 那一行讀錯
      if (!cur || cur.name !== it.name) { cur = { name: it.name, keys: [] }; groups.push(cur); }
      cur.keys.push(it.stem + (it.e.d ? "@" + it.e.d : "")); n++;
    });
    var d = new Date(), pad = function (x) { return (x < 10 ? "0" : "") + x; };
    var lines = ["# 後台打叉 " + n + " 張（" + d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + " 產生）"];
    groups.forEach(function (g) { lines.push("# " + g.name + "：" + g.keys.length + " 張"); lines.push(g.keys.join(",") + "｜略過"); });
    bad.forEach(function (it) { lines.push("# 不能自動套用（不是照片工具產生的圖，或檔名有逗號／@／｜）：" + it.name + " " + it.f); });
    return lines.join("\n");
  }
  function showOut() {
    ov.setAttribute("data-v", "out");
    ov.innerHTML = '<div class="in"><header><b>把下面的文字全部複製，貼到對話裡給 Claude</b><button type="button" data-a="close">關閉</button></header>' +
      (count() + pcount() + rcount() ? '<textarea readonly></textarea><div class="adm-act" style="margin-top:8px"><button type="button" data-a="copy" class="main">複製</button></div>' +
        "<p><small>Claude 套用後重新整理這頁，已經下架的照片、店、景點會自動從清單移除。</small></p>" : "<p>還沒有標成已刪的照片、店、景點或改過的價位。</p>") + "</div>";
    var ta = ov.querySelector("textarea");
    if (ta) ta.value = genText();
    ov.hidden = false;
  }
  ov.addEventListener("click", function (e) {
    if (e.target === ov) { ov.hidden = true; return; }
    var b = e.target.closest("button");
    if (!b) return;
    var a = b.getAttribute("data-a"), f = b.getAttribute("data-f");
    if (a === "close") ov.hidden = true;
    else if (a === "undo") { del = load() || del; delete del[f]; save(); paint(); }
    else if (a === "rundo") { pr = rload() || pr; delete pr[b.getAttribute("data-k")]; rsave(); paint(); if (ov.getAttribute("data-v") === "list") showList(); }
    else if (a === "pundo") { pdel = pload() || pdel; delete pdel[b.getAttribute("data-k")]; psave(); paint(); }
    else if (a === "gen") showOut();
    else if (a === "clear") { if (confirm("把 " + count() + " 張照片、" + pcount() + " 個店／景點、" + rcount() + " 筆價位全部取消？")) { del = {}; save(); pdel = {}; psave(); pr = {}; rsave(); paint(); } }
    else if (a === "copy") {
      var ta = ov.querySelector("textarea");
      var ok = function () { b.textContent = "已複製"; };
      var fallback = function () {
        ta.select(); var done = false;
        try { done = document.execCommand("copy"); } catch (x) {}
        b.textContent = done ? "已複製" : "請手動選取複製";
      };
      if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(ok, fallback);
      else fallback();
    } else if (b.classList.contains("th")) {
      var w = where(f);
      if (w) { ov.hidden = true; openPlace(w.kind, w.id, w.i); }
    }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !ov.hidden && lb.hidden) ov.hidden = true; });

  window.PhotoAdmin = {
    toggle: function (key, i) { var it = UI.item(key, i); if (it) toggleP(it.p, it.title, it.i, it.n); },
    onShow: function () { cap.setAttribute("data-base", cap.textContent); paintLb(); },   // show() 剛換照片：記下原本的標題再加檔名
    _gen: genText, _del: function () { return del; }   // 測試用
  };
  paint();
})();
