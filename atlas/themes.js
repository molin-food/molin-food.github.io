/* ============================================================================
 * 美食地圖 3D 地球與多區域主題設定 (atlas/themes.js)
 * - 16 款姆姆貼圖對應與情境挑圖
 * - 全球 & 十大區域（含南美預覽）鏡頭參數與座標分區
 * - 區域專屬 MapLibre 向量地圖即時換膚（羊皮紙 / 文藝復興 / 日式和紙 / 韓風都會 / 維港旅誌 / 熱帶都會 / 現代摩登 / 台味復古 / 草原探險 / 亞洲秘境）
 * ============================================================================ */
(function () {
  "use strict";

  const BASE = typeof window.ATLAS_BASE === "string" ? window.ATLAS_BASE : "./";

  const MUMU_STICKERS = {
    front:     { src: BASE + "assets/mumu/mumu_01_front_sticker_256.png",     label: "探險家姆姆", quote: "準備出發囉！轉動地球找靈感～" },
    lying:     { src: BASE + "assets/mumu/mumu_02_lying_sticker_256.png",     label: "悠閒躺躺姆", quote: "慢旅步調最舒服，先躺平再逛！" },
    hippo:     { src: BASE + "assets/mumu/mumu_03_hippo_sticker_256.png",     label: "河馬探險姆", quote: "非洲大草原與野生動物我來了！" },
    arab:      { src: BASE + "assets/mumu/mumu_04_arab_sticker_256.png",      label: "沙漠旅人姆", quote: "荒漠與鹽沼陽光刺眼，記得防曬！" },
    santa:     { src: BASE + "assets/mumu/mumu_05_santa_sticker_256.png",     label: "冬日節慶姆", quote: "浪漫氣氛拉滿，逛街喝熱飲最適合！" },
    darkface:  { src: BASE + "assets/mumu/mumu_06_darkface_sticker_256.png",  label: "眼神死姆姆", quote: "這家口味跟我不太合拍…參考看看就好" },
    battle:    { src: BASE + "assets/mumu/mumu_07_battle_sticker_256.png",    label: "熱血出發姆", quote: "這趟挑戰行程太猛啦，全速前進！" },
    arthur:    { src: BASE + "assets/mumu/mumu_08_arthur_sticker_256.png",    label: "亞瑟騎士姆", quote: "穿梭歐洲古城與文藝復興殿堂！" },
    ninja:     { src: BASE + "assets/mumu/mumu_09_ninja_sticker_256.png",     label: "和風忍者姆", quote: "潛行日本巷弄與古剎神社中～" },
    scarf:     { src: BASE + "assets/mumu/mumu_10_scarf_sticker_256.png",     label: "圍巾保暖姆", quote: "高海拔／冷風警報，圍巾圍緊一點！" },
    notbad:    { src: BASE + "assets/mumu/mumu_11_notbad_sticker_256.png",    label: "覺得不錯姆", quote: "水準在線！這家可以收進口袋名單" },
    verygood:  { src: BASE + "assets/mumu/mumu_12_verygood_sticker_256.png",  label: "覺得很好姆", quote: "大推！這趟吃下來很滿意！" },
    excellent: { src: BASE + "assets/mumu/mumu_13_excellent_sticker_256.png", label: "覺得優秀姆", quote: "滿分級神店！一定要再回訪！" },
    warrior:   { src: BASE + "assets/mumu/mumu_14_warrior_sticker_256.png",   label: "安地斯戰士姆", quote: "翻山越嶺也要看這片世界級奇景！" },
    peek:      { src: BASE + "assets/mumu/mumu_15_peek_sticker_256.png",      label: "偷看探頭姆", quote: "巷口好像飄來熟悉的香味…" },
    boss:      { src: BASE + "assets/mumu/mumu_16_boss_sticker_256.png",      label: "墨鏡大爺姆", quote: "今天氣場全開，直接進場享受！" }
  };

  const REGIONS = [
    {
      id: "global",
      name: "全球",
      flag: "🌍",
      theme: "parchment",
      badge: "🗺️ 復古羊皮紙",
      subtitle: "拖曳旋轉 3D 地球儀，點擊任一洲域或下方傳送門立即放大導覽",
      center: [115, 22],
      zoom: 1.58,
      pitch: 16,
      bearing: 0,
      mumu: "front",
      medallionLngLat: null
    },
    {
      id: "taiwan",
      name: "台灣",
      flag: "🇹🇼",
      theme: "taiwan",
      badge: "🏮 台味復古磁磚",
      subtitle: "2,600+ 間台灣巷弄美食與島嶼旅行紀實",
      center: [120.95, 23.75],
      zoom: 7.05,
      pitch: 34,
      bearing: -4,
      mumu: "peek",
      medallionLngLat: [121.6, 23.8],
      medallionOffset: [58, 22]
    },
    {
      id: "japan",
      name: "日本",
      flag: "🇯🇵",
      theme: "japan",
      badge: "⛩️ 和風和紙藍染",
      subtitle: "京都楓葉、東京櫻花、拉麵與百選名所深度導覽",
      center: [136.8, 35.8],
      zoom: 5.15,
      pitch: 34,
      bearing: -6,
      mumu: "ninja",
      medallionLngLat: [138.2, 36.0],
      medallionOffset: [78, -6],
      storyUrl: BASE + "atlas/japan/",
      storyLabel: "🗺️ 開啟日本手繪互動地圖 ↗"
    },
    {
      id: "korea",
      name: "韓國",
      flag: "🇰🇷",
      theme: "korea",
      badge: "🏯 都會亮白韓風",
      subtitle: "釜山・慶州・大邱・首爾夜遊與濟州島牛島三趟深度導覽",
      center: [127.8, 35.8],
      zoom: 5.75,
      pitch: 32,
      bearing: 0,
      mumu: "front",
      medallionLngLat: [127.8, 36.3],
      medallionOffset: [2, -48],
      storyUrl: BASE + "atlas/korea/",
      storyLabel: "🗺️ 開啟韓國手繪互動地圖 ↗"
    },
    {
      id: "hk-macau",
      name: "港澳",
      flag: "🇭🇰",
      theme: "hk-macau",
      badge: "🏙️ 亮白維港旅誌",
      subtitle: "2025 香港 3 日深度行、維多利亞港、太平山、沙田馬場與澳門大三巴威尼斯人",
      center: [113.92, 22.30],
      zoom: 9.2,
      pitch: 30,
      bearing: 0,
      mumu: "excellent",
      medallionLngLat: [114.0, 22.3],
      medallionOffset: [-42, -6],
      storyUrl: BASE + "atlas/hk-macau/",
      storyLabel: "🗺️ 開啟港澳手繪互動地圖 ↗"
    },
    {
      id: "southeast-asia",
      name: "東南亞",
      flag: "🌴",
      theme: "southeast-asia",
      badge: "🏝️ 熱帶都會旅誌",
      subtitle: "泰國曼谷芭達雅沙美大城清邁、新加坡、馬爾地夫與吳哥窟",
      center: [101.5, 11.5],
      zoom: 3.95,
      pitch: 24,
      bearing: 0,
      mumu: "lying",
      medallionLngLat: [101.2, 12.8],
      medallionOffset: [-18, 34],
      storyUrl: BASE + "atlas/southeast-asia/",
      storyLabel: "🗺️ 開啟東南亞手繪互動地圖 ↗"
    },
    {
      id: "europe",
      name: "歐洲",
      flag: "🇪🇺",
      theme: "europe",
      badge: "🏛️ 文藝復興燙金",
      subtitle: "跨國鐵道、古堡小鎮、義法瑞奧捷英西歐深度遊記",
      center: [10.5, 48.0],
      zoom: 4.05,
      pitch: 28,
      bearing: 0,
      mumu: "arthur",
      medallionLngLat: [11.0, 48.5],
      storyUrl: BASE + "atlas/europe/",
      storyLabel: "🗺️ 開啟歐洲手繪互動地圖 ↗"
    },
    {
      id: "north-america",
      name: "北美洲",
      flag: "🇺🇸",
      theme: "north-america",
      badge: "🏙️ 現代都會摩登",
      subtitle: "2023 美加東、2023 美西國家公園與 2025 美東都會三趟旅程導覽",
      center: [-98.5, 39.2],
      zoom: 3.15,
      pitch: 24,
      bearing: 0,
      mumu: "boss",
      medallionLngLat: [-99.0, 40.5],
      storyUrl: BASE + "atlas/north-america/",
      storyLabel: "🗺️ 開啟北美手繪互動地圖 ↗"
    },
    {
      id: "south-america",
      name: "南美洲",
      flag: "🌎",
      theme: "south-america",
      badge: "🧭 2027 探險羊皮紙",
      subtitle: "2027 南美五國 360° 大滿貫：巴塔哥尼亞、伊瓜蘇、馬丘比丘與天空之鏡",
      center: [-66.5, -24.5],
      zoom: 2.95,
      pitch: 28,
      bearing: 0,
      mumu: "warrior",
      medallionLngLat: [-63.0, -22.0],
      externalUrl: "https://molin-food.github.io/south-america-map/"
    },
    {
      id: "africa",
      name: "非洲",
      flag: "🦁",
      theme: "africa",
      badge: "🌅 草原日落大地",
      subtitle: "肯亞、坦尚尼亞動物大遷徙與模里西斯印度洋跳島",
      center: [38.5, -5.0],
      zoom: 4.15,
      pitch: 28,
      bearing: 0,
      mumu: "hippo",
      medallionLngLat: [36.5, -3.5],
      medallionOffset: [0, 8],
      storyUrl: BASE + "atlas/africa/",
      storyLabel: "🗺️ 開啟非洲手繪互動地圖 ↗"
    },
    {
      id: "other-asia",
      name: "中東・其他",
      flag: "🇦🇪",
      theme: "other-asia",
      badge: "🏜️ 沙漠奢華與亞洲秘境",
      subtitle: "阿聯酋杜拜・阿布達比・沙迦與亞洲其他精選足跡",
      center: [55.1, 25.0],
      zoom: 7.2,
      pitch: 28,
      bearing: 0,
      mumu: "arab",
      medallionLngLat: [55.27, 25.20],
      medallionOffset: [-14, -18]
    }
  ];

  const REGION_BY_ID = Object.fromEntries(REGIONS.map(r => [r.id, r]));

  /**
   * 精準判斷座標所屬區域（特別區分韓國與日本、沖繩與台灣）
   */
  function classifyCoord(lat, lng, extraMeta) {
    if (typeof lat !== "number" || typeof lng !== "number" || Number.isNaN(lat) || Number.isNaN(lng)) {
      return null;
    }
    const metaText = extraMeta ? String(extraMeta) : "";
    // 先依明確國別標籤判斷韓國，避免落入日本矩形邊界
    if (/韓國|首爾|釜山|濟州|慶州|大邱|🇰🇷/.test(metaText) && !/🇯🇵|日本|東京|大阪|京都|沖繩/.test(metaText)) {
      return "korea";
    }
    // 台灣（含澎湖、金門、馬祖、蘭嶼綠島）
    if (lat >= 21.5 && lat <= 26.5 && lng >= 118.0 && lng <= 122.6) {
      return "taiwan";
    }
    // 南韓（半島 + 濟州島精確排除，避免被日本涵蓋）
    if (lat >= 33.0 && lat <= 38.7 && lng >= 124.5 && lng <= 129.65) {
      return "korea";
    }
    // 日本（沖繩群島 + 本州九州四國北海道）
    const inOkinawa = lat >= 24.0 && lat <= 29.2 && lng > 122.6 && lng <= 131.6;
    const inJapanMain = lat > 29.2 && lat <= 46.0 && lng >= 129.2 && lng <= 146.5;
    if (inOkinawa || inJapanMain) {
      return "japan";
    }
    // 港澳（香港、澳門）
    if ((lat >= 22.05 && lat <= 22.58 && lng >= 113.46 && lng <= 114.42) || /香港|澳門|🇭🇰|🇲🇴/.test(metaText)) {
      return "hk-macau";
    }
    // 阿聯酋／中東（杜拜、阿布達比、沙迦，務必放在非洲判斷前避免誤分進非洲）
    if ((lat >= 22.0 && lat <= 26.5 && lng >= 51.0 && lng <= 56.6) || /阿聯酋|杜拜|阿布達比|沙迦|中東|🇦🇪/.test(metaText)) {
      return "other-asia";
    }
    // 歐洲（含冰島、英國、西班牙、希臘）
    if (lat >= 34.0 && lat <= 72.0 && lng >= -12.5 && lng <= 42.0) {
      return "europe";
    }
    // 北美洲（美國含夏威夷/阿拉斯加、加拿大、墨西哥）
    if (lat >= 14.5 && lat <= 72.0 && lng >= -168.0 && lng <= -52.0) {
      return "north-america";
    }
    // 南美洲
    if (lat >= -58.0 && lat <= 14.5 && lng >= -84.0 && lng <= -34.0) {
      return "south-america";
    }
    // 非洲（含模里西斯 57.5°E）
    if (lat >= -36.5 && lat <= 34.0 && lng >= -20.0 && lng <= 65.0) {
      return "africa";
    }
    // 東南亞與馬爾地夫（泰國、柬埔寨、新加坡、馬爾地夫）
    const inMaldives = lat >= -1.0 && lat <= 7.5 && lng >= 72.4 && lng <= 73.9;
    const inSingapore = lat >= 1.1 && lat <= 1.5 && lng >= 103.5 && lng <= 104.1;
    const inMainlandSEA = lat >= 5.5 && lat <= 20.6 && lng >= 97.3 && lng <= 107.8;
    if (inMaldives || inSingapore || inMainlandSEA || /泰國|曼谷|清邁|芭達雅|沙美|大城|新加坡|柬埔寨|吳哥|馬爾地夫|🇹🇭|🇸🇬|🇰🇭|🇲🇻/.test(metaText)) {
      return "southeast-asia";
    }
    return "other-asia";
  }

  function regionForCityOrGroup(label) {
    const s = String(label || "").replace(/^@/, "").trim();
    if (!s) return null;
    if (/^(日本|關西|九州|四國|東北)$/.test(s)) return "japan";
    if (/^(台灣|六都)$/.test(s)) return "taiwan";
    if (/^(歐洲|英國|義大利|德國|瑞士|奧地利|法國|西班牙|捷克|荷蘭|比利時|匈牙利|斯洛維尼亞)$/.test(s)) return "europe";
    if (/^(北美|北美洲|美西|美東|美國|加拿大)$/.test(s)) return "north-america";
    if (/^(南美|南美洲)$/.test(s)) return "south-america";
    if (/^(非洲|肯亞|坦尚尼亞)$/.test(s)) return "africa";
    if (/^(韓國|首爾|釜山|濟州|慶州|大邱)$/.test(s)) return "korea";
    if (/^(港澳|香港|澳門)$/.test(s)) return "hk-macau";
    if (/^(東南亞|泰國|曼谷|清邁|芭達雅|沙美島|新加坡|馬爾地夫|柬埔寨)$/.test(s)) return "southeast-asia";
    if (/^(其他亞洲|中東・其他|中東|阿聯酋|杜拜|阿布達比|沙迦)$/.test(s)) return "other-asia";
    for (let i = 0; i < TWO_STEP_CATALOG.length; i++) {
      const cat = TWO_STEP_CATALOG[i];
      if (cat.cities.some(c => c.name === s) || cat.subregions.some(sr => sr.name === s)) {
        return cat.id;
      }
    }
    return null;
  }

  function getTripRegions(trip, spotMap) {
    const found = new Set();
    const meta = (trip.country || "") + " " + (trip.flags || []).join("");
    if (trip.group === "台灣") found.add("taiwan");
    (trip.days || []).forEach(day => {
      (day.blocks || []).forEach(b => {
        if (b.t === "spot" && b.id && spotMap[b.id]) {
          const sp = spotMap[b.id];
          const rg = classifyCoord(sp.lat, sp.lng, meta + " " + (sp.icon || ""));
          if (rg) found.add(rg);
        }
      });
    });
    if (!found.size && Array.isArray(trip.box) && trip.box.length === 4) {
      const clat = (trip.box[0] + trip.box[1]) / 2;
      const clng = (trip.box[2] + trip.box[3]) / 2;
      const rg = classifyCoord(clat, clng, meta);
      if (rg) found.add(rg);
    }
    if (!found.size) {
      if (/日本|東京|京都|大阪|沖繩|九州|北海道|🇯🇵/.test(meta)) found.add("japan");
      else if (/韓國|首爾|釜山|濟州|慶州|大邱|🇰🇷/.test(meta)) found.add("korea");
      else if (/香港|澳門|🇭🇰|🇲🇴/.test(meta)) found.add("hk-macau");
      else if (/阿聯酋|杜拜|阿布達比|沙迦|🇦🇪/.test(meta)) found.add("other-asia");
      else if (/英國|義|奧|德|瑞|法|西|捷|🇬🇧|🇮🇹|🇫🇷|🇪🇸|🇨🇭/.test(meta)) found.add("europe");
      else if (/美|加|🇺🇸|🇨🇦/.test(meta)) found.add("north-america");
      else if (/非|肯亞|坦尚尼亞|🇰🇪|🇹🇿/.test(meta)) found.add("africa");
      else if (/泰|新加坡|柬埔寨|馬爾地夫|🇹🇭|🇸🇬|🇰🇭|🇲🇻/.test(meta)) found.add("southeast-asia");
      else found.add("other-asia");
    }
    return Array.from(found);
  }

  function pickMumuForRestaurant(r, regionId) {
    const rating = Number(r && (r.rating || r.score) || 0);
    if (rating >= 4.5) return "excellent";
    if (rating >= 4.0) return "verygood";
    if (rating >= 3.5) return "notbad";
    if (rating > 0 && rating < 3.0) return "darkface";
    const reg = REGION_BY_ID[regionId];
    return (reg && reg.mumu) || "peek";
  }

  const REGION_SPOT_MUMU = {
    "taiwan":        ["peek", "verygood", "front", "lying"],
    "japan":         ["ninja", "excellent", "peek", "scarf"],
    "korea":         ["front", "verygood", "excellent", "santa"],
    "hk-macau":      ["excellent", "verygood", "peek", "boss"],
    "southeast-asia":["lying", "verygood", "excellent", "boss"],
    "europe":        ["arthur", "santa", "boss", "verygood"],
    "north-america": ["boss", "front", "santa", "excellent"],
    "south-america": ["warrior", "scarf", "arab", "battle"],
    "africa":        ["hippo", "warrior", "battle", "arab"],
    "other-asia":    ["arab", "boss", "front", "verygood"],
    "global":        ["front", "battle", "verygood", "boss"]
  };

  function pickMumuForSpot(spot, regionId, idx) {
    const text = ((spot && (spot.name || spot.title || "")) + " " + (spot && (spot.subtitle || ""))).toLowerCase();
    if (/冰川|雪|高地|山|岳|山頂|海拔|冷|寒|雪景|fitz|torres|uyuni|jungfrau|少女峰/.test(text)) return "scarf";
    if (/沙漠|太陽|太陽門|沙|atacama|wadi|陽光/.test(text)) return "arab";
    if (/聖誕|市集|教堂|夜景|點燈|christmas/.test(text)) return "santa";
    if (/遊獵|草原|動物|河馬|犀牛|長頸鹿|safari|serengeti|mara/.test(text)) return "hippo";
    if (/城堡|皇宮|神殿|博物館|羅浮宮|大英|羅馬|雅典|castle|palace/.test(text)) return "arthur";
    if (/寺|神社|鳥居|京都|奈良|東京|富士山|淺草|嵐山/.test(text)) return "ninja";
    const pool = REGION_SPOT_MUMU[regionId] || REGION_SPOT_MUMU.global;
    return pool[(idx || 0) % pool.length];
  }

  /* ============================================================================
   * 8 種區域向量地圖色彩方案 (對應 OpenFreeMap liberty 圖層)
   * ============================================================================ */
  const MAP_THEMES = {
    "parchment": {
      skyColor: "#e6d2ae", horizonColor: "#f7eedb", fogColor: "#efe3ca",
      background: "#ece0c6",
      landResidential: "#e5d4b3",
      park: "#c9cfa6", wood: "#bac394", grass: "#d6dab5", sand: "#e7d4a8",
      water: "#9eb4b8", waterway: "#8fa7ac",
      roadMinor: "#f6efe0", roadSecondary: "#eedab2", roadPrimary: "#e3bc7c", roadMotorway: "#cf8c4e",
      roadCasing: "#a37b4b",
      building: "#d6c3a1", buildingOutline: "#b59d77",
      boundaryMajor: "#7c5330", boundaryMinor: "#a68560",
      labelColor: "#3a2515", labelHalo: "#faf2e1",
      naturalEarthOpacity: 0.42, naturalEarthSat: -0.35,
      routeDone: "#c68e32", routeActive: "#cf4224", routeGlow: "#e8b959",
      pinAccent: "#8d3626", pinSecondary: "#29598b"
    },
    "south-america": {
      skyColor: "#e5cfa8", horizonColor: "#f8efdc", fogColor: "#efe3ca",
      background: "#ede0c5",
      landResidential: "#e4d2af",
      park: "#c5cca0", wood: "#b2bd8e", grass: "#d5d8b2", sand: "#e9d29c",
      water: "#95afb3", waterway: "#84a0a5",
      roadMinor: "#f7efe0", roadSecondary: "#edd6a9", roadPrimary: "#dfb573", roadMotorway: "#c87b3e",
      roadCasing: "#9a7040",
      building: "#d5c19e", buildingOutline: "#b1966d",
      boundaryMajor: "#754c29", boundaryMinor: "#a17d57",
      labelColor: "#382214", labelHalo: "#fbf4e3",
      naturalEarthOpacity: 0.48, naturalEarthSat: -0.32,
      routeDone: "#c68e32", routeActive: "#cf4224", routeGlow: "#f3c76a",
      pinAccent: "#8d3626", pinSecondary: "#29598b"
    },
    "europe": {
      skyColor: "#dfd3c8", horizonColor: "#f7f1ea", fogColor: "#efe7dc",
      background: "#f2ece2",
      landResidential: "#e8dfd2",
      park: "#cbd5bf", wood: "#bcc9ae", grass: "#d8e0cb", sand: "#e9dec6",
      water: "#9fb5c7", waterway: "#8ea6ba",
      roadMinor: "#faf7f2", roadSecondary: "#f0e4cd", roadPrimary: "#dfbe8f", roadMotorway: "#b8745e",
      roadCasing: "#9e8571",
      building: "#ddd1c2", buildingOutline: "#bca993",
      boundaryMajor: "#6e2230", boundaryMinor: "#9e7b7e",
      labelColor: "#2d1a1f", labelHalo: "#fbf7f0",
      naturalEarthOpacity: 0.35, naturalEarthSat: -0.45,
      routeDone: "#b38b45", routeActive: "#8b1e2e", routeGlow: "#e3c07a",
      pinAccent: "#7a1f2b", pinSecondary: "#26466d"
    },
    "japan": {
      skyColor: "#d9e1e8", horizonColor: "#f5f1e8", fogColor: "#ece6da",
      background: "#f3efe6",
      landResidential: "#ebe5d8",
      park: "#cde0c7", wood: "#b4cfa9", grass: "#dce7cf", sand: "#ebe3ce",
      water: "#8aa7be", waterway: "#7a98b0",
      roadMinor: "#fcfaf5", roadSecondary: "#f0e8d7", roadPrimary: "#e0c99e", roadMotorway: "#c85a47",
      roadCasing: "#999388",
      building: "#dfd9ce", buildingOutline: "#bfb8ab",
      boundaryMajor: "#1f3a5f", boundaryMinor: "#6f8299",
      labelColor: "#1b2838", labelHalo: "#faf7f0",
      naturalEarthOpacity: 0.32, naturalEarthSat: -0.40,
      routeDone: "#295078", routeActive: "#c53d2f", routeGlow: "#d9a441",
      pinAccent: "#c53d2f", pinSecondary: "#1f3a5f"
    },
    "north-america": {
      skyColor: "#c8daf0", horizonColor: "#eef4fb", fogColor: "#e6eef8",
      background: "#f3f6fa",
      landResidential: "#e8edf4",
      park: "#cbe6cc", wood: "#b3d7b8", grass: "#d7ecd7", sand: "#f2ead4",
      water: "#8cb9e8", waterway: "#78a8dc",
      roadMinor: "#ffffff", roadSecondary: "#f7e6b7", roadPrimary: "#f7cc77", roadMotorway: "#ee8845",
      roadCasing: "#b0bac8",
      building: "#dde4ee", buildingOutline: "#b9c4d4",
      boundaryMajor: "#1d4ed8", boundaryMinor: "#93a5c2",
      labelColor: "#142136", labelHalo: "#ffffff",
      naturalEarthOpacity: 0.25, naturalEarthSat: -0.10,
      routeDone: "#2563eb", routeActive: "#e85d04", routeGlow: "#60a5fa",
      pinAccent: "#e85d04", pinSecondary: "#1d4ed8"
    },
    "taiwan": {
      skyColor: "#d6e5e0", horizonColor: "#faf4e8", fogColor: "#f3ecdf",
      background: "#f4ede0",
      landResidential: "#eae0cf",
      park: "#c4dec2", wood: "#a9cea8", grass: "#d4e6cf", sand: "#eadab8",
      water: "#7eb5b8", waterway: "#6fa6a9",
      roadMinor: "#fcf9f2", roadSecondary: "#f2e1bc", roadPrimary: "#eab875", roadMotorway: "#d95b2b",
      roadCasing: "#a38d74",
      building: "#dfd3c0", buildingOutline: "#bfb098",
      boundaryMajor: "#1d6f63", boundaryMinor: "#6d968e",
      labelColor: "#26211d", labelHalo: "#fcf8f0",
      naturalEarthOpacity: 0.34, naturalEarthSat: -0.25,
      routeDone: "#1d6f63", routeActive: "#d9480f", routeGlow: "#e8a848",
      pinAccent: "#d9480f", pinSecondary: "#1d6f63"
    },
    "africa": {
      skyColor: "#ecc89b", horizonColor: "#faecd5", fogColor: "#f2dec0",
      background: "#efe1c6",
      landResidential: "#e5d1af",
      park: "#cbd19d", wood: "#b4be7c", grass: "#d7daaa", sand: "#ecd09b",
      water: "#8bb0b5", waterway: "#7a9fa5",
      roadMinor: "#faf0de", roadSecondary: "#eed29e", roadPrimary: "#dfab64", roadMotorway: "#c45a28",
      roadCasing: "#9a764c",
      building: "#dac3a1", buildingOutline: "#b4966e",
      boundaryMajor: "#8c3b19", boundaryMinor: "#a97e57",
      labelColor: "#331e11", labelHalo: "#fcf3e2",
      naturalEarthOpacity: 0.45, naturalEarthSat: -0.20,
      routeDone: "#c27d2e", routeActive: "#b8431b", routeGlow: "#f0b454",
      pinAccent: "#b8431b", pinSecondary: "#3d5a3c"
    },
    "korea": {
      skyColor: "#d5e5f7", horizonColor: "#f8fafd", fogColor: "#f0f5fa",
      background: "#f4f6f9",
      landResidential: "#eaeff5",
      park: "#cce6cf", wood: "#b3d7b8", grass: "#d7ecd7", sand: "#f2ead4",
      water: "#95bde4", waterway: "#7faadc",
      roadMinor: "#ffffff", roadSecondary: "#f7e6b7", roadPrimary: "#f7cc77", roadMotorway: "#ee8845",
      roadCasing: "#b0bac8",
      building: "#dde4ee", buildingOutline: "#b9c4d4",
      boundaryMajor: "#1e4e79", boundaryMinor: "#93a5c2",
      labelColor: "#0f172a", labelHalo: "#ffffff",
      naturalEarthOpacity: 0.25, naturalEarthSat: -0.10,
      routeDone: "#1e4e79", routeActive: "#c93b2b", routeGlow: "#60a5fa",
      pinAccent: "#c93b2b", pinSecondary: "#1e4e79"
    },
    "southeast-asia": {
      skyColor: "#d8ecf2", horizonColor: "#f7fafc", fogColor: "#eef4f7",
      background: "#f4f7f9",
      landResidential: "#eaeef2",
      park: "#c7e6dc", wood: "#b0d9cb", grass: "#d5ebe3", sand: "#f2e7ce",
      water: "#95c7d4", waterway: "#82b7c7",
      roadMinor: "#ffffff", roadSecondary: "#f3e5c4", roadPrimary: "#ebbc74", roadMotorway: "#d97706",
      roadCasing: "#94a3b8",
      building: "#dfe5ec", buildingOutline: "#cbd5e1",
      boundaryMajor: "#0f766e", boundaryMinor: "#64748b",
      labelColor: "#0f172a", labelHalo: "#ffffff",
      naturalEarthOpacity: 0.30, naturalEarthSat: -0.25,
      routeDone: "#0f766e", routeActive: "#d97706", routeGlow: "#fbbf24",
      pinAccent: "#d97706", pinSecondary: "#0f766e"
    },
    "other-asia": {
      skyColor: "#d3e3e4", horizonColor: "#f7efe4", fogColor: "#efe7dc",
      background: "#f4ede4",
      landResidential: "#eae1d4",
      park: "#c5dfc8", wood: "#aed0b4", grass: "#d4e6d5", sand: "#ede0c3",
      water: "#84b7c2", waterway: "#74a8b4",
      roadMinor: "#fcfaf5", roadSecondary: "#f2e2c2", roadPrimary: "#e8bd7b", roadMotorway: "#d65d4f",
      roadCasing: "#9e8e7e",
      building: "#ded5c8", buildingOutline: "#beb3a3",
      boundaryMajor: "#0f766e", boundaryMinor: "#7b9d99",
      labelColor: "#1f2928", labelHalo: "#fcf9f2",
      naturalEarthOpacity: 0.35, naturalEarthSat: -0.22,
      routeDone: "#0f766e", routeActive: "#d9534f", routeGlow: "#e8a84c",
      pinAccent: "#c94a44", pinSecondary: "#0f766e"
    },
    "hk-macau": {
      skyColor: "#d7e7f0", horizonColor: "#f8fafc", fogColor: "#f1f5f9",
      background: "#f3f5f8",
      landResidential: "#eaeef3",
      park: "#cce3d8", wood: "#b4d4c5", grass: "#d9ebe2", sand: "#efe7d6",
      water: "#9cc2d4", waterway: "#86b3c8",
      roadMinor: "#ffffff", roadSecondary: "#e2e8f0", roadPrimary: "#cbd5e1", roadMotorway: "#c84b31",
      roadCasing: "#94a3b8",
      building: "#dde3eb", buildingOutline: "#cbd5e1",
      boundaryMajor: "#1b3b5a", boundaryMinor: "#64748b",
      labelColor: "#0f172a", labelHalo: "#ffffff",
      naturalEarthOpacity: 0.28, naturalEarthSat: -0.25,
      routeDone: "#1b3b5a", routeActive: "#c84b31", routeGlow: "#3b82f6",
      pinAccent: "#c84b31", pinSecondary: "#1b3b5a"
    }
  };

  function applyMapTheme(map, themeKey) {
    if (!map) return;
    const t = MAP_THEMES[themeKey] || MAP_THEMES.parchment;
    const setPaint = (layerId, prop, val) => {
      try {
        if (map.getLayer(layerId)) map.setPaintProperty(layerId, prop, val);
      } catch (_) {}
    };

    try {
      if (typeof map.setSky === "function") {
        map.setSky({
          "sky-color": t.skyColor,
          "sky-horizon-blend": 0.55,
          "horizon-color": t.horizonColor,
          "horizon-fog-blend": 0.65,
          "fog-color": t.fogColor,
          "fog-ground-blend": 0.35,
          "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 0.85, 5, 0.55, 7, 0]
        });
      }
    } catch (_) {}

    setPaint("background", "background-color", t.background);
    setPaint("natural_earth", "raster-opacity", ["interpolate", ["exponential", 1.5], ["zoom"], 0, t.naturalEarthOpacity, 6, 0.08]);
    setPaint("natural_earth", "raster-saturation", t.naturalEarthSat);

    setPaint("water", "fill-color", t.water);
    ["waterway_river", "waterway_other", "waterway_tunnel"].forEach(id => setPaint(id, "line-color", t.waterway));

    setPaint("park", "fill-color", t.park);
    setPaint("park_outline", "line-color", t.wood);
    setPaint("landcover_wood", "fill-color", t.wood);
    setPaint("landcover_grass", "fill-color", t.grass);
    setPaint("landcover_sand", "fill-color", t.sand);
    setPaint("landuse_residential", "fill-color", t.landResidential);

    ["road_minor", "bridge_street", "tunnel_minor"].forEach(id => setPaint(id, "line-color", t.roadMinor));
    ["road_secondary_tertiary", "bridge_secondary_tertiary", "tunnel_secondary_tertiary"].forEach(id => setPaint(id, "line-color", t.roadSecondary));
    ["road_trunk_primary", "bridge_trunk_primary", "tunnel_trunk_primary"].forEach(id => setPaint(id, "line-color", t.roadPrimary));
    ["road_motorway", "bridge_motorway", "tunnel_motorway"].forEach(id => setPaint(id, "line-color", t.roadMotorway));
    ["road_motorway_casing", "road_trunk_primary_casing", "road_secondary_tertiary_casing", "road_minor_casing"].forEach(id => setPaint(id, "line-color", t.roadCasing));

    setPaint("building", "fill-color", t.building);
    setPaint("building", "fill-outline-color", t.buildingOutline);
    setPaint("building-3d", "fill-extrusion-color", t.building);

    setPaint("boundary_2", "line-color", t.boundaryMajor);
    setPaint("boundary_3", "line-color", t.boundaryMinor);
    setPaint("boundary_disputed", "line-color", t.boundaryMajor);

    [
      "label_country_1", "label_country_2", "label_country_3",
      "label_state", "label_city_capital", "label_city", "label_town",
      "label_village", "label_other", "water_name_point_label", "water_name_line_label",
      "highway-name-major", "highway-name-minor"
    ].forEach(id => {
      setPaint(id, "text-color", t.labelColor);
      setPaint(id, "text-halo-color", t.labelHalo);
    });

    // 更新導覽路線顏色
    setPaint("route-done-line", "line-color", t.routeDone);
    setPaint("route-active-line", "line-color", t.routeActive);
    setPaint("route-glow-line", "line-color", t.routeGlow);
    setPaint("route-traveler-dot", "circle-color", t.routeActive);

    // 效能優化：隱藏冗餘的底圖 POI 與單行道箭頭，並將 3D 建築限制在近距離街道縮放
    ["poi_r20", "poi_r7", "poi_r1", "poi_transit", "road_one_way_arrow", "road_one_way_arrow_opposite"].forEach(id => {
      try {
        if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", "none");
      } catch (_) {}
    });
    try {
      if (map.getLayer("building-3d")) map.setLayerZoomRange("building-3d", 15, 24);
    } catch (_) {}
  }

  /* ============================================================================
   * 兩步驟目的地階層目錄（第一步：國家／洲；第二步：整區在最前面 ＋ 個別城市）
   * box 格式：[南, 北, 西, 東]
   * ============================================================================ */
  const TWO_STEP_CATALOG = [
    {
      id: "japan",
      name: "日本",
      flag: "🇯🇵",
      plannerRegion: "@日本",
      subregions: [
        { name: "關西", plannerToken: "@關西", box: [34.45, 35.35, 134.9, 136.0] },
        { name: "九州", plannerToken: "@九州", box: [30.9, 34.3, 128.5, 132.2] },
        { name: "四國", plannerToken: "@四國", box: [32.7, 34.5, 132.0, 134.8] },
        { name: "東北", plannerToken: "@東北", box: [37.0, 41.6, 139.0, 142.2] }
      ],
      cities: [
        { name: "東京", box: [35.5, 35.95, 139.3, 140.0] },
        { name: "京都", box: [34.85, 35.3, 135.5, 135.95] },
        { name: "大阪", box: [34.5, 34.85, 135.3, 135.7] },
        { name: "沖繩", box: [26.0, 27.0, 127.4, 128.5] },
        { name: "北海道", box: [41.4, 45.6, 139.3, 145.9] },
        { name: "奈良", box: [34.5, 34.8, 135.7, 135.95] },
        { name: "神戶", box: [34.6, 34.85, 134.95, 135.3] },
        { name: "橫濱", box: [35.3, 35.5, 139.5, 139.75] },
        { name: "富士山", box: [35.3, 35.6, 138.5, 139.0] },
        { name: "福岡", box: [33.4, 33.8, 130.2, 130.6] },
        { name: "熊本", box: [32.6, 33.0, 130.5, 131.0] },
        { name: "長崎", box: [32.6, 33.0, 129.7, 130.0] }
      ]
    },
    {
      id: "taiwan",
      name: "台灣",
      flag: "🇹🇼",
      plannerRegion: "@台灣",
      subregions: [
        { name: "六都", plannerToken: "@六都", metro6: true, box: [22.45, 25.32, 120.0, 122.02] }
      ],
      cities: [
        { name: "台北", metro: "台北", box: [24.96, 25.21, 121.45, 121.67] },
        { name: "新北", metro: "新北", box: [24.67, 25.30, 121.28, 122.01] },
        { name: "桃園", metro: "桃園", box: [24.58, 25.13, 120.98, 121.48] },
        { name: "台中", metro: "台中", box: [24.00, 24.44, 120.46, 121.45] },
        { name: "台南", metro: "台南", box: [22.88, 23.41, 120.02, 120.66] },
        { name: "高雄", metro: "高雄", box: [22.46, 23.48, 120.17, 121.05] },
        { name: "花蓮", box: [23.3, 24.3, 121.3, 121.8] },
        { name: "宜蘭", box: [24.3, 25.0, 121.4, 122.05] },
        { name: "台東", box: [22.3, 23.4, 120.8, 121.5] },
        { name: "基隆", box: [25.08, 25.2, 121.62, 121.82] },
        { name: "新竹", box: [24.5, 24.95, 120.8, 121.4] },
        { name: "苗栗", box: [24.2, 24.7, 120.6, 121.3] },
        { name: "南投", box: [23.6, 24.3, 120.6, 121.4] },
        { name: "彰化", box: [23.8, 24.2, 120.3, 120.7] },
        { name: "雲林", box: [23.5, 23.85, 120.1, 120.8] },
        { name: "嘉義", box: [23.2, 23.65, 120.1, 121.1] },
        { name: "屏東", box: [21.85, 22.9, 120.4, 121.0] },
        { name: "金門", box: [24.35, 24.6, 118.2, 118.55] }
      ]
    },
    {
      id: "europe",
      name: "歐洲",
      flag: "🇪🇺",
      plannerRegion: "@歐洲",
      subregions: [
        { name: "英國", plannerToken: "@英國", box: [49.8, 60.9, -8.7, 1.8] },
        { name: "義大利", plannerToken: "@義大利", box: [36.5, 47.1, 6.6, 18.6] },
        { name: "德國", plannerToken: "@德國", box: [47.2, 55.1, 5.8, 15.1] },
        { name: "瑞士", plannerToken: "@瑞士", box: [45.8, 47.9, 5.9, 10.6] },
        { name: "奧地利", plannerToken: "@奧地利", box: [46.3, 49.1, 9.5, 17.2] },
        { name: "法國", plannerToken: "@法國", box: [41.3, 51.2, -5.2, 9.6] },
        { name: "西班牙", plannerToken: "@西班牙", box: [36.0, 43.9, -9.5, 3.4] },
        { name: "捷克", plannerToken: "@捷克", box: [48.5, 51.1, 12.0, 18.9] },
        { name: "荷蘭", plannerToken: "@荷蘭", box: [50.7, 53.6, 3.3, 7.3] },
        { name: "比利時", plannerToken: "@比利時", box: [49.4, 51.6, 2.5, 6.5] },
        { name: "匈牙利", plannerToken: "@匈牙利", box: [45.7, 48.6, 16.1, 22.9] },
        { name: "斯洛維尼亞", plannerToken: "@斯洛維尼亞", box: [45.4, 46.9, 13.3, 16.6] }
      ],
      cities: [
        { name: "倫敦", box: [51.3, 51.7, -0.5, 0.3] },
        { name: "愛丁堡", box: [55.85, 56.0, -3.4, -3.0] },
        { name: "蘇格蘭高地", box: [56.2, 58.7, -7.0, -3.5] },
        { name: "湖區", box: [54.2, 54.7, -3.3, -2.7] },
        { name: "維也納", box: [48.1, 48.35, 16.2, 16.55] },
        { name: "薩爾茲堡", box: [47.7, 47.9, 12.95, 13.15] },
        { name: "哈修塔特", box: [47.4, 47.7, 13.4, 13.9] },
        { name: "布拉格", box: [49.95, 50.2, 14.2, 14.7] },
        { name: "庫倫洛夫", box: [48.75, 48.9, 14.2, 14.5] },
        { name: "柏林", box: [52.35, 52.7, 13.1, 13.7] },
        { name: "德勒斯登", box: [50.95, 51.2, 13.6, 13.9] },
        { name: "慕尼黑", box: [48.0, 48.3, 11.3, 11.8] },
        { name: "紐倫堡", box: [49.35, 49.55, 10.95, 11.25] },
        { name: "因特拉肯", box: [46.5, 46.75, 7.7, 8.3] },
        { name: "策馬特", box: [45.95, 46.1, 7.65, 7.8] },
        { name: "琉森", box: [46.95, 47.15, 8.2, 8.6] },
        { name: "伯恩", box: [46.9, 47.0, 7.35, 7.5] },
        { name: "米蘭", box: [45.35, 45.6, 9.0, 9.35] },
        { name: "威尼斯", box: [45.35, 45.55, 12.2, 12.6] },
        { name: "佛羅倫斯", box: [43.7, 43.85, 11.1, 11.4] },
        { name: "羅馬", box: [41.75, 42.0, 12.3, 12.7] },
        { name: "阿瑪菲海岸", box: [40.5, 40.7, 14.3, 14.7] },
        { name: "那不勒斯", box: [40.75, 40.95, 14.1, 14.4] },
        { name: "巴塞隆納", box: [41.3, 41.5, 2.0, 2.3] },
        { name: "阿姆斯特丹", box: [52.28, 52.45, 4.7, 5.1] },
        { name: "布魯塞爾", box: [50.78, 50.95, 4.25, 4.5] },
        { name: "布達佩斯", box: [47.4, 47.6, 18.9, 19.2] },
        { name: "盧比安納", box: [46.0, 46.12, 14.4, 14.6] },
        { name: "布萊德湖", box: [46.3, 46.45, 14.0, 14.2] }
      ]
    },
    {
      id: "north-america",
      name: "北美洲",
      flag: "🇺🇸",
      plannerRegion: "@北美",
      subregions: [
        { name: "美西", plannerToken: "@美西", box: [33.4, 39.5, -123.0, -111.0] },
        { name: "美東", plannerToken: "@美東", box: [38.5, 44.0, -80.0, -70.5] },
        { name: "美國", plannerToken: "@美國", box: [24.0, 49.5, -125.0, -66.5] },
        { name: "加拿大", plannerToken: "@加拿大", box: [41.6, 60.0, -141.0, -52.0] }
      ],
      cities: [
        { name: "紐約", box: [40.5, 40.95, -74.3, -73.7] },
        { name: "舊金山灣區", box: [37.2, 38.1, -122.6, -121.7] },
        { name: "洛杉磯", box: [33.6, 34.3, -118.7, -117.7] },
        { name: "拉斯維加斯", box: [35.9, 36.3, -115.4, -114.9] },
        { name: "大峽谷", box: [35.9, 37.2, -113.2, -111.4] },
        { name: "太浩湖", box: [38.8, 39.3, -120.3, -119.8] },
        { name: "波士頓", box: [42.2, 42.5, -71.2, -70.9] },
        { name: "華盛頓", box: [38.8, 39.0, -77.2, -76.9] },
        { name: "多倫多", box: [43.4, 43.9, -79.8, -79.2] },
        { name: "尼加拉瀑布", box: [43.0, 43.2, -79.2, -78.9] }
      ]
    },
    {
      id: "africa",
      name: "非洲",
      flag: "🦁",
      plannerRegion: "@非洲",
      subregions: [
        { name: "肯亞", plannerToken: "@肯亞", box: [-4.7, 5.0, 33.9, 41.9] },
        { name: "坦尚尼亞", plannerToken: "@坦尚尼亞", box: [-11.8, -1.0, 29.3, 40.5] }
      ],
      cities: [
        { name: "塞倫蓋蒂", box: [-4.0, -1.5, 33.5, 35.8] },
        { name: "安博塞利", box: [-2.9, -2.4, 37.0, 37.6] },
        { name: "馬賽馬拉", box: [-1.8, -1.0, 34.8, 35.5] },
        { name: "模里西斯", box: [-20.6, -19.9, 57.2, 57.9] }
      ]
    },
    {
      id: "korea",
      name: "韓國",
      flag: "🇰🇷",
      plannerRegion: "@韓國",
      fallbackCities: ["釜山", "慶州", "大邱", "首爾", "濟州島"],
      subregions: [],
      cities: [
        { name: "首爾", box: [37.3, 37.8, 126.7, 127.3] },
        { name: "釜山", box: [34.9, 35.4, 128.8, 129.4] },
        { name: "慶州", box: [35.7, 36.0, 129.1, 129.4] },
        { name: "大邱", box: [35.7, 36.0, 128.4, 128.8] },
        { name: "濟州島", box: [33.0, 33.7, 126.1, 127.0] }
      ]
    },
    {
      id: "hk-macau",
      name: "港澳",
      flag: "🇭🇰",
      plannerRegion: "@其他亞洲",
      fallbackCities: ["香港"],
      subregions: [],
      cities: [
        { name: "香港", box: [22.1, 22.6, 113.8, 114.5] }
      ]
    },
    {
      id: "southeast-asia",
      name: "東南亞",
      flag: "🌴",
      plannerRegion: "@其他亞洲",
      fallbackCities: ["曼谷", "清邁", "芭達雅", "沙美島", "新加坡", "馬爾地夫"],
      subregions: [
        { name: "泰國", plannerToken: "@泰國", box: [5.5, 20.6, 97.3, 105.6] }
      ],
      cities: [
        { name: "曼谷", box: [13.4, 14.1, 100.3, 101.0] },
        { name: "清邁", box: [18.5, 19.1, 98.7, 99.3] },
        { name: "芭達雅", box: [12.7, 13.1, 100.7, 101.1] },
        { name: "沙美島", box: [12.4, 12.7, 101.3, 101.6] },
        { name: "新加坡", box: [1.1, 1.5, 103.5, 104.1] },
        { name: "馬爾地夫", box: [-1.0, 7.5, 72.4, 73.9] }
      ]
    },
    {
      id: "other-asia",
      name: "中東・其他",
      flag: "🇦🇪",
      plannerRegion: "@其他亞洲",
      fallbackCities: ["杜拜", "阿布達比"],
      subregions: [],
      cities: [
        { name: "杜拜", box: [24.8, 25.4, 55.0, 55.6] },
        { name: "阿布達比", box: [24.2, 24.6, 54.2, 54.8] }
      ]
    }
  ];

  const TWO_STEP_BY_ID = Object.fromEntries(TWO_STEP_CATALOG.map(c => [c.id, c]));

  /* ============================================================================
   * 2027 南美五國 360° 大滿貫（與 https://molin-food.github.io/south-america-map/ 100% 同步）
   * ============================================================================ */
  const SOUTH_AMERICA_PREVIEW = {
    id: "2027-south-america-preview",
    title: "2027 南美五國 360° 大滿貫",
    flags: ["🇨🇱", "🇦🇷", "🇧🇷", "🇵🇪", "🇧🇴"],
    country: "智利、阿根廷、巴西、秘魯、玻利維亞",
    start: "2027-04-09",
    end: "2027-05-09",
    externalUrl: "https://molin-food.github.io/south-america-map/",
    summary: [
      "31 天 360° 零回頭大圓路線：智利 ➔ 阿根廷 ➔ 巴西 ➔ 秘魯 ➔ 玻利維亞 ➔ 智利阿塔卡馬。",
      "點選任一站點可切換姆姆解說，或點擊下方按鈕直接進入完整手繪羊皮紙專題網站！"
    ],
    stops: [
      { n: 1, date: "4/9", flag: "🇨🇱", name: "智利聖地牙哥 Santiago", subtitle: "安地斯雪山環抱的現代化首都｜免簽入境・城市散步調時差", climate: "10–22°C", lng: -70.6693, lat: -33.4489, elevation: "570 m", mumu: "front", notes: ["4/9 清晨抵達後飯店寄放行李，悠閒逛市區與搭纜車，品嘗海鮮與在地美食後早早回房休息。", "入住：市區優質連鎖飯店 NH Ciudad de Santiago。"] },
      { n: 2, date: "4/10 – 4/17", flag: "🇨🇱", name: "納塔萊斯港 & 百內國家公園", subtitle: "湖心景觀飯店 ＋ 官方全包式山屋步道（熱餐・床位・大型渡輪接駁）", climate: "0–10°C", lng: -73.0, lat: -50.9423, elevation: "150–900 m", mumu: "scarf", notes: ["4/11 沿湖遊覽大瀑布與雪山展望點，夜宿湖心小島飯店賞日落；4/12 寄放大行李並參加官方說明會。", "4/13–4/17 沿規劃完善的國家公園步道欣賞百內三塔、法國谷紅葉與格雷冰川，搭渡輪與巴士回鎮上慶祝。", "入住園內湖畔飯店 Hostería Pehoé，開窗即見雪山與湖泊。"] },
      { n: 3, date: "4/18 – 4/19", flag: "🇦🇷", name: "埃爾卡拉法特 & 莫雷諾大冰川", subtitle: "平緩森林木棧道 ＋ 大型雙冰川觀光遊船近距離賞藍冰", climate: "1–10°C", lng: -73.05, lat: -50.4967, elevation: "200–350 m", mumu: "scarf", notes: ["4/18 午後入住連棟小屋，黃昏賞鳥散步；4/19 搭大型遊船近賞雙冰川與紅葉森林，並漫步莫雷諾景觀棧道。", "登岸漫步平整安全的國家公園木棧道 2 小時，近看藍色萬年冰壁。"] },
      { n: 4, date: "4/20 – 4/21", flag: "🇦🇷", name: "查爾騰鎮 El Chaltén & 菲茨羅伊峰", subtitle: "歐風寧靜山谷小鎮連住兩晚｜瀑布短途散步 ＋ 滿山深秋楓紅映雪峰", climate: "-2–9°C", lng: -72.8868, lat: -49.3314, elevation: "400–1,170 m", mumu: "warrior", notes: ["4/20 抵達可愛山城入住，午後開車到森林瀑布口散步 10 分鐘拍照並登觀景台看鎮景。", "4/21 欣賞世界知名的菲茨羅伊峰秋色紅林與翡翠湖泊，晚上回鎮上吃熱騰騰晚餐好好睡一覺。", "入住整潔獨立小屋 Casa Uno 連住兩晚免搬行李。"] },
      { n: 5, date: "4/22 – 4/24", flag: "🇦🇷", name: "布宜諾斯艾利斯 & 彭巴草原莊園", subtitle: "優雅歐風市區連住三晚 ＋ 精緻探戈秀晚宴 ＋ 百年草原牧場觀光", climate: "14–24°C", lng: -58.3816, lat: -34.6037, elevation: "25 m", mumu: "boss", notes: ["4/22 傍晚抵達公寓入住吃牛排；4/23 漫步古典歐式建築與世界最美書店、欣賞阿根廷探戈舞秀。", "4/24 搭專車造訪百年彭巴草原莊園，看馬術表演、吃傳統炭烤午餐，傍晚七點早早回房休息。", "下榻綠蔭優雅的 Palermo 住宅精華區公寓連住 3 晚。"] },
      { n: 6, date: "4/25 – 4/26", flag: "🇦🇷🇧🇷", name: "伊瓜蘇雙側瀑布（園區小火車・直升機・鳥園）", subtitle: "一次看遍阿根廷與巴西兩側壯麗瀑布 ＋ 直升機高空賞瀑 ＋ 巨嘴鳥園", climate: "18–28°C", lng: -54.4367, lat: -25.6953, elevation: "190 m", mumu: "battle", notes: ["4/25 搭園區小火車與景觀步道欣賞壯觀瀑布群，傍晚入住市中心飯店享巴西晚餐。", "4/26 上午看巴西側寬銀幕瀑布全景，午後搭直升機從空中看彩虹水霧並參觀色彩繽紛的巨嘴鳥園。", "4/25 搭阿根廷園區小火車輕鬆賞魔鬼咽喉，傍晚宿巴西市中心飯店 SJ Tour。"] },
      { n: 7, date: "4/26 – 4/28", flag: "🇧🇷", name: "巴西里約熱內盧 Rio de Janeiro", subtitle: "Copacabana 海濱飯店 ＋ 全日專車觀光（基督像・百年咖啡廳・糖麵包山）", climate: "21–29°C", lng: -43.1729, lat: -22.9068, elevation: "0–710 m", mumu: "verygood", notes: ["4/27 全日由專業包車接送，輕鬆看遍救世基督像、彩繪階梯、百年古典咖啡廳與糖麵包山海港夕陽。", "4/28 上午在海濱大道悠閒散步喝咖啡、整理行李，午後搭專車赴機場。", "入住熱鬧著名的 Copacabana 海濱 Hotel Nacional Inn 連住 2 晚。"] },
      { n: 8, date: "4/28 – 4/29", flag: "🇵🇪", name: "秘魯利馬 Lima", subtitle: "世界文化遺產老城區 ＋ 太平洋海濱公園 ＋ 正宗秘魯海鮮料理", climate: "17–23°C", lng: -77.0428, lat: -12.0464, elevation: "0–150 m", mumu: "excellent", notes: ["4/28 晚間入住 Miraflores 海濱飯店；4/29 白天悠閒逛完歷史老城與海岸公園、吃午餐，傍晚搭機往庫斯科。", "品嘗聞名全球的秘魯清新海鮮料理與當地鮮榨果汁。"] },
      { n: 9, date: "4/29–4/30 & 5/2–5/3", flag: "🇵🇪", name: "庫斯科 Cusco & Palccoyo 平緩彩虹山", subtitle: "印加石砌美麗山城連住同一家旅宿 ＋ 5/3 輕鬆賞人少平坦的 Palccoyo 彩山", climate: "3–19°C", lng: -71.9675, lat: -13.5319, elevation: "3,400–4,900 m", mumu: "arthur", notes: ["4/30 上午辦妥正式簽證，午後在古都石板街慢走喝熱茶、看羊駝與傳統手工藝品。", "5/3 參加正規當地團前往風景平緩、遊客不多的 Palccoyo 彩色山丘欣賞七彩大地與雪山。", "前後兩段皆入住同一家含早餐精品飯店 Torre Dorada，並可寄放行李。"] },
      { n: 10, date: "5/1 – 5/2", flag: "🇵🇪", name: "聖谷・熱水鎮 & 天空之城馬丘比丘", subtitle: "專車遊覽印加聖谷 ＋ 玻璃景觀火車 ＋ 搭接駁車輕鬆造訪天空之城", climate: "11–22°C", lng: -72.545, lat: -13.1631, elevation: "2,040–2,430 m", mumu: "warrior", notes: ["5/1 暢遊聖谷梯田與古鎮，傍晚搭玻璃天窗觀光火車進入雲霧山谷熱水鎮住宿。", "5/2 清晨輕鬆參觀天空之城馬丘比丘與可愛草泥馬，午後搭火車悠閒返回庫斯科。", "5/1 入住海拔僅 2,040m 的山腳熱水鎮 Casa Inka B&B，溫暖好眠。"] },
      { n: 11, date: "5/4", flag: "🇧🇴", name: "玻利維亞拉巴斯 La Paz & 高空纜車", subtitle: "世界最長都會高空纜車網 ＋ 下榻老城中心藝術精品飯店", climate: "2–16°C", lng: -68.1193, lat: -16.4897, elevation: "3,640–4,100 m", mumu: "peek", notes: ["5/4 下午搭高空纜車欣賞立體山谷美景並散步殖民老街，傍晚早早回精品飯店休息。", "入住老城中心 Illampu Art Boutique Hotel，步行可逛老街與市集。"] },
      { n: 12, date: "5/5 – 5/6", flag: "🇧🇴", name: "烏尤尼鹽沼・天空之鏡 & 紅湖火烈鳥", subtitle: "口碑正規四驅車專業團（含住宿三餐與嚮導）｜鹽磚旅館・火烈鳥彩色湖", climate: "-10–13°C", lng: -67.4891, lat: -20.1338, elevation: "3,660–4,300 m", mumu: "battle", notes: ["5/5 暢遊純白無垠的烏尤尼鹽沼與天空之鏡夕陽，晚間入住特色鹽磚旅館。", "5/6 搭乘穩固四驅車欣賞火山群、彩色潟湖成群火烈鳥與天然紅湖，已備齊厚羽絨與暖暖包保暖。"] },
      { n: 13, date: "5/7 – 5/9", flag: "🇨🇱", name: "智利阿塔卡馬沙漠 San Pedro de Atacama", subtitle: "土磚風可愛小鎮連住兩晚｜月亮谷夕陽・天文望遠鏡賞銀河・彩虹谷與藍綠鹽湖", climate: "4–23°C", lng: -68.1997, lat: -22.9087, elevation: "2,408 m", mumu: "arab", notes: ["5/7 午後入住沙漠小鎮休息，傍晚賞月亮谷紅岩日落，晚間透過天文望遠鏡看清澈南半球銀河。", "5/8 上午訪七彩岩石的彩虹谷、下午看隱藏七色鹽湖夕陽；5/9 睡飽吃早午餐後搭門對門接駁車赴機場。", "入住乾淨溫馨附早餐的 Hostal Illari 連住 2 晚。"] }
    ]
  };

  window.ATLAS_CONFIG = {
    MUMU_STICKERS,
    REGIONS,
    REGION_BY_ID,
    TWO_STEP_CATALOG,
    TWO_STEP_BY_ID,
    MAP_THEMES,
    SOUTH_AMERICA_PREVIEW,
    classifyCoord,
    regionForCityOrGroup,
    getTripRegions,
    pickMumuForRestaurant,
    pickMumuForSpot,
    applyMapTheme
  };
  window.PROTO_CONFIG = window.ATLAS_CONFIG;
})();
