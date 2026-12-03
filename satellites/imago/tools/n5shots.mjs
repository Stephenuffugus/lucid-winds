// flock /tmp/batch-browser.lock node tools/n5shots.mjs  (server on BASE from satellites/imago, started outside the lock)
// Night five's stills at 412x915 on the flat window: the breath in hand and its preview, a gust blowing, the six Wind results, The
// Weather walking and its tell, its husk (the weathervane), a Bent breath. Scenes are built in the page from the rules' own modules.
import { createRequire } from 'node:module';
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const BASE = process.env.BASE || 'http://127.0.0.1:8997/';
const OUT = process.env.SHOTS || '/home/codespace/lw-drafts/imago/n5';
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu'], protocolTimeout: 180000, timeout: 120000 });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  const G = (fn, ...a) => page.evaluate(fn, ...a);
  const frames = (n = 3) => G((n) => new Promise((res) => { let k = 0; const f = () => (++k >= n ? res() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
  const shot = async (name) => { await frames(); const p = `${OUT}/${name}.png`; await page.screenshot({ path: p }); console.log('shot ' + p); };
  await page.goto(BASE + 'index.html?new&seed=3&flat=1', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__imago && window.__imago.state().tick > 2, { polling: 'raf' });
  const fresh = () => G(async () => {
    const I = window.__imago; I.freeze(true);
    const W = await import('./src/sim/world.js'), P = await import('./src/sim/place.js'), V = await import('./src/sim/visitors.js'), C = await import('./src/sim/commands.js');
    const S = I.state(), N = W.newWorld(11, 5); N.schedule = [{ tick: 4000, type: 'Usher', col: 5, cross: 2000 }]; N.tick = 900;
    for (const k of Object.keys(S)) delete S[k]; Object.assign(S, N);
    const put = (fam, c, r) => { const t = W.newThing(S, fam); P.restAt(S, t, r * 7 + c, true); t.settle = 1e9; t.latch.soil = true; return t; };
    const visitor = (type, col, row, speed) => { V.spawn(S, { type, col, cross: 0 }); const v = S.visitors[S.visitorIds[S.visitorIds.length - 1]]; v.z = row * 65536 + 32768; v.speed = speed || 0; return v; };
    const gust = (cell, dir) => { S.breath.readyAt = 0; return C.apply(S, { k: 'gust', cell, dir }); };
    window.__n5 = { S, put, visitor, gust };
  });
  const l = await (async () => { await fresh(); await frames(4); return G(() => window.__imago.layout()); })();
  const cc = (cell) => [(cell % 7 + 0.5) * l.cw, l.tableTop + (Math.trunc(cell / 7) + 0.5) * l.ch];
  // 1. the breath in hand, a garden and a visitor; 1b the preview while dragging up column 3
  await G(() => { const m = window.__n5; m.put('Tuber', 3, 6); m.put('Egg', 1, 4); m.put('Fish', 5, 5); m.visitor('Usher', 3, 2, 0); });
  await page.touchscreen.touchStart(4.5 * l.cw, l.toolY + l.tray / 2); await page.touchscreen.touchEnd();
  await shot('1-breath-in-hand');
  const [ax, ay] = cc(52), [bx, by] = cc(45);
  await page.touchscreen.touchStart(ax, ay); for (let i = 1; i <= 6; i++) await page.touchscreen.touchMove(ax, ay + (by - ay) * i / 6);
  await shot('1b-preview');
  await page.touchscreen.touchEnd();
  // 2. the gust blowing: the potato rolls up the column toward the Usher
  await G(() => window.__imago.skip(8)); await shot('2-gust-blowing');
  await G(() => window.__imago.skip(30)); await shot('2b-spud-hit');
  // 3. the six results on one board (each blown by its own short gust sideways, then stopped)
  await fresh();
  await G(() => {
    const m = window.__n5, S = m.S;
    const blow = (t, dir) => { t.gustDir = dir; t.changedAt = -1; return window.__imago.sim; };
    const K = []; K.push(m.put('Tuber', 0, 1)); K.push(m.put('Fish', 0, 3)); K.push(m.put('Plant', 0, 5)); K.push(m.put('Egg', 6, 2)); K.push(m.put('Bone', 6, 4));
    const w = m.put('Plant', 6, 6); w.fam = 'Walker';
    m.gust(7, 3); S.breath.readyAt = 0; m.gust(21, 3); S.breath.readyAt = 0; m.gust(35, 3); S.breath.readyAt = 0; m.gust(20, 2); S.breath.readyAt = 0; m.gust(34, 2); S.breath.readyAt = 0; m.gust(48, 2);
  });
  await G(() => window.__imago.skip(16)); await shot('3-six-in-flight');
  await G(() => window.__imago.skip(60)); await shot('3b-six-landed');
  // 4. The Weather walking, then its tell (cheeks puffed, its column dashed), then its gust
  await fresh();
  await G(() => { const m = window.__n5; const v = m.visitor('The Weather', 2, 5, 0); m.put('Tuber', 2, 3); m.put('Egg', 2, 1); m.put('Plant', 4, 4); v.blowAt = m.S.tick + 100; });
  await shot('4-weather');
  await G(() => window.__imago.skip(60)); await shot('4b-weather-tell');
  await G(() => window.__imago.skip(46)); await shot('4c-weather-gust');
  // 5. the weathervane: an emptied Weather; the next visitor enters in column 5
  await fresh();
  await G(async () => { const m = window.__n5, S = m.S, I = await import('./src/sim/impact.js'); const v = m.visitor('The Weather', 3, 4, 0); const s = m.put('Tuber', 0, 0); for (let i = 0; i < 3; i++) { S.tick += 20; I.lay(S, v, s, 3 + 35); } });
  await shot('5-weathervane');
  // 6. a Bent breath: both ways along the line
  await fresh();
  await G(() => { const m = window.__n5, S = m.S; S.breath.bent = true; m.put('Egg', 3, 6); m.put('Egg', 3, 1); m.gust(3 + 28, 0); });
  await G(() => window.__imago.skip(5)); await shot('6-bent-breath');
  console.log(errors.length ? 'page errors: ' + errors.join(' | ') : 'no page errors');
} finally { await browser.close(); }
