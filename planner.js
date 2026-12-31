/* 行程助手：用「我的旅遊日記＋美食地圖」資料庫回答旅遊問題。
 * 完全在瀏覽器裡執行（網站是靜態的，沒有伺服器、也沒有任何金鑰）：
 *   1. 解析問題／表單：日期、目的地、主題、餐廳最低星等、預算、節奏、只排六都…
 *   2. 把日記裡「所有天、所有旅行」的景點收在一起（同一個景點的心得合併），依評價、季節、主題打分，
 *      再依地理位置自己組出每一天（不是照抄某一天的行程）
 *   3. 一天的景點分到早上／下午／晚上（夜楓、點燈放晚上），餐廳必須在前後景點的路線上，否則寫「自理」
 *   4. 估算每段移動的時間並推薦交通方式；跨城市時寫出移動方式與時間
 * 用法：Planner.runForm(表單) 或 Planner.run("一句話")
 */
(function () {
  "use strict";
  var P = (window.Planner = {});
  var WD = "日一二三四五六";
  var NUM = { "一": 1, "二": 2, "兩": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9, "十": 10 };

  // ---------- 地名：城市（細）→ 國家／地區（粗，當備援）。範圍框 [南, 北, 西, 東]；box=null 表示用 metro.js 的六都邊界判斷 ----------
  var ENT = [];
  function ent(name, country, group, alias, box, isCountry) { ENT.push({ name: name, country: country, group: group, alias: alias || [name], box: box, isCountry: !!isCountry }); }
  // 日本
  ent("奈良", "日本", "日本", ["奈良"], [34.5, 34.8, 135.7, 135.95]);
  ent("京都", "日本", "日本", ["京都", "Kyoto", "嵐山", "宇治"], [34.85, 35.3, 135.5, 135.95]);
  ent("大阪", "日本", "日本", ["大阪", "Osaka"], [34.5, 34.85, 135.3, 135.7]);
  ent("神戶", "日本", "日本", ["神戶"], [34.6, 34.85, 134.95, 135.3]);
  ent("東京", "日本", "日本", ["東京", "Tokyo"], [35.5, 35.95, 139.3, 140.0]);
  ent("橫濱", "日本", "日本", ["橫濱"], [35.3, 35.5, 139.5, 139.75]);
  ent("富士山", "日本", "日本", ["富士山", "河口湖"], [35.3, 35.6, 138.5, 139.0]);
  ent("福岡", "日本", "日本", ["福岡"], [33.4, 33.8, 130.2, 130.6]);
  ent("熊本", "日本", "日本", ["熊本"], [32.6, 33.0, 130.5, 131.0]);
  ent("長崎", "日本", "日本", ["長崎"], [32.6, 33.0, 129.7, 130.0]);
  ent("沖繩", "日本", "日本", ["沖繩", "那霸"], [26.0, 27.0, 127.4, 128.5]);
  ent("北海道", "日本", "日本", ["北海道", "札幌", "小樽"], [41.4, 45.6, 139.3, 145.9]);
  // 台灣：六都用邊界（metro.js），其他縣市用範圍框
  ent("台北", "台灣", "台灣", ["台北", "臺北"], null);
  ent("新北", "台灣", "台灣", ["新北"], null);
  ent("桃園", "台灣", "台灣", ["桃園"], null);
  ent("台中", "台灣", "台灣", ["台中", "臺中"], null);
  ent("台南", "台灣", "台灣", ["台南", "臺南"], null);
  ent("高雄", "台灣", "台灣", ["高雄"], null);
  ent("基隆", "台灣", "台灣", ["基隆"], [25.08, 25.2, 121.62, 121.82]);
  ent("宜蘭", "台灣", "台灣", ["宜蘭", "礁溪", "蘇澳"], [24.3, 25.0, 121.4, 122.05]);
  ent("花蓮", "台灣", "台灣", ["花蓮"], [23.3, 24.3, 121.3, 121.8]);
  ent("台東", "台灣", "台灣", ["台東", "臺東", "池上"], [22.3, 23.4, 120.8, 121.5]);
  ent("新竹", "台灣", "台灣", ["新竹"], [24.5, 24.95, 120.8, 121.4]);
  ent("苗栗", "台灣", "台灣", ["苗栗"], [24.2, 24.7, 120.6, 121.3]);
  ent("南投", "台灣", "台灣", ["南投", "日月潭", "清境", "杉林溪", "溪頭", "合歡山"], [23.6, 24.3, 120.6, 121.4]);
  ent("彰化", "台灣", "台灣", ["彰化"], [23.8, 24.2, 120.3, 120.7]);
  ent("雲林", "台灣", "台灣", ["雲林"], [23.5, 23.85, 120.1, 120.8]);
  ent("嘉義", "台灣", "台灣", ["嘉義", "阿里山"], [23.2, 23.65, 120.1, 121.1]);
  ent("屏東", "台灣", "台灣", ["屏東", "墾丁"], [21.85, 22.9, 120.4, 121.0]);
  ent("金門", "台灣", "台灣", ["金門"], [24.35, 24.6, 118.2, 118.55]);
  // 其他亞洲
  ent("首爾", "韓國", "其他亞洲", ["首爾"], [37.3, 37.8, 126.7, 127.3]);
  ent("釜山", "韓國", "其他亞洲", ["釜山"], [34.9, 35.4, 128.8, 129.4]);
  ent("濟州島", "韓國", "其他亞洲", ["濟州"], [33.0, 33.7, 126.1, 127.0]);
  ent("曼谷", "泰國", "其他亞洲", ["曼谷"], [13.4, 14.1, 100.3, 101.0]);
  ent("新加坡", "新加坡", "其他亞洲", ["新加坡"], [1.1, 1.5, 103.5, 104.1]);
  ent("香港", "香港", "其他亞洲", ["香港"], [22.1, 22.6, 113.8, 114.5]);
  ent("馬爾地夫", "馬爾地夫", "其他亞洲", ["馬爾地夫"], [-1, 7.5, 72.4, 73.9]);
  // 歐洲
  ent("維也納", "奧地利", "歐洲", ["維也納"], [48.1, 48.35, 16.2, 16.55]);
  ent("薩爾茲堡", "奧地利", "歐洲", ["薩爾茲堡"], [47.7, 47.9, 12.95, 13.15]);
  ent("哈修塔特", "奧地利", "歐洲", ["哈修塔特", "哈爾斯塔特"], [47.4, 47.7, 13.4, 13.9]);
  ent("格拉茨", "奧地利", "歐洲", ["格拉茨"], [46.99, 47.15, 15.3, 15.5]);
  ent("布拉格", "捷克", "歐洲", ["布拉格"], [49.95, 50.2, 14.2, 14.7]);
  ent("庫倫洛夫", "捷克", "歐洲", ["庫倫洛夫", "契斯基克倫洛夫"], [48.75, 48.9, 14.2, 14.5]);
  ent("柏林", "德國", "歐洲", ["柏林"], [52.35, 52.7, 13.1, 13.7]);
  ent("德勒斯登", "德國", "歐洲", ["德勒斯登"], [50.95, 51.2, 13.6, 13.9]);
  ent("萊比錫", "德國", "歐洲", ["萊比錫"], [51.2, 51.45, 12.2, 12.5]);
  ent("慕尼黑", "德國", "歐洲", ["慕尼黑"], [48.0, 48.3, 11.3, 11.8]);
  ent("紐倫堡", "德國", "歐洲", ["紐倫堡"], [49.35, 49.55, 10.95, 11.25]);
  ent("奧格斯堡", "德國", "歐洲", ["奧格斯堡"], [48.3, 48.45, 10.8, 11.0]);
  ent("馬格德堡", "德國", "歐洲", ["馬格德堡"], [52.05, 52.2, 11.5, 11.75]);
  ent("日內瓦", "瑞士", "歐洲", ["日內瓦"], [46.1, 46.3, 6.0, 6.3]);
  ent("蒙特勒", "瑞士", "歐洲", ["蒙特勒", "黃金列車"], [46.35, 46.55, 6.8, 7.1]);
  ent("伯恩", "瑞士", "歐洲", ["伯恩", "伯爾尼"], [46.9, 47.0, 7.35, 7.5]);
  ent("因特拉肯", "瑞士", "歐洲", ["因特拉肯", "少女峰", "格林德瓦"], [46.5, 46.75, 7.7, 8.3]);
  ent("策馬特", "瑞士", "歐洲", ["策馬特", "馬特洪峰"], [45.95, 46.1, 7.65, 7.8]);
  ent("琉森", "瑞士", "歐洲", ["琉森"], [46.95, 47.15, 8.2, 8.6]);
  ent("盧加諾", "瑞士", "歐洲", ["盧加諾"], [45.95, 46.1, 8.85, 9.05]);
  ent("米蘭", "義大利", "歐洲", ["米蘭"], [45.35, 45.6, 9.0, 9.35]);
  ent("威尼斯", "義大利", "歐洲", ["威尼斯"], [45.35, 45.55, 12.2, 12.6]);
  ent("維羅納", "義大利", "歐洲", ["維羅納"], [45.35, 45.5, 10.9, 11.1]);
  ent("帕多瓦", "義大利", "歐洲", ["帕多瓦"], [45.35, 45.45, 11.8, 11.95]);
  ent("佛羅倫斯", "義大利", "歐洲", ["佛羅倫斯"], [43.7, 43.85, 11.1, 11.4]);
  ent("羅馬", "義大利", "歐洲", ["羅馬"], [41.75, 42.0, 12.3, 12.7]);
  ent("阿瑪菲海岸", "義大利", "歐洲", ["阿瑪菲", "波西塔諾", "卡布里"], [40.5, 40.7, 14.3, 14.7]);
  ent("那不勒斯", "義大利", "歐洲", ["那不勒斯"], [40.75, 40.95, 14.1, 14.4]);
  ent("巴塞隆納", "西班牙", "歐洲", ["巴塞隆納"], [41.3, 41.5, 2.0, 2.3]);
  ent("畢爾包", "西班牙", "歐洲", ["畢爾包"], [43.2, 43.4, -3.1, -2.8]);
  ent("聖塞巴斯提安", "西班牙", "歐洲", ["聖塞巴斯提安"], [43.25, 43.4, -2.1, -1.9]);
  ent("桑坦德", "西班牙", "歐洲", ["桑坦德"], [43.4, 43.5, -3.9, -3.7]);
  ent("阿姆斯特丹", "荷蘭", "歐洲", ["阿姆斯特丹"], [52.28, 52.45, 4.7, 5.1]);
  ent("海牙", "荷蘭", "歐洲", ["海牙"], [52.0, 52.15, 4.2, 4.45]);
  ent("布魯塞爾", "比利時", "歐洲", ["布魯塞爾"], [50.78, 50.95, 4.25, 4.5]);
  ent("布達佩斯", "匈牙利", "歐洲", ["布達佩斯"], [47.4, 47.6, 18.9, 19.2]);
  ent("盧比安納", "斯洛維尼亞", "歐洲", ["盧比安納", "盧布爾雅那"], [46.0, 46.12, 14.4, 14.6]);
  ent("布萊德湖", "斯洛維尼亞", "歐洲", ["布萊德"], [46.3, 46.45, 14.0, 14.2]);
  // 英國
  ent("倫敦", "英國", "英國", ["倫敦"], [51.3, 51.7, -0.5, 0.3]);
  ent("愛丁堡", "英國", "英國", ["愛丁堡"], [55.85, 56.0, -3.4, -3.0]);
  ent("格拉斯哥", "英國", "英國", ["格拉斯哥"], [55.8, 55.95, -4.4, -4.1]);
  ent("曼徹斯特", "英國", "英國", ["曼徹斯特"], [53.35, 53.6, -2.4, -2.1]);
  ent("利物浦", "英國", "英國", ["利物浦"], [53.3, 53.5, -3.1, -2.8]);
  ent("湖區", "英國", "英國", ["湖區", "溫德米爾"], [54.2, 54.7, -3.3, -2.7]);
  ent("布里斯托", "英國", "英國", ["布里斯托", "切達"], [51.2, 51.5, -3.0, -2.4]);
  ent("蘇格蘭高地", "英國", "英國", ["蘇格蘭高地", "高地", "天空島"], [56.2, 58.7, -7.0, -3.5]);
  // 北美
  ent("紐約", "美國", "北美", ["紐約"], [40.5, 40.95, -74.3, -73.7]);
  ent("華盛頓", "美國", "北美", ["華盛頓"], [38.8, 39.0, -77.2, -76.9]);
  ent("波士頓", "美國", "北美", ["波士頓"], [42.2, 42.5, -71.2, -70.9]);
  ent("尼加拉瀑布", "加拿大", "北美", ["尼加拉"], [43.0, 43.2, -79.2, -78.9]);
  ent("多倫多", "加拿大", "北美", ["多倫多"], [43.4, 43.9, -79.8, -79.2]);
  ent("舊金山灣區", "美國", "北美", ["舊金山", "灣區", "矽谷"], [37.2, 38.1, -122.6, -121.7]);
  ent("洛杉磯", "美國", "北美", ["洛杉磯"], [33.6, 34.3, -118.7, -117.7]);
  ent("拉斯維加斯", "美國", "北美", ["拉斯維加斯"], [35.9, 36.3, -115.4, -114.9]);
  ent("大峽谷", "美國", "北美", ["大峽谷", "羚羊峽谷", "馬蹄灣", "鮑威爾湖"], [35.9, 37.2, -113.2, -111.4]);
  ent("太浩湖", "美國", "北美", ["太浩湖"], [38.8, 39.3, -120.3, -119.8]);
  // 非洲
  ent("塞倫蓋蒂", "坦尚尼亞", "非洲", ["塞倫蓋蒂", "恩戈羅恩戈羅"], [-4.0, -1.5, 33.5, 35.8]);
  ent("安博塞利", "肯亞", "非洲", ["安博塞利"], [-2.9, -2.4, 37.0, 37.6]);
  ent("馬賽馬拉", "肯亞", "非洲", ["馬賽馬拉"], [-1.8, -1.0, 34.8, 35.5]);
  ent("模里西斯", "模里西斯", "非洲", ["模里西斯"], [-20.6, -19.9, 57.2, 57.9]);
  // 國家（備援；小國在前）
  ent("斯洛維尼亞", "斯洛維尼亞", "歐洲", ["斯洛維尼亞"], [45.4, 46.9, 13.3, 16.6], 1);
  ent("瑞士", "瑞士", "歐洲", ["瑞士"], [45.8, 47.9, 5.9, 10.6], 1);
  ent("奧地利", "奧地利", "歐洲", ["奧地利"], [46.3, 49.1, 9.5, 17.2], 1);
  ent("捷克", "捷克", "歐洲", ["捷克"], [48.5, 51.1, 12.0, 18.9], 1);
  ent("匈牙利", "匈牙利", "歐洲", ["匈牙利"], [45.7, 48.6, 16.1, 22.9], 1);
  ent("比利時", "比利時", "歐洲", ["比利時"], [49.4, 51.6, 2.5, 6.5], 1);
  ent("荷蘭", "荷蘭", "歐洲", ["荷蘭"], [50.7, 53.6, 3.3, 7.3], 1);
  ent("義大利", "義大利", "歐洲", ["義大利"], [36.5, 47.1, 6.6, 18.6], 1);
  ent("德國", "德國", "歐洲", ["德國"], [47.2, 55.1, 5.8, 15.1], 1);
  ent("西班牙", "西班牙", "歐洲", ["西班牙"], [36.0, 43.9, -9.5, 3.4], 1);
  ent("法國", "法國", "歐洲", ["法國", "巴黎"], [41.3, 51.2, -5.2, 9.6], 1);
  ent("英國", "英國", "英國", ["英國"], [49.8, 60.9, -8.7, 1.8], 1);
  ent("日本", "日本", "日本", ["日本"], [24.0, 46.0, 122.0, 146.0], 1);
  ent("台灣", "台灣", "台灣", ["台灣", "臺灣"], [21.8, 25.4, 118.0, 122.3], 1);
  ent("美國", "美國", "北美", ["美國"], [24.0, 49.5, -125.0, -66.5], 1);
  ent("加拿大", "加拿大", "北美", ["加拿大"], [41.6, 60.0, -141.0, -52.0], 1);
  ent("肯亞", "肯亞", "非洲", ["肯亞"], [-4.7, 5.0, 33.9, 41.9], 1);
  ent("坦尚尼亞", "坦尚尼亞", "非洲", ["坦尚尼亞"], [-11.8, -1.0, 29.3, 40.5], 1);
  var BY = {}; ENT.forEach(function (e) { BY[e.name] = e; });
  var METRO6 = ["台北", "新北", "桃園", "台中", "台南", "高雄"];

  // 使用者說的「大範圍」（國家、洲、美西／美東、六都…）→ 包含哪些地名
  var WEST = ["舊金山灣區", "洛杉磯", "拉斯維加斯", "大峽谷", "太浩湖"], EAST = ["紐約", "華盛頓", "波士頓", "尼加拉瀑布", "多倫多"];
  var REGIONS = [
    { name: "歐洲", alias: ["歐洲", "歐美"], test: function (e) { return e.group === "歐洲" || e.group === "英國"; } },
    { name: "英國", alias: ["英國", "蘇格蘭", "英格蘭"], test: function (e) { return e.country === "英國"; } },
    { name: "德國", alias: ["德國"], test: function (e) { return e.country === "德國"; } },
    { name: "奧地利", alias: ["奧地利"], test: function (e) { return e.country === "奧地利"; } },
    { name: "瑞士", alias: ["瑞士"], test: function (e) { return e.country === "瑞士"; } },
    { name: "義大利", alias: ["義大利"], test: function (e) { return e.country === "義大利"; } },
    { name: "西班牙", alias: ["西班牙"], test: function (e) { return e.country === "西班牙"; } },
    { name: "荷蘭", alias: ["荷蘭"], test: function (e) { return e.country === "荷蘭"; } },
    { name: "比利時", alias: ["比利時"], test: function (e) { return e.country === "比利時"; } },
    { name: "捷克", alias: ["捷克"], test: function (e) { return e.country === "捷克"; } },
    { name: "匈牙利", alias: ["匈牙利"], test: function (e) { return e.country === "匈牙利"; } },
    { name: "斯洛維尼亞", alias: ["斯洛維尼亞"], test: function (e) { return e.country === "斯洛維尼亞"; } },
    { name: "法國", alias: ["法國"], test: function (e) { return e.country === "法國"; } },
    { name: "美西", alias: ["美西", "美國西岸"], test: function (e) { return WEST.indexOf(e.name) >= 0; } },
    { name: "美東", alias: ["美東", "美國東岸"], test: function (e) { return EAST.indexOf(e.name) >= 0; } },
    { name: "美國", alias: ["美國"], test: function (e) { return e.country === "美國"; } },
    { name: "加拿大", alias: ["加拿大"], test: function (e) { return e.country === "加拿大"; } },
    { name: "北美", alias: ["北美", "歐美"], test: function (e) { return e.group === "北美"; } },
    { name: "非洲", alias: ["非洲", "肯亞", "坦尚尼亞", "模里西斯", "動物遊獵", "野生動物"], test: function (e) { return e.group === "非洲"; } },
    { name: "日本", alias: ["日本"], test: function (e) { return e.group === "日本"; } },
    { name: "關西", alias: ["關西", "京阪神"], test: function (e) { return ["京都", "大阪", "奈良", "神戶"].indexOf(e.name) >= 0; } },
    // 九州、四國、東北：用經緯度框（城市框以外的景點 cityOf 只會回傳「日本」，例：別府、鹿兒島），「避開九州」才會整個避開（2026-11-20）
    { name: "九州", alias: ["九州"], box: [30.9, 34.3, 128.5, 132.2], test: function (e) { return inBoxC(e, [30.9, 34.3, 128.5, 132.2]); } },
    { name: "四國", alias: ["四國", "四国"], box: [32.7, 34.5, 132.0, 134.8], test: function (e) { return inBoxC(e, [32.7, 34.5, 132.0, 134.8]); } },
    { name: "東北", alias: ["東北地方", "日本東北"], box: [37.0, 41.6, 139.0, 142.2], test: function (e) { return inBoxC(e, [37.0, 41.6, 139.0, 142.2]); } },
    { name: "六都", alias: ["六都"], test: function (e) { return METRO6.indexOf(e.name) >= 0; } },
    { name: "台灣", alias: ["台灣", "臺灣"], test: function (e) { return e.group === "台灣"; } },
    { name: "韓國", alias: ["韓國"], test: function (e) { return e.country === "韓國"; } },
    { name: "其他亞洲", alias: ["其他亞洲"], test: function (e) { return e.group === "其他亞洲"; } }      // 表單第一步的大範圍（2026-12-04）
  ];
  function inBoxC(e, b) { if (!e.box || e.isCountry || e.group !== "日本") return false; var la = (e.box[0] + e.box[1]) / 2, ln = (e.box[2] + e.box[3]) / 2; return la >= b[0] && la <= b[1] && ln >= b[2] && ln <= b[3]; }
  function regionMembers(name) {
    var r = REGIONS.filter(function (x) { return x.name === name; })[0];
    return r ? ENT.filter(r.test).map(function (e) { return e.name; }) : [];
  }
  // 六都邊界（metro.js）
  function inRing(x, y, ring) {
    var c = false;
    for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      var xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
    }
    return c;
  }
  function metroOf(lat, lng) {
    var M = window.METRO; if (!M || lat < 21.8 || lat > 25.4 || lng < 118 || lng > 122.3) return "";
    for (var k in M) for (var i = 0; i < M[k].length; i++) if (inRing(lng, lat, M[k][i])) return k;
    return "";
  }
  function cityOf(lat, lng) {
    var m = metroOf(lat, lng); if (m) return m;
    for (var i = 0; i < ENT.length; i++) { var b = ENT[i].box; if (b && lat >= b[0] && lat <= b[1] && lng >= b[2] && lng <= b[3]) return ENT[i].name; }
    return "";
  }
  function isMetro(lat, lng) { return !!metroOf(lat, lng); }
  function metroOut(req, lat, lng) {      // 「只排六都」只管台灣的點：同時選了日本、或台灣的新竹（城市）時，那些地方照排（2026-12-04 審查）
    if (!req.metro || isMetro(lat, lng)) return false;
    var c = cityOf(lat, lng), e = c && BY[c];
    if (e) return e.group === "台灣" && (req.cities || []).indexOf(c) < 0;
    return lat > 21.8 && lat < 25.4 && lng > 119.3 && lng < 122.1;
  }

  // ---------- 行政區（信義區、礁溪鄉、渋谷区…）：地址有寫的直接用；沒寫的店和日記景點，用附近已知行政區的店投票 ----------
  function normZh(s) { return String(s || "").replace(/臺/g, "台").replace(/区/g, "區").replace(/义/g, "義").replace(/门/g, "門").replace(/华/g, "華").replace(/兴/g, "興").replace(/凤/g, "鳳").replace(/乐/g, "樂").replace(/汤/g, "湯"); }
  function addrDistrict(a) {
    a = normZh(a).replace(/^\s*\d{3,6}/, "").replace(/台灣/g, "");
    var m = /([^\s\d,，]{1,3}[市縣])([^\s\d市縣里村,，]{1,3}[區鄉鎮市])/.exec(a);
    if (m) return m[2];
    m = /[都道府県縣]\s*(?:[^\s\d]{1,4}?市)?\s*([^\s\d市町]{1,4}?區)/.exec(a);
    return m ? m[1] : "";
  }
  var _dk = null;
  function distIndex() {
    if (_dk) return _dk;
    _dk = { g: {}, names: {} };
    (window.RESTAURANTS || []).forEach(function (r) {
      if (typeof r.lat !== "number" || !r.address) return;
      var d = addrDistrict(r.address); if (!d) return;
      _dk.names[d] = (_dk.names[d] || 0) + 1;
      var k = Math.floor(r.lat / 0.02) + "," + Math.floor(r.lng / 0.02); (_dk.g[k] = _dk.g[k] || []).push([r.lat, r.lng, d]);
    });
    return _dk;
  }
  function districtAt(lat, lng) {      // 1.5 km 內最近 7 家已知行政區的店，距離加權投票
    var ix = distIndex(), a = Math.floor(lat / 0.02), b = Math.floor(lng / 0.02), near = [], v = {};
    for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j++) (ix.g[(a + i) + "," + (b + j)] || []).forEach(function (p) { var d = hav(lat, lng, p[0], p[1]); if (d <= 1.5) near.push([d, p[2]]); });
    if (!near.length) return "";
    near.sort(function (x, y) { return x[0] - y[0]; });
    near.slice(0, 7).forEach(function (x) { v[x[1]] = (v[x[1]] || 0) + 1 / (0.15 + x[0]); });
    return Object.keys(v).sort(function (x, y) { return v[y] - v[x]; })[0];
  }
  function districtOf(o) {
    if (o._distK !== undefined) return o._distK;
    var d = o.address ? addrDistrict(o.address) : "";
    o._distK = d || (typeof o.lat === "number" ? districtAt(o.lat, o.lng) : "");
    return o._distK;
  }
  function inDistricts(req, o) { return !(req.districts && req.districts.length) || req.districts.indexOf(districtOf(o)) >= 0; }
  function hav(a, b, c, d) {
    var r = Math.PI / 180, p = (c - a) * r, l = (d - b) * r;
    var h = Math.sin(p / 2) * Math.sin(p / 2) + Math.cos(a * r) * Math.cos(c * r) * Math.sin(l / 2) * Math.sin(l / 2);
    return 12742 * Math.asin(Math.sqrt(h));
  }
  function two(n) { return n < 10 ? "0" + n : "" + n; }
  function allowedSet(req) {
    var s = {}, any = false;
    (req.cities || []).forEach(function (c) { s[c] = 1; any = true; });
    (req.regions || []).forEach(function (r) { regionMembers(r).forEach(function (c) { s[c] = 1; }); any = true; });
    return any ? s : null;
  }

  // ---------- 1. 解析一句話 ----------
  P.parse = function (q, today) {
    today = today || new Date();
    q = String(q || "").replace(/[０-９]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0); });      // 全形數字（義大利７天）
    var r = { raw: q, cities: [], regions: [], themes: [], minStars: null, days: null, start: null, end: null, keywords: [], capsSet: false, metro: false };
    var m = /(\d{1,2})\s*[\/月.]\s*(\d{1,2})\s*日?\s*[-~～到至—–]+\s*(?:(\d{1,2})\s*[\/月.]\s*)?(\d{1,2})/.exec(q);
    if (m) {
      var m1 = +m[1], d1 = +m[2], m2 = m[3] ? +m[3] : m1, d2 = +m[4];
      var y = today.getFullYear();
      var s = new Date(y, m1 - 1, d1);
      if (s < new Date(today.getFullYear(), today.getMonth(), today.getDate())) { y++; s = new Date(y, m1 - 1, d1); }
      var e = new Date(y, m2 - 1, d2);
      if (e < s) e = new Date(y + 1, m2 - 1, d2);
      r.start = s; r.end = e; r.days = Math.round((e - s) / 864e5) + 1;
    } else {
      var n = /(\d{1,2}|[一二兩三四五六七八九十])\s*(?:天|日)\s*(?:\d\s*夜)?/.exec(q);
      if (n) r.days = NUM[n[1]] || +n[1];
    }
    if (/非六都|只[排去要玩]?六都|六都內|避開非六都/.test(q)) r.metro = true;
    // 要避開的（不要洛杉磯、避開威尼斯、除了羅馬以外、洛杉磯除外）：先找出來，這些字不算目的地、主題、想吃的東西
    var blank = function (s) { return s.replace(/./g, " "); };
    var neg = negations(q.replace(/避開非六都|非六都/g, blank)), negNames = {};
    neg.places.forEach(function (p) { negNames[p.name] = 1; });
    var qa = q.split(""); neg.spans.forEach(function (sp) { for (var k = sp[0]; k < sp[1]; k++) qa[k] = " "; });
    var qPos = qa.join("");
    r.avoid = neg.words.slice(); r.avoidCities = {}; r.avoidPlaces = []; r.avoidBoxes = [];
    neg.places.forEach(function (p) { if (r.avoidPlaces.indexOf(p.name) < 0) r.avoidPlaces.push(p.name); expandPlace(p).forEach(function (c) { r.avoidCities[c] = 1; }); if (placeBox(p)) r.avoidBoxes.push(placeBox(p)); });
    var qq = qPos.replace(/非六都|避開非六都/g, blank);
    var hits = [];
    ENT.forEach(function (c) { if (c.isCountry || negNames[c.name]) return; c.alias.forEach(function (a) { var i = qq.indexOf(a); if (i >= 0) hits.push([i, c.name, 0]); }); });
    REGIONS.forEach(function (rg) { if (negNames[rg.name]) return; rg.alias.forEach(function (a) { var i = qq.indexOf(a); if (i >= 0) hits.push([i, rg.name, 1]); }); });
    hits.sort(function (a, b) { return a[0] - b[0]; });
    q = qPos;
    hits.forEach(function (h) {
      if (h[2] === 0) { if (r.cities.indexOf(h[1]) < 0) r.cities.push(h[1]); }
      else if (r.regions.indexOf(h[1]) < 0) r.regions.push(h[1]);
    });
    r.regions = r.regions.filter(function (rg) { var mem = regionMembers(rg); return !r.cities.some(function (c) { return mem.indexOf(c) >= 0; }); });
    narrowRegions(r);
    var pp = parsePrefs(q); r.prefs = pp.prefs; q = pp.rest;      // 「少一點博物館」不能被當成博物館主題
    if (/楓|紅葉|賞楓|落葉|銀杏/.test(q)) r.themes.push("leaf");
    if (/櫻|花見/.test(q)) r.themes.push("sakura");
    if (/溫泉|泡湯/.test(q)) r.themes.push("onsen");
    if (/購物|逛街|買/.test(q)) r.themes.push("shop");
    if (/夜景|夜楓|點燈/.test(q)) r.themes.push("night");
    if (/古蹟|歷史|古城|古堡|文化遺產|人文/.test(q)) r.themes.push("heritage");
    if (/親子|小孩|小朋友|孩子|帶小/.test(q)) r.themes.push("family");
    if (/自然|風景|健行|登山|賞景|景觀|國家公園|大自然|山水/.test(q)) r.themes.push("nature");
    if (/火車|鐵道|鐵路|登山火車|纜車/.test(q)) r.themes.push("train");
    if (/夜市|市場|小吃街/.test(q)) r.themes.push("market");
    if (/博物館|美術館|展覽|藝術/.test(q)) r.themes.push("museum");
    if (/展望|觀景台|觀景/.test(q)) r.themes.push("view");
    if (/娛樂|好玩|遊樂|樂園|刺激/.test(q)) r.themes.push("fun");
    if (DAWN_Q.test(q)) r.themes.push("dawn");      // 逆富士、日出、倒影、朝霧：只有清晨看得到
    r.must = /一定要|務必|必去|非去不可|一定得|絕對要/.test(q);
    if (/逆富士|逆さ富士/.test(q) && r.cities.length && r.cities.indexOf("富士山") < 0 && r.cities.some(function (c) { return BY[c] && BY[c].country === "日本"; })) r.cities.push("富士山");      // 「東京 5 天看逆富士」：富士山一帶也要納入
    if (/悠閒|輕鬆|慢慢|不要太累|不趕|放鬆/.test(q)) r.pace = "悠閒"; else if (/緊湊|充實|多排|多一點景點|塞滿/.test(q)) r.pace = "緊湊";
    var st = /([3-5](?:\.\d)?|[三四五])\s*(?:顆|個|个)?\s*星/.exec(q) || /(?:評分|星等)\s*([3-5](?:\.\d)?)/.exec(q);
    if (st) r.minStars = NUM[st[1]] || parseFloat(st[1]);
    var kw = /(拉麵|燒肉|壽司|鰻魚|甜點|咖啡|牛排|火鍋|海鮮|居酒屋|早餐|蕎麥麵|烏龍麵|丼|抹茶|豆腐|懷石|定食|義大利麵|披薩|漢堡|鍋)/g, k;
    while ((k = kw.exec(q))) if (r.keywords.indexOf(k[1]) < 0) r.keywords.push(k[1]);
    var qn = normZh(qPos); r.districts = [];      // 「不要〇〇」的字不算行政區、也不算想吃的關鍵字      // 行政區：資料庫地址裡出現過的名稱才算（信義區、礁溪鄉、渋谷区…）
    Object.keys(distIndex().names).forEach(function (d) { if (d.length >= 2 && qn.indexOf(d) >= 0) r.districts.push(d); });
    r.districts = r.districts.filter(function (d) { return !r.districts.some(function (e) { return e !== d && e.indexOf(d) >= 0; }); });
    if (r.districts.length && !r.cities.length && !r.regions.length) { var c0 = cityOfDistrict(r.districts[0]); if (c0) r.cities.push(c0); }
    freeKeywords(qn, r);      // 食物詞：連在一起寫的當成「一項」（雞白湯拉麵），比對交給 food_search.js
    r.caps = Object.assign({}, PACE[r.pace || "適中"]);
    if (r.pace === "悠閒" || r.pace === "緊湊") r.capsSet = true;
    var cap1 = /(?:早上|上午|下午|早)[^，。,;；\n]*?只[要去]\s*([1-5]|[一二兩三四五])\s*個\s*景點/.exec(q) || /(?:早上|上午|下午)[^，。,;；\n]*?各\s*([1-5]|[一二兩三四五])\s*個\s*景點?/.exec(q) || /只[要去]\s*([1-5]|[一二兩三四五])\s*個\s*景點/.exec(q);
    var cap2 = /(?:一天|每天|每日)[^，。,;；\n]*?([1-6]|[一二兩三四五六])\s*個\s*景點/.exec(q);
    if (cap1) { var c1 = NUM[cap1[1]] || +cap1[1]; r.caps.am = r.caps.pm = c1; r.capsSet = true; if (c1 <= 1) { r.pace = r.pace || "悠閒"; r.caps.eve = 1; } }
    else if (cap2) { var c2 = NUM[cap2[1]] || +cap2[1], slots = ["am", "pm", "eve"]; r.caps = { am: 0, pm: 0, eve: 0 }; for (var si = 0; si < c2; si++) r.caps[slots[si % 3]]++; r.capsSet = true; }
    r.dessert = dessertFreq(q);      // 甜點：午餐後／晚餐後／午晚都要／兩天一次（沒提到＝不排）
    r.breakfast = /早餐/.test(q) && !/不(?:要|用|吃|排)早餐/.test(q);
    r.late = /宵夜|消夜/.test(q) && !/不(?:要|用|吃|排)[宵消]夜/.test(q);
    var hm = /住(?:在)?\s*([^\s，,。、；;]{2,24})/.exec(q);
    if (hm) { var hs = hotelSet(hm[1]); if (hs.label) r.hotel = hs.label; }      // 「住星のや沖繩」：資料庫有那間飯店的餐廳才算
    dropAvoided(r);
    r.intent = (r.start || r.days || /行程|安排|規劃|怎麼玩|如何玩|幾天|日遊/.test(q)) ? "plan" : "search";
    return r;
  };

  // ---------- 資料 ----------
  var TRIVIAL = /機場|空港|車站|駅|站$|巴士|公車|電車|住宿|飯店|旅館|旅社|民宿|Hotel|超市|超商|便利|Lawson|FamilyMart|7-?ELEVEN|Seicomart|セイコーマート|MINISTOP|Daily Yamazaki|全家|萊爾富|^逛|唐吉訶德|驚安|ドン・キホーテ|藥妝|松本清|Animate|駿河屋|Bandai|扭蛋|PARCO|百貨|LOFT|Uniqlo|無印|行李|Airport|Station|Hbf|Bahnhof|Supermarket|Rest ?area|Rastplatz|Parking|Mall|Shopping|Duty Free|Petrol|Gas Station|Quick Mart|Carrefour|Naivas|beads|Apple Store|Costco|Walmart|Target|Trader Joe|Whole Foods|Hertz|Rental Car|停車場|加油站|休息站|服務區|逛街|普普通通|Institut|Institute|Klinik|Krankenhaus|Hospital|Department|Universitätsmedizin|Charité|研究所|醫院|診所|實驗室|藥局|藥房|Pharmacy/i;
  var ERRAND = /幫.{0,4}買|代購|代買|PARCO|Shinsaibashi|草莓/;
  var NOT_PLACE = /イオン|AEON|大丸|高島屋|髙島屋|LE LABO|栃木少女|愛知|佐賀|熊本熊紅|愛媛|靜岡閃耀香|紅臉頰|香野|鹿兒島和牛|福岡甘王|商店街|アーケード|Plaza$|名店/i;
  var POS = /超(?:美|漂亮|好看|讚|推)|MVP|最強|必去|推薦|絕對|滿足|壯觀|夢幻|驚豔|爆擊|最好看|很美|相當(?:美麗|好看|漂亮|壯觀)|不愧|太美|神級|絕景/g;
  var NEG = /掉光|落光|枯|可惜|遺憾|沒什麼|普通|失望|不推薦|雷|沒看到|關閉|休館|整修/g;
  var LEAF = /楓|紅葉|落葉|銀杏|見頃|もみじ/;
  var MAPLE = /楓|紅葉|もみじ|見頃/, GINKGO = /銀杏|イチョウ|いちょう/, NO_MAPLE = /(?:找不到|沒有|沒看到|看不到|無)\S{0,3}(?:楓|紅葉)/;
  var NIGHT = /夜間|夜楓|點燈|ライトアップ|光舞|夜景|夜參/;

  // ---------- 清晨景點（逆富士、日出、朝霧、雲海）：只能排在「清晨」，而且前一晚要住附近 ----------
  var DAWN_TXT = /逆富士|逆さ富士|日出|朝霧|雲海|曙光|ご来光|御來光|sunrise/i, DAWN_NAME = /日出|朝霧|ご来光|Sunrise/i;
  var DAWN_Q = /逆富士|逆さ富士|日出|倒影|朝霧|雲海|ご来光|曙光|sunrise/i;
  function isDawn(name, txt, mmin, ty) {
    if (mmin != null && mmin >= 480) return false;      // 我自己 8 點以後才去的（城山日出峰 10:25）：名字有「日出」也不是清晨景點
    if (DAWN_TXT.test(txt) || (DAWN_NAME.test(name) && !STREET.test(name))) return true;
    return mmin != null && mmin < 420 && !W_MORNMKT.test(name) && !/公園|Park|Garden|庭園|御苑/i.test(name) && !!(ty.view || ty.hike || /湖|潭|海灘|海岸|岬|Beach|Lake|\bSee\b|Viewpoint|觀景|展望/i.test(name));      // 7 點前去的湖、山、觀景台（例：Lahn 觀景台 04:50）；市區公園早上散步不算
  }
  function dawnTag(s) {
    var t = s.name + " " + s.lines.join(" ");
    return /逆富士|逆さ富士/.test(t) ? "逆富士" : /雲海/.test(t) ? "雲海" : /朝霧/.test(t) ? "朝霧" : /日出|ご来光|sunrise/i.test(t) ? "日出" : "清晨";
  }
  // 日出時間：NOAA 簡化公式（離線計算，不用任何 API）。時區用國家粗分＋夏令時間
  var TZ = { "日本": 9, "韓國": 9, "台灣": 8, "香港": 8, "新加坡": 8, "泰國": 7, "馬爾地夫": 5, "肯亞": 3, "坦尚尼亞": 3, "模里西斯": 4, "英國": 0 };
  function nthSun(y, m, k) { var d = new Date(y, m, 1); d.setDate(1 + (7 - d.getDay()) % 7 + 7 * (k - 1)); return d; }
  function lastSun(y, m) { var d = new Date(y, m + 1, 0); d.setDate(d.getDate() - d.getDay()); return d; }
  function tzOf(lat, lng, date) {
    var e = BY[cityOf(lat, lng)] || {}, c = e.country, y = date.getFullYear();
    if (c && TZ[c] != null) return TZ[c] + (c === "英國" && date >= lastSun(y, 2) && date < lastSun(y, 9) ? 1 : 0);
    if (e.group === "歐洲") return 1 + (date >= lastSun(y, 2) && date < lastSun(y, 9) ? 1 : 0);
    if (c === "美國" || c === "加拿大") {
      var b = lng < -114 ? -8 : lng < -101 ? -7 : lng < -87 ? -6 : -5;
      return b + (e.name !== "大峽谷" && date >= nthSun(y, 2, 2) && date < nthSun(y, 10, 1) ? 1 : 0);      // 亞利桑那不實施夏令時間
    }
    return Math.round(lng / 15);
  }
  function sunriseMin(date, lat, lng) {
    var r = Math.PI / 180, g = 2 * Math.PI / 365 * (doy(date) - 1);
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var de = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var x = Math.cos(90.833 * r) / (Math.cos(lat * r) * Math.cos(de)) - Math.tan(lat * r) * Math.tan(de);
    if (x < -1 || x > 1) return null;      // 永晝／永夜
    return Math.round(720 - 4 * (lng + Math.acos(x) / r) - eq + tzOf(lat, lng, date) * 60);
  }
  function hm(m) { return Math.floor(m / 60) + ":" + two(m % 60); }
  function sunText(date, lat, lng) {
    if (date) { var m = sunriseMin(date, lat, lng); return m == null ? "" : "日出約 " + fmtHM(m); }
    var lo = 1e9, hi = -1e9, y = new Date().getFullYear();
    for (var d = 0; d < 365; d += 5) { var v = sunriseMin(new Date(y, 0, 1 + d), lat, lng); if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }
    return lo > hi ? "" : "日出依季節約 " + hm(Math.round(lo / 10) * 10) + "–" + hm(Math.round(hi / 10) * 10);
  }
  var LODGE = [["山中湖", 35.415, 138.875], ["河口湖", 35.505, 138.765], ["西湖", 35.495, 138.68], ["精進湖", 35.47, 138.61], ["本栖湖", 35.46, 138.59], ["忍野", 35.46, 138.835], ["富士吉田", 35.487, 138.8]];
  function lodgeArea(s) {      // 「建議前一晚住〇〇附近」的〇〇
    var best = null, bd = 6;
    LODGE.forEach(function (a) { var d = hav(s.lat, s.lng, a[1], a[2]); if (d < bd) { bd = d; best = a[0]; } });
    if (best) return best;
    var c = cityOf(s.lat, s.lng);      // 觀景台、步道口不是住的地方：改寫城鎮名（Ojstrica Viewpoint → 布萊德湖）
    if (/Viewpoint|Lookout|View ?Point|Aussicht|觀景|展望|步道|Trail|登山口|山頂|Summit/i.test(s.name) && c && BY[c] && !BY[c].isCountry) return c;
    return s.name;
  }

  // ---------- 景點分類、去雜訊、去重（2026-11-18：匯入大量沒日記的景點後） ----------
  // 沒日記的景點（只有名稱和座標）才會被這些規則排除／降權；使用者自己寫過心得的景點不受影響
  var JUNK_SPOT = /超市|Supermercato|Supermarkt|Supermarket|Migros|Lidl|Aldi|售票處|售票口|售票亭|Ticket (?:Office|Counter|Booth)|Hermès|Hermes|Louis Vuitton|Gucci|Prada|Bucherer|Rolex|Cartier|Chanel|Dior|Burberry|Tiffany|Apple Store|Outlet|星巴克|Starbucks|麥當勞|McDonald|Booking\.com|租車|Car Hire|Car Rental|換錢|Money Exchange|Post Office|郵局|銀行|\bBank\b|\bATM\b|Rinascente|Department Store|購物中心|購物商場|Shopping|Galeria Kaufhof|H&M|Zara|Zalando|Foot Locker|Swarovski|\bRestaurant\b|\bRistorante\b|\bOsteria\b|\bTrattoria\b|\bPizzeria\b|\bBrasserie\b|\bTaverna\b|\bGasthaus\b|\bDining\b|Pandora|Duty Free|微風|新光三越|遠東百貨|SOGO|ATT 4 FUN|大遠百|京站|三創|誠品生活|Mitsukoshi|Lotte Mart|Premium Outlets/i;
  var UNI = /大學|University|Universität|Universita|Università|學院|College|校區|高中|國小|國中|學校/i;
  var STREET = /^(?:Via|Corso|Viale|Strada|Rue|Calle|Avenida|Ulica)\b|(?:strasse|straße|gasse|street|road|avenue|lane|way)$|(?:路|街|大道)$/i;
  var T_HIKE = /步道|登山|古道|縱走|山徑|峰|嶺|瀑布|Trail|Hike|Hiking|Peak|Gipfel|wanderweg|rundweg|Höhenweg|山$|岳$|Mt\.|Mount |Gletscher|Glacier/i;
  var T_NATURE = /湖|潭|海灘|海岸|瀑布|國家公園|森林|溪|峽谷|草原|高原|牧場|農場|濕地|海灣|岬|\bLake\b|\bSee\b|Beach|Falls|National Park|Forest|Valley|Canyon|\bBay\b|Island|Glacier|冰河|火山|溫泉|公園|Park\b|山|峰|Peak|Gornergrat|Matterhorn/i;
  var T_HERITAGE = /古蹟|古堡|古城|城堡|城門|廟|寺|宮|神社|大教堂|教堂|修道院|遺址|故居|老街|紀念館|紀念堂|歷史|赤崁|安平|領事館|砲台|燈塔|Castle|Schloss|\bBurg\b|Church|Cathedral|Kirche|\bDom\b|Abbey|Palace|Palazzo|Temple|Shrine|\bFort\b|Ruins|Basilica|Duomo|Colosseum|Forum|Arena|Old Town|Altstadt|Historic|Cloister|Kloster|Basilika|Chiesa|Cattedrale|Teatro|Castello|Rocca|Mauern|Mura/i;
  var T_FAMILY = /動物園|水族館|樂園|遊樂|科博|科學|兒童|親子|恐龍|農場|牧場|熱氣球|DIY|體驗|纜車|海洋|Zoo|Aquarium|Disney|Legoland|Universal|Theme Park|Adventure|Luge|Science|Children|Safari|Sea Life/i;
  var T_TRAIN = /火車|鐵道|鐵路|列車|蒸汽|Railway|Railroad|Train|\bBahn\b|Express|Steam|Funicular|\bCog\b|Gornergrat|Jungfrau|Schynige|\bRigi\b|Pilatus|Glacier Express|纜車/i;
  var T_MARKET = /夜市|市場|商圈|老街|Market|Markt|Bazaar|Souk/i;
  var T_MUSEUM = /博物館|美術館|藝術|展覽|Museum|Museo|Musée|Gallery|Galerie|Kunst/i;
  var T_VIEW = /展望|觀景|夜景|瞭望|天空|Skyline|Viewpoint|Observation|Lookout|Tower|塔|Panorama|Aussicht|Sky/i;
  var T_FUN = /樂園|遊樂|迪士尼|Disney|環球影城|Universal|USJ|動物園|水族館|Zoo|Aquarium|劇場|劇院|表演|秀$|Show|Musical|音樂劇|演唱會|球場|Stadium|Arena|電玩|遊戲|Arcade|ゲーム|KTV|滑雪|Ski|衝浪|浮潛|潛水|Snorkel|Diving|飛行傘|熱氣球|Luge|滑草|溜索|Zipline|密室|樂高|Legoland|摩天輪|Ferris|teamLab|チームラボ|體驗館|Escape Room|Casino|賭場|Theme Park|Water ?Park|水上樂園|纜車|遊船|Cruise|Safari/i;
  var TYPE_THEMES = ["heritage", "family", "nature", "train", "market", "museum", "view", "fun"];
  var TYPE_LABEL = { heritage: "古蹟", family: "親子", nature: "自然", train: "火車", market: "市場", museum: "博物館", view: "景觀", fun: "娛樂" };
  function typeTags(name, txt) {
    var s = name + " " + (txt || "").slice(0, 400);
    return { hike: T_HIKE.test(name), heritage: T_HERITAGE.test(s), family: T_FAMILY.test(s), nature: T_NATURE.test(name) || T_HIKE.test(name), train: T_TRAIN.test(s), market: T_MARKET.test(name), museum: T_MUSEUM.test(name), view: T_VIEW.test(s),
      fun: T_FUN.test(name) || /樂園|迪士尼|Disney|環球影城|Universal Studios/.test(txt || "") };
  }
  // 偏好（多一點／少一點某類景點）：軟性加權，不像「主題」會提醒找不到
  var PREF_TY = { nature: ["nature", "hike"], heritage: ["heritage"], fun: ["fun", "family"], museum: ["museum"], market: ["market"], view: ["view"] };
  var PREF_LABEL = { nature: "自然風景", heritage: "建築古蹟", fun: "娛樂玩樂", museum: "博物館藝文", market: "市場小吃", view: "觀景夜景" };
  var PREF_KW = { nature: "自然|風景|大自然|山水|海邊|湖|健行|登山|戶外", heritage: "古蹟|歷史|建築|老建築|古城|城堡|寺廟|神社|教堂|人文", fun: "娛樂|好玩|玩樂|遊樂|樂園|刺激|體驗|活動", museum: "博物館|美術館|展覽|藝文|藝術", market: "市場|夜市|小吃|老街", view: "夜景|觀景|展望|景觀" };
  function parsePrefs(q) {
    var p = {}, rest = q;
    Object.keys(PREF_KW).forEach(function (k) {
      var less = new RegExp("(?:少一點|少一些|少排|少|不要|不想|避開|避免|不用|不喜歡)\\s*(?:一點|一些|些|去|排)?\\s*(?:" + PREF_KW[k] + ")[^，。,;；\\s]*");
      var more = new RegExp("(?:多一點|多一些|多排|多些|更多|多|偏好|喜歡|想要多|以)\\s*(?:一點|一些|些|點)?\\s*(?:的)?\\s*(?:" + PREF_KW[k] + ")");
      var m = less.exec(rest);
      if (m) { p[k] = -1; rest = rest.replace(m[0], " "); }
      else if (more.test(rest)) p[k] = 1;
    });
    return { prefs: p, rest: rest };
  }
  // 表單的偏好拉桿 0–5（2026-12-04，使用者定）：3＝一般；0＝完全不排這類；5＝只排這類（好幾項都 5 ＝只排這幾類）；1、2 少一點，4 多一點
  var LV_HIT = [0, 0.3, 0.6, 1, 1.7, 1];
  function prefBlock(req, ty) {      // true＝這個景點因為拉桿 0 或「只要 5 的那幾類」被排除
    var lv = req.prefLv || {}, only = [], bad = false;
    Object.keys(lv).forEach(function (k) {
      if (!PREF_TY[k]) return;
      var hit = PREF_TY[k].some(function (t) { return ty[t]; });
      if (lv[k] === 0 && hit) bad = true;
      if (lv[k] === 5) only.push(hit);
    });
    return bad || (only.length > 0 && only.indexOf(true) < 0);
  }
  function prefFactor(req, ty) {
    var pf = req.prefs || {}, f = 1, lv = req.prefLv || {};
    Object.keys(lv).forEach(function (k) {
      var l = lv[k]; if (!PREF_TY[k] || l === 3 || l === 0 || l === 5) return;
      var hit = PREF_TY[k].some(function (t) { return ty[t]; });
      f *= hit ? LV_HIT[l] : (l === 4 ? 0.85 : 1);
    });
    Object.keys(pf).forEach(function (k) {
      if ((req.prefLv || {})[k] != null) return;      // 拉桿設過的不再用「多一點／少一點」
      var lv = pf[k]; if (!lv || !PREF_TY[k]) return;
      var hit = PREF_TY[k].some(function (t) { return ty[t]; });
      if (lv > 0) f *= hit ? 1 + 0.7 * lv : 0.85; else if (hit) f *= 0.35;
    });
    return f;
  }
  var GEN = /公園|大學|夜市|博物館|美術館|老街|車站|步道|風景區|國家|文創|園區|廣場|神社|寺|教堂|大教堂|橋|城|山|湖|海灘|紀念|歷史|觀光|休閒|風景|旅遊|遊客|中心|中山|中正|文化|國立|市立|縣立|台北|臺北|台中|台南|高雄|新北|桃園|新竹|花蓮|台東|宜蘭|東京|京都|大阪|museum|park|church|bridge|station|square|castle|temple|shrine|lake|mount|center|centre|national|city|old|town|street|tower/gi;
  function stripGen(n) { return String(n || "").replace(GEN, "").toLowerCase(); }
  function shareName(a, b) {      // 兩個名字有共同的關鍵字（英文單字 ≥5 字母，或中日文連續 2 字）
    var A = stripGen(a), B = stripGen(b), i, j;
    var ta = A.match(/[a-zÀ-ɏ]{5,}/g) || [];
    for (i = 0; i < ta.length; i++) if (B.indexOf(ta[i]) >= 0) return true;
    var cj = A.match(/[一-鿿぀-ヿ]{2,}/g) || [];
    for (i = 0; i < cj.length; i++) for (j = 0; j + 2 <= cj[i].length; j++) if (B.indexOf(cj[i].substr(j, 2)) >= 0) return true;
    return false;
  }
  function sameish(a, b, shopMode) {      // 同一個地點的不同寫法：幾乎同座標，或相近且名字有共同關鍵字（shopMode：景點 vs 店，只比較嚴格的條件）
    if (Math.abs(a.lat - b.lat) > 0.02 || Math.abs(a.lng - b.lng) > 0.03) return false;
    var d = hav(a.lat, a.lng, b.lat, b.lng);
    if (shopMode) return d < 0.1 || (d < 1.0 && shareName(a.name, b.name));
    if (d < 0.2) return true;
    var la = !/[぀-ヿ一-鿿가-힯]/.test(a.name), lb = !/[぀-ヿ一-鿿가-힯]/.test(b.name);
    if (d < 0.8 && la !== lb) return true;      // 一個是英文名（Google 清單）、一個是中日文名（日記）：同一個地方的兩種寫法
    if (d < 1.5 && ALIAS.some(function (p) { return (p[0].test(a.name) && p[1].test(b.name)) || (p[1].test(a.name) && p[0].test(b.name)); })) return true;
    return d < 1.0 && shareName(a.name, b.name);
  }
  var ALIAS = [[/科博館/, /自然科學博物館/], [/故宮/, /故宮博物院/], [/101/, /Taipei 101/i], [/大稻埕/, /迪化街/]];
  var NON_FOOD = /百貨|Department|Outlet|超市|Supermercato|Supermarket|Macelleria|Metzgerei|Butcher|機場|貴賓室|Lounge|VIP Terminal|商務中心|宿舍|觀景平台|瞭望台|展望台|Bridge$|橋$|大學|國立.*[舍館]$/i;
  function cleanShopName(n) {
    n = String(n || "").replace(/^[-*\s]+(?:\[[ xX]\]\s*)?/, "").replace(/\s*詳見\S+/, "");
    var m = /^(.{4,}?)\s+[-–—|｜]\s+.+$/.exec(n) || /^(.{4,}?)[|｜]\s*.+$/.exec(n);
    return (m ? m[1] : n).trim();
  }
  var BRAND_STOP = /^(?:restaurant|ristorante|pizzeria|trattoria|osteria|cafe|café|coffee|the|bar|kitchen|grill|house|garden|steak|sushi|ramen|bistro|brasserie|bakery|store|shop)$/i;
  function brandOf(n) {      // 品牌：第一個有意義的英文字（「水果蛋糕 HARBS」「HARBS 丸之內大廈店」都是 harbs），沒有英文就用第一個詞
    var s = String(n || "").replace(/[（(].*?[）)]/g, "").trim(), t = s.match(/[A-Za-zÀ-ɏ]{4,}/g) || [], i;
    for (i = 0; i < t.length; i++) if (!BRAND_STOP.test(t[i])) return t[i].toLowerCase();
    return s.split(/[\s\-–|｜]+/)[0].toLowerCase();
  }
  var DESSERT_NAME = /HARBS|Chocolat|Cioccolat|Patisserie|Pâtisserie|Pasticceria|Pastry|Gelat|Tiramis|提拉米蘇|Cheesecake|起司蛋糕|LeTAO|Lady M|ISHIYA|TOKYO BANANA|Doughnut|甘味処|蛋捲|蛋塔|棉花糖|雞蛋仔|Bakery|Boulangerie|Donut|蛋糕|甜點|冰淇淋|ice cream|霜淇淋|布丁|鬆餅|大福|Sweets|Dessert|Venchi|Godiva|Haagen|Häagen|パティスリー|ケーキ|アイス|豆花|仙草|愛玉|湯圓|甜湯|刨冰|剉冰|雪花冰|綿綿冰|粉圓|芋圓|紅豆湯|紅豆餅|車輪餅|雞蛋糕|鯛魚燒|甜甜圈|地瓜球|小倉山莊|煎餅|仙貝|せんべい|おかき|あられ|米果|伴手禮|お土産|羊羹|饅頭|まんじゅう|最中|銘菓/i;      // 伴手禮、仙貝、和菓子店（小倉山莊…）也不能排成正餐      // 台式甜點（豆花、仙草、刨冰…）也是甜點，不能排成正餐

  var _shops = null, _vi = null, _sg = null;
  function shops() {
    if (!_shops) _shops = (window.RESTAURANTS || []).filter(function (r) { return typeof r.lat === "number" && !r.closed && !(r.rating > 5) && !NON_FOOD.test(r.name); }).map(function (r) {      // 評分 > 5 是資料錯誤（例如大倉久和寫成 8.0），先不推薦；百貨、機場貴賓室、橋、大學不是餐廳
      var c = {}; for (var k in r) c[k] = r[k];
      c.name = cleanShopName(r.name); c.brand = brandOf(c.name);
      if (r.rating == null && r.score > 0) { c.rating = r.score; c.est = true; }      // 只有評分區間（Google 清單名稱／等第）的店：用區間中點當估計星等
      return c;
    });
    return _shops;
  }
  function shopGrid() {
    if (_sg) return _sg;
    _sg = {};
    shops().forEach(function (r) { var k = Math.floor(r.lat / 0.05) + "," + Math.floor(r.lng / 0.05); (_sg[k] = _sg[k] || []).push(r); });
    return _sg;
  }
  function foodN(lat, lng) {      // 3.5 km 內有幾家店（景點周邊吃飯方不方便）
    var g = shopGrid(), a = Math.floor(lat / 0.05), b = Math.floor(lng / 0.05), n = 0;
    for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j++) (g[(a + i) + "," + (b + j)] || []).forEach(function (r) { if (hav(lat, lng, r.lat, r.lng) <= 3.5) n++; });
    return n;
  }
  function cityOfDistrict(d) {
    var g = distIndex().g;
    for (var k in g) for (var i = 0; i < g[k].length; i++) if (g[k][i][2] === d) { var c = cityOf(g[k][i][0], g[k][i][1]); if (c) return c; }
    return "";
  }
  // ---------- 任意食物關鍵字：句子裡沒被認出來的詞，資料庫裡有 2 家以上提到才當關鍵字 ----------
  var SYN = { "清湯": ["清燉"], "清燉": ["清湯"] };
  var THEME_W = /逆富士|逆さ富士|日出|倒影|朝霧|雲海|清晨|自由行|楓葉|紅葉|賞楓|落葉|銀杏|櫻花|花見|溫泉|泡湯|購物|逛街|夜景|夜楓|點燈|古蹟|歷史|古城|古堡|文化遺產|人文|親子|小孩|小朋友|孩子|自然|風景|健行|登山|賞景|景觀|國家公園|大自然|山水|火車|鐵道|鐵路|纜車|夜市|市場|博物館|美術館|展覽|藝術|展望|觀景台|觀景|娛樂|好玩|遊樂|樂園|刺激|建築|下午茶/g;
  var FILLER = /推薦|推荐|請問|請|幫我|幫忙|找一下|找|有沒有|有哪些|哪裡|哪家|哪些|好吃|的|餐廳|美食|店家|吃什麼|想吃|吃|想要|台灣|附近|一下|一些|一點|行程|安排|規劃|怎麼玩|如何玩|天|日|夜|人|個|顆|星|以上|以內|以下|預算|只要|只排|要|和|跟|與|或|還有|景點|早上|上午|中午|下午|晚上|傍晚|午餐|晚餐|早餐|宵夜|悠閒|輕鬆|緊湊|充實|長輩|朋友|情侶|家人|多一點|少一點|多排|少排|主題|偏好|可以|不要|避開|帶|去|在|區域|地區|市區|每餐|每人|左右|便宜|平價|高級|不錯|最好|必吃|一定/g;
  function shopText(r) {
    if (r._txt != null) return r._txt;
    var b = [];
    (r.visits || []).forEach(function (v) { (v.lines || []).forEach(function (l) { if (typeof l === "string") b.push(l); else if (l) for (var k in l) if (typeof l[k] === "string" && k !== "t") b.push(l[k]); }); });
    r._head = normZh(r.name + " " + (r.category || "") + " " + (r.group || "")); r._sum = normZh(r.summary || ""); r._txt = normZh(b.join(" "));
    return r._txt;
  }
  function kwHit(r, w) {      // 3＝店名／分類、2＝總評摘要、1＝食評內文、0＝沒提到
    shopText(r);
    var alts = [w].concat(SYN[w] || []), i;
    for (i = 0; i < alts.length; i++) if (r._head.indexOf(alts[i]) >= 0) return 3;
    for (i = 0; i < alts.length; i++) if (r._sum.indexOf(alts[i]) >= 0) return 2;
    for (i = 0; i < alts.length; i++) if (r._txt.indexOf(alts[i]) >= 0) return 1;
    return 0;
  }
  function kwCount(w) { var n = 0, L = shops(); for (var i = 0; i < L.length && n < 2; i++) if (kwHit(L[i], w)) n++; return n; }
  function freeKeywords(qn, r) {      // 直接改 r.keywords
    var FS = window.FoodSearch, s = qn.replace(/[\d０-９]+/g, " "), out = [], hold = [];
    if (!_words) _words = FS.words().filter(function (w) { return !/^(甜點|早餐)$/.test(w); });
    _words.forEach(function (w) { if (s.indexOf(w) >= 0) s = s.split(w).join(String.fromCharCode(0xE000 + hold.push(w) - 1)); });      // 先把食物詞藏起來：「和牛」的「和」、「夜」「日」等贅字才不會把它切斷
    ENT.forEach(function (c) { c.alias.forEach(function (a) { s = s.split(a).join(" "); }); });
    REGIONS.forEach(function (rg) { rg.alias.forEach(function (a) { s = s.split(a).join(" "); }); });
    (r.districts || []).forEach(function (d) { s = s.split(d).join(" "); });
    s = s.replace(THEME_W, " ").replace(FILLER, " ");
    var show = function (t) { return t.replace(/[\uE000-\uF8FF]/g, function (c) { return hold[c.charCodeAt(0) - 0xE000]; }); };
    var dup = function (w) { return out.some(function (o) { return o.indexOf(w) >= 0 || w.indexOf(o) >= 0; }); };
    (s.match(/[一-鿿぀-ヿ\uE000-\uF8FF]+/g) || []).forEach(function (w) {
      if (/[\uE000-\uF8FF]/.test(w)) {      // 有食物詞：旁邊的字要真的出現在店名或品項才留（「濃厚」雞白湯；「散步」拉麵的散步不要）
        var parts = (w.match(/[\uE000-\uF8FF]+|[^\uE000-\uF8FF]+/g) || []).filter(function (t) { return /[\uE000-\uF8FF]/.test(t) || (t.length >= 2 && t.length <= 4 && FS.coreCount(t) >= 1); });
        var it = show(parts.join("")); if (it && out.length < 6 && out.indexOf(it) < 0) out.push(it);
        return;
      }
      if (w.length < 2 || w.length > 8 || out.length >= 3 || dup(w)) return;
      if (kwCount(w) >= 2) { out.push(w); return; }
      for (var len = Math.min(4, w.length - 1); len >= 2; len--) for (var i = 0; i + len <= w.length; i++) { var sub = w.substr(i, len); if (out.length < 3 && !dup(sub) && kwCount(sub) >= 2) out.push(sub); }
    });
    r.keywords = out.concat(r.keywords.filter(function (k) { return !out.some(function (o) { return o.indexOf(k) >= 0; }); }));      // 前面用固定清單認出的（拉麵）已包含在某一項裡就不重複
  }
  var _words = null;
  function foodHit(req, r) {      // 這家店符不符合「想吃什麼」：1.2＝店名／分類／品項符合（那道好吃再 +0.4）、0.6＝評語提到、0＝沒有、-1＝有賣但那道不推（不排進行程）
    if (!req._food) req._food = new Map();
    var c = req._food.get(r.id); if (c != null) return c;
    var ls = req.keywords.map(function (k) { var m = window.FoodSearch.match(r, k); return !m || !m.lv ? 0 : m.tier === 2 ? -1 : m.lv === 4 ? 0.6 : m.judged && m.tier === 0 ? 1.6 : 1.2; });
    var hi = Math.max.apply(null, ls), lo = Math.min.apply(null, ls);
    c = req.foodMode === "all" ? lo : hi > 0 ? hi : lo; req._food.set(r.id, c); return c;
  }
  function parseClock(t) { var m = /(\d{1,2}):(\d{2})/.exec(t || ""); return m ? +m[1] * 60 + +m[2] : null; }
  function rangeDur(t) { var m = /(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/.exec(t || ""); if (!m) return null; var d = (+m[3] * 60 + +m[4]) - (+m[1] * 60 + +m[2]); return d > 0 && d < 600 ? d : null; }
  function median(a) { if (!a.length) return null; a = a.slice().sort(function (x, y) { return x - y; }); return a[a.length >> 1]; }
  // 每個景點在日記裡的造訪時間（幾點去、待多久）
  function visitIndex() {
    if (_vi) return _vi;
    _vi = {};
    window.DIARY.trips.forEach(function (t) { t.days.forEach(function (dy) {
      var cur = null, dur = null;
      dy.blocks.forEach(function (b) {
        if (b.t === "time") { var c = parseClock(b.text); if (c != null) { cur = c; dur = rangeDur(b.text); } return; }
        if (b.t === "spot" && b.id) { var e = _vi[b.id] || (_vi[b.id] = { mins: [], durs: [] }); if (cur != null) e.mins.push(cur); if (dur) e.durs.push(dur); }
      });
    }); });
    return _vi;
  }
  function slotKey(min) { return min == null ? "pm" : min < 720 ? "am" : min < 1020 ? "pm" : "eve"; }

  // ---------- 營業時段（hours.js：window.HOURS = {shop:{id:[開,關,來源,公休]}, spot:{...}}，_tools/build_hours.py 產生；分鐘，關 >1440 = 過午夜） ----------
  // 沒有 hours.js 或沒列到的：只用最基本的規則（夜市晚上、朝市早上、居酒屋傍晚起、早餐店早上），其餘當成白天到晚上都可以
  var SLOT_T = { am: [540, 720], pm: [780, 1020], eve: [1050, 1290], "早上": [540, 720], "午餐": [690, 810], "下午": [780, 1020], "下午茶": [870, 1020], "傍晚": [990, 1110], "晚餐": [1050, 1230], "晚上": [1110, 1320],
    "早餐": [420, 660], "甜點（午餐後）": [780, 1020], "甜點（晚餐後）": [1170, 1320], "宵夜": [1230, 1440] };      // 早餐 11 點前；宵夜 20:30 後
  var W_NIGHTMKT = /夜市|Night ?Market|ナイトマーケット/i, W_MORNMKT = /朝市|魚市場|魚市|漁市|中央市場|築地|黑門市場|黒門市場|Fish Market|Morning Market/i;
  function hoursOf(kind, id) { var H = window.HOURS; return (H && H[kind] && id != null && H[kind][id]) || null; }
  function spotWin(s) {
    var h = hoursOf("spot", s.key || s.id); if (h) return h;
    if (W_NIGHTMKT.test(s.name)) return [1020, 1440, "r"];
    if (W_MORNMKT.test(s.name)) return [420, 840, "r"];
    return null;
  }
  function shopWin(r) {
    if (r._win !== undefined) return r._win;
    var h = hoursOf("shop", r.id), hay = (r.name || "") + " " + (r.sec || "") + " " + (r.category || "");
    if (!h && RE_NIGHT_ONLY.test(hay)) h = [1020, 1440, "r"];
    else if (!h && /早餐|豆漿|蛋餅|モーニング/.test(hay) && !/永和豆漿|豆漿大王|24/.test(hay)) h = [360, 780, "r"];
    r._win = h || null;
    return r._win;
  }
  function openAt(win, rng, dow, need) {      // 這個時段（rng）有沒有至少 need 分鐘是開的；dow＝星期幾（公休）
    if (!win) return true;
    if (dow != null && win[3] && win[3].indexOf(dow) >= 0) return false;
    var o = win[0], c = win[1]; if (c <= o) c += 1440;
    return Math.min(c, rng[1]) - Math.max(o, rng[0]) >= (need || 45);
  }
  function fmtHM(m) { m = ((m % 1440) + 1440) % 1440; return two(Math.floor(m / 60)) + ":" + two(m % 60); }
  function winText(w) {
    if (!w) return "";
    var t = (w[0] <= 0 && w[1] >= 1440) ? "24 小時" : fmtHM(w[0]) + "–" + (w[1] === 1440 ? "24:00" : fmtHM(w[1]));
    return (w[2] === "r" ? "通常 " : "營業 ") + t + (w[3] && w[3].length ? "，週" + w[3].map(function (d) { return WD.charAt(d); }).join("、") + "休" : "");
  }
  var _dow = null;      // 正在排的這一天是星期幾（餐廳公休用）

  function spotScore(lines, name, themes) {
    var txt = lines.join(" "), s = 1;
    var pos = (txt.match(POS) || []).length, neg = (txt.match(NEG) || []).length;
    s += Math.min(3, pos * 1.2) - Math.min(3, neg * 1.0);
    if (themes.indexOf("leaf") >= 0 && LEAF.test(txt) && !NO_MAPLE.test(txt)) s += 2;
    if (themes.indexOf("sakura") >= 0 && /櫻|花見/.test(txt)) s += 2;
    if (themes.indexOf("onsen") >= 0 && /溫泉|湯/.test(txt + name)) s += 2;
    if (themes.indexOf("night") >= 0 && NIGHT.test(txt)) s += 1.5;
    return Math.max(0.2, s);
  }
  function doy(d) { return Math.round((d - new Date(d.getFullYear(), 0, 0)) / 864e5); }
  function seasonFactor(dateStr, ref, themes, hasTheme) {
    if (!ref) return 1;
    if (!dateStr) return 0.75;
    var d = new Date(dateStr + "T00:00:00"), a = doy(d), b = doy(ref), diff = Math.abs(a - b); diff = Math.min(diff, 365 - diff);
    var f = Math.max(0.35, 1 - diff / 45);
    if (themes.length && hasTheme) f = Math.max(f, 0.6);
    return f;
  }
  function num(s) { return +String(s).replace(/,/g, ""); }
  function costRange(s) {
    var m = /NT\$\s?([\d,]+)\s*-\s*([\d,]+)/.exec(s || "");
    if (m) return [num(m[1]), num(m[2])];
    m = /NT\$\s?([\d,]+)\s*以下/.exec(s || ""); if (m) return [0, num(m[1])];
    m = /NT\$\s?([\d,]+)\s*以上/.exec(s || ""); if (m) return [num(m[1]), num(m[1]) * 1.5];
    return null;
  }
  function overBudget(req, price) { var c = costRange(price); return !!(req.budget && c && c[0] >= req.budget); }
  function avoided(req, name) { return (req.avoid || []).some(function (a) { return a && String(name).toLowerCase().indexOf(a) >= 0; }); }
  // 避開「地名」（威尼斯、洛杉磯、關西、法國）＝那個城市／地區裡的景點和店都不排；其他關鍵字照舊比對名稱（2026-11-20 使用者回報：避開威尼斯還是排到威尼斯）
  function objCity(o) { if (o._city === undefined) o._city = typeof o.lat === "number" ? cityOf(o.lat, o.lng) : ""; return o._city; }
  function avoidCity(req, c) { return !!(c && req.avoidCities && req.avoidCities[c]); }
  function avoidAt(req, lat, lng) { return (req.avoidBoxes || []).some(function (b) { return lat >= b[0] && lat <= b[1] && lng >= b[2] && lng <= b[3]; }); }      // 避開九州這種用經緯度框的地區
  function avoidedObj(req, o) { return avoided(req, o.name) || avoidCity(req, objCity(o)) || (typeof o.lat === "number" && avoidAt(req, o.lat, o.lng)); }
  function placeBox(p) { var rg = p.region ? REGIONS.filter(function (x) { return x.name === p.name; })[0] : null; return rg && rg.box ? rg.box : null; }
  function placeHits(s) {      // 一段文字裡提到的地名（城市、地區、國家）→ [{i, name, region}]
    var out = [];
    ENT.forEach(function (c) { if (c.isCountry) return; c.alias.forEach(function (a) { var i = s.indexOf(a); if (i >= 0) out.push({ i: i, len: a.length, name: c.name, region: false }); }); });
    REGIONS.forEach(function (rg) { rg.alias.forEach(function (a) { var i = s.indexOf(a); if (i >= 0) out.push({ i: i, len: a.length, name: rg.name, region: true }); }); });
    return out.sort(function (a, b) { return a.i - b.i; });
  }
  function expandPlace(p) {      // 地區／國家 → 底下所有城市（含國家本身：城市框以外的景點 cityOf 會回傳國家）
    if (!p.region) return [p.name];
    var mem = regionMembers(p.name).slice();
    ENT.forEach(function (e) { if (e.isCountry && e.name === p.name && mem.indexOf(e.name) < 0) mem.push(e.name); });
    return mem;
  }
  var NEG_STOP = /^(?:太|那麼|很|一直|排太|走太|趕|累|甜點|早餐|宵夜|消夜|下午茶|夜間|吃|喝|住|買|太早|太晚|早起|坐|搭|開車|自駕|重複)/;
  function negations(q) {      // 「不要洛杉磯」「避開威尼斯和佛羅倫斯」「除了羅馬以外」「洛杉磯除外／不去」→ 要避開的地名＋關鍵字，和這些字在句子裡的位置
    var spans = [], places = [], words = [], m;
    var PRE = /(不要去|不想去|不用去|不要排|不要|不去|別去|不排|避開|排除|跳過|除了|不含|不包括)\s*([^\s，,。；;!！?？()（）]{1,16})/g;
    while ((m = PRE.exec(q))) {
      var chunk = m[2].split(/以外|之外|除外/)[0].replace(/(?:的行程|行程|了|啦)$/, ""), hit = placeHits(chunk);
      var rest = chunk;
      hit.forEach(function (h) { rest = rest.split(chunk.substr(h.i, h.len)).join(" "); });
      if (!hit.length && NEG_STOP.test(rest.trim())) continue;      // 「不要太累」「不要甜點」不是要避開的地方（留給節奏、甜點的判斷）
      spans.push([m.index, m.index + m[0].length]);
      hit.forEach(function (h) { places.push(h); });
      rest.split(/[\s、,，及與跟\/]+/).forEach(function (w) { w = w.replace(/^去/, ""); if (w.length >= 2 && !NEG_STOP.test(w)) words.push(w.toLowerCase()); });
    }
    var SUF = /([^\s，,。；;!！?？()（）]{2,16}?)(除外|以外|之外|不要去|不想去|不去|就不用了|不用去)(?=$|[\s，,。；;!！?？()（）])/g;
    while ((m = SUF.exec(q))) {
      var hs = placeHits(m[1]); if (!hs.length) continue;
      var h = hs[hs.length - 1];      // 「美西6天洛杉磯不去」：只算緊接在「不去」前面的那個地名
      places.push(h); spans.push([m.index + h.i, m.index + m[0].length]);
    }
    return { spans: spans, places: places, words: words };
  }
  function narrowRegions(r) {      // 「歐洲」＋「德國」：德國整個在歐洲裡面 → 使用者要的是比較窄的德國，寬的歐洲拿掉（2026-11-20 使用者回報：勾歐洲、寫德國五日遊，結果排到捷克）
    var M = {}; (r.regions || []).forEach(function (rg) { M[rg] = regionMembers(rg); });
    r.regions = (r.regions || []).filter(function (rg) {
      return !r.regions.some(function (o) { return o !== rg && M[o].length && M[o].length < M[rg].length && M[o].every(function (c) { return M[rg].indexOf(c) >= 0; }); });
    });
  }
  function dropAvoided(r) {      // 目的地裡被避開的城市拿掉；整個地區都被避開的地區也拿掉
    var A = r.avoidCities || {};
    r.cities = (r.cities || []).filter(function (c) { return !A[c]; });
    r.regions = (r.regions || []).filter(function (rg) { return regionMembers(rg).some(function (c) { return !A[c]; }); });
  }
  function resolveAvoid(list) {      // 表單「想避開」：地名 → 整個城市；其他 → 名稱關鍵字
    var cities = {}, words = [], places = [], boxes = [];
    (list || []).forEach(function (a) {
      var hs = placeHits(a), rest = a;
      hs.forEach(function (h) { rest = rest.split(a.substr(h.i, h.len)).join(""); });
      if (hs.length && rest.replace(/[\s一帶附近地區市區那邊]/g, "").length <= 1) hs.forEach(function (h) { if (places.indexOf(h.name) < 0) places.push(h.name); expandPlace(h).forEach(function (c) { cities[c] = 1; }); if (placeBox(h)) boxes.push(placeBox(h)); });
      else words.push(a);
    });
    return { cities: cities, words: words, places: places, boxes: boxes };
  }

  // ---------- 日本賞楓／賞櫻的季節（使用者 2026-11-20 定的） ----------
  var SEASON_W = { leaf: [1110, 1210], sakura: [315, 415] };      // 月×100＋日：楓葉 11/10–12/10、櫻花 3/15–4/15
  var LANDMARK = /寺|神社|神宮|大社|宮|城|塔|院|堂|閣|御所|御苑|公園|庭園|博物館|美術館|資料館|Museum|Castle|Temple|Shrine|Park|Garden/i;      // 一年四季都值得去的：不因季節排除，只降低優先
  function seasonOK(req, kind) {      // 這趟日期有沒有碰到楓葉／櫻花季；沒日期 → 只有指定這個主題才算
    if (!req.start) return req.themes.indexOf(kind) >= 0;
    var W = SEASON_W[kind], end = req.end || req.start;
    for (var d = new Date(req.start.getTime()); d <= end; d = new Date(d.getTime() + 864e5)) { var v = (d.getMonth() + 1) * 100 + d.getDate(); if (v >= W[0] && v <= W[1]) return true; }
    return false;
  }

  // ---------- 景點池：把所有日、所有旅行的景點收在一起 ----------
  function buildPool(req, allowed) {
    var vi = visitIndex(), ref = req.start ? new Date(req.start.getTime() + (req.days - 1) * 432e5) : null, tripOf = {};
    window.DIARY.trips.forEach(function (t) { tripOf[t.id] = t; });
    var list = [], seen = {}, ssn = { leaf: seasonOK(req, "leaf"), sakura: seasonOK(req, "sakura") };
    (window.DIARY.spots || []).forEach(function (s) {
      if (typeof s.lat !== "number" || s.nopin) return;
      var t = tripOf[s.trip]; if (!t) return;
      var lines = []; s.visits.forEach(function (v) { lines = lines.concat(v.lines || []); });
      var my = s.my && typeof s.my.star === "number" ? s.my : null;      // 我在評分預測頁面給的景點評分（2026-12-10）
      if (my && my.star <= 2) return;      // 自己評 2★ 以下的不推薦
      if (my && my.note) lines = lines.concat([my.note]);
      var txt = lines.join(" ");
      if (TRIVIAL.test(s.name) || NOT_PLACE.test(s.name) || ERRAND.test(txt)) return;
      var nod = !!(s.noDiary || s.unvisited || !txt.trim());      // 沒日記的景點：只有名稱和座標
      if (nod && JUNK_SPOT.test(s.name)) return;
      var city = cityOf(s.lat, s.lng);
      if (!city || (allowed && !allowed[city]) || avoided(req, s.name) || avoidCity(req, city) || avoidAt(req, s.lat, s.lng)) return;
      if (metroOut(req, s.lat, s.lng)) return;
      var v = vi[s.id] || { mins: [], durs: [] }, mmin = median(v.mins);
      var night = mmin != null ? mmin >= 1020 : NIGHT.test(txt);      // 以「平常去的時間」為準；沒有時間資料才看心得有沒有寫夜間／點燈
      if (req.night === false && night && (mmin == null || mmin >= 1110)) return;
      var hasTheme = (req.themes.indexOf("leaf") >= 0 && LEAF.test(txt)) || (req.themes.indexOf("sakura") >= 0 && /櫻|花見/.test(txt));
      var sf = 0; s.visits.forEach(function (x) { sf = Math.max(sf, seasonFactor(x.date, ref, req.themes, hasTheme)); });
      var score = spotScore(lines, s.name, req.themes) * (1 + 0.15 * Math.min(3, s.visits.length - 1));
      if (s.unvisited) { score = 0.7 + Math.max(0, (s.rating || 4) - 3.5) * 0.6 + Math.min(1, Math.log10(Math.max(10, s.reviews || 10)) / 5); sf = Math.max(sf, 0.9); }      // 資料庫的景點（沒去過）：用 Google 評分和評論數；比我去過的景點略低
      if (my) {      // 明確評分比心得文字準：5★ ×1.75、4★ ×1.25、3★ ×0.75；季節、同行對得上再加分
        score *= Math.max(0.15, 1 + (my.star - 3.5) * 0.5);
        if (my.season && my.season.length && my.season.indexOf("全年") < 0 && ref) score *= my.season.indexOf("冬冬春春春夏夏夏秋秋秋冬".charAt(ref.getMonth())) >= 0 ? 1.3 : 0.6;
        if (my.who && my.who.length && req.who) { var wk = req.who === "朋友／家人" ? ["朋友", "家人"] : [req.who]; if (wk.some(function (w) { return my.who.indexOf(w) >= 0; })) score *= 1.25; }
      }
      var ty = typeTags(s.name, txt), nature = req.themes.indexOf("nature") >= 0 || req.themes.indexOf("train") >= 0;
      if (nod) {
        if (UNI.test(s.name)) score *= 0.4;
        if (STREET.test(s.name)) score *= 0.5;
        score *= (txt.replace(/\s+/g, "").length >= 20) ? 1.0 : 0.8;      // 沒寫任何心得的：略低於有心得的
      }
      TYPE_THEMES.forEach(function (t) { if (req.themes.indexOf(t) >= 0) score *= ty[t] ? 1.8 : 0.7; });      // 古蹟、親子、自然…：符合的加分、不符的降一點（不完全排除）
      if (prefBlock(req, ty)) return;      // 拉桿 0（不要這類）／5（只要這類）
      score *= prefFactor(req, ty);      // 偏好：多一點／少一點
      var dawn = isDawn(s.name, txt, mmin, ty);
      if (dawn && req.themes.indexOf("dawn") >= 0) score *= 3;
      if (req.districts && req.districts.length) score *= req.districts.indexOf(districtAt(s.lat, s.lng)) >= 0 ? 2 : 0.6;      // 指定行政區：區內的景點優先
      if (ty.hike && !nature && (req.pace === "悠閒" || req.themes.indexOf("family") >= 0)) score *= 0.25;      // 悠閒、親子：少排爬山
      if (req.themes.indexOf("leaf") >= 0 && /桜|櫻/.test(s.name) && !LEAF.test(txt + s.name)) score *= 0.3;      // 找楓葉時，純櫻花景點（例：太閤しだれ桜）不是這個季節的主角
      // 日本的賞楓／賞櫻景點只在當季出現：楓葉 11/10–12/10、櫻花 3/15–4/15；沒日期時只有指定楓葉／櫻花主題才排（使用者 2026-11-20）
      // 名字就是楓／櫻（臥雲橋這種心得幾乎只寫楓葉的橋、步道也算）→ 不排；寺廟、神社、城、公園這種一年四季都值得去的 → 只降低優先
      if (BY[city] && BY[city].group === "日本") {
        var lc = NO_MAPLE.test(txt) ? 0 : (txt.match(/楓|紅葉|もみじ|見頃|銀杏|イチョウ/g) || []).length, skc = (txt.match(/櫻|桜|花見|しだれ/g) || []).length, lm = LANDMARK.test(s.name);
        if (!ssn.leaf && (lc || MAPLE.test(s.name) || GINKGO.test(s.name))) { if (MAPLE.test(s.name) || GINKGO.test(s.name) || (!lm && (lc >= 2 || txt.length <= 60))) return; score *= 0.35; }
        if (!ssn.sakura && (skc || /櫻|桜|花見/.test(s.name))) { if (/櫻|桜|花見/.test(s.name) || (!lm && (skc >= 2 || txt.length <= 60))) return; score *= 0.35; }
      }
      if (ref) {      // 季節：有日期時，春天的櫻花景點不排在秋冬、秋天的楓葉景點不排在春夏（使用者明確要該主題時例外）
        var mo = ref.getMonth() + 1;
        if (req.themes.indexOf("sakura") < 0 && (/桜|櫻|花見/.test(s.name) || (/櫻|桜/.test(txt) && !LEAF.test(txt))) && (mo < 3 || mo > 5)) score *= 0.3;
        if (req.themes.indexOf("leaf") < 0 && /楓|紅葉|もみじ|銀杏/.test(s.name) && (mo < 10 || mo > 12)) score *= 0.4;
      }
      var fn = foodN(s.lat, s.lng);
      if (!nature && !RURAL[city]) score *= fn >= 3 ? 1 : fn >= 1 ? 0.85 : 0.6;      // 周邊 3.5 km 吃不到飯的景點，優先順序往後
      var key = s.name.replace(/\s+/g, "").toLowerCase() + "|" + s.lat.toFixed(2) + "," + s.lng.toFixed(2);
      var it = { dawn: dawn, ty: ty, nod: nod, food: fn, unvisited: !!s.unvisited, key: s.id, name: s.name, lat: s.lat, lng: s.lng, city: city, icon: s.icon, lines: lines, trips: [t.title], score: score, value: score * sf, night: night, min: mmin,
        pref: night ? "eve" : slotKey(mmin), dwell: Math.max(30, Math.min(150, median(v.durs) || 60)), cost: s.cost };
      it.win = spotWin(it);
      if (it.win && mmin != null && !openAt(it.win, [mmin, mmin + 60], null, 30)) it.win = it.win[2] === "r" ? null : [it.win[0], Math.max(it.win[1], mmin + 90), it.win[2], it.win[3]];      // 我自己實際去的時間（夜楓、點燈）比推估的營業時間可靠
      else if (it.win && it.win[2] === "r" && it.win[1] < 1260 && NIGHT.test(txt)) it.win = null;      // 心得寫了夜間參拜／點燈：推估的白天時段不適用
      if (it.win &&!openAt(it.win, SLOT_T.am, null, 60) && !openAt(it.win, SLOT_T.pm, null, 60)) { it.night = true; it.pref = "eve"; }      // 只有晚上開（夜市）
      if (seen[key]) { var o = seen[key]; o.lines = o.lines.concat(lines); o.value = Math.max(o.value, it.value) + 0.3; if (o.trips.indexOf(t.title) < 0) o.trips.push(t.title); return; }
      seen[key] = it; list.push(it);
    });
    // 同一個地點的不同寫法（日記裡的中文名、Google 清單裡的英文／日文名）併成一個：留評價高、有心得的那個
    list.sort(function (a, b) { return b.value - a.value; });
    var kept = [];
    list.forEach(function (c) {
      var k = null;
      for (var i = 0; i < kept.length; i++) if (sameish(kept[i], c)) { k = kept[i]; break; }
      if (k) { k.lines = k.lines.concat(c.lines); c.trips.forEach(function (t) { if (k.trips.indexOf(t) < 0) k.trips.push(t); }); k.value += 0.15; if (!c.nod) k.nod = false; }
      else kept.push(c);
    });
    list = kept;
    // 清晨景點的心得寫「在〇〇看日出」（布萊德湖：還能在 Ojstrica Viewpoint 欣賞日出）→ 真正的日出點是〇〇；這個景點改排白天（使用者 2026-11-20）
    var dawns = list.filter(function (s) { return s.dawn; });
    dawns.forEach(function (a) {
      var sent = a.lines.join("。").split(/[。！!？?\n]/).filter(function (x) { return DAWN_TXT.test(x); });
      if (!sent.length) return;
      dawns.forEach(function (b) {
        if (b === a || !b.dawn || !a.dawn || hav(a.lat, a.lng, b.lat, b.lng) > 5) return;
        var key = (b.name.match(/[A-Za-zÀ-ɏ]{5,}/) || [b.name.split(/\s/)[0]])[0];
        if (key.length >= 2 && a.name.indexOf(key) < 0 && sent.some(function (x) { return x.indexOf(key) >= 0; })) { a.dawn = false; b.value += a.value * 0.5; }
      });
    });
    // 景點密度：6 km 內還有幾個景點（孤零零的景點當一天的起點，那天就只排得到一兩個景點）
    var dg = {};
    list.forEach(function (s) { var k = Math.floor(s.lat / 0.06) + "," + Math.floor(s.lng / 0.06); (dg[k] = dg[k] || []).push(s); });
    list.forEach(function (s) {
      var a = Math.floor(s.lat / 0.06), b = Math.floor(s.lng / 0.06), n = 0;
      for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j++) (dg[(a + i) + "," + (b + j)] || []).forEach(function (o) { if (hav(s.lat, s.lng, o.lat, o.lng) <= 6) n++; });
      s.dens = n;
    });
    // 子景點（南禪寺三門、醍醐寺五重塔）併進主景點
    var drop = {};
    list.forEach(function (c) { list.forEach(function (p) {
      if (p !== c && p.name.length >= 2 && c.name.length > p.name.length && c.name.indexOf(p.name) === 0 && hav(p.lat, p.lng, c.lat, c.lng) < 1.5) { drop[c.key] = 1; p.value += 0.15; p.lines = p.lines.concat(c.lines); }
    }); });
    return list.filter(function (x) { return !drop[x.key]; });
  }

  // ---------- 餐廳 ----------
  var DESSERT = { "甜點": 1, "巧克力": 1 };
  var DESSERT_RE = /甜點|巧克力|蛋糕|麵包|烘焙|冰|咖啡|餅|大福|糕|可麗|泡芙|布丁|聖代|抹茶|茶屋|茶房|Chocolat|Bakery|Boulangerie|Patisserie|Cafe|Coffee|Sweets|Dessert|Gelato|Ice/i;
  var _lab = null;
  function labels() {
    if (_lab) return _lab;
    _lab = {};
    window.DIARY.trips.forEach(function (t) { t.days.forEach(function (dy) { dy.blocks.forEach(function (b) {
      if (b.t !== "meal" || !b.shop) return;
      var k = b.shop.replace(/\s+/g, "").toLowerCase(), e = _lab[k] || (_lab[k] = { d: 0, m: 0 });
      if (/甜點|下午茶|點心/.test(b.meal || "")) e.d++; else if (/午餐|晚餐|宵夜|早午餐/.test(b.meal || "")) e.m++;
    }); }); });
    return _lab;
  }
  // 這家店在我的紀錄裡是什麼時段吃的：看各次造訪的標籤（visits.meta：『🍣晚餐』『宵夜』『甜點』）和備忘錄小標（sec）
  function mealInfo(r) {
    if (r._mi) return r._mi;
    var t = (r.sec || "") + " " + (r.visits || []).map(function (v) { return v.meta || ""; }).join(" ");
    var cnt = function (re) { return (t.match(re) || []).length; };
    r._mi = { d: cnt(/甜點|下午茶|點心|飲料|零食|伴手禮/g), l: cnt(/午餐|早午餐|Brunch/g), n: cnt(/晚餐/g), e: cnt(/宵夜/g), b: cnt(/早餐|早午餐|Brunch/g) };      // 早午餐也算「早上的店」：只當早午餐吃過的不排晚餐
    return r._mi;
  }
  var RE_NIGHT_ONLY = /居酒屋|燒鳥|焼鳥|串燒|串焼|串カツ|酒場|酒吧|酒館|餐酒館|Izakaya|\bPub\b|\bBar\b|Whisky|Cocktail|ビア|立ち飲み/i;
  var RE_BRUNCH = /早午餐|Brunch|早餐|モーニング/i;
  // ---------- 甜點 vs 正餐：分類是國家／旅行名稱的店（日本、義大利、歐洲暑期…）看不出料理，改看食評裡吃了什麼 ----------
  var GENERIC_CAT = /^(?:日本|其他|夜市|花蓮|旅行美食|在地美食|歐洲暑期|東西南歐|美國東岸|美國西岸|加拿大東岸|義大利|泰國|荷比|韓國|英國|香港|非洲遊獵|新加坡|東大門夜市|醫學院麵街|馬爾地夫|醫院微風|阿聯酋|德國|法國|瑞士|沖繩|國外其他|必比登|飯店|景觀餐廳、複合式料理)$/;
  var SNACK_CAT = /伴手禮|肉乾/;      // 伴手禮、肉乾店不是正餐
  var DESSERT_CAT = /甜點|蛋糕|冰品|剉冰|冰淇淋|霜淇淋|布丁|奶酪|豆花|烘焙|可頌|鬆餅|舒芙蕾|甜甜圈|大福|麻糬|巧克力|布朗尼|泡芙|蛋捲|湯圓|芒果|月餅|傳統餅|糕點|千層|車輪餅|雞蛋仔|肉桂捲|飲料|抹茶|水梨/;
  var STRONG_MEAL = /飯(?!店)|麵(?!包|茶)|火鍋|鍋物|拉麵|ラーメン|丼|Burger|Pizza|\bRice\b|餐廳|食堂|Restaurant|Ristorante|Trattoria|Osteria|餡餅|斤餅|蔥餅|乾麵|燉飯|牛肉湯|爌肉|海鮮/i;
  var RESTO_NAME =/飯|麵|餐廳|食堂|居酒屋|鮨|寿司|壽司|美食街|Restaurant|Ristorante|Trattoria|Osteria|Bistro|Kitchen|Grill|Burger|Pizza/i;
  var DRINK_NAME =/青草茶|茶飲|鮮茶|茶舖|茶行|茶與果|手搖|飲料|果汁|Juice|Bubble Tea|珍珠奶茶/i;
  var DISH_D = /tiramis|提拉米蘇|gelat|冰淇淋|霜淇淋|義式冰|雪酪|蛋糕|\bcake|巧克力|chocolat|cioccolat|可頌|croissant|馬卡龍|macaron|泡芙|\btart|蛋塔|甜甜圈|donut|doughnut|鬆餅|waffle|pancake|hotcake|可麗餅|crep|布丁|pudding|cannol|奶酪|panna cotta|甜點|dessert|sweets|餅乾|cookie|biscott|strudel|sacher|pastry|pasticceria|maritozz|sfogliatell|churro|吉拿棒|肉桂捲|cinnamon roll|sorbet|affogato|聖代|parfait|帕菲|雪花冰|刨冰|豆花|和菓子|大福|羊羹|糰子|人形燒|蛋捲|千層酥|司康|scone|bombolon|pastel de nata|舒芙蕾|soufflé|鯛魚燒|紅豆餅|棉花糖|慕斯|布朗尼|起司塔|烤布蕾|銅鑼燒|どら焼|生八橋|八ッ橋|まんじゅう|貓舌|ラングドシャ|夾心餅/gi;
  var DISH_M = /pizza|披薩|pasta|義大利麵|麵(?!包)|飯|risott|lasagn|牛排|steak|(?<!肉桂)肉(?!桂)|豬|雞(?!蛋)|牛(?!奶|角)|羊(?!羹)|魚(?!燒)|海鮮|蝦|蟹|生蠔|湯(?!匙|圓)|soup|burger|漢堡|三明治|sandwich|panin|沙拉|salad|tapas|paella|壽司|丼|定食|套餐|前菜|主菜|主餐|antipast|\bmain|火鍋|咖哩|kebab|kebap|taco|餃|包子|粥|燒烤|炸|bbq|ramen|sushi|schnitzel|香腸|wurst|curry|noodle|\brice\b|chicken|beef|pork|fish|seafood|oyster|lobster|clam|salmon|鮭|鴨|鵝|烤(?!布蕾)|班乃迪克|蛋包|吐司|熱狗|hot ?dog|起司鍋|fondue/gi;
  var _byId = null;
  function rawById(id) { if (!_byId) { _byId = {}; (window.RESTAURANTS || []).forEach(function (x) { _byId[x.id] = x; }); } return _byId[id]; }
  function dishCount(r) {
    if (r._dc) return r._dc;
    var b = [r.summary || ""];
    (r.visits || []).forEach(function (v) { (v.lines || []).forEach(function (l) { if (typeof l === "string") b.push(l); else if (l && typeof l.text === "string") b.push(l.text); else if (l && l.t === "dish" && l.name) b.push(l.name); }); });
    var t = b.join(" ");
    if (!t.trim() && r.sib && rawById(r.sib)) t = dishCount(rawById(r.sib)).t;      // 這家分店沒有食評：用同品牌那家的（榮太樓總本鋪 日本橋三越店 → 榮太樓總本鋪：銅鑼燒）
    r._dc = { d: (t.match(DISH_D) || []).length, m: (t.match(DISH_M) || []).length, t: t };
    return r._dc;
  }
  function mealOverride(r) {
    var O = window.MEAL_OVERRIDES || {}, n = r.name || "", v = O[n] || O[cleanShopName(n)] || O[r.id];
    if (v) return v;
    for (var k in O) if (k.length >= 6 && n.indexOf(k) === 0) return O[k];      // 長店名（後面接了一串標籤）：用開頭比對
    return null;
  }
  // 甜的還是鹹的：回傳 {d: 是不是甜點, why: 理由, review: 不確定、要人工審}（六類分類的第一步）
  function sweetKind(r) {
    var mi = mealInfo(r), dc = dishCount(r), gen = GENERIC_CAT.test(r.category || ""), k;
    if (DESSERT_NAME.test(r.name || "")) k = { d: true, why: "店名" };
    else if (STRONG_MEAL.test(r.name || "") && (DESSERT[r.group] || DESSERT_CAT.test(r.category || "") || (mi.d > 0 && mi.l + mi.n + mi.e === 0))) k = { d: false, why: "店名是正餐（爌肉飯、乾麵、拉麵…），但分類／餐別寫甜點", review: true };
    else if (DESSERT[r.group]) k = { d: true, why: "分類：" + r.group };
    else if (SNACK_CAT.test(r.category || "")) k = { d: true, why: "伴手禮" };
    else if (DESSERT_CAT.test(r.category || "")) k = { d: true, why: "分類：" + r.category };      // 花蓮、台灣旅遊底下的「甜點」「千層、蛋糕」「豆花、冰品」
    else if (DRINK_NAME.test(r.name || "")) k = { d: true, why: "飲料店" };
    else if (/米糕|魚糕|蘿蔔糕|筒仔/.test((r.category || "") + (r.name || ""))) k ={ d: false, why: "米糕（食評是肉燥、虱目魚的鹹米糕）" };
    else if (mi.d > 0 && mi.l + mi.n + mi.e === 0) k = { d: true, why: "每次都當甜點吃" };
    else if (gen && dc.d > 0 && dc.m === 0 && (RESTO_NAME.test(r.name || "") || /餐廳|居酒屋|美食街|早午餐|料理/.test(dc.t))) k = { d: false, why: "食評只寫甜點，但看起來是餐廳", review: true };
    else if (gen && dc.d > 0 && dc.m === 0) k = { d: true, why: "食評只有甜點", review: dc.d < 2 };      // 例：I Tre Mercanti 只寫了 Tiramisu
    else if (gen && dc.d > 0 && dc.m > 0) k = { d: dc.d > dc.m && !RESTO_NAME.test(r.name || "") && !/餐廳|料理|早午餐/.test(dc.t), why: "食評甜點 " + dc.d + "、正餐 " + dc.m, review: dc.d * 2 >= dc.m };      // 有甜有鹹：甜的比較多就先不排正餐
    else if (!gen && dc.d >= 1 && dc.m === 0 && !/酒吧|Bar|居酒屋/.test((r.category || "") + r.name) && !RESTO_NAME.test(r.name || "") && !STRONG_MEAL.test(r.name || "")) k = { d: true, why: "分類寫料理，但食評只有甜點", review: true };      // 例：一百種味道（分類中式料理，食評是水果塔）
    else if (!gen && dc.d >= 2 && dc.m === 0 && !/酒吧|Bar|居酒屋/.test((r.category || "") + r.name)) k = { d: false, why: "分類是料理，但食評只寫甜點", review: true };
    else {
      var e = labels()[(r.name || "").replace(/\s+/g, "").toLowerCase()];
      if (e && (e.d || e.m)) k = { d: e.d > e.m, why: "日記的餐別" };
      else k = { d: !STRONG_MEAL.test(r.name || "") && !/牛|豬|雞(?!蛋)|鴨|鵝/.test(r.name || "") && DESSERT_RE.test((r.name || "") + " " + (r.category || "")), why: "店名／分類" };      // 「Papa Rice」裡的 Ice、「豬肉餡餅」的餅、「年糕火鍋」的糕不是甜點
      if (gen && !dc.m && !dc.d && k.d === false) k.review = /cafe|café|coffee|咖啡|茶/i.test(r.name || "");      // 名字像咖啡店、食評沒寫吃什麼
    }
    return k;
  }

  // ---------- 六類（2026-11-20 使用者定的）：早餐／小吃／正餐／宵夜／甜點／飯店 ----------
  // 早餐＝只排 11 點前（勾「要排早餐」才排），不當午晚餐；小吃＝逛景點順便吃（景點 300 m 內，寫在景點下面），不佔正餐；
  // 正餐＝午餐、晚餐；宵夜＝可當晚餐或 20:00 後的宵夜，絕不排中午；甜點＝排在正餐後；飯店＝飯店裡的餐廳，有填「住哪間飯店」才推薦
  var MEAL_KINDS = ["早餐", "小吃", "正餐", "宵夜", "甜點", "飯店"];
  var HOTEL_W = /飯店|酒店|Hotel|Resort|ホテル|旅館|星のや|Lodge|\bCamp\b|Basecamp|度假|渡假|Ryokan|リゾート|會館|行旅/i;
  var HOTEL_STRONG = /大飯店|酒店|Hotel|Resort|ホテル|旅館|星のや|Lodge|\bCamp\b|Basecamp|度假|渡假|Ryokan|リゾート|會館|行旅/i;      // 只寫「〇〇飯店」的可能是餐廳的老名字（富臨飯店、北園飯店）
  var OPEN_CAT = /^(?:中式料理|其他)$/;      // 飯店名＋籠統分類＝要問；飯店名＋明確料理分類（牛排館、港式、Buffet…）＝對外營業的餐廳
  var BF_CAT = /^(?:中式早餐、飯捲|花蓮早餐|早餐、早午餐|飯捲、飯糰|飯糰|烤吐司)$/;
  var BF_NAME = /早餐|早午餐|早點|豆漿|蛋餅|美而美|包子|肉包|モーニング|Breakfast|Morning/i;      // 台灣的「〇〇早午餐」「〇〇包子」都是早餐店
  var BF_ODD = /快炒|涼麵|魚湯|餡餅|胡椒餅|冬粉|貢丸|蘿蔔絲餅|碗糕|麵(?!包|餅)|好客多/;      // 早餐分類裡、但店名不像早餐店
  var NIGHT_STRONG = /居酒屋|燒鳥|焼鳥|やきとり|焼きとん|Yakiton|Yakitori|鳥貴族|烤雞串|串燒|串焼|串カツ|酒場|立ち飲み|Izakaya|酒吧|\bPub\b|Whisky|Cocktail|Lounge|ビア/i;
  var NIGHT_SOFT = /餐酒館|酒館|\bBar\b|Bistro|啤酒屋|Brauhaus|Bierhalle|Weinstube|Heuriger/i;
  var NIGHT_SUM = /居酒屋|燒鳥|焼鳥|串燒|串焼|酒場|Izakaya|啤酒屋|立ち飲み/i;      // 總評開頭寫這些 → 可能是宵夜店（要問）
  var CHEAP_MEAL = /漢堡|Burger|すき家|吉野家|松屋|Shake ?Shack|McDonald|麥當勞|Gusto|ガスト|便當|扁食|米粉|粥|羹|焿|湯包|魚頭|麵|飯|食堂|小吃店/i;      // 便宜但是正餐
  var BAR_FOOD = /Restaurant|Kitchen|Caf[eé]|Sushi|Noodle|Rice|Fish|Market|Grill|Eis|Chocolate|烘焙|Bean/i;
  var SNACK_CATS = /^(?:夜市|東大門夜市|小吃類|小吃|鹹酥雞、炸肉|章魚、大阪、廣島燒|關東煮|春捲|肉乾)$/, NIGHTMKT_CAT = /^(?:夜市|東大門夜市)$/;
  var SNACK_NAME = /雞排|鹹酥雞|臭豆腐|章魚燒|章魚小丸子|たこ焼|蛸焼|胡椒餅|蔥油餅|蔥抓餅|抓餅|香腸|大腸包小腸|烤玉米|糖葫蘆|玉子燒|玉子焼|コロッケ|可樂餅|甜不辣|潤餅|春捲|肉圓|蚵嗲|蚵仔煎|碗粿|割包|刈包|水煎包|生煎|豬血糕|滷味|鹽水雞|烤魷魚|炸魷魚|脆皮魷魚|魚糕|炸串|烤肉串|肉乾|蘿蔔絲餅|メンチカツ|唐揚げ/;
  var MEALISH = /飯|麵(?!包)|粥|米糕|鍋貼|餃|炒|排骨|麻油雞|紅燒肉|海鮮|豬肝|四神湯|藥燉|羹|湯/;
  var LATE_SNACK = /鹹酥雞|雞排|滷味|鹽水雞|炸|烤肉串|串/;      // 小吃裡可以當宵夜的
  function metaText(r) { return (r.sec || "") + " " + (r.visits || []).map(function (v) { return v.meta || ""; }).join(" "); }
  var _hn = null;
  function nearHotelName(r) {      // 和飯店同一個位置（礁溪老爺酒店＋老爺自助式早餐）
    if (!_hn) _hn = shops().filter(function (o) { return HOTEL_STRONG.test(o.name) && GENERIC_CAT.test(o.category || "") && !DESSERT_NAME.test(o.name); });      // 度假型飯店（分類是旅行名稱）；台北市區的大飯店旁邊都是一般餐廳，不算
    return _hn.some(function (o) { return o !== r && o.name !== r.name && hav(o.lat, o.lng, r.lat, r.lng) <= 0.1; });
  }
  // 規則判斷（沒有人工確認時）：回傳 {kind, why, review}
  function ruleKind(r) {
    var n = r.name || "", cat = r.category || "", co = costRange(r.cost), lo = co ? co[0] : null, hi = co ? co[1] : null, mi = mealInfo(r), mt = metaText(r), gen = GENERIC_CAT.test(cat) || OPEN_CAT.test(cat);
    // 1. 飯店：飯店名＋籠統分類（日本、在地美食…）、馬爾地夫度假島、日記寫「飯店早餐」、和飯店同一個位置
    if (!DESSERT_NAME.test(n) && ((HOTEL_W.test(n) && gen) || cat === "馬爾地夫" || cat === "飯店" || /飯店|酒店/.test(mt)))
      return HOTEL_STRONG.test(n) || /^(?:日本|沖繩)$/.test(cat) || cat === "馬爾地夫" || cat === "飯店" || /飯店|酒店/.test(mt) ? { kind: "飯店", why: "飯店裡的餐廳", review: true } : { kind: "正餐", why: "店名有「飯店」，可能是餐廳的名字", review: true };
    if (GENERIC_CAT.test(cat) && !DESSERT_NAME.test(n) && nearHotelName(r)) return { kind: "飯店", why: "和飯店在同一個位置", review: true };
    // 2. 早餐店：店名寫早餐、豆漿、蛋餅（豆花店除外）
    if (BF_NAME.test(n) && !/豆花/.test(n)) return { kind: "早餐", why: "店名", review: DESSERT_NAME.test(n) && !/蛋餅/.test(n) };
    // 3. 甜的：甜點（夜市的甜品攤算小吃：逛夜市順便吃）
    var s = sweetKind(r);
    if (s.d) {
      if (/肉乾/.test(cat + n)) return { kind: "小吃", why: "肉乾" };
      if (NIGHTMKT_CAT.test(cat)) return { kind: "小吃", why: "夜市攤（甜的）", review: s.review };
      return { kind: "甜點", why: s.why, review: s.review };
    }
    // 4. 早餐分類
    if (BF_CAT.test(cat)) return BF_ODD.test(n) || SNACK_NAME.test(n) ? { kind: "早餐", why: "分類是早餐，但店名不太像早餐店", review: true } : { kind: "早餐", why: "分類：" + cat };
    // 5. 宵夜：居酒屋、燒鳥、酒吧；餐酒館、Bar & Restaurant、日記只當宵夜吃過的 → 要問
    if (NIGHT_STRONG.test(n) || /^(?:燒鳥、居酒屋|酒吧)$/.test(cat)) return STRONG_MEAL.test(n) || /牛排/.test(n) || BAR_FOOD.test(n) ? { kind: "宵夜", why: "居酒屋／酒吧，但店名也像餐廳", review: true } : { kind: "宵夜", why: "居酒屋／燒鳥／酒吧" };
    if (NIGHT_SOFT.test(n)) return { kind: BAR_FOOD.test(n) && !/餐酒館|酒館/.test(n) ? "正餐" : "宵夜", why: "餐酒館／Bar", review: true };
    if (mi.e > 0 && mi.l === 0 && mi.n === 0) return { kind: "宵夜", why: "日記只當宵夜吃過", review: true };
    if (NIGHT_SUM.test((r.summary || "").slice(0, 60))) return { kind: "宵夜", why: "總評開頭寫居酒屋／酒吧", review: true };
    // 6. 小吃
    if (SNACK_CATS.test(cat)) {
      if (/夜市$|市場$/.test(n)) return { kind: "小吃", why: "夜市本身" };
      if (MEALISH.test(n) || (lo != null && lo >= 300)) return { kind: NIGHTMKT_CAT.test(cat) && hi != null && hi <= 100 ? "小吃" : "正餐", why: "夜市／小吃分類，但店名像正餐", review: true };
      return { kind: "小吃", why: "分類：" + cat };
    }
    if (SNACK_NAME.test(n) && !STRONG_MEAL.test(n)) return lo != null && lo >= 300 ? { kind: "小吃", why: "店名像小吃，但價位偏高", review: true } : { kind: "小吃", why: "店名" };
    if (cat === "肉粽") return { kind: "小吃", why: "肉粽", review: true };
    var ns = (mt.match(/小吃/g) || []).length;
    if (ns > 0 && ns >= mi.l + mi.n + mi.e) return { kind: "小吃", why: "日記餐別寫小吃", review: STRONG_MEAL.test(n) };
    if (gen && hi != null && hi <= 100 && !STRONG_MEAL.test(n) && !RESTO_NAME.test(n) && !CHEAP_MEAL.test(n) && !(mi.l + mi.n + mi.e + mi.b)) return { kind: "小吃", why: "便宜（NT$100 內）、看不出是正餐", review: true };
    return { kind: "正餐", why: s.why, review: s.review };
  }
  // 回傳 {kind: 六類之一, d: 是不是甜點, why, review: 不確定、要人工審, skip: 飯店}
  function mealKind(r) {
    if (r._mk) return r._mk;
    var ov = mealOverride(r), k = ov ? { kind: ov, why: "人工確認" } : ruleKind(r);
    k.d = k.kind === "甜點"; k.skip = k.kind === "飯店";
    if (ov) k.review = false;
    r._mk = k;
    return k;
  }
  function isDessert(r) { return mealKind(r).d; }
  var DS_L = "甜點（午餐後）", DS_D = "甜點（晚餐後）";
  var _hotel = {};      // 這趟有填「住哪間飯店」：那間飯店的餐廳（id → 1）
  function hotelHit(r) { return !!_hotel[r.id]; }
  function normH(s) { return String(s || "").replace(/虹夕諾雅/g, "星のや").replace(/[\s・．.·\-－–—_()（）「」『』,，]/g, "").toLowerCase(); }
  function hotelSet(h) {      // 使用者寫的飯店名 → 資料庫裡那間飯店的餐廳（飯店類）；同一個位置（300 m 內）的其他飯店餐廳一起算
    var ids = {}, q = normH(h), label = "";
    if (q.length < 2) return { ids: ids, label: "" };
    var hit = shops().filter(function (r) {
      if (mealKind(r).kind !== "飯店") return false;
      var n = normH(r.name);
      return n.indexOf(q) >= 0 || (n.length >= 3 && q.indexOf(n) >= 0);
    });
    hit.forEach(function (r) {
      if (!label) label = r.name;
      ids[r.id] = 1;
      shops().forEach(function (o) { if (!ids[o.id] && mealKind(o).kind === "飯店" && hav(r.lat, r.lng, o.lat, o.lng) <= 0.3) ids[o.id] = 1; });
    });
    return { ids: ids, label: label };
  }
  // 這家店能不能排在這個時段（早餐／午餐／晚餐／宵夜／甜點／小吃）
  function fitSlot(r, slot) {
    var k = mealKind(r), K = k.kind, mi = mealInfo(r), nm = r.name || "", man = k.why === "人工確認", brunch = RE_BRUNCH.test(nm + " " + (r.sec || "")) || mi.b > 0;
    if (K === "飯店") return hotelHit(r) && (slot === "早餐" || slot === "午餐" || slot === "晚餐");
    if (slot === "早餐") { var cr = costRange(r.cost); return K === "早餐" || (K === "正餐" && brunch && !(cr && cr[0] >= 600)); }      // 早餐店；或當早餐／早午餐吃過、不貴的正餐店
    if (slot === "午餐") return K === "正餐";      // 宵夜（居酒屋、燒鳥）絕不排中午；早餐店只到 11 點
    if (slot === "晚餐") return K === "宵夜" || (K === "正餐" && (man || !(brunch && mi.n === 0 && mi.e === 0)));      // 只當早餐／早午餐吃過的店不排晚餐
    if (slot === "宵夜") return K === "宵夜" || (K === "正餐" && mi.e > 0) || (K === "小吃" && LATE_SNACK.test(nm));
    if (slot === DS_L || slot === DS_D) return K === "甜點";
    if (slot === "小吃") return K === "小吃" && !/夜市$|市場$/.test(nm);
    return false;
  }
  function dessertFreq(q) {      // 一句話裡的甜點需求 → 頻率
    if (!/甜點|下午茶|甜食|咖啡|抹茶/.test(q) || /不(?:要|用|吃|排)甜點/.test(q)) return "";
    if (/兩天一次|隔天|每兩天/.test(q)) return "兩天一次";
    if (/午晚|每餐|兩餐|都要甜點|午餐.{0,6}晚餐.{0,6}甜點/.test(q)) return "午晚都要";
    if (/晚餐後|飯後甜點|晚上.{0,4}甜點/.test(q)) return "晚餐後";
    return "午餐後";
  }
  function dessertSlots(req, idx) {
    var f = req.dessert;
    if (!f) return [];
    if (f === "晚餐後") return [DS_D];
    if (f === "午晚都要") return [DS_L, DS_D];
    if (f === "兩天一次") return idx % 2 === 0 ? [DS_L] : [];
    return [DS_L];
  }
  var _daySpots = [];      // 正在排的這一天的景點：跟景點同一個地方的『店』（例：台糖糖廠）不再當餐廳排
  function legOK(prev, next, p, km, detour) {
    var d1 = prev ? hav(prev.lat, prev.lng, p.lat, p.lng) : 0, d2 = next ? hav(p.lat, p.lng, next.lat, next.lng) : 0;
    var direct = prev && next ? hav(prev.lat, prev.lng, next.lat, next.lng) : 0;
    if (prev && d1 > km) return false;
    if (next && d2 > km) return false;
    return d1 + d2 - direct <= detour;
  }
  function pickShop(prev, next, slot, minStars, used, req, km, detour) {
    if (!prev && !next) return null;
    var best = null, bs = -1e9;
    shops().forEach(function (r) {
      var hh = hotelHit(r);      // 住的那間飯店：沒有星等也可以、早餐可以每天吃
      if ((used[r.name] && !(hh && slot === "早餐")) || (!hh && (r.rating || 0) < minStars) || overBudget(req, r.cost) || avoidedObj(req, r)) return;
      if (metroOut(req, r.lat, r.lng)) return;
      if (!fitSlot(r, slot) || !openAt(shopWin(r), SLOT_T[slot], _dow, 45)) return;      // 六類＋營業時段、公休
      if (!legOK(prev, next, r, km, detour)) return;
      if (_daySpots.some(function (sp) { return sameish(sp, r, true); })) return;
      var d1 = prev ? hav(prev.lat, prev.lng, r.lat, r.lng) : 0, d2 = next ? hav(r.lat, r.lng, next.lat, next.lng) : 0;
      var s = (r.rating || (hh ? 4 : 0)) - (d1 + d2) * 0.35;
      if (hh) s += slot === "午餐" ? 1 : 3;      // 住的飯店：早餐、晚餐優先
      if (slot === "早餐" && mealKind(r).kind === "早餐") s += 1;      // 早餐優先排真正的早餐店
      if (r.brand && used["b:" + r.brand]) s -= 3;      // 同一個品牌（HARBS、Venchi…）一趟不要排很多次
      if (req.districts && req.districts.length && inDistricts(req, r)) s += 0.8;      // 指定行政區：區內的店優先
      if (req.keywords.length) { var fh = foodHit(req, r); if (fh < 0 && !hh) return; s += Math.max(0, fh); }
      if (s > bs) { bs = s; best = r; }
    });
    return best;
  }
  function pickHotel(pts, slot, used) {      // 住的飯店：早餐 60 km、晚餐 30 km 內都推薦（早上從飯店出發、晚上本來就要回飯店）；早餐可以每天吃，晚餐每間餐廳一次
    var best = null, bd = slot === "早餐" ? 60 : 30;
    if (slot !== "早餐" && slot !== "晚餐") return null;
    shops().forEach(function (r) {
      if (!hotelHit(r) || (used[r.name] && slot !== "早餐") || !fitSlot(r, slot) || !openAt(shopWin(r), SLOT_T[slot], _dow, 45)) return;
      pts.forEach(function (p) { if (!p) return; var d = hav(p.lat, p.lng, r.lat, r.lng); if (d < bd) { bd = d; best = r; } });
    });
    return best;
  }
  function nearestShop(p, slot, minStars, used, req) {      // 範圍內真的沒有時：告訴使用者最近的一家在哪
    var best = null, bd = 30;
    shops().forEach(function (r) {
      if (used[r.name] || (r.rating || 0) < minStars || avoidedObj(req, r) || overBudget(req, r.cost) || metroOut(req, r.lat, r.lng)) return;
      if (!fitSlot(r, slot) || !openAt(shopWin(r), SLOT_T[slot], _dow, 45)) return;
      if (_daySpots.some(function (sp) { return sameish(sp, r, true); })) return;
      var d = hav(p.lat, p.lng, r.lat, r.lng);
      if (d < bd) { bd = d; best = r; }
    });
    return best ? { shop: best, km: bd } : null;
  }
  var DEFAULT_STARS = 3.5;
  function starsOf(req) { return req.minStars == null ? DEFAULT_STARS : req.minStars; }

  // ---------- 交通：估算移動時間、推薦交通方式 ----------
  var MODE = {
    "日本": ["步行", "電車／地鐵／巴士", "電車／巴士", "新幹線／特急", "飛機"],
    "台灣": ["步行", "捷運／公車", "台鐵／客運（或自駕）", "高鐵／台鐵", "飛機"],
    "歐洲": ["步行", "地鐵／電車／公車", "火車／巴士", "火車", "飛機"],
    "英國": ["步行", "地鐵／公車", "火車／巴士", "火車", "飛機"],
    "北美": ["步行", "Uber／地鐵", "開車（租車）", "Amtrak／飛機", "飛機"],
    "非洲": ["步行", "計程車／包車", "包車／越野車", "小飛機／包車", "飛機"],
    "其他亞洲": ["步行", "地鐵／計程車", "巴士／計程車", "火車／飛機", "飛機"]
  };
  var RURAL = { "蘇格蘭高地": 1, "湖區": 1, "大峽谷": 1, "塞倫蓋蒂": 1, "安博塞利": 1, "馬賽馬拉": 1, "模里西斯": 1, "阿瑪菲海岸": 1, "南投": 1, "花蓮": 1, "台東": 1, "宜蘭": 1, "嘉義": 1, "屏東": 1, "苗栗": 1 };
  function fmtMin(m) { m = m < 20 ? Math.max(3, Math.round(m)) : Math.round(m / 5) * 5; if (m < 60) return m + " 分鐘"; var h = Math.floor(m / 60), r = m % 60; return h + " 小時" + (r ? " " + r + " 分" : ""); }
  function transit(a, b) {
    var km = hav(a.lat, a.lng, b.lat, b.lng), ca = cityOf(a.lat, a.lng), cb = cityOf(b.lat, b.lng), grp = (BY[ca] || BY[cb] || {}).group || "其他亞洲", ms = MODE[grp] || MODE["其他亞洲"];
    var min, mode, alt = "", rd = km * 1.3;      // 直線距離 ×1.3 ≈ 實際路程
    if (km < 1.5) { min = Math.max(3, rd / 4.5 * 60); mode = ms[0]; }
    else if ((RURAL[ca] || RURAL[cb]) && km <= 300) { min = 10 + rd * 1.0; mode = grp === "台灣" ? "自駕／包車（或客運）" : "自駕／包車"; }
    else if (km <= 12) { min = 10 + rd * 2.2; mode = ms[1]; if (km <= 25) alt = "計程車約 " + fmtMin(6 + rd * 1.9); }      // 大眾運輸要加等車、轉乘、走到站的時間
    else if (km <= 150) { min = 20 + rd * 1.2; mode = ms[2]; }
    else if (km <= 700) { min = 40 + rd * 0.7; mode = ms[3]; }
    else { min = 180 + rd * 0.08; mode = ms[4]; }
    if (km < 1.5 && km >= 0.5) alt = "";
    return { km: km, min: Math.round(min), mode: mode, grp: grp, text: fmtMin(min) + "（" + mode + "，約 " + (km < 10 ? km.toFixed(1) : Math.round(km)) + " 公里" + (alt ? "；" + alt : "") + "）" };
  }

  // ---------- 2. 把景點排成一天 ----------
  function placeSpots(cands, caps, req, R) {
    var slots = { am: [], pm: [], eve: [] }, placed = [], order = cands.slice().sort(function (a, b) { return b.value - a.value; });
    var keep = slots;
    order.forEach(function (s) {
      if (s.dawn) return;      // 清晨景點（逆富士、日出）只排在「清晨」，不放早上／下午／晚上
      if (R && placed.some(function (p) { return hav(p.lat, p.lng, s.lat, s.lng) > R; })) return;     // 一天裡任兩個景點都不能離太遠（直徑 ≤ R）
      var n0 = slots.am.length + slots.pm.length + slots.eve.length, w = s.win;
      var ok = { am: openAt(w, SLOT_T.am, null, 60), pm: openAt(w, SLOT_T.pm, null, 120), eve: openAt(w, SLOT_T.eve, null, 60) };      // 營業時段：夜市只能晚上、朝市只能早上、博物館不能晚上；下午要開滿 2 小時（16:00 才開的算晚上）
      if (W_NIGHTMKT.test(s.name)) { ok.am = ok.pm = false; ok.eve = true; }      // 夜市就算 Google 寫下午就開，也是晚上的行程
      var eveOnly = !ok.am && !ok.pm && ok.eve;
      if (eveOnly && req.night === false && req.themes.indexOf("market") < 0) return;
      if (W_NIGHTMKT.test(s.name) && placed.some(function (p) { return W_NIGHTMKT.test(p.name); })) return;      // 一天最多一個夜市
      var tries = ((s.night && req.night !== false && ok.eve) || eveOnly) ? ["eve"] : (s.pref === "am" || (w && w[1] <= 900)) ? ["am", "pm"] : ["pm", "am"];
      for (var i = 0; i < tries.length; i++) { var k = tries[i]; if (ok[k] && slots[k].length < caps[k]) { slots[k].push(s); break; } }
      if (slots.am.length + slots.pm.length + slots.eve.length > n0) placed.push(s);
    });
    return keep;
  }
  function pathOrder(list, from) {      // 最近鄰：同一段裡的景點依順路排
    var rest = list.slice(), out = [], cur = from;
    while (rest.length) {
      var bi = 0, bd = 1e9;
      rest.forEach(function (s, i) { var d = cur ? hav(cur.lat, cur.lng, s.lat, s.lng) : i; if (d < bd) { bd = d; bi = i; } });
      cur = rest.splice(bi, 1)[0]; out.push(cur);
    }
    return out;
  }
  function makeDay(rest, req, prevCentroid, cityCount, forced) {
    rest = rest.filter(function (s) { return !s.dawn; });
    if (forced && forced.dawn) forced = null;
    if (!rest.length) return null;
    var L = 100, anchor = forced || null, ba = -1;
    // 起點：評價最高的景點；跟前一天不要太遠（路線順），但同一個城市排過幾天就扣分（大範圍時才分散到不同城市）
    if (!forced) rest.forEach(function (s) {
      var v = s.value * (prevCentroid ? Math.exp(-hav(prevCentroid.lat, prevCentroid.lng, s.lat, s.lng) / L) : 1) * (cityCount ? Math.pow(0.55, cityCount[s.city] || 0) : 1) * (0.55 + 0.45 * Math.min(1, (s.dens || 1) / 5));      // 周邊景點多的優先當起點
      if (v > ba) { ba = v; anchor = s; }
    });
    var need = Math.max(1, req.caps.am + req.caps.pm + req.caps.eve), best = null;
    (RURAL[anchor.city] ? [10, 20, 40, 80] : [4, 7, 12, 20, 30]).forEach(function (R) {      // 市區一天不跨出 30 km；山區、鄉間（高地、國家公園）可以到 80 km
      if (best && best.count >= Math.min(need, 3)) return;
      var cand = rest.filter(function (s) { return hav(anchor.lat, anchor.lng, s.lat, s.lng) <= R; });
      var sl = placeSpots(cand, req.caps, req, R), count = sl.am.length + sl.pm.length + sl.eve.length;
      if (!best || count > best.count) best = { slots: sl, count: count, R: R };
    });
    var sl = best.slots; sl.R = best.R; sl.anchor = anchor.name;
    // 時間預算：停留＋移動超過 11 小時就拿掉評價最低的景點
    function load(sl2) {
      var seq = [].concat(sl2.am, sl2.pm, sl2.eve), t = 0;
      seq.forEach(function (s, i) { t += s.dwell + 60 / 2; if (i) t += transit(seq[i - 1], s).min; });
      return t + 120;
    }
    var guard = 8;
    while (load(sl) > 660 && guard-- > 0) {
      var all = [].concat(sl.am, sl.pm, sl.eve); if (all.length <= 1) break;
      var low = all.slice().sort(function (a, b) { return a.value - b.value; })[0];
      ["am", "pm", "eve"].forEach(function (k) { sl[k] = sl[k].filter(function (x) { return x !== low; }); });
    }
    return sl;
  }
  function fixClosed(sl, dow, rest) {      // 日期排定後：這天公休的景點換成附近、同時段有開的景點；找不到就拿掉（拿掉會沒景點時才保留並標公休）
    if (dow == null) return;
    var off = function (s) { return !!(s.win && s.win[3] && s.win[3].indexOf(dow) >= 0); };
    ["am", "pm", "eve"].forEach(function (k) {
      sl[k] = sl[k].map(function (s) {
        if (!off(s)) return s;
        var all = [].concat(sl.am, sl.pm, sl.eve), c = centroid(all), R = Math.max(3, sl.R || 7), best = null;
        var hasNM = all.some(function (x) { return x !== s && W_NIGHTMKT.test(x.name); });
        rest.forEach(function (o) {
          if (o.dawn || off(o) || all.indexOf(o) >= 0 || (W_NIGHTMKT.test(o.name) && (k !== "eve" || hasNM))) return;
          if (!openAt(o.win, SLOT_T[k], null, k === "pm" ? 120 : 60) || hav(c.lat, c.lng, o.lat, o.lng) > R) return;
          if (!best || o.value > best.value) best = o;
        });
        if (best) { rest.splice(rest.indexOf(best), 1); return best; }
        return all.length > 1 ? null : s;
      }).filter(Boolean);
    });
  }
  function centroid(list) { return list.length ? { lat: list.reduce(function (a, x) { return a + x.lat; }, 0) / list.length, lng: list.reduce(function (a, x) { return a + x.lng; }, 0) / list.length } : null; }

  function tagsFor(s, req, eve) {
    var txt = s.lines.join(" "), tags = [], night = (eve == null ? s.night : eve) && (req.night !== false);      // 排在白天的就標「日楓」，不標夜楓
    if (req.themes.indexOf("leaf") >= 0) {
      if (MAPLE.test(txt) && !NO_MAPLE.test(txt)) tags.push(night ? "夜楓" : "日楓");
      else if (GINKGO.test(txt)) tags.push(night ? "夜間銀杏" : "銀杏");
    } else if (req.themes.indexOf("sakura") >= 0 && /櫻|花見/.test(txt)) tags.push("櫻花");
    else if (night && NIGHT.test(txt)) tags.push("夜間點燈");
    if (s.ty) TYPE_THEMES.forEach(function (t) { if (req.themes.indexOf(t) >= 0 && s.ty[t]) tags.push(TYPE_LABEL[t]); });
    if (s.ty) Object.keys(Object.assign({}, req.prefs, req.prefLv)).forEach(function (k) { if ((req.prefLv && req.prefLv[k] != null) ? req.prefLv[k] >= 4 : req.prefs[k] > 0) (PREF_TY[k] || []).forEach(function (t) { if (s.ty[t] && TYPE_LABEL[t] && tags.indexOf(TYPE_LABEL[t]) < 0) tags.push(TYPE_LABEL[t]); }); });
    return tags;
  }
  function spotItem(s, req, dow, eve) {
    var tick = (s.lines.filter(function (l) { return /門票|愛山費|入場|參拜|Ticket|Entry/i.test(l) && l.length < 28; })[0] || "").replace(/^[-*•・\s]+/, "");
    var hh = eve && s.min != null && s.night ? "約 " + two(Math.floor(s.min / 60)) + ":" + two(s.min % 60) + " 後" : "";      // 「約幾點後」只在晚上時段顯示
    var closed = dow != null && s.win && s.win[3] && s.win[3].indexOf(dow) >= 0;
    return { type: "spot", id: s.key, name: s.name, icon: s.icon, tags: tagsFor(s, req, !!eve), ticket: tick, range: hh, lat: s.lat, lng: s.lng, dwell: s.dwell, trips: s.trips, unvisited: !!s.unvisited,
      win: s.win || null, wtxt: winText(s.win), closed: !!closed, cost: s.cost || "", ty: s.ty };
  }

  function buildDay(sl, idx, req, used, prevLast, dayNo) {
    var minStars = starsOf(req);
    var date = req.start ? new Date(req.start.getTime() + idx * 864e5) : null;
    var label = date ? two(date.getMonth() + 1) + "/" + two(date.getDate()) + "（" + WD.charAt(date.getDay()) + "）" : "第 " + (dayNo) + " 天";
    var dow = date ? date.getDay() : null; _dow = dow;
    var dawnL = sl.dawn || [], D0 = dawnL[0] || null;
    var amL = pathOrder(sl.am, D0 || prevLast), pmL = pathOrder(sl.pm, amL.length ? amL[amL.length - 1] : prevLast), eveL = sl.eve.slice().sort(function (a, b) { return (a.min == null ? 1100 : a.min) - (b.min == null ? 1100 : b.min); });      // 晚上的景點依平常去的時間排
    function last(a) { return a.length ? a[a.length - 1] : null; }
    function first(a) { return a.length ? a[0] : null; }
    var secs = {};
    function add(name, it) { (secs[name] = secs[name] || []).push(it); }
    _daySpots = [].concat(dawnL, amL, pmL, eveL);
    var evel = null;
    if (eveL.length) { var fm = 9999; eveL.forEach(function (x) { if (x.min != null) fm = Math.min(fm, x.min); }); evel = fm < 1110 ? "傍晚" : "晚上"; }
    var ctx = { "早餐": [D0 || prevLast, first(amL) || first(pmL) || first(eveL)], "午餐": [last(amL) || D0, first(pmL) || first(eveL)], "晚餐": sl.homePt ? [sl.homePt, null] : [last(pmL) || last(amL), first(eveL)] };
    var slots = (req.breakfast ? ["早餐"] : []).concat(["午餐", "晚餐"]);
    var meals = {};
    function take(alt, slot) {
      if (!(slot === "早餐" && hotelHit(alt))) { used[alt.name] = 1; if (alt.brand) used["b:" + alt.brand] = 1; }      // 住的飯店的早餐可以每天吃
      var sw = shopWin(alt);
      return { type: "meal", slot: slot, name: alt.name, shopId: alt.id, rating: alt.rating, est: alt.est, price: alt.cost || "", lat: alt.lat, lng: alt.lng, dish: "", dessert: isDessert(alt), kind: mealKind(alt).kind, hotel: hotelHit(alt), win: sw, wtxt: winText(sw) };
    }
    slots.forEach(function (slot) {
      var prev = ctx[slot][0], next = ctx[slot][1];
      if (!prev && !next) prev = first(pmL) || first(amL) || first(eveL) || D0 || sl.lodge;
      var ms = minStars > 0 ? minStars : DEFAULT_STARS;
      var alt = pickHotel([prev, next], slot, used) || pickShop(prev, next, slot, ms, used, req, 4, 5) || pickShop(prev, next, slot, ms, used, req, 8, 10) || (prev && next ? pickShop(prev, null, slot, ms, used, req, 4, 99) || pickShop(null, next, slot, ms, used, req, 4, 99) : null);      // 先找順路 4 km 內，沒有放寬到 8 km，再不行就只顧前一個（或後一個）景點附近
      var farKm = 0;
      if (!alt && slot !== "早餐") {      // 順路都沒有：店少的地方（3.5 km 內不到 5 家）放寬到 25 km、其他 12 km，排最近的一家並標距離（富士山、宜蘭、沖繩這類，2026-11-20）
        [prev, next].forEach(function (p) {
          if (!p) return;
          var ns0 = nearestShop(p, slot, ms, used, req), cap = foodN(p.lat, p.lng) < 5 ? 25 : 12;
          if (ns0 && ns0.km <= cap && (!farKm || ns0.km < farKm)) { alt = ns0.shop; farKm = ns0.km; }
        });
      }
      if (alt) { meals[slot] = take(alt, slot); if (farKm) meals[slot].far = Math.round(farKm * 10) / 10; add(slot, meals[slot]); }
      else if (slot === "早餐") add(slot, { type: "note", slot: slot, text: "自理（附近沒有你吃過的早餐店，可以吃飯店早餐）" });
      else {
        var ns = nearestShop(prev || next, slot, ms, used, req);
        add(slot, { type: "note", slot: slot, text: ns ? "自理（這一帶沒有符合條件的店；最近的是「" + ns.shop.name + "」，約 " + (ns.km < 10 ? ns.km.toFixed(1) : Math.round(ns.km)) + " 公里、★" + (ns.shop.est ? "約" : "") + (ns.shop.rating || 0).toFixed(1) + "）" : "自理（此區域暫無符合條件的推薦）" });
      }
    });
    // 甜點：排在正餐後（午餐後／晚餐後／午晚都要／兩天一次），先找那家正餐 1.5 km 內
    var dz = dessertSlots(req, idx), dsGot = 0;
    if (req.dessert === "兩天一次" && dz.length) dz = [DS_L, DS_D];      // 兩天一次：先試午餐後，找不到才排晚餐後
    dz.forEach(function (slot) {
      if (req.dessert === "兩天一次" && dsGot) return;
      var lunch = slot === DS_L, m = meals[lunch ? "午餐" : "晚餐"];
      var base = m || (lunch ? last(amL) || first(pmL) : last(pmL) || last(eveL) || last(amL)) || D0;
      var nxt = lunch ? first(pmL) || first(eveL) : (evel === "晚上" ? first(eveL) : null), ms = minStars > 0 ? minStars : 0;
      var alt = base ? (pickShop(base, null, slot, ms, used, req, 1.5, 99) || pickShop(base, nxt, slot, ms, used, req, 4, 5) || pickShop(base, null, slot, ms, used, req, 4, 99)) : null;
      if (alt) { add(slot, take(alt, slot)); dsGot++; }
    });
    // 小吃：景點 300 m 內順便吃（市場、夜市、老街最多 3 家，其他 1 家），寫在景點下面
    function snacksFor(s, k) {
      var mx = W_NIGHTMKT.test(s.name) || W_MORNMKT.test(s.name) || /市場|Market|商店街|橫丁|横丁|老街/i.test(s.name) ? 3 : 1, ms = minStars > 0 ? minStars : DEFAULT_STARS, cand = [];
      var g = shopGrid(), a = Math.floor(s.lat / 0.05), b = Math.floor(s.lng / 0.05);
      for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j++) (g[(a + i) + "," + (b + j)] || []).forEach(function (r) {
        if (used[r.name] || (r.rating || 0) < ms || avoidedObj(req, r) || overBudget(req, r.cost) || (r.brand && used["b:" + r.brand])) return;
        var d = hav(s.lat, s.lng, r.lat, r.lng);
        if (d > 0.3 || !fitSlot(r, "小吃") || !openAt(shopWin(r), SLOT_T[k], _dow, 30)) return;
        cand.push({ r: r, d: d, v: r.rating - d * 2 });
      });
      cand.sort(function (x, y) { return y.v - x.v; });
      var seenN = {};
      cand = cand.filter(function (c) { if (seenN[c.r.name]) return false; seenN[c.r.name] = 1; return true; });      // 同一家店兩筆紀錄（兩趟旅行各一筆）只列一次
      return cand.slice(0, mx).map(function (c) { var it = take(c.r, "小吃"); it.dist = Math.round(c.d * 1000); return it; });
    }
    function spotWithSnack(s, k, eve) { var it = spotItem(s, req, dow, eve), sn = snacksFor(s, k); if (sn.length) it.snacks = sn; return it; }
    dawnL.forEach(function (s) {      // 清晨：日出前後；前一晚住附近
      var it = spotItem(s, req, dow, false), st = sunText(date, s.lat, s.lng), tg = dawnTag(s);
      it.range = st; it.dawn = true; it.win = null; it.wtxt = ""; it.closed = false;
      it.tags = [tg].concat(it.tags.filter(function (g) { return g !== tg; }));
      var tip = [];
      if (sl.dawnBackup) { it.backup = true; tip.push("天氣備案：前一天沒看到就再挑戰一次，看到了就多睡一下"); }
      tip.push("建議前一晚住" + lodgeArea(s) + "附近", (date ? "日出前 30 分鐘到" : "日出前約 30 分鐘到") + (s.min != null && s.min < 480 ? "（你上次約 " + fmtHM(s.min) + " 到）" : ""));
      if (tg === "逆富士") tip.push("無風、晴朗的清晨倒影最清楚，雲霧常在日出後湧上");
      it.note = tip.join("；");
      add("清晨", it);
    });
    amL.forEach(function (s) { add("早上", spotWithSnack(s, "am", false)); });
    pmL.forEach(function (s) { add("下午", spotWithSnack(s, "pm", false)); });
    if (evel) eveL.forEach(function (s) { add(evel, spotWithSnack(s, "eve", true)); });
    // 宵夜：20:30 後，當天最後一站附近（居酒屋、燒鳥、當宵夜吃過的店、鹹酥雞／滷味這類小吃）
    if (req.late) {
      var lp = (evel === "晚上" ? last(eveL) : null) || meals["晚餐"] || last(eveL) || last(pmL) || last(amL) || D0, ms2 = minStars > 0 ? minStars : DEFAULT_STARS;
      var la = lp ? (pickShop(lp, null, "宵夜", ms2, used, req, 3, 99) || pickShop(lp, null, "宵夜", ms2, used, req, 6, 99)) : null;
      add("宵夜", la ? take(la, "宵夜") : { type: "note", slot: "宵夜", text: "自理（這一帶沒有你吃過、開到晚上的宵夜店）" });
    }
    if (sl.lodge) {      // 隔天清晨要看的景點：今晚住附近
      var L0 = sl.lodge, nd = date ? new Date(date.getTime() + 864e5) : null, st2 = sunText(nd, L0.lat, L0.lng);
      add("住宿", { type: "note", lodge: true, text: "🏨 建議今晚（看" + dawnTag(L0) + "的前一晚）住" + lodgeArea(L0) + "附近：明天清晨去「" + L0.name + "」" + (st2 ? "，" + st2 : "") + (sl.lodgeAgain ? "（天氣備案，再住一晚）" : "") });
    }
    if (sl.homeward) add("回程", { type: "note", text: sl.homeward });
    var order2 = ["清晨", "早餐", "早上", "午餐", DS_L, "下午", "回程"].concat(evel === "傍晚" ? ["傍晚", "晚餐", DS_D] : ["晚餐", DS_D, "晚上"], ["宵夜", "住宿"]);
    var sections = order2.filter(function (k) { return secs[k] && secs[k].length; }).map(function (k) { return { label: k, items: secs[k] }; });
    // 交通：依當天順序算每一段
    var seq = [];
    sections.forEach(function (sc) { sc.items.forEach(function (it) { if (typeof it.lat === "number") seq.push({ name: it.name, lat: it.lat, lng: it.lng }); }); });
    var legs = [], commute = 0, tcost = [0, 0];
    seq.forEach(function (p, i) {
      if (!i) return;
      var t = transit(seq[i - 1], p); commute += t.min;
      var lc = legCost(t); tcost[0] += lc[0]; tcost[1] += lc[1];
      if (t.min >= 10) legs.push({ from: seq[i - 1].name, to: p.name, min: t.min, mode: t.mode, text: t.text });
    });
    var all = [].concat(dawnL, amL, pmL, eveL), c = centroid(all) || { lat: 0, lng: 0 };
    var cities = {}; all.forEach(function (s) { cities[s.city] = (cities[s.city] || 0) + 1; });
    var city = Object.keys(cities).sort(function (a, b) { return cities[b] - cities[a]; })[0] || "";
    var trips = {}; all.forEach(function (s) { s.trips.forEach(function (t) { trips[t] = 1; }); });
    _dow = null;
    return { label: label, date: date, sections: sections, city: city, clat: c.lat, clng: c.lng, first: seq[0] || null, last: seq[seq.length - 1] || null, legs: legs, commute: commute, trips: Object.keys(trips), nSpots: all.length, R: sl.R, anchor: sl.anchor, tcost: tcost };
  }

  // ---------- 預算參考（每人、NT$）：有紀錄的用紀錄（店的價位、景點花費），沒有的用各地區一般行情 ----------
  var B_GRP = {
    "台灣": { ride: [20, 40], km: [1.5, 3.5], far: [2.5, 4.5], lodge: [1200, 2500], meal: { "午餐": [150, 400], "晚餐": [300, 800], "下午茶": [100, 250] }, tk: { museum: [0, 150], heritage: [0, 80], fun: [300, 1000], train: [100, 400], view: [0, 600] } },
    "日本": { ride: [50, 110], km: [2.5, 6], far: [6, 9], lodge: [1800, 3500], meal: { "午餐": [300, 900], "晚餐": [700, 2000], "下午茶": [200, 450] }, tk: { museum: [200, 500], heritage: [100, 500], fun: [800, 2200], train: [300, 1500], view: [300, 700] } },
    "歐洲": { ride: [70, 130], km: [3, 7], far: [2.5, 6], lodge: [2500, 4500], meal: { "午餐": [500, 1000], "晚餐": [900, 2200], "下午茶": [200, 450] }, tk: { museum: [300, 700], heritage: [150, 600], fun: [600, 2000], train: [800, 3500], view: [300, 900] } },
    "英國": { ride: [100, 180], km: [4, 9], far: [3, 7], lodge: [3000, 5000], meal: { "午餐": [500, 1000], "晚餐": [1000, 2500], "下午茶": [300, 900] }, tk: { museum: [0, 600], heritage: [500, 1200], fun: [800, 2500], train: [500, 2000], view: [600, 1300] } },
    "北美": { ride: [100, 300], km: [3, 6], far: [3, 6], lodge: [3000, 5500], meal: { "午餐": [450, 900], "晚餐": [900, 2200], "下午茶": [200, 450] }, tk: { museum: [300, 900], heritage: [100, 600], fun: [1500, 4500], train: [500, 2000], view: [600, 1500] } },
    "非洲": { ride: [150, 500], km: [5, 12], far: [5, 10], lodge: [4000, 12000], meal: { "午餐": [300, 800], "晚餐": [500, 1500], "下午茶": [150, 400] }, tk: { museum: [100, 400], heritage: [100, 500], fun: [500, 2000], train: [300, 1000], view: [100, 500] } },
    "其他亞洲": { ride: [40, 120], km: [2, 5], far: [3, 6], lodge: [1500, 3000], meal: { "午餐": [200, 600], "晚餐": [400, 1200], "下午茶": [150, 350] }, tk: { museum: [100, 400], heritage: [100, 400], fun: [600, 2000], train: [200, 800], view: [300, 800] } }
  };
  var B_MEAL2 = { "台灣": [[50, 120], [80, 200], [100, 300], [30, 100]], "日本": [[200, 600], [200, 450], [500, 1500], [100, 300]], "歐洲": [[300, 700], [150, 400], [500, 1500], [100, 300]], "英國": [[400, 800], [200, 500], [600, 1500], [150, 350]],
    "北美": [[400, 800], [200, 450], [500, 1500], [150, 350]], "非洲": [[200, 600], [150, 400], [300, 1000], [100, 300]], "其他亞洲": [[100, 400], [150, 350], [300, 900], [50, 200]] };      // 早餐、甜點、宵夜、小吃的一般行情
  Object.keys(B_MEAL2).forEach(function (g) { var m = B_GRP[g].meal, v = B_MEAL2[g]; m["早餐"] = v[0]; m["甜點"] = v[1]; m["宵夜"] = v[2]; m["小吃"] = v[3]; });
  function grpOf(lat, lng) { var c = cityOf(lat, lng); return (BY[c] || {}).group || "其他亞洲"; }
  function legCost(t) {
    var G = B_GRP[t.grp] || B_GRP["其他亞洲"], rd = t.km * 1.3;
    if (t.km < 1.5) return [0, 0];
    if (/自駕|包車|開車/.test(t.mode)) return [rd * 3, rd * 6];
    if (t.km <= 12) return G.ride;
    if (t.km <= 150) return [rd * G.km[0], rd * G.km[1]];
    if (t.km <= 700) return [rd * G.far[0], rd * G.far[1]];
    return [t.km * 2.5, t.km * 5];
  }
  function oneCost(s) { var m = /NT\$\s?([\d,]+)(?:\s*-\s*([\d,]+))?/.exec(s || ""); return m ? [num(m[1]), num(m[2] || m[1])] : null; }
  var FXR = [[/¥|円|JPY|日圓/, 0.21], [/€|EUR|歐元/, 35], [/£|GBP|英鎊/, 41], [/CHF|瑞郎|法郎/, 37], [/US\$|USD|美金|美元/, 32], [/₩|KRW|韓元/, 0.024], [/Kč|CZK|克朗/, 1.4], [/HUF|Ft\b|福林/, 0.09]];      // 粗略匯率（NT$），只用來估門票
  function ticketCost(t) {
    if (!t) return null;
    var nt = oneCost(t); if (nt) return nt;
    var m = /(\d[\d,]*(?:\.\d+)?)/.exec(t); if (!m) return null;
    for (var i = 0; i < FXR.length; i++) if (FXR[i][0].test(t)) { var v = Math.round(num(m[1]) * FXR[i][1]); return v > 0 && v < 20000 ? [v, v] : null; }
    return null;
  }
  function pastRef(plan) {      // 你自己過去同地區旅行的花費（日記的總花費 ÷ 天數）
    var cnt = {};
    plan.days.forEach(function (d) { var e = BY[d.city]; if (e) cnt[e.country] = (cnt[e.country] || 0) + 1; });
    var ctry = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0]; if (!ctry) return null;
    var per = [];
    window.DIARY.trips.forEach(function (t) {
      if (t.country !== ctry || !t.total || !t.start || !t.end) return;
      var v = oneCost(t.total), n = Math.round((new Date(t.end) - new Date(t.start)) / 864e5) + 1;
      if (v && n >= 1 && n <= 40) per.push(v[0] / n);
    });
    if (per.length < 2) return null;
    return { country: ctry, n: per.length, perDay: Math.round(median(per) / 10) * 10 };
  }
  function budgetOf(plan) {
    var people = plan.req.people || 2, meal = [0, 0], tk = [0, 0], tr = [0, 0], lodge = [0, 0], nm = 0, nmk = 0, ntk = 0;
    plan.days.forEach(function (d, i) {
      var G = B_GRP[(BY[d.city] || {}).group] || B_GRP["其他亞洲"];
      tr[0] += d.tcost[0] + (d.mcost ? d.mcost[0] : 0); tr[1] += d.tcost[1] + (d.mcost ? d.mcost[1] : 0);
      if (i < plan.days.length - 1) { lodge[0] += G.lodge[0]; lodge[1] += G.lodge[1]; }
      d.sections.forEach(function (sc) { sc.items.forEach(function (it) {
        if (it.type === "meal" || (it.type === "note" && /^自理/.test(it.text))) {
          var c = it.type === "meal" ? costRange(it.price) : null, slot = it.slot || sc.label, key = /甜點|下午茶/.test(slot) ? "甜點" : slot;
          if (c) nmk++; else c = (G.meal[key] || G.meal["午餐"]);
          meal[0] += c[0]; meal[1] += c[1]; nm++;
        } else if (it.type === "spot" && !it.backup) {
          (it.snacks || []).forEach(function (x) { var c2 = costRange(x.price); if (c2) nmk++; else c2 = G.meal["小吃"]; meal[0] += c2[0]; meal[1] += c2[1]; nm++; });      // 順便吃的小吃
          var v = oneCost(it.cost) || ticketCost(it.ticket), ty = it.ty || {};
          if (v) ntk++;
          else if (!ty.nature || ty.fun || ty.museum) { var k = ty.fun ? "fun" : ty.museum ? "museum" : ty.train ? "train" : ty.heritage ? "heritage" : ty.view ? "view" : null; v = k ? G.tk[k] : null; }
          if (v) { tk[0] += v[0]; tk[1] += v[1]; }
        }
      }); });
    });
    var items = [{ k: "餐飲", lo: meal[0], hi: meal[1], note: nm ? nmk + "/" + nm + " 餐有你的價位紀錄" : "" }, { k: "門票", lo: tk[0], hi: tk[1], note: ntk ? ntk + " 個景點用你記的門票／花費，其餘一般行情" : "一般行情" }, { k: "交通", lo: tr[0], hi: tr[1], note: "市區大眾運輸＋城際移動估算" }];
    if (lodge[1]) items.push({ k: "住宿", lo: lodge[0], hi: lodge[1], note: (plan.days.length - 1) + " 晚，兩人一房中價位" });
    items.forEach(function (x) { x.lo = Math.round(x.lo / 50) * 50; x.hi = Math.max(x.lo, Math.round(x.hi / 50) * 50); });
    var lo = 0, hi = 0; items.forEach(function (x) { lo += x.lo; hi += x.hi; });
    return { perPerson: { lo: lo, hi: hi }, people: people, items: items, ref: pastRef(plan), note: "不含機票、購物與伴手禮" };
  }

  // 把幾個點（每天／每個城市的中心）排成總距離最短、不折返的路線（不回起點）：每個起點都試最近鄰，再用 2-opt 解開交叉
  // fixedStart：第一個點固定（城市模式：使用者寫的第一個城市）；回傳索引順序。2026-11-20 使用者回報：德勒斯登→布拉格→柏林來回折返
  function bestPath(pts, fixedStart) {
    var n = pts.length, i, j, k;
    if (n <= 2) return pts.map(function (_, x) { return x; });
    var D = pts.map(function (a) { return pts.map(function (b) { return hav(a.lat, a.lng, b.lat, b.lng); }); });
    var cost = function (o) { var s = 0; for (var x = 1; x < o.length; x++) s += D[o[x - 1]][o[x]]; return s; };
    var best = null, bc = 1e18, starts = fixedStart != null ? [fixedStart] : pts.map(function (_, x) { return x; });
    starts.forEach(function (st) {
      var o = [st], left = pts.map(function (_, x) { return x; }).filter(function (x) { return x !== st; });
      while (left.length) { var cur = o[o.length - 1], bi = 0; for (i = 1; i < left.length; i++) if (D[cur][left[i]] < D[cur][left[bi]]) bi = i; o.push(left.splice(bi, 1)[0]); }
      for (var guard = 0, improved = true; improved && guard < 50; guard++) {      // 2-opt：把 o[i..k] 反轉，路線變短就保留（o[0] 不動）
        improved = false;
        for (i = 1; i < n - 1; i++) for (k = i + 1; k < n; k++) {
          var a = o[i - 1], b = o[i], c = o[k], d = k + 1 < n ? o[k + 1] : null;
          var delta = D[a][c] - D[a][b] + (d != null ? D[b][d] - D[c][d] : 0);
          if (delta < -1e-6) { for (j = 0; j < (k - i + 1) >> 1; j++) { var t = o[i + j]; o[i + j] = o[k - j]; o[k - j] = t; } improved = true; }
        }
      }
      var c0 = cost(o); if (c0 < bc - 1e-6) { bc = c0; best = o.slice(); }
    });
    if (fixedStart == null) {      // 方向：從比較西（經度小）的那一端出發（跟以前一樣）
      var f = pts[best[0]], l = pts[best[n - 1]];
      if (l.lng + l.lat * 0.3 < f.lng + f.lat * 0.3) best.reverse();
    }
    return best;
  }
  function allocate(n, cities) {
    if (cities.length <= 1) return [n];
    if (cities.length === 2) { var a = Math.max(1, Math.min(n - 1, Math.round(n * 0.7))); return [a, n - a]; }
    // 3 個以上城市：每個城市先 1 天，多的天數給景點多的城市（第一個寫的 ×1.3）；天數比城市少才照寫的順序各一天
    // （以前第一個城市先拿一半，剩下的平分，「台北 台中 台南 高雄 5天」高雄 0 天、台南也沒排到，2026-11-20 修）
    var cnt = cityCounts(), out = cities.map(function (_, i) { return i < n ? 1 : 0; });
    for (var e = n - cities.length; e > 0; e--) {
      var bi = 0, bv = -1;
      cities.forEach(function (c, i) { var v = (cnt[c] || 1) / (out[i] + 1) * (i === 0 ? 1.3 : 1); if (v > bv) { bv = v; bi = i; } });
      out[bi]++;
    }
    return out;
  }

  // ---------- 清晨主題：挑主角景點，排成「抵達＋過夜 → 清晨看（→ 天氣備案再一個清晨）」的連續區塊 ----------
  function dawnPick(pool, req) {
    var raw = req.raw || "", fujiQ = /逆富士|逆さ富士/.test(raw), best = null, bv = -1;
    pool.forEach(function (s) {
      if (!s.dawn) return;
      var t = s.name + " " + s.lines.join(" "), v = s.value * (fujiQ && /逆富士|逆さ富士/.test(t) ? 6 : fujiQ && /富士/.test(t) ? 3 : 1) * (/倒影/.test(raw) && /倒影|逆/.test(t) ? 2 : 1);
      if (v > bv) { bv = v; best = s; }
    });
    return best;
  }
  function dawnBlock(rest, req, D, k) {      // 第 1 天：下午抵達＋附近景點＋過夜；之後每天清晨看 D（第 3 天是天氣備案）
    var out = [];
    for (var i = 0; i < k; i++) {
      var r2 = rest.filter(function (s) { return hav(D.lat, D.lng, s.lat, s.lng) <= 35; });
      var arrive = i === 0 && k > 1, rq = arrive ? Object.assign({}, req, { caps: Object.assign({}, req.caps, { am: 0 }) }) : req;
      var sl = makeDay(r2, rq, out.length ? out[out.length - 1].c : { lat: D.lat, lng: D.lng }, null, null) || { am: [], pm: [], eve: [], R: 0, anchor: D.name };
      [].concat(sl.am, sl.pm, sl.eve).forEach(function (s) { rest.splice(rest.indexOf(s), 1); });
      if (!arrive) { sl.dawn = [D]; sl.dawnBackup = i >= 2; }
      if (i < k - 1) { sl.lodge = D; sl.lodgeAgain = i >= 1; }
      sl.arrive = arrive;
      out.push({ sl: sl, city: D.city, c: centroid([].concat(sl.am, sl.pm, sl.eve)) || { lat: D.lat, lng: D.lng }, block: true });
    }
    return out;
  }

  P.plan = function (req) {
    var n = req.days || 3, allowed = allowedSet(req), skippedC = [], offSeason = [];
    ["leaf", "sakura"].forEach(function (k) {      // 指定楓葉／櫻花但日期不在季節：主題關掉（不加分、不標「日楓」），最後明說
      if (req.start && req.themes.indexOf(k) >= 0 && !seasonOK(req, k)) { offSeason.push(k); req.themes = req.themes.filter(function (t) { return t !== k; }); }
    });
    _hotel = req.hotel ? hotelSet(req.hotel).ids : {};      // 住的飯店：它的餐廳才會被推薦
    if (req.metro && !allowed) { allowed = {}; METRO6.forEach(function (c) { allowed[c] = 1; }); req.regions = req.regions && req.regions.length ? req.regions : ["六都"]; }
    var pool = buildPool(req, allowed), used = {}, rest = pool.slice();
    var nC = (req.cities || []).length, cityMode = nC >= 1 && (nC <= 3 || nC <= n) && !(req.regions || []).length;      // 城市數 ≤ 天數就每個城市都排（以前 4 個以上城市會變成大範圍模式，只排分數最高的幾個城市）
    var D = req.themes.indexOf("dawn") >= 0 ? dawnPick(pool, req) : null, blockK = D ? Math.min(n, req.must ? 3 : 2) : 0, block = null, usedDawn = {};
    if (D) usedDawn[D.key] = 1;
    var daySlots = [];      // [{sl, city}]
    var cityCount = {};
    function take(k, cityFilter, bias) {
      var prevC = null;
      for (var i = 0; i < k; i++) {
        var r2 = cityFilter ? rest.filter(function (s) { return s.city === cityFilter; }) : rest;
        var sl = makeDay(r2, req, prevC || bias, cityFilter ? null : cityCount);
        if (!sl) break;
        var cs = [].concat(sl.am, sl.pm, sl.eve); if (!cs.length) break;
        cs.forEach(function (s) { rest.splice(rest.indexOf(s), 1); });
        cityCount[cs[0].city] = (cityCount[cs[0].city] || 0) + 1;
        daySlots.push({ sl: sl, city: cityFilter, c: centroid(cs) });
        prevC = centroid(cs);
      }
    }
    var seq;
    if (cityMode) {
      var wanted = req.cities, alloc = allocate(n, wanted), byCity = {}, ix = D ? wanted.indexOf(D.city) : -1;
      if (ix >= 0) {      // 清晨景點所在的城市至少要 blockK 天（抵達過夜＋清晨＋備案），從其他城市挪
        alloc[ix] = Math.max(alloc[ix], blockK);
        var sum = alloc.reduce(function (x, y) { return x + y; }, 0);
        while (sum > n) {
          var j = -1;
          alloc.forEach(function (a, i) { if (i !== ix && a > 1 && (j < 0 || a > alloc[j])) j = i; });
          if (j < 0) alloc.forEach(function (a, i) { if (i !== ix && a > 0 && j < 0) j = i; });
          if (j < 0) j = ix;
          alloc[j]--; sum--;
        }
      }
      wanted.forEach(function (c, i) {
        if (i === ix) block = dawnBlock(rest, req, D, Math.min(blockK, alloc[i]));      // 清晨區塊先挑附近最好的景點
        var before = daySlots.length; take(i === ix ? Math.max(0, alloc[i] - block.length) : alloc[i], c); byCity[c] = daySlots.slice(before);
      });
      // 不夠的城市：用其他入選城市補
      var short = n - daySlots.length - (block ? block.length : 0);
      if (short > 0) take(short, null);
      // 每個城市的天數連在一起排（不折返：花蓮→台東→花蓮 會變成 花蓮、花蓮、台東）；城市順序照使用者寫的，3 個以上才用最近鄰重排
      function pathDays(list, from) {
        var out = [], cur = from, left = list.slice();
        while (left.length) { var bi = 0, bd = 1e9; left.forEach(function (d, i) { var dd = cur ? hav(cur.lat, cur.lng, d.c.lat, d.c.lng) : -d.sl.am.length - d.sl.pm.length; if (dd < bd) { bd = dd; bi = i; } }); var pk = left.splice(bi, 1)[0]; out.push(pk); cur = pk.c; }
        return out;
      }
      var inCity = [];
      wanted.forEach(function (c) { inCity = inCity.concat(byCity[c] || []); });
      var extra = daySlots.filter(function (d) { return inCity.indexOf(d) < 0; });
      var blockOf = function (c) { return block && D.city === c ? block : []; };
      var cityOrder = wanted.filter(function (c) { return (byCity[c] || []).length || blockOf(c).length; });
      if (cityOrder.length >= 3) {
        var cc0 = function (c) { return centroid((byCity[c] || []).concat(blockOf(c)).map(function (d) { return d.c; })); };
        var cps = cityOrder.map(cc0), po = bestPath(cps), f0 = cps[0];      // 排成總距離最短（不固定起點：「花蓮 台北 台東 宜蘭」從花蓮出發一定會折返）
        if (hav(f0.lat, f0.lng, cps[po[po.length - 1]].lat, cps[po[po.length - 1]].lng) < hav(f0.lat, f0.lng, cps[po[0]].lat, cps[po[0]].lng)) po.reverse();      // 從離使用者寫的第一個城市比較近的那一端出發
        cityOrder = po.map(function (x) { return cityOrder[x]; });
      }
      seq = []; var prevEnd = null;
      cityOrder.forEach(function (c) { var blk = pathDays(byCity[c] || [], prevEnd).concat(blockOf(c)); seq = seq.concat(blk); if (blk.length) prevEnd = blk[blk.length - 1].c; });      // 清晨區塊的天數順序固定（抵達→清晨→備案），接在該城市最後
      seq = seq.concat(extra);
    } else {
      // 大範圍：試幾個不同的起點（各城市評價最高的景點），每個都模擬排出 n 天，選總分最高的那個起點，
      // 才不會因為第一個景點在 A 地，整趟就被綁在 A 地附近
      var tops = rest.slice().sort(function (a, b) { return b.value - a.value; }), seenC = {}, starts = [];
      tops.forEach(function (s) { if (!seenC[s.city] && starts.length < 10) { seenC[s.city] = 1; starts.push(s); } });
      var bestRun = null;
      starts.forEach(function (s0) {
        var rs = rest.slice(), cc = {}, ds = [], prevC = null, total = 0;
        for (var i = 0; i < n; i++) {
          var sl = makeDay(rs, req, prevC, cc, i === 0 ? s0 : null);
          if (!sl) break;
          var cs = [].concat(sl.am, sl.pm, sl.eve); if (!cs.length) break;
          cs.forEach(function (s) { rs.splice(rs.indexOf(s), 1); total += s.value; });
          cc[cs[0].city] = (cc[cs[0].city] || 0) + 1; ds.push({ sl: sl, city: null, c: centroid(cs) }); prevC = centroid(cs);
        }
        if (!bestRun || total > bestRun.total) bestRun = { days: ds, total: total, rest: rs };
      });
      if (bestRun) { daySlots = bestRun.days; rest = bestRun.rest; }
      seq = daySlots.slice();
      // 大範圍：每天排成總距離最短、不折返的路線（以前是從最西邊那天開始最近鄰，會出現德勒斯登→布拉格→柏林的來回）
      if (seq.length > 2) seq = bestPath(seq.map(function (d) { return d.c; })).map(function (x) { return seq[x]; });
    }
    if (D && !cityMode) {      // 大範圍：拿掉離清晨景點最近的幾天（景點放回去），在那個位置插入清晨區塊
      var drop = seq.map(function (d, i) { return [hav(d.c.lat, d.c.lng, D.lat, D.lng), i]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, Math.max(0, seq.length + blockK - n)).map(function (x) { return x[1]; });
      var pos = drop.length ? Math.min.apply(null, drop) : seq.length;
      drop.sort(function (a, b) { return b - a; }).forEach(function (i) { var d0 = seq[i]; [].concat(d0.sl.am, d0.sl.pm, d0.sl.eve).forEach(function (s) { rest.push(s); }); seq.splice(i, 1); });
      block = dawnBlock(rest, req, D, blockK);
      seq.splice.apply(seq, [pos, 0].concat(block));
    }
    var visitedC = {};      // 指定的城市有沒有都排到（天數比城市少、或那裡沒有景點 → 明說沒排到）
    seq.forEach(function (d) { [].concat(d.sl.am, d.sl.pm, d.sl.eve, d.sl.dawn || []).forEach(function (s) { visitedC[s.city] = 1; }); });
    skippedC = (req.cities || []).filter(function (c) { return !visitedC[c]; });
    var prevLast = null, days = [], dawnPool = pool.filter(function (s) { return s.dawn; });
    seq.forEach(function (d, idx) {
      var date = req.start ? new Date(req.start.getTime() + idx * 864e5) : null;
      if (date) fixClosed(d.sl, date.getDay(), rest);      // 公休日換景點
      if (!d.sl.dawn && !d.block && idx && prevLast) {      // 沒指定清晨主題：前一晚就在清晨景點附近 → 順便排進清晨
        var bestD = null;
        dawnPool.forEach(function (s) { if (usedDawn[s.key] || dawnTag(s) === "清晨" || hav(prevLast.lat, prevLast.lng, s.lat, s.lng) > 12 || hav(d.c.lat, d.c.lng, s.lat, s.lng) > 25) return; if (!bestD || s.value > bestD.value) bestD = s; });
        if (bestD) {
          usedDawn[bestD.key] = 1; d.sl.dawn = [bestD];
          var st0 = sunText(date, bestD.lat, bestD.lng);
          days[idx - 1].sections.push({ label: "住宿", items: [{ type: "note", lodge: true, text: "🏨 建議今晚住" + lodgeArea(bestD) + "附近：明天清晨可以去「" + bestD.name + "」看" + dawnTag(bestD) + (st0 ? "（" + st0 + "）" : "") }] });
        }
      }
      if (idx === seq.length - 1 && d.block && idx && !seq[0].block && cityMode && seq[0].city !== d.city) {      // 清晨區塊是最後幾天：最後一天下午回出發的城市
        var home = seq[0].c, th = transit(D, home);
        d.sl.homeward = "下午回" + (cityOf(home.lat, home.lng) || "出發的城市") + "：約 " + th.text; d.sl.homePt = home;
      }
      var day = buildDay(d.sl, idx, req, used, prevLast, idx + 1);
      if (idx && day.first && prevLast && !d.sl.dawn) {      // 跨區域：移動方式與時間（清晨那天前一晚已住附近，不算移動，也不能佔掉清晨）
        var tt = transit(prevLast, day.first), a = days[idx - 1].city, b = day.city;
        day.mcost = legCost(tt);
        var nm = function (c) { return c && BY[c] && !BY[c].isCountry ? c : ""; };
        if (tt.km > 12) { day.move = (d.sl.arrive ? "上午出發、中午前抵達，" : "") + (nm(a) && nm(b) && a !== b ? "從" + a + "到" + b : "從前一天的最後一站到今天的第一站") + "：約 " + tt.text; day.moveMin = tt.min; }
      }
      if (d.sl.dawn) day.dawn = true;
      prevLast = day.last; days.push(day);
    });
    // 提醒：指定的主題在這些天裡一個都沒排到（資料庫沒有、或被其他條件擋掉）→ 明說，不要默默忽略
    var warn = [], LBL = { leaf: ["日楓", "夜楓", "銀杏", "夜間銀杏"], sakura: ["櫻花"], dawn: ["逆富士", "日出", "朝霧", "雲海", "清晨"] };
    if (D && /逆富士|逆さ富士/.test(req.raw || "") && dawnTag(D) !== "逆富士") warn.push("你的日記裡沒有寫到逆富士的景點（在你指定的範圍內），清晨改排「" + D.name + "」的" + dawnTag(D));
    req.themes.forEach(function (t) {
      var names = LBL[t] || (TYPE_LABEL[t] ? [TYPE_LABEL[t]] : null); if (!names) return;
      var ok = days.some(function (d) { return d.sections.some(function (sc) { return sc.items.some(function (it) { return it.type === "spot" && it.tags.some(function (g) { return names.indexOf(g) >= 0; }); }); }); });
      if (!ok) warn.push("資料庫裡沒有找到符合「" + ({ leaf: "楓葉", sakura: "櫻花", dawn: "清晨景觀（逆富士／日出／朝霧）" }[t] || TYPE_LABEL[t]) + "」主題的景點（在你指定的範圍內），這幾天沒有特別針對這個主題安排" + (t === "dawn" ? "（清晨景點來自日記：7 點前去過、或心得寫到逆富士／日出／朝霧）" : ""));
    });
    [["leaf", "楓葉季約 11/10–12/10"], ["sakura", "櫻花季約 3/15–4/15"]].forEach(function (x) {      // 指定楓葉／櫻花，但日期不在季節裡
      if (offSeason.indexOf(x[0]) >= 0) warn.push("日本的" + x[1] + "，你的日期不在季節裡，這次沒有排" + (x[0] === "leaf" ? "賞楓" : "賞櫻") + "景點");
    });
    if (skippedC.length) warn.push((n < (req.cities || []).length ? "天數（" + n + " 天）比城市少" : "資料庫裡這些地方的景點不夠") + "，這次沒有排到：" + skippedC.join("、"));
    if (req.hotel && !Object.keys(_hotel).length) warn.push("資料庫裡沒有「" + req.hotel + "」的餐廳紀錄（飯店餐廳只推薦你吃過的），這次沒有排飯店餐廳");
    var dawnIds = {}; dawnPool.forEach(function (s) { dawnIds[s.key] = 1; });
    var plan = { req: req, days: days, short: Math.max(0, n - days.length), warn: warn, dawnIds: dawnIds };
    plan.budget = budgetOf(plan);
    return plan;
  };

  // ---------- 3. 文字輸出 ----------
  P.conditions = function (req) {
    var c = [], where = (req.cities || []).concat(req.regions || []), dd = req.districts || [];
    if (where.length || dd.length) c.push("目的地：" + where.join("、") + (dd.length ? (where.length ? "（" + dd.join("、") + "）" : dd.join("、")) : ""));
    if (req.metro) c.push("只排六都");
    if (req.start) c.push("日期：" + (req.start.getMonth() + 1) + "/" + req.start.getDate() + "–" + (req.end.getMonth() + 1) + "/" + req.end.getDate() + "（" + req.days + " 天）"); else if (req.days) c.push(req.days + " 天");
    if (req.people) c.push(req.people + " 人" + (req.who && req.who !== "朋友／家人" ? "（" + req.who + "）" : ""));
    if (req.pace) c.push("節奏：" + req.pace);
    if (req.themes.length) c.push("主題：" + req.themes.map(function (t) { return { leaf: "楓葉", sakura: "櫻花", onsen: "溫泉", night: "夜景", shop: "購物", heritage: "古蹟歷史", family: "親子", nature: "自然風景", train: "火車鐵道", market: "市場夜市", museum: "博物館美術館", view: "觀景", fun: "娛樂玩樂", dawn: "清晨景觀（逆富士／日出）" + (req.must ? "，一定要看：多留一個清晨當天氣備案" : "") }[t] || t; }).join("、"));
    var pf = Object.keys(req.prefs || {}).filter(function (k) { return req.prefs[k]; });
    var lvk = Object.keys(req.prefLv || {}).filter(function (k) { return req.prefLv[k] !== 3; });
    if (lvk.length) c.push("偏好：" + lvk.map(function (k) { var l = req.prefLv[k]; return PREF_LABEL[k] + " " + l + (l === 0 ? "（不排）" : l === 5 ? "（只排）" : ""); }).join("、"));
    else if (pf.length) c.push("偏好：" + pf.map(function (k) { return (req.prefs[k] > 0 ? "多" : "少") + PREF_LABEL[k]; }).join("、"));
    c.push(req.minStars == null ? "餐廳 ★" + DEFAULT_STARS + " 以上（預設）" : req.minStars ? "餐廳 ★" + req.minStars + " 以上" : "餐廳星等不限");
    var ml = [];
    if (req.breakfast) ml.push("早餐");
    if (req.dessert) ml.push("甜點（" + req.dessert + "）");
    if (req.late) ml.push("宵夜");
    if (ml.length) c.push("要排：" + ml.join("、"));
    if (req.hotel) c.push("住：" + req.hotel);
    if (req.budget) c.push("每人餐費 NT$" + req.budget + " 內");
    if (req.keywords.length) c.push("想吃：" + req.keywords.join(req.foodMode === "all" && req.keywords.length > 1 ? "＋" : "、") + (req.foodMode === "all" && req.keywords.length > 1 ? "（都要有）" : ""));
    if (req.night === false) c.push("不排夜間景點");
    var av = (req.avoidPlaces || []).map(function (p) { return p + "（整個地區）"; }).concat(req.avoid || []);
    if (av.length) c.push("避開：" + av.join("、"));
    return c.join("｜");
  };
  P.mealEstimate = function (plan) {
    var lo = 0, hi = 0, n = 0;
    plan.days.forEach(function (d) { d.sections.forEach(function (s) { s.items.forEach(function (it) { if (it.type === "meal") { var c = costRange(it.price); if (c) { lo += c[0]; hi += c[1]; n++; } } }); }); });
    if (!n) return null;
    return { n: n, lo: Math.round(lo), hi: Math.round(hi), people: plan.req.people || 1 };
  };
  function itemText(it) {
    if (it.type === "note") return it.text;
    if (it.type === "spot") {
      var extra = [];
      if (it.tags.length) extra.push(it.tags.join("、"));
      if (it.ticket) extra.push(it.ticket);
      if (it.unvisited) extra.push("資料庫推薦，我沒去過");
      if (it.wtxt) extra.push(it.wtxt);
      if (it.note) extra.push(it.note);
      if (it.closed) extra.push("⚠ 這天公休，請改天或出發前確認");
      return (it.range ? it.range + " " : "") + it.name + (extra.length ? "（" + extra.join("、") + "）" : "");
    }
    var mx = [it.hotel ? "你住的飯店" : "", it.far ? "離行程約 " + it.far + " 公里，附近沒有更近的" : "", it.price, it.wtxt].filter(Boolean);
    return it.name + (it.rating ? " ★" + (it.est ? "約" : "") + it.rating.toFixed(1) : "") + (mx.length ? "（" + mx.join("｜") + "）" : "");
  }
  function money(n) { return "NT$" + Math.round(n).toLocaleString(); }
  P.budgetText = function (plan) {
    var b = plan.budget; if (!b) return "";
    var L = ["預算參考（每人）：約 " + money(b.perPerson.lo) + "–" + money(b.perPerson.hi).replace("NT$", "") + (b.people > 1 ? "，" + b.people + " 人約 " + money(b.perPerson.lo * b.people) + "–" + money(b.perPerson.hi * b.people).replace("NT$", "") : "") + "（" + b.note + "）"];
    L.push("　" + b.items.map(function (x) { return x.k + " " + money(x.lo) + "–" + money(x.hi).replace("NT$", "") + (x.note ? "（" + x.note + "）" : ""); }).join("；"));
    if (b.ref) L.push("　對照：你過去 " + b.ref.n + " 趟" + b.ref.country + "旅行，日記記的總花費平均每天約 " + money(b.ref.perDay) + "（可能含機票、住宿）。");
    return L.join("\n");
  };
  P.toText = function (plan) {
    var L = ["我推薦：", "（條件：" + P.conditions(plan.req) + "）"];
    plan.days.forEach(function (d) {
      L.push("", d.label + (d.city ? "｜" + d.city : ""));
      if (d.move) L.push("移動：" + d.move);
      d.sections.forEach(function (s) {
        L.push(s.label + "：" + s.items.map(itemText).join("、"));
        s.items.forEach(function (it) { if (it.snacks && it.snacks.length) L.push("　└ 順便吃（" + it.name + " 旁）：" + it.snacks.map(itemText).join("、")); });
      });
      if (d.legs.length) L.push("交通：" + d.legs.map(function (g) { return g.from + " → " + g.to + " " + g.text; }).join("；"));
    });
    var trips = {}; plan.days.forEach(function (d) { d.trips.forEach(function (t) { trips[t] = 1; }); });
    L.push("", "資料來源：" + Object.keys(trips).join("、") + "（景點與心得來自這些旅行，行程是依地理位置重新組合的）。");
    var bt = P.budgetText(plan); if (bt) L.push(bt);
    if (plan.req.themes.indexOf("leaf") >= 0) L.push("楓葉狀況每年不同，出發前請再確認見頃預報。");
    (plan.warn || []).forEach(function (w) { L.push("（提醒：" + w + "。）"); });
    if (plan.short) L.push("（資料庫裡符合條件的景點不夠，少排了 " + plan.short + " 天。）");
    return L.join("\n");
  };

  // ---------- 4. 單純搜尋 ----------
  function shopPool(req) {      // 目的地、星等、預算、避開…（不含想吃什麼）
    var minStars = starsOf(req), allowed = allowedSet(req);
    if (req.metro && !allowed) { allowed = {}; METRO6.forEach(function (c) { allowed[c] = 1; }); }
    var res = shops().filter(function (r) {
      if ((r.rating || 0) < minStars || overBudget(req, r.cost) || avoidedObj(req, r)) return false;
      if (allowed && !allowed[cityOf(r.lat, r.lng)]) return false;
      if (metroOut(req, r.lat, r.lng)) return false;
      return inDistricts(req, r);      // 行政區
    }).sort(function (a, b) { return (b.rating || 0) - (a.rating || 0); });
    var seenN = {};
    return res.filter(function (r) { var k = r.name.replace(/\s+/g, "").toLowerCase(); if (seenN[k]) return false; seenN[k] = 1; return true; });
  }
  function badNote(r) { return r.totalBad ? "（其中 " + r.totalBad + " 家這道不推，放在最下面）" : ""; }
  P.shopPool = shopPool;      // 「想吃什麼」打字建議的家數用
  P.search = function (req) {
    var allowed = allowedSet(req);
    if (req.metro && !allowed) { allowed = {}; METRO6.forEach(function (c) { allowed[c] = 1; }); }
    // 想吃什麼：每一項裡的詞都要符合；依符合程度、再依星等排；只符合一部分的另外放（food_search.js）
    var rk = window.FoodSearch.rank(shopPool(req), req.keywords, req.foodMode), res = rk.main;
    res.concat(rk.more).forEach(function (r) { r.why = window.FoodSearch.whyText(rk.hits.get(r), 3); });
    var spots = [];
    if (req.themes.length) {
      (window.DIARY.spots || []).forEach(function (s) {
        if (typeof s.lat !== "number" || s.nopin) return;
        if ((allowed && !allowed[cityOf(s.lat, s.lng)]) || avoided(req, s.name) || avoidCity(req, cityOf(s.lat, s.lng)) || avoidAt(req, s.lat, s.lng)) return;
        if (metroOut(req, s.lat, s.lng)) return;
        if (!inDistricts(req, s)) return;
        var txt = s.visits.map(function (v) { return v.lines.join(" "); }).join(" ");
        var ok = (req.themes.indexOf("leaf") >= 0 && LEAF.test(txt)) || (req.themes.indexOf("sakura") >= 0 && /櫻|花見/.test(txt)) || (req.themes.indexOf("night") >= 0 && NIGHT.test(txt)) || (req.themes.indexOf("onsen") >= 0 && /溫泉/.test(txt + s.name));
        if (ok && !TRIVIAL.test(s.name)) spots.push({ s: s, score: spotScore([txt], s.name, req.themes) });
      });
      spots.sort(function (a, b) { return b.score - a.score; });
    }
    // 有賣但那道不推的另外放（bad），不佔推薦名額
    var isBad = function (r) { var h = rk.hits.get(r); return !!h && h.tier === 2; }, ok = res.filter(function (r) { return !isBad(r); }), bad = res.filter(isBad);
    return { req: req, shops: ok.slice(0, 30), bad: bad.slice(0, 30), totalBad: bad.length, more: rk.more.slice(0, 30), spots: spots.slice(0, 20).map(function (x) { return x.s; }), totalShops: res.length };
  };

  // ---------- 表單 ----------
  var PACE = { "悠閒": { am: 1, pm: 1, eve: 1 }, "適中": { am: 2, pm: 2, eve: 2 }, "緊湊": { am: 3, pm: 3, eve: 2 } };
  var _cnt = null;
  function cityCounts() {
    if (_cnt) return _cnt;
    _cnt = {};
    (window.DIARY.spots || []).forEach(function (s) { if (typeof s.lat === "number" && !s.nopin) { var c = cityOf(s.lat, s.lng); if (c) _cnt[c] = (_cnt[c] || 0) + 1; } });
    return _cnt;
  }
  P.cityStats = function () {       // 資料庫裡每個城市有幾個景點（表單的目的地選項，依群組）；數字＝景點數
    var cnt = cityCounts();
    return ENT.filter(function (e) { return !e.isCountry && cnt[e.name] >= 2; }).map(function (e) { return { name: e.name, group: e.group, days: cnt[e.name] }; }).sort(function (a, b) { return b.days - a.days; });
  };
  P.regionStats = function () {
    var cnt = cityCounts();
    return REGIONS.map(function (r) {
      var n = 0, g = {}; ENT.filter(r.test).forEach(function (e) { n += cnt[e.name] || 0; if (!e.isCountry) g[e.group] = (g[e.group] || 0) + (cnt[e.name] || 0) + 0.01; });
      var top = Object.keys(g).sort(function (x, y) { return g[y] - g[x]; })[0] || "";
      return { name: r.name, days: n, group: top };      // group：這一區屬於哪個大範圍（表單第二步的「整區」選項放在哪個國家底下）
    }).filter(function (r) { return r.days >= 8; });
  };
  P.reqFromForm = function (f, today) {
    var note = f.note ? P.parse(f.note, today) : null;
    var cities = [], regions = [];
    (f.cities || []).forEach(function (v) { if (v.charAt(0) === "@") regions.push(v.slice(1)); else cities.push(v); });
    var avoidTxt = String(f.avoid || ""), metro = !!f.metro || /非六都|只[排去要玩]?六都/.test(avoidTxt);
    avoidTxt = avoidTxt.replace(/避開非六都|非六都|只[排去要玩]?六都/g, " ");
    var r = { raw: f.note || "", cities: cities, regions: regions, themes: (f.themes || []).slice(), minStars: f.minStars === -1 ? 0 : (f.minStars > 0 ? f.minStars : null), days: f.days || null, start: null, end: null,
      keywords: (f.likes || []).slice(), foodMode: f.foodMode === "all" ? "all" : "any", people: f.people || 0, who: f.who || "", pace: f.pace || "", budget: f.budget || 0, night: f.night !== false, metro: metro,
      breakfast: !!f.breakfast, late: !!f.late, dessert: f.dessert || (f.tea ? "午餐後" : ""), hotel: "",
      avoid: avoidTxt.split(/[,，、\s]+/).map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean) };
    if (f.start && f.end) {
      var s = new Date(f.start + "T00:00:00"), e = new Date(f.end + "T00:00:00");
      if (e >= s) { r.start = s; r.end = e; r.days = Math.round((e - s) / 864e5) + 1; }
    }
    if (note) {
      note.cities.forEach(function (c) { if (r.cities.indexOf(c) < 0) r.cities.push(c); });
      note.regions.forEach(function (c) { if (r.regions.indexOf(c) < 0) r.regions.push(c); });
      note.themes.forEach(function (t) { if (r.themes.indexOf(t) < 0) r.themes.push(t); });
      note.keywords.forEach(function (k) { if (r.keywords.indexOf(k) < 0) r.keywords.push(k); });
      if (!r.minStars && note.minStars) r.minStars = note.minStars;
      if (!r.start && note.start) { r.start = note.start; r.end = note.end; r.days = note.days; }
      if (!r.days && note.days) r.days = note.days;
      if (note.dessert && !r.dessert) r.dessert = note.dessert;
      if (note.breakfast) r.breakfast = true;
      if (note.late) r.late = true;
      if (note.hotel) r.hotel = note.hotel;
      if (note.metro) r.metro = true;
      if (note.must) r.must = true;
      r.districts = (note.districts || []).slice();
    }
    r.districts = r.districts || [];
    var ra = resolveAvoid(r.avoid);      // 「想避開」填地名（威尼斯）＝整個城市不排；其他字＝名稱關鍵字
    r.avoid = ra.words; r.avoidCities = ra.cities; r.avoidPlaces = ra.places; r.avoidBoxes = ra.boxes;
    if (note) {      // 補充說明裡寫的「不要洛杉磯」
      (note.avoid || []).forEach(function (w) { if (r.avoid.indexOf(w) < 0) r.avoid.push(w); });
      (note.avoidBoxes || []).forEach(function (b) { r.avoidBoxes.push(b); });
      Object.keys(note.avoidCities || {}).forEach(function (c) { r.avoidCities[c] = 1; });
      (note.avoidPlaces || []).forEach(function (p) { if (r.avoidPlaces.indexOf(p) < 0) r.avoidPlaces.push(p); });
    }
    dropAvoided(r);
    if (f.hotel && String(f.hotel).trim()) { var fh = hotelSet(f.hotel); r.hotel = fh.label || String(f.hotel).trim(); }      // 表單填的飯店（資料庫沒有也保留，P.plan 會提醒）
    r.regions = r.regions.filter(function (rg) { var mem = regionMembers(rg); return !r.cities.some(function (c) { return mem.indexOf(c) >= 0; }); });
    narrowRegions(r);
    if (r.regions.indexOf("六都") >= 0) r.metro = true;      // 第二步「台灣」的整區選項「六都」＝以前的「只排六都」勾選（用行政區邊界判斷）
    r.prefLv = {}; Object.keys(f.prefLv || {}).forEach(function (k) { var l = +f.prefLv[k]; if (PREF_TY[k] && l >= 0 && l <= 5 && l !== 3) r.prefLv[k] = Math.round(l); });
    r.prefs = {}; var fp = f.prefs || {}; Object.keys(fp).forEach(function (k) { if (fp[k]) r.prefs[k] = fp[k]; });      // 表單的偏好（多一點 1／少一點 -1）優先，備註裡寫的補上
    if (note && note.prefs) Object.keys(note.prefs).forEach(function (k) { if (r.prefs[k] == null) r.prefs[k] = note.prefs[k]; });
    if (!r.pace && note && note.pace) r.pace = note.pace;
    if (!r.pace && (f.who === "長輩" || f.who === "親子")) r.pace = "悠閒";
    if (f.who === "親子" && r.themes.indexOf("family") < 0) r.themes.push("family");
    r.caps = Object.assign({}, PACE[r.pace || "適中"]);
    if (note && note.capsSet) r.caps = note.caps;
    r.intent = "plan";
    return r;
  };
  P.runForm = function (f, today) {
    var req = P.reqFromForm(f, today);
    if (!req.days) return { intent: "need", text: "請填日期，或至少填天數。" };
    var plan = P.plan(req);
    return { intent: "plan", plan: plan, text: P.toText(plan) };
  };
  P.searchSpots = function (req, max) {      // 景點推薦助手（2026-12-04）：用排行程同一套景點池與分數（主題、拉桿、季節、避開），依分數排
    var allowed = allowedSet(req);
    if (req.metro && !allowed) { allowed = {}; METRO6.forEach(function (c) { allowed[c] = 1; }); }
    var pool = buildPool(req, allowed).filter(function (s) { return !TRIVIAL.test(s.name) && !metroOut(req, s.lat, s.lng) && inDistricts(req, s); });
    if (req.keywords.length) pool = pool.filter(function (s) { var t = window.FoodSearch.key(s.name + " " + s.lines.join(" ")); return req.keywords.some(function (k) { return window.FoodSearch.parse(k).toks.every(function (w) { return w.alts.some(function (a) { return t.indexOf(a) >= 0; }); }); }); });
    pool.sort(function (a, b) { return b.value - a.value; });
    return pool.slice(0, max || 40).map(function (s) {
      var tags = []; Object.keys(s.ty || {}).forEach(function (t) { if (s.ty[t] && TYPE_LABEL[t]) tags.push(TYPE_LABEL[t]); });
      return { id: s.key, name: s.name, lat: s.lat, lng: s.lng, city: s.city, icon: s.icon, tags: tags, trips: s.trips, unvisited: s.unvisited, why: (s.lines.join(" ").replace(/\s+/g, " ").trim()).slice(0, 70) };
    });
  };
  function condOnly(req, drop) { return P.conditions(req).split("｜").filter(function (x) { return !drop.test(x); }).join("｜"); }      // 推薦助手只列用得到的條件
  P.searchSpotsForm = function (f, today) {
    f = Object.assign({}, f, { days: 0, people: 0, likes: [], who: "", pace: "", night: true, breakfast: false, late: false, dessert: "", hotel: "", minStars: 0, budget: 0 });      // 其他分頁才有的欄位不影響景點
    var req = P.reqFromForm(f, today), r = P.searchSpots(req);
    return { intent: "spots", req: req, spots: r, text: "找到 " + r.length + " 個景點。（" + condOnly(req, /^(\d+ 天|\d+ 人|餐廳|想吃|預算|每人|要排|住：)/) + "）" };
  };
  P.searchShopsForm = function (f, today) {
    f = Object.assign({}, f, { days: 0, people: 0, start: "", end: "", themes: [], prefLv: {}, who: "", pace: "", night: true, breakfast: false, late: false, dessert: "", hotel: "" });
    var req = P.reqFromForm(f, today), r = P.search(req);
    return { intent: "shops", req: req, shops: r.shops, bad: r.bad, more: r.more, total: r.totalShops, text: "找到 " + r.totalShops + " 家餐廳" + badNote(r) + (r.totalShops - r.totalBad > r.shops.length ? (req.keywords.length ? "，列出最符合的 " : "，列出評分最高的 ") + r.shops.length + " 家" : "") + "。（" + condOnly(req, /^(\d+ 天|\d+ 人|主題|偏好|要排|住：|節奏|不排夜間)/) + "）" };
  };
  P.searchForm = function (f, today) { var req = P.reqFromForm(f, today); var r = P.search(req); return { intent: "search", results: r, text: "找到 " + r.totalShops + " 家餐廳" + badNote(r) + "、" + r.spots.length + " 個景點。（" + P.conditions(req) + "）" }; };
  P.run = function (q, today) {
    var req = P.parse(q, today);
    if (req.intent === "plan") { var plan = P.plan(req); return { intent: "plan", plan: plan, text: P.toText(plan) }; }
    var r = P.search(req);
    return { intent: "search", results: r, text: "找到 " + r.totalShops + " 家餐廳" + badNote(r) + "、" + r.spots.length + " 個景點。（" + P.conditions(req) + "）" };
  };
  P._metroOf = metroOf; P._cityOf = cityOf; P._sunrise = sunriseMin; P.sunText = sunText;
  P._isDessert = function (r) { return isDessert(r); };
  P._mealKind = function (r) { return mealKind(r); }; P._dishCount = dishCount;
  P._regionMembers = regionMembers; P._bestPath = bestPath;
  P._ruleKind = ruleKind; P._fitSlot = fitSlot; P.MEAL_KINDS = MEAL_KINDS; P._mealOverride = mealOverride;
  P._shops = shops; P.winText = winText; P.PREF_LABEL = PREF_LABEL; P._districtOf = districtOf;
})();
