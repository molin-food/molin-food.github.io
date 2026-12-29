/* 主站角色設定：小墨（原創角色，墨滴＋兩棵樹）。
   角色的名字、圖檔、台詞都在這裡；動作與走路的程式在 mascot.js。要換角色只要換這個檔。
   stickers：代號 → [圖檔, 寶物名稱, 台詞]；hints：圖鑑裡還沒拿到時的提示（順序＝圖鑑順序，沒寫在這裡的只當表情用）。 */
window.MASCOT = {
  name: "小墨",
  icon: "🖋️",
  dir: "assets/xiaomo/",
  turn: "assets/xiaomo/turn/xiaomo_",      // 八方向圖：＋front／front_right…＋.webp
  shop: "xiaomo/",                         // 小店頁（泡泡裡的入口；不寫就不顯示）
  faces: true,                             // 右下角直接換表情圖（false＝只用正面／背面）
  css: "#mascot .mm-img,.mm-walker .mm-in img{filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff) drop-shadow(0 2px 2px rgba(0,0,0,.28))}",
  stickers: {
    front:     ["01_front.webp",     "出發小墨",     "筆沾好墨了，出發！"],
    lying:     ["02_lying.webp",     "融化小墨",     "太放鬆了…整滴融化成一灘～"],
    safari:    ["03_safari.webp",    "草原小墨",     "望遠鏡準備好，去看大草原！"],
    desert:    ["04_desert.webp",    "口渴小墨",     "好乾…我的墨快曬乾了，記得多喝水！"],
    xmas:      ["05_xmas.webp",      "聖誕樹小墨",   "聖誕快樂！頭上的樹也點燈囉～"],
    bad:       ["06_bad.webp",       "踩雷小墨",     "這家跟我不太合拍…參考看看就好"],
    draw:      ["07_draw.webp",      "抽籤小墨",     "搖一搖，抽——！"],
    europe:    ["08_europe.webp",    "歐洲散步小墨", "夾著長棍麵包，逛歐洲老城去！"],
    japan:     ["09_japan.webp",     "楓葉小墨",     "樹都變紅了，配一串糰子剛剛好～"],
    winter:    ["10_winter.webp",    "積雪小墨",     "頭上積雪了，先喝杯熱的！"],
    notbad:    ["11_notbad.webp",    "蓋章小墨",     "水準在線，蓋章認可！"],
    verygood:  ["12_verygood.webp",  "吃光光小墨",   "一滴不剩！吃完很滿意！"],
    excellent: ["13_excellent.webp", "開花小墨",     "好吃到頭上開花！一定要再回訪！"],
    mountain:  ["14_mountain.webp",  "登頂小墨",     "登頂！這片風景值得寫滿一整頁！"],
    peek:      ["15_peek.webp",      "蒸籠小墨",     "蒸籠冒煙了，我先偷看一眼…"],
    boss:      ["16_boss.webp",      "墨鏡小墨",     "戴上墨鏡，漢堡大口咬！"],
    repair:    ["17_repair.webp",    "施工小墨",     "畫路線中…馬上就好！"],
    back:      ["18_back.webp",      "掰掰小墨",     "我先去休息囉，想我再按右下角的 🖋️"],
    sleep:     ["19_sleep.webp",     "晚安小墨",     "夜深了…墨也要乾一乾，晚安"],
    empty:     ["20_empty.webp",     "找不到小墨",   "咦？紙上一片空白…"],
    treasure:  ["21_treasure.webp",  "寶箱小墨",     "撿到一個寶箱！"],
    eating:    ["22_eating.webp",    "吃麵小墨",     "先讓我吃完這口…"],
    surprised: ["23_surprised.webp", "嚇一跳小墨",   "哇！"],
    cry:       ["24_cry.webp",       "哭哭小墨",     "這家已經歇業了…只剩日記裡的味道"]
  },
  hints: {
    front: "第一次和小墨在地圖上走到目的地", verygood: "走到一家 4.5★ 以上的店", excellent: "走到三家不同的 4.5★ 以上的店",
    notbad: "走到一家 3.5～4.4★ 的店", bad: "走日記路線時，踩到一家不到 3.5★ 的雷", draw: "抽三次「今天吃什麼」",
    japan: "跟小墨走完一天日本行程", europe: "跟小墨走完一天歐洲行程", safari: "跟小墨走完一天非洲行程", boss: "跟小墨走完一天美國或加拿大行程",
    lying: "跟小墨走完一天韓國、港星泰或馬爾地夫行程", peek: "跟小墨走完一天台灣行程", mountain: "跟小墨走完一天山區行程",
    winter: "跟小墨走完一天 1 月或 2 月的行程", xmas: "12 月的旅行裡，或是聖誕節前後來逛逛", desert: "國外旅遊裡有一份沙漠國家的景點清單",
    repair: "請搜尋助手排一份行程", back: "把小墨收起來，再叫回來", sleep: "夜深人靜的時候再來", empty: "有時候，什麼都找不到也是一種收穫", treasure: "多點小墨幾下，聽聽彩蛋推薦"
  },
  loading: "旅遊日記翻頁中，馬上就好！",
  empty: "咦？紙上一片空白…換個關鍵字或篩選試試？",
  done: "全部收集完成！你是小墨最好的旅伴。"
};
