/* The offline shell for this test page (folder satellites/wheel-dev), on the pattern of the studio's other workers.
   It holds the page's own files only: the game is one file, his pictures are in art/ (job 551), and every sound is made in the browser.
   caches.keys() is origin wide, so only wheel-dev-shell- caches are ever deleted.
   SHELL_VERSION moves on every deploy, with the ?v= of the registration in index.html (kit/tools/site.mjs does both). */

const SHELL_VERSION = 'wheel-dev-shell-20261216d';
const NET_TIMEOUT_MS = 4000;

const SHELL_ASSETS = [
  './index.html',
  './privacy.html',
  './licenses.txt',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  /* job 551: his pictures (kit/src/ui/art.js ALL_ART and HELMET_ART, every rider of kit/data/riders.js), written by kit/tools/sw-art.mjs */
  './art/course-lantern-pier.webp',
  './art/course-sea-wall.webp',
  './art/course-reed-marsh.webp',
  './art/course-chalk-pit.webp',
  './art/course-pine-slope.webp',
  './art/course-high-moor.webp',
  './art/course-star-hill.webp',
  './art/course-red-mesa.webp',
  './art/course-today.webp',
  './art/gold.webp',
  './art/silver.webp',
  './art/bronze.webp',
  './art/coin.webp',
  './art/title-wide.webp',
  './art/title-tall.webp',
  './art/face-you.webp',
  './art/fox-face.webp',
  './art/fox-calm.webp',
  './art/fox-grin.webp',
  './art/fox-laugh.webp',
  './art/fox-dizzy.webp',
  './art/fox-cheer.webp',
  './art/fox-sulk.webp',
  './art/frog-face.webp',
  './art/frog-calm.webp',
  './art/frog-grin.webp',
  './art/frog-laugh.webp',
  './art/frog-dizzy.webp',
  './art/frog-cheer.webp',
  './art/frog-sulk.webp',
  './art/panda-face.webp',
  './art/raccoon-face.webp',
  './art/raccoon-calm.webp',
  './art/raccoon-grin.webp',
  './art/raccoon-laugh.webp',
  './art/raccoon-dizzy.webp',
  './art/raccoon-cheer.webp',
  './art/raccoon-sulk.webp',
  './art/fox-helmet.webp',
  './art/frog-helmet.webp',
  './art/panda-helmet.webp',
  './art/raccoon-helmet.webp',
  './art/you-helmet.webp',
  './art/fox-side.webp',
  './art/frog-side.webp',
  './art/panda-side.webp',
  './art/raccoon-side.webp',
  './art/you-side.webp',
  './art/fox-ride-front.webp',
  './art/fox-ride-side.webp',
  './art/fox-ride-back.webp',
  './art/fox-ride-ring.webp',
  './art/frog-ride-front.webp',
  './art/frog-ride-side.webp',
  './art/frog-ride-back.webp',
  './art/frog-ride-ring.webp',
  './art/panda-ride-front.webp',
  './art/panda-ride-side.webp',
  './art/panda-ride-back.webp',
  './art/panda-ride-ring.webp',
  './art/raccoon-ride-front.webp',
  './art/raccoon-ride-side.webp',
  './art/raccoon-ride-back.webp',
  './art/raccoon-ride-ring.webp',
  './art/you-ride-front.webp',
  './art/you-ride-side.webp',
  './art/you-ride-back.webp',
  './art/you-ride-ring.webp'
];

/* a promise, or null after ms: the one way a silent network is given up on */
const within = (promise, ms) => Promise.race([promise, new Promise(resolve => setTimeout(() => resolve(null), ms))]);
const kept = key => caches.open(SHELL_VERSION).then(c => c.match(key));
const keep = (key, res) => { const copy = res.clone(); caches.open(SHELL_VERSION).then(c => c.put(key, copy)).catch(() => {}); };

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
      .then(keys => Promise.all(keys.filter(k => k.indexOf('wheel-dev-shell-') === 0 && k !== SHELL_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* a real page for a visit with no network and nothing kept, so the browser paints something */
function offlinePage() {
  return new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">'
    + '<body style="margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#1a1740;'
    + 'color:#fff;font-family:system-ui,sans-serif;text-align:center"><p>This game needs one visit with the internet first.</p></body>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* a page: the network first, for NET_TIMEOUT_MS at most; then the kept copy. Each page is kept under its own name. */
  if (req.mode === 'navigate') {
    const shell = /\/(index\.html)?$/.test(url.pathname) ? './index.html' : url.origin + url.pathname;
    event.respondWith(
      within(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).catch(() => null), NET_TIMEOUT_MS)
        .then(res => {
          if (res && res.ok) { keep(shell, res); return res; }
          return kept(shell).then(hit => hit || res || offlinePage());
        })
        .catch(() => offlinePage())
    );
    return;
  }

  /* the rest (icons, manifest, licences): the kept copy first; a miss waits NET_TIMEOUT_MS at most, then a 504 */
  event.respondWith(
    kept(req).then(hit => hit || within(fetch(req).then(res => {
      if (res && res.status === 200) keep(req, res);
      return res;
    }).catch(() => null), NET_TIMEOUT_MS).then(res => res || new Response('', { status: 504 })))
      .catch(() => new Response('', { status: 504 }))
  );
});
