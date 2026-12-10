/* The offline shell for this test page (folder satellites/wheel-dev), on the pattern of the studio's other workers.
   It holds the page's own files only: the game is one file, and every sound is made in the browser.
   caches.keys() is origin wide, so only wheel-dev-shell- caches are ever deleted.
   SHELL_VERSION moves on every deploy, with the ?v= of the registration in index.html (kit/tools/site.mjs does both). */

const SHELL_VERSION = 'wheel-dev-shell-20261210d';
const NET_TIMEOUT_MS = 4000;

const SHELL_ASSETS = [
  './index.html',
  './privacy.html',
  './licenses.txt',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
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
