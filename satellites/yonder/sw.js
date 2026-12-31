/* YONDER service worker: the offline shell (plans/yonder/HANDOFF-YONDER.md P3; CATALOG-PLAN D2; SPAN's sw.js, whose shape
   and scars this copies).

   The fleet's host law, learned the hard way:
   - caches.keys() is origin wide: only yonder- caches are ever deleted, or this worker wipes every other game.
   - every fetch settles with a real Response: a network that accepts and never answers is given up on after
     NET_TIMEOUT_MS, for navigations and for anything not yet cached, never left pending (the black screen scar).
   - navigations refetch with cache: 'no-cache', because this host serves day old HTML from its HTTP cache.
   - SHELL_VERSION moves with YONDER's stamp, and so does the ?v= on the registration in main.js. The precache list
     names CORE's own modules by CORE's stamp, because that is the address core.js imports them from. */

const SHELL_VERSION = 'yonder-shell-20261229a';
const NET_TIMEOUT_MS = 4000;

const SHELL_ASSETS = [
  './',
  './index.html',
  './privacy.html',
  './main.js?v=20261229a',
  './tally.js?v=20261229a',
  './engine.js?v=20261229a',
  './content.js?v=20261229a',
  './config.js?v=20261229a',
  './race.js?v=20261229a',
  './map.js?v=20261229a',
  './draw.js?v=20261229a',
  './scene.js?v=20261229a',
  './feel.js?v=20261229a',
  './atlas.js?v=20261229a',
  './sound.js?v=20261229a',
  './zz.js?v=20261229a',
  './sprites.js?v=20261229a',
  './manifest.webmanifest?v=20261229a',
  './art/bits.webp?v=20261229a',
  './art/cloud-side.webp?v=20261229a',
  './art/cloud-up.webp?v=20261229a',
  './art/front-side.webp?v=20261229a',
  './art/front-up.webp?v=20261229a',
  './art/grain.webp?v=20261229a',
  './art/hills-sea-side.webp?v=20261229a',
  './art/hills-sea-up.webp?v=20261229a',
  './art/hills-side.webp?v=20261229a',
  './art/hills-up.webp?v=20261229a',
  './art/hog.webp?v=20261229a',
  './art/land10-side.webp?v=20261229a',
  './art/land10-up.webp?v=20261229a',
  './art/land100-side.webp?v=20261229a',
  './art/land100-up.webp?v=20261229a',
  './art/land1000-side.webp?v=20261229a',
  './art/land1000-up.webp?v=20261229a',
  './art/land10000-side.webp?v=20261229a',
  './art/land10000-up.webp?v=20261229a',
  './art/land20-side.webp?v=20261229a',
  './art/land20-up.webp?v=20261229a',
  './art/map.webp?v=20261229a',
  './art/near10-side.webp?v=20261229a',
  './art/near10-up.webp?v=20261229a',
  './art/near100-side.webp?v=20261229a',
  './art/near100-up.webp?v=20261229a',
  './art/near1000-side.webp?v=20261229a',
  './art/near1000-up.webp?v=20261229a',
  './art/near10000-side.webp?v=20261229a',
  './art/near10000-up.webp?v=20261229a',
  './art/near20-side.webp?v=20261229a',
  './art/near20-up.webp?v=20261229a',
  './art/poster.woff2?v=20261229a',
  './art/posters.webp?v=20261229a',
  './art/sky-side.webp?v=20261229a',
  './art/sky-up.webp?v=20261229a',
  './art/things.webp?v=20261229a',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  '../math/core/core.css?v=20261229a',
  '../math/core/core.js?v=20261229a',
  '../math/core/pure.js?v=20260915e',
  '../math/core/STAMP.js?v=20260915e'
];

/* a promise, or null after ms: the one way a silent network is given up on */
const within = (promise, ms) => Promise.race([promise, new Promise(resolve => setTimeout(() => resolve(null), ms))]);

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL_VERSION)
      /* one by one, so a single missing file cannot fail the whole install */
      .then(cache => Promise.all(SHELL_ASSETS.map(url =>
        within(fetch(url, { cache: 'no-cache', credentials: 'same-origin' }).catch(() => null), NET_TIMEOUT_MS * 2)
          .then(res => (res && res.ok) ? cache.put(url, res) : null)
          .catch(() => null)
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.indexOf('yonder-') === 0 && k !== SHELL_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* a real page for a first visit with no network, so the browser paints something */
function offlinePage() {
  return new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<body style="margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#f1e9d8;'
    + 'color:#2a2722;font-family:system-ui,sans-serif;text-align:center"><p>Yonder needs one visit with the internet first.</p></body>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* a page: the network first, no older than the host's copy, for NET_TIMEOUT_MS at most; then the cached shell */
  if (req.mode === 'navigate') {
    /* ⛔ A NAVIGATION IS SAVED UNDER ITS OWN PAGE (22 Nov 2026, the fault the Play queue's first five hit on 13 Nov).
       Every page load used to be saved as the game; with privacy.html beside it, one tap on the policy online would put
       the policy in the game's place and an offline relaunch would draw it. The game's own pages keep their shell key;
       any other page is keyed by its path and offline is answered from its own entry or the offline page, never the game's. */
    const shell = /\/(index\.html)?$/.test(url.pathname) ? './index.html' : url.origin + url.pathname;
    event.respondWith(
      within(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).catch(() => null), NET_TIMEOUT_MS)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(SHELL_VERSION).then(c => c.put(shell, copy)).catch(() => {});
            return res;
          }
          return caches.match(shell).then(hit => hit || res || offlinePage());
        })
    );
    return;
  }

  /* everything else: the cache first, refreshed behind; a miss waits NET_TIMEOUT_MS at most, then a 504 */
  event.respondWith(
    caches.match(req).then(hit => {
      const network = within(fetch(req).then(res => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(SHELL_VERSION).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => null), NET_TIMEOUT_MS).then(res => res || new Response('', { status: 504 }));
      return hit || network;
    })
  );
});
