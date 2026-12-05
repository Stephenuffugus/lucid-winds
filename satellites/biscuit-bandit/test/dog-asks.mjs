// The dog lane's pictures for the director's asks of 5 Dec (05:15), from the PLAYER'S camera at
// 844 x 390 with the touch controls on (the room build, ?test=1 debug commands).
//   new: second one and second eight of the place (the room's goal hook switched off for the
//        picture, so only the new rules keep the lens behind her), the sprint from behind, her
//        left (dark-ear) profile with the lens held round to her side, the sausages after a
//        hand-over hanging from a stand-in hand, taking a crust from a stand-in hand.
//   old: the sprint from behind and the profile, the same staging, on the build before the looks.
// Server started outside the lock, its build checked by sha1 first:
//   flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/dog-asks.mjs <base url> new|old
// Writes $SHOTS/asks-<name>.png
import { launch, SHOTS } from './harness.mjs';
import fs from 'fs';
const [base, mode = 'new'] = process.argv.slice(2);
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
  const gameWait = async (sec, maxMs = 30000) => { const t0 = s.t; const w0 = Date.now(); for (;;) { s = await q(page, 'state'); if (s.t >= t0 + sec || Date.now() - w0 > maxMs) return s; await sleep(200); } };
  const untilT = async (t, maxMs = 30000) => { const w0 = Date.now(); for (;;) { s = await q(page, 'state'); if (s.t >= t || Date.now() - w0 > maxMs) return s; await sleep(200); } };
  const shot = async (name) => {
    await page.screenshot({ path: `${SHOTS}/asks-${name}.png` });
    s = await q(page, 'state'); const d = s.dog; const c = s.cam;
    console.log(((Date.now() - t00) / 1000).toFixed(0) + 's', name, JSON.stringify({ t: s.t, pos: d.pos, yaw: d.yaw, speed: d.speed, carrying: d.carrying, taking: d.taking, takes: d.takes, cam: { yaw: c.yaw, front: c.front, place_t: c.place_t, goal: c.goal_wait, aim: c.aim_pitch_deg, pos: c.pos } }));
  };
  const P = [-2.6, 0.02, 1.0];
  const H = -1.5708;                       // she faces +x
  if (mode === 'new') {
    // 1. the place's first seconds, no touch at all: second one, second eight
    await dbg({ cam_goal: false, watcher_off: true });
    await untilT(1.0); await shot('sec1');
    await untilT(8.0); await shot('sec8');
  }
  await dbg({ catchup: 12, watcher_off: true, cam_open: false, cam_goal: null });
  await page.touchscreen.tap(430, 120); await sleep(600);    // a page with no touch yet holds her still
  // 2. the sprint from behind: the length of the living room, +x
  await dbg({ props: [], dog: [-4.25, 0.02, 1.15], yaw: H, stop: true }); await gameWait(0.5, 8000);
  await dbg({ catchup: 2 });
  await dbg({ move: [1.0, 0.0, true] });
  { const w0 = Date.now(); for (;;) { s = await q(page, 'state'); if (s.dog.speed >= 6.0 || s.dog.pos[0] >= -1.4 || Date.now() - w0 > 20000) break; } }
  await shot('sprint-' + mode);
  await dbg({ stop: true, catchup: 12 }); await gameWait(0.4, 6000);
  // 3. her left (dark-ear) profile: the lens held round to her side
  await dbg({ dog: P, yaw: H, stop: true, cam_yaw: H - 1.5708, cam_hold: -6 }); await gameWait(1.0, 8000); await shot('profile-' + mode);
  if (mode === 'new') {
    // 4. the sausages after a hand-over: she gives them up to a stand-in hand, it takes them and moves
    const fx = P[0] + 0.95, hy = 0.5;
    await dbg({ dog: P, yaw: H, stop: true, give: 'sausages', cam_yaw: H + 1.0, cam_hold: -6 }); await gameWait(0.6, 8000);
    await dbg({ hand: [fx, hy, P[2], H + Math.PI] });
    await dbg({ call: ['give', [fx, hy, P[2]]] }); await gameWait(1.2, 10000);
    await dbg({ call: ['hand_over'] });
    await dbg({ hand_fetch: 'sausages' });
    await dbg({ hand: [fx + 0.1, hy + 0.35, P[2] + 0.25, H + Math.PI] }); await gameWait(0.25, 4000);
    await dbg({ hand: [fx + 0.25, hy + 0.45, P[2] + 0.45, H + Math.PI] }); await gameWait(0.3, 4000);
    await shot('sausages-hand');
    await gameWait(1.6, 8000); await shot('sausages-hang');
    // 5. taking a crust from a stand-in hand (held at her mouth's height, a little to her right)
    await dbg({ hand: [40, -5, 40] });
    await dbg({ dog: [P[0], P[1], P[2] - 1.6], yaw: H, stop: true, cam_yaw: H + 0.9, cam_hold: -6 }); await gameWait(0.6, 8000);
    await dbg({ hand: [P[0] + 0.85, 0.48, P[2] - 1.6 + 0.15, H + Math.PI], hand_crust: true }); await gameWait(0.4, 6000);
    await dbg({ take_crust: true }); await gameWait(0.55, 6000); await shot('take-reach');
    await gameWait(1.0, 6000); await shot('take-carry');
  }
  console.log('errors', logs.length ? logs.slice(0, 5).join(' | ') : 'none', 'in', ((Date.now() - t00) / 1000).toFixed(0), 's');
} finally {
  await browser.close();
}
