// Shared puppeteer helpers for the Biscuit Bandit web build.
// Run every browser script as: flock /tmp/batch-browser.lock timeout 230 node test/<x>.mjs
// The server (tools/serve.sh, port 8955) must be started OUTSIDE the lock.
import { createRequire } from 'module';
const require = createRequire('/workspaces/sws-tools/package.json');
export const puppeteer = require('puppeteer');
export const BASE = process.env.BB_URL || 'http://127.0.0.1:' + (process.env.BB_PORT || 8955) + '/';
export const SHOTS = process.env.BB_SHOTS || (process.env.BB_SCRATCH || '/tmp/biscuit-scratch') + '/shots';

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

// Multi-touch through Chrome's own input system (CDP), so Godot gets real
// touchstart/touchmove/touchend events with separate ids, like two thumbs.
export class Touch {
  constructor(page) { this.page = page; this.pts = new Map(); this.cdp = null; }
  async init() { this.cdp = await this.page.createCDPSession(); return this; }
  list() { return [...this.pts.entries()].map(([id, p]) => ({ x: p.x, y: p.y, id, radiusX: 10, radiusY: 10, force: 1 })); }
  async down(id, x, y) { this.pts.set(id, { x, y }); await this.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: this.list() }); }
  async move(id, x, y) { this.pts.set(id, { x, y }); await this.cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: this.list() }); }
  // CDP: a touchEnd lifts EVERY finger. To lift one and keep the others, send the
  // ones that stay as a touchMove (Chrome diffs the list and releases the missing one).
  async up(id) {
    this.pts.delete(id);
    if (this.pts.size) await this.cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: this.list() });
    else await this.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
}

// A thumb on the game's stick and on its buttons, steering in world directions.
export class Thumbs {
  constructor(page, touch) { this.page = page; this.t = touch; this.stickDown = false; this.ui = null; this.origin = null; }
  async layout() { const s = await q(this.page, 'state'); this.ui = s.ui; return s; }
  // dir: world [x, z]; mag 0..1. Uses the live camera yaw, as a player's eyes do.
  async stick(s, dir, mag = 1) {
    if (!this.ui) this.ui = s.ui;
    const cy = s.cam.yaw;
    const fwd = [-Math.sin(cy), -Math.cos(cy)], right = [Math.cos(cy), -Math.sin(cy)];
    const l = Math.hypot(dir[0], dir[1]) || 1;
    const d = [dir[0] / l * mag, dir[1] / l * mag];
    const vx = d[0] * right[0] + d[1] * right[1];
    const vy = -(d[0] * fwd[0] + d[1] * fwd[1]);
    const r = this.ui.stick_r / this.ui.u;       // CSS px
    if (!this.stickDown) {
      this.origin = [this.ui.stick_home[0] / this.ui.u, this.ui.stick_home[1] / this.ui.u];
      await this.t.down(1, this.origin[0], this.origin[1]);
      this.stickDown = true;
    }
    await this.t.move(1, this.origin[0] + vx * r * 0.97, this.origin[1] + vy * r * 0.97);
  }
  async release() { if (this.stickDown) { await this.t.up(1); this.stickDown = false; } }
  async tap(id) {
    const b = this.ui.buttons[id];
    const x = b.c[0] / this.ui.u, y = b.c[1] / this.ui.u;
    await this.t.down(2, x, y);
    await frames(this.page, 1);
    await this.t.up(2);
  }
}
