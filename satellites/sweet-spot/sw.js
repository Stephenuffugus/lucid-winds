// Sweet Spot service worker — cache-first app shell for offline play.
// Bump CACHE whenever any cached asset changes, to force clients to re-fetch.
const CACHE = 'sweet-spot-v5';
/* Only ever delete caches that belong to THIS app. `caches` is shared by the
   whole origin, so an unfiltered sweep deletes every sibling app's cache too. */
const OWNED = /^sweet\-spot\-/;

const ASSETS = [
  './',
  'index.html',
  'sweet-spot.html',
  'manifest.json?v=2',
  // self-hosted fonts (offline-safe)
  'assets/fonts/archivo-black-latin.woff2',
  'assets/fonts/space-mono-400-latin.woff2',
  'assets/fonts/space-mono-700-latin.woff2',
  'assets/fonts/bree-serif.woff2',
  // the clay court, both ways round
  'assets/court/hud.webp',
  'assets/court/endu.webp',
  'assets/court/ends.webp',
  'assets/court/shopu.webp',
  'assets/court/shops.webp',
  'assets/court/again.webp',
  'assets/court/plain.webp',
  'assets/court/sq.webp',
  'assets/court/tile.webp',
  'assets/court/tag.webp',
  'assets/court/cell.webp',
  'assets/court/swing.webp',
  'assets/court/pigeon.webp',
  'assets/court/places.webp',
  'assets/court/server-clay.webp',
  'assets/court/up-day.webp',
  'assets/court/up-dusk.webp',
  'assets/court/up-light-day.webp',
  'assets/court/up-light-dusk.webp',
  'assets/court/up-b-far.webp',
  'assets/court/up-b-cheerA.webp',
  'assets/court/up-b-cheerB.webp',
  'assets/court/up-b-wince.webp',
  'assets/court/up-b-stand.webp',
  'assets/court/up-b-cheerA-dusk.webp',
  'assets/court/up-b-cheerB-dusk.webp',
  'assets/court/side-day.webp',
  'assets/court/side-dusk.webp',
  'assets/court/side-light-day.webp',
  'assets/court/side-light-dusk.webp',
  'assets/court/side-b-far.webp',
  'assets/court/side-b-cheerA.webp',
  'assets/court/side-b-cheerB.webp',
  'assets/court/side-b-wince.webp',
  'assets/court/side-b-stand.webp',
  'assets/court/side-b-cheerA-dusk.webp',
  'assets/court/side-b-cheerB-dusk.webp',
  // music: menu track + game track (served files, not embedded)
  'assets/menu.mp3',
  'assets/game.mp3',
  // icons
  'icon-192.png',
  'icon-512.png',
  'icon-maskable.png'
];
// the other three places come in after the game is ready to play offline, one by one, so a slow line never holds it up
const PLACES = 'server-grass server-hard server-night up-grass-day up-grass-dusk up-grass-b-far up-grass-b-cheerA up-grass-b-cheerB up-grass-b-wince up-grass-b-stand up-grass-b-cheerA-dusk up-grass-b-cheerB-dusk side-grass-day side-grass-dusk side-grass-b-far side-grass-b-cheerA side-grass-b-cheerB side-grass-b-wince side-grass-b-stand side-grass-b-cheerA-dusk side-grass-b-cheerB-dusk up-hard-day up-hard-dusk up-hard-b-far up-hard-b-cheerA up-hard-b-cheerB up-hard-b-wince up-hard-b-stand up-hard-b-cheerA-dusk up-hard-b-cheerB-dusk side-hard-day side-hard-dusk side-hard-b-far side-hard-b-cheerA side-hard-b-cheerB side-hard-b-wince side-hard-b-stand side-hard-b-cheerA-dusk side-hard-b-cheerB-dusk up-night-day up-night-dusk up-night-b-far up-night-b-cheerA up-night-b-cheerB up-night-b-wince up-night-b-stand up-night-b-cheerA-dusk up-night-b-cheerB-dusk side-night-day side-night-dusk side-night-b-far side-night-b-cheerA side-night-b-cheerB side-night-b-wince side-night-b-stand side-night-b-cheerA-dusk side-night-b-cheerB-dusk'.split(' ').map(n => 'assets/court/' + n + '.webp');

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
  caches.open(CACHE).then(c => PLACES.reduce((q, u) => q.then(() => c.add(u)).catch(() => {}), Promise.resolve()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && OWNED.test(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // Shardfall lives at /shardfall/ and ships its own service worker. This one's scope is the
  // whole repo path, so without this guard it would answer Shardfall's requests — and its
  // offline navigation fallback would serve Sweet Spot's HTML for a Shardfall URL.
  if (new URL(req.url).pathname.includes('/shardfall/')) return;
  e.respondWith(
    caches.match(req).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        // runtime-cache successful same-origin GETs (covers range-less audio, etc.)
        if (res && res.ok && new URL(req.url).origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => {
        // navigation fallback so the app opens offline
        if (req.mode === 'navigate') return caches.match('sweet-spot.html');
      });
    })
  );
});
