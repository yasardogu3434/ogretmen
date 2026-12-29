// Önce ağ, olmazsa önbellek: internet varken her zaman en yeni arayüz gelir; yokken son görülen açılır.
// Okuma ucuna (başka adres) hiç dokunmaz, onun önbelleği uygulama içinde 12 saat kuralıyla yönetilir.
var AD = 'ogretmen-kabuk-v19a';
var DOSYALAR = ['./', 'index.html', 'app.css', 'app.js', 'erisim.js', 'acilis.js', 'config.js', 'kilavuz.js', 'kilavuz.html', 'manifest.webmanifest', 'kazanim/index.json', 'ikon/logo.png', 'ikon/ikon-192.png',
  'fonts/baloo-latin.woff2', 'fonts/baloo-latin-ext.woff2'];
var YAVAS = 0; // ağ takıldıysa sonraki 20 sn dosyalar beklemeden kopyadan gelir
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(AD).then(function (c) { return Promise.all(DOSYALAR.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () {}); })); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== AD; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  var kopyadan = function () { return caches.match(r, { ignoreSearch: true }).then(function (m) { return m || (r.mode === 'navigate' ? caches.match('index.html') : undefined); }); };
  e.respondWith(new Promise(function (coz) {
    var bitti = false; function ver(x) { if (!bitti && x) { bitti = true; coz(x); } }
    fetch(r, { cache: 'no-cache' }).then(function (res) {
      if (bitti) return; // geç geldi: ekrandaki kopyayla karışmasın diye önbelleğe de yazılmaz
      if (res && res.ok) { var kopya = res.clone(); caches.open(AD).then(function (c) { c.put(r, kopya); }); }
      ver(res);
    }, function () { kopyadan().then(function (m) { return m || caches.match('index.html'); }).then(function (m) { ver(m || Response.error()); }); });
    setTimeout(function () { if (!bitti) kopyadan().then(function (m) { if (m && !bitti) { YAVAS = Date.now(); ver(m); } }); }, Date.now() - YAVAS < 20000 ? 150 : 3500);
  }));
});
