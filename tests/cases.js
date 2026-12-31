// 測試案例。q = 自然語言；form = 表單。expect.days 可覆寫要求天數；expect.pref/minRatio/base 供 prefs 檢查用。
(function () {
  var STD = ["basic", "meals", "sweetText", "kinds", "hours", "nodup", "budget", "perf"];
  function C(name, q, extra, more) {
    var c = { name: name, q: q, checks: STD.concat(more || []) };
    if (extra) c.expect = extra;
    return c;
  }
  window.CASES = [
    C("台北一天", "台北 一天", { days: 1 }),
    C("台北兩天", "台北 兩天", { days: 2 }, ["extraMeals"]),      // 沒要求：不排早餐、宵夜、甜點
    C("台中兩天", "台中 兩天", { days: 2 }),
    C("台南兩天", "台南 兩天", { days: 2 }),
    C("高雄一天", "高雄 一天", { days: 1 }),
    C("京都大阪楓葉四星", "京都 大阪 楓葉 11/26-11/30 四星以上", { days: 5 }, ["budget"]),
    C("東京三天", "東京 3天", { days: 3 }, ["budget"]),
    C("北海道四天", "北海道 4天", { days: 4 }),
    C("瑞士五天", "瑞士 5天", { days: 5 }),
    C("義大利七天", "義大利 7天", { days: 7 }, ["mealKinds"]),
    C("威尼斯兩天", "威尼斯 2天", { days: 2 }),      // 威尼斯提拉米蘇店 I Tre Mercanti 曾被排成午餐
    C("英國五天", "英國 5天", { days: 5 }),
    C("美西六天", "美西 6天", { days: 6 }),
    C("台東花蓮三天", "台東 花蓮 3天", { days: 3 }),
    C("六都三天", "六都 3天", { days: 3 }),
    C("台南夜市小吃兩天", "台南 兩天 夜市小吃", { days: 2 }),
    C("台北下午茶甜點", "台北 兩天 要排下午茶 甜點", { days: 2, dessert: [1, 2], dessertLabel: "甜點（午餐後）" }, ["extraMeals"]),
    C("台北早餐宵夜", "台北 兩天 要排早餐和宵夜", { days: 2, breakfast: true, late: true }, ["extraMeals"]),
    C("台中晚餐後甜點", "台中 兩天 晚餐後要甜點", { days: 2, dessert: [1, 2], dessertLabel: "甜點（晚餐後）" }, ["extraMeals"]),
    C("台北夜市順便吃", "台北 兩天 夜市", { days: 2, snacks: 1 }, ["extraMeals"]),      // 夜市、市場旁邊 300 m 內的小吃寫在景點下面
    { name: "表單東京甜點兩天一次", form: { cities: ["東京"], days: 4, dessert: "兩天一次" }, checks: STD.concat(["extraMeals"]), expect: { days: 4, dessert: [1, 2] } },
    { name: "表單沖繩住星のや", form: { cities: ["沖繩"], days: 3, hotel: "星のや沖繩", breakfast: true }, checks: STD.concat(["extraMeals"]), expect: { days: 3, breakfast: true, hotel: true } },
    C("沖繩沒填飯店", "沖繩 3天", { days: 3 }, ["extraMeals"]),      // 星のや（飯店類）不能出現
    C("悠閒親子京都", "京都 三天 悠閒 親子", { days: 3 }),
    C("緊湊東京", "東京 兩天 緊湊", { days: 2 }),
    C("早上下午各一個景點", "台北 兩天 早上下午各一個景點", { days: 2 }),
    C("只要五顆星餐廳", "台北 兩天 只要五顆星餐廳", { days: 2 }),
    C("預算每餐500內", "台中 兩天 預算每餐500以內", { days: 2 }, ["budget"]),
    C("偏好自然風景", "京都 3天 多一點自然風景",      // 北海道只有約 39 個景點、幾乎全排進去，看不出偏好差別，改用景點多的京都
      { days: 3, pref: "nature", minRatio: 0.15, base: "京都 3天" }, ["prefs"]),      // 京都資料以寺廟為主（名稱像自然景點的只有約 17 個），真正的判準是「比對照組高」
    C("偏好少博物館", "東京 3天 少一點博物館", { days: 3 }, ["basic", "lessMuseum"]),
    C("週一博物館東京", "12/7-12/8 東京 博物館", { days: 2 }),      // 12/7 是週一：很多博物館公休，要換掉
    C("週一台北", "12/7-12/9 台北", { days: 3 }),
    { name: "搜尋信義區清湯", q: "台灣台北信義區推薦清湯", checks: ["search", "perf"], expect: { district: "信義區", kw: "清湯", minShops: 1, maxShops: 60 } },
    { name: "搜尋大安區牛肉麵", q: "台北大安區牛肉麵", checks: ["search", "perf"], expect: { district: "大安區", kw: "牛肉麵", minShops: 1 } },
    // 食物搜尋（2026-12-28）：一項裡的詞都要符合，不是中一個就算
    { name: "搜尋雞白湯拉麵", q: "雞白湯拉麵", checks: ["search", "foodSearch", "perf"], expect: { kw: "雞白湯拉麵", minShops: 10, maxShops: 60, why: /白湯/, top: 5, more: true } },
    { name: "搜尋台北雞白湯拉麵", q: "推薦台北好吃的雞白湯拉麵", checks: ["search", "foodSearch"], expect: { kw: "雞白湯拉麵", minShops: 5, maxShops: 50, why: /白湯/, top: 5 } },
    { name: "搜尋炒飯：看那道菜的評價", q: "台北炒飯", checks: ["search", "foodSearch", "dishTier"], expect: { kw: "炒飯", minShops: 5, maxShops: 60, before: ["心潮飯店", "京鼎樓"], bad: /京鼎樓/ } },
    { name: "搜尋味噌拉麵", q: "味噌拉麵", checks: ["search", "foodSearch"], expect: { kw: "味噌拉麵", minShops: 1, maxShops: 30, not: /鰻魚飯專賣店/ } },
    { name: "搜尋拉麵和和牛", q: "東京拉麵和和牛", checks: ["search"], expect: { kw: "和牛", minShops: 5 } },
    { name: "搜尋清湯＝清燉", q: "清湯牛肉麵", checks: ["search", "foodSearch"], expect: { kw: "清湯牛肉麵", minShops: 5, maxShops: 40, why: /清燉|清湯/, top: 5 } },
    C("偏好古蹟建築", "京都 3天 多排古蹟建築",
      { days: 3, pref: "heritage", minRatio: 0.3, base: "京都 3天" }, ["prefs"]),
    C("偏好娛樂", "東京 3天 多一點娛樂",
      { days: 3, pref: "fun", minRatio: 0.2, base: "東京 3天" }, ["prefs"]),
    C("富士山逆富士一定要", "東京自由行5天，一定要去富士山看逆富士景觀",      // 沒日期：日出寫季節範圍；一定要 → 兩個清晨（天氣備案）
      { days: 5, dawn: { min: 2, tag: "逆富士", season: true } }, ["dawn", "sunrise"]),
    C("逆富士有日期", "4/5-4/8 東京 富士山 逆富士",
      { days: 4, dawn: { min: 1, tag: "逆富士", sunrise: /^日出約 05:[12]\d$/ } }, ["dawn"]),
    C("日出主題斯洛維尼亞", "斯洛維尼亞 3天 看日出", { days: 3, dawn: { min: 1, season: true, name: /Ojstrica/ } }, ["dawn", "mealKinds"]),      // 使用者：Ojstrica Viewpoint 是布萊德湖看日出最好的點
    C("日出主題有日期", "9/20-9/22 斯洛維尼亞 看日出", { days: 3, dawn: { min: 1, sunrise: /^日出約 0[67]:\d\d$/, name: /Ojstrica/ } }, ["dawn"]),
    {
      name: "表單京都三天午晚甜點早餐",
      form: { cities: ["京都"], start: "2026-11-26", end: "2026-11-28", pace: "適中", people: 2, dessert: "午晚都要", breakfast: true },
      checks: STD.concat(["budget", "extraMeals"]), expect: { days: 3, breakfast: true, dessert: [3, 6] }
    },
    // 「要 A 但不要 B」（2026-11-20：使用者填「想避開 威尼斯」＋「義大利７天遊」，結果第 4 天還是威尼斯）
    { name: "表單避開威尼斯（使用者回報）", form: { note: "義大利７天遊", avoid: "威尼斯", people: 2 }, checks: STD.concat(["avoid"]), expect: { days: 7, avoid: ["威尼斯"] } },
    { name: "表單美西避開洛杉磯拉斯維加斯", form: { cities: ["@美西"], days: 6, avoid: "洛杉磯, 拉斯維加斯" }, checks: STD.concat(["avoid"]), expect: { days: 6, avoid: ["洛杉磯", "拉斯維加斯"] } },
    { name: "表單京都大阪避開大阪", form: { cities: ["京都", "大阪"], days: 3, avoid: "大阪" }, checks: STD.concat(["avoid"]), expect: { days: 3, avoid: ["大阪"], cities: ["京都"] } },
    { name: "表單日本避開關西", form: { cities: ["@日本"], days: 5, avoid: "關西" }, checks: STD.concat(["avoid"]), expect: { days: 5, avoid: ["京都", "大阪", "奈良", "神戶"] } },
    { name: "表單台北避開關鍵字", form: { cities: ["台北"], days: 2, avoid: "象山, 故宮" }, checks: STD.concat(["avoid"]), expect: { days: 2, words: ["象山", "故宮"] } },
    C("美西不要洛杉磯", "美西 6天 不要洛杉磯", { days: 6, avoid: ["洛杉磯"] }, ["avoid"]),
    C("美西洛杉磯除外", "美西 5天，洛杉磯除外", { days: 5, avoid: ["洛杉磯"] }, ["avoid"]),
    C("美西洛杉磯不去", "美西6天洛杉磯不去", { days: 6, avoid: ["洛杉磯"] }, ["avoid"]),      // 「美西」不能一起被避開
    C("義大利避開兩城", "義大利７天 避開威尼斯、佛羅倫斯", { days: 7, avoid: ["威尼斯", "佛羅倫斯"] }, ["avoid"]),
    C("義大利除了羅馬以外", "義大利 5天 除了羅馬以外", { days: 5, avoid: ["羅馬"] }, ["avoid"]),
    C("瑞士義大利不要義大利", "瑞士 義大利 6天 不要義大利", { days: 6, avoid: ["羅馬", "威尼斯", "米蘭"] }, ["avoid"]),
    C("台東花蓮不要花蓮", "台東 花蓮 3天 不要花蓮", { days: 3, avoid: ["花蓮"], cities: ["台東"] }, ["avoid"]),
    C("京都不要清水寺", "京都 3天 不要清水寺", { days: 3, words: ["清水寺"] }, ["avoid"]),
    C("不要太累不是避開", "台北 兩天 不要太累", { days: 2, pace: "悠閒", noAvoid: true }, ["avoid"]),
    // 地區＋路線（2026-11-20：勾「歐洲」＋補充「德國五日遊」排到捷克，而且德勒斯登→布拉格→柏林來回折返）
    { name: "表單歐洲＋德國五日遊（使用者回報）", form: { cities: ["@歐洲"], note: "德國五日遊", people: 2 }, checks: STD.concat(["route"]), expect: { days: 5, regions: ["德國"], within: "德國" } },
    { name: "表單日本＋關西", form: { cities: ["@日本"], note: "關西4天" }, checks: STD.concat(["route"]), expect: { days: 4, regions: ["關西"], within: "關西" } },
    C("德國七天路線", "德國 7天", { days: 7, within: "德國" }, ["route"]),
    C("瑞士五天路線", "瑞士 5天", { days: 5, within: "瑞士" }, ["route"]),
    C("四城市五天都要排", "台北 台中 台南 高雄 5天", { days: 5, allCities: true }, ["route"]),      // 以前 4 個城市會變大範圍模式，台南、高雄沒排到
    C("東海岸不折返", "花蓮 台北 台東 宜蘭 5天", { days: 5, allCities: true }, ["route"]),      // 以前從花蓮出發一定折返
    C("城市比天數多要提醒", "台北 台中 台南 高雄 3天", { days: 3, warn: /沒有排到/ }, ["route"]),
    // 食評匯入＋日本賞楓／賞櫻季節（2026-11-20：榮太樓三越店排晚餐、Audrey 排午餐、食評是空的；沒日期的日本行程排滿賞楓點）
    { name: "表單日本十日避開三地（使用者回報）", form: { avoid: "九州、沖繩、北海道", note: "日本10日遊", people: 2 }, checks: STD.concat(["avoid", "season", "reviews", "mealKinds"]), expect: { days: 10, avoid: ["福岡", "長崎", "沖繩", "北海道"], noSeason: true } },
    C("九州不要長崎", "九州 4天 不要長崎", { days: 4, avoid: ["長崎"] }, ["avoid"]),
    C("日本避開九州", "日本 5天 避開九州", { days: 5, avoid: ["福岡", "熊本"] }, ["avoid"]),
    C("京都沒日期不排賞楓", "京都 3天", { days: 3, noSeason: true }, ["season"]),
    C("京都七月不排賞楓", "7/10-7/12 京都", { days: 3, noSeason: true }, ["season"]),
    C("京都七月指定楓葉要提醒", "7/10-7/12 京都 楓葉", { days: 3, noSeason: true, warn: /楓葉季/ }, ["season"]),
    C("京都十一月楓葉", "11/20-11/22 京都 楓葉", { days: 3, seasonTags: true }, ["season"]),
    C("東京八月不排賞櫻", "8/1-8/3 東京", { days: 3, noSeason: true }, ["season"]),
    C("東京四月櫻花", "4/1-4/3 東京 櫻花", { days: 3, seasonTags: true }, ["season"]),
    {
      name: "表單台北悠閒親子",
      form: { cities: ["台北"], start: "2026-11-20", end: "2026-11-21", pace: "悠閒", people: 3, who: "親子" },
      checks: STD, expect: { days: 2 }
    }
  ];
})();
