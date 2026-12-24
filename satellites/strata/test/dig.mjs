/* Digging with a thumb.
   ⛔ NOTHING IN HERE CALLS A HANDLER. Every stroke is a run of real
   PointerEvents on the canvas, at points elementFromPoint agrees a thumb would
   land on, and what changes is read off the sediment grid afterwards.
   ⛔ The one thing the gate does NOT do with a thumb is the twenty passes of
   patient brushing it takes to free a whole bone; that is the test hook
   `clean`, which calls the game's own stroke function, and it is named here so
   nobody mistakes it for the thumb's path. Every claim about a TOOL and every
   claim about the TRACE is made with real pointers.
   Watched to fail: by making the brush rate nought, by filling the pressure
   meter with distance rather than time, by letting any stroke lift a bone, and
   by removing the crack the pick does. */
import { serve, open, reporter, waitFrames, sleep, tap, centre } from './harness.mjs';

const s = await serve();
const { fails, say } = reporter();
const R = n => Math.round(n);

const { browser, page, errors } = await open(s.base, { width: 375, height: 667, deviceScaleFactor: 1 });
await waitFrames(page, 2);

/* a real thumb from the title into a cliff */
const dig = await centre(page, '#btnDig');
say(!!dig && dig.h >= 56 && dig.onTop, 'DIG is a reachable target on the title');
await tap(page, '#btnDig');
await waitFrames(page, 3);
say((await page.evaluate(() => STRATA_TEST.screen())) === 'Dig', 'one press opens a cliff');
/* EVERY FOSSIL IS THE ONLY ONE (Play queue round three): two dig seeds made from exactly the same state, the same
   frame and the same museum, through the game's real random draw, are not the same seed. Watched to fail with the
   draw pinned to 0 (the seed the game made before: museum size and frame count only). */
const two = await page.evaluate(() => STRATA_TEST.digSeeds());
say(two[0] !== two[1], 'two digs from the same starting state get different seeds (' + two[0] + ', ' + two[1] + ')');
/* ⛔ AND THEN PIN THE SITE. Pressing DIG makes a FRESH one, seeded off the
   frame count, so this gate was working on a different animal every run and
   went red about one run in four when the bone it picked happened to sit near
   the edge of the cliff. The button is proved above; every assertion below is
   made against a site whose seed is written down. */
await page.evaluate(() => STRATA_TEST.site(4242, 0));
await waitFrames(page, 2);

/* a run of real pointer events along a line of screen points */
const sweep = (pts, dwell) => page.evaluate(async (pts, dwell) => {
  const cv = document.getElementById('board');
  const r = cv.getBoundingClientRect();
  const at = (x, y) => ({ pointerId: 5, pointerType: 'touch', isPrimary: true, bubbles: true,
    cancelable: true, clientX: r.left + x, clientY: r.top + y });
  const first = document.elementFromPoint(r.left + pts[0].x, r.top + pts[0].y);
  if (!first || first.id !== 'board') throw new Error('the stroke would not start on the cliff: '
    + (first ? first.id || first.tagName : 'nothing'));
  cv.dispatchEvent(new PointerEvent('pointerdown', at(pts[0].x, pts[0].y)));
  for (let i = 1; i < pts.length; i++) {
    cv.dispatchEvent(new PointerEvent('pointermove', at(pts[i].x, pts[i].y)));
    if (dwell) await new Promise(res => setTimeout(res, dwell));
  }
  cv.dispatchEvent(new PointerEvent('pointerup', at(pts[pts.length - 1].x, pts[pts.length - 1].y)));
}, pts, dwell || 0);
const line = (a, b, n) => {
  const out = [];
  for (let i = 0; i <= n; i++) out.push({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n });
  return out;
};
/* every stroke point pulled back inside the cliff, clear of the tool rail and
   the chrome, because a stroke that begins on nothing proves nothing */
const safe = await page.evaluate(() => {
  const v = STRATA_TEST.view();
  return { x0: 26, x1: v.w - 92, y0: v.padT + 24, y1: v.h - 34 };
});
const clampPt = p => ({ x: Math.min(safe.x1, Math.max(safe.x0, p.x)),
  y: Math.min(safe.y1, Math.max(safe.y0, p.y)) });

/* ---- a real 120 px brush stroke lowers the density along its path ---- */
const start = await page.evaluate(() => {
  const v = STRATA_TEST.view();
  const a = { x: v.w * 0.18, y: v.h * 0.62 };
  return { a: a, b: { x: a.x + 120, y: a.y }, mid: { x: a.x + 60, y: a.y } };
});
const before = await page.evaluate((p) => STRATA_TEST.densityAt(STRATA_TEST.toGrid(p.x, p.y).x,
  STRATA_TEST.toGrid(p.x, p.y).y), start.mid);
await page.evaluate(() => STRATA_TEST.clearEvents());
await sweep(line(start.a, start.b, 16));
await waitFrames(page, 2);
const after = await page.evaluate((p) => STRATA_TEST.densityAt(STRATA_TEST.toGrid(p.x, p.y).x,
  STRATA_TEST.toGrid(p.x, p.y).y), start.mid);
say(before - after >= 0.13, 'a real hundred and twenty pixel brush stroke takes the rock down ('
  + before.toFixed(3) + ' to ' + after.toFixed(3) + ', the rate is 0.15)');
say((await page.evaluate(() => STRATA_TEST.dust())) > 0, 'and it pours dust ('
  + (await page.evaluate(() => STRATA_TEST.dust())) + ' grains)');
say((await page.evaluate(() => STRATA_TEST.events())).indexOf('shhh') >= 0, 'and it is heard');

/* ⛔⛔ AND IT IS SEEN, which is the assertion this file was missing and which the
   morning report had been carrying as prose for a week ("the feedback for the
   first gesture is quiet on a phone in daylight"). Measured as a DIFFERENTIAL:
   the same canvas before the stroke and during it, counting the samples that
   moved. The brush is the first thing anybody does in this game.
   ⛔ The number was 0.31 percent of the screen when this was written, and the
   cause was not the dust: `k = clamp(den / 0.62)` in the cliff render saturated
   at a density SIXTY ONE PERCENT of a fresh cliff sits above, so for most of the
   face the first third of everything a player brushed away changed no pixel at
   all. With the clamp at the top of the real range and the dust in two tones it
   is 1.75 percent, and the floor below is set under that with room for the
   generator's own variation. */
const frameSample = () => page.evaluate(() => {
  const cv = document.querySelector('canvas');
  const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
  const out = [];
  for (let i = 0; i < d.length; i += 4 * 5) out.push(d[i], d[i + 1], d[i + 2]);
  return out;
});
const seenBefore = await frameSample();
const line2 = line({ x: start.a.x, y: start.a.y + 90 }, { x: start.b.x, y: start.b.y + 90 }, 16);
await page.evaluate((pts) => {
  const cv = document.querySelector('canvas');
  const ev = (t, p) => cv.dispatchEvent(new PointerEvent(t, { pointerId: 77, pointerType: 'touch',
    isPrimary: true, bubbles: true, cancelable: true, clientX: p.x, clientY: p.y }));
  ev('pointerdown', pts[0]);
  for (let i = 1; i < pts.length; i++) ev('pointermove', pts[i]);
}, line2);
await waitFrames(page, 1);
const seenAfter = await frameSample();
await page.evaluate(() => document.querySelector('canvas')
  .dispatchEvent(new PointerEvent('pointerup', { pointerId: 77, bubbles: true })));
/* ⛔⛔ AND THE TWO HALVES ARE MEASURED SEPARATELY, because a single number over
   the whole stroke COULD NOT FAIL. Written as one assertion with a floor of 0.9
   percent it read 2.93 when everything worked, 2.08 with the render clamp put
   back at 0.62, and 1.85 with the dust turned off completely: both faults sailed
   over the floor and the line was decoration. The dust and the rock are two
   different pieces of feedback and each one needs its own frame.
     DUST     the frame during the stroke against the frame once it has settled
     REMOVAL  the frame before the stroke against the frame once it has settled */
await waitFrames(page, 2);
await sleep(1400);
await waitFrames(page, 2);
const seenSettled = await frameSample();
const diffPct = (a, b) => {
  let n = 0;
  for (let i = 0; i < a.length; i += 3) {
    if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 12) n++;
  }
  return n / (a.length / 3) * 100;
};
const dustPct = diffPct(seenAfter, seenSettled);
const rockPct = diffPct(seenBefore, seenSettled);
say((await page.evaluate(() => STRATA_TEST.dust())) === 0, 'the dust settles');
say(dustPct > 0.5, 'the dust itself is SEEN: it covers ' + dustPct.toFixed(2)
  + ' percent of the screen while it is in the air (over 0.5)');
say(rockPct > 0.5, 'and the rock it came off is SEEN once it lands: ' + rockPct.toFixed(2)
  + ' percent of the screen changed for good (over 0.5)');

/* ⛔⛔ AND THE RENDER MAPPING ITSELF, measured with a KNOWN removal off a KNOWN
   rectangle rather than with a thumb. The assertion above cannot be tightened
   enough to catch the fault it was written for: on two cores the same real
   stroke reads 2.92 percent one run and 1.87 the next, because the number of
   pointermoves the box delivers varies, and the fault (the cliff's density clamp
   sitting below where fresh rock starts, so the first third of every dig changed
   no pixel at all) lands inside that swing.
   `scrub` takes exactly 0.15 of density off exactly the same cells every time,
   which is what one brush stroke's worth is, and then the only thing left in the
   measurement is the render. With the clamp at the top of the real range this
   reads about 4 percent of the screen; with it back at 0.62, where SIXTY ONE
   PERCENT of a fresh cliff sits above it, it reads under 1. */
await page.evaluate(() => { STRATA_TEST.site(4242, 0); STRATA_TEST.tool('brush'); });
await waitFrames(page, 3);
/* ⛔ THE PATCH HAS TO BE ON THE SCREEN AND HAS TO BE THE KIND OF ROCK THE CLAIM
   IS ABOUT. The first version scrubbed a fixed rectangle at the top of the grid,
   which is thin loose dust the clamp never touched and half of it off the bottom
   of the view: it read the same number either side of the fault. This one asks
   the page which cells are visible and takes a band across the middle of them. */
const patch = await page.evaluate(() => {
  const v = STRATA_TEST.view();
  const a = STRATA_TEST.toGrid(30, v.padT + 30), b = STRATA_TEST.toGrid(v.w - 90, v.h - 40);
  const x0 = Math.round(Math.min(a.x, b.x)), x1 = Math.round(Math.max(a.x, b.x));
  const y0 = Math.round(Math.min(a.y, b.y)), y1 = Math.round(Math.max(a.y, b.y));
  /* the WHOLE visible face, because the densest rock is not evenly spread and a
     band across the middle of the view held fifteen cells of it */
  return { x0: x0 + 2, y0: y0 + 2, x1: x1 - 2, y1: y1 - 2 };
});
const cleanFrame = await frameSample();
/* ⛔ ONLY THE DENSEST ROCK, which is the only rock the clamp ever hid. Nearly a
   third of a fresh cliff sits above 0.77, and one stroke's worth off those cells
   leaves them still above 0.62: under the old clamp their colour did not move at
   all. Cells at 0.68 drop below 0.62 and change either way, which is why a gate
   that scrubbed the middle of the range read 5.15 percent with the fault in
   place and 5.47 without it and could not tell them apart. */
const scrubbed = await page.evaluate((p) => STRATA_TEST.scrub(p.x0, p.y0, p.x1, p.y1, 0.15, 0.75), patch);
await waitFrames(page, 3);
const scrubbedFrame = await frameSample();
const renderPct = diffPct(cleanFrame, scrubbedFrame);
say(scrubbed.cells > 200, 'a known scrub takes rock off the densest patch in view ('
  + scrubbed.cells + ' cells)');
say(scrubbed.meanBefore > 0.77, 'and it really is the rock the clamp used to hide (mean '
  + scrubbed.meanBefore.toFixed(3) + ', none of it under 0.75)');
say(renderPct > 0.35, 'and the render SHOWS a stroke taken off it: ' + renderPct.toFixed(2)
  + ' percent of the screen moved (over 0.35)');

/* ---- the chisel: a rest on a bone cracks it, and shivers first ---- */
/* ⛔ a bone A THUMB CAN REACH, not merely the biggest one. The first run of
   this gate aimed forty pixels to the left of a bone that was already at the
   edge of the cliff and the stroke would have begun on nothing at all; the
   guard inside `sweep` is what said so. */
const bn = await page.evaluate(() => STRATA_TEST.reachableBone());
say(!!bn && bn.cells > 30, 'there is a bone a thumb can reach without panning ('
  + (bn ? bn.kind + ', ' + bn.cells + ' cells' : 'NONE ON SCREEN') + ')');
const onBone = await page.evaluate((id) => {
  const b = STRATA_TEST.boneById(id);
  const m = b.spine[Math.floor(b.spine.length / 2)];
  return STRATA_TEST.toScreen(m.x, m.y);
}, bn.id);
await page.evaluate(() => { STRATA_TEST.tool('chisel'); STRATA_TEST.clearEvents(); });
const chisel = await centre(page, '#tChisel');
say(!!chisel && chisel.w >= 48 && chisel.h >= 48 && chisel.onTop, 'the chisel is a 48 px target on top');
/* first uncover it a little with the chisel, moving, which must be safe */
await sweep(line(clampPt({ x: onBone.x - 40, y: onBone.y }),
  clampPt({ x: onBone.x + 40, y: onBone.y }), 12));
await waitFrames(page, 2);
say(!(await page.evaluate((id) => STRATA_TEST.boneById(id).cracked, bn.id)),
  'a quick chisel stroke across a bone leaves it whole');
/* then rest on it, which must not */
let cracked = false, warned = false, tries = 0;
while (!cracked && tries < 8) {
  await sweep([{ x: onBone.x, y: onBone.y }, { x: onBone.x + 1, y: onBone.y },
    { x: onBone.x, y: onBone.y }, { x: onBone.x + 1, y: onBone.y }], 220);
  const st = await page.evaluate((id) => ({ cracked: STRATA_TEST.boneById(id).cracked,
    heard: STRATA_TEST.events() }), bn.id);
  cracked = st.cracked;
  if (st.heard.indexOf('warn') >= 0) warned = true;
  tries++;
}
say(cracked, 'resting the chisel on a bone cracks it (' + tries + ' rests)');
say(warned, 'and it shivers a warning before it does');
say((await page.evaluate(() => STRATA_TEST.events())).indexOf('crack') >= 0, 'and the crack is heard');
say(await page.evaluate((id) => {
  const bs = STRATA_TEST.bones(0);
  let others = 0;
  for (const b of bs) if (b.cracked && b.id !== id) others++;
  return others === 0;
}, bn.id), 'and nothing else on the animal is cracked');

/* ---- the pick cracks the moment it touches one ---- */
await page.evaluate(() => STRATA_TEST.site(777, 0));
await waitFrames(page, 2);
const bn2 = await page.evaluate(() => STRATA_TEST.reachableBone());
say(!!bn2, 'and the next site has one too');
const on2 = await page.evaluate((id) => {
  const b = STRATA_TEST.boneById(id);
  const m = b.spine[Math.floor(b.spine.length / 2)];
  return STRATA_TEST.toScreen(m.x, m.y);
}, bn2.id);
await page.evaluate(() => STRATA_TEST.tool('pick'));
await sweep(line(clampPt({ x: on2.x - 12, y: on2.y }), clampPt({ x: on2.x + 12, y: on2.y }), 6));
await waitFrames(page, 2);
say(await page.evaluate((id) => STRATA_TEST.boneById(id).cracked, bn2.id),
  'a pick stroke over a bone cracks it at once, with no warning at all');

/* ---- the trace ---- */
await page.evaluate(() => STRATA_TEST.site(4242, 0));
await waitFrames(page, 2);
const bn3 = await page.evaluate(() => STRATA_TEST.reachableBone());
say(!!bn3, 'and so does the one after that');
const clear = await page.evaluate((id) => STRATA_TEST.clean(id, 16), bn3.id);
say(clear >= 0.85, 'a patient brush frees a bone (' + (clear * 100).toFixed(0) + ' percent clear)');
await page.evaluate(() => STRATA_TEST.tool('brush'));
const path = await page.evaluate((id) => {
  const b = STRATA_TEST.boneById(id);
  const out = [];
  for (const p of b.spine) out.push(STRATA_TEST.toScreen(p.x, p.y));
  return out;
}, bn3.id);
/* a trace well off the bone is refused */
const offBy = await page.evaluate(() => STRATA_TEST.view().zoom * 30);
await sweep(line(clampPt({ x: path[0].x, y: path[0].y + offBy }),
  clampPt({ x: path[path.length - 1].x, y: path[path.length - 1].y + offBy }), 14));
await waitFrames(page, 2);
say(!(await page.evaluate((id) => STRATA_TEST.boneById(id).out, bn3.id)),
  'a real trace a long way off the bone leaves it in the ground');
/* ⛔ and a stroke that RUNS ALONG the bone but starts out in the rock is
   digging, not lifting: without that rule a player cleaning around a rib keeps
   accidentally pulling it out of the ground, and the plaster jacket gesture the
   design asks for is not a gesture at all. */
/* ⛔ offset TOWARDS the middle of the cliff, not away: minus forty and minus
   forty put the start of the stroke off the screen and the guard in `sweep`
   said so, for the second time in this file. */
const centreOf = await page.evaluate(() => { const v = STRATA_TEST.view(); return { x: (v.w - 76) / 2, y: v.h / 2 }; });
const towards = (p, k) => ({ x: p.x + (centreOf.x - p.x) * k, y: p.y + (centreOf.y - p.y) * k });
/* 2026-12-24: the ribs hang together on one side now, so forty five percent of the way to the middle can land on a
   neighbour that came clean with this one, which IS starting on a freed bone. The start is the first point on that
   line, or beside it, that the game itself says is out in the rock. Still watched to fail with the rule removed. */
const rockStart = await page.evaluate((cands) => cands.find(c => {
  const g = STRATA_TEST.toGrid(c.x, c.y); return !STRATA_TEST.startsOnFreed([g]); }),
  [0.45, 0.6, 0.75, 0.9].flatMap(k => [0, 50, -50, 90, -90, 130, -130].map(o => { const p = towards(path[0], k); return clampPt({ x: p.x, y: p.y + o }); })));
say(!!rockStart, 'there is bare rock to start a stroke on');
const fromRock = [rockStart];
for (let i = 0; i + 1 < path.length; i++) fromRock.push(...line(path[i], path[i + 1], 8));
await sweep(fromRock);
await waitFrames(page, 2);
say(!(await page.evaluate((id) => STRATA_TEST.boneById(id).out, bn3.id)),
  'a stroke that runs along a freed bone but starts out in the rock is digging, not lifting');

/* and one along it lifts it */
const dense = [];
for (let i = 0; i + 1 < path.length; i++) dense.push(...line(path[i], path[i + 1], 8));
await page.evaluate(() => STRATA_TEST.clearEvents());
await sweep(dense);
await waitFrames(page, 2);
const lifted = await page.evaluate((id) => ({ out: STRATA_TEST.boneById(id).out,
  n: STRATA_TEST.lifted(), heard: STRATA_TEST.events() }), bn3.id);
say(lifted.out, 'a real trace along it lifts it out of the rock');
say(lifted.n >= 1, 'and the site knows one is out (' + lifted.n + ')');
say(lifted.heard.indexOf('jacket') >= 0, 'and the jacket is heard going round it');

/* ---- the scan, once per site ---- */
const scan = await centre(page, '#tScan');
say(!!scan && scan.w >= 48 && scan.onTop, 'SCAN is a 48 px target on top');
await tap(page, '#tScan');
await waitFrames(page, 2);
say((await page.evaluate(() => STRATA_TEST.events())).indexOf('scan') >= 0, 'and it shimmers once');
say(await page.evaluate(() => document.getElementById('tScan').disabled),
  'and then it is spent for this site');

say(errors.length === 0, 'nothing landed on the console' + (errors.length ? ': ' + errors[0] : ''));
await browser.close();
s.close();
if (fails.length) { console.log('\n' + fails.length + ' DIG FAILURE(S)'); process.exit(1); }
console.log('\nDIG OK');
