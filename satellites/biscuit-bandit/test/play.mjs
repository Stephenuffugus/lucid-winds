// The play script: carries all three foods to the bed by REAL input (multi-touch
// through Chrome: the stick under the left thumb, buttons under the right),
// steering by what the game publishes (positions, camera yaw, the watcher's
// routine), never by moving things itself. Waits are counted in game frames.
// Usage (server running): flock /tmp/batch-browser.lock timeout 230 node test/play.mjs [WxH]
import { launch, open, q, frames, assert, Touch, Thumbs, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const [W, H] = (process.argv[2] || '480x222').split('x').map(Number);
const CATCHUP = process.argv[3] || '12';
const browser = await launch();
const log = (...a) => console.log(...a);
try {
  const { page, firstFrameMs } = await open(browser, { width: W, height: H, touch: true }, 'catchup=' + CATCHUP);
  const touch = await new Touch(page).init();
  const th = new Thumbs(page, touch);
  const L = await q(page, 'layout');
  let s = await th.layout();
  const t0 = s.t, wall0 = Date.now();
  log('loaded, first frame', Math.round(firstFrameMs), 'ms; gap', L.gap_width);
  const gm = L.gap_mid, gu = L.gap_dir;
  const G1 = [gm[0] - gu[0] * 0.9, 0, gm[2] - gu[2] * 0.9];   // living room side of the door gap
  const G2 = [gm[0] + gu[0] * 0.9, 0, gm[2] + gu[2] * 0.9];   // kitchen side
  const BA = [L.bed[0], 0, L.bed[2] + 0.75];                    // just south of the bed
  const L1 = [-1.4, 0, 0.5];                                    // west of the coat stand, clear of the wall for a long loaf
  const K1 = [2.6, 0, 1.35], K2 = [1.25, 0, 0.95];              // south of the table and chairs
  const SA = [L.stool[0] - 0.75, 0, L.stool[2]];                // in front of the stool
  const SS = [L.sausages[0] - 0.62, 0, L.sausages[2]];          // in front of the hanging string
  const PA = [L.platter[0], 0, L.platter[2] + 0.7];             // in front of the bench
  let iters = 0;

  async function drive(target, { tol = 0.22, mag = 1, max = 500, label = '' } = {}) {
    for (let i = 0; i < max; i++) {
      s = await q(page, 'state'); iters++;
      const p = s.dog.pos;
      const d = [target[0] - p[0], target[2] - p[2]];
      const dist = Math.hypot(d[0], d[1]);
      if (dist < tol) return s;
      const m = dist < 0.9 ? Math.max(0.42, mag * dist / 0.9) : mag;
      await th.stick(s, d, m);
      await frames(page, 1);
    }
    throw new Error('drive timed out: ' + label + ' at ' + JSON.stringify(s.dog.pos));
  }
  async function path(pts, opts) { for (const p of pts) await drive(p, opts); }
  async function face(dir, n = 4) {
    for (let i = 0; i < n; i++) { s = await q(page, 'state'); await th.stick(s, dir, 0.3); await frames(page, 1); }
    await th.release(); await frames(page, 2);
    s = await q(page, 'state');
  }
  // the watcher faces the counter (routine steps 1 and 5) with at least `need` s left
  const DUR = { 1: 7.0, 5: 6.0 };
  async function waitWindow(need, label, steps = [1, 5]) {
    const f0 = s.frames;
    for (;;) {
      s = await q(page, 'state');
      const w = s.watcher;
      if (w.state === 'routine' && steps.includes(w.step) && DUR[w.step] && DUR[w.step] - w.step_t >= need && Math.abs(w.yaw + Math.PI / 2) < 0.15) return;
      if (s.frames - f0 > 3000) throw new Error('no safe window: ' + label);
      await frames(page, 3);
    }
  }
  async function grab(expect) {
    s = await q(page, 'state');
    assert(s.dog.target === expect, `the ${expect} is highlighted before the press (target "${s.dog.target}")`);
    await th.tap('grab'); await frames(page, 2);
    s = await q(page, 'state');
    assert(s.dog.carrying === expect, `grabbed the ${expect} with the Grab button`);
  }
  const phase = (m) => log(`[${((Date.now() - wall0) / 1000).toFixed(0)} s wall, game ${(s.t - t0).toFixed(1)} s] ${m}`);
  async function deliver(k) {
    phase('carrying the ' + k + ' home');
    await path([L1], { tol: 0.3 });
    await drive(BA, { tol: 0.18, mag: 0.8 });
    await face([0, -1], 5);
    await th.tap('grab'); await frames(page, 3);
    s = await q(page, 'state');
    assert(s.items[k].state === 'delivered', `${k} is on the bed (game time ${(s.t - t0).toFixed(1)} s)`);
  }

  // 1. The loaf: through the gap, up on the stool, wait for the cook's back, home.
  phase('to the kitchen');
  await path([G1, G2, K2, K1], { tol: 0.3 });
  phase('at the stool');
  await drive(SA, { tol: 0.15, mag: 0.7 });
  await face([1, 0], 3);
  s = await q(page, 'state'); await th.stick(s, [1, 0], 0.5); await frames(page, 1);
  await th.tap('jump');
  for (let i = 0; i < 14; i++) {
    s = await q(page, 'state');
    const d = [L.stool[0] - s.dog.pos[0], L.stool[2] - s.dog.pos[2]];
    await th.stick(s, Math.hypot(...d) > 0.12 ? d : [1, 0], Math.hypot(...d) > 0.12 ? 0.45 : 0.2);
    await frames(page, 1);
  }
  await face([1, 0], 4);
  assert(s.dog.pos[1] > 0.55, 'jumped up onto the stool (dog at ' + s.dog.pos[1] + ' m)');
  phase('on the stool, waiting for the watcher to face the counter');
  // beside the cook the loaf is in plain view: take it while they are at the sink
  await waitWindow(4.5, 'loaf', [5]);
  await grab('loaf');
  await path([SA, K1, K2, G2], { tol: 0.3 });
  // crosswise, the loaf catches on the gap: the Turn button appears
  let bumped = false;
  for (let i = 0; i < 60 && !bumped; i++) {
    s = await q(page, 'state');
    if (s.dog.turn_prompt) { bumped = true; break; }
    await th.stick(s, [-gu[0], -gu[2]], 0.8); await frames(page, 1);
  }
  await th.release();
  assert(bumped, 'the crosswise loaf caught on the door gap and the Turn button showed');
  await page.screenshot({ path: SHOTS + '/play-loaf-gap.png' });
  await th.tap('turn'); await frames(page, 2);
  s = await q(page, 'state');
  assert(s.dog.orient === 'end', 'Turn swung the loaf end-first');
  await path([G1], { tol: 0.3 });
  await deliver('loaf');

  // 2. The sausages: hanging off the table end, near the door.
  phase('to the sausages');
  await path([L1, G1, G2], { tol: 0.3 });
  await drive(SS, { tol: 0.12, mag: 0.6 });
  await face([1, 0], 4);
  await waitWindow(3.5, 'sausages');
  await grab('sausages');
  await path([G2, G1], { tol: 0.3 });
  s = await q(page, 'state');
  log('sausages: links on the floor', s.items.sausages.floor_links, 'max swing', s.items.sausages.max_swing);
  await deliver('sausages');

  // 3. The platter: slow, and no sprinting so the buns stay on.
  phase('to the platter');
  await path([L1, G1, G2], { tol: 0.3 });
  await drive(PA, { tol: 0.12, mag: 0.6 });
  await face([0, -1], 4);
  // slow and fiddly at the gap: wait for the long window at the counter
  await waitWindow(6.0, 'platter', [1]);
  await grab('platter');
  await path([G2, G1], { tol: 0.3 });
  await deliver('platter');
  s = await q(page, 'state');
  assert(s.platter_count === 3, 'all three buns arrived on the platter');
  await frames(page, 6);
  s = await q(page, 'state');
  assert(s.won === true && s.ui.won === true, 'the end card shows: all three are home');
  await page.screenshot({ path: SHOTS + '/play-won.png' });
  log(`DONE: game time ${(s.t - t0).toFixed(1)} s, wall ${((Date.now() - wall0) / 1000).toFixed(0)} s, ${iters} steering steps, Hey count ${s.watcher.hey}, barks ${s.dog.barks}, jumps ${s.dog.jumps}`);
} finally { await browser.close(); }
