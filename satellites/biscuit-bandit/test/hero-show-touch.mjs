// HERO lane: "Meet the dog" answers a thumb. Real touches through Chrome's input system (CDP
// Input.dispatchTouchEvent), so Godot sees them as a phone's: one finger drags round the dog, two
// fingers pinching apart come closer, pinching together go back. Reads the camera through the bridge.
// Server first, OUTSIDE the lock: BB_SCRATCH=/tmp/biscuit-scratch-hero BB_PORT=8958 tools/serve.sh start
// Then: BB_SCRATCH=/tmp/biscuit-scratch-hero BB_URL=http://127.0.0.1:8958/ \
//   flock /tmp/batch-browser.lock timeout 200 node test/hero-show-touch.mjs
import fs from 'fs';
import { launch, open, q as q0, frames, SHOTS } from './harness.mjs';
const q = (page, cmd, arg) => q0(page, cmd, arg === undefined ? undefined : JSON.stringify(arg));
const browser = await launch();
let fail = 0;
const check = (name, ok, info) => { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name.padEnd(26) + JSON.stringify(info)); };
try {
  const W = 844, H = 390;
  const { page } = await open(browser, { width: W, height: H, touch: true });
  await q(page, 'hero_scene', 'res://hero/show.tscn');
  for (let i = 0; i < 200; i++) { const r = await q(page, 'show', {}); if (r && r.ok) break; await new Promise(r => setTimeout(r, 150)); }
  const cdp = await page.target().createCDPSession();
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p[0], y: p[1], id: i })) });
  const st = () => q(page, 'show', {});
  // hold the camera still (no drift) and start from a known place
  await q(page, 'show', { yaw: 0, pitch: 0.3, dist: 2.0, idle: 0 });
  await frames(page, 2);
  let a = await st();
  // 1. one finger drags 200 px to the left
  await touch('touchStart', [[600, 200]]); await frames(page, 1);
  for (let k = 1; k <= 8; k++) { await touch('touchMove', [[600 - 25 * k, 200]]); await frames(page, 1); }
  await touch('touchEnd', []); await frames(page, 2);
  let b = await st();
  check('one finger drags round', Math.abs(b.yaw - a.yaw) > 0.3 && Math.abs(b.dist - a.dist) < 0.01, { yaw: [a.yaw, b.yaw], dist: [a.dist, b.dist] });
  // 2. one finger drags up: pitch changes but never under the floor
  await touch('touchStart', [[420, 300]]); await frames(page, 1);
  for (let k = 1; k <= 10; k++) { await touch('touchMove', [[420, 300 - 30 * k]]); await frames(page, 1); }
  await touch('touchEnd', []); await frames(page, 2);
  let c = await st();
  check('pitch held above the floor', c.pitch >= 0.04 - 1e-6 && c.pitch <= 1.25 + 1e-6, { pitch: [b.pitch, c.pitch] });
  // 3. two fingers pinch apart: closer
  await q(page, 'show', { dist: 2.0, idle: 0 });
  await touch('touchStart', [[380, 200], [460, 200]]); await frames(page, 1);
  for (let k = 1; k <= 8; k++) { await touch('touchMove', [[380 - 20 * k, 200], [460 + 20 * k, 200]]); await frames(page, 1); }
  await touch('touchEnd', []); await frames(page, 2);
  let d = await st();
  check('pinch apart comes closer', d.dist < 1.5, { dist: [2.0, d.dist], yaw_kept: Math.abs(d.yaw - c.yaw) < 0.05 });
  // 4. two fingers pinch together: back
  await touch('touchStart', [[220, 200], [620, 200]]); await frames(page, 1);
  for (let k = 1; k <= 8; k++) { await touch('touchMove', [[220 + 20 * k, 200], [620 - 20 * k, 200]]); await frames(page, 1); }
  await touch('touchEnd', []); await frames(page, 2);
  let e = await st();
  check('pinch together goes back', e.dist > d.dist + 0.5 && e.dist <= 3.2 + 1e-6, { dist: [d.dist, e.dist] });
  fs.mkdirSync(SHOTS, { recursive: true });
  await (await page.$('canvas')).screenshot({ path: `${SHOTS}/hs-touch-end.png` });
  console.log(fail ? `${fail} FAILED` : 'all passed');
} finally {
  await browser.close();
}
process.exit(fail ? 1 : 0);
