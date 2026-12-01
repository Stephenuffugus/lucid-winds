/* SUNSTRAY service worker: keeps the game on the phone, the map library included. It answers only this site's own files;
   map tiles (the one outside request, src/map-tiles.js) pass by untouched. */
const V = 'sunstray-v6';   /* bump on every change; the map's tile store (sunstray-tiles-*) is kept across bumps */
const FILES = ['./', 'index.html', 'privacy.html', 'manifest.webmanifest', 'src/game.css', 'src/game.js', 'src/rules.js', 'src/notebook.js', 'src/save.js', 'src/voice.js', 'src/engine-name.js', 'art/sunart.js',
  'engine/src/genome.js', 'engine/src/pheno.js', 'engine/src/age.js', 'engine/src/family.js', 'engine/src/odds.js', 'engine/src/carried.js', 'engine/src/world.js', 'engine/src/voice.js', 'icon-192.png', 'icon-512.png', 'icon-maskable.png',
  'vendor/maplibre/maplibre-gl.js', 'vendor/maplibre/maplibre-gl.css', 'vendor/maplibre/LICENSE.txt', 'src/mvt.js', 'src/street.js', 'src/map-style.js', 'src/map-tiles.js', 'src/map.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k.indexOf('sunstray-tiles') !== 0).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => { const copy = res.clone(); caches.open(V).then(c => c.put(e.request, copy)); return res; }))); });
