// The DOG lane's pictures for step 10 (brief 114, the feel), from the PLAYER'S camera with
// the touch controls on, on the room build (?test=1 debug commands). Each mode under two minutes:
//   layout: the screen at 844x390, 667x375 and a tablet (1024x768) with the paw up (someone in
//           reach) and the sneak mark, the layout written beside the pictures (the sheet draws
//           the 48 px boxes from it); the Actions panel opened by a real touch.
//   moves:  slow motion (one physics step a drawn frame): the crouch and jump, the lean, the
//           skid with dust (the ground held at gravel), the ears lagging, the sneak.
//   steal:  the steal in six frames from her side, the caught look, the kitchen corner, the worst
//           angle on purpose (the lens held toward the corner she faces).
// Server started outside the lock, its build checked by sha1 first:
//   flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/dog-feel.mjs <base url> layout|moves|steal
// Writes $SHOTS/feel-<name>.png and feel-<name>.json (the state at the shot).
import { launch, SHOTS } from './harness.mjs';
import fs from 'fs';
const [base, mode = 'layout'] = process.argv.slice(2);
fs.mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const browser = await launch();
const q = (page, c, a) => page.evaluate((c, a) => window.bbQuery(c, a), c, a === undefined ? null : a);
const t00 = Date.now();
try {
  const page = await browser.newPage();
  const logs = [];
  page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  page.on('console', m => { if (/SCRIPT ERROR/.test(m.text())) logs.push(m.text()); });
  await page.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true, isLandscape: true, deviceScaleFactor: 1 });
  await page.goto(base + '?test=1', { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction('window.bbFirstFrame || window.bbFailed', { timeout: 150000, polling: 250 });
  await page.evaluate(() => { const d = document.getElementById('devtag'); if (d) d.style.display = 'none'; });
  const dbg = (a) => q(page, 'debug', a);
  let s = await q(page, 'state');
  const gameWait = async (sec, maxMs = 20000) => { const t0 = s.t; const w0 = Date.now(); for (;;) { s = await q(page, 'state'); if (s.t >= t0 + sec || Date.now() - w0 > maxMs) return s; await sleep(200); } };
  const steps = async (n, maxMs = 15000) => { const f0 = s.frames; const w0 = Date.now(); for (;;) { s = await q(page, 'state'); if (s.frames >= f0 + n || Date.now() - w0 > maxMs) return s; await sleep(120); } };
  const shot = async (name) => {
    await page.screenshot({ path: `${SHOTS}/feel-${name}.png` });
    s = await q(page, 'state');
    fs.writeFileSync(`${SHOTS}/feel-${name}.json`, JSON.stringify({ t: s.t, frames: s.frames, vp: page.viewport(), ui: s.ui, dog: { pos: s.dog.pos, speed: s.dog.speed, gait: s.dog.gait, ch: s.dog.ch, steal: s.dog.steal, sneak_on: s.dog.sneak_on }, cam: s.cam }));
    console.log(((Date.now() - t00) / 1000).toFixed(0) + 's', name, 't', s.t, 'speed', s.dog.speed, 'cam', JSON.stringify(s.cam.pos));
  };
  const P = [-2.6, 0.02, 1.0];
  const H = -1.5708;                       // she faces +x
  await dbg({ catchup: 12, watcher_off: true, cam_open: false, cam_goal: false });
  if (mode === 'layout') {
    for (const [w, h, tag] of [[844, 390, 'phone'], [667, 375, 'small'], [1024, 768, 'tablet']]) {
      await page.setViewport({ width: w, height: h, isMobile: true, hasTouch: true, isLandscape: true, deviceScaleFactor: 1 });
      await sleep(900);
      await page.touchscreen.tap(Math.round(w * 0.55), Math.round(h * 0.45)); await sleep(300);
      await dbg({ greeters_clear: 1, props: [], dog: P, yaw: H, stop: true });
      await dbg({ greeter: [P[0] + 1.5, 0.0, P[2] - 0.3, 'pat', H + Math.PI] });
      if (tag === 'small') await dbg({ call: ['set_sneak', true] });
      await gameWait(1.2, 12000);
      await shot('layout-' + tag);
      if (tag === 'small') await dbg({ call: ['set_sneak', false] });
    }
    await page.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true, isLandscape: true, deviceScaleFactor: 1 });
    await sleep(900);
    s = await q(page, 'state');
    const ac = s.ui.buttons.actions.c;
    await page.touchscreen.tap(Math.round(ac[0]), Math.round(ac[1])); await sleep(1200);
    await shot('panel');
    await page.touchscreen.tap(8, 382); await sleep(500);
  } else if (mode === 'moves') {
    await page.touchscreen.tap(470, 170); await sleep(300);
    // the crouch and the jump, step by step
    await dbg({ greeters_clear: 1, props: [], dog: P, yaw: H, stop: true, cam_yaw: H + 0.9, cam_hold: -6 }); await gameWait(0.8, 8000);
    await dbg({ catchup: 1 });
    await dbg({ call: ['jump'] }); await steps(1); await shot('jump-1');
    await steps(2); await shot('jump-3');
    await steps(4); await shot('jump-7');
    await steps(9); await shot('jump-16');
    await dbg({ catchup: 12 }); await gameWait(0.8, 6000);
    // the lean: a trot, then a hard turn
    await dbg({ dog: [-3.6, 0.02, 1.4], yaw: H, stop: true }); await gameWait(0.3, 6000);
    await dbg({ move: [0.75, 0.0] }); await gameWait(0.9, 8000);
    await dbg({ catchup: 1, move: [0.1, -0.75] }); await steps(5); await shot('lean');
    await dbg({ catchup: 12, stop: true }); await gameWait(0.6, 6000);
    // the skid with dust on gravel, the ears streaming and lagging
    await dbg({ ground: 'gravel', dog: [-3.8, 0.02, 1.9], yaw: H, stop: true }); await gameWait(0.3, 6000);
    await dbg({ move: [1.0, 0.0, true] });
    { const w0 = Date.now(); for (;;) { s = await q(page, 'state'); if (s.dog.speed >= 5.2 || s.dog.pos[0] >= 2.6 || Date.now() - w0 > 30000) break; await sleep(150); } }
    await dbg({ catchup: 1, move: [-1.0, 0.25, true] }); await steps(4); await shot('skid-4');
    await steps(7); await shot('skid-11');
    await steps(12); await shot('skid-23');
    await dbg({ catchup: 12, stop: true, ground: '' }); await gameWait(0.8, 6000);
    // the sneak: from behind and from her side
    await dbg({ dog: P, yaw: H, stop: true }); await dbg({ call: ['set_sneak', true] });
    await dbg({ move: [0.6, 0.0] }); await gameWait(0.8, 8000); await shot('sneak-behind');
    await dbg({ cam_yaw: H + 1.45, cam_hold: -6 }); await gameWait(0.5, 6000); await shot('sneak-side');
    await dbg({ stop: true, call: ['set_sneak', false] });
  } else if (mode === 'skid') {
    await page.touchscreen.tap(470, 170); await sleep(300);
    // the skid along the kitchen's open south side (+x), then hard back: on gravel (held)
    await dbg({ greeters_clear: 1, props: [], ground: 'gravel', dog: [0.35, 0.02, 1.9], yaw: H, stop: true }); await gameWait(0.4, 6000);
    await dbg({ move: [1.0, 0.0, true] });
    { const w0 = Date.now(); for (;;) { s = await q(page, 'state'); if (s.dog.speed >= 5.0 || s.dog.pos[0] >= 3.4 || Date.now() - w0 > 30000) break; await sleep(120); } }
    await dbg({ catchup: 1, move: [-0.6, -1.0, true] }); await steps(3); await shot('skid-4');
    await steps(6); await shot('skid-11');
    await steps(10); await shot('skid-23');
    await dbg({ catchup: 12, stop: true, ground: '' });
  } else if (mode === 'steal') {
    await page.touchscreen.tap(470, 170); await sleep(300);
    // the steal from her right side: hold, snap, glide, gulp, the tail spinning
    await dbg({ greeters_clear: 1, props: [], dog: P, yaw: H, stop: true, cam_yaw: H + 1.25, cam_hold: -6 }); await gameWait(0.8, 8000);
    await dbg({ steal_food: [P[0] + 0.62, 0.42, P[2]] }); await gameWait(0.3, 4000);
    await shot('steal-0');
    await dbg({ catchup: 1, steal_now: true }); await steps(2); await shot('steal-1hold');
    await steps(6); await shot('steal-2snap');
    await steps(8); await shot('steal-3gulp');
    await steps(14); await shot('steal-4gulp');
    await steps(30); await shot('steal-5spin');
    // the caught look: the cower, then the hopeful wag (from her side and a little in front)
    await dbg({ catchup: 12, cam_yaw: H + 2.2, cam_hold: -6 }); await gameWait(1.5, 8000);
    await dbg({ mood: ['guilty', 1.0, 4.0] }); await gameWait(0.6, 6000); await shot('caught-cower');
    await gameWait(2.9, 12000); await shot('caught-hope');
    // the camera in the kitchen's corner she walks into, and the worst angle on purpose: the
    // lens held round toward the corner she faces (between her and the walls)
    await dbg({ cam_hold: 0, dog: [3.9, 0.02, -1.6], yaw: -2.3, stop: true }); await gameWait(0.4, 6000);
    await dbg({ move: [0.7, -0.7] }); await gameWait(1.6, 10000); await shot('cam-kitchen-corner');
    await dbg({ stop: true, cam_yaw: -2.3 + Math.PI, cam_hold: -6 }); await gameWait(1.0, 8000); await shot('cam-worst');
  } else if (mode === 'caught') {
    // brief 127: the second half of 'steal' on its own (a busy box closes the page at 200 s)
    await page.touchscreen.tap(470, 170); await sleep(300);
    await dbg({ greeters_clear: 1, props: [], dog: P, yaw: H, stop: true, cam_yaw: H + 2.2, cam_hold: -6 }); await gameWait(1.0, 8000);
    await dbg({ mood: ['guilty', 1.0, 4.0] }); await gameWait(0.6, 6000); await shot('caught-cower');
    await dbg({ cam_yaw: H, cam_hold: -6 }); await gameWait(0.4, 6000); await shot('caught-behind');
    await gameWait(2.4, 12000); await shot('caught-hope');
    await dbg({ cam_hold: 0, dog: [3.9, 0.02, -1.6], yaw: -2.3, stop: true }); await gameWait(0.4, 6000);
    await dbg({ move: [0.7, -0.7] }); await gameWait(1.6, 10000); await shot('cam-kitchen-corner');
  } else if (mode === 'chase') {
    // brief 127: the moves from the CHASE camera (placed with her yaw, the lens snaps behind her) in the open
    // living room: the crouch (held for the picture with the debug pose), the rise and the top of a real jump,
    // the landing, a hard turn at a trot, a stop from a run (ears and tail flung on), the skid's dust on the
    // dark street and the pale tile again (after the bigger puffs)
    await page.touchscreen.tap(470, 170); await sleep(300);
    await dbg({ greeters_clear: 1, props: [], dog: P, yaw: H, stop: true }); await gameWait(1.0, 8000);
    await dbg({ pose: { crouch: 1.0 } }); await gameWait(0.3, 5000); await shot('chase-crouch'); await dbg({ pose: {} }); await gameWait(0.3, 5000);
    await dbg({ catchup: 1 });
    await dbg({ call: ['jump'] }); await steps(11); await shot('chase-rise');
    await steps(14); await shot('chase-top');
    await steps(24); await shot('chase-land');
    await dbg({ catchup: 12 }); await gameWait(0.6, 6000);
    await dbg({ dog: [-3.6, 0.02, 1.4], yaw: H, stop: true }); await gameWait(0.4, 6000);
    await dbg({ move: [0.75, 0.0] }); await gameWait(0.9, 8000);
    await dbg({ catchup: 1, move: [0.1, -0.75] }); await steps(9); await shot('chase-lean');
    await dbg({ catchup: 12, stop: true }); await gameWait(0.6, 6000);
    for (const [tag, kind, rgb] of (process.env.BB_NODUST ? [] : [['street', 'pavement', [0.2, 0.2, 0.22]], ['tile', 'tile', [0.9, 0.88, 0.84]]])) {
      await dbg({ ground: kind, dog: [0.35, 0.02, 1.9], yaw: H, stop: true }); await dbg({ patch: rgb }); await gameWait(0.3, 5000);
      await dbg({ move: [1.0, 0.0, true] });
      { const w0 = Date.now(); for (;;) { s = await q(page, 'state'); if (s.dog.speed >= 5.0 || s.dog.pos[0] >= 3.2 || Date.now() - w0 > 20000) break; await sleep(120); } }
      await dbg({ catchup: 1, move: [-0.6, -1.0, true] }); await steps(9); await shot('dust2-' + tag);
      await dbg({ catchup: 12, stop: true }); await gameWait(0.5, 5000);
    }
    await dbg({ patch: [], ground: '' });
  } else if (mode === 'dust') {
    // brief 127: from the CHASE camera (behind her): the crouch and the jump's top, the
    // stop (ears and tail flung forward), then a skid's dust and marks on four grounds
    // (a patch of ground laid under her: dark street, pale tile, a lawn, gravel)
    await page.touchscreen.tap(470, 170); await sleep(300);
    await dbg({ greeters_clear: 1, props: [], dog: [0.35, 0.02, 1.9], yaw: H, stop: true, cam_yaw: H, cam_hold: 0 }); await gameWait(1.0, 8000);
    await dbg({ catchup: 1 });
    await dbg({ call: ['jump'] }); await steps(2); await shot('chase-crouch');
    await steps(16); await shot('chase-top');
    await dbg({ catchup: 12 }); await gameWait(1.0, 6000);
    for (const [tag, kind, rgb] of [['street', 'pavement', [0.2, 0.2, 0.22]], ['tile', 'tile', [0.9, 0.88, 0.84]], ['lawn', 'grass', [0.3, 0.5, 0.2]], ['gravel', 'gravel', [0.55, 0.5, 0.44]]]) {
      await dbg({ ground: kind, dog: [0.35, 0.02, 1.9], yaw: H, stop: true }); await dbg({ patch: rgb }); await gameWait(0.3, 5000);
      await dbg({ move: [1.0, 0.0, true] });
      { const w0 = Date.now(); for (;;) { s = await q(page, 'state'); if (s.dog.speed >= 5.0 || s.dog.pos[0] >= 3.2 || Date.now() - w0 > 20000) break; await sleep(120); } }
      await dbg({ catchup: 1, move: [-0.6, -1.0, true] }); await steps(9); await shot('dust-' + tag);
      await dbg({ catchup: 12, stop: true }); await gameWait(0.5, 5000);
    }
    await dbg({ patch: [], ground: '' });
  }
  console.log('errors', logs.length ? logs.slice(0, 5).join(' | ') : 'none', 'in', ((Date.now() - t00) / 1000).toFixed(0), 's');
} finally {
  await browser.close();
}
