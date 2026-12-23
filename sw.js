/* 離線快取：第一次打開就把整個網站存起來，之後沒網路也能看。
   網頁、CSS、JS 先抓網路的新版（略過瀏覽器的 HTTP 快取，3 秒沒回應就用快取）；字型、圖示直接用快取，背景再更新。
   新增檔案時記得加進 FILES。 */
var CACHE = "jp8day-v15";
var FILES = [
  "./", "index.html", "prep.html", "css/style.css",
  "js/icons.js", "js/art.js", "js/main.js",
  "js/data/days.js", "js/data/todos.js", "js/data/plans.js", "js/data/spots.js", "js/data/foods.js", "js/data/ll.js", "js/data/photos.js",
  "fonts/huninn-subset.woff2", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
  "images/shop/baton-dor-l.jpg", "images/shop/baton-dor.jpg", "images/shop/caramel-crown-l.jpg", "images/shop/caramel-crown.jpg", "images/shop/grand-calbee-l.jpg", "images/shop/grand-calbee.jpg", "images/shop/kaldi-choco-creams-l.jpg", "images/shop/kaldi-choco-creams.jpg", "images/shop/sugar-butter-tree-l.jpg", "images/shop/sugar-butter-tree.jpg",
  "images/stops/air-arrive.svg", "images/stops/air-checkin.svg", "images/stops/air-takeoff.svg", "images/stops/byodoin.jpg", "images/stops/comme-chinois.jpg", "images/stops/daruma.jpg", "images/stops/direct-coffee.jpg", "images/stops/donki.jpg", "images/stops/donq.jpg", "images/stops/dotonbori.jpg", "images/stops/fujitate.jpg", "images/stops/fushimi-inari.jpg", "images/stops/gion.jpg", "images/stops/gorichan.jpg", "images/stops/grand-calbee.jpg", "images/stops/green.jpg", "images/stops/hanshin.jpg", "images/stops/harbs.jpg", "images/stops/hoho.jpg", "images/stops/hozenji.jpg", "images/stops/ikuta.jpg", "images/stops/imokin.jpg", "images/stops/jiichiro.jpg", "images/stops/kamo.jpg", "images/stops/katsuoji.jpg", "images/stops/kirimen.jpg", "images/stops/kiyomizu.jpg", "images/stops/kuromon.jpg", "images/stops/life-1231.svg", "images/stops/sukiya-wagyu.jpg","images/stops/gion-duck.jpg","images/stops/mc-gracoro.jpg","images/stops/motomura.jpg","images/stops/lilo.jpg", "images/stops/loft.jpg", "images/stops/lucua.jpg", "images/stops/menhika.jpg", "images/stops/mokphoto.jpg", "images/stops/nakatanidou.jpg", "images/stops/nara.jpg", "images/stops/night-0101.svg", "images/stops/night-0102.svg", "images/stops/night-0103.svg", "images/stops/night-0104.svg", "images/stops/night-1229.svg", "images/stops/night-1230.svg", "images/stops/night-1231.svg", "images/stops/nintendo-osaka.jpg", "images/stops/nishiki.jpg", "images/stops/orange-street.jpg", "images/stops/pontocho.jpg", "images/stops/rex-hair.jpg", "images/stops/shichimiya.jpg", "images/stops/shinsaibashi.jpg", "images/stops/skybldg.jpg", "images/stops/sugar-butter-tree.jpg", "images/stops/teamlab.jpg", "images/stops/tenjinbashi.jpg", "images/stops/tenma.jpg", "images/stops/tsutenkaku.jpg", "images/stops/tsuyu.jpg", "images/stops/uji-jinja.jpg", "images/stops/ult.jpg", "images/stops/usj-amity.jpg", "images/stops/usj-frieren.jpg", "images/stops/usj-hollywood.jpg", "images/stops/usj-hp.jpg", "images/stops/usj-jaws.jpg", "images/stops/usj-minion.jpg", "images/stops/usj-snw-logo.jpg", "images/stops/usj-snw.jpg", "images/stops/usj-yoshi.jpg", "images/stops/usj.jpg", "images/stops/wakimoto.jpg", "images/stops/wassia.jpg", "images/stops/yamakazu.jpg", "images/stops/yamamasa.jpg", "images/stops/yasaka.jpg", "images/stops/yojiya.jpg"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function fromNetwork(req, fresh) {
  /* fresh：每次都跟伺服器確認有沒有新版，不用瀏覽器 HTTP 快取裡的舊檔（GitHub Pages 會快取 10 分鐘） */
  return fetch(fresh ? new Request(req.url, { cache: "no-cache", credentials: "same-origin" }) : req).then(function (res) {
    /* 存快取時拿掉 ?r= 這類參數，同一頁只存一份 */
    var key = new URL(req.url); key.search = ""; key.hash = "";
    /* 網址被轉址（例如少了結尾的 /）時，讓瀏覽器自己跳過去，不能直接回傳轉址後的內容 */
    if (fresh && res.redirected) return Response.redirect(res.url, 302);
    if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(key.href, copy); }); }
    return res;
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  var cacheFirst = /\.(woff2|png)$/.test(new URL(req.url).pathname);
  if (cacheFirst) {
    e.respondWith(caches.match(req).then(function (hit) {
      var net = fromNetwork(req).catch(function () { return hit; });
      return hit || net;
    }));
    return;
  }
  e.respondWith(new Promise(function (resolve) {
    var done = false;
    var timer = setTimeout(function () {
      caches.match(req, { ignoreSearch: true }).then(function (hit) { if (hit && !done) { done = true; resolve(hit); } });
    }, 3000);
    fromNetwork(req, true).then(function (res) {
      clearTimeout(timer); if (!done) { done = true; resolve(res); }
    }).catch(function () {
      clearTimeout(timer);
      caches.match(req, { ignoreSearch: true }).then(function (hit) {
        if (!done) { done = true; resolve(hit || caches.match("index.html")); }
      });
    });
  }));
});
