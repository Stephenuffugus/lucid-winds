// The phone build, played by REAL touch at 844 x 390 (a phone on its side):
//   second one in the start place (a picture), a stranger's thumb on the stick from second 2.5
//   (the dog must have moved by second ten, a picture), the drawer opened by a touch on the
//   "In development" line (a picture), then every other place chosen from it by touch: each one
//   shows its dog, and the thumb moves that dog (the controls survive the change). In the garden
//   the Sniff button is held (sniff used once; a picture through the dog's eyes).
// Waits are in game time (each place's own clock, state().t). Pictures under $BB_SCRATCH/shots.
//   BB_URL=http://127.0.0.1:8959/ flock /tmp/batch-browser.lock timeout 230 node test/world-play.mjs [query] [tour|dog]
// The "dog" part: the drawer's Dog choice set to Painted by touch, the painted dog moved by the thumb
// in the start place (a picture), then "Meet the dog" chosen by touch (a picture).
import { launch, open, q, frames, Touch, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const QUERY = process.argv[2] || '';
const PART = process.argv[3] || 'tour';   // tour: second one, second ten, the drawer; places: each place by touch,
// sniff once, back; dog: Painted from the drawer, then Meet the dog. Three short runs: on this box the
// headless page closes itself after a minute or two, so no one run holds it long.
const browser = await launch();
const log = (...a) => console.log(...a);
const results = [];
const ok = (cond, msg) => { results.push((cond ? 'ok   ' : 'FAIL ') + msg); log((cond ? 'ok   ' : 'FAIL ') + msg); };
try {
  const W = 844, H = 390;
  const { page, logs, firstFrameMs } = await open(browser, { width: W, height: H, touch: true }, QUERY);
  const t = await new Touch(page).init();
  const shot = async (name) => { const f = `${SHOTS}/world-${name}.png`; await page.screenshot({ path: f }); return f; };
  const state = async () => (await q(page, 'state')) || {};
  const untilT = async (t1, during) => {
    // one look every 150 ms: polling the bridge hard makes the headless page close itself on this box
    for (let i = 0; i < 4000; i++) { const s = await state(); if (s.t >= t1) return s; if (during) await during(s); await new Promise(r => setTimeout(r, 150)); }
    throw new Error('game time did not reach ' + t1);
  };
  const stickAt = (s) => (s.ui && s.ui.stick_home) ? [s.ui.stick_home[0] / s.ui.u, s.ui.stick_home[1] / s.ui.u, s.ui.stick_r / s.ui.u] : [W * 0.147, H * 0.69, 60];
  const tapEl = async (sel) => {
    const r = await page.$eval(sel, e => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
    await t.down(3, r[0], r[1]); await new Promise(res => setTimeout(res, 60)); await t.up(3);
  };
  const tapPlace = async (name) => {
    if (await page.$eval('#drawer', e => e.hidden)) await tapEl('#devtag');
    const h = await page.evaluateHandle((n) => [...document.querySelectorAll('#drawer button')].find(b => b.textContent === n), name);
    const box = await h.boundingBox();
    await t.down(3, box.x + box.width / 2, box.y + box.height / 2); await new Promise(res => setTimeout(res, 60)); await t.up(3);
  };
  // push the stick forward for `secs` of game time; returns how far the dog went
  const thumb = async (secs) => {
    let s = await state(); const p0 = s.dog.pos; const [x, y, r] = stickAt(s); const tEnd = s.t + secs;
    await t.down(1, x, y);
    s = await untilT(tEnd, async () => { await t.move(1, x + r * 0.15, y - r * 0.9); });
    await t.up(1);
    return Math.hypot(s.dog.pos[0] - p0[0], s.dog.pos[2] - p0[2]);
  };
  const w0 = await q(page, 'world');
  log('first frame', Math.round(firstFrameMs), 'ms; places', w0.places.map(p => p.id).join(' '), '; start', w0.current, '; builds ms', JSON.stringify(w0.builds));
  const perfLine = async () => { const p = await q(page, 'perf'); return `${Math.round(p.fps)} fps, ${p.draw_calls} draw calls, ${p.primitives} triangles`; };
  let s = await state();
  if (PART === 'dog') {
    await tapEl('#devtag'); await frames(page, 1);
    const h = await page.evaluateHandle(() => [...document.querySelectorAll('#drawer button')].find(b => b.textContent === 'Painted dog'));
    const box = h.asElement() ? await h.boundingBox() : null;
    ok(!!box, 'the drawer offers Dog: Blocks / Painted');
    if (box) {
      await t.down(3, box.x + box.width / 2, box.y + box.height / 2); await new Promise(res => setTimeout(res, 60)); await t.up(3);
      await frames(page, 3);
      const w = await q(page, 'world');
      ok(w.choices[0].current === 'painted', `Painted chosen by touch (${JSON.stringify(w.choices[0].current)}); ${await perfLine()}`);
      const d = await thumb(3.0);
      ok(d > 0.5, `${w.current}: the thumb moves the painted dog ${d.toFixed(2)} m in 3 game s`);
      await shot('painted-' + w.current);
    }
    if (w0.places.find(p => p.id === 'meet')) {
      await tapPlace('Meet the dog');
      await page.waitForFunction(() => window.bbPlace === 'meet', { timeout: 60000 });
      await frames(page, 6);
      ok(true, `Meet the dog entered by touch in ${(await q(page, 'world')).switch_ms} ms; ${await perfLine()}`);
      await shot('meet');
    } else ok(false, 'no Meet the dog place in this build');
    const errs = logs.filter(l => /^pageerror|SCRIPT ERROR|USER ERROR|\bERROR:/.test(l));
    ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 5).join(' || ') : ''));
    log('engine warnings (not errors):', logs.filter(l => /WARNING:/.test(l)).length);
    log(results.filter(r => r.startsWith('FAIL')).length ? 'SOME FAILED' : 'ALL PASSED');
  }
  if (PART !== 'dog') {
  if (PART === 'tour') {
  // second one and second ten in the start place
  const tStart = s.t;
  s = await untilT(tStart + 1.0); await shot('t01');
  ok(!!s.dog, `second one: the dog stands in the ${w0.current} at ${JSON.stringify(s.dog.pos)} (${await perfLine()})`);
  const p1 = s.dog.pos;
  s = await untilT(tStart + 2.5);
  const [sx, sy, sr] = stickAt(s);
  await t.down(1, sx, sy);
  s = await untilT(tStart + 10.0, async () => { await t.move(1, sx + sr * 0.3, sy - sr * 0.9); });
  await shot('t10');
  await t.up(1);
  const moved = Math.hypot(s.dog.pos[0] - p1[0], s.dog.pos[2] - p1[2]);
  ok(moved > 1.0, `second ten: a thumb on the stick since second 2.5 moved the dog ${moved.toFixed(2)} m`);
  // the drawer
  await tapEl('#devtag'); await frames(page, 1);
  ok(!(await page.$eval('#drawer', e => e.hidden)), 'the drawer opens at a touch on the In development line');
  await shot('drawer');
  log('readout', await page.$eval('#readout', e => e.textContent));
  }
  if (PART === 'places') {
  const p1 = (await state()).dog.pos;
  for (const p of w0.places) {
    if (p.id === 'meet' || p.id === 'town') continue;   // the town has its own script (world-town.mjs)
    if (p.id === w0.current) continue;
    await tapPlace(p.name);
    await page.waitForFunction((id) => window.bbPlace === id, { timeout: 60000 }, p.id);
    const w = await q(page, 'world');
    await frames(page, 2);
    s = await state();
    ok(!!(s.dog && s.dog.pos), `${p.id}: entered by touch in ${w.switch_ms} ms; dog at ${JSON.stringify(s.dog && s.dog.pos)} (${await perfLine()})`);
    await shot(p.id);
    const d = await thumb(2.0);
    ok(d > 0.3, `${p.id}: the thumb still moves the dog after the change (${d.toFixed(2)} m in 2 game s)`);
    if (p.id === 'garden' && s.sui && s.sui.sniff) {
      const e0 = s.snout.enters, c = s.sui.sniff.c, u = s.sui.u;
      await t.down(3, c[0] / u, c[1] / u);
      s = await untilT(s.t + 2.0);
      await shot('garden-sniff');
      const on = s.snout.on;
      await t.up(3); await frames(page, 2); s = await state();
      ok(on && s.snout.enters > e0, `garden: Sniff held by touch, the view went into the dog's eyes (enters ${e0} -> ${s.snout.enters}; ${await perfLine()})`);
    }
  }
  // and back to the start place: as it was left
  await tapPlace(w0.places.find(p => p.id === w0.current).name);
  await page.waitForFunction((id) => window.bbPlace === id, { timeout: 60000 }, w0.current);
  s = await state();
  ok(Math.hypot(s.dog.pos[0] - p1[0], s.dog.pos[2] - p1[2]) < 0.3, `back in the ${w0.current}: the dog is where it was left (${JSON.stringify(s.dog.pos)}), in ${(await q(page, 'world')).switch_ms} ms`);
  }
  const errs = logs.filter(l => /^pageerror|SCRIPT ERROR|USER ERROR|\bERROR:/.test(l));
  ok(errs.length === 0, 'no console errors' + (errs.length ? ': ' + errs.slice(0, 5).join(' || ') : ''));
  log(results.filter(r => r.startsWith('FAIL')).length ? 'SOME FAILED' : 'ALL PASSED');
  }
} finally { await browser.close(); }
