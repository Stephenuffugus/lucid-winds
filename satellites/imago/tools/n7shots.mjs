// flock /tmp/batch-browser-c.lock node tools/n7shots.mjs  (server on BASE from satellites/imago, started outside the lock)
// Night seven's stills at 412x915 on the flat window: The Landlord walking (the whole row), a bounce ("seen it"), its panel, its
// door with what it laid behind it, the week's card with the door, the card of a turned room. Scenes are built in the page from
// the rules' own modules.
import { createRequire } from 'node:module';
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const BASE = process.env.BASE || 'http://127.0.0.1:9001/';
const OUT = process.env.SHOTS || '/home/codespace/lw-drafts/imago/n7';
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
  const fresh = (sched) => G(async (sched) => {
    const I = window.__imago; I.freeze(true);
    const W = await import('./src/sim/world.js'), P = await import('./src/sim/place.js'), V = await import('./src/sim/visitors.js'), C = await import('./src/sim/commands.js');
    const S = I.state(), N = W.newWorld(11, 7); if (!sched) N.schedule = []; N.tick = sched ? 0 : 900;
    for (const k of Object.keys(S)) delete S[k]; Object.assign(S, N);
    const put = (fam, c, r) => { const t = W.newThing(S, fam); P.restAt(S, t, r * 7 + c, true); t.settle = 1e9; t.latch.soil = true; return t; };
    const visitor = (type, col, row, speed) => { V.spawn(S, { type, col, cross: 0 }); const v = S.visitors[S.visitorIds[S.visitorIds.length - 1]]; v.z = row * 65536 + 32768; v.speed = speed || 0; return v; };
    const shelf = (fam, i) => { const t = W.newThing(S, fam, { owner: { k: 'shelf', at: i } }); S.shelf[i] = t.id; return t; };
    window.__n7 = { S, put, visitor, shelf, apply: (c) => C.apply(S, c) };
  }, sched);
  const l = await (async () => { await fresh(); await frames(4); return G(() => window.__imago.layout()); })();
  const cc = (cell) => [(cell % 7 + 0.5) * l.cw, l.tableTop + (Math.trunc(cell / 7) + 0.5) * l.ch];
  // 1. The Landlord walking in row 5 over a garden; Things in its row; a shelf
  await G(() => { const m = window.__n7; m.visitor('The Landlord', 3, 5, 0); m.put('Plant', 1, 5); m.put('Fish', 5, 5); m.put('Egg', 2, 3); m.put('Bone', 4, 6); m.shelf('Fish', 0); m.shelf('Egg', 1); m.shelf('Walker', 2); });
  await G(() => window.__imago.skip(2)); await shot('1-landlord');
  // 2. a potato then a second potato into its row: it lays once, then "seen it"
  await G(() => { const m = window.__n7; m.S.throwReadyAt = 0; m.apply({ k: 'throw', from: 'sack', cell: 36 }); });
  await G(() => window.__imago.skip(30));
  await G(() => { const m = window.__n7; m.S.throwReadyAt = 0; m.apply({ k: 'throw', from: 'sack', cell: 40 }); });
  await G(() => window.__imago.skip(14)); await shot('2-seen-it');
  // 3. its panel (a tap on its row in the window... on the table at column 6)
  const [px, py] = cc(5 * 7 + 6); await page.touchscreen.touchStart(px, py + l.ch * 0.25); await page.touchscreen.touchEnd();
  await frames(3); await shot('3-panel');
  await page.touchscreen.touchStart(px, py + l.ch * 0.25); await page.touchscreen.touchEnd(); await frames(2);
  // 4. emptied: the door, and what it laid behind it
  await G(async () => { const m = window.__n7, S = m.S, I = await import('./src/sim/impact.js'); const v = S.visitors[S.visitorIds[0]];
    for (const f of ['Fish', 'Egg', 'Walker', 'Plant', 'Bone', 'Tuber']) { const st = m.put(f, 6, 0); st.traits = ['Heavy']; S.occ[st.cell] = 0; S.tick += 20; v.struck = []; I.lay(S, v, st, 6 * 7 + (S.tick % 7)); } });
  await G(() => window.__imago.skip(2)); await shot('4-door');
  // 5. the week's card with the door
  await G(() => { const S = window.__n7.S; S.tick = 7200; S.over = true; });
  await frames(4); await shot('5-week-door');
  // 6. a turned room: night seven played with nobody throwing; the card and its buttons
  await fresh(true); await G(() => { window.__n7.shelf('Fish', 0); window.__imago.skip(7300); });
  await frames(4); await shot('6-turned');
  console.log(errors.length ? 'page errors: ' + errors.join(' | ') : 'no page errors');
} finally { await browser.close(); }
