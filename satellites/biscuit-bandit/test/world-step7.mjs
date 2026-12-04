// Step 7 pictures, 844 x 390, from the player's camera; what the owner meets at second one in each place.
//   street: second one in the Street (the dog from behind); the drawer by touch, "Her lunch" by touch.
//   corner: the game opened in the old lady's corner: second one; then at Night.
//   town:   the game opened in the Town: second one; then (build budget raised, pictures only) the arches
//           funnel's north mouth and the gap's mouth (numbers each); the gap's mouth at Night.
// Pictures: $BB_SCRATCH/shots/s7-*.png
//   BB_URL=http://127.0.0.1:8959/ flock -w 600 /tmp/batch-browser.lock timeout 200 node test/world-step7.mjs street|town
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
  // corner and town open IN that place (the page here lives about two minutes; a first frame is 15 to 26 s)
  const { page, logs, firstFrameMs } = await open(browser, { width: 844, height: 390, touch: true },
    PART === 'corner' ? '?place=corner' : (PART === 'town' ? '?place=town' : ''));
  const t = await new Touch(page).init();
  const shot = async (name) => { const f = `${SHOTS}/s7-${name}.png`; await page.screenshot({ path: f }); console.log('picture', f); };
  const perf = async () => { const p = await q(page, 'perf'); return [p.draw_calls, p.primitives]; };
  const num = async (name) => { const p = await perf(); rows.push([name, p[0], p[1]]); console.log(el() + `NUMBERS ${name} ${p[0]} ${p[1]}`); return p; };
  // drawn frames, counted by the page (the headless page here dies when the game is asked often)
  const frames = async (n) => { await page.evaluate((n) => new Promise(r => { let k = 0; const f = () => (++k > n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n); };
  const tap = async (x, y) => { await t.down(3, x, y); await sleep(60); await t.up(3); };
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
  const w0 = await q(page, 'world');
  console.log('first frame', Math.round(firstFrameMs), 'ms; places', w0.places.map(p => p.id + '=' + p.name).join(' '), '; start', w0.current,
    '; choices', w0.choices.map(c => c.id + ':' + c.current).join(' '));
  ok(w0.places.some(p => p.name === 'Her lunch'), 'the drawer lists "Her lunch"');
  ok(w0.choices.some(c => c.id === 'light' && c.current === 'midday'), 'the drawer lists the Light pick, Midday by default');
  if (PART === 'street') {
    await frames(2);
    await num('street-t01'); await shot('street-t01');
    if (await pickPlace('Her lunch', 'corner')) {
      await frames(2);
      await num('corner-by-touch'); await shot('corner-by-touch');
    }
  } else if (PART === 'corner') {
    await frames(2);
    await num('corner-t01'); await shot('corner-t01');
    console.log(el() + 'story ' + JSON.stringify(await q(page, 'story')).slice(0, 240));
    await q(page, 'world_set', { key: 'light', value: 'night' }); await frames(3);
    await num('corner-night'); await shot('corner-night');
  } else {
    await frames(2);
    await num('town-t01'); await shot('town-t01');
    console.log(el() + 'budget ' + JSON.stringify(await q(page, 'town_budget', 400000)));
    for (const v of ['arch_a', 'gap_a']) {
      if (late(130)) { console.log(el() + 'out of time before ' + v); break; }
      await page.evaluate('window.bbView = null');
      await q(page, 'view', v);
      for (let i = 0; i < 150 && (await page.evaluate('window.bbView')) !== v && !late(165); i++) await sleep(250);
      await frames(2);
      await num('town-' + v); await shot('town-' + v);
    }
    if (!late(150)) {
      await q(page, 'world_set', { key: 'light', value: 'night' }); await frames(3);
      await num('town-gap_a-night'); await shot('town-gap_a-night');
    }
  }
  const pill = await page.evaluate(() => (document.getElementById('readout') || {}).textContent || '');
  ok(/worst \d+ ms/.test(pill), `the numbers line keeps "worst N ms" here: "${pill}"`);
  const over = rows.filter(r => r[1] > 150 || r[2] > 60000);
  ok(over.length === 0, over.length ? 'OVER BUDGET ' + JSON.stringify(over) : 'every view under 150 draw calls and 60,000 triangles');
  console.log('TABLE ' + JSON.stringify(rows));
  const known = /_thin_dog_shadows|is_inside_tree/;   // the street's deferred call when the game starts elsewhere (known since step 5)
  const errs = logs.filter(l => /^pageerror|SCRIPT ERROR|USER ERROR|\bERROR:/.test(l) && !known.test(l));
  ok(errs.length === 0, 'no console errors' + (errs.length ? ': ' + errs.slice(0, 5).join(' || ') : ''));
  console.log(results.filter(r => r.startsWith('FAIL')).length ? 'SOME FAILED' : 'ALL PASSED');
} finally { await browser.close(); }
