// flock /tmp/batch-browser.lock node tools/newcomer.mjs  : night one played by touch, as someone who has never seen it.
// It only does what the screen shows: follows the ghost hand, taps what knocks or where the ghost finger taps, throws what lands on the shelf.
import { createRequire } from 'node:module';
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const BASE = 'http://127.0.0.1:8991/index.html';
const OUT = process.env.SHOTS || '/tmp/imago-m1/newcomer';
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
  await shot('00-first-second');
  // 1. the first minute: what moves, when does the ghost hand come
  await page.waitForFunction(() => !!window.__imago.teach.hand, { timeout: 120000, polling: 'raf' });
  const handAt = await tick();
  notes.push(`ghost hand first at ${sec(handAt)}; visitors on the plain then: ${await G(() => window.__imago.state().visitorIds.length)}`);
  await page.waitForFunction(() => window.__imago.teach.hand && window.__imago.teach.hand.p > 0.55, { polling: 'raf' });
  await shot('01-ghost-hand');
  // follow the hand: put the potato where the hand put it
  const to = await G(() => window.__imago.teach.hand.to);
  const L = await G(() => window.__imago.layout());
  const sack = [L.cw / 2, L.toolY + L.tray / 2];
  await drag(sack, [to[0], to[1] + 56]);
  const first = await G(() => { const S = window.__imago.state(); return { tick: S.tick, log: S.log.tonight.slice() }; });
  notes.push(`first throw at ${sec(first.tick)} to cell ${first.log[0] && first.log[0].cell}`);
  // 2. watch: throw at the Usher once it is on the plain, if nothing has been laid yet
  for (let tries = 0; tries < 40; tries++) {
    const st = await G(() => { const I = window.__imago, S = I.state(); const v = S.visitorIds.map((i) => S.visitors[i]).find((v) => v.state === 'walk'); return { lays: S.stats.lays, v: v ? I.sim.cellAt(v.x, v.z) : -1, tick: S.tick }; });
    if (st.lays > 0) break;
    if (st.v < 0) { await waitTick(st.tick + 30); continue; }
    const c = st.v % 7, r = Math.trunc(st.v / 7);
    await drag(sack, [(c + 0.5) * L.cw, L.tableTop + (r + 0.5) * L.ch + 56]);
    notes.push(`threw at the Usher (cell ${st.v}) at ${sec(st.tick)}`);
    await waitTick(st.tick + 40);
  }
  const fishAt = await tick();
  await shot('02-fish-laid');
  // 3. wait for the knock; look at the screen for the ghost finger; tap where it taps
  await page.waitForFunction(() => window.__imago.state().guests.length > 0 || window.__imago.state().over, { timeout: 300000, polling: 'raf' });
  const knockAt = await tick();
  const scene = await G(() => { const I = window.__imago, S = I.state(); const us = S.visitorIds.map((i) => S.visitors[i]).filter((v) => v.state === 'walk').map((v) => (v.z / 65536).toFixed(1)); return { us, finger: !!I.teach.finger }; });
  notes.push(`first knock at ${sec(knockAt)} (${sec(knockAt - fishAt)} after the Fish); Ushers on the plain at rows ${scene.us.join(', ') || 'none'}; ghost finger: ${scene.finger}`);
  await waitTick(knockAt + 45);
  await shot('03-knock');
  await page.touchscreen.tap(L.house.x + L.house.w * 1.7, L.sy - 4); // where the ghost finger taps
  await page.waitForFunction(() => window.__imago.state().shelf.some(Boolean), { timeout: 60000, polling: 'raf' });
  const homeAt = await tick();
  await waitTick(homeAt + 10);
  await shot('04-home');
  // 4. throw what came home at the nearest Usher, again and again, until dawn
  let throwsBack = 0, noTarget = 0;
  while (!(await G(() => window.__imago.state().over))) {
    const st = await G(() => { const I = window.__imago, S = I.state(); const vs = S.visitorIds.map((i) => S.visitors[i]).filter((v) => v.state === 'walk' && v.stack.length).sort((a, b) => a.z - b.z); const slot = S.shelf.findIndex(Boolean); return { tick: S.tick, v: vs[0] ? I.sim.cellAt(vs[0].x, Math.max(0, vs[0].z - 103 * 12)) : -1, slot, ready: S.tick >= S.throwReadyAt, sat: S.tools.shelf.sat.length, phase: S.phase, guests: S.guests.length, latch: S.latchOpen }; });
    if (st.phase === 'dawn') break;
    if (st.sat) { await drag(sack, [L.house.x + L.house.w / 2, L.sy + 56]); notes.push(`the Usher sat on the shelf; roof throw at ${sec(st.tick)}`); await waitTick(st.tick + 30); continue; }
    if (st.slot >= 0 && st.v >= 0 && st.ready) {
      const c = st.v % 7, r = Math.trunc(st.v / 7);
      await drag([(st.slot + 0.5) * L.cw, L.shelfY + L.tray / 2], [(c + 0.5) * L.cw, L.tableTop + (r + 0.5) * L.ch + 56]);
      throwsBack++;
      if (throwsBack === 1) { const t = await tick(); await waitTick(t + 16); await shot('05-thrown-back'); notes.push(`first throw back at ${sec(t)}`); }
    } else if (st.slot >= 0 && st.v < 0) noTarget++;
    await waitTick(st.tick + 45);
  }
  await waitTick(7199);
  await shot('06-dawn');
  const end = await G(() => { const S = window.__imago.state(); return { stats: S.stats, shelf: S.shelf.filter(Boolean).length, guests: S.guests.length, visitors: S.visitorIds.map((i) => S.visitors[i].state) }; });
  notes.push(`throws back ${throwsBack}; checks with a Thing on the shelf and no Usher to throw at: ${noTarget}`);
  notes.push(`end: ${JSON.stringify(end)}`);
  notes.push(`page errors: ${errors.length} ${errors.slice(0, 2).join(' | ')}`);
} finally { await browser.close(); }
for (const n of notes) log('NOTE ' + n);
