/* Bandit's Box service worker — offline shell, single app file.

   Host law (learned the hard way across this fleet):
   - caches.keys() is ORIGIN-wide. Only ever delete banditsbox-* caches, or
     this worker wipes PadLab and every other satellite on lucidwinds.com.
   - Every fetch path must settle with a REAL Response. Never
     respondWith(undefined), never leave a navigation hanging on a dead fetch,
     or the player gets a black screen the portal then bounces them out of.
   - Navigations refetch with cache:'no-cache' — a plain fetch consults the
     HTTP cache and this host's stale-while-revalidate serves day-old HTML.

   Bump SHELL_VERSION on every deploy, AND the ?v= on the registration in
   index.html in lockstep — this host edge-pins bare sw.js URLs for 7 days. */

const SHELL_VERSION = "banditsbox-shell-v10";
const SFX_CACHE     = "banditsbox-sfx-v1";
const NAV_TIMEOUT_MS = 8000;

const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./privacy.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./tile.webp",
  /* the look: small baked parts and painted surfaces, all local, about 0.8 MB in all */
  "./look/ball.webp",
  "./look/bandit-body.webp",
  "./look/bandit-cheekL.webp",
  "./look/bandit-cheekR.webp",
  "./look/bandit-earL.webp",
  "./look/bandit-earR.webp",
  "./look/bandit-head.webp",
  "./look/bandit-muzzle.webp",
  "./look/bandit-pawL.webp",
  "./look/bandit-pawR.webp",
  "./look/bandit-tail.webp",
  "./look/bead-0.webp",
  "./look/bead-1.webp",
  "./look/bead-2.webp",
  "./look/bead-3.webp",
  "./look/bead-4.webp",
  "./look/choc-dark.webp",
  "./look/choc-milk.webp",
  "./look/choc-white.webp",
  "./look/desk-oak.webp",
  "./look/desk-walnut.webp",
  "./look/dial.webp",
  "./look/fader.webp",
  "./look/felt-moss.webp",
  "./look/felt-slate.webp",
  "./look/gear0.webp",
  "./look/gear1.webp",
  "./look/gear2.webp",
  "./look/gear3.webp",
  "./look/gear4.webp",
  "./look/knit.webp",
  "./look/pop-down.webp",
  "./look/pop-up.webp",
  "./look/push-down.webp",
  "./look/push-up.webp",
  "./look/sand.webp",
  "./look/snap-off.webp",
  "./look/snap-on.webp",
  "./look/spinner.webp",
  "./look/sw-off.webp",
  "./look/sw-on.webp",
  "./look/tex-comb.webp",
  "./look/tex-cord.webp",
  "./look/tex-felt.webp",
  "./look/tex-foam.webp",
  "./look/tex-fur.webp",
  "./look/tex-mesh.webp",
  "./look/tex-paper.webp",
  "./look/tex-rubber.webp",
  "./look/tex-sand.webp",
  "./look/tex-velvet.webp",
  "./look/tgl-off.webp",
  "./look/tgl-on.webp",
  "./look/thumbs.webp",
  "./look/wrap-flat.webp",
  "./look/wrap-full.webp",
  "./look/zip.webp"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(SHELL_VERSION)
      // addAll would fail the whole install on any single 404 — add one by one
      .then(cache => Promise.all(
        SHELL_ASSETS.map(url =>
          fetch(url, { cache: "no-cache", credentials: "same-origin" })
            .then(res => (res && res.ok) ? cache.put(url, res) : null)
            .catch(() => null)
        )
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k =>
          // ONLY our own caches — other workers on this origin own the rest
          k.indexOf("banditsbox-") === 0 && k !== SHELL_VERSION && k !== SFX_CACHE
        ).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// A real Response for when network and cache are both gone, so the browser
// paints something instead of nothing.
function offlineFallback() {
  return new Response(
    "<!DOCTYPE html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'>" +
    "<body style='background:#1B1822;color:#EDE6DB;font-family:system-ui;display:flex;align-items:center;" +
    "justify-content:center;height:100vh;margin:0;text-align:center'><div><h1 style='color:#9FD6C0'>Bandit's Box</h1>" +
    "<p>Can't reach the box right now.<br>Check your connection and reload.</p></div></body>",
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}

function navTimeout(ms) {
  return new Promise(resolve => setTimeout(() => resolve(null), ms));
}

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // Navigations: network-first with a no-cache refetch, a timeout backstop,
  // then the shell cache, then a real offline page.
  if (req.mode === "navigate") {
    /* ⛔ A NAVIGATION IS SAVED UNDER ITS OWN PAGE. Every page load used to be saved as ./index.html, which was
       harmless while the game was the only page; with privacy.html beside it, one tap on PRIVACY online put the
       privacy page in the game's place and an offline relaunch drew it. The start URL (a path ending in / or in
       index.html, whatever its query) is the game; any other page is itself, keyed by its path without the query,
       and offline it is answered from its own entry or the offline page, never from the game's. */
    const isGame = /\/(index\.html)?$/.test(url.pathname);
    const key = isGame ? "./index.html" : url.origin + url.pathname;
    event.respondWith(
      Promise.race([
        fetch(req.url, { cache: "no-cache", credentials: "same-origin" })
          .then(res => {
            if (res && res.redirected) return Response.redirect(res.url);
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(SHELL_VERSION).then(c => c.put(key, copy)).catch(() => {});
              return res;
            }
            return res || null;
          })
          .catch(() => null),
        navTimeout(NAV_TIMEOUT_MS)
      ]).then(res =>
        res || (isGame
          ? caches.match("./index.html").then(hit =>
              hit || caches.match("./").then(h2 => h2 || offlineFallback()))
          : caches.match(key).then(hit => hit || offlineFallback()))
      )
    );
    return;
  }

  // Recorded foley in ./sfx/ — immutable once shipped, so cache forever.
  if (url.origin === self.location.origin && url.pathname.indexOf("/sfx/") >= 0) {
    event.respondWith(
      caches.open(SFX_CACHE).then(cache =>
        cache.match(req).then(hit =>
          hit || fetch(req).then(res => {
            if (res && res.status === 200) cache.put(req, res.clone());
            return res;
          }).catch(() => new Response("", { status: 504 }))
        )
      ).catch(() => new Response("", { status: 504 }))
    );
    return;
  }

  // Same-origin subresources (manifest, icons) — cache-first, refresh behind.
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then(hit => {
        const network = fetch(req).then(res => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(SHELL_VERSION).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        }).catch(() => hit || new Response("", { status: 504 }));
        return hit || network;
      })
    );
  }
});

self.addEventListener("message", event => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});
