// The phone build's service worker (web/sw.js in the game's source; release-web.sh fills in the marks). Two caches:
//  - the engine (four files, the same in every build of one engine): from the phone, kept across updates. The wasm is kept as
//    application/wasm (the host calls it text/plain): so the page can make it ready while it is read, and Chrome may keep the
//    machine code it made of it for the next opening;
//  - this build (page, game data, privacy page, manifest, icon). The game data is asked for by its own hash, so the kept one is
//    always the right one: no asking. The page itself: the host first, so a new build shows at once; but a phone with a bad
//    line does not wait for it longer than PAGE_WAIT: then the kept page, with the kept data that belongs to it.
var SHELL_VERSION = 'dog-dev-0.1.0-221d95cb10';
var ENGINE_CACHE = 'dog-dev-engine2-4.7.2-7521046b';
var PACKED = './engine-fc74679e.bin';
var ENGINE_FILES = ['./index.js', './index.audio.worklet.js', './index.audio.position.worklet.js'];
var WASM = './index.wasm';
var PCK = './index.pck?h=b4521d542b';
var SHELL_FILES = ['./', './privacy.html', './manifest.webmanifest', './icon.svg'];
var PAGE_WAIT = 2500;
// music/ (the owner's songs, when there are any) is in neither list: fetched from the host when played.

function base(u) { var p = new URL(u, self.location.href).pathname; return p.slice(p.lastIndexOf('/') + 1); }
var ENGINE_NAMES = ENGINE_FILES.concat([WASM]).map(base);
var SHELL_NAMES = SHELL_FILES.map(base).concat(['index.html']);

function typed(body) { return new Response(body, { headers: { 'content-type': 'application/wasm' } }); }
// the engine, from whoever has it: an older worker's cache on this phone, the packed file (the browser has it from the page's
// own download a moment ago), the plain file
function wasm() {
  return caches.match(WASM, { ignoreSearch: true }).then(function (r) {
    if (r) return typed(r.body);
    if (typeof DecompressionStream !== 'function') throw 0;
    return fetch(PACKED).then(function (p) { if (!p.ok) throw 0; return typed(p.body.pipeThrough(new DecompressionStream('gzip'))); });
  }).catch(function () { return fetch(WASM).then(function (p) { if (!p.ok) throw new Error('no engine'); return typed(p.body); }); });
}
function keepWasm(c) {
  return c.match(WASM).then(function (hit) {
    return hit || wasm().then(function (r) { return c.put(WASM, r); });
  });
}

self.addEventListener('install', function (e) {
  e.waitUntil(Promise.all([
    caches.open(SHELL_VERSION).then(function (c) {
      return c.addAll(SHELL_FILES.map(function (f) { return new Request(f, { cache: 'no-cache' }); }).concat([new Request(PCK)]));
    }),
    caches.open(ENGINE_CACHE).then(function (c) {
      return Promise.all(ENGINE_FILES.map(function (f) {
        return c.match(f).then(function (hit) { return hit || c.add(new Request(f, { cache: 'no-cache' })); });
      }).concat([keepWasm(c)]));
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

function kept(req) { return caches.open(SHELL_VERSION).then(function (c) { return c.match(req, { ignoreSearch: true }); }); }

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  var name = base(url.href);
  if (ENGINE_NAMES.indexOf(name) >= 0) {
    e.respondWith(caches.open(ENGINE_CACHE).then(function (c) {
      return c.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        // the page asks "is it kept?": no is an answer, it then takes the packed one
        if (name === 'index.wasm' && url.search === '?kept=1') return new Response('', { status: 404 });
        return fetch(req).then(function (r) { if (r.ok && name !== 'index.wasm') c.put(req, r.clone()); return r; });
      });
    }));
    return;
  }
  if (name === 'index.pck') {
    e.respondWith(caches.open(SHELL_VERSION).then(function (c) {
      return c.match(req).then(function (hit) { return hit || fetch(req).catch(function (x) { return c.match(PCK).then(function (old) { if (old) return old; throw x; }); }); });
    }));
    return;
  }
  if (req.mode === 'navigate' && (name === '' || name === 'index.html')) {
    // no-cache: ask the host every time (a 304 costs nothing): this host lets a browser show a page up to a day old
    var ask = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' });
    e.respondWith(kept('./').then(function (old) {
      if (!old) return ask;
      return Promise.race([
        ask.then(function (r) { return r.ok ? r : old; }, function () { return old; }),
        new Promise(function (ok) { setTimeout(function () { ok(old); }, PAGE_WAIT); })
      ]);
    }));
    return;
  }
  if (req.mode === 'navigate' || SHELL_NAMES.indexOf(name) >= 0) {
    e.respondWith(fetch(req).catch(function (x) { return kept(req).then(function (hit) { if (hit) return hit; throw x; }); }));
  }
});
