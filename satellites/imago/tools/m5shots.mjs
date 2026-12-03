// BASE=http://127.0.0.1:8996/ OUT=/home/codespace/lw-drafts/imago/m5 flock /tmp/batch-browser.lock node tools/m5shots.mjs
// M5 stills at 360x640 and 412x915, flat window: a shelf Thing in hand, the sack in hand, aiming by tap with a generation-3
// footprint, and the pause sheet with real numbers after a scripted minute of play (throws by drag and by tap).
import { createRequire } from 'node:module';
import { newWorld, run, save } from '../src/sim/index.js';
import { newThing } from '../src/sim/world.js';
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const BASE = process.env.BASE || 'http://127.0.0.1:8991/';
const OUT = process.env.OUT || '/tmp/imago-m5';
// night one at tick 1300, Ushers walking; a generation-3 Fish on shelf slot 2 (made here for the stills only)
const S = run(newWorld(1), [{ tick: 700, k: 'throw', from: 'sack', cell: 45 }], 1300);
const t = newThing(S, 'Fish', { gen: 3, owner: { k: 'shelf', at: 2 } });
S.shelf[2] = t.id;
const str = save(S);
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu'], protocolTimeout: 180000, timeout: 120000 });
try {
  for (const [w, h] of [[360, 640], [412, 915]]) {
    const tag = `${w}x${h}`;
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const G = (fn, ...a) => page.evaluate(fn, ...a);
    const shot = async (n) => { const p = `${OUT}/${tag}-${n}.png`; await page.screenshot({ path: p }); console.log(p); };
    const frames = (n) => G((n) => new Promise((r) => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); f(); }), n);
    await page.goto(BASE + 'NOTES.md');
    await G((s) => { localStorage.clear(); localStorage.setItem('imago.save.v1', s); }, str);
    await page.goto(BASE + 'index.html?speed=1&flat=1', { waitUntil: 'load' });
    await page.waitForFunction(() => window.__imago && window.__imago.paused(), { polling: 'raf' });
    await page.tap('#goon');
    const L = await G(() => window.__imago.layout());
    // a shelf Thing in hand
    await page.touchscreen.tap(2.5 * L.cw, L.shelfY + L.tray / 2);
    await frames(4); await shot('m5-held-shelf');
    // aiming by tap with it: the finger down on the square in front of the nearest Usher
    const target = await G(() => { const I = window.__imago, S = I.state(); const v = S.visitorIds.map((i) => S.visitors[i]).filter((v) => v.state === 'walk').sort((a, b) => a.z - b.z)[0]; return v ? I.sim.cellAt(v.x, Math.max(0, v.z - v.speed * 14)) : 24; });
    const [x, y] = [(target % 7 + 0.5) * L.cw, L.tableTop + (Math.trunc(target / 7) + 0.5) * L.ch];
    await page.touchscreen.touchStart(x, y);
    await page.waitForFunction(() => window.__imago.preview().key, { polling: 'raf' });
    await frames(4); await shot('m5-aim-tap-gen3');
    console.log(tag, 'preview', JSON.stringify(await G(() => { const p = window.__imago.preview(); return { foot: p.foot, rest: p.rest, rings: p.rings, hits: p.hits }; })));
    await page.touchscreen.touchEnd();
    // the sack in hand
    await page.touchscreen.tap(L.cw / 2, L.toolY + L.tray / 2);
    await frames(4); await shot('m5-held-sack');
    // a scripted minute: potatoes by tap at the walkers, then some by drag, then pause
    const t0 = await G(() => window.__imago.state().tick);
    let k = 0;
    let n = 0;
    while ((await G(() => window.__imago.state().tick)) < t0 + 1800 && n < 2000) {
      n++;
      const tg = await G(() => { const I = window.__imago, S = I.state(); if (S.tick < S.throwReadyAt) return -1; const v = S.visitorIds.map((i) => S.visitors[i]).filter((v) => v.state === 'walk' && v.stack.length)[0]; return v ? I.sim.cellAt(v.x, Math.max(0, v.z - v.speed * 14)) : (S.tick % 56); });
      if (tg < 0) { await frames(3); continue; }
      k++;
      const [tx, ty] = [(tg % 7 + 0.5) * L.cw, L.tableTop + (Math.trunc(tg / 7) + 0.5) * L.ch];
      if (k % 2) {
        if ((await G(() => window.__imago.drag.held)) !== 'sack') await page.touchscreen.tap(L.cw / 2, L.toolY + L.tray / 2);
        await page.touchscreen.tap(tx, ty);
      } else {
        await page.touchscreen.touchStart(L.cw / 2, L.toolY + L.tray / 2);
        for (let i = 1; i <= 8; i++) await page.touchscreen.touchMove(L.cw / 2 + (tx - L.cw / 2) * i / 8, L.toolY + L.tray / 2 + (ty + 56 - L.toolY - L.tray / 2) * i / 8);
        await page.touchscreen.touchEnd();
      }
      await frames(20);
    }
    await page.touchscreen.tap(L.W - 72, L.footY + (L.H - L.footY) / 2);
    await page.waitForFunction(() => window.__imago.paused(), { polling: 'raf' });
    await frames(4); await shot('m5-pause-sheet');
    console.log(tag, 'sheet', JSON.stringify(await G(() => document.getElementById('pause').innerText)));
    await page.close();
  }
} finally { await browser.close(); }
