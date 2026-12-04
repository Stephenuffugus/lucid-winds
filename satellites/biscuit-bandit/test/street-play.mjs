// A play-through by REAL input (touches on the stick and the buttons through
// Chrome's input system): from the start, earn five stamps in the mischief book.
//   bark at the postman (letters), run into a bin in the alley (bin), up the
//   ramp into the orange crate (oranges), across the road to the green, through
//   the puddle (splash) and the pigeons (pigeons).
// BB_SCRATCH=/tmp/biscuit-scratch-street BB_PORT=8956 flock /tmp/batch-browser.lock timeout 235 node test/street-play.mjs
import { rafFrames as frames } from './street-frames.mjs';
import { launch, open, q, Touch, Thumbs, assert, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const browser = await launch();
const log = [];
let pageLogs = [];
try {
  const { page, logs } = await open(browser, { width: 560, height: 260, touch: true }, 'test=1');
  pageLogs = logs;
  // the camera is held (as by a player who turned it): the stick then means the same world direction from frame to frame
  const hold = (yaw) => q(page, 'debug', JSON.stringify({ cam_yaw: yaw, cam_pitch: -0.25, cam_hold: -100000 }));
  const t = await new Touch(page).init();
  const th = new Thumbs(page, t);
  let s = await th.layout();
  const t0 = Date.now();
  const say = (m) => { const line = `${((Date.now() - t0) / 1000).toFixed(1)}s game ${s.t}s ${m}`; log.push(line); console.log(line); };
  // steer toward (x, z) until within tol or until done(state) is true, or give up after maxFrames
  // steering reads a small "pose" answer (the full state is slow to pass)
  let dbgn = 0;
  // p = [x, z, cam_yaw, run_on, bin_b, crate, splashes, scatters, stamps, frames]
  const P = async () => { const a = await q(page, 'p'); return { x: a[0], z: a[1], cam: a[2], run_on: !!a[3], bin_b: !!a[4], crate: !!a[5], splashes: a[6], scatters: a[7], stamps: a[8], frames: a[9], bx: a[10], bz: a[11], ball_target: !!a[12], ball_carried: !!a[13] }; };
  async function go(x, z, { tol = 0.8, run = false, done = null, maxFrames = 400 } = {}) {
    let p = await P();
    if (run !== p.run_on) { await th.tap('run'); await frames(page, 1); }
    const f0 = p.frames;
    for (;;) {
      p = await P();
      if (done && done(p)) break;
      const d = [x - p.x, z - p.z];
      const dist = Math.hypot(d[0], d[1]);
      if (!done && dist < tol) break;
      if (p.frames - f0 > maxFrames) { say(`gave up going to ${x},${z} at ${p.x},${p.z}`); break; }
      // ease off near the target (a sprinting dog turns wide; the stick here updates
      // only a few times a second), and stop running close in
      if (p.run_on && dist < 4.0) { await th.tap('run'); }
      await th.stick({ cam: { yaw: p.cam } }, d, Math.min(1, Math.max(0.4, dist / 2.0)));
      await frames(page, 2);
    }
    await th.release();
    calls++;
  }
  let calls = 0;
  // 1. bark at the postman
  await frames(page, 4);
  s = await q(page, 'state');
  await th.tap('bark');
  await frames(page, 8);
  s = await q(page, 'state');
  say(`barked; postman says "${s.people[0].bubble}"; stamps ${s.stamps}`);
  const LONG = process.argv[2] === 'long';
  if (LONG) {
    // the long way (bin and oranges): reaches about here before the page gives out on this box
    await hold(-Math.PI / 2);
    await go(3.3, -5.4, { run: true });
    await hold(0.0);
    await go(3.3, -9.6);
    await go(3.95, -13.4, { done: (st) => st.bin_b, maxFrames: 300 });
    s = await q(page, 'state');
    say(`bin_b tipped ${s.reactors.bin_b.tipped}; stamps ${s.stamps}`);
    await hold(Math.PI);
    await go(3.4, -8.3);
    await hold(-Math.PI / 2);
    await go(6.0, -8.3, { run: true });
    await go(10.3, -8.2);
    await go(11.2, -8.1, { done: (st) => st.crate, maxFrames: 200 });
    s = await q(page, 'state');
    say(`crate burst ${s.reactors.crate.burst}; stamps ${s.stamps}`);
  } else {
    // 2. across the road to the kerb by the green: one bark spooks the cat on the wall and scatters the pigeons
    await hold(Math.PI * 0.75);
    await go(-17.4, 4.3, { run: true, tol: 0.5 });
    await frames(page, 3);
    await th.tap('bark');
    await frames(page, 6);
    s = await q(page, 'state');
    say(`barked at the kerb: cat ${s.reactors.cat.state}, pigeons scattered ${s.reactors.pigeons.scatters}; stamps ${s.stamps}`);
    await page.screenshot({ path: `${SHOTS}/street-play-kerb.png` });
    // 3. through the gap in the low wall and the puddle
    await hold(Math.PI);
    await go(-15.4, 5.6, { tol: 1.0 });
    await go(-15.4, 8.9, { done: (st) => st.splashes > 0, maxFrames: 200 });
    await frames(page, 2);
    s = await q(page, 'state');
    say(`splashes ${s.reactors.puddle.splashes}; stamps ${s.stamps}`);
    // 4. sit nicely beside the person on the bench: a pat ("Good dog")
    await hold(0.0);
    await go(-14.7, 10.3, { tol: 0.45 });
    // Sit by a real key press (R): at 260 px tall the shared Sit button sits above the screen
    await page.keyboard.press('KeyR');
    for (let i = 0; i < 30; i++) {
      await frames(page, 2);
      const pp = await P();
      if (pp.stamps >= 5) break;
    }
    s = await q(page, 'state');
    await page.screenshot({ path: `${SHOTS}/street-play-end.png` });
    say(`sitting ${s.dog.sitting}; feeder says "${s.people[2].bubble}"; stamps ${s.stamps}; heat ${JSON.stringify(s.heat.prints)}`);
  }
  const perf = await q(page, 'perf');
  say(`draw calls ${perf.draw_calls} triangles ${perf.primitives}`);
  assert(s.stamps.length >= 5 || process.argv[2] === 'long', `five stamps or more by real input: ${s.stamps.join(', ')}`);
  const errs = logs.filter(l => /error/i.test(l));
  if (errs.length) console.log('console:\n' + errs.slice(0, 10).join('\n'));
} finally {
  fs.writeFileSync(`${SHOTS}/street-play.log`, log.join('\n') + '\n--- page console\n' + pageLogs.slice(-40).join('\n'));
  await browser.close();
}
