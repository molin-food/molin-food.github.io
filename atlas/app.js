/* ============================================================================
 * 美食地圖 3D 地球儀與區域導覽畫冊 — 主站整合引擎 (atlas/app.js)
 * - 立即啟動 MapLibre GL JS v5 3D 地球儀 + 8 大區域即時向量換膚
 * - 非同步背景載入 data.js / diary.js / hours.js / planner.js / photos(.public).js
 * - 完整整合 5 大模式（全部／美食／旅遊日記／搜尋助手／純賞地圖）與 8 區傳送門
 * - 相容 admin.js (?admin=1 後台刪照片、整家店與整個景點)、PR #4/#5 插槽與手機圖鑑
 * ============================================================================ */
(function () {
  "use strict";

  const CFG = window.ATLAS_CONFIG || window.PROTO_CONFIG;
  const BASE = typeof window.ATLAS_BASE === "string" ? window.ATLAS_BASE : "./";
  const REGIONS = CFG.REGIONS;
  const REGION_BY_ID = CFG.REGION_BY_ID;
  const MUMU_STICKERS = CFG.MUMU_STICKERS;

  const IS_LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const ADMIN_ENABLED = /[?&]admin=1(&|$)/.test(location.search);
  const DAY_COLORS = ["#cf4224", "#29598b", "#c68e32", "#1d6f63", "#7a1f2b", "#b8431b", "#0f766e", "#6d28d9"];
  const TW_DIARY_REGIONS = ["北部", "東北岸・宜蘭", "山區", "東部", "中部", "南部", "離島"];

  // 搜尋助手選項對照表（與 main 分頁與 planner.js 100% 相容）
  const DEST_G = [
    { name: "日本", groups: ["日本"], region: "日本" },
    { name: "台灣", groups: ["台灣"], region: "台灣" },
    { name: "歐洲", groups: ["歐洲", "英國"], region: "歐洲" },
    { name: "北美洲", groups: ["北美"], region: "北美" },
    { name: "非洲", groups: ["非洲"], region: "非洲" },
    { name: "其他亞洲", groups: ["其他亞洲"], region: "其他亞洲" }
  ];
  function destGroupForRegion(rg) {
    if (!rg) return null;
    if (rg.id === "north-america") return DEST_G.find(g => g.name === "北美洲");
    if (["korea", "hk-macau", "southeast-asia", "other-asia"].includes(rg.id)) return DEST_G.find(g => g.name === "其他亞洲");
    return DEST_G.find(g => g.name === rg.name) || null;
  }
  const PF_WHO = ["朋友／家人", "情侶", "親子", "長輩"];
  const PF_PACE = ["悠閒", "適中", "緊湊"];
  const PF_THEMES = [["leaf", "楓葉"], ["sakura", "櫻花"], ["onsen", "溫泉"], ["night", "夜景"], ["shop", "購物"]];
  const PF_LIKES = ["拉麵", "燒肉", "壽司", "鰻魚", "海鮮", "蕎麥麵", "烏龍麵", "牛排", "火鍋", "咖啡", "抹茶", "甜點"];
  const PF_PREFS = [["nature", "自然風景"], ["heritage", "建築古蹟"], ["fun", "娛樂玩樂"], ["museum", "博物館藝文"], ["market", "市場小吃"], ["view", "觀景夜景"]];
  const LV_TXT = ["0 不排", "1 很少", "2 少一點", "3 一般", "4 多一點", "5 只排"];
  const PRICES = [
    ["50以下", "50 以下"], ["50-100", "50-100"], ["100-300", "100-300"],
    ["300-600", "300-600"], ["600-1000", "600-1,000"],
    ["1000-3000", "1,000-3,000"], ["3000以上", "3,000 以上"]
  ];
  const MODE_LABELS = { all: "全部", food: "美食", diary: "旅遊日記", planner: "搜尋助手", pure: "純賞地圖" };
  const ASSISTANT_LABELS = { plan: "排行程", spots: "景點推薦", food: "美食推薦" };
  function gaTrack(name, params) {
    if (window.MolinGA && typeof window.MolinGA.track === "function") {
      window.MolinGA.track(name, params);
    }
  }

  const state = {
    dataLoaded: false,
    region: "global",
    mode: "all",       // all | food | diary | planner | pure
    prevMode: "all",
    mapReady: false,
    webglFailed: false,
    spinActive: true,
    spinRaf: null,
    // 美食與探索篩選
    activeSubFilter: null,
    foodSearch: "",
    foodGroup: "全部",
    foodCat: "全部",
    foodArea: "全部",
    foodPrice: "全部",
    foodOpenOnly: false,
    foodNear: null,
    foodNearKm: 0,
    nearMsg: "",
    foodMinStar: 0,
    foodLimit: 60,
    searchTimer: null,
    imeComposing: false,
    selectedShopId: null,
    selectedSpotId: null,
    // 旅遊日記
    diaryTwRegion: "全部",
    activeTrip: null,
    activeDayIdx: -1,  // -1 = 總覽（花費總表 + 全部路徑）
    showNoDiaryTrips: false,
    // 三合一搜尋助手（排行程 / 景點推薦 / 美食推薦）
    assistantPage: "plan", // plan | spots | food
    assistantFormCollapsed: false,
    assistantForm: {
      step: 1,
      groups: [],
      cities: [],
      start: "",
      end: "",
      days: "",
      people: 2,
      who: "",
      pace: "",
      themes: [],
      prefLv: {},
      night: true,
      breakfast: false,
      late: false,
      dessert: "",
      hotel: "",
      stars: "3.5",
      budget: "0",
      likes: [],
      avoid: "",
      note: ""
    },
    assistantResults: { plan: null, spots: null, food: null },
    planDayFilter: -1,
    planHoverItems: [],
    // 導覽與視覺圖層
    tourStops: [],
    tourIdx: -1,
    tourPlaying: false,
    tourSpeedIdx: 0,
    tourTimer: null,
    travelerRaf: null,
    geoCache: {},
    backTo: null,
    storyReturn: null
  };

  const SPEED_OPTIONS = [
    { label: "1x", ms: 6000 },
    { label: "1.5x", ms: 4000 },
    { label: "2x", ms: 2600 }
  ];

  const DB = {
    restaurants: [],
    spots: [],
    trips: [],
    spotById: {},
    shopById: {},
    shopByNameNorm: {},
    regionStats: {},
    categoriesByRegion: {}
  };

  let map = null;
  let medallionMarkers = [];
  let routePinMarkers = [];
  let mumuMarker = null;

  const TURN_DIRS = ["front", "front_right", "right", "back_right", "back", "back_left", "left", "front_left"];
  const MUMU_TURN_BASE = (typeof window.ATLAS_BASE === "string" ? window.ATLAS_BASE : "./") + "assets/mumu/turn/";
  let mumuTurnReady = null;
  const mumuWalker = {
    marker: null,
    el: null,
    inEl: null,
    bubbleEl: null,
    frames: [],
    rafId: null,
    lngLat: null,
    face: 0,
    hurry: false,
    walking: false
  };

  /* ==========================================================================
   * 基礎工具與旗幟圖片渲染（修正 Windows 國旗顯示為字母問題）
   * ========================================================================== */
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const RE_FLAGS = /(?:\uD83C[\uDDE6-\uDDFF]){2}|🏴(?:\uDB40[\uDC61-\uDC7A])+\uDB40\uDC7F?/g;
  function flagUrl(f) {
    const cps = Array.from(f).map(c => c.codePointAt(0));
    let code = "";
    if (cps[0] === 0x1F3F4) {
      const tag = cps.slice(1).filter(c => c >= 0xE0061 && c <= 0xE007A).map(c => String.fromCharCode(c - 0xE0000)).join("");
      if (tag.length >= 4) code = tag.slice(0, 2) + "-" + tag.slice(2);
    } else if (cps.length === 2 && cps[0] >= 0x1F1E6 && cps[0] <= 0x1F1FF) {
      code = cps.map(c => String.fromCharCode(c - 0x1F1E6 + 97)).join("");
    }
    return code ? `https://flagcdn.com/w40/${code}.png` : "";
  }

  function flagHtml(v) {
    return esc(v).replace(RE_FLAGS, f => {
      const u = flagUrl(f);
      return u ? `<img class="flag-img" src="${u}" alt="${esc(f)}" loading="lazy" onerror="this.style.display='none'" />` : esc(f);
    });
  }

  function iconHtml(icon) {
    const u = flagUrl(String(icon || ""));
    return u ? `<img class="flag-img" src="${u}" alt="${esc(icon)}" loading="lazy" />` : esc(icon);
  }

  function showToast(msg) {
    const el = document.getElementById("atlas-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function normName(s) {
    return String(s || "").replace(/\s*(?:⭐️?|🌟).*$/, "").replace(/[（(][^）)]*[）)]/g, "").replace(/\s+/g, "").toLowerCase();
  }

  function resolvePhoto(path) {
    if (!path) return "";
    if (/^(https?:)?\/\//i.test(path) || path.startsWith("./") || path.startsWith("../")) return path;
    return BASE + path.replace(/^\/+/, "");
  }

  function isMobile() {
    return window.innerWidth < 960;
  }

  function getMapPadding() {
    if (isMobile()) {
      const collapsed = document.getElementById("side-panel")?.classList.contains("sheet-collapsed");
      return { top: 118, bottom: collapsed ? 130 : Math.min(340, Math.round(window.innerHeight * 0.50)), left: 24, right: 24 };
    }
    if (document.body.classList.contains("pure-mode")) {
      return { top: 90, bottom: 90, left: 40, right: 40 };
    }
    return {
      top: document.body.classList.contains("has-timeline") ? 132 : 90,
      bottom: 92,
      left: 444,
      right: 40
    };
  }

  function fmtDate(d) {
    return String(d || "").replace(/-/g, "/");
  }

  function havKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function groupOf(r) {
    const CATS = window.CATEGORIES || {};
    return r.group || (CATS[r.category] && CATS[r.category].group) || "其他";
  }

  function emojiOf(r) {
    const CATS = window.CATEGORIES || {};
    return (CATS[r.category] && CATS[r.category].emoji) || window.DEFAULT_EMOJI || "🍽️";
  }

  function starStr(n) {
    return typeof n === "number" ? `★ ${n.toFixed(1)}` : "";
  }

  function shopStar(r) {
    return starStr(r.rating) || (r.tier ? (/\d/.test(r.tier) ? "★ " : "") + r.tier : "") || r.grade || "";
  }

  function mapsUrl(r) {
    if (r.mapsUrl) return r.mapsUrl;
    const q = r.name + (r.address ? " " + r.address : "");
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  }

  function priceKey(cost) {
    const s = String(cost || "").replace(/,/g, "");
    if (!s) return "";
    if (/50以下|NT\$0-50\//.test(s)) return "50以下";
    if (/3000以上/.test(s)) return "3000以上";
    const m = s.match(/NT\$(\d+)-(\d+)/);
    return m ? `${m[1]}-${m[2]}` : "";
  }

  function hm(m) {
    const norm = ((m % 1440) + 1440) % 1440;
    return `${String(Math.floor(norm / 60)).padStart(2, "0")}:${String(norm % 60).padStart(2, "0")}`;
  }

  // 回傳 { open: true/false/null, until: "21:00" }；null＝沒有營業時間資料
  function openNow(r, now) {
    if (!r || r.closed) return { open: false };
    const H = window.HOURS;
    const w = H && H.shop && H.shop[r.id];
    if (!Array.isArray(w) || w.length < 2) return { open: null };
    const dt = now || new Date();
    const t = dt.getHours() * 60 + dt.getMinutes();
    const dow = dt.getDay();
    const o = w[0];
    let c = w[1];
    if (c <= o) c += 1440;
    const off = Array.isArray(w[3]) ? w[3] : [];
    if (t >= o && t < c && off.indexOf(dow) < 0) {
      return { open: true, until: c >= 1440 && o <= 0 ? "" : hm(c) };
    }
    if (c > 1440 && t + 1440 < c && off.indexOf((dow + 6) % 7) < 0) {
      return { open: true, until: hm(c) };
    }
    return { open: false };
  }

  function openBadgeHtml(r, now) {
    if (!r || r.closed) return "";
    const st = openNow(r, now);
    if (st.open === true) {
      return `<span class="open-badge is-open">🟢 營業中${st.until ? `（到 ${esc(st.until)}）` : ""}</span>`;
    }
    if (st.open === false) {
      return `<span class="open-badge is-closed">休息中</span>`;
    }
    return "";
  }

  // ---- 我的評分 vs Google 評分 / 附近・現在有開・4★+ / 抽籤機 ----
  const NEAR_MIN = 4.0;
  const NEAR_STEPS = [1.5, 3, 5, 10, 20];
  const NEAR_WANT = 8;
  let meMarker = null;
  let drawRecent = [];
  let drawPickId = "";
  let drawSpinTok = 0;

  function shopScore(r) {
    if (!r) return 0;
    if (typeof r.rating === "number") return r.rating;
    const m = r.tier && String(r.tier).match(/(\d(?:\.\d)?)\s*[-～~]\s*(\d(?:\.\d)?)/);
    if (m) return (parseFloat(m[1]) + parseFloat(m[2])) / 2;
    return (r.tier && /^\d(\.\d)?$/.test(r.tier)) ? parseFloat(r.tier) : (Number(r.score) || 0);
  }

  function gInfo(r) {
    const H = window.HOURS;
    const e = H && H.g && H.g[r.id];
    if (!e) return null;
    const go = H.go;
    const mine = shopScore(r);
    const d = (typeof go === "number" && mine && (e[1] || 0) >= 20)
      ? Math.round((mine - e[0] - go) * 10) / 10
      : 0;
    return { g: e[0], n: e[1] || 0, d };
  }

  function gapHtml(r, short) {
    const x = gInfo(r);
    if (!x) return "";
    const g = `Google ★${x.g.toFixed(1)}${short ? "" : `（${x.n.toLocaleString()} 則）`}`;
    if (x.d >= 0.5) {
      return `<span class="gap up" title="扣掉我平常和 Google 的差距後，我給的分數還比 Google 高 ${x.d.toFixed(1)}">💎 私房 +${x.d.toFixed(1)}</span> ${esc(g)}`;
    }
    if (x.d <= -0.5) {
      return `<span class="gap down" title="扣掉我平常和 Google 的差距後，我給的分數比 Google 低 ${(-x.d).toFixed(1)}">🤔 比 Google 低 ${(-x.d).toFixed(1)}</span> ${esc(g)}`;
    }
    return `<span class="gap-g">${esc(g)}</span>`;
  }

  function nearMetaHtml(r) {
    if (!state.foodNear || r._km == null) return "";
    const d = r._km < 1 ? `${Math.round(r._km * 1000 / 10) * 10} m` : `${r._km.toFixed(1)} km`;
    const o = r._open && r._open.open
      ? `<span class="near-open">營業中${r._open.until ? `（到 ${esc(r._open.until)}）` : ""}</span>`
      : `<span class="near-unk">營業時間未確認</span>`;
    return `<span class="near-dist">${d}</span> · ${o} · `;
  }

  function computeNearRows(now) {
    if (!state.foodNear) return [];
    const me = state.foodNear;
    const dt = now || new Date();
    const pool = [];
    DB.restaurants.forEach(r => {
      if (r.closed || !r._hasCoord || shopScore(r) < NEAR_MIN) return;
      const st = openNow(r, dt);
      if (st.open === false) return;
      r._km = havKm(me.lat, me.lng, r.lat, r.lng);
      r._open = st;
      if (r._km <= NEAR_STEPS[NEAR_STEPS.length - 1]) pool.push(r);
    });
    let km = NEAR_STEPS[0];
    let rows = [];
    for (let i = 0; i < NEAR_STEPS.length; i++) {
      km = NEAR_STEPS[i];
      rows = pool.filter(r => r._km <= km);
      if (rows.length >= NEAR_WANT) break;
    }
    rows.sort((a, b) => {
      const ka = a._open && a._open.open ? 0 : 1;
      const kb = b._open && b._open.open ? 0 : 1;
      return ka - kb || a._km - b._km;
    });
    state.foodNearKm = km;
    return rows;
  }

  function updateMeMarker() {
    if (!map || state.webglFailed || !window.maplibregl) return;
    if (!state.foodNear) {
      if (meMarker) { meMarker.remove(); meMarker = null; }
      return;
    }
    if (!meMarker) {
      const el = document.createElement("div");
      el.className = "me-dot";
      el.innerHTML = '<div class="me-dot-inner" title="目前定位"></div>';
      meMarker = new maplibregl.Marker({ element: el, anchor: "center" });
    }
    meMarker.setLngLat([state.foodNear.lng, state.foodNear.lat]).addTo(map);
  }

  function nearOff() {
    if (!state.foodNear && !state.nearMsg) return;
    state.foodNear = null;
    state.foodNearKm = 0;
    state.nearMsg = "";
    updateMeMarker();
  }

  function activateNearbyAt(lat, lng, options) {
    stopSpin();
    state.foodNear = { lat, lng };
    state.nearMsg = "";
    state.foodLimit = 60;
    if (state.mode !== "food") {
      state.mode = "food";
      document.body.classList.remove("pure-mode");
      updateModeButtons();
    }
    updateMeMarker();
    if (map && !state.webglFailed && !(options && options.skipFly)) {
      map.flyTo({ center: [lng, lat], zoom: 14, pitch: 28, padding: getMapPadding(), duration: 950, essential: true });
    }
    renderPanel();
    refreshMapData();
  }

  function requestNearby(rg) {
    if (!navigator.geolocation) {
      state.nearMsg = "這個瀏覽器不支援 GPS 定位功能。";
      renderPanel();
      return;
    }
    state.nearMsg = "正在取得定位…";
    renderPanel();
    navigator.geolocation.getCurrentPosition(pos => {
      gaTrack("food_filter_near", { region: (rg && rg.id) || state.region });
      activateNearbyAt(pos.coords.latitude, pos.coords.longitude);
    }, err => {
      state.foodNear = null;
      state.nearMsg = err && err.code === 1
        ? "尚未允許定位權限，請到瀏覽器設定開啟後再試一次。"
        : "暫時無法取得定位，請稍後再試。";
      updateMeMarker();
      renderPanel();
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  }

  function applyNearHash() {
    const m = /^#near=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(location.hash || "");
    if (!m) return false;
    const lat = Number(m[1]);
    const lng = Number(m[2]);
    if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return false;
    activateNearbyAt(lat, lng);
    return true;
  }

  function foodSearchHaystack(r) {
    const hay = [r.name, r.category, groupOf(r), r.region, r.area, r.summary, r.address, r.cost || ""].concat(r.info || []);
    const gi = gInfo(r);
    if (gi && gi.d >= 0.5) hay.push("私房");
    if (gi && gi.d <= -0.5) hay.push("比google低 名氣大於實力");
    (r.visits || []).forEach(v => {
      if (v.cost) hay.push(v.cost);
      (v.lines || []).forEach(l => { if (l.t === "dish") hay.push(l.name); });
    });
    return hay.join(" ").toLowerCase();
  }

  function shortShopName(n) {
    const s = String(n || "");
    const parts = s.length > 18 ? s.split(/\s*[\/｜|]\s*|\s+-\s+/) : null;
    return (parts && parts[0]) || s;
  }

  function drawPickOne(pool) {
    let fresh = pool.filter(r => drawRecent.indexOf(r.id) < 0);
    if (!fresh.length) { drawRecent = []; fresh = pool; }
    let tot = 0;
    const weights = fresh.map(r => {
      const s = Math.max(0.1, Math.min(5, shopScore(r)) - 3);
      const w = s * s;
      tot += w;
      return w;
    });
    let x = Math.random() * tot;
    for (let i = 0; i < fresh.length; i++) {
      x -= weights[i];
      if (x <= 0) return fresh[i];
    }
    return fresh[fresh.length - 1];
  }

  function drawLabelHtml(r) {
    const meta = [shopStar(r), r.category, r.region || r.area, r.cost || "", state.foodNear && r._km != null ? `${r._km.toFixed(1)} km` : ""]
      .filter(Boolean).map(esc).join(" · ");
    return `${esc(shortShopName(r.name))}<small>${meta}</small>`;
  }

  function runGlobeDraw(rg) {
    const box = document.getElementById("globe-draw-box");
    if (!box) return;
    const now = new Date();
    const base = state.foodNear
      ? computeNearRows(now)
      : DB.restaurants.filter(r => matchFoodFilter(r, rg.id, now));
    const pool = base.filter(r => !r.closed && !r.low && shopScore(r) >= 3.5);
    box.hidden = false;
    drawSpinTok++;
    const tok = drawSpinTok;
    if (!pool.length) {
      box.className = "globe-drawbox";
      box.innerHTML = `<div class="dname">這個範圍沒有 3.5★ 以上、還有營業的店<small>換個分類、價位或區域再抽</small></div><button type="button" data-gd="x" aria-label="關閉">×</button>`;
      return;
    }
    const pick = drawPickOne(pool);
    drawPickId = pick.id;
    drawRecent.push(pick.id);
    if (drawRecent.length > 8) drawRecent.shift();
    if (MumuDex && typeof MumuDex.onDraw === "function") MumuDex.onDraw();

    const finish = () => {
      if (tok !== drawSpinTok) return;
      const curBox = document.getElementById("globe-draw-box");
      if (!curBox) return;
      curBox.className = "globe-drawbox";
      curBox.innerHTML = `<div class="dname">🎉 ${drawLabelHtml(pick)}</div><button type="button" class="go" data-gd="go">看這家</button><button type="button" data-gd="again">再抽一次</button><button type="button" data-gd="x" aria-label="關閉">×</button>`;
      curBox.dataset.id = pick.id;
      if (MumuDex && typeof MumuDex.say === "function") {
        MumuDex.say("battle", `抽到了「${shortShopName(pick.name)}」！`, 3600);
      }
      gaTrack("globe_draw_click", { pool: pool.length, region: rg.id });
    };

    const reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reduce || pool.length < 2) {
      finish();
      return;
    }
    box.className = "globe-drawbox rolling";
    let n = 0;
    const steps = 14;
    const spin = () => {
      if (tok !== drawSpinTok) return;
      const curBox = document.getElementById("globe-draw-box");
      if (!curBox) return;
      const sample = pool[Math.floor(Math.random() * pool.length)];
      curBox.innerHTML = `<div class="dname">🎲 ${esc(shortShopName(sample.name))}<small>從目前 ${pool.length} 家精選店裡抽籤…</small></div>`;
      if (++n < steps) setTimeout(spin, 40 + n * 9);
      else finish();
    };
    spin();
  }

  function formatHours(id, isSpot) {
    const H = window.HOURS;
    if (!H) return "";
    const row = isSpot ? (H.spot && H.spot[id]) : (H.shop && H.shop[id]);
    if (!row) return "";
    if (window.Planner && typeof window.Planner.winText === "function" && !Array.isArray(row)) {
      return window.Planner.winText(row);
    }
    if (!Array.isArray(row) || row.length < 2) return "";
    const fmt = m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    let out = `${fmt(row[0])}–${fmt(row[1])}`;
    if (Array.isArray(row[3]) && row[3].length) {
      const wd = "日一二三四五六";
      out += `（週${row[3].map(d => wd[d] || "").join("、")}公休）`;
    }
    return out;
  }

  function findShopByName(name) {
    if (!name) return null;
    if (DB.shopById[name]) return DB.shopById[name];
    const clean = String(name).replace(/\s*(?:⭐️?|🌟).*$/, "").trim();
    if (DB.shopById[clean]) return DB.shopById[clean];
    const n = normName(clean);
    return DB.shopByNameNorm[n] || null;
  }

  /* ==========================================================================
   * window.PhotoUI 模組（100% 相容 admin.js ?admin=1 後台刪照片與燈箱）
   * ========================================================================== */
  const PhotoUI = (function () {
    const GAL = {};
    if (ADMIN_ENABLED) document.body.classList.add("is-admin");

    function list(kind, id) {
      const P = (window.PHOTOS && window.PHOTOS[kind]) || {};
      const a = P[id];
      return Array.isArray(a) ? a.slice() : [];
    }

    function shop(r) {
      if (!r) return [];
      const P = (window.PHOTOS && window.PHOTOS.shop) || {};
      const a = (P[r.id] || P[r.name] || []).slice();
      (r.photos || []).forEach(p => {
        a.push(typeof p === "string" ? { f: p, t: p } : p);
      });
      return a;
    }

    function reg(key, a, title) {
      GAL[key] = { list: a, title: title };
    }

    function thumb(a) {
      return a && a.length ? resolvePhoto(a[0].t || a[0].f) : "";
    }

    function strip(key, a, title, opt) {
      if (!a || !a.length) return "";
      opt = opt || {};
      reg(key, a, title);
      const max = Math.min(opt.max || a.length, a.length);
      return `<div class="${esc(opt.cls || "photos")}">` + a.slice(0, max).map((p, i) => {
        const more = i === max - 1 && a.length > max ? `<b class="ph-more">+${a.length - max}</b>` : "";
        const rawF = p.f || p.t || "";
        const b = `<button type="button" class="ph" data-g="${esc(key)}" data-i="${i}" aria-label="放大照片"><img loading="lazy" src="${esc(resolvePhoto(p.t || p.f))}" alt="${esc(title)}">${more}</button>`;
        return ADMIN_ENABLED
          ? `<span class="ph-w" data-f="${esc(rawF)}">${b}<button type="button" class="ph-x" data-g="${esc(key)}" data-i="${i}" aria-label="刪除／取消刪除這張"></button></span>`
          : b;
      }).join("") + "</div>";
    }

    let lb, img, cap, cur = null, idx = 0, trigger = null;

    function build() {
      lb = document.getElementById("lb");
      img = document.getElementById("lb-img");
      cap = document.getElementById("lb-cap");
      if (!lb) return;
      lb.addEventListener("click", e => {
        const b = e.target.closest("button");
        if (b && b.classList.contains("lb-prev")) show(idx - 1);
        else if (b && b.classList.contains("lb-next")) show(idx + 1);
        else if (b && b.classList.contains("lb-del")) return;
        else if (b || e.target === lb || e.target.tagName === "FIGURE") close();
      });
      let sx = null;
      lb.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
      lb.addEventListener("touchend", e => {
        if (sx === null) return;
        const dx = e.changedTouches[0].clientX - sx;
        sx = null;
        if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
      });
    }

    function show(i) {
      if (!cur || !cur.list.length) return;
      const n = cur.list.length;
      idx = (i % n + n) % n;
      const p = cur.list[idx];
      img.src = resolvePhoto(p.f || p.t);
      img.alt = cur.title || "";
      cap.textContent = (cur.title || "") + (p.d ? " · " + fmtDate(p.d) : "") + (n > 1 ? `（${idx + 1} / ${n}）` : "");
      lb.querySelector(".lb-prev").hidden = lb.querySelector(".lb-next").hidden = n < 2;
      if (n > 1) {
        const q = cur.list[(idx + 1) % n];
        (new Image()).src = resolvePhoto(q.f || q.t);
      }
      if (window.PhotoAdmin && typeof window.PhotoAdmin.onShow === "function") {
        window.PhotoAdmin.onShow();
      }
    }

    function open(key, i) {
      if (!GAL[key] || !GAL[key].list.length) return;
      if (!lb) build();
      if (!lb) return;
      cur = GAL[key];
      lb.hidden = false;
      show(i || 0);
      lb.querySelector(".lb-x")?.focus();
    }

    function close() {
      if (!lb) return;
      lb.hidden = true;
      img.removeAttribute("src");
      if (trigger && document.contains(trigger)) {
        trigger.focus({ preventScroll: true });
      }
    }

    document.addEventListener("click", e => {
      const x = ADMIN_ENABLED && e.target.closest && e.target.closest(".ph-x");
      if (x) {
        e.preventDefault();
        e.stopPropagation();
        if (window.PhotoAdmin) window.PhotoAdmin.toggle(x.getAttribute("data-g"), +x.getAttribute("data-i"));
        return;
      }
      const b = e.target.closest && e.target.closest(".ph");
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      trigger = b;
      open(b.getAttribute("data-g"), +b.getAttribute("data-i"));
    }, true);

    document.addEventListener("keydown", e => {
      if (!lb || lb.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(idx - 1);
      else if (e.key === "ArrowRight") show(idx + 1);
    });

    function item(key, i) {
      const g = GAL[key];
      return g && g.list[i] ? { p: g.list[i], title: g.title, i, n: g.list.length } : null;
    }

    function current() {
      return cur && lb && !lb.hidden ? { p: cur.list[idx], title: cur.title, i: idx, n: cur.list.length } : null;
    }

    return { list, shop, strip, thumb, open, reg, item, current, resolve: resolvePhoto, admin: ADMIN_ENABLED };
  })();
  window.PhotoUI = PhotoUI;

  /* ==========================================================================
   * 資料非同步載入與索引建立（確保 3D 地球先畫面不卡頓）
   * ========================================================================== */
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = () => resolve(true);
      s.onerror = () => reject(new Error("Failed: " + src));
      document.body.appendChild(s);
    });
  }

  async function loadAllDataScripts() {
    const core = ["data.js", "diary.js", "metro.js", "hours.js", "meal_overrides.js", "planner.js"];
    try {
      await Promise.all(core.map(f => loadScript(BASE + f)));
    } catch (_) {}

    if (IS_LOCAL) {
      try { await loadScript(BASE + "photos.js"); } catch (_) {}
    }
    if (!window.PHOTOS) {
      try { await loadScript(BASE + "photos.public.js"); } catch (_) {}
    }

    state.dataLoaded = true;
    indexAllData();
    renderMedallions();

    const dl = state.pendingDeepLink;
    state.pendingDeepLink = null;
    if (dl && dl.shop) {
      const targetShop = DB.shopById[dl.shop] || findShopByName(dl.shop);
      if (targetShop) {
        selectRestaurant(targetShop);
        return;
      }
    } else if (dl && dl.trip) {
      const targetTrip = DB.trips.find(t => t.id === dl.trip);
      if (targetTrip) {
        openTrip(targetTrip, targetTrip.days && targetTrip.days.length ? targetTrip.days[0].n : -1);
        return;
      }
    }

    if (applyNearHash()) return;

    renderPanel();
    refreshMapData();

    if (ADMIN_ENABLED) {
      loadScript(BASE + "admin.js").then(() => {
        if (BASE !== "./") {
          const ov = document.getElementById("adm-o");
          if (ov) {
            const fixAdminImgs = () => {
              ov.querySelectorAll('img[src^="photos/"], img[src^="photos_web/"]').forEach(im => {
                im.setAttribute("src", resolvePhoto(im.getAttribute("src")));
              });
            };
            new MutationObserver(fixAdminImgs).observe(ov, { childList: true, subtree: true });
            fixAdminImgs();
          }
        }
      }).catch(() => {
        showToast("本分支尚未包含 admin.js（正式網站上傳後即可使用 ?admin=1 後台）");
      });
    }
  }

  function indexAllData() {
    const rawR = Array.isArray(window.RESTAURANTS) ? window.RESTAURANTS : [];
    const rawD = window.DIARY || { trips: [], spots: [] };

    REGIONS.forEach(rg => {
      DB.regionStats[rg.id] = { restaurants: 0, spots: 0, trips: 0, richTrips: 0 };
      DB.categoriesByRegion[rg.id] = {};
    });

    DB.shopById = {};
    DB.shopByNameNorm = {};
    DB.restaurants = rawR.map(r => {
      const hasCoord = typeof r.lat === "number" && typeof r.lng === "number" && !Number.isNaN(r.lat) && !Number.isNaN(r.lng);
      const regionId = hasCoord
        ? CFG.classifyCoord(r.lat, r.lng, (r.area || "") + " " + (r.category || "") + " " + (r.group || ""))
        : null;
      const item = Object.assign({}, r, { _hasCoord: hasCoord, _region: regionId || "taiwan" });
      DB.shopById[r.id] = item;
      const n1 = normName(r.name);
      if (n1 && !DB.shopByNameNorm[n1]) DB.shopByNameNorm[n1] = item;
      if (hasCoord && regionId && DB.regionStats[regionId]) {
        DB.regionStats[regionId].restaurants++;
        DB.regionStats.global.restaurants++;
        const grp = groupOf(item);
        DB.categoriesByRegion[regionId][grp] = (DB.categoriesByRegion[regionId][grp] || 0) + 1;
        DB.categoriesByRegion.global[grp] = (DB.categoriesByRegion.global[grp] || 0) + 1;
      }
      return item;
    }).sort((a, b) => (b.rating || b.score || 0) - (a.rating || a.score || 0));

    DB.spotById = {};
    DB.spots = (rawD.spots || []).map(s => {
      const hasCoord = typeof s.lat === "number" && typeof s.lng === "number" && !Number.isNaN(s.lat) && !Number.isNaN(s.lng) && !s.nopin;
      const regionId = hasCoord ? CFG.classifyCoord(s.lat, s.lng, s.icon || "") : null;
      const item = Object.assign({}, s, { _hasCoord: hasCoord, _region: regionId || "other-asia" });
      DB.spotById[s.id] = item;
      if (hasCoord && regionId && DB.regionStats[regionId]) {
        DB.regionStats[regionId].spots++;
        DB.regionStats.global.spots++;
      }
      return item;
    });

    DB.trips = (rawD.trips || []).map(t => {
      const regions = CFG.getTripRegions(t, DB.spotById);
      const hasDiary = !t.noDiary && Array.isArray(t.days) && t.days.length > 0;
      let spotCount = 0;
      (t.days || []).forEach(d => (d.blocks || []).forEach(b => { if (b.t === "spot") spotCount++; }));
      if (!spotCount) spotCount = DB.spots.filter(s => s.trip === t.id).length;
      regions.forEach(rg => {
        if (DB.regionStats[rg]) {
          DB.regionStats[rg].trips++;
          if (hasDiary) DB.regionStats[rg].richTrips++;
        }
      });
      DB.regionStats.global.trips++;
      if (hasDiary) DB.regionStats.global.richTrips++;
      return Object.assign({}, t, { _regions: regions, _hasDiary: hasDiary, _spotCount: spotCount });
    });

    DB.regionStats["south-america"].trips = Math.max(1, DB.regionStats["south-america"].trips);
    DB.regionStats["south-america"].richTrips = Math.max(1, DB.regionStats["south-america"].richTrips);
    DB.regionStats["south-america"].spots = Math.max(CFG.SOUTH_AMERICA_PREVIEW.stops.length, DB.regionStats["south-america"].spots);
    state.geoCache = {};
  }

  /* ==========================================================================
   * MapLibre GL 3D 地球儀初始化與向量圖層（含 WebGL 降級處理）
   * ========================================================================== */
  async function loadMapStyle() {
    const candidates = [
      "https://tiles.openfreemap.org/styles/liberty",
      "https://tiles.openfreemap.org/styles/positron"
    ];
    for (const url of candidates) {
      try {
        const res = await fetch(url);
        if (res.ok) return await res.json();
      } catch (_) {}
    }
    return "https://tiles.openfreemap.org/styles/positron";
  }

  function buildArcPoints(p1, p2, steps, liftFactor) {
    const pts = [];
    const dx = p2[0] - p1[0];
    const dy = p2[1] - p1[1];
    const dist = Math.hypot(dx, dy);
    const lift = Math.min(liftFactor || 6, dist * 0.16);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const lng = p1[0] + dx * t;
      const lat = p1[1] + dy * t + Math.sin(t * Math.PI) * lift;
      pts.push([lng, Math.max(-84, Math.min(84, lat))]);
    }
    return pts;
  }

  function buildFlightArcsGeoJSON() {
    const taiwan = [121.5, 25.0];
    const targets = REGIONS.filter(r => r.medallionLngLat && r.id !== "taiwan");
    return {
      type: "FeatureCollection",
      features: targets.map(r => ({
        type: "Feature",
        properties: { target: r.id },
        geometry: {
          type: "LineString",
          coordinates: buildArcPoints(taiwan, r.medallionLngLat, 32, 8)
        }
      }))
    };
  }

  function initMapSourcesAndLayers() {
    map.addSource("flight-arcs-src", { type: "geojson", data: buildFlightArcsGeoJSON() });
    map.addLayer({
      id: "flight-arcs-line",
      type: "line",
      source: "flight-arcs-src",
      layout: { "line-cap": "round" },
      paint: {
        "line-color": "#c79c4c",
        "line-width": 2,
        "line-dasharray": [2, 2],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 1, 0.72, 4.2, 0.12, 5, 0]
      }
    });

    map.addSource("restaurants-src", {
      type: "geojson",
      data: { type: "FeatureCollection", features: [] },
      cluster: true,
      clusterMaxZoom: 12,
      clusterRadius: 46
    });
    map.addLayer({
      id: "restaurants-clusters",
      type: "circle",
      source: "restaurants-src",
      filter: ["has", "point_count"],
      paint: {
        "circle-color": ["step", ["get", "point_count"], "#c85a32", 30, "#a83d22", 150, "#7c2314"],
        "circle-radius": ["step", ["get", "point_count"], 16, 30, 21, 150, 26],
        "circle-stroke-width": 2,
        "circle-stroke-color": "#f6d88c"
      }
    });
    map.addLayer({
      id: "restaurants-cluster-count",
      type: "symbol",
      source: "restaurants-src",
      filter: ["has", "point_count"],
      layout: {
        "text-field": ["get", "point_count_abbreviated"],
        "text-font": ["Noto Sans Bold"],
        "text-size": 12
      },
      paint: { "text-color": "#ffffff" }
    });
    map.addLayer({
      id: "restaurants-unclustered",
      type: "circle",
      source: "restaurants-src",
      filter: ["!", ["has", "point_count"]],
      paint: {
        "circle-color": [
          "case",
          [">=", ["get", "rating"], 4.5], "#e88b00",
          [">=", ["get", "rating"], 4.0], "#d9480f",
          "#b4643f"
        ],
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 3, 4.5, 11, 7, 15, 9.5],
        "circle-stroke-width": 2,
        "circle-stroke-color": "#fff8e8"
      }
    });

    map.addSource("spots-src", {
      type: "geojson",
      data: { type: "FeatureCollection", features: [] },
      cluster: true,
      clusterMaxZoom: 11,
      clusterRadius: 46
    });
    map.addLayer({
      id: "spots-clusters",
      type: "circle",
      source: "spots-src",
      filter: ["has", "point_count"],
      paint: {
        "circle-color": ["step", ["get", "point_count"], "#396e9e", 30, "#29598b", 150, "#1b3d63"],
        "circle-radius": ["step", ["get", "point_count"], 15, 30, 20, 150, 25],
        "circle-stroke-width": 2,
        "circle-stroke-color": "#f3d792"
      }
    });
    map.addLayer({
      id: "spots-cluster-count",
      type: "symbol",
      source: "spots-src",
      filter: ["has", "point_count"],
      layout: {
        "text-field": ["get", "point_count_abbreviated"],
        "text-font": ["Noto Sans Bold"],
        "text-size": 12
      },
      paint: { "text-color": "#ffffff" }
    });
    map.addLayer({
      id: "spots-unclustered",
      type: "circle",
      source: "spots-src",
      filter: ["!", ["has", "point_count"]],
      paint: {
        "circle-color": "#29598b",
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 3, 4, 11, 6.5, 15, 9],
        "circle-stroke-width": 2,
        "circle-stroke-color": "#f9ebc4"
      }
    });

    map.addSource("route-glow-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({
      id: "route-glow-line",
      type: "line",
      source: "route-glow-src",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": "#e8b959", "line-width": 10, "line-opacity": 0.3, "line-blur": 4 }
    });

    map.addSource("route-done-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({
      id: "route-done-line",
      type: "line",
      source: "route-done-src",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": "#c68e32", "line-width": 3.5, "line-opacity": 0.92 }
    });

    map.addSource("route-active-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({
      id: "route-active-line",
      type: "line",
      source: "route-active-src",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": "#cf4224", "line-width": 4.6, "line-dasharray": [2.2, 1.4], "line-opacity": 0.96 }
    });

    map.addSource("route-traveler-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({
      id: "route-traveler-dot",
      type: "circle",
      source: "route-traveler-src",
      paint: {
        "circle-radius": 6.5,
        "circle-color": "#cf4224",
        "circle-stroke-width": 2.5,
        "circle-stroke-color": "#ffffff"
      }
    });

    map.on("click", "restaurants-clusters", e => {
      stopSpin();
      const f = e.features[0];
      map.getSource("restaurants-src").getClusterExpansionZoom(f.properties.cluster_id, (err, zoom) => {
        if (!err) map.easeTo({ center: f.geometry.coordinates, zoom: Math.min(zoom + 0.5, 16), duration: 750 });
      });
    });
    map.on("click", "spots-clusters", e => {
      stopSpin();
      const f = e.features[0];
      map.getSource("spots-src").getClusterExpansionZoom(f.properties.cluster_id, (err, zoom) => {
        if (!err) map.easeTo({ center: f.geometry.coordinates, zoom: Math.min(zoom + 0.5, 16), duration: 750 });
      });
    });
    map.on("click", "restaurants-unclustered", e => {
      stopSpin();
      const id = e.features[0]?.properties?.id;
      const shop = DB.shopById[id];
      if (shop) selectRestaurant(shop);
    });
    map.on("click", "spots-unclustered", e => {
      stopSpin();
      const id = e.features[0]?.properties?.id;
      const sp = DB.spotById[id];
      if (sp) selectLooseSpot(sp);
    });

    ["restaurants-clusters", "restaurants-unclustered", "spots-clusters", "spots-unclustered"].forEach(lid => {
      map.on("mouseenter", lid, () => { map.getCanvas().style.cursor = "pointer"; });
      map.on("mouseleave", lid, () => { map.getCanvas().style.cursor = ""; });
    });
  }

  function enableWebGLFallback() {
    state.webglFailed = true;
    document.body.classList.add("no-webgl");
    const stage = document.getElementById("map-stage");
    if (stage) {
      stage.innerHTML = `<div class="webgl-fallback-note gilded-box">
        <img src="${esc(MUMU_STICKERS.front.src)}" alt="探險家姆姆" style="width:72px;height:72px;object-fit:contain;" />
        <h3 style="margin:6px 0 4px;font-family:var(--font-head);">已切換至輕量閱讀模式</h3>
        <p style="margin:0;color:var(--muted);line-height:1.5;">此裝置暫不支援 WebGL 3D 地球儀繪圖，但左側（或下方）所有美食評分、旅遊日記與搜尋助手功能皆可完整操作！</p>
      </div>`;
    }
  }

  async function initMap() {
    if (!window.maplibregl) {
      enableWebGLFallback();
      return;
    }
    const styleData = await loadMapStyle();
    const reg = REGION_BY_ID[state.region] || REGION_BY_ID.global;
    try {
      map = new maplibregl.Map({
        container: "map",
        style: styleData,
        center: reg.id === "global" && isMobile() ? [115, 2] : reg.center,
        zoom: reg.id === "global" && isMobile() ? 1.12 : reg.zoom,
        pitch: reg.pitch,
        bearing: reg.bearing || 0,
        maxPitch: 64,
        maxTileCacheSize: 120,
        antialias: true
      });
      if (isMobile()) {
        map.once("style.load", () => {
          map.setPadding(reg.id === "global" ? { top: 102, bottom: 260, left: 0, right: 0 } : getMapPadding());
        });
      }
    } catch (_) {
      enableWebGLFallback();
      return;
    }

    map.on("error", ev => {
      const msg = String(ev && ev.error && ev.error.message || "");
      if (/webgl/i.test(msg) && !state.mapReady) enableWebGLFallback();
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
    try {
      if (typeof maplibregl.GlobeControl === "function") {
        map.addControl(new maplibregl.GlobeControl(), "top-right");
      }
    } catch (_) {}

    ["mousedown", "touchstart", "wheel", "dragstart"].forEach(ev => map.on(ev, stopSpin));

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && state.spinRaf) {
        cancelAnimationFrame(state.spinRaf);
        state.spinRaf = null;
      } else if (!document.hidden && state.spinActive && state.region === "global") {
        startGentleSpin();
      }
    });

    map.on("zoom", updateMedallionVisibility);

    map.on("style.load", () => {
      state.mapReady = true;
      try { map.setProjection({ type: "globe" }); } catch (_) {}
      initMapSourcesAndLayers();
      CFG.applyMapTheme(map, REGION_BY_ID[state.region].theme);
      refreshMapData();
      renderMedallions();
      if (state.selectedShopId && DB.shopById[state.selectedShopId]) {
        const s = DB.shopById[state.selectedShopId];
        if (s._hasCoord) {
          map.flyTo({ center: [s.lng, s.lat], zoom: 15.8, pitch: 46, bearing: 12, padding: getMapPadding(), duration: 950 });
          const stars = s.rating ? `★${Number(s.rating).toFixed(1)}` : "";
          showMumu(s.lng, s.lat, CFG.pickMumuForRestaurant(s, state.region), `${s.name} ${stars}`);
        }
      } else if (state.region === "global") {
        startGentleSpin();
      }
    });
  }

  function startGentleSpin() {
    if (!state.spinActive || state.region !== "global" || !map || document.hidden) return;
    let last = performance.now();
    const tick = now => {
      if (!state.spinActive || state.region !== "global" || !map || document.hidden) {
        state.spinRaf = null;
        return;
      }
      const dt = Math.min(60, now - last);
      last = now;
      if (map.getZoom() < 2.3 && !map.isMoving()) {
        const c = map.getCenter();
        c.lng -= dt * 0.0045;
        map.jumpTo({ center: c });
      }
      state.spinRaf = requestAnimationFrame(tick);
    };
    state.spinRaf = requestAnimationFrame(tick);
  }

  function stopSpin() {
    state.spinActive = false;
    if (state.spinRaf) {
      cancelAnimationFrame(state.spinRaf);
      state.spinRaf = null;
    }
  }

  /* ==========================================================================
   * 3D 地球儀洲域徽章 & 姆姆彈跳貼圖
   * ========================================================================== */
  function renderMedallions() {
    medallionMarkers.forEach(m => m.remove());
    medallionMarkers = [];
    if (!map || state.webglFailed) return;

    REGIONS.forEach(rg => {
      if (!rg.medallionLngLat) return;
      const st = DB.regionStats[rg.id] || { restaurants: 0, spots: 0, trips: 0 };
      const sticker = MUMU_STICKERS[rg.mumu] || MUMU_STICKERS.front;
      const el = document.createElement("button");
      el.type = "button";
      el.className = "globe-medallion";
      el.setAttribute("aria-label", `前往 ${rg.name}`);
      const subLabel = rg.id === "south-america"
        ? "13站 360° 預覽"
        : (state.dataLoaded ? `${st.restaurants}店 · ${st.spots}點` : "載入中…");
      el.dataset.regionId = rg.id;
      el.innerHTML = `
        <span class="globe-medallion-inner">
          <img class="medallion-avatar" src="${esc(sticker.src)}" alt="${esc(sticker.label)}" />
          <span class="globe-medallion-txt">
            <strong>${flagHtml(rg.flag)} ${esc(rg.name)}</strong>
            <small>${esc(subLabel)}</small>
          </span>
        </span>
      `;
      el.addEventListener("click", ev => {
        ev.stopPropagation();
        selectRegion(rg.id, { source: "globe_medallion" });
      });
      const marker = new maplibregl.Marker({ element: el, anchor: "center", offset: rg.medallionOffset || [0, 0] })
        .setLngLat(rg.medallionLngLat)
        .addTo(map);
      medallionMarkers.push(marker);
    });
    updateMedallionVisibility();
  }

  function updateMedallionVisibility() {
    if (!map || state.webglFailed) return;
    const show = map.getZoom() < 3.6 && state.tourStops.length === 0 && !document.body.classList.contains("pure-mode");
    medallionMarkers.forEach(m => {
      m.getElement().style.display = show ? "block" : "none";
    });
  }

  function ensureMumuTurnLoaded() {
    if (mumuTurnReady) return mumuTurnReady;
    const loader = Promise.all(TURN_DIRS.map(dir => new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = resolve;
      im.onerror = reject;
      im.src = MUMU_TURN_BASE + "mumu_" + dir + ".webp";
    }))).catch(() => { mumuTurnReady = null; });
    mumuTurnReady = Promise.race([loader, new Promise(resolve => setTimeout(resolve, 4000))]);
    return mumuTurnReady;
  }

  function setWalkerFace(idx) {
    const k = ((idx % 8) + 8) % 8;
    mumuWalker.face = k;
    mumuWalker.frames.forEach((im, i) => im.classList.toggle("on", i === k));
  }

  function stopMumuWalk(removeMarker) {
    if (mumuWalker.rafId) {
      cancelAnimationFrame(mumuWalker.rafId);
      mumuWalker.rafId = null;
    }
    mumuWalker.walking = false;
    mumuWalker.hurry = false;
    if (mumuWalker.el) mumuWalker.el.classList.remove("walking");
    if (removeMarker) {
      if (mumuWalker.marker) {
        mumuWalker.marker.remove();
        mumuWalker.marker = null;
      }
      mumuWalker.el = null;
      mumuWalker.inEl = null;
      mumuWalker.bubbleEl = null;
      mumuWalker.frames = [];
      mumuWalker.lngLat = null;
      MumuDex.setCompanionHiddenForMap(false);
    }
  }

  function mountMumuWalker(lng, lat) {
    if (!map || state.webglFailed) return null;
    MumuDex.setCompanionHiddenForMap(true);
    if (mumuMarker) {
      mumuMarker.remove();
      mumuMarker = null;
    }
    if (!mumuWalker.marker) {
      const el = document.createElement("div");
      el.className = "mumu-walker";
      el.innerHTML =
        `<div class="mw-wrap">` +
        `<div class="mw-shadow"></div>` +
        `<div class="mw-lift"><div class="mw-in">` +
        TURN_DIRS.map((d, i) => `<img class="mw-f${i === 0 ? " on" : ""}" src="${esc(MUMU_TURN_BASE + "mumu_" + d + ".webp")}" alt="姆姆" draggable="false" />`).join("") +
        `</div></div>` +
        `<div class="mumu-bubble mw-bubble"></div>` +
        `</div>`;
      mumuWalker.el = el;
      mumuWalker.inEl = el.querySelector(".mw-in");
      mumuWalker.bubbleEl = el.querySelector(".mw-bubble");
      mumuWalker.frames = Array.from(el.querySelectorAll(".mw-f"));
      mumuWalker.inEl?.addEventListener("click", ev => {
        ev.stopPropagation();
        if (mumuWalker.walking) mumuWalker.hurry = true;
      });
      mumuWalker.marker = new maplibregl.Marker({ element: el, anchor: "bottom", offset: [0, -10] })
        .setLngLat([lng, lat])
        .addTo(map);
    } else {
      mumuWalker.marker.setLngLat([lng, lat]);
    }
    mumuWalker.lngLat = [lng, lat];
    return mumuWalker.marker;
  }

  function showMumuWalkerAt(lng, lat, bubbleText) {
    stopMumuWalk(false);
    if (!map || state.webglFailed || typeof lng !== "number" || typeof lat !== "number" || Number.isNaN(lng) || Number.isNaN(lat)) return;
    if (!mountMumuWalker(lng, lat)) return;
    setWalkerFace(0);
    mumuWalker.el.classList.remove("walking");
    mumuWalker.el.classList.add("perched", "hopping");
    const txt = String(bubbleText || "").trim();
    if (mumuWalker.bubbleEl) {
      mumuWalker.bubbleEl.innerHTML = txt ? flagHtml(txt) : "";
    }
    mumuWalker.el.classList.toggle("talk", Boolean(txt));
  }

  function walkMumuTo(fromLngLat, toLngLat, bubbleText, opts) {
    if (!map || state.webglFailed || !Array.isArray(toLngLat)) return;
    const [toLng, toLat] = toLngLat;
    if (typeof toLng !== "number" || typeof toLat !== "number" || Number.isNaN(toLng) || Number.isNaN(toLat)) return;

    const calm = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const hasFrom = Array.isArray(fromLngLat) && typeof fromLngLat[0] === "number" && typeof fromLngLat[1] === "number";
    const dist = hasFrom ? havKm(fromLngLat[1], fromLngLat[0], toLat, toLng) : 0;

    if (calm || !hasFrom || dist < 0.01) {
      ensureMumuTurnLoaded();
      showMumuWalkerAt(toLng, toLat, bubbleText);
      if (opts && typeof opts.onArrive === "function") opts.onArrive();
      return;
    }

    stopMumuWalk(false);
    if (!mountMumuWalker(fromLngLat[0], fromLngLat[1])) return;

    const lift = dist > 500 ? 4.2 : (dist > 60 ? 0.25 : 0.004);
    const arcPts = buildArcPoints(fromLngLat, toLngLat, 32, lift);
    const speedMs = SPEED_OPTIONS[state.tourSpeedIdx] ? SPEED_OPTIONS[state.tourSpeedIdx].ms : 6000;
    const dur = state.tourPlaying ? Math.max(850, Math.min(2000, Math.round(speedMs * 0.34))) : 1350;

    mumuWalker.walking = true;
    mumuWalker.hurry = false;
    mumuWalker.el.classList.remove("perched", "hopping");
    mumuWalker.el.classList.add("walking");
    const walkTip = opts && opts.shortTitle ? `🐾 前往 ${opts.shortTitle}` : "";
    if (mumuWalker.bubbleEl) mumuWalker.bubbleEl.innerHTML = walkTip ? flagHtml(walkTip) : "";
    mumuWalker.el.classList.toggle("talk", Boolean(walkTip));

    const sampleArc = t => {
      const f = Math.max(0, Math.min(1, t)) * (arcPts.length - 1);
      const i0 = Math.min(arcPts.length - 2, Math.floor(f));
      const frac = f - i0;
      const a = arcPts[i0], b = arcPts[i0 + 1];
      return [a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac];
    };

    ensureMumuTurnLoaded().then(() => {
      if (!mumuWalker.walking) return;
      let prev = 0, p = 0;
      const step = ts => {
        if (!mumuWalker.walking || !mumuWalker.marker) return;
        const dt = prev ? Math.min(80, ts - prev) : 0;
        prev = ts;
        p = Math.min(1, p + (dt / dur) * (mumuWalker.hurry ? 4 : 1));
        const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const cur = sampleArc(eased);
        const nxt = sampleArc(Math.min(1, eased + 0.03));
        try {
          const pa = map.project(cur);
          const pb = map.project(nxt);
          const dx = pb.x - pa.x, dy = pb.y - pa.y;
          if (Math.hypot(dx, dy) > 0.3) {
            setWalkerFace(Math.round(((Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360) / 45) % 8);
          }
        } catch (_) {}
        mumuWalker.marker.setLngLat(cur);
        mumuWalker.lngLat = cur;
        if (p < 1) {
          mumuWalker.rafId = requestAnimationFrame(step);
        } else {
          showMumuWalkerAt(toLng, toLat, bubbleText);
          if (opts && typeof opts.onArrive === "function") opts.onArrive();
        }
      };
      mumuWalker.rafId = requestAnimationFrame(step);
    });
  }

  /* ==========================================================================
   * 左下角陪伴姆姆 & 21 款寶物圖鑑收集系統 (與主站/互動地圖共用 mumu_stickers_v1)
   * ========================================================================== */
  const MumuDex = (() => {
    const STICKER_BASE = (typeof window.ATLAS_BASE === "string" ? window.ATLAS_BASE : "./") + "assets/mumu/";
    const DEX = {
      front:     ["mumu_01_front_sticker_256.png",     "探險家姆姆",   "準備出發囉！",                         "第一次和姆姆在地圖上走到目的地"],
      lying:     ["mumu_02_lying_sticker_256.png",     "悠閒躺躺姆",   "慢旅步調最舒服，先躺平再逛！",         "跟姆姆走完一天韓國、港星泰或馬爾地夫行程"],
      hippo:     ["mumu_03_hippo_sticker_256.png",     "河馬探險姆",   "非洲大草原與野生動物我來了！",         "跟姆姆走完一天非洲行程"],
      arab:      ["mumu_04_arab_sticker_256.png",      "沙漠旅人姆",   "沙漠陽光刺眼，記得防曬！",             "逛逛沙漠國家或埃及摩洛哥行程"],
      santa:     ["mumu_05_santa_sticker_256.png",     "冬日節慶姆",   "聖誕快樂！逛街喝熱飲最適合～",         "12 月的旅行裡，或是聖誕節前後來逛逛"],
      darkface:  ["mumu_06_darkface_sticker_256.png",  "眼神死姆姆",   "這家口味跟我不太合拍…參考看看就好",   "走日記路線或看店時，踩到不到 3.5★ 的雷"],
      battle:    ["mumu_07_battle_sticker_256.png",    "熱血出發姆",   "抽抽抽——！",                           "抽三次「今天吃什麼」或隨機探索"],
      arthur:    ["mumu_08_arthur_sticker_256.png",    "亞瑟騎士姆",   "穿梭歐洲古城與文藝復興殿堂！",         "跟姆姆走完一天歐洲行程"],
      ninja:     ["mumu_09_ninja_sticker_256.png",     "和風忍者姆",   "潛行日本巷弄與古剎神社中～",           "跟姆姆走完一天日本行程"],
      scarf:     ["mumu_10_scarf_sticker_256.png",     "圍巾保暖姆",   "冷風警報，圍巾圍緊一點！",             "跟姆姆走完一天 1 月或 2 月的行程"],
      notbad:    ["mumu_11_notbad_sticker_256.png",    "覺得不錯姆",   "水準在線！這家可以收進口袋名單",       "走到一家 3.5～4.4★ 的店"],
      verygood:  ["mumu_12_verygood_sticker_256.png",  "覺得很好姆",   "大推！吃完很滿意！",                   "走到一家 4.5★ 以上的店"],
      excellent: ["mumu_13_excellent_sticker_256.png", "覺得優秀姆",   "滿分級神店！一定要再回訪！",           "走到三家不同的 4.5★ 以上的店"],
      warrior:   ["mumu_14_warrior_sticker_256.png",   "安地斯戰士姆", "翻山越嶺也要看這片世界級奇景！",       "跟姆姆走完一天山區或南美行程"],
      peek:      ["mumu_15_peek_sticker_256.png",      "偷看探頭姆",   "巷口好像飄來熟悉的香味…",             "跟姆姆走完一天台灣行程"],
      boss:      ["mumu_16_boss_sticker_256.png",      "墨鏡大爺姆",   "今天氣場全開，直接進場享受！",         "跟姆姆走完一天美國或加拿大行程"],
      repair:    ["mumu_17_repair_sticker_256.png",    "維修工程姆",   "敲敲打打…馬上就好！",                 "請搜尋助手排一份行程"],
      back:      ["mumu_18_back_sticker_256.png",      "轉身掰掰姆",   "我先去休息囉，想我再按左下角的 🐹",   "把姆姆收起來，再叫回來"],
      sleep:     ["mumu_19_sleep_sticker_256.png",     "眼罩睡覺姆",   "夜深了…呼嚕呼嚕",                   "夜深人靜的時候再來"],
      egg:       ["mumu_20_egg_sticker_256.png",       "抱蛋發呆姆",   "咦？什麼都沒找到…",                   "有時候，什麼都找不到也是一種收穫"],
      eggfront:  ["mumu_21_eggfront_sticker_256.png",  "彩蛋姆姆",     "撿到一顆彩蛋！",                       "多點姆姆幾下，聽聽彩蛋推薦"]
    };
    const KEYS = Object.keys(DEX);
    const BAG_KEY = "mumu_stickers_v1";
    const HIDE_KEY = "mumu_hidden_v1";
    const TIPS = [
      "點左側的「旅遊日記」再按自動導覽，姆姆就會帶你用走的逛景點喔！",
      "轉動 3D 地球或點下方傳送門，可切換不同國家的畫冊主題。",
      "點一下「📖 寶物圖鑑」，看看已經收集了幾隻姆姆！",
      " 彩蛋小秘密：試著在深夜或 12 月來逛逛，會有意想不到的姆姆出現！"
    ];
    let bag = null;
    let queue = [];
    let showing = false;
    let root = null;
    let bub = null;
    let txt = null;
    let img = null;
    let backBtn = null;
    let hideTimer = null;
    let tipIdx = 0;
    let hiddenForMap = false;

    function load() {
      if (bag) return bag;
      try { bag = JSON.parse(localStorage.getItem(BAG_KEY)); } catch (_) {}
      if (!bag || typeof bag !== "object") bag = {};
      if (!bag.got || typeof bag.got !== "object") bag.got = {};
      if (!Array.isArray(bag.top)) bag.top = [];
      bag.draws = Number(bag.draws) || 0;
      return bag;
    }

    function save() {
      try { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); } catch (_) {}
    }

    function total() {
      const g = load().got;
      return KEYS.filter(k => g[k]).length;
    }

    function greet() {
      const h = new Date().getHours();
      return (h < 5 ? "夜深了，" : h < 11 ? "早安！" : h < 14 ? "午安！" : h < 18 ? "下午好，" : "晚上好，");
    }

    function setCompanionImg(k) {
      if (!root || !img) return;
      const isBack = k === "back";
      img.src = MUMU_TURN_BASE + (isBack ? "mumu_back.webp" : "mumu_front.webp");
      const anim = (k === "darkface" || k === "repair" || k === "battle") ? "shake" : (k === "back" || k === "sleep") ? "" : "hop";
      root.classList.remove("shake", "hop");
      void root.offsetWidth;
      if (anim) root.classList.add(anim);
    }

    function say(k, text, ms) {
      if (!root || !txt || !bub) return;
      setCompanionImg(k);
      txt.innerHTML = "";
      const nm = document.createElement("span");
      nm.className = "mm-name";
      nm.textContent = "姆姆";
      txt.appendChild(nm);
      txt.appendChild(document.createTextNode(text || (DEX[k] && DEX[k][2]) || "準備出發囉！"));
      const bk = document.createElement("button");
      bk.type = "button";
      bk.className = "mm-book";
      bk.textContent = `📖 寶物圖鑑 ${total()}／${KEYS.length}`;
      bk.addEventListener("click", openBook);
      txt.appendChild(bk);
      bub.hidden = false;
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => { if (bub) bub.hidden = true; }, ms || 4800);
    }

    function dropNext() {
      const q = queue.shift();
      showing = !!q;
      if (!q) return;
      const k = q[0];
      const info = DEX[k];
      if (!info) { dropNext(); return; }
      const d = document.createElement("div");
      d.className = "mm-got";
      d.setAttribute("role", "status");
      d.innerHTML = `<img alt=""><div><small></small><b></b><button type="button">看圖鑑</button></div><button type="button" class="mm-x" aria-label="關閉">×</button>`;
      const im = d.querySelector("img");
      const fromEl = (mumuWalker.inEl && mumuWalker.marker) ? mumuWalker.inEl : img;
      const from = fromEl ? fromEl.getBoundingClientRect() : null;
      let t = 0;
      d.querySelector("small").textContent = `獲得寶物　${q[1]}／${KEYS.length}`;
      d.querySelector("b").textContent = `${info[1]}！`;
      function end() {
        clearTimeout(t);
        if (!d.parentNode) return;
        d.remove();
        setTimeout(dropNext, 250);
      }
      d.querySelector("div button").addEventListener("click", () => { queue = []; end(); openBook(); });
      d.querySelector(".mm-x").addEventListener("click", end);
      im.onload = im.onerror = () => {
        im.onload = im.onerror = null;
        document.body.appendChild(d);
        const calm = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
        if (im.animate && from && !calm) {
          const to = im.getBoundingClientRect();
          const x = from.left + from.width / 2 - to.left - to.width / 2;
          const y = from.top + from.height / 2 - to.top - to.height / 2;
          im.animate([
            { transform: `translate(${x}px,${y}px) scale(.2)`, opacity: 0 },
            { transform: `translate(${x * 0.9}px,${y - 70}px) scale(1) rotate(-12deg)`, opacity: 1, offset: 0.35, easing: "ease-in" },
            { transform: "translate(0,0) scale(1.12) rotate(6deg)", offset: 0.85 },
            { transform: "none" }
          ], { duration: 1050, easing: "ease-out" });
        }
        t = setTimeout(end, queue.length ? 3500 : 5200);
      };
      im.src = STICKER_BASE + info[0];
    }

    function collect(k) {
      if (!DEX[k] || load().got[k]) return;
      if (root && root.style.display === "none") return;
      bag.got[k] = new Date().toISOString().slice(0, 10);
      save();
      queue.push([k, total()]);
      gaTrack("mumu_sticker", { sticker: k, total: total() });
      if (!showing) dropNext();
    }

    function reach(name, score, low) {
      collect("front");
      if (typeof score !== "number" || !score) {
        if (low) collect("darkface");
        return;
      }
      if (score < 3.5) collect("darkface");
      else if (score < 4.5) collect("notbad");
      else {
        if (load().top.length < 3 && name && bag.top.indexOf(name) < 0) {
          bag.top.push(name);
          save();
        }
        collect("verygood");
        if (bag.top.length >= 3) collect("excellent");
      }
    }

    function tourDone(trip, regionId) {
      collect("front");
      const title = (trip && trip.title) || "";
      const country = (trip && trip.country) || "";
      const dates = (trip && trip.days || []).map(d => d.date || "").join(" ");
      if (regionId === "japan" || /日本|東京|大阪|京都|北海道|沖繩/.test(title + country)) collect("ninja");
      if (regionId === "europe" || /歐洲|法|義|德|英|瑞|奧|捷|西/.test(title + country)) collect("arthur");
      if (regionId === "africa" || /非洲|埃及|摩洛哥|肯亞|坦尚尼亞/.test(title + country)) collect("hippo");
      if (regionId === "north-america" || /美|加|紐約|洛杉磯|舊金山/.test(title + country)) collect("boss");
      if (regionId === "taiwan" || /台灣|臺灣|台北|台南|高雄|花蓮|宜蘭/.test(title + country)) collect("peek");
      if (regionId === "asia" || /韓國|香港|新加坡|泰國|馬爾地夫/.test(title + country)) collect("lying");
      if (regionId === "south-america" || /南美|秘魯|智利|阿根廷|巴西|玻利維亞|山/.test(title + country)) collect("warrior");
      if (/埃及|摩洛哥|約旦|杜拜|沙漠|阿塔卡馬/.test(title + country)) collect("arab");
      if (/(?:^|\D)12[-\/]/.test(dates) || new Date().getMonth() === 11) collect("santa");
      if (/(?:^|\D)0?[12][-\/]/.test(dates)) collect("scarf");
    }

    function openBook() {
      const d = document.createElement("dialog");
      const g = load().got;
      const n = total();
      d.className = "mm-dex";
      d.setAttribute("aria-label", "姆姆寶物圖鑑");
      if (!d.showModal) return;
      d.innerHTML =
        `<div class="mm-dh"><b>姆姆寶物圖鑑 ${n}／${KEYS.length}</b><button type="button" aria-label="關閉圖鑑">×</button></div>` +
        `<p>${n === KEYS.length ? "全部收集完成！你是姆姆最好的旅伴。" : "在 3D 地球儀跟姆姆走日記路線、逛美食或使用搜尋助手，就會撿到寶物。"} 紀錄與主站共用。</p><ul></ul>`;
      const ul = d.querySelector("ul");
      KEYS.forEach(k => {
        const info = DEX[k];
        const li = document.createElement("li");
        const im = document.createElement("img");
        const b = document.createElement("b");
        const sp = document.createElement("span");
        if (!g[k]) li.className = "no";
        im.loading = "lazy";
        im.alt = g[k] ? info[1] : "還沒拿到";
        im.src = STICKER_BASE + info[0];
        im.draggable = false;
        b.textContent = g[k] ? info[1] : "？？？";
        sp.textContent = g[k] ? info[2] : info[3];
        li.appendChild(im);
        li.appendChild(b);
        li.appendChild(sp);
        ul.appendChild(li);
      });
      d.addEventListener("click", e => { if (e.target === d || e.target.closest(".mm-dh button")) d.close(); });
      d.addEventListener("close", () => d.remove());
      document.body.appendChild(d);
      d.showModal();
      gaTrack("mumu_book", { total: n });
    }

    function ensureBackBtn() {
      if (!backBtn) {
        backBtn = document.createElement("button");
        backBtn.id = "mumu-back-btn";
        backBtn.type = "button";
        backBtn.textContent = "🐹";
        backBtn.title = "叫姆姆出來";
        backBtn.setAttribute("aria-label", "叫姆姆出來");
        backBtn.style.display = "none";
        backBtn.addEventListener("click", () => {
          try { localStorage.removeItem(HIDE_KEY); } catch (_) {}
          backBtn.style.display = "none";
          if (root) root.style.display = "";
          say("front", "我回來了！" + TIPS[0], 5000);
          setTimeout(() => collect("back"), 800);
        });
        document.body.appendChild(backBtn);
      }
      return backBtn;
    }

    function hideCompanion() {
      try { localStorage.setItem(HIDE_KEY, "1"); } catch (_) {}
      say("back", DEX.back[2], 1400);
      setTimeout(() => {
        if (root) root.style.display = "none";
        ensureBackBtn().style.display = "";
      }, 1300);
    }

    function setCompanionHiddenForMap(hidden) {
      hiddenForMap = !!hidden;
      if (root) root.style.visibility = hiddenForMap ? "hidden" : "";
      if (hiddenForMap && bub) bub.hidden = true;
    }

    function init() {
      if (root) return;
      root = document.createElement("div");
      root.id = "mumu-companion";
      root.setAttribute("role", "complementary");
      root.setAttribute("aria-label", "姆姆小助手");

      img = document.createElement("img");
      img.className = "mm-img";
      img.decoding = "async";
      img.alt = "姆姆";
      img.draggable = false;
      img.setAttribute("role", "button");
      img.tabIndex = 0;

      bub = document.createElement("div");
      bub.className = "mm-bub";
      bub.hidden = true;
      txt = document.createElement("div");
      txt.setAttribute("aria-live", "polite");
      const xBtn = document.createElement("button");
      xBtn.type = "button";
      xBtn.className = "mm-x";
      xBtn.textContent = "×";
      xBtn.title = "收起姆姆";
      xBtn.setAttribute("aria-label", "收起姆姆");
      xBtn.addEventListener("click", hideCompanion);
      bub.appendChild(txt);
      bub.appendChild(xBtn);

      const onTap = () => {
        const line = TIPS[tipIdx % TIPS.length];
        tipIdx++;
        if (line.charAt(0) === " ") {
          say("eggfront", line.slice(1), 6200);
          collect("eggfront");
        } else {
          say("front", line, 6000);
        }
      };
      img.addEventListener("click", onTap);
      img.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onTap(); } });

      root.appendChild(img);
      root.appendChild(bub);
      document.body.appendChild(root);

      let isHidden = false;
      try { isHidden = localStorage.getItem(HIDE_KEY) === "1"; } catch (_) {}
      if (isHidden) {
        setCompanionImg("front");
        root.style.display = "none";
        ensureBackBtn().style.display = "";
      } else {
        say("front", greet() + TIPS[0], 5200);
        tipIdx = 1;
        setTimeout(() => {
          const h = new Date().getHours();
          if (h >= 23 || h < 5) collect("sleep");
          if (new Date().getMonth() === 11) collect("santa");
        }, 6000);
      }
    }

    return {
      init,
      say,
      collect,
      reach,
      tourDone,
      openBook,
      onDraw() {
        const b = load();
        b.draws = (b.draws || 0) + 1;
        save();
        if (b.draws >= 3) collect("battle");
      },
      onRegion(regionId) {
        if (hiddenForMap) return;
        const rg = REGION_BY_ID[regionId];
        if (rg && rg.id !== "global") say("front", `${rg.flag} 來到${rg.name}！點開「旅遊日記」讓姆姆帶你走～`, 4200);
      },
      setCompanionHiddenForMap
    };
  })();

  function hideMumu() {
    stopMumuWalk(true);
    if (mumuMarker) {
      mumuMarker.remove();
      mumuMarker = null;
    }
    MumuDex.setCompanionHiddenForMap(false);
  }

  function showMumu(lng, lat, mumuKey, bubbleText) {
    hideMumu();
    if (!map || state.webglFailed || typeof lng !== "number" || typeof lat !== "number" || Number.isNaN(lng) || Number.isNaN(lat)) return;
    MumuDex.setCompanionHiddenForMap(true);
    const st = MUMU_STICKERS[mumuKey] || MUMU_STICKERS.front;
    const el = document.createElement("div");
    el.className = "mumu-marker";
    const text = bubbleText || st.quote;
    el.innerHTML = `
      <div class="mumu-inner">
        <div class="mumu-bubble">${flagHtml(text)}</div>
        <img class="mumu-sticker-img" src="${esc(st.src)}" alt="${esc(st.label)}" />
      </div>
    `;
    mumuMarker = new maplibregl.Marker({ element: el, anchor: "bottom", offset: [0, -18] })
      .setLngLat([lng, lat])
      .addTo(map);
  }

  function matchesSubFilter(item, sub) {
    if (!sub) return true;
    if (!item || typeof item.lat !== "number" || typeof item.lng !== "number") return false;
    const metroFn = window.Planner && typeof window.Planner._metroOf === "function" ? window.Planner._metroOf : null;
    if (sub.metro6 && metroFn) return !!metroFn(item.lat, item.lng);
    if (sub.metro && metroFn) return metroFn(item.lat, item.lng) === sub.metro;
    const b = sub.box;
    if (!Array.isArray(b) || b.length !== 4) return true;
    return item.lat >= b[0] && item.lat <= b[1] && item.lng >= b[2] && item.lng <= b[3];
  }

  function flyToBox(box) {
    if (!map || state.webglFailed || !Array.isArray(box) || box.length !== 4) return;
    try {
      map.fitBounds([[box[2], box[0]], [box[3], box[1]]], {
        padding: getMapPadding(),
        maxZoom: 13.2,
        pitch: 34,
        duration: 1000
      });
    } catch (_) {}
  }

  /* ==========================================================================
   * GeoJSON 資料過濾與地圖點位（零初始雜點）
   * ========================================================================== */
  function matchFoodFilter(r, rgId, now) {
    if (rgId !== "global" && r._region !== rgId) return false;
    if (state.activeSubFilter && !matchesSubFilter(r, state.activeSubFilter)) return false;
    if (state.foodGroup !== "全部" && groupOf(r) !== state.foodGroup) return false;
    if (state.foodCat !== "全部" && r.category !== state.foodCat) return false;
    if (state.foodArea !== "全部" && r.area !== state.foodArea) return false;
    if (state.foodPrice !== "全部" && priceKey(r.cost) !== state.foodPrice) return false;
    if (state.foodMinStar > 0 && (r.rating || r.score || 0) < state.foodMinStar) return false;
    if (state.foodOpenOnly && openNow(r, now).open !== true) return false;
    const q = state.foodSearch.trim().toLowerCase();
    if (!q) return true;
    return foodSearchHaystack(r).includes(q);
  }

  function refreshMapData() {
    if (!map || !state.mapReady || state.webglFailed) return;
    const rg = state.region;
    const inRouteFocus = state.tourStops.length > 0 && (state.mode === "diary" || state.mode === "planner" || rg === "south-america");

    const setVis = (ids, vis) => ids.forEach(id => {
      if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", vis ? "visible" : "none");
    });

    // 隱藏散點藍色圓圈，所有景點改由精準寶石標記或篩選呈現
    updateMeMarker();
    const sSrc = map.getSource("spots-src");
    if (sSrc) sSrc.setData({ type: "FeatureCollection", features: [] });
    setVis(["spots-clusters", "spots-cluster-count", "spots-unclustered"], false);

    const needRestaurants = !inRouteFocus && (
      (state.mode === "food" && (rg !== "global" || !!state.foodSearch || !!state.activeSubFilter || !!state.selectedShopId || !!state.foodNear)) ||
      (state.mode === "all" && rg !== "global" && (!!state.activeSubFilter || !!state.selectedShopId)) ||
      (state.mode === "pure" && rg !== "global" && !!state.activeSubFilter)
    );

    const rSrc = map.getSource("restaurants-src");
    if (!needRestaurants) {
      if (rSrc) rSrc.setData({ type: "FeatureCollection", features: [] });
      setVis(["restaurants-clusters", "restaurants-cluster-count", "restaurants-unclustered"], false);
      return;
    }

    const subKey = state.activeSubFilter ? state.activeSubFilter.name : "";
    const openKey = state.foodOpenOnly ? "open_" + Math.floor(Date.now() / 60000) : "all";
    const nearKey = state.foodNear ? `near_${state.foodNear.lat.toFixed(4)},${state.foodNear.lng.toFixed(4)}_${Math.floor(Date.now() / 60000)}` : "";
    const cacheKey = `${rg}|${state.mode}|${subKey}|${state.foodGroup}|${state.foodCat}|${state.foodArea}|${state.foodPrice}|${openKey}|${nearKey}|${state.foodMinStar}|${state.foodSearch}`;
    let fc = state.geoCache[cacheKey];
    if (!fc) {
      const now = new Date();
      const filteredShops = (state.mode === "food" && state.foodNear)
        ? computeNearRows(now)
        : DB.restaurants.filter(r => r._hasCoord && (state.mode === "food" ? matchFoodFilter(r, rg, now) : (rg === "global" || r._region === rg) && (!state.activeSubFilter || matchesSubFilter(r, state.activeSubFilter))));
      fc = {
        type: "FeatureCollection",
        features: filteredShops.map(r => ({
          type: "Feature",
          properties: { id: r.id, rating: Number(r.rating || r.score || 0) },
          geometry: { type: "Point", coordinates: [r.lng, r.lat] }
        }))
      };
      if (!state.foodSearch && !state.foodNear) state.geoCache[cacheKey] = fc;
    }

    if (rSrc) rSrc.setData(fc);
    setVis(["restaurants-clusters", "restaurants-cluster-count", "restaurants-unclustered"], true);
  }

  /* ==========================================================================
   * 路線繪製、站點寶石標記與自動導覽控制器
   * ========================================================================== */
  function clearRoute() {
    pauseTour();
    stopMumuWalk(true);
    if (state.travelerRaf) {
      cancelAnimationFrame(state.travelerRaf);
      state.travelerRaf = null;
    }
    routePinMarkers.forEach(m => m.remove());
    routePinMarkers = [];
    state.tourStops = [];
    state.tourIdx = -1;

    if (map && state.mapReady) {
      ["route-glow-src", "route-done-src", "route-active-src", "route-traveler-src"].forEach(sid => {
        const src = map.getSource(sid);
        if (src) src.setData({ type: "FeatureCollection", features: [] });
      });
    }
    document.getElementById("tour-bar")?.classList.remove("visible");
    document.body.classList.remove("has-tour");
    updateMedallionVisibility();
  }

  function clearTimeline() {
    const strip = document.getElementById("timeline-strip");
    if (strip) {
      strip.innerHTML = "";
      strip.classList.remove("visible");
    }
    document.body.classList.remove("has-timeline");
  }

  function drawRouteFromStops(stops, activeIdx, drawLines) {
    if (!map || !state.mapReady || state.webglFailed) return;
    if (drawLines === false) {
      ["route-glow-src", "route-done-src", "route-active-src", "route-traveler-src"].forEach(sid => {
        map.getSource(sid)?.setData({ type: "FeatureCollection", features: [] });
      });
      return;
    }
    const valid = stops.filter(s => typeof s.lng === "number" && typeof s.lat === "number");
    const glowFeatures = [], doneFeatures = [], activeFeatures = [];

    for (let i = 1; i < valid.length; i++) {
      const a = [valid[i - 1].lng, valid[i - 1].lat];
      const b = [valid[i].lng, valid[i].lat];
      const dist = havKm(a[1], a[0], b[1], b[0]);
      if (dist < 0.01) continue;
      const lift = dist > 500 ? 4.2 : (dist > 60 ? 0.25 : 0.004);
      const coords = buildArcPoints(a, b, 24, lift);
      const feat = { type: "Feature", geometry: { type: "LineString", coordinates: coords } };
      glowFeatures.push(feat);
      if (activeIdx >= 0 && i === activeIdx) activeFeatures.push(feat);
      else if (activeIdx < 0 || i < activeIdx) doneFeatures.push(feat);
    }

    map.getSource("route-glow-src")?.setData({ type: "FeatureCollection", features: glowFeatures });
    map.getSource("route-done-src")?.setData({ type: "FeatureCollection", features: doneFeatures });
    map.getSource("route-active-src")?.setData({ type: "FeatureCollection", features: activeFeatures });

    if (state.travelerRaf) cancelAnimationFrame(state.travelerRaf);
    if (activeFeatures.length) {
      const seg = activeFeatures[0].geometry.coordinates;
      const t0 = performance.now();
      const stepDot = now => {
        const p = Math.min(1, (now - t0) / 1000);
        const idx = Math.min(seg.length - 1, Math.floor(p * (seg.length - 1)));
        map.getSource("route-traveler-src")?.setData({
          type: "FeatureCollection",
          features: [{ type: "Feature", geometry: { type: "Point", coordinates: seg[idx] } }]
        });
        if (p < 1) state.travelerRaf = requestAnimationFrame(stepDot);
      };
      state.travelerRaf = requestAnimationFrame(stepDot);
    } else {
      map.getSource("route-traveler-src")?.setData({ type: "FeatureCollection", features: [] });
    }
  }

  let _drawLines = true;
  function mountTourStops(stops, options) {
    clearRoute();
    _drawLines = !options || options.drawLines !== false;
    state.tourStops = stops;
    if (!stops.length) {
      refreshMapData();
      return;
    }

    if (!options || options.showTourBar !== false) {
      document.body.classList.add("has-tour");
      document.getElementById("tour-bar")?.classList.add("visible");
    }

    if (map && !state.webglFailed) {
      stops.forEach((st, i) => {
        const el = document.createElement("button");
        el.type = "button";
        el.className = `gem-pin ${st.kind === "meal" ? "meal" : "spot"}`;
        const inner = document.createElement("span");
        inner.className = "gem-pin-inner";
        inner.textContent = st.kind === "meal" ? "🍴" : String(st.badgeText || (i + 1));
        el.appendChild(inner);
        el.title = st.title;
        el.addEventListener("click", ev => {
          ev.stopPropagation();
          stopSpin();
          pauseTour();
          tourGoTo(i, { expandMobile: true });
        });
        const marker = new maplibregl.Marker({ element: el, anchor: "center" })
          .setLngLat([st.lng, st.lat])
          .addTo(map);
        routePinMarkers.push(marker);
      });
    }

    drawRouteFromStops(stops, -1, _drawLines);
    updateTourUI();
    updateMedallionVisibility();
    refreshMapData();

    if ((!options || options.fitBounds !== false) && map && !state.webglFailed && stops.length) {
      try {
        const bounds = new maplibregl.LngLatBounds();
        stops.forEach(s => bounds.extend([s.lng, s.lat]));
        map.fitBounds(bounds, {
          padding: getMapPadding(),
          maxZoom: (options && options.maxZoom) || 13.8,
          pitch: 32,
          duration: 1200
        });
      } catch (_) {
        map.flyTo({ center: [stops[0].lng, stops[0].lat], zoom: 11, pitch: 32, padding: getMapPadding(), duration: 1100 });
      }
    }
  }

  function tourGoTo(idx, opts) {
    if (!state.tourStops.length) return;
    const clamped = ((idx % state.tourStops.length) + state.tourStops.length) % state.tourStops.length;
    const prevStop = state.tourIdx >= 0 ? state.tourStops[state.tourIdx] : null;
    state.tourIdx = clamped;
    const st = state.tourStops[clamped];

    routePinMarkers.forEach((m, i) => m.getElement().classList.toggle("active", i === clamped));
    drawRouteFromStops(state.tourStops, clamped, _drawLines);

    if (map && !state.webglFailed) {
      const dist = prevStop ? havKm(prevStop.lat, prevStop.lng, st.lat, st.lng) : 40;
      const targetZoom = dist > 800 ? 4.8 : (dist > 150 ? 7.8 : (dist > 25 ? 11.4 : 14.7));
      map.flyTo({
        center: [st.lng, st.lat],
        zoom: st.zoom || targetZoom,
        pitch: 42,
        bearing: st.kind === "meal" ? 8 : -5,
        padding: getMapPadding(),
        duration: 1200,
        essential: true
      });
    }

    const startLngLat = (mumuWalker.marker && mumuWalker.lngLat)
      ? mumuWalker.lngLat
      : (prevStop && typeof prevStop.lng === "number" && typeof prevStop.lat === "number" ? [prevStop.lng, prevStop.lat] : null);
    walkMumuTo(startLngLat, [st.lng, st.lat], st.bubbleText || st.title, {
      shortTitle: st.title,
      onArrive: () => {
        if (st.shopId && DB.shopById[st.shopId]) {
          const sr = DB.shopById[st.shopId];
          MumuDex.reach(sr.name, sr.rating, sr.low);
        } else {
          MumuDex.collect("front");
        }
        if (clamped >= state.tourStops.length - 1) {
          MumuDex.tourDone(state.activeTrip, state.region);
        }
      }
    });
    updateTourUI();

    document.querySelectorAll("[data-tour-idx]").forEach(el => {
      const match = Number(el.dataset.tourIdx) === clamped;
      el.classList.toggle("active", match);
      el.classList.toggle("hl", match);
      if (match) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    if (st.onSelect) st.onSelect(st, clamped, opts);
  }

  function updateTourUI() {
    const n = state.tourStops.length;
    const cur = state.tourIdx >= 0 ? state.tourIdx + 1 : 0;
    const cEl = document.getElementById("tour-counter");
    const fEl = document.getElementById("tour-progress-fill");
    const pBtn = document.getElementById("tour-play");
    if (cEl) cEl.textContent = `${cur} / ${n}`;
    if (fEl) fEl.style.width = n ? `${(cur / n) * 100}%` : "0%";
    if (pBtn) pBtn.textContent = state.tourPlaying ? "⏸ 暫停" : "▶ 自動導覽";
  }

  function startTour() {
    if (!state.tourStops.length) return;
    stopSpin();
    state.tourPlaying = true;
    tourGoTo(state.tourIdx < 0 || state.tourIdx >= state.tourStops.length - 1 ? 0 : state.tourIdx + 1);
    if (state.tourTimer) clearInterval(state.tourTimer);
    state.tourTimer = setInterval(() => {
      if (!state.tourPlaying) return;
      if (state.tourIdx >= state.tourStops.length - 1) {
        pauseTour();
        return;
      }
      tourGoTo(state.tourIdx + 1);
    }, SPEED_OPTIONS[state.tourSpeedIdx].ms);
    updateTourUI();
  }

  function pauseTour() {
    state.tourPlaying = false;
    if (state.tourTimer) {
      clearInterval(state.tourTimer);
      state.tourTimer = null;
    }
    updateTourUI();
  }

  /* ==========================================================================
   * 快速傳送門 & 區域切換 (Live Theme Morphing)
   * ========================================================================== */
  function renderPortalDock() {
    const dock = document.getElementById("portal-dock");
    if (!dock) return;
    dock.innerHTML = REGIONS.map(rg => `
      <button type="button" class="portal-btn ${state.region === rg.id ? "active" : ""}" data-region="${esc(rg.id)}">
        <span>${flagHtml(rg.flag)}</span>
        <span>${esc(rg.name)}</span>
      </button>
    `).join("");

    dock.querySelectorAll(".portal-btn").forEach(btn => {
      btn.addEventListener("click", () => selectRegion(btn.dataset.region, { source: "portal_dock" }));
    });
  }

  function applyThemeVisuals(regionId) {
    const rg = REGION_BY_ID[regionId] || REGION_BY_ID.global;
    document.body.dataset.theme = rg.theme;
    const tb = document.getElementById("theme-badge");
    const bt = document.getElementById("brand-title");
    const bs = document.getElementById("brand-subtitle");
    if (tb) tb.textContent = rg.badge;
    if (bt) bt.innerHTML = regionId === "global" ? "墨林的美食與世界導覽圖鑑" : `${flagHtml(rg.flag)} ${esc(rg.name)}美食與旅行圖鑑`;
    if (bs) bs.textContent = rg.subtitle;
    if (map && state.mapReady) {
      CFG.applyMapTheme(map, rg.theme);
    }
  }

  function selectRegion(regionId, options) {
    const rg = REGION_BY_ID[regionId] || REGION_BY_ID.global;
    const prevRegion = state.region;
    const curMode = state.mode;
    stopSpin();
    state.region = rg.id;
    gaTrack("globe_portal_click", {
      aida_stage: "interest",
      region_id: rg.id,
      region_name: rg.name,
      from_region: prevRegion,
      portal_source: (options && options.source) || "unknown",
      current_mode: curMode
    });
    state.activeSubFilter = null;
    state.selectedShopId = null;
    state.selectedSpotId = null;
    state.activeTrip = null;
    state.activeDayIdx = -1;
    state.diaryTwRegion = "全部";
    state.foodGroup = "全部";
    state.foodCat = "全部";
    state.foodArea = "全部";
    state.foodPrice = "全部";
    state.foodOpenOnly = false;
    nearOff();
    state.foodLimit = 60;

    // 若使用者切換大範圍且還沒送出搜尋，同步預設選中該大範圍
    const step1Match = destGroupForRegion(rg);
    if (step1Match && state.assistantForm.groups.length <= 1 && state.assistantForm.cities.length === 0) {
      state.assistantForm.groups = [step1Match.name];
    }

    if (state.mode === "pure" && !(options && options.keepPure)) {
      state.mode = "all";
      document.body.classList.remove("pure-mode");
      updateModeButtons();
    }

    clearRoute();
    clearTimeline();
    hideMumu();
    renderPortalDock();
    applyThemeVisuals(rg.id);

    if (map && !state.webglFailed && !(options && options.skipFly)) {
      const globalPad = isMobile() ? { top: 102, bottom: 260, left: 0, right: 0 } : { top: 80, bottom: 70, left: 0, right: 0 };
      const targetCenter = rg.id === "global" && isMobile() ? [115, 2] : rg.center;
      map.flyTo({
        center: targetCenter,
        zoom: rg.id === "global" && isMobile() ? 1.12 : rg.zoom,
        pitch: rg.pitch,
        bearing: rg.bearing,
        padding: rg.id === "global" ? globalPad : getMapPadding(),
        duration: 1250,
        essential: true
      });
    }

    if (rg.id === "south-america" && state.mode !== "planner") {
      renderSouthAmericaAtlas();
    } else {
      renderPanel();
      if (rg.id !== "global" && state.mode === "all") {
        const mk = MUMU_STICKERS[rg.mumu] || MUMU_STICKERS.front;
        showMumu(rg.center[0], rg.center[1], rg.mumu, `${rg.flag} ${rg.name}｜${mk.quote}`);
      }
    }

    refreshMapData();
    updateMedallionVisibility();
  }

  /* ==========================================================================
   * 模式切換與返回列（「← 回到搜尋助手／遊記」）
   * ========================================================================== */
  function updateModeButtons() {
    document.querySelectorAll(".mode-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.mode === state.mode);
    });
  }

  function syncBackBar() {
    const btn = document.getElementById("back-bar");
    if (!btn) return;
    if (state.backTo) {
      btn.textContent = state.backTo.mode === "diary" ? "← 回到旅遊日記" : "← 回到搜尋助手";
      btn.classList.add("on");
    } else if (state.storyReturn) {
      btn.textContent = `${state.storyReturn.label}（原站點）`;
      btn.classList.add("on");
    } else {
      btn.classList.remove("on");
    }
  }

  function clearBackBar() {
    state.backTo = null;
    syncBackBar();
  }

  function restoreFromBackBar() {
    if (!state.backTo) return;
    const b = state.backTo;
    clearBackBar();
    state.region = b.region;
    state.selectedShopId = null;
    state.mode = b.mode;
    if (b.mode === "diary") {
      state.activeTrip = b.activeTrip;
      state.activeDayIdx = b.activeDayIdx;
    } else if (b.mode === "planner") {
      state.assistantPage = b.assistantPage || "plan";
      state.planDayFilter = b.planDayFilter != null ? b.planDayFilter : -1;
    }
    updateModeButtons();
    renderPortalDock();
    applyThemeVisuals(b.region);
    renderPanel();
    const pb = document.getElementById("panel-body");
    if (pb) setTimeout(() => { pb.scrollTop = b.scroll || 0; }, 40);
    if (map && !state.webglFailed && b.center) {
      map.flyTo({ center: b.center, zoom: b.zoom, duration: 750 });
    }
  }

  function jumpToShopWithReturn(shopId) {
    const shop = DB.shopById[shopId] || findShopByName(shopId);
    if (!shop) return;
    if (state.mode === "planner" || state.mode === "diary") {
      const pb = document.getElementById("panel-body");
      state.backTo = {
        mode: state.mode,
        region: state.region,
        scroll: pb ? pb.scrollTop : 0,
        assistantPage: state.assistantPage,
        planDayFilter: state.planDayFilter,
        activeTrip: state.activeTrip,
        activeDayIdx: state.activeDayIdx,
        center: map && !state.webglFailed ? map.getCenter() : null,
        zoom: map && !state.webglFailed ? map.getZoom() : null
      };
      syncBackBar();
      try { history.pushState({ fromAtlasSubView: 1 }, ""); } catch (_) {}
    }
    if (shop._region && REGION_BY_ID[shop._region] && state.region !== shop._region) {
      state.region = shop._region;
      renderPortalDock();
      applyThemeVisuals(shop._region);
    }
    state.mode = "food";
    document.body.classList.remove("pure-mode");
    updateModeButtons();
    state.activeSubFilter = null;
    state.foodGroup = "全部";
    state.foodCat = "全部";
    state.foodArea = "全部";
    state.foodMinStar = 0;
    state.foodSearch = "";
    clearRoute();
    clearTimeline();
    selectRestaurant(shop);
    const openEl = document.querySelector(".card.open");
    if (openEl) openEl.scrollIntoView({ block: "start" });
  }

  function setMode(mode, source) {
    const prevMode = state.mode;
    stopSpin();
    clearBackBar();
    if (mode !== prevMode) {
      gaTrack("globe_mode_switch", {
        aida_stage: "interest",
        from_mode: prevMode,
        to_mode: mode,
        mode_label: MODE_LABELS[mode] || mode,
        region: state.region,
        trigger_source: source || "unknown"
      });
    }
    if (mode === "pure") {
      state.prevMode = state.mode === "pure" ? "all" : state.mode;
      state.mode = "pure";
      document.body.classList.add("pure-mode");
      updateModeButtons();
      updateMedallionVisibility();
      refreshMapData();
      return;
    }

    document.body.classList.remove("pure-mode");
    state.mode = mode;
    updateModeButtons();

    if (mode !== "diary" && mode !== "planner") {
      clearRoute();
      clearTimeline();
      hideMumu();
      state.activeTrip = null;
    }

    if (state.region === "south-america" && mode === "all") {
      renderSouthAmericaAtlas();
    } else {
      renderPanel();
    }
    refreshMapData();
    updateMedallionVisibility();
  }

  /* ==========================================================================
   * 主渲染路由：全部 / 美食 / 旅遊日記 / 搜尋助手
   * ========================================================================== */
  function renderPanel() {
    const heading = document.getElementById("panel-heading");
    const countEl = document.getElementById("panel-count");
    const body = document.getElementById("panel-body");
    if (!body || !heading || !countEl) return;

    const rg = REGION_BY_ID[state.region] || REGION_BY_ID.global;
    const st = DB.regionStats[state.region] || { restaurants: 0, spots: 0, trips: 0, richTrips: 0 };

    if (state.mode === "all") {
      if (state.region === "global") {
        heading.textContent = "🌍 世界美食與探險地球儀";
        countEl.textContent = state.dataLoaded ? `${st.restaurants} 店 · ${st.trips} 趟旅行` : "載入中…";
        renderGlobalAllView(body, st);
      } else {
        heading.innerHTML = `${flagHtml(rg.flag)} ${esc(rg.name)}・整合圖鑑視角`;
        countEl.textContent = `${st.restaurants} 店 · ${st.spots} 景點`;
        renderRegionAllView(body, rg, st);
      }
      return;
    }

    if (state.mode === "food") {
      heading.textContent = `🍜 ${rg.name}美食地圖`;
      renderFoodMode(body, countEl, rg);
      return;
    }

    if (state.mode === "diary") {
      if (state.activeTrip) {
        renderTripDetailView(body, heading, countEl);
      } else {
        heading.textContent = `🧳 ${rg.name}旅遊日記`;
        renderDiaryListMode(body, countEl, rg);
      }
      return;
    }

    if (state.mode === "planner") {
      heading.textContent = "🧭 搜尋助手・三合一畫冊";
      renderPlannerMode(body, countEl);
    }
  }

  function loadingBannerHtml() {
    if (state.dataLoaded) return "";
    return `<div class="db-loading-banner">⏳ 正在背景載入美食與旅遊資料庫… 先自由轉動地球儀！</div>`;
  }

  /* ==========================================================================
   * 視圖 A1/A2：全球總覽 & 區域整合視角
   * ========================================================================== */
  function storyCtaHtml(rg) {
    if (!rg || !rg.storyUrl) return "";
    return `<a class="btn-primary" href="${esc(rg.storyUrl)}" style="display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-bottom:10px;text-decoration:none;background:linear-gradient(135deg,#c04d29,#963719);color:#fffdf8;">${esc(rg.storyLabel || `🗺️ 開啟${rg.name}手繪互動地圖 ↗`)}</a>`;
  }

  function storyShelfHtml() {
    const reg = Array.isArray(window.ATLAS_REGISTRY) ? window.ATLAS_REGISTRY : [];
    if (!reg.length) return REGIONS.filter(r => r.storyUrl).map(storyCtaHtml).join("");
    const resolveUrl = typeof window.resolveAtlasUrl === "function"
      ? window.resolveAtlasUrl
      : (e, p) => (e.external ? e.path : p + e.path);
    const resolveCover = typeof window.resolveAtlasCover === "function"
      ? window.resolveAtlasCover
      : (e, p) => (p + e.cover);

    const cards = reg.map(entry => {
      const href = resolveUrl(entry, BASE);
      const cover = resolveCover(entry, BASE);
      const extAttrs = entry.external ? ' target="_blank" rel="noopener noreferrer"' : "";
      const coverClass = entry.external ? "story-shelf-cover is-sticker" : "story-shelf-cover";
      return `
        <a class="story-shelf-card" href="${esc(href)}"${extAttrs} data-story-id="${esc(entry.id)}" title="${esc(entry.name + "｜" + (entry.subtitle || ""))}">
          <div class="${coverClass}">
            <img src="${esc(cover)}" alt="${esc(entry.name)}" loading="lazy" />
            <span class="story-shelf-badge">${esc(entry.tripsLabel || "")}</span>
          </div>
          <div class="story-shelf-info">
            <span class="story-shelf-title">${flagHtml(entry.flag)} ${esc(entry.name)}${entry.external ? " ↗" : ""}</span>
          </div>
        </a>
      `;
    }).join("");

    return `
      <div class="section-label" style="margin-top:4px;"><span>🎨 手繪互動地圖畫冊（${reg.length} 區）</span></div>
      <div class="story-shelf" role="list" aria-label="手繪互動地圖畫冊">${cards}</div>
    `;
  }

  function renderGlobalAllView(body, st) {
    const mumu = MUMU_STICKERS.front;
    const regionCards = REGIONS.filter(r => r.id !== "global").map(r => {
      const rs = DB.regionStats[r.id] || { restaurants: 0, spots: 0, richTrips: 0 };
      const mk = MUMU_STICKERS[r.mumu] || mumu;
      const storyMiniHtml = r.storyUrl
        ? `<div style="margin-top:4px;"><a href="${esc(r.storyUrl)}" class="theme-pill" style="display:inline-flex;align-items:center;gap:4px;font-size:10.5px;text-decoration:none;background:#c04d29;color:#fffdf8;border-color:transparent;">${esc(r.storyLabel || "🗺️ 手繪互動地圖 ↗")}</a></div>`
        : "";
      return `
        <div class="atlas-card" data-jump-region="${esc(r.id)}">
          <div class="card-row" style="align-items:center;">
            <img class="card-thumb" style="width:44px;height:44px;object-fit:contain;background:var(--accent-soft);padding:3px;" src="${esc(mk.src)}" alt="${esc(mk.label)}" />
            <div style="flex:1;min-width:0;">
              <div class="card-title">
                <span>${flagHtml(r.flag)} ${esc(r.name)}</span>
                <span class="theme-pill" style="font-size:10.5px;">${esc(r.badge)}</span>
              </div>
              <div class="card-meta">${rs.restaurants} 家餐廳 · ${rs.spots} 個景點 · ${rs.richTrips} 篇遊記</div>
              ${storyMiniHtml}
            </div>
          </div>
        </div>
      `;
    }).join("");

    body.innerHTML = `
      ${loadingBannerHtml()}
      <div class="atlas-hero">
        <img class="atlas-hero-mumu" src="${esc(mumu.src)}" alt="${esc(mumu.label)}" />
        <div>
          <h3>轉動地球・一鍵飛入區域畫冊</h3>
          <p>每個洲域都有專屬配色與文化框線；點選餐廳或遊記站點，姆姆會帶著評論跳出來陪你逛！</p>
        </div>
      </div>

      <div class="stat-grid">
        <div class="stat-tile"><strong>${st.restaurants.toLocaleString()}</strong><span>收錄餐廳</span></div>
        <div class="stat-tile"><strong>${st.trips}</strong><span>旅遊輯錄</span></div>
        <div class="stat-tile"><strong>${st.spots.toLocaleString()}</strong><span>足跡景點</span></div>
      </div>

      <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
        <button id="btn-go-sa" class="btn-primary" type="button" style="flex:1;">🌎 體驗南美 360° 預覽</button>
        <button id="btn-go-planner" class="btn-secondary" type="button">🧭 開啟搜尋助手</button>
      </div>
      ${storyShelfHtml()}

      <div class="section-label"><span>📍 點擊任一區域切換地圖風格</span></div>
      ${regionCards}
    `;

    body.querySelector("#btn-go-sa")?.addEventListener("click", () => selectRegion("south-america", { source: "global_cta" }));
    body.querySelector("#btn-go-planner")?.addEventListener("click", () => setMode("planner", "global_cta"));
    body.querySelectorAll("[data-jump-region]").forEach(el => {
      el.addEventListener("click", ev => {
        if (ev.target.closest("a")) return;
        selectRegion(el.dataset.jumpRegion, { source: "region_card" });
      });
    });
  }

  function buildExplorerStep2Html(rgId) {
    const cat = CFG.TWO_STEP_BY_ID[rgId];
    if (!cat) return "";
    const regionShops = DB.restaurants.filter(r => r._hasCoord && r._region === rgId);
    const subChips = cat.subregions.map(s => {
      const cnt = regionShops.filter(r => matchesSubFilter(r, s)).length;
      if (!cnt) return "";
      const active = state.activeSubFilter && state.activeSubFilter.name === s.name;
      return `<button type="button" class="chip subregion ${active ? "active" : ""}" data-sub-kind="subregion" data-sub-name="${esc(s.name)}">✦ ${esc(s.name)} (${cnt})</button>`;
    }).filter(Boolean);

    const cityChips = cat.cities.map(c => ({ c, cnt: regionShops.filter(r => matchesSubFilter(r, c)).length }))
      .filter(x => x.cnt > 0).sort((a, b) => b.cnt - a.cnt).map(({ c, cnt }) => {
        const active = state.activeSubFilter && state.activeSubFilter.name === c.name;
        return `<button type="button" class="chip ${active ? "active" : ""}" data-sub-kind="city" data-sub-name="${esc(c.name)}">${esc(c.name)} (${cnt})</button>`;
      });

    if (!subChips.length && !cityChips.length) return "";
    return `
      <div class="step-box">
        <div class="step-title">
          <span>📍 選「整區」或「城市」展開地圖標記</span>
          ${state.activeSubFilter ? `<button type="button" id="btn-clear-sub" class="btn-secondary" style="padding:2px 8px;font-size:10.5px;">收起點位</button>` : ""}
        </div>
        <div class="step-wrap">${subChips.join("")}${cityChips.join("")}</div>
        <div class="step-hint">${state.activeSubFilter ? `已顯示「${esc(state.activeSubFilter.name)}」餐廳點位` : "未選細部地區時地圖不灑點，滑動零延遲"}</div>
      </div>
    `;
  }

  function bindExplorerStep2Events(body, rg) {
    const cat = CFG.TWO_STEP_BY_ID[rg.id];
    if (!cat) return;
    body.querySelector("#btn-clear-sub")?.addEventListener("click", () => {
      state.activeSubFilter = null;
      state.foodLimit = 60;
      if (map && !state.webglFailed) map.flyTo({ center: rg.center, zoom: rg.zoom, pitch: rg.pitch, bearing: rg.bearing, padding: getMapPadding(), duration: 950 });
      renderPanel();
      refreshMapData();
    });
    body.querySelectorAll("[data-sub-name]").forEach(btn => {
      btn.addEventListener("click", () => {
        const found = (btn.dataset.subKind === "subregion" ? cat.subregions : cat.cities).find(x => x.name === btn.dataset.subName);
        if (!found) return;
        if (state.activeSubFilter && state.activeSubFilter.name === found.name) {
          state.activeSubFilter = null;
          if (map && !state.webglFailed) map.flyTo({ center: rg.center, zoom: rg.zoom, pitch: rg.pitch, bearing: rg.bearing, padding: getMapPadding(), duration: 950 });
        } else {
          state.activeSubFilter = Object.assign({ kind: btn.dataset.subKind }, found);
          flyToBox(found.box);
        }
        state.foodLimit = 60;
        renderPanel();
        refreshMapData();
      });
    });
  }

  function renderRegionAllView(body, rg, st) {
    const mumu = MUMU_STICKERS[rg.mumu] || MUMU_STICKERS.front;
    const regionTrips = DB.trips.filter(t => t._regions.includes(rg.id) && t._hasDiary)
      .sort((a, b) => (b.start || "").localeCompare(a.start || ""));
    const topShops = DB.restaurants
      .filter(r => r._hasCoord && r._region === rg.id && (!state.activeSubFilter || matchesSubFilter(r, state.activeSubFilter)))
      .slice(0, 8);

    const featuredTrip = regionTrips[0] || null;
    const tripsHtml = regionTrips.slice(0, 5).map(t => `
      <div class="atlas-card" data-open-trip="${esc(t.id)}">
        <div class="card-title">
          <span>${flagHtml((t.flags || []).slice(0, 4).join(" "))} ${esc(t.title)}</span>
          <span class="star-badge" style="color:var(--secondary);">${t.days.length} 天</span>
        </div>
        <div class="card-meta">${esc(t.start || "")}${t.end ? " ~ " + esc(t.end) : ""} · ${t._spotCount} 個景點 ${t.total ? "· " + esc(t.total) : ""}</div>
      </div>
    `).join("") || `<p class="note">這個區域目前以餐廳與地圖景點標記為主。</p>`;

    const shopsHtml = topShops.map(r => {
      const photos = PhotoUI.shop(r);
      const thumbUrl = PhotoUI.thumb(photos);
      const thumb = thumbUrl
        ? `<div class="card-emoji has-photo"><img class="cthumb" loading="lazy" src="${esc(thumbUrl)}" alt=""><span class="cbadge">${emojiOf(r)}</span></div>`
        : `<div class="card-emoji">${emojiOf(r)}</div>`;
      return `
        <div class="atlas-card card" data-id="${esc(r.id)}" data-open-shop="${esc(r.id)}">
          <div class="card-head">
            ${thumb}
            <div style="flex:1;min-width:0;">
              <div class="card-title"><span>${esc(r.name)}</span><span class="star-badge">${esc(shopStar(r))}</span></div>
              <div class="card-meta">${esc(r.category || groupOf(r))} ${r.cost ? "· " + esc(r.cost) : ""}</div>
              <div class="card-snippet">${esc(r.low ? "3.5★ 以下不公開詳細評語" : (r.summary || (r.info && r.info[0]) || "點擊查看食評與姆姆推薦"))}</div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    body.innerHTML = `
      ${loadingBannerHtml()}
      <div class="atlas-hero">
        <img class="atlas-hero-mumu" src="${esc(mumu.src)}" alt="${esc(mumu.label)}" />
        <div>
          <h3>${flagHtml(rg.flag)} ${esc(rg.name)}・${esc(rg.badge)}</h3>
          <p>${esc(mumu.quote)}</p>
        </div>
      </div>
      <div class="stat-grid">
        <div class="stat-tile"><strong>${st.restaurants}</strong><span>區域美食</span></div>
        <div class="stat-tile"><strong>${st.richTrips}</strong><span>完整遊記</span></div>
        <div class="stat-tile"><strong>${st.spots}</strong><span>足跡景點</span></div>
      </div>
      ${storyCtaHtml(rg)}
      ${buildExplorerStep2Html(rg.id)}
      ${featuredTrip ? `<button id="btn-launch-featured" class="btn-primary" type="button" style="width:100%;margin-bottom:10px;">▶ 啟動《${esc(featuredTrip.title)}》路線導覽</button>` : ""}
      <div class="section-label">
        <span>🧳 區域精選旅遊路線</span>
        <button id="btn-more-diary" class="btn-secondary" type="button" style="padding:2px 8px;font-size:11px;">查看全部 (${regionTrips.length})</button>
      </div>
      ${tripsHtml}
      <div class="section-label">
        <span>🍜 ${state.activeSubFilter ? esc(state.activeSubFilter.name) + " " : ""}口袋高分美食</span>
        <button id="btn-more-food" class="btn-secondary" type="button" style="padding:2px 8px;font-size:11px;">篩選全部 (${st.restaurants})</button>
      </div>
      ${shopsHtml}
    `;

    bindExplorerStep2Events(body, rg);
    body.querySelector("#btn-launch-featured")?.addEventListener("click", () => {
      if (featuredTrip) openTrip(featuredTrip, featuredTrip.days && featuredTrip.days.length ? featuredTrip.days[0].n : -1);
    });
    body.querySelector("#btn-more-diary")?.addEventListener("click", () => setMode("diary", "region_more"));
    body.querySelector("#btn-more-food")?.addEventListener("click", () => setMode("food", "region_more"));
    body.querySelectorAll("[data-open-trip]").forEach(el => {
      el.addEventListener("click", () => {
        const trip = DB.trips.find(t => t.id === el.dataset.openTrip);
        if (trip) openTrip(trip, trip.days && trip.days.length ? trip.days[0].n : -1);
      });
    });
    body.querySelectorAll("[data-open-shop]").forEach(el => {
      el.addEventListener("click", () => {
        const shop = DB.shopById[el.dataset.openShop];
        if (shop) selectRestaurant(shop);
      });
    });
  }

  /* ==========================================================================
   * 視圖 A3：南美洲專屬 13 站預覽 ＋ 連動 south-america-map 專題站
   * ========================================================================== */
  function renderSouthAmericaAtlas() {
    const sa = CFG.SOUTH_AMERICA_PREVIEW;
    const heading = document.getElementById("panel-heading");
    const countEl = document.getElementById("panel-count");
    const body = document.getElementById("panel-body");

    heading.textContent = `🌎 ${sa.title}`;
    countEl.textContent = "5 國 · 13 大核心站點";

    const strip = document.getElementById("timeline-strip");
    strip.innerHTML = `<button type="button" class="tl-pill active" data-sa-all="1"><span class="dot" style="background:var(--accent)"></span>總覽 (13)</button>` +
      sa.stops.map((s, idx) => `
        <button type="button" class="tl-pill" data-sa-idx="${idx}">
          <span class="dot" style="background:${DAY_COLORS[idx % DAY_COLORS.length]}"></span>
          ${flagHtml(s.flag)} ${esc(s.date)} ${esc(s.name.split(" ")[0])}
        </button>
      `).join("");
    strip.classList.add("visible");
    document.body.classList.add("has-timeline");

    const stops = sa.stops.map((s, idx) => ({
      idx, lng: s.lng, lat: s.lat, kind: "spot", badgeText: String(s.n),
      title: `${s.flag} ${s.name}`, subtitle: `${s.date} · 海拔 ${s.elevation} · ${s.subtitle}`,
      mumuKey: s.mumu, bubbleText: `${s.flag} ${s.name.split(" ")[0]}｜${s.date}`, notes: s.notes,
      onSelect: (_, i) => {
        strip.querySelectorAll(".tl-pill").forEach(p => p.classList.toggle("active", p.dataset.saIdx !== undefined && Number(p.dataset.saIdx) === i));
        renderSAStopHighlight(s, i);
      }
    }));

    mountTourStops(stops, { maxZoom: 4.5 });

    const listHtml = sa.stops.map((s, idx) => {
      const mk = MUMU_STICKERS[s.mumu] || MUMU_STICKERS.warrior;
      return `
        <div class="stop-item" data-tour-idx="${idx}">
          <div class="stop-badge spot">${s.n}</div>
          <div style="flex:1;min-width:0;">
            <div style="font-weight:700;font-size:13px;">${flagHtml(s.flag)} ${esc(s.name)}</div>
            <div style="font-size:11px;color:var(--muted);">${esc(s.date)} · 海拔 ${esc(s.elevation)} · ${esc(s.subtitle)}</div>
          </div>
          <img src="${esc(mk.src)}" alt="${esc(mk.label)}" style="width:32px;height:32px;object-fit:contain;flex-shrink:0;" />
        </div>
      `;
    }).join("");

    body.innerHTML = `
      <div class="atlas-hero">
        <img class="atlas-hero-mumu" src="${esc(MUMU_STICKERS.warrior.src)}" alt="南美探險姆姆" />
        <div>
          <h3>2027 南美五國 360° 大滿貫</h3>
          <p>${esc(sa.summary[0])}</p>
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
        <button id="sa-start-tour" class="btn-primary" type="button" style="flex:1;">▶ 3D 地球自動導覽</button>
        <a class="btn-secondary" href="${esc(sa.externalUrl)}" target="_blank" rel="noopener">🗺️ 開啟手繪羊皮紙專題站 ↗</a>
      </div>
      <div id="sa-stop-detail"></div>
      <div class="section-label"><span>📍 13 大南美必訪路線（點擊飛往站點）</span></div>
      <div class="day-guide-card">${listHtml}</div>
    `;

    body.querySelector("#sa-start-tour")?.addEventListener("click", startTour);
    body.querySelectorAll("[data-tour-idx]").forEach(el => {
      el.addEventListener("click", () => { pauseTour(); tourGoTo(Number(el.dataset.tourIdx)); });
    });
    strip.querySelector("[data-sa-all]")?.addEventListener("click", () => {
      pauseTour();
      strip.querySelectorAll(".tl-pill").forEach(p => p.classList.toggle("active", p.hasAttribute("data-sa-all")));
      document.getElementById("sa-stop-detail").innerHTML = "";
      if (map && !state.webglFailed) {
        const bounds = new maplibregl.LngLatBounds();
        stops.forEach(s => bounds.extend([s.lng, s.lat]));
        map.fitBounds(bounds, { padding: getMapPadding(), maxZoom: 4.5, pitch: 28, duration: 1100 });
      }
    });
    strip.querySelectorAll("[data-sa-idx]").forEach(btn => {
      btn.addEventListener("click", () => { pauseTour(); tourGoTo(Number(btn.dataset.saIdx)); });
    });
    showMumu(-68.0, -18.0, "warrior", "2027 南美五國 360° 探險準備就緒！");
  }

  function renderSAStopHighlight(s, idx) {
    const box = document.getElementById("sa-stop-detail");
    if (!box) return;
    const mk = MUMU_STICKERS[s.mumu] || MUMU_STICKERS.warrior;
    box.innerHTML = `
      <div class="detail-box">
        <div class="detail-header">
          <div>
            <div style="font-size:11.5px;color:var(--accent);font-weight:700;">第 ${s.n} 站 · ${esc(s.date)} · 海拔 ${esc(s.elevation)}${s.climate ? " · " + esc(s.climate) : ""}</div>
            <h3 style="margin:2px 0 0;font-family:var(--font-head);font-size:15px;">${flagHtml(s.flag)} ${esc(s.name)}</h3>
          </div>
          <a class="btn-secondary" href="${esc(CFG.SOUTH_AMERICA_PREVIEW.externalUrl)}" target="_blank" rel="noopener" style="font-size:11px;padding:4px 8px;">完整版 ↗</a>
        </div>
        <div class="detail-mumu-tag">
          <img src="${esc(mk.src)}" alt="${esc(mk.label)}" />
          <span><strong>${esc(mk.label)}：</strong>${esc(s.subtitle)}</span>
        </div>
        <ul style="margin:6px 0 8px 18px;padding:0;font-size:12px;line-height:1.5;">
          ${s.notes.map(n => `<li>${esc(n)}</li>`).join("")}
        </ul>
        <div style="display:flex;justify-content:space-between;gap:8px;">
          <button class="btn-secondary" type="button" id="sa-prev-btn">◀ 上一站</button>
          <button class="btn-primary" type="button" id="sa-next-btn">下一站 ▶</button>
        </div>
      </div>
    `;
    box.querySelector("#sa-prev-btn")?.addEventListener("click", () => { pauseTour(); tourGoTo(idx - 1); });
    box.querySelector("#sa-next-btn")?.addEventListener("click", () => { pauseTour(); tourGoTo(idx + 1); });
  }

  /* ==========================================================================
   * 視圖 B：美食模式（大類/細分類/地區篩選、完整食評展開、PhotoUI 與 ?admin=1 相容）
   * ========================================================================== */
  function textLine(t) {
    const m = /^((?:⭐️?|🌟|❤️?|⚠️?)\s*[^：:]{1,8}[：:])(.*)$/.exec(t);
    return m ? `<p class="line"><b>${esc(m[1])}</b>${esc(m[2])}</p>` : `<p class="line">${esc(t)}</p>`;
  }

  function visitHtml(v) {
    let h = `<section class="visit"><h3>${esc(fmtDate(v.date))}${v.meta ? `<span> · ${esc(v.meta)}</span>` : ""}${v.cost ? `<span> · <b class="cost">${esc(v.cost)}</b></span>` : ""}</h3>`;
    (v.lines || []).forEach(l => {
      if (l.t === "dish") {
        h += `<div class="dish"><span>${esc(l.name)}${l.price ? ` <i>${esc(l.price)}</i>` : ""}</span><span>${starStr(l.rating) || esc(l.grade || "")}</span></div>`;
      } else if (l.t === "tag") {
        h += `<p class="tag">${esc(l.text)}</p>`;
      } else {
        h += textLine(l.text);
      }
    });
    return h + "</section>";
  }

  function renderShopDetailInner(r) {
    const mk = MUMU_STICKERS[CFG.pickMumuForRestaurant(r, state.region)];
    const photos = PhotoUI.shop(r);
    const hrs = formatHours(r.id, false);
    const openBadge = openBadgeHtml(r, new Date());
    const gap = gapHtml(r, false);
    const photoStrip = PhotoUI.strip("shop:" + r.id, photos, r.name);
    const notes = (r.info || []).map(n => `<p class="note">${esc(n)}</p>`).join("");
    let items = (r.visits || []).map(visitHtml).join("");
    if (r.low) {
      items = `<p class="note">3.5★ 以下的店不公開詳細評語。</p>`;
    } else {
      const sb = !items && !r.summary && r.sib ? DB.shopById[r.sib] : null;
      if (sb && !sb.low) {
        items = `<p class="note">這家分店沒有寫食評，以下是同品牌「${esc(sb.name)}」的食評：</p>` +
          (sb.summary ? `<p class="line">${esc(sb.summary)}</p>` : "") + (sb.visits || []).map(visitHtml).join("");
      }
    }
    return `
      <div class="detail">
        <div class="detail-mumu-tag">
          <img src="${esc(mk.src)}" alt="${esc(mk.label)}" />
          <span><strong>${esc(mk.label)}：</strong>${esc(mk.quote)}${(openBadge || hrs) ? `<br>${openBadge}${hrs ? ` <small>🕒 ${esc(hrs)}</small>` : ""}` : ""}${gap ? `<div class="gapline">${gap}</div>` : ""}</span>
        </div>
        ${photoStrip}
        ${notes}
        ${items}
        <a class="maps-link" href="${esc(mapsUrl(r))}" target="_blank" rel="noopener">在 Google 地圖開啟</a>
      </div>
    `;
  }

  function renderFoodResultsOnly(rg) {
    const wrap = document.getElementById("food-results-wrap");
    const countEl = document.getElementById("panel-count");
    if (!wrap) return;

    const now = new Date();
    const matched = state.foodNear
      ? computeNearRows(now)
      : DB.restaurants.filter(r => matchFoodFilter(r, rg.id, now));
    if (countEl) {
      countEl.textContent = state.foodNear
        ? `${state.foodNearKm} km 內・${matched.length} 家`
        : `共 ${matched.length} 家`;
    }

    // 若使用者剛從別處選了一家店，確保它即使超出目前分頁也能顯示在頂端或展開
    let displayList = matched.slice(0, state.foodLimit);
    if (state.selectedShopId && !displayList.some(r => r.id === state.selectedShopId)) {
      const idx = matched.findIndex(r => r.id === state.selectedShopId);
      if (idx >= 0) {
        state.foodLimit = idx + 20;
        displayList = matched.slice(0, state.foodLimit);
      } else if (DB.shopById[state.selectedShopId]) {
        displayList = [DB.shopById[state.selectedShopId]].concat(displayList);
      }
    }

    const listHtml = displayList.map(r => {
      const photos = PhotoUI.shop(r);
      const thumbUrl = PhotoUI.thumb(photos);
      const headIcon = thumbUrl
        ? `<div class="card-emoji has-photo"><img class="cthumb" loading="lazy" src="${esc(thumbUrl)}" alt=""><span class="cbadge">${emojiOf(r)}</span></div>`
        : `<div class="card-emoji">${emojiOf(r)}</div>`;
      const isOpen = state.selectedShopId === r.id;
      const nv = (r.visits || []).length;
      const openBadge = state.foodNear ? "" : openBadgeHtml(r, now);
      const nearMeta = state.foodNear ? nearMetaHtml(r) : "";
      const gap = gapHtml(r, true);
      const meta = [r.category, r.region, fmtDate(r.visitDate), nv > 1 ? `造訪 ${nv} 次` : "", r.cost || "",
        r.closed ? "已歇業" : "", !r._hasCoord ? "尚未定位" : ""].filter(Boolean).map(esc).join(" · ");
      return `
        <article class="card${isOpen ? " open" : ""}" data-id="${esc(r.id)}">
          <div class="card-head">
            ${headIcon}
            <div style="flex:1;min-width:0;">
              <div class="card-title"><span>${esc(r.name)}</span><span class="star-badge">${esc(shopStar(r))}</span></div>
              <div class="card-meta">${nearMeta}${openBadge ? `${openBadge} ` : ""}${meta}</div>
              ${gap ? `<div class="gapline">${gap}</div>` : ""}
            </div>
          </div>
          ${r.summary ? `<p class="card-snippet">${esc(r.summary)}</p>` : (r.low && !isOpen ? `<p class="card-snippet" style="opacity:.72">3.5★ 以下不公開詳細評語</p>` : "")}
          ${isOpen ? renderShopDetailInner(r) : ""}
        </article>
      `;
    }).join("") || `<p class="empty">${state.dataLoaded ? (state.foodNear ? "20 km 內沒有目前營業中（或未確認公休）的 4★+ 餐廳，點一次「📍 附近」可取消定位篩選。" : state.foodOpenOnly ? "目前時段沒有確認營業中的符合餐廳，試著關閉「🟢 營業中」或放寬篩選條件。" : "沒有符合條件的餐廳，試著換個關鍵字或星等。") : "正在載入餐廳資料庫…"}</p>`;

    const moreBtn = matched.length > state.foodLimit
      ? `<button id="btn-food-more" class="btn-secondary" type="button" style="width:100%;justify-content:center;margin-top:4px;">顯示更多（還有 ${matched.length - state.foodLimit} 家）</button>`
      : "";

    wrap.innerHTML = listHtml + moreBtn;

    wrap.querySelectorAll(".card[data-id]").forEach(el => {
      el.addEventListener("click", ev => {
        if (ev.target.closest("a, button.ph, button.ph-x, button.pl-x")) return;
        const id = el.dataset.id;
        if (state.selectedShopId === id) {
          state.selectedShopId = null;
          hideMumu();
          renderFoodResultsOnly(rg);
        } else {
          const shop = DB.shopById[id];
          if (shop) selectRestaurant(shop, true);
        }
      });
    });

    wrap.querySelector("#btn-food-more")?.addEventListener("click", () => {
      state.foodLimit += 80;
      renderFoodResultsOnly(rg);
    });
  }

  function renderFoodMode(body, countEl, rg) {
    const GROUP_EMOJI = window.GROUP_EMOJI || {};
    const baseInReg = DB.restaurants.filter(r => (rg.id === "global" || r._region === rg.id) && (!state.activeSubFilter || matchesSubFilter(r, state.activeSubFilter)));

    // 大類
    const gc = {};
    baseInReg.forEach(r => { const g = groupOf(r); gc[g] = (gc[g] || 0) + 1; });
    const groups = Object.keys(gc).sort((a, b) => gc[b] - gc[a]);

    // 細分類（選大類後才展開）
    const inGroup = baseInReg.filter(r => state.foodGroup === "全部" || groupOf(r) === state.foodGroup);
    const cc = {};
    inGroup.forEach(r => { cc[r.category] = (cc[r.category] || 0) + 1; });
    const cats = Object.keys(cc).sort((a, b) => cc[b] - cc[a]);

    // 地區細分
    const inCat = inGroup.filter(r => state.foodCat === "全部" || r.category === state.foodCat);
    const ac = {};
    inCat.forEach(r => { if (r.area) ac[r.area] = (ac[r.area] || 0) + 1; });
    const areas = Object.keys(ac).sort((a, b) => ac[b] - ac[a]);

    // 價位與目前營業中家數
    const now = new Date();
    const inArea = inCat.filter(r => state.foodArea === "全部" || r.area === state.foodArea);
    const pc = {};
    inArea.forEach(r => { const k = priceKey(r.cost); if (k) pc[k] = (pc[k] || 0) + 1; });
    const qLower = state.foodSearch.trim().toLowerCase();
    const openCnt = inArea.filter(r => {
      if (state.foodPrice !== "全部" && priceKey(r.cost) !== state.foodPrice) return false;
      if (state.foodMinStar > 0 && (r.rating || r.score || 0) < state.foodMinStar) return false;
      if (qLower && !foodSearchHaystack(r).includes(qLower)) return false;
      return openNow(r, now).open === true;
    }).length;
    const priceChipsHtml = (Object.keys(pc).length > 0 || state.foodPrice !== "全部")
      ? `<span class="chip-lbl">💰 每人</span>` +
        `<button type="button" class="chip ${state.foodPrice === "全部" ? "active" : ""}" data-fprice="全部">全部價位</button>` +
        PRICES.filter(([k]) => pc[k] || state.foodPrice === k)
          .map(([k, lbl]) => `<button type="button" class="chip ${state.foodPrice === k ? "active" : ""}" data-fprice="${esc(k)}">${esc(lbl)}<span class="n">${pc[k] || 0}</span></button>`).join("")
      : "";

    const step1QuickJump = rg.id === "global" ? `
      <div class="step-box">
        <div class="step-title"><span>🌍 先選國家／洲別縮小範圍（減少地球灑點）</span></div>
        <div class="step-wrap">
          ${CFG.TWO_STEP_CATALOG.map(c => `<button type="button" class="chip" data-food-region="${esc(c.id)}">${flagHtml(c.flag)} ${esc(c.name)}</button>`).join("")}
        </div>
      </div>
    ` : buildExplorerStep2Html(rg.id);

    body.innerHTML = `
      ${loadingBannerHtml()}
      ${state.storyReturn ? `<a class="btn-primary" href="${esc(state.storyReturn.url)}" style="display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-bottom:10px;text-decoration:none;background:linear-gradient(135deg,#c04d29,#963719);color:#fffdf8;">${esc(state.storyReturn.label)}（原站點）</a>` : ""}
      <input id="food-search-inp" class="search-input" type="search" placeholder="搜尋店名、品項、分類、私房或評論…" value="${esc(state.foodSearch)}" aria-label="搜尋餐廳" />
      <div class="food-quickbar">
        <button id="btn-food-near" type="button" class="chip near-chip ${state.foodNear ? "active" : ""}" aria-pressed="${Boolean(state.foodNear)}">📍 附近・現在有開・4★+</button>
        <button id="btn-food-draw" type="button" class="chip draw-chip">🎲 今天吃什麼</button>
      </div>
      ${state.nearMsg ? `<p class="near-msg" role="status">${esc(state.nearMsg)}</p>` : ""}
      <div id="globe-draw-box" class="globe-drawbox" hidden></div>
      ${step1QuickJump}
      <div class="chip-row" aria-label="營業與評分篩選">
        <button type="button" class="chip open-chip ${state.foodOpenOnly ? "active" : ""}" data-open-only="1" aria-pressed="${state.foodOpenOnly}">🟢 營業中<span class="n">${openCnt}</span></button>
        ${[[0, "全部星等"], [4.5, "★4.5+ 神店"], [4.0, "★4.0+ 推薦"], [3.5, "★3.5+"]].map(([v, lbl]) =>
          `<button type="button" class="chip ${state.foodMinStar === v ? "active" : ""}" data-star="${v}">${lbl}</button>`).join("")}
      </div>
      <div class="chip-row" aria-label="料理大類">
        <button type="button" class="chip ${state.foodGroup === "全部" ? "active" : ""}" data-fgroup="全部">全部大類<span class="n">${baseInReg.length}</span></button>
        ${groups.map(g => `<button type="button" class="chip ${state.foodGroup === g ? "active" : ""}" data-fgroup="${esc(g)}">${esc(GROUP_EMOJI[g] || "")} ${esc(g)}<span class="n">${gc[g]}</span></button>`).join("")}
      </div>
      <div class="chip-row" aria-label="細分類">
        ${state.foodGroup !== "全部" && cats.length > 1
          ? `<button type="button" class="chip ${state.foodCat === "全部" ? "active" : ""}" data-fcat="全部">全部</button>` +
            cats.map(c => `<button type="button" class="chip ${state.foodCat === c ? "active" : ""}" data-fcat="${esc(c)}">${esc(c)}<span class="n">${cc[c]}</span></button>`).join("")
          : ""}
      </div>
      <div class="chip-row" aria-label="地區篩選">
        ${areas.length > 1
          ? `<button type="button" class="chip ${state.foodArea === "全部" ? "active" : ""}" data-farea="全部">全部地區</button>` +
            areas.map(a => `<button type="button" class="chip ${state.foodArea === a ? "active" : ""}" data-farea="${esc(a)}">${esc(a)}<span class="n">${ac[a]}</span></button>`).join("")
          : ""}
      </div>
      <div class="chip-row chip-row-price" aria-label="價位篩選（每人）">${priceChipsHtml}</div>
      <div id="food-results-wrap"></div>
    `;

    renderFoodResultsOnly(rg);

    body.querySelectorAll("[data-food-region]").forEach(b => b.addEventListener("click", () => selectRegion(b.dataset.foodRegion, { source: "food_step1" })));
    bindExplorerStep2Events(body, rg);

    const inp = body.querySelector("#food-search-inp");
    const triggerSearch = () => {
      clearTimeout(state.searchTimer);
      state.searchTimer = setTimeout(() => {
        const val = (inp?.value || "").trim();
        if (state.foodNear) {
          nearOff();
          const nb = body.querySelector("#btn-food-near");
          if (nb) { nb.classList.remove("active"); nb.setAttribute("aria-pressed", "false"); }
        }
        state.foodSearch = val;
        state.foodLimit = 60;
        renderFoodResultsOnly(rg);
        refreshMapData();
      }, 180);
    };
    inp?.addEventListener("compositionstart", () => { state.imeComposing = true; });
    inp?.addEventListener("compositionend", () => { state.imeComposing = false; triggerSearch(); });
    inp?.addEventListener("input", () => { if (!state.imeComposing) triggerSearch(); });

    body.querySelector("#btn-food-near")?.addEventListener("click", () => {
      if (state.foodNear) {
        nearOff();
        if (location.hash.startsWith("#near=")) {
          try { history.replaceState(null, "", location.pathname + location.search); } catch (_) {}
        }
        renderPanel();
        refreshMapData();
      } else {
        requestNearby(rg);
      }
    });
    body.querySelector("#btn-food-draw")?.addEventListener("click", () => runGlobeDraw(rg));
    body.querySelector("#globe-draw-box")?.addEventListener("click", ev => {
      const b = ev.target.closest("button[data-gd]");
      if (!b) return;
      const act = b.dataset.gd;
      const box = body.querySelector("#globe-draw-box");
      if (act === "again") runGlobeDraw(rg);
      else if (act === "x") { drawSpinTok++; if (box) box.hidden = true; }
      else if (act === "go") {
        const id = (box && box.dataset.id) || drawPickId;
        const shop = id && DB.shopById[id];
        if (shop) selectRestaurant(shop, false);
      }
    });

    body.querySelector("[data-open-only]")?.addEventListener("click", () => {
      nearOff();
      state.foodOpenOnly = !state.foodOpenOnly;
      state.foodLimit = 60;
      gaTrack("food_filter_open", { active: state.foodOpenOnly, region: rg.id });
      renderPanel();
      refreshMapData();
    });
    body.querySelectorAll("[data-fprice]").forEach(b => b.addEventListener("click", () => {
      nearOff();
      state.foodPrice = b.dataset.fprice;
      state.foodLimit = 60;
      gaTrack("food_filter_price", { price: state.foodPrice, region: rg.id });
      renderPanel();
      refreshMapData();
    }));
    body.querySelectorAll("[data-star]").forEach(b => b.addEventListener("click", () => {
      nearOff();
      state.foodMinStar = Number(b.dataset.star); state.foodLimit = 60; renderPanel(); refreshMapData();
    }));
    body.querySelectorAll("[data-fgroup]").forEach(b => b.addEventListener("click", () => {
      nearOff();
      state.foodGroup = b.dataset.fgroup; state.foodCat = "全部"; state.foodArea = "全部"; state.foodLimit = 60; renderPanel(); refreshMapData();
    }));
    body.querySelectorAll("[data-fcat]").forEach(b => b.addEventListener("click", () => {
      nearOff();
      state.foodCat = b.dataset.fcat; state.foodArea = "全部"; state.foodLimit = 60; renderPanel(); refreshMapData();
    }));
    body.querySelectorAll("[data-farea]").forEach(b => b.addEventListener("click", () => {
      nearOff();
      state.foodArea = b.dataset.farea; state.foodLimit = 60; renderPanel(); refreshMapData();
    }));
  }

  function selectRestaurant(shop, stayInPlace) {
    if (!shop) return;
    stopSpin();
    state.selectedShopId = shop.id;
    state.selectedSpotId = null;

    if (state.mode !== "food" && state.mode !== "planner") {
      state.mode = "food";
      document.body.classList.remove("pure-mode");
      updateModeButtons();
    }

    if (state.region === "global" && shop._region && REGION_BY_ID[shop._region]) {
      applyThemeVisuals(shop._region);
    }

    if (map && !state.webglFailed && shop._hasCoord) {
      map.flyTo({
        center: [shop.lng, shop.lat], zoom: 15.8, pitch: 46, bearing: 12,
        padding: getMapPadding(), duration: 1150, essential: true
      });
      const mkKey = CFG.pickMumuForRestaurant(shop, state.region);
      const stars = shop.rating ? `★${Number(shop.rating).toFixed(1)}` : "";
      showMumu(shop.lng, shop.lat, mkKey, `${shop.name} ${stars}`);
      MumuDex.reach(shop.name, shop.rating, shop.low);
    }

    const rg = REGION_BY_ID[state.region] || REGION_BY_ID.global;
    if (stayInPlace && document.getElementById("food-results-wrap")) {
      renderFoodResultsOnly(rg);
    } else {
      renderPanel();
      if (!stayInPlace) document.getElementById("panel-body")?.scrollTo({ top: 0, behavior: "smooth" });
    }
    refreshMapData();
  }

  function selectLooseSpot(spot) {
    if (!spot) return;
    stopSpin();
    state.selectedSpotId = spot.id;
    state.selectedShopId = null;

    if (map && !state.webglFailed && spot._hasCoord) {
      map.flyTo({ center: [spot.lng, spot.lat], zoom: 15.2, pitch: 42, padding: getMapPadding(), duration: 1050 });
      showMumu(spot.lng, spot.lat, CFG.pickMumuForSpot(spot, spot._region || state.region, 0), `${spot.icon || "📍"} ${spot.name}`);
    }

    const trip = DB.trips.find(t => t.id === spot.trip);
    if (trip && trip._hasDiary) {
      openTrip(trip, spot.visits && spot.visits[0] ? spot.visits[0].day : -1);
    } else {
      const photos = PhotoUI.list("spot", spot.id);
      const body = document.getElementById("panel-body");
      const mk = MUMU_STICKERS[CFG.pickMumuForSpot(spot, state.region, 0)];
      const lines = (spot.visits || []).flatMap(v => v.lines || []).slice(0, 6);
      body.innerHTML = `
        <div class="detail-box">
          <div class="detail-header">
            <div>
              <div style="font-size:11.5px;color:var(--accent);font-weight:700;">${iconHtml(spot.icon || "📍")} 景點足跡</div>
              <h3 style="margin:2px 0 0;font-family:var(--font-head);font-size:15.5px;">${esc(spot.name)}</h3>
            </div>
            <button id="btn-back-list" class="btn-secondary" type="button">返回列表</button>
          </div>
          <div class="detail-mumu-tag">
            <img src="${esc(mk.src)}" alt="${esc(mk.label)}" />
            <span><strong>${esc(mk.label)}：</strong>${esc(mk.quote)}</span>
          </div>
          ${PhotoUI.strip("spot:" + spot.id, photos, spot.name)}
          ${lines.length ? `<ul style="margin:6px 0 0 18px;padding:0;font-size:12px;line-height:1.5;">${lines.map(l => `<li>${flagHtml(l)}</li>`).join("")}</ul>` : `<p class="note">已標記於探索地圖的景點足跡。</p>`}
        </div>
      `;
      body.querySelector("#btn-back-list")?.addEventListener("click", renderPanel);
    }
  }

  /* ==========================================================================
   * 視圖 C：旅遊日記模式（台灣子區域篩選 ＋ 總覽花費總表 ＋ .d-spot[data-spot]）
   * ========================================================================== */
  function renderDiaryListMode(body, countEl, rg) {
    if (rg.id === "south-america") {
      renderSouthAmericaAtlas();
      return;
    }
    const allInRegion = DB.trips.filter(t => rg.id === "global" || t._regions.includes(rg.id));
    const filteredTw = rg.id === "taiwan" && state.diaryTwRegion !== "全部"
      ? allInRegion.filter(t => (t.region || "其他") === state.diaryTwRegion)
      : allInRegion;
    const richTrips = filteredTw.filter(t => t._hasDiary).sort((a, b) => (b.start || "").localeCompare(a.start || ""));
    const simpleTrips = filteredTw.filter(t => !t._hasDiary);
    const list = state.showNoDiaryTrips ? richTrips.concat(simpleTrips) : richTrips;

    countEl.textContent = `${richTrips.length} 篇完整遊記`;

    let twChipsHtml = "";
    if (rg.id === "taiwan") {
      const cnt = {};
      allInRegion.forEach(t => { const r = t.region || "其他"; cnt[r] = (cnt[r] || 0) + 1; });
      twChipsHtml = `<div class="chip-row" aria-label="台灣區域篩選">
        <button type="button" class="chip ${state.diaryTwRegion === "全部" ? "active" : ""}" data-twr="全部">全部<span class="n">${allInRegion.length}</span></button>
        ${TW_DIARY_REGIONS.filter(r => cnt[r]).map(r => `<button type="button" class="chip ${state.diaryTwRegion === r ? "active" : ""}" data-twr="${esc(r)}">${esc(r)}<span class="n">${cnt[r]}</span></button>`).join("")}
      </div>`;
    }

    const tripCardHtml = t => `
      <div class="atlas-card card" data-trip-id="${esc(t.id)}">
        <div class="card-title">
          <span>${flagHtml((t.flags || [t.icon || "🧳"]).slice(0, 5).join(" "))} ${esc(t.title)}</span>
          <span class="star-badge" style="color:var(--secondary);">${t.days.length ? t.days.length + " 天" : "足跡合輯"}</span>
        </div>
        <div class="card-meta">
          ${t.start ? `${esc(fmtDate(t.start))} – ${esc(fmtDate(t.end || "").slice(5))} · ` : ""}${t._spotCount} 個景點 ${t.total ? "· " + esc(t.total) : ""}
        </div>
        ${(t.summary && t.summary[0]) ? `<div class="card-snippet">${flagHtml(t.summary[0])}</div>` : ""}
      </div>
    `;

    let cards = "";
    if (rg.id === "taiwan" && state.diaryTwRegion === "全部") {
      TW_DIARY_REGIONS.concat(["其他"]).forEach(r => {
        const rows = list.filter(x => (x.region || "其他") === r);
        if (rows.length) cards += `<h3 class="region-h">${esc(r)}<span>${rows.length} 趟</span></h3>` + rows.map(tripCardHtml).join("");
      });
    } else {
      cards = list.map(tripCardHtml).join("");
    }
    if (!cards) cards = `<p class="empty">${state.dataLoaded ? "這個區域目前還沒有獨立長篇遊記，可試試其他洲域或「🌎 南美洲」預覽。" : "正在載入旅遊日記…"}</p>`;

    body.innerHTML = `
      ${loadingBannerHtml()}
      ${storyCtaHtml(rg)}
      ${twChipsHtml}
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
        <span style="font-size:11.5px;color:var(--muted);">點擊任一旅程進入時間軸與路線導覽</span>
        ${simpleTrips.length ? `<button id="btn-toggle-simple" class="btn-secondary" type="button" style="font-size:11px;padding:3px 9px;">${state.showNoDiaryTrips ? "隱藏足跡合輯" : `含足跡合輯 (+${simpleTrips.length})`}</button>` : ""}
      </div>
      ${cards}
    `;

    body.querySelectorAll("[data-twr]").forEach(b => b.addEventListener("click", () => {
      state.diaryTwRegion = b.dataset.twr;
      renderPanel();
    }));
    body.querySelector("#btn-toggle-simple")?.addEventListener("click", () => {
      state.showNoDiaryTrips = !state.showNoDiaryTrips;
      renderPanel();
    });
    body.querySelectorAll("[data-trip-id]").forEach(el => {
      el.addEventListener("click", () => {
        const trip = DB.trips.find(t => t.id === el.dataset.tripId);
        if (trip) openTrip(trip, trip.days && trip.days.length ? trip.days[0].n : -1);
      });
    });
  }

  function openTrip(trip, dayNo) {
    stopSpin();
    state.activeTrip = trip;
    state.activeDayIdx = dayNo != null ? dayNo : -1;
    state.mode = "diary";
    document.body.classList.remove("pure-mode");
    updateModeButtons();
    if (state.region === "global" && trip._regions && trip._regions[0]) {
      applyThemeVisuals(trip._regions[0]);
    }
    renderPanel();
  }

  function renderDiaryDetailLine(l) {
    const m = /^(.*?)\s*(?:⭐️?|🌟)\s*(\d(?:\.\d+)?)\s*$/.exec(l);
    return m && m[1]
      ? `<div class="dish"><span>${flagHtml(m[1])}</span><span>★ ${Number(m[2]).toFixed(1)}</span></div>`
      : `<p class="line">${flagHtml(l)}</p>`;
  }

  function renderTripDetailView(body, heading, countEl) {
    const trip = state.activeTrip;
    const days = trip.days || [];
    heading.innerHTML = `${flagHtml((trip.flags || [trip.icon || "🧳"]).slice(0, 3).join(""))} ${esc(trip.title)}`;
    countEl.textContent = days.length ? `${days.length} 天 · ${trip._spotCount} 點` : `${trip._spotCount} 點`;

    const strip = document.getElementById("timeline-strip");
    if (days.length && !trip.undated) {
      strip.innerHTML = `<button type="button" class="tl-pill ${state.activeDayIdx === -1 ? "active" : ""}" data-day="-1"><span class="dot" style="background:var(--accent)"></span>總覽</button>` +
        days.map((d, i) => `
          <button type="button" class="tl-pill ${state.activeDayIdx === d.n ? "active" : ""}" data-day="${d.n}">
            <span class="dot" style="background:${DAY_COLORS[i % DAY_COLORS.length]}"></span>
            Day ${d.n} ${d.date ? esc(d.date.slice(5)) : ""}
          </button>
        `).join("");
      strip.classList.add("visible");
      document.body.classList.add("has-timeline");
    } else {
      clearTimeline();
    }

    const dayFilter = state.activeDayIdx;
    const targetDays = dayFilter === -1 ? days : days.filter(d => d.n === dayFilter);
    const tourStops = [];
    const seenSpot = new Set();

    targetDays.forEach(d => {
      // 計算當天景點重心以過濾離太遠 (>40km) 的連鎖店座標
      const la = [], ln = [];
      (d.blocks || []).forEach(b => {
        if (b.t === "spot") {
          const sp = DB.spotById[b.id];
          if (sp && sp._hasCoord) { la.push(sp.lat); ln.push(sp.lng); }
        }
      });
      const anc = la.length >= 2 ? [la.sort((a, b) => a - b)[la.length >> 1], ln.sort((a, b) => a - b)[ln.length >> 1]] : null;
      const inBox = (lat, lng) => !trip.box || (lat >= trip.box[0] && lat <= trip.box[1] && lng >= trip.box[2] && lng <= trip.box[3]);
      const farFromDay = (lat, lng) => anc ? havKm(anc[0], anc[1], lat, lng) > 40 : false;

      (d.blocks || []).forEach(b => {
        if (b.t === "spot" && b.id && DB.spotById[b.id]) {
          const sp = DB.spotById[b.id];
          if (!sp._hasCoord) return;
          if (dayFilter === -1 && seenSpot.has(sp.id)) return;
          seenSpot.add(sp.id);
          const idx = tourStops.length;
          tourStops.push({
            idx, lng: sp.lng, lat: sp.lat, kind: "spot",
            badgeText: String(tourStops.filter(x => x.kind === "spot").length + 1),
            title: b.name || sp.name, subtitle: `Day ${d.n} ${d.date || ""}`,
            mumuKey: CFG.pickMumuForSpot(sp, state.region, idx),
            bubbleText: `Day ${d.n}｜${b.name || sp.name}`, spotId: sp.id
          });
        } else if (b.t === "meal" && b.shop && dayFilter !== -1) {
          const sr = findShopByName(b.shop);
          if (sr && sr._hasCoord && inBox(sr.lat, sr.lng) && !farFromDay(sr.lat, sr.lng)) {
            const idx = tourStops.length;
            tourStops.push({
              idx, lng: sr.lng, lat: sr.lat, kind: "meal", badgeText: "🍴",
              title: b.shop, subtitle: `Day ${d.n} · ${b.meal || ""}`,
              mumuKey: CFG.pickMumuForRestaurant(sr, state.region),
              bubbleText: `🍴 ${b.shop}${typeof b.rating === "number" ? " ★" + b.rating.toFixed(1) : ""}`,
              shopId: sr.id
            });
          }
        }
      });
    });

    if (!tourStops.length && !days.length) {
      DB.spots.filter(s => s.trip === trip.id && s._hasCoord).slice(0, 35).forEach((sp, idx) => {
        tourStops.push({
          idx, lng: sp.lng, lat: sp.lat, kind: "spot", badgeText: String(idx + 1),
          title: sp.name, subtitle: trip.title,
          mumuKey: CFG.pickMumuForSpot(sp, state.region, idx),
          bubbleText: sp.name, spotId: sp.id
        });
      });
    }

    const mapStops = dayFilter === -1 ? tourStops.slice(0, 35) : tourStops;
    mountTourStops(mapStops, { maxZoom: 13.8 });

    let bodyContentHtml = "";
    if (dayFilter === -1 && days.length && !trip.undated) {
      bodyContentHtml = `<div class="day-guide-card">
        <div class="day-guide-head"><strong>💰 總覽・花費總表</strong></div>
        ${(trip.summary && trip.summary.length)
          ? trip.summary.map(l => `<p class="line">${flagHtml(l)}</p>`).join("")
          : `<p class="note">這趟沒有花費總表，點選上方 Day 分頁查看每天遊記！</p>`}
      </div>`;
    } else {
      bodyContentHtml = targetDays.map(d => {
        const blocksHtml = (d.blocks || []).map(b => {
          if (b.t === "time") return `<div class="d-time">🕒 ${flagHtml(b.text)}</div>`;
          if (b.t === "gap") return `<div style="height:6px;"></div>`;
          if (b.t === "text" && b.text) return `<p class="line">${flagHtml(b.text)}</p>`;
          if (b.t === "spot") {
            const sp = DB.spotById[b.id] || {};
            const stopIdx = mapStops.findIndex(x => x.kind === "spot" && x.spotId === b.id);
            const photos = PhotoUI.list("spot", b.id);
            return `
              <div class="d-spot" data-spot="${esc(b.id)}" ${stopIdx >= 0 ? `data-tour-idx="${stopIdx}"` : ""}>
                <div class="stop-badge spot">${stopIdx >= 0 ? esc(mapStops[stopIdx].badgeText) : "📍"}</div>
                <div style="flex:1;min-width:0;">
                  <div class="d-spot-h">
                    <span>${iconHtml(sp.icon || "📍")} ${flagHtml(b.name)}</span>
                    ${(b.cost || sp.cost) ? `<span class="d-cost">${esc(b.cost || sp.cost)}</span>` : ""}
                  </div>
                  ${(b.lines || []).map(l => `<p class="line">${flagHtml(l)}</p>`).join("")}
                  ${PhotoUI.strip("spot:" + b.id, photos, b.name)}
                </div>
              </div>
            `;
          }
          if (b.t === "meal") {
            const sr = b.shop ? findShopByName(b.shop) : null;
            const dayPhotos = sr && d.date ? PhotoUI.shop(sr).filter(p => p.d === d.date) : [];
            const det = (b.detail || []).length
              ? `<details class="d-more"><summary>看完整食評（${b.detail.filter(l => /(?:⭐️?|🌟)\s*\d/.test(l)).length} 道）</summary>` +
                b.detail.map(renderDiaryDetailLine).join("") +
                (sr ? `<a href="#" class="to-shop" data-id="${esc(sr.id)}" style="display:inline-block;margin-top:4px;">在美食地圖開啟這家店 →</a>` : "") + `</details>`
              : (sr ? `<div class="d-more"><a href="#" class="to-shop" data-id="${esc(sr.id)}">在美食地圖開啟這家店 →</a></div>` : "");
            return `
              <div class="d-meal">
                <div class="stop-badge meal">🍴</div>
                <div style="flex:1;min-width:0;">
                  <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;font-weight:700;">
                    <span>${flagHtml(b.meal || "餐食")}${b.dish ? "｜" + flagHtml(b.dish) : ""}${b.shop ? " · " + esc(b.shop) : ""}</span>
                    <span>${typeof b.rating === "number" ? `<b class="star-badge">★ ${b.rating.toFixed(1)}</b>` : ""}${b.price ? " · " + esc(b.price) : ""}</span>
                  </div>
                  ${(b.lines || []).map(l => `<p class="line">${flagHtml(l)}</p>`).join("")}
                  ${b.low ? `<p class="line" style="opacity:.7">（3.5★ 以下不公開詳細評語）</p>` : ""}
                  ${sr ? PhotoUI.strip(`meal:${sr.id}:${d.date}`, dayPhotos, sr.name) : ""}
                  ${det}
                </div>
              </div>
            `;
          }
          return "";
        }).join("");

        return `
          <div class="day-guide-card">
            <div class="day-guide-head">
              <strong>${trip.undated ? "景點清單" : `Day ${d.n} · ${esc(fmtDate(d.date))}`} ${d.title ? "｜" + flagHtml(d.title) : ""}</strong>
            </div>
            ${(d.facts && d.facts.length) ? `<div class="facts">${d.facts.map(f => `<span class="fact">${flagHtml(f)}</span>`).join("")}</div>` : ""}
            ${blocksHtml}
          </div>
        `;
      }).join("");
    }

    const storyHits = window.findStoryTripsByDiaryId ? window.findStoryTripsByDiaryId(trip.id) : [];
    const storyLinksHtml = storyHits.length ? `
      <div class="trip-story-links" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
        ${storyHits.map(hit => {
          const href = (window.resolveAtlasUrl ? window.resolveAtlasUrl(hit, BASE) : (BASE + hit.path)) + "#trip=" + encodeURIComponent(hit.storyTripId);
          const lbl = hit.label
            ? `🎨 用${hit.name}手繪地圖重溫「${hit.label}」 ↗`
            : `🎨 用${hit.name}手繪地圖重溫這趟行程 ↗`;
          return `<a class="btn-secondary trip-story-btn" href="${esc(href)}" data-story-atlas="${esc(hit.atlasId)}" data-story-trip="${esc(hit.storyTripId)}" style="flex:1 1 auto;text-align:center;text-decoration:none;background:linear-gradient(135deg,#fffaf0,#f5e6c8);border-color:rgba(192,77,41,0.4);color:#8e3217;font-weight:700;">${esc(lbl)}</a>`;
        }).join("")}
      </div>` : "";

    body.innerHTML = `
      ${state.storyReturn ? `<a class="btn-primary" href="${esc(state.storyReturn.url)}" style="display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-bottom:8px;text-decoration:none;background:linear-gradient(135deg,#c04d29,#963719);color:#fffdf8;">${esc(state.storyReturn.label)}（原站點）</a>` : ""}
      ${storyLinksHtml}
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
        <button id="btn-back-trips" class="btn-secondary" type="button">⬅ 返回旅程清單</button>
        ${mapStops.length ? `<button id="btn-trip-tour" class="btn-primary" type="button">▶ 自動導覽這段路線</button>` : ""}
      </div>
      ${trip.total && dayFilter !== -1 ? `<div class="detail-box" style="padding:8px 11px;font-size:12px;"><strong>💰 總花費參考：</strong>${esc(trip.total)}</div>` : ""}
      ${bodyContentHtml || `<div class="day-guide-card">${mapStops.map((s, idx) => `<div class="stop-item" data-tour-idx="${idx}"><div class="stop-badge spot">${idx + 1}</div><div><strong>${esc(s.title)}</strong></div></div>`).join("")}</div>`}
    `;

    body.querySelectorAll(".trip-story-btn").forEach(a => {
      a.addEventListener("click", () => {
        gaTrack("diary_to_story_click", {
          diary_trip_id: trip.id,
          atlas_id: a.dataset.storyAtlas || "",
          story_trip_id: a.dataset.storyTrip || ""
        });
      });
    });

    body.querySelector("#btn-back-trips")?.addEventListener("click", () => {
      state.activeTrip = null;
      state.activeDayIdx = -1;
      clearRoute();
      clearTimeline();
      hideMumu();
      renderPanel();
      refreshMapData();
    });
    body.querySelector("#btn-trip-tour")?.addEventListener("click", startTour);
    body.querySelectorAll("[data-tour-idx]").forEach(el => {
      el.addEventListener("click", ev => {
        if (ev.target.closest("a, button.ph, button.ph-x, button.pl-x, summary, details")) return;
        pauseTour();
        tourGoTo(Number(el.dataset.tourIdx));
      });
    });
    strip.querySelectorAll("[data-day]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.activeDayIdx = Number(btn.dataset.day);
        renderPanel();
        document.getElementById("panel-body")?.scrollTo({ top: 0 });
      });
    });
  }

  /* ==========================================================================
   * 視圖 D：三合一搜尋助手（排行程畫冊 / 景點推薦 / 美食推薦 + .hcard 懸浮卡）
   * ========================================================================== */
  const PAGE_META = {
    plan:  ["依旅遊日記＋美食地圖排行程，並轉為互動畫冊與自動導覽", "✨ 生成導覽畫冊", "補充說明（選填；或直接用一句話描述需求）"],
    spots: ["從足跡裡推薦景點，結合主題、偏好拉桿與心得評分", "📍 推薦景點並標記地圖", "補充說明（選填；例如：想看古蹟、不要爬山）"],
    food:  ["從美食地圖推薦餐廳，支援星等、預算與料理條件", "🍴 推薦餐廳並標記地圖", "補充說明（選填；例如：想吃拉麵、只要 4.5 星以上）"]
  };

  function syncPlannerFormFromDom() {
    const f = state.assistantForm;
    const g = id => document.getElementById(id);
    if (!g("pf-start")) return;
    f.start = g("pf-start").value;
    f.end = g("pf-end").value;
    f.days = g("pf-days").value;
    f.people = +g("pf-people").value || 2;
    f.night = g("pf-night").checked;
    f.breakfast = g("pf-breakfast").checked;
    f.late = g("pf-late").checked;
    f.dessert = g("pf-dessert").value;
    f.hotel = g("pf-hotel").value.trim();
    f.stars = g("pf-stars").value;
    f.budget = g("pf-budget").value;
    f.avoid = g("pf-avoid").value;
    f.note = g("pq").value.trim();
  }

  function assistantFormToReqObj() {
    const f = state.assistantForm;
    const destOut = f.cities.slice();
    if (f.step >= 2) {
      f.groups.forEach(gn => {
        const g = DEST_G.find(x => x.name === gn);
        if (!g) return;
        const stats = window.Planner ? window.Planner.regionStats() : [];
        const cs = window.Planner ? window.Planner.cityStats() : [];
        const hasChild = f.cities.some(c => {
          if (c.charAt(0) === "@") {
            const z = stats.find(x => x.name === c.slice(1));
            return z && g.groups.includes(z.group);
          }
          const ci = cs.find(x => x.name === c);
          return ci && g.groups.includes(ci.group);
        });
        if (!hasChild) destOut.push("@" + g.region);
      });
    } else if (f.groups.length === 1 && !f.cities.length && !f.note) {
      const g = DEST_G.find(x => x.name === f.groups[0]);
      if (g) destOut.push("@" + g.region);
    }
    return {
      cities: destOut,
      themes: f.themes.slice(),
      likes: f.likes.slice(),
      who: f.who,
      pace: f.pace,
      start: f.start,
      end: f.end,
      days: +f.days || 0,
      people: +f.people || 2,
      night: f.night,
      breakfast: f.breakfast,
      late: f.late,
      dessert: f.dessert,
      hotel: f.hotel,
      minStars: parseFloat(f.stars),
      budget: +f.budget || 0,
      avoid: f.avoid,
      note: f.note,
      prefLv: Object.assign({}, f.prefLv)
    };
  }

  function renderPlannerMode(body, countEl) {
    const P = window.Planner;
    if (!P) {
      body.innerHTML = `${loadingBannerHtml()}<p class="empty">正在載入搜尋助手引擎…</p>`;
      return;
    }

    const pg = state.assistantPage;
    const f = state.assistantForm;
    const res = state.assistantResults[pg];
    const cityList = P.cityStats();
    const zoneList = P.regionStats();
    const tops = DEST_G.map(g => g.region);

    if (res && res.intent === "plan") countEl.textContent = `${res.plan.days.length} 天畫冊已生成`;
    else if (res && res.intent === "spots") countEl.textContent = `推薦 ${res.spots.length} 個景點`;
    else if (res && res.intent === "shops") countEl.textContent = `推薦 ${res.shops.length} 家餐廳`;
    else countEl.textContent = "三合一旅遊探索助手";

    const exDates = (() => {
      const nextD = (m, d) => { const t = new Date(), y = t.getFullYear(), x = new Date(y, m - 1, d); if (x < new Date(y, t.getMonth(), t.getDate())) x.setFullYear(y + 1); return x.toISOString().slice(0, 10); };
      const s1 = nextD(11, 26), e1 = new Date(new Date(s1).getTime() + 4 * 864e5).toISOString().slice(0, 10);
      const s2 = nextD(3, 28), e2 = new Date(new Date(s2).getTime() + 2 * 864e5).toISOString().slice(0, 10);
      return [
        { label: "🍁 京都大阪楓葉 5 天", groups: ["日本"], cities: ["京都", "大阪"], themes: ["leaf"], start: s1, end: e1, days: "", pace: "悠閒", stars: "4", night: true },
        { label: "🌸 東京櫻花 3 天", groups: ["日本"], cities: ["東京"], themes: ["sakura"], start: s2, end: e2, days: "", pace: "適中", stars: "4", budget: "1000" },
        { label: "🍜 台南美食 2 天", groups: ["台灣"], cities: ["台南"], days: "2", who: "長輩", stars: "4", night: false }
      ];
    })();

    const groupChipsHtml = DEST_G.map(g => {
      let n = 0;
      cityList.forEach(c => { if (g.groups.includes(c.group)) n += c.days; });
      if (!n) return "";
      const on = f.groups.includes(g.name);
      return `<button class="chip" type="button" data-pg="${esc(g.name)}" aria-pressed="${on}">${esc(g.name)}<span class="n">${n}</span></button>`;
    }).join("");

    const step2Html = f.groups.map(gn => {
      const g = DEST_G.find(x => x.name === gn);
      if (!g) return "";
      const zs = zoneList.filter(z => !tops.includes(z.name) && g.groups.includes(z.group));
      const cs = cityList.filter(c => g.groups.includes(c.group));
      return `<div class="pf-g"><b>${esc(g.name)}</b>` +
        zs.map(z => `<button class="chip zone" type="button" data-pc="${esc("@" + z.name)}" aria-pressed="${f.cities.includes("@" + z.name)}">✦ 整區・${esc(z.name)}<span class="n">${z.days}</span></button>`).join("") +
        cs.map(c => `<button class="chip" type="button" data-pc="${esc(c.name)}" aria-pressed="${f.cities.includes(c.name)}">${esc(c.name)}<span class="n">${c.days}</span></button>`).join("") +
        `</div>`;
    }).join("") || `<p class="note">請先在 ① 選擇國家／大範圍。</p>`;

    const destPreview = assistantFormToReqObj().cities.map(x => x.charAt(0) === "@" ? "整個" + (x.slice(1) === "北美" ? "北美洲" : x.slice(1)) : x).join("、");
    const pfClass = (forStr) => forStr.split(" ").includes(pg) ? "" : " off";

    const formBody = `
      <div class="planner-box" ${state.assistantFormCollapsed && res ? 'hidden' : ""}>
        <p class="note" style="margin-top:0;">${esc(PAGE_META[pg][0])}</p>
        <div class="chips pex${pfClass("plan")}">
          <span style="font-size:11px;color:var(--muted);align-self:center;">範例：</span>
          ${exDates.map((x, idx) => `<button class="chip" type="button" data-pex="${idx}">${esc(x.label)}</button>`).join("")}
        </div>
        <div class="pstep" data-step="1">
          <div class="pf"><label>① 目的地・大範圍（可多選）</label><div class="chips pchips">${groupChipsHtml}</div></div>
          <div class="pf-btns pstep-go"${f.step >= 2 ? " hidden" : ""}>
            <button type="button" class="pgo" data-step-go="2">下一步</button>
            <a href="#" class="p-skip" data-step-go="3">或直接用一句話描述需求 →</a>
          </div>
          <p class="p-warn" id="pstep-msg" hidden style="font-size:11.5px;margin:4px 0;"></p>
        </div>
        <div class="pstep" data-step="2"${!(f.step >= 2 && f.groups.length) ? " hidden" : ""}>
          <div class="pf"><label>② 選整區（最前面）或城市（某個國家不細選＝整個國家隨我排）</label><div>${step2Html}</div></div>
          <div class="pf-btns pstep-go"${f.step >= 3 ? " hidden" : ""}><button type="button" class="pgo" data-step-go="3">下一步</button></div>
        </div>
        <div class="pstep" data-step="3"${f.step < 3 ? " hidden" : ""}>
          <p class="p-dest">${destPreview ? `目的地：<b>${esc(destPreview)}</b>` : "未選目的地：可在下方補充說明寫想去哪裡"}</p>
          <div class="pf pf-row pf-for${pfClass("plan spots")}">
            <div><label for="pf-start">出發日</label><input type="date" id="pf-start" value="${esc(f.start)}"></div>
            <div><label for="pf-end">回程日</label><input type="date" id="pf-end" value="${esc(f.end)}"></div>
          </div>
          <div class="pf pf-row pf-for${pfClass("plan")}">
            <div><label for="pf-days">或只填天數</label><input type="number" id="pf-days" min="1" max="14" value="${esc(f.days)}" placeholder="例如 5"></div>
            <div><label for="pf-people">人數</label><input type="number" id="pf-people" min="1" max="30" value="${esc(f.people)}"></div>
          </div>
          <div class="pf pf-for${pfClass("plan")}"><label>同行的人</label><div class="chips pchips">${PF_WHO.map(w => `<button class="chip" type="button" data-pwho="${esc(w)}" aria-pressed="${f.who === w}">${esc(w)}</button>`).join("")}</div></div>
          <div class="pf pf-for${pfClass("plan")}"><label>行程緊湊度</label><div class="chips pchips">${PF_PACE.map(p => `<button class="chip" type="button" data-ppace="${esc(p)}" aria-pressed="${f.pace === p}">${esc(p)}</button>`).join("")}</div></div>
          <div class="pf pf-for${pfClass("plan spots")}"><label>想看的主題（可多選）</label><div class="chips pchips">${PF_THEMES.map(([k, t]) => `<button class="chip" type="button" data-ptheme="${esc(k)}" aria-pressed="${f.themes.includes(k)}">${esc(t)}</button>`).join("")}</div></div>
          <div class="pf pf-for${pfClass("plan spots")}">
            <label>偏好（0＝不排這類，5＝只排這類，3＝一般）</label>
            <div class="pslides">
              ${PF_PREFS.map(([k, lbl]) => {
                const v = f.prefLv[k] == null ? 3 : f.prefLv[k];
                const cls = v >= 4 ? "hi" : v === 0 ? "lo" : "";
                return `<label class="pslide">${esc(lbl)}<output class="${cls}">${LV_TXT[v]}</output><input type="range" min="0" max="5" step="1" value="${v}" data-pref="${k}" aria-label="${esc(lbl)}"></label>`;
              }).join("")}
            </div>
          </div>
          <div class="pf pf-row pf-for${pfClass("plan")}">
            <label class="pf-chk"><input type="checkbox" id="pf-night" ${f.night ? "checked" : ""}> 要排夜間景點</label>
            <label class="pf-chk"><input type="checkbox" id="pf-breakfast" ${f.breakfast ? "checked" : ""}> 要排早餐</label>
          </div>
          <div class="pf pf-row pf-for${pfClass("plan")}">
            <label class="pf-chk"><input type="checkbox" id="pf-late" ${f.late ? "checked" : ""}> 要排宵夜</label>
            <div><label for="pf-dessert">甜點</label><select id="pf-dessert">${["", "午餐後", "晚餐後", "午晚都要", "兩天一次"].map(v => `<option value="${v}" ${f.dessert === v ? "selected" : ""}>${v || "不排"}</option>`).join("")}</select></div>
          </div>
          <div class="pf pf-for${pfClass("plan")}"><label for="pf-hotel">住哪間飯店（選填）</label><input type="text" id="pf-hotel" value="${esc(f.hotel)}" placeholder="例如：星のや沖繩、礁溪老爺酒店"></div>
          <div class="pf pf-row pf-for${pfClass("plan food")}">
            <div><label for="pf-stars">餐廳最低星等</label><select id="pf-stars">${[["3.5", "3.5 星以上"], ["4", "4 星以上"], ["4.3", "4.3 星以上"], ["4.5", "4.5 星以上"], ["-1", "不限"]].map(([v, t]) => `<option value="${v}" ${f.stars === v ? "selected" : ""}>${t}</option>`).join("")}</select></div>
            <div><label for="pf-budget">每人每餐預算</label><select id="pf-budget">${[["0", "不限"], ["300", "NT$300 內"], ["600", "NT$600 內"], ["1000", "NT$1,000 內"], ["3000", "NT$3,000 內"]].map(([v, t]) => `<option value="${v}" ${f.budget === v ? "selected" : ""}>${t}</option>`).join("")}</select></div>
          </div>
          <div class="pf pf-for${pfClass("plan food")}"><label>想吃什麼（可多選）</label><div class="chips pchips">${PF_LIKES.map(k => `<button class="chip" type="button" data-plike="${esc(k)}" aria-pressed="${f.likes.includes(k)}">${esc(k)}</button>`).join("")}</div></div>
          <div class="pf"><label for="pf-avoid">想避開（地名或關鍵字，逗號分隔）</label><input type="text" id="pf-avoid" value="${esc(f.avoid)}" placeholder="例如：威尼斯, 洛杉磯, 清水寺"></div>
          <div class="pf"><label for="pq">${esc(PAGE_META[pg][2])}</label><textarea id="pq" rows="2" placeholder="例如：11/26-11/30 京都大阪楓葉">${esc(f.note)}</textarea></div>
          <div class="pf-btns">
            <button type="button" id="pgo" class="pgo">${esc(PAGE_META[pg][1])}</button>
            <button type="button" id="pclear" class="pgo alt">清除條件</button>
          </div>
        </div>
      </div>
    `;

    const toggleBar = res ? `
      <div class="planner-toggle-bar">
        <span>${state.assistantFormCollapsed ? "⚙ 條件已收合" : "⚙ 搜尋條件（步驟 ①–③）"}</span>
        <button type="button" id="btn-toggle-pform" class="btn-secondary" style="padding:3px 9px;font-size:11px;">${state.assistantFormCollapsed ? "修改條件 ▾" : "收合條件 ▴"}</button>
      </div>
    ` : "";

    let outHtml = "";
    if (res) {
      if (res.intent === "plan") outHtml = renderPlanGuidebookHtml(res.plan);
      else if (res.intent === "spots") outHtml = renderSpotSearchResultsHtml(res);
      else if (res.intent === "shops") outHtml = renderShopSearchResultsHtml(res);
    }

    body.innerHTML = `
      <div class="psub" role="group" aria-label="搜尋助手的功能">
        <button type="button" data-ps="plan" aria-pressed="${pg === "plan"}">🗓 排行程</button>
        <button type="button" data-ps="spots" aria-pressed="${pg === "spots"}">📍 景點推薦</button>
        <button type="button" data-ps="food" aria-pressed="${pg === "food"}">🍴 美食推薦</button>
      </div>
      ${toggleBar}
      ${formBody}
      <div id="pout">${outHtml}</div>
    `;

    // 綁定分頁切換與表單事件
    body.querySelectorAll(".psub [data-ps]").forEach(b => b.addEventListener("click", () => {
      syncPlannerFormFromDom();
      const nextPg = b.dataset.ps;
      if (nextPg !== state.assistantPage) {
        gaTrack("assistant_tab_switch", {
          aida_stage: "interest",
          assistant_mode: nextPg,
          assistant_label: ASSISTANT_LABELS[nextPg] || nextPg
        });
      }
      state.assistantPage = nextPg;
      if (!state.assistantResults[state.assistantPage]) state.assistantFormCollapsed = false;
      clearRoute();
      clearTimeline();
      hideMumu();
      renderPanel();
    }));

    body.querySelector("#btn-toggle-pform")?.addEventListener("click", () => {
      state.assistantFormCollapsed = !state.assistantFormCollapsed;
      renderPanel();
    });

    body.querySelectorAll("[data-pg]").forEach(b => b.addEventListener("click", () => {
      syncPlannerFormFromDom();
      const v = b.dataset.pg, i = f.groups.indexOf(v);
      if (i >= 0) f.groups.splice(i, 1); else f.groups.push(v);
      renderPanel();
    }));

    body.querySelectorAll("[data-step-go]").forEach(b => b.addEventListener("click", ev => {
      ev.preventDefault();
      syncPlannerFormFromDom();
      const n = +b.dataset.stepGo;
      if (n === 2 && !f.groups.length) {
        const msg = document.getElementById("pstep-msg");
        if (msg) { msg.textContent = "請至少選一個大範圍（可以複選），或點「直接用一句話描述需求」。"; msg.hidden = false; }
        return;
      }
      if (n === 3 && f.step < 2) f.groups = [];
      f.step = Math.max(f.step, n);
      renderPanel();
    }));

    body.querySelectorAll("[data-pc]").forEach(b => b.addEventListener("click", () => {
      syncPlannerFormFromDom();
      const v = b.dataset.pc, i = f.cities.indexOf(v);
      if (i >= 0) f.cities.splice(i, 1); else f.cities.push(v);
      renderPanel();
    }));

    body.querySelectorAll("[data-pwho]").forEach(b => b.addEventListener("click", () => {
      syncPlannerFormFromDom();
      f.who = f.who === b.dataset.pwho ? "" : b.dataset.pwho;
      renderPanel();
    }));
    body.querySelectorAll("[data-ppace]").forEach(b => b.addEventListener("click", () => {
      syncPlannerFormFromDom();
      f.pace = f.pace === b.dataset.ppace ? "" : b.dataset.ppace;
      renderPanel();
    }));
    body.querySelectorAll("[data-ptheme]").forEach(b => b.addEventListener("click", () => {
      syncPlannerFormFromDom();
      const v = b.dataset.ptheme, i = f.themes.indexOf(v);
      if (i >= 0) f.themes.splice(i, 1); else f.themes.push(v);
      renderPanel();
    }));
    body.querySelectorAll("[data-plike]").forEach(b => b.addEventListener("click", () => {
      syncPlannerFormFromDom();
      const v = b.dataset.plike, i = f.likes.indexOf(v);
      if (i >= 0) f.likes.splice(i, 1); else f.likes.push(v);
      renderPanel();
    }));
    body.querySelectorAll("[data-pref]").forEach(inp => inp.addEventListener("input", () => {
      const v = +inp.value, o = inp.parentNode.querySelector("output");
      if (v === 3) delete f.prefLv[inp.dataset.pref]; else f.prefLv[inp.dataset.pref] = v;
      o.textContent = LV_TXT[v];
      o.className = v >= 4 ? "hi" : v === 0 ? "lo" : "";
    }));

    body.querySelectorAll("[data-pex]").forEach(b => b.addEventListener("click", () => {
      const ex = exDates[+b.dataset.pex];
      if (!ex) return;
      Object.assign(f, {
        step: 3, groups: ex.groups.slice(), cities: ex.cities.slice(), themes: ex.themes || [],
        start: ex.start || "", end: ex.end || "", days: ex.days || "", who: ex.who || "",
        pace: ex.pace || "", stars: ex.stars || "3.5", budget: ex.budget || "0",
        night: ex.night !== false, prefLv: {}, likes: [], note: ""
      });
      executeAssistantRun("example", ex.label);
    }));

    body.querySelector("#pgo")?.addEventListener("click", () => { syncPlannerFormFromDom(); executeAssistantRun("submit"); });
    body.querySelector("#pclear")?.addEventListener("click", () => {
      state.assistantForm = { step: 1, groups: [], cities: [], start: "", end: "", days: "", people: 2, who: "", pace: "", themes: [], prefLv: {}, night: true, breakfast: false, late: false, dessert: "", hotel: "", stars: "3.5", budget: "0", likes: [], avoid: "", note: "" };
      state.assistantResults[pg] = null;
      state.assistantFormCollapsed = false;
      clearRoute(); clearTimeline(); hideMumu();
      renderPanel();
    });

    if (res) {
      if (res.intent === "plan") bindPlanInteractions(body);
      else bindSpotOrShopSearchInteractions(body);
    } else {
      clearRoute();
      clearTimeline();
    }
  }

  function executeAssistantRun(source, exampleLabel) {
    const P = window.Planner;
    if (!P) return;
    const pg = state.assistantPage;
    const rawReq = assistantFormToReqObj();
    if (!rawReq.cities.length && !rawReq.note && (pg !== "plan" || (!rawReq.days && !rawReq.start))) {
      showToast("請至少選一個目的地，或在補充說明寫一句話！");
      return;
    }

    const res = pg === "spots" ? P.searchSpotsForm(rawReq) : pg === "food" ? P.searchShopsForm(rawReq) : P.runForm(rawReq);
    if (res.intent === "need") {
      showToast(res.text);
      return;
    }

    const reqObj = res.intent === "plan" ? (res.plan && res.plan.req) : res.req;
    const cities = (reqObj && reqObj.cities && reqObj.cities.length) ? reqObj.cities : rawReq.cities;
    const dest = cities && cities.length ? cities.join("、") : (rawReq.note ? "(free_text)" : "(unspecified)");
    const resCount = res.intent === "plan" ? ((res.plan && res.plan.days) ? res.plan.days.length : 0)
      : res.intent === "spots" ? ((res.spots || []).length)
      : res.intent === "shops" ? (res.total != null ? res.total : (res.shops || []).length)
      : 0;
    gaTrack("assistant_use", {
      aida_stage: "action",
      assistant_mode: pg,
      assistant_label: ASSISTANT_LABELS[pg] || pg,
      trigger_source: source || "submit",
      example_label: exampleLabel || undefined,
      destination: dest,
      result_count: resCount,
      has_results: resCount > 0
    });

    state.assistantResults[pg] = res;
    state.assistantFormCollapsed = true;
    state.planDayFilter = -1;

    // 自動依目的地座標或群組名稱切換地圖區域畫冊風格！
    let targetReg = null;
    if (res.intent === "plan") {
      for (const d of (res.plan.days || [])) {
        for (const sc of (d.sections || [])) {
          for (const it of (sc.items || [])) {
            if (typeof it.lat === "number" && typeof it.lng === "number") {
              targetReg = CFG.classifyCoord(it.lat, it.lng, (res.plan.req.cities || []).join(" "));
              break;
            }
          }
          if (targetReg) break;
        }
        if (targetReg) break;
      }
    } else if (res.intent === "spots" && res.spots[0] && typeof res.spots[0].lat === "number") {
      targetReg = CFG.classifyCoord(res.spots[0].lat, res.spots[0].lng, res.spots[0].city || "");
    } else if (res.intent === "shops" && res.shops[0] && typeof res.shops[0].lat === "number") {
      targetReg = CFG.classifyCoord(res.shops[0].lat, res.shops[0].lng, "");
    }
    if (!targetReg) {
      targetReg = CFG.regionForCityOrGroup(rawReq.cities[0] || state.assistantForm.groups[0]);
    }
    if (targetReg && REGION_BY_ID[targetReg]) {
      state.region = targetReg;
      renderPortalDock();
      applyThemeVisuals(targetReg);
    }

    renderPanel();
    document.getElementById("panel-body")?.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderPlanGuidebookHtml(plan) {
    const days = plan.days || [];
    if (!days.length) {
      return `<div class="detail-box"><p style="margin:0;font-size:13px;">資料庫中暫無符合「${esc(window.Planner.conditions(plan.req))}」的景點，可試著放寬條件或選取整個國家！</p></div>`;
    }

    const strip = document.getElementById("timeline-strip");
    strip.innerHTML = `<button type="button" class="tl-pill ${state.planDayFilter === -1 ? "active" : ""}" data-pday="-1"><span class="dot" style="background:var(--accent)"></span>全行程 (${days.length}天)</button>` +
      days.map((d, i) => `
        <button type="button" class="tl-pill ${state.planDayFilter === i ? "active" : ""}" data-pday="${i}">
          <span class="dot" style="background:${DAY_COLORS[i % DAY_COLORS.length]}"></span>
          ${esc(d.label)}${d.city ? " · " + esc(d.city) : ""}
        </button>
      `).join("");
    strip.classList.add("visible");
    document.body.classList.add("has-timeline");

    const tourStops = [];
    state.planHoverItems = [];
    const targetDays = state.planDayFilter === -1
      ? days.map((d, i) => ({ d, i }))
      : [{ d: days[state.planDayFilter], i: state.planDayFilter }].filter(x => x.d);

    let spotCounter = 0;
    const dayCardsHtml = targetDays.map(({ d, i }) => {
      const itemsHtml = [];
      if (d.move) itemsHtml.push(`<div style="font-size:11.5px;color:var(--secondary);font-weight:700;margin-bottom:6px;">🚆 移動：${esc(d.move)}</div>`);

      (d.sections || []).forEach(sc => {
        (sc.items || []).forEach(it => {
          if (it.type === "note") {
            itemsHtml.push(`<div class="note" style="padding:4px 8px;background:rgba(0,0,0,0.03);border-radius:6px;"><b>${esc(sc.label)}：</b>${esc(it.text)}</div>`);
            return;
          }
          const pi = state.planHoverItems.push({ it, day: d.label, sec: sc.label }) - 1;
          const hasCoord = typeof it.lat === "number" && typeof it.lng === "number";
          let stopIdx = -1;
          if (hasCoord) {
            stopIdx = tourStops.length;
            if (it.type === "spot") spotCounter++;
            const shopRef = it.type === "meal" ? (DB.shopById[it.shopId] || findShopByName(it.name)) : null;
            tourStops.push({
              idx: stopIdx, lng: it.lng, lat: it.lat, kind: it.type === "meal" ? "meal" : "spot",
              badgeText: it.type === "meal" ? "🍴" : String(spotCounter),
              title: it.name, subtitle: `${d.label} · ${sc.label}`,
              mumuKey: it.type === "meal" ? CFG.pickMumuForRestaurant(shopRef || { rating: it.rating }, state.region) : CFG.pickMumuForSpot(it, state.region, stopIdx),
              bubbleText: it.type === "meal" ? `${sc.label}｜${it.name} ${it.rating ? "★" + Number(it.rating).toFixed(1) : ""}` : `${d.label} ${sc.label}｜${it.name}`,
              shopRef
            });
          }

          if (it.type === "spot") {
            const photos = PhotoUI.list("spot", it.id);
            const snacksHtml = (it.snacks || []).map(sn => {
              const sPi = state.planHoverItems.push({ it: sn, day: d.label, sec: "順便吃" }) - 1;
              return sn.shopId
                ? `<a class="snack-tag p-it to-shop" href="#" data-pi="${sPi}" data-id="${esc(sn.shopId)}">🍡 順便吃：${esc(sn.name)} ${sn.rating ? "★" + Number(sn.rating).toFixed(1) : ""}</a>`
                : `<span class="snack-tag p-it" data-pi="${sPi}">🍡 順便吃：${esc(sn.name)}</span>`;
            }).join(" ");
            itemsHtml.push(`
              <div class="stop-item" ${stopIdx >= 0 ? `data-tour-idx="${stopIdx}"` : ""}>
                <div class="stop-badge spot">${spotCounter}</div>
                <div style="flex:1;min-width:0;">
                  <div style="font-weight:700;font-size:13px;">
                    <span style="color:var(--accent);font-size:11px;">[${esc(sc.label)}]</span>
                    <a class="p-it p-spot" href="#" data-pi="${pi}" data-sid="${esc(it.id)}">${flagHtml(it.name)}</a>
                    ${(it.tags || []).map(tg => `<span class="theme-pill" style="font-size:10px;padding:1px 6px;">${esc(tg)}</span>`).join(" ")}
                  </div>
                  <div style="font-size:11px;color:var(--muted);">
                    ${it.range ? esc(it.range) + " · " : ""}${it.ticket ? esc(it.ticket) + " · " : ""}${it.wtxt ? "🕒 " + esc(it.wtxt) : ""}${it.closed ? ' <span class="p-warn">⚠ 這天公休</span>' : ""}
                  </div>
                  ${it.note ? `<div style="font-size:11px;color:var(--secondary);">${esc(it.note)}</div>` : ""}
                  ${snacksHtml ? `<div>${snacksHtml}</div>` : ""}
                  ${PhotoUI.strip(`pspot:${i}:${it.id}`, photos, it.name, { max: 4 })}
                </div>
              </div>
            `);
          } else if (it.type === "meal") {
            const shopRef = DB.shopById[it.shopId] || findShopByName(it.name);
            const photos = PhotoUI.shop(shopRef);
            const nameLink = it.shopId
              ? `<a class="p-it to-shop" href="#" data-pi="${pi}" data-id="${esc(it.shopId)}">${flagHtml(it.name)}</a>`
              : `<span class="p-it" data-pi="${pi}">${flagHtml(it.name)}</span>`;
            itemsHtml.push(`
              <div class="stop-item" ${stopIdx >= 0 ? `data-tour-idx="${stopIdx}"` : ""}>
                <div class="stop-badge meal">🍴</div>
                <div style="flex:1;min-width:0;">
                  <div style="font-weight:700;font-size:13px;">
                    <span style="color:var(--secondary);font-size:11px;">[${esc(sc.label)}]</span> ${nameLink}
                    ${it.rating ? `<span class="star-badge">★${it.est ? "約" : ""}${Number(it.rating).toFixed(1)}</span>` : ""}
                    ${it.replaced ? `<span class="p-rep">（換成高分推薦）</span>` : ""}
                  </div>
                  <div style="font-size:11px;color:var(--muted);">
                    ${it.hotel ? "你住的飯店 · " : ""}${it.price ? esc(it.price) : ""}${it.wtxt ? " · 🕒 " + esc(it.wtxt) : ""}${it.far ? ` · 距行程約 ${it.far} km` : ""}
                  </div>
                  ${shopRef ? PhotoUI.strip(`pmeal:${i}:${shopRef.id}`, photos, it.name, { max: 4 }) : ""}
                </div>
              </div>
            `);
          }
        });
      });

      const legsHtml = (d.legs || []).length
        ? `<div style="font-size:11px;color:var(--muted);margin-top:6px;padding-top:6px;border-top:1px dashed var(--line);">🚌 交通：${esc(d.legs.map(g => `${g.from} → ${g.to} (${g.text})`).join("；"))}</div>`
        : "";

      return `
        <div class="day-guide-card">
          <div class="day-guide-head">
            <strong style="color:${DAY_COLORS[i % DAY_COLORS.length]};">${esc(d.label)}${d.city ? "｜" + esc(d.city) : ""}</strong>
            <span style="font-size:11px;color:var(--muted);">${d.nSpots || 0} 景點</span>
          </div>
          ${itemsHtml.join("")}
          ${legsHtml}
        </div>
      `;
    }).join("");

    mountTourStops(tourStops, { maxZoom: 13.5, drawLines: true, showTourBar: true });

    const b = plan.budget, nt = n => Math.round(n).toLocaleString();
    const budgetHtml = b ? `
      <div class="day-guide-card">
        <div class="day-guide-head">
          <strong>💰 預算參考（每人約 NT$${nt(b.perPerson.lo)}–${nt(b.perPerson.hi)}）</strong>
        </div>
        <table class="budget-table">
          ${b.items.map(x => `<tr><td><b>${esc(x.k)}</b></td><td style="text-align:right;font-weight:600;">NT$${nt(x.lo)}–${nt(x.hi)}</td><td style="font-size:11px;color:var(--muted);text-align:right;">${esc(x.note || "")}</td></tr>`).join("")}
        </table>
        <div class="note" style="margin-bottom:0;">${esc(b.note)}${b.ref ? `。對照過去 ${b.ref.n} 趟${esc(b.ref.country)}旅行平均每天約 NT$${nt(b.ref.perDay)}。` : ""}</div>
      </div>
    ` : "";

    const warnsHtml = (plan.warn || []).length
      ? `<div class="detail-box" style="padding:8px 11px;font-size:11.5px;color:var(--accent);">${plan.warn.map(w => `<div>⚠ ${esc(w)}</div>`).join("")}</div>`
      : "";

    return `
      <div style="display:flex;gap:8px;margin-bottom:9px;flex-wrap:wrap;">
        <button id="btn-plan-tour" class="btn-primary" type="button" style="flex:1;">▶ 自動導覽這份行程</button>
        <button id="btn-copy-plan" class="btn-secondary" type="button">📋 複製行程文字</button>
      </div>
      <div class="note" style="margin-top:0;">條件：${esc(window.Planner.conditions(plan.req))}</div>
      ${warnsHtml}
      ${dayCardsHtml}
      ${budgetHtml}
    `;
  }

  function renderSpotSearchResultsHtml(res) {
    clearTimeline();
    const spots = res.spots || [];
    state.planHoverItems = spots.map((s, i) => ({ it: s, day: `推薦 #${i + 1}`, sec: s.city || "" }));

    const tourStops = spots.filter(s => typeof s.lat === "number" && typeof s.lng === "number").map((s, idx) => ({
      idx, lng: s.lng, lat: s.lat, kind: "spot", badgeText: String(idx + 1),
      title: s.name, subtitle: s.city || "",
      mumuKey: CFG.pickMumuForSpot(s, state.region, idx),
      bubbleText: `#${idx + 1} ${s.name}`
    }));
    mountTourStops(tourStops, { maxZoom: 13.0, drawLines: false, showTourBar: false });

    const listHtml = spots.length ? spots.map((s, i) => {
      const stopIdx = tourStops.findIndex(x => x.title === s.name && x.lat === s.lat);
      const ex = [s.city].concat(s.tags, [s.unvisited ? "資料庫推薦，未造訪" : ""]).filter(Boolean);
      return `
        <div class="stop-item d-spot" ${stopIdx >= 0 ? `data-tour-idx="${stopIdx}"` : ""}>
          <div class="stop-badge spot">${i + 1}</div>
          <div style="flex:1;min-width:0;">
            <div style="font-weight:700;font-size:13px;">
              <a class="p-it p-spot" href="#" data-pi="${i}" data-sid="${esc(s.id)}">${flagHtml(s.name)}</a>
            </div>
            <div style="font-size:11px;color:var(--muted);">${esc(ex.join(" · "))} ${s.trips ? "｜" + esc(s.trips.slice(0, 2).join("、")) : ""}</div>
            ${s.why ? `<div style="font-size:11.5px;color:var(--ink);margin-top:2px;">${esc(s.why)}${s.why.length >= 70 ? "…" : ""}</div>` : ""}
          </div>
        </div>
      `;
    }).join("") : `<p class="empty">沒有找到符合的景點：試著把偏好拉桿調回 3、拿掉主題或換目的地。</p>`;

    return `<p class="note">${esc(res.text)}</p><div class="day-guide-card">${listHtml}</div>`;
  }

  function renderShopSearchResultsHtml(res) {
    clearTimeline();
    const shops = res.shops || [];
    state.planHoverItems = shops.map(s => ({ it: s, day: "餐廳推薦", sec: s.category || "" }));

    const tourStops = shops.filter(s => typeof s.lat === "number" && typeof s.lng === "number").map((s, idx) => ({
      idx, lng: s.lng, lat: s.lat, kind: "meal", badgeText: "🍴",
      title: s.name, subtitle: s.category || "",
      mumuKey: CFG.pickMumuForRestaurant(s, state.region),
      bubbleText: `🍴 ${s.name}${s.rating ? " ★" + Number(s.rating).toFixed(1) : ""}`
    }));
    mountTourStops(tourStops, { maxZoom: 13.2, drawLines: false, showTourBar: false });

    const listHtml = shops.length ? shops.map((s, i) => {
      const stopIdx = tourStops.findIndex(x => x.title === s.name && x.lat === s.lat);
      return `
        <div class="stop-item d-meal" ${stopIdx >= 0 ? `data-tour-idx="${stopIdx}"` : ""}>
          <div class="stop-badge meal">🍴</div>
          <div style="flex:1;min-width:0;">
            <div style="font-weight:700;font-size:13px;">
              <a class="p-it to-shop" href="#" data-pi="${i}" data-id="${esc(s.id)}">${flagHtml(s.name)}</a>
              <span class="star-badge">★${s.est ? "約" : ""}${(s.rating || 0).toFixed(1)}</span>
            </div>
            <div style="font-size:11px;color:var(--muted);">${esc([s.category, s.cost].filter(Boolean).join("｜"))}</div>
            ${s.why ? `<div style="font-size:11.5px;color:var(--ink);margin-top:2px;">提到：${esc(s.why)}</div>` : ""}
          </div>
        </div>
      `;
    }).join("") : `<p class="empty">沒有找到符合的餐廳：試著降低星等、放寬預算或換目的地。</p>`;

    return `<p class="note">${esc(res.text)}</p><div class="day-guide-card">${listHtml}</div>`;
  }

  function bindPlanInteractions(body) {
    body.querySelector("#btn-plan-tour")?.addEventListener("click", startTour);
    body.querySelector("#btn-copy-plan")?.addEventListener("click", async () => {
      const res = state.assistantResults.plan;
      if (!res) return;
      gaTrack("assistant_copy_plan", {
        aida_stage: "action",
        assistant_mode: "plan",
        days: res.plan && res.plan.days ? res.plan.days.length : 0
      });
      try {
        await navigator.clipboard.writeText(window.Planner.toText(res.plan));
        const b = body.querySelector("#btn-copy-plan");
        if (b) { b.textContent = "✅ 已複製"; setTimeout(() => { b.textContent = "📋 複製行程文字"; }, 1800); }
      } catch (_) {}
    });
    bindSpotOrShopSearchInteractions(body);
    const strip = document.getElementById("timeline-strip");
    strip?.querySelectorAll("[data-pday]").forEach(btn => {
      btn.addEventListener("click", () => { state.planDayFilter = Number(btn.dataset.pday); renderPanel(); });
    });
  }

  function bindSpotOrShopSearchInteractions(body) {
    body.querySelectorAll("[data-tour-idx]").forEach(el => {
      el.addEventListener("click", ev => {
        if (ev.target.closest("a.to-shop, button.ph, button.ph-x")) return;
        pauseTour();
        tourGoTo(Number(el.dataset.tourIdx));
      });
    });
  }

  /* ==========================================================================
   * 桌面懸浮預覽小卡 (.hcard)
   * ========================================================================== */
  function initHoverCard() {
    if (window.matchMedia && !window.matchMedia("(hover: hover)").matches) return;
    const hcard = document.createElement("div");
    hcard.className = "hcard";
    hcard.setAttribute("role", "tooltip");
    document.body.appendChild(hcard);

    let timer = null, activeEl = null;
    const clip = (s, n) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n) + "…" : s; };

    function renderHoverHtml(el) {
      const P = state.planHoverItems[+el.getAttribute("data-pi")];
      if (!P) return "";
      const it = P.it;
      if (el.classList.contains("to-shop")) {
        const r = DB.shopById[el.getAttribute("data-id")] || it;
        if (!r) return "";
        const txt = [];
        (r.visits || []).forEach(x => (x.lines || []).forEach(l => {
          const t = typeof l === "string" ? l : (l && (l.text || l.name)) || "";
          if (t) txt.push(t);
        }));
        const verdict = r.low ? "3.5★ 以下的店不公開詳細評語。" : (txt.find(t => /^總評/.test(t)) || r.summary || txt[0] || "");
        const hrs = formatHours(r.id, false);
        return `<h4>🍴 ${flagHtml(r.name)}</h4>` +
          `<div class="m">${esc([r.rating ? "★" + r.rating.toFixed(1) : "", r.category || groupOf(r), r.cost].filter(Boolean).join("｜"))}</div>` +
          `<div class="m">${esc(P.day)}・${esc(P.sec)}</div>` +
          (hrs ? `<div>🕒 ${esc(hrs)}</div>` : "") +
          (verdict ? `<div class="q">${esc(clip(verdict, 110))}</div>` : "") +
          `<div class="hint">${r.low ? "點一下查看店家資訊" : "點一下看完整食評"}</div>`;
      }
      const sp = DB.spotById[el.getAttribute("data-sid")] || it;
      const hrs = formatHours(sp && sp.id, true);
      const lines = sp && sp.visits ? sp.visits.flatMap(v => v.lines || []) : (it && it.why ? [it.why] : []);
      return `<h4>📍 ${flagHtml(sp ? sp.name : el.textContent)}</h4>` +
        `<div class="m">${esc(P.day)}・${esc(P.sec)}</div>` +
        (hrs ? `<div>🕒 ${esc(hrs)}</div>` : "") +
        (lines.length ? `<div class="q">${esc(clip(lines.slice(0, 3).join(" "), 120))}</div>` : `<div class="m">在地圖上觀看位置</div>`) +
        `<div class="hint">點一下飛往地點</div>`;
    }

    const panelBody = document.getElementById("panel-body");
    panelBody?.addEventListener("mouseover", e => {
      const el = e.target.closest(".p-it[data-pi]");
      if (!el || el === activeEl) return;
      activeEl = el;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (activeEl !== el) return;
        const html = renderHoverHtml(el);
        if (!html) return;
        hcard.innerHTML = html;
        hcard.style.display = "block";
        const rc = el.getBoundingClientRect(), w = hcard.offsetWidth, hh = hcard.offsetHeight;
        let x = rc.right + 12, y = rc.top - 6;
        if (x + w > window.innerWidth - 8) x = Math.max(8, rc.left - w - 12);
        if (y + hh > window.innerHeight - 8) y = Math.max(8, window.innerHeight - hh - 8);
        hcard.style.left = x + "px";
        hcard.style.top = y + "px";
      }, 130);
    });
    panelBody?.addEventListener("mouseout", e => {
      const el = e.target.closest(".p-it[data-pi]");
      if (el && !el.contains(e.relatedTarget)) { clearTimeout(timer); activeEl = null; hcard.style.display = "none"; }
    });
    panelBody?.addEventListener("scroll", () => { clearTimeout(timer); activeEl = null; hcard.style.display = "none"; }, true);
  }

  /* ==========================================================================
   * 全域控制與 PR 插槽保護
   * ========================================================================== */
  function initSlotGuards() {
    const cl = document.getElementById("county-links");
    if (cl && /\{\{COUNTY_LINKS\}\}/.test(cl.textContent)) {
      cl.innerHTML = `<span style="color:var(--muted);">各縣市 4.5★ 排行榜產生中，敬請期待。</span>`;
    }
    document.querySelectorAll(".cta-btn").forEach(a => {
      a.addEventListener("click", ev => {
        const href = a.getAttribute("href") || "";
        if (!href || href.includes("{{")) {
          ev.preventDefault();
          showToast("社群與候補連結將於正式發布時啟用，敬請期待！");
        }
      });
    });
  }

  function bindGlobalControls() {
    document.getElementById("seal-home-btn")?.addEventListener("click", () => selectRegion("global", { source: "home_seal" }));
    document.getElementById("restore-ui-btn")?.addEventListener("click", () => setMode(state.prevMode || "all", "restore_ui"));

    document.querySelectorAll(".mode-btn[data-mode]").forEach(btn => btn.addEventListener("click", () => setMode(btn.dataset.mode, "topbar")));

    document.getElementById("tour-play")?.addEventListener("click", () => { if (state.tourPlaying) pauseTour(); else startTour(); });
    document.getElementById("tour-prev")?.addEventListener("click", () => { pauseTour(); tourGoTo((state.tourIdx < 0 ? 0 : state.tourIdx) - 1); });
    document.getElementById("tour-next")?.addEventListener("click", () => { pauseTour(); tourGoTo(state.tourIdx + 1); });
    document.getElementById("tour-speed")?.addEventListener("click", () => {
      state.tourSpeedIdx = (state.tourSpeedIdx + 1) % SPEED_OPTIONS.length;
      document.getElementById("tour-speed").textContent = SPEED_OPTIONS[state.tourSpeedIdx].label;
      if (state.tourPlaying) startTour();
    });

    // 手機 Bottom Sheet 收合
    const sidePanel = document.getElementById("side-panel");
    const sheetBtn = document.getElementById("sheet-collapse-btn");
    const syncSheetBtn = () => {
      if (!sheetBtn || !sidePanel) return;
      if (isMobile()) {
        sheetBtn.style.display = "inline-flex";
        sheetBtn.textContent = sidePanel.classList.contains("sheet-collapsed") ? "展開" : "收合";
      } else {
        sheetBtn.style.display = "none";
        sidePanel.classList.remove("sheet-collapsed");
      }
    };
    document.getElementById("sheet-toggle")?.addEventListener("click", () => { sidePanel.classList.toggle("sheet-collapsed"); syncSheetBtn(); });
    sheetBtn?.addEventListener("click", () => { sidePanel.classList.toggle("sheet-collapsed"); syncSheetBtn(); });
    window.addEventListener("resize", syncSheetBtn);
    syncSheetBtn();

    // 全局點擊 .to-shop（搜尋助手／旅遊日記跳看餐廳詳情 ＋ 返回列）
    document.addEventListener("click", ev => {
      const link = ev.target.closest(".to-shop[data-id]");
      if (link) {
        ev.preventDefault();
        jumpToShopWithReturn(link.dataset.id);
        return;
      }
      const spotLink = ev.target.closest(".p-it.p-spot[data-sid]");
      if (spotLink) {
        ev.preventDefault();
        const item = state.planHoverItems[+spotLink.getAttribute("data-pi")];
        if (item && item.it && typeof item.it.lng === "number" && typeof item.it.lat === "number") {
          const idx = state.tourStops.findIndex(x => Math.abs(x.lat - item.it.lat) < 1e-4 && Math.abs(x.lng - item.it.lng) < 1e-4);
          if (idx >= 0) { pauseTour(); tourGoTo(idx); }
        }
      }
    });

    document.getElementById("back-bar")?.addEventListener("click", () => {
      if (state.backTo) {
        restoreFromBackBar();
        try { if (history.state && history.state.fromAtlasSubView) history.replaceState(null, ""); } catch (_) {}
      } else if (state.storyReturn) {
        location.href = state.storyReturn.url;
      }
    });
    window.addEventListener("popstate", () => { if (state.backTo) restoreFromBackBar(); });
    window.addEventListener("hashchange", () => { if (state.dataLoaded) applyNearHash(); });
  }

  function boot() {
    initSlotGuards();
    bindGlobalControls();
    initHoverCard();

    try {
      const qs = new URLSearchParams(location.search);
      const qRegion = qs.get("region");
      const qShop = qs.get("shop");
      const qTrip = qs.get("trip");
      const qFromStory = qs.get("fromStory");
      const qFromTrip = qs.get("fromTrip");
      const qFromStop = qs.get("fromStop");
      if (qRegion && REGION_BY_ID[qRegion]) {
        state.region = qRegion;
        state.spinActive = qRegion === "global";
        const step1Match = destGroupForRegion(REGION_BY_ID[qRegion]);
        if (step1Match) state.assistantForm.groups = [step1Match.name];
      }
      if (qShop || qTrip) {
        state.pendingDeepLink = { shop: qShop || "", trip: qTrip || "" };
      }
      const rgStory = qFromStory && REGION_BY_ID[qFromStory];
      if (rgStory && rgStory.storyUrl) {
        const hashParts = [];
        if (qFromTrip && qFromTrip !== "all" && /^[a-z0-9-]+$/i.test(qFromTrip)) {
          hashParts.push("trip=" + encodeURIComponent(qFromTrip));
        }
        if (qFromStop && /^[a-z0-9-]+$/i.test(qFromStop)) {
          hashParts.push("stop=" + encodeURIComponent(qFromStop));
        }
        state.storyReturn = {
          url: rgStory.storyUrl + (hashParts.length ? "#" + hashParts.join("&") : ""),
          label: `← 回到${rgStory.name}互動地圖`
        };
        syncBackBar();
      }
    } catch (_) {}

    renderPortalDock();
    applyThemeVisuals(state.region);
    renderPanel();
    MumuDex.init();
    initMap();
    loadAllDataScripts();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
