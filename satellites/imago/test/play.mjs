// flock /tmp/batch-browser.lock node test/play.mjs  (server on 127.0.0.1:8991 from satellites/imago, started outside the lock)
// One browser run at 390x844 and 360x640 with touch. Waits only in simulation ticks. Also takes the section 9 screenshots.
import { createRequire } from 'node:module';
import { newWorld, run, save, load, resume, SCHEMA } from '../src/sim/index.js';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const BASE = process.env.BASE || 'http://127.0.0.1:8991/';
// the 3D window is slow on a machine with no graphics chip: IMAGO_QS='&flat=1' runs this suite on the flat window (the rules and the touch code are the same)
const QS = process.env.IMAGO_QS || '&q=0.25';
const OUT = process.env.SHOTS || '/tmp/imago-m1/shots';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
// The earlier suite in two parts, each under two minutes on this box: PART=1 the long night (nights one to five on one page), PART=2 How to play and storage.
const PART = process.env.PART || '';
let pass = 0, fail = 0;
const ok = (v, m) => { if (v) { pass++; console.log('ok   ' + m); } else { fail++; console.log('FAIL ' + m); } };

// Night five in the page (also run alone: ONLY_N5=1). `page` is on night five, at dusk or later.
async function nightFive(page, tag, G, untilTick, shot, L, cellCentreTable) {
  const coachLine = await G(() => window.__imago.coach().text);
  ok(coachLine === (await G(() => window.__imago.COACH_TOOL[5])) || (await G(() => window.__imago.state().tick > 450)), `${tag} night five's dusk names the breath ("${coachLine}")`);
  let l = await L();
  // the scene: a potato resting at (3,6), The Weather standing at (3,3), an Egg resting at (5,4) (test hooks; the rules' own modules)
  const sc = await G(async () => {
    const I = window.__imago, S = I.state(); I.freeze(true);
    const W = await import('./src/sim/world.js'), P = await import('./src/sim/place.js'), V = await import('./src/sim/visitors.js');
    const clear = (c) => { if (S.occ[c]) { const t = S.things[S.occ[c]]; if (!t.fix) { S.occ[c] = 0; P.duskParcel(S, t, c, 'test'); } } };
    for (let r = 0; r < 8; r++) { clear(r * 7 + 3); clear(r * 7 + 5); }
    const put = (fam, cell) => { const t = W.newThing(S, fam); P.restAt(S, t, cell, true); t.settle = 1e9; t.latch.soil = true; return t.id; };
    V.spawn(S, { type: 'The Weather', col: 3, cross: 0 }); const v = S.visitors[S.visitorIds[S.visitorIds.length - 1]]; v.z = 3 * 65536 + 32768; v.speed = 0; v.blowAt = S.tick + 2000;
    return { spud: put('Tuber', 45), egg: put('Egg', 33), weather: v.id, stack: v.stack.length };
  });
  // by tap: the breath in hand, then a finger down on (3,7), up the table to (3,6), lifted: the gust blows from (3,6) at the house
  await page.touchscreen.touchStart(4.5 * l.cw, l.toolY + l.tray / 2); await page.touchscreen.touchEnd();
  await untilTick(() => window.__imago.drag.heldFrom(window.__imago.state()) === 'breath', null, 10000);
  ok(await G(() => window.__imago.footLine() === 'The breath: drag across the table'), `${tag} the breath taken in hand on night five; the bottom line says so`);
  await shot('n5-breath-in-hand');
  const [ax, ay] = cellCentreTable(l, 52), [bx, by] = cellCentreTable(l, 45);
  await page.touchscreen.touchStart(ax, ay);
  for (let i = 1; i <= 8; i++) await page.touchscreen.touchMove(ax, ay + (by - ay) * i / 8);
  await G(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const pv = await G(() => ({ foot: window.__imago.drag.foot.slice(), dir: window.__imago.drag.dir }));
  ok(pv.dir === 0 && pv.foot.join() === '45,38,31,24,17,10,3', `${tag} while aiming, the preview is the gust's line from the square to the house (${JSON.stringify(pv)})`);
  await page.touchscreen.touchEnd();
  await G(() => window.__imago.freeze(false));
  const t0 = await G(() => window.__imago.state().tick);
  await untilTick((n) => window.__imago.state().tick >= n, t0 + 4, 20000);
  await shot('n5-gust-by-tap');
  await untilTick((id) => window.__imago.state().things[id].mode === 'rest', sc.spud, 30000);
  const r1 = await G((sc) => { const S = window.__imago.state(), p = S.things[sc.spud], v = S.visitors[sc.weather]; const g = S.log.tonight.filter((c) => c.k === 'gust'); return { variant: p.variant, cell: p.cell, stack: v.stack.length, gust: g[g.length - 1], held: window.__imago.drag.heldFrom(S), left: S.breath.readyAt - S.tick, draft: S.draft.length }; }, sc);
  ok(r1.gust && r1.gust.cell === 45 && r1.gust.dir === 0, `${tag} a drag across the table by tap blows from the lifted square toward the house (${JSON.stringify(r1.gust)})`);
  ok(r1.variant === 'Rolling Spud' && r1.stack === sc.stack - 1, `${tag} the potato became a Rolling Spud, rolled into The Weather and it laid (${JSON.stringify(r1)})`);
  ok(r1.held === null && r1.draft === 0, `${tag} the breath is put back after a gust; not a throw`);
  // a save and return in the middle of night five: the saved string before the reload equals save(state) after it
  await G(() => window.__imago.pause());
  const saved = await G(() => localStorage.getItem('imago.save.v1'));
  await page.goto(BASE + 'index.html?speed=4' + QS, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__imago && window.__imago.state(), { polling: 'raf' });
  const back = await G(() => ({ same: window.__imago.sim.save(window.__imago.state()), paused: window.__imago.paused(), night: window.__imago.state().night, schema: window.__imago.state().schema }));
  ok(back.same === saved && back.paused && back.night === 5 && back.schema === SCHEMA, `${tag} closed in the middle of night five and opened again: the same night (schema ${back.schema}), paused`);
  await G(() => window.__imago.goOn());
  // by drag: from the breath's token up the table onto the Egg at (5,4): it blows at the house; the Egg rolls off as a Runaway Button
  await untilTick(() => { const S = window.__imago.state(); return S.tick >= S.breath.readyAt; }, null, 30000);
  l = await L();
  const [ex, ey] = cellCentreTable(l, 33);
  await page.touchscreen.touchStart(4.5 * l.cw, l.toolY + l.tray / 2);
  for (let i = 1; i <= 14; i++) await page.touchscreen.touchMove(4.5 * l.cw + (ex - 4.5 * l.cw) * i / 14, l.toolY + l.tray / 2 + (ey + 56 - l.toolY - l.tray / 2) * i / 14);
  await G(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); // the last move is coalesced into a frame
  const pv2 = await G(() => ({ foot: window.__imago.drag.foot.slice(), dir: window.__imago.drag.dir, cell: window.__imago.drag.cell }));
  await shot('n5-drag-preview');
  ok(pv2.cell === 33 && pv2.dir === 0 && pv2.foot.join() === '33,26,19,12,5', `${tag} by drag from the token, the preview is the line from the square to the house (${JSON.stringify(pv2)})`);
  await page.touchscreen.touchEnd();
  const t1 = await G(() => window.__imago.state().tick);
  await untilTick((n) => window.__imago.state().tick >= n, t1 + 4, 20000);
  const r2 = await G((sc) => { const S = window.__imago.state(), e = S.things[sc.egg]; const g = S.log.tonight.filter((c) => c.k === 'gust'); return { variant: e.variant, mode: e.mode, gust: g[g.length - 1], n: g.length }; }, sc);
  ok(r2.n === 2 && r2.gust.cell === 33 && r2.gust.dir === 0 && r2.variant === 'Runaway Button', `${tag} a gust by drag: the Egg became a Runaway Button (${JSON.stringify(r2)})`);
}

// Night six in the page (ONLY_N6=1). `page` is on night six. The clock by tap and by drag, the jar by drag and by tap, a throw from
// the jar into The Appetite, a potato into The Creditor, a save and return in the middle.
async function nightSix(page, tag, G, untilTick, shot, L, cellCentreTable) {
  const coachLine = await G(() => window.__imago.coach().text);
  ok(coachLine === (await G(() => window.__imago.COACH_TOOL[6])), `${tag} night six's dusk names the clock and the jar ("${coachLine}")`);
  let l = await L();
  const sc = await G(async () => {
    const I = window.__imago, S = I.state(); I.freeze(true);
    const W = await import('./src/sim/world.js'), P = await import('./src/sim/place.js'), V = await import('./src/sim/visitors.js');
    for (let c = 0; c < 56; c++) if (S.occ[c]) { const t = S.things[S.occ[c]]; if (!t.fix) { S.occ[c] = 0; P.duskParcel(S, t, c, 'test'); } }
    const put = (fam, cell) => { const t = W.newThing(S, fam); P.restAt(S, t, cell, true); t.settle = 1e9; t.latch.soil = true; return t.id; };
    const shelf = (fam, i) => { const t = W.newThing(S, fam, { owner: { k: 'shelf', at: i } }); S.shelf[i] = t.id; return t.id; };
    const at = (type, c, r) => { V.spawn(S, { type, col: c, cross: 0 }); const v = S.visitors[S.visitorIds[S.visitorIds.length - 1]]; v.x = c * 65536 + 32768; v.z = r * 65536 + 32768; v.speed = 0; return v; };
    S.schedule = [];
    const ap = at('The Appetite', 3, 3), cr = at('The Creditor', 6, 6);
    return { p1: put('Plant', 36), p2: put('Plant', 39), fish: shelf('Fish', 0), egg: shelf('Egg', 1), ap: ap.id, apStack: ap.stack.length, cr: cr.id, crStack: cr.stack.length };
  });
  // the clock by tap: in hand, then a finger on a square of row 5, lifted: that row takes a Time step (the Plants become Walkers)
  await page.touchscreen.touchStart(5.5 * l.cw, l.toolY + l.tray / 2); await page.touchscreen.touchEnd();
  await untilTick(() => window.__imago.drag.heldFrom(window.__imago.state()) === 'clock', null, 10000);
  ok(await G(() => window.__imago.footLine() === 'The clock: tap a row'), `${tag} the clock taken in hand on night six; the bottom line says so`);
  const [qx, qy] = cellCentreTable(l, 38);
  await page.touchscreen.touchStart(qx, qy); await page.touchscreen.touchMove(qx + 1, qy);
  await G(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const pv = await G(() => window.__imago.drag.foot.slice());
  await shot('n6-clock-preview');
  ok(pv.join() === '35,36,37,38,39,40,41', `${tag} while aiming, the clock's preview is the whole row (${pv.join()})`);
  await page.touchscreen.touchEnd();
  await G(() => window.__imago.freeze(false));
  await untilTick(() => window.__imago.state().log.tonight.some((c) => c.k === 'clock'), null, 10000);
  const r1 = await G((sc) => { const S = window.__imago.state(); const c = S.log.tonight.find((x) => x.k === 'clock'); return { row: c.row, a: S.things[sc.p1].fam, b: S.things[sc.p2].fam, held: window.__imago.drag.heldFrom(S), draft: S.draft.length, left: S.clock.readyAt - S.tick }; }, sc);
  ok(r1.row === 5 && r1.a === 'Walker' && r1.b === 'Walker' && r1.draft === 0 && r1.left > 400, `${tag} the clock by tap aged row 5: both Plants are Walkers; it winds; not a throw (${JSON.stringify(r1)})`);
  await shot('n6-clock-tock');
  // the jar by drag: the Fish from shelf slot 1 carried down onto the jar's square
  await G(() => window.__imago.freeze(true));
  l = await L();
  const sx = 0.5 * l.cw, sy = l.shelfY + l.tray / 2, jx = 6.5 * l.cw, jy = l.toolY + l.tray / 2;
  await page.touchscreen.touchStart(sx, sy);
  for (let i = 1; i <= 12; i++) await page.touchscreen.touchMove(sx + (jx - sx) * i / 12, sy + (jy - sy) * i / 12);
  await G(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const toJar = await G(() => window.__imago.drag.toJar);
  await shot('n6-jar-drag');
  await page.touchscreen.touchEnd();
  await G(() => window.__imago.freeze(false));
  await untilTick((id) => window.__imago.state().jar === id, sc.fish, 10000).catch(() => {});
  const r2 = await G((sc) => { const S = window.__imago.state(); return { jar: S.jar, slot: S.shelf[0], owner: S.things[sc.fish].owner.k }; }, sc);
  ok(toJar && r2.jar === sc.fish && r2.slot === 0 && r2.owner === 'jar', `${tag} a Fish dragged from the shelf onto the jar is kept in it (${JSON.stringify(r2)})`);
  // a save and return in the middle of night six
  await G(() => window.__imago.pause());
  const saved = await G(() => localStorage.getItem('imago.save.v1'));
  await page.goto(BASE + 'index.html?speed=4' + QS, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__imago && window.__imago.state(), { polling: 'raf' });
  const back = await G(() => ({ same: window.__imago.sim.save(window.__imago.state()), paused: window.__imago.paused(), night: window.__imago.state().night, schema: window.__imago.state().schema, jar: window.__imago.state().jar }));
  ok(back.same === saved && back.paused && back.night === 6 && back.schema === SCHEMA && back.jar === sc.fish, `${tag} closed in the middle of night six and opened again: the same night (schema ${back.schema}), the jar still full, paused`);
  await G(() => window.__imago.goOn());
  l = await L();
  // a throw from the jar by drag onto The Appetite at (3,3): it lays; the jar is empty
  const [ax, ay] = cellCentreTable(l, 24);
  await page.touchscreen.touchStart(jx, jy);
  for (let i = 1; i <= 14; i++) await page.touchscreen.touchMove(jx + (ax - jx) * i / 14, jy + (ay + 56 - jy) * i / 14);
  await G(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.touchscreen.touchEnd();
  await untilTick((sc) => window.__imago.state().visitors[sc.ap].stack.length < sc.apStack, sc, 15000).catch(() => {});
  const r3 = await G((sc) => { const S = window.__imago.state(); const t = S.log.tonight.filter((c) => c.k === 'throw'); return { jar: S.jar, from: t.length && t[t.length - 1].from, stack: S.visitors[sc.ap].stack.length }; }, sc);
  ok(r3.jar === 0 && r3.from === 'jar' && r3.stack === sc.apStack - 1, `${tag} the Fish thrown from the jar hit The Appetite and it laid (${JSON.stringify(r3)})`);
  // a potato by tap onto The Creditor at (6,6)
  await untilTick(() => window.__imago.state().tick >= window.__imago.state().throwReadyAt, null, 10000);
  await page.touchscreen.touchStart(0.5 * l.cw, l.toolY + l.tray / 2); await page.touchscreen.touchEnd();
  await untilTick(() => window.__imago.drag.heldFrom(window.__imago.state()) === 'sack', null, 10000);
  const [cx6, cy6] = cellCentreTable(l, 48);
  await page.touchscreen.touchStart(cx6, cy6); await page.touchscreen.touchEnd();
  await untilTick((sc) => window.__imago.state().visitors[sc.cr].stack.length < sc.crStack, sc, 15000).catch(() => {});
  ok(await G((sc) => window.__imago.state().visitors[sc.cr].stack.length === sc.crStack - 1, sc), `${tag} a potato by tap hit The Creditor and it laid`);
  await G(() => { const I = window.__imago; I.drag.putBack('time'); });
  await shot('n6-hits');
  // the jar by tap: the Egg in hand from the shelf, then a tap on the jar: it goes in
  await page.touchscreen.touchStart(1.5 * l.cw, l.shelfY + l.tray / 2); await page.touchscreen.touchEnd();
  await untilTick(() => window.__imago.drag.heldFrom(window.__imago.state()) === 1, null, 10000);
  await page.touchscreen.touchStart(jx, jy); await page.touchscreen.touchEnd();
  await untilTick((id) => window.__imago.state().jar === id, sc.egg, 10000).catch(() => {});
  ok(await G((sc) => window.__imago.state().jar === sc.egg, sc), `${tag} by tap: the Egg in hand, a tap on the jar, the Egg is in the jar`);
  // the clock by drag: from its token to row 6
  await untilTick(() => { const S = window.__imago.state(); return S.tick >= S.clock.readyAt; }, null, 30000);
  const [dx6, dy6] = cellCentreTable(l, 44);
  await page.touchscreen.touchStart(5.5 * l.cw, l.toolY + l.tray / 2);
  for (let i = 1; i <= 14; i++) await page.touchscreen.touchMove(5.5 * l.cw + (dx6 - 5.5 * l.cw) * i / 14, l.toolY + l.tray / 2 + (dy6 + 56 - l.toolY - l.tray / 2) * i / 14);
  await G(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.touchscreen.touchEnd();
  await untilTick(() => window.__imago.state().log.tonight.filter((c) => c.k === 'clock').length === 2, null, 10000).catch(() => {});
  const r4 = await G(() => window.__imago.state().log.tonight.filter((c) => c.k === 'clock').map((c) => c.row));
  ok(r4.length === 2 && r4[1] === 6, `${tag} the clock by drag from its token wound row 6 (${JSON.stringify(r4)})`);
}

// Night seven in the page (ONLY_N7=1). `page` is on night seven. No new tool: the Landlord met by a potato by tap, a second potato
// bouncing ("seen it"), a shelf Fish by drag, its panel, a save and return in the middle, the room turned when it reaches the house,
// Night 7 again, the Landlord emptied (twelve lays by the rules' own lay, a test hook), the week's card, and A new week.
async function nightSeven(page, tag, G, untilTick, shot, L, cellCentreTable) {
  const coachLine = await G(() => window.__imago.coach().text);
  ok(coachLine === (await G(() => window.__imago.COACH_TOOL[7])), `${tag} night seven's dusk names the Landlord ("${coachLine}")`);
  let l = await L();
  const sc = await G(async () => {
    const I = window.__imago, S = I.state(); I.freeze(true);
    const W = await import('./src/sim/world.js'), V = await import('./src/sim/visitors.js');
    const shelf = (fam, i) => { const t = W.newThing(S, fam, { owner: { k: 'shelf', at: i } }); S.shelf[i] = t.id; return t.id; };
    S.schedule = []; if (S.tick < 700) S.tick = 700;
    V.spawn(S, { type: 'The Landlord', col: 3, cross: 6000 }); const v = S.visitors[S.visitorIds[S.visitorIds.length - 1]]; v.z = 5 * 65536 + 32768; v.speed = 0;
    return { ll: v.id, fish: shelf('Fish', 0) };
  });
  await G(() => window.__imago.freeze(false));
  // a potato by tap into the Landlord's row at column 1: it lays
  const tapPotato = async (cell) => {
    await untilTick(() => window.__imago.state().tick >= window.__imago.state().throwReadyAt, null, 10000);
    if (!(await G(() => window.__imago.drag.heldFrom(window.__imago.state()) === 'sack'))) { // a potato stays in hand after a tap throw
      await page.touchscreen.touchStart(0.5 * l.cw, l.toolY + l.tray / 2); await page.touchscreen.touchEnd();
      await untilTick(() => window.__imago.drag.heldFrom(window.__imago.state()) === 'sack', null, 10000);
    }
    const [x, y] = cellCentreTable(l, cell); await page.touchscreen.touchStart(x, y - l.ch * 0.3); await page.touchscreen.touchEnd();
  };
  await tapPotato(36);
  await untilTick((sc) => window.__imago.state().visitors[sc.ll].stack.length === 11, sc, 15000).catch(() => {});
  ok(await G((sc) => window.__imago.state().visitors[sc.ll].stack.length === 11, sc), `${tag} a potato by tap into the Landlord's row (column 2): it laid`);
  await untilTick(() => window.__imago.state().flights.length === 0, null, 10000);
  await tapPotato(40);
  await untilTick((sc) => { const v = window.__imago.state().visitors[sc.ll]; return !!v.bounce; }, sc, 15000).catch(() => {});
  const r1 = await G((sc) => { const v = window.__imago.state().visitors[sc.ll]; return { n: v.stack.length, bounce: v.bounce }; }, sc);
  ok(r1.n === 11 && r1.bounce && r1.bounce.form === 'Potato' && r1.bounce.col === 5, `${tag} a second potato in the same row bounces off ("seen it") (${JSON.stringify(r1)})`);
  await shot('n7-seen-it');
  // the Fish from shelf slot 1 by drag onto the Landlord's row at column 6 (the potato put back first)
  await G(() => { const I = window.__imago; if (I.drag.heldFrom(I.state()) !== null) I.drag.putBack('time'); });
  await untilTick(() => window.__imago.state().tick >= window.__imago.state().throwReadyAt, null, 10000);
  const sx = 0.5 * l.cw, sy = l.shelfY + l.tray / 2, [fx, fy] = cellCentreTable(l, 40);
  await page.touchscreen.touchStart(sx, sy);
  for (let i = 1; i <= 14; i++) await page.touchscreen.touchMove(sx + (fx - sx) * i / 14, sy + (fy + 56 - sy) * i / 14);
  await G(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.touchscreen.touchEnd();
  await untilTick((sc) => window.__imago.state().visitors[sc.ll].stack.length === 10, sc, 15000).catch(() => {});
  const r2 = await G((sc) => { const v = window.__imago.state().visitors[sc.ll]; return { n: v.stack.length, struck: v.struck }; }, sc);
  ok(r2.n === 10 && r2.struck.join() === 'Potato,Fish', `${tag} the Fish dragged from the shelf into its row: it laid; felt in this row: ${r2.struck.join(', ')}`);
  // its panel: a tap on its row at column 7
  await untilTick(() => window.__imago.state().flights.length === 0, null, 10000);
  await G(() => window.__imago.freeze(true));
  const [px, py] = cellCentreTable(l, 41); await page.touchscreen.touchStart(px, py + l.ch * 0.25); await page.touchscreen.touchEnd();
  await G(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const words = await G(() => (document.getElementById('panel') || {}).textContent || '');
  ok(/The Landlord/.test(words) && /Felt in this row: Potato, Fish\./.test(words), `${tag} a tap on its row opens the Landlord's panel ("${words.slice(0, 90)}...")`);
  await shot('n7-panel');
  await page.touchscreen.touchStart(px, l.shelfY + 20); await page.touchscreen.touchEnd();
  await G(() => window.__imago.freeze(false));
  // a save and return in the middle of night seven
  await G(() => window.__imago.pause());
  const saved = await G(() => localStorage.getItem('imago.save.v1'));
  await page.goto(BASE + 'index.html?speed=4' + QS, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__imago && window.__imago.state(), { polling: 'raf' });
  const back = await G((sc) => ({ same: window.__imago.sim.save(window.__imago.state()), paused: window.__imago.paused(), night: window.__imago.state().night, schema: window.__imago.state().schema, n: window.__imago.state().visitors[sc.ll].stack.length }), sc);
  ok(back.same === saved && back.paused && back.night === 7 && back.schema === SCHEMA && back.n === 10, `${tag} closed in the middle of night seven and opened again: the same night (schema ${back.schema}), the Landlord still carrying ${back.n}, paused`);
  await G(() => window.__imago.goOn());
  l = await L();
  // it reaches the house: the room turns; the card; Night 7 again
  await G((sc) => { window.__imago.state().visitors[sc.ll].speed = 20000; }, sc);
  await untilTick(() => window.__imago.state().over, null, 30000);
  const r3 = await G(() => { const S = window.__imago.state(), b = document.getElementById('next'), a = document.getElementById('again'); return { turned: !!S.turned, next: b.style.display !== 'none' && b.textContent, again: a.style.display !== 'none' && a.textContent }; });
  ok(r3.turned && r3.next === 'Night 7 again' && r3.again === 'A new week', `${tag} the Landlord reached the house: the room turned; the buttons say ${r3.next} and ${r3.again}`);
  await shot('n7-turned');
  await page.click('#next');
  await untilTick(() => { const S = window.__imago.state(); return !S.over && S.tick > 3; }, null, 10000);
  const r4 = await G(() => { const S = window.__imago.state(); return { night: S.night, attempt: S.attempt, turned: S.turned, shelf: S.shelf.filter(Boolean).length }; });
  ok(r4.night === 7 && r4.attempt === 2 && r4.turned === null, `${tag} Night 7 again: night seven, attempt two, from the board as it stood (${JSON.stringify(r4)})`);
  // the Landlord emptied: twelve lays (the rules' own lay, a test hook), then the night run to its dawn
  await G(async () => {
    const I = window.__imago, S = I.state(), W = await import('./src/sim/world.js'), V = await import('./src/sim/visitors.js'), M = await import('./src/sim/impact.js');
    I.freeze(true); S.schedule = [];
    V.spawn(S, { type: 'The Landlord', col: 3, cross: 6000 }); const v = S.visitors[S.visitorIds[S.visitorIds.length - 1]]; v.z = 6 * 65536 + 32768; v.speed = 0;
    for (const f of ['Tuber', 'Fish', 'Plant', 'Walker', 'Egg', 'Bone']) { const st = W.newThing(S, f, { owner: { k: 'shelf', at: 6 } }); st.traits = ['Heavy']; v.layAt = 0; M.lay(S, v, st, 7 * 7 + 1); st.owner = { k: 'sack' }; S.sack.push(st.id); }
    I.freeze(false);
  });
  await G(() => window.__imago.skip(8000));
  await untilTick(() => window.__imago.state().over, null, 30000);
  const r5 = await G(() => { const S = window.__imago.state(), a = document.getElementById('again'), b = document.getElementById('next'); return { end: window.__imago.sim.weekEnd(S), again: a.style.display !== 'none' && a.textContent, next: b.style.display !== 'none' }; });
  ok(r5.end === 'door' && r5.again === 'A new week' && !r5.next, `${tag} the Landlord emptied is a door; at dawn the week is over (${JSON.stringify(r5)})`);
  await shot('n7-week-over');
  await page.click('#again');
  await untilTick(() => { const S = window.__imago.state(); return S.night === 1 && !S.over; }, null, 10000);
  ok(await G(() => { const S = window.__imago.state(); return S.night === 1 && S.stats.throws === 0 && S.shelf.every((x) => !x); }), `${tag} A new week: night one again, an empty shelf`);
}

const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu'], protocolTimeout: 180000, timeout: 120000 });
const sizes = [[390, 844], [360, 640], [412, 915]].filter((s) => (process.env.ONLY_SIZE ? s.join('x') === process.env.ONLY_SIZE : s[0] !== 412)); // 412x915 only when asked for (night five's stills)
try {
  if (process.env.ONLY_N7) for (const [w, h] of sizes) {
    const tag = `${w}x${h} n7`;
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
    const G = (fn, ...a) => page.evaluate(fn, ...a);
    const untilTick = async (pred, arg, max = 60000) => page.waitForFunction(pred, { timeout: max, polling: 'raf' }, arg);
    const shot = async (name) => { const p = `${OUT}/${tag.replace(' ', '-')}-${name}.png`; await page.screenshot({ path: p }); console.log('     shot ' + p); };
    const L = async () => G(() => window.__imago.layout());
    const cellCentreTable = (l, cell) => [(cell % 7 + 0.5) * l.cw, l.tableTop + (Math.trunc(cell / 7) + 0.5) * l.ch];
    await page.goto(BASE + 'NOTES.md', { waitUntil: 'load' });
    await G((s) => { localStorage.clear(); localStorage.setItem('imago.save.v1', s); localStorage.setItem('imago.coach.v1', JSON.stringify({ done: true, card: true, tools: [] })); }, save(newWorld(1, 7)));
    await page.goto(BASE + 'index.html?seed=1&speed=4' + QS, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__imago && window.__imago.state(), { polling: 'raf' });
    if (await G(() => window.__imago.paused())) await G(() => window.__imago.goOn());
    await untilTick(() => window.__imago.state().night === 7 && window.__imago.state().tick >= 5);
    await nightSeven(page, tag, G, untilTick, shot, L, cellCentreTable);
    ok(errors.length === 0, `${tag} no page error ${errors.slice(0, 3).join(' | ')}`);
    { const de = await page.evaluate(() => window.__imagoDrawErrors || []); ok(de.length === 0, `${tag} no drawing error was swallowed ${de.slice(0, 2).join(' | ')}`); }
    await page.close();
  }
  // The week on one branch (4 Dec, ONLY_OLD=1): a save the test page made before night seven (schema 7, mid night six; test/saves/)
  // opens on the page as the same night at the same tick, paused, and plays on exactly as the rules replayed in node do.
  if (process.env.ONLY_OLD) for (const [w, h] of sizes) {
    const tag = `${w}x${h} old save`;
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
    const G = (fn, ...a) => page.evaluate(fn, ...a);
    const untilTick = async (pred, arg, max = 60000) => page.waitForFunction(pred, { timeout: max, polling: 'raf' }, arg);
    const F = JSON.parse(gunzipSync(readFileSync(new URL('./saves/a20aec2c6-night6.json.gz', import.meta.url))).toString());
    await page.goto(BASE + 'NOTES.md', { waitUntil: 'load' });
    await G((s) => { localStorage.clear(); localStorage.setItem('imago.save.v1', s); localStorage.setItem('imago.coach.v1', JSON.stringify({ done: true, card: true, tools: [] })); }, F.save);
    await page.goto(BASE + 'index.html?speed=4' + QS, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__imago && window.__imago.state(), { polling: 'raf' });
    const back = await G(() => ({ s: window.__imago.sim.save(window.__imago.state()), paused: window.__imago.paused(), text: document.getElementById('pause').innerText }));
    const want = save(resume(F.save, 1)), B = load(back.s);
    ok(back.s === want && back.paused && B.night === 6 && B.tick === 2400 && B.thingIds.length === F.things && /Night 6/.test(back.text), `${tag} the test page's old save (schema 7) opens as night six at tick 2400, ${B.thingIds.length} Things, paused ("${back.text.split('\n')[1]}")`);
    await page.screenshot({ path: `${OUT}/${w}x${h}-old-save-night6.png` });
    await G(() => window.__imago.goOn());
    await untilTick((n) => window.__imago.state().tick >= n, 2400 + 300);
    await G(() => window.__imago.pause());
    const after = await G(() => ({ s: window.__imago.sim.save(window.__imago.state()), tick: window.__imago.state().tick, stored: JSON.parse(localStorage.getItem('imago.save.v1') || '{}').schema }));
    const R = resume(F.save, 1); run(R, [], after.tick);
    ok(save(R) === after.s, `${tag} ${after.tick - 2400} ticks played on the page: the same state as the rules in node`);
    ok(after.stored === SCHEMA, `${tag} the page saved it again as schema ${after.stored}`);
    ok(errors.length === 0, `${tag} no page error ${errors.slice(0, 3).join(' | ')}`);
    await page.close();
  }
  if (process.env.ONLY_N6) for (const [w, h] of sizes) {
    const tag = `${w}x${h} n6`;
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
    const G = (fn, ...a) => page.evaluate(fn, ...a);
    const untilTick = async (pred, arg, max = 60000) => page.waitForFunction(pred, { timeout: max, polling: 'raf' }, arg);
    const shot = async (name) => { const p = `${OUT}/${tag.replace(' ', '-')}-${name}.png`; await page.screenshot({ path: p }); console.log('     shot ' + p); };
    const L = async () => G(() => window.__imago.layout());
    const cellCentreTable = (l, cell) => [(cell % 7 + 0.5) * l.cw, l.tableTop + (Math.trunc(cell / 7) + 0.5) * l.ch];
    await page.goto(BASE + 'NOTES.md', { waitUntil: 'load' });
    await G((s) => { localStorage.clear(); localStorage.setItem('imago.save.v1', s); localStorage.setItem('imago.coach.v1', JSON.stringify({ done: true, card: true, tools: [] })); }, save(newWorld(1, 6)));
    await page.goto(BASE + 'index.html?seed=1&speed=4' + QS, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__imago && window.__imago.state(), { polling: 'raf' });
    if (await G(() => window.__imago.paused())) await G(() => window.__imago.goOn());
    await untilTick(() => window.__imago.state().night === 6 && window.__imago.state().tick >= 5);
    await nightSix(page, tag, G, untilTick, shot, L, cellCentreTable);
    ok(errors.length === 0, `${tag} no page error ${errors.slice(0, 3).join(' | ')}`);
    { const de = await page.evaluate(() => window.__imagoDrawErrors || []); ok(de.length === 0, `${tag} no drawing error was swallowed ${de.slice(0, 2).join(' | ')}`); }
    await page.close();
  }
  if (process.env.ONLY_N5) for (const [w, h] of sizes) {
    const tag = `${w}x${h} n5`;
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
    const G = (fn, ...a) => page.evaluate(fn, ...a);
    const untilTick = async (pred, arg, max = 60000) => page.waitForFunction(pred, { timeout: max, polling: 'raf' }, arg);
    const shot = async (name) => { const p = `${OUT}/${tag.replace(' ', '-')}-${name}.png`; await page.screenshot({ path: p }); console.log('     shot ' + p); };
    const L = async () => G(() => window.__imago.layout());
    const cellCentreTable = (l, cell) => [(cell % 7 + 0.5) * l.cw, l.tableTop + (Math.trunc(cell / 7) + 0.5) * l.ch];
    await page.goto(BASE + 'NOTES.md', { waitUntil: 'load' });
    await G((s) => { localStorage.clear(); localStorage.setItem('imago.save.v1', s); localStorage.setItem('imago.coach.v1', JSON.stringify({ done: true, card: true, tools: [] })); }, save(newWorld(1, 5)));
    await page.goto(BASE + 'index.html?seed=1&speed=4' + QS, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__imago && window.__imago.state(), { polling: 'raf' });
    if (await G(() => window.__imago.paused())) await G(() => window.__imago.goOn());
    await untilTick(() => window.__imago.state().night === 5 && window.__imago.state().tick >= 5);
    await nightFive(page, tag, G, untilTick, shot, L, cellCentreTable);
    ok(errors.length === 0, `${tag} no page error ${errors.slice(0, 3).join(' | ')}`);
    { const de = await page.evaluate(() => window.__imagoDrawErrors || []); ok(de.length === 0, `${tag} no drawing error was swallowed ${de.slice(0, 2).join(' | ')}`); }
    await page.close();
  }
  for (const [w, h] of (process.env.ONLY_HOWTO || process.env.ONLY_N5 || process.env.ONLY_N6 || process.env.ONLY_N7 || process.env.ONLY_OLD || PART === '2' ? [] : sizes)) {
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
    ok(await G(() => window.__imago.DEV_LINE === 'In development, 3 Dec'), `${tag} the dev line comes from one constant`);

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

    // ---- M5 part 2: tap to aim. A tap on the sack puts it in hand; the bottom line names it; aim time never runs on a hand alone ----
    l = await L();
    // a command waits for the next tick: let two ticks pass before reading what it did
    const settle2 = async () => { const t = await G(() => window.__imago.state().tick); await untilTick((n) => window.__imago.state().tick >= n, t + 2); };
    const waitReady = async () => { await settle2(); const r = await G(() => window.__imago.state().throwReadyAt); await untilTick((n) => window.__imago.state().tick >= n, r); };
    await waitReady();
    await page.touchscreen.tap(...sackXY(l));
    await page.waitForFunction(() => window.__imago.drag.held === 'sack', { polling: 'raf', timeout: 20000 });
    ok((await G(() => window.__imago.footLine())) === 'A potato: tap a square' && !(await G(() => window.__imago.dragging())), `${tag} a tap on the sack puts it in hand: "${await G(() => window.__imago.footLine())}", the night not slowed`);
    // ---- M5 part 1: the lift. Come from square A to 9 px inside square B (snap memory keeps A), rest, roll 6 px deeper (that
    // alone would pick B) inside 30 ms, lift: the rested square A is the one thrown at ----
    const rowM = 3, A1 = rowM * 7 + 2, B1 = A1 + 1, yM = l.tableTop + (rowM + 0.5) * l.ch;
    await page.touchscreen.touchStart(2.5 * l.cw, yM);
    ok(await G(() => window.__imago.dragging() && window.__imago.drag.way === 'tap'), `${tag} in hand, a touch down on the table aims (aim time runs while the finger is down)`);
    await page.touchscreen.touchMove(3 * l.cw - 10, yM); await page.touchscreen.touchMove(3 * l.cw + 9, yM);
    const foot1 = await G(() => window.__imago.drag.foot.slice());
    await new Promise((r) => setTimeout(r, 260)); // the finger rests (event time, not game time: the lift rule reads the events' own stamps)
    await page.touchscreen.touchMove(3 * l.cw + 12, yM); await page.touchscreen.touchMove(3 * l.cw + 15, yM);
    await page.touchscreen.touchEnd();
    const lift = await G(() => ({ lift: window.__imago.drag.lastLift, cmd: window.__imago.drag.lastCmd, held: window.__imago.drag.held }));
    ok(lift.lift && lift.lift.last === B1 && lift.lift.rested && lift.cmd && lift.cmd.cell === A1, `${tag} the lift: the roll reached square ${B1}, the rested square ${A1} was thrown at (${JSON.stringify(lift)})`);
    ok(foot1.length === 1 && foot1[0] === A1, `${tag} V.drag.foot is the rules' footprint while aiming (${JSON.stringify(foot1)})`);
    ok(lift.held === 'sack', `${tag} after a throw the sack stays in hand`);
    // sliding off the table and lifting throws nothing and keeps it in hand
    await settle2();
    const n0 = await G(() => window.__imago.state().log.tonight.length);
    await page.touchscreen.touchStart(3.5 * l.cw, l.tableTop + 7.5 * l.ch);
    for (let i = 1; i <= 4; i++) await page.touchscreen.touchMove(3.5 * l.cw, l.tableTop + 7.5 * l.ch + i * l.tray * 0.6);
    await page.touchscreen.touchEnd();
    const tq = await G(() => window.__imago.state().tick); await untilTick((n) => window.__imago.state().tick >= n, tq + 2);
    ok((await G(() => window.__imago.state().log.tonight.length)) === n0 && (await G(() => window.__imago.drag.held)) === 'sack', `${tag} slid off the table and lifted: nothing thrown, still in hand`);
    // tap the sack again: its panel, and it is put back; a tap on the panel closes it
    await page.touchscreen.tap(...sackXY(l));
    ok(await G(() => window.__imago.panel() && window.__imago.drag.held === null), `${tag} a second tap on the sack opens its panel and puts it back`);
    await page.touchscreen.tap(l.W / 2, l.toolY + 10);
    ok(!(await G(() => window.__imago.panel())), `${tag} a third tap closes the panel`);
    // put back by itself after 8 s with no touch (wall time: the rule is about the finger, not the night)
    await page.touchscreen.tap(...sackXY(l));
    const t8 = Date.now();
    await page.waitForFunction(() => window.__imago.drag.held === null, { polling: 100, timeout: 20000 });
    const gone = Date.now() - t8;
    ok(gone >= 7500, `${tag} in hand, untouched, it goes back by itself after 8 s (${(gone / 1000).toFixed(1)} s)`);

    // ---- the two views agree for every Thing ----
    const agree = await G(() => {
      const I = window.__imago, S = I.state(), L = I.layout(), P = I.project; let bad = 0, n = 0;
      const chk = (x, z) => { const [wx, wy] = P.windowXY(L, x, z), [tx, ty] = P.tableXY(L, x, z); n++; if (Math.abs(wx - tx) > 1e-6 || Math.abs((L.sy - L.sill / 2 - wy) / L.wch - (ty - (L.sy + L.sill / 2)) / L.ch) > 1e-6) bad++; };
      for (const id of S.thingIds) { const t = S.things[id]; if (t.owner.k === 'world') chk(t.x, t.z); }
      for (const id of S.visitorIds) chk(S.visitors[id].x, S.visitors[id].z);
      return { bad, n };
    });
    ok(agree.n >= 3 && agree.bad === 0, `${tag} window x equals table x and the two depths match row for row (${agree.n} checked)`);

    // ---- M5 part 4: pause. The button left of the speaker stops the night; the sheet; Go on ----
    l = await L();
    const pr = { x: l.W - 72, y: l.footY + (l.H - l.footY) / 2 };
    await page.touchscreen.tap(pr.x, pr.y);
    await page.waitForFunction(() => window.__imago.paused(), { polling: 'raf', timeout: 10000 });
    const tp = await G(() => window.__imago.state().tick);
    await G(() => new Promise((r) => { let n = 0; const f = () => (++n >= 20 ? r() : requestAnimationFrame(f)); f(); }));
    const sheetInfo = await G(() => { const q = (id) => { const b = document.getElementById(id).getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; };
      return { tick: window.__imago.state().tick, shown: getComputedStyle(document.getElementById('pause')).display, text: document.getElementById('pause').innerText, goon: q('goon'), still: q('stillaim'), snd: q('soundsw') }; });
    ok(sheetInfo.tick === tp && sheetInfo.shown === 'flex', `${tag} pause stops the night (tick ${tp} for 20 frames) and shows the sheet`);
    ok([sheetInfo.goon, sheetInfo.still, sheetInfo.snd].every(([w, h]) => w >= 48 && h >= 48), `${tag} Go on and both switches are 48 px or more (${JSON.stringify([sheetInfo.goon, sheetInfo.still, sheetInfo.snd])})`);
    ok(/Paused/.test(sheetInfo.text) && /Night 1, /.test(sheetInfo.text) && /Tonight:\s\d+\sthrows?\s\(\d+\sdragged,\s\d+\stapped\)/.test(sheetInfo.text) && /Picture: flat/.test(sheetInfo.text) && !/error/i.test(sheetInfo.text), `${tag} the sheet: ${sheetInfo.text.replace(/\n+/g, ' | ').slice(0, 220)}`);
    if (!ONLY || ONLY.includes('p')) await shot('m5-pause');
    await page.tap('#stillaim');
    ok(await G(() => JSON.parse(localStorage.getItem('imago.prefs.v1')).stillAim === true), `${tag} "Stop the night while I aim" is remembered`);
    await page.tap('#stillaim');
    // ---- M5 part 5: coming back. The saved string before a reload equals save(state) after it; the night resumes paused ----
    const saved = await G(() => localStorage.getItem('imago.save.v1'));
    await page.goto(BASE + 'index.html?speed=4' + QS, { waitUntil: 'load' }); // the same page without ?new: as if opened again
    await page.waitForFunction(() => window.__imago && window.__imago.state(), { polling: 'raf' });
    const back = await G(() => ({ same: window.__imago.sim.save(window.__imago.state()), paused: window.__imago.paused(), text: document.getElementById('pause').innerText }));
    ok(back.same === saved && back.paused && /Night 1, \d/.test(back.text), `${tag} closed mid-night and opened again: the same night at tick ${load(saved).tick}, paused, "${back.text.split('\n')[1]}"`);
    // twenty seconds of play after the reload (with throws by tap) match the same twenty seconds replayed without one
    const t0 = await G(() => window.__imago.state().tick);
    await page.tap('#goon');
    await page.touchscreen.tap(...sackXY(l));
    const tapLog = [];
    for (const c of [17, 31, 45]) { await waitReady(); const [x, y] = cellCentreTable(l, c); await page.touchscreen.tap(x, y); tapLog.push(await G(() => ({ held: window.__imago.drag.held, cmd: window.__imago.drag.lastCmd, tick: window.__imago.state().tick, ready: window.__imago.state().throwReadyAt }))); }
    await untilTick((n) => window.__imago.state().tick >= n, t0 + 600);
    await G(() => window.__imago.pause());
    const after20 = await G(() => ({ s: window.__imago.sim.save(window.__imago.state()), tick: window.__imago.state().tick }));
    const R = load(saved), cmds = load(after20.s).log.tonight.filter((c) => c.tick >= t0);
    run(R, cmds, after20.tick);
    ok(save(R) === after20.s, `${tag} ${after20.tick - t0} ticks after the reload, ${cmds.length} commands: the same state as without one`);
    ok(cmds.filter((c) => c.k === 'throw').length === 3, `${tag} three taps on squares with the sack in hand, three throws (${JSON.stringify(tapLog)})`);
    // leaving the page pauses by itself
    await G(() => window.__imago.goOn());
    await G(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
    const hid = await G(() => window.__imago.paused());
    await G(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
    ok(hid && (await G(() => getComputedStyle(document.getElementById('pause')).display)) === 'flex', `${tag} hiding the page pauses it; coming back shows the sheet`);
    await page.tap('#goon');

    // ---- mid-night: a guest knocking (a node-made save, loaded by the page) ----
    const S2 = run(newWorld(1), [{ tick: 900, k: 'throw', from: 'sack', cell: 45 }], 2012);
    // leave the game first (it saves on the way out), then plant the save from a quiet page of the same folder
    await page.goto(BASE + 'NOTES.md', { waitUntil: 'load' });
    await G((s) => localStorage.setItem('imago.save.v1', s), save(S2));
    await page.goto(BASE + 'index.html?speed=1' + QS, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__imago && window.__imago.state(), { polling: 'raf' });
    ok(await G(() => window.__imago.state().tick >= 2012 && window.__imago.paused()), `${tag} the page resumes a saved night, paused`);
    await page.tap('#goon');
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
    // tap the shelf slot twice (M5: the first tap puts it in hand, the second opens its panel and puts it back): the inspect panel
    await page.touchscreen.tap(l.cw / 2, l.shelfY + l.tray / 2);
    ok((await G(() => window.__imago.footLine())).endsWith(': tap a square'), `${tag} a tap on a shelf Thing puts it in hand: "${await G(() => window.__imago.footLine())}"`);
    if (!ONLY || ONLY.includes('h')) await shot('m5-held-shelf');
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

    // ---- M4: at dawn "Next night" leads to night two on the same plain; the lamp token drags to a cell ----
    await G(() => window.__imago.skip(8000));
    await untilTick(() => window.__imago.state().over);
    const btns = await G(() => ['again', 'next'].map((id) => { const b = document.getElementById(id).getBoundingClientRect(); return [getComputedStyle(document.getElementById(id)).display, Math.round(b.width), Math.round(b.height), Math.round(b.left)]; }));
    ok(btns[0][0] === 'block' && btns[1][0] === 'block' && btns[1][2] >= 48 && btns[0][1] >= 48 && btns[1][3] > btns[0][3], `${tag} at dawn Next night stands beside Again, 48 px (${JSON.stringify(btns)})`);
    const nb = await G(() => { const r = document.getElementById('next').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    const plain = () => G(() => { const S = window.__imago.state(); return { night: S.night, tick: S.tick, over: S.over, n: S.thingIds.length, shelf: S.shelf.join(','),
      rest: S.thingIds.filter((id) => S.things[id].owner.k === 'world' && S.things[id].mode !== 'walk').map((id) => id + '@' + (S.things[id].fix ? S.things[id].fix.cells.join('+') : S.things[id].cell)).join(' ') }; });
    const p1 = await plain();
    await page.touchscreen.tap(nb[0], nb[1]);
    await untilTick(() => window.__imago.state().night === 2);
    const p2 = await plain();
    ok(p2.night === 2 && !p2.over && p2.tick < 600 && p2.n === p1.n && p2.shelf === p1.shelf, `${tag} Next night leads to night 2 with every Thing and the shelf kept (${p1.n} Things, tick ${p2.tick})`);
    const kept = p1.rest.split(' ').filter((x) => p2.rest.split(' ').indexOf(x) >= 0).length;
    ok(kept >= p1.rest.split(' ').length - 3, `${tag} the plain is intact: ${kept} of ${p1.rest.split(' ').length} resting Things on the same cells a moment later`);
    const lampTo = 30;
    l = await L();
    const [lx, ly] = cellCentreTable(l, lampTo);
    await dragTo([1.5 * l.cw, l.toolY + l.tray / 2], [lx, ly + 56], 12);
    await page.touchscreen.touchEnd();
    await untilTick((c) => window.__imago.state().lamp.cell === c, lampTo, 20000);
    ok(true, `${tag} the lamp token dragged from the tray to cell ${lampTo}`);
    // night two's first Moth Choir, the lamp on it, and a hand of the room above if one is due
    await G(() => window.__imago.skip(1620 - window.__imago.state().tick));
    await G(() => { const I = window.__imago, S = I.state(); const m = S.visitorIds.map((v) => S.visitors[v]).find((v) => v.kind === 'moths' && v.state === 'walk'); if (m) I.cmd({ k: 'lamp', cell: I.sim.cellAt(m.x, m.z - 65536) }); });
    const due = await G(() => { const S = window.__imago.state(); const e = S.sky.find((x) => x.tick - 40 > S.tick + 5); return e ? e.tick - 40 : S.tick + 30; });
    await G((n) => window.__imago.skip(n - window.__imago.state().tick), due);
    const look = await G(() => { const S = window.__imago.state(); return { tick: S.tick, lamp: S.lamp.cell, moths: S.visitorIds.filter((v) => S.visitors[v].kind === 'moths').map((v) => S.visitors[v].solid), hands: S.sky.filter((e) => e.tick - 60 <= S.tick && S.tick <= e.tick).length }; });
    await shot('6-night2-lamp');
    console.log('     night two shot: ' + JSON.stringify(look));

    // ---- M6a: night three; the finger taken in hand by tap, a walker pressed into an Egg, the token's recovery ----
    await G(() => { const I = window.__imago; I.skip(7300); });
    await G(() => document.getElementById('next').click());
    await untilTick(() => window.__imago.state().night === 3 && window.__imago.state().tick >= 5);
    l = await L();
    const fx = 2.5 * l.cw, fy = l.toolY + l.tray / 2;
    await page.touchscreen.touchStart(fx, fy); await page.touchscreen.touchEnd();
    await untilTick(() => window.__imago.drag.heldFrom(window.__imago.state()) === 'finger', null, 10000);
    ok(await G(() => window.__imago.footLine() === 'The finger: tap a square'), `${tag} the finger taken in hand on night three; the bottom line says so`);
    // a walker, set walking on a free square of the plain (a test hook: the page has no other way to make one at will)
    const mk = await G(async () => {
      const I = window.__imago, S = I.state(); I.freeze(true);
      const W = await import('./src/sim/world.js');
      const free = []; for (let c = 15; c < 49; c++) if (!S.occ[c] && S.ter[c].k === 'soil') free.push(c);
      const make = (cell) => { const t = W.newThing(S, 'Walker'); t.owner = { k: 'world' }; t.mode = 'walk'; t.x = (cell % 7) * 65536 + 32768; t.z = Math.trunc(cell / 7) * 65536 + 32768; t.tx = -1; t.tz = -1; return { id: t.id, cell }; };
      return [make(free[0]), make(free[free.length - 1])];
    });
    const [ax, ay] = cellCentreTable(l, mk[0].cell);
    await page.touchscreen.touchStart(ax, ay); await page.touchscreen.touchEnd();
    const t3 = await G(() => { window.__imago.freeze(false); return window.__imago.state().tick; });
    await untilTick((n) => window.__imago.state().tick >= n, t3 + 2, 20000);
    await shot('m6a-press-landing');
    const pr3 = await G((id) => { const S = window.__imago.state(), t = S.things[id]; return { fam: t.fam, mode: t.mode, cell: t.cell, ready: S.finger.readyAt - S.tick, held: window.__imago.drag.heldFrom(S), presses: S.stats.presses, throws: S.stats.throws, draft: S.draft.length }; }, mk[0].id);
    ok(pr3.fam === 'Egg' && pr3.mode === 'rest' && pr3.cell === mk[0].cell, `${tag} a walker pressed by touch folds into an Egg on its square (${JSON.stringify(pr3)})`);
    ok(pr3.held === 'finger' && pr3.ready > 0 && pr3.ready <= 60 && pr3.draft === 0, `${tag} the finger stays in hand and is recovering (${pr3.ready} ticks left); not a throw`);
    // during the recovery a press is refused (the token shakes); after it, the other walker folds
    await G(() => window.__imago.freeze(true));
    const [bx, by] = cellCentreTable(l, await G((id) => { const S = window.__imago.state(), t = S.things[id]; return window.__imago.sim.cellAt(t.x, t.z); }, mk[1].id));
    await page.touchscreen.touchStart(bx, by); await page.touchscreen.touchEnd();
    const refused = await G((id) => { const I = window.__imago; I.freeze(false); return I.state().things[id].fam; }, mk[1].id);
    const t4 = await G(() => window.__imago.state().tick);
    await untilTick((n) => window.__imago.state().tick >= n, t4 + 3, 20000);
    ok(refused === 'Walker' && await G((id) => window.__imago.state().things[id].fam === 'Walker', mk[1].id), `${tag} a press during the recovery is refused`);
    await untilTick(() => { const S = window.__imago.state(); return S.tick >= S.finger.readyAt; }, null, 20000);
    await G(() => window.__imago.freeze(true));
    const c2 = await G((id) => { const S = window.__imago.state(), t = S.things[id]; return t.mode === 'walk' ? window.__imago.sim.cellAt(t.x, t.z) : t.cell; }, mk[1].id);
    const [b2x, b2y] = cellCentreTable(l, c2);
    await page.touchscreen.touchStart(b2x, b2y); await page.touchscreen.touchEnd();
    await G(() => window.__imago.freeze(false));
    const t5 = await G(() => window.__imago.state().tick);
    await untilTick((n) => window.__imago.state().tick >= n, t5 + 2, 20000);
    ok(await G((id) => window.__imago.state().things[id].fam === 'Egg', mk[1].id), `${tag} after the recovery the next press folds the other walker`);

    // ---- M6b: night four; the glass taken in hand by tap, a pour on a walker (a Trouser Fish), the token refilling ----
    await G(() => { const I = window.__imago; I.skip(7300); });
    await G(() => document.getElementById('next').click());
    await untilTick(() => window.__imago.state().night === 4 && window.__imago.state().tick >= 5);
    l = await L();
    await page.touchscreen.touchStart(3.5 * l.cw, l.toolY + l.tray / 2); await page.touchscreen.touchEnd();
    await untilTick(() => window.__imago.drag.heldFrom(window.__imago.state()) === 'glass', null, 10000);
    ok(await G(() => window.__imago.footLine() === 'The glass: tap a square'), `${tag} the glass taken in hand on night four; the bottom line says so`);
    await shot('m6b-glass-in-hand');
    const wk = await G(async () => {
      const I = window.__imago, S = I.state(); I.freeze(true);
      const W = await import('./src/sim/world.js');
      let cell = -1; for (let c = 22; c < 49 && cell < 0; c++) if (!S.occ[c] && S.ter[c].k === 'soil' && !S.occ[c - 7]) cell = c;
      const t = W.newThing(S, 'Walker'); t.owner = { k: 'world' }; t.mode = 'walk'; t.x = (cell % 7) * 65536 + 32768; t.z = Math.trunc(cell / 7) * 65536 + 32768; t.tx = -1; t.tz = -1;
      return { id: t.id, cell };
    });
    const [gx, gy] = cellCentreTable(l, wk.cell);
    await page.touchscreen.touchStart(gx, gy); await page.touchscreen.touchEnd();
    const t6 = await G(() => { window.__imago.freeze(false); return window.__imago.state().tick; });
    await untilTick((n) => window.__imago.state().tick >= n, t6 + 3, 20000);
    await shot('m6b-rain');
    const po = await G((id) => { const S = window.__imago.state(), t = S.things[id]; return { fam: t.fam, variant: t.variant, rains: S.rains.length, held: window.__imago.drag.heldFrom(S), left: S.glass.readyAt - S.tick, pours: S.stats.pours, throws: S.stats.throws, draft: S.draft.length }; }, wk.id);
    ok(po.fam === 'Fish' && po.variant === 'Trouser Fish', `${tag} a walker rained on by touch becomes a Trouser Fish (${JSON.stringify(po)})`);
    ok(po.rains === 1 && po.pours === 1 && po.held === null && po.draft === 0, `${tag} a pour rains, the glass is put back after it; not a throw`);
    ok(po.left > 0 && po.left <= 240, `${tag} the glass is refilling (${po.left} ticks left)`);
    const lv = await G(() => { const S = window.__imago.state(); return 1 - (S.glass.readyAt - S.tick) / 240; });
    await untilTick(() => { const S = window.__imago.state(); return S.tick >= S.glass.readyAt; }, null, 30000);
    ok(lv < 0.5 && await G(() => window.__imago.sim.check(window.__imago.state(), { k: 'pour', cell: 30 })), `${tag} the token refills: water at ${lv.toFixed(2)} after the pour, full and ready again 240 ticks later`);

    // ---- Night five ----
    await G(() => { const I = window.__imago; I.skip(7300); });
    await G(() => document.getElementById('next').click());
    await untilTick(() => window.__imago.state().night === 5 && window.__imago.state().tick >= 5);
    // ---- Night five: the breath by tap (a drag across the table sets the way), a Rolling Spud into The Weather, a save and return
    //      in the middle, then the breath by drag from its token (the line previewed while aiming) ----
    await nightFive(page, tag, G, untilTick, shot, L, cellCentreTable);

    ok(errors.length === 0, `${tag} no page error ${errors.slice(0, 3).join(' | ')}`);
    ok(outside.length === 0, `${tag} no request outside the game's folder ${outside.slice(0, 3).join(' ')}`);
    { const de = await page.evaluate(() => window.__imagoDrawErrors || []); ok(de.length === 0, `${tag} no drawing error was swallowed ${de.slice(0, 2).join(' | ')}`); }
    await page.close();
  }
  // ---- How to play (3 Dec): the card on a first visit, the coach line through a scripted first night, the new tool at dusk ----
  const HOWTO = process.env.HOWTO_SHOTS || '/home/codespace/lw-drafts/imago/howto';
  for (const [w, h] of (process.env.ONLY_N5 || process.env.ONLY_N6 || process.env.ONLY_N7 || process.env.ONLY_OLD || PART === '1' ? [] : sizes)) {
    const tag = `${w}x${h} how to play:`;
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error' && !/NOTES\.md$/.test(page.url())) errors.push(m.text()); });
    const G = (fn, ...a) => page.evaluate(fn, ...a);
    const shot = async (name) => { const p = `${HOWTO}/${w}x${h}-${name}.png`; await page.screenshot({ path: p }); console.log('     shot ' + p); };
    const frames = (n) => G((n) => new Promise((res) => { const f0 = window.__imago.stats.frames; const f = () => (window.__imago.stats.frames >= f0 + n ? res() : requestAnimationFrame(f)); f(); }), n);
    // a first visit: nothing in storage, no ?new
    await page.goto(BASE + 'NOTES.md', { waitUntil: 'load' });
    await G(() => localStorage.clear());
    await page.goto(BASE + 'index.html?seed=1&speed=4' + QS, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__imago && window.__imago.stats.frames > 3, { polling: 'raf', timeout: 60000 });
    await frames(30);
    const c0 = await G(() => ({ open: window.__imago.howto(), tick: window.__imago.state().tick, text: document.getElementById('howto').innerText, b: document.getElementById('howtostart').getBoundingClientRect().height }));
    ok(c0.open && c0.tick === 0, `${tag} a first visit opens the card, the night does not tick under it (tick ${c0.tick} after 30 frames)`);
    ok(/Throw a potato at a visitor/.test(c0.text) && /Nothing is ever lost/.test(c0.text) && /Each night brings one new thing/.test(c0.text) && c0.b >= 48, `${tag} four panels, the small line, Start ${c0.b} px tall`);
    await frames(20); // the pictures drawn
    await shot('card');
    await page.tap('#howtostart');
    await page.waitForFunction(() => window.__imago.state().tick > 20, { polling: 'raf', timeout: 30000 });
    ok(!(await G(() => window.__imago.howto())) && (await G(() => JSON.parse(localStorage.getItem('imago.coach.v1')).card === true)), `${tag} Start begins the night and is remembered`);
    // opened again: the card does not come back (the night comes back paused)
    await G(() => window.__imago.pause());
    await page.goto(BASE + 'index.html?seed=1&speed=4' + QS, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__imago && window.__imago.stats.frames > 10, { polling: 'raf', timeout: 60000 });
    ok(!(await G(() => window.__imago.howto())), `${tag} the card does not show again on the next visit`);
    // the pause sheet's row opens it over a paused night and Back returns to the sheet
    if (!(await G(() => window.__imago.paused()))) await G(() => window.__imago.pause());
    const tp = await G(() => window.__imago.state().tick), rowH = await G(() => document.getElementById('howtorow').getBoundingClientRect().height);
    await page.tap('#howtorow');
    await frames(20);
    const r1 = await G((rowH) => ({ open: window.__imago.howto(), sheet: getComputedStyle(document.getElementById('pause')).display, tick: window.__imago.state().tick, label: document.getElementById('howtostart').textContent, row: rowH }), rowH);
    ok(r1.open && r1.sheet === 'none' && r1.tick === tp && r1.row >= 48, `${tag} the pause sheet's "How to play" row (${r1.row} px) opens the card, the night still (${JSON.stringify(r1)})`);
    await page.tap('#howtostart');
    await frames(3);
    const r2 = await G(() => ({ open: window.__imago.howto(), sheet: getComputedStyle(document.getElementById('pause')).display, paused: window.__imago.paused(), tick: window.__imago.state().tick }));
    ok(!r2.open && r2.sheet === 'flex' && r2.paused && r2.tick === tp, `${tag} "${r1.label}" returns to the pause sheet, still paused`);
    await page.tap('#goon');

    // the coach through a scripted first night (seed 1; the throw at 900 onto square 45 lays, a guest knocks by 2012)
    await page.goto(BASE + 'index.html?new&seed=1&speed=1' + QS, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__imago && window.__imago.stats.frames > 3, { polling: 'raf', timeout: 60000 });
    await G(() => window.__imago.freeze(true));
    const seen = [], boxes = [], bad = [];
    const look = async (name) => {
      await frames(2);
      const c = await G(() => { const I = window.__imago, c = I.coach(), r = I.layout(), p = r ? I.state().over ? null : { x: r.W - 96 } : null; return Object.assign(c, { pauseX: p ? p.x : r.W }); });
      if (c.text && (!seen.length || seen[seen.length - 1].text !== c.text)) {
        seen.push({ step: c.step, text: c.text });
        if (name) await shot('coach-' + name);
      }
      if (c.box) { boxes.push(c.box); if (c.box.textW > c.box.pill[2] - 20 + 0.5 || c.box.lines.length > 2 || c.box.pill[0] + c.box.pill[2] > c.pauseX || c.box.pill[1] < c.box.strip[0] - 0.5 || c.box.pill[1] + c.box.pill[3] > c.box.strip[1] + 0.5) bad.push(c.box); }
      return c;
    };
    const skip = (n) => G((n) => window.__imago.skip(n), n);
    let c = await look('1');
    ok(c.text === 'Drag the sack onto the board to throw a potato.' && c.step === 1, `${tag} coach step 1: "${c.text}"`);
    await skip(900 - await G(() => window.__imago.state().tick));
    ok(await G(() => window.__imago.cmd({ k: 'throw', from: 'sack', cell: 45 })), `${tag} the first throw (sack onto 45 at tick 900)`);
    await skip(1);
    c = await look('2');
    ok(c.step === 2 && (c.text === 'Hit the tall visitor. It drops what it carries.' || c.text === 'Someone is coming. Throw at them when they step on.'), `${tag} coach step 2: "${c.text}"`);
    let guard = 0;
    while (guard++ < 600) {
      const s = await G(() => { const S = window.__imago.state(); return { over: S.over, tick: S.tick, ready: S.tick >= S.throwReadyAt, slot: S.shelf.findIndex((x) => x) }; });
      if (s.over) break;
      c = await look(String((await G(() => window.__imago.coach().step))));
      if (c.done) break;
      if (c.step === 4 && c.text) await G(() => window.__imago.cmd({ k: 'latch', open: true }));
      if (c.step === 5 && s.slot >= 0 && s.ready) await G((slot) => window.__imago.cmd({ k: 'throw', from: slot, cell: 24 }), s.slot);
      await skip(c.step === 6 ? 20 : 10);
    }
    c = await look();
    const order = seen.map((x) => x.step).join(',');
    ok(order === '1,2,3,4,5,6' || order === '1,2,2,3,4,5,6', `${tag} the coach reads its steps in order (${order}): ${seen.map((x) => '"' + x.text + '"').join(' ')}`);
    ok(c.done && c.text === '' && (await G(() => JSON.parse(localStorage.getItem('imago.coach.v1')).done === true)), `${tag} eight seconds after the first throw from the shelf the coach is over, remembered`);
    await G(() => window.__imago.pause());
    await page.goto(BASE + 'index.html?new&seed=2&speed=1' + QS, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__imago && window.__imago.stats.frames > 3, { polling: 'raf', timeout: 60000 });
    c = await look();
    ok(c.done && c.text === '' && (await G(() => window.__imago.footLine())).startsWith('In development'), `${tag} after a reload, a new night one has no coach line, the dev line is back`);
    // nights two to four: the new tool, once, for fifteen seconds
    await G(() => window.__imago.freeze(true));
    for (const n of [2, 3, 4]) {
      await skip(8000);
      await frames(2);
      await page.tap('#next');
      await frames(2);
      ok(await G((n) => window.__imago.state().night === n, n), `${tag} Next night: night ${n}`);
      c = await look(n === 2 ? 'night2' : 'night' + n);
      const want = await G((n) => window.__imago.COACH_TOOL[n], n);
      ok(c.text === want && c.box, `${tag} night ${n} at dusk: "${c.text}"`);
      await skip(460);
      c = await look();
      ok(c.text === '', `${tag} night ${n}: the line is gone after fifteen seconds`);
    }
    ok(bad.length === 0 && boxes.length >= 8, `${tag} no coach text wider than its pill, at most two lines, inside the strip and clear of pause (${boxes.length} looked at; ${JSON.stringify(bad.slice(0, 2))})`);
    ok(errors.length === 0, `${tag} no page error ${errors.slice(0, 3).join(' | ')}`);
    { const de = await page.evaluate(() => window.__imagoDrawErrors || []); ok(de.length === 0, `${tag} no drawing error was swallowed ${de.slice(0, 2).join(' | ')}`); }
    await page.close();
  }
  // ---- a private page in a sandboxed frame: storage throws. A whole night must still play, and Again starts night one ----
  for (const [w, h, how] of (process.env.ONLY_HOWTO || process.env.ONLY_N5 || process.env.ONLY_N6 || process.env.ONLY_N7 || process.env.ONLY_OLD || PART === '1' ? [] : [[390, 844, 'setItem'], [360, 640, 'getter']])) {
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
