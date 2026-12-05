// The dog lane's sprint pictures for brief 79 (camera fault 3): the street of the phone build
// (the world lane's start scene), 844 x 390, the chase camera at a full sprint, driven by real
// keys (W, then Shift). OLD: ?oldcam=1 (the camera as it was); NEW: as it is. One page a run.
//   flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/dog-sprint.mjs <base url> old|new
// Writes $SHOTS/sprint-<old|new>.png
import { launch, SHOTS } from './harness.mjs';
import fs from 'fs';
const [base, tag = 'new'] = process.argv.slice(2);
fs.mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const browser = await launch();
const q = (page, c, a) => page.evaluate((c, a) => window.bbQuery(c, a), c, a === undefined ? null : a);
try {
  const page = await browser.newPage();
  const logs = [];
  page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  page.on('console', m => { if (/SCRIPT ERROR/.test(m.text())) logs.push(m.text()); });
  await page.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true, isLandscape: true, deviceScaleFactor: 1 });
  await page.goto(base + '?place=street&prebuild=0&test=1' + (tag === 'old' ? '&oldcam=1' : ''), { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction('window.bbFirstFrame || window.bbFailed', { timeout: 150000, polling: 250 });
  await page.focus('canvas').catch(() => {});
  const wait = async (pred, maxMs) => { const t0 = Date.now(); let d; for (;;) { d = await q(page, 'dog_screen'); if (pred(d) || Date.now() - t0 > maxMs) return d; await sleep(200); } };
  await wait(d => d && d.t >= 1.0, 30000);
  await page.keyboard.down('KeyW');
  await wait(d => d && d.speed >= 3.0, 20000);
  await page.keyboard.down('ShiftLeft');
  await wait(d => d && d.speed >= 6.0, 20000);
  await sleep(1200);
  await page.screenshot({ path: `${SHOTS}/sprint-${tag}.png` });
  const d = await q(page, 'dog_screen');
  console.log(JSON.stringify({ tag, h: d.h, speed: d.speed, t: d.t, cam: d.cam, fov: d.fov }));
  await page.keyboard.up('ShiftLeft');
  await page.keyboard.up('KeyW');
  console.log('errors', logs.length ? logs.slice(0, 4).join(' | ') : 'none');
} finally { await browser.close(); }
