// What the screen controls cost and where they sit, at one or more phone sizes. For each size:
// open the page (?test=1), let it run about a second of game time, shoot it, then read the draw
// calls with the controls shown and hidden (the difference is what the controls cost).
// Asks the bridge every 200 ms. Server started outside the lock:
//   flock -w 600 /tmp/batch-browser.lock timeout 200 node test/hud-cost.mjs <base url> <tag> 844x390,667x375,568x320 [query]
import { launch, SHOTS } from './harness.mjs';
import fs from 'fs';
const [base, tag = 'x', sizesArg = '844x390', extra = ''] = process.argv.slice(2);
fs.mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const q = (page, c, a) => page.evaluate((c, a) => window.bbQuery(c, a), c, a === undefined ? null : a);
async function waitFrames(page, n) { const f0 = (await q(page, 'perf')).frames; for (let i = 0; i < 400; i++) { const f = (await q(page, 'perf')).frames; if (f - f0 >= n) return; await sleep(200); } }
const browser = await launch();
try {
  for (const size of sizesArg.split(',')) {
    const [W, H] = size.split('x').map(Number);
    const page = await browser.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    page.on('console', m => { if (/SCRIPT ERROR|ERROR:/.test(m.text())) errs.push(m.text()); });
    await page.setViewport({ width: W, height: H, isMobile: true, hasTouch: true, isLandscape: W > H, deviceScaleFactor: 1 });
    await page.goto(base + '?test=1' + (extra ? '&' + extra : ''), { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction('window.bbFirstFrame || window.bbFailed', { timeout: 150000, polling: 250 });
    await waitFrames(page, 5);
    const f = `${SHOTS}/hud-${tag}-${W}x${H}.png`;
    await page.screenshot({ path: f });
    const on = await q(page, 'perf');
    await q(page, 'debug', { hud: false });
    await waitFrames(page, 3);
    const off = await q(page, 'perf');
    await q(page, 'debug', { hud: true });
    const st = await q(page, 'state');
    const ui = st && st.ui;
    const sit = ui && ui.buttons && ui.buttons.sit;
    console.log(JSON.stringify({ tag, size, draws_on: on.draw_calls, draws_off: off.draw_calls, controls: on.draw_calls - off.draw_calls,
      touch: ui && ui.touch_mode, sit: sit && [Math.round(sit.c[0]), Math.round(sit.c[1]), sit.r], sit_on_screen: !!sit && sit.c[1] - sit.r >= 0 && sit.c[1] + sit.r <= H,
      file: f, errors: errs.slice(0, 3) }));
    await page.close();
  }
} finally { await browser.close(); }
