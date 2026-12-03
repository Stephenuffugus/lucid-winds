// BASE=http://127.0.0.1:8996/ flock /tmp/batch-browser.lock node test/touch.mjs [throws=150]
// The robot finger (M5 part 7b): real touch events through the browser (CDP Input.dispatchTouchEvent), the flat window, at
// 360x640 and 412x915. N throws by drag and N by tap at random squares; the finger aims at the square's middle with a normal
// error (sd 4 px) and rolls up to 6 px in the last 30 ms before it lifts. Counts how often the square it meant is the square
// the command names. This is the robot's miss rate; the owner's own comes from the diary on his phone.
import { createRequire } from 'node:module';
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const BASE = process.env.BASE || 'http://127.0.0.1:8991/';
const N = +(process.argv[2] || 150);
let seed = 12345;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x80000000; };
const gauss = () => { const u = Math.max(1e-9, rnd()), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu'], protocolTimeout: 180000, timeout: 120000 });
const rows = [];
try {
  for (const [w, h] of [[360, 640], [412, 915]]) {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const cdp = await page.target().createCDPSession();
    const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1, radiusX: 4, radiusY: 4 }] });
    const pause = (ms) => new Promise((r) => setTimeout(r, ms));
    await page.goto(BASE + 'index.html?new&seed=3&speed=1&flat=1', { waitUntil: 'load' });
    await page.waitForFunction(() => window.__imago && window.__imago.state().tick > 30, { polling: 'raf', timeout: 60000 });
    const L = await page.evaluate(() => window.__imago.layout());
    const mid = (c) => [(c % 7 + 0.5) * L.cw, L.tableTop + (Math.trunc(c / 7) + 0.5) * L.ch];
    const named = () => page.evaluate(() => { const c = window.__imago.drag.lastCmd; window.__imago.drag.lastCmd = null; return c ? (c.roof ? -2 : c.cell) : -1; });
    const res = { drag: [0, 0, 0], tap: [0, 0, 0] }; // [hits, off by one square, other]
    const misses = [];
    const score = (way, meant, got, at) => { if (got !== meant) misses.push({ way, meant, got, at: at.map((v) => Math.round(v)) }); const r = res[way]; if (got === meant) r[0]++; else if (got >= 0 && Math.max(Math.abs(got % 7 - meant % 7), Math.abs(Math.trunc(got / 7) - Math.trunc(meant / 7))) === 1) r[1]++; else r[2]++; };
    async function release(x, y) {
      // rest, then the lift: a roll of up to 6 px in the last 30 ms, in two moves
      await pause(120 + rnd() * 120);
      const a = rnd() * Math.PI * 2, len = rnd() * 6;
      await touch('touchMove', x + Math.cos(a) * len / 2, y + Math.sin(a) * len / 2);
      await pause(10);
      await touch('touchMove', x + Math.cos(a) * len, y + Math.sin(a) * len);
      await pause(10);
      await touch('touchEnd');
    }
    for (let i = 0; i < N; i++) {
      const meant = Math.floor(rnd() * 56), [cx, cy] = mid(meant);
      const x = cx + gauss() * 4, y = cy + 56 + gauss() * 4; // by drag the puck sits 56 px above the thumb
      const sx = L.cw / 2, sy = L.toolY + L.tray / 2;
      await touch('touchStart', sx, sy);
      for (let k = 1; k <= 8; k++) { await touch('touchMove', sx + (x - sx) * k / 8, sy + (y - sy) * k / 8); await pause(8); }
      await release(x, y);
      await page.evaluate(() => new Promise(requestAnimationFrame));
      score('drag', meant, await named(), [x - cx, y - 56 - cy]);
    }
    // by tap: the sack in hand once (it stays in hand after each throw), then a touch on the square
    await touch('touchStart', L.cw / 2, L.toolY + L.tray / 2); await pause(20); await touch('touchEnd');
    for (let i = 0; i < N; i++) {
      if (!(await page.evaluate(() => window.__imago.drag.held === 'sack'))) { await touch('touchStart', L.cw / 2, L.toolY + L.tray / 2); await pause(20); await touch('touchEnd'); await pause(30); }
      const meant = Math.floor(rnd() * 56), [cx, cy] = mid(meant);
      const x = cx + gauss() * 4, y = cy + gauss() * 4;
      await touch('touchStart', x, y);
      await release(x, y);
      await page.evaluate(() => new Promise(requestAnimationFrame));
      score('tap', meant, await named(), [x - cx, y - cy]);
    }
    const night = await page.evaluate(() => ({ tick: window.__imago.state().tick, over: window.__imago.state().over, errs: (window.__imagoDrawErrors || []).length }));
    rows.push({ size: `${w}x${h}`, cw: L.cw.toFixed(1), ch: L.ch.toFixed(1), ...res, night, misses });
    await page.close();
  }
} finally { await browser.close(); }
console.log('\nsize      square (cw x ch)  way   meant  next square  other   miss rate');
for (const r of rows) for (const way of ['drag', 'tap']) { const [a, b, c] = r[way], n = a + b + c; console.log(`${r.size.padEnd(9)} ${(r.cw + ' x ' + r.ch).padEnd(17)} ${way.padEnd(5)} ${String(a).padStart(5)}  ${String(b).padStart(11)}  ${String(c).padStart(5)}   ${(100 * (n - a) / n).toFixed(1)}%`); }
console.log(JSON.stringify(rows.map((r) => ({ size: r.size, night: r.night }))));
for (const r of rows) console.log(r.size, 'misses (way, meant, named: -1 none, -2 the house; finger error x,y px from the square middle):', JSON.stringify(r.misses));
