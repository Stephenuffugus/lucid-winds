// Wind (night five): the Breath, its gusts, the Wind contact (handoff 4.4) and what the six Wind forms do on the plain.
// A gust is a line: from a cell along one of four directions to the edge of the board (a Bent breath blows both ways at once).
// It lives GUST ticks on its line; every Thing on the line then (resting or walking, not a fixture, not on Salt) touches Wind
// once for that gust (its latch holds the gust's id, handoff: "the gust that is moving it"). What a gust moves GLIDES: it leaves
// its cell (owner the world, mode 'glide') and travels to its target at GLIDE units a tick over everything, then rests.
import { COLS, ROWS, CELLS, colOf, rowOf, cellOf, cellAt, cx, cz } from './fixed.js';
import { GUST, GUST_RECOVERY, GLIDE, WHISTLE, WEATHER_EVERY, WEATHER_TELL, MAX_THINGS, LEAVES } from './rules.js';
import { ev, newThing, activeCount, addTrait } from './world.js';
import { placeOrParcel, duskParcel, rowBehind } from './place.js';
import { lay, visitorCells } from './impact.js';
import { onSalt, become } from './contacts.js';

// the four directions: 0 toward the house (row - 1), 1 away from it (row + 1), 2 left (column - 1), 3 right (column + 1)
export const DIRS = [[0, -1], [0, 1], [-1, 0], [1, 0]];
export const OPP = [1, 0, 3, 2];
// the cells of a gust from `cell` along `dir` to the edge, in order (the cell itself first)
export function gustLine(cell, dir) {
  const [dc, dr] = DIRS[dir], out = [];
  let c = colOf(cell), r = rowOf(cell);
  while (c >= 0 && c < COLS && r >= 0 && r < ROWS) { out.push(cellOf(c, r)); c += dc; r += dr; }
  return out;
}
// a gust's parts: one line, or (Bent) the line and its opposite from the same cell (the cell belongs to the first)
export function gustParts(cell, dir, bent) {
  const parts = [{ dir, cells: gustLine(cell, dir) }];
  if (bent) { const back = gustLine(cell, OPP[dir]).slice(1); if (back.length) parts.push({ dir: OPP[dir], cells: back }); }
  return parts;
}
export function gustCells(cell, dir, bent) { const out = []; for (const p of gustParts(cell, dir, bent)) for (const c of p.cells) out.push(c); return out; }

// a gust on the board now: {id, by, cell, dir, parts, at, until}. `by`: 'breath' or a visitor's id (The Weather)
export function makeGust(S, cell, dir, bent, by) {
  const g = { id: S.nextGust++, by, cell, dir, parts: gustParts(cell, dir, bent), at: S.tick, until: S.tick + GUST };
  S.gusts.push(g);
  ev(S, { t: 'gust', id: g.id, by, cell, dir, cells: gustCells(cell, dir, bent), until: g.until });
  return g;
}
// {k:"gust", cell, dir}: the breath blows along the line; 4 s before the next. Not a throw.
export function blow(S, cell, dir) {
  const B = S.breath;
  makeGust(S, cell, dir, B.bent, 'breath');
  B.readyAt = S.tick + GUST_RECOVERY;
  B.cell = cell; B.dir = dir; B.at = S.tick;
  S.stats.gusts = (S.stats.gusts || 0) + 1;
}
export function bendBreath(S) {
  if (S.breath.bent) return;
  S.breath.bent = true;
  ev(S, { t: 'bent', tool: 'breath' });
}
// 56 cells: the direction a gust blows on each (-1 none): what the views draw this tick
export function gustMap(S) {
  const m = new Array(CELLS).fill(-1);
  for (const g of S.gusts) for (const p of g.parts) for (const c of p.cells) if (m[c] < 0) m[c] = p.dir;
  return m;
}
const cellOfThing = (t) => (t.mode === 'rest' ? t.cell : cellAt(t.x, t.z));

// Step 4, wind (after water): the Weather's gusts, then every Thing on a live gust's line touches Wind once per gust.
// A Thing that already changed this tick waits a tick (its latch is still open; the gust lives GUST ticks).
export function windStep(S) {
  weatherStep(S);
  if (!S.gusts.length) return;
  S.gusts = S.gusts.filter((g) => S.tick < g.until);
  if (!S.gusts.length) return;
  for (const g of S.gusts) {
    for (const p of g.parts) {
      for (let i = 0; i < p.cells.length; i++) {
        const cell = p.cells[i];
        // the Thing resting there, then whoever walks in it (ids ascending)
        const hit = [];
        const id = S.occ[cell];
        if (id && !S.things[id].fix) hit.push(S.things[id]);
        for (const tid of S.thingIds) { const t = S.things[tid]; if (t.owner.k === 'world' && t.mode === 'walk' && cellAt(t.x, t.z) === cell) hit.push(t); }
        for (const t of hit) {
          if (t.latch.gust === g.id || t.changedAt === S.tick || onSalt(S, t)) continue;
          t.latch.gust = g.id;
          gusted(S, t, g, p, i);
        }
      }
    }
  }
}
// one Thing, one gust: its Wind becoming with the gust's direction and the end of its line
function gusted(S, t, g, p, i) {
  ev(S, { t: 'wind', id: t.id, gust: g.id, dir: p.dir });
  // a Lifeboat Egg is a boat: a gust does not tip it into a Runaway Button, it sails it (it drifts the gust's way from now on)
  if (t.variant === 'Lifeboat Egg') { t.sail = p.dir; ev(S, { t: 'sail', id: t.id, dir: p.dir }); return; }
  t.gustDir = p.dir; t.gustEnd = p.cells[p.cells.length - 1]; t.gustLine = p.cells.slice(i);
  become(S, t, 'Wind');
  t.gustLine = null;
}

const rooted = (t) => t.traits.indexOf('Rooting') >= 0;
// Apply a Wind row (contacts.become calls this). A gust with no line known (a test calling become) blows toward the house.
export function windBecome(S, t, r) {
  const dir = t.gustDir >= 0 ? t.gustDir : 0;
  const here = cellOfThing(t);
  const line = t.gustLine || gustLine(here, dir);
  const end = line[line.length - 1];
  if (r.op === 'whistle') {
    let changed = false;
    if (t.variant !== r.variant || t.fam !== r.to) { morph(S, t, r.to, r.variant); changed = true; }
    whistle(S, t);
    return changed;
  }
  if (r.op === 'addresses') {
    // the Plant and two new seedlings (the root's brood budget, shared) land on the next three cells downwind, clipped at the end
    const at = (k) => line[Math.min(k, line.length - 1)];
    morph(S, t, 'Plant', 'Forwarding Addresses');
    const kids = [];
    for (let k = 0; k < r.n; k++) {
      if (S.brood[t.root] <= 0) { ev(S, { t: 'brood', id: t.id }); break; }
      S.brood[t.root]--;
      const c = newThing(S, 'Plant', { root: t.root, parents: [t.id], variant: 'Forwarding Addresses' });
      c.lineage = [['Plant', 'Forwarding Addresses']];
      kids.push(c);
      if (activeCount(S) - 1 >= MAX_THINGS) { c.variant = ''; c.lineage.push(['Plant', '']); duskParcel(S, c, at(k + 2), 'full'); continue; }
      c.owner = { k: 'world' }; c.x = t.mode === 'rest' ? cx(colOf(t.cell)) : t.x; c.z = t.mode === 'rest' ? cz(rowOf(t.cell)) : t.z;
      startGlide(S, c, at(k + 2), 'seed', '', dir, false);
    }
    startGlide(S, t, rooted(t) ? here : at(1), 'seed', '', dir, rooted(t));
    ev(S, { t: 'addresses', id: t.id, kids: kids.map((k) => k.id) });
    return true;
  }
  // 'blow': morph into the variant (if not already it), then move: roll (stops at the first visitor), glide (over everything),
  // tumble (through visitors, one impact each). Rooting: cannot be blown, so it stays where it is and lands at once.
  let changed = false;
  if (t.variant !== r.variant || t.fam !== r.to) { morph(S, t, r.to, r.variant); changed = true; }
  startGlide(S, t, rooted(t) ? here : end, r.move, r.land || '', dir, rooted(t));
  return changed;
}
function morph(S, t, fam, variant) {
  const from = t.fam;
  if (fam !== from) addTrait(t, LEAVES[from]);
  t.fam = fam; t.variant = variant;
  t.lineage.push([fam, variant]);
  t.age = 0; t.agedOut = false; t.parked = false; t.changedAt = S.tick;
  ev(S, { t: 'become', id: t.id, from, to: fam, variant, contact: 'Wind' });
}
// The Whistling Finger: every walking visitor in its row stops and looks WHISTLE ticks (once per gust: the gust's latch)
function whistle(S, t) {
  const row = rowOf(cellOfThing(t)), vs = [];
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.state !== 'walk' || v.z >= ROWS * 65536 || rowOf(cellAt(v.x, v.z)) !== row) continue;
    v.lookUntil = Math.max(v.lookUntil || 0, S.tick + WHISTLE);
    vs.push(vid);
  }
  ev(S, { t: 'whistle', id: t.id, row, visitors: vs, until: S.tick + WHISTLE });
}
// leave the cell (or the walk) and glide to `target`
function startGlide(S, t, target, kind, land, dir, still) {
  if (t.mode === 'rest' && t.cell >= 0 && S.occ[t.cell] === t.id) S.occ[t.cell] = 0;
  if (t.mode === 'rest') { t.x = cx(colOf(t.cell)); t.z = cz(rowOf(t.cell)); }
  t.cell = -1; t.mode = 'glide'; t.tx = -1; t.tz = -1; t.follow = null; t.parked = false;
  t.glide = { kind, land, dir, to: target, x: cx(colOf(target)), z: cz(rowOf(target)), hit: [], still: !!still };
  ev(S, { t: 'glide', id: t.id, kind, to: target, dir });
}

// Step 6b (after the movers): everything gliding moves; a Rolling Spud stops at the first solid visitor it meets and that visitor
// lays (one impact); a Tumbler hits every visitor it passes once (one impact); then each rests on its target or the nearest cell.
export function glideStep(S) {
  for (const id of S.thingIds) {
    const t = S.things[id];
    if (t.mode !== 'glide' || t.owner.k !== 'world') continue;
    const g = t.glide;
    let budget = GLIDE;
    if (t.x !== g.x) { const d = Math.min(budget, Math.abs(g.x - t.x)); t.x += g.x > t.x ? d : -d; budget -= d; }
    if (budget > 0 && t.z !== g.z) { const d = Math.min(budget, Math.abs(g.z - t.z)); t.z += g.z > t.z ? d : -d; }
    if (g.kind === 'roll' || g.kind === 'tumble') {
      const here = cellAt(t.x, t.z);
      for (const vid of S.visitorIds) {
        const v = S.visitors[vid];
        if (v.state !== 'walk' || !v.solid || g.hit.indexOf(vid) >= 0 || visitorCells(v).indexOf(here) < 0) continue;
        g.hit.push(vid);
        S.stats.hits++;
        lay(S, v, t, rowBehind(cellAt(v.x, v.z)));
        ev(S, { t: 'gustHit', id: t.id, visitor: vid, kind: g.kind });
        if (g.kind === 'roll') { g.x = t.x; g.z = t.z; break; } // it stops where it met the visitor
      }
    }
    if (t.x === g.x && t.z === g.z) land(S, t);
  }
}
// it comes to rest: its target, or the nearest free cell (or a parcel: never lost); a Flying Fish and a Tumbler land as an Egg
export function land(S, t) {
  const g = t.glide;
  t.glide = null;
  t.mode = 'wait';
  const at = cellAt(t.x, t.z);
  const cell = placeOrParcel(S, t, at, true);
  if (g.land) morph(S, t, g.land, '');
  else if (g.kind === 'seed') { t.variant = ''; t.lineage.push([t.fam, '']); } // the envelope opens: a seedling, a Plant
  ev(S, { t: 'landed', id: t.id, cell, kind: g.kind });
}
// dawn: what is still gliding comes down where it is (night.js, before the Time step)
export function windDawn(S) {
  for (const id of S.thingIds) { const t = S.things[id]; if (t.mode === 'glide' && t.owner.k === 'world') land(S, t); }
  S.gusts = [];
}

// The Weather (handoff 6): every WEATHER_EVERY ticks on the plain, after a WEATHER_TELL tell (event 'weatherTell'), it gusts from the
// cell in front of it toward the house, along its column. At row 0 it has nothing in front: no gust.
function weatherStep(S) {
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.kind !== 'weather' || v.state !== 'walk') continue;
    if (!v.blowAt) v.blowAt = S.tick + WEATHER_EVERY;
    if (S.tick === v.blowAt - WEATHER_TELL) ev(S, { t: 'weatherTell', visitor: vid, at: v.blowAt });
    if (S.tick < v.blowAt) continue;
    v.blowAt = S.tick + WEATHER_EVERY;
    if (v.z >= ROWS * 65536) continue;
    const c = cellAt(v.x, v.z);
    if (rowOf(c) === 0) continue;
    makeGust(S, c - COLS, 0, false, vid);
  }
}
// A Weather's husk is a weathervane: it shows where the next visitor will enter. The next schedule line after now (tonight), or null.
export function nextArrival(S) {
  let best = null;
  for (const e of S.schedule) if (e.tick > S.tick && (!best || e.tick < best.tick)) best = e;
  return best ? { tick: best.tick, col: best.col, type: best.type } : null;
}
