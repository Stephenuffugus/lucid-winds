// Step 6 pictures, by real touch where a player would touch, 844 x 390 (a phone on its side).
//   street: second one in the Street (the game opens there); then the thumb off the stick and the dog
//           left standing until the camera comes round to its face (the dog close): pictures + numbers.
//   town:   Town chosen from the drawer by touch, second one (a picture), then the town's own named
//           corners (market, shops, homes by default; built with a raised budget): each one settled, its counters read, a
//           picture; the busiest is the one with the most draw calls (triangles break ties).
// The bridge is asked every 200 ms at most. Pictures: $BB_SCRATCH/shots/step6-*.png
//   BB_URL=http://127.0.0.1:8959/ flock -w 600 /tmp/batch-browser.lock timeout 200 node test/world-step6.mjs street|town [views]
import { launch, open, q, Touch, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const PART = process.argv[2] || 'street';
const VIEWS = (process.argv[3] || 'market,shops,homes').split(',');
// after second one (shot at the normal budget) the town's build budget is raised (town_budget, microseconds
// a frame) so a corner settles in a few frames here: for pictures only, never for the hitch numbers
const QUERY = '';
const BUDGET = Number(process.argv[4] || 400000);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const results = [];
const ok = (c, m) => { results.push((c ? 'ok   ' : 'FAIL ') + m); console.log((c ? 'ok   ' : 'FAIL ') + m); };
const browser = await launch();
const T0 = Date.now();
try {
  const { page, logs, firstFrameMs } = await open(browser, { width: 844, height: 390, touch: true }, QUERY);
  const t = await new Touch(page).init();
  const shot = async (name) => { const f = `${SHOTS}/step6-${name}.png`; await page.screenshot({ path: f }); console.log('picture', f); return f; };
  const state = async () => (await q(page, 'state')) || {};
  const perf = async () => { const p = await q(page, 'perf'); return [p.draw_calls, p.primitives]; };
  const untilT = async (t1) => { let s = {}; for (let i = 0; i < 600; i++) { s = await state(); if (s.t >= t1) return s; await sleep(200); } return s; };
  const tap = async (x, y) => { await t.down(3, x, y); await sleep(60); await t.up(3); };
  const w0 = await q(page, 'world');
  console.log('first frame', Math.round(firstFrameMs), 'ms; places', w0.places.map(p => p.id).join(' '), '; start', w0.current);
  if (PART === 'street') {
    let s = await untilT(1.0);
    await shot('street-t01');
    let p = await perf();
    console.log(`NUMBERS street-t01 ${p[0]} ${p[1]}`);
    ok(!!s.dog, `street second one: ${p[0]} draw calls, ${p[1]} triangles`);
    // the dog close: nobody touches; the camera comes round to the face after a few still seconds
    const t1 = s.t; let cam = s.cam || {};
    for (let i = 0; i < 400 && Date.now() - T0 < 160000; i++) {
      await sleep(250); s = await state(); cam = s.cam || {};
      if (s.t > t1 + 7.5) break;
    }
    await shot('dog-close');
    p = await perf();
    console.log(`NUMBERS dog-close ${p[0]} ${p[1]} cam ${JSON.stringify(cam).slice(0, 300)}`);
    ok(true, `the dog close (after ${(s.t - t1).toFixed(1)} still game seconds): ${p[0]} draw calls, ${p[1]} triangles`);
  } else {
    const r = await page.$eval('#devtag', e => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
    await tap(r[0], r[1]); await sleep(400);
    const h = await page.evaluateHandle(() => [...document.querySelectorAll('#drawer button')].find(b => b.textContent === 'Town'));
    const tb = await h.boundingBox();
    await tap(tb.x + tb.width / 2, tb.y + tb.height / 2);
    for (let i = 0; i < 150 && (await page.evaluate('window.bbPlace')) !== 'town'; i++) await sleep(200);
    ok((await page.evaluate('window.bbPlace')) === 'town', `Town chosen by touch, entered in ${(await q(page, 'world')).switch_ms} ms`);
    await untilT(1.0);
    await shot('town-t01');
    let p = await perf();
    console.log(`NUMBERS town-t01 ${p[0]} ${p[1]}`);
    ok(true, `town second one: ${p[0]} draw calls, ${p[1]} triangles`);
    const seen = [];
    console.log('budget', JSON.stringify(await q(page, 'town_budget', BUDGET)));
    for (const v of VIEWS) {
      if (Date.now() - T0 > 150000) { console.log('out of time before', v); break; }
      await page.evaluate('window.bbView = null');
      await q(page, 'view', v);
      for (let i = 0; i < 150 && (await page.evaluate('window.bbView')) !== v && Date.now() - T0 < 165000; i++) await sleep(200);
      await sleep(400);
      p = await perf();
      seen.push([v, p[0], p[1]]);
      console.log(`NUMBERS ${v} ${p[0]} ${p[1]} settled ${(await page.evaluate('window.bbView')) === v}`);
      await shot('town-' + v);
    }
    seen.sort((a, b) => b[1] - a[1] || b[2] - a[2]);
    if (seen.length) ok(seen[0][1] <= 150 && seen[0][2] <= 60000, `busiest named corner: ${seen[0][0]} ${seen[0][1]} draw calls, ${seen[0][2]} triangles (all: ${JSON.stringify(seen)})`);
  }
  const errs = logs.filter(l => /^pageerror|SCRIPT ERROR|USER ERROR|\bERROR:/.test(l));
  ok(errs.length === 0, 'no console errors' + (errs.length ? ': ' + errs.slice(0, 5).join(' || ') : ''));
  console.log(results.filter(r => r.startsWith('FAIL')).length ? 'SOME FAILED' : 'ALL PASSED');
} finally { await browser.close(); }
