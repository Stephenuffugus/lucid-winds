// Step 6: walkers and visitors move from cell centre to cell centre along a distance field from the door.
import { U, COLS, ROWS, CELLS, cellOf, colOf, rowOf, cx, cz, cellAt, DOOR_X, DOOR_CELL, inBoard } from './fixed.js';
import { WALK, VINE_SLOW, HOLD } from './rules.js';
import { hasLegs, ev } from './world.js';
import { placeOrParcel, duskParcel } from './place.js';
import { unfix, salted } from './contacts.js';
import { NO_PATH_WAIT, TURN } from './rules.js';
import { HALF } from './fixed.js';
import { arriveHome } from './home.js';
import { pickup } from './containers.js';
import { smellStep, blooms } from './water.js';
import { TROUSER_NUM, TROUSER_DEN } from './rules.js';
import { landlordWalk, turnRoom } from './landlord.js';

const INF = 9999;
const blocked = (S, cell) => { const id = S.occ[cell]; return id !== 0 && !!S.things[id].fix && S.things[id].fix.blocks; };
// M6a: Things on legs will not cross Salt (visitors may): for them a Salt cell is blocked
const blockedLeg = (S, cell) => blocked(S, cell) || salted(S, cell);
const terEffect = (S, cell) => { const g = S.ter[cell]; return g.k === 'fix' && S.things[g.id].fix ? S.things[g.id].fix.effect : ''; };
// the legs' field: the door's field unless Salt is on the board; derived, never saved
let legCache = { field: null, key: '', d: null };
function legField(S) {
  let key = '';
  for (let c = 0; c < CELLS; c++) if (salted(S, c)) key += c + ',';
  if (!key) return S.field;
  if (legCache.field !== S.field || legCache.key !== key) legCache = { field: S.field, key, d: fieldTo(S, DOOR_CELL, blockedLeg) };
  return legCache.d;
}

export function buildField(S) { S.field = fieldTo(S, DOOR_CELL); S.fieldDirty = false; }
// a distance field to any cell over cells not blocked (the door's, or a Moth Choir's target in row 0 under the lamp)
function fieldTo(S, targets, blk = blocked) {
  const d = new Array(CELLS).fill(INF);
  const q = [];
  for (const target of [].concat(targets)) if (!blk(S, target)) { d[target] = 0; q.push(target); }
  {
    for (let i = 0; i < q.length; i++) {
      const cell = q[i], c = colOf(cell), r = rowOf(cell);
      for (const [dc, dr] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
        if (!inBoard(c + dc, r + dr)) continue;
        const n = cellOf(c + dc, r + dr);
        if (d[n] !== INF || blk(S, n)) continue;
        d[n] = d[cell] + 1; q.push(n);
      }
    }
  }
  return d;
}
// A Moth Choir walks toward the lamp's column: while it is outside that column and above row 0, and the lamp is on the board, it
// follows a field to the nearest cell of the lamp's column; in the column (then straight down it), in row 0, or with no lamp (or no
// way to the column), it follows the door's field. Derived, never saved.
let mothCache = { field: null, target: -1, d: null };
function moverField(S, m) {
  if (m.kind !== 'moths' || !S.lamp || S.lamp.cell < 0) return S.field;
  const cell = cellAt(m.x, m.z);
  const target = colOf(S.lamp.cell);
  if (rowOf(cell) === 0 || colOf(cell) === target) return S.field;
  if (mothCache.field !== S.field || mothCache.target !== target) {
    const col = []; for (let r = 0; r < ROWS; r++) col.push(cellOf(target, r));
    mothCache = { field: S.field, target, d: fieldTo(S, col) };
  }
  return mothCache.d[cell] < INF ? mothCache.d : S.field;
}

const greedyOf = (cell) => { const c = colOf(cell), r = rowOf(cell), toward = c < 3 ? 1 : c > 3 ? -1 : 0; return r > 0 ? cellOf(c, r - 1) : cellOf(c + toward, r); };
// The next cell toward the door, or -1: no path (the no-path rule, handoff 4.11). A mover standing on a cell that a blocking
// fixture now covers steps off it onto the neighbour nearest the door. A Slick mover walks straight (it slides past fixtures).
function nextCell(S, cell, slick, F, leg) {
  F = F || S.field;
  const blk = leg ? blockedLeg : blocked;
  const c = colOf(cell), r = rowOf(cell), toward = c < 3 ? 1 : c > 3 ? -1 : 0;
  if (slick && !(leg && salted(S, greedyOf(cell)))) return greedyOf(cell); // Slick slides past fixtures, not over Salt
  const cands = [[c, r - 1], [c + (toward || -1), r], [c - (toward || -1), r], [c, r + 1]];
  const d = F[cell];
  if (d >= INF) {
    if (!blk(S, cell)) return -1;
    let best = -1;
    for (const [cc, rr] of cands) if (inBoard(cc, rr) && F[cellOf(cc, rr)] < INF && (best < 0 || F[cellOf(cc, rr)] < F[best])) best = cellOf(cc, rr);
    return best;
  }
  for (const [cc, rr] of cands) if (inBoard(cc, rr) && F[cellOf(cc, rr)] === d - 1) return cellOf(cc, rr);
  return greedyOf(cell);
}
// The blocking fixture a visitor squeezes through: the first one on its straight route to the door (there always is one when it
// has no path, or the straight route would be a path).
export function squeezeTarget(S, cell) {
  let c = cell;
  for (let guard = 0; guard < 20 && c !== DOOR_CELL; guard++) { c = greedyOf(c); if (blocked(S, c)) return S.occ[c]; }
  return blocked(S, cell) ? S.occ[cell] : 0;
}

const atDoor = (m) => m.x === DOOR_X && m.z === 0;
// Move up to `speed` units, axis by axis. True when it reaches the door.
function moveMover(S, m, speed, slick, LF) {
  let budget = speed;
  m.stuck = false;
  for (let guard = 0; budget > 0 && guard < 8; guard++) {
    if (m.tx < 0) {
      if (atDoor(m)) return true;
      const cell = cellAt(m.x, m.z), ccx = cx(colOf(cell)), ccz = cz(rowOf(cell));
      if (m.x !== ccx) { m.tx = ccx; m.tz = m.z; }
      else if (m.z !== ccz) { m.tx = m.x; m.tz = ccz; }
      else if (cell === DOOR_CELL) { m.tx = DOOR_X; m.tz = 0; }
      else {
        const n = LF ? nextCell(S, cell, slick, LF, true) : nextCell(S, cell, slick, moverField(S, m));
        if (n < 0) { m.stuck = true; return false; }
        m.tx = cx(colOf(n)); m.tz = cz(rowOf(n));
      }
    }
    const d = Math.abs(m.tx - m.x) + Math.abs(m.tz - m.z);
    if (d <= budget) { m.x = m.tx; m.z = m.tz; m.tx = -1; m.tz = -1; budget -= d; if (atDoor(m)) return true; }
    else {
      if (m.tx !== m.x) m.x += m.tx > m.x ? budget : -budget;
      else m.z += m.tz > m.z ? budget : -budget;
      budget = 0;
    }
  }
  return atDoor(m);
}

function slowed(S, m) {
  if (m.z >= ROWS * U) return S.tick < m.slowUntil;
  const id = S.occ[cellAt(m.x, m.z)];
  if (id && S.things[id].fix && S.things[id].fix.effect === 'slow') m.slowUntil = S.tick + VINE_SLOW;
  return S.tick < m.slowUntil;
}

export function moveStep(S) {
  if (S.fieldDirty || !S.field) buildField(S);
  const LF = legField(S);
  for (const id of S.thingIds) {
    const t = S.things[id];
    if (t.owner.k !== 'world') continue;
    if (t.mode === 'rest' && !t.fix && !t.parked && hasLegs(t) && S.tick >= t.settle) {
      S.occ[t.cell] = 0; t.cell = -1; t.mode = 'walk'; t.tx = -1; t.tz = -1;
      ev(S, { t: 'walk', id: t.id });
    }
    if (t.mode !== 'walk') continue;
    if (!hasLegs(t)) { placeOrParcel(S, t, cellAt(t.x, t.z), true); continue; }
    let sp = WALK;
    if (t.variant === 'Trouser Fish') sp = Math.trunc(sp * TROUSER_NUM / TROUSER_DEN); // M6b: one and a half times Walker speed
    if (t.traits.indexOf('Heavy') >= 0) sp = Math.trunc(sp / 2);
    if (slowed(S, t)) sp = Math.trunc(sp / 2);
    if (terEffect(S, cellAt(t.x, t.z)) === 'fast') sp *= 2; // Welcome Tongue (M6a)
    if (S.tick < t.turnUntil) { walkAway(S, t, sp); pickup(S, t); continue; }
    if (t.follow || chalkTouch(S, t)) { if (followChalk(S, t, sp)) { pickup(S, t); continue; } }
    if (moveMover(S, t, sp, t.traits.indexOf('Slick') >= 0, LF)) arriveHome(S, t);
    else {
      if (t.stuck && !t.noPath) ev(S, { t: 'noPath', id: t.id });
      t.noPath = t.stuck; // a walker with no path waits where it is (it never walks through)
      pickup(S, t);
      signposts(S, t);
      arches(S, t);
    }
  }
  shadowStep(S);
  const bl = blooms(S); // M6b
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.state !== 'walk') continue;
    if (v.kind === 'landlord') { // night seven: straight down the middle at its fixed speed; nothing slows, holds or turns it
      if (!landlordWalk(S, v)) continue;
      v.state = 'sit'; S.tools.table.sat.push(v.id); S.stats.sat++;
      ev(S, { t: 'sit', visitor: v.id, tool: 'table' });
      turnRoom(S, v); // the room turns at once
      return;
    }
    if (S.tick < (v.lookUntil || 0)) continue; // stopped to look at a Shadow Twin
    if (S.tick < (v.heldUntil || 0)) continue; // held by The Apology (M6a)
    let sp = v.speed;
    if (S.tick < (v.rushUntil || 0)) sp *= 2;
    if (slowed(S, v)) sp = Math.trunc(sp / 2);
    if (terEffect(S, cellAt(v.x, v.z)) === 'fast') sp *= 2; // Welcome Tongue (M6a)
    if (smellStep(S, v, sp, bl)) continue; // M6b: turned toward a Bloom, walking to it, or smelling it
    const home = moveMover(S, v, sp, false);
    if (!home) { apology(S, v); squeezeStep(S, v); continue; }
    {
      v.state = 'sit';
      S.tools[v.want].sat.push(v.id);
      S.tools[v.want].sat.sort((a, b) => a - b);
      S.stats.sat++;
      ev(S, { t: 'sit', visitor: v.id, tool: v.want });
    }
  }
}

// A visitor with no path waits NO_PATH_WAIT ticks with a warning naming one blocking fixture, then squeezes through it: the
// fixture folds into a dormant token (a parcel held until dusk). The player cannot wall the house off.
function squeezeStep(S, v) {
  if (!v.stuck) { v.squeeze = null; return; }
  if (v.squeeze && (!S.things[v.squeeze.id].fix || !S.things[v.squeeze.id].fix.blocks)) v.squeeze = null;
  if (!v.squeeze) {
    const id = squeezeTarget(S, cellAt(v.x, v.z));
    if (!id) return;
    v.squeeze = { id, at: S.tick + NO_PATH_WAIT };
    ev(S, { t: 'warn', visitor: v.id, fixture: id, at: v.squeeze.at });
    return;
  }
  if (S.tick < v.squeeze.at) return;
  const t = S.things[v.squeeze.id];
  v.squeeze = null;
  fold(S, t, v.id);
}
export function fold(S, t, by) {
  const kind = t.fix.kind, at = t.fix.cells[0];
  unfix(S, t);
  if (t.owner.k === 'world') { if (t.mode === 'rest' && S.occ[t.cell] === t.id) S.occ[t.cell] = 0; }
  else if (t.owner.k === 'parcel') S.parcels.splice(S.parcels.indexOf(t.id), 1);
  t.folded = kind;
  duskParcel(S, t, at, 'folded');
  S.fieldDirty = true;
  ev(S, { t: 'fold', id: t.id, kind, by });
}

// The Apology (Tuber + Press, M6a): the first visitor to step on its cell is held there HOLD ticks (it can still be hit and
// lays as usual); the fixture's timer is set to the end of the hold, when it curls back into the Tuber (contacts.fixtureStep).
function apology(S, v) {
  const cell = cellAt(v.x, v.z), g = S.ter[cell];
  if (g.k !== 'fix') return;
  const a = S.things[g.id];
  if (!a.fix || a.fix.effect !== 'hold' || a.fix.caught) return;
  a.fix.caught = v.id; a.fix.until = S.tick + HOLD;
  v.heldUntil = S.tick + HOLD;
  ev(S, { t: 'hold', visitor: v.id, id: a.id, until: v.heldUntil });
}
// The Twins' husk is an arch (M6a): a Thing on legs passing its cell moves to the mirrored column (6 - c, same row), once per
// walker per arch. Not onto a cell a leg may not stand on (a blocking fixture or Salt): then it simply walks on.
function arches(S, t) {
  const cell = cellAt(t.x, t.z);
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.state !== 'husk' || v.kind !== 'twins' || t.arched.indexOf(vid) >= 0 || cellAt(v.x, v.z) !== cell) continue;
    t.arched.push(vid);
    const m = cellOf(COLS - 1 - colOf(cell), rowOf(cell));
    if (m === cell || blockedLeg(S, m)) return;
    t.x = cx(colOf(m)); t.tx = -1; t.tz = -1;
    ev(S, { t: 'arch', id: t.id, arch: vid, from: cell, to: m });
    return;
  }
}
// The Usher's husk is a signpost: a walker that passes within half a cell of it turns round once (walks away from the house for
// TURN ticks, then carries on home). Once per walker per husk. A Tide's husk is a pond, not a signpost (M6b).
function signposts(S, t) {
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.state !== 'husk' || v.kind === 'twins' || v.kind === 'tide' || v.kind === 'creditor' || v.kind === 'appetite' || v.kind === 'landlord' || t.turned.indexOf(vid) >= 0) continue; // a twin's husk is an arch, not a signpost
    if (Math.max(Math.abs(v.x - t.x), Math.abs(v.z - t.z)) > HALF) continue;
    t.turned.push(vid);
    t.turnUntil = S.tick + TURN;
    t.tx = -1; t.tz = -1;
    ev(S, { t: 'turn', id: t.id, husk: vid, until: t.turnUntil });
    return;
  }
}
// straight away from the house, along its column; it stops at the far edge or before a blocking fixture
function walkAway(S, t, sp) {
  const z = Math.min(t.z + sp, ROWS * U - HALF);
  const c = cellAt(t.x, z);
  if (c !== cellAt(t.x, t.z) && blockedLeg(S, c)) return;
  t.z = z;
}

// The Chalk Line (Bone + Light): a walker that touches it follows it to the end, not home: along its row to the line's end cell
// farther from the door's column (ties: the higher column), then home again. Once per walker per line.
const chalkOf = (S, cell) => { const g = S.ter[cell]; return g.k === 'fix' && S.things[g.id].fix && S.things[g.id].fix.effect === 'chalk' ? S.things[g.id] : null; };
function chalkTouch(S, t) {
  const line = chalkOf(S, cellAt(t.x, t.z));
  if (!line || t.chalked.indexOf(line.id) >= 0) return false;
  t.chalked.push(line.id);
  const cs = line.fix.cells, a = colOf(cs[0]), b = colOf(cs[cs.length - 1]);
  const end = Math.abs(a - 3) > Math.abs(b - 3) ? a : b;
  t.follow = { id: line.id, x: cx(end), z: cz(rowOf(cs[0])) };
  t.tx = -1; t.tz = -1;
  ev(S, { t: 'follow', id: t.id, line: line.id, to: cellOf(end, rowOf(cs[0])) });
  return true;
}
// true while it is following; false (and the leash let go) at the end, when the line is gone, or before a blocking fixture
function followChalk(S, t, sp) {
  const f = t.follow, line = S.things[f.id];
  if (!line.fix || line.fix.effect !== 'chalk') { t.follow = null; return false; }
  let budget = sp;
  if (t.z !== f.z) { const d = Math.min(budget, Math.abs(f.z - t.z)); t.z += f.z > t.z ? d : -d; budget -= d; }
  if (budget > 0 && t.x !== f.x) {
    const d = Math.min(budget, Math.abs(f.x - t.x)), nx = t.x + (f.x > t.x ? d : -d);
    if (cellAt(nx, t.z) !== cellAt(t.x, t.z) && blockedLeg(S, cellAt(nx, t.z))) { t.follow = null; t.tx = -1; t.tz = -1; return false; }
    t.x = nx;
  }
  if (t.x === f.x && t.z === f.z) { t.follow = null; t.tx = -1; t.tz = -1; ev(S, { t: 'chalkEnd', id: t.id, line: f.id }); }
  return true;
}

// Shadow Twins: each walks toward the house down its mirrored column at Walker speed for its 8 s; every visitor whose cell it
// meets stops to look for 3 s, once per shadow.
function shadowStep(S) {
  if (!S.shadows.length) return;
  const keep = [];
  for (const s of S.shadows) {
    if (S.tick >= s.until) { ev(S, { t: 'shadowGone', of: s.of }); continue; }
    s.z = Math.max(HALF, s.z - WALK);
    const cell = cellAt(s.x, s.z);
    for (const vid of S.visitorIds) {
      const v = S.visitors[vid];
      if (v.state !== 'walk' || s.met.indexOf(vid) >= 0 || cellAt(v.x, v.z) !== cell) continue;
      s.met.push(vid);
      v.lookUntil = S.tick + s.look;
      ev(S, { t: 'look', visitor: vid, shadow: s.of, until: v.lookUntil });
    }
    keep.push(s);
  }
  S.shadows = keep;
}
