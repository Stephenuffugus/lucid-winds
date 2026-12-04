// Shared puppeteer helpers for the Biscuit Bandit web build.
// Run every browser script as: flock /tmp/batch-browser.lock timeout 230 node test/<x>.mjs
// The server (tools/serve.sh, port 8955) must be started OUTSIDE the lock.
import { createRequire } from 'module';
const require = createRequire('/workspaces/sws-tools/package.json');
export const puppeteer = require('puppeteer');
export const BASE = process.env.BB_URL || 'http://127.0.0.1:8955/';
export const SHOTS = process.env.BB_SHOTS || '/tmp/biscuit-scratch/shots';

export async function launch() {
  return puppeteer.launch({
    headless: true,
    protocolTimeout: 180000,
    timeout: 120000,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'],
  });
}

// Open the game. vp = {width, height, touch, landscape}
export async function open(browser, vp = { width: 844, height: 390, touch: true }, query = '') {
  const page = await browser.newPage();
  const logs = [];
  page.on('console', m => logs.push(m.type() + ': ' + m.text()));
  page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  await page.setViewport({ width: vp.width, height: vp.height, isMobile: !!vp.touch, hasTouch: !!vp.touch,
    isLandscape: vp.width > vp.height, deviceScaleFactor: vp.dpr || 1 });
  const t0 = Date.now();
  await page.goto(BASE + (query ? '?' + query : ''), { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction('window.bbFirstFrame || window.bbFailed', { timeout: 150000, polling: 250 });
  const failed = await page.evaluate('window.bbFailed || null');
  if (failed) throw new Error('game failed to start: ' + failed + '\n' + logs.join('\n'));
  const firstFrameMs = await page.evaluate('window.bbFirstFrame');
  return { page, logs, firstFrameMs, wallMs: Date.now() - t0 };
}

export async function q(page, cmd, arg) {
  return page.evaluate((c, a) => window.bbQuery(c, a), cmd, arg === undefined ? null : arg);
}

// Wait in GAME time: poll until fn(state) is true or the game has run maxFrames more frames.
export async function waitGame(page, cmd, pred, maxFrames = 600) {
  const start = (await q(page, 'perf')).frames;
  for (;;) {
    const s = await q(page, cmd);
    if (pred(s)) return s;
    const f = (await q(page, 'perf')).frames;
    if (f - start > maxFrames) throw new Error('waitGame: gave up after ' + (f - start) + ' frames: ' + JSON.stringify(s).slice(0, 400));
    await new Promise(r => setTimeout(r, 30));
  }
}

// Let the game run n frames (game time, not wall time).
export async function frames(page, n) {
  const start = (await q(page, 'perf')).frames;
  for (;;) {
    const f = (await q(page, 'perf')).frames;
    if (f - start >= n) return f;
    await new Promise(r => setTimeout(r, 20));
  }
}

// Frame time measured in the page by requestAnimationFrame over ms milliseconds.
export async function rafTimes(page, ms = 3000) {
  return page.evaluate((ms) => new Promise(res => {
    const ts = []; const end = performance.now() + ms;
    function f(t) { ts.push(t); if (t < end) requestAnimationFrame(f); else {
      const d = []; for (let i = 1; i < ts.length; i++) d.push(ts[i] - ts[i - 1]);
      d.sort((a, b) => a - b);
      const mean = d.reduce((a, b) => a + b, 0) / d.length;
      res({ n: d.length, mean: +mean.toFixed(1), median: +d[d.length >> 1].toFixed(1), p95: +d[Math.floor(d.length * 0.95)].toFixed(1) });
    } }
    requestAnimationFrame(f);
  }), ms);
}

export function assert(cond, msg) { if (!cond) { throw new Error('ASSERT FAILED: ' + msg); } console.log('ok  ' + msg); }
