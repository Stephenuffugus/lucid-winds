// flock /tmp/batch-browser.lock node test/play.mjs  (server on 127.0.0.1:8991 from satellites/imago, started outside the lock)
// One browser run at 390x844 and 360x640 with touch. Waits only in simulation ticks. Also takes the section 9 screenshots.
import { createRequire } from 'node:module';
import { newWorld, run, save } from '../src/sim/index.js';
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const BASE = 'http://127.0.0.1:8991/';
// the 3D window is slow on a machine with no graphics chip: IMAGO_QS='&flat=1' runs this suite on the flat window (the rules and the touch code are the same)
const QS = process.env.IMAGO_QS || '&q=0.25';
const OUT = process.env.SHOTS || '/tmp/imago-m1/shots';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
let pass = 0, fail = 0;
const ok = (v, m) => { if (v) { pass++; console.log('ok   ' + m); } else { fail++; console.log('FAIL ' + m); } };

const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu'], protocolTimeout: 180000, timeout: 120000 });
const sizes = [[390, 844], [360, 640]];
try {
  for (const [w, h] of sizes) {
    const tag = `${w}x${h}`;
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const errors = [], outside = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error' && !/NOTES\.md$/.test(page.url())) errors.push(m.text()); }); // the NOTES.md stop asks Chrome for /favicon.ico
    page.on('request', (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith('data:')) outside.push(r.url()); });
    const G = (fn, ...a) => page.evaluate(fn, ...a);
    const untilTick = async (pred, arg, max = 60000) => page.waitForFunction(pred, { timeout: max, polling: 'raf' }, arg);
    const shot = async (name) => { const p = `${OUT}/${tag}-${name}.png`; await page.screenshot({ path: p }); console.log('     shot ' + p); };
    const L = async () => G(() => window.__imago.layout());
    const sackXY = (l) => [l.cw / 2, l.toolY + l.tray / 2];
    const cellCentreTable = (l, cell) => [(cell % 7 + 0.5) * l.cw, l.tableTop + (Math.trunc(cell / 7) + 0.5) * l.ch];
    async function dragTo(from, to, steps = 12, holdTicks = 0) {
      await page.touchscreen.touchStart(from[0], from[1]);
      for (let i = 1; i <= steps; i++) await page.touchscreen.touchMove(from[0] + (to[0] - from[0]) * i / steps, from[1] + (to[1] - from[1]) * i / steps);
      if (holdTicks) { const t0 = await G(() => window.__imago.state().tick); await untilTick((n) => window.__imago.state().tick >= n, t0 + holdTicks); }
    }

    // ---- the first second, a fresh night ----
    await page.goto(BASE + 'index.html?new&seed=1&speed=4' + QS, { waitUntil: 'load' });
    await untilTick(() => window.__imago && window.__imago.state().tick >= 8);
    if (!ONLY || ONLY.includes('1')) await shot('1-first-second');
    ok(await G(() => window.__imago.DEV_LINE === 'In development, M1'), `${tag} the dev line comes from one constant`);

    // ---- free running speed, measured in ticks ----
    const rate = async (n) => G(async (n) => { const I = window.__imago; const t0 = I.state().tick, m0 = performance.now(); await new Promise((res) => { const f = () => (I.state().tick >= t0 + n ? res() : requestAnimationFrame(f)); f(); }); return (performance.now() - m0) / (I.state().tick - t0); }, n);
    await untilTick(() => window.__imago.state().visitorIds.length > 0 && window.__imago.state().tick >= 640);
    const free = await rate(30);

    // ---- a real drag from the sack onto the Usher ----
    let l = await L();
    const usherCell = await G(() => { const I = window.__imago, S = I.state(), v = S.visitors[S.visitorIds[0]]; return I.sim.cellAt(v.x, v.z); });
    const [cx, cy] = cellCentreTable(l, usherCell);
    await dragTo(sackXY(l), [cx, cy + 56], 14);
    const during = await G(() => ({ cell: window.__imago.drag.cell, dragging: window.__imago.dragging() }));
    ok(during.dragging && during.cell === usherCell, `${tag} the outline sits on the Usher's cell while aiming (${during.cell} vs ${usherCell})`);
    const aim = await rate(15);
    ok(aim / free > 2, `${tag} aim time slows the night (${free.toFixed(1)} ms a tick free, ${aim.toFixed(1)} while aiming)`);
    await page.touchscreen.touchEnd();
    const t1 = await G(() => window.__imago.state().tick);
    await untilTick((n) => window.__imago.state().tick >= n, t1 + 14);
    const res = await G((cell) => { const S = window.__imago.state(); const last = S.log.tonight[S.log.tonight.length - 1]; const laid = S.thingIds.filter((id) => S.things[id].owner.k === 'world' && S.things[id].fam === 'Fish').length; return { last, laid }; }, usherCell);
    ok(res.last && res.last.k === 'throw' && res.last.cell === usherCell, `${tag} the throw went where the outline said (${JSON.stringify(res.last)})`);
    ok(res.laid === 1, `${tag} the Usher laid a Fish`);

    // ---- cancel: release off the board ----
    const before = await G(() => ({ n: window.__imago.state().log.tonight.length, r: window.__imago.state().throwReadyAt }));
    l = await L();
    await dragTo(sackXY(l), [l.W * 0.8, l.footY + 20], 6);
    await page.touchscreen.touchEnd();
    const t2 = await G(() => window.__imago.state().tick);
    await untilTick((n) => window.__imago.state().tick >= n, t2 + 3);
    const after = await G(() => ({ n: window.__imago.state().log.tonight.length, r: window.__imago.state().throwReadyAt }));
    ok(after.n === before.n && after.r === before.r, `${tag} a cancel logs nothing and spends no recovery`);

    // ---- the two views agree for every Thing ----
    const agree = await G(() => {
      const I = window.__imago, S = I.state(), L = I.layout(), P = I.project; let bad = 0, n = 0;
      const chk = (x, z) => { const [wx, wy] = P.windowXY(L, x, z), [tx, ty] = P.tableXY(L, x, z); n++; if (Math.abs(wx - tx) > 1e-6 || Math.abs((L.sy - L.sill / 2 - wy) / L.wch - (ty - (L.sy + L.sill / 2)) / L.ch) > 1e-6) bad++; };
      for (const id of S.thingIds) { const t = S.things[id]; if (t.owner.k === 'world') chk(t.x, t.z); }
      for (const id of S.visitorIds) chk(S.visitors[id].x, S.visitors[id].z);
      return { bad, n };
    });
    ok(agree.n >= 3 && agree.bad === 0, `${tag} window x equals table x and the two depths match row for row (${agree.n} checked)`);

    // ---- mid-night: a guest knocking (a node-made save, loaded by the page) ----
    const S2 = run(newWorld(1), [{ tick: 900, k: 'throw', from: 'sack', cell: 45 }], 2012);
    // leave the game first (it saves on the way out), then plant the save from a quiet page of the same folder
    await page.goto(BASE + 'NOTES.md', { waitUntil: 'load' });
    await G((s) => localStorage.setItem('imago.save.v1', s), save(S2));
    await page.goto(BASE + 'index.html?speed=1' + QS, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__imago && window.__imago.state(), { polling: 'raf' });
    ok(await G(() => window.__imago.state().tick >= 2012), `${tag} the page resumes a saved night`);
    await untilTick(() => window.__imago.state().guests.length > 0);
    const tk = await G(() => window.__imago.state().tick);
    await untilTick((n) => window.__imago.state().tick >= n, tk + 40);
    if (!ONLY || ONLY.includes('2')) await shot('2-guest-knocking');
    // tap the sill: the latch
    l = await L();
    await page.touchscreen.tap(l.W * 0.15, l.sy);
    await untilTick(() => window.__imago.state().shelf[0] !== 0);
    ok(true, `${tag} tapping the sill let the guest in`);
    const tk2 = await G(() => window.__imago.state().tick);
    await untilTick((n) => window.__imago.state().tick >= n, tk2 + 12);
    if (!ONLY || ONLY.includes('3')) await shot('3-shelf-after-homecoming');
    const gen = await G(() => { const S = window.__imago.state(); return S.things[S.shelf[0]].gen; });
    ok(gen === 2, `${tag} it lands on the shelf one generation older`);
    // tap the shelf slot: the inspect panel, over the trays
    await page.touchscreen.tap(l.cw / 2, l.shelfY + l.tray / 2);
    await untilTick(() => window.__imago.panel());
    if (!ONLY || ONLY.includes('4')) await shot('4-inspect');
    const text = await G(() => document.getElementById('panel').textContent);
    ok(/2nd generation/.test(text), `${tag} the panel names it: ${text.slice(0, 60)}`);
    await page.touchscreen.tap(l.W / 2, l.toolY + 10);
    ok(!(await G(() => window.__imago.panel())), `${tag} a tap on the panel closes it`);
    // throw the homecomer back at the Usher
    const vcell = await G(() => { const I = window.__imago, S = I.state(), v = S.visitors[S.visitorIds[0]]; return I.sim.cellAt(v.x, v.z); });
    const [vx, vy] = cellCentreTable(l, vcell);
    await dragTo([l.cw / 2, l.shelfY + l.tray / 2], [vx, vy + 56], 12);
    await page.touchscreen.touchEnd();
    const tk3 = await G(() => window.__imago.state().tick);
    await untilTick((n) => window.__imago.state().tick >= n, tk3 + 16);
    const lays = await G(() => window.__imago.state().stats.lays);
    ok(lays >= 3, `${tag} thrown again it makes the Usher lay two (lays ${lays})`);
    if (!ONLY || ONLY.includes('5')) await shot('5-after-second-throw');

    ok(errors.length === 0, `${tag} no page error ${errors.slice(0, 3).join(' | ')}`);
    ok(outside.length === 0, `${tag} no request outside the game's folder ${outside.slice(0, 3).join(' ')}`);
    await page.close();
  }
  // ---- a private page in a sandboxed frame: storage throws. A whole night must still play, and Again starts night one ----
  for (const [w, h, how] of [[390, 844, 'setItem'], [360, 640, 'getter']]) {
    const tag = `${w}x${h} storage ${how} throws:`;
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.evaluateOnNewDocument((how) => {
      if (how === 'setItem') Storage.prototype.setItem = function () { throw new DOMException('quota', 'QuotaExceededError'); };
      else Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('denied', 'SecurityError'); } });
    }, how);
    const G = (fn, ...a) => page.evaluate(fn, ...a);
    await page.goto(BASE + 'index.html?new&seed=5&speed=8' + QS, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__imago && window.__imago.state().tick > 30, { polling: 'raf', timeout: 60000 });
    const l = await G(() => window.__imago.layout());
    await page.touchscreen.touchStart(l.cw / 2, l.toolY + l.tray / 2);
    for (let i = 1; i <= 8; i++) await page.touchscreen.touchMove(l.cw / 2 + (3 * l.cw) * i / 8, l.toolY + (l.tableTop + 3.5 * l.ch + 56 - l.toolY) * i / 8);
    await page.touchscreen.touchEnd();
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); // the page saves when hidden: must not break
    await page.waitForFunction(() => window.__imago.state().over, { polling: 'raf', timeout: 300000 });
    const end = await G(() => ({ thrown: window.__imago.state().stats.throws, again: getComputedStyle(document.getElementById('again')).display }));
    ok(end.thrown >= 1 && end.again === 'block', `${tag} a whole night plays to dawn (${end.thrown} thrown), Again shows`);
    const seed0 = await G(() => window.__imago.state().seed);
    await page.tap('#again');
    await page.waitForFunction(() => window.__imago.state().tick > 3, { polling: 'raf', timeout: 60000 });
    const fresh = await G(() => { const S = window.__imago.state(); return { night: S.night, over: S.over, tick: S.tick, seed: S.seed, things: S.thingIds.length }; });
    ok(fresh.night === 1 && !fresh.over && fresh.tick < 600 && fresh.seed !== seed0 && fresh.things === 0, `${tag} Again starts night one afresh (${JSON.stringify(fresh)})`);
    ok(errors.length === 0, `${tag} no page error ${errors.slice(0, 3).join(' | ')}`);
    await page.close();
  }
} finally { await browser.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
