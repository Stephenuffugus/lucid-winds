// The phone build's service worker. Two caches:
//  - the engine (four files, byte for byte the same in every build of engine 4.7.2): cache first,
//    kept across updates, so an update downloads only the page, this file and the game's data;
//  - this build (page, game data, privacy page, manifest, icon): network first, so a new build shows
//    at once; the copy is used when there is no connection.
var SHELL_VERSION = 'dog-dev-0.1.0-11ba92ff9b';
var ENGINE_CACHE = 'dog-dev-engine-4.7.2-ac7b1e67';
var ENGINE_FILES = ['./index.wasm', './index.js', './index.audio.worklet.js', './index.audio.position.worklet.js'];
var SHELL_FILES = ['./', './index.pck', './privacy.html', './manifest.webmanifest', './icon.svg'];
// music/ (the owner's songs, when there are any) is in neither list: fetched from the host when played.

function base(u) { var p = new URL(u, self.location.href).pathname; return p.slice(p.lastIndexOf('/') + 1); }
var ENGINE_NAMES = ENGINE_FILES.map(base);
var SHELL_NAMES = SHELL_FILES.map(base).concat(['index.html']);

self.addEventListener('install', function (e) {
  e.waitUntil(Promise.all([
    caches.open(SHELL_VERSION).then(function (c) {
      return c.addAll(SHELL_FILES.map(function (f) { return new Request(f, { cache: 'no-cache' }); }));
    }),
    caches.open(ENGINE_CACHE).then(function (c) {
      return Promise.all(ENGINE_FILES.map(function (f) {
        return c.match(f).then(function (hit) { return hit || c.add(new Request(f, { cache: 'no-cache' })); });
      }));
    })
  ]).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) {
      if (k.indexOf('dog-dev-') === 0 && k !== SHELL_VERSION && k !== ENGINE_CACHE) return caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  var name = base(url.href);
  if (ENGINE_NAMES.indexOf(name) >= 0) {
    e.respondWith(caches.open(ENGINE_CACHE).then(function (c) {
      return c.match(req, { ignoreSearch: true }).then(function (hit) {
        return hit || fetch(req).then(function (r) { if (r.ok) c.put(req, r.clone()); return r; });
      });
    }));
    return;
  }
  if (req.mode === 'navigate' || SHELL_NAMES.indexOf(name) >= 0) {
    // no-cache: ask the host every time (a 304 costs nothing), so a new page never meets old data
    // that the browser kept (this host gives .pck no cache rule of its own).
    var ask = req.mode === 'navigate' ? req : new Request(req, { cache: 'no-cache' });
    e.respondWith(fetch(ask).then(function (r) {
      if (r.ok && req.mode !== 'navigate') {
        var copy = r.clone();
        caches.open(SHELL_VERSION).then(function (c) { c.put(req, copy); });
      }
      return r;
    }).catch(function () {
      return caches.open(SHELL_VERSION).then(function (c) {
        return c.match(req, { ignoreSearch: true }).then(function (hit) { return hit || c.match('./'); });
      });
    }));
  }
});
