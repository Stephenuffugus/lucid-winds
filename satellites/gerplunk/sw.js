/* GERPLUNK service worker — offline shell, single app file.

   Host law (learned the hard way across this fleet):
   - caches.keys() is ORIGIN-wide. Only ever delete gerplunk-* caches, or
     this worker wipes PadLab and every other satellite on lucidwinds.com.
   - Every fetch path must settle with a REAL Response. Never
     respondWith(undefined), never leave a navigation hanging on a dead fetch,
     or the player gets a black screen the portal then bounces them out of.
   - Navigations refetch with cache:'no-cache' — a plain fetch consults the
     HTTP cache and this host's stale-while-revalidate serves day-old HTML.

   Bump SHELL_VERSION on every deploy, AND the ?v= on the registration in
   index.html in lockstep (they are both the STAMP, and tools/lint.mjs asserts it) — this host edge-pins bare sw.js URLs for 7 days. */

const SHELL_VERSION = "gerplunk-shell-20261231a";
const SFX_CACHE     = "gerplunk-unused-v1"; // no recorded audio: every sound is synthesised
const NAV_TIMEOUT_MS = 8000;

const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  // the lake's baked pictures (tools/bake-lake.py); a changed picture gets a new tag
  "./art/far-d28e.webp",
  "./art/water-d28e.webp",
  "./art/bank-d28e.webp",
  "./art/tuft-d28e.webp",
  "./art/stones-d28e.webp",
  "./art/name-d28f.webp",
  "./art/shore-d28g.webp",
  "./art/water-hand-d28a.woff2",
  "./art/water-hand-bold-d28a.woff2",
  "./art/post-d28c.webp",
  "./art/rings-d28e.webp",
  "./art/splash-d28f.webp",
  "./art/life-d31a.webp",
  "./art/flow-d31a.webp",
  "./art/spin-d31a.webp",
  "./art/mist-d28e.webp"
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
          k.indexOf("gerplunk-") === 0 && k !== SHELL_VERSION && k !== SFX_CACHE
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
    "<body style='background:#000000;color:#dfeef4;font-family:system-ui;display:flex;align-items:center;" +
    "justify-content:center;height:100vh;margin:0;text-align:center'><div><h1 style='color:#9FE8FF'>GERPLUNK</h1>" +
    "<p>Cannot reach the cave right now.<br>Check your connection and reload.</p></div></body>",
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
    event.respondWith(
      Promise.race([
        fetch(req.url, { cache: "no-cache", credentials: "same-origin" })
          .then(res => {
            if (res && res.redirected) return Response.redirect(res.url);
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(SHELL_VERSION).then(c => c.put("./index.html", copy)).catch(() => {});
              return res;
            }
            return res || null;
          })
          .catch(() => null),
        navTimeout(NAV_TIMEOUT_MS)
      ]).then(res =>
        res ||
        caches.match("./index.html").then(hit =>
          hit || caches.match("./").then(h2 => h2 || offlineFallback())
        )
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
