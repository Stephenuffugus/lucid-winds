// The dog lane's look in the REAL gap (camera fault 1, funnel.png picture 7): the town scene
// steers her through the lock-up under the boards by itself (run=cross, the TOWN lane's
// town_cross.gd); this page shoots the player's camera every ~1.5 s while she is in the funnel.
// OLD: &oldcam=1 (the camera as it was); NEW: as it is. One page a run.
//   flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/dog-gap.mjs <base url> old|new
// Writes $SHOTS/gap-<old|new>-<k>.png
import { launch, SHOTS } from './harness.mjs';
import fs from 'fs';
const [base, tag = 'new'] = process.argv.slice(2);
fs.mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const browser = await launch();
const t00 = Date.now();
try {
  const page = await browser.newPage();
  const logs = [];
  page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  page.on('console', m => { if (/SCRIPT ERROR/.test(m.text())) logs.push(m.text()); });
  await page.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true, isLandscape: true, deviceScaleFactor: 1 });
  await page.goto(base + '?test=1&run=cross&legs=gap_trot&trips=1' + (tag === 'old' ? '&oldcam=1' : ''), { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction('window.bbFirstFrame || window.bbFailed', { timeout: 150000, polling: 250 });
  let k = 0, seenIn = false;
  while (Date.now() - t00 < 175000 && k < 8) {
    const tg = await page.evaluate(() => window.bbCrossTag || '');
    if (tg.endsWith(':in')) {
      seenIn = true;
      await page.screenshot({ path: `${SHOTS}/gap-${tag}-${k}.png` });
      console.log(((Date.now() - t00) / 1000).toFixed(0) + 's', 'shot', k, tg);
      k++;
      await sleep(900);
    } else if (seenIn || tg === 'done') {
      break;
    } else {
      await sleep(250);
    }
  }
  console.log('errors', logs.length ? logs.slice(0, 4).join(' | ') : 'none', 'shots', k);
} finally { await browser.close(); }
