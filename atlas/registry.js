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
      external: false
    },
    {
      id: "korea",
      name: "韓國",
      flag: "🇰🇷",
      path: "atlas/korea/",
      cover: "atlas/korea/assets/korea-map.webp",
      tripsLabel: "3 趟・15 站",
      subtitle: "釜山慶州大邱、首爾夜遊與濟州島牛島",
      external: false
    },
    {
      id: "hk-macau",
      name: "港澳",
      flag: "🇭🇰",
      path: "atlas/hk-macau/",
      cover: "atlas/hk-macau/assets/hk-macau-map.webp",
      tripsLabel: "3 輯・18 站",
      subtitle: "香港 3 日深度行與港澳經典踩點補錄",
      external: false
    },
    {
      id: "southeast-asia",
      name: "東南亞＆馬爾地夫",
      flag: "🌴",
      path: "atlas/southeast-asia/",
      cover: "atlas/southeast-asia/assets/southeast-asia-map.webp",
      tripsLabel: "4 趟・11 站",
      subtitle: "曼谷芭達雅沙美大城清邁、新加坡與馬爾地夫",
      external: false
    },
    {
      id: "europe",
      name: "歐洲",
      flag: "🇪🇺",
      path: "atlas/europe/",
      cover: "atlas/europe/assets/europe-map.webp",
      tripsLabel: "5 趟・44 站",
      subtitle: "義大利、英蘇格蘭、比荷、暑期交換與東西南歐",
      external: false
    },
    {
      id: "north-america",
      name: "北美洲",
      flag: "🇺🇸",
      path: "atlas/north-america/",
      cover: "atlas/north-america/assets/north-america-map.webp",
      tripsLabel: "3 趟・23 站",
      subtitle: "美加東經典、美西公路與美東都會藝文",
      external: false
    },
    {
      id: "africa",
      name: "非洲＆模里西斯",
      flag: "🦁",
      path: "atlas/africa/",
      cover: "atlas/africa/assets/africa-map.webp",
      tripsLabel: "2 趟・14 站",
      subtitle: "肯亞坦尚尼亞遊獵大環線與印度洋跳島",
      external: false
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
  window.resolveAtlasUrl = resolveAtlasUrl;
  window.resolveAtlasCover = resolveAtlasCover;
})();
