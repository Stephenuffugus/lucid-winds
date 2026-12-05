// Step 1: flights landing, footprints, laying, bouncing, the roof.
import { COLS, ROWS, colOf, rowOf, cellOf, cellAt, DOOR_CELL } from './fixed.js';
import { LEAVES, LAY_COOLDOWN, VISITORS, BENT_EVERY, MAX_THINGS, TWIN_ANSWER, TWIN_REACH, REACH_TELL, NO_HEAVY_EARLY, ECHO_MELT } from './rules.js';
import { ev, capFull } from './world.js';
import { findCell, restAt, placeOrParcel, rowBehind, arrive, duskParcel } from './place.js';
import { release } from './containers.js';
import { bendLamp, litMap } from './light.js';
import { echoFootprint } from './echo.js';
import { breathMap, bendGlass } from './water.js';
import { bendBreath } from './wind.js';
import { bendClock } from './clock.js';
import { bendSack, wellAt, intoWell } from './eaters.js';
import { formKey, landlordBehind } from './landlord.js';

export function footprint(gen, cell) {
  const c0 = colOf(cell), r0 = rowOf(cell), out = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (gen <= 2 && (dr || dc)) continue;
    if (gen <= 5 && dr && dc) continue;
    const r = r0 + dr, c = c0 + dc;
    if (r >= 0 && r < ROWS && c >= 0 && c < COLS) out.push(cellOf(c, r));
  }
  return out.sort((a, b) => a - b);
}
export function visitorCells(v) {
  const w = (VISITORS[v.type] && VISITORS[v.type].width) || 1;
  const c = cellAt(v.x, v.z), out = [c];
  if (w >= COLS) { const r = rowOf(c), row = []; for (let k = 0; k < COLS; k++) row.push(cellOf(k, r)); return row; } // the Landlord: its whole row
  if (w >= 3) { if (colOf(c) > 0) out.push(c - 1); if (colOf(c) < COLS - 1) out.push(c + 1); }
  return out;
}

export function lay(S, v, striker, intended) {
  if (S.tick < v.layAt || !v.stack.length) return 0;
  // night seven: the Landlord feels each form once; a form it has felt bounces off (no lay, no cooldown spent)
  if (v.kind === 'landlord' && v.struck.indexOf(formKey(striker)) >= 0) { v.bounce = { at: S.tick, col: colOf(intended), form: formKey(striker) }; ev(S, { t: 'seen', visitor: v.id, id: striker.id, form: formKey(striker), col: colOf(intended) }); return 0; }
  const n = striker.traits.indexOf('Heavy') >= 0 ? 2 : 1;
  const sharp = striker.traits.indexOf('Sharp') >= 0;
  // lever F: on nights one and two a potato's lay is born with no trait (else the striker's family's leave: a potato's is Heavy)
  const leave = NO_HEAVY_EARLY && S.night <= 2 && striker.fam === 'Tuber' ? [] : [LEAVES[striker.fam]];
  let laid = 0;
  // the Twins: hit within TWIN_ANSWER ticks of its twin's hit, a twin lays from its own stack and lets its captive go where it stands
  const tw = v.kind === 'twins' ? S.visitors[v.twin] : null;
  const answering = !!tw && tw.hitAt >= 0 && S.tick - tw.hitAt <= TWIN_ANSWER;
  let held = 0;
  if (answering && v.captive) { held = v.captive; v.stack.splice(v.stack.indexOf(held), 1); v.captive = 0; }
  for (let i = 0; i < n && v.stack.length; i++) {
    const full = capFull(S);
    const cell = full ? -1 : findCell(S, intended);
    if (cell < 0 && !full) break; // no room: it stays inside, nothing is lost
    // a twin's captive comes out first, as it was (it is let go, not laid: it keeps its traits)
    const cap = v.captive && v.stack.indexOf(v.captive) >= 0 ? v.captive : 0;
    const id = cap ? v.stack.splice(v.stack.indexOf(cap), 1)[0] : sharp ? v.stack.pop() : v.stack.shift();
    if (cap) v.captive = 0;
    const t = S.things[id];
    if (!cap) t.traits = leave.slice();
    if (full) duskParcel(S, t, intended, 'full'); // past 64 Things: it waits as a parcel until dusk (handoff 4.10)
    else restAt(S, t, cell, true);
    laid++;
    S.stats.lays++;
    ev(S, { t: 'lay', visitor: v.id, thing: id, cell, by: striker.id });
  }
  if (held) {
    const cell = arrive(S, S.things[held], cellAt(v.x, v.z));
    ev(S, { t: 'letGo', visitor: v.id, id: held, cell });
  }
  if (laid || held) { v.layAt = S.tick + LAY_COOLDOWN; v.size = v.stack.length; }
  if (laid && v.kind === 'landlord') { v.struck.push(formKey(striker)); ev(S, { t: 'felt', visitor: v.id, form: formKey(striker), n: v.struck.length }); }
  if (tw && (laid || held)) { v.hitAt = S.tick; if (!answering) reachFor(S, tw); }
  if (!v.stack.length) {
    if (v.state === 'sit') {
      v.state = 'gone';
      const sat = S.tools[v.want].sat;
      sat.splice(sat.indexOf(v.id), 1);
      S.stats.evicted++;
      ev(S, { t: 'evicted', visitor: v.id });
      if (v.want === 'shelf') bendShelf(S);
      if (v.want === 'lamp') bendLamp(S);
      if (v.want === 'latch') bendLatch(S);
      if (v.want === 'glass') bendGlass(S); // M6b
      if (v.want === 'breath') bendBreath(S); // night five
      if (v.want === 'clock') bendClock(S); // night six
      if (v.want === 'sack') bendSack(S); // night six
    } else {
      v.state = 'husk';
      ev(S, { t: 'husk', visitor: v.id });
    }
    S.stats.emptied++;
  }
  return laid;
}

// The Twins (M6a, handoff 6). A twin that lays (and is not answering, see lay()): its twin reaches for the nearest resting Thing
// within TWIN_REACH cells and holds it. The rule fires now; `reachUntil` keeps the reach on screen REACH_TELL ticks first.
function reachFor(S, w) {
  if ((w.state !== 'walk' && w.state !== 'sit') || w.captive) return;
  reach(S, w);
}
export function reach(S, w) {
  const wc = cellAt(w.x, w.z), c0 = colOf(wc), r0 = rowOf(wc);
  let best = null, bd = 0;
  const hid = breathMap(S); // M6b: Potato's Breath hides what rests under its cloud
  for (const id of S.thingIds) {
    const t = S.things[id];
    if (t.owner.k !== 'world' || t.mode !== 'rest' || t.fix || hid[t.cell]) continue;
    const d = Math.max(Math.abs(colOf(t.cell) - c0), Math.abs(rowOf(t.cell) - r0));
    if (d > TWIN_REACH) continue;
    if (!best || d < bd) { best = t; bd = d; } // ties: the lower id (thingIds ascend)
  }
  if (!best) { ev(S, { t: 'reachNone', visitor: w.id }); return; }
  const from = best.cell;
  S.occ[from] = 0;
  best.owner = { k: 'in', at: w.id };
  best.mode = 'wait'; best.cell = -1; best.tx = -1; best.tz = -1; best.parked = false; best.follow = null;
  w.stack.unshift(best.id); w.captive = best.id; w.size = w.stack.length;
  w.reachUntil = S.tick + REACH_TELL; w.reachFrom = from;
  ev(S, { t: 'reach', visitor: w.id, id: best.id, cell: from, done: w.reachUntil });
}
// A sat-on window latch comes back Bent (handoff 7): a revolving flap, one guest every 4 s while open, by itself (home.js).
export function bendLatch(S) {
  if (S.tools.latch.bent) return;
  S.tools.latch.bent = true;
  ev(S, { t: 'bent', tool: 'latch' });
}

// After its impact a thrown Thing or an echo rests by the placement rule; if the plain is already at the cap (64 others active)
// it waits as a dusk parcel instead (2 Dec ruling: a throw is never refused and an echo always falls; only the resting waits).
function settle(S, t, intended) {
  if (capFull(S, 1)) { duskParcel(S, t, intended, 'full'); return -1; }
  return placeOrParcel(S, t, intended, true);
}
export function landFlights(S) {
  if (!S.flights.length) return;
  const now = S.flights.filter((f) => f.land === S.tick).sort((a, b) => a.id - b.id);
  if (!now.length) return;
  S.flights = S.flights.filter((f) => f.land !== S.tick);
  for (const f of now) {
    const t = S.things[f.id];
    if (f.roof) {
      const sitters = [];
      for (const tool of Object.keys(S.tools)) for (const vid of S.tools[tool].sat) sitters.push(vid);
      sitters.sort((a, b) => a - b);
      for (const vid of sitters) { S.stats.hits++; lay(S, S.visitors[vid], t, DOOR_CELL); }
      if (ECHO_MELT && f.echo && sitters.length) t.picked = 1; // lever A
      const at = settle(S, t, DOOR_CELL);
      ev(S, { t: 'land', id: t.id, cell: at, roof: true, hits: sitters, echo: !!f.echo });
      release(S, t, DOOR_CELL, 'impact');
      continue;
    }
    const fp = f.echo ? echoFootprint(f.cell) : footprint(t.gen, f.cell);
    const hits = [];
    const lit = litMap(S);
    for (const vid of S.visitorIds) {
      const v = S.visitors[vid];
      if (v.state !== 'walk') continue;
      if (v.kind === 'moths' && !lit[cellAt(v.x, v.z)]) { ev(S, { t: 'through', visitor: v.id, id: t.id }); continue; } // dark: a throw passes through
      if (visitorCells(v).some((c) => fp.indexOf(c) >= 0)) hits.push(vid);
    }
    if (ECHO_MELT && f.echo && hits.length) t.picked = 1; // lever A: a visitor picked it up (levers.js)
    for (const vid of hits) { S.stats.hits++; const v = S.visitors[vid]; lay(S, v, t, v.kind === 'landlord' ? landlordBehind(v, f.cell) : rowBehind(cellAt(v.x, v.z))); }
    const well = wellAt(S, f.cell); // night six: an Appetite's husk: it drops in (a passenger is let out beside it first)
    if (well) { release(S, t, f.cell, 'impact'); intoWell(S, t, well); ev(S, { t: 'land', id: t.id, cell: -1, target: f.cell, hits, echo: !!f.echo, well: well.id }); continue; }
    const at = settle(S, t, hits.length ? rowBehind(f.cell) : f.cell);
    ev(S, { t: 'land', id: t.id, cell: at, target: f.cell, hits, echo: !!f.echo });
    release(S, t, at >= 0 ? at : f.cell, 'impact');
  }
}

// A sat-on shelf comes back Bent (handoff 7): an eighth slot, and a fixed visible cycle: every BENT_EVERY ticks the contents of
// slot i and slot i+1 (round the eight) trade places, i advancing by one. `S.tools.shelf.cycle` says the next move and when.
export function bendShelf(S) {
  const sh = S.tools.shelf;
  if (sh.bent) return;
  sh.bent = true;
  S.shelf.push(0);
  sh.cycle = { i: 0, at: S.tick + BENT_EVERY };
  ev(S, { t: 'bent', tool: 'shelf', slots: S.shelf.length, next: sh.cycle.at });
}
export function bentStep(S) {
  const cy = S.tools.shelf.cycle;
  if (!cy || S.tick < cy.at) return;
  const n = S.shelf.length, a = cy.i, b = (cy.i + 1) % n;
  const ia = S.shelf[a], ib = S.shelf[b];
  S.shelf[a] = ib; S.shelf[b] = ia;
  if (ib) S.things[ib].owner = { k: 'shelf', at: a };
  if (ia) S.things[ia].owner = { k: 'shelf', at: b };
  ev(S, { t: 'swap', a, b });
  cy.i = b; cy.at = S.tick + BENT_EVERY;
}
