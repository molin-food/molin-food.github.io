/* ============================================================================
 * 互動旅遊地圖單一註冊表 (atlas/registry.js)
 * - 統一管理所有手繪互動地圖的 id、名稱、旗幟、路徑、封面縮圖與趟數標籤
 * - 供平面主站 index.html、3D 地球儀 globe/ 與 7 張手繪互動地圖共用
 * ============================================================================ */
(function () {
  "use strict";

  const ATLAS_REGISTRY = [
    {
      id: "japan",
      name: "日本",
      flag: "🇯🇵",
      path: "atlas/japan/",
      cover: "atlas/japan/assets/japan-map.webp",
      tripsLabel: "10 趟・37 站",
      subtitle: "東京櫻花、京都紅葉、北海道、九州與沖繩",
      external: false,
      tripLinks: {
        "tokyo-2023-01": "2023-01-tokyo",
        "hokkaido-2023-07": "2023-07-hokkaido-tokyo",
        "kansai-2024-01": "2024-01-kansai",
        "kyushu-2024-02": "2024-02-kyushu",
        "okinawa-2024-06": "2024-06-okinawa",
        "tokyo-kansai-2025-02": "2025-02-tokyo-kansai",
        "nara-2025-09": "2025-09-nara",
        "kyoto-2025-11": "2025-11-kyoto",
        "tokyo-2026-04": "2026-04-tokyo",
        "okinawa-2026-07": "2026-07-okinawa"
      }
    },
    {
      id: "korea",
      name: "韓國",
      flag: "🇰🇷",
      path: "atlas/korea/",
      cover: "atlas/korea/assets/korea-map.webp",
      tripsLabel: "3 趟・15 站",
      subtitle: "釜山慶州大邱、首爾夜遊與濟州島牛島",
      external: false,
      tripLinks: {
        "busan-2023": "2023-06-busan",
        "seoul-2023": "2023-08-seoul",
        "jeju-2024": "2024-08-jeju"
      }
    },
    {
      id: "hk-macau",
      name: "港澳",
      flag: "🇭🇰",
      path: "atlas/hk-macau/",
      cover: "atlas/hk-macau/assets/hk-macau-map.webp",
      tripsLabel: "3 輯・18 站",
      subtitle: "香港 3 日深度行與港澳經典踩點補錄",
      external: false,
      tripLinks: {
        "hk-2025": "2025-10-hongkong",
        "hk-archive": "wd-vis-39",
        "macau-archive": "wd-vis-27"
      }
    },
    {
      id: "southeast-asia",
      name: "東南亞＆馬爾地夫",
      flag: "🌴",
      path: "atlas/southeast-asia/",
      cover: "atlas/southeast-asia/assets/southeast-asia-map.webp",
      tripsLabel: "5 輯・12 站",
      subtitle: "曼谷芭達雅沙美大城清邁、新加坡、馬爾地夫與吳哥窟",
      external: false,
      tripLinks: {
        "mv-sg-2025": "2025-01-maldives",
        "thailand-2026": "2026-02-thailand",
        "bangkok-2026-07": "2026-07-thailand-transit",
        "chiangmai-2026-10": "2026-07-thailand-transit",
        "cambodia-archive": "wd-vis-19"
      },
      tripLabels: {
        "bangkok-2026-07": "曼谷停留",
        "chiangmai-2026-10": "清邁古城",
        "mv-sg-2025": "馬爾地夫＆新加坡"
      },
      stopTripOverrides: {
        "sea-sg-changi": "2025-01-singapore",
        "sea-sg-marina": "2025-01-singapore",
        "sea-sg-sentosa": "2025-01-singapore"
      }
    },
    {
      id: "europe",
      name: "歐洲",
      flag: "🇪🇺",
      path: "atlas/europe/",
      cover: "atlas/europe/assets/europe-map.webp",
      tripsLabel: "5 趟・44 站",
      subtitle: "義大利、英蘇格蘭、比荷、暑期交換與東西南歐",
      external: false,
      tripLinks: {
        "italy-2023": "2023-07-italy",
        "uk-2024": "2024-07-uk",
        "benelux-2025": "2025-05-us-benelux",
        "exchange-2025": "2025-06-europe-exchange",
        "europe-2026": "2026-09-europe"
      },
      tripLabels: {
        "benelux-2025": "比利時・荷蘭"
      }
    },
    {
      id: "north-america",
      name: "北美洲",
      flag: "🇺🇸",
      path: "atlas/north-america/",
      cover: "atlas/north-america/assets/north-america-map.webp",
      tripsLabel: "3 趟・23 站",
      subtitle: "美加東經典、美西公路與美東都會藝文",
      external: false,
      tripLinks: {
        "east-2023": "2023-08-us-canada-east",
        "west-2023": "2023-12-usa-west",
        "east-2025": "2025-05-us-benelux"
      },
      tripLabels: {
        "east-2025": "美東都會藝文"
      }
    },
    {
      id: "africa",
      name: "非洲＆模里西斯",
      flag: "🦁",
      path: "atlas/africa/",
      cover: "atlas/africa/assets/africa-map.webp",
      tripsLabel: "2 趟・14 站",
      subtitle: "肯亞坦尚尼亞遊獵大環線與印度洋跳島",
      external: false,
      tripLinks: {
        "safari-2026": "2026-07-africa",
        "mauritius-2026": "2026-07-africa"
      },
      tripLabels: {
        "safari-2026": "東非肯坦遊獵",
        "mauritius-2026": "模里西斯度假"
      }
    },
    {
      id: "south-america",
      name: "南美洲（2027 規劃）",
      flag: "🌎",
      path: "https://molin-food.github.io/south-america-map/",
      cover: "assets/mumu/mumu_14_warrior_sticker_256.png",
      tripsLabel: "5 國・13 站",
      subtitle: "巴塔哥尼亞、伊瓜蘇、馬丘比丘與天空之鏡",
      external: true
    }
  ];

  const REVERSE_EXTRAS = {
    "2025-01-singapore": [
      { atlasId: "southeast-asia", storyTripId: "mv-sg-2025", label: "馬爾地夫＆新加坡" }
    ]
  };

  function resolveDiaryTripId(atlasId, storyTripId, stopId) {
    const entry = ATLAS_REGISTRY.find(e => e.id === atlasId);
    if (!entry) return "";
    if (stopId && entry.stopTripOverrides && entry.stopTripOverrides[stopId]) {
      return entry.stopTripOverrides[stopId];
    }
    if (storyTripId && entry.tripLinks && entry.tripLinks[storyTripId]) {
      return entry.tripLinks[storyTripId];
    }
    return "";
  }

  function findStoryTripsByDiaryId(diaryTripId) {
    if (!diaryTripId) return [];
    const hits = [];
    const seen = new Set();
    ATLAS_REGISTRY.forEach(entry => {
      if (!entry || entry.external || !entry.tripLinks) return;
      Object.keys(entry.tripLinks).forEach(stId => {
        if (entry.tripLinks[stId] === diaryTripId) {
          const key = entry.id + ":" + stId;
          if (seen.has(key)) return;
          seen.add(key);
          hits.push({
            atlasId: entry.id,
            name: entry.name,
            flag: entry.flag,
            path: entry.path,
            storyTripId: stId,
            label: (entry.tripLabels && entry.tripLabels[stId]) || ""
          });
        }
      });
    });
    (REVERSE_EXTRAS[diaryTripId] || []).forEach(ex => {
      const entry = ATLAS_REGISTRY.find(e => e.id === ex.atlasId);
      if (!entry || entry.external) return;
      const key = entry.id + ":" + ex.storyTripId;
      if (seen.has(key)) return;
      seen.add(key);
      hits.push({
        atlasId: entry.id,
        name: entry.name,
        flag: entry.flag,
        path: entry.path,
        storyTripId: ex.storyTripId,
        label: ex.label || (entry.tripLabels && entry.tripLabels[ex.storyTripId]) || ""
      });
    });
    return hits;
  }

  function resolveAtlasUrl(entry, basePrefix) {
    if (!entry || !entry.path) return "#";
    if (entry.external || /^https?:\/\//i.test(entry.path)) return entry.path;
    const prefix = typeof basePrefix === "string" ? basePrefix : "";
    return prefix + entry.path.replace(/^\/+/, "");
  }

  function resolveAtlasCover(entry, basePrefix) {
    if (!entry || !entry.cover) return "";
    if (/^https?:\/\//i.test(entry.cover)) return entry.cover;
    const prefix = typeof basePrefix === "string" ? basePrefix : "";
    return prefix + entry.cover.replace(/^\/+/, "");
  }

  window.ATLAS_REGISTRY = ATLAS_REGISTRY;
  window.ATLAS_REVERSE_EXTRAS = REVERSE_EXTRAS;
  window.resolveAtlasUrl = resolveAtlasUrl;
  window.resolveAtlasCover = resolveAtlasCover;
  window.resolveDiaryTripId = resolveDiaryTripId;
  window.findStoryTripsByDiaryId = findStoryTripsByDiaryId;
})();
