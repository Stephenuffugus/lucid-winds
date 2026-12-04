// The dog's share of the screen in each place, at second one, from where the player stands.
// Serves nothing itself: point it at a phone build (the world lane's start scene) that is
// already served. Asks the bridge every 200 ms (the headless page closes itself when asked
// too often). Usage, server started outside the lock:
//   flock -w 600 /tmp/batch-browser.lock timeout 200 node test/dog-onscreen.mjs <base url> <tag> [street,kitchen,garden] [WxH]
// Writes $SHOTS/onscreen-<tag>-<place>.png and prints the dog's drawn height as a share of the screen.
import { launch, SHOTS } from './harness.mjs';
import fs from 'fs';
const [base, tag = 'x', placesArg = 'street,kitchen,garden', size = '844x390'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
fs.mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const browser = await launch();
const q = (page, c, a) => page.evaluate((c, a) => window.bbQuery(c, a), c, a === undefined ? null : a);
try {
  for (const place of placesArg.split(',')) {
    const page = await browser.newPage();
    const logs = [];
    page.on('console', m => { if (/error/i.test(m.type()) || /SCRIPT ERROR/.test(m.text())) logs.push(m.text()); });
    page.on('pageerror', e => logs.push('pageerror: ' + e.message));
    await page.setViewport({ width: W, height: H, isMobile: true, hasTouch: true, isLandscape: W > H, deviceScaleFactor: 1 });
    await page.goto(base + '?place=' + place + '&prebuild=0&test=1', { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction('window.bbFirstFrame || window.bbFailed', { timeout: 150000, polling: 250 });
    let d = null;
    for (let i = 0; i < 300; i++) {
      d = await q(page, 'dog_screen');
      if (d && d.t >= 1.0) break;
      await sleep(200);
    }
    const f = `${SHOTS}/onscreen-${tag}-${place}.png`;
    await page.screenshot({ path: f });
    d = await q(page, 'dog_screen');
    const pf = await q(page, 'perf');
    console.log(JSON.stringify({ tag, place, size, h: d.h, w: d.w, box: d.box, t: d.t, cam: d.cam, fov: d.fov, draws: pf.draw_calls, tris: pf.primitives, file: f, errors: logs.slice(0, 4) }));
    await page.close();
  }
} finally { await browser.close(); }
