// node tools/shoot3d.mjs <outdir> '<json>' : one browser, one page, the 3D window at a fixed sharpness (q). Stills and frame times.
// json: { base, q, w, h, frames (to time), budget (s), wait (ms for the page), profile (a browser profile dir), nobake, nofast (bake the table one piece a frame, not all in the next: a first frame sooner), settle (the frame count to wait for before timing), shots: [[name, debug, pre, opts]] }
//   opts: { state: a save file (the page is opened again with it), restore: a save file or 'new' (swapped in without a reload,
//           __imago.restore), w, h (a new viewport), qs: more of the address ('&flat=1' for the flat window),
//           skip: ticks to run first, clip, coach: the coach's stored state as text (a first visit's night one:
//           '{"done":false,"card":true,"tools":[]}') }. debug is merged into win.debug (window3d.js); pre runs in the page first
//   ("__imago.anim().turnedAt=1e15" hides the turned card). Each shot prints the mean time of a frame over `frames` frames once
//   every piece is baked. (The week builder, 4 Dec.)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const outdir = process.argv[2], spec = JSON.parse(process.argv[3] || '{}');
const BASE = spec.base || 'http://127.0.0.1:9038/now/';
const w = spec.w || 390, h = spec.h || 844, T0 = Date.now(), BUDGET = (spec.budget || 110) * 1000;
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu'], protocolTimeout: 900000, timeout: 120000, userDataDir: spec.profile || undefined }); // profile: a kept browser profile, so a shader built once is not built again
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => { errors.push('pageerror ' + e); console.log('pageerror ' + String(e).slice(0, 200)); });
  page.on('console', (m) => { if (m.type() === 'error' && !/NOTES\.md$/.test(page.url())) errors.push('console ' + m.text()); });
  let open = null;
  for (const [name, dbg, pre, opts = {}] of (spec.shots || [])) {
    if (Date.now() - T0 > BUDGET) { console.log('out of time before ' + name); break; }
    const key = (opts.state || 'new') + (opts.qs || '') + (opts.coach || '');
    if (key !== open) {
      const raw = opts.state ? readFileSync(opts.state, 'utf8') : null;
      await page.goto(BASE + 'NOTES.md', { waitUntil: 'load' });
      await page.evaluate((r, c) => { localStorage.clear(); if (r) localStorage.setItem('imago.save.v1', r); localStorage.setItem('imago.coach.v1', c || JSON.stringify({ done: true, card: true, tools: [] })); }, raw, opts.coach || null);
      await page.goto(BASE + 'index.html?q=' + (spec.q || 0.3) + (raw ? '' : '&seed=1') + (opts.qs || ''), { waitUntil: 'load' });
      await page.waitForFunction(() => window.__imago && window.__imago.state(), { timeout: spec.wait || 150000, polling: 1000 });
      await page.evaluate((nofast) => { const I = window.__imago; if (I.paused && I.paused()) I.goOn(); if (I.freeze) I.freeze(true); if (I.win && !nofast) I.win.debug.fast = true; }, !!spec.nofast);
      console.log('page ready at ' + ((Date.now() - T0) / 1000 | 0) + ' s');
      open = key;
    }
    if (opts.w) await page.setViewport({ width: opts.w, height: opts.h, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    if (opts.restore) { const r = opts.restore === 'new' ? null : readFileSync(opts.restore, 'utf8'); await page.evaluate((r) => { const I = window.__imago; I.restore(r || I.sim.save(I.sim.newWorld(1))); }, r); }
    if (opts.skip) await page.evaluate((n) => window.__imago.skip(n), opts.skip);
    if (pre) await page.evaluate(pre);
    const has3d = await page.evaluate((d) => { const W = window.__imago.win; if (!W || W.isOff()) return false; Object.assign(W.debug, d || {}); return true; }, dbg);
    let ms = 0;
    if (has3d) {
      const frames = () => page.evaluate(() => window.__imago.win.stats().frames);
      for (;;) { if (spec.nobake || !(await page.evaluate(() => window.__imago.win.stats().waiting))) break; if (Date.now() - T0 > BUDGET) break; await sleep(200); } // nobake: the window as it is, table pieces still baking
      let f0 = await frames(); while ((await frames()) < f0 + 1) await sleep(100); // a frame with every piece baked
      if (spec.settle) while ((await frames()) < spec.settle && Date.now() - T0 < BUDGET + 15000) await sleep(100); // settle: past the frames that build programs (2 to 9), so a frame time is the window's own
      f0 = await frames(); const t1 = Date.now(), N = spec.frames || 2;
      while ((await frames()) < f0 + N) await sleep(50);
      ms = (Date.now() - t1) / N;
    } else await sleep(600);
    await page.screenshot({ path: outdir + '/' + name + '.png', clip: opts.clip || undefined });
    const q = has3d ? await page.evaluate(() => window.__imago.win.stats().scale) : 'flat';
    console.log(name + (has3d ? ' ' + Math.round(ms) + ' ms a frame (q ' + q + ')' : ' (flat)') + ' at ' + ((Date.now() - T0) / 1000 | 0) + ' s');
  }
  const st = await page.evaluate(() => ({ shaderErr: window.__imagoShaderError || null, drawErr: window.__imagoDrawErrors || null }));
  console.log(JSON.stringify(st));
  if (errors.length) console.log('ERRORS ' + JSON.stringify(errors.slice(0, 6)));
} finally { await browser.close(); }
