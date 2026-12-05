// The dog lane's pictures for the hello button (the hello contract, 5 Dec), from the PLAYER'S
// camera at 844 x 390 with the touch controls on (the room build, ?test=1 debug commands). The
// someone she greets is the test stand-in (scripts/greeter_stub.gd), not a resident. The paw is
// pressed by a REAL touch on the button's centre (the ui's own snapshot gives it).
//   paw:    she walks up to the stand-in: the paw pops in; a tap: she turns to it, it bends
//   give:   the sausages in her mouth beside it: the paw says Give; a tap: she sits and offers
//   worst:  the stand-in at the edge of her reach, the camera held round in front of her
// Server started outside the lock:
//   flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/dog-hello.mjs <base url>
// Writes $SHOTS/hello-<name>.png
import { launch, SHOTS } from './harness.mjs';
import fs from 'fs';
const [base] = process.argv.slice(2);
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
  const shot = async (name) => {
    await page.screenshot({ path: `${SHOTS}/hello-${name}.png` });
    s = await q(page, 'state'); const d = s.dog; const b = s.ui.buttons.hello || {};
    console.log(((Date.now() - t00) / 1000).toFixed(0) + 's', name, JSON.stringify({ pos: d.pos, yaw: d.yaw, near: d.greet_near, kind: d.greet_kind, hellos: d.hellos, hello: d.hello, giving: d.giving, sitting: d.sitting, paw: b, touch: s.ui.touch_mode }));
  };
  const tapPaw = async () => {
    s = await q(page, 'state');
    const b = s.ui.buttons.hello;
    if (!b || !b.visible) { console.log('paw not up'); return false; }
    const u = s.ui.u || 1;
    await page.touchscreen.tap(b.c[0] / u, b.c[1] / u);
    return true;
  };
  const P = [-2.6, 0.02, 1.0];
  const H = -1.5708;                       // she faces +x
  await dbg({ catchup: 12, watcher_off: true, cam_open: false });
  // a first touch on the empty middle so the controls know a thumb is here
  await page.touchscreen.tap(430, 120); await gameWait(0.2);
  // 1. the paw: she stands 2.0 m short of the stand-in (40 degrees to her left), then steps in
  await dbg({ dog: [P[0] - 1.0, P[1], P[2]], yaw: H, stop: true, greeter: [P[0] + 1.6, 0.0, P[2] - 1.1, 'pat'] }); await gameWait(0.6); await shot('none');
  await dbg({ move: [0.5, 0] }); await gameWait(0.9); await dbg({ stop: true }); await gameWait(0.5); await shot('paw');
  await tapPaw(); await gameWait(0.55); await shot('said');
  await gameWait(0.9); await shot('said-side');
  await gameWait(1.0);
  // 2. give: the sausages in her mouth, the stand-in 1.1 m ahead
  await dbg({ greeters_clear: 1 }); await gameWait(0.1);
  await dbg({ dog: P, yaw: H, stop: true, give: 'sausages', greeter: [P[0] + 1.1, 0.0, P[2] - 0.3, 'give'] }); await gameWait(0.6); await shot('give-paw');
  await tapPaw(); await gameWait(1.4); await shot('give');
  await dbg({ call: ['hand_over'] }); await gameWait(0.4);
  // 3. the worst angle: the stand-in at the edge of the cone, the camera held round in front of her
  await dbg({ greeters_clear: 1 }); await gameWait(0.1);
  await dbg({ dog: P, yaw: H, stop: true, greeter: [P[0] + 0.7, 0.0, P[2] + 1.8, 'play'] });
  await dbg({ cam_yaw: H + 3.14159 - 0.5, cam_hold: -6 }); await gameWait(0.8); await shot('worst-paw');
  await tapPaw(); await gameWait(0.6); await shot('worst-said');
  console.log('errors', logs.length ? logs.slice(0, 5).join(' | ') : 'none', 'in', ((Date.now() - t00) / 1000).toFixed(0), 's');
} finally {
  await browser.close();
}
