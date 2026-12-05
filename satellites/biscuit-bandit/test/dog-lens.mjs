// The DOG lane's pictures for brief 136 (the beat lens and the asks), from the PLAYER'S camera at
// 844 x 390 with the touch controls on, on the room build (?test=1 debug commands). Modes, each under
// two minutes:
//   tut:   the old lady's "Tut tut" 0.85 m in front of her: six frames from the chase lens (OLD: no camera
//          call), then the same with the beat lens (NEW: frame_two as the STORY lane calls it), with three
//          frames of the ease in and three of the ease back.
//   more:  a push of the stick in the middle of a beat; a hello to another dog to its end (circle, bow).
//   night: asleep, two frames a breath apart from her side at 2 m; paw dust at night out of a lamp's pool
//          and in it; the caught look from straight behind, the gulp and the lick, the lean from behind;
//          the worst angle on purpose (the beat with her back in the kitchen's corner).
// Server started outside the lock, its build checked by sha1 first:
//   flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/dog-lens.mjs <base url> tut|tutnew|more|night|five
// Writes $SHOTS/lens-<name>.png and lens-<name>.json.
import { launch, SHOTS } from './harness.mjs';
import fs from 'fs';
const [base, mode = 'tut'] = process.argv.slice(2);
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
  const steps = async (n, maxMs = 20000) => { const f0 = s.frames; const w0 = Date.now(); for (;;) { s = await q(page, 'state'); if (s.frames >= f0 + n || Date.now() - w0 > maxMs) return s; await sleep(120); } };
  const shot = async (name) => {
    await page.screenshot({ path: `${SHOTS}/lens-${name}.png` });
    s = await q(page, 'state');
    fs.writeFileSync(`${SHOTS}/lens-${name}.json`, JSON.stringify({ t: s.t, frames: s.frames, dog: { pos: s.dog.pos, ch: s.dog.ch }, cam: s.cam }));
    console.log(((Date.now() - t00) / 1000).toFixed(0) + 's', name, 'frames', s.frames, 'cam', JSON.stringify(s.cam && s.cam.pos));
  };
  const P = [-2.6, 0.02, 1.0];
  const H = -1.5708;                       // she faces +x
  await dbg({ catchup: 12, watcher_off: true, cam_open: false, cam_goal: false });
  await page.touchscreen.tap(470, 170); await sleep(300);
  if (mode === 'tut') {
    await dbg({ greeters_clear: 1, props: [], dog: P, yaw: H, stop: true }); await gameWait(0.8, 8000);
    await dbg({ lady: [P[0] + 0.85, 0.0, P[2]] }); await gameWait(1.2, 8000);
    // OLD: the chase lens (no camera call)
    await dbg({ catchup: 3, tut: false });
    let at = 0;
    for (const [f, nm] of [[18, '1'], [54, '2'], [84, '3'], [120, '4'], [156, '5'], [198, '6']]) { await steps(f - at); at = f; await shot('old-' + nm); }
    await dbg({ catchup: 12 });
  } else if (mode === 'tutnew') {
    await dbg({ greeters_clear: 1, props: [], dog: P, yaw: H, stop: true }); await gameWait(0.8, 8000);
    await dbg({ lady: [P[0] + 0.85, 0.0, P[2]] }); await gameWait(1.2, 8000);
    // NEW: the beat lens, as the STORY lane calls it (three physics steps a drawn frame: a busy box closes the page at 200 s)
    await dbg({ catchup: 3, tut: true });
    let at = 0;
    for (const [f, nm] of [[6, 'in-1'], [12, 'in-2'], [18, 'new-1'], [54, 'new-2'], [84, 'new-3'], [120, 'new-4'], [156, 'new-5'], [198, 'new-6'], [238, 'out-1'], [245, 'out-2'], [254, 'out-3']]) { await steps(f - at); at = f; await shot(nm); }
    await dbg({ catchup: 12 });
  } else if (mode === 'more') {
    // the stick pushed in the middle of the beat: the lens is behind her at once
    await dbg({ greeters_clear: 1, props: [], dog: P, yaw: H, stop: true }); await gameWait(0.8, 8000);
    await dbg({ lady: [P[0] + 0.85, 0.0, P[2]] }); await gameWait(1.0, 8000);
    await dbg({ catchup: 3, tut: true }); await steps(84); await shot('stick-0');
    await dbg({ move: [-0.8, 0.3] }); await steps(4); await shot('stick-1');
    await steps(16); await shot('stick-2');
    await dbg({ catchup: 12, stop: true, lady: [P[0], -6.0, P[2]] }); await gameWait(1.2, 8000);
    // her paw's hello to another dog, held to the end of its circle and bow
    await dbg({ dog: P, yaw: H, stop: true }); await gameWait(0.6, 8000);
    await dbg({ friend_dog: [P[0] + 1.0, 0.02, P[2] + 0.15] }); await gameWait(1.0, 8000);
    await dbg({ catchup: 3, call: ['say_hello'] });
    let at = 0;
    for (const [f, nm] of [[30, 'dogs-1'], [90, 'dogs-2'], [150, 'dogs-3'], [200, 'dogs-4'], [228, 'dogs-5'], [262, 'dogs-6']]) { await steps(f - at); at = f; await shot(nm); }
    await dbg({ catchup: 12 });
  } else if (mode === 'night') {
    // asleep, from her side at about two metres: two frames a breath apart (top and bottom of a breath)
    await dbg({ greeters_clear: 1, props: [], dog: P, yaw: H, stop: true, cam_yaw: H + 1.45, cam_hold: -6 }); await gameWait(0.6, 8000);
    await dbg({ nap: true }); await gameWait(2.0, 10000);
    { const w0 = Date.now(); for (;;) { s = await q(page, 'state'); if ((s.dog.ch.breath || 0) > 0.93 || Date.now() - w0 > 8000) break; await sleep(60); } }
    await shot('breath-in');
    { const w0 = Date.now(); for (;;) { s = await q(page, 'state'); if ((s.dog.ch.breath || 1) < 0.06 || Date.now() - w0 > 8000) break; await sleep(60); } }
    await shot('breath-out');
    await dbg({ nap: false, cam_hold: 0 }); await gameWait(3.2, 10000);
    // paw dust at night: a skid on the dark street patch, the lamp far, then the lamp over the skid
    for (const [tag, lamp] of [['dark', [-4.0, -2.5]], ['pool', [2.9, 1.7]]]) {
      await dbg({ night: lamp, ground: 'pavement', dog: [0.35, 0.02, 1.9], yaw: H, stop: true }); await dbg({ patch: [0.2, 0.2, 0.22] }); await gameWait(0.4, 5000);
      await dbg({ move: [1.0, 0.0, true] });
      { const w0 = Date.now(); for (;;) { s = await q(page, 'state'); if (s.dog.speed >= 5.0 || s.dog.pos[0] >= 3.2 || Date.now() - w0 > 20000) break; await sleep(120); } }
      await dbg({ catchup: 1, move: [-0.6, -1.0, true] }); await steps(9); await shot('dust-' + tag);
      await dbg({ catchup: 12, stop: true }); await gameWait(0.5, 5000);
    }
    await dbg({ night: false, patch: [], ground: '' });
  } else if (mode === 'five') {
    // the caught look from straight behind (the chase lens)
    await dbg({ dog: P, yaw: H, stop: true, cam_yaw: H, cam_hold: 0 }); await gameWait(0.8, 8000);
    await dbg({ mood: ['guilty', 1.0, 4.0] }); await gameWait(0.8, 6000); await shot('caught-behind');
    await gameWait(3.4, 10000);
    // the gulp and the lick from her right side
    await dbg({ dog: P, yaw: H, stop: true, cam_yaw: H + 1.25, cam_hold: -6 }); await gameWait(0.6, 8000);
    await dbg({ steal_food: [P[0] + 0.62, 0.42, P[2]] }); await gameWait(0.3, 4000);
    await dbg({ catchup: 3, steal_now: true }); await steps(30); await shot('gulp');
    await steps(22); await shot('lick');
    await dbg({ catchup: 12, cam_hold: 0 }); await gameWait(1.5, 8000);
    // the lean from behind: a trot, then a hard turn (the chase lens)
    await dbg({ dog: [-3.6, 0.02, 1.4], yaw: H, stop: true }); await gameWait(0.4, 6000);
    await dbg({ move: [0.75, 0.0] }); await gameWait(0.9, 8000);
    await dbg({ catchup: 1, move: [0.1, -0.75] }); await steps(9); await shot('lean');
    await dbg({ catchup: 12, stop: true }); await gameWait(0.6, 6000);
    // the worst angle on purpose: the beat with her back in the kitchen's corner, the dog in front of her
    await dbg({ dog: [3.0, 0.02, -0.9], yaw: -2.3, stop: true }); await gameWait(0.4, 6000);
    await dbg({ lady: [3.55, 0.0, -1.55] }); await gameWait(0.6, 6000);
    await dbg({ catchup: 3, tut: true }); await steps(84); await shot('worst');
    await dbg({ catchup: 12 });
  }
  console.log('errors', logs.length ? logs.slice(0, 5).join(' | ') : 'none', 'in', ((Date.now() - t00) / 1000).toFixed(0), 's');
} finally {
  await browser.close();
}
