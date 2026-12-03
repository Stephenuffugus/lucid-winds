// flock /tmp/batch-browser.lock node tools/m6ashots.mjs  (server on BASE from satellites/imago, started outside the lock)
// The M6a stills at 412x915 on the flat window: the finger in hand, a press landing, the six Press results, the Twins walking,
// a twin holding a captive, an arch. Scenes are built in the page from the rules' own modules on a frozen night three.
import { createRequire } from 'node:module';
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const BASE = process.env.BASE || 'http://127.0.0.1:8996/';
const OUT = process.env.SHOTS || '/home/codespace/lw-drafts/imago/m6a';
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
  // a fresh night three, empty of visitors, frozen; helpers on window.__m6
  await G(async () => {
    const I = window.__imago; I.freeze(true);
    const W = await import('./src/sim/world.js'), P = await import('./src/sim/place.js'), V = await import('./src/sim/visitors.js'), M = await import('./src/sim/impact.js'), C = await import('./src/sim/commands.js');
    const S = I.state(), N = W.newWorld(11, 3); N.schedule = []; N.tick = 900;
    for (const k of Object.keys(S)) delete S[k]; Object.assign(S, N);
    const put = (fam, c, r) => { const t = W.newThing(S, fam); P.restAt(S, t, r * 7 + c, true); t.settle = 1e9; t.latch.soil = true; return t; };
    const walker = (c, r) => { const t = W.newThing(S, 'Walker'); t.owner = { k: 'world' }; t.mode = 'walk'; t.x = c * 65536 + 32768; t.z = r * 65536 + 32768; t.tx = -1; t.tz = -1; return t; };
    const twins = (col, row) => { V.spawn(S, { type: 'Twins', col, cross: 0 }); const ids = S.visitorIds.slice(-2); for (const id of ids) { S.visitors[id].z = row * 65536 + 32768; S.visitors[id].speed = 0; } return ids.map((id) => S.visitors[id]); };
    const press = (cell) => { S.finger.readyAt = 0; return C.apply(S, { k: 'press', cell }); };
    window.__m6 = { S, put, walker, twins, press, lay: M.lay, W };
  });
  await frames(4);
  // 1. the finger in hand (tapped), a walker on the plain to press
  await G(() => { const m = window.__m6; m.walker(2, 3); m.put('Fish', 5, 5); m.put('Bone', 1, 6); });
  const l = await G(() => window.__imago.layout());
  await page.touchscreen.touchStart(2.5 * l.cw, l.toolY + l.tray / 2); await page.touchscreen.touchEnd();
  await shot('1-finger-in-hand');
  // 2. a press landing: the walker's square tapped, one tick run, the fingertip coming down
  await page.touchscreen.touchStart(2.5 * l.cw, l.tableTop + 3.5 * l.ch); await page.touchscreen.touchEnd();
  await G(() => { window.__imago.skip(1); });
  await page.screenshot({ path: `${OUT}/2-press-landing.png` }); console.log('shot 2-press-landing');
  await new Promise((r) => setTimeout(r, 400));
  await shot('2b-after-press');
  // 3. the six results on one board
  await G(() => {
    const m = window.__m6, S = m.S;
    for (const id of S.thingIds.slice()) { const t = S.things[id]; if (t.owner.k === 'world' && t.mode === 'rest' && !t.fix) S.occ[t.cell] = 0; }
    S.things = {}; S.thingIds = []; S.stats.born = 0; S.occ.fill(0); S.ter = S.ter.map(() => ({ k: 'soil' }));
    const w = m.walker(1, 1); m.press(8);                // Walker -> Egg on (1,1)
    m.put('Egg', 5, 1); m.press(12);                     // Yolk Sun on (5,1)
    m.put('Bone', 1, 5); m.press(36);                    // Salt round (1,5)
    m.put('Plant', 3, 3); m.press(24);                   // Welcome Tongue on (3,3)
    m.put('Tuber', 5, 4); m.press(33);                   // The Apology on (5,4)
    m.put('Fish', 4, 6); m.press(46);                    // Three Little Excuses round (4,6)
    m.put('Fish', 1, 4);                                 // a Fish resting on the Salt
    S.finger.readyAt = S.tick + 40;
  });
  await shot('3-six-results');
  // 4. the Twins walking, with things resting near them
  await G(() => {
    const m = window.__m6, S = m.S;
    S.things = {}; S.thingIds = []; S.stats.born = 0; S.occ.fill(0); S.ter = S.ter.map(() => ({ k: 'soil' }));
    S.visitors = {}; S.visitorIds = []; S.finger.readyAt = 0;
    m.twins(1, 5); m.put('Bone', 5, 3); m.put('Tuber', 3, 2); m.put('Egg', 0, 1);
    for (const id of S.visitorIds) S.visitors[id].speed = 0;
  });
  await shot('4-twins-walking');
  // 5. hit the left twin: the right one reaches for the Bone and holds it (the reach is shown 20 ticks)
  await G(() => { const m = window.__m6, S = m.S, [A] = S.visitorIds.map((id) => S.visitors[id]); const s = m.W.newThing(S, 'Tuber', { owner: { k: 'jar' } }); S.jar = s.id; m.lay(S, A, s, 6 * 7 + 1); });
  await shot('5a-twin-reaching');
  await G(() => { window.__m6.S.tick += 25; });
  await shot('5b-twin-holding-captive');
  // 6. the left twin emptied: an arch; a walker about to go through it
  await G(() => { const m = window.__m6, S = m.S, [A] = S.visitorIds.map((id) => S.visitors[id]); const s = S.things[S.jar]; S.tick += 40; m.lay(S, A, s, 6 * 7 + 1); m.walker(1, 6); });
  await shot('6-arch');
  // 7. a twin sitting on the window latch; 8. an Usher held by The Apology
  await G(() => {
    const m = window.__m6, S = m.S, [, B] = S.visitorIds.map((id) => S.visitors[id]);
    B.state = 'sit'; S.tools.latch.sat = [B.id];
    m.put('Tuber', 3, 4); m.press(31);
    const W = m.W; const V = window.__imago.sim; S.tick += 1;
  });
  await G(async () => { const m = window.__m6, S = m.S, Vm = await import('./src/sim/visitors.js'); Vm.spawn(S, { type: 'Usher', col: 3, cross: 0 }); const u = S.visitors[S.visitorIds[S.visitorIds.length - 1]]; u.z = 4 * 65536 + 32768; u.speed = 0; const g = S.ter[31]; if (g.k === 'fix') { S.things[g.id].fix.caught = u.id; S.things[g.id].fix.until = S.tick + 120; u.heldUntil = S.tick + 120; } });
  await shot('7-twin-on-latch-and-apology-holding');
  const de = await G(() => window.__imagoDrawErrors || []);
  console.log('page errors: ' + JSON.stringify(errors) + ' draw errors: ' + JSON.stringify(de));
} finally { await browser.close(); }
