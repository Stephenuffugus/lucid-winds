// Step 8 pictures, 844 x 390, from the player's camera: what the owner meets at SECOND ONE in each place,
// plus the busiest view, the lights and the dog's shadow. One part a run (the page here lives about two
// minutes; a first frame is 15 to 26 s). Pictures: $BB_SCRATCH/shots/s8-*.png
//   street:  ?place=street second one; Evening; Night; then "Sounds" by touch from the drawer
//   corner:  ?place=corner second one; Night
//   town:    ?place=town second one; the market view at Night; at Evening
//   home:    ?place=home second one; at Night
//   lineup:  ?place=lineup second one; the dog walked to the old lady (her answer); the busiest view
//            (all seven ahead); the dog's shadow real / proxy / blob in one view (numbers each)
//   BB_URL=http://127.0.0.1:8959/ flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/world-step8.mjs lineup
import { launch, open, q, Touch, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const PART = process.argv[2] || 'street';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const T0 = Date.now();
const late = (s) => Date.now() - T0 > s * 1000;
const results = [], rows = [];
const el = () => ((Date.now() - T0) / 1000).toFixed(0).padStart(3) + 's ';
const ok = (c, m) => { results.push((c ? 'ok   ' : 'FAIL ') + m); console.log(el() + (c ? 'ok   ' : 'FAIL ') + m); };
const browser = await launch();
try {
  const extra = process.env.BB_EXTRA || '';
  const startAt = PART === 'budgetA' ? 'street' : (PART === 'budgetB' ? 'lineup' : (PART === 'extra' ? 'town' : (PART === 'homegreen' ? 'home' : PART)));
  const { page, logs, firstFrameMs } = await open(browser, { width: 844, height: 390, touch: true }, `?place=${startAt}${extra}`);
  const t = await new Touch(page).init();
  const shot = async (name) => { const f = `${SHOTS}/s8-${name}.png`; await page.screenshot({ path: f }); console.log('picture', f); };
  const num = async (name) => { const p = await q(page, 'perf'); rows.push([name, p.draw_calls, p.primitives]); console.log(el() + `NUMBERS ${name} ${p.draw_calls} ${p.primitives}`); return p; };
  const frames = async (n) => { await page.evaluate((n) => new Promise(r => { let k = 0; const f = () => (++k > n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n); };
  const tap = async (x, y) => { await t.down(3, x, y); await sleep(60); await t.up(3); };
  const light = async (l) => { await q(page, 'world_set', { key: 'light', value: l }); await frames(3); };
  const pickPlace = async (label, id) => {
    const r = await page.$eval('#devtag', e => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
    await tap(r[0], r[1]); await sleep(400);
    const h = await page.evaluateHandle((l) => [...document.querySelectorAll('#drawer button')].find(b => b.textContent === l), label);
    const bb = await h.boundingBox();
    if (!bb) { ok(false, `no "${label}" button in the drawer`); return false; }
    await tap(bb.x + bb.width / 2, bb.y + bb.height / 2);
    for (let i = 0; i < 150 && (await page.evaluate('window.bbPlace')) !== id; i++) await sleep(200);
    const there = (await page.evaluate('window.bbPlace')) === id;
    ok(there, `"${label}" chosen by touch, entered in ${(await q(page, 'world')).switch_ms} ms`);
    return there;
  };
  if (PART === 'homegreen') {
    // HOME from the green and along the viaduct (the town lane's named views, the player's camera), first thing
    await q(page, 'town_budget', 400000);
    for (const v of ['h:green_street', 'h:along_viaduct']) {
      if (late(165)) break;
      await page.evaluate('window.bbView = null'); await q(page, 'view', v);
      for (let i = 0; i < 60 && (await page.evaluate('window.bbView')) !== v && !late(170); i++) await sleep(250);
      await frames(3); await num('x-home-' + v.slice(2)); await shot('x-home-' + v.slice(2));
    }
    console.log('TABLE ' + JSON.stringify(rows));
    await browser.close(); process.exit(0);
  }
  if (PART === 'extra') {
    // on the release itself: the market at Night (the stall pools fixed), HOME from the green, the worst view
    // on purpose (HOME along the viaduct: the map's east edge), the sound board
    const go = async (id) => { await q(page, 'world_go', id); for (let i = 0; i < 100 && (await page.evaluate('window.bbPlace')) !== id; i++) await sleep(200); };
    const view = async (v) => { await page.evaluate('window.bbView = null'); await q(page, 'view', v);
      for (let i = 0; i < 60 && (await page.evaluate('window.bbView')) !== v && !late(170); i++) await sleep(250); };
    await q(page, 'town_budget', 400000); await view('market'); await light('night'); await frames(3);
    await num('x-market-night'); await shot('x-market-night');
    if (!late(110)) { await go('home'); await q(page, 'town_budget', 400000); await light('midday'); await view('h:green_street'); await frames(3);
      await num('x-home-green'); await shot('x-home-green'); }
    if (!late(140)) { await view('h:along_viaduct'); await frames(3); await num('x-home-viaduct'); await shot('x-home-viaduct'); }
    if (!late(160)) { await go('sounds'); await frames(2); await shot('x-sounds'); }
    console.log('TABLE ' + JSON.stringify(rows));
    await browser.close(); process.exit(0);
  }
  if (PART.startsWith('budget')) {
    // numbers only: each place at second one, then a four-way sweep of the follow camera round the dog (the
    // busiest of the four), in Midday and (outdoors) at Night. budgetA: street corner town; budgetB: home lineup kitchen garden
    const ids = PART === 'budgetA' ? ['street', 'corner', 'town'] : ['home', 'lineup', 'kitchen', 'garden'];
    const out = [];
    for (const id of ids) {
      if (late(165)) { console.log(el() + 'out of time before ' + id); break; }
      if ((await page.evaluate('window.bbPlace')) !== id) {
        await q(page, 'world_go', id);
        for (let i = 0; i < 100 && (await page.evaluate('window.bbPlace')) !== id; i++) await sleep(200);
      }
      if (id === 'town' || id === 'home') { await q(page, 'town_budget', 60000); await frames(3); await q(page, 'town_budget', 3000); }
      for (const l of (['street', 'corner', 'town', 'home'].includes(id) ? ['midday', 'night'] : ['midday'])) {
        if (late(170)) break;
        await q(page, 'world_set', { key: 'light', value: l }); await frames(2);
        const a = await q(page, 'perf');
        let best = [a.draw_calls, a.primitives, 'second one'];
        for (const yo of [0.0, 1.57, 3.14, -1.57]) {
          const r = await q(page, 'cam_shot', { yaw_off: yo, boom: 3.0, h: 1.4, look_h: 0.6 });
          if (r && r.error) break;
          await frames(2);
          const b = await q(page, 'perf');
          if (b.primitives > best[1] || b.draw_calls > best[0] + 10) best = [b.draw_calls, b.primitives, 'yaw ' + yo];
        }
        await q(page, 'cam_shot', null);
        out.push([id, l, a.draw_calls, a.primitives, best[0], best[1], best[2]]);
        console.log(el() + `BUDGET ${id} ${l} second-one ${a.draw_calls} ${a.primitives} busiest ${best[0]} ${best[1]} (${best[2]})`);
        rows.push([id + '-' + l + '-t01', a.draw_calls, a.primitives], [id + '-' + l + '-busiest', best[0], best[1]]);
      }
      await q(page, 'world_set', { key: 'light', value: 'midday' });
    }
    console.log('BUDGETTABLE ' + JSON.stringify(out));
    const over = rows.filter(r => r[1] > 150 || r[2] > 60000);
    ok(over.length === 0, over.length ? 'OVER BUDGET ' + JSON.stringify(over) : 'every view under 150 draw calls and 60,000 triangles');
    console.log(results.filter(r => r.startsWith('FAIL')).length ? 'SOME FAILED' : 'ALL PASSED');
    await browser.close(); process.exit(0);
  }
  const w0 = await q(page, 'world');
  console.log('first frame', Math.round(firstFrameMs), 'ms; places', w0.places.map(p => p.id + '=' + p.name).join(' '), '; start', w0.current);
  ok(w0.current === PART, `opened in ${PART}`);
  // the town and HOME stream their blocks in at 3 ms a frame: a phone's first second is about 60 frames
  // (some 180 ms of building), this page's is two or three; so, pictures only, give these few frames
  // the phone's first second of building (60 ms each), then shoot what the phone shows at second one
  if (PART === 'town' || PART === 'home') { await q(page, 'town_budget', 60000); await frames(3); await q(page, 'town_budget', 3000); }
  await frames(2);
  const st = await q(page, 'state');
  const cam = (st && st.cam) || {};
  console.log(el() + 'second one: dog ' + JSON.stringify((st && st.dog) ? { pos: st.dog.pos, heading: st.dog.heading } : {}).slice(0, 160) + ' cam ' + JSON.stringify(cam).slice(0, 200));
  await num(PART + '-t01'); await shot(PART + '-t01');
  if (PART === 'street') {
    await light('evening'); await num('street-evening'); await shot('street-evening');
    await light('night'); await num('street-night'); await shot('street-night');
    await light('midday');
    if (!late(140) && await pickPlace('Sounds', 'sounds')) { await frames(2); await shot('sounds'); }
  } else if (PART === 'corner') {
    console.log(el() + 'story ' + JSON.stringify(await q(page, 'story')).slice(0, 240));
    await light('night'); await num('corner-night'); await shot('corner-night');
  } else if (PART === 'town' || PART === 'home') {
    if (PART === 'town') {
      console.log(el() + 'budget ' + JSON.stringify(await q(page, 'town_budget', 400000)));
      await page.evaluate('window.bbView = null');
      await q(page, 'view', 'market');
      for (let i = 0; i < 120 && (await page.evaluate('window.bbView')) !== 'market' && !late(120); i++) await sleep(250);
      await light('night'); await frames(2); await num('town-market-night'); await shot('town-market-night');
      if (!late(150)) { await light('evening'); await num('town-market-evening'); await shot('town-market-evening'); }
    } else {
      await light('night'); await num('home-night'); await shot('home-night');
      await light('midday');
      // HOME from the green (the town lane's named view, the player's camera), then the worst on purpose
      for (const v of ['h:green_street', 'h:along_viaduct']) {
        if (late(150)) break;
        await page.evaluate('window.bbView = null'); await q(page, 'view', v);
        for (let i = 0; i < 60 && (await page.evaluate('window.bbView')) !== v && !late(160); i++) await sleep(250);
        await frames(3); await num('home-' + v.slice(2)); await shot('home-' + v.slice(2));
      }
    }
  } else if (PART === 'lineup') {
    // the dog's shadow, the same view: the skinned stand-in (default), real, the round blob
    await q(page, 'cam_shot', { yaw_off: 0.35, boom: 2.3, h: 0.95, look_h: 0.35 }); await frames(2);
    for (const m of ['proxy', 'real', 'blob']) {
      const r = await q(page, 'dog_shadow', m); await frames(2);
      console.log(el() + 'shadow ' + JSON.stringify(r));
      await num('lineup-shadow-' + m); await shot('lineup-shadow-' + m);
    }
    await q(page, 'dog_shadow', 'proxy'); await q(page, 'cam_shot', null);
    // walk her by thumb toward the old lady: a stick held forward
    await q(page, 'lineup_at', -6.6); await frames(2);
    const sx = 140, sy = 300;
    await t.down(1, sx, sy); for (let k = 1; k <= 6; k++) { await t.move(1, sx, sy - 10 * k); await sleep(30); }
    for (let i = 0; i < 60 && !late(120); i++) {
      const s = await q(page, 'state');
      const lady = s.who.find(w => w.role === 'old_lady');
      if (lady.answers > 0 || s.dog.pos[2] < -8.8) break;
      await sleep(300);
    }
    await t.up(1);
    await frames(3);
    const s2 = await q(page, 'state');
    console.log(el() + 'who ' + JSON.stringify(s2.who));
    ok(s2.who.find(w => w.role === 'old_lady').answers > 0, 'the old lady answered the dog walked to her by thumb');
    await num('lineup-old-lady'); await shot('lineup-old-lady');
    await q(page, 'cam_shot', { yaw_off: 0.75, boom: 3.0, h: 1.25, look_h: 0.6 }); await frames(2);
    await num('lineup-old-lady-side'); await shot('lineup-old-lady-side');
    await q(page, 'cam_shot', null);
    if (!late(150)) {
      await q(page, 'lineup_at', 1.2); await frames(3);
      await q(page, 'cam_shot', { yaw_off: 0.0, boom: 3.2, h: 1.6, look_h: 0.6 }); await frames(3);
      await num('lineup-all-ahead'); await shot('lineup-all-ahead');
      await q(page, 'cam_shot', null);
    }
  }
  const pill = await page.evaluate(() => (document.getElementById('readout') || {}).textContent || '');
  ok(/worst \d+ ms/.test(pill), `the numbers line keeps "worst N ms" here: "${pill}"`);
  const over = rows.filter(r => r[1] > 150 || r[2] > 60000);
  ok(over.length === 0, over.length ? 'OVER BUDGET ' + JSON.stringify(over) : 'every view under 150 draw calls and 60,000 triangles');
  console.log('TABLE ' + JSON.stringify(rows));
  const known = /_thin_dog_shadows|is_inside_tree|is_inside_world/;   // deferred calls of a place built out of view (known)
  const errs = logs.filter(l => /^pageerror|SCRIPT ERROR|USER ERROR|\bERROR:/.test(l) && !known.test(l));
  ok(errs.length === 0, 'no console errors' + (errs.length ? ': ' + errs.slice(0, 5).join(' || ') : ''));
  console.log(results.filter(r => r.startsWith('FAIL')).length ? 'SOME FAILED' : 'ALL PASSED');
} finally { await browser.close(); }
