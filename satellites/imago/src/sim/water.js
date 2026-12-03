// Water (M6b): the Glass, its rain, wet ground, the Water contact (handoff 4.4) and what the six Water forms do on the plain.
// One question, wetMap(S), that everything asks: a cell is wet while rain falls on it, while The Tide covers it, and for good under
// a pond (the Tide's husk). Wet is terrain: a Thing stands on it; it slows nobody in week one.
import { COLS, ROWS, CELLS, colOf, rowOf, cellOf, cellAt, cx, cz } from './fixed.js';
import { RAIN, REFILL, SMELL, SMELL_TELL, SMELL_NEAR, CORAL_LAY, DRIFT, COAT_EVERY, MAX_THINGS } from './rules.js';
import { become, onSalt } from './contacts.js';
import { ev, newThing, activeCount } from './world.js';
import { findCell, restAt, arrive, rowBehind } from './place.js';
import { lay, visitorCells } from './impact.js';
import { isContainer, release } from './containers.js';

// the cells a pour rains on: the 3x3 round the cell, clipped at the edges; a Bent glass only drips, on the one cell
export function rainCells(cell, bent) {
  if (bent) return [cell];
  const c0 = colOf(cell), r0 = rowOf(cell), out = [];
  for (let r = r0 - 1; r <= r0 + 1; r++) for (let c = c0 - 1; c <= c0 + 1; c++) if (c >= 0 && c < COLS && r >= 0 && r < ROWS) out.push(cellOf(c, r));
  return out.sort((a, b) => a - b);
}
// full: a Bent glass never empties
export const glassFull = (S) => S.glass.bent || S.tick >= S.glass.readyAt;
// {k:"pour", cell}: rain for RAIN ticks on the cells; the glass is full again REFILL ticks after the pour. Not a throw.
export function pour(S, cell) {
  const G = S.glass;
  const r = { cell, cells: rainCells(cell, G.bent), at: S.tick, until: S.tick + RAIN, fish: G.drunk || 0 };
  G.drunk = 0;
  S.rains.push(r);
  G.readyAt = G.bent ? S.tick : S.tick + REFILL;
  G.cell = cell; G.at = S.tick;
  S.stats.pours = (S.stats.pours || 0) + 1;
  ev(S, { t: 'pour', cell, cells: r.cells.slice(), until: r.until, ready: G.readyAt, fish: r.fish });
}
export function bendGlass(S) {
  if (S.glass.bent) return;
  S.glass.bent = true;
  ev(S, { t: 'bent', tool: 'glass' });
}
// 56 cells, 1 where the ground is wet: rain falling now, cells a walking Tide covers, the middle cell of every pond
export function wetMap(S) {
  const m = new Array(CELLS).fill(0);
  for (const r of S.rains) if (S.tick >= r.at && S.tick < r.until) for (const c of r.cells) m[c] = 1;
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.kind !== 'tide') continue;
    if (v.state === 'walk') for (const c of visitorCells(v)) m[c] = 1;
    else if (v.state === 'husk') m[cellAt(v.x, v.z)] = 1;
  }
  return m;
}
export const wetAt = (S, cell) => cell >= 0 && cell < CELLS && wetMap(S)[cell] === 1;
const cellOfThing = (t) => (t.mode === 'rest' ? t.cell : cellAt(t.x, t.z));

// Step 4, water: a Thing on the plain (resting or walking, not a fixture, not on Salt) in a wet cell touches Water once per
// exposure. Leaving wet ground clears the latch; becoming does not. A fresh pour is always a new contact, even for a Thing that
// was already wet. A Thing that already changed this tick waits (its latch stays open, so it fires next tick).
export function waterStep(S) {
  if (!S.rains.length && !S.visitorIds.some((id) => S.visitors[id].kind === 'tide')) { for (const id of S.thingIds) S.things[id].latch.water = false; return; }
  const m = wetMap(S);
  const fresh = new Array(CELLS).fill(0);
  for (const r of S.rains) if (r.at === S.tick) for (const c of r.cells) fresh[c] = 1;
  for (const id of S.thingIds) {
    const t = S.things[id];
    if (t.owner.k !== 'world' || t.fix || (t.mode !== 'rest' && t.mode !== 'walk')) continue;
    if (onSalt(S, t)) continue; // nothing on Salt changes
    const cell = cellOfThing(t);
    if (!m[cell]) { t.latch.water = false; continue; }
    if (fresh[cell] && t.pourAt !== S.tick) { t.latch.water = false; t.pourAt = S.tick; }
    if (t.latch.water || t.changedAt === S.tick) continue;
    t.latch.water = true;
    become(S, t, 'Water');
  }
}

// Fish + Water: Fish in a Coat. The Fish keeps its id and puts on the coat; two NEW Fish wait inside it (owner {k:"coat"}),
// each spending one from the root's brood budget. All three carry the mark `coated`: a cohort that has done this never does it again.
export function coat(S, t, n) {
  if (t.coated) return false;
  t.coated = true;
  const kids = [];
  for (let i = 0; i < n; i++) {
    if (S.brood[t.root] <= 0) { ev(S, { t: 'brood', id: t.id }); break; }
    S.brood[t.root]--;
    const k = newThing(S, 'Fish', { root: t.root, parents: [t.id], owner: { k: 'coat', at: t.id } });
    k.lineage = [['Fish', 'Fish in a Coat']]; k.coated = true;
    t.coatFish.push(k.id); kids.push(k.id);
  }
  t.coatAt = S.tick + COAT_EVERY;
  ev(S, { t: 'coat', id: t.id, kids });
  return true;
}
// a coat that stopped being one (it aged into Bones) lets everyone inside out at once
function uncoatAll(S, t) {
  while (t.coatFish.length) {
    const k = S.things[t.coatFish.shift()];
    const cell = arrive(S, k, cellOfThing(t) >= 0 ? cellOfThing(t) : 0);
    ev(S, { t: 'uncoat', id: t.id, fish: k.id, cell });
  }
}
// dawn: what a Lifeboat or a coat holds is let out after the Time step (night.js)
export function waterDawn(S) {
  for (const id of S.thingIds) { const t = S.things[id]; if (t.coatFish.length && t.owner.k === 'world' && t.variant !== 'Fish in a Coat') uncoatAll(S, t); }
}
// A Lifeboat Egg's Time step sets its passenger down beside it first (contacts.ageStep, night.dawn)
export function ashore(S, t) {
  if (t.variant !== 'Lifeboat Egg' || !t.pay.length || t.owner.k !== 'world') return;
  release(S, t, cellOfThing(t), 'ashore');
}

// Steps after the movers: the rain ending (a drunk glass leaves its Fish), Lifeboats picking up and drifting, coats unpacking.
export function boatStep(S) {
  if (S.rains.length) {
    const keep = [];
    for (const r of S.rains) {
      if (S.tick + 1 < r.until) { keep.push(r); continue; }
      // the rain has fallen; the souvenir of a Fish guest that drank the glass: one new Fish on the middle cell
      if (r.fish) { const f = newThing(S, 'Fish'); f.lineage = [['Fish', 'from the glass']]; const cell = arrive(S, f, r.cell); ev(S, { t: 'glassFish', id: f.id, by: r.fish, cell }); }
      ev(S, { t: 'rainEnd', cell: r.cell });
    }
    S.rains = keep;
  }
  let m = null;
  for (const id of S.thingIds) {
    const t = S.things[id];
    if (t.owner.k !== 'world') continue;
    if (t.variant === 'Lifeboat Egg' && t.mode === 'rest' && !t.fix) {
      if (!m) m = wetMap(S);
      if (!m[t.cell]) { t.driftAt = 0; continue; } // on dry ground it rests; its passenger comes out at its Time step
      if (!t.pay.length) boatPickup(S, t);
      if (!t.driftAt) { t.driftAt = S.tick + DRIFT; continue; }
      if (S.tick < t.driftAt) continue;
      t.driftAt = S.tick + DRIFT;
      // night five: it follows the last gust that crossed it (t.sail, wind.js), else it drifts toward the sill; at the edge it stays
      const dc = t.sail === 2 ? -1 : t.sail === 3 ? 1 : 0, dr = t.sail === 1 ? 1 : t.sail >= 2 ? 0 : -1;
      const nc = colOf(t.cell) + dc, nr = rowOf(t.cell) + dr;
      if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
      const to = cellOf(nc, nr);
      if (S.occ[to] !== 0) continue; // something rests in front: it waits for the next drift
      const from = t.cell;
      S.occ[from] = 0;
      restAt(S, t, to, false); // a drift is not a new rest
      ev(S, { t: 'drift', id: t.id, from, to });
      continue;
    }
    if ((t.coatFish.length || t.variant === 'Fish in a Coat') && (t.mode === 'rest' || t.mode === 'walk')) {
      if (t.variant !== 'Fish in a Coat') { uncoatAll(S, t); continue; }
      if (S.tick < t.coatAt) continue;
      t.coatAt = S.tick + COAT_EVERY;
      if (!t.coatFish.length) { // itself the last: it takes the coat off
        t.variant = ''; t.lineage.push(['Fish', '']); t.changedAt = S.tick;
        ev(S, { t: 'become', id: t.id, from: 'Fish in a Coat', to: 'Fish', variant: '', contact: 'coat' });
        continue;
      }
      if (activeCount(S) >= MAX_THINGS) continue; // the plain is full: they wait in the coat
      const here = cellOfThing(t), cell = findCell(S, here);
      // the nearest free cell BESIDE it (NOTES: otherwise "as cells come free" would never wait on a plain with room)
      if (cell < 0 || Math.max(Math.abs(colOf(cell) - colOf(here)), Math.abs(rowOf(cell) - rowOf(here))) > 1) continue;
      const k = S.things[t.coatFish.shift()];
      restAt(S, k, cell, true);
      ev(S, { t: 'uncoat', id: t.id, fish: k.id, cell });
    }
  }
}
// the Thing resting nearest the Lifeboat within one cell (the four beside it before the corners; ties: the lower id)
function boatPickup(S, t) {
  const c0 = colOf(t.cell), r0 = rowOf(t.cell);
  let best = null, bd = 0;
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    const c = c0 + dc, r = r0 + dr;
    if ((!dr && !dc) || c < 0 || c >= COLS || r < 0 || r >= ROWS) continue;
    const id = S.occ[cellOf(c, r)];
    if (!id) continue;
    const p = S.things[id];
    if (p.fix || p.mode !== 'rest' || isContainer(p) || p.pay.length) continue;
    const d = Math.abs(dr) + Math.abs(dc);
    if (!best || d < bd || (d === bd && p.id < best.id)) { best = p; bd = d; }
  }
  if (!best) return;
  S.occ[best.cell] = 0;
  best.owner = { k: 'in', at: t.id };
  best.mode = 'wait'; best.cell = -1; best.tx = -1; best.tz = -1; best.parked = false; best.follow = null;
  t.pay = [best.id];
  ev(S, { t: 'pickup', id: t.id, passenger: best.id, boat: true });
}

// Potato's Breath: the cells under its cloud (the 3x3 round it). A visitor cannot see resting Things there (impact.reach).
export function breathMap(S) {
  const m = new Array(CELLS).fill(0);
  for (const id of S.thingIds) { const t = S.things[id]; if (t.fix && t.fix.effect === 'breath') for (const c of rainCells(t.fix.cells[0], false)) m[c] = 1; }
  return m;
}

// Blooms on the plain this tick (movers.js asks once per tick)
export function blooms(S) { const out = []; for (const id of S.thingIds) { const t = S.things[id]; if (t.fix && t.fix.effect === 'bloom') out.push(t); } return out; }
// A visitor and a Bloom: within SMELL_NEAR cells of one it has not smelled, it turns toward it for SMELL_TELL ticks (the tell),
// walks straight to it, stands SMELL ticks, then goes on. Once per visitor per Bloom. True while the Bloom holds it this tick.
export function smellStep(S, v, sp, bl) {
  const s = v.smell;
  if (s) {
    const b = S.things[s.id];
    if (!b.fix || b.fix.effect !== 'bloom') { v.smell = null; v.tx = -1; v.tz = -1; return false; } // it curled up: on its way
    if (S.tick < s.tell) return true;
    if (!s.until) {
      let budget = sp;
      if (v.x !== s.x) { const d = Math.min(budget, Math.abs(s.x - v.x)); v.x += s.x > v.x ? d : -d; budget -= d; }
      if (budget > 0 && v.z !== s.z) { const d = Math.min(budget, Math.abs(s.z - v.z)); v.z += s.z > v.z ? d : -d; }
      if (v.x === s.x && v.z === s.z) { s.until = S.tick + SMELL; ev(S, { t: 'smell', visitor: v.id, id: s.id, until: s.until }); }
      return true;
    }
    if (S.tick < s.until) return true;
    v.smell = null; v.tx = -1; v.tz = -1;
    ev(S, { t: 'smellDone', visitor: v.id, id: s.id });
    return false;
  }
  if (!bl.length) return false;
  const vc = cellAt(v.x, v.z);
  for (const b of bl) {
    if (v.smelled.indexOf(b.id) >= 0) continue;
    const bc = b.fix.cells[0];
    if (Math.max(Math.abs(colOf(bc) - colOf(vc)), Math.abs(rowOf(bc) - rowOf(vc))) > SMELL_NEAR) continue;
    v.smelled.push(b.id);
    v.smell = { id: b.id, cell: bc, x: cx(colOf(bc)), z: cz(rowOf(bc)), tell: S.tick + SMELL_TELL, until: 0 };
    v.tx = -1; v.tz = -1;
    ev(S, { t: 'smellTell', visitor: v.id, id: b.id, cell: bc, until: v.smell.tell });
    return true;
  }
  return false;
}

// Coral (Bone + Water): grows one cell every `every` ticks onto the nearest free soil beside it (Manhattan from its first cell,
// ties: the lower cell), `max` cells at most; a walking visitor on any Coral cell lays one Thing by the normal laying rules (the
// Coral is the striker, never Heavy), at most once every CORAL_LAY ticks for each Coral. A Moth Choir in the dark is not solid.
export function coralStep(S) {
  const corals = [];
  for (const id of S.thingIds) { const t = S.things[id]; if (t.fix && t.fix.effect === 'coral') corals.push(t); }
  if (!corals.length) return;
  for (const t of corals) {
    const g = t.fix.grow;
    if (!g || t.fix.cells.length >= g.max || S.tick < g.nextAt) continue;
    const o = t.fix.cells[0];
    let best = -1, bd = 0;
    for (const c of t.fix.cells) {
      const c0 = colOf(c), r0 = rowOf(c);
      for (const [dc, dr] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
        const cc = c0 + dc, rr = r0 + dr;
        if (cc < 0 || cc >= COLS || rr < 0 || rr >= ROWS) continue;
        const n = cellOf(cc, rr);
        if (S.ter[n].k !== 'soil' || S.occ[n] !== 0) continue;
        const d = Math.abs(cc - colOf(o)) + Math.abs(rr - rowOf(o));
        if (best < 0 || d < bd || (d === bd && n < best)) { best = n; bd = d; }
      }
    }
    if (best < 0) continue; // nowhere to grow: it tries again next tick
    t.fix.cells.push(best);
    S.ter[best] = { k: 'fix', id: t.id };
    g.nextAt = S.tick + g.every;
    ev(S, { t: 'coralGrow', id: t.id, cell: best, n: t.fix.cells.length });
  }
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.state !== 'walk' || !v.solid || !v.stack.length) continue;
    for (const c of visitorCells(v)) {
      const g = S.ter[c];
      if (g.k !== 'fix') continue;
      const k = S.things[g.id];
      if (!k.fix || k.fix.effect !== 'coral' || S.tick < (k.fix.nextLay || 0)) continue;
      const st = { id: k.id, fam: k.fam, traits: k.traits.filter((x) => x !== 'Heavy') };
      if (lay(S, v, st, rowBehind(cellAt(v.x, v.z)))) { k.fix.nextLay = S.tick + CORAL_LAY; ev(S, { t: 'coralLay', id: k.id, visitor: v.id }); }
      break;
    }
  }
}
