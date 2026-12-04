// The town in the phone build, by REAL touch at 844 x 390 (a phone on its side).
//   look:  the game opens in the Street; the drawer (a picture), Town chosen by touch; second one in
//          the town from the chase camera (a picture, the counters); the dog put at the town's north
//          west corner facing east, then a thumb on the stick with Run on for 60 m along the north road
//          (a picture at the end, the counters, the worst frame on the pill).
//   stall: no touches: Town chosen through the bridge, then 40 s of the town building round the dog;
//          the longest single build step, the steps over 30 ms, the worst frame. Run it once with
//          the query warm=0 and once without, to see whether the warm-up takes the first stall away.
// The bridge is asked every 200 ms at most (asking faster makes the headless page close itself here).
//   BB_URL=http://127.0.0.1:8959/ flock -w 600 /tmp/batch-browser.lock timeout 200 node test/world-town.mjs look|stall [query]
import { launch, open, q, Touch, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const PART = process.argv[2] || 'look';
const QUERY = process.argv[3] || '';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const results = [];
const ok = (c, m) => { results.push((c ? 'ok   ' : 'FAIL ') + m); console.log((c ? 'ok   ' : 'FAIL ') + m); };
const browser = await launch();
const T0 = Date.now();
try {
  const W = 844, H = 390;
  const { page, logs, firstFrameMs } = await open(browser, { width: W, height: H, touch: true }, QUERY);
  const t = await new Touch(page).init();
  const shot = async (name) => { const f = `${SHOTS}/town-${name}.png`; await page.screenshot({ path: f }); console.log('picture', f); return f; };
  const frames = async (n) => { const f0 = (await q(page, 'perf')).frames; for (let i = 0; i < 600; i++) { await sleep(200); if ((await q(page, 'perf')).frames - f0 >= n) return; } };
  const state = async () => (await q(page, 'state')) || {};
  const nums = async () => { const p = await q(page, 'perf'); return { dc: p.draw_calls, tris: p.primitives, fps: Math.round(p.fps), worst: Math.round(await page.evaluate('window.bbWorst ? window.bbWorst() : -1')) }; };
  const numsLine = (n) => `${n.dc} draw calls, ${n.tris} triangles, ${n.fps} fps, worst ${n.worst} ms`;
  const w0 = await q(page, 'world');
  console.log('first frame', Math.round(firstFrameMs), 'ms; places', w0.places.map(p => p.id).join(' '), '; start', w0.current, '; warm', w0.warm, w0.warm_ms, 'ms');
  ok(w0.places.some(p => p.id === 'town'), 'the build has the Town');
  ok(!('town' in (w0.builds || {})), 'the town was NOT built under the loading screen (builds: ' + JSON.stringify(w0.builds) + ')');
  if (PART === 'stall') {
    await q(page, 'world_go', 'town');
    for (let i = 0; i < 100 && (await page.evaluate('window.bbPlace')) !== 'town'; i++) await sleep(200);
    const tIn = Date.now();
    let worstEver = 0, town = null, settledAt = -1;
    while (Date.now() - tIn < 40000 && Date.now() - T0 < 150000) {
      await sleep(400);
      worstEver = Math.max(worstEver, await page.evaluate('window.bbWorst()'));
      town = await q(page, 'town');
      if (settledAt < 0 && town && town.stats && town.counts && town.counts.jobs === 0) settledAt = Date.now() - tIn;
    }
    const w = await q(page, 'world');
    const st = town.stats;
    const longest = Math.max(...Object.values(st.step_max || { x: 0 })) / 1000;
    console.log('STALL ' + JSON.stringify({ query: QUERY, warm: w.warm, enter_ms: w.switch_ms, worst_frame_ms: Math.round(worstEver),
      longest_step_ms: Math.round(longest), step_max_ms: Object.fromEntries(Object.entries(st.step_max).map(([k, v]) => [k, Math.round(v / 1000)])),
      slow: st.slow, first_whole_frame: st.first_whole_frame, ring1_frame: st.ring1_frame, frames: st.frames, settled_ms: settledAt, counts: town.counts }));
    ok(true, `stall (${QUERY || 'warm on'}): longest build step ${longest.toFixed(0)} ms, worst frame ${Math.round(worstEver)} ms, entering ${w.switch_ms} ms`);
  } else {
    const tap = async (x, y) => { await t.down(3, x, y); await sleep(60); await t.up(3); };
    if (PART === 'run' || PART === 'painted') {
      if (PART === 'painted') { await q(page, 'world_set', { key: 'dog', value: 'painted' }); ok((await q(page, 'world')).choices[0].current === 'painted', 'Painted dog chosen (through the bridge; by touch is proven in world-play.mjs dog)'); }
      await q(page, 'world_go', 'town');
      for (let i = 0; i < 150 && (await page.evaluate('window.bbPlace')) !== 'town'; i++) await sleep(200);
    } else {
      // the drawer, by touch, then Town
      const center = async (sel) => page.$eval(sel, e => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2, b.width, b.height, b.bottom]; });
      let r = await center('#devtag'); await tap(r[0], r[1]); await frames(1);
      const box = await page.$eval('#drawer', e => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; });
      ok(!(await page.$eval('#drawer', e => e.hidden)), `the drawer opens by touch: ${box.map(Math.round).join(', ')} (x, y, w, h); a fifth of ${W} is ${W / 5}`);
      ok(box[2] <= W / 5 + 0.5, `the drawer is ${Math.round(box[2])} px wide, a fifth of the width at most`);
      const s0 = await state();
      const stickTop = s0.ui && s0.ui.stick_home ? (s0.ui.stick_home[1] - s0.ui.stick_r) / s0.ui.u : -1;
      ok(stickTop < 0 || box[1] + box[3] <= stickTop + 2, `the drawer ends at y ${Math.round(box[1] + box[3])}, the stick's top is at ${Math.round(stickTop)}`);
      const sizes = await page.$$eval('#drawer button', bs => bs.map(b => [b.textContent, Math.round(b.getBoundingClientRect().width), Math.round(b.getBoundingClientRect().height)]));
      console.log('drawer buttons', JSON.stringify(sizes));
      ok(sizes.every(b => b[1] >= 48 && b[2] >= 48), 'every drawer button is 48 px or more each way');
      await shot('drawer');
      if (PART === 'painted') {
        const hp = await page.evaluateHandle(() => [...document.querySelectorAll('#drawer button')].find(b => b.textContent === 'Painted dog'));
        const pb = await hp.boundingBox();
        await tap(pb.x + pb.width / 2, pb.y + pb.height / 2); await frames(2);
        ok((await q(page, 'world')).choices[0].current === 'painted', 'Painted dog chosen by touch');
        r = await center('#devtag'); await tap(r[0], r[1]); await frames(1);
      }
      const h = await page.evaluateHandle(() => [...document.querySelectorAll('#drawer button')].find(b => b.textContent === 'Town'));
      const tb = await h.boundingBox();
      await tap(tb.x + tb.width / 2, tb.y + tb.height / 2);
      for (let i = 0; i < 150 && (await page.evaluate('window.bbPlace')) !== 'town'; i++) await sleep(200);
      ok(await page.$eval('#drawer', e => e.hidden), 'the drawer closed itself on the pick');
    }
    let s = await state();
    ok(s.place === 'town', `the Town chosen by touch, entered in ${(await q(page, 'world')).switch_ms} ms (built now, not at start)`);
    for (let i = 0; i < 300; i++) { s = await state(); if (s.t >= (PART === 'run' ? 0.3 : 1.0)) break; await sleep(200); }
    if (PART !== 'run') await shot(PART === 'painted' ? 'painted-t01' : 't01');
    const n1 = await nums();
    ok(true, `town second one: ${numsLine(n1)}; dog at ${JSON.stringify(s.dog.pos)}`);
    if (PART === 'painted') {
      const ui = s.ui, u = ui.u, sx = ui.stick_home[0] / u, sy = ui.stick_home[1] / u, sr = ui.stick_r / u;
      const p0 = s.dog.pos; let maxDc = 0, maxTris = 0;
      await t.down(1, sx, sy);
      for (let i = 0; i < 40; i++) {
        await t.move(1, sx, sy - sr * 0.9); await sleep(250); s = await state();
        if (s.t > 4.0 || Date.now() - T0 > 160000) break;
        const p = await q(page, 'perf'); maxDc = Math.max(maxDc, p.draw_calls); maxTris = Math.max(maxTris, p.primitives);
      }
      await t.up(1);
      const dd = Math.hypot(s.dog.pos[0] - p0[0], s.dog.pos[2] - p0[2]);
      ok(dd > 0.5, `painted dog in the town: the thumb moved it ${dd.toFixed(2)} m; at most ${maxDc} draw calls, ${maxTris} triangles`);
      await shot('painted-run');
    } else {
    // a 60 m run along the north road, by thumb, Run on
    const c = s.corner;
    await q(page, 'town_at', [c[0] + 1.5, c[1] + 1.5, -Math.PI / 2]);
    await frames(2);
    s = await state();
    const p0 = s.dog.pos;
    const ui = s.ui, u = ui.u;
    const run = ui.buttons && ui.buttons.run;
    if (run && !ui.run_on) { await tap(run.c[0] / u, run.c[1] / u); await frames(1); }
    const sx = ui.stick_home[0] / u, sy = ui.stick_home[1] / u, sr = ui.stick_r / u;
    await t.down(1, sx, sy);
    let worstRun = 0, d = 0, maxDc = 0, maxTris = 0, lastTen = 0;
    const tRun = Date.now();
    while (d < 60 && Date.now() - tRun < 90000 && Date.now() - T0 < 172000) {
      // steer along the road: east, and back to the road's line if the dog drifts
      const cy = s.cam.yaw, dx = 1, dz = Math.max(-0.4, Math.min(0.4, (p0[2] - s.dog.pos[2]) * 0.3));
      const fx = -Math.sin(cy), fz = -Math.cos(cy), rx = Math.cos(cy), rz = -Math.sin(cy);
      let vx = dx * rx + dz * rz, vy = -(dx * fx + dz * fz); const L = Math.hypot(vx, vy) || 1; vx /= L; vy /= L;
      await t.move(1, sx + sr * 0.95 * vx, sy + sr * 0.95 * vy);
      await sleep(250);
      s = await state();
      d = Math.hypot(s.dog.pos[0] - p0[0], s.dog.pos[2] - p0[2]);
      const p = await q(page, 'perf'); maxDc = Math.max(maxDc, p.draw_calls); maxTris = Math.max(maxTris, p.primitives);
      worstRun = Math.max(worstRun, await page.evaluate('window.bbWorst()'));
      if (Math.floor(d / 10) > lastTen) { lastTen = Math.floor(d / 10); console.log(`  run ${d.toFixed(1)} m at ${((Date.now() - T0) / 1000).toFixed(0)} s; ${maxDc} / ${maxTris}`); }
    }
    await t.up(1);
    const n2 = await nums();
    ok(d >= 60, `the thumb ran the dog ${d.toFixed(1)} m along the north road in ${((Date.now() - tRun) / 1000).toFixed(0)} s; at the end ${numsLine(n2)}`);
    ok(maxDc <= 150 && maxTris <= 60000, `during the run at most ${maxDc} draw calls and ${maxTris} triangles (150 and 60,000 the budget)`);
    console.log('readout', await page.$eval('#readout', e => e.textContent));
    const town = await q(page, 'town');
    console.log('TOWNRUN ' + JSON.stringify({ worst_run_ms: Math.round(worstRun), step_max: town.stats.step_max, slow: town.stats.slow, counts: town.counts }));
    await shot('run60');
    }
  }
  const errs = logs.filter(l => /^pageerror|SCRIPT ERROR|USER ERROR|\bERROR:/.test(l));
  ok(errs.length === 0, 'no console errors' + (errs.length ? ': ' + errs.slice(0, 5).join(' || ') : ''));
  console.log(results.filter(r => r.startsWith('FAIL')).length ? 'SOME FAILED' : 'ALL PASSED');
} finally { await browser.close(); }
