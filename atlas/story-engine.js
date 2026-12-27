/* ============================================================================
 * 大洲互動旅遊地圖標準引擎 (atlas/story-engine.js)
 * - 讀取 window.STORY_ATLAS_DATA，支援跨洲畫冊共用（北美、非洲、歐洲、日本）
 * - 功能：多趟分色路線切換、平滑 Pan & Zoom 聚焦、動態貝茲路徑與立體 8 方向姆姆走路、
 *         21 款共用寶物圖鑑與防劇透收集、實拍照輪播＋燈箱、高分美食連動、手機 Bottom Sheet
 * ============================================================================ */
(function () {
  "use strict";

  const CFG = window.STORY_ATLAS_DATA;
  if (!CFG) {
    console.error("[StoryAtlas] Missing window.STORY_ATLAS_DATA");
    return;
  }

  const TRIPS = CFG.trips || [];
  const TRIP_BY_ID = Object.fromEntries(TRIPS.map(t => [t.id, t]));
  const STOPS = CFG.stops || [];
  const ROUTES = CFG.routes || [];
  const LANDMARKS = Array.isArray(CFG.landmarks) ? CFG.landmarks : [];
  const MUMU_SPRITES = CFG.mumuSprites || {};
  const MUMU_META = CFG.mumuPoseMeta || [];
  const VB_W = (CFG.viewBox && CFG.viewBox.w) || 1440;
  const VB_H = (CFG.viewBox && CFG.viewBox.h) || 900;

  const MUMU_DIR = (() => {
    if (typeof CFG.mumuBase === "string" && CFG.mumuBase) {
      return CFG.mumuBase.endsWith("/") ? CFG.mumuBase : CFG.mumuBase + "/";
    }
    const sample = MUMU_SPRITES.front || "";
    if (sample && !/^data:/i.test(sample)) {
      const slash = sample.lastIndexOf("/");
      if (slash >= 0) return sample.slice(0, slash + 1);
    }
    return "../../assets/mumu/";
  })();
  const TURN_DIR = MUMU_DIR + "turn/";
  const TURN_SPRITES = CFG.turnSprites && typeof CFG.turnSprites === "object" ? CFG.turnSprites : null;
  const turnImgUrl = dir => (TURN_SPRITES && TURN_SPRITES[dir]) || (TURN_DIR + "mumu_" + dir + ".webp");
  const FRONT_PHOTO = turnImgUrl("front");
  const TURN_DIRS = ["front", "front_right", "right", "back_right", "back", "back_left", "left", "front_left"];
  const BAG_KEY = "mumu_stickers_v1";
  const SPEEDS = [1, 1.5, 2];

  const S = {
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

  const HINT = {
    front: "第一次和姆姆在地圖上走到目的地",
    verygood: "走到一家 4.5★ 以上的店",
    excellent: "走到三家不同的 4.5★ 以上的店",
    notbad: "走到一家 3.5～4.4★ 的店",
    darkface: "走日記路線時，踩到一家不到 3.5★ 的雷",
    battle: "抽三次「今天吃什麼」",
    ninja: "跟姆姆走完一天日本行程",
    arthur: "跟姆姆走完一天歐洲行程",
    hippo: "跟姆姆走完一天非洲行程",
    boss: "跟姆姆走完一天美國或加拿大行程",
    lying: "跟姆姆走完一天韓國、港星泰或馬爾地夫行程",
    peek: "跟姆姆走完一天台灣行程",
    warrior: "跟姆姆走完一天山區行程",
    scarf: "跟姆姆走完一天 1 月或 2 月的行程",
    santa: "12 月的旅行裡，或是聖誕節前後來逛逛",
    arab: "國外旅遊裡有一份沙漠國家的景點清單",
    repair: "請搜尋助手排一份行程",
    back: "把姆姆收起來，再叫回來",
    sleep: "夜深人靜的時候再來",
    egg: "有時候，什麼都找不到也是一種收穫",
    eggfront: "多點姆姆幾下，聽聽彩蛋推薦"
  };

  const KEYS = Object.keys(HINT);

  const CONT = [
    [/日本|沖繩|北海道|東京|京都|大阪|九州|奈良/, "ninja"],
    [/阿聯酋|杜拜/, "arab"],
    [/肯亞|坦尚尼亞|模里西斯|非洲/, "hippo"],
    [/美國|加拿大|美東|美西|美加/, "boss"],
    [/秘魯|智利|阿根廷|巴西|玻利維亞|南美/, "warrior"],
    [/英國|蘇格蘭|法國|德國|義大利|瑞士|奧地利|捷克|匈牙利|斯洛|西班牙|比利時|荷蘭|歐洲/, "arthur"],
    [/韓國|濟州|首爾|釜山|香港|澳門|新加坡|泰國|曼谷|清邁|柬埔寨|馬爾地夫/, "lying"]
  ];

  const MOUNTAIN_RE = /國家公園|雪山|峽谷|高山|吉力馬札羅|火山口|雪峰/;

  const esc = s => String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const ptDist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const reducedMotion = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function gaTrack(name, params) {
    if (window.MolinGA && typeof window.MolinGA.track === "function") {
      window.MolinGA.track(name, Object.assign({ atlas_id: CFG.id }, params || {}));
    }
  }

  // DOM References
  const filterBar = document.getElementById("filterBar");
  const timelineStrip = document.getElementById("timelineStrip");
  const mapStage = document.getElementById("mapStage");
  const mapCanvas = document.getElementById("mapCanvas");
  const mapBaseImg = document.getElementById("mapBaseImg");
  const routeLinesLayer = document.getElementById("routeLinesLayer");
  const landmarksLayer = document.getElementById("landmarksLayer");
  const travelerMarker = document.getElementById("travelerMarker");
  const mapTooltip = document.getElementById("mapTooltip");
  const desktopPanel = document.getElementById("desktopPanel");
  const sheetBackdrop = document.getElementById("sheetBackdrop");
  const bottomSheet = document.getElementById("bottomSheet");
  const sheetGrabBar = document.getElementById("sheetGrabBar");
  const sheetHint = document.getElementById("sheetHint");
  const sheetCloseBtn = document.getElementById("sheetCloseBtn");
  const sheetBody = document.getElementById("sheetBody");
  const tourToggleBtn = document.getElementById("tourToggleBtn");
  const tourSpeedBtn = document.getElementById("tourSpeedBtn");
  const tourFill = document.getElementById("tourFill");
  const tourCounter = document.getElementById("tourCounter");
  const mapLegend = document.getElementById("mapLegend");

  // Lightbox DOM
  const lbEl = document.getElementById("storyLightbox");
  const lbImg = document.getElementById("storyLbImg");
  const lbCap = document.getElementById("storyLbCap");
  const lbClose = document.getElementById("storyLbClose");
  const lbPrev = document.getElementById("storyLbPrev");
  const lbNext = document.getElementById("storyLbNext");

  const state = {
    tripFilter: "all",   // "all" or trip.id
    layerFilter: "all",  // "all" | "city" | "pure"
    selectedId: null,
    carouselIdx: 0,
    tourPlaying: false,
    tourSpeed: 1,
    sheetState: "closed",
    camera: { scale: 1, tx: 0, ty: 0 },
    lbPhotos: [],
    lbIdx: 0
  };

  const pinMap = new Map();
  const svgPathMap = new Map();
  const svgArrowMap = new Map();
  const landmarkElMap = new Map();
  const phaseBtnMap = [];

  const isMobileView = () => window.matchMedia("(max-width: 959px)").matches;

  function visibleStops() {
    let list = state.tripFilter === "all" ? STOPS : STOPS.filter(s => s.tripId === state.tripFilter);
    if (state.layerFilter === "city") list = list.filter(s => s.type === "city");
    return list;
  }

  function tourSequenceStops() {
    return state.tripFilter === "all" ? STOPS : STOPS.filter(s => s.tripId === state.tripFilter);
  }

  function getMumuMeta(key) {
    return MUMU_META.find(p => p.key === key) || MUMU_META[0] || { key: "front", name: "探險家姆姆", badge: "旅程導覽", desc: "" };
  }

  function stickerImgUrl(key) {
    if (MUMU_SPRITES[key]) return MUMU_SPRITES[key];
    if (S[key]) return MUMU_DIR + S[key][0];
    return FRONT_PHOTO;
  }

  /* ==========================================================================
   * 共用 21 款寶物圖鑑讀寫 (mumu_stickers_v1) ＋ 掉落提示 ＋ 圖鑑彈窗
   * ========================================================================== */
  let memBag = { got: {}, top: [], draws: 0 };

  function todayStr() {
    const n = new Date();
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
  }

  function normalizeBag(raw) {
    const out = raw && typeof raw === "object" && !Array.isArray(raw) ? Object.assign({}, raw) : {};
    const got = {};
    if (out.got && typeof out.got === "object" && !Array.isArray(out.got)) {
      Object.keys(out.got).forEach(k => {
        if (out.got[k]) got[k] = String(out.got[k]);
      });
    }
    const top = [];
    if (Array.isArray(out.top)) {
      out.top.forEach(name => {
        if (typeof name === "string" && name && top.indexOf(name) < 0 && top.length < 3) {
          top.push(name);
        }
      });
    }
    out.got = got;
    out.top = top;
    out.draws = Number(out.draws) || 0;
    return out;
  }

  function mergeBags(a, b) {
    const base = normalizeBag(a);
    const inc = normalizeBag(b);
    const merged = Object.assign({}, base, inc);
    const got = Object.assign({}, base.got);
    Object.keys(inc.got).forEach(k => {
      if (!got[k]) got[k] = inc.got[k];
    });
    const top = base.top.slice();
    inc.top.forEach(name => {
      if (name && top.indexOf(name) < 0 && top.length < 3) top.push(name);
    });
    merged.got = got;
    merged.top = top;
    merged.draws = Math.max(base.draws, inc.draws);
    return merged;
  }

  function readRawStorageBag() {
    try {
      const s = localStorage.getItem(BAG_KEY);
      if (!s) return { ok: true, data: null };
      const parsed = JSON.parse(s);
      return { ok: true, data: parsed && typeof parsed === "object" ? parsed : null };
    } catch (_) {
      return { ok: false, data: null };
    }
  }

  function readBag() {
    const res = readRawStorageBag();
    if (res.ok) {
      memBag = normalizeBag(res.data || {});
      return memBag;
    }
    memBag = normalizeBag(memBag);
    return memBag;
  }

  function mergeAndWrite(mutator) {
    const res = readRawStorageBag();
    let bag = res.ok ? mergeBags(memBag, res.data || {}) : normalizeBag(memBag);
    if (typeof mutator === "function") {
      const out = mutator(bag);
      if (out && typeof out === "object") bag = normalizeBag(out);
    }
    memBag = bag;
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(bag));
    } catch (_) {}
    syncDexBadges();
    return bag;
  }

  function countTotal(bag) {
    const g = (bag || readBag()).got || {};
    let n = 0;
    for (let i = 0; i < KEYS.length; i++) {
      if (g[KEYS[i]]) n++;
    }
    return n;
  }

  function contOfTrip(tripObj) {
    const txt = [
      tripObj ? tripObj.name : "",
      tripObj ? tripObj.countrySummary : "",
      CFG.id === "africa" ? "非洲" : CFG.id === "north-america" ? "美國 加拿大" : "",
      (CFG.overview && CFG.overview.title) || ""
    ].join(" ");
    let best = null;
    let pos = 1e9;
    CONT.forEach(c => {
      const m = txt.match(c[0]);
      if (m && m.index < pos) {
        pos = m.index;
        best = c[1];
      }
    });
    return best;
  }

  function tripMonthSet(tripObj) {
    const dates = String((tripObj && tripObj.dates) || "");
    const set = new Set();
    const rx = /(?:^|\d{4}\/|[\s–\-])(\d{1,2})\//g;
    let m;
    while ((m = rx.exec(dates)) !== null) {
      set.add(Number(m[1]));
    }
    return set;
  }

  function tripKeysFor(tripObj) {
    const out = ["front"];
    const c = contOfTrip(tripObj);
    if (c && out.indexOf(c) < 0) out.push(c);
    const months = tripMonthSet(tripObj);
    if (months.has(12) && out.indexOf("santa") < 0) out.push("santa");
    if ((months.has(1) || months.has(2)) && out.indexOf("scarf") < 0) out.push("scarf");
    const mTxt = [
      tripObj ? tripObj.name : "",
      tripObj ? tripObj.routeSummary : "",
      tripObj ? tripObj.badgeMetric : "",
      tripObj ? tripObj.badgeMetricLbl : "",
      tripObj ? tripObj.summary : ""
    ].join(" ");
    if (MOUNTAIN_RE.test(mTxt) && out.indexOf("warrior") < 0) out.push("warrior");
    return out;
  }

  function computeAtlasCollectibles() {
    const set = new Set(["front"]);
    const scopedTrips = state.tripFilter === "all"
      ? TRIPS
      : TRIPS.filter(t => t.id === state.tripFilter);
    scopedTrips.forEach(t => {
      tripKeysFor(t).forEach(k => set.add(k));
    });
    const seq = tourSequenceStops();
    let hiCount = 0;
    seq.forEach(s => {
      (Array.isArray(s.foods) ? s.foods : []).forEach(f => {
        if (f && (f.low || (f.rating != null && Number(f.rating) > 0 && Number(f.rating) < 3.5))) {
          set.add("darkface");
          return;
        }
        const r = Number((f && f.rating) || 0);
        if (r >= 4.5) {
          set.add("verygood");
          hiCount += 1;
        } else if (r >= 3.5) {
          set.add("notbad");
        }
      });
    });
    if (hiCount >= 3) set.add("excellent");
    return KEYS.filter(k => set.has(k));
  }

  const dropQueue = [];
  let showingDrop = false;
  let activeDropEl = null;

  function enqueueDrop(keys) {
    if (!Array.isArray(keys) || !keys.length) return;
    const bag = readBag();
    const total = countTotal(bag);
    keys.forEach(k => {
      if (S[k]) dropQueue.push([k, total]);
    });
    if (!showingDrop) showNextDrop();
  }

  function showNextDrop() {
    const q = dropQueue.shift();
    showingDrop = !!q;
    if (!q) return;

    const k = q[0];
    const total = q[1];
    const d = document.createElement("div");
    d.className = "sm-got";
    d.setAttribute("role", "status");
    d.innerHTML =
      '<img alt=""><div><small></small><b></b><button type="button">看圖鑑</button></div>' +
      '<button type="button" class="sm-x" aria-label="關閉">×</button>';

    const im = d.querySelector("img");
    d.querySelector("small").textContent = "獲得寶物　" + total + "／" + KEYS.length;
    d.querySelector("b").textContent = S[k][1] + "！";

    const originEl = (walker.inEl && !walker.el?.hidden ? walker.inEl : null) || document.getElementById("storyDexBtn");
    const fromRect = originEl ? originEl.getBoundingClientRect() : null;
    let dismissTimer = 0;

    function end() {
      clearTimeout(dismissTimer);
      if (activeDropEl === d) activeDropEl = null;
      if (!d.parentNode) return;
      d.remove();
      setTimeout(showNextDrop, 220);
    }

    d.querySelector("div button").addEventListener("click", () => {
      dropQueue.length = 0;
      end();
      openDex();
    });
    d.querySelector(".sm-x").addEventListener("click", end);

    im.onload = im.onerror = function () {
      im.onload = im.onerror = null;
      document.body.appendChild(d);
      activeDropEl = d;
      if (im.animate && !reducedMotion() && fromRect && fromRect.width > 0) {
        const to = im.getBoundingClientRect();
        const x = fromRect.left + fromRect.width / 2 - to.left - to.width / 2;
        const y = fromRect.top + fromRect.height / 2 - to.top - to.height / 2;
        try {
          im.animate([
            { transform: `translate(${x}px,${y}px) scale(.2)`, opacity: 0 },
            { transform: `translate(${x * 0.9}px,${y - 60}px) scale(1) rotate(-10deg)`, opacity: 1, offset: 0.35, easing: "ease-in" },
            { transform: "translate(0,0) scale(1.1) rotate(5deg)", offset: 0.85 },
            { transform: "none" }
          ], { duration: 920, easing: "ease-out" });
        } catch (_) {}
      }
      dismissTimer = setTimeout(end, 3800);
    };
    im.alt = S[k][1];
    im.src = stickerImgUrl(k);
  }

  function openDex() {
    document.querySelectorAll("dialog.sm-dex").forEach(el => el.remove());
    const bag = readBag();
    const g = bag.got || {};
    const n = countTotal(bag);
    const d = document.createElement("dialog");
    d.className = "sm-dex";
    d.setAttribute("aria-label", "姆姆寶物圖鑑");
    if (typeof d.showModal !== "function") return;
    d.innerHTML =
      `<div class="sm-dh"><b>姆姆寶物圖鑑 ${n}／${KEYS.length}</b><button type="button" aria-label="關閉圖鑑">×</button></div>` +
      `<p>${n === KEYS.length ? "全部收集完成！你是姆姆最好的旅伴。" : "在平面主站抽籤、3D 地球儀或手繪互動地圖跟姆姆走過旅程，就會撿到寶物（共用同一本圖鑑）。"} 紀錄只存在這台裝置的瀏覽器。</p><ul></ul>`;
    const ul = d.querySelector("ul");
    KEYS.forEach(k => {
      const li = document.createElement("li");
      const im = document.createElement("img");
      const b = document.createElement("b");
      const s = document.createElement("span");
      if (!g[k]) li.className = "no";
      im.loading = "lazy";
      im.alt = g[k] ? S[k][1] : "還沒拿到";
      im.src = stickerImgUrl(k);
      im.draggable = false;
      b.textContent = g[k] ? S[k][1] : "？？？";
      s.textContent = g[k] ? S[k][2] : HINT[k];
      li.appendChild(im);
      li.appendChild(b);
      li.appendChild(s);
      ul.appendChild(li);
    });
    d.addEventListener("click", e => {
      if (e.target === d || e.target.closest(".sm-dh button")) d.close();
    });
    d.addEventListener("close", () => d.remove());
    document.body.appendChild(d);
    d.showModal();
    gaTrack("mumu_book", { total: n });
  }

  function mountStoryDexBtn() {
    const nav = document.querySelector(".nav-home-pills");
    if (!nav) return;
    let btn = document.getElementById("storyDexBtn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "storyDexBtn";
      btn.className = "home-pill sm-dex-btn";
      btn.title = "查看姆姆寶物圖鑑";
      btn.addEventListener("click", openDex);
      nav.appendChild(btn);
    }
    syncDexBadges();
  }

  function syncDexBadges() {
    const bag = readBag();
    const total = countTotal(bag);
    const btn = document.getElementById("storyDexBtn");
    if (btn) btn.textContent = `📖 寶物圖鑑 ${total}／${KEYS.length}`;
  }

  function refreshPanelTreasureUI() {
    syncDexBadges();
    const bag = readBag();
    if (!state.selectedId) {
      const html = buildOverviewHtml();
      desktopPanel.innerHTML = html;
      sheetBody.innerHTML = html;
      bindPanelContent(desktopPanel, null);
      bindPanelContent(sheetBody, null);
      return;
    }
    const stop = STOPS.find(x => x.id === state.selectedId);
    if (!stop) return;
    const moodHtml = buildMoodCardHtml(stop, bag);
    [desktopPanel, sheetBody].forEach(panel => {
      if (!panel) return;
      const oldCard = panel.querySelector(".mumu-mood-card");
      if (oldCard) {
        const tmp = document.createElement("div");
        tmp.innerHTML = moodHtml;
        if (tmp.firstElementChild) oldCard.replaceWith(tmp.firstElementChild);
      }
    });
  }

  /* ==========================================================================
   * Camera Pan & Zoom Controller
   * ========================================================================== */
  function computeCameraFromPreset(cam) {
    if (!cam || !cam.scale || cam.scale <= 1.01) return { scale: 1, tx: 0, ty: 0 };
    const scale = clamp(cam.scale, 1, 3.6);
    if (typeof cam.tx === "number" && typeof cam.ty === "number") {
      return {
        scale,
        tx: clamp(cam.tx, 100 * (1 - scale), 0),
        ty: clamp(cam.ty, 100 * (1 - scale), 0)
      };
    }
    const cx = typeof cam.cx === "number" ? cam.cx : 50;
    const cy = typeof cam.cy === "number" ? cam.cy : 50;
    return {
      scale,
      tx: clamp(50 - cx * scale, 100 * (1 - scale), 0),
      ty: clamp(50 - cy * scale, 100 * (1 - scale), 0)
    };
  }

  function applyCamera(cam, immediate) {
    const scale = clamp(cam.scale, 1, 3.6);
    const tx = scale <= 1.01 ? 0 : clamp(cam.tx, 100 * (1 - scale), 0);
    const ty = scale <= 1.01 ? 0 : clamp(cam.ty, 100 * (1 - scale), 0);
    state.camera = { scale: scale <= 1.01 ? 1 : scale, tx, ty };

    if (immediate) mapCanvas.classList.add("no-anim");
    else mapCanvas.classList.remove("no-anim");

    mapCanvas.style.transform = `translate(${state.camera.tx.toFixed(2)}%, ${state.camera.ty.toFixed(2)}%) scale(${state.camera.scale.toFixed(3)})`;
    const invPin = Math.max(0.32, 1 / Math.pow(state.camera.scale, 0.86));
    const invMumu = Math.max(0.40, 1 / Math.pow(state.camera.scale, 0.78));
    mapCanvas.style.setProperty("--pin-inv-scale", invPin.toFixed(3));
    mapCanvas.style.setProperty("--mumu-inv-scale", invMumu.toFixed(3));
    mapStage.classList.toggle("is-zoomed", state.camera.scale > 1.02);
    mapStage.classList.toggle("is-overview", state.camera.scale <= 1.25);
    updateLandmarkTransforms();
    updateBubblePlacement();
  }

  function zoomBy(factor) {
    const oldS = state.camera.scale;
    const newS = clamp(oldS * factor, 1, 3.4);
    if (newS <= 1.02) {
      applyCamera({ scale: 1, tx: 0, ty: 0 });
      return;
    }
    const viewCx = (50 - state.camera.tx) / oldS;
    const viewCy = (50 - state.camera.ty) / oldS;
    applyCamera({ scale: newS, tx: 50 - viewCx * newS, ty: 50 - viewCy * newS });
  }

  function initMapDragPan() {
    let dragging = false;
    let startX = 0, startY = 0;
    let baseTx = 0, baseTy = 0;

    mapStage.addEventListener("pointerdown", e => {
      if (state.camera.scale <= 1.02) return;
      if (e.target.closest(".map-pin, .map-landmark, .map-zoom-ctrls, .story-mumu")) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      baseTx = state.camera.tx;
      baseTy = state.camera.ty;
      mapStage.classList.add("is-dragging");
      mapCanvas.classList.add("no-anim");
      try { mapStage.setPointerCapture(e.pointerId); } catch (_) {}
    });

    mapStage.addEventListener("pointermove", e => {
      if (!dragging) return;
      const rect = mapStage.getBoundingClientRect();
      const dxPct = ((e.clientX - startX) / rect.width) * 100;
      const dyPct = ((e.clientY - startY) / rect.height) * 100;
      applyCamera({ scale: state.camera.scale, tx: baseTx + dxPct, ty: baseTy + dyPct }, true);
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      mapStage.classList.remove("is-dragging");
      mapCanvas.classList.remove("no-anim");
    };
    mapStage.addEventListener("pointerup", endDrag);
    mapStage.addEventListener("pointercancel", endDrag);

    document.getElementById("zoomInBtn")?.addEventListener("click", () => zoomBy(1.35));
    document.getElementById("zoomOutBtn")?.addEventListener("click", () => zoomBy(1 / 1.35));
    document.getElementById("zoomResetBtn")?.addEventListener("click", () => applyCamera({ scale: 1, tx: 0, ty: 0 }));
  }

  /* ==========================================================================
   * Dynamic SVG Routes & Pins
   * ========================================================================== */
  function routeSvgPathD(pts) {
    if (!pts || pts.length < 2) return "";
    const px = p => [(p[0] / 100) * VB_W, (p[1] / 100) * VB_H];
    if (pts.length === 2) {
      const a = px(pts[0]), b = px(pts[1]);
      return `M ${a[0].toFixed(1)} ${a[1].toFixed(1)} L ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
    }
    if (pts.length === 3) {
      const a = px(pts[0]), c = px(pts[1]), b = px(pts[2]);
      return `M ${a[0].toFixed(1)} ${a[1].toFixed(1)} Q ${c[0].toFixed(1)} ${c[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
    }
    const a = px(pts[0]), c1 = px(pts[1]), c2 = px(pts[2]), b = px(pts[3]);
    return `M ${a[0].toFixed(1)} ${a[1].toFixed(1)} C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  }

  function initSvgRoutes() {
    const ns = "http://www.w3.org/2000/svg";
    routeLinesLayer.innerHTML = "";
    svgPathMap.clear();
    svgArrowMap.clear();

    ROUTES.forEach(leg => {
      const trip = TRIP_BY_ID[leg.tripId] || {};
      const color = trip.color || "#c04d29";
      const p = document.createElementNS(ns, "path");
      p.setAttribute("d", routeSvgPathD(leg.path));
      p.setAttribute("class", "route-leg base");
      p.setAttribute("stroke", color);
      p.setAttribute("stroke-width", leg.mode === "flight" ? "3.2" : "3.8");
      if (leg.mode === "flight") {
        p.setAttribute("stroke-dasharray", "8 6");
      } else {
        p.setAttribute("stroke-dasharray", "10 4");
      }
      p.dataset.id = leg.id;
      p.dataset.tripId = leg.tripId;
      p.dataset.order = String(leg.order);
      p.dataset.mode = leg.mode || "road";
      routeLinesLayer.appendChild(p);
      svgPathMap.set(leg.id, p);

      try {
        const len = typeof p.getTotalLength === "function" ? p.getTotalLength() : 0;
        if (len >= 28) {
          const hasTransportPin = STOPS.some(s => s.type === "transport" && s.routeId === leg.id);
          const dist = hasTransportPin
            ? Math.min(len - 18, Math.max(len * 0.72, len - 28))
            : len * 0.54;
          const pt = p.getPointAtLength(dist);
          const pt1 = p.getPointAtLength(Math.max(0, dist - 3));
          const pt2 = p.getPointAtLength(Math.min(len, dist + 3));
          const deg = (Math.atan2(pt2.y - pt1.y, pt2.x - pt1.x) * 180) / Math.PI;
          const arrow = document.createElementNS(ns, "path");
          arrow.setAttribute("class", "route-arrow base");
          arrow.setAttribute("d", "M -5.2 -3.8 L 4.4 0 L -5.2 3.8 L -2.6 0 Z");
          arrow.setAttribute("fill", color);
          arrow.setAttribute("transform", `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)}) rotate(${deg.toFixed(1)})`);
          routeLinesLayer.appendChild(arrow);
          svgArrowMap.set(leg.id, arrow);
        }
      } catch (_) {}
    });
  }

  function currentLandmarkScale() {
    return Math.max(0.50, 1 / Math.pow(state.camera.scale, 0.50));
  }

  function landmarkMatchesStop(lm, stopId) {
    if (!lm || !stopId) return false;
    return lm.stopId === stopId || (Array.isArray(lm.stopIds) && lm.stopIds.includes(stopId));
  }

  function landmarkMatchesTrip(lm, tripId) {
    if (!tripId || tripId === "all") return true;
    if (Array.isArray(lm.tripIds)) return lm.tripIds.includes(tripId);
    return lm.tripId === tripId;
  }

  function resolveLandmarkStop(lm) {
    if (Array.isArray(lm.stopIds) && lm.stopIds.length) {
      if (state.tripFilter !== "all") {
        const matchTrip = lm.stopIds.map(id => STOPS.find(s => s.id === id)).find(s => s && s.tripId === state.tripFilter);
        if (matchTrip) return matchTrip;
      }
      if (state.selectedId && lm.stopIds.includes(state.selectedId)) {
        const cur = STOPS.find(s => s.id === state.selectedId);
        if (cur) return cur;
      }
    }
    return STOPS.find(s => s.id === lm.stopId) || null;
  }

  function updateLandmarkTransforms() {
    const lmBaseScale = currentLandmarkScale();
    landmarkElMap.forEach(({ g, lm, px, py }) => {
      const s = lmBaseScale * (lm.scale || 1);
      g.setAttribute("transform", `translate(${px.toFixed(1)}, ${py.toFixed(1)}) scale(${s.toFixed(3)})`);
    });
  }

  function renderLandmarks() {
    if (!landmarksLayer) return;
    const ns = "http://www.w3.org/2000/svg";
    const xlinkNs = "http://www.w3.org/1999/xlink";
    landmarksLayer.innerHTML = "";
    landmarkElMap.clear();

    LANDMARKS.forEach(lm => {
      const px = (lm.x / 100) * VB_W + (lm.dx || 0);
      const py = (lm.y / 100) * VB_H + (lm.dy || 0);
      const g = document.createElementNS(ns, "g");
      g.setAttribute("class", "map-landmark");
      g.setAttribute("data-lm-id", lm.id);
      if (lm.title) {
        const t = document.createElementNS(ns, "title");
        t.textContent = lm.title;
        g.appendChild(t);
      }
      const art = document.createElementNS(ns, "g");
      art.setAttribute("class", "landmark-art");
      if (lm.img) {
        const w = lm.w || 96;
        const h = lm.h || 72;
        const img = document.createElementNS(ns, "image");
        img.setAttribute("width", String(w));
        img.setAttribute("height", String(h));
        img.setAttribute("x", String((-w / 2).toFixed(1)));
        img.setAttribute("y", String((-h / 2).toFixed(1)));
        img.setAttribute("preserveAspectRatio", "xMidYMid meet");
        img.setAttribute("href", lm.img);
        img.setAttributeNS(xlinkNs, "xlink:href", lm.img);
        art.appendChild(img);
        if (lm.caption) {
          const cap = document.createElementNS(ns, "text");
          cap.setAttribute("class", "landmark-caption");
          cap.setAttribute("x", "0");
          cap.setAttribute("y", String((h / 2 + 12).toFixed(1)));
          cap.setAttribute("text-anchor", "middle");
          cap.textContent = lm.caption;
          art.appendChild(cap);
        }
      } else {
        art.innerHTML = lm.svg || "";
      }
      g.appendChild(art);

      g.addEventListener("click", ev => {
        ev.stopPropagation();
        const target = resolveLandmarkStop(lm);
        if (target) jumpOrHurryToStop(target.id, true);
      });
      g.addEventListener("mouseenter", () => {
        const target = resolveLandmarkStop(lm);
        if (target) showTooltip(target);
      });
      g.addEventListener("mouseleave", hideTooltip);

      landmarksLayer.appendChild(g);
      landmarkElMap.set(lm.id, { g, lm, px, py });
    });
    updateLandmarkTransforms();
  }

  function renderPins() {
    pinMap.forEach(el => el.remove());
    pinMap.clear();

    STOPS.forEach(s => {
      const trip = TRIP_BY_ID[s.tripId] || {};
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `map-pin ${s.type}${s.labelPos ? " label-" + s.labelPos : ""}`;
      btn.style.left = s.x + "%";
      btn.style.top = s.y + "%";
      btn.style.setProperty("--pin-color", trip.color || "#c04d29");
      btn.setAttribute("aria-label", s.title);

      if (s.type === "city") {
        btn.innerHTML = `
          <span class="pin-core">${esc(s.badge || s.order)}${s.dualVisitGroup ? '<span class="pin-dual-tag">×2</span>' : ""}</span>
          <span class="pin-label">${esc(s.label || s.title)}</span>
        `;
      } else {
        btn.innerHTML = `<span class="pin-core">${esc(s.icon || "✈")}</span>`;
      }

      btn.addEventListener("click", ev => {
        ev.stopPropagation();
        jumpOrHurryToStop(s.id, true);
      });
      btn.addEventListener("mouseenter", () => showTooltip(s));
      btn.addEventListener("mouseleave", hideTooltip);

      mapCanvas.appendChild(btn);
      pinMap.set(s.id, btn);
    });
    syncPinVisibility();
  }

  function syncPinVisibility() {
    const showSet = new Set(visibleStops().map(s => s.id));
    pinMap.forEach((el, id) => {
      el.classList.toggle("hidden-pin", !showSet.has(id));
    });
    landmarkElMap.forEach(({ g, lm }) => {
      g.classList.toggle("dimmed", !landmarkMatchesTrip(lm, state.tripFilter));
    });
  }

  function showTooltip(s) {
    if (isMobileView()) return;
    const trip = TRIP_BY_ID[s.tripId];
    mapTooltip.textContent = `${trip ? trip.shortName + " · " : ""}${s.date}｜${s.title}`;
    const px = ((s.x * state.camera.scale) + state.camera.tx);
    const py = ((s.y * state.camera.scale) + state.camera.ty);
    mapTooltip.style.left = clamp(px, 14, 86) + "%";
    mapTooltip.style.top = clamp(py, 10, 92) + "%";
    mapTooltip.style.display = "block";
  }

  function hideTooltip() {
    mapTooltip.style.display = "none";
  }

  /* ==========================================================================
   * 3D 8-Direction Mumu Walker on Canvas & Shared Route State
   * ========================================================================== */
  const walker = {
    el: null,
    liftEl: null,
    inEl: null,
    sayEl: null,
    frames: [],
    face: 0,
    phase: "idle", // "idle" | "leg" | "stop" | "end"
    pos: null,     // { x, y } in VB coords
    fromStop: null,
    targetStop: null,
    segments: [],
    segIdx: 0,
    segDist: 0,
    totalDist: 0,
    speedPxPerSec: 185,
    rafId: null,
    dwellTimer: null,
    lastTs: 0,
    hurry: false,
    paused: false,
    pendingJumpId: null,
    pendingOpenSheet: false,
    onArrive: null,
    walkedStops: new Set(),
    completedTrips: new Set(),
    tourSeq: [],
    tourIdx: -1
  };

  let turnReady = null;
  let turnLoaded = false;

  function hydrateTurnFrames() {
    if (!walker.frames.length) return;
    walker.frames.forEach((im, idx) => {
      const url = turnImgUrl(TURN_DIRS[idx]);
      if (im.getAttribute("src") !== url) im.src = url;
    });
  }

  function ensureTurnLoaded() {
    if (walker.frames.length && !walker.frames[0].getAttribute("src")) {
      walker.frames[0].src = FRONT_PHOTO;
    }
    if (turnLoaded) return Promise.resolve();
    if (!turnReady) {
      const loader = Promise.all(
        TURN_DIRS.map(dir => new Promise((resolve, reject) => {
          const im = new Image();
          im.onload = resolve;
          im.onerror = reject;
          im.src = turnImgUrl(dir);
        }))
      ).then(() => {
        turnLoaded = true;
        hydrateTurnFrames();
      }).catch(() => {
        turnReady = null;
      });
      const timeout = new Promise(resolve => setTimeout(resolve, 4000));
      turnReady = Promise.race([loader, timeout]);
    }
    return turnReady;
  }

  function setFace(idx) {
    const k = ((idx % 8) + 8) % 8;
    walker.face = k;
    if (!walker.frames.length) return;
    if (!walker.frames[k].getAttribute("src")) {
      walker.frames[k].src = turnImgUrl(TURN_DIRS[k]);
    }
    walker.frames.forEach((im, i) => {
      im.classList.toggle("on", i === k);
    });
  }

  function faceFromDelta(dx, dy) {
    if (Math.hypot(dx, dy) < 1e-4) return walker.face || 0;
    return Math.round(((Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360) / 45) % 8;
  }

  function updateBubblePlacement() {
    if (!walker.el || walker.el.hidden || !walker.pos) return;
    const sxPct = (walker.pos.x / VB_W) * 100 * state.camera.scale + state.camera.tx;
    const syPct = (walker.pos.y / VB_H) * 100 * state.camera.scale + state.camera.ty;
    walker.el.classList.toggle("bub-below", syPct < 24);
    walker.el.classList.toggle("bub-align-left", sxPct < 18);
    walker.el.classList.toggle("bub-align-right", sxPct > 82);
  }

  function setWalkerSay(text) {
    if (!walker.sayEl || !walker.el) return;
    const t = String(text || "").trim();
    walker.sayEl.textContent = t;
    walker.el.classList.toggle("talk", Boolean(t));
  }

  function mountStoryMumu() {
    if (travelerMarker) {
      travelerMarker.innerHTML = "";
      travelerMarker.style.display = "none";
    }
    if (!mapCanvas) return;
    let el = document.getElementById("storyMumu");
    if (!el) {
      el = document.createElement("div");
      el.id = "storyMumu";
      el.className = "story-mumu";
      el.hidden = true;
      el.innerHTML =
        '<div class="sm-shadow"></div>' +
        '<div class="sm-lift"><div class="sm-in">' +
        TURN_DIRS.map((d, i) => `<img class="sm-f${i === 0 ? " on" : ""}" data-dir="${i}" alt="" draggable="false" />`).join("") +
        '</div></div>' +
        '<div class="sm-say" aria-hidden="true"></div>';
      mapCanvas.appendChild(el);
    }
    walker.el = el;
    walker.liftEl = el.querySelector(".sm-lift");
    walker.inEl = el.querySelector(".sm-in");
    walker.sayEl = el.querySelector(".sm-say");
    walker.frames = Array.from(el.querySelectorAll(".sm-f"));

    if (!el.dataset.bound) {
      el.dataset.bound = "1";
      walker.inEl?.addEventListener("pointerdown", ev => ev.stopPropagation());
      walker.inEl?.addEventListener("click", ev => {
        ev.stopPropagation();
        if (walker.phase === "leg") {
          walker.hurry = true;
          if (walker.paused) resumeLegLoop();
        } else if (walker.targetStop) {
          const cur = walker.targetStop;
          const note = cur.mumuNote ? String(cur.mumuNote).split(/[！。!]/)[0] : "";
          const label = cur.label || cur.title;
          setWalkerSay(note && walker.sayEl?.textContent === label ? note : label);
          updateBubblePlacement();
        }
      });
    }
  }

  function positionWalkerAt(x, y, faceIdx) {
    walker.pos = { x, y };
    if (walker.el) {
      walker.el.hidden = false;
      walker.el.style.left = ((x / VB_W) * 100).toFixed(3) + "%";
      walker.el.style.top = ((y / VB_H) * 100).toFixed(3) + "%";
    }
    if (typeof faceIdx === "number") setFace(faceIdx);
    updateBubblePlacement();
  }

  function cancelWalkerAsync() {
    if (walker.rafId) {
      cancelAnimationFrame(walker.rafId);
      walker.rafId = null;
    }
    if (walker.dwellTimer) {
      clearTimeout(walker.dwellTimer);
      walker.dwellTimer = null;
    }
  }

  function hideWalker() {
    cancelWalkerAsync();
    walker.phase = "idle";
    walker.paused = false;
    walker.hurry = false;
    walker.pendingJumpId = null;
    walker.pendingOpenSheet = false;
    walker.onArrive = null;
    walker.fromStop = null;
    walker.targetStop = null;
    walker.pos = null;
    walker.finalDest = null;
    walker.segments = [];
    walker.segIdx = 0;
    walker.segDist = 0;
    walker.totalDist = 0;
    if (walker.el) {
      walker.el.classList.remove("walking", "perched", "hopping", "talk", "paused");
      walker.el.hidden = true;
    }
  }

  function stopPinXY(s) {
    return { x: (s.x / 100) * VB_W, y: (s.y / 100) * VB_H };
  }

  function getStandXY(stop) {
    if (!stop) return { x: VB_W / 2, y: VB_H / 2 };
    if (stop.type === "transport") {
      const el = stop.routeId ? svgPathMap.get(stop.routeId) : null;
      const info = el ? svgEndpoints(el) : null;
      return info ? info.endPt : stopPinXY(stop);
    }
    const lm = LANDMARKS.find(l => landmarkMatchesStop(l, stop.id));
    if (lm) {
      const eff = currentLandmarkScale() * (lm.scale || 1);
      const anchorX = ((typeof lm.x === "number" ? lm.x : stop.x) / 100) * VB_W + (lm.dx || 0);
      const anchorY = ((typeof lm.y === "number" ? lm.y : stop.y) / 100) * VB_H + (lm.dy || 0);
      return {
        x: clamp(anchorX + (lm.mumuDx || 0) * eff, 44, VB_W - 44),
        y: clamp(anchorY + (typeof lm.mumuDy === "number" ? lm.mumuDy : -16) * eff, 76, VB_H - 36)
      };
    }
    return {
      x: clamp((stop.x / 100) * VB_W, 44, VB_W - 44),
      y: clamp((stop.y / 100) * VB_H, 76, VB_H - 36)
    };
  }

  function makeSvgSeg(pathEl, fromDist, toDist) {
    const len = Math.abs(toDist - fromDist);
    return { kind: "svg", pathEl, fromDist, toDist, len };
  }

  function makeLineSeg(from, to) {
    return { kind: "line", from: { x: from.x, y: from.y }, to: { x: to.x, y: to.y }, len: ptDist(from, to) };
  }

  function svgEndpoints(pathEl) {
    const total = typeof pathEl.getTotalLength === "function" ? pathEl.getTotalLength() : 0;
    if (!total || total < 1) return null;
    const p0 = pathEl.getPointAtLength(0);
    const p1 = pathEl.getPointAtLength(total);
    return { total, startPt: { x: p0.x, y: p0.y }, endPt: { x: p1.x, y: p1.y } };
  }

  function appendBridgeIfNeeded(segs, curPt, nextPt) {
    if (!curPt || !nextPt) return curPt;
    if (ptDist(curPt, nextPt) > 4) {
      segs.push(makeLineSeg(curPt, nextPt));
    }
    return nextPt;
  }

  function buildWalkPlan(fromStop, toStop, startOverride) {
    const destStand = getStandXY(toStop);
    const destPin = stopPinXY(toStop);
    const activeEl = toStop.routeId ? svgPathMap.get(toStop.routeId) : null;
    const activeInfo = activeEl ? svgEndpoints(activeEl) : null;
    const isBackward = Boolean(fromStop && fromStop.tripId === toStop.tripId && toStop.order < fromStop.order);
    const finalDest = toStop.type === "city"
      ? destStand
      : (activeInfo ? (isBackward ? activeInfo.startPt : activeInfo.endPt) : destPin);

    if (!fromStop || fromStop.id === toStop.id) {
      if (toStop.type === "transport" && activeEl && activeInfo) {
        return {
          startPos: activeInfo.startPt,
          finalDest: activeInfo.endPt,
          segments: [makeSvgSeg(activeEl, 0, activeInfo.total)],
          fromSameTripTransport: false
        };
      }
      return { startPos: destStand, finalDest: destStand, segments: [], fromSameTripTransport: false };
    }

    // Visual position sits on landmark perch; logical route anchor stays at pin/route endpoint
    const fromVisualPos = startOverride || walker.pos || getStandXY(fromStop);
    const fromActiveEl = fromStop.routeId ? svgPathMap.get(fromStop.routeId) : null;
    const fromActiveInfo = fromActiveEl ? svgEndpoints(fromActiveEl) : null;
    const fromRouteAnchor = fromStop.type === "city"
      ? stopPinXY(fromStop)
      : (startOverride || walker.pos || (fromActiveInfo ? fromActiveInfo.endPt : stopPinXY(fromStop)));

    const segs = [];
    let curPt = { x: fromVisualPos.x, y: fromVisualPos.y };
    let anchorPt = { x: fromRouteAnchor.x, y: fromRouteAnchor.y };

    if (fromStop.tripId === toStop.tripId) {
      const tripRoutes = [];
      svgPathMap.forEach((p, id) => {
        if (p.dataset.tripId !== toStop.tripId) return;
        const info = svgEndpoints(p);
        if (info) tripRoutes.push({ id, p, order: Number(p.dataset.order), ...info });
      });

      if (toStop.order > fromStop.order) {
        tripRoutes.sort((a, b) => a.order - b.order);
        tripRoutes.forEach(r => {
          if (r.order >= fromStop.order && r.order <= toStop.order && ptDist(anchorPt, r.startPt) < 35) {
            curPt = appendBridgeIfNeeded(segs, curPt, r.startPt);
            segs.push(makeSvgSeg(r.p, 0, r.total));
            curPt = r.endPt;
            anchorPt = r.endPt;
          }
        });
        if (ptDist(curPt, finalDest) > 4 && (segs.length > 0 || ptDist(anchorPt, destPin) < 40 || fromStop.type === "transport")) {
          curPt = appendBridgeIfNeeded(segs, curPt, finalDest);
        } else if (segs.length === 0) {
          return { startPos: finalDest, finalDest, segments: [], fromSameTripTransport: false };
        }
        return {
          startPos: fromVisualPos,
          finalDest,
          segments: segs,
          fromSameTripTransport: fromStop.type === "transport" && toStop.type === "city"
        };
      }

      if (toStop.order < fromStop.order) {
        tripRoutes.sort((a, b) => b.order - a.order);
        tripRoutes.forEach(r => {
          if (r.order >= toStop.order && r.order <= fromStop.order && ptDist(anchorPt, r.endPt) < 35) {
            curPt = appendBridgeIfNeeded(segs, curPt, r.endPt);
            segs.push(makeSvgSeg(r.p, r.total, 0));
            curPt = r.startPt;
            anchorPt = r.startPt;
          }
        });
        if (ptDist(curPt, finalDest) > 4 && (segs.length > 0 || ptDist(anchorPt, destPin) < 40)) {
          curPt = appendBridgeIfNeeded(segs, curPt, finalDest);
        } else if (segs.length === 0) {
          return { startPos: finalDest, finalDest, segments: [], fromSameTripTransport: false };
        }
        return { startPos: fromVisualPos, finalDest, segments: segs, fromSameTripTransport: false };
      }
    }

    // Cross-trip bridging (e.g. Amboseli -> Nairobi -> Mauritius flight in Africa)
    const fromRoutes = [];
    const toRoutes = [];
    svgPathMap.forEach((p, id) => {
      const info = svgEndpoints(p);
      if (!info) return;
      if (p.dataset.tripId === fromStop.tripId) fromRoutes.push({ id, p, order: Number(p.dataset.order), ...info });
      else if (p.dataset.tripId === toStop.tripId) toRoutes.push({ id, p, order: Number(p.dataset.order), ...info });
    });

    if (fromStop.tripId !== toStop.tripId && fromRoutes.length && toRoutes.length) {
      // Forward bridge across sequential trips
      fromRoutes.sort((a, b) => a.order - b.order);
      toRoutes.sort((a, b) => a.order - b.order);
      const candFrom = [];
      let testPt = { x: fromRouteAnchor.x, y: fromRouteAnchor.y };
      fromRoutes.forEach(r => {
        if (r.order >= fromStop.order && ptDist(testPt, r.startPt) < 35) {
          candFrom.push(r);
          testPt = r.endPt;
        }
      });
      const candTo = [];
      let bridged = false;
      toRoutes.forEach(r => {
        if (r.order <= toStop.order && ptDist(testPt, r.startPt) < 35) {
          bridged = true;
          candTo.push(r);
          testPt = r.endPt;
        }
      });
      const toRouteAnchor = toStop.type === "transport" && activeInfo ? activeInfo.endPt : destPin;
      if (bridged && candTo.length && ptDist(testPt, toRouteAnchor) < 40) {
        candFrom.concat(candTo).forEach(r => {
          curPt = appendBridgeIfNeeded(segs, curPt, r.startPt);
          segs.push(makeSvgSeg(r.p, 0, r.total));
          curPt = r.endPt;
        });
        curPt = appendBridgeIfNeeded(segs, curPt, finalDest);
        return { startPos: fromVisualPos, finalDest, segments: segs, fromSameTripTransport: false };
      }

      // Backward bridge across sequential trips (e.g. Mauritius -> Amboseli)
      fromRoutes.sort((a, b) => b.order - a.order);
      toRoutes.sort((a, b) => b.order - a.order);
      const revFrom = [];
      let backPt = { x: fromRouteAnchor.x, y: fromRouteAnchor.y };
      fromRoutes.forEach(r => {
        if (r.order <= fromStop.order && ptDist(backPt, r.endPt) < 35) {
          revFrom.push(r);
          backPt = r.startPt;
        }
      });
      const revTo = [];
      let revBridged = false;
      toRoutes.forEach(r => {
        if (r.order >= toStop.order && ptDist(backPt, r.endPt) < 35) {
          revBridged = true;
          revTo.push(r);
          backPt = r.startPt;
        }
      });
      const toRouteAnchorBack = toStop.type === "transport" && activeInfo ? activeInfo.startPt : destPin;
      if (revBridged && revTo.length && ptDist(backPt, toRouteAnchorBack) < 40) {
        revFrom.concat(revTo).forEach(r => {
          curPt = appendBridgeIfNeeded(segs, curPt, r.endPt);
          segs.push(makeSvgSeg(r.p, r.total, 0));
          curPt = r.startPt;
        });
        curPt = appendBridgeIfNeeded(segs, curPt, finalDest);
        return { startPos: fromVisualPos, finalDest, segments: segs, fromSameTripTransport: false };
      }
    }

    // Disconnected trip switch: transport legs still fly cleanly; city stops place directly
    if (toStop.type === "transport" && activeEl && activeInfo) {
      return {
        startPos: activeInfo.startPt,
        finalDest: activeInfo.endPt,
        segments: [makeSvgSeg(activeEl, 0, activeInfo.total)],
        fromSameTripTransport: false
      };
    }
    return { startPos: destStand, finalDest: destStand, segments: [], fromSameTripTransport: false };
  }

  function evalSegmentAt(seg, dist) {
    const d = clamp(dist, 0, seg.len);
    if (seg.kind === "svg") {
      const sign = seg.toDist >= seg.fromDist ? 1 : -1;
      const pathDist = clamp(seg.fromDist + sign * d, 0, seg.pathEl.getTotalLength());
      const total = seg.pathEl.getTotalLength();
      const pt = seg.pathEl.getPointAtLength(pathDist);
      const p1 = seg.pathEl.getPointAtLength(Math.max(0, pathDist - 2));
      const p2 = seg.pathEl.getPointAtLength(Math.min(total, pathDist + 2));
      return { x: pt.x, y: pt.y, dx: sign * (p2.x - p1.x), dy: sign * (p2.y - p1.y) };
    }
    const t = seg.len > 0 ? d / seg.len : 1;
    return {
      x: seg.from.x + (seg.to.x - seg.from.x) * t,
      y: seg.from.y + (seg.to.y - seg.from.y) * t,
      dx: seg.to.x - seg.from.x,
      dy: seg.to.y - seg.from.y
    };
  }

  function awardTripComplete(tripObj) {
    if (!tripObj || walker.completedTrips.has(tripObj.id)) return;
    walker.completedTrips.add(tripObj.id);
    const keys = tripKeysFor(tripObj);
    const newly = [];
    mergeAndWrite(bag => {
      keys.forEach(k => {
        if (!bag.got[k]) {
          bag.got[k] = todayStr();
          newly.push(k);
        }
      });
    });
    if (newly.length) {
      enqueueDrop(newly);
      refreshPanelTreasureUI();
    }
  }

  function awardOnWalkArrive(stop) {
    if (!stop) return;
    walker.walkedStops.add(stop.id);
    if (walker.fromStop) walker.walkedStops.add(walker.fromStop.id);

    const newly = [];
    mergeAndWrite(bag => {
      if (!bag.got.front) {
        bag.got.front = todayStr();
        newly.push("front");
      }
      if (stop.type === "city" && Array.isArray(stop.foods)) {
        stop.foods.forEach(f => {
          if (!f) return;
          const isLow = Boolean(f.low || (f.rating != null && Number(f.rating) > 0 && Number(f.rating) < 3.5));
          if (isLow) {
            if (!bag.got.darkface) {
              bag.got.darkface = todayStr();
              newly.push("darkface");
            }
            return;
          }
          const r = Number(f.rating || 0);
          if (r >= 4.5) {
            if (!bag.got.verygood) {
              bag.got.verygood = todayStr();
              newly.push("verygood");
            }
            if (f.name && bag.top.indexOf(f.name) < 0 && bag.top.length < 3) {
              bag.top.push(f.name);
            }
            if (bag.top.length >= 3 && !bag.got.excellent) {
              bag.got.excellent = todayStr();
              newly.push("excellent");
            }
          } else if (r >= 3.5) {
            if (!bag.got.notbad) {
              bag.got.notbad = todayStr();
              newly.push("notbad");
            }
          }
        });
      }
    });

    if (newly.length) {
      enqueueDrop(newly);
      refreshPanelTreasureUI();
    }

    // If all stops of this trip have now been walked in-session, award trip treasures
    const tripStops = STOPS.filter(x => x.tripId === stop.tripId);
    if (tripStops.length >= 2 && tripStops.every(x => walker.walkedStops.has(x.id))) {
      awardTripComplete(TRIP_BY_ID[stop.tripId]);
    }
  }

  function onTourCompleted(seq) {
    const tripIds = [];
    if (state.tripFilter !== "all") {
      tripIds.push(state.tripFilter);
    } else {
      (seq || []).forEach(s => {
        if (s && s.tripId && tripIds.indexOf(s.tripId) < 0) tripIds.push(s.tripId);
      });
    }
    tripIds.forEach(tid => awardTripComplete(TRIP_BY_ID[tid]));
  }

  function ensurePointInView(pt) {
    if (!pt || state.camera.scale <= 1.02) return;
    const sx = (pt.x / VB_W) * 100 * state.camera.scale + state.camera.tx;
    const sy = (pt.y / VB_H) * 100 * state.camera.scale + state.camera.ty;
    const dx = sx < 12 ? (12 - sx) : (sx > 88 ? 88 - sx : 0);
    const dy = sy < 20 ? (20 - sy) : (sy > 90 ? 90 - sy : 0);
    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
      applyCamera({ scale: state.camera.scale, tx: state.camera.tx + dx, ty: state.camera.ty + dy }, false);
    }
  }

  function finishLeg(didWalk) {
    cancelWalkerAsync();
    const stop = walker.targetStop;
    const dest = walker.segments.length
      ? evalSegmentAt(walker.segments[walker.segments.length - 1], walker.segments[walker.segments.length - 1].len)
      : (walker.finalDest || getStandXY(stop));
    positionWalkerAt(dest.x, dest.y, 0);
    ensurePointInView(dest);

    walker.phase = "stop";
    walker.paused = false;
    walker.hurry = false;
    walker.activeStop = stop;
    if (walker.el) {
      walker.el.classList.remove("walking", "paused");
      walker.el.classList.add("perched", "hopping");
    }
    if (stop) setWalkerSay(stop.label || stop.title);

    if (didWalk) {
      awardOnWalkArrive(stop);
    }

    const pendingId = walker.pendingJumpId;
    const pendingSheet = walker.pendingOpenSheet;
    const cb = walker.onArrive;
    walker.pendingJumpId = null;
    walker.onArrive = null;

    if (pendingId) {
      selectStop(pendingId, pendingSheet, { onArrive: cb });
      return;
    }
    if (typeof cb === "function") cb(Boolean(didWalk));
  }

  function tickWalk(ts) {
    if (walker.phase !== "leg" || walker.paused) {
      walker.rafId = null;
      return;
    }
    const rawDt = walker.lastTs ? ts - walker.lastTs : 16;
    walker.lastTs = ts;
    const dt = Math.min(80, Math.max(0, rawDt));
    const mult = state.tourSpeed * (walker.hurry ? 5 : 1);
    let advance = (walker.speedPxPerSec * mult * dt) / 1000;

    while (advance > 0 && walker.segIdx < walker.segments.length) {
      const seg = walker.segments[walker.segIdx];
      const rem = seg.len - walker.segDist;
      if (advance < rem) {
        walker.segDist += advance;
        advance = 0;
      } else {
        advance -= rem;
        walker.segIdx += 1;
        walker.segDist = 0;
      }
    }

    if (walker.segIdx >= walker.segments.length) {
      finishLeg(true);
      return;
    }

    const seg = walker.segments[walker.segIdx];
    const sample = evalSegmentAt(seg, walker.segDist);
    positionWalkerAt(sample.x, sample.y, faceFromDelta(sample.dx, sample.dy));
    walker.rafId = requestAnimationFrame(tickWalk);
  }

  function resumeLegLoop() {
    if (walker.phase !== "leg") return;
    walker.paused = false;
    walker.lastTs = performance.now();
    if (walker.el) {
      walker.el.classList.remove("paused", "perched", "hopping");
      walker.el.classList.add("walking");
    }
    walker.rafId = requestAnimationFrame(tickWalk);
  }

  function startWalkOrPlace(stop, opts) {
    cancelWalkerAsync();
    const o = opts || {};
    const prevStop = o.freshStart ? null : walker.activeStop;
    const prevPos = o.freshStart ? null : walker.pos;
    if (o.backtrackSegments) {
      // Partial backtrack from interrupted leg back to previous stop
      walker.segments = o.backtrackSegments;
      walker.finalDest = o.backtrackSegments.length
        ? evalSegmentAt(o.backtrackSegments[o.backtrackSegments.length - 1], o.backtrackSegments[o.backtrackSegments.length - 1].len)
        : getStandXY(stop);
      walker._startPos = null;
      walker._fromSameTripTransport = false;
    } else {
      const plan = buildWalkPlan(prevStop, stop, prevPos);
      walker.segments = plan.segments;
      walker._startPos = plan.startPos;
      walker.finalDest = plan.finalDest;
      walker._fromSameTripTransport = plan.fromSameTripTransport;
    }

    walker.fromStop = prevStop;
    walker.targetStop = stop;
    walker.paused = false;
    walker.hurry = false;
    walker.pendingJumpId = null;
    walker.onArrive = typeof o.onArrive === "function" ? o.onArrive : null;

    if (!walker.el) mountStoryMumu();
    ensureTurnLoaded();

    const totalDist = walker.segments.reduce((acc, s) => acc + s.len, 0);
    walker.totalDist = totalDist;
    walker.segIdx = 0;
    walker.segDist = 0;

    if (!walker.segments.length || totalDist < 2 || reducedMotion()) {
      const dest = walker.segments.length
        ? evalSegmentAt(walker.segments[walker.segments.length - 1], walker.segments[walker.segments.length - 1].len)
        : (walker._startPos || getStandXY(stop));
      positionWalkerAt(dest.x, dest.y, 0);
      const didWalk = Boolean(walker.segments.length > 0 || walker._fromSameTripTransport);
      walker.segments = [];
      finishLeg(didWalk);
      return;
    }

    const startPt = o.backtrackSegments
      ? evalSegmentAt(walker.segments[0], 0)
      : walker._startPos;
    const initSample = evalSegmentAt(walker.segments[0], Math.min(2, walker.segments[0].len));
    positionWalkerAt(startPt.x, startPt.y, faceFromDelta(initSample.dx, initSample.dy));
    ensurePointInView(walker.finalDest);

    walker.phase = "leg";
    walker.speedPxPerSec = clamp(totalDist / 2.2, 85, 220);
    if (walker.el) {
      walker.el.classList.remove("perched", "hopping", "paused");
      walker.el.classList.add("walking");
    }
    setWalkerSay(`前往 ${stop.label || stop.title}`);
    walker.lastTs = performance.now();
    walker.rafId = requestAnimationFrame(tickWalk);
  }

  function buildBacktrackFromInterruptedLeg() {
    const rev = [];
    for (let i = Math.min(walker.segIdx, walker.segments.length - 1); i >= 0; i--) {
      const seg = walker.segments[i];
      const d = i === walker.segIdx ? walker.segDist : seg.len;
      if (d < 0.5) continue;
      if (seg.kind === "svg") {
        const sign = seg.toDist >= seg.fromDist ? 1 : -1;
        const curDist = clamp(seg.fromDist + sign * d, 0, seg.pathEl.getTotalLength());
        rev.push(makeSvgSeg(seg.pathEl, curDist, seg.fromDist));
      } else {
        const pt = evalSegmentAt(seg, d);
        rev.push(makeLineSeg({ x: pt.x, y: pt.y }, seg.from));
      }
    }
    return rev;
  }

  function jumpOrHurryToStop(sid, openSheet, opts) {
    const o = opts || {};
    if (!sid) return;
    if (walker.phase === "leg") {
      if (walker.targetStop && sid === walker.targetStop.id) {
        clearTourPlaybackUI();
        walker.hurry = true;
        if (walker.paused) resumeLegLoop();
        return;
      }
      if (o.isNext) {
        clearTourPlaybackUI();
        walker.hurry = true;
        walker.pendingJumpId = sid;
        walker.pendingOpenSheet = Boolean(openSheet);
        if (walker.paused) resumeLegLoop();
        return;
      }
      if (o.isPrev && walker.fromStop && sid === walker.fromStop.id) {
        clearTourPlaybackUI();
        const rev = buildBacktrackFromInterruptedLeg();
        walker.activeStop = walker.targetStop;
        selectStop(sid, openSheet, { backtrackSegments: rev });
        return;
      }
      walker.pos = null;
    }
    stopAutoTour();
    const target = STOPS.find(x => x.id === sid);
    if (target && state.tripFilter !== "all" && target.tripId !== state.tripFilter) {
      applyTripFilter("all", { skipRender: true, keepSelection: true });
    }
    selectStop(sid, openSheet);
  }

  function updateRoutesAndTimeline(stop, walkOpts) {
    const curOrder = stop ? stop.order : 0;
    const activeRoute = stop ? stop.routeId : null;
    const isCity = Boolean(stop && stop.type === "city");

    svgPathMap.forEach((p, id) => {
      const legTrip = p.dataset.tripId;
      const legOrder = Number(p.dataset.order);
      const arr = svgArrowMap.get(id);
      p.classList.remove("dimmed", "visited", "active");
      if (arr) arr.classList.remove("dimmed", "visited", "active");

      if (state.tripFilter !== "all" && legTrip !== state.tripFilter) {
        p.classList.add("dimmed");
        if (arr) arr.classList.add("dimmed");
        return;
      }
      if (!stop) return;
      if (legTrip !== stop.tripId) {
        p.classList.add("dimmed");
        if (arr) arr.classList.add("dimmed");
        return;
      }
      if (id === activeRoute) {
        const cls = isCity ? "visited" : "active";
        p.classList.add(cls);
        if (arr) arr.classList.add(cls);
        p.setAttribute("stroke-width", "5.4");
      } else if (isCity ? legOrder <= curOrder : legOrder < curOrder) {
        p.classList.add("visited");
        if (arr) arr.classList.add("visited");
        p.setAttribute("stroke-width", "4.2");
      } else {
        p.setAttribute("stroke-width", p.dataset.mode === "flight" ? "3.2" : "3.8");
      }
    });

    if (stop) {
      startWalkOrPlace(stop, walkOpts);
    } else {
      hideWalker();
    }

    phaseBtnMap.forEach(({ btn, stopObj }) => {
      const isMatch = stop && stopObj.id === stop.id;
      const sameTripBefore = stop && stopObj.tripId === stop.tripId && stopObj.order < curOrder;
      btn.classList.toggle("active", Boolean(isMatch));
      btn.classList.toggle("visited", Boolean(sameTripBefore));
      if (isMatch) {
        try { btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }); } catch (_) {}
      }
    });
  }

  /* ==========================================================================
   * Timeline Strip, Filter Bar, & Legend
   * ========================================================================== */
  function renderFiltersAndLegend() {
    const tripBtns = TRIPS.map(t => `
      <button type="button" class="filter-btn trip-btn ${state.tripFilter === t.id ? "active" : ""}" data-trip="${esc(t.id)}" style="--trip-btn-color:${esc(t.color)};">
        <span class="trip-dot" style="background:${esc(t.color)};"></span>${esc(t.shortName)}
      </button>
    `).join("");

    const ui = CFG.ui || {};
    filterBar.innerHTML = `
      <button type="button" class="filter-btn ${state.tripFilter === "all" && state.layerFilter !== "pure" ? "active" : ""}" data-trip="all">${esc(ui.allTripsLabel || "全部三趟")} (${STOPS.length})</button>
      ${tripBtns}
      <span class="filter-sep" aria-hidden="true"></span>
      <button type="button" class="filter-btn ${state.layerFilter === "city" ? "active" : ""}" data-layer="city">${esc(ui.cityOnlyLabel || "📍 僅看城市")}</button>
      <button type="button" class="filter-btn ${state.layerFilter === "pure" ? "active" : ""}" data-layer="pure">👁️ 純賞地圖</button>
    `;

    const hasDualVisit = STOPS.some(s => s.dualVisitGroup);
    mapLegend.innerHTML = `
      <div class="legend-group">
        ${TRIPS.map(t => `<span class="leg-item"><span class="leg-swatch" style="background:${esc(t.color)};"></span>${esc(t.legendLabel || t.name)}</span>`).join("")}
      </div>
      <div class="legend-group">
        <span class="leg-item"><span class="leg-swatch leg-swatch-transport"></span>${esc(ui.legendTransport || "✈ / 🚗 跨州移動")}</span>
        ${hasDualVisit ? `<span class="leg-item"><span class="leg-swatch leg-swatch-dual"></span>×2 二訪城市對照</span>` : ""}
      </div>
    `;
  }

  function renderTimeline() {
    timelineStrip.innerHTML = "";
    phaseBtnMap.length = 0;

    const list = tourSequenceStops();
    let prevTrip = null;
    list.forEach(s => {
      const trip = TRIP_BY_ID[s.tripId] || {};
      if (state.tripFilter === "all" && s.tripId !== prevTrip) {
        const sep = document.createElement("span");
        sep.className = "tl-group-label";
        sep.textContent = trip.shortName || trip.name;
        timelineStrip.appendChild(sep);
        prevTrip = s.tripId;
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tl-pill";
      btn.style.setProperty("--tl-color", trip.color || "#c04d29");
      btn.innerHTML = `<span class="dot" style="background:${esc(trip.color || "#c04d29")};"></span><span>${esc(s.date)} ${esc(s.label || s.title)}</span>`;
      btn.addEventListener("click", () => {
        jumpOrHurryToStop(s.id, true);
      });
      timelineStrip.appendChild(btn);
      phaseBtnMap.push({ btn, stopObj: s });
    });
  }

  /* ==========================================================================
   * Journal HTML Builders (Overview & Stop Detail + Real Photo Carousel)
   * ========================================================================== */
  function buildMoodCardHtml(s, bag) {
    const g = (bag && bag.got) || {};
    const mumuMeta = getMumuMeta(s.mumuPose);
    const unlocked = Boolean(s.mumuPose && g[s.mumuPose]);
    const avatarSrc = unlocked ? stickerImgUrl(s.mumuPose) : FRONT_PHOTO;
    const avatarAlt = unlocked ? mumuMeta.name : "探險家姆姆";
    const pillTxt = unlocked ? `✨ ${mumuMeta.name}（已解鎖換裝）` : "🐾 探險家姆姆";
    const tagTxt = unlocked ? mumuMeta.badge : "🔒 探索解鎖造型";

    return `
      <div class="mumu-mood-card${unlocked ? " is-unlocked" : ""}">
        <img class="mumu-mood-avatar" src="${esc(avatarSrc)}" alt="${esc(avatarAlt)}" />
        <div class="mumu-mood-body">
          <div class="mumu-mood-top">
            <span class="mumu-pose-pill">${esc(pillTxt)}</span>
            <span class="mumu-pose-tag">${esc(tagTxt)}</span>
          </div>
          <div class="mumu-mood-note">${esc(s.mumuNote || mumuMeta.desc)}</div>
        </div>
      </div>`;
  }

  function buildOverviewHtml() {
    const seq = tourSequenceStops();
    const activeTripObj = state.tripFilter !== "all" ? TRIP_BY_ID[state.tripFilter] : null;
    const totalPhotos = seq.reduce((acc, s) => acc + ((s.photos && s.photos.length) || 0), 0);
    const cityCount = seq.filter(s => s.type === "city").length;
    const bag = readBag();
    const gotMap = bag.got || {};
    const totalAll = countTotal(bag);
    const atlasCollectibles = computeAtlasCollectibles();
    const atlasGotCount = atlasCollectibles.filter(k => Boolean(gotMap[k])).length;

    const kpis = activeTripObj ? [
      { num: activeTripObj.daysCount + "天", lbl: activeTripObj.dates },
      { num: String(cityCount), lbl: "精選城市／公園" },
      { num: String(totalPhotos) + "張", lbl: "實拍精選相片" },
      { num: activeTripObj.badgeMetric || "公路+航段", lbl: activeTripObj.badgeMetricLbl || "旅程風格" }
    ] : (CFG.overview && CFG.overview.kpis) || [];

    const ui = CFG.ui || {};
    const tripCardsHtml = TRIPS.map(t => `
      <div class="trip-card" style="--trip-card-color:${esc(t.color)};">
        <div class="trip-card-top">
          <span class="trip-card-title">${esc(t.flag || "🇺🇸")} ${esc(t.name)}</span>
          <span class="pill pill-trip" style="background:${esc(t.color)};">${t.daysCount} 天</span>
        </div>
        <div class="trip-card-meta">${esc(t.dates)} · ${esc(t.routeSummary)}</div>
        <div class="trip-card-actions">
          <button type="button" class="trip-mini-btn" data-focus-trip="${esc(t.id)}">🔍 聚焦地圖</button>
          <button type="button" class="trip-mini-btn primary" data-tour-trip="${esc(t.id)}">${esc(ui.tourTripBtn || "▶ 導覽此趟")}</button>
        </div>
      </div>
    `).join("");

    const chipsHtml = atlasCollectibles.map(k => {
      const ok = Boolean(gotMap[k]);
      const name = S[k] ? S[k][1] : k;
      return `<span class="sm-t-chip${ok ? " got" : ""}">${ok ? `✓ ${esc(name)}` : "🔒 ？？？"}</span>`;
    }).join("");

    const treasureCardHtml = `
      <div class="section-block">
        <div class="sm-treasure-card">
          <div class="sm-treasure-head">
            <img class="sm-treasure-front" src="${esc(FRONT_PHOTO)}" alt="探險家姆姆" />
            <div class="sm-treasure-meta">
              <div class="sm-treasure-title">🎁 本冊可收集寶物 ${atlasGotCount}／${atlasCollectibles.length}（全站共 ${totalAll}／${KEYS.length}）</div>
              <div class="sm-treasure-sub">跟著立體姆姆走完路線與餐廳，解鎖後回到各站會自動換裝並同步至主站＆3D地球儀圖鑑！</div>
            </div>
            <button type="button" class="trip-mini-btn sm-treasure-open" data-action="open-dex">📖 寶物圖鑑</button>
          </div>
          <div class="sm-treasure-chips">${chipsHtml}</div>
        </div>
      </div>`;

    return `
      <div class="card-header">
        <div class="badge-row">${activeTripObj ? `<span class="pill pill-trip" style="background:${esc(activeTripObj.color)};">${esc(activeTripObj.dates)}</span><span class="pill pill-tag">${esc(activeTripObj.countrySummary)}</span>` : (CFG.overview.badgesHtml || "")}</div>
        <h2 class="card-title">${esc(activeTripObj ? activeTripObj.name : CFG.overview.title)}</h2>
        <div class="card-subtitle">${esc(activeTripObj ? activeTripObj.summary : CFG.overview.desc)}</div>
      </div>
      <div class="kpi-row">
        ${kpis.map(k => `<div class="kpi-card"><div class="kpi-num">${esc(k.num)}</div><div class="kpi-lbl">${esc(k.lbl)}</div></div>`).join("")}
      </div>
      <button class="start-tour-btn" type="button" id="overviewStartTourBtn">▶ ${esc(activeTripObj ? `開啟《${activeTripObj.shortName}》路線導覽` : (CFG.overview.tourBtnLabel || "開啟全覽自動路線導覽"))}</button>
      ${state.tripFilter === "all" ? `<div class="section-block"><div class="section-title">${esc(ui.tripsOverviewTitle || "🛣 三趟北美洲旅程總覽")}</div><div class="trip-cards-list">${tripCardsHtml}</div></div>` : ""}
      ${treasureCardHtml}
      <div class="section-block">
        <div class="section-title">🧭 站點手札索引（${seq.length} 站，點選即飛往）</div>
        <div class="index-list">
          ${seq.map(s => {
            const trip = TRIP_BY_ID[s.tripId] || {};
            const meta = getMumuMeta(s.mumuPose);
            const unlocked = Boolean(s.mumuPose && gotMap[s.mumuPose]);
            const rowMumuSrc = unlocked ? stickerImgUrl(s.mumuPose) : FRONT_PHOTO;
            const rowMumuAlt = unlocked ? meta.name : "探險家姆姆";
            const phLen = (s.photos && s.photos.length) || 0;
            return `
              <button type="button" class="index-row" data-jump-stop="${esc(s.id)}">
                <span class="index-left">
                  <span class="trip-dot" style="background:${esc(trip.color || "#c04d29")};"></span>
                  <img class="index-mumu" src="${esc(rowMumuSrc)}" alt="${esc(rowMumuAlt)}" loading="lazy" />
                  <span class="index-title">${esc(s.title)}</span>
                </span>
                <span class="index-right">
                  ${phLen ? `<span class="index-ph-pill">📷 ${phLen}</span>` : ""}
                  <span class="index-date">${esc(s.date)}</span>
                </span>
              </button>`;
          }).join("")}
        </div>
      </div>
    `;
  }

  function buildStopHtml(s) {
    const seq = tourSequenceStops();
    let idx = seq.findIndex(x => x.id === s.id);
    if (idx === -1) idx = 0;
    const prevId = idx > 0 ? seq[idx - 1].id : "";
    const nextId = idx < seq.length - 1 ? seq[idx + 1].id : "";
    const trip = TRIP_BY_ID[s.tripId] || {};
    const bag = readBag();

    // Dual-visit switcher (e.g. NYC 2023 vs 2025)
    let dualHtml = "";
    if (s.dualVisitGroup) {
      const peers = STOPS.filter(x => x.dualVisitGroup === s.dualVisitGroup);
      if (peers.length > 1) {
        dualHtml = `
          <div class="dual-visit-bar">
            <span class="dual-visit-title">🗽 同城二訪對照切換</span>
            <div class="dual-visit-tabs">
              ${peers.map(p => {
                const pt = TRIP_BY_ID[p.tripId] || {};
                return `<button type="button" class="dual-tab ${p.id === s.id ? "active" : ""}" data-jump-dual="${esc(p.id)}">${esc(p.dualVisitLabel || pt.shortName)}</button>`;
              }).join("")}
            </div>
          </div>`;
      }
    }

    // Real photo carousel
    const ui = CFG.ui || {};
    const photos = Array.isArray(s.photos) ? s.photos : [];
    const curPh = photos[clamp(state.carouselIdx, 0, Math.max(0, photos.length - 1))];
    const modeLabel = s.type === "transport" ? `${s.icon || "✈"} ${ui.transportBadgeLabel || "跨州移動段"}` : `📍 第 ${s.badge || s.order} 站`;
    const carouselHtml = curPh ? `
      <div class="photo-carousel" data-carousel-stop="${esc(s.id)}">
        <div class="carousel-stage" id="carouselStage">
          <img class="carousel-img" id="carouselImg" src="${esc(curPh.src)}" alt="${esc(curPh.caption || s.title)}" />
          <span class="carousel-mode-badge">${esc(modeLabel)}</span>
          <span class="carousel-count-badge" id="carouselCount">${clamp(state.carouselIdx, 0, photos.length - 1) + 1} / ${photos.length} · 放大</span>
          <span class="carousel-caption" id="carouselCap">📷 ${esc(curPh.caption || s.title)}</span>
          ${photos.length > 1 ? `
            <button type="button" class="carousel-arrow prev" id="carouselPrev" aria-label="上一張照片">‹</button>
            <button type="button" class="carousel-arrow next" id="carouselNext" aria-label="下一張照片">›</button>
          ` : ""}
        </div>
        ${photos.length > 1 ? `
          <div class="carousel-dots">
            ${photos.map((_, pi) => `<button type="button" class="carousel-dot ${pi === state.carouselIdx ? "active" : ""}" data-cidx="${pi}" aria-label="第 ${pi + 1} 張"></button>`).join("")}
          </div>
        ` : ""}
      </div>` : "";

    const mumuMoodCard = buildMoodCardHtml(s, bag);

    const foodsHtml = (Array.isArray(s.foods) && s.foods.length > 0) ? `
      <div class="section-block">
        <div class="section-title">🍽️ 姆姆認證高分美食（3.5★ 以上精選）</div>
        <div class="food-list">
          ${s.foods.map((f, fi) => {
            const isLow = Boolean(f && (f.low || (f.rating != null && Number(f.rating) > 0 && Number(f.rating) < 3.5)));
            const starTxt = f.rating ? `★${Number(f.rating).toFixed(1)}` : "推薦";
            const globeHref = f.shopId
              ? `${CFG.globeBase || "../../globe/"}?region=${encodeURIComponent(CFG.id)}&shop=${encodeURIComponent(f.shopId)}&fromStory=${encodeURIComponent(CFG.id)}&fromTrip=${encodeURIComponent(state.tripFilter)}&fromStop=${encodeURIComponent(s.id)}`
              : "";
            const noteHtml = isLow
              ? '<div class="food-item-note">（3.5★ 以下不公開詳細評語）</div>'
              : (f.note ? `<div class="food-item-note">${esc(f.note)}</div>` : "");
            return `
              <div class="food-item">
                <img class="food-mumu" src="${esc(FRONT_PHOTO)}" alt="姆姆推薦" />
                ${f.thumb ? `<img class="food-thumb" src="${esc(f.thumb)}" alt="${esc(f.name)}" data-food-lb="${fi}" loading="lazy" />` : ""}
                <div class="food-item-body">
                  <div class="food-item-name">
                    <span>${esc(f.name)}</span>
                    <span class="food-star-pill">${esc(starTxt)}</span>
                  </div>
                  ${noteHtml}
                  ${(globeHref || f.mapsUrl) ? `
                    <div class="food-item-actions">
                      ${globeHref ? `<a class="food-link-chip" href="${esc(globeHref)}">🌍 3D 地球儀看食評</a>` : ""}
                      ${f.mapsUrl ? `<a class="food-link-chip" href="${esc(f.mapsUrl)}" target="_blank" rel="noopener">📍 Google 地圖 ↗</a>` : ""}
                    </div>` : ""}
                </div>
              </div>`;
          }).join("")}
        </div>
      </div>` : "";

    const diaryId = s.diaryTripId || (window.resolveDiaryTripId ? window.resolveDiaryTripId(CFG.id, s.tripId, s.id) : "");
    const diaryHref = diaryId
      ? `${CFG.globeBase || "../../globe/"}?region=${encodeURIComponent(CFG.id)}&trip=${encodeURIComponent(diaryId)}&fromStory=${encodeURIComponent(CFG.id)}&fromTrip=${encodeURIComponent(state.tripFilter)}&fromStop=${encodeURIComponent(s.id)}`
      : "";
    const tipBlock = s.tip ? `<div class="tip-box"><strong>✨ 路線亮點與小彩蛋：</strong>${esc(s.tip)}</div>` : "";

    return `
      <div class="step-nav">
        <button type="button" class="nav-btn" data-action="overview">⬅ 總覽</button>
        <div style="display:flex;gap:5px;align-items:center;">
          <span style="font-size:11.5px;color:var(--story-ink-muted);font-weight:700;">${idx + 1} / ${seq.length}</span>
          <button type="button" class="nav-btn" ${idx === 0 ? "disabled" : ""} data-step-dir="prev" data-jump-stop="${esc(prevId)}">◀ 上一站</button>
          <button type="button" class="nav-btn" ${idx === seq.length - 1 ? "disabled" : ""} data-step-dir="next" data-jump-stop="${esc(nextId)}">下一站 ▶</button>
        </div>
      </div>
      ${dualHtml}
      ${carouselHtml}
      ${mumuMoodCard}
      <div class="card-header">
        <div class="badge-row">
          <span class="pill pill-trip" style="background:${esc(trip.color || "#c04d29")};">${esc(trip.shortName || trip.name)}</span>
          <span class="pill pill-date">🗓 ${esc(s.date)}</span>
          ${s.tag ? `<span class="pill pill-tag">✨ ${esc(s.tag)}</span>` : ""}
        </div>
        <h2 class="card-title">${s.type === "transport" ? esc(s.icon || "") + " " : ""}${esc(s.title)}</h2>
        <div class="card-subtitle">${esc(s.subtitle)}</div>
        ${diaryHref ? `<a class="stop-diary-cta" href="${esc(diaryHref)}">📖 看這趟完整逐日遊記</a>` : ""}
      </div>
      <div class="climate-strip">
        ${s.season ? `<span class="climate-chip">🗓 ${esc(s.season)}</span>` : ""}
        ${s.weather ? `<span class="climate-chip">🌤 ${esc(s.weather)}</span>` : ""}
        ${s.vibe ? `<span class="climate-chip">🎞️ ${esc(s.vibe)}</span>` : ""}
      </div>
      ${Array.isArray(s.metrics) && s.metrics.length ? `
        <div class="info-grid">
          ${s.metrics.map(m => `
            <div class="info-box">
              <div class="info-label">${esc(m.label)}</div>
              <div class="info-val">${esc(m.val)}</div>
            </div>`).join("")}
        </div>` : ""}
      ${foodsHtml}
      ${Array.isArray(s.days) && s.days.length ? `
        <div class="section-block">
          <div class="section-title">🗓 這一站怎麼玩</div>
          <ul class="day-list">
            ${s.days.map(d => `<li class="day-item" style="--day-accent:${esc(trip.color || "#c04d29")};">${esc(d)}</li>`).join("")}
          </ul>
        </div>` : ""}
      ${tipBlock}
    `;
  }

  /* ==========================================================================
   * Panel Binding, Carousel & Lightbox
   * ========================================================================== */
  function bindPanelContent(container, currentStop) {
    container.querySelector("#overviewStartTourBtn")?.addEventListener("click", () => startAutoTourFromIndex(0));

    container.querySelectorAll("[data-action='overview']").forEach(btn => {
      btn.addEventListener("click", () => goOverview());
    });

    container.querySelectorAll("[data-action='open-dex']").forEach(btn => {
      btn.addEventListener("click", () => openDex());
    });

    container.querySelectorAll("[data-jump-stop]").forEach(btn => {
      btn.addEventListener("click", () => {
        const sid = btn.dataset.jumpStop;
        if (!sid) return;
        jumpOrHurryToStop(sid, true, {
          isNext: btn.dataset.stepDir === "next",
          isPrev: btn.dataset.stepDir === "prev"
        });
      });
    });

    container.querySelectorAll("[data-jump-dual]").forEach(btn => {
      btn.addEventListener("click", () => {
        const sid = btn.dataset.jumpDual;
        const target = STOPS.find(x => x.id === sid);
        if (!target) return;
        stopAutoTour();
        if (state.tripFilter !== "all" && state.tripFilter !== target.tripId) {
          applyTripFilter(target.tripId, { skipRender: true, keepSelection: true });
        }
        selectStop(sid, true);
      });
    });

    container.querySelectorAll("[data-focus-trip]").forEach(btn => {
      btn.addEventListener("click", () => {
        stopAutoTour();
        applyTripFilter(btn.dataset.focusTrip);
      });
    });

    container.querySelectorAll("[data-tour-trip]").forEach(btn => {
      btn.addEventListener("click", () => {
        stopAutoTour();
        applyTripFilter(btn.dataset.tourTrip, { skipRender: true });
        startAutoTourFromIndex(0);
      });
    });

    // Carousel inside stop detail
    if (currentStop && currentStop.photos && currentStop.photos.length) {
      const photos = currentStop.photos;
      const updateSlide = newIdx => {
        state.carouselIdx = ((newIdx % photos.length) + photos.length) % photos.length;
        const ph = photos[state.carouselIdx];
        const img = container.querySelector("#carouselImg");
        const cap = container.querySelector("#carouselCap");
        const cnt = container.querySelector("#carouselCount");
        if (img) { img.src = ph.src; img.alt = ph.caption || currentStop.title; }
        if (cap) cap.textContent = "📷 " + (ph.caption || currentStop.title);
        if (cnt) cnt.textContent = `${state.carouselIdx + 1} / ${photos.length} · 放大`;
        container.querySelectorAll(".carousel-dot").forEach((d, di) => d.classList.toggle("active", di === state.carouselIdx));
      };

      container.querySelector("#carouselPrev")?.addEventListener("click", ev => { ev.stopPropagation(); updateSlide(state.carouselIdx - 1); });
      container.querySelector("#carouselNext")?.addEventListener("click", ev => { ev.stopPropagation(); updateSlide(state.carouselIdx + 1); });
      container.querySelectorAll(".carousel-dot").forEach(dot => {
        dot.addEventListener("click", ev => { ev.stopPropagation(); updateSlide(Number(dot.dataset.cidx)); });
      });
      container.querySelector("#carouselStage")?.addEventListener("click", ev => {
        if (ev.target.closest(".carousel-arrow")) return;
        openLightbox(photos.map(p => ({ src: p.src, caption: p.caption || currentStop.title })), state.carouselIdx);
      });

      // Fallback image guard
      const cImg = container.querySelector("#carouselImg");
      if (cImg && CFG.fallbackImage) {
        cImg.addEventListener("error", () => {
          if (cImg.dataset.fbApplied) return;
          cImg.dataset.fbApplied = "1";
          cImg.src = CFG.fallbackImage;
        });
      }
    }

    // Gourmet thumbnails open lightbox
    if (currentStop && Array.isArray(currentStop.foods)) {
      container.querySelectorAll("[data-food-lb]").forEach(im => {
        im.addEventListener("click", () => {
          const foodList = currentStop.foods.filter(f => f.thumb).map(f => ({ src: f.thumb, caption: `${f.name} ★${Number(f.rating || 0).toFixed(1)}` }));
          const targetFood = currentStop.foods[Number(im.dataset.foodLb)];
          const fIdx = Math.max(0, foodList.findIndex(x => targetFood && x.src === targetFood.thumb));
          if (foodList.length) openLightbox(foodList, fIdx);
        });
      });
    }
  }

  function openLightbox(photos, startIdx) {
    if (!lbEl || !photos.length) return;
    state.lbPhotos = photos;
    state.lbIdx = clamp(startIdx || 0, 0, photos.length - 1);
    renderLightboxSlide();
    lbEl.hidden = false;
  }

  function renderLightboxSlide() {
    if (!state.lbPhotos.length) return;
    const item = state.lbPhotos[state.lbIdx];
    lbImg.src = item.src;
    lbImg.alt = item.caption || "";
    lbCap.textContent = `${item.caption || ""} (${state.lbIdx + 1} / ${state.lbPhotos.length})`;
    if (lbPrev) lbPrev.style.display = state.lbPhotos.length > 1 ? "flex" : "none";
    if (lbNext) lbNext.style.display = state.lbPhotos.length > 1 ? "flex" : "none";
  }

  function closeLightbox() {
    if (!lbEl) return;
    lbEl.hidden = true;
    lbImg.src = "";
  }

  lbClose?.addEventListener("click", closeLightbox);
  lbEl?.addEventListener("click", ev => { if (ev.target === lbEl) closeLightbox(); });
  lbPrev?.addEventListener("click", () => {
    state.lbIdx = (state.lbIdx - 1 + state.lbPhotos.length) % state.lbPhotos.length;
    renderLightboxSlide();
  });
  lbNext?.addEventListener("click", () => {
    state.lbIdx = (state.lbIdx + 1) % state.lbPhotos.length;
    renderLightboxSlide();
  });
  document.addEventListener("keydown", ev => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const tag = ev.target && ev.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (ev.target && ev.target.isContentEditable)) return;

    if (lbEl && !lbEl.hidden) {
      if (ev.key === "Escape") {
        ev.preventDefault();
        closeLightbox();
      } else if (ev.key === "ArrowLeft" && state.lbPhotos.length > 1) {
        ev.preventDefault();
        lbPrev?.click();
      } else if (ev.key === "ArrowRight" && state.lbPhotos.length > 1) {
        ev.preventDefault();
        lbNext?.click();
      }
      return;
    }

    if (ev.key === "Escape") {
      if (document.querySelector("dialog.sm-dex[open]")) return;
      if (state.layerFilter === "pure") {
        ev.preventDefault();
        toggleLayerFilter("pure");
      } else if (state.selectedId) {
        ev.preventDefault();
        goOverview();
      } else if (isMobileView() && state.sheetState !== "closed") {
        ev.preventDefault();
        setSheetState("closed");
      }
      return;
    }

    if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") {
      const seq = tourSequenceStops();
      if (!seq.length) return;
      ev.preventDefault();
      if (!state.selectedId) {
        stopAutoTour();
        selectStop(ev.key === "ArrowRight" ? seq[0].id : seq[seq.length - 1].id, true);
        return;
      }
      const idx = seq.findIndex(s => s.id === state.selectedId);
      if (idx === -1) {
        stopAutoTour();
        selectStop(seq[0].id, true);
        return;
      }
      if (ev.key === "ArrowRight" && idx < seq.length - 1) {
        jumpOrHurryToStop(seq[idx + 1].id, true, { isNext: true });
      } else if (ev.key === "ArrowLeft" && idx > 0) {
        jumpOrHurryToStop(seq[idx - 1].id, true, { isPrev: true });
      }
    }
  });

  /* ==========================================================================
   * Selection, Overview & Filter Transitions
   * ========================================================================== */
  function updateHash() {
    try {
      const parts = [];
      if (state.tripFilter !== "all") parts.push("trip=" + encodeURIComponent(state.tripFilter));
      if (state.selectedId) parts.push("stop=" + encodeURIComponent(state.selectedId));
      const next = parts.length ? "#" + parts.join("&") : location.pathname + location.search;
      history.replaceState(null, "", next);
    } catch (_) {}
  }

  function renderOverview() {
    state.selectedId = null;
    pinMap.forEach(el => el.classList.remove("selected"));
    landmarkElMap.forEach(({ g }) => g.classList.remove("active"));
    updateRoutesAndTimeline(null);
    const seq = tourSequenceStops();
    tourFill.style.width = "0%";
    tourCounter.textContent = `0 / ${seq.length}`;

    const html = buildOverviewHtml();
    desktopPanel.innerHTML = html;
    desktopPanel.scrollTop = 0;
    sheetBody.innerHTML = html;
    sheetBody.scrollTop = 0;
    bindPanelContent(desktopPanel, null);
    bindPanelContent(sheetBody, null);
    syncDexBadges();
    updateHash();
  }

  function goOverview() {
    stopAutoTour();
    renderOverview();
    if (isMobileView()) setSheetState("expanded");
  }

  function selectStop(id, openSheet, walkOpts) {
    const s = STOPS.find(x => x.id === id);
    if (!s) return;
    const seq = tourSequenceStops();
    let idx = seq.findIndex(x => x.id === id);
    if (idx === -1) {
      applyTripFilter("all", { skipRender: true, keepSelection: true });
      idx = STOPS.findIndex(x => x.id === id);
    }
    const activeSeq = tourSequenceStops();

    state.selectedId = id;
    state.carouselIdx = 0;

    if (state.layerFilter === "pure") {
      state.layerFilter = "all";
      document.body.classList.remove("pure-mode");
      renderFiltersAndLegend();
    }

    pinMap.forEach((el, k) => el.classList.toggle("selected", k === id));
    landmarkElMap.forEach(({ g, lm }) => g.classList.toggle("active", landmarkMatchesStop(lm, id)));
    updateRoutesAndTimeline(s, walkOpts);

    tourFill.style.width = (((idx + 1) / Math.max(1, activeSeq.length)) * 100).toFixed(1) + "%";
    tourCounter.textContent = `${idx + 1} / ${activeSeq.length}`;

    const html = buildStopHtml(s);
    desktopPanel.innerHTML = html;
    desktopPanel.scrollTop = 0;
    sheetBody.innerHTML = html;
    sheetBody.scrollTop = 0;
    bindPanelContent(desktopPanel, s);
    bindPanelContent(sheetBody, s);
    updateHash();

    if (openSheet && isMobileView() && state.sheetState === "closed") {
      setSheetState("peek");
    }
    gaTrack("story_stop_select", { stop_id: s.id, trip_id: s.tripId, stop_title: s.title });
  }

  function applyTripFilter(tripId, opts) {
    state.tripFilter = tripId || "all";
    if (state.layerFilter === "pure") {
      state.layerFilter = "all";
      document.body.classList.remove("pure-mode");
    }
    if (!(opts && opts.keepSelection)) {
      hideWalker();
    }

    const trip = TRIP_BY_ID[state.tripFilter];
    if (trip && trip.camera) {
      applyCamera(computeCameraFromPreset(trip.camera));
    } else {
      applyCamera({ scale: 1, tx: 0, ty: 0 });
    }

    renderFiltersAndLegend();
    renderTimeline();
    syncPinVisibility();

    if (!(opts && opts.skipRender)) {
      if (opts && opts.keepSelection && state.selectedId) {
        const cur = STOPS.find(x => x.id === state.selectedId);
        if (cur && (state.tripFilter === "all" || cur.tripId === state.tripFilter)) {
          selectStop(cur.id, false);
          return;
        }
      }
      renderOverview();
    }
    gaTrack("story_trip_filter", { trip_id: state.tripFilter });
  }

  function toggleLayerFilter(mode) {
    if (mode === "pure") {
      state.layerFilter = state.layerFilter === "pure" ? "all" : "pure";
      if (state.layerFilter === "pure") {
        stopAutoTour();
        hideWalker();
      }
      document.body.classList.toggle("pure-mode", state.layerFilter === "pure");
    } else if (mode === "city") {
      state.layerFilter = state.layerFilter === "city" ? "all" : "city";
      document.body.classList.remove("pure-mode");
    }
    renderFiltersAndLegend();
    syncPinVisibility();
  }

  /* ==========================================================================
   * Mobile Bottom Sheet Drag Gesture
   * ========================================================================== */
  function setSheetState(st) {
    state.sheetState = st;
    bottomSheet.style.transform = "";
    bottomSheet.classList.remove("peek", "expanded", "dragging");
    if (st === "closed") {
      sheetBackdrop.classList.remove("open");
    } else {
      sheetBackdrop.classList.add("open");
      bottomSheet.classList.add(st);
      sheetHint.textContent = st === "peek" ? "上拉展開全文 · 下拉關閉" : "下拉收合看地圖";
    }
  }

  let dragStartY = 0, dragDeltaY = 0, dragBasePct = 44, isDraggingSheet = false;
  sheetGrabBar?.addEventListener("touchstart", e => {
    if (e.target === sheetCloseBtn) return;
    dragStartY = e.touches[0].clientY;
    dragDeltaY = 0;
    dragBasePct = state.sheetState === "expanded" ? 0 : 44;
    isDraggingSheet = true;
    bottomSheet.classList.add("dragging");
  }, { passive: true });

  sheetGrabBar?.addEventListener("touchmove", e => {
    if (!isDraggingSheet) return;
    dragDeltaY = e.touches[0].clientY - dragStartY;
    const h = bottomSheet.offsetHeight || window.innerHeight * 0.88;
    const pct = clamp(dragBasePct + (dragDeltaY / h) * 100, 0, 100);
    bottomSheet.style.transform = `translateY(${pct.toFixed(1)}%)`;
  }, { passive: true });

  sheetGrabBar?.addEventListener("touchend", () => {
    if (!isDraggingSheet) return;
    isDraggingSheet = false;
    bottomSheet.classList.remove("dragging");
    bottomSheet.style.transform = "";
    if (Math.abs(dragDeltaY) < 12) {
      setSheetState(state.sheetState === "peek" ? "expanded" : "peek");
      return;
    }
    if (dragDeltaY < -55) setSheetState("expanded");
    else if (dragDeltaY > 95) setSheetState(state.sheetState === "expanded" ? "peek" : "closed");
    else setSheetState(state.sheetState);
  });

  sheetGrabBar?.addEventListener("click", e => {
    if (e.target === sheetCloseBtn) return;
    if (Math.abs(dragDeltaY) < 8) setSheetState(state.sheetState === "peek" ? "expanded" : "peek");
  });
  sheetCloseBtn?.addEventListener("click", () => { stopAutoTour(); setSheetState("closed"); });
  sheetBackdrop?.addEventListener("click", () => { stopAutoTour(); setSheetState("closed"); });
  document.getElementById("mobileOverviewBtn")?.addEventListener("click", () => goOverview());

  /* ==========================================================================
   * Auto-Tour Relay Controller (走到 -> 停留 -> 走下一站)
   * ========================================================================== */
  function clearTourPlaybackUI() {
    state.tourPlaying = false;
    if (walker.dwellTimer) {
      clearTimeout(walker.dwellTimer);
      walker.dwellTimer = null;
    }
    if (tourToggleBtn) {
      tourToggleBtn.classList.remove("playing");
      tourToggleBtn.textContent = "▶ 自動導覽";
    }
  }

  function pauseAutoTour() {
    clearTourPlaybackUI();
    if (walker.phase === "leg") {
      if (walker.rafId) {
        cancelAnimationFrame(walker.rafId);
        walker.rafId = null;
      }
      walker.paused = true;
      walker.el?.classList.remove("walking", "hopping");
      walker.el?.classList.add("paused");
    }
  }

  function stopAutoTour() {
    clearTourPlaybackUI();
    walker.paused = false;
    walker.pendingJumpId = null;
    walker.onArrive = null;
  }

  function makeTourArriveHandler(seq, idx) {
    return function () {
      if (!state.tourPlaying) return;
      const stop = seq[idx];
      if (idx >= seq.length - 1) {
        onTourCompleted(seq);
        walker.phase = "end";
        walker.paused = false;
        walker.hurry = false;
        clearTourPlaybackUI();
        return;
      }
      const baseDwell = stop && stop.type === "city" ? 3600 : 2400;
      const delay = reducedMotion() ? 240 : Math.round(baseDwell / state.tourSpeed);
      walker.dwellTimer = setTimeout(() => {
        walker.dwellTimer = null;
        if (!state.tourPlaying) return;
        const nextIdx = idx + 1;
        walker.tourIdx = nextIdx;
        selectStop(seq[nextIdx].id, true, { onArrive: makeTourArriveHandler(seq, nextIdx) });
      }, delay);
    };
  }

  function resumePausedTour() {
    const seq = walker.tourSeq.length ? walker.tourSeq : tourSequenceStops();
    if (!seq.length) return;
    const idx = clamp(walker.tourIdx >= 0 ? walker.tourIdx : seq.findIndex(s => s.id === (walker.targetStop && walker.targetStop.id)), 0, seq.length - 1);
    state.tourPlaying = true;
    if (tourToggleBtn) {
      tourToggleBtn.classList.add("playing");
      tourToggleBtn.textContent = "⏸ 暫停導覽";
    }
    walker.tourSeq = seq;
    walker.tourIdx = idx;
    walker.onArrive = makeTourArriveHandler(seq, idx);
    resumeLegLoop();
  }

  function startAutoTourFromIndex(startIdx) {
    const seq = tourSequenceStops();
    if (!seq.length) return;
    stopAutoTour();
    state.tourPlaying = true;
    if (tourToggleBtn) {
      tourToggleBtn.classList.add("playing");
      tourToggleBtn.textContent = "⏸ 暫停導覽";
    }
    const curIdx = clamp(startIdx || 0, 0, seq.length - 1);
    walker.tourSeq = seq;
    walker.tourIdx = curIdx;
    const freshStart = walker.phase === "end" || !state.selectedId || curIdx === 0;
    selectStop(seq[curIdx].id, true, {
      freshStart,
      onArrive: makeTourArriveHandler(seq, curIdx)
    });
    gaTrack("story_autotour_start", { trip_id: state.tripFilter });
  }

  tourToggleBtn?.addEventListener("click", () => {
    if (state.tourPlaying) {
      pauseAutoTour();
    } else if (walker.paused && walker.phase === "leg") {
      resumePausedTour();
    } else {
      const seq = tourSequenceStops();
      let idx = state.selectedId ? seq.findIndex(s => s.id === state.selectedId) : 0;
      if (idx < 0 || idx >= seq.length - 1 || walker.phase === "end") idx = 0;
      startAutoTourFromIndex(idx);
    }
  });

  tourSpeedBtn?.addEventListener("click", () => {
    const i = SPEEDS.indexOf(state.tourSpeed);
    state.tourSpeed = SPEEDS[(i + 1) % SPEEDS.length];
    tourSpeedBtn.textContent = state.tourSpeed + "x";
  });

  filterBar?.addEventListener("click", ev => {
    const btn = ev.target.closest(".filter-btn");
    if (!btn) return;
    stopAutoTour();
    if (btn.dataset.trip) applyTripFilter(btn.dataset.trip);
    else if (btn.dataset.layer) toggleLayerFilter(btn.dataset.layer);
  });

  document.getElementById("brandSealBtn")?.addEventListener("click", () => {
    stopAutoTour();
    applyTripFilter("all");
  });

  /* ==========================================================================
   * 共用互動地圖切換選單（讀取 atlas/registry.js）
   * ========================================================================== */
  function mountAtlasSwitcher() {
    const reg = window.ATLAS_REGISTRY;
    if (!Array.isArray(reg) || !reg.length) return;
    const host = document.querySelector(".nav-home-pills");
    if (!host || host.querySelector(".atlas-switcher")) return;

    const resolveUrl = typeof window.resolveAtlasUrl === "function"
      ? window.resolveAtlasUrl
      : (e, p) => (e.external ? e.path : p + e.path);

    const wrap = document.createElement("div");
    wrap.className = "atlas-switcher";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "home-pill atlas-switcher-btn";
    btn.setAttribute("aria-haspopup", "menu");
    btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = '🗺️ 切換地圖 <span class="atlas-switcher-caret" aria-hidden="true">▾</span>';

    const menu = document.createElement("div");
    menu.className = "atlas-switcher-menu";
    menu.setAttribute("role", "menu");
    menu.hidden = true;

    reg.forEach(entry => {
      const a = document.createElement("a");
      const isCur = entry.id === CFG.id;
      a.className = "atlas-switcher-item" + (isCur ? " active" : "");
      a.setAttribute("role", "menuitem");
      if (isCur) a.setAttribute("aria-current", "page");
      a.href = resolveUrl(entry, "../../");
      if (entry.external) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      a.innerHTML = `
        <span class="atlas-switcher-flag">${esc(entry.flag || "🗺️")}</span>
        <span class="atlas-switcher-text">
          <strong>${esc(entry.name)}${entry.external ? " ↗" : ""}</strong>
          <small>${esc(entry.tripsLabel || "")}</small>
        </span>
        ${isCur ? '<span class="atlas-switcher-now">目前</span>' : ""}
      `;
      a.addEventListener("click", () => {
        if (!isCur) {
          gaTrack("story_atlas_switch", { from: CFG.id, to: entry.id, external: Boolean(entry.external) });
        }
        closeMenu();
      });
      menu.appendChild(a);
    });

    function setOpen(open) {
      menu.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      wrap.classList.toggle("open", open);
      if (open) {
        menu.style.left = "";
        menu.style.right = "";
        const bRect = btn.getBoundingClientRect();
        const mWidth = Math.min(280, window.innerWidth - 24);
        if (bRect.left + mWidth > window.innerWidth - 12 && bRect.right - mWidth >= 12) {
          menu.style.left = "auto";
          menu.style.right = "0";
        } else if (bRect.right - mWidth < 12) {
          menu.style.left = "0";
          menu.style.right = "auto";
        }
      }
    }
    function closeMenu() { setOpen(false); }

    btn.addEventListener("click", ev => {
      ev.stopPropagation();
      setOpen(menu.hidden);
    });
    document.addEventListener("click", ev => {
      if (!menu.hidden && !wrap.contains(ev.target)) closeMenu();
    });
    document.addEventListener("keydown", ev => {
      if (ev.key === "Escape" && !menu.hidden) {
        closeMenu();
        btn.focus();
      }
    });

    wrap.appendChild(btn);
    wrap.appendChild(menu);
    host.appendChild(wrap);
  }

  /* ==========================================================================
   * Boot
   * ========================================================================== */
  function boot() {
    if (mapBaseImg && CFG.baseMap) mapBaseImg.src = CFG.baseMap;
    const svgRouteEl = document.getElementById("routeSvg");
    const svgLmEl = document.getElementById("landmarksSvg");
    const svgTravEl = document.getElementById("travelerSvg");
    if (svgRouteEl) svgRouteEl.setAttribute("viewBox", `0 0 ${VB_W} ${VB_H}`);
    if (svgLmEl) svgLmEl.setAttribute("viewBox", `0 0 ${VB_W} ${VB_H}`);
    if (svgTravEl) svgTravEl.setAttribute("viewBox", `0 0 ${VB_W} ${VB_H}`);

    initSvgRoutes();
    renderLandmarks();
    renderFiltersAndLegend();
    renderTimeline();
    renderPins();
    mountStoryMumu();
    mountStoryDexBtn();
    mountAtlasSwitcher();

    if (mapStage && !document.getElementById("pureExitBtn")) {
      const pureBtn = document.createElement("button");
      pureBtn.type = "button";
      pureBtn.className = "pure-exit-btn";
      pureBtn.id = "pureExitBtn";
      pureBtn.textContent = "✕ 結束純賞地圖";
      pureBtn.addEventListener("pointerdown", ev => ev.stopPropagation());
      pureBtn.addEventListener("click", ev => {
        ev.stopPropagation();
        toggleLayerFilter("pure");
      });
      mapStage.appendChild(pureBtn);
    }
    initMapDragPan();

    window.addEventListener("storage", e => {
      if (!e || e.key === BAG_KEY) refreshPanelTreasureUI();
    });

    // Parse URL hash (#trip=...&stop=...&pure=1)
    let initTrip = "all";
    let initStop = "";
    let initPure = false;
    if (location.hash && location.hash.length > 1) {
      location.hash.slice(1).split("&").forEach(kv => {
        const [k, v] = kv.split("=");
        if (k === "trip" && v && TRIP_BY_ID[decodeURIComponent(v)]) initTrip = decodeURIComponent(v);
        if (k === "stop" && v) initStop = decodeURIComponent(v);
        if (k === "pure" && v === "1") initPure = true;
      });
    }

    if (initTrip !== "all") {
      applyTripFilter(initTrip, { skipRender: !initStop });
    } else {
      applyCamera({ scale: 1, tx: 0, ty: 0 }, true);
      if (!initStop) renderOverview();
    }

    if (initStop && STOPS.some(s => s.id === initStop)) {
      selectStop(initStop, true);
    } else {
      if (initTrip !== "all") renderOverview();
      if (initPure) toggleLayerFilter("pure");
    }
  }

  window.StoryMumu = {
    getState: () => ({
      phase: walker.phase,
      hasRaf: Boolean(walker.rafId),
      hasTimer: Boolean(walker.dwellTimer),
      paused: walker.paused,
      hurry: walker.hurry,
      face: walker.face,
      pos: walker.pos ? { x: Number(walker.pos.x.toFixed(2)), y: Number(walker.pos.y.toFixed(2)) } : null,
      targetStopId: walker.targetStop ? walker.targetStop.id : null,
      tourPlaying: state.tourPlaying,
      tourSpeed: state.tourSpeed,
      walkerCount: document.querySelectorAll("#storyMumu").length,
      walkerVisible: Boolean(walker.el && !walker.el.hidden),
      bag: readBag()
    }),
    openDex,
    readBag,
    getWalkerEl: () => walker.el
  };

  boot();
})();
