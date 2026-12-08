/* 北美洲三趟旅程互動地圖資料檔 (由 MAIN 完整日記＋photos.js 校正對應，零低分負評・零價格・零私人資訊・含 15 座實景向量地標) */
window.STORY_ATLAS_DATA = {
  "id": "north-america",
  "title": "北美洲三趟旅程互動地圖",
  "globeBase": "../../globe/",
  "fallbackImage": "assets/fallback-toronto.webp",
  "viewBox": {
    "w": 1440,
    "h": 900
  },
  "baseMap": "assets/north-america-map.webp",
  "overview": {
    "badgesHtml": "<span class=\"pill pill-date\">🗓 2023/8 · 2023/12 · 2025/5</span><span class=\"pill pill-trip\" style=\"background:#24527a;\">🍁 2023 美加東 17日</span><span class=\"pill pill-trip\" style=\"background:#c04d29;\">🏜️ 2023 美西 17日</span><span class=\"pill pill-trip\" style=\"background:#2b6b4f;\">🏛️ 2025 美東 10日</span>",
    "title": "橫跨東西岸的三趟北美大冒險（44 天精華足跡）",
    "desc": "將 2023 美加東、2023 美西寒假國家公園與 2025 美東都會藝文濃縮在同一幅 WPA 復古國家公園公路畫冊！點選單趟路線自動放大聚焦東西岸，展開精選實拍照與 3.5★ 以上口碑美食。",
    "tourBtnLabel": "▶ 開啟 22 站全覽路線導覽",
    "kpis": [
      {
        "num": "3 趟",
        "lbl": "美加東西岸實錄"
      },
      {
        "num": "44 天",
        "lbl": "北美在地精華"
      },
      {
        "num": "16 站",
        "lbl": "城市與國家公園"
      },
      {
        "num": "150 張",
        "lbl": "精選實拍風景"
      }
    ]
  },
  "trips": [
    {
      "id": "east-2023",
      "name": "2023 美加東經典（17 天）",
      "shortName": "2023 美加東",
      "flag": "🇺🇸🇨🇦",
      "color": "#24527a",
      "dates": "2023/08/11 – 08/27",
      "daysCount": 17,
      "countrySummary": "🇺🇸 美國・🇨🇦 加拿大",
      "routeSummary": "波士頓 ➔ 紐約一訪 ➔ 尼加拉瀑布 ➔ 多倫多",
      "legendLabel": "2023 美加東 (17日)",
      "badgeMetric": "🇺🇸+🇨🇦",
      "badgeMetricLbl": "雙國四大名城",
      "summary": "首次踏上北美東岸！從哈佛與 MIT 紅磚校園起跑，經歷曼哈頓摩天高空與自由女神，再北上加拿大直擊尼加拉瀑布與多倫多離島夕陽。",
      "camera": {
        "cx": 77.2,
        "cy": 39.2,
        "scale": 2.35
      }
    },
    {
      "id": "west-2023",
      "name": "2023 美西寒假公路（17 天）",
      "shortName": "2023 美西",
      "flag": "🇺🇸",
      "color": "#c04d29",
      "dates": "2023/12/23 – 2024/01/08",
      "daysCount": 17,
      "countrySummary": "🇺🇸 美國西部三州",
      "routeSummary": "洛杉磯 ➔ 大峽谷・羚羊峽谷・賭城 ➔ 舊金山・太浩湖・矽谷・優勝美地・一號公路",
      "legendLabel": "2023 美西 (17日)",
      "badgeMetric": "4 大奇景",
      "badgeMetricLbl": "峽谷・雪山・海岸",
      "summary": "最豐富的美西冬季大循環！集齊好萊塢與 NBA 聖誕大戰、大峽谷與羚羊峽谷紅岩、賭城跨年前夕、舊金山 15 分鐘煙火、太浩湖滑雪、Apple 與史丹佛、優勝美地與加州一號公路！",
      "camera": {
        "cx": 19.2,
        "cy": 53.6,
        "scale": 2.55
      }
    },
    {
      "id": "east-2025",
      "name": "2025 美東都會藝文（10 天）",
      "shortName": "2025 美東",
      "flag": "🇺🇸",
      "color": "#2b6b4f",
      "dates": "2025/05/25 – 06/03",
      "daysCount": 10,
      "countrySummary": "🇺🇸 美國東岸（接續比荷段）",
      "routeSummary": "華盛頓 D.C. ➔ 巴爾的摩 Johns Hopkins & MSG NBA ➔ 紐約二訪",
      "legendLabel": "2025 美東 (10日)",
      "badgeMetric": "7 大館",
      "badgeMetricLbl": "博物館＆美術館馬拉松",
      "summary": "博物館與藝術靈魂拉滿的美東 10 日！橫掃 D.C. 國家廣場與史密森尼免費大館、約翰霍普金斯百年醫學圓頂、MSG NBA 季後賽，並以古根漢／大都會／百老匯《Chicago》與二刷 Peter Luger 收尾（6/4 起續飛歐洲比荷段）。",
      "camera": {
        "cx": 78.2,
        "cy": 46.5,
        "scale": 2.65
      }
    }
  ],
  "mumuSprites": {
    "front": "../../assets/mumu/mumu_01_front_sticker_256.png",
    "lying": "../../assets/mumu/mumu_02_lying_sticker_256.png",
    "hippo": "../../assets/mumu/mumu_03_hippo_sticker_256.png",
    "arab": "../../assets/mumu/mumu_04_arab_sticker_256.png",
    "santa": "../../assets/mumu/mumu_05_santa_sticker_256.png",
    "darkface": "../../assets/mumu/mumu_06_darkface_sticker_256.png",
    "battle": "../../assets/mumu/mumu_07_battle_sticker_256.png",
    "arthur": "../../assets/mumu/mumu_08_arthur_sticker_256.png",
    "ninja": "../../assets/mumu/mumu_09_ninja_sticker_256.png",
    "scarf": "../../assets/mumu/mumu_10_scarf_sticker_256.png",
    "notbad": "../../assets/mumu/mumu_11_notbad_sticker_256.png",
    "verygood": "../../assets/mumu/mumu_12_verygood_sticker_256.png",
    "excellent": "../../assets/mumu/mumu_13_excellent_sticker_256.png",
    "warrior": "../../assets/mumu/mumu_14_warrior_sticker_256.png",
    "peek": "../../assets/mumu/mumu_15_peek_sticker_256.png",
    "boss": "../../assets/mumu/mumu_16_boss_sticker_256.png"
  },
  "mumuPoseMeta": [
    {
      "key": "front",
      "name": "探險家姆姆",
      "badge": "美加東啟程",
      "target": "e23-boston",
      "desc": "從波士頓哈佛與 MIT 紅磚校園出發，展開美加東首趟之旅！"
    },
    {
      "key": "lying",
      "name": "悠閒躺躺姆",
      "badge": "跨州轉場",
      "target": "e23-leg-bos-nyc",
      "desc": "搭車慢步南下曼哈頓，養精蓄銳準備迎接摩天大樓群！"
    },
    {
      "key": "boss",
      "name": "墨鏡大爺姆",
      "badge": "曼哈頓氣場",
      "target": "e23-nyc",
      "desc": "自由女神、SUMMIT 鏡屋與百老匯連環登場，氣場全開！"
    },
    {
      "key": "battle",
      "name": "熱血出發姆",
      "badge": "衝刺瀑布",
      "target": "e23-leg-nyc-nia",
      "desc": "飛越紐約州北上五大湖區，奔向世界級大瀑布！"
    },
    {
      "key": "warrior",
      "name": "激流戰士姆",
      "badge": "尼加拉瀑布",
      "target": "e23-niagara",
      "desc": "乘 Niagara City Cruises 直衝水霧核心，感受雷鳴水勢！"
    },
    {
      "key": "notbad",
      "name": "覺得不錯姆",
      "badge": "安大略湖畔",
      "target": "e23-leg-nia-tor",
      "desc": "沿安大略湖濱花園一路逛進多倫多，步調愜意滿分！"
    },
    {
      "key": "arthur",
      "name": "古堡騎士姆",
      "badge": "多倫多城堡",
      "target": "e23-toronto",
      "desc": "登上 CN Tower 俯瞰多倫多，再訪百年優雅城堡 Casa Loma！"
    },
    {
      "key": "peek",
      "name": "偷看探頭姆",
      "badge": "好萊塢巡禮",
      "target": "w23-la",
      "desc": "天使之城聖誕假期登場！探頭找好萊塢星光大道名人手印～"
    },
    {
      "key": "darkface",
      "name": "眼神死姆姆",
      "badge": "長途拉車",
      "target": "w23-leg-la-gc",
      "desc": "跨越莫哈韋荒漠一路開向大峽谷，黃昏氣溫直逼零度凍手啦！"
    },
    {
      "key": "arab",
      "name": "紅岩旅人姆",
      "badge": "科羅拉多高原",
      "target": "w23-grandcanyon",
      "desc": "大峽谷南緣與東緣紅岩峭壁層疊壯闊，陽光下宛如史詩畫卷！"
    },
    {
      "key": "verygood",
      "name": "覺得很好姆",
      "badge": "羚羊與馬蹄",
      "target": "w23-antelope",
      "desc": "為廣角而生的羚羊峽谷光影＋科羅拉多河馬蹄灣大迴轉！"
    },
    {
      "key": "santa",
      "name": "冬日節慶姆",
      "badge": "賭城霓虹",
      "target": "w23-vegas",
      "desc": "Las Vegas 聖誕跨年氣氛拉滿，百樂宮噴泉與發光球體超夢幻！"
    },
    {
      "key": "ninja",
      "name": "灣區潛行姆",
      "badge": "加州轉場",
      "target": "w23-leg-las-sf",
      "desc": "從霓虹沙漠飛越內華達山脈，潛入舊金山灣區準備跨年！"
    },
    {
      "key": "excellent",
      "name": "覺得優秀姆",
      "badge": "跨年與勇士",
      "target": "w23-sf",
      "desc": "金門大橋、跨年 15 分鐘煙火秀加 Chase Center 近距離看 Curry！"
    },
    {
      "key": "scarf",
      "name": "圍巾保暖姆",
      "badge": "太浩湖滑雪",
      "target": "w23-tahoe",
      "desc": "戴緊圍巾雪鏡衝上 Heavenly 滑雪場，把加州粉雪滑個過癮！"
    },
    {
      "key": "hippo",
      "name": "自然探險姆",
      "badge": "優勝美地",
      "target": "w23-yosemite",
      "desc": "走進優勝美地花崗岩山谷與瀑布群，擁抱純淨北美荒野奇觀！"
    }
  ],
  "routes": [
    {
      "id": "r-e23-bos-nyc",
      "tripId": "east-2023",
      "order": 2,
      "mode": "road",
      "path": [
        [
          83.02,
          36.42
        ],
        [
          82.18,
          39.88
        ],
        [
          79.75,
          42.55
        ]
      ]
    },
    {
      "id": "r-e23-nyc-nia",
      "tripId": "east-2023",
      "order": 4,
      "mode": "flight",
      "path": [
        [
          79.75,
          42.55
        ],
        [
          77.05,
          38.8
        ],
        [
          73.15,
          39.45
        ]
      ]
    },
    {
      "id": "r-e23-nia-tor",
      "tripId": "east-2023",
      "order": 6,
      "mode": "road",
      "path": [
        [
          73.15,
          39.45
        ],
        [
          71.05,
          37.33
        ],
        [
          70.35,
          34.8
        ]
      ]
    },
    {
      "id": "r-w23-la-gc",
      "tripId": "west-2023",
      "order": 2,
      "mode": "road",
      "path": [
        [
          16.17,
          60.91
        ],
        [
          21.14,
          61.58
        ],
        [
          25.7,
          58.65
        ]
      ]
    },
    {
      "id": "r-w23-gc-ant",
      "tripId": "west-2023",
      "order": 4,
      "mode": "road",
      "path": [
        [
          25.7,
          58.65
        ],
        [
          27.45,
          57.33
        ],
        [
          27.6,
          55.6
        ]
      ]
    },
    {
      "id": "r-w23-ant-lv",
      "tripId": "west-2023",
      "order": 5,
      "mode": "road",
      "path": [
        [
          27.6,
          55.6
        ],
        [
          24.29,
          54.49
        ],
        [
          21.58,
          56.58
        ]
      ]
    },
    {
      "id": "r-w23-lv-sf",
      "tripId": "west-2023",
      "order": 6,
      "mode": "flight",
      "path": [
        [
          21.58,
          56.58
        ],
        [
          17.09,
          49.09
        ],
        [
          11.8,
          47.2
        ]
      ]
    },
    {
      "id": "r-w23-sf-tah",
      "tripId": "west-2023",
      "order": 8,
      "mode": "road",
      "path": [
        [
          11.8,
          47.2
        ],
        [
          13.5,
          45.3
        ],
        [
          16.0,
          45.8
        ]
      ]
    },
    {
      "id": "r-w23-tah-sil",
      "tripId": "west-2023",
      "order": 9,
      "mode": "road",
      "path": [
        [
          16.0,
          45.8
        ],
        [
          15.53,
          48.47
        ],
        [
          13.25,
          49.55
        ]
      ]
    },
    {
      "id": "r-w23-sil-yos",
      "tripId": "west-2023",
      "order": 10,
      "mode": "road",
      "path": [
        [
          13.25,
          49.55
        ],
        [
          14.95,
          48.83
        ],
        [
          16.45,
          49.7
        ]
      ]
    },
    {
      "id": "r-w23-yos-bs",
      "tripId": "west-2023",
      "order": 11,
      "mode": "road",
      "path": [
        [
          16.45,
          49.7
        ],
        [
          15.12,
          52.28
        ],
        [
          12.2,
          52.85
        ]
      ]
    },
    {
      "id": "r-e25-dc-bal",
      "tripId": "east-2025",
      "order": 2,
      "mode": "road",
      "path": [
        [
          75.6,
          49.85
        ],
        [
          75.97,
          48.15
        ],
        [
          77.55,
          47.45
        ]
      ]
    },
    {
      "id": "r-e25-bal-nyc",
      "tripId": "east-2025",
      "order": 3,
      "mode": "road",
      "path": [
        [
          77.55,
          47.45
        ],
        [
          79.65,
          44.4
        ],
        [
          80.35,
          43.15
        ]
      ]
    }
  ],
  "stops": [
    {
      "id": "e23-boston",
      "tripId": "east-2023",
      "order": 1,
      "type": "city",
      "badge": "1",
      "x": 83.02,
      "y": 36.42,
      "label": "波士頓",
      "title": "波士頓｜Harvard・MIT・小義大利美食",
      "subtitle": "2023 美加東第一站：大韓航空轉機抵美，紅磚常春藤校園與龍蝦堡巡禮",
      "date": "8/11 – 8/14",
      "season": "盛夏 8 月",
      "weather": "19–28°C · 晴朗海風",
      "vibe": "🎓 學院紅磚 × 港灣歷史",
      "mumuPose": "front",
      "mumuNote": "從大韓航空轉機進波士頓！第一站先逛哈佛廣場、桑德斯劇院與 MIT 博物館，再去北端小義大利大吃漢堡跟炸肉排！",
      "photos": [
        {
          "src": "../../photos_web/202308/20230814_140505187_iOS-dc76b1.webp",
          "caption": "哈佛醫學院 Harvard Medical School 白色柱廊"
        },
        {
          "src": "../../photos_web/202308/20230814_141239078_iOS-1f38fe.webp",
          "caption": "哈佛醫學院 Harvard Medical School 白色柱廊"
        },
        {
          "src": "../../photos_web/202308/20230813_145433761_iOS-193dc4.webp",
          "caption": "邦克山紀念碑 Bunker Hill Monument"
        },
        {
          "src": "../../photos_web/202308/20230813_145315714_iOS-12a2bc.webp",
          "caption": "邦克山紀念碑 Bunker Hill Monument"
        },
        {
          "src": "../../photos_web/202308/20230813_195108498_iOS-19ccc5.webp",
          "caption": "昆西市場 Quincy Market 熱鬧市集"
        },
        {
          "src": "../../photos_web/202308/20230814_192721585_iOS-75e17f.webp",
          "caption": "查爾斯河畔傍晚河景"
        },
        {
          "src": "../../photos_web/202308/20230814_192909606_iOS-76d2cf.webp",
          "caption": "查爾斯河畔傍晚河景"
        }
      ],
      "metrics": [
        {
          "label": "停留天數",
          "val": "4 天（8/11–8/14）"
        },
        {
          "label": "核心地標",
          "val": "哈佛廣場・MIT・昆西市場・哈佛醫學院"
        },
        {
          "label": "高空視野",
          "val": "Prudential Center 展望台"
        },
        {
          "label": "路線延伸",
          "val": "下一站南下紐約曼哈頓"
        }
      ],
      "foods": [
        {
          "name": "Mr. Bartley's Burger Cottage",
          "rating": 4.4,
          "shopId": "Mr. Bartley's Burger Cottage",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Mr%20Bartley%27s%20Burger%20Cottage",
          "thumb": "",
          "note": "哈佛廣場超人氣美式漢堡，肉汁滿溢超過癮。"
        },
        {
          "name": "Cafe Bonjour",
          "rating": 4.5,
          "shopId": "Cafe Bonjour",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Cafe%20Bonjour",
          "thumb": "../../photos_web/202308/20230814_180140460_iOS-abd187.webp",
          "note": "波士頓高分法式早午餐小館，氛圍溫暖餐點精緻。"
        },
        {
          "name": "Ramsay's Kitchen",
          "rating": 4.5,
          "shopId": "Ramsay's Kitchen",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Ramsay%27s%20Kitchen%20by%20Gordon%20Ramsay%20-%20Boston",
          "thumb": "../../photos_web/202308/20230813_233945395_iOS-ced61f.webp",
          "note": "地獄廚神名店分館，招牌料理與服務都在水準之上。"
        },
        {
          "name": "Giacomo's Boston North End",
          "rating": 4.0,
          "shopId": "Giacomo's Boston North End",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Giacomo%27s%20Boston%20North%20End",
          "thumb": "",
          "note": "波士頓北端小義大利經典名店，麵餃相當驚豔道地。"
        }
      ],
      "days": [
        "8/11｜搭乘大韓航空經首爾轉機飛往美國東岸。",
        "8/12｜South Station ➔ 哈佛廣場 ＆ 桑德斯劇院 ➔ MIT Museum ➔ 紐柏麗街散步 ➔ Prudential Center 夜景。",
        "8/13｜邦克山紀念碑 ➔ 北端小義大利（Giacomo's / Mike's Pastry）➔ 昆西市場熱鬧逛街。",
        "8/14｜Harvard Medical School 朝聖 ➔ 中國城 ＆ 郵局寄明信片 ➔ 查爾斯河畔風光。"
      ],
      "tip": "保誠中心展望台傍晚時段上樓可一次收進夕陽與紅磚市景；小義大利區多家名店常排隊建議避開正餐尖峰。",
      "labelPos": "right"
    },
    {
      "id": "e23-leg-bos-nyc",
      "tripId": "east-2023",
      "order": 2,
      "type": "transport",
      "icon": "🚌",
      "x": 82.08,
      "y": 39.78,
      "routeId": "r-e23-bos-nyc",
      "label": "波士頓 ➔ 紐約",
      "title": "新英格蘭南下走廊｜波士頓 ➔ 紐約曼哈頓",
      "subtitle": "從新英格蘭學院古城沿東岸走廊前進世界之都紐約",
      "date": "8/14 – 8/15",
      "season": "盛夏 8 月",
      "weather": "21–29°C · 晴朗",
      "vibe": "🚌 跨州走廊轉場",
      "mumuPose": "lying",
      "mumuNote": "一路沿新英格蘭走廊南下曼哈頓，先在車上躺平養足體力，接下來五天要在紐約爆走爆吃！",
      "photos": [
        {
          "src": "../../photos_web/202308/20230818_180148926_iOS-df8917.webp",
          "caption": "紐約 Moynihan Train Hall 車站挑高大廳"
        }
      ],
      "metrics": [
        {
          "label": "移動區間",
          "val": "波士頓 ➔ 紐約曼哈頓"
        },
        {
          "label": "車程方向",
          "val": "東岸東北走廊南下"
        }
      ],
      "days": [
        "8/14 午後從查爾斯河畔轉往交通樞紐，銜接 8/15 上午展開中央公園與自然史博物館探索。"
      ],
      "tip": "波士頓與紐約同屬美東東北走廊，清晨或午後搭車進曼哈頓剛好接上中城或中央公園行程。"
    },
    {
      "id": "e23-nyc",
      "tripId": "east-2023",
      "order": 3,
      "type": "city",
      "badge": "2",
      "x": 79.75,
      "y": 42.55,
      "dualVisitGroup": "nyc",
      "dualVisitLabel": "2023 美加東一訪（5天）",
      "label": "紐約 ×2",
      "title": "紐約一訪｜自由女神・SUMMIT・Peter Luger 牛排",
      "subtitle": "首次踏入曼哈頓與布魯克林：5 天橫掃自由女神、世界貿易中心、時代廣場與頂尖牛排",
      "date": "8/15 – 8/19",
      "season": "盛夏 8 月",
      "weather": "22–30°C · 晴熱都會",
      "vibe": "🗽 經典地標全制霸 × 漢堡牛排巡禮",
      "mumuPose": "boss",
      "mumuNote": "墨鏡一戴誰都不愛！一次走完大都會盔甲展、自由女神、SUMMIT 雲端鏡屋，還吃遍 Katz's 燻牛肉三明治與 Peter Luger！",
      "photos": [
        {
          "src": "../../photos_web/202308/20230815_212828953_iOS-f78405.webp",
          "caption": "美國自然史博物館震撼展廳"
        },
        {
          "src": "../../photos_web/202308/20230815_193536648_iOS-51ade4.webp",
          "caption": "美國自然史博物館震撼展廳"
        },
        {
          "src": "../../photos_web/202308/20230819_133924592_iOS-ca1f91.webp",
          "caption": "中央公園夏末綠意步道"
        },
        {
          "src": "../../photos_web/202308/20230819_142614212_iOS-b403bc.webp",
          "caption": "中央公園夏末綠意步道"
        },
        {
          "src": "../../photos_web/202308/20230815_230136884_iOS-ca3541.webp",
          "caption": "中央公園入口 Maine Monument"
        },
        {
          "src": "../../photos_web/202308/20230817_223452669_iOS-564a85.webp",
          "caption": "曼哈頓與布魯克林街區公園"
        },
        {
          "src": "../../photos_web/202308/20230817_223602785_iOS-f715c3.webp",
          "caption": "曼哈頓與布魯克林街區公園"
        },
        {
          "src": "../../photos_web/202308/20230818_200200961_iOS-cbd859.webp",
          "caption": "第五大道聖巴特里爵主教座堂"
        },
        {
          "src": "../../photos_web/202308/20230818_201027172_iOS-8efcfd.webp",
          "caption": "第五大道聖巴特里爵主教座堂"
        },
        {
          "src": "../../photos_web/202308/20230818_180152666_iOS-ac57db.webp",
          "caption": "Moynihan Train Hall 光影玻璃穹頂"
        }
      ],
      "metrics": [
        {
          "label": "造訪次數",
          "val": "二訪城市｜第 1 次（2023/8）"
        },
        {
          "label": "停留天數",
          "val": "5 天（8/15–8/19）"
        },
        {
          "label": "必看展望",
          "val": "SUMMIT One Vanderbilt・自由女神"
        },
        {
          "label": "經典街區",
          "val": "華爾街・DUMBO 布魯克林・中央公園"
        }
      ],
      "foods": [
        {
          "name": "Peter Luger Steak House",
          "rating": 5.0,
          "shopId": "Peter Luger Steak House",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Peter%20Luger%20Steak%20House",
          "thumb": "../../photos_web/202308/20230818_001440209_iOS-78f7dd.webp",
          "note": "吃過最好吃的乾式熟成紅屋牛排！料理手法簡單暴力、極致美味。"
        },
        {
          "name": "katz’s delicatessen",
          "rating": 4.8,
          "shopId": "katz’s delicatessen",
          "mapsUrl": "",
          "thumb": "",
          "note": "幾乎完美的三明治！最強燻牛肉三明治稱號當之無愧，份量超有滿足感。"
        },
        {
          "name": "La Maison du Chocolat（紐約）",
          "rating": 5.0,
          "shopId": "La Maison du Chocolat（紐約）",
          "mapsUrl": "https://maps.app.goo.gl/uQTpfjrUxYZxvDua9",
          "thumb": "../../photos_web/202505/20250601_023320316_iOS-376c8e.webp",
          "note": "紐約朝聖頂級法式巧克力，滑順濃郁口感令人念念不忘。"
        },
        {
          "name": "Luke's Lobster",
          "rating": 4.3,
          "shopId": "Luke's Lobster",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Luke%27s%20Lobster%20Upper%20West%20Side",
          "thumb": "../../photos_web/202308/20230815_215029696_iOS-f01c49.webp",
          "note": "新鮮飽滿的龍蝦捲，奶油香氣襯托清甜海味。"
        },
        {
          "name": "Junior's Restaurant and Bakery",
          "rating": 4.5,
          "shopId": "Junior's Restaurant and Bakery",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Junior%27s%20Restaurant%20and%20Bakery",
          "thumb": "../../photos_web/202308/20230815_235852592_iOS-4ac7dd.webp",
          "note": "紐約百年招牌重乳酪蛋糕，口感紮實濃郁。"
        }
      ],
      "days": [
        "8/15｜大都會武器盔甲／亞洲藝術展區 ➔ 中央公園 ➔ 美國自然史博物館 ➔ 晚餐吃 Luke's Lobster。",
        "8/16｜Statue Cruises 登自由女神島＆艾利斯島 ➔ WTC ＆ 華爾街 ➔ 時代廣場 ➔ SUMMIT One Vanderbilt 夜景。",
        "8/17｜布魯克林 DUMBO Jane's Carousel ➔ 河岸公園散步 ➔ Peter Luger 百年牛排館大啖乾式熟成。",
        "8/18｜The Shed ＆ Moynihan Train Hall ➔ 第五大道聖巴特里爵主教座堂 ➔ Shake Shack 與巧克力名店巡禮。",
        "8/19｜中央公園悠閒收尾 ➔ 品嚐 Junior's 經典美食後準備北上五大湖區。"
      ],
      "tip": "可點擊上方「🗽 同城二訪對照切換」按鈕，一秒比較 2023 首訪與 2025 二訪紐約（古根漢／大都會／Edge／百老匯）的玩法差別！"
    },
    {
      "id": "e23-leg-nyc-nia",
      "tripId": "east-2023",
      "order": 4,
      "type": "transport",
      "icon": "✈",
      "x": 76.85,
      "y": 39.8,
      "routeId": "r-e23-nyc-nia",
      "label": "紐約 ➔ 尼加拉瀑布",
      "title": "北上五大湖｜紐約 ➔ 尼加拉瓜瀑布",
      "subtitle": "告別喧囂的曼哈頓摩天大樓，跨越美加邊境迎向世界三大跨國瀑布",
      "date": "8/19 – 8/20",
      "season": "盛夏 8 月",
      "weather": "18–26°C · 爽朗湖風",
      "vibe": "✈ 北上五大湖跨國轉場",
      "mumuPose": "battle",
      "mumuNote": "全速衝刺加拿大安大略省！準備切換成濕身等級的大瀑布震撼模式！",
      "photos": [
        {
          "src": "../../photos_web/202308/20230820_201639501_iOS-0909e2.webp",
          "caption": "尼加拉河谷上空 Skylon Tower 夜景"
        }
      ],
      "metrics": [
        {
          "label": "跨區方向",
          "val": "美國紐約 ➔ 加拿大安大略省"
        },
        {
          "label": "沿途風景",
          "val": "伊利湖／安大略湖水系與濱湖花園"
        }
      ],
      "days": [
        "8/20 抵達加拿大側入住並漫步奧克維爾 Gairloch Gardens，傍晚直上 Skylon Tower 旋轉餐廳邊吃牛排邊看瀑布燈光秀。"
      ],
      "tip": "加拿大側能正面欣賞馬蹄瀑布與美國瀑布全景，視野遠勝美國側，晚上還有彩色投射燈光映照水霧。"
    },
    {
      "id": "e23-niagara",
      "tripId": "east-2023",
      "order": 5,
      "type": "city",
      "badge": "3",
      "x": 73.15,
      "y": 39.45,
      "label": "尼加拉瀑布",
      "title": "尼加拉瓜瀑布｜遊船衝入水霧・Skylon 旋轉塔",
      "subtitle": "加拿大側雙日震撼體驗：白天搭船近距離直面馬蹄瀑布，夜晚高空旋轉餐廳賞全景",
      "date": "8/20 – 8/21",
      "season": "盛夏 8 月",
      "weather": "17–25°C · 瀑布水霧清涼",
      "vibe": "🌊 跨國激流奇景 × 旋轉餐廳",
      "mumuPose": "warrior",
      "mumuNote": "穿上紅色雨衣直衝馬蹄瀑布正下方！滿天水霧與隆隆水聲簡直像大自然的交響樂！",
      "photos": [
        {
          "src": "../../photos_web/202308/20230821_163218503_iOS-b9b786.webp",
          "caption": "尼加拉瓜大瀑布磅礴奔騰水勢"
        },
        {
          "src": "../../photos_web/202308/20230821_163731770_iOS-d3bdb7.webp",
          "caption": "尼加拉瓜大瀑布磅礴奔騰水勢"
        },
        {
          "src": "../../photos_web/202308/20230821_163742630_iOS-10dd52.webp",
          "caption": "尼加拉瓜大瀑布磅礴奔騰水勢"
        },
        {
          "src": "../../photos_web/202308/20230821_154919924_iOS-614342.webp",
          "caption": "Niagara City Cruises 遊船直衝水霧核心"
        },
        {
          "src": "../../photos_web/202308/20230821_155520166_iOS-2589a3.webp",
          "caption": "Niagara City Cruises 遊船直衝水霧核心"
        },
        {
          "src": "../../photos_web/202308/20230821_183114228_iOS-790ffb.webp",
          "caption": "尼加拉瓜瀑布近距離多角度實拍"
        },
        {
          "src": "../../photos_web/202308/20230821_183153423_iOS-092d66.webp",
          "caption": "尼加拉瓜瀑布近距離多角度實拍"
        },
        {
          "src": "../../photos_web/202308/20230821_184720844_iOS-730aeb.webp",
          "caption": "尼加拉瓜瀑布近距離多角度實拍"
        },
        {
          "src": "../../photos_web/202308/20230820_201017018_iOS-16a39e.webp",
          "caption": "Skylon Tower 遠眺馬蹄瀑布全景"
        },
        {
          "src": "../../photos_web/202308/20230820_204646403_iOS-0d7b7d.webp",
          "caption": "Skylon Tower 遠眺馬蹄瀑布全景"
        }
      ],
      "metrics": [
        {
          "label": "所在國別",
          "val": "🇨🇦 加拿大安大略省（尼加拉瀑布市）"
        },
        {
          "label": "必搭體驗",
          "val": "Niagara City Cruises 號角船"
        },
        {
          "label": "高空視野",
          "val": "Skylon Tower 旋轉觀景台"
        },
        {
          "label": "季節亮點",
          "val": "8 月水勢豐沛，晴天常現瀑布雙彩虹"
        }
      ],
      "foods": [
        {
          "name": "Skylon Tower Revolving Dining Room",
          "rating": 3.8,
          "shopId": "Skylon Tower Revolving Dining Room",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Skylon%20Tower%20Revolving%20Dining%20Room",
          "thumb": "../../photos_web/202308/20230820_210348785_iOS-f6864d.webp",
          "note": "高空旋轉景觀滿分，肋眼牛排好吃、菲力也不錯，邊用餐邊看瀑布燈光夜色。"
        },
        {
          "name": "Grand View",
          "rating": 4.0,
          "shopId": "Grand View",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=1%20Grandview%20Avenue%20%28The%20Vanguard%29",
          "thumb": "",
          "note": "正對瀑布園區的景觀餐廳，位置絕佳。"
        }
      ],
      "days": [
        "8/20｜漫步湖畔花園 Gairloch Gardens ➔ Skylon Tower 旋轉餐廳俯瞰日落與瀑布夜燈。",
        "8/21｜Niagara City Cruises 乘船衝入水霧核心 ➔ 沿岸步道全方位拍照留念。"
      ],
      "tip": "已對齊新版 17 日日記索引並收錄 10 張 8/20–8/21 尼加拉瓜大瀑布與 Niagara City Cruises 實拍；搭船必領雨衣進水霧區！"
    },
    {
      "id": "e23-leg-nia-tor",
      "tripId": "east-2023",
      "order": 6,
      "type": "transport",
      "icon": "🚗",
      "x": 71.25,
      "y": 37.23,
      "routeId": "r-e23-nia-tor",
      "label": "瀑布 ➔ 多倫多",
      "title": "安大略湖西岸｜尼加拉 ➔ 多倫多湖濱",
      "subtitle": "從瀑布區租車自駕與 GO Train 串聯多倫多市區與離島",
      "date": "8/21 – 8/22",
      "season": "夏末 8 月",
      "weather": "18–25°C · 舒爽微風",
      "vibe": "🚗 安大略湖畔公路",
      "mumuPose": "notbad",
      "mumuNote": "沿安大略湖西岸一路開進多倫多市中心，準備解鎖高塔、水族館與童話古堡！",
      "photos": [
        {
          "src": "../../photos_web/202308/20230820_165811752_iOS-24c3fb.webp",
          "caption": "安大略湖畔 Gairloch Gardens 清幽花園"
        },
        {
          "src": "../../photos_web/202308/20230820_170550997_iOS-2b5d82.webp",
          "caption": "安大略湖畔 Gairloch Gardens 清幽花園"
        }
      ],
      "metrics": [
        {
          "label": "交通方式",
          "val": "租車 ＋ GO Transit 湖濱火車"
        },
        {
          "label": "路線風景",
          "val": "金馬蹄地帶沿湖走廊"
        }
      ],
      "days": [
        "8/22 取車與搭乘 Long Branch GO 進城，直接搭渡輪前往多倫多群島遠眺 CN Tower 天際線。"
      ],
      "tip": "Long Branch GO 轉乘火車進 Union Station 比市區找停車位輕鬆許多，出站就能步行串聯港灣與 CN Tower。"
    },
    {
      "id": "e23-toronto",
      "tripId": "east-2023",
      "order": 7,
      "type": "city",
      "badge": "4",
      "x": 70.35,
      "y": 34.8,
      "label": "多倫多",
      "title": "多倫多｜CN Tower・多倫多群島・Casa Loma 古堡",
      "subtitle": "2023 美加東壓軸五日：從離島看最美夕陽天際線，走訪瑞普利水族館、名校與百年歐風城堡",
      "date": "8/22 – 8/27",
      "season": "夏末 8 月",
      "weather": "16–25°C · 清爽宜人",
      "vibe": "🍁 加拿大都會 × 湖島與古堡",
      "mumuPose": "arthur",
      "mumuNote": "美加東最後一站換上亞瑟騎士裝逛 Casa Loma 城堡！再把多倫多群島夜景與超道地泰菜、墨西哥捲一次打包！",
      "photos": [
        {
          "src": "../../photos_web/202308/20230823_002406164_iOS-5bf46e.webp",
          "caption": "多倫多加拿大國家電視塔 CN Tower 高空夜景"
        },
        {
          "src": "../../photos_web/202308/20230823_002836009_iOS-0e1d14.webp",
          "caption": "多倫多加拿大國家電視塔 CN Tower 高空夜景"
        },
        {
          "src": "../../photos_web/202308/20230823_002027082_iOS-5e88bd.webp",
          "caption": "多倫多加拿大國家電視塔 CN Tower 高空夜景"
        },
        {
          "src": "../../photos_web/202308/20230822_193416484_iOS-20ea8d.webp",
          "caption": "多倫多群島碼頭遙望市中心天際線"
        },
        {
          "src": "../../photos_web/202308/20230822_201554081_iOS-b7a67a.webp",
          "caption": "多倫多群島碼頭遙望市中心天際線"
        },
        {
          "src": "../../photos_web/202308/20230824_213834024_iOS-fb86d6.webp",
          "caption": "百年古典石砌城堡 Casa Loma"
        },
        {
          "src": "../../photos_web/202308/20230824_215133494_iOS-2501c6.webp",
          "caption": "百年古典石砌城堡 Casa Loma"
        },
        {
          "src": "../../photos_web/202308/20230823_235258780_iOS-05038f.webp",
          "caption": "多倫多瑞普利水族館海底隧道"
        },
        {
          "src": "../../photos_web/202308/20230824_003916876_iOS-4fb86a.webp",
          "caption": "多倫多瑞普利水族館海底隧道"
        },
        {
          "src": "../../photos_web/202308/20230824_165521326_iOS-589fed.webp",
          "caption": "多倫多大學典雅學院建築群"
        },
        {
          "src": "../../photos_web/202308/20230824_170507923_iOS-61dac5.webp",
          "caption": "多倫多大學典雅學院建築群"
        },
        {
          "src": "../../photos_web/202308/20230823_172928316_iOS-f0a5ce.webp",
          "caption": "多倫多舊市政廳鐘樓建築"
        },
        {
          "src": "../../photos_web/202308/20230823_174808716_iOS-fcb754.webp",
          "caption": "多倫多舊市政廳鐘樓建築"
        },
        {
          "src": "../../photos_web/202308/20230823_202323243_iOS-3d0841.webp",
          "caption": "Yonge-Dundas 廣場夜景"
        },
        {
          "src": "../../photos_web/202308/20230825_183026189_iOS-4c8829.webp",
          "caption": "多倫多市郊高地公園 High Park"
        }
      ],
      "metrics": [
        {
          "label": "停留天數",
          "val": "6 天（8/22–8/27）"
        },
        {
          "label": "必訪地標",
          "val": "CN Tower・多倫多群島・Casa Loma・瑞普利水族館"
        },
        {
          "label": "城市慢步",
          "val": "多倫多大學・High Park・Gooderham 熨斗大樓"
        },
        {
          "label": "返程機場",
          "val": "多倫多皮爾遜國際機場（YYZ）"
        }
      ],
      "foods": [
        {
          "name": "PAI",
          "rating": 4.5,
          "shopId": "PAI",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=PAI",
          "thumb": "../../photos_web/202308/20230824_233252263_iOS-b53339.webp",
          "note": "多倫多超排隊泰北名店，香氣濃郁水準極高！"
        },
        {
          "name": "Wilbur Mexicana",
          "rating": 4.4,
          "shopId": "Wilbur Mexicana",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Wilbur%20Mexicana",
          "thumb": "../../photos_web/202308/20230825_163537362_iOS-c88336.webp",
          "note": "醬料道地豐富，平價又相當有特色。"
        },
        {
          "name": "Delysées Luxury Desserts Yorkville",
          "rating": 4.2,
          "shopId": "Delysées Luxury Desserts Yorkville",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Delys%C3%A9es%20Luxury%20Desserts%20Yorkville",
          "thumb": "../../photos_web/202308/20230824_202618535_iOS-6fa676.webp",
          "note": "Yorkville 精品法式甜點店，造型精緻細膩。"
        },
        {
          "name": "Läderach",
          "rating": 4.6,
          "shopId": "Läderach",
          "mapsUrl": "",
          "thumb": "",
          "note": "瑞士現敲鮮巧克力名牌，堅果濃郁香氣迷人。"
        }
      ],
      "days": [
        "8/22｜多倫多群島搭渡輪賞全景天際線 ➔ 加拿大國家電視塔 CN Tower。",
        "8/23｜多倫多舊市政廳 ➔ Yonge-Dundas 廣場 ➔ Gooderham 紅磚建築 ➔ 瑞普利水族館。",
        "8/24｜漫步多倫多大學古典學院建築 ➔ 山丘上的歐風豪宅城堡 Casa Loma。",
        "8/25｜King St W 逛街探店 ➔ High Park 自然散步 ➔ 國民咖啡 Tim Hortons。",
        "8/26–27｜皇家安大略博物館巡禮 ➔ 多倫多皮爾遜機場貴賓室結束 17 天美加東旅程！"
      ],
      "tip": "已同步補齊多倫多 CN Tower 夜景、多倫多群島天際線、Casa Loma 古堡與瑞普利水族館共 15 張實拍照！"
    },
    {
      "id": "w23-la",
      "tripId": "west-2023",
      "order": 1,
      "type": "city",
      "badge": "1",
      "x": 16.17,
      "y": 60.91,
      "label": "洛杉磯",
      "title": "洛杉磯｜好萊塢・迪士尼音樂廳・NBA 聖誕大戰",
      "subtitle": "2023 美西寒假第一站：陽光加州街區漫步、教堂管風琴與 Crypto.com Arena 聖誕大戰",
      "date": "12/23 – 12/26",
      "season": "冬季 12 月（聖誕節）",
      "weather": "10–20°C · 乾燥晴朗",
      "vibe": "🎬 好萊塢星光 × NBA 聖誕氣氛",
      "mumuPose": "peek",
      "mumuNote": "聖誕節飛進洛杉磯！一邊聽天使之后主教座堂磅礴管風琴、在格里斐斯看城市全景，還朝聖了 Crypto.com Arena 聖誕大戰！",
      "photos": [
        {
          "src": "../../photos_web/202312/20231224_192838976_iOS-ac1c62.webp",
          "caption": "格里斐斯天文台俯瞰好萊塢與洛城夜色"
        },
        {
          "src": "../../photos_web/202312/20231224_193102312_iOS-023111.webp",
          "caption": "格里斐斯天文台俯瞰好萊塢與洛城夜色"
        },
        {
          "src": "../../photos_web/202312/20231224_213546923_iOS-f2f0ec.webp",
          "caption": "好萊塢星光大道基努李維星星"
        },
        {
          "src": "../../photos_web/202312/20231224_002309576_iOS-fed4f5.webp",
          "caption": "法蘭克·蓋瑞華特迪士尼音樂廳曲面建築"
        },
        {
          "src": "../../photos_web/202312/20231224_003016175_iOS-ca0784.webp",
          "caption": "法蘭克·蓋瑞華特迪士尼音樂廳曲面建築"
        },
        {
          "src": "../../photos_web/202312/20231223_234657153_iOS-55cf67.webp",
          "caption": "天使之后主教座堂現代光影大廳"
        },
        {
          "src": "../../photos_web/202312/20231223_235136880_iOS-acba66.webp",
          "caption": "天使之后主教座堂現代光影大廳"
        },
        {
          "src": "../../photos_web/202312/20231224_001428342_iOS-6d6315.webp",
          "caption": "洛杉磯 Grand Park 節慶公園"
        },
        {
          "src": "../../photos_web/202312/20231225_051003431_iOS-4bfed1.webp",
          "caption": "聖畢比亞納主教座堂外觀"
        },
        {
          "src": "../../photos_web/202312/20231225_201528258_iOS-e55545.webp",
          "caption": "FIGat7th 市中心巨型聖誕樹"
        },
        {
          "src": "../../photos_web/202312/20231226_190431535_iOS-64d69b.webp",
          "caption": "洛杉磯州立歷史公園晴空"
        }
      ],
      "metrics": [
        {
          "label": "停留天數",
          "val": "4 天（12/23–12/26）"
        },
        {
          "label": "重頭戲",
          "val": "NBA 聖誕大戰・格里斐斯天文台"
        },
        {
          "label": "建築藝術",
          "val": "迪士尼音樂廳・The Last Bookstore・天使鐵路"
        },
        {
          "label": "聖誕節慶",
          "val": "Ovation Hollywood A Cappella 合唱演出"
        }
      ],
      "foods": [
        {
          "name": "Redbird",
          "rating": 4.8,
          "shopId": "Redbird",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Redbird",
          "thumb": "../../photos_web/202312/20231225_032448725_iOS-a67a2c.webp",
          "note": "2023 米其林推薦！藏身於洛杉磯 1876 年歷史老教堂，野豬與加州料理相當驚豔。"
        },
        {
          "name": "Millet Crepe - Little Tokyo",
          "rating": 4.5,
          "shopId": "Millet Crepe - Little Tokyo",
          "mapsUrl": "",
          "thumb": "../../photos_web/202312/20231226_221024812_iOS-9ee990.webp",
          "note": "小東京人氣酥香現做卡士達可麗餅，甜點控必收。"
        },
        {
          "name": "Howlin' Ray's Hot Chicken - Chinatown",
          "rating": 4.0,
          "shopId": "Howlin' Ray's Hot Chicken - Chinatown",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Howlin%27%20Ray%27s%20Hot%20Chicken%20-%20Chinatown",
          "thumb": "../../photos_web/202312/20231223_231748993_iOS-147c48.webp",
          "note": "中國城排隊名店，超人氣納許維爾酥脆辣炸雞。"
        }
      ],
      "days": [
        "12/23｜洛杉磯市政廳・Grand Park ➔ 天使之后主教座堂聽管風琴 ➔ 迪士尼音樂廳 ➔ 天使鐵路、中央市場與魔法書店。",
        "12/24｜格里斐斯天文台俯瞰好萊塢標誌 ➔ 星光大道找基努李維與湯姆克魯斯星星 ➔ Redbird 平安夜大餐。",
        "12/25｜市中心 FIGat7th 聖誕樹 ➔ Crypto.com Arena 親臨 NBA 聖誕大戰熱血現場！",
        "12/26｜道奇體育場外朝聖 ➔ 洛杉磯州立歷史公園 ➔ 韓國城與小東京吃甜點，傍晚啟程內陸沙漠。"
      ],
      "tip": "Angels Flight 百年短程纜車體驗趣味十足；好萊塢星光大道傍晚有聖誕合唱團現場表演，節日感滿分。"
    },
    {
      "id": "w23-leg-la-gc",
      "tripId": "west-2023",
      "order": 2,
      "type": "transport",
      "icon": "🚙",
      "x": 20.94,
      "y": 60.78,
      "routeId": "r-w23-la-gc",
      "label": "洛杉磯 ➔ 大峽谷",
      "title": "沙漠大橫越｜洛杉磯 ➔ 亞利桑那大峽谷",
      "subtitle": "告別溫暖海岸，長驅橫越沙漠高地迎向世界七大奇景大峽谷",
      "date": "12/26 – 12/27",
      "season": "冬季 12 月",
      "weather": "0–12°C · 高原寒風",
      "vibe": "🚙 沙漠長途公路",
      "mumuPose": "darkface",
      "mumuNote": "長途橫跨莫哈韋沙漠衝到科羅拉多高原，傍晚接近 0°C 寒風一吹，手一伸出來拍照直接凍僵！",
      "photos": [
        {
          "src": "../../photos_web/202312/20231228_000526208_iOS-f90f0f.webp",
          "caption": "莫哈韋高原黃昏轉向科羅拉多高原前哨"
        }
      ],
      "metrics": [
        {
          "label": "跨州路線",
          "val": "加州 ➔ 內華達／亞利桑那高地"
        },
        {
          "label": "沿途特色",
          "val": "沙漠公路接壤科羅拉多高原"
        }
      ],
      "days": [
        "12/26 晚間跨越州界後，12/27 一早直奔大峽谷遊客中心看 IMAX 壯闊地科人文紀錄片。"
      ],
      "tip": "大峽谷海拔約 2,100 公尺，冬季溫差極大、太陽下山立刻逼近零度，手套與防風外套一定要隨身帶上。"
    },
    {
      "id": "w23-grandcanyon",
      "tripId": "west-2023",
      "order": 3,
      "type": "city",
      "badge": "2",
      "x": 25.7,
      "y": 58.65,
      "label": "大峽谷",
      "title": "大峽谷國家公園｜Mather Point・Desert View",
      "subtitle": "科羅拉多河雕刻百萬年的壯闊紅岩層次，IMAX 紀錄片配實景感動加倍",
      "date": "12/27",
      "season": "隆冬 12 月",
      "weather": "0–8°C · 乾燥晴冷",
      "vibe": "🏜️ 世界自然遺產紅岩峽谷",
      "mumuPose": "arab",
      "mumuNote": "站在南緣 Mather Point 望進千層紅岩峽谷真的太震撼！上午先看 IMAX 地質歷史，下午沿南緣開向東緣！",
      "photos": [
        {
          "src": "../../photos_web/202312/20231227_225252233_iOS-cb50a2.webp",
          "caption": "大峽谷南緣 Mather Point 層疊紅岩"
        },
        {
          "src": "../../photos_web/202312/20231227_225845901_iOS-e89a2e.webp",
          "caption": "大峽谷南緣 Mather Point 層疊紅岩"
        },
        {
          "src": "../../photos_web/202312/20231227_230511136_iOS-726e90.webp",
          "caption": "大峽谷南緣 Mather Point 層疊紅岩"
        },
        {
          "src": "../../photos_web/202312/20231228_000526208_iOS-f90f0f.webp",
          "caption": "大峽谷東緣 Desert View 瞭望塔與河谷"
        },
        {
          "src": "../../photos_web/202312/20231228_001728099_iOS-dc92d7.webp",
          "caption": "大峽谷東緣 Desert View 瞭望塔與河谷"
        },
        {
          "src": "../../photos_web/202312/20231228_003316730_iOS-0f1f3d.webp",
          "caption": "大峽谷東緣 Desert View 瞭望塔與河谷"
        }
      ],
      "metrics": [
        {
          "label": "國家公園",
          "val": "Grand Canyon National Park"
        },
        {
          "label": "精華觀景點",
          "val": "Mather Point（南緣）・Desert View（東緣）"
        },
        {
          "label": "行前推薦",
          "val": "Visitor Center IMAX 峽谷人文地質片"
        },
        {
          "label": "拍攝建議",
          "val": "午後逆影時層次比黃昏後更立體"
        }
      ],
      "days": [
        "12/27 上午｜大峽谷遊客中心 IMAX Theater，從地質演化講到原住民與探險史，看完超級感動。",
        "12/27 下午｜Mather Point 欣賞震撼紅岩大峽谷 ➔ 一路向東開至 Desert View 賞科羅拉多河彎道。"
      ],
      "tip": "建議中午至下午早段造訪南緣，陽光斜照時峽谷岩層陰影最立體，太接近黃昏反而少了一點明暗層次。"
    },
    {
      "id": "w23-antelope",
      "tripId": "west-2023",
      "order": 4,
      "type": "city",
      "badge": "3",
      "x": 27.6,
      "y": 55.6,
      "labelPos": "right",
      "label": "羚羊峽谷",
      "title": "佩吉市奇景｜羚羊峽谷・馬蹄灣・鮑威爾湖",
      "subtitle": "納瓦荷原住民導覽流沙峽谷光柱、U 型科羅拉多河大轉彎與碧藍湖泊",
      "date": "12/28",
      "season": "隆冬 12 月",
      "weather": "-1–9°C · 晴朗",
      "vibe": "🪨 光影狹縫峽谷 × 大河迴轉",
      "mumuPose": "verygood",
      "mumuNote": "羚羊峽谷根本是為廣角鏡頭而生的奇景，不用修圖就美到不真實！馬蹄灣居高臨下也超壯觀！",
      "photos": [
        {
          "src": "../../photos_web/202312/20231228_161920327_iOS-127619.webp",
          "caption": "馬蹄灣 Horseshoe Bend 270° 科羅拉多河奇景"
        },
        {
          "src": "../../photos_web/202312/20231228_163153030_iOS-49f64e.webp",
          "caption": "馬蹄灣 Horseshoe Bend 270° 科羅拉多河奇景"
        },
        {
          "src": "../../photos_web/202312/20231228_163420958_iOS-362e20.webp",
          "caption": "馬蹄灣 Horseshoe Bend 270° 科羅拉多河奇景"
        },
        {
          "src": "../../photos_web/202312/20231228_151913003_iOS-1f4bfc.webp",
          "caption": "鮑威爾湖 Lake Powell 冬季峽谷碧水"
        },
        {
          "src": "../../photos_web/202312/20231228_151917872_iOS-d23f1d.webp",
          "caption": "鮑威爾湖 Lake Powell 冬季峽谷碧水"
        },
        {
          "src": "../../photos_web/202312/20231228_153630666_iOS-de7f97.webp",
          "caption": "Wahweap Marina 湖畔港口風光"
        },
        {
          "src": "../../photos_web/202312/20231228_153634079_iOS-8bf25a.webp",
          "caption": "Wahweap Marina 湖畔港口風光"
        }
      ],
      "metrics": [
        {
          "label": "核心奇景",
          "val": "羚羊峽谷・馬蹄灣・鮑威爾湖・格蘭峽谷大壩"
        },
        {
          "label": "拍照關鍵",
          "val": "超廣角鏡頭＋跟著原住民導遊調校色溫"
        },
        {
          "label": "路線節奏",
          "val": "上午鮑威爾湖 ➔ 中午馬蹄灣＆羚羊峽谷 ➔ 晚間直奔賭城"
        }
      ],
      "days": [
        "12/28 上午｜鮑威爾湖、Wahweap Viewpoint ＆ Wahweap Marina、格蘭峽谷大壩。",
        "12/28 下午｜馬蹄灣（Horseshoe Bend）俯瞰 270° 河道 ➔ 羚羊峽谷波浪紋紅砂岩秘境。",
        "12/28 晚間｜自駕返回內華達州拉斯維加斯，觀賞夜間大秀與酒店大道霓虹。"
      ],
      "tip": "羚羊峽谷須由原住民部落嚮導帶團進入；目前本頁先精選馬蹄灣與鮑威爾湖實拍（羚羊峽谷原圖約落在距 Takeout 舊座標 5.4 km 處，預計接硬碟後補齊進輪播！）。"
    },
    {
      "id": "w23-vegas",
      "tripId": "west-2023",
      "order": 5,
      "type": "city",
      "badge": "4",
      "x": 21.58,
      "y": 56.58,
      "label": "拉斯維加斯",
      "title": "拉斯維加斯｜大道奢華酒店・MSG Sphere・百樂宮早午餐",
      "subtitle": "從峽谷荒野瞬間切換到不夜城大道：紐約／巴黎地標巡禮、超巨型球體與 4.8★ 早午餐",
      "date": "12/29",
      "season": "跨年前夕 12 月",
      "weather": "4–14°C · 清冷乾燥",
      "vibe": "🎰 不夜城霓虹 × 世界地標大道",
      "mumuPose": "santa",
      "mumuNote": "跨年氣氛拉滿的不夜城！沿大道一次集齊紐約自由女神、巴黎艾菲爾鐵塔與發光巨蛋 MSG Sphere，再去百樂宮吃滿分早午餐！",
      "photos": [
        {
          "src": "../../photos_web/202312/20231229_122302762_iOS-ffac3d.webp",
          "caption": "New York-New York 賭場酒店復刻曼哈頓"
        },
        {
          "src": "../../photos_web/202312/20231229_122157462_iOS-9d32a1.webp",
          "caption": "New York-New York 賭場酒店復刻曼哈頓"
        },
        {
          "src": "../../photos_web/202312/20231229_131054826_iOS-f8cb57.webp",
          "caption": "阿麗雅賭場酒店 Aria 華麗大廳"
        },
        {
          "src": "../../photos_web/202312/20231229_130739226_iOS-9bfb72.webp",
          "caption": "阿麗雅賭場酒店 Aria 華麗大廳"
        },
        {
          "src": "../../photos_web/202312/20231229_161339708_iOS-024798.webp",
          "caption": "Paris Las Vegas 艾菲爾鐵塔與大道夜色"
        },
        {
          "src": "../../photos_web/202312/20231229_161845838_iOS-24967f.webp",
          "caption": "Paris Las Vegas 艾菲爾鐵塔與大道夜色"
        },
        {
          "src": "../../photos_web/202312/20231229_164315842_iOS-0107e2.webp",
          "caption": "賭城大道旁自由女神地標"
        }
      ],
      "metrics": [
        {
          "label": "大道地標",
          "val": "百樂宮噴泉・MSG Sphere・紐約／巴黎酒店"
        },
        {
          "label": "休閒體驗",
          "val": "City Center / Bellagio Poker Room"
        },
        {
          "label": "餐廳推薦",
          "val": "Sadelle's 4.8★（建議 7 點前排隊）"
        },
        {
          "label": "下段銜接",
          "val": "飛往北加州舊金山跨年"
        }
      ],
      "foods": [
        {
          "name": "Sadelle's, Bellagio Hotel",
          "rating": 4.8,
          "shopId": "Sadelle's, Bellagio Hotel",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Sadelle%27s",
          "thumb": "../../photos_web/202312/20231229_142125345_iOS-93ffa1.webp",
          "note": "環境、氛圍與服務都是滿分！料理完美，早晨六點開門、七點就開始大排長龍。"
        }
      ],
      "days": [
        "12/29｜石中劍 ➔ 紐約酒店 ➔ 阿麗雅 Aria ➔ 百樂宮酒店（Sadelle's 早午餐＋噴泉）➔ 遠眺發光巨蛋 MSG Sphere。"
      ],
      "tip": "百樂宮 Sadelle's 早上 7 點起排隊人潮就非常驚人，想悠閒靠窗吃早午餐建議提早到場！"
    },
    {
      "id": "w23-leg-las-sf",
      "tripId": "west-2023",
      "order": 6,
      "type": "transport",
      "icon": "✈",
      "x": 17.19,
      "y": 50.49,
      "routeId": "r-w23-lv-sf",
      "label": "賭城 ➔ 舊金山",
      "title": "跨越高山｜拉斯維加斯 ➔ 舊金山灣區",
      "subtitle": "飛越莫哈韋與內華達山脈，降落霧鎖金門的北加州海灣",
      "date": "12/29 – 12/30",
      "season": "跨年檔期",
      "weather": "9–15°C · 濕潤海風",
      "vibe": "✈ 跨山入灣區轉場",
      "mumuPose": "ninja",
      "mumuNote": "一眨眼從內華達沙漠飛越山脈落地北加州！第一站先直奔 UC Berkeley 百年校園！",
      "photos": [
        {
          "src": "../../photos_web/202312/20231230_185332416_iOS-4c5dad.webp",
          "caption": "柏克萊加州大學 UC Berkeley 經典鐘塔校園"
        },
        {
          "src": "../../photos_web/202312/20231230_192103807_iOS-3d8d2e.webp",
          "caption": "柏克萊加州大學 UC Berkeley 經典鐘塔校園"
        }
      ],
      "metrics": [
        {
          "label": "跨區移動",
          "val": "內華達州拉斯維加斯 ➔ 加州舊金山灣區"
        },
        {
          "label": "首站亮點",
          "val": "柏克萊加州大學・金門公園"
        }
      ],
      "days": [
        "12/30 抵達灣區先逛歷史悠久、誕生無數諾貝爾得主的 UC Berkeley，下午接金門公園與彩繪女士！"
      ],
      "tip": "舊金山海灣早晚溫差與海風明顯，跨年夜晚在海灣邊等煙火務必穿足防風保暖衣物。"
    },
    {
      "id": "w23-sf",
      "tripId": "west-2023",
      "order": 7,
      "type": "city",
      "badge": "5",
      "x": 11.8,
      "y": 47.2,
      "labelPos": "left",
      "label": "舊金山",
      "title": "舊金山｜金門大橋・跨年煙火・Chase Center 勇士隊",
      "subtitle": "跨越 2023–2024 跨年夜！一次收齊金門大橋、Ferry Building 15 分鐘煙火與勇士主場近距離球賽",
      "date": "12/30 – 12/31 & 1/4, 1/7",
      "season": "跨年冬日 12–1 月",
      "weather": "8–15°C · 海風涼爽偶雨",
      "vibe": "🌉 金門紅橋 × 跨年煙火 × NBA 勇士",
      "mumuPose": "excellent",
      "mumuNote": "跨年夜 Ferry Building 放足 15 分鐘煙火超盛大！還坐在 Chase Center 球員通道超近看 Curry 暖身，再去穆爾森林看千年紅木！",
      "photos": [
        {
          "src": "../../photos_web/202312/20231231_204521549_iOS-888692.webp",
          "caption": "金門大橋跨越海峽經典朱紅身姿"
        },
        {
          "src": "../../photos_web/202312/20231231_205356500_iOS-7360fb.webp",
          "caption": "金門大橋跨越海峽經典朱紅身姿"
        },
        {
          "src": "../../photos_web/202312/20231231_194213749_iOS-2d3b20.webp",
          "caption": "Pier 39 漁人碼頭與港灣景色"
        },
        {
          "src": "../../photos_web/202312/20231230_225703736_iOS-fb6bca.webp",
          "caption": "阿拉莫廣場維多利亞式彩繪女士"
        },
        {
          "src": "../../photos_web/202312/20231231_203844282_iOS-4a3f26.webp",
          "caption": "舊金山灣遠望惡魔島聯邦監獄"
        },
        {
          "src": "../../photos_web/202312/20231231_213614491_iOS-3ee8e8.webp",
          "caption": "舊金山—奧克蘭海灣大橋夜色燈火"
        },
        {
          "src": "../../photos_web/202312/20231231_212840634_iOS-ab833d.webp",
          "caption": "舊金山—奧克蘭海灣大橋夜色燈火"
        },
        {
          "src": "../../photos_web/202312/20240101_000532664_iOS-79f1a6.webp",
          "caption": "九曲花街倫巴迪街陡坡全景"
        },
        {
          "src": "../../photos_web/202312/20240101_022630446_iOS-74af7e.webp",
          "caption": "Ferry Building 跨年迎新夜"
        },
        {
          "src": "../../photos_web/202401/20240105_012538703_iOS-01cf27.webp",
          "caption": "Chase Center 金州勇士主場近距離觀賽"
        },
        {
          "src": "../../photos_web/202401/20240107_210431396_iOS-1fbed7.webp",
          "caption": "穆爾伍茲國家紀念森林參天紅木"
        },
        {
          "src": "../../photos_web/202401/20240107_211003327_iOS-7b1074.webp",
          "caption": "穆爾伍茲國家紀念森林參天紅木"
        }
      ],
      "metrics": [
        {
          "label": "造訪重心",
          "val": "灣區總樞紐（含跨年、勇士主場、紅木森林）"
        },
        {
          "label": "跨年攻略",
          "val": "Ferry Building 晚間 10 點到場就夠，煙火長達 15 分鐘"
        },
        {
          "label": "NBA 追星",
          "val": "Chase Center 球員走道旁近距離觀賽"
        },
        {
          "label": "自然收尾",
          "val": "1/7 穆爾伍茲紅木森林 ➔ 返台"
        }
      ],
      "foods": [
        {
          "name": "Kokkari Estiatorio",
          "rating": 4.5,
          "shopId": "Kokkari Estiatorio",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Kokkari%20Estiatorio",
          "thumb": "../../photos_web/202401/20240108_045058773_iOS-be0b67.webp",
          "note": "舊金山超熱門高級地中海希臘料理名店，烤海鮮與羊肉口碑極佳！"
        },
        {
          "name": "Fogo de Chão",
          "rating": 4.7,
          "shopId": "Fogo de Chão",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Fogo%20de%20Ch%C3%A3o%20Brazilian%20Steakhouse",
          "thumb": "",
          "note": "巴西烤肉吃到飽，各式部位肉汁豐富超滿足。"
        },
        {
          "name": "Taishoken San Francisco",
          "rating": 4.3,
          "shopId": "Taishoken San Francisco",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Taishoken%20San%20Francisco",
          "thumb": "../../photos_web/202312/20231231_050505805_iOS-894db6.webp",
          "note": "人氣濃郁沾麵名店，叉燒與濃厚湯頭表現出色。"
        },
        {
          "name": "Berkeley Social Club",
          "rating": 4.0,
          "shopId": "Berkeley Social Club",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Berkeley%20Social%20Club",
          "thumb": "../../photos_web/202312/20231230_171709345_iOS-eeb326.webp",
          "note": "柏克萊深受學生與旅人喜愛的美式早午餐名店。"
        }
      ],
      "days": [
        "12/30｜柏克萊大學 ➔ 金門公園溫室花房 ➔ 彩繪女士 ➔ Chase Center 初探。",
        "12/31｜Pier 39 海獅 ➔ 藝術宮 ➔ 金門大橋＆惡魔島 ➔ 倫巴迪街 ➔ Ferry Building 迎 2024 跨年煙火！",
        "1/4｜Emeryville 逛街採買 ➔ Chase Center 球員通道第 6 排看勇士隊主場實戰！",
        "1/7–1/8｜穆爾伍茲國家紀念森林吸芬多精 ➔ 金門大橋再會 ➔ 舊金山市政廳 ➔ 次日搭機返台。"
      ],
      "tip": "舊金山分 12/30–31、1/4、1/7 三度進出，以環狀方式接起太浩湖滑雪、矽谷與優勝美地，路線流暢不浪費！"
    },
    {
      "id": "w23-tahoe",
      "tripId": "west-2023",
      "order": 8,
      "type": "city",
      "badge": "6",
      "x": 16.0,
      "y": 45.8,
      "labelPos": "right",
      "label": "太浩湖",
      "title": "太浩湖｜Heavenly Mountain Resort 雪國滑雪",
      "subtitle": "從舊金山灣區拉車上內華達山脈湖畔滑雪度假勝地，2024 元旦開啟白雪模式",
      "date": "1/1 – 1/2",
      "season": "隆冬雪季 1 月",
      "weather": "-5–4°C · 白雪晴空",
      "vibe": "⛷ 高山粉雪 × 碧藍冰湖",
      "mumuPose": "scarf",
      "mumuNote": "圍巾跟雪鏡都準備好啦！在 Heavenly Mountain Resort 滑整天雪，從山頂纜車看太浩湖簡直美如明信片！",
      "photos": [
        {
          "src": "../../photos_web/202401/20240102_222904225_iOS-d642ea.webp",
          "caption": "太浩湖 Heavenly Mountain Resort 滑雪纜車與白雪湖景"
        },
        {
          "src": "../../photos_web/202401/20240102_222947669_iOS-7c624d.webp",
          "caption": "太浩湖 Heavenly Mountain Resort 滑雪纜車與白雪湖景"
        }
      ],
      "metrics": [
        {
          "label": "停留日期",
          "val": "1/1 拉車抵達 ➔ 1/2 全日滑雪"
        },
        {
          "label": "滑雪度假村",
          "val": "Heavenly Mountain Resort"
        },
        {
          "label": "路線小食",
          "val": "美西公路必吃 IN-N-OUT 漢堡 4.2★"
        }
      ],
      "foods": [
        {
          "name": "In-N-Out Burger",
          "rating": 4.2,
          "shopId": "IN-N-OUT",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=In-N-Out%20Burger",
          "thumb": "",
          "note": "美西公路 CP 值最高漢堡，現切薯條配雙層起司漢堡最經典！"
        },
        {
          "name": "Taco Bell",
          "rating": 4.2,
          "shopId": "Taco Bell",
          "mapsUrl": "https://maps.app.goo.gl/aVhGseEqqiWiNF4w9",
          "thumb": "",
          "note": "平價又涮嘴的美式墨西哥速食，拉車旅途快速補充能量。"
        }
      ],
      "days": [
        "1/1｜從舊金山灣區經沙加緬度一路向東爬升進入太浩湖區。",
        "1/2｜Heavenly Mountain Resort 全日滑雪，置身白雪林海與湛藍高山湖泊視野。"
      ],
      "tip": "太浩湖冬季積雪路段偶需留意雪鏈與車況規定，晴天雪地反光強，雪鏡或太陽眼鏡必備！"
    },
    {
      "id": "w23-silicon",
      "tripId": "west-2023",
      "order": 9,
      "type": "city",
      "badge": "7",
      "x": 13.25,
      "y": 49.55,
      "labelPos": "left",
      "label": "矽谷",
      "title": "矽谷學術與科技朝聖｜Apple Park・史丹佛大學",
      "subtitle": "回到南灣逛 Apple 總部訪客中心、走遍 7.5 公里的史丹佛校園與醫學／神經研究園區",
      "date": "1/3",
      "season": "冬季 1 月",
      "weather": "9–16°C · 舒適晴朗",
      "vibe": "🍎 科技總部 × 頂尖大學校園",
      "mumuPose": "front",
      "mumuNote": "探訪 Apple Park 飛碟總部與超大超有設計感的史丹佛大學！徒步走了 7.5 公里，從羅丹地獄之門逛到黃仁勳工程中心！",
      "photos": [
        {
          "src": "../../photos_web/202401/20240103_220346244_iOS-33f1c9.webp",
          "caption": "Apple Park 飛碟總部園區與訪客中心"
        },
        {
          "src": "../../photos_web/202401/20240103_232228452_iOS-bc8bc5.webp",
          "caption": "史丹佛大學羅丹雕塑《地獄之門》"
        },
        {
          "src": "../../photos_web/202401/20240103_232246232_iOS-6ff77a.webp",
          "caption": "史丹佛大學羅丹雕塑《地獄之門》"
        },
        {
          "src": "../../photos_web/202401/20240104_001612100_iOS-520b0b.webp",
          "caption": "史丹佛地標胡佛塔 Hoover Tower"
        },
        {
          "src": "../../photos_web/202401/20240104_000013211_iOS-bbf465.webp",
          "caption": "史丹佛黃仁勳工程中心"
        },
        {
          "src": "../../photos_web/202401/20240104_011424342_iOS-6be4db.webp",
          "caption": "Stanford ChEM-H 與神經科學研究中心"
        },
        {
          "src": "../../photos_web/202401/20240104_004431777_iOS-acd789.webp",
          "caption": "Stanford ChEM-H 與神經科學研究中心"
        },
        {
          "src": "../../photos_web/202401/20240103_190624745_iOS-d78b40.webp",
          "caption": "Warm Springs BART 車站"
        }
      ],
      "metrics": [
        {
          "label": "核心地標",
          "val": "Apple Park・史丹佛紀念教堂・胡佛塔"
        },
        {
          "label": "深度建築",
          "val": "黃仁勳工程中心・Stanford Medicine・ChEM-H"
        },
        {
          "label": "校園步行",
          "val": "約 7.5 km（史丹佛校園宏偉寬廣）"
        }
      ],
      "foods": [
        {
          "name": "Coconuts Caribbean Restaurant",
          "rating": 4.2,
          "shopId": "Coconuts Caribbean Restaurant",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Coconuts%20Caribbean%20Restaurant%20%26%20Bar",
          "thumb": "../../photos_web/202401/20240104_022451484_iOS-256fbf.webp",
          "note": "便宜好吃份量又大的中美洲加勒比海料理！推薦必點雞腿系列。"
        },
        {
          "name": "松滿湯包",
          "rating": 3.7,
          "shopId": "松滿湯包",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Full%20House%20Dumpling&query_place_id=ChIJMwz3XlTHj4ARU0oxAEgIceA",
          "thumb": "../../photos_web/202401/20240103_193820248_iOS-db84ea.webp",
          "note": "南灣頗具台灣味的小籠湯包餐館，在美國吃上一籠暖胃湯包超幸福。"
        }
      ],
      "days": [
        "1/3｜Warm Springs 捷運站 ➔ Apple Park 總部 ➔ 史丹佛羅丹雕塑區、紀念教堂、胡佛塔、黃仁勳中心與醫學研究園區。"
      ],
      "tip": "史丹佛校園腹地極廣，每棟建築都像藝術品般精緻，建議穿好走的運動鞋並留足半天以上慢慢走！"
    },
    {
      "id": "w23-yosemite",
      "tripId": "west-2023",
      "order": 10,
      "type": "city",
      "badge": "8",
      "x": 16.45,
      "y": 49.7,
      "labelPos": "right",
      "label": "優勝美地",
      "title": "優勝美地國家公園｜Tunnel View・全美最高瀑布",
      "subtitle": "走進花崗岩酋長岩與冬雪點綴的山谷，朝聖全美最高優勝美地瀑布與新娘面紗瀑布",
      "date": "1/5",
      "season": "冬季 1 月",
      "weather": "-2–7°C · 清冽山谷空氣",
      "vibe": "🌲 花崗岩山谷 × 冰霧瀑布",
      "mumuPose": "hippo",
      "mumuNote": "Tunnel View 一望進整個優勝美地山谷真的太震撼！就算冬天水量較少，海拔 1,200m 的全美最高瀑布依舊超級壯觀！",
      "photos": [
        {
          "src": "../../photos_web/202401/20240105_192436785_iOS-d38288.webp",
          "caption": "優勝美地 Tunnel View 經典山谷全景"
        },
        {
          "src": "../../photos_web/202401/20240105_192442330_iOS-ea94ad.webp",
          "caption": "優勝美地 Tunnel View 經典山谷全景"
        },
        {
          "src": "../../photos_web/202401/20240105_234354468_iOS-e5e0d6.webp",
          "caption": "新娘面紗瀑布 Bridalveil Falls"
        },
        {
          "src": "../../photos_web/202401/20240105_234401674_iOS-c01c9b.webp",
          "caption": "新娘面紗瀑布 Bridalveil Falls"
        },
        {
          "src": "../../photos_web/202401/20240105_211140160_iOS-ea9588.webp",
          "caption": "全美最高優勝美地瀑布 Yosemite Falls"
        },
        {
          "src": "../../photos_web/202401/20240105_211248523_iOS-456ed1.webp",
          "caption": "全美最高優勝美地瀑布 Yosemite Falls"
        }
      ],
      "metrics": [
        {
          "label": "國家公園",
          "val": "Yosemite National Park"
        },
        {
          "label": "三大看點",
          "val": "Tunnel View・Bridalveil Falls・Yosemite Falls"
        },
        {
          "label": "步道海拔",
          "val": "約 1,200 公尺山谷景區"
        }
      ],
      "foods": [
        {
          "name": "Base Camp Eatery",
          "rating": 4.0,
          "shopId": "Base Camp Eatery",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Base%20Camp%20Eatery",
          "thumb": "../../photos_web/202401/20240105_231030303_iOS-beb560.webp",
          "note": "CP 值超高的山谷披薩！很難想像在國家公園山谷裡能吃到這麼好吃的餐點。"
        }
      ],
      "days": [
        "1/5｜Tunnel View 俯瞰山谷全景 ➔ 新娘面紗瀑布 ➔ 冰川峰頂視角 ➔ 優勝美地瀑布步道與遊客中心寄明信片。"
      ],
      "tip": "穿過隧道出 Tunnel View 的瞬間是最經典的優勝美地風景線，上午光線打在半圓丘與酋長岩上最適合拍照。"
    },
    {
      "id": "w23-bigsur",
      "tripId": "west-2023",
      "order": 11,
      "type": "city",
      "badge": "9",
      "x": 12.2,
      "y": 52.85,
      "labelPos": "left",
      "label": "一號公路",
      "title": "加州一號公路｜Carmel 小鎮・Pfeiffer 海灘・McWay 瀑布",
      "subtitle": "從內華達山谷西行太平洋海岸線：漫步童話小鎮卡梅爾、看大海蝕洞巨岩與懸崖瀑布",
      "date": "1/6",
      "season": "冬季 1 月",
      "weather": "10–16°C · 海岸陣雨微涼",
      "vibe": "🌊 太平洋一號公路 × 童話海濱小鎮",
      "mumuPose": "lying",
      "mumuNote": "在步調超慢的 Carmel 童話小鎮吃頓美味餐酒館，沿一號公路聽太平洋浪濤聲，幸運地在雨停瞬間趕完 McWay 瀑布步道！",
      "photos": [
        {
          "src": "../../photos_web/202401/20240107_001114768_iOS-20f9dd.webp",
          "caption": "Big Sur Pfeiffer Beach 海蝕洞海浪奇岩"
        },
        {
          "src": "../../photos_web/202401/20240107_001318743_iOS-6c8992.webp",
          "caption": "Big Sur Pfeiffer Beach 海蝕洞海浪奇岩"
        }
      ],
      "metrics": [
        {
          "label": "海岸路線",
          "val": "加州 1 號公路 Big Sur 經典段"
        },
        {
          "label": "核心看點",
          "val": "Carmel-by-the-Sea・Granite Canyon・Pfeiffer Beach・McWay Falls"
        },
        {
          "label": "甜點補給",
          "val": "Whole Foods & Van Leeuwen 冰淇淋"
        }
      ],
      "foods": [
        {
          "name": "Village Corner Bistro",
          "rating": 4.1,
          "shopId": "Village Corner Bistro",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Village%20Corner%20Bistro",
          "thumb": "../../photos_web/202401/20240106_211437654_iOS-bf71bb.webp",
          "note": "卡梅爾小鎮質感很不錯的暖心餐酒館。"
        },
        {
          "name": "van leeuwen ice cream",
          "rating": 4.3,
          "shopId": "van leeuwen ice cream",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Van%20Leeuwen%20Ice%20Cream",
          "thumb": "",
          "note": "香氣濃郁、口感絲滑的冰淇淋，與哈根達斯並駕齊驅的超好吃水準！"
        }
      ],
      "days": [
        "1/6｜Carmel By The Sea 童話建築群逛街 ➔ Granite Canyon Bridge ➔ Pfeiffer Beach 海蝕洞礁岩 ➔ McWay Falls 海岸瀑布 ➔ Capitola 海岸返北灣。"
      ],
      "tip": "Big Sur 一號公路海岸路段沿途訊號較弱且易遇季節性道路管制，出發前先下載離線地圖並留意加州公路即時路況。"
    },
    {
      "id": "e25-dc",
      "tripId": "east-2025",
      "order": 1,
      "type": "city",
      "badge": "1",
      "x": 75.6,
      "y": 49.85,
      "labelPos": "left",
      "label": "華盛頓 D.C.",
      "title": "華盛頓 D.C.｜國家廣場紀念碑群・史密森尼博物館免費巡禮",
      "subtitle": "2025 美東第一站：4 天看遍白宮、國會大廈、林肯紀念堂與世界頂級免費美術館／歷史館",
      "date": "5/25 – 5/28, 5/30",
      "season": "初夏 5 月底",
      "weather": "16–25°C · 晴朗綠蔭",
      "vibe": "🏛️ 首都大理石紀念建築 × 史密森尼博物館",
      "mumuPose": "arthur",
      "mumuNote": "走在國家廣場壯觀的大理石紀念堂之間超像走進歷史課本！史密森尼系列博物館與美術館幾乎全免費，逛到眼花撩亂！",
      "photos": [
        {
          "src": "../../photos_web/202505/20250526_182110479_iOS-cf7fb2.webp",
          "caption": "美國國會大廈 U.S. Capitol 圓頂與壁畫大廳"
        },
        {
          "src": "../../photos_web/202505/20250526_193754740_iOS-95bf30.webp",
          "caption": "美國國會大廈 U.S. Capitol 圓頂與壁畫大廳"
        },
        {
          "src": "../../photos_web/202505/20250526_193815418_iOS-8ae0ff.webp",
          "caption": "美國國會大廈 U.S. Capitol 圓頂與壁畫大廳"
        },
        {
          "src": "../../photos_web/202505/20250526_133139393_iOS-dc6cd5.webp",
          "caption": "林肯紀念堂莊嚴大理石列柱"
        },
        {
          "src": "../../photos_web/202505/20250526_150846037_iOS-e108dc.webp",
          "caption": "傑佛遜紀念堂與 Tidal Basin 倒影"
        },
        {
          "src": "../../photos_web/202505/20250526_153317812_iOS-f55e28.webp",
          "caption": "傑佛遜紀念堂與 Tidal Basin 倒影"
        },
        {
          "src": "../../photos_web/202505/20250526_142650817_iOS-3b34fd.webp",
          "caption": "第二次世界大戰國家紀念碑噴泉"
        },
        {
          "src": "../../photos_web/202505/20250527_162443091_iOS-7e340a.webp",
          "caption": "美國大屠殺遇難者紀念館磚造中庭"
        },
        {
          "src": "../../photos_web/202505/20250527_162553223_iOS-3694dd.webp",
          "caption": "美國大屠殺遇難者紀念館磚造中庭"
        },
        {
          "src": "../../photos_web/202505/20250528_170331364_iOS-3a0b70.webp",
          "caption": "史密森尼國立肖像館"
        },
        {
          "src": "../../photos_web/202505/20250528_180820538_iOS-da21bf.webp",
          "caption": "史密森尼國立肖像館"
        },
        {
          "src": "../../photos_web/202505/20250528_204045388_iOS-dccb44.webp",
          "caption": "美國國立自然史博物館恐龍與寶石廳"
        },
        {
          "src": "../../photos_web/202505/20250528_205700941_iOS-aac5f3.webp",
          "caption": "美國國立自然史博物館恐龍與寶石廳"
        },
        {
          "src": "../../photos_web/202505/20250530_185235592_iOS-e068e4.webp",
          "caption": "美國國家歷史博物館"
        }
      ],
      "metrics": [
        {
          "label": "停留天數",
          "val": "5 天（5/25 抵美，5/26–28 & 5/30 深度遊）"
        },
        {
          "label": "紀念軸線",
          "val": "華盛頓紀念碑・林肯／傑佛遜紀念堂・白宮・國會"
        },
        {
          "label": "博物館群",
          "val": "自然史・國家歷史・國立肖像館・Freer & Sackler"
        },
        {
          "label": "車站美食",
          "val": "Union Station 4.8★ Shake Shack"
        }
      ],
      "foods": [
        {
          "name": "Shake Shack Union Station",
          "rating": 4.8,
          "shopId": "Shake Shack Union Station",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Shake%20Shack%20Union%20Station&query_place_id=ChIJUVpdyia4t4kRUQAKcLUd3-4",
          "thumb": "../../photos_web/202505/20250530_203921416_iOS-ff2f3a.webp",
          "note": "在百年古典 Union Station 裡吃 4.8★ 多汁和牛堡，旅行補給幸福感滿點！"
        },
        {
          "name": "Fogo de Chão Brazilian Steakhouse",
          "rating": 4.7,
          "shopId": "Fogo de Chão Brazilian Steakhouse",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Fogo%20de%20Ch%C3%A3o%20Brazilian%20Steakhouse&query_place_id=ChIJleeiAJq3t4kRk0aQjdA8cts",
          "thumb": "../../photos_web/202505/20250527_220359687_iOS-cc04be.webp",
          "note": "多種部位巴西窯烤吃到飽，服務好、選高階牛排肉種更令人驚豔。"
        },
        {
          "name": "Hard Rock Cafe",
          "rating": 3.5,
          "shopId": "Hard Rock Cafe",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Hard%20Rock%20Cafe&query_place_id=ChIJM7DTlJC3t4kR6GDwTYeSESU",
          "thumb": "../../photos_web/202505/20250528_155132286_iOS-c7b83b.webp",
          "note": "DC 老字號美式搖滾漢堡分店，口味紮實道地。"
        }
      ],
      "days": [
        "5/25–26｜飛抵紐約轉進華盛頓 D.C. ➔ 徒步國家廣場、白宮、國會大廈與林肯／傑佛遜紀念堂。",
        "5/27｜深度參觀美國大屠殺遇難者紀念館 ＆ 美術館。",
        "5/28｜福特劇場 ➔ 史密森尼美國藝術博物館、國立肖像館與美國國立自然史博物館。",
        "5/30｜從巴爾的摩回訪 Freer / Arthur M. Sackler 東亞藝術藏館與美國國家歷史博物館。"
      ],
      "tip": "Freer Gallery 藏有極精彩的亞洲與美國藝術珍品，逛完再步行串聯國家歷史博物館與國會大廈非常順路！"
    },
    {
      "id": "e25-baltimore",
      "tripId": "east-2025",
      "order": 2,
      "type": "city",
      "badge": "2",
      "x": 77.55,
      "y": 47.45,
      "labelPos": "right",
      "label": "巴爾的摩 & MSG",
      "title": "巴爾的摩 Johns Hopkins｜百年醫學圓頂・夜衝 NBA 麥迪遜花園",
      "subtitle": "白天參訪世界頂尖醫學殿堂約翰霍普金斯與內港，晚上直衝紐約 MSG 看尼克 vs 溜馬 G5！",
      "date": "5/29",
      "season": "初夏 5 月底",
      "weather": "17–24°C · 港灣晴朗",
      "vibe": "🏥 百年醫學殿堂 × NBA 季後賽",
      "mumuPose": "battle",
      "mumuNote": "這天節奏太熱血！白天參觀約翰霍普金斯最古老的圓頂建築（聽說查房 run 就是這裡發源的！），晚上直衝麥迪遜廣場花園 NBA 季後賽！",
      "photos": [
        {
          "src": "../../photos_web/202505/20250529_173310107_iOS-12dbcb.webp",
          "caption": "約翰·霍普金斯醫院百年圓頂大廳"
        },
        {
          "src": "../../photos_web/202505/20250529_173454979_iOS-760d4b.webp",
          "caption": "約翰·霍普金斯醫院百年圓頂大廳"
        },
        {
          "src": "../../photos_web/202505/20250529_173522265_iOS-51817e.webp",
          "caption": "約翰·霍普金斯醫院百年圓頂大廳"
        },
        {
          "src": "../../photos_web/202505/20250529_140908000_iOS-e6f272.webp",
          "caption": "Johns Hopkins David H. Koch 癌症研究大樓"
        },
        {
          "src": "../../photos_web/202505/20250529_141603007_iOS-a543fc.webp",
          "caption": "Johns Hopkins David H. Koch 癌症研究大樓"
        },
        {
          "src": "../../photos_web/202505/20250529_185505477_iOS-10e2c1.webp",
          "caption": "巴爾的摩內港 Inner Harbor 水岸風光"
        },
        {
          "src": "../../photos_web/202505/20250529_185734168_iOS-93ab7b.webp",
          "caption": "巴爾的摩內港 Inner Harbor 水岸風光"
        }
      ],
      "metrics": [
        {
          "label": "醫學參訪",
          "val": "約翰·霍普金斯醫院・Koch 癌症研究・Armstrong 教育大樓"
        },
        {
          "label": "港灣散步",
          "val": "巴爾的摩 Inner Harbor"
        },
        {
          "label": "熱血夜晚",
          "val": "麥迪遜廣場花園（Knicks vs Pacers G5）"
        },
        {
          "label": "歷史彩蛋",
          "val": "醫學「查房 (rounding)」一詞發源於圓頂大廳！"
        }
      ],
      "days": [
        "5/29 白天｜Johns Hopkins 癌症研究大樓、醫學教育大樓、百年圓頂古蹟與 Inner Harbor 散步。",
        "5/29 夜晚｜一路北上直奔紐約麥迪遜廣場花園，坐在球員座位對面第 18 排感受 NBA 東區季後賽狂熱！"
      ],
      "tip": "Johns Hopkins 歷史圓頂建築內部保存極佳，且能一次看盡多位影響現代醫學史的傳奇醫師介紹。"
    },
    {
      "id": "e25-leg-dc-nyc",
      "tripId": "east-2025",
      "order": 3,
      "type": "transport",
      "icon": "🚆",
      "x": 79.45,
      "y": 44.8,
      "routeId": "r-e25-bal-nyc",
      "label": "DC ➔ 紐約二訪",
      "title": "東北走廊北上｜華盛頓・巴爾的摩 ➔ 紐約",
      "subtitle": "結束首都博物館與醫學巡禮，再次回到曼哈頓展開美術館與百老匯四連發",
      "date": "5/30 – 5/31",
      "season": "初夏 5–6 月交界",
      "weather": "18–26°C · 宜人初夏",
      "vibe": "🚆 東北走廊轉場",
      "mumuPose": "notbad",
      "mumuNote": "準備二訪曼哈頓！這次主攻 2023 年沒看完的古根漢、大都會印象派、MoMA、Edge 夕陽與百老匯音樂劇！",
      "photos": [
        {
          "src": "../../photos_web/202505/20250531_132132006_iOS-51d284.webp",
          "caption": "紐約中央公園初夏林蔭漫步"
        },
        {
          "src": "../../photos_web/202505/20250531_133342255_iOS-5782ae.webp",
          "caption": "紐約中央公園初夏林蔭漫步"
        }
      ],
      "metrics": [
        {
          "label": "移動走廊",
          "val": "巴爾的摩／DC ➔ 紐約曼哈頓"
        },
        {
          "label": "二訪目標",
          "val": "三大美術館・百老匯《Chicago》・Edge 觀景台"
        }
      ],
      "days": [
        "5/31 抵達曼哈頓即參加中央公園校友聯誼，接著直攻古根漢美術館螺旋大廳！"
      ],
      "tip": "第二次來到紐約，不用趕自由女神等初訪清單，能把整天優雅留給美術館畫廊與牛排餐廳！"
    },
    {
      "id": "e25-nyc",
      "tripId": "east-2025",
      "order": 4,
      "type": "city",
      "badge": "3",
      "x": 80.35,
      "y": 43.15,
      "dualVisitGroup": "nyc",
      "dualVisitLabel": "2025 美東二訪（4天）",
      "labelPos": "right",
      "label": "紐約二訪",
      "title": "紐約二訪｜古根漢・大都會・百老匯《Chicago》・Edge 日落",
      "subtitle": "2025 美東壓軸四日：深度沉浸三大美術館、Little Island、星巴克旗艦店與二刷 Peter Luger 5.0★",
      "date": "5/31 – 6/3",
      "season": "初夏 6 月初",
      "weather": "18–26°C · 微風晴朗",
      "vibe": "🎨 世界頂級美術館 × 百老匯 × 5.0★ 牛排",
      "mumuPose": "excellent",
      "mumuNote": "二訪紐約把質感拉滿！大都會 800-820 印象派真跡、古根漢螺旋建築、Edge 夜景，還要二刷 5.0★ Peter Luger 與 La Maison du Chocolat！",
      "photos": [
        {
          "src": "../../photos_web/202506/20250601_150717546_iOS-a1ccd7.webp",
          "caption": "大都會藝術博物館印象派真跡展廳"
        },
        {
          "src": "../../photos_web/202506/20250601_160510626_iOS-a91c1b.webp",
          "caption": "大都會藝術博物館印象派真跡展廳"
        },
        {
          "src": "../../photos_web/202505/20250531_205514886_iOS-2405d6.webp",
          "caption": "古根漢美術館螺旋天井建築"
        },
        {
          "src": "../../photos_web/202505/20250531_201158784_iOS-50be60.webp",
          "caption": "古根漢美術館螺旋天井建築"
        },
        {
          "src": "../../photos_web/202506/20250602_191601758_iOS-280021.webp",
          "caption": "現代藝術博物館 MoMA 典藏名作"
        },
        {
          "src": "../../photos_web/202506/20250602_203504337_iOS-11bfa1.webp",
          "caption": "現代藝術博物館 MoMA 典藏名作"
        },
        {
          "src": "../../photos_web/202506/20250602_234055075_iOS-19a8ec.webp",
          "caption": "Hudson Yards Edge 透明露台夕陽夜景"
        },
        {
          "src": "../../photos_web/202506/20250603_000409941_iOS-cd781b.webp",
          "caption": "Hudson Yards Edge 透明露台夕陽夜景"
        },
        {
          "src": "../../photos_web/202506/20250602_224932306_iOS-08b7f8.webp",
          "caption": "哈德遜河漂浮小島 Little Island"
        },
        {
          "src": "../../photos_web/202506/20250602_225035998_iOS-ec2059.webp",
          "caption": "哈德遜河漂浮小島 Little Island"
        },
        {
          "src": "../../photos_web/202506/20250602_215617710_iOS-5ee939.webp",
          "caption": "紐約星巴克烘焙工坊旗艦店（全球 2/6 達成）"
        },
        {
          "src": "../../photos_web/202506/20250602_215623716_iOS-a861f4.webp",
          "caption": "紐約星巴克烘焙工坊旗艦店（全球 2/6 達成）"
        },
        {
          "src": "../../photos_web/202506/20250602_153637002_iOS-263fa9.webp",
          "caption": "美國自然史博物館新翼 Gilder Center"
        },
        {
          "src": "../../photos_web/202506/20250602_160455776_iOS-cf0f0b.webp",
          "caption": "美國自然史博物館新翼 Gilder Center"
        },
        {
          "src": "../../photos_web/202505/20250531_153336699_iOS-f156d8.webp",
          "caption": "中央公園眺望台城堡 Belvedere Castle"
        },
        {
          "src": "../../photos_web/202505/20250531_161633509_iOS-69a80d.webp",
          "caption": "中央公園方尖碑 Cleopatra's Needle"
        },
        {
          "src": "../../photos_web/202506/20250603_141125384_iOS-6f1a7d.webp",
          "caption": "整修完工的林肯表演藝術中心"
        }
      ],
      "metrics": [
        {
          "label": "造訪次數",
          "val": "二訪城市｜第 2 次（2025/5–6）"
        },
        {
          "label": "美術館馬拉松",
          "val": "古根漢・大都會・自然史・MoMA 現代美術館"
        },
        {
          "label": "表演＆城市",
          "val": "百老匯《Chicago》・Little Island・High Line・Edge"
        },
        {
          "label": "後續行程",
          "val": "➔ 6/4 續飛歐洲比荷段（見未來歐洲篇）"
        }
      ],
      "foods": [
        {
          "name": "Peter Luger Steak House",
          "rating": 5.0,
          "shopId": "Peter Luger Steak House",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Peter%20Luger%20Steak%20House",
          "thumb": "../../photos_web/202308/20230818_001440209_iOS-78f7dd.webp",
          "note": "二訪依然給 5.0 滿分！最純粹極致的乾式熟成紅屋牛排（可多人分食）。"
        },
        {
          "name": "La Maison du Chocolat（紐約）",
          "rating": 5.0,
          "shopId": "La Maison du Chocolat（紐約）",
          "mapsUrl": "https://maps.app.goo.gl/uQTpfjrUxYZxvDua9",
          "thumb": "../../photos_web/202505/20250601_023320316_iOS-376c8e.webp",
          "note": "連逛三天都要報到的法式精品巧克力 5.0★ 愛店！"
        },
        {
          "name": "Benjamin Steakhouse",
          "rating": 4.6,
          "shopId": "Benjamin Steakhouse",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Benjamin%20Steakhouse&query_place_id=ChIJ3TH9CwFZwokRIvNO1SP0WLg",
          "thumb": "../../photos_web/202505/20250531_225325176_iOS-fb91a8.webp",
          "note": "傳統美式牛排館，自家乾式熟成 Prime 頂級牛排與培根都相當優秀。"
        },
        {
          "name": "Gallaghers Steakhouse",
          "rating": 4.5,
          "shopId": "Gallaghers Steakhouse",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Gallagher%E2%80%99s%20Steakhouse%20NYC&query_place_id=ChIJFQ55zVdYwokRUyAEIvUGfHw",
          "thumb": "../../photos_web/202506/20250601_190137970_iOS-da8761.webp",
          "note": "碳烤感與狂野風味十足的美式老牌牛排館，與 Peter Luger 各有千秋。"
        },
        {
          "name": "Aubi & Ramsa",
          "rating": 4.6,
          "shopId": "Aubi & Ramsa",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Aubi%20%26%20Ramsa&query_place_id=ChIJWd0c8ztZwokRqGeqVYRxOQg",
          "thumb": "",
          "note": "超有特色的微醺酒香 Gelato 冰淇淋酒吧！"
        },
        {
          "name": "il laboratorio del gelato",
          "rating": 4.2,
          "shopId": "il laboratorio del gelato",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=il%20laboratorio%20del%20gelato&query_place_id=ChIJZaAO5btZwokRj0rPPKJ5doY",
          "thumb": "",
          "note": "CP 值超高、口味選項超級豐富的手工義式冰淇淋。"
        }
      ],
      "days": [
        "5/31｜中央公園校友聚會、畢士大露臺＆方尖碑 ➔ 洛克菲勒中心 ➔ 古根漢美術館 ➔ Benjamin 牛排館。",
        "6/1｜大都會美術館 800–820 畫廊看莫內、梵谷印象派名作 ➔ 時代廣場 ➔ 百老匯音樂劇《Chicago》。",
        "6/2｜自然史＆ MoMA 現代美術館 ➔ 星巴克烘焙旗艦店 ➔ 雀兒喜市場・Little Island・High Line ➔ Edge 夕陽夜景。",
        "6/3｜林肯中心 ➔ 哥倫布圓環＆梅西百貨 ➔ 二刷 Peter Luger 圓滿收尾（➔ 6/4 續飛比利時＆荷蘭，詳見未來歐洲篇！）。"
      ],
      "tip": "本趟美東＋比荷 21 天行程自 6/4 起跨越歐亞大西洋續玩比利時與荷蘭；北美篇先收錄至 6/3 美東段，歐洲段將於歐洲互動地圖完整展開！"
    }
  ],
  "landmarks": [
    {
      "id": "lm-la",
      "stopId": "w23-la",
      "tripId": "west-2023",
      "x": 16.17,
      "y": 60.91,
      "dx": 0,
      "dy": -22,
      "scale": 1.0,
      "mumuDx": 0,
      "mumuDy": -16,
      "title": "洛杉磯 · 好萊塢山與 Hollywood 標誌",
      "svg": "\n          <path d=\"M-24,10 L-12,-8 L0,-11 L12,-7 L24,10 Z\" fill=\"#6f8753\" stroke=\"#fbf6eb\" stroke-width=\"3.4\" paint-order=\"stroke\" stroke-linejoin=\"round\"/>\n          <path d=\"M-24,10 L-12,-8 L0,-11 L12,-7 L24,10 Z\" fill=\"#7c935b\" stroke=\"#47331d\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/>\n          <path d=\"M-19,10 Q-5,0 10,3 L22,10 Z\" fill=\"#4f663a\"/>\n          <rect x=\"-18\" y=\"-12\" width=\"36\" height=\"8.5\" rx=\"2.5\" fill=\"#fbf6eb\" stroke=\"#47331d\" stroke-width=\"1.1\"/>\n          <text x=\"0\" y=\"-5.3\" text-anchor=\"middle\" font-family=\"'Plus Jakarta Sans',Arial,sans-serif\" font-size=\"6.1\" font-weight=\"900\" fill=\"#2c1c0f\" letter-spacing=\"0.4\">HOLLYWOOD</text>\n          <path d=\"M-9,-14 L-12,-20 M0,-15 L0,-22 M9,-14 L12,-20\" stroke=\"#e4a83b\" stroke-width=\"1.5\" stroke-linecap=\"round\"/>\n        "
    },
    {
      "id": "lm-grandcanyon",
      "stopId": "w23-grandcanyon",
      "tripId": "west-2023",
      "x": 25.7,
      "y": 58.65,
      "dx": -4,
      "dy": -20,
      "scale": 0.98,
      "mumuDx": 0,
      "mumuDy": -15,
      "title": "大峽谷國家公園 · 層疊紅岩峭壁",
      "svg": "\n          <path d=\"M-22,10 L-16,-7 L-8,-7 L-4,-14 L6,-14 L11,-6 L18,-6 L22,10 Z\" fill=\"#c7542c\" stroke=\"#fbf6eb\" stroke-width=\"3.4\" paint-order=\"stroke\" stroke-linejoin=\"round\"/>\n          <path d=\"M-22,10 L-16,-7 L-8,-7 L-4,-14 L6,-14 L11,-6 L18,-6 L22,10 Z\" fill=\"#d05f34\" stroke=\"#4d2614\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/>\n          <path d=\"M-15,-1 H15 M-18,4 H18\" stroke=\"#f0be7a\" stroke-width=\"1.4\" opacity=\"0.85\"/>\n          <path d=\"M-7,10 C-5,4 4,4 7,10 Z\" fill=\"#3a8696\" stroke=\"#fbf6eb\" stroke-width=\"0.9\"/>\n        "
    },
    {
      "id": "lm-antelope",
      "stopId": "w23-antelope",
      "tripId": "west-2023",
      "x": 27.6,
      "y": 55.6,
      "dx": 8,
      "dy": -22,
      "scale": 0.96,
      "mumuDx": 0,
      "mumuDy": -16,
      "title": "羚羊峽谷 · 流沙波浪紅砂岩與天光",
      "svg": "\n          <path d=\"M-18,10 C-20,-2 -13,-14 -4,-16 L5,-16 C14,-14 20,-2 18,10 Z\" fill=\"#e07439\" stroke=\"#fbf6eb\" stroke-width=\"3.4\" paint-order=\"stroke\" stroke-linejoin=\"round\"/>\n          <path d=\"M-18,10 C-20,-2 -13,-14 -4,-16 L5,-16 C14,-14 20,-2 18,10 Z\" fill=\"#db6c34\" stroke=\"#4d2614\" stroke-width=\"1.2\"/>\n          <path d=\"M-13,10 C-9,-2 -6,-9 -2,-15 L3,-15 C-1,-8 -4,-1 -6,10 Z\" fill=\"#ffe194\" opacity=\"0.88\"/>\n          <path d=\"M-12,-4 Q-4,0 -8,7 M13,-6 Q5,0 10,8\" fill=\"none\" stroke=\"#963418\" stroke-width=\"1.4\" stroke-linecap=\"round\"/>\n        "
    },
    {
      "id": "lm-vegas",
      "stopId": "w23-vegas",
      "tripId": "west-2023",
      "x": 21.58,
      "y": 56.58,
      "dx": 0,
      "dy": -22,
      "scale": 0.96,
      "mumuDx": 0,
      "mumuDy": -18,
      "title": "拉斯維加斯 · 經典霓虹標誌",
      "svg": "\n          <polygon points=\"0,-16 20,-3 0,10 -20,-3\" fill=\"#c83c2b\" stroke=\"#fbf6eb\" stroke-width=\"3.4\" paint-order=\"stroke\" stroke-linejoin=\"round\"/>\n          <polygon points=\"0,-16 20,-3 0,10 -20,-3\" fill=\"#b93222\" stroke=\"#f7cb5e\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/>\n          <circle cx=\"0\" cy=\"-19\" r=\"3\" fill=\"#ffe270\" stroke=\"#472814\" stroke-width=\"0.9\"/>\n          <text x=\"0\" y=\"-0.5\" text-anchor=\"middle\" font-family=\"'Plus Jakarta Sans',Arial,sans-serif\" font-size=\"6.4\" font-weight=\"900\" fill=\"#fff7da\" letter-spacing=\"0.4\">VEGAS</text>\n        "
    },
    {
      "id": "lm-sf",
      "stopId": "w23-sf",
      "tripId": "west-2023",
      "x": 11.8,
      "y": 47.2,
      "dx": -4,
      "dy": -24,
      "scale": 1.0,
      "mumuDx": 0,
      "mumuDy": -17,
      "title": "舊金山 · 金門大橋",
      "svg": "\n          <g stroke=\"#fbf6eb\" stroke-width=\"3.6\" paint-order=\"stroke\" stroke-linecap=\"round\">\n            <path d=\"M-23,4 H23\" stroke=\"#b93a23\" stroke-width=\"2.8\"/>\n            <rect x=\"-12.5\" y=\"-17\" width=\"3.5\" height=\"27\" fill=\"#b93a23\"/>\n            <rect x=\"9\" y=\"-17\" width=\"3.5\" height=\"27\" fill=\"#b93a23\"/>\n          </g>\n          <path d=\"M-23,-1 Q-16,-5 -10.8,-16 Q0,3 10.8,-16 Q16,-5 23,-1\" fill=\"none\" stroke=\"#b93a23\" stroke-width=\"1.4\"/>\n          <path d=\"M-5,-4 V4 M0,0 V4 M5,-4 V4\" stroke=\"#b93a23\" stroke-width=\"0.9\"/>\n          <path d=\"M-21,9 Q-10,6 0,9 Q10,12 21,9\" fill=\"none\" stroke=\"#3c738c\" stroke-width=\"2\" stroke-linecap=\"round\"/>\n        "
    },
    {
      "id": "lm-tahoe",
      "stopId": "w23-tahoe",
      "tripId": "west-2023",
      "x": 16.0,
      "y": 45.8,
      "dx": 2,
      "dy": -24,
      "scale": 0.96,
      "mumuDx": 0,
      "mumuDy": -18,
      "title": "太浩湖 · 內華達山脈雪峰與湖泊纜車",
      "svg": "\n          <path d=\"M-22,7 L-8,-14 L-1,-4 L9,-17 L22,7 Z\" fill=\"#4f6c78\" stroke=\"#fbf6eb\" stroke-width=\"3.4\" paint-order=\"stroke\" stroke-linejoin=\"round\"/>\n          <path d=\"M-22,7 L-8,-14 L-1,-4 L9,-17 L22,7 Z\" fill=\"#587584\" stroke=\"#2c3e48\" stroke-width=\"1.1\"/>\n          <polygon points=\"-8,-14 -12,-7 -5,-9\" fill=\"#ffffff\"/>\n          <polygon points=\"9,-17 4,-9 9,-11 13,-9\" fill=\"#ffffff\"/>\n          <ellipse cx=\"0\" cy=\"8\" rx=\"20\" ry=\"4\" fill=\"#3b7e9c\" stroke=\"#fbf6eb\" stroke-width=\"1.2\"/>\n          <line x1=\"-17\" y1=\"-13\" x2=\"17\" y2=\"-6\" stroke=\"#2b1b0e\" stroke-width=\"1.1\"/>\n          <rect x=\"0\" y=\"-8.5\" width=\"7\" height=\"5.5\" rx=\"1\" fill=\"#c04d29\" stroke=\"#2b1b0e\" stroke-width=\"0.8\"/>\n        "
    },
    {
      "id": "lm-silicon",
      "stopId": "w23-silicon",
      "tripId": "west-2023",
      "x": 13.25,
      "y": 49.55,
      "dx": 6,
      "dy": -18,
      "scale": 0.88,
      "mumuDx": 0,
      "mumuDy": -20,
      "title": "矽谷 · 史丹佛胡佛塔與紅瓦拱廊",
      "svg": "\n          <path d=\"M-12,10 V0 H-6 V-14 L0,-21 L6,-14 V0 H12 V10 Z\" fill=\"#e7d4ab\" stroke=\"#fbf6eb\" stroke-width=\"3.4\" paint-order=\"stroke\" stroke-linejoin=\"round\"/>\n          <rect x=\"-12\" y=\"1\" width=\"24\" height=\"9\" fill=\"#e5d0a3\" stroke=\"#5a3b1f\" stroke-width=\"1.1\"/>\n          <rect x=\"-5.5\" y=\"-14\" width=\"11\" height=\"24\" fill=\"#eedcb3\" stroke=\"#5a3b1f\" stroke-width=\"1.1\"/>\n          <path d=\"M-7,-14 L0,-21 L7,-14 Z\" fill=\"#b93d24\" stroke=\"#5a3b1f\" stroke-width=\"1\"/>\n          <line x1=\"0\" y1=\"-21\" x2=\"0\" y2=\"-25\" stroke=\"#5a3b1f\" stroke-width=\"1.2\"/>\n          <path d=\"M-13,1 L0,-3 L13,1 Z\" fill=\"#b93d24\"/>\n        "
    },
    {
      "id": "lm-yosemite",
      "stopId": "w23-yosemite",
      "tripId": "west-2023",
      "x": 16.45,
      "y": 49.7,
      "dx": 24,
      "dy": -20,
      "scale": 1.0,
      "mumuDx": 0,
      "mumuDy": -18,
      "title": "優勝美地國家公園 · 半圓丘與瀑布",
      "svg": "\n          <path d=\"M-21,10 L-16,-6 C-12,-14 -4,-16 0,-16 L1,-3 L12,-11 L21,10 Z\" fill=\"#8b9496\" stroke=\"#fbf6eb\" stroke-width=\"3.4\" paint-order=\"stroke\" stroke-linejoin=\"round\"/>\n          <path d=\"M-21,10 L-16,-6 C-12,-14 -4,-16 0,-16 L1,10 Z\" fill=\"#9ea6a8\" stroke=\"#3c4648\" stroke-width=\"1.1\"/>\n          <path d=\"M1,-3 L12,-11 L21,10 L1,10 Z\" fill=\"#6f7b7d\" stroke=\"#3c4648\" stroke-width=\"1.1\"/>\n          <path d=\"M11,-7 L11,10 M13,-5 L13,10\" stroke=\"#e4f6fb\" stroke-width=\"1.8\" stroke-linecap=\"round\"/>\n          <polygon points=\"-14,10 -9,0 -4,10\" fill=\"#2b6b4f\"/>\n          <polygon points=\"-8,10 -3,2 2,10\" fill=\"#21543d\"/>\n        "
    },
    {
      "id": "lm-bigsur",
      "stopId": "w23-bigsur",
      "tripId": "west-2023",
      "x": 12.2,
      "y": 52.85,
      "dx": -15,
      "dy": -14,
      "scale": 0.94,
      "mumuDx": 0,
      "mumuDy": -15,
      "title": "加州一號公路 · Big Sur 拱橋與海岸礁岩",
      "svg": "\n          <path d=\"M-21,8 V-4 H21 V8 L13,8 C10,-3 -10,-3 -13,8 Z\" fill=\"#decb9f\" stroke=\"#fbf6eb\" stroke-width=\"3.4\" paint-order=\"stroke\" stroke-linejoin=\"round\"/>\n          <path d=\"M-21,8 V-4 H21 V8 L13,8 C10,-3 -10,-3 -13,8 Z\" fill=\"#e5d4ab\" stroke=\"#5a3b1f\" stroke-width=\"1.1\"/>\n          <path d=\"M-22,10 Q-11,7 0,10 Q11,13 22,10\" fill=\"none\" stroke=\"#2d6e87\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>\n        "
    },
    {
      "id": "lm-boston",
      "stopId": "e23-boston",
      "tripId": "east-2023",
      "x": 83.02,
      "y": 36.42,
      "dx": 8,
      "dy": -22,
      "scale": 0.96,
      "mumuDx": 0,
      "mumuDy": -20,
      "title": "波士頓 · 哈佛紅磚鐘塔建築群",
      "svg": "\n          <path d=\"M-19,10 V-2 H-5 V-11 L0,-20 L5,-11 V-2 H19 V10 Z\" fill=\"#a8412b\" stroke=\"#fbf6eb\" stroke-width=\"3.4\" paint-order=\"stroke\" stroke-linejoin=\"round\"/>\n          <rect x=\"-19\" y=\"-2\" width=\"38\" height=\"12\" fill=\"#ad452e\" stroke=\"#4d2216\" stroke-width=\"1.1\"/>\n          <polygon points=\"-21,-2 0,-9 21,-2\" fill=\"#465969\" stroke=\"#2c353d\" stroke-width=\"0.9\"/>\n          <rect x=\"-4.5\" y=\"-12\" width=\"9\" height=\"8\" fill=\"#fbf5e6\" stroke=\"#4d2216\" stroke-width=\"1\"/>\n          <polygon points=\"-5.5,-12 0,-21 5.5,-12\" fill=\"#354856\" stroke=\"#2c353d\" stroke-width=\"0.9\"/>\n          <circle cx=\"0\" cy=\"-8\" r=\"2\" fill=\"#2c1d0f\"/>\n        "
    },
    {
      "id": "lm-nyc",
      "stopId": "e23-nyc",
      "stopIds": [
        "e23-nyc",
        "e25-nyc"
      ],
      "tripId": "east-2023",
      "tripIds": [
        "east-2023",
        "east-2025"
      ],
      "x": 80.05,
      "y": 42.85,
      "dx": 2,
      "dy": -26,
      "scale": 1.0,
      "mumuDx": 0,
      "mumuDy": -24,
      "title": "紐約 · 自由女神像與曼哈頓天際線",
      "svg": "\n          <path d=\"M-19,11 V-1 H-13 V-9 H-8 V11 Z M8,11 V-7 H13 V-13 L16,-19 L19,-13 V11 Z\" fill=\"#2c536e\" opacity=\"0.72\" stroke=\"#fbf6eb\" stroke-width=\"2.6\" paint-order=\"stroke\"/>\n          <g stroke=\"#fbf6eb\" stroke-width=\"3\" paint-order=\"stroke\" stroke-linejoin=\"round\">\n            <rect x=\"-7\" y=\"4\" width=\"14\" height=\"8\" fill=\"#7a6c5a\"/>\n            <path d=\"M-5,4 L-3,-10 L3,-10 L5,4 Z\" fill=\"#4fa48d\"/>\n            <circle cx=\"0\" cy=\"-13\" r=\"3\" fill=\"#4fa48d\"/>\n            <path d=\"M-2,-9 L-9,-21\" stroke=\"#4fa48d\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>\n          </g>\n          <rect x=\"-7\" y=\"4\" width=\"14\" height=\"8\" fill=\"#7a6c5a\" stroke=\"#433424\" stroke-width=\"1\"/>\n          <path d=\"M-5,4 L-3,-10 L3,-10 L5,4 Z\" fill=\"#4fa48d\" stroke=\"#2a574b\" stroke-width=\"1\"/>\n          <circle cx=\"0\" cy=\"-13\" r=\"2.8\" fill=\"#4fa48d\"/>\n          <path d=\"M-4,-15 L-2,-18 L0,-19 L2,-18 L4,-15\" fill=\"none\" stroke=\"#4fa48d\" stroke-width=\"1.2\"/>\n          <path d=\"M-2,-9 L-9,-20\" stroke=\"#4fa48d\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>\n          <circle cx=\"-10\" cy=\"-22\" r=\"2.8\" fill=\"#ffd25a\" stroke=\"#b95617\" stroke-width=\"0.9\"/>\n        "
    },
    {
      "id": "lm-niagara",
      "stopId": "e23-niagara",
      "tripId": "east-2023",
      "x": 73.15,
      "y": 39.45,
      "dx": 2,
      "dy": -20,
      "scale": 1.0,
      "mumuDx": 0,
      "mumuDy": -16,
      "title": "尼加拉瓜大瀑布 · 馬蹄瀑布奇觀",
      "svg": "\n          <path d=\"M-21,-5 C-11,-17 11,-17 21,-5\" fill=\"none\" stroke=\"#fbf6eb\" stroke-width=\"4.2\" stroke-linecap=\"round\"/>\n          <path d=\"M-20,-5 C-10,-16 10,-16 20,-5\" fill=\"none\" stroke=\"#e48a46\" stroke-width=\"1.7\" opacity=\"0.88\" stroke-linecap=\"round\"/>\n          <path d=\"M-18,-3 C-9,-13 9,-13 18,-3\" fill=\"none\" stroke=\"#4ca7b8\" stroke-width=\"1.5\" opacity=\"0.88\" stroke-linecap=\"round\"/>\n          <path d=\"M-21,9 V-1 C-12,-6 12,-6 21,-1 V9 Z\" fill=\"#2d6653\" stroke=\"#fbf6eb\" stroke-width=\"3\" paint-order=\"stroke\"/>\n          <path d=\"M-15,-2 C-5,-5 7,-4 15,0 L13,10 C4,8 -6,8 -15,10 Z\" fill=\"#77c3cf\" stroke=\"#366c7a\" stroke-width=\"1\"/>\n          <path d=\"M-10,-1 V8 M-3,-2 V8 M4,-2 V8 M10,0 V8\" stroke=\"#eefbff\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>\n          <ellipse cx=\"0\" cy=\"10\" rx=\"18\" ry=\"4\" fill=\"#ffffff\" stroke=\"#8ec2cc\" stroke-width=\"0.9\"/>\n        "
    },
    {
      "id": "lm-toronto",
      "stopId": "e23-toronto",
      "tripId": "east-2023",
      "x": 70.35,
      "y": 34.8,
      "dx": 0,
      "dy": -22,
      "scale": 1.02,
      "mumuDx": 0,
      "mumuDy": -23,
      "title": "多倫多 · CN Tower 加拿大國家電視塔",
      "svg": "\n          <g stroke=\"#fbf6eb\" stroke-width=\"3.2\" paint-order=\"stroke\" stroke-linejoin=\"round\">\n            <polygon points=\"-6,10 -2,-14 0,-26 2,-14 6,10\" fill=\"#29485f\"/>\n            <ellipse cx=\"0\" cy=\"-10\" rx=\"10\" ry=\"3.4\" fill=\"#29485f\"/>\n          </g>\n          <polygon points=\"-6,10 -2,-14 0,-26 2,-14 6,10\" fill=\"#32556e\" stroke=\"#1b2d3b\" stroke-width=\"1\"/>\n          <ellipse cx=\"0\" cy=\"-10\" rx=\"10\" ry=\"3.4\" fill=\"#32556e\" stroke=\"#1b2d3b\" stroke-width=\"1\"/>\n          <rect x=\"-8\" y=\"-11\" width=\"16\" height=\"2\" rx=\"1\" fill=\"#f7ca62\"/>\n          <line x1=\"0\" y1=\"-26\" x2=\"0\" y2=\"-16\" stroke=\"#c04029\" stroke-width=\"1.4\"/>\n          <path d=\"M-14,10 C-11,4 -7,4 -4,10 Z\" fill=\"#4f6d82\" stroke=\"#1b2d3b\" stroke-width=\"0.9\"/>\n        "
    },
    {
      "id": "lm-baltimore",
      "stopId": "e25-baltimore",
      "tripId": "east-2025",
      "x": 77.55,
      "y": 47.45,
      "dx": -14,
      "dy": -16,
      "scale": 0.88,
      "mumuDx": 0,
      "mumuDy": -18,
      "title": "巴爾的摩 · 約翰·霍普金斯醫院百年圓頂",
      "svg": "\n          <path d=\"M-16,10 V1 H-8 V-7 C-8,-14 8,-14 8,-7 V1 H16 V10 Z\" fill=\"#b44c32\" stroke=\"#fbf6eb\" stroke-width=\"3.4\" paint-order=\"stroke\" stroke-linejoin=\"round\"/>\n          <rect x=\"-16\" y=\"1\" width=\"32\" height=\"9\" fill=\"#b94e34\" stroke=\"#4f2216\" stroke-width=\"1\"/>\n          <path d=\"M-7,1 V-6 C-7,-12 7,-12 7,-6 V1 Z\" fill=\"#efe3c8\" stroke=\"#4f2216\" stroke-width=\"1\"/>\n          <line x1=\"0\" y1=\"-11\" x2=\"0\" y2=\"-18\" stroke=\"#c89a46\" stroke-width=\"1.5\"/>\n          <circle cx=\"0\" cy=\"-19\" r=\"2\" fill=\"#e8b851\"/>\n        "
    },
    {
      "id": "lm-dc",
      "stopId": "e25-dc",
      "tripId": "east-2025",
      "x": 75.6,
      "y": 49.85,
      "dx": -4,
      "dy": -24,
      "scale": 0.98,
      "mumuDx": 0,
      "mumuDy": -21,
      "title": "華盛頓 D.C. · 美國國會大廈圓頂",
      "svg": "\n          <path d=\"M-21,10 V2 H-10 V-5 C-10,-15 10,-15 10,-5 V2 H21 V10 Z\" fill=\"#f5ecd6\" stroke=\"#fbf6eb\" stroke-width=\"3.4\" paint-order=\"stroke\" stroke-linejoin=\"round\"/>\n          <rect x=\"-21\" y=\"2\" width=\"42\" height=\"8\" fill=\"#f5ecd6\" stroke=\"#5a3b1f\" stroke-width=\"1.1\"/>\n          <path d=\"M-9,2 V-5 C-9,-14 9,-14 9,-5 V2 Z\" fill=\"#fbf4e2\" stroke=\"#5a3b1f\" stroke-width=\"1.1\"/>\n          <path d=\"M-6,-2 V2 M0,-2 V2 M6,-2 V2 M-15,3 V9 M-9,3 V9 M9,3 V9 M15,3 V9\" stroke=\"#967752\" stroke-width=\"1\"/>\n          <line x1=\"0\" y1=\"-12\" x2=\"0\" y2=\"-20\" stroke=\"#5a3b1f\" stroke-width=\"1.3\"/>\n          <circle cx=\"0\" cy=\"-21\" r=\"2.2\" fill=\"#eab851\"/>\n        "
    }
  ]
};
