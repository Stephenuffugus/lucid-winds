// flock /tmp/batch-browser.lock node tools/n6shots.mjs  (server on BASE from satellites/imago, started outside the lock)
// Night six's stills at 412x915 on the flat window: the clock and the jar in the tool row, the clock in hand and its preview, its
// tick, a Bent clock's sorry, The Creditor walking (its reach) and its sundial, The Appetite walking (its next bite) and eating, inside
// out on Salt, its well, a Bent shelf's eighth slot hanging below the clock. Scenes are built in the page from the rules' own modules.
import { createRequire } from 'node:module';
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const BASE = process.env.BASE || 'http://127.0.0.1:8999/';
const OUT = process.env.SHOTS || '/home/codespace/lw-drafts/imago/n6';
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
    const S = I.state(), N = W.newWorld(11, 6); N.schedule = [{ tick: 4000, type: 'Usher', col: 5, cross: 2000 }]; N.tick = 900;
    for (const k of Object.keys(S)) delete S[k]; Object.assign(S, N);
    const put = (fam, c, r) => { const t = W.newThing(S, fam); P.restAt(S, t, r * 7 + c, true); t.settle = 1e9; t.latch.soil = true; return t; };
    const visitor = (type, col, row, speed) => { V.spawn(S, { type, col, cross: 0 }); const v = S.visitors[S.visitorIds[S.visitorIds.length - 1]]; v.x = col * 65536 + 32768; v.z = row * 65536 + 32768; v.speed = speed || 0; return v; };
    const shelf = (fam, i) => { const t = W.newThing(S, fam, { owner: { k: 'shelf', at: i } }); S.shelf[i] = t.id; return t; };
    window.__n6 = { S, put, visitor, shelf, apply: (c) => C.apply(S, c) };
  });
  const l = await (async () => { await fresh(); await frames(4); return G(() => window.__imago.layout()); })();
  const cc = (cell) => [(cell % 7 + 0.5) * l.cw, l.tableTop + (Math.trunc(cell / 7) + 0.5) * l.ch];
  // 1. the clock in hand over a garden, its preview on row 4; the jar holding a Fish
  await G(() => { const m = window.__n6; m.put('Plant', 1, 4); m.put('Fish', 4, 4); m.put('Egg', 5, 2); m.shelf('Egg', 2); const f = m.shelf('Fish', 0); m.apply({ k: 'jar', from: 0 }); m.visitor('Usher', 3, 6, 0); });
  await page.touchscreen.touchStart(5.5 * l.cw, l.toolY + l.tray / 2); await page.touchscreen.touchEnd();
  await shot('1-clock-in-hand');
  const [ax, ay] = cc(31); await page.touchscreen.touchStart(ax, ay); await page.touchscreen.touchMove(ax + 2, ay);
  await shot('1b-clock-preview');
  await page.touchscreen.touchEnd();
  await G(() => window.__imago.skip(4)); await shot('2-clock-tock');
  // 3. a Bent clock saying sorry over row 4
  await fresh();
  await G(() => { const m = window.__n6, S = m.S; S.clock.bent = true; const p = m.put('Fish', 2, 4); p.fam = 'Plant'; p.variant = 'Fishplant'; p.lineage.push(['Plant', 'Fishplant']); m.apply({ k: 'clock', row: 4 }); });
  await G(() => window.__imago.skip(10)); await shot('3-bent-clock-sorry');
  await G(() => window.__imago.skip(25)); await shot('3b-bent-clock-back');
  // 4. The Creditor walking among Plants (its reach), and a sitting one on the clock token; 4b its husk, a sundial
  await fresh();
  await G(() => { const m = window.__n6; const v = m.visitor('The Creditor', 3, 4, 0); m.put('Plant', 2, 5); m.put('Egg', 4, 3); m.put('Plant', 0, 4); const s = m.visitor('The Creditor', 1, 0, 0); s.state = 'sit'; m.S.tools.clock.sat.push(s.id); });
  await G(() => window.__imago.skip(2)); await shot('4-creditor');
  await G(async () => { const m = window.__n6, S = m.S, I = await import('./src/sim/impact.js'); const v = S.visitors[S.visitorIds[0]]; const st = m.put('Tuber', 6, 7); for (let i = 0; i < 3; i++) { S.tick += 20; I.lay(S, v, st, 3 + 35); } m.put('Plant', 3, 4); });
  await G(() => window.__imago.skip(2)); await shot('4b-sundial');
  // 5. The Appetite walking toward a garden (its next bite), then having eaten two
  await fresh();
  await G(() => { const m = window.__n6; const v = m.visitor('The Appetite', 3, 6, 1638); m.put('Fish', 3, 5); m.put('Egg', 3, 4); m.put('Plant', 1, 3); });
  await G(() => window.__imago.skip(3)); await shot('5-appetite');
  await G(() => window.__imago.skip(90)); await shot('5b-appetite-ate');
  // 6. inside out on Salt; 6b its well with a Thing down it; a Bent sack and a Bent shelf's eighth slot under the clock
  await G(async () => { const m = window.__n6, S = m.S, Ct = await import('./src/sim/contacts.js'), R = await import('./src/sim/rules.js'); const b = m.put('Bone', 3, 2); Ct.makeFixture(S, b, R.BECOME.Bone.Press, 'shot'); });
  await G(() => window.__imago.skip(90)); await shot('6-inside-out');
  await G(() => { const m = window.__n6, S = m.S; const v = S.visitorIds.map((id) => S.visitors[id]).find((x) => x.kind === 'appetite'); const t = m.put('Egg', 6, 7); S.occ[t.cell] = 0; t.cell = -1; t.mode = 'wait'; t.owner = { k: 'well', at: v.id };
    S.tools.sack.bent = true; S.tools.shelf.bent = true; S.shelf.push(0); m.shelf('Bone', 7); S.tools.shelf.cycle = { i: 0, at: S.tick + 300 }; });
  await G(() => window.__imago.skip(2)); await shot('6b-well-bent-shelf');
  console.log(errors.length ? 'page errors: ' + errors.join(' | ') : 'no page errors');
} finally { await browser.close(); }
