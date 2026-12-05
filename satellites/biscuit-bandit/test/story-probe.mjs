// Looking at one thing on the REAL page (STORY lane), first written for the sausage fault:
// a list of shots, each [name, [debug steps], frames to wait]; after each picture the
// engine says where the carried lunch is as the drawing camera sees it ({probe:true}).
// Usage (server on 8961 outside the lock):
//   BB_SCRATCH=/tmp/biscuit-scratch-story BB_PORT=8961 flock -w 1200 /tmp/batch-browser.lock timeout 200 \
//     node test/story-probe.mjs shots.json
import { rafFrames } from './street-frames.mjs';
import { launch, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const PI = Math.PI;
const list = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2])) : [
  ['a-chase', [{ lady: 'empty' }, { give: 'lunch', dog: [0.45, 0.02, -1.1], yaw: PI + 0.12, cam_off: 0.0, cam_hold: -100 }], 4],
  ['b-close', [{ close_cam: 0.9 }], 3],
  ['c-mark', [{ mark: true }], 3]];
const browser = await launch();
const tEnd = Date.now() + 170000;
try {
  const o = await open(browser, { width: 844, height: 390, touch: true }, `test=1`);
  const page = o.page;
  for (const [name, steps, n] of list) {
    if (Date.now() > tEnd - 15000) { console.log('out of time before', name); break; }
    for (const s of steps) await q(page, 'debug', JSON.stringify(s));
    await rafFrames(page, n);
    const f = `${SHOTS}/probe-${name}.png`;
    await page.screenshot({ path: f });
    const pr = await q(page, 'debug', JSON.stringify({ probe: true }));
    console.log(name, f, JSON.stringify(pr).slice(0, 700));
  }
  const errs = o.logs.filter(l => /SCRIPT ERROR|pageerror|ERROR:/.test(l));
  console.log('console', errs.length, errs.slice(0, 8).join(' | ').slice(0, 1500));
  await page.close();
} finally { await browser.close(); }
