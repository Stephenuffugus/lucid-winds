// The dog from behind where the player sees her: the chase camera at rest, at a trot and at a
// sprint, 844 x 390, in the street and the garden of a phone build (the world lane's start scene).
// Driven by real keys (W, then Shift), the bridge asked every 200 ms (the headless page closes
// itself when asked too often). Serves nothing itself. Usage, server started outside the lock:
//   flock -w 600 /tmp/batch-browser.lock timeout 200 node test/dog-behind.mjs <base url>[,<base url>] <tag>[,<tag>] [street,garden]
// In the garden the dog is first put at its west end facing east along the patio (a clear 11 m
// lane), so the sprint is a sprint and not a dog stopped at the fence.
// Writes $SHOTS/behind-<tag>-<place>-<rest|trot|sprint>.png
import { launch, SHOTS } from './harness.mjs';
import fs from 'fs';
const [basesArg, tagsArg = 'x', placesArg = 'street,garden'] = process.argv.slice(2);
const bases = basesArg.split(','), tags = tagsArg.split(',');
fs.mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const browser = await launch();
const q = (page, c, a) => page.evaluate((c, a) => window.bbQuery(c, a), c, a === undefined ? null : a);
try {
  for (let bi = 0; bi < bases.length; bi++) for (const place of placesArg.split(',')) {
    const base = bases[bi], tag = tags[bi] || tags[0];
    const page = await browser.newPage();
    const logs = [];
    page.on('pageerror', e => logs.push('pageerror: ' + e.message));
    page.on('console', m => { if (/SCRIPT ERROR/.test(m.text())) logs.push(m.text()); });
    await page.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true, isLandscape: true, deviceScaleFactor: 1 });
    await page.goto(base + '?place=' + place + '&prebuild=0&test=1', { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction('window.bbFirstFrame || window.bbFailed', { timeout: 150000, polling: 250 });
    await page.focus('canvas').catch(() => {});
    const wait = async (pred, maxMs) => { const t0 = Date.now(); let d; for (;;) { d = await q(page, 'dog_screen'); if (pred(d) || Date.now() - t0 > maxMs) return d; await sleep(200); } };
    const shot = async (what) => { const f = `${SHOTS}/behind-${tag}-${place}-${what}.png`; await page.screenshot({ path: f }); const d = await q(page, 'dog_screen'); console.log(JSON.stringify({ tag, place, what, h: d.h, speed: d.speed, t: d.t, cam: d.cam })); };
    if (place === 'garden') { await q(page, 'debug', { dog: [-5.2, 0.02, 3.0], yaw: -1.5708, cam_yaw: -1.5708 }); await sleep(1500); }
    await wait(d => d && d.t >= 1.5, 30000);
    await shot('rest');
    await page.keyboard.down('KeyW');
    await wait(d => d && d.speed >= 3.0, 20000);
    await sleep(700);
    await shot('trot');
    if (place === 'garden') {
      // the lawn is only 11 m: start the sprint again from its west end, so it is a sprint
      await page.keyboard.up('KeyW');
      await q(page, 'debug', { dog: [-5.2, 0.02, 3.0], yaw: -1.5708, cam_yaw: -1.5708 }); await sleep(600);
      await page.keyboard.down('KeyW');
    }
    await page.keyboard.down('ShiftLeft');
    await wait(d => d && d.speed >= 6.0, 20000);
    await sleep(500);
    await shot('sprint');
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.up('KeyW');
    if (logs.length) console.log('errors', logs.slice(0, 4));
    await page.close();
  }
} finally { await browser.close(); }
