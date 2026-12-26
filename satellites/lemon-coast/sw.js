// sw.js: keeps this build of the game in the browser, so the next visit opens from the kept copy, also with no network.
// The page itself is always asked of the site first, so a new build is seen on the next visit. Every other file carries
// its own fingerprint in its address: a file that did not change is taken over from the old store, not fetched again.
var CACHE = 'lemon-coast-50cd74f3db';
var PREFIX = 'lemon-coast-';
var FILES = [
  './index.html',
  './game.js?v=a4233d1f08',
  './assets/world.json?v=e566168ba6',
  './assets/up-coast.json?v=9c4874491d',
  './assets/racers.json?v=d750069378',
  './assets/sfx.wav?v=336d3c2fce',
  './assets/sfx.json?v=da0b0b031a',
  './assets/music.mp3?v=306ac228e9',
  './assets/night.wav?v=e2a500f216',
  './assets/card-coast.jpg?v=eeb2171112',
  './assets/card-garden.jpg?v=f3b74b14b0',
  './assets/card-reef.jpg?v=18dc98eb19',
  './vendor/lilita-one.woff2',
  './privacy.html',
  './licences.txt',
  './manifest.webmanifest',
  './icon.svg',
  './icon-180.png',
  './icon-512.png'
];
// Served by the site but not fetched at install: a track's own file is kept the first time that track is raced.
// If an older store already holds one, it is carried over, so a track raced before still opens with no network.
var TRACKS = [
  './assets/garden.json?v=00b1a551bf',
  './assets/up-garden.json?v=7a2f6b9e2c',
  './assets/reef.json?v=9fbcb758ea',
  './assets/up-reef.json?v=b456eb05b7'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (cache) {
    return Promise.all(FILES.map(function (f) {
      var url = new URL(f, self.registration.scope).href, named = f.indexOf('?v=') > 0;
      return (named ? caches.match(url) : Promise.resolve(null)).then(function (kept) {
        return kept || fetch(new Request(url, named ? {} : { cache: 'no-cache' }));
      }).then(function (res) {
        if (!res.ok) throw new Error(f + ': ' + res.status);
        return cache.put(url, res);
      });
    }));
  }).then(function () {
    return caches.open(CACHE).then(function (cache) {
      return Promise.all(TRACKS.map(function (f) {
        var url = new URL(f, self.registration.scope).href;
        return caches.match(url).then(function (kept) { return kept ? cache.put(url, kept) : null; });
      }));
    }).catch(function () {});
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.filter(function (n) { return n.indexOf(PREFIX) === 0 && n !== CACHE; })
      .map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url), scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || url.pathname.indexOf(scope.pathname) !== 0) return;
  var rest = url.pathname.slice(scope.pathname.length);
  if (rest === 'sw.js') return;
  if (req.mode === 'navigate') {
    var page = new URL('./' + (rest || 'index.html'), scope).href;
    e.respondWith(fetch(req).catch(function () { return caches.match(page).then(function (hit) { return hit || Response.error(); }); }));
    return;
  }
  // the second track is kept the first time it is raced, not before
  e.respondWith(caches.match(url.href).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      if (res.ok && url.search.indexOf('?v=') === 0) { var copy = res.clone(); e.waitUntil(caches.open(CACHE).then(function (cache) { return cache.put(url.href, copy); })); }
      return res;
    });
  }));
});
