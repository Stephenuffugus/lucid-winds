// flock /tmp/batch-browser.lock node tools/m6bshots.mjs  (server on BASE from satellites/imago, started outside the lock)
// The M6b stills at 412x915 on the flat window: the glass in hand, rain falling, the six Water results, The Tide walking over a
// garden, a pond, a visitor at a Bloom. Scenes are built in the page from the rules' own modules on a frozen night four.
import { createRequire } from 'node:module';
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const BASE = process.env.BASE || 'http://127.0.0.1:8996/';
const OUT = process.env.SHOTS || '/home/codespace/lw-drafts/imago/m6b';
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
    const W = await import('./src/sim/world.js'), P = await import('./src/sim/place.js'), V = await import('./src/sim/visitors.js'), C = await import('./src/sim/commands.js'), K = await import('./src/sim/contacts.js');
    const S = I.state(), N = W.newWorld(11, 4); N.schedule = []; N.tick = 900;
    for (const k of Object.keys(S)) delete S[k]; Object.assign(S, N);
    const put = (fam, c, r) => { const t = W.newThing(S, fam); P.restAt(S, t, r * 7 + c, true); t.settle = 1e9; t.latch.soil = true; return t; };
    const walker = (c, r) => { const t = W.newThing(S, 'Walker'); t.owner = { k: 'world' }; t.mode = 'walk'; t.x = c * 65536 + 32768; t.z = r * 65536 + 32768; t.tx = -1; t.tz = -1; return t; };
    const visitor = (type, col, row, speed) => { V.spawn(S, { type, col, cross: 0 }); const v = S.visitors[S.visitorIds[S.visitorIds.length - 1]]; v.z = row * 65536 + 32768; v.speed = speed || 0; return v; };
    const water = (t) => { t.changedAt = -1; return K.become(S, t, 'Water'); };
    window.__m6 = { S, put, walker, visitor, water, apply: (c) => C.apply(S, c) };
  });
  await fresh(); await frames(4);
  // 1. the glass in hand (tapped) on night four, walkers on the plain
  await G(() => { const m = window.__m6; m.walker(2, 4); m.walker(4, 5); m.put('Egg', 5, 3); m.put('Bone', 1, 6); });
  const l = await G(() => window.__imago.layout());
  await page.touchscreen.touchStart(3.5 * l.cw, l.toolY + l.tray / 2); await page.touchscreen.touchEnd();
  await shot('1-glass-in-hand');
  // 2. rain falling: the square of the walker at (2,4) tapped; a few ticks run
  await page.touchscreen.touchStart(2.5 * l.cw, l.tableTop + 4.5 * l.ch); await page.touchscreen.touchEnd();
  await G(() => { window.__imago.skip(6); });
  await shot('2-rain-falling');
  // 3. the six results on one board
  await fresh();
  await G(() => {
    const m = window.__m6, S = m.S;
    const w = m.walker(1, 2); m.water(w);                           // Trouser Fish
    const e = m.put('Egg', 5, 2); m.put('Tuber', 5, 3); m.water(e); S.rains.push({ cell: 19, cells: [19], at: 0, until: 99999, fish: 0 }); // Lifeboat (on standing water)
    const p = m.put('Plant', 3, 4); m.water(p);                     // Bloom
    const tb = m.put('Tuber', 1, 5); m.water(tb);                   // Potato's Breath
    const b = m.put('Bone', 5, 6); m.water(b);                      // Coral
    const f = m.put('Fish', 3, 7); m.water(f);                      // Fish in a Coat
  });
  await G(() => { window.__imago.skip(3); window.__m6.S.things[Object.keys(window.__m6.S.things).find((k) => window.__m6.S.things[k].fix && window.__m6.S.things[k].fix.effect === 'coral')].fix.grow.nextAt = 0; window.__imago.skip(1); });
  await shot('3-six-results');
  // 4. The Tide walking over a garden: a row of resting Things in its path
  await fresh();
  await G(() => { const m = window.__m6; for (const [f, c, r] of [['Egg', 2, 3], ['Bone', 3, 3], ['Plant', 4, 3], ['Fish', 2, 2], ['Tuber', 4, 2], ['Egg', 5, 4]]) m.put(f, c, r); m.walker(3, 2); m.visitor('The Tide', 3, 4, 1500); });
  await G(() => { window.__imago.skip(30); });
  await shot('4-tide-over-garden');
  await G(() => { window.__imago.skip(40); });
  await shot('4b-tide-after');
  // 5. a pond: an emptied Tide
  await fresh();
  await G(() => { const m = window.__m6, S = m.S; const v = m.visitor('The Tide', 2, 4); for (const id of v.stack) { S.things[id].owner = { k: 'world' }; } v.stack.forEach((id, i) => { const t = S.things[id]; t.mode = 'rest'; const c = [32, 33, 39, 40][i]; t.cell = c; t.x = (c % 7) * 65536 + 32768; t.z = Math.trunc(c / 7) * 65536 + 32768; S.occ[c] = id; t.latch.water = true; t.latch.soil = true; t.settle = 1e9; }); v.stack = []; v.size = 0; v.state = 'husk'; m.walker(2, 6); });
  await G(() => { window.__imago.skip(2); });
  await shot('5-pond');
  // 6. a visitor at a Bloom: an Usher three cells away turns, walks to it and smells it
  await fresh();
  await G(() => { const m = window.__m6; const p = m.put('Plant', 2, 3); m.water(p); m.visitor('Usher', 5, 3, 3000); m.put('Fish', 4, 5); });
  await G(() => { window.__imago.skip(5); });
  await shot('6a-bloom-tell');
  await G(() => { window.__imago.skip(110); });
  await shot('6b-visitor-smelling');
  const de = await G(() => window.__imagoDrawErrors || []);
  console.log('page errors: ' + errors.length + ' ' + errors.slice(0, 3).join(' | ') + '; drawing errors: ' + de.length + ' ' + de.slice(0, 2).join(' | '));
} finally { await browser.close(); }
