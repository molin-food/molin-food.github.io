/* ============================================================================
 * 3D 地球儀立體姆姆互動與寶物圖鑑模組 (atlas/mumu3d.js)
 * - 畫面一律顯示立體八方向照片（turn/mumu_*.webp），腳底對齊 y=475/512 (92.8%)
 * - 去背貼圖（21 款）只當收集寶物，於掉落卡片與圖鑑彈窗顯示，與平面主站共用 localStorage
 * - 單一常駐 MapLibre Marker、沿弧線走路狀態機（stop → cam → leg）、加速跑完（5x）
 * ============================================================================ */
(function () {
  "use strict";

  const BASE = typeof window.ATLAS_BASE === "string" ? window.ATLAS_BASE : "./";
  const DIR = BASE + "assets/mumu/";
  const FRONT_PHOTO = DIR + "turn/mumu_front.webp";
  const TURN = ["front", "front_right", "right", "back_right", "back", "back_left", "left", "front_left"];
  const BAG_KEY = "mumu_stickers_v1";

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

  function contOf(t) {
    if (!t) return null;
    const txt = [t.country || "", t.title || ""].join(" ");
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

  function reduced() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function escHtml(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ==========================================================================
   * 共用寶物圖鑑讀寫 (mumu_stickers_v1)
   * ========================================================================== */
  let memBag = { got: {}, top: [], draws: 0 };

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
    let bag = res.ok ? normalizeBag(res.data || {}) : normalizeBag(memBag);
    if (typeof mutator === "function") {
      const out = mutator(bag);
      if (out && typeof out === "object") bag = normalizeBag(out);
    }
    memBag = bag;
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(bag));
    } catch (_) {}
    syncDexButton();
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

  function syncDexButton() {
    const btn = document.getElementById("mumu-dex-btn");
    if (!btn) return;
    const n = countTotal(readBag());
    btn.textContent = `📖 寶物圖鑑 ${n}／${KEYS.length}`;
  }

  function mountDexButton() {
    const nav = document.querySelector(".mode-pills");
    if (!nav) return;
    let btn = document.getElementById("mumu-dex-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "mumu-dex-btn";
      btn.type = "button";
      btn.className = "mode-btn mumu-dex-btn";
      btn.title = "查看姆姆寶物圖鑑";
      btn.addEventListener("click", openBook);
      const backLink = nav.querySelector('a[href="../"]');
      if (backLink) nav.insertBefore(btn, backLink);
      else nav.appendChild(btn);
    }
    syncDexButton();
  }

  /* ==========================================================================
   * 寶物掉落卡片與圖鑑彈窗
   * ========================================================================== */
  const queue = [];
  let showingDrop = false;
  let activeDropEl = null;

  function placeDropCard(d) {
    if (!d) return;
    const isMob = helpers.isMobile ? helpers.isMobile() : window.innerWidth < 960;
    if (isMob) {
      const topbarRect = document.querySelector(".topbar")?.getBoundingClientRect();
      const tlEl = document.querySelector(".timeline-strip.visible");
      const tlRect = tlEl ? tlEl.getBoundingClientRect() : null;
      const topPx = Math.max(topbarRect ? topbarRect.bottom : 86, tlRect ? tlRect.bottom : 0) + 6;
      d.style.top = Math.round(topPx) + "px";
      d.style.bottom = "auto";
      d.style.left = "50%";
      d.style.right = "auto";
      d.style.transform = "translateX(-50%)";
    } else {
      d.style.top = "";
      d.style.bottom = "";
      d.style.left = "";
      d.style.right = "";
      d.style.transform = "";
    }
  }

  function drop() {
    const q = queue.shift();
    showingDrop = !!q;
    if (!q) return;

    const k = q[0];
    const total = q[1];
    const d = document.createElement("div");
    d.className = "mm3d-got";
    d.setAttribute("role", "status");
    d.innerHTML =
      '<img alt=""><div><small></small><b></b><button type="button">看圖鑑</button></div>' +
      '<button type="button" class="mm3d-x" aria-label="關閉">×</button>';

    const im = d.querySelector("img");
    d.querySelector("small").textContent = "獲得寶物　" + total + "／" + KEYS.length;
    d.querySelector("b").textContent = S[k][1] + "！";

    const originEl = (markerEl && markerEl.querySelector(".mm3d-in")) || document.getElementById("mumu-dex-btn");
    const fromRect = originEl ? originEl.getBoundingClientRect() : null;
    let dismissTimer = 0;

    function end() {
      clearTimeout(dismissTimer);
      if (activeDropEl === d) activeDropEl = null;
      if (!d.parentNode) return;
      d.remove();
      setTimeout(drop, 250);
    }

    d.querySelector("div button").addEventListener("click", () => {
      queue.length = 0;
      end();
      openBook();
    });
    d.querySelector(".mm3d-x").addEventListener("click", end);

    im.onload = im.onerror = function () {
      im.onload = im.onerror = null;
      placeDropCard(d);
      document.body.appendChild(d);
      activeDropEl = d;
      if (im.animate && !reduced() && fromRect && fromRect.width > 0) {
        const to = im.getBoundingClientRect();
        const x = fromRect.left + fromRect.width / 2 - to.left - to.width / 2;
        const y = fromRect.top + fromRect.height / 2 - to.top - to.height / 2;
        try {
          im.animate([
            { transform: `translate(${x}px,${y}px) scale(.2)`, opacity: 0 },
            { transform: `translate(${x * 0.9}px,${y - 68}px) scale(1) rotate(-12deg)`, opacity: 1, offset: 0.35, easing: "ease-in" },
            { transform: "translate(0,0) scale(1.12) rotate(6deg)", offset: 0.85 },
            { transform: "none" }
          ], { duration: 1050, easing: "ease-out" });
        } catch (_) {}
      }
      dismissTimer = setTimeout(end, queue.length ? 3600 : 5200);
    };
    im.src = DIR + S[k][0];
  }

  function collect(k) {
    if (!k || !HINT[k]) return false;
    const existing = readBag();
    if (existing.got[k]) return false;
    let added = false;
    let n = 0;
    mergeAndWrite(bag => {
      if (!bag.got[k]) {
        bag.got[k] = new Date().toISOString().slice(0, 10);
        added = true;
      }
      n = countTotal(bag);
    });
    if (!added) return false;
    queue.push([k, n]);
    if (helpers.gaTrack) helpers.gaTrack("mumu_sticker", { sticker: k, total: n });
    if (!showingDrop) drop();
    return true;
  }

  function reachShop(name, score, low) {
    collect("front");
    if (typeof score !== "number" || !score) {
      if (low) collect("darkface");
      return;
    }
    if (score < 3.5) {
      collect("darkface");
    } else if (score < 4.5) {
      collect("notbad");
    } else {
      let topLen = 0;
      mergeAndWrite(bag => {
        if (name && bag.top.length < 3 && bag.top.indexOf(name) < 0) {
          bag.top.push(name);
        }
        topLen = bag.top.length;
      });
      collect("verygood");
      if (topLen >= 3) collect("excellent");
    }
  }

  function tourDone(trip, date, isMountain) {
    collect("front");
    if (trip) {
      collect(trip.group === "台灣" ? "peek" : (contOf(trip) || ""));
    }
    if (isMountain) collect("warrior");
    const m = String(date || "").slice(5, 7);
    if (m === "01" || m === "02") collect("scarf");
    else if (m === "12") collect("santa");
  }

  function openBook() {
    document.querySelectorAll("dialog.mm3d-dex").forEach(el => el.remove());
    const bag = readBag();
    const g = bag.got || {};
    const n = countTotal(bag);
    const d = document.createElement("dialog");
    d.className = "mm3d-dex";
    d.setAttribute("aria-label", "姆姆寶物圖鑑");
    if (typeof d.showModal !== "function") return;
    d.innerHTML =
      `<div class="mm3d-dh"><b>姆姆寶物圖鑑 ${n}／${KEYS.length}</b><button type="button" aria-label="關閉圖鑑">×</button></div>` +
      `<p>${n === KEYS.length ? "全部收集完成！你是姆姆最好的旅伴。" : "在平面主站抽籤，或在 3D 地球儀跟姆姆走日記路線，就會撿到寶物。"} 紀錄只存在這台裝置的瀏覽器。</p><ul></ul>`;
    const ul = d.querySelector("ul");
    KEYS.forEach(k => {
      const li = document.createElement("li");
      const im = document.createElement("img");
      const b = document.createElement("b");
      const s = document.createElement("span");
      if (!g[k]) li.className = "no";
      im.loading = "lazy";
      im.alt = g[k] ? S[k][1] : "還沒拿到";
      im.src = DIR + S[k][0];
      im.draggable = false;
      b.textContent = g[k] ? S[k][1] : "？？？";
      s.textContent = g[k] ? S[k][2] : HINT[k];
      li.appendChild(im);
      li.appendChild(b);
      li.appendChild(s);
      ul.appendChild(li);
    });
    d.addEventListener("click", e => {
      if (e.target === d || e.target.closest(".mm3d-dh button")) d.close();
    });
    d.addEventListener("close", () => d.remove());
    document.body.appendChild(d);
    d.showModal();
    if (helpers.gaTrack) helpers.gaTrack("mumu_book", { total: n });
  }

  /* ==========================================================================
   * 八方向照片延遲載入（第一次走路才載入）
   * ========================================================================== */
  let turnReady = null;
  let turnLoaded = false;

  function loadTurn() {
    if (turnLoaded) return Promise.resolve();
    if (!turnReady) {
      const loader = Promise.all(
        TURN.map(v => new Promise((resolve, reject) => {
          const im = new Image();
          im.onload = resolve;
          im.onerror = reject;
          im.src = DIR + "turn/mumu_" + v + ".webp";
        }))
      ).then(() => {
        turnLoaded = true;
        hydrateMarkerFrames();
      }).catch(err => {
        turnReady = null;
        throw err;
      });
      const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error("turn timeout")), 4000));
      turnReady = Promise.race([loader, timeout]);
    }
    return turnReady;
  }

  function hydrateMarkerFrames() {
    if (!frameImgs.length) return;
    frameImgs.forEach((im, idx) => {
      const u = DIR + "turn/mumu_" + TURN[idx] + ".webp";
      if (im.getAttribute("src") !== u) im.src = u;
    });
  }

  /* ==========================================================================
   * 單一常駐 MapLibre Marker 與走路狀態機
   * ========================================================================== */
  let map = null;
  let helpers = {};
  let marker = null;
  let markerEl = null;
  let sayEl = null;
  let frameImgs = [];
  let currentFace = 0;

  // 狀態機狀態
  let stateToken = 0;
  let phase = "idle"; // idle | stop | cam | leg | end
  let stopsRef = [];
  let curIdx = -1;
  let targetIdx = -1;
  let autoPlay = false;
  let paused = false;
  let hurry = false;
  let speedCfg = { label: "1x", mult: 1.0, dwellMs: 3200 };
  let tourCallbacks = null;
  let buildRoutePathFn = null;
  let drawLinesFlag = true;

  let legCoords = [];
  let legCumDist = [];
  let legTotalDist = 0;
  let legDistKm = 0;
  let legDur = 1500;
  let legProgress = 0;
  let phaseLeft = 0;
  let lastTs = 0;
  let rafId = 0;
  let timerId = 0;
  let moveEndHandler = null;
  let activeLift = 0;
  let currentLngLat = null;
  let lastGoalLngLat = null;

  function clearMoveEnd() {
    if (map && moveEndHandler) {
      map.off("moveend", moveEndHandler);
      moveEndHandler = null;
    }
  }

  function cancelAsyncLoops() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (timerId) {
      clearTimeout(timerId);
      timerId = 0;
    }
    clearMoveEnd();
  }

  function setFace(idx) {
    const k = ((idx % 8) + 8) % 8;
    if (!frameImgs.length) return;
    if (k === currentFace && frameImgs[k].classList.contains("on")) return;
    if (!turnLoaded && k !== 0 && !frameImgs[k].getAttribute("src")) {
      // 尚未預載完時即時補 src，同時不阻塞正面顯示
      frameImgs[k].src = DIR + "turn/mumu_" + TURN[k] + ".webp";
    }
    frameImgs.forEach((im, i) => im.classList.toggle("on", i === k));
    currentFace = k;
  }

  function faceFromScreen(a, b) {
    if (!a || !b) return;
    if (Math.hypot(b.x - a.x, b.y - a.y) < 0.05) return;
    const idx = Math.round(((Math.atan2(b.x - a.x, b.y - a.y) * 180 / Math.PI + 360) % 360) / 45) % 8;
    setFace(idx);
  }

  function ensureMarker(lng, lat) {
    if (!map || !window.maplibregl) return null;
    if (!marker) {
      const el = document.createElement("div");
      el.className = "mumu-marker";
      el.innerHTML =
        '<div class="mm3d-lift">' +
          '<i class="mm3d-sh"></i>' +
          '<div class="mm3d-in" role="button" tabindex="0" aria-label="姆姆（點擊加速或切換下一站）">' +
            TURN.map((v, i) =>
              `<img class="mm3d-frame${i === 0 ? " on" : ""}" alt="${i === 0 ? "姆姆" : ""}" draggable="false"${i === 0 || turnLoaded ? ` src="${escHtml(DIR + "turn/mumu_" + v + ".webp")}"` : ""}>`
            ).join("") +
          '</div>' +
        '</div>' +
        '<div class="mm3d-say"></div>';

      const inEl = el.querySelector(".mm3d-in");
      inEl.addEventListener("click", ev => {
        ev.stopPropagation();
        handleMumuClick();
      });
      inEl.addEventListener("keydown", ev => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          ev.stopPropagation();
          handleMumuClick();
        }
      });

      markerEl = el;
      sayEl = el.querySelector(".mm3d-say");
      frameImgs = Array.from(el.querySelectorAll(".mm3d-frame"));
      currentFace = 0;

      marker = new window.maplibregl.Marker({ element: el, anchor: "center" })
        .setLngLat([lng, lat])
        .addTo(map);
    } else {
      marker.setLngLat([lng, lat]);
    }
    currentLngLat = [lng, lat];
    return marker;
  }

  function applyPerchVisual(liftPx, hop) {
    if (!markerEl) return;
    activeLift = Number(liftPx) || 0;
    setFace(0);
    markerEl.style.setProperty("--up", activeLift + "px");
    markerEl.classList.remove("walking", "paused");
    markerEl.classList.toggle("up", activeLift > 0);
    markerEl.classList.toggle("hop", !!hop && !reduced());
  }

  function applyWalkVisual() {
    if (!markerEl) return;
    activeLift = 0;
    markerEl.style.setProperty("--up", "0px");
    markerEl.classList.remove("up", "hop", "bub-above");
    markerEl.classList.toggle("paused", !!paused);
    markerEl.classList.add("walking");
  }

  function setBubbleText(text) {
    if (!markerEl || !sayEl) return;
    if (!text) {
      sayEl.innerHTML = "";
      markerEl.classList.remove("talk");
      return;
    }
    const fmt = helpers.flagHtml || escHtml;
    sayEl.innerHTML = `<span class="mm3d-btitle">${fmt(text)}</span>`;
    markerEl.classList.add("talk");
  }

  function setStopBubble(st, idx) {
    if (!markerEl || !sayEl) return;
    const fmt = helpers.flagHtml || escHtml;
    const prefix = stopsRef.length > 1 ? `${idx + 1}. ` : "";
    const title = st.title || "";
    const sub = st.bubbleText || "";
    let html = `<span class="mm3d-btitle">${fmt(prefix + title)}</span>`;
    if (sub && sub !== title) {
      html += `<span class="mm3d-sub">${fmt(sub)}</span>`;
    }
    sayEl.innerHTML = html;
    markerEl.classList.add("talk");
  }

  /* ==========================================================================
   * 幾何與鏡頭控制（可視框、地球背面判斷、整條弧線納框、到站不裁切）
   * ========================================================================== */
  function havKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function getVisBox() {
    if (helpers.getVisibleBox) return helpers.getVisibleBox();
    return { left: 16, top: 80, right: window.innerWidth - 16, bottom: window.innerHeight - 90 };
  }

  function safePaddingFromBox(box) {
    const W = Math.max(300, window.innerWidth);
    const H = Math.max(300, window.innerHeight);
    let left = Math.max(18, Math.round(box.left) + 28);
    let right = Math.max(18, Math.round(W - box.right) + 28);
    let top = Math.max(48, Math.round(box.top) + (W < 960 ? 58 : 78));
    let bottom = Math.max(40, Math.round(H - box.bottom) + (W < 960 ? 34 : 48));
    const maxW = W - 100;
    if (left + right > maxW) {
      const s = maxW / (left + right);
      left = Math.round(left * s);
      right = Math.round(right * s);
    }
    const maxH = H - 100;
    if (top + bottom > maxH) {
      const s = maxH / (top + bottom);
      top = Math.round(top * s);
      bottom = Math.round(bottom * s);
    }
    return { top, bottom, left, right };
  }

  function isBehindGlobe(lngLat) {
    if (!map || !lngLat) return false;
    try {
      if (map.transform && typeof map.transform.isLocationOccluded === "function") {
        const ll = window.maplibregl.LngLat.convert(lngLat);
        if (map.transform.isLocationOccluded(ll)) return true;
      }
    } catch (_) {}
    if (map.getZoom() < 5.5) {
      const c = map.getCenter();
      const dLat = (lngLat[1] - c.lat) * Math.PI / 180;
      const dLng = (lngLat[0] - c.lng) * Math.PI / 180;
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(c.lat * Math.PI / 180) * Math.cos(lngLat[1] * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
      const deg = (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))) * 180 / Math.PI;
      if (deg > 62) return true;
    }
    return false;
  }

  function buildCumDist(coords) {
    const cum = [0];
    for (let i = 1; i < coords.length; i++) {
      const dx = (coords[i][0] - coords[i - 1][0]) * Math.cos(((coords[i][1] + coords[i - 1][1]) * 0.5) * Math.PI / 180);
      const dy = coords[i][1] - coords[i - 1][1];
      cum.push(cum[i - 1] + Math.hypot(dx, dy));
    }
    return cum;
  }

  function sampleArcAt(p) {
    if (!legCoords.length) return [0, 0];
    if (p <= 0 || legCoords.length === 1) return legCoords[0];
    if (p >= 1 || legTotalDist <= 0) return legCoords[legCoords.length - 1];
    const target = p * legTotalDist;
    let lo = 0;
    let hi = legCumDist.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (legCumDist[mid] <= target) lo = mid;
      else hi = mid;
    }
    const segLen = legCumDist[hi] - legCumDist[lo];
    const f = segLen > 0 ? (target - legCumDist[lo]) / segLen : 0;
    return [
      legCoords[lo][0] + (legCoords[hi][0] - legCoords[lo][0]) * f,
      legCoords[lo][1] + (legCoords[hi][1] - legCoords[lo][1]) * f
    ];
  }

  function intoView(lngLat, liftPx) {
    if (!map || !markerEl || !lngLat) return;
    const vis = getVisBox();
    const pt = map.project(lngLat);
    const sz = parseFloat(getComputedStyle(markerEl).getPropertyValue("--sz")) || (window.innerWidth < 960 ? 52 : 74);
    const lift = Number(liftPx) || 0;
    const hasBubble = markerEl.classList.contains("talk") && sayEl && sayEl.textContent.trim().length > 0;

    let bubAbove = false;
    let sayW = 0;
    let sayH = 0;
    if (hasBubble) {
      markerEl.classList.remove("bub-above");
      sayW = sayEl.offsetWidth || 160;
      sayH = sayEl.offsetHeight || 38;
      const belowBot = pt.y + 20 + sayH;
      const aboveTop = pt.y - lift - sz * 0.928 - 8 - sayH;
      if (belowBot > vis.bottom - 6 && aboveTop >= vis.top + 4) {
        bubAbove = true;
        markerEl.classList.add("bub-above");
      }
    }

    const mLeft = pt.x - sz * 0.5;
    const mRight = pt.x + sz * 0.5;
    const mTop = pt.y - lift - sz * 0.928;
    const mBot = pt.y + 14;

    const x0 = hasBubble ? Math.min(mLeft, pt.x - sayW * 0.5) : mLeft;
    const x1 = hasBubble ? Math.max(mRight, pt.x + sayW * 0.5) : mRight;
    const y0 = hasBubble && bubAbove ? Math.min(mTop, pt.y - lift - sz * 0.928 - 8 - sayH) : mTop;
    const y1 = hasBubble && !bubAbove ? Math.max(mBot, pt.y + 20 + sayH) : mBot;

    const g = 10;
    let dx = 0;
    if (x0 < vis.left + g) dx = x0 - (vis.left + g);
    else if (x1 > vis.right - g) dx = x1 - (vis.right - g);

    let dy = 0;
    const availH = vis.bottom - vis.top - g * 2;
    if (y1 - y0 > availH) {
      dy = (y0 + y1) * 0.5 - (vis.top + vis.bottom) * 0.5;
    } else if (y0 < vis.top + g) {
      dy = y0 - (vis.top + g);
    } else if (y1 > vis.bottom - g) {
      dy = y1 - (vis.bottom - g);
    }

    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
      map.panBy([dx, dy], { duration: reduced() ? 0 : 320, essential: true });
    }
  }

  function fitLegCamera(coords, distKm, calm) {
    if (!map || !coords.length) return { moved: false, duration: 0 };
    const vis = getVisBox();
    const mX = 28;
    const mTop = 64;
    const mBot = 36;
    const idxs = [0, Math.floor(coords.length * 0.25), Math.floor(coords.length * 0.5), Math.floor(coords.length * 0.75), coords.length - 1];
    let allOk = true;
    for (let i = 0; i < idxs.length; i++) {
      const c = coords[idxs[i]];
      if (isBehindGlobe(c)) {
        allOk = false;
        break;
      }
      const p = map.project(c);
      if (p.x < vis.left + mX || p.x > vis.right - mX || p.y < vis.top + mTop || p.y > vis.bottom - mBot) {
        allOk = false;
        break;
      }
    }
    const pStart = map.project(coords[0]);
    const pEnd = map.project(coords[coords.length - 1]);
    const spanPx = Math.hypot(pEnd.x - pStart.x, pEnd.y - pStart.y);
    if (allOk && (spanPx >= 64 || map.getZoom() >= 15.8 || distKm < 0.08)) {
      return { moved: false, duration: 0 };
    }

    if (typeof map.stop === "function") {
      try { map.stop(); } catch (_) {}
    }

    const duration = calm ? 0 : (distKm > 4500 ? 900 : 750);
    if (distKm > 4500) {
      map.easeTo({
        center: coords[0],
        zoom: Math.min(map.getZoom(), 2.4),
        bearing: map.getBearing(),
        pitch: Math.min(map.getPitch(), 20),
        padding: safePaddingFromBox(vis),
        duration,
        essential: true
      });
      return { moved: true, duration };
    }

    const bounds = new window.maplibregl.LngLatBounds();
    coords.forEach(pt => bounds.extend(pt));
    const maxZ = distKm < 0.2 ? 16.4 : (distKm < 1 ? 15.6 : (distKm < 10 ? 14.2 : 12.8));
    try {
      map.fitBounds(bounds, {
        padding: safePaddingFromBox(vis),
        maxZoom: maxZ,
        bearing: map.getBearing(),
        pitch: distKm > 800 ? Math.min(map.getPitch(), 26) : map.getPitch(),
        duration,
        essential: true
      });
    } catch (_) {
      map.easeTo({
        center: coords[coords.length - 1],
        zoom: Math.min(maxZ, 8),
        bearing: map.getBearing(),
        padding: safePaddingFromBox(vis),
        duration,
        essential: true
      });
    }
    return { moved: true, duration };
  }

  /* ==========================================================================
   * 狀態機執行階段（stop → cam → leg → arrive → end）
   * ========================================================================== */
  function notifyState() {
    if (tourCallbacks && typeof tourCallbacks.onStateChange === "function") {
      tourCallbacks.onStateChange(debugState());
    }
  }

  function shouldTick() {
    return !paused && (phase === "cam" || phase === "leg" || (phase === "stop" && autoPlay));
  }

  function scheduleTick() {
    if (rafId || !shouldTick()) return;
    lastTs = 0;
    const tok = stateToken;
    rafId = requestAnimationFrame(function tick(ts) {
      rafId = 0;
      if (tok !== stateToken || paused) return;
      const dt = lastTs ? Math.min(80, Math.max(0, ts - lastTs)) : 0;
      lastTs = ts;
      stepState(dt, tok);
      if (tok === stateToken && shouldTick()) {
        rafId = requestAnimationFrame(tick);
      }
    });
  }

  function stepState(dt, tok) {
    if (phase === "stop") {
      if (!autoPlay) return;
      phaseLeft -= dt * speedCfg.mult;
      if (phaseLeft <= 0) {
        if (curIdx >= stopsRef.length - 1) {
          finishTour();
        } else {
          beginTransition(curIdx + 1, { auto: autoPlay });
        }
      }
      return;
    }

    if (phase === "cam") {
      phaseLeft -= dt;
      if (phaseLeft <= 0) {
        if (reduced()) {
          arrive(targetIdx, true);
          return;
        }
        startLegMotion(tok);
      }
      return;
    }

    if (phase === "leg") {
      const mult = speedCfg.mult * (hurry ? 5 : 1);
      legProgress = Math.min(1, legProgress + (dt / Math.max(1, legDur)) * mult);
      const pos = sampleArcAt(legProgress);
      ensureMarker(pos[0], pos[1]);
      if (legDistKm > 4500 && isBehindGlobe(pos)) {
        map.jumpTo({ center: pos });
      }
      const pA = sampleArcAt(Math.max(0, legProgress - 0.015));
      const pB = sampleArcAt(Math.min(1, legProgress + 0.015));
      if (map) {
        faceFromScreen(map.project(pA), map.project(pB));
      }
      if (legProgress >= 1) {
        arrive(targetIdx, true);
      }
    }
  }

  function startLegMotion(tok) {
    if (tok !== stateToken) return;
    phase = "leg";
    legProgress = 0;
    applyWalkVisual();
    if (!legCoords.length) {
      arrive(targetIdx, true);
      return;
    }
    const pStart = map.project(legCoords[0]);
    const pEnd = map.project(legCoords[legCoords.length - 1]);
    const pxLen = Math.hypot(pEnd.x - pStart.x, pEnd.y - pStart.y);
    legDur = legDistKm > 800
      ? Math.max(2000, Math.min(3600, pxLen / 0.14))
      : Math.max(1300, Math.min(3400, pxLen / 0.15));
    const pA = sampleArcAt(0);
    const pB = sampleArcAt(0.02);
    faceFromScreen(map.project(pA), map.project(pB));
    scheduleTick();
    notifyState();
  }

  function arrive(idx, walked) {
    const tok = stateToken;
    const st = stopsRef[idx];
    if (!st) return;

    clearMoveEnd();
    if (timerId) {
      clearTimeout(timerId);
      timerId = 0;
    }

    const fromIdx = curIdx;
    curIdx = idx;
    targetIdx = idx;
    hurry = false;
    phase = "stop";

    const m = ensureMarker(st.lng, st.lat);
    if (m) {
      applyPerchVisual(st.lift != null ? st.lift : 17, true);
      setStopBubble(st, idx);
    }

    if (tourCallbacks && typeof tourCallbacks.onArrive === "function") {
      tourCallbacks.onArrive(idx, st, { walked: !!walked, fromTour: !!autoPlay });
    }
    if ((walked || autoPlay) && st.kind === "meal") {
      reachShop(st.shopName || st.title, st.score, st.low);
    }

    const prevSt = fromIdx >= 0 ? stopsRef[fromIdx] : null;
    const spanKm = prevSt ? havKm(prevSt.lat, prevSt.lng, st.lat, st.lng) : legDistKm;
    const arriveZoom = st.zoom || (spanKm > 800 ? 11.2 : (spanKm > 150 ? 12.2 : (spanKm > 25 ? 13.4 : 15.0)));
    const calm = reduced();

    const doIntoView = () => {
      if (tok !== stateToken) return;
      intoView([st.lng, st.lat], st.lift != null ? st.lift : 17);
    };

    if (map && ((walked && spanKm > 2 && map.getZoom() < arriveZoom - 0.6) || (!walked && (spanKm > 1 || map.getZoom() < 11)))) {
      moveEndHandler = () => {
        clearMoveEnd();
        doIntoView();
      };
      map.once("moveend", moveEndHandler);
      map.easeTo({
        center: [st.lng, st.lat],
        zoom: Math.max(map.getZoom(), arriveZoom),
        bearing: map.getBearing(),
        pitch: Math.max(map.getPitch(), 34),
        padding: helpers.getPadding ? helpers.getPadding() : safePaddingFromBox(getVisBox()),
        duration: calm ? 0 : (walked ? 620 : 800),
        essential: true
      });
    } else {
      doIntoView();
    }

    if (autoPlay && !paused) {
      const subLen = (st.bubbleText || "").length;
      phaseLeft = Math.max(2400, Math.min(4200, 2600 + subLen * 35));
      scheduleTick();
    } else {
      phaseLeft = 0;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }
    notifyState();
  }

  function finishTour() {
    autoPlay = false;
    paused = false;
    hurry = false;
    phase = "end";
    phaseLeft = 0;
    cancelAsyncLoops();
    if (markerEl && sayEl) {
      const fmt = helpers.flagHtml || escHtml;
      sayEl.innerHTML =
        `<span class="mm3d-btitle">${fmt("走完了！")}</span>` +
        `<span class="mm3d-sub">${fmt("今天走了 " + stopsRef.length + " 站，辛苦囉～")}</span>`;
      markerEl.classList.add("talk");
      if (currentLngLat) intoView(currentLngLat, activeLift);
    }
    if (tourCallbacks && typeof tourCallbacks.onEnd === "function") {
      tourCallbacks.onEnd();
    }
    notifyState();
  }

  function buildCoords(fromIdx, toIdx) {
    if (typeof buildRoutePathFn === "function") {
      const res = buildRoutePathFn(stopsRef, fromIdx, toIdx);
      if (Array.isArray(res) && res.length >= 2) return res;
    }
    const a = stopsRef[fromIdx];
    const b = stopsRef[toIdx];
    return [[a.lng, a.lat], [b.lng, b.lat]];
  }

  function beginTransition(nextIdx, opts) {
    if (!map || !stopsRef.length) return;
    const tok = stateToken;
    const clamped = ((nextIdx % stopsRef.length) + stopsRef.length) % stopsRef.length;
    const st = stopsRef[clamped];
    if (!st || typeof st.lng !== "number" || typeof st.lat !== "number") return;

    cancelAsyncLoops();
    paused = false;
    hurry = false;
    autoPlay = !!(opts && opts.auto);

    const hasPrev = curIdx >= 0 && curIdx < stopsRef.length && curIdx !== clamped && drawLinesFlag !== false;
    const prevSt = hasPrev ? stopsRef[curIdx] : null;
    const distKm = prevSt ? havKm(prevSt.lat, prevSt.lng, st.lat, st.lng) : 0;

    if (!hasPrev || distKm < 0.01) {
      legCoords = [];
      legCumDist = [];
      legTotalDist = 0;
      legDistKm = 0;
      arrive(clamped, false);
      return;
    }

    targetIdx = clamped;
    legDistKm = distKm;
    legCoords = buildCoords(curIdx, clamped);
    legCumDist = buildCumDist(legCoords);
    legTotalDist = legCumDist[legCumDist.length - 1] || 0;

    ensureMarker(prevSt.lng, prevSt.lat);
    applyWalkVisual();
    setBubbleText(`下一站：${st.title}`);

    if (tourCallbacks && typeof tourCallbacks.onLegStart === "function") {
      tourCallbacks.onLegStart(curIdx, clamped, st);
    }

    if (reduced()) {
      fitLegCamera(legCoords, distKm, true);
      arrive(clamped, true);
      return;
    }

    phase = "cam";
    const cam = fitLegCamera(legCoords, distKm, false);
    phaseLeft = cam.moved ? cam.duration + 180 : 180;

    loadTurn().catch(() => {});

    if (cam.moved) {
      moveEndHandler = () => {
        clearMoveEnd();
        if (tok !== stateToken || paused || phase !== "cam") return;
        phaseLeft = Math.min(phaseLeft, 60);
      };
      map.once("moveend", moveEndHandler);
    }

    scheduleTick();
    notifyState();
  }

  function handleMumuClick() {
    if (phase === "cam" || phase === "leg") {
      if (paused) resume();
      hurry = true;
      notifyState();
      return;
    }
    if (phase === "stop" && autoPlay) {
      if (paused) resume();
      phaseLeft = 0;
      scheduleTick();
    }
  }

  /* ==========================================================================
   * 公開 API
   * ========================================================================== */
  function attach(mapInst, h) {
    map = mapInst;
    helpers = h || {};
    mountDexButton();
  }

  function hide() {
    stateToken++;
    cancelAsyncLoops();
    phase = "idle";
    autoPlay = false;
    paused = false;
    hurry = false;
    curIdx = -1;
    targetIdx = -1;
    stopsRef = [];
    tourCallbacks = null;
    currentLngLat = null;
    lastGoalLngLat = null;
    if (marker) {
      marker.remove();
      marker = null;
      markerEl = null;
      sayEl = null;
      frameImgs = [];
    }
    notifyState();
  }

  function perchAt(lng, lat, text, opts) {
    if (!map || typeof lng !== "number" || typeof lat !== "number" || Number.isNaN(lng) || Number.isNaN(lat)) return;
    stateToken++;
    cancelAsyncLoops();
    phase = "idle";
    autoPlay = false;
    paused = false;
    hurry = false;
    stopsRef = [];
    curIdx = -1;
    targetIdx = -1;
    ensureMarker(lng, lat);
    applyPerchVisual(opts && opts.lift != null ? opts.lift : 12, !!(opts && opts.hop !== false));
    setBubbleText(text || "");
    const tok = stateToken;
    timerId = setTimeout(() => {
      timerId = 0;
      if (tok === stateToken && currentLngLat) {
        intoView(currentLngLat, activeLift);
      }
    }, 60);
  }

  function startTour(stops, startIdx, opts) {
    if (!map || !Array.isArray(stops) || !stops.length) return;
    stateToken++;
    cancelAsyncLoops();
    stopsRef = stops;
    tourCallbacks = opts || {};
    buildRoutePathFn = opts && opts.buildRoutePath;
    drawLinesFlag = !(opts && opts.drawLines === false);
    if (opts && opts.speed) speedCfg = opts.speed;

    loadTurn().catch(() => {});

    if (curIdx < 0 || curIdx >= stops.length || phase === "end" || startIdx === 0) {
      curIdx = -1;
      const idx0 = Math.max(0, Math.min(stops.length - 1, startIdx || 0));
      autoPlay = true;
      paused = false;
      arrive(idx0, false);
    } else {
      const next = startIdx != null ? startIdx : (curIdx >= stops.length - 1 ? 0 : curIdx + 1);
      beginTransition(next, { auto: true });
    }
  }

  function stepTo(stops, idx, opts) {
    if (!map || !Array.isArray(stops) || !stops.length) return;
    const clamped = ((idx % stops.length) + stops.length) % stops.length;
    const sameList = stopsRef === stops;
    stateToken++;
    cancelAsyncLoops();
    stopsRef = stops;
    tourCallbacks = opts || tourCallbacks || {};
    buildRoutePathFn = (opts && opts.buildRoutePath) || buildRoutePathFn;
    drawLinesFlag = !(opts && opts.drawLines === false);
    if (opts && opts.speed) speedCfg = opts.speed;

    loadTurn().catch(() => {});

    if (sameList && curIdx >= 0 && curIdx !== clamped && drawLinesFlag !== false) {
      beginTransition(clamped, { auto: false });
    } else {
      autoPlay = false;
      paused = false;
      arrive(clamped, false);
    }
  }

  function next() {
    if (!stopsRef.length) return;
    if (phase === "cam" || phase === "leg") {
      if (paused) resume();
      hurry = true;
      notifyState();
      return;
    }
    if (phase === "stop" && autoPlay) {
      if (paused) resume();
      phaseLeft = 0;
      scheduleTick();
      return;
    }
    const nxt = curIdx < 0 ? 0 : (curIdx + 1) % stopsRef.length;
    beginTransition(nxt, { auto: autoPlay });
  }

  function pause() {
    if (paused && !rafId && !timerId) return;
    paused = true;
    cancelAsyncLoops();
    if (map && typeof map.stop === "function") {
      try { map.stop(); } catch (_) {}
    }
    if (markerEl) markerEl.classList.add("paused");
    notifyState();
  }

  function resume() {
    if (!stopsRef.length) return;
    paused = false;
    autoPlay = true;
    if (markerEl) markerEl.classList.remove("paused");
    if (phase === "end" || phase === "idle") {
      startTour(stopsRef, 0, tourCallbacks);
      return;
    }
    scheduleTick();
    notifyState();
  }

  function setSpeed(sp) {
    if (!sp) return;
    speedCfg = sp;
    notifyState();
  }

  function isBusyWalking() {
    return phase === "cam" || phase === "leg";
  }

  function debugState() {
    return {
      phase,
      curIdx,
      targetIdx,
      autoPlay,
      paused,
      hurry,
      face: currentFace,
      hasMarker: !!marker,
      hasRaf: !!rafId,
      hasTimer: !!timerId,
      lngLat: currentLngLat,
      bagCount: countTotal(readBag()),
      markerCount: document.querySelectorAll(".mumu-marker").length
    };
  }

  window.addEventListener("storage", e => {
    if (e.key === BAG_KEY) syncDexButton();
  });

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    if (activeDropEl) placeDropCard(activeDropEl);
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if ((phase === "stop" || phase === "idle") && currentLngLat && marker) {
        intoView(currentLngLat, activeLift);
      }
    }, 120);
  });

  window.Mumu3D = {
    FRONT_PHOTO,
    TURN,
    S,
    HINT,
    KEYS,
    attach,
    mountDexButton,
    syncDexButton,
    perchAt,
    startTour,
    stepTo,
    next,
    pause,
    resume,
    hide,
    setSpeed,
    isBusyWalking,
    collect,
    reachShop,
    tourDone,
    openBook,
    readBag,
    loadTurn,
    contOf,
    getMap: () => map,
    debugState
  };
})();
