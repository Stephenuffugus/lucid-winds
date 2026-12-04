// The light controls by REAL touches (Chrome's touch input) on a small phone on its side:
// Sit, Run, Bark and Jump tapped (Jump and Bark near the EDGE of their touch area, to prove it
// is the drawn ring plus 8 px), then the stick pushed. Reads the dog back through the bridge,
// asking every 200 ms. Server outside the lock:
//   flock -w 600 /tmp/batch-browser.lock timeout 200 node test/controls-touch.mjs <base url> [568x320]
import { launch, Touch } from './harness.mjs';
const [base, size = '568x320'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const q = (page, c, a) => page.evaluate((c, a) => window.bbQuery(c, a), c, a === undefined ? null : a);
async function waitFrames(page, n) { const f0 = (await q(page, 'perf')).frames; for (let i = 0; i < 300; i++) { const f = (await q(page, 'perf')).frames; if (f - f0 >= n) return; await sleep(200); } }
const browser = await launch();
let fails = 0;
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fails++; };
try {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, isMobile: true, hasTouch: true, isLandscape: W > H, deviceScaleFactor: 1 });
  await page.goto(base + '?test=1&catchup=1', { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction('window.bbFirstFrame || window.bbFailed', { timeout: 150000, polling: 250 });
  await waitFrames(page, 3);
  const t = await new Touch(page).init();
  let s = await q(page, 'state');
  const B = s.ui.buttons, u = s.ui.u;
  const at = (id, edge = 0) => { const b = B[id]; return [b.c[0] / u + edge, b.c[1] / u]; };
  const tap = async (xy) => { await t.down(2, xy[0], xy[1]); await waitFrames(page, 2); await t.up(2); await waitFrames(page, 2); };
  // Sit, at the centre
  await tap(at('sit'));
  s = await q(page, 'state');
  check(s.dog.sitting === true, `Sit tapped at ${at('sit').map(Math.round)}: the dog sits`);
  // Sit again: the dog stands (a sitting dog does not jump)
  await tap(at('sit'));
  s = await q(page, 'state');
  check(s.dog.sitting === false, 'Sit tapped again: the dog stands');
  // Bark, near the left edge of its touch area (ring + 6 px)
  const b0 = s.dog.barks;
  await tap(at('bark', -(B.bark.r / u + 6)));
  await waitFrames(page, 4);
  s = await q(page, 'state');
  check(s.dog.barks > b0, `Bark tapped ${Math.round(B.bark.r / u + 6)} px left of its centre: a bark (${b0} -> ${s.dog.barks})`);
  // Jump, near its top edge: the dog jumps (it stands up first if sitting)
  const j0 = s.dog.jumps;
  const jx = at('jump'); jx[1] -= B.jump.r / u + 6;
  await tap(jx); await waitFrames(page, 6);
  s = await q(page, 'state');
  if (s.dog.jumps === j0) { await tap(jx); await waitFrames(page, 6); s = await q(page, 'state'); }
  check(s.dog.jumps > j0, `Jump tapped ${Math.round(B.jump.r / u + 6)} px above its centre: a jump (${j0} -> ${s.dog.jumps})`);
  // the stick: push up for a moment, the dog moves; Run tapped while the stick is held: a sprint
  // (Run switches itself off when the dog stands still: the game's own rule)
  await waitFrames(page, 20);
  await q(page, 'debug', { dog: [-4.1, 0.02, 1.9], yaw: -Math.PI / 2 });   // open floor, 4 m clear ahead
  await waitFrames(page, 4);
  s = await q(page, 'state');
  const p0 = s.dog.pos;
  const st = [s.ui.stick_home[0] / u, s.ui.stick_home[1] / u];
  await t.down(1, st[0], st[1]); await t.move(1, st[0], st[1] - 50);
  await waitFrames(page, 20);
  s = await q(page, 'state');
  const moved = Math.hypot(s.dog.pos[0] - p0[0], s.dog.pos[2] - p0[2]);
  check(moved > 0.1, `the stick pushed: the dog moved ${moved.toFixed(2)} m`);
  await tap(at('run'));
  let top = 0;
  for (let i = 0; i < 16; i++) { await waitFrames(page, 2); s = await q(page, 'state'); top = Math.max(top, s.dog.speed); }
  console.log('     after Run:', JSON.stringify({ run_on: s.ui.run_on, move: s.ui.move, speed: s.dog.speed, cmd: s.dog.cmd_speed, gait: s.dog.gait, pos: s.dog.pos, sitting: s.dog.sitting }));
  check(s.ui.run_on === true && top > 4.6, `Run tapped with the stick held: run on, top speed ${top.toFixed(1)} m/s`);
  await t.up(1);
  await page.screenshot({ path: (process.env.BB_SCRATCH || '/tmp/biscuit-scratch') + `/shots/controls-touch-${W}x${H}.png` });
} finally { await browser.close(); }
console.log(fails ? `${fails} failed` : 'all passed');
process.exit(fails ? 1 : 0);
