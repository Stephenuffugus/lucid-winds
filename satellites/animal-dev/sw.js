// sw.js: keeps this build of the game in the browser, so the next visit opens from the kept copy, also with no network.
// Two stores: the build's own files (named by the build: a new build replaces the old) and the engine's files (named by
// the engine's bytes, so a new build of the same engine does not fetch 40 MB again). It asks nothing of any other address.
var CACHE = 'animal-dev-59d99c3-deebf97110';
var ENGINE_CACHE = 'animal-dev-engine-4.7.2-f1d3d574';
var BUILD_FILES = ['./index.html', './index.pck', './privacy.html', './manifest.webmanifest', './icon.svg', './icon-180.png', './icon-512.png', './cover.jpg'];
var ENGINE_FILES = ['./index.js', './index.wasm', './index.audio.worklet.js', './index.audio.position.worklet.js'];
var PREFIX = 'animal-dev-';

function keepAll(name, files, skipKept) {
  return caches.open(name).then(function (cache) {
    return Promise.all(files.map(function (f) {
      var url = new URL(f, self.registration.scope).href;
      return (skipKept ? cache.match(url) : Promise.resolve(null)).then(function (kept) {
        if (kept) return null;
        // 'no-cache': asked again of the site (a copy the browser already holds comes back as "not changed", not 40 MB again)
        return fetch(new Request(url, { cache: 'no-cache' })).then(function (res) {
          if (!res.ok) throw new Error(f + ': ' + res.status);
          return cache.put(url, res);
        });
      });
    }));
  });
}

self.addEventListener('install', function (e) {
  e.waitUntil(keepAll(ENGINE_CACHE, ENGINE_FILES, true).then(function () {
    return keepAll(CACHE, BUILD_FILES, false);
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.filter(function (n) {
      return n.indexOf(PREFIX) === 0 && n !== CACHE && n !== ENGINE_CACHE;
    }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  var scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || url.pathname.indexOf(scope.pathname) !== 0) return;
  var rest = url.pathname.slice(scope.pathname.length);
  if (rest === '' || rest === 'index.html') rest = 'index.html';
  else if (rest === 'sw.js') return;
  var key = new URL('./' + rest, scope).href;
  e.respondWith(caches.open(CACHE).then(function (c) { return c.match(key); }).then(function (hit) {
    return hit || caches.open(ENGINE_CACHE).then(function (c) { return c.match(key); });
  }).then(function (hit) { return hit || fetch(req); }));
});
