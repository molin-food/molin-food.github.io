/* ============================================================================
 * 大洲互動旅遊地圖標準引擎 (atlas/story-engine.js)
 * - 讀取 window.STORY_ATLAS_DATA，支援跨洲畫冊共用（北美、歐洲、日本、非洲）
 * - 功能：多趟分色路線切換、平滑 Pan & Zoom 聚焦、動態貝茲路徑與 16 款姆姆導覽動畫、
 *         實拍照輪播＋全螢幕燈箱、二訪城市對照分頁、高分美食連動、手機 Bottom Sheet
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

  const esc = s => String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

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
    autoTourTimer: null,
    animRafId: null,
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

  function mumuForRating(rating) {
    const r = Number(rating || 0);
    if (r >= 4.5) return "excellent";
    if (r >= 4.0) return "verygood";
    if (r >= 3.5) return "notbad";
    return "peek";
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
    mapCanvas.style.setProperty("--pin-inv-scale", invPin.toFixed(3));
    mapStage.classList.toggle("is-zoomed", state.camera.scale > 1.02);
    mapStage.classList.toggle("is-overview", state.camera.scale <= 1.25);
    updateLandmarkTransforms();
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
      if (e.target.closest(".map-pin, .map-landmark, .map-zoom-ctrls")) return;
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
        stopAutoTour();
        const target = resolveLandmarkStop(lm);
        if (target) selectStop(target.id, true);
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
        stopAutoTour();
        selectStop(s.id, true);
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
   * Animated 16-Pose Mumu Traveler on SVG
   * ========================================================================== */
  function mountTravelerSprite(poseKey, shadowCy, shadowRx, imgY) {
    const ns = "http://www.w3.org/2000/svg";
    const xlinkNs = "http://www.w3.org/1999/xlink";
    travelerMarker.innerHTML = "";
    const spriteUri = MUMU_SPRITES[poseKey] || MUMU_SPRITES.front || "";

    const shadow = document.createElementNS(ns, "ellipse");
    shadow.setAttribute("cx", "0");
    shadow.setAttribute("cy", String(shadowCy));
    shadow.setAttribute("rx", String(shadowRx));
    shadow.setAttribute("ry", "4.8");
    shadow.setAttribute("fill", "rgba(38, 25, 14, 0.28)");

    const mumuWrap = document.createElementNS(ns, "g");
    const mumuImg = document.createElementNS(ns, "image");
    mumuImg.setAttribute("width", "76");
    mumuImg.setAttribute("height", "76");
    mumuImg.setAttribute("x", "-38");
    mumuImg.setAttribute("y", String(imgY));
    mumuImg.setAttribute("href", spriteUri);
    mumuImg.setAttributeNS(xlinkNs, "xlink:href", spriteUri);
    mumuWrap.appendChild(mumuImg);

    travelerMarker.appendChild(shadow);
    travelerMarker.appendChild(mumuWrap);
    travelerMarker.style.display = "block";
    return { shadow, mumuWrap };
  }

  function mumuScaleComp() {
    return Math.max(0.54, 1 / Math.pow(state.camera.scale, 0.55));
  }

  function animateTravelerOnPath(pathEl, mode, poseKey) {
    if (state.animRafId) {
      cancelAnimationFrame(state.animRafId);
      state.animRafId = null;
    }
    if (!pathEl || typeof pathEl.getTotalLength !== "function") {
      travelerMarker.style.display = "none";
      return;
    }
    let totalLen = 0;
    try { totalLen = pathEl.getTotalLength(); } catch (_) { totalLen = 0; }
    if (!totalLen || totalLen < 5) {
      travelerMarker.style.display = "none";
      return;
    }

    const { shadow, mumuWrap } = mountTravelerSprite(poseKey, 23, 18, -46);
    const duration = Math.max(1900, Math.min(3400, totalLen * 3.8));
    let startTs = null;

    function step(ts) {
      if (!startTs) startTs = ts;
      const rawElapsed = ts - startTs;
      const arrived = rawElapsed >= duration;
      const progress = Math.min(1, rawElapsed / duration);
      const eased = arrived ? 1 : (1 - Math.pow(1 - progress, 1.35));
      const dist = eased * totalLen;
      try {
        const pt = pathEl.getPointAtLength(dist);
        const pt2 = pathEl.getPointAtLength(Math.min(totalLen, dist + 2));
        const pt1 = pathEl.getPointAtLength(Math.max(0, dist - 2));
        const dx = pt2.x - pt1.x;
        const tilt = arrived ? 0 : (dx < -0.1 ? -3 : 3);
        const hopPhase = arrived ? (ts / 210) : (ts / 155);
        const hop = -Math.abs(Math.sin(hopPhase)) * (arrived ? 7.5 : 8.5);
        const rock = arrived ? (Math.sin(ts / 340) * 5.2) : (Math.sin(hopPhase) * 7.2 + tilt);
        const sScale = 1 - Math.abs(Math.sin(hopPhase)) * (arrived ? 0.22 : 0.25);
        const cScale = mumuScaleComp();

        travelerMarker.setAttribute("transform", `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)}) scale(${cScale.toFixed(3)})`);
        mumuWrap.setAttribute("transform", `translate(0,${hop.toFixed(1)}) rotate(${rock.toFixed(1)})`);
        shadow.setAttribute("transform", `scale(${sScale.toFixed(2)},1)`);
      } catch (_) {}
      state.animRafId = requestAnimationFrame(step);
    }
    state.animRafId = requestAnimationFrame(step);
  }

  function animateTravelerAtPoint(stop, poseKey) {
    if (state.animRafId) {
      cancelAnimationFrame(state.animRafId);
      state.animRafId = null;
    }
    if (!stop) {
      travelerMarker.style.display = "none";
      return;
    }
    const lm = LANDMARKS.find(l => landmarkMatchesStop(l, stop.id));
    const getStandXY = () => {
      if (lm) {
        const eff = currentLandmarkScale() * (lm.scale || 1);
        const anchorX = ((typeof lm.x === "number" ? lm.x : stop.x) / 100) * VB_W + (lm.dx || 0);
        const anchorY = ((typeof lm.y === "number" ? lm.y : stop.y) / 100) * VB_H + (lm.dy || 0);
        return {
          cx: clamp(anchorX + (lm.mumuDx || 0) * eff, 44, VB_W - 44),
          cy: clamp(anchorY + (typeof lm.mumuDy === "number" ? lm.mumuDy : -16) * eff, 76, VB_H - 36)
        };
      }
      return {
        cx: clamp((stop.x / 100) * VB_W, 44, VB_W - 44),
        cy: clamp((stop.y / 100) * VB_H, 76, VB_H - 36)
      };
    };
    const { shadow, mumuWrap } = mountTravelerSprite(poseKey, lm ? -6 : -10, lm ? 15 : 16, lm ? -72 : -78);

    function step(ts) {
      let hop = -Math.abs(Math.sin(ts / 210)) * 7.5;
      let rock = Math.sin(ts / 340) * 5.2;
      let sScale = 1 - Math.abs(Math.sin(ts / 210)) * 0.22;

      if (poseKey === "boss") {
        hop = Math.sin(ts / 480) * 1.8;
        rock = Math.sin(ts / 520) * 3.0;
        sScale = 0.94 + Math.sin(ts / 480) * 0.04;
      } else if (poseKey === "scarf") {
        hop = -Math.abs(Math.sin(ts / 180)) * 3.8;
        rock = Math.sin(ts / 95) * 4.5;
        sScale = 1 - Math.abs(Math.sin(ts / 180)) * 0.14;
      }

      const { cx, cy } = getStandXY();
      const cScale = mumuScaleComp();
      travelerMarker.setAttribute("transform", `translate(${cx.toFixed(1)},${cy.toFixed(1)}) scale(${cScale.toFixed(3)})`);
      mumuWrap.setAttribute("transform", `translate(0,${hop.toFixed(1)}) rotate(${rock.toFixed(1)})`);
      shadow.setAttribute("transform", `scale(${sScale.toFixed(2)},1)`);
      state.animRafId = requestAnimationFrame(step);
    }
    state.animRafId = requestAnimationFrame(step);
  }

  function updateRoutesAndTimeline(stop) {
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

    if (stop && isCity) {
      animateTravelerAtPoint(stop, stop.mumuPose || "front");
    } else if (stop && activeRoute && svgPathMap.has(activeRoute)) {
      const activePath = svgPathMap.get(activeRoute);
      animateTravelerOnPath(activePath, activePath.dataset.mode, stop.mumuPose || "front");
    } else {
      if (state.animRafId) cancelAnimationFrame(state.animRafId);
      travelerMarker.style.display = "none";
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
        stopAutoTour();
        selectStop(s.id, true);
      });
      timelineStrip.appendChild(btn);
      phaseBtnMap.push({ btn, stopObj: s });
    });
  }

  /* ==========================================================================
   * Journal HTML Builders (Overview & Stop Detail + Real Photo Carousel)
   * ========================================================================== */
  function buildOverviewHtml() {
    const seq = tourSequenceStops();
    const activeTripObj = state.tripFilter !== "all" ? TRIP_BY_ID[state.tripFilter] : null;
    const totalPhotos = seq.reduce((acc, s) => acc + ((s.photos && s.photos.length) || 0), 0);
    const cityCount = seq.filter(s => s.type === "city").length;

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

    const galleryHtml = `
      <div class="section-block">
        <div class="section-title">${esc(ui.mumuGalleryTitle || "🐾 解鎖 16 款北美旅途姆姆造型（點擊跳往站點）")}</div>
        <div class="mumu-gallery">
          ${MUMU_META.map(p => `
            <button type="button" class="mumu-tile" data-jump-stop="${esc(p.target)}" title="${esc(p.name)}：${esc(p.desc)}">
              <img src="${esc(MUMU_SPRITES[p.key] || "")}" alt="${esc(p.name)}" loading="lazy" />
              <span class="mumu-tile-name">${esc(p.name)}</span>
            </button>
          `).join("")}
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
      ${galleryHtml}
      <div class="section-block">
        <div class="section-title">🧭 站點手札索引（${seq.length} 站，點選即飛往）</div>
        <div class="index-list">
          ${seq.map(s => {
            const trip = TRIP_BY_ID[s.tripId] || {};
            const meta = getMumuMeta(s.mumuPose);
            const phLen = (s.photos && s.photos.length) || 0;
            return `
              <button type="button" class="index-row" data-jump-stop="${esc(s.id)}">
                <span class="index-left">
                  <span class="trip-dot" style="background:${esc(trip.color || "#c04d29")};"></span>
                  <img class="index-mumu" src="${esc(MUMU_SPRITES[s.mumuPose] || "")}" alt="${esc(meta.name)}" loading="lazy" />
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

    const mumuMeta = getMumuMeta(s.mumuPose);
    const mumuMoodCard = `
      <div class="mumu-mood-card">
        <img class="mumu-mood-avatar" src="${esc(MUMU_SPRITES[s.mumuPose] || "")}" alt="${esc(mumuMeta.name)}" />
        <div class="mumu-mood-body">
          <div class="mumu-mood-top">
            <span class="mumu-pose-pill">🐾 ${esc(mumuMeta.name)}</span>
            <span class="mumu-pose-tag">${esc(mumuMeta.badge)}</span>
          </div>
          <div class="mumu-mood-note">${esc(s.mumuNote || mumuMeta.desc)}</div>
        </div>
      </div>`;

    const foodsHtml = (Array.isArray(s.foods) && s.foods.length > 0) ? `
      <div class="section-block">
        <div class="section-title">🍽️ 姆姆認證高分美食（3.5★ 以上精選）</div>
        <div class="food-list">
          ${s.foods.map((f, fi) => {
            const pose = mumuForRating(f.rating);
            const starTxt = f.rating ? `★${Number(f.rating).toFixed(1)}` : "推薦";
            const globeHref = f.shopId
              ? `${CFG.globeBase || "../../globe/"}?region=${encodeURIComponent(CFG.id)}&shop=${encodeURIComponent(f.shopId)}&fromStory=${encodeURIComponent(CFG.id)}&fromTrip=${encodeURIComponent(state.tripFilter)}&fromStop=${encodeURIComponent(s.id)}`
              : "";
            return `
              <div class="food-item">
                <img class="food-mumu" src="${esc(MUMU_SPRITES[pose] || "")}" alt="姆姆推薦" />
                ${f.thumb ? `<img class="food-thumb" src="${esc(f.thumb)}" alt="${esc(f.name)}" data-food-lb="${fi}" loading="lazy" />` : ""}
                <div class="food-item-body">
                  <div class="food-item-name">
                    <span>${esc(f.name)}</span>
                    <span class="food-star-pill">${esc(starTxt)}</span>
                  </div>
                  ${f.note ? `<div class="food-item-note">${esc(f.note)}</div>` : ""}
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

    const tipBlock = s.tip ? `<div class="tip-box"><strong>✨ 路線亮點與小彩蛋：</strong>${esc(s.tip)}</div>` : "";

    return `
      <div class="step-nav">
        <button type="button" class="nav-btn" data-action="overview">⬅ 總覽</button>
        <div style="display:flex;gap:5px;align-items:center;">
          <span style="font-size:11.5px;color:var(--story-ink-muted);font-weight:700;">${idx + 1} / ${seq.length}</span>
          <button type="button" class="nav-btn" ${idx === 0 ? "disabled" : ""} data-jump-stop="${esc(prevId)}">◀ 上一站</button>
          <button type="button" class="nav-btn" ${idx === seq.length - 1 ? "disabled" : ""} data-jump-stop="${esc(nextId)}">下一站 ▶</button>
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

    container.querySelectorAll("[data-jump-stop]").forEach(btn => {
      btn.addEventListener("click", () => {
        const sid = btn.dataset.jumpStop;
        if (!sid) return;
        stopAutoTour();
        const target = STOPS.find(x => x.id === sid);
        if (target && state.tripFilter !== "all" && target.tripId !== state.tripFilter) {
          applyTripFilter("all", { skipRender: true });
        }
        selectStop(sid, true);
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
      stopAutoTour();
      if (!state.selectedId) {
        selectStop(ev.key === "ArrowRight" ? seq[0].id : seq[seq.length - 1].id, true);
        return;
      }
      const idx = seq.findIndex(s => s.id === state.selectedId);
      if (idx === -1) {
        selectStop(seq[0].id, true);
        return;
      }
      if (ev.key === "ArrowRight" && idx < seq.length - 1) {
        selectStop(seq[idx + 1].id, true);
      } else if (ev.key === "ArrowLeft" && idx > 0) {
        selectStop(seq[idx - 1].id, true);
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
    updateHash();
  }

  function goOverview() {
    stopAutoTour();
    renderOverview();
    if (isMobileView()) setSheetState("expanded");
  }

  function selectStop(id, openSheet) {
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
    updateRoutesAndTimeline(s);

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
      if (state.layerFilter === "pure") stopAutoTour();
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
   * Auto-Tour Controller
   * ========================================================================== */
  function startAutoTourFromIndex(startIdx) {
    const seq = tourSequenceStops();
    if (!seq.length) return;
    stopAutoTour();
    state.tourPlaying = true;
    tourToggleBtn.classList.add("playing");
    tourToggleBtn.textContent = "⏸ 暫停導覽";

    let curIdx = clamp(startIdx || 0, 0, seq.length - 1);
    selectStop(seq[curIdx].id, true);

    function scheduleNext() {
      if (!state.tourPlaying) return;
      const delay = state.tourSpeed === 2 ? 2200 : 3800;
      state.autoTourTimer = setTimeout(() => {
        if (!state.tourPlaying) return;
        curIdx += 1;
        if (curIdx >= seq.length) {
          stopAutoTour();
          return;
        }
        selectStop(seq[curIdx].id, true);
        scheduleNext();
      }, delay);
    }
    scheduleNext();
    gaTrack("story_autotour_start", { trip_id: state.tripFilter });
  }

  function stopAutoTour() {
    state.tourPlaying = false;
    if (state.autoTourTimer) {
      clearTimeout(state.autoTourTimer);
      state.autoTourTimer = null;
    }
    if (tourToggleBtn) {
      tourToggleBtn.classList.remove("playing");
      tourToggleBtn.textContent = "▶ 自動導覽";
    }
  }

  tourToggleBtn?.addEventListener("click", () => {
    if (state.tourPlaying) {
      stopAutoTour();
    } else {
      const seq = tourSequenceStops();
      let idx = state.selectedId ? seq.findIndex(s => s.id === state.selectedId) : 0;
      if (idx < 0 || idx >= seq.length - 1) idx = 0;
      startAutoTourFromIndex(idx);
    }
  });

  tourSpeedBtn?.addEventListener("click", () => {
    state.tourSpeed = state.tourSpeed === 1 ? 2 : 1;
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

  boot();
})();
