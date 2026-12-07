/* ============================================================================
 * 美食地圖｜靜態頁 JSON-LD 結構化資料漸進補強模組 (templates/seo-ld.js)
 * - 零外部相依（ES5 IIFE），供 templates/county.html、shop.html、article.html 共用
 * - 若頁面已內建靜態 <script type="application/ld+json">（例如 seo_build.py 靜態寫入
 *   或 article.html 範本），立即略過不重複產生
 * ============================================================================ */
(function () {
  "use strict";

  var SITE_URL = "https://molin-food.github.io/";
  var SITE_NAME = "美食地圖";
  var AUTHOR_NAME = "墨林";
  var RE_LEADING_EMOJI = /^(?:[\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF\u2300-\u23FF\u2B00-\u2BFF\uFE0F\u200D])+\s+/;
  var RE_GMAPS = /^https?:\/\/(?:(?:www\.|maps\.)?google\.[^/]+\/maps|maps\.app\.goo\.gl\/|goo\.gl\/maps\/|g\.page\/)/i;

  function cleanText(str) {
    return String(str == null ? "" : str).replace(/\s+/g, " ").trim();
  }

  function hasTemplateToken(str) {
    return /\{\{[A-Z_]+\}\}/.test(String(str || ""));
  }

  function stripLeadingEmoji(str) {
    return cleanText(str).replace(RE_LEADING_EMOJI, "");
  }

  function absUrl(href) {
    var raw = cleanText(href);
    if (!raw || hasTemplateToken(raw) || /^javascript:/i.test(raw)) return "";
    try {
      return new URL(raw, window.location.href).href;
    } catch (_) {
      return "";
    }
  }

  function getCanonical() {
    var link = document.querySelector('link[rel="canonical"]');
    if (link) {
      var u = absUrl(link.getAttribute("href"));
      if (u) return u;
    }
    var loc = window.location;
    if (loc && loc.origin && loc.origin !== "null") {
      return loc.origin + loc.pathname;
    }
    return loc ? String(loc.href || "").split("#")[0].split("?")[0] : SITE_URL;
  }

  function getMetaDesc() {
    var m = document.querySelector('meta[name="description"]');
    if (!m) return "";
    var c = cleanText(m.getAttribute("content"));
    return c && !hasTemplateToken(c) ? c : "";
  }

  function getPageTitle() {
    var t = cleanText(document.title);
    return t && !hasTemplateToken(t) ? t : "";
  }

  function parseRating(text) {
    var m = /([0-5](?:\.\d+)?)/.exec(cleanText(text));
    if (!m) return null;
    var val = parseFloat(m[1]);
    if (isNaN(val) || val < 1 || val > 5) return null;
    return Math.round(val * 10) / 10;
  }

  function parseIsoDate(text) {
    var m = /(\d{4}-\d{2}-\d{2})/.exec(cleanText(text));
    return m ? m[1] : "";
  }

  function findDateInPills(selector) {
    var root = document.querySelector(selector);
    if (!root) return "";
    var timeEl = root.querySelector("time[datetime]");
    if (timeEl) {
      var dt = parseIsoDate(timeEl.getAttribute("datetime") || timeEl.textContent);
      if (dt) return dt;
    }
    var pills = root.querySelectorAll(".meta-pill");
    for (var i = 0; i < pills.length; i++) {
      var d = parseIsoDate(pills[i].textContent);
      if (d) return d;
    }
    return "";
  }

  function parseAddress(placeText) {
    var txt = cleanText(placeText);
    if (!txt) return null;
    var parts = txt.split(/\s*[·・]\s*/);
    var region = cleanText(parts[0]);
    var locality = parts.length > 1 ? cleanText(parts.slice(1).join(" ")) : "";
    if (!region) return null;
    var addr = {
      "@type": "PostalAddress",
      "addressRegion": region,
      "addressCountry": "TW"
    };
    if (locality) {
      addr.addressLocality = locality;
    }
    return addr;
  }

  function buildBreadcrumbs(canonical) {
    var nav = document.querySelector(".breadcrumb");
    if (!nav) return null;
    var nodes = nav.querySelectorAll("a, span");
    var items = [];
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.getAttribute("aria-hidden") === "true") continue;
      var name = cleanText(el.textContent);
      if (!name) continue;
      var itemUrl = el.tagName === "A" ? absUrl(el.getAttribute("href")) : canonical;
      var entry = {
        "@type": "ListItem",
        "position": items.length + 1,
        "name": name
      };
      if (itemUrl) entry.item = itemUrl;
      items.push(entry);
    }
    if (!items.length) return null;
    return {
      "@type": "BreadcrumbList",
      "itemListElement": items
    };
  }

  function buildCountyRankingGraph(canonical, desc, bc) {
    var cards = document.querySelectorAll("ol.rank-list .rank-card");
    var h1 = document.querySelector(".page-hero h1, h1");
    var pageName = cleanText(h1 ? h1.textContent : "") || getPageTitle();
    var listEl = document.querySelector("ol.rank-list");
    var listLabel = listEl ? cleanText(listEl.getAttribute("aria-label")) : "";
    var listId = canonical + "#rank-list";
    var dateMod = findDateInPills(".page-hero");

    var listItems = [];
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var numEl = card.querySelector(".rank-num");
      var pos = parseInt(cleanText(numEl ? numEl.textContent : ""), 10);
      if (isNaN(pos) || pos < 1) pos = i + 1;

      var titleLink = card.querySelector(".rank-title a");
      var titleEl = titleLink || card.querySelector(".rank-title");
      var shopName = cleanText(titleEl ? titleEl.textContent : "");
      if (!shopName) continue;
      var shopUrl = titleLink ? absUrl(titleLink.getAttribute("href")) : "";

      var metaEl = card.querySelector(".meta");
      var metaParts = cleanText(metaEl ? metaEl.textContent : "").split(/\s*[｜|]\s*/);
      var cuisine = cleanText(metaParts[0] || "");
      var areaStr = metaParts.length > 1 ? cleanText(metaParts.slice(1).join(" ")) : "";

      var rest = {
        "@type": "Restaurant",
        "name": shopName
      };
      if (shopUrl) rest.url = shopUrl;
      if (cuisine) rest.servesCuisine = cuisine;
      var addr = parseAddress(areaStr);
      if (addr) rest.address = addr;

      var li = {
        "@type": "ListItem",
        "position": pos,
        "name": shopName,
        "item": rest
      };
      if (shopUrl) li.url = shopUrl;
      listItems.push(li);
    }

    var pageNode = {
      "@type": "CollectionPage",
      "@id": canonical + "#webpage",
      "name": pageName,
      "url": canonical,
      "inLanguage": "zh-Hant",
      "isPartOf": {
        "@type": "WebSite",
        "name": SITE_NAME,
        "url": SITE_URL
      },
      "mainEntity": {
        "@id": listId
      }
    };
    if (desc) pageNode.description = desc;
    if (dateMod) pageNode.dateModified = dateMod;

    var itemListNode = {
      "@type": "ItemList",
      "@id": listId,
      "name": listLabel || pageName,
      "itemListOrder": "https://schema.org/ItemListOrderAscending",
      "numberOfItems": listItems.length,
      "itemListElement": listItems
    };

    var graph = [];
    if (bc) graph.push(bc);
    graph.push(pageNode, itemListNode);
    return graph;
  }

  function buildRankingIndexGraph(canonical, desc, bc) {
    var cards = document.querySelectorAll(".related-grid .related-card");
    var h1 = document.querySelector(".page-hero h1, h1");
    var pageName = cleanText(h1 ? h1.textContent : "") || getPageTitle();
    var listId = canonical + "#county-list";
    var dateMod = findDateInPills(".page-hero");

    var listItems = [];
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var strong = card.querySelector("strong");
      var cardName = stripLeadingEmoji(strong ? strong.textContent : card.textContent);
      if (!cardName) continue;
      var cardUrl = absUrl(card.getAttribute("href"));
      var li = {
        "@type": "ListItem",
        "position": listItems.length + 1,
        "name": cardName
      };
      if (cardUrl) li.url = cardUrl;
      listItems.push(li);
    }

    var pageNode = {
      "@type": "CollectionPage",
      "@id": canonical + "#webpage",
      "name": pageName,
      "url": canonical,
      "inLanguage": "zh-Hant",
      "isPartOf": {
        "@type": "WebSite",
        "name": SITE_NAME,
        "url": SITE_URL
      },
      "mainEntity": {
        "@id": listId
      }
    };
    if (desc) pageNode.description = desc;
    if (dateMod) pageNode.dateModified = dateMod;

    var itemListNode = {
      "@type": "ItemList",
      "@id": listId,
      "name": pageName,
      "numberOfItems": listItems.length,
      "itemListElement": listItems
    };

    var graph = [];
    if (bc) graph.push(bc);
    graph.push(pageNode, itemListNode);
    return graph;
  }

  function buildShopGraph(canonical, desc, bc) {
    var hero = document.querySelector(".shop-hero");
    if (!hero) return null;
    var h1 = hero.querySelector("h1");
    var shopName = cleanText(h1 ? h1.textContent : "") || getPageTitle();
    if (!shopName) return null;

    var leadEl = hero.querySelector(".lead");
    var leadText = cleanText(leadEl ? leadEl.textContent : "");

    var cuisine = "";
    var areaText = "";
    var infoItems = hero.querySelectorAll(".info-item");
    for (var i = 0; i < infoItems.length; i++) {
      var lbl = cleanText((infoItems[i].querySelector(".info-label") || {}).textContent);
      var val = cleanText((infoItems[i].querySelector(".info-val") || {}).textContent);
      if (!val) continue;
      if (lbl.indexOf("料理分類") >= 0) cuisine = val;
      else if (lbl.indexOf("所在縣市") >= 0) areaText = val;
    }

    if (!cuisine || !areaText) {
      var badge = hero.querySelector(".badge");
      var bParts = cleanText(badge ? badge.textContent : "").split(/\s*[·・]\s*/);
      if (!cuisine && bParts[0]) cuisine = cleanText(bParts[0]);
      if (!areaText && bParts.length > 1) areaText = cleanText(bParts.slice(1).join(" · "));
    }

    var restaurant = {
      "@type": "Restaurant",
      "@id": canonical + "#restaurant",
      "name": shopName,
      "url": canonical
    };
    if (leadText || desc) restaurant.description = leadText || desc;
    if (cuisine) restaurant.servesCuisine = cuisine;

    var addr = parseAddress(areaText);
    if (addr) restaurant.address = addr;

    var links = hero.querySelectorAll("a[href]");
    for (var j = 0; j < links.length; j++) {
      var href = cleanText(links[j].getAttribute("href"));
      if (RE_GMAPS.test(href)) {
        var mapUrl = absUrl(href);
        if (mapUrl) {
          restaurant.hasMap = mapUrl;
          break;
        }
      }
    }

    var ratingEl = hero.querySelector(".rating-badge");
    var ratingVal = ratingEl ? parseRating(ratingEl.textContent) : null;
    if (ratingVal !== null) {
      var review = {
        "@type": "Review",
        "author": {
          "@type": "Person",
          "name": AUTHOR_NAME
        },
        "publisher": {
          "@type": "Organization",
          "name": SITE_NAME,
          "url": SITE_URL
        },
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": ratingVal,
          "bestRating": 5,
          "worstRating": 1
        }
      };
      if (leadText) review.reviewBody = leadText;
      restaurant.review = review;
    }

    var graph = [];
    if (bc) graph.push(bc);
    graph.push(restaurant);
    return graph;
  }

  function buildArticleFallbackGraph(canonical, desc, bc) {
    var body = document.querySelector(".article-body");
    if (!body) return null;
    var h1 = document.querySelector(".article-hero h1, h1");
    var headline = cleanText(h1 ? h1.textContent : "") || getPageTitle();
    if (!headline) return null;

    var leadEl = document.querySelector(".article-hero .lead");
    var leadText = cleanText(leadEl ? leadEl.textContent : "");
    var pubDate = findDateInPills(".article-hero");

    var post = {
      "@type": "BlogPosting",
      "@id": canonical + "#article",
      "headline": headline,
      "url": canonical,
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": canonical
      },
      "inLanguage": "zh-Hant",
      "author": {
        "@type": "Person",
        "name": AUTHOR_NAME
      },
      "publisher": {
        "@type": "Organization",
        "name": SITE_NAME,
        "url": SITE_URL
      }
    };
    if (desc || leadText) post.description = desc || leadText;
    if (pubDate) {
      post.datePublished = pubDate;
      post.dateModified = pubDate;
    }

    var graph = [];
    if (bc) graph.push(bc);
    graph.push(post);

    var embeds = body.querySelectorAll(".embed-shop");
    if (embeds.length) {
      var listItems = [];
      for (var i = 0; i < embeds.length; i++) {
        var box = embeds[i];
        var nameLink = box.querySelector(".embed-shop-name");
        var shopName = stripLeadingEmoji(nameLink ? nameLink.textContent : "");
        if (!shopName) continue;
        var urlEl = nameLink || box.querySelector(".card-link");
        var shopUrl = urlEl ? absUrl(urlEl.getAttribute("href")) : "";
        var rest = {
          "@type": "Restaurant",
          "name": shopName
        };
        if (shopUrl) rest.url = shopUrl;
        var li = {
          "@type": "ListItem",
          "position": listItems.length + 1,
          "name": shopName,
          "item": rest
        };
        if (shopUrl) li.url = shopUrl;
        listItems.push(li);
      }
      if (listItems.length) {
        graph.push({
          "@type": "ItemList",
          "@id": canonical + "#featured-shops",
          "name": headline,
          "itemListOrder": "https://schema.org/ItemListOrderAscending",
          "numberOfItems": listItems.length,
          "itemListElement": listItems
        });
      }
    }
    return graph;
  }

  function inject() {
    try {
      if (document.querySelector('script[type="application/ld+json"]')) return;

      var canonical = getCanonical();
      var desc = getMetaDesc();
      var bc = buildBreadcrumbs(canonical);
      var graph = null;

      if (document.querySelector("ol.rank-list .rank-card")) {
        graph = buildCountyRankingGraph(canonical, desc, bc);
      } else if (document.querySelector(".shop-hero")) {
        graph = buildShopGraph(canonical, desc, bc);
      } else if (document.querySelector(".article-body")) {
        graph = buildArticleFallbackGraph(canonical, desc, bc);
      } else if (document.querySelector(".page-hero") && document.querySelector(".related-grid .related-card")) {
        graph = buildRankingIndexGraph(canonical, desc, bc);
      }

      if (!graph || !graph.length) return;

      var script = document.createElement("script");
      script.type = "application/ld+json";
      script.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@graph": graph
      });
      (document.head || document.documentElement).appendChild(script);
    } catch (_) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", inject);
  } else {
    inject();
  }
})();
