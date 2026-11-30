// Shared helpers for the node + puppeteer port of the Python Playwright suites in ../tests/.
// The wrapper below mimics the small part of Playwright's API the suites use, so each port reads line for line like its original.
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import { dirname, resolve } from 'path';
import { mkdirSync } from 'fs';
import { spawn } from 'child_process';
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const here = dirname(fileURLToPath(import.meta.url));
export const GAME_DIR = resolve(here, '..');
export const URL = process.env.DIGGY_URL || pathToFileURL(resolve(GAME_DIR, 'index.html')).href;
export const S = (process.env.DIGGY_SHOTS || '/tmp/diggy-scratch/shots') + '/';
mkdirSync(S, { recursive: true });
export const ARGS = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
export const sleep = ms => new Promise(r => setTimeout(r, ms));

// Playwright evaluates a string that looks like a function by calling it; puppeteer evaluates the string as an expression. Bridge that.
const isFn = s => /^\s*(\(|async\s|function\b|[A-Za-z_$][\w$]*\s*=>)/.test(s);
const callStr = (js, arg) => isFn(js) ? '(' + js + ')(' + (arg === undefined ? '' : JSON.stringify(arg)) + ')' : js;
const norm = v => v === undefined ? null : v;
// 30 Nov: the start card with its mode buttons became the world shelf. The ported suites still say "tap #mS"; these legacy
// selectors now enter that kind of world through the game's own play() (the Classic kinds swap in place as before), and
// "#menub" opens the shelf and then the "more" corner, where World Card, Friends, My photos and the settings now live.
// The new menus themselves are driven by real taps in t11_basics.
const LEGACY = { '#mC': "play('classic',0,0)", '#mS': "play('classic',1,0)", '#mP': "play('classic',1,1)", '#mSky': "play('sky')", '#mOne': "play('one')", '#mFlat': "play('flat')", '#mHunt': "play('hunt')" };
async function legacyTap(f, sel, tapFn) {
  if (LEGACY[sel]) { await f.evaluate('Promise.resolve(__dbg.' + LEGACY[sel] + ').then(()=>1)'); return true }
  if (sel === '#menub') { const up = await f.evaluate("getComputedStyle(document.getElementById('more')).display!=='none'"); if (!up && (await f.evaluate("document.getElementById('start').style.display==='flex'"))) { await tapFn('#moreb'); await sleep(100); return true }
  if (!up) { await tapFn('#worldsb'); await sleep(250);
    // (if the shelf did not open, say so in the log and open the corner through the game, so one slow frame does not end a whole suite)
    if (!(await f.evaluate("document.getElementById('start').style.display==='flex'"))) { console.log('LEGACY-FALLBACK worlds button did not open the shelf', await f.evaluate("JSON.stringify({p:__dbg.panel,g:__dbg.netGuest,j:__dbg.Net.joining,s:document.getElementById('start').style.display})")); await f.evaluate("__dbg.showScr('more')") }
    else await tapFn('#moreb'); await sleep(100) } return true }
  return false }
// ready, and the first-frame cover lifted (it lifts once the near land is built, at most 8 s)
const waitReady = async p => { try { await p.waitForFunction('window.__dbg&&__dbg.ready&&!__dbg.coverUp', { timeout: 30000 }) } catch (e) {} };

class Frame {
  constructor(f) { this.f = f }
  async evaluate(js, arg) { return norm(await this.f.evaluate(callStr(js, arg))) }
  async tap(sel) { if (await legacyTap(this.f, sel, s => this.tap(s))) return; await this.f.waitForSelector(sel, { visible: true, timeout: 30000 }); return this.f.tap(sel) }
}
class Page {
  constructor(p, ctx) { this.p = p; this.ctx = ctx; this.mouse = p.mouse; this.keyboard = p.keyboard; this.main_frame = null }
  async goto(u) { await this.p.goto(u, { waitUntil: 'load', timeout: 120000 }); await waitReady(this.p) }
  async reload() { await this.p.reload({ waitUntil: 'load', timeout: 120000 }); await waitReady(this.p) }
  async wait_for_timeout(ms) { await sleep(ms) }
  // SwiftShader on a shared box runs the game slower than wall time (dt is capped at 50 ms). Where a Python suite waited for the
  // simulation to move something, the port waits the same number of GAME seconds (play time), with a wall-clock cap of 4x.
  async wait_game(ms) { const t0 = await this.evaluate('()=>__dbg.ptime'), w0 = Date.now();
    while (Date.now() - w0 < ms * 4) { await sleep(100); const t = await this.evaluate('()=>__dbg.ptime'); if (t - t0 >= ms / 1000) return; if (await this.evaluate('()=>__dbg.paused')) { await sleep(Math.max(0, ms - (Date.now() - w0))); return } } }
  async evaluate(js, arg) { return norm(await this.p.evaluate(callStr(js, arg))) }
  // the shelf redraws itself when a world's picture arrives; a tap that lands on the old card retries once on the new one
  async tap(sel) { if (await legacyTap(this.p, sel, s => this.tap(s))) return; await this.p.waitForSelector(sel, { visible: true, timeout: 30000 }); try { await this.p.tap(sel) } catch (e) { if (!/detached/i.test(String(e))) throw e; await sleep(150); await this.p.tap(sel) } }
  async click(sel) { if (await legacyTap(this.p, sel, s => this.click(s))) return; await this.p.waitForSelector(sel, { visible: true, timeout: 30000 }); await this.p.click(sel) }
  async fill(sel, v) { await this.p.waitForSelector(sel, { visible: true, timeout: 30000 });
    await this.p.$eval(sel, (el, v) => { el.focus(); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })) }, v) }
  async is_visible(sel) { return this.p.$eval(sel, el => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0 }).catch(() => false) }
  async screenshot(o) { await this.p.screenshot({ path: typeof o === 'string' ? o : o.path }) }
  async set_viewport_size(v) { await this.p.setViewport(Object.assign({}, this.ctx.vp, { width: v.width, height: v.height })) }
  async set_content(h) { await this.p.setContent(h, { waitUntil: 'load' }) }
  get frames() { return this.p.frames().map(f => f === this.p.mainFrame() ? this : new Frame(f)) }
  async close() { await this.p.close() }
}
class Context {
  constructor(bc, vp) { this.bc = bc; this.vp = vp; this.init = [] }
  async add_init_script(src) { this.init.push(src) }
  async new_page() {
    // each page in its own window, so several pages stay visible and keep animating together (Playwright behaves like this)
    const p = await this.bc.newPage({ type: 'window' }); await p.setViewport(this.vp);
    try { const c = await p.createCDPSession(); await c.send('Emulation.setFocusEmulationEnabled', { enabled: true }) } catch (e) {}
    for (const s of this.init) await p.evaluateOnNewDocument(s);
    return new Page(p, this) }
  async close() { await this.bc.close() }
}
export async function browser() {
  return puppeteer.launch({ headless: true, args: ARGS, protocolTimeout: 180000, timeout: 120000 }) }
// a fresh context has its own storage, like Playwright's new_context
export async function new_context(b, o = {}) {
  const vp = o.viewport || { width: 390, height: 780 }, touch = o.has_touch !== undefined ? o.has_touch : false;
  return new Context(await b.createBrowserContext(), { width: vp.width, height: vp.height, isMobile: !!o.is_mobile, hasTouch: !!touch, deviceScaleFactor: 1 }) }
export async function newpage(b, w = 390, h = 780, ctx = null) {
  if (!ctx) ctx = await new_context(b, { viewport: { width: w, height: h }, has_touch: true, is_mobile: true });
  const pg = await ctx.new_page(), errs = [];
  pg.p.on('pageerror', e => errs.push('PAGEERROR ' + (e && e.message || e)));
  pg.p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); else if (m.type() === 'log') console.log('LOG', m.text()) });
  return [ctx, pg, errs] }

// results, printed as PASS/FAIL lines and a summary, like the Python suites
export function suite(name) {
  const results = {}, order = [];
  const ok = (n, c, info = '') => { results[n] = !!c; order.push(n); let s = typeof info === 'string' ? info : JSON.stringify(info); if (s && s.length > 700) s = s.slice(0, 700);
    console.log((c ? 'PASS ' : 'FAIL ') + n, s === undefined ? '' : s) };
  const end = () => { const bad = order.filter(n => !results[n]);
    console.log(JSON.stringify(results)); console.log('SUMMARY ' + name + ': ' + (order.length - bad.length) + ' of ' + order.length + ' pass' + (bad.length ? ' FAILED: ' + bad.join(', ') : ''));
    process.exitCode = bad.length ? 1 : 0 };
  return { ok, end, results } }

// deep equality with Python semantics for lists and dicts (key order ignored)
export function eq(a, b) {
  if (a === b) return true; if (a == null || b == null) return a == b;
  if (typeof a !== 'object' || typeof b !== 'object') return a === b;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === b.length && a.every((v, i) => eq(v, b[i]));
  const ka = Object.keys(a).sort(), kb = Object.keys(b).sort(); return eq(ka, kb) && ka.every(k => eq(a[k], b[k])) }

// the test double for Firebase (tests/mock_firebase.py, unchanged), run as its own process on the given port
export async function mockFirebase(port) {
  const code = 'import sys,time;sys.path.insert(0,sys.argv[1]);import mock_firebase as m;m.start(int(sys.argv[2]));print("up",flush=True);time.sleep(10**9)';
  const pr = spawn('python3', ['-I', '-c', code, resolve(GAME_DIR, 'tests'), String(port)], { stdio: ['ignore', 'pipe', 'ignore'] });
  await new Promise((res, rej) => { pr.stdout.on('data', d => { if (String(d).includes('up')) res() }); pr.on('exit', c => rej(new Error('mock exited ' + c))) });
  const base = 'http://127.0.0.1:' + port;
  return { base, pid: pr.pid, tree: async path => { const r = await fetch(base + '/' + path + '.json'); return r.json() }, stop: () => { try { process.kill(pr.pid) } catch (e) {} } } }
