// The dog lane's evening pictures, in the room build (?test=1 debug commands, no touches).
//   views: front, profile, three quarters, guilty, carrying the loaf from the front and from
//          behind (run on an old and a new build, for old beside new)
//   verbs: the quiet walk, on a crate, on a sill, in through the window, the hello, the play bow,
//          paws up at the kitchen table (test props: a crate, a wall with a window, a cat-sized block)
// The bridge is asked every 200 ms. Server started outside the lock:
//   flock -w 600 /tmp/batch-browser.lock timeout 200 node test/dog-verbs.mjs <base url> <tag> views|verbs
// Writes $SHOTS/verbs-<tag>-<name>.png (400 x 400)
import { launch, SHOTS } from './harness.mjs';
import fs from 'fs';
const [base, tag = 'x', mode = 'views'] = process.argv.slice(2);
fs.mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const browser = await launch();
const q = (page, c, a) => page.evaluate((c, a) => window.bbQuery(c, a), c, a === undefined ? null : a);
try {
  const page = await browser.newPage();
  const logs = [];
  page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  page.on('console', m => { if (/SCRIPT ERROR/.test(m.text())) logs.push(m.text()); });
  await page.setViewport({ width: 400, height: 400, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await page.goto(base + '?test=1&nohud=1', { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction('window.bbFirstFrame || window.bbFailed', { timeout: 150000, polling: 250 });
  await page.evaluate(() => { const d = document.getElementById('devtag'); if (d) d.style.display = 'none'; });
  const dbg = (a) => q(page, 'debug', a);
  let s = await q(page, 'state');
  const gameWait = async (sec, pred = null, maxMs = 40000) => { const t0 = s.t; const w0 = Date.now(); for (;;) { s = await q(page, 'state'); if ((pred ? pred(s) : s.t >= t0 + sec) || Date.now() - w0 > maxMs) return s; await sleep(200); } };
  const shot = async (name) => { const f = `${SHOTS}/verbs-${tag}-${name}.png`; await page.screenshot({ path: f }); s = await q(page, 'state'); const d = s.dog; console.log(name, JSON.stringify({ pos: d.pos, carrying: d.carrying, quiet: d.quiet, sneaking: d.sneaking, hops: d.step_hops, paws: d.paws_up, took: d.paws_took, hello: d.hello, bow: d.bow, guilty: d.guilty })); };
  await dbg({ hud: false, catchup: 4, watcher_off: true });
  if (mode === 'views') {
    const P = { dog: [-2.4, 0.02, -0.4], yaw: -1.5708 };
    await dbg({ ...P, stop: true, pose: {}, mood: ['pleased'], shot: { yaw_off: 3.14, boom: 1.3, h: 0.5, look_h: 0.42, fov: 42, look_at_lens: true } }); await gameWait(0.8); await shot('front');
    await dbg({ ...P, mood: ['neutral'], shot: { yaw_off: 1.5708, boom: 1.55, h: 0.45, look_h: 0.36, fov: 42 } }); await gameWait(0.8); await shot('profile');
    await dbg({ ...P, mood: ['pleased'], shot: { yaw_off: 2.4, boom: 1.45, h: 0.55, look_h: 0.4, fov: 42, look_at_lens: true } }); await gameWait(0.8); await shot('three-quarters');
    await dbg({ ...P, mood: ['neutral'], caught: true, shot: { yaw_off: 3.4, boom: 1.0, h: 0.62, look_h: 0.42, fov: 42, look_at_lens: true } }); await gameWait(0.5); await shot('guilty');
    await gameWait(1.2);
    // three quarters from behind, sitting (seen from behind and a little to one side), paws up
    await dbg({ ...P, mood: ['pleased'], shot: { yaw_off: 0.8, boom: 1.6, h: 0.65, look_h: 0.38, fov: 42 } }); await gameWait(0.8); await shot('three-quarters-behind');
    await dbg({ ...P, sit: true, mood: ['pleased'], shot: { yaw_off: 0.55, boom: 1.5, h: 0.62, look_h: 0.32, fov: 42 } }); await gameWait(1.0); await shot('sit');
    await dbg({ sit: false }); await gameWait(0.4);
    await dbg({ bun: [3.27, 0.78, -0.1], dog: [3.84, 0.02, -0.1], yaw: 1.5708, stop: true, shot: { yaw_off: 0.75, boom: 1.7, h: 0.85, look_h: 0.62, fov: 46 } });
    await gameWait(0.4);
    await dbg({ paws_up: true }); await gameWait(0.5); await shot('paws-up-behind');
    await gameWait(1.5);
    await dbg({ ...P, give: 'loaf', mood: ['neutral'], shot: { yaw_off: 2.85, boom: 1.35, h: 0.6, look_h: 0.45, fov: 46 } }); await gameWait(0.8); await shot('carry-front');
    await dbg({ shot: { yaw_off: 0.2, boom: 1.7, h: 0.85, look_h: 0.45, fov: 50 } }); await gameWait(0.5); await shot('carry-behind');
    // the worst angle on purpose: low and close behind her rear at a trot, looking up
    await dbg({ ...P, mood: ['pleased'], shot: { yaw_off: 0.12, boom: 0.75, h: 0.1, look_h: 0.45, fov: 70 } });
    await gameWait(0.3);
    await dbg({ move: [0.95, 0] }); await gameWait(0.6); await shot('worst-low-behind');
    await dbg({ stop: true });
  } else {
    const only = mode === 'climb';
    await dbg({ props: [[0.7, 0.45, 0.8, -2.85, 0.225, 1.6], [0.25, 0.9, 1.4, -2.375, 0.45, 1.6], [0.25, 0.7, 0.35, -2.375, 1.25, 1.075],
      [0.25, 0.7, 0.35, -2.375, 1.25, 2.125], [0.25, 0.2, 1.4, -2.375, 1.7, 1.6], [0.18, 0.26, 0.34, -1.2, 0.13, 1.0, 0.55, 0.55, 0.6]] });
    // the quiet walk, the stick part way
    if (!only) {
      await dbg({ dog: [-3.8, 0.02, 0.62], yaw: -1.5708, move: [0.4, 0], shot: { yaw_off: 1.75, boom: 1.6, h: 0.5, look_h: 0.33, fov: 44 } });
      await gameWait(1.6); await shot('quiet-walk');
    }
    // a crate, a sill, the window: the stick held forward, no button. The stick is let go
    // while she is in the air, so she lands and stands (seen from the room's open side)
    const side = { yaw_off: -1.85, boom: 2.2, h: 1.05, look_h: 0.8, fov: 52 };
    await dbg({ dog: [-3.95, 0.02, 1.6], yaw: -1.5708, move: [0.9, 0], shot: side, catchup: 2 });
    await gameWait(0, (st) => st.dog.step_hops >= 1 && st.dog.hopping, 60000);
    await dbg({ stop: true });
    await gameWait(0, (st) => !st.dog.hopping && st.dog.on_floor, 30000); await gameWait(0.3); await shot('on-crate');
    await dbg({ move: [0.9, 0] });
    await gameWait(0, (st) => st.dog.step_hops >= 2 && st.dog.hopping, 60000);
    await dbg({ stop: true });
    await gameWait(0, (st) => !st.dog.hopping && st.dog.on_floor, 30000); await gameWait(0.3); await shot('on-sill');
    await dbg({ move: [0.9, 0], catchup: 4, shot: { yaw_off: -1.1, boom: 2.3, h: 1.1, look_h: 0.5, fov: 54 } });
    await gameWait(0, (st) => st.dog.pos[0] > -2.0 && st.dog.pos[1] < 0.05 && st.dog.on_floor, 40000);
    await dbg({ stop: true }); await gameWait(0.1); await shot('in-the-window');
    if (!only) {
    // the hello and the play bow, toward a cat-sized block
    await dbg({ dog: [-1.78, 0.02, 1.0], yaw: -1.5708, stop: true, shot: { yaw_off: 2.0, boom: 1.5, h: 0.5, look_h: 0.33, fov: 44 } });
    await gameWait(0.4);
    await dbg({ hello: [-1.2, 0.2, 1.0], hello_s: 4.0 }); await gameWait(1.3); await shot('hello');
    await dbg({ bow: 3.0 }); await gameWait(0.7); await shot('play-bow');
    // paws up at the kitchen table's east end: a bun 0.13 m in from its edge
    await dbg({ bun: [3.27, 0.78, -0.1], dog: [3.84, 0.02, -0.1], yaw: 1.5708, stop: true, shot: { yaw_off: 1.35, boom: 1.7, h: 0.85, look_h: 0.62, fov: 46 } });
    await gameWait(0.4);
    await dbg({ paws_up: true }); await gameWait(0.5); await shot('paws-up');
    }
  }
  if (logs.length) console.log('errors', logs.slice(0, 4));
} finally { await browser.close(); }
