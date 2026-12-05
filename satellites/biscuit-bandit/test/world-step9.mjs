// Step 9 pictures and proofs, 844 x 390. One part a run (the page here lives about two minutes and draws
// about one frame a second). Pictures: $BB_SCRATCH/shots/s9-*.png; facts: one JSON line each, "FACE ..."
//   face:street,town   for each place: SECOND ONE from the player's camera, the SAME moment from her side
//                      (her forward drawn later as an arrow from the bridge's screen points), then the thumb
//                      held forward until she has gone a metre, shot from the player's camera again
//   green              HOME from the green (the town lane's view h:green_street), the same three pictures
//   budget:a,b         numbers only: second one and a four-way sweep round her, Midday and (outdoors) Night
//   shots:a,b          second one of each place from the player's camera, with its numbers
//   lineup             Meet the neighbours at second one: the faces' heights in pixels from the bridge
//   handback           Her lunch from its first frame to the hand-back of its opening look (four pictures)
//   lights             the Street at Evening (the van), the market at Night, HOME along the viaduct
//   worst              the worst view of the build on purpose (see the part)
//   BB_URL=http://127.0.0.1:8959/ flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/world-step9.mjs face:street,town
import { launch, open, q, Touch, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const [PART, ARG] = (process.argv[2] || 'face:street').split(':');
const IDS = (ARG || '').split(',').filter(Boolean);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const T0 = Date.now();
const late = (s) => Date.now() - T0 > s * 1000;
const rows = [], facts = [];
const el = () => ((Date.now() - T0) / 1000).toFixed(0).padStart(3) + 's ';
const browser = await launch();
try {
  const startAt = { face: IDS[0], budget: IDS[0], shots: IDS[0], green: 'home', lineup: 'lineup', handback: 'corner', lights: 'street', worst: 'corner' }[PART] || 'street';
  const extra = process.env.BB_EXTRA || '';
  const { page, logs, firstFrameMs } = await open(browser, { width: 844, height: 390, touch: true }, `?place=${startAt}${extra}`);
  console.log(el() + `first frame ${Math.round(firstFrameMs)} ms in ${startAt}`);
  const t = await new Touch(page).init();
  const shot = async (name) => { const f = `${SHOTS}/s9-${name}.png`; await page.screenshot({ path: f }); console.log(el() + 'picture ' + f); };
  const num = async (name) => { const p = await q(page, 'perf'); rows.push([name, p.draw_calls, p.primitives]); console.log(el() + `NUMBERS ${name} ${p.draw_calls} ${p.primitives}`); return p; };
  const frames = async (n) => { await page.evaluate((n) => new Promise(r => { let k = 0; const f = () => (++k > n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n); };
  const fact = (o) => { facts.push(o); console.log('FACT ' + JSON.stringify(o)); fs.appendFileSync(`${SHOTS}/s9-facts.jsonl`, JSON.stringify(o) + '\n'); };
  const go = async (id) => {
    if ((await page.evaluate('window.bbPlace')) === id) return true;
    await q(page, 'world_go', id);
    for (let i = 0; i < 150 && (await page.evaluate('window.bbPlace')) !== id; i++) await sleep(200);
    return (await page.evaluate('window.bbPlace')) === id;
  };
  // the town and HOME stream their blocks at 3 ms a frame: give this page's first frames a phone's first
  // second of building (60 frames of 3 ms), then shoot what a phone shows at second one
  const firstSecond = async (id) => { if (id === 'town' || id === 'home') { await q(page, 'town_budget', 60000); await frames(3); await q(page, 'town_budget', 3000); } };
  const view = async (v) => { await page.evaluate('window.bbView = null'); await q(page, 'view', v);
    for (let i = 0; i < 60 && (await page.evaluate('window.bbView')) !== v && !late(170); i++) await sleep(250); };
  const light = async (l) => { await q(page, 'world_set', { key: 'light', value: l }); await frames(3); };
  const thumb = async (on) => { const sx = 140, sy = 300;
    if (on) { await t.down(1, sx, sy); for (let k = 1; k <= 6; k++) { await t.move(1, sx, sy - 10 * k); await sleep(30); } } else await t.up(1); };
  const faceTrio = async (tag) => {
    await frames(2);
    const a = await q(page, 'facing'); fact({ tag, when: 'second one', ...a }); await shot(`face-${tag}-t01`); await num(`face-${tag}-t01`);
    if (late(160)) return;
    // the same moment from her right side, 3 m off, at her height (her nose points across the picture)
    await q(page, 'cam_shot', { yaw_off: -1.5708, boom: 3.2, h: 0.75, look_h: 0.45, fov: 50 }); await frames(2);
    const b = await q(page, 'facing'); fact({ tag, when: 'side', ...b }); await shot(`face-${tag}-side`);
    await q(page, 'cam_shot', null); await frames(1);
    if (late(160)) return;
    const p0 = (await q(page, 'facing')).pos;
    await thumb(true);
    let moved = 0;
    for (let i = 0; i < 40 && !late(175); i++) {
      const f = await q(page, 'facing');
      moved = Math.hypot(f.pos[0] - p0[0], f.pos[2] - p0[2]);
      if (moved > 1.0) break;
      await sleep(300);
    }
    const c = await q(page, 'facing'); fact({ tag, when: 'pushed', moved, ...c }); await shot(`face-${tag}-push`);
    await thumb(false);
  };
  if (PART === 'face') {
    for (const id of IDS) {
      if (late(120)) { console.log(el() + 'out of time before ' + id); break; }
      if (!(await go(id))) { console.log(el() + 'could not go to ' + id); continue; }
      await firstSecond(id);
      await faceTrio(id);
    }
  } else if (PART === 'green') {
    await firstSecond('home'); await view('h:green_street'); await frames(2); await faceTrio('homegreen');
  } else if (PART === 'shots') {
    for (const id of IDS) {
      if (late(150)) { console.log(el() + 'out of time before ' + id); break; }
      if (!(await go(id))) continue;
      await firstSecond(id); await frames(2);
      fact({ tag: id, when: 'second one', ...(await q(page, 'facing')) });
      await num(`t01-${id}`); await shot(`t01-${id}`);
    }
  } else if (PART === 'budget') {
    for (const id of IDS) {
      if (late(150)) { console.log(el() + 'out of time before ' + id); break; }
      if (!(await go(id))) continue;
      await firstSecond(id);
      for (const l of (['street', 'corner', 'town', 'home'].includes(id) ? ['midday', 'night'] : ['midday'])) {
        if (late(165)) break;
        await light(l);
        const a = await q(page, 'perf');
        fact({ tag: id, when: 'budget', light: l, t01: [a.draw_calls, a.primitives], busiest: [a.draw_calls, a.primitives, 'second one'] });
        if (l === 'midday') { await shot(`t01-${id}`); fact({ tag: id, when: 'second one', ...(await q(page, 'facing')) }); }
        let best = [a.draw_calls, a.primitives, 'second one'];
        for (const yo of [1.57, 3.14, -1.57]) {
          if (late(170)) break;
          const r = await q(page, 'cam_shot', { yaw_off: yo, boom: 3.0, h: 1.4, look_h: 0.6 });
          if (r && r.error) break;
          await frames(2);
          const b = await q(page, 'perf');
          if (b.primitives > best[1] || b.draw_calls > best[0] + 10) best = [b.draw_calls, b.primitives, 'yaw ' + yo];
        }
        await q(page, 'cam_shot', null);
        fact({ tag: id, when: 'budget', light: l, t01: [a.draw_calls, a.primitives], busiest: best });
        rows.push([id + '-' + l + '-t01', a.draw_calls, a.primitives], [id + '-' + l + '-busiest', best[0], best[1]]);
      }
      await light('midday');
    }
  } else if (PART === 'lineup') {
    await frames(2);
    fact({ tag: 'lineup', when: 'second one', ...(await q(page, 'facing')), faces: await q(page, 'lineup_faces') });
    await num('lineup-t01'); await shot('lineup-t01');
    await thumb(true); await sleep(2500); await thumb(false); await frames(2);
    fact({ tag: 'lineup', when: 'walked', faces: await q(page, 'lineup_faces') });
    await num('lineup-walked'); await shot('lineup-walked');
  } else if (PART === 'handback') {
    // her lunch: the opening look runs on game time (about nine seconds), and this page advances game time about
    // 0.13 s a drawn frame: a picture at once, one every 12 s while it plays, then two as it hands the camera back
    let k = 0, last = 0, after = 0;
    const snap = async (x) => { const f = await q(page, 'facing');
      fact({ tag: 'handback', k, intro: x.intro, story_t: x.t, cam: f.cam, dot: f.dot, front_w: f.front_w, screen: f.screen });
      await shot(`lunch-${k}`); k++; last = Date.now(); };
    await snap((await q(page, 'story')) || {});
    while (!late(175) && after < 2) {
      const x = (await q(page, 'story')) || {};
      if (!x.intro) { await snap(x); after++; continue; }
      if (Date.now() - last > 12000) await snap(x);
      await sleep(400);
    }
  } else if (PART === 'lights') {
    await light('evening'); await num('street-evening'); await shot('street-evening');
    if (!late(100) && await go('town')) { await q(page, 'town_budget', 400000); await view('market'); await light('night'); await frames(2); await num('market-night'); await shot('market-night'); }
    if (!late(140) && await go('home')) { await q(page, 'town_budget', 400000); await light('midday'); await view('h:along_viaduct'); await frames(3); await num('home-viaduct'); await shot('home-viaduct');
      // the dark slab at her feet: looked at from above and ahead of her
      if (!late(165)) { await q(page, 'cam_shot', { yaw_off: 0.0, boom: 1.2, h: 5.5, look_h: 0.0, fov: 75 }); await frames(2); await shot('home-viaduct-above'); await q(page, 'cam_shot', null); } }
  } else if (PART === 'worst') {
    // Her lunch at Night after the opening look, the dog left still for her portrait drift to swing round
    await q(page, 'debug', { no_intro: true }); await light('night'); await frames(2);   // 'debug' needs BB_EXTRA='&test=1'
    for (let i = 0; i < 40 && !late(150); i++) { const s = await q(page, 'facing'); if (s && s.front_w > 0.9) break; await sleep(500); }
    fact({ tag: 'worst', ...(await q(page, 'facing')) }); await num('worst'); await shot('worst');
  }
  console.log('TABLE ' + JSON.stringify(rows));
  const known = /_thin_dog_shadows|is_inside_tree|is_inside_world/;
  const errs = logs.filter(l => /^pageerror|SCRIPT ERROR|USER ERROR|\bERROR:/.test(l) && !known.test(l));
  console.log(errs.length ? 'CONSOLE ERRORS: ' + errs.slice(0, 5).join(' || ') : 'no console errors');
  const over = rows.filter(r => r[1] > 150 || r[2] > 60000);
  console.log(over.length ? 'OVER BUDGET ' + JSON.stringify(over) : 'every view here under 150 draw calls and 60,000 triangles');
} finally { await browser.close(); }
