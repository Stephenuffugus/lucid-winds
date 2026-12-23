/* The offline shell for this test page (folder satellites/wheel-dev), on the pattern of the studio's other workers.
   It holds the page's own files only: the game is one file, his pictures are in art/ (job 551), and every sound is made in the browser.
   caches.keys() is origin wide, so only wheel-dev-shell- caches are ever deleted.
   SHELL_VERSION moves on every deploy, with the ?v= of the registration in index.html (kit/tools/site.mjs does both). */

const SHELL_VERSION = 'wheel-dev-shell-20261223b';
const NET_TIMEOUT_MS = 4000;
/* job 870: the 3D riders' keeping. Its name never moves, so a new version clears none of it (activate drops only files that changed) */
const RIDER_CACHE = 'wheel-dev-riders';
const RIDER_TIMEOUT_MS = 25000; /* job 952: over the 20 s a race waits for its riders (15000 before) */

const SHELL_ASSETS = [
  './index.html',
  './privacy.html',
  './licenses.txt',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
];

/* job 947: the pictures are not fetched at install any more: the page asks for them one at a time once the title or the
   finish card stands (PAGE_NEXT below), and any the page draws first is kept as it comes */
const LATER_ASSETS = [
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
  './art/cat-calm.webp',
  './art/cat-grin.webp',
  './art/cat-laugh.webp',
  './art/cat-dizzy.webp',
  './art/cat-cheer.webp',
  './art/cat-sulk.webp',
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
  './art/you-ride-ring.webp',
  './art/backdrops/chalk-pit.webp'
];

/* job 870: every 3D rider's files by what is in them (the start of their SHA-256), written by kit/tools/sw-art.mjs. Only
   RIDER_FIRST, the fox, is always kept (job 947: behind the title, not at install); another comes when the page asks for
   him, and is kept from then on. */
const RIDER_FIRST = ['./art/hero/hero.glb'];
const RIDER_FILES = {
  './art/hero/hero.glb': 'e18ec1897c5f1c97',
  './art/riders/light.bin': '19f5984191f4a2ab',
  './art/riders/raccoon/fit.json': '71ce2c8dbf2e8956',
  './art/riders/raccoon/rider.glb': '2a01fa8e2c9c1307',
  './art/riders/red-panda/fit.json': 'd4c108c9a731d9bc',
  './art/riders/red-panda/rider.glb': '0f547aac05448185',
  './art/riders/cat/fit.json': 'e0edd5897903189a',
  './art/riders/cat/rider.glb': '83177a3652d12d72',
  './art/riders/frog/fit.json': 'ce1ac75d9d74b1bb',
  './art/riders/frog/rider.glb': 'ebb7e1cdf2eade10',
  './art/riders/sloth/fit.json': 'ab8f32f83d8f9a98',
  './art/riders/sloth/rider.glb': '6b50ace320c05d7f',
  './art/riders/pig/fit.json': '998183115dedd56d',
  './art/riders/pig/rider.glb': 'bdeaa5bd0df26c79',
  './art/riders/capybara/fit.json': '653a8b9c70db8268',
  './art/riders/capybara/rider.glb': 'fae98f3c2f450ac6',
  './art/riders/penguin/fit.json': 'e28112503f2c9c28',
  './art/riders/penguin/rider.glb': '83104aef191aeb35',
  './art/riders/bulldog/fit.json': '8f0de474b07bd7bc',
  './art/riders/bulldog/rider.glb': 'd90f982415886d44',
  './art/riders/hedgehog/fit.json': 'd6a7a34dde0e41d5',
  './art/riders/hedgehog/rider.glb': '7bf3cbe6a914621c',
  './art/riders/barn-owl/fit.json': '2a1d4a56973a28b5',
  './art/riders/barn-owl/rider.glb': '1c0292d82a40de88',
  './art/landmarks/chalk-pit/cart.glb': '60294d9a4192f071',
  './art/landmarks/chalk-pit/crane.glb': '3bda03bd35b456ab',
  './art/landmarks/chalk-pit/crusher.glb': '73ac713c7e529bca'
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
/* job 947: one after another, never all at once */
const inTurn = (list, f) => list.reduce((p, x) => p.then(() => f(x)), Promise.resolve());
/* at install: what an older version kept with its shell is moved over, not fetched; a rider kept before whose file changed
   comes again. Nothing on a first visit (job 947: the fox comes with the page's own asking) */
function readyRiders() {
  return riders().then(c => c.keys()).then(keys => {
    const had = new Set(keys.map(k => k.url.split('?c=')[0]));
    return caches.keys()
      .then(names => Promise.all(names.filter(n => n.indexOf('wheel-dev-shell-') === 0).map(n => caches.open(n))))
      .then(olds => inTurn([...riderAt().keys()], href => {
        const find = olds.reduce((p, c) => p.then(hit => hit || c.match(href)), riders().then(c => c.match(riderKey(href))).then(hit => hit && 'kept'));
        return find.then(hit => {
          if (hit === 'kept') return true;
          const asked = had.has(href) || !!hit;
          const moved = hit ? hit.arrayBuffer().then(body => sumOf(body)
            .then(sum => sum === riderAt().get(href) && riders().then(c => c.put(riderKey(href), new Response(body, { headers: hit.headers }))).then(() => true))) : Promise.resolve(false);
          return moved.then(ok => ok || (asked ? haveRider(href) : false));
        }).catch(() => false);
      }));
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
  event.waitUntil(inTurn([...d.files, ...RIDER_FIRST].map(f => hrefOf(String(f))).filter(href => riderAt().has(href)), haveRider));
});

/* job 947: the rest of the game, one file at a time and only when the page says (kit/src/ui/later.js: on the title and the
   finish card, never from a course's pick to the finish). PAGE_NEXT with { files } and a port: the next file not kept yet, of
   the page's own first, then the fox, then the pictures; answered { more } when it is in (false: all kept, or no network).
   PAGE_STILL: the one on its way is let go. */
const PAGE_NEXT = 'wheel-dev-next';
const PAGE_STILL = 'wheel-dev-still';
const OLDER = 'x-wheel-dev-older'; /* a picture moved over from the shell before this one: asked about again, in its turn */
let still = null;
const gone = new Set(); /* not on the site: never asked for twice */
const isOlder = hit => !!hit && hit.headers.get(OLDER) === '1';
/* at install on an update: the pictures of the shell before are copied, not fetched, so a ride with no network stays whole */
function olderArt() {
  return caches.keys().then(names => names.filter(n => n.indexOf('wheel-dev-shell-') === 0 && n !== SHELL_VERSION))
    .then(names => Promise.all(names.map(n => caches.open(n))))
    .then(olds => olds.length ? caches.open(SHELL_VERSION).then(now => inTurn(LATER_ASSETS, url =>
      olds.reduce((p, c) => p.then(hit => hit || c.match(url)), Promise.resolve(null)).then(hit => hit && hit.blob().then(body =>
        now.put(url, new Response(body, { headers: { 'Content-Type': hit.headers.get('Content-Type') || 'image/webp', [OLDER]: '1' } })))
      ).catch(() => null))) : null).catch(() => {});
}
function nextFile(files) {
  const known = new Set(LATER_ASSETS.map(hrefOf)); /* job 952: the page may ask for a course's art first too */
  const all = [...new Set([...files.map(f => hrefOf(String(f))).filter(h => riderAt().has(h) || known.has(h)), ...RIDER_FIRST.map(hrefOf), ...LATER_ASSETS.map(hrefOf)])];
  const isRider = href => riderAt().has(href);
  const first = i => i >= all.length ? Promise.resolve(null) : gone.has(all[i]) ? first(i + 1)
    : (isRider(all[i]) ? keptRider(all[i]) : kept(all[i])).then(hit => hit && !isOlder(hit) ? first(i + 1) : { href: all[i], left: all.length - i - 1 });
  return first(0).then(n => {
    if (!n) return { more: false };
    const stop = still = new AbortController();
    return within(fetch(n.href, { cache: 'no-cache', credentials: 'same-origin', signal: stop.signal }).then(res =>
      res.status === 404 ? !!gone.add(n.href) : res.status !== 200 ? false : isRider(n.href) ? keepRider(n.href, res).then(() => true) : keep(n.href, res).then(() => true)
    ).catch(() => false), 60000).then(ok => ({ more: ok === true && n.left > 0, file: n.href }));
  }).catch(() => ({ more: false }));
}
self.addEventListener('message', event => {
  const d = event.data;
  if (d && d.type === PAGE_STILL && still) still.abort();
  if (!d || d.type !== PAGE_NEXT || !Array.isArray(d.files)) return;
  const port = event.ports && event.ports[0];
  event.waitUntil(nextFile(d.files).then(a => { if (port) port.postMessage(a); }));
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
      .then(olderArt)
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
    kept(req).then(hit => hit && !isOlder(hit) ? hit : within(fetch(req, hit ? { cache: 'no-cache' } : undefined).then(res => {
      if (res && res.status === 200) keep(req, res);
      return res;
    }).catch(() => null), NET_TIMEOUT_MS).then(res => (res && (res.ok || !hit) ? res : hit) || new Response('', { status: 504 })))
      .catch(() => new Response('', { status: 504 }))
  );
});
