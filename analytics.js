/* ============================================================================
 * 全站 GA4 AIDA 轉換事件追蹤模組 (analytics.js)
 * - 零外部相依，供 index.html、/globe/ 與 templates/*.html 共用
 * - 自動攔截 IG／LINE CTA、Google 地圖外連、排行榜點擊、/globe/ 外連導覽
 * - 提供 window.MolinGA.track(eventName, params) 供搜尋助手與互動模式切換呼叫
 * ============================================================================ */
(function () {
  "use strict";

  var RE_GMAPS = /^https?:\/\/(?:(?:www\.|maps\.)?google\.[a-z.]+\/maps|maps\.app\.goo\.gl\/|goo\.gl\/maps\/|g\.page\/)/i;
  var RE_DEBUG = /[?&]ga_debug=1(&|$)/;

  function clip(str, maxLen) {
    var s = String(str == null ? "" : str).replace(/\s+/g, " ").trim();
    var limit = maxLen || 100;
    return s.length > limit ? s.slice(0, limit) : s;
  }

  function detectPageSurface() {
    var path = (window.location && window.location.pathname) || "/";
    if (/^\/globe(?:\/|$)/i.test(path)) return "globe_3d";
    if (/^\/ranking\/(?:index\.html)?$/i.test(path)) return "ranking_index";
    if (/^\/ranking\/[^/]+\.html$/i.test(path)) return "ranking_county";
    if (/^\/shop\/[^/]+\.html$/i.test(path)) return "shop_detail";
    if (/^\/templates\/county\.html$/i.test(path)) return "ranking_county";
    if (/^\/templates\/shop\.html$/i.test(path)) return "shop_detail";
    if (/^\/templates\/article\.html$/i.test(path) || /^\/articles?(?:\/|$)/i.test(path)) return "article";
    if (/^\/(?:index\.html)?$/i.test(path)) return "main_map";

    if (document.querySelector(".shop-hero")) return "shop_detail";
    if (document.querySelector(".article-body")) return "article";
    if (document.querySelector(".rank-list")) return "ranking_county";
    if (document.querySelector("#map-stage")) return "globe_3d";
    if (document.querySelector("#planner")) return "main_map";
    return "other";
  }

  function isGoogleMapsUrl(href) {
    return typeof href === "string" && RE_GMAPS.test(href.trim());
  }

  function extractCountySlug(pathname) {
    var p = String(pathname || "");
    if (/\/ranking\/(?:index\.html)?$/i.test(p)) return "all";
    var m = /\/ranking\/([^/]+)\.html$/i.exec(p);
    if (m) return m[1].toLowerCase();
    if (/\/county\.html$/i.test(p)) return "template_county";
    return "";
  }

  function cleanPlaceName(s) {
    var t = String(s == null ? "" : s).replace(/\s+/g, " ").trim();
    t = t.replace(/^(?:(?:[\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF\u2300-\u23FF\u2B00-\u2BFF\uFE00-\uFE0F\u200D\u20E3])+\s*)+/, "");
    return t.replace(/\s+/g, " ").trim();
  }

  function track(eventName, rawParams) {
    if (!eventName) return;
    var src = rawParams || {};
    var params = {};
    var keys = Object.keys(src);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var v = src[k];
      if (v === undefined || v === null || v === "") continue;
      if (typeof v === "string") {
        var cv = clip(v, 100);
        if (cv === "") continue;
        params[k] = cv;
      } else if (typeof v === "number") {
        if (!isNaN(v) && isFinite(v)) params[k] = v;
      } else if (typeof v === "boolean") {
        params[k] = v;
      } else {
        var sv = clip(String(v), 100);
        if (sv !== "") params[k] = sv;
      }
    }

    if (!params.page_surface) {
      params.page_surface = detectPageSurface();
    }

    if (typeof window.gtag === "function") {
      try {
        window.gtag("event", eventName, params);
      } catch (_) {}
    }

    var isProd = window.location && window.location.hostname === "molin-food.github.io";
    var isDebug = window.location && RE_DEBUG.test(window.location.search || "");
    if (!isProd || isDebug) {
      window.__GA_EVENTS__ = window.__GA_EVENTS__ || [];
      window.__GA_EVENTS__.push({ event: eventName, params: params, ts: Date.now() });
      if (window.__GA_EVENTS__.length > 200) {
        window.__GA_EVENTS__.shift();
      }
      if (isDebug && typeof console !== "undefined" && typeof console.debug === "function") {
        console.debug("[GA4]", eventName, params);
      }
    }
  }

  function handleLinkClick(e) {
    var target = e.target;
    var a = target && target.closest ? target.closest("a[href]") : null;
    if (!a) return;

    var rawHref = (a.getAttribute("href") || "").trim();
    var resolvedHref = a.href || rawHref;

    // 1. IG / LINE CTA 按鈕點擊（未填入真實網址前不送出事件，填入後自動生效）
    if (
      a.classList.contains("cta-btn") ||
      a.classList.contains("cta-ig") ||
      a.classList.contains("cta-line") ||
      a.closest(".cta-footer, .footer-cta")
    ) {
      var ctaChannel = "";
      var ctaType = "";
      if (a.classList.contains("cta-ig") || /instagram\.com/i.test(rawHref)) {
        ctaChannel = "ig";
        ctaType = "follow_ig";
      } else if (a.classList.contains("cta-line") || /(?:line\.me|lin\.ee)/i.test(rawHref)) {
        ctaChannel = "line";
        ctaType = "line_waitlist";
      }
      if (ctaChannel) {
        var isConfigured =
          !!rawHref &&
          rawHref !== "#" &&
          rawHref.indexOf("{{") === -1 &&
          !/^javascript:/i.test(rawHref);
        if (!isConfigured) return;

        track("cta_click", {
          aida_stage: "action",
          cta_channel: ctaChannel,
          cta_type: ctaType,
          cta_label: clip(a.textContent, 50),
          cta_location: "footer",
          link_url: clip(resolvedHref, 100),
          transport_type: "beacon"
        });
        return;
      }
    }

    // 2. Google 地圖外連點擊
    if (rawHref !== "#" && isGoogleMapsUrl(resolvedHref)) {
      var clickSource = "page_link";
      var placeType = "other";
      var placeName = "";

      var pop = a.closest(".leaflet-popup-content");
      var card = a.closest("article.card, .card[data-id]");
      if (pop) {
        clickSource = "map_popup";
        placeType = pop.querySelector(".pop-day") ? "spot" : "shop";
        placeName = cleanPlaceName((pop.querySelector(".pop-name") || {}).textContent || "");
      } else if (card) {
        clickSource = "card_detail";
        placeType = "shop";
        var titleEl = card.querySelector("h2, .card-title span:first-child");
        placeName = cleanPlaceName((titleEl ? titleEl.textContent : "") || card.getAttribute("data-id") || "");
      } else if (a.closest(".shop-hero")) {
        clickSource = "shop_hero";
        placeType = "shop";
        placeName = cleanPlaceName((document.querySelector(".shop-hero h1") || {}).textContent || "");
      } else {
        placeName = cleanPlaceName((document.querySelector("h1") || {}).textContent || a.textContent || "");
      }

      // GA4 保留 google_ 前綴，故使用 maps_outbound_click
      track("maps_outbound_click", {
        aida_stage: "action",
        place_name: clip(placeName, 80),
        place_type: placeType,
        click_source: clickSource,
        link_url: clip(resolvedHref, 100),
        transport_type: "beacon"
      });
      return;
    }

    // 3. 排行榜點擊
    var linkPath = "";
    try {
      linkPath = new URL(resolvedHref, window.location.href).pathname;
    } catch (_) {
      linkPath = rawHref;
    }
    var surface = detectPageSurface();

    if (a.closest("#county-links")) {
      var slug = extractCountySlug(linkPath);
      var isAll = slug === "all" || /\/ranking\/?$/i.test(linkPath);
      track("ranking_click", {
        aida_stage: "interest",
        click_type: isAll ? "nav_all" : "nav_county",
        county_slug: slug || "all",
        item_name: clip(a.textContent, 80),
        link_url: clip(linkPath, 100),
        transport_type: "beacon"
      });
      return;
    }

    if (a.closest(".rank-card")) {
      var rcard = a.closest(".rank-card");
      var rnum = parseInt(((rcard.querySelector(".rank-num") || {}).textContent || "").trim(), 10);
      var rtitle = (rcard.querySelector(".rank-title") || a).textContent;
      var pslug = extractCountySlug(window.location.pathname) || "county";
      track("ranking_click", {
        aida_stage: "interest",
        click_type: "rank_shop",
        county_slug: pslug,
        item_name: clip(rtitle, 80),
        rank_position: isNaN(rnum) ? undefined : rnum,
        link_url: clip(linkPath, 100),
        transport_type: "beacon"
      });
      return;
    }

    if (a.classList.contains("related-card") && (surface === "ranking_index" || surface === "ranking_county")) {
      if (surface === "ranking_index") {
        var cslug = extractCountySlug(linkPath);
        track("ranking_click", {
          aida_stage: "interest",
          click_type: "county_card",
          county_slug: cslug || "unknown",
          item_name: clip((a.querySelector("strong") || a).textContent, 80),
          link_url: clip(linkPath, 100),
          transport_type: "beacon"
        });
        return;
      }
      var cslug2 = extractCountySlug(window.location.pathname) || "county";
      track("ranking_click", {
        aida_stage: "interest",
        click_type: "rank_more_shop",
        county_slug: cslug2,
        item_name: clip((a.querySelector("strong") || a).textContent, 80),
        link_url: clip(linkPath, 100),
        transport_type: "beacon"
      });
      return;
    }

    if (/\/ranking(?:\/|$)/i.test(linkPath) || /(?:^|\/)county\.html$/i.test(linkPath)) {
      var lslug = extractCountySlug(linkPath);
      track("ranking_click", {
        aida_stage: "interest",
        click_type: "ranking_link",
        county_slug: lslug || "all",
        item_name: clip(a.textContent, 80),
        link_url: clip(linkPath, 100),
        transport_type: "beacon"
      });
      return;
    }

    // 4. /globe/ 外連導覽（回平面主站 / 開啟南美手繪專題站）
    if (surface === "globe_3d") {
      if (a.classList.contains("mode-btn")) {
        var act = document.querySelector(".mode-btn.active[data-mode]");
        track("globe_mode_switch", {
          aida_stage: "interest",
          from_mode: act ? act.getAttribute("data-mode") : "unknown",
          to_mode: "planar_main",
          mode_label: "平面主站",
          trigger_source: "topbar",
          transport_type: "beacon"
        });
        return;
      }
      if (/south-america-map/i.test(resolvedHref)) {
        track("globe_portal_click", {
          aida_stage: "interest",
          region_id: "south-america",
          region_name: "南美洲",
          portal_source: "south_america_site",
          link_url: clip(resolvedHref, 100),
          transport_type: "beacon"
        });
        return;
      }
    }
  }

  document.addEventListener("click", handleLinkClick, true);

  document.addEventListener("toggle", function (e) {
    var el = e.target;
    if (el && el.matches && el.matches("details.rank-nav") && el.open) {
      track("ranking_nav_open", { aida_stage: "interest" });
    }
  }, true);

  window.MolinGA = {
    track: track,
    detectPageSurface: detectPageSurface,
    isGoogleMapsUrl: isGoogleMapsUrl
  };
})();
