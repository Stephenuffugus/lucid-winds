// The dog lane's pictures for brief 79, from the PLAYER'S camera at 844 x 390 with the
// controls on (the room build, ?test=1 debug commands, no touches):
//   cam:   the tight place (a lock-up of test blocks: boards with a gap, junk behind) and
//          standing on a crate at the kitchen table, each OLD (cam_legacy) beside NEW; the
//          hand back from another camera, part way through and at rest
//   moves: give, tug, nose, wear (peeping), come on, shake: the moment that reads best,
//          then the worst angle on purpose (the chase camera held round to it)
// The bridge is asked every 200 ms. Server started outside the lock:
//   flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/dog-moves.mjs <base url> cam|moves
// Writes $SHOTS/moves-<name>.png
import { launch, SHOTS } from './harness.mjs';
import fs from 'fs';
const [base, mode = 'cam'] = process.argv.slice(2);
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
  await page.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await page.goto(base + '?test=1', { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction('window.bbFirstFrame || window.bbFailed', { timeout: 150000, polling: 250 });
  await page.evaluate(() => { const d = document.getElementById('devtag'); if (d) d.style.display = 'none'; });
  const dbg = (a) => q(page, 'debug', a);
  let s = await q(page, 'state');
  const gameWait = async (sec, maxMs = 30000) => { const t0 = s.t; const w0 = Date.now(); for (;;) { s = await q(page, 'state'); if (s.t >= t0 + sec || Date.now() - w0 > maxMs) return s; await sleep(200); } };
  const shot = async (name) => {
    await page.screenshot({ path: `${SHOTS}/moves-${name}.png` });
    s = await q(page, 'state'); const d = s.dog; const c = s.cam;
    console.log(((Date.now() - t00) / 1000).toFixed(0) + 's', name, JSON.stringify({ pos: d.pos, cam: { boom: c.boom, tight: c.tight, rise: c.rise, perch: c.perch, hb: c.handback, screen: c.screen, mode: c.mode }, give: d.give, tug: d.tugging, nose: d.nose, wear: d.wear, peep: d.peep, come: d.come_on, shake: d.shake_body }));
  };
  await dbg({ catchup: 4, watcher_off: true });
  if (mode === 'cam') {
    // 1. the tight place: she squeezes out (+x) under boards with a 0.62 m gap; junk 1.0 m behind her
    await dbg({ catchup: 12, props: [[0.06, 1.9, 3.0, -1.95, 1.57, 0.2], [1.0, 0.9, 3.0, -3.5, 0.45, 0.2]] });
    await dbg({ dog: [-2.0, 0.02, 0.2], yaw: -1.5708, stop: true, cam_legacy: true, cam_open: false }); await gameWait(1.2); await shot('tight-old');
    await dbg({ dog: [-2.0, 0.02, 0.2], yaw: -1.5708, stop: true, cam_legacy: false, cam_open: false }); await gameWait(1.6); await shot('tight-new');
    // 2. on a crate at the kitchen table, the bun on the table past her nose
    await dbg({ props: [[0.9, 0.7, 0.9, 2.6, 0.35, 0.85]], bun: [2.6, 0.78, 0.12] });
    await dbg({ dog: [2.6, 0.72, 0.85], yaw: 0.0, stop: true, cam_legacy: true, cam_open: false }); await gameWait(1.2); await shot('perch-old');
    await dbg({ dog: [2.6, 0.72, 0.85], yaw: 0.0, stop: true, cam_legacy: false, cam_open: false }); await gameWait(1.6); await shot('perch-new');
  } else if (mode === 'sprint') {
    // camera fault 3 in the room (5 Dec: the street's old-camera run would not move her on a
    // busy box): a sprint the length of the living room, +x, OLD (cam_legacy) then NEW; the shot
    // when she is past x = -1.9 at a sprint
    await page.touchscreen.tap(430, 120); await sleep(600);    // a page with no touch yet holds her still
    for (const legacy of [true, false]) {
      await dbg({ catchup: 12, props: [], dog: [-4.25, 0.02, 1.15], yaw: -1.5708, stop: true, cam_legacy: legacy, cam_open: false }); await gameWait(0.5, 8000);
      await dbg({ catchup: 2 });            // fine steps, so the shot lands while she is at a full sprint
      await dbg({ move: [1.0, 0.0, true] });
      const w0 = Date.now();
      for (;;) { s = await q(page, 'state'); if (s.dog.speed >= 6.0 || s.dog.pos[0] >= -1.4 || Date.now() - w0 > 20000) break; }
      await shot(legacy ? 'sprint-old' : 'sprint-new');
      const ds = await q(page, 'dog_screen'); console.log(JSON.stringify({ legacy, h: ds.h, speed: ds.speed, cam: ds.cam, fov: ds.fov }));
      await dbg({ stop: true }); await gameWait(0.3, 5000);
    }
  } else if (mode === 'hand') {
    // 3. the hand back: another camera looking past her (she is at its bottom right), then take_back
    await dbg({ props: [], dog: [-2.4, 0.02, 1.0], yaw: -1.5708, stop: true });
    await gameWait(0.4);
    await dbg({ handback: [-3.6, 1.5, -0.4, -1.2, 0.5, -1.8, 0] }); await gameWait(0.3); await shot('handback-other');
    await dbg({ handback: [-3.6, 1.5, -0.4, -1.2, 0.5, -1.8, 1.2] }); await gameWait(0.35); await shot('handback-glide');
    await gameWait(1.4); await shot('handback-rest');
  } else {
    const P = [-2.6, 0.02, 1.0];
    const H = -1.5708;                       // she faces +x
    await dbg({ catchup: 12, cam_open: false });
    if (mode === 'moves1') {
    // give: a person (the point of their hands) ahead and to her left; she turns, sits, offers
    await dbg({ dog: P, yaw: H, stop: true, give: 'sausages' }); await gameWait(0.3);
    await dbg({ call: ['give', [P[0] + 1.0, 0.55, P[2] - 0.7], 6.0] }); await gameWait(1.3); await shot('give');
    await dbg({ cam_yaw: Math.atan2(-1.0, 0.7), cam_hold: -6 }); await gameWait(0.8); await shot('give-worst');
    await dbg({ call: ['hand_over'] }); await gameWait(0.3);
    // tug: the other end held 0.9 m ahead; the camera round to her side for the best
    await dbg({ dog: P, yaw: H, stop: true }); await gameWait(0.2);
    await dbg({ call: ['tug', [P[0] + 0.9, 0.25, P[2]]], cam_yaw: H + 0.9, cam_hold: -6 }); await gameWait(1.0); await shot('tug');
    await dbg({ cam_yaw: H, cam_hold: -6 }); await gameWait(0.6); await shot('tug-worst');
    await dbg({ call: ['tug_release'] }); await gameWait(0.25); await shot('tug-tumble');
    await gameWait(0.8);
    // nose: a latch 0.6 m ahead, 0.45 m up, on a gate of test blocks
    await dbg({ props: [[0.05, 0.9, 1.2, P[0] + 0.75, 0.45, P[2]], [0.06, 0.06, 0.12, P[0] + 0.72, 0.45, P[2] - 0.1, 0.8, 0.7, 0.2]] });
    await dbg({ dog: P, yaw: H, stop: true, cam_yaw: H + 0.8, cam_hold: -6 }); await gameWait(0.4);
    await dbg({ call: ['add_nose_target', 'latch', [P[0] + 0.68, 0.45, P[2] - 0.1]] });
    await dbg({ call: ['act'] }); await gameWait(0.22); await shot('nose');
    await gameWait(0.6);
    await dbg({ cam_yaw: H, cam_hold: -6 }); await dbg({ call: ['act'] }); await gameWait(0.22); await shot('nose-worst');
    await dbg({ props: [] });
    } else {
    // wear: the sheet over her, walking, peeping out
    await dbg({ dog: [P[0] - 1.0, 0.02, P[2]], yaw: H, stop: true, wear_sheet: 30 }); await gameWait(0.2);
    await dbg({ move: [0.45, 0], cam_yaw: H + 0.7, cam_hold: -6 }); await gameWait(1.9); await shot('wear-peep');
    await dbg({ stop: true, cam_yaw: H, cam_hold: -6 }); await gameWait(0.5); await shot('wear-worst');
    await dbg({ call: ['take_off'] }); await gameWait(0.2);
    // come on: a follower behind her to her left; Bark
    await dbg({ dog: P, yaw: H, stop: true, follower: [P[0] - 2.5, 0.0, P[2] - 1.4] }); await gameWait(0.4);
    await dbg({ call: ['bark'] }); await gameWait(0.45); await shot('come-on');
    await gameWait(2.2);
    await dbg({ cam_yaw: H + 3.14159 + 0.6, cam_hold: -6 }); await gameWait(0.6); await dbg({ call: ['bark'] }); await gameWait(0.45); await shot('come-on-worst');
    await dbg({ follower: null }); await gameWait(1.2);
    // shake: the whole body, nose to tail
    await dbg({ dog: P, yaw: H, stop: true, cam_yaw: H + 0.5, cam_hold: -6 }); await gameWait(0.4);
    await dbg({ call: ['shake_off', 1.2] }); await gameWait(0.55); await shot('shake');
    await dbg({ cam_yaw: H + 3.14159, cam_hold: -6 }); await gameWait(0.5); await dbg({ call: ['shake_off', 1.2] }); await gameWait(0.25); await shot('shake-worst');
    }
  }
  console.log('errors', logs.length ? logs.slice(0, 5).join(' | ') : 'none', 'in', ((Date.now() - t00) / 1000).toFixed(0), 's');
} finally {
  await browser.close();
}
