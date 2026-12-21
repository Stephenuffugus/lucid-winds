/* The offline shell for this test page (folder satellites/wheel-dev), on the pattern of the studio's other workers.
   It holds the page's own files only: the game is one file, his pictures are in art/ (job 551), and every sound is made in the browser.
   caches.keys() is origin wide, so only wheel-dev-shell- caches are ever deleted.
   SHELL_VERSION moves on every deploy, with the ?v= of the registration in index.html (kit/tools/site.mjs does both). */

const SHELL_VERSION = 'wheel-dev-shell-20261221a';
const NET_TIMEOUT_MS = 4000;
/* job 870: the 3D riders' keeping. Its name never moves, so a new version clears none of it (activate drops only files that changed) */
const RIDER_CACHE = 'wheel-dev-riders';
const RIDER_TIMEOUT_MS = 15000;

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
  './art/cat-face.webp',
  './art/penguin-face.webp',
  './art/sloth-face.webp',
  './art/pig-face.webp',
  './art/capybara-face.webp',
  './art/bulldog-face.webp',
  './art/hedgehog-face.webp',
  './art/barnowl-face.webp',
  './art/fox-helmet.webp',
  './art/frog-helmet.webp',
  './art/panda-helmet.webp',
  './art/raccoon-helmet.webp',
  './art/cat-helmet.webp',
  './art/penguin-helmet.webp',
  './art/sloth-helmet.webp',
  './art/pig-helmet.webp',
  './art/capybara-helmet.webp',
  './art/bulldog-helmet.webp',
  './art/hedgehog-helmet.webp',
  './art/barnowl-helmet.webp',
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

/* job 870: every 3D rider's files by what is in them (the start of their SHA-256), written by kit/tools/sw-art.mjs. Only
   RIDER_FIRST, the fox, is fetched ahead; another comes when the page asks for him, and is kept from then on. */
const RIDER_FIRST = ['./art/hero/hero.glb'];
const RIDER_FILES = {
  './art/hero/hero.glb': 'e18ec1897c5f1c97',
  './art/riders/light.bin': '1f12348b1343bcc7',
  './art/riders/raccoon/fit.json': '71ce2c8dbf2e8956',
  './art/riders/raccoon/rider.glb': '2a01fa8e2c9c1307',
  './art/riders/red-panda/fit.json': 'd4c108c9a731d9bc',
  './art/riders/red-panda/rider.glb': '0f547aac05448185',
  './art/riders/cat/fit.json': 'e0edd5897903189a',
  './art/riders/cat/rider.glb': '83177a3652d12d72',
  './art/riders/frog/fit.json': 'ce1ac75d9d74b1bb',
  './art/riders/frog/rider.glb': 'ebb7e1cdf2eade10',
  './art/riders/sloth/fit.json': '6a6cd349600f5b8a',
  './art/riders/sloth/rider.glb': '6b50ace320c05d7f',
  './art/riders/pig/fit.json': '998183115dedd56d',
  './art/riders/pig/rider.glb': 'bdeaa5bd0df26c79',
  './art/riders/capybara/fit.json': '653a8b9c70db8268',
  './art/riders/capybara/rider.glb': 'fae98f3c2f450ac6',
  './art/riders/penguin/fit.json': 'e28112503f2c9c28',
  './art/riders/penguin/rider.glb': '83104aef191aeb35',
  './art/riders/bulldog/fit.json': '8f0de474b07bd7bc',
  './art/riders/bulldog/rider.glb': 'd90f982415886d44',
  './art/riders/hedgehog/fit.json': '408ff48ed7046c81',
  './art/riders/hedgehog/rider.glb': '7bf3cbe6a914621c',
  './art/riders/barn-owl/fit.json': '2a1d4a56973a28b5',
  './art/riders/barn-owl/rider.glb': '1c0292d82a40de88'
};

/* a promise, or null after ms: the one way a silent network is given up on */
const within = (promise, ms) => Promise.race([promise, new Promise(resolve => setTimeout(() => resolve(null), ms))]);
const kept = key => caches.open(SHELL_VERSION).then(c => c.match(key));
const keep = (key, res) => { const copy = res.clone(); return caches.open(SHELL_VERSION).then(c => c.put(key, copy)).catch(() => {}); };

/* ---- job 870: the riders' files. Each is kept under its address and what is in it, so a kept one is asked for again only
   when a release changes it. */
const hrefOf = url => new URL(url, self.location.href).href;
let riderMap = null; // full address -> what is in it; made at the first need
const riderAt = () => riderMap || (riderMap = new Map(Object.keys(RIDER_FILES).map(url => [hrefOf(url), RIDER_FILES[url]])));
const riderKey = href => href + '?c=' + riderAt().get(href);
const riders = () => caches.open(RIDER_CACHE);
const sumOf = body => crypto.subtle.digest('SHA-256', body)
  .then(d => Array.from(new Uint8Array(d)).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16));
/* kept for good when it is the file this worker knows; another (a site half way through an update) only with this version's shell */
const keepRider = (href, res) => {
  const copy = res.clone(), odd = res.clone();
  return copy.arrayBuffer().then(sumOf)
    .then(sum => sum === riderAt().get(href) ? riders().then(c => c.put(riderKey(href), odd)).then(() => true) : keep(href, odd).then(() => false))
    .catch(() => false);
};
const keptRider = href => riders().then(c => c.match(riderKey(href))).then(hit => hit || kept(href));
/* one asking at a time for a file: the page's own and the keeping share it */
const coming = new Map();
function fetchRider(href, ms) {
  if (!coming.has(href)) {
    const got = within(fetch(href, { cache: 'no-cache', credentials: 'same-origin' }).catch(() => null), ms).then(res => {
      const saved = res && res.status === 200 ? keepRider(href, res) : Promise.resolve(false);
      return { res, saved };
    });
    coming.set(href, got);
    got.then(g => g.saved).catch(() => {}).then(() => coming.delete(href));
  }
  return coming.get(href);
}
const haveRider = href => keptRider(href).then(hit => hit ? true : fetchRider(href, RIDER_TIMEOUT_MS).then(g => g.saved)).catch(() => false);
/* at install: what an older version kept with its shell is moved over, not fetched; a rider kept before whose file changed
   comes again; and the fox */
function readyRiders() {
  return riders().then(c => c.keys()).then(keys => {
    const had = new Set(keys.map(k => k.url.split('?c=')[0]));
    const want = new Set(RIDER_FIRST.map(hrefOf));
    return caches.keys()
      .then(names => Promise.all(names.filter(n => n.indexOf('wheel-dev-shell-') === 0).map(n => caches.open(n))))
      .then(olds => Promise.all([...riderAt().keys()].map(href => {
        const find = olds.reduce((p, c) => p.then(hit => hit || c.match(href)), riders().then(c => c.match(riderKey(href))).then(hit => hit && 'kept'));
        return find.then(hit => {
          if (hit === 'kept') return true;
          const asked = want.has(href) || had.has(href) || !!hit;
          const moved = hit ? hit.arrayBuffer().then(body => sumOf(body)
            .then(sum => sum === riderAt().get(href) && riders().then(c => c.put(riderKey(href), new Response(body, { headers: hit.headers }))).then(() => true))) : Promise.resolve(false);
          return moved.then(ok => ok || (asked ? haveRider(href) : false));
        }).catch(() => false);
      })));
  }).catch(() => {});
}
const dropOldRiders = () => riders().then(c => c.keys().then(keys => {
  const now = new Set([...riderAt().keys()].map(riderKey));
  return Promise.all(keys.filter(k => !now.has(k.url)).map(k => c.delete(k)));
})).catch(() => {});
/* the page says which riders it has had (one loaded before this worker took over never came through it): kept if not yet */
const PAGE_RIDERS = 'wheel-dev-riders-had';
self.addEventListener('message', event => {
  const d = event.data;
  if (!d || d.type !== PAGE_RIDERS || !Array.isArray(d.files)) return;
  event.waitUntil(Promise.all(d.files.map(f => hrefOf(String(f))).filter(href => riderAt().has(href)).map(haveRider)));
});

/* job 690: his phone always shows the newest build. The worker says which build its kept page is (the "build 0.8.37" of the
   title line) to every open page: when it takes over, when a page asks, and when a page it gave from its keeping because
   the net was slow is passed by the newer one arriving. Each page compares with its own and loads again only for a NEWER
   build, on the title (kit/src/ui/fresh.js). Nothing leaves the phone: these are messages between the page and its worker. */
const PAGE_SAID = 'wheel-dev-page';
const PAGE_ASKS = 'wheel-dev-which';
const buildOf = html => { const m = /build (\d+\.\d+\.\d+[a-z]?)/.exec(String(html || '')); return m ? m[1] : null; };
const keptBuild = () => kept('./index.html').then(hit => hit ? hit.text() : '').then(buildOf).catch(() => null);
const tell = (build, to) => build ? (to ? Promise.resolve([to]) : self.clients.matchAll({ type: 'window' }))
  .then(list => list.forEach(c => { try { c.postMessage({ type: PAGE_SAID, build }); } catch (e) { /* gone */ } })).catch(() => {}) : null;
/* the page the slow net brought after the kept one was given: keep it, and tell the pages when it is another build */
function late(shell, old, res) {
  if (!res || !res.ok) return null;
  const fresh = res.clone();
  return keep(shell, res)
    .then(() => Promise.all([old.text(), fresh.text()]))
    .then(([a, b]) => { const was = buildOf(a), now = buildOf(b); return now && now !== was ? tell(now) : null; })
    .catch(() => {});
}
self.addEventListener('message', event => {
  if (event.data && event.data.type === PAGE_ASKS && event.source) event.waitUntil(keptBuild().then(b => tell(b, event.source)));
});

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL_VERSION)
      /* one by one, so a single missing file cannot fail the whole install */
      .then(cache => Promise.all(SHELL_ASSETS.map(url =>
        within(fetch(url, { cache: 'no-cache', credentials: 'same-origin' }).catch(() => null), NET_TIMEOUT_MS * 2)
          .then(res => (res && res.ok) ? cache.put(url, res) : null)
          .catch(() => null)
      )))
      .then(readyRiders)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.indexOf('wheel-dev-shell-') === 0 && k !== SHELL_VERSION).map(k => caches.delete(k))))
      .then(dropOldRiders)
      .then(() => self.clients.claim())
      .then(() => keptBuild().then(b => tell(b)))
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
    /* job 690: the fetch goes on after the kept copy is given; late() keeps what it brings and tells the pages */
    const net = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).catch(() => null);
    const answer = within(net, NET_TIMEOUT_MS)
      .then(res => {
        if (res && res.ok) { keep(shell, res); return { res }; }
        return kept(shell).then(hit => ({ res: hit || res || offlinePage(), old: hit && !res ? hit.clone() : null }));
      })
      .catch(() => ({ res: offlinePage() }));
    event.respondWith(answer.then(a => a.res));
    event.waitUntil(answer.then(a => a.old ? net.then(res => late(shell, a.old, res)) : null).catch(() => {}));
    return;
  }

  /* job 870: a 3D rider's file: the kept one, else asked for now and kept; with no connection a 504, and the Garage says so */
  const href = url.origin + url.pathname;
  if (riderAt().has(href)) {
    const got = keptRider(href).then(hit => hit ? { res: hit } : fetchRider(href, RIDER_TIMEOUT_MS)).catch(() => ({ res: null }));
    event.respondWith(got.then(g => g.res ? g.res.clone() : new Response('', { status: 504 })));
    event.waitUntil(got.then(g => g.saved).catch(() => {}));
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
