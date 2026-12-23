/* 待辦：id 用來記住勾選狀態，改文字或順序都不會跑掉；新增項目給一個新的 id */
/* 購物清單：n 名稱、g:1 伴手禮（沒填＝自己想買的）、d 說明、buy 在哪買（行程裡順路的那一站）、u 官方商品頁、img:1 有商品照（images/shop/{id}.jpg 縮圖、{id}-l.jpg 大圖，取自官網）；id 不要改，打勾紀錄靠它 */
var GIFTS=[
  {id:"caramel-crown",g:1,img:1,u:"https://www.caramelcrown.jp/",n:"THE CARAMEL CROWN",d:"招牌 THE バターキャラメルサンド，2025 年在阪急梅田開的焦糖甜點專賣店",buy:"12/31 阪急梅田本店 B1（跟 Sugar Butter Tree 同一層），平常 10:00–20:00"},
  {id:"sugar-butter-tree",g:1,img:1,u:"https://www.sugarbuttertree.jp/",n:"Sugar Butter Tree",d:"招牌シュガーバターサンドの木，酥脆穀物餅乾夾白巧克力",buy:"12/31 阪急うめだ店（阪急梅田本店 B1），平常 10:00–20:00；行程已排 16:00"},
  {id:"grand-calbee",g:1,img:1,u:"https://www.calbee.co.jp/grandcalbee/",n:"Grand Calbee",d:"Calbee 的高級洋芋片品牌，厚切洋芋片，主要在阪急梅田本店才買得到",buy:"12/31 阪急梅田本店 B1，平常 10:00–20:00；行程已排 15:45"},
  {id:"baton-dor",g:1,img:1,u:"https://www.glico.com/jp/batondor/",n:"BATON d'OR（必買）",d:"固力果的高級 Pocky「金色權杖」，只在關西幾家百貨和博多阪急有店、沒有網購",buy:"12/31 阪急梅田本店 B1，平常 10:00–20:00；行程已排 16:00，跟 Sugar Butter Tree 一起買"},
  {id:"kaldi-choco-creams",g:1,img:1,u:"https://www.kaldi.co.jp/ec/pro/disp/1/5425001304103",n:"KALDI 比利時巧克力奶油球（香草）",d:"Belgian Chocolate Creams Vanilla：巧克力殼包香草奶油、外面裹糖粉，比利時製，100 g 約 645 日圓；去年賣到缺貨，今年冬天再販，可能買不到",buy:"12/31 LUCUA 1100（ルクア イーレ）2F 的 KALDI，逛 LUCUA 時順便買；另一間在茶屋町 NU茶屋町プラス 2F"},
  {id:"3coins-dog-hood",u:"https://www.palcloset.jp/3coins/",n:"3COINS 狗狗頭套盲包",d:"3COINS 的隨機款（盲包）狗狗頭套；款式和有沒有貨要到店看",buy:"12/31 逛 LUCUA 時，3COINS（OOOPS! 寫 B1、+plus 寫 8F，看現場樓層指南）"},
  {id:"matcha-yamamasa",u:"https://yamamasa-koyamaen.com/blogs/news/%E5%B9%B4%E6%9C%AB%E5%B9%B4%E5%A7%8B%E3%81%AE%E9%85%8D%E9%80%81%E3%81%AB%E3%81%A4%E3%81%84%E3%81%A6",n:"山政小山園 抹茶：小倉山、さみどり、先陣の昔",d:"先陣の昔今年品質特別好，大推；三款都是山政小山園的薄茶等級",buy:"宇治小倉的山政小山園本社門市（宇治市小倉町久保 96，從丸久小山園本店走路約 15 分）：平日 9:00–11:45、13:00–16:45，週六日休，只收現金、每款有限購，店內不能拍照。官方網路商店公告公司 12/27–1/3 冬季休業、1/4 起恢復，1/4（週一）門市應該有開；行程已排 1/4 8:45，新年第一天可能要排隊。網路商店不寄飯店，只能現場買"},
  {id:"matcha-yugen",u:"https://www.yugen-kyoto.com/",n:"YUGEN 宇治抹茶 #0",d:"便宜大碗，拿鐵用的日常抹茶粉",buy:"不在宇治：京都御所附近的 YUGEN 門市（京都市中京區亀屋町 146），11:00–18:00、週四休。去年過年 12/31–1/2 休、1/3 照常營業，今年還沒公告，1/2 在京都那天可能剛好休"},
  {id:"matcha-shuhari",u:"https://shuharikyoto.co.jp/",n:"SHUHARI KYOTO 抹茶",d:"和束町單一產地、單一品種的抹茶",buy:"不在宇治，茶屋在京都西陣（上京區東西俵屋町 144）。官方公告今年營業到 12/21、明年 1/7 才開，旅行期間門市買不到"},
  {id:"matcha-hoshino",u:"https://www.hoshitea.com/",n:"星野製茶園 抹茶：八女の華、池の白",d:"福岡八女的抹茶；八女の華是入門款、適合拿鐵，池の白是進階薄茶",buy:"門市在福岡八女（官方公告 12/31 營業、1/1 休、1/2 起照常），關西沒找到賣場；官方網購不寄飯店"}
];

var TODOS=[
  {id:"menhika-newyear",cat:"check",due:"2026-12-29",t:"12/29 前後上 IG 看麺に光を 別邸的過年公告（1/3 午餐）",when:"店家每週貼下週菜單和公休，過年的預計 12/29 前後貼；1/3 休的話改去心齋橋的本店「麺に光を」",href:"https://www.instagram.com/ramen_menhika02/",hl:"Instagram"},
  {id:"motomura-1231",cat:"book",due:"2026-12-28",t:"TableCheck 訂牛かつもと村 梅田エスト店 12/31 11:45（2 位）",when:"除夕中午人多，先訂好；網路訂位要填姓名電話，要自己操作",href:"https://www.tablecheck.com/ja/gyukatsu-motomura-umedaest/reserve/message",hl:"TableCheck"},
  {id:"gorichan-story",cat:"check",due:"2027-01-02",t:"1/2 晚上看ごりちゃん本店 IG 限時動態，確認 1/3 早上幾點開",when:"難波店公告 1/2、1/3 只開 9:00–15:00 外帶；本店 7:15 沒開的話，改 1/3 13:40 去難波店外帶。1/3 晚上再看一次，確認 1/4 早上 7:00 本店內用",href:"https://www.instagram.com/onigiri_gorichan_nakazaki/",hl:"Instagram"},
  {id:"nm-resale",cat:"ticket",t:"任天堂博物館：抽籤沒中，等官網釋出的票",when:"參觀日前約兩個月起常上官網看，一釋出幾分鐘就被搶光；拿到票就把 1/4 下午排回去",href:"https://museum-tickets.nintendo.com/en/calendar",hl:"官方網站"},
  {id:"usj",cat:"ticket",t:"環球影城 12/30 門票＋快速通關（已買快速通關）",when:"快速通關：任天堂世界保證入場 9:00–10:00、瑪利歐賽車 9:00–9:30、咚奇剛的瘋狂礦車 9:30–10:00、大白鯊、飛天翼龍。門票如果還沒買也要買好",links:[{href:"https://www.kkday.com/zh-tw/product/18618-universal-studios-japan-express-pass-osaka",hl:"KKday"},{href:"https://www.klook.com/zh-TW/activity/3407-universal-studios-japan-express-pass-osaka/",hl:"Klook"},{href:"https://www.usj.co.jp/web/zh/tw/tickets/lineup/expresspass",hl:"官方網站"}]},
  {id:"mokphoto",cat:"book",t:"MOK PHOTO 1/3 16:00 已預約（心齋橋自拍照相館），有變動用 LINE 找店家",href:"https://line.me/R/ti/p/@396ykpce",hl:"LINE"},
  {id:"katsuoji",cat:"check",due:"2026-12-15",t:"查勝尾寺 1/1 開放時間和元旦臨時巴士",when:"12 月中",href:"https://katsuo-ji-temple.or.jp/",hl:"官方網站"},
  {id:"teamlab",cat:"book",t:"teamLab Biovortex Kyoto（數位藝術美術館）1/2 下午的時段預約（14:45 左右）"},
  {id:"fujitate",cat:"check",t:"確認 Fujitate 1/2 有沒有開（不訂位，直接去吃午餐）",when:"出發前看 IG，或打 075-744-0199",href:"https://www.instagram.com/fujitate_erika/",hl:"IG"},
  {id:"dinner-0102",cat:"book",t:"1/2 晚餐（四條・先斗町）店家選好後就訂位",when:"候選在備選「1/2 晚餐備選」；過年熱門店要早訂"},
  {id:"ukb-t2",cat:"check",t:"查神戶機場第 2 航廈的位置"},
  {id:"icoca",cat:"prep",due:"2026-12-28",t:"兩支 iPhone 加入 ICOCA 並儲值"},
  {id:"countdown",cat:"check",due:"2026-12-15",t:"選大阪跨年地點，確認除夕當晚的開放時間和回飯店的交通",when:"12 月中"},
  {id:"recheck",cat:"check",due:"2026-12-15",t:"再查一次標「需確認」的店家年末年始公告",when:"11 月底到 12 月中"},
  {id:"gmaps",cat:"prep",t:"行程定案後補上每天的 Google Maps 路線"},
  {id:"life",cat:"check",due:"2026-12-15",t:"確認 Life 超市、阪急梅田 B1 的年末年始營業時間",when:"12 月中"},
  {id:"first-train",cat:"check",due:"2026-12-28",t:"查 1/2 JR 大阪 → 京都的首班車時刻",when:"出發前"},
  {id:"holiday-unknown",cat:"check",due:"2026-12-15",t:"查 HARBS 三宮店（12/29）、よーじや祇園本店（1/2）、Fujitate（1/2）、錦市場（1/2）、RIKI（12/29）、ごりちゃん中崎町本店（1/3）、治一郎、芋屋金次郎 GRAND FRONT 大阪店（12/31 幾點關）、桐麺梅田店（1/4）的年末年始營業",when:"12 月中；網路上還查不到"}
];
