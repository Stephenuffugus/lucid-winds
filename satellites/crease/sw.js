/* CREASE service worker: the offline shell (plans/crease/HANDOFF-CREASE.md P3; CATALOG-PLAN D2; YONDER's sw.js, whose shape
   and scars this copies).

   The fleet's host law, learned the hard way:
   - caches.keys() is origin wide: only crease- caches are ever deleted, or this worker wipes every other game.
   - every fetch settles with a real Response: a network that accepts and never answers is given up on after
     NET_TIMEOUT_MS, for navigations and for anything not yet cached, never left pending (the black screen scar).
   - navigations refetch with cache: 'no-cache', because this host serves day old HTML from its HTTP cache.
   - SHELL_VERSION moves with CREASE's stamp, and so does the ?v= on the registration in main.js. The precache list
     names CORE's own modules by CORE's stamp, because that is the address core.js imports them from. */

const SHELL_VERSION = 'crease-shell-20261229a';
const NET_TIMEOUT_MS = 4000;

const SHELL_ASSETS = [
  './',
  './index.html',
  './privacy.html',
  './main.js?v=20261229a',
  './tally.js?v=20261229a',
  './engine.js?v=20261229a',
  './bank.js?v=20261229a',
  './content.js?v=20261229a',
  './config.js?v=20261229a',
  './render.js?v=20261229a',
  './draw.js?v=20261229a',
  './layout.js?v=20261229a',
  './art.js?v=20261229a',
  './ribbon.js?v=20261229a',
  './air.js?v=20261229a',
  './sound.js?v=20261229a',
  './extras.js?v=20261229a',
  './shelf.js?v=20261229a',
  './art/sky-up-a.webp?v=20261229a',
  './art/sky-wide-a.webp?v=20261229a',
  './art/loft-up-a.webp?v=20261229a',
  './art/loft-wide-a.webp?v=20261229a',
  './art/block-a.webp?v=20261229a',
  './art/peg-a.webp?v=20261229a',
  './art/pegtrue-a.webp?v=20261229a',
  './art/slat-a.webp?v=20261229a',
  './art/rail-a.webp?v=20261229a',
  './art/kites-a.webp?v=20261229a',
  './art/bows-a.webp?v=20261229a',
  './art/signs-a.webp?v=20261229a',
  './art/crumple-a.webp?v=20261229a',
  './art/crease-tissue-a.woff2?v=20261229a',
  './manifest.webmanifest?v=20261229a',
  './icon-192-a.png',
  './icon-512-a.png',
  './icon-maskable-512-a.png',
  '../math/core/core.css?v=20261229a',
  '../math/core/core.js?v=20261229a',
  /* ⛔ engine.js imports pure.js at CREASE's stamp and core.js imports it at CORE's: two addresses, both needed offline. The
     first list held only CORE's, and a reload with no network never loaded the engine (test/offline.mjs, law 2 and 4) */
  '../math/core/pure.js?v=20261229a',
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
      .then(keys => Promise.all(keys.filter(k => k.indexOf('crease-') === 0 && k !== SHELL_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* a real page for a first visit with no network, so the browser paints something */
function offlinePage() {
  return new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<body style="margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#ddf1f7;'
    + 'color:#17375e;font-family:system-ui,sans-serif;text-align:center"><p>Crease needs one visit with the internet first.</p></body>',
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
