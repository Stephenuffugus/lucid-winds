/* MARROWDEEP service worker — offline shell, single app file.

   Host law (learned the hard way across this fleet):
   - caches.keys() is ORIGIN-wide. Only ever delete marrowdeep-* caches, or
     this worker wipes PadLab and every other satellite on lucidwinds.com.
   - Every fetch path must settle with a REAL Response. Never
     respondWith(undefined), never leave a navigation hanging on a dead fetch,
     or the player gets a black screen the portal then bounces them out of.
   - Navigations refetch with cache:'no-cache' — a plain fetch consults the
     HTTP cache and this host's stale-while-revalidate serves day-old HTML.

   Bump SHELL_VERSION on every deploy, AND the ?v= on the registration in
   index.html in lockstep (they are both the STAMP, and tools/lint.mjs asserts it) — this host edge-pins bare sw.js URLs for 7 days. */

const SHELL_VERSION = "marrowdeep-shell-20261229a";
const SFX_CACHE     = "marrowdeep-unused-v1"; // no recorded audio: every sound is synthesised
const NAV_TIMEOUT_MS = 8000;

const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./privacy.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./art/bodies-l-1.webp",
  "./art/bodies-n-1.webp",
  "./art/boss-bell-l-1.webp",
  "./art/boss-bell-n-1.webp",
  "./art/boss-engine-l-1.webp",
  "./art/boss-engine-n-1.webp",
  "./art/boss-gate-l-1.webp",
  "./art/boss-gate-n-1.webp",
  "./art/boss-sluice-l-1.webp",
  "./art/boss-sluice-n-1.webp",
  "./art/boss-tide-l-1.webp",
  "./art/boss-tide-n-1.webp",
  "./art/boss-well-l-1.webp",
  "./art/boss-well-n-1.webp",
  "./art/heads-l-1.webp",
  "./art/heads-n-1.webp",
  "./art/marrow-cut-1.woff2",
  "./art/marrow-text-1.woff2",
  "./art/panel-1.webp",
  "./art/paper-1.webp",
  "./art/props-l-1.webp",
  "./art/props-n-1.webp",
  "./art/shaft0-l-1.webp",
  "./art/shaft0-n-1.webp",
  "./art/shaft1-l-1.webp",
  "./art/shaft1-n-1.webp",
  "./art/shaft2-l-1.webp",
  "./art/shaft2-n-1.webp",
  "./art/shaft3-l-1.webp",
  "./art/shaft3-n-1.webp",
  "./art/slab-dark-1.webp",
  "./art/slab-lit-1.webp",
  "./art/title-l-1.webp",
  "./art/title-n-1.webp"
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
          k.indexOf("marrowdeep-") === 0 && k !== SHELL_VERSION && k !== SFX_CACHE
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
    "<body style='background:#0c0a10;color:#e6dcc6;font-family:system-ui;display:flex;align-items:center;" +
    "justify-content:center;height:100vh;margin:0;text-align:center'><div><h1 style='color:#c9a24a'>MARROWDEEP</h1>" +
    "<p>Cannot reach the deep right now.<br>Check your connection and reload.</p></div></body>",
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
       harmless while the game was the only page; with privacy.html beside it, one tap on PRIVACY online would put the
       privacy page in the game's place and an offline relaunch would draw it (the trap the Play queue's first five
       hit on 13 Nov). The start URL (a path ending in / or in index.html, whatever its query) is the game; any other
       page is itself, keyed by its path without the query, and offline it is answered from its own entry or the
       offline page, never from the game's. */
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
