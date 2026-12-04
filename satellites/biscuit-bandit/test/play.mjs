// The play script: carries all three foods to the bed by REAL input (multi-touch
// through Chrome: the stick under the left thumb, buttons under the right),
// steering by what the game publishes (positions, camera yaw, the watcher's
// routine), never by moving things itself. Waits are counted in game frames.
// The headless twin is the full_round case in game/test/rules_test.gd.
// The software-drawn browser runs at 2 to 4 frames a second, so one run carries ONE food and
// a full round is three runs (each under the four minute lock); a later run starts with the
// earlier foods already on the bed (set by the ?test=1 debug command, said in its log).
// Usage (server running): flock /tmp/batch-browser.lock timeout 230 node test/play.mjs loaf|sausages|platter [WxH] [catchup]
import { launch, open, q, frames, assert, Touch, Thumbs, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const PART = process.argv[2] || 'loaf';
const [W, H] = (process.argv[3] || '480x222').split('x').map(Number);
const CATCHUP = process.argv[4] || '10';
const ORDER = ['loaf', 'sausages', 'platter'];
const browser = await launch();
const log = (...a) => console.log(...a);
try {
  const { page, firstFrameMs } = await open(browser, { width: W, height: H, touch: true }, 'test=1&catchup=' + CATCHUP);
  const touch = await new Touch(page).init();
  const th = new Thumbs(page, touch);
  const L = await q(page, 'layout');
  let s = await th.layout();
  const before = ORDER.slice(0, ORDER.indexOf(PART));
  if (before.length) { await q(page, 'debug', { deliver: before }); log('setup: already home from earlier runs:', before.join(', ')); }
  s = await q(page, 'state');
  const t0 = s.t, wall0 = Date.now();
  let lastT = s.t, dtIter = 0.3;
  log('loaded, first frame', Math.round(firstFrameMs), 'ms; gap', L.gap_width);
  const gm = L.gap_mid, gu = L.gap_dir;
  const G1 = [gm[0] - gu[0] * 0.9, 0, gm[2] - gu[2] * 0.9];   // living room side of the door gap
  const G2 = [gm[0] + gu[0] * 0.9, 0, gm[2] + gu[2] * 0.9];   // kitchen side
  const BA = [L.bed[0], 0, L.bed[2] + 0.75];                    // just south of the bed
  const L1 = [-1.4, 0, 0.5];                                    // west of the coat stand, clear of the wall for a long loaf
  const K1 = [2.6, 0, 1.55], K2 = [1.25, 0, 1.15];              // south of the table and chairs
  const SA = [L.stool[0] - 0.75, 0, L.stool[2]];                // in front of the stool
  const SS = [L.sausages[0] - 0.62, 0, L.sausages[2]];          // in front of the hanging string
  const PA = [L.platter[0], 0, L.platter[2] + 0.7];             // in front of the bench
  let iters = 0;

  async function drive(target, { tol = 0.22, mag = 1, max = 220, label = '' } = {}) {
    for (let i = 0; i < max; i++) {
      s = await q(page, 'state'); iters++;
      dtIter = 0.7 * dtIter + 0.3 * Math.max(0.05, s.t - lastT); lastT = s.t;
      const p = s.dog.pos;
      const d = [target[0] - p[0], target[2] - p[2]];
      const dist = Math.hypot(d[0], d[1]);
      if (dist < tol) { if (i > 25) log(`  slow leg to ${target.map(v => v.toFixed(2))}: ${i} steps`); return s; }
      // A few steering updates a second: never let the dog cover more than
      // about 0.4 m between two looks, and ease off near the point.
      const vmax = Math.min(0.4 / dtIter, dist / Math.max(dtIter, 0.05) * 0.8);
      const vm = vmax >= 1.6 ? 0.55 + 0.35 * Math.min(1, (vmax - 1.6) / 2.0) : 0.55 * vmax / 1.6;
      const m = Math.max(0.2, Math.min(mag, vm));
      await th.stick(s, d, m);   // the next state read waits for the next frame
    }
    throw new Error('drive timed out: ' + label + ' at ' + JSON.stringify(s.dog.pos));
  }
  async function path(pts, opts) { for (const p of pts) await drive(p, opts); }
  // fine moves (the hop, the gap, the grabs): fewer physics steps per drawn frame,
  // so the thumb gets more looks per game second. The game's rules are unchanged.
  const precise = async (on) => { await q(page, 'debug', { catchup: on ? 2 : +CATCHUP }); };
  async function face(dir, n = 4) {
    for (let i = 0; i < n; i++) { s = await q(page, 'state'); await th.stick(s, dir, 0.16); }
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
    await path([L1], { tol: 0.4 });
    await precise(true);
    await drive(BA, { tol: 0.18, mag: 0.8 });
    await face([0, -1], 8);
    await th.tap('grab'); await frames(page, 3);
    s = await q(page, 'state');
    if (s.items[k].state !== 'delivered') {
      // missed the bed: a player picks it up, steps closer and puts it down again
      log('  missed the bed: dog', JSON.stringify(s.dog.pos), 'yaw', s.dog.yaw, 'item', JSON.stringify(s.items[k]), 'guilty', s.dog.guilty, 'hey', s.watcher.hey, 'last hey', JSON.stringify(s.watcher.last_hey));
      await frames(page, 2);
      s = await q(page, 'state');
      if (s.dog.target === k) { await th.tap('grab'); await frames(page, 2); }
      await drive([BA[0], 0, BA[2] - 0.15], { tol: 0.12, mag: 0.5 });
      await face([0, -1], 8);
      await th.tap('grab'); await frames(page, 3);
      s = await q(page, 'state');
    }
    assert(s.items[k].state === 'delivered', `${k} is on the bed (game time ${(s.t - t0).toFixed(1)} s)`);
    await precise(false);
  }

  if (PART === 'loaf') {
  // 1. The loaf: through the gap, up on the stool, wait for the cook's back, home.
  phase('to the kitchen');
  await path([G1, G2, K2, K1], { tol: 0.4 });
  phase('at the stool');
  await drive(SA, { tol: 0.15, mag: 0.7 });
  // hop up: walk at the stool and press Jump at about 0.7 m; a player tries again if it misses
  await precise(true);
  for (let attempt = 0; attempt < 4; attempt++) {
    await drive([L.stool[0] - 1.3, 0, L.stool[2]], { tol: 0.15, mag: 0.6 });
    await face([1, 0], 6);
    let jumped = false;
    for (let i = 0; i < 80; i++) {
      s = await q(page, 'state');
      if (!jumped && s.dog.pos[0] > L.stool[0] - 0.72) { await th.tap('jump'); jumped = true; }
      const d = [L.stool[0] - s.dog.pos[0], L.stool[2] - s.dog.pos[2]];
      if (jumped && s.dog.on_floor && s.dog.pos[1] > 0.55 && Math.hypot(...d) < 0.12) break;
      if (jumped && s.dog.on_floor && s.dog.pos[1] < 0.3 && i > 20) break;
      await th.stick(s, Math.hypot(...d) > 0.1 ? d : [1, 0], jumped ? 0.3 : 0.5);
    }
    await face([1, 0], 4);
    if (s.dog.pos[1] > 0.55) break;
    log('  missed the stool, again (at ' + JSON.stringify(s.dog.pos) + ')');
  }
  assert(s.dog.pos[1] > 0.55, 'jumped up onto the stool (dog at ' + s.dog.pos[1] + ' m)');
  phase('on the stool, waiting for the watcher to face the counter');
  // beside the cook the loaf is in plain view: take it while they are at the sink
  await waitWindow(4.5, 'loaf', [5]);
  await grab('loaf');
  // hide under the table (cover) and wait there for the cook's next turned back:
  // a thumb that looks only a few times a second is too slow to reach the door in one go
  await drive(SA, { tol: 0.3, mag: 0.6 });
  await path([[L.table[0] + 1.05, 0, L.table[2]], [L.table[0] + 0.2, 0, L.table[2]]], { tol: 0.3, mag: 0.6 });
  s = await q(page, 'state');
  assert(s.dog.in_cover && s.dog.carrying === 'loaf', 'under the table with the loaf (cover)');
  phase('under the table, waiting');
  await waitWindow(6.0, 'loaf escape', [1]);
  await path([[L.table[0] - 1.0, 0, L.table[2]], G2], { tol: 0.35, mag: 0.7 });
  // crosswise, the loaf catches on the gap: the Turn button appears
  let bumped = false;
  for (let tries = 0; tries < 3 && !bumped; tries++) {
    if (tries) { log('  no catch yet (dog at ' + JSON.stringify(s.dog.pos) + '), lining up again'); await drive(G2, { tol: 0.2, mag: 0.6 }); }
    for (let i = 0; i < 60 && !bumped; i++) {
      s = await q(page, 'state');
      if (s.dog.turn_prompt) { bumped = true; break; }
      await th.stick(s, [-gu[0], -gu[2]], 0.8); await frames(page, 1);
    }
  }
  await th.release();
  assert(bumped, 'the crosswise loaf caught on the door gap and the Turn button showed');
  await page.screenshot({ path: SHOTS + '/play-loaf-gap.png' });
  await th.tap('turn'); await frames(page, 2);
  s = await q(page, 'state');
  assert(s.dog.orient === 'end', 'Turn swung the loaf end-first');
  await path([G1], { tol: 0.4 });
  await precise(false);
  await deliver('loaf');

  }
  if (PART === 'sausages') {
  // 2. The sausages: hanging off the table end, near the door.
  phase('to the sausages');
  await path([G1, G2], { tol: 0.4 });
  await precise(true);
  await drive(SS, { tol: 0.12, mag: 0.6 });
  await face([1, 0], 8);
  await waitWindow(3.5, 'sausages');
  await grab('sausages');
  await precise(false);
  await path([G2, G1], { tol: 0.4 });
  s = await q(page, 'state');
  log('sausages: links on the floor', s.items.sausages.floor_links, 'max swing', s.items.sausages.max_swing);
  await deliver('sausages');

  }
  if (PART === 'platter') {
  // 3. The platter: slow, and no sprinting so the buns stay on.
  phase('to the platter');
  await path([G1, G2], { tol: 0.4 });
  await precise(true);
  await drive(PA, { tol: 0.12, mag: 0.6 });
  await face([0, -1], 8);
  // slow and fiddly at the gap: wait for the long window at the counter
  await waitWindow(6.0, 'platter', [1]);
  await grab('platter');
  // the round platter must line up with the gap: keep the fine steering through it
  await path([G2, G1], { tol: 0.4 });
  await precise(false);
  await deliver('platter');
  s = await q(page, 'state');
  assert(s.platter_count === 3, 'all three buns arrived on the platter');
  await frames(page, 6);
  s = await q(page, 'state');
  assert(s.won === true && s.ui.won === true, 'the end card shows: all three are home');
  await page.screenshot({ path: SHOTS + '/play-won.png' });
  }
  log(`DONE ${PART}: game time ${(s.t - t0).toFixed(1)} s, wall ${((Date.now() - wall0) / 1000).toFixed(0)} s, ${iters} steering steps, Hey count ${s.watcher.hey}, barks ${s.dog.barks}, jumps ${s.dog.jumps}`);
} finally { await browser.close(); }
