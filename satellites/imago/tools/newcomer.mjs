// flock /tmp/batch-browser.lock node tools/newcomer.mjs  : night one played by touch, as someone who has never seen it.
// It only does what the screen shows: follows the ghost hand, taps what knocks or where the ghost finger taps, throws what lands on the shelf.
import { createRequire } from 'node:module';
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const BASE = 'http://127.0.0.1:8991/index.html';
const OUT = process.env.SHOTS || '/tmp/imago-m1b/newcomer';
const W = +(process.env.W || 390), H = +(process.env.H || 844), SPEED = +(process.env.SPEED || 3);
const log = (...a) => console.log(...a);
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu'], protocolTimeout: 180000, timeout: 120000 });
const notes = [];
try {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const G = (fn, ...a) => page.evaluate(fn, ...a);
  const tick = () => G(() => window.__imago.state().tick);
  const waitTick = (n) => page.waitForFunction((n) => window.__imago.state().tick >= n || window.__imago.state().over, { timeout: 300000, polling: 'raf' }, n);
  const shot = async (name) => { const p = `${OUT}/${W}x${H}-${name}.png`; await page.screenshot({ path: p }); log('   shot ' + p); };
  const sec = (t) => (t / 30).toFixed(1) + ' s';
  async function drag(from, to, steps = 16) {
    await page.touchscreen.touchStart(from[0], from[1]);
    for (let i = 1; i <= steps; i++) { await page.touchscreen.touchMove(from[0] + (to[0] - from[0]) * i / steps, from[1] + (to[1] - from[1]) * i / steps); }
    const t = await tick(); await waitTick(t + 4); // a beat to look at the outline
    await page.touchscreen.touchEnd();
  }
  await page.goto(`${BASE}?new&seed=3&speed=${SPEED}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__imago && window.__imago.state().tick > 3, { polling: 'raf' });
  const L = await G(() => window.__imago.layout());
  const sack = [L.cw / 2, L.toolY + L.tray / 2];
  const cellPt = (cell) => [(cell % 7 + 0.5) * L.cw, L.tableTop + (Math.trunc(cell / 7) + 0.5) * L.ch];
  // shots the brief asks for, taken by a watcher between moves: second 150 (mid night) and the first Potato Vine
  const shotsTaken = {};
  async function watchShots() {
    const st = await G(() => { const S = window.__imago.state(); return { tick: S.tick, vine: S.thingIds.some((i) => S.things[i].fix && S.things[i].fix.kind === 'Potato Vine') }; });
    if (st.vine && !shotsTaken.vine) { shotsTaken.vine = 1; await shot('02-first-vine'); notes.push(`first Potato Vine seen at ${sec(st.tick)}`); }
    if (st.tick >= 4500 && !shotsTaken.mid) { shotsTaken.mid = 1; await shot('06-second-150'); }
  }
  // 1. the hand comes at second 4 and drags a potato to the middle of the table: do what it did
  await page.waitForFunction(() => { const h = window.__imago.teach.hand; return h && h.p > 0.3; }, { timeout: 120000, polling: 'raf' });
  const handAt = await G(() => window.__imago.teach.hand.t0);
  await shot('01-second-5');
  const hc = await G(() => window.__imago.teach.hand.cell);
  notes.push(`ghost hand first at ${sec(handAt)}, pointing at cell ${hc}; visitors on the plain: ${await G(() => window.__imago.state().visitorIds.length)}`);
  await page.waitForFunction(() => { const h = window.__imago.teach.hand; return !h || h.p > 0.8; }, { polling: 'raf' });
  const p0 = cellPt(hc);
  await drag(sack, [p0[0], p0[1] + 56]);
  const first = await G(() => { const S = window.__imago.state(); return { tick: S.tick, log: S.log.tonight.slice() }; });
  notes.push(`first throw at ${sec(first.tick)} to cell ${first.log[0] && first.log[0].cell}`);
  // 2. watch; whenever the hand comes back, do what it shows, until something is laid
  let followed = 0;
  for (let guard = 0; guard < 400; guard++) {
    await watchShots();
    const st = await G(() => { const I = window.__imago, S = I.state(), h = I.teach.hand; return { lays: S.stats.lays, tick: S.tick, h: h ? { p: h.p, cell: h.cell, t0: h.t0 } : null, over: S.over }; });
    if (st.lays > 0 || st.over) break;
    if (!st.h || st.h.p < 0.6) { await waitTick(st.tick + 6); continue; }
    const pt = cellPt(st.h.cell);
    await drag(sack, [pt[0], pt[1] + 56]);
    followed++;
    notes.push(`followed the hand (cell ${st.h.cell}, shown at ${sec(st.h.t0)}) at ${sec(st.tick)}`);
    await waitTick(st.tick + 20);
  }
  const fishAt = await tick();
  await waitTick(fishAt + 8);
  await shot('03-first-lay');
  notes.push(`first lay at ${sec(fishAt)} after following the hand ${followed} time(s)`);
  // 3. wait for the knock; tap where the ghost finger taps
  for (let guard = 0; guard < 2000; guard++) {
    await watchShots();
    const g = await G(() => window.__imago.state().guests.length > 0 || window.__imago.state().over);
    if (g) break;
    await waitTick((await tick()) + 15);
  }
  const knockAt = await tick();
  const scene = await G(() => { const I = window.__imago, S = I.state(); const us = S.visitorIds.map((i) => S.visitors[i]).filter((v) => v.state === 'walk').map((v) => (v.z / 65536).toFixed(1)); return { us, finger: !!I.teach.finger }; });
  notes.push(`first knock at ${sec(knockAt)} (${sec(knockAt - fishAt)} after the first lay); Ushers on the plain at rows ${scene.us.join(', ') || 'none'}; ghost finger: ${scene.finger}`);
  await waitTick(knockAt + 30);
  await shot('04-first-knock');
  await page.touchscreen.tap(L.house.x + L.house.w * 1.7, L.sy - 4); // where the ghost finger taps
  await page.waitForFunction(() => window.__imago.state().shelf.some(Boolean), { timeout: 60000, polling: 'raf' });
  const homeAt = await tick();
  await waitTick(homeAt + 10);
  await shot('05-shelf-home');
  notes.push(`first homecoming at ${sec(homeAt)}`);
  // 4. throw what came home at the nearest Usher, again and again, until dawn. The target count is checked every second
  //    by the clock of the game (from the first homecoming to 215 s, with a Thing on the shelf: is there an Usher to throw at?)
  let throwsBack = 0, checks = 0, okChecks = 0, lastCheck = Math.ceil(homeAt / 30) * 30;
  while (!(await G(() => window.__imago.state().over))) {
    await watchShots();
    const st = await G(() => { const I = window.__imago, S = I.state(); const vs = S.visitorIds.map((i) => S.visitors[i]).filter((v) => v.state === 'walk' && v.stack.length).sort((a, b) => a.z - b.z); const slot = S.shelf.findIndex(Boolean); return { tick: S.tick, v: vs[0] ? I.sim.cellAt(vs[0].x, Math.max(0, vs[0].z - vs[0].speed * 16)) : -1, slot, ready: S.tick >= S.throwReadyAt, sat: S.tools.shelf.sat.length, phase: S.phase, guests: S.guests.length, latch: S.latchOpen }; });
    while (lastCheck <= st.tick && lastCheck < 6450) { if (st.slot >= 0) { checks++; if (st.v >= 0) okChecks++; } lastCheck += 30; }
    if (st.phase === 'dawn') break;
    if (st.sat) { await drag(sack, [L.house.x + L.house.w / 2, L.sy + 56]); notes.push(`an Usher sat on the shelf; roof throw at ${sec(st.tick)}`); await waitTick(st.tick + 30); continue; }
    if (st.slot >= 0 && st.v >= 0 && st.ready) {
      const pt = cellPt(st.v);
      await drag([(st.slot + 0.5) * L.cw, L.shelfY + L.tray / 2], [pt[0], pt[1] + 56]);
      throwsBack++;
      if (throwsBack === 1) notes.push(`first throw back at ${sec(await tick())}`);
    }
    await waitTick(st.tick + 45);
  }
  await waitTick(7199);
  await shot('07-dawn');
  const end = await G(() => { const S = window.__imago.state(); return { stats: S.stats, shelf: S.shelf.filter(Boolean).length, guests: S.guests.length, visitors: S.visitorIds.map((i) => S.visitors[i].state) }; });
  notes.push(`throws back ${throwsBack}; from the first homecoming to 215 s, checks with a Thing on the shelf and an Usher to throw at: ${okChecks} of ${checks}`);
  notes.push(`end: ${JSON.stringify(end)}`);
  notes.push(`page errors: ${errors.length} ${errors.slice(0, 2).join(' | ')}`);
} finally { await browser.close(); }
for (const n of notes) log('NOTE ' + n);
