// Step 6: walkers and visitors move from cell centre to cell centre along a distance field from the door.
import { U, COLS, ROWS, CELLS, cellOf, colOf, rowOf, cx, cz, cellAt, DOOR_X, DOOR_CELL, inBoard } from './fixed.js';
import { WALK, VINE_SLOW } from './rules.js';
import { hasLegs, ev } from './world.js';
import { placeOrParcel } from './place.js';
import { arriveHome } from './home.js';
import { pickup } from './containers.js';

const INF = 9999;
const blocked = (S, cell) => { const id = S.occ[cell]; return id !== 0 && !!S.things[id].fix && S.things[id].fix.blocks; };

export function buildField(S) {
  const d = new Array(CELLS).fill(INF);
  if (!blocked(S, DOOR_CELL)) {
    d[DOOR_CELL] = 0;
    const q = [DOOR_CELL];
    for (let i = 0; i < q.length; i++) {
      const cell = q[i], c = colOf(cell), r = rowOf(cell);
      for (const [dc, dr] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
        if (!inBoard(c + dc, r + dr)) continue;
        const n = cellOf(c + dc, r + dr);
        if (d[n] !== INF || blocked(S, n)) continue;
        d[n] = d[cell] + 1; q.push(n);
      }
    }
  }
  S.field = d; S.fieldDirty = false;
}

function nextCell(S, cell, slick) {
  const c = colOf(cell), r = rowOf(cell), toward = c < 3 ? 1 : c > 3 ? -1 : 0;
  const greedy = r > 0 ? cellOf(c, r - 1) : cellOf(c + toward, r);
  const d = S.field[cell];
  if (slick || d >= INF) return greedy;
  const cands = [[c, r - 1], [c + (toward || -1), r], [c - (toward || -1), r], [c, r + 1]];
  for (const [cc, rr] of cands) if (inBoard(cc, rr) && S.field[cellOf(cc, rr)] === d - 1) return cellOf(cc, rr);
  return greedy;
}

const atDoor = (m) => m.x === DOOR_X && m.z === 0;
// Move up to `speed` units, axis by axis. True when it reaches the door.
function moveMover(S, m, speed, slick) {
  let budget = speed;
  for (let guard = 0; budget > 0 && guard < 8; guard++) {
    if (m.tx < 0) {
      if (atDoor(m)) return true;
      const cell = cellAt(m.x, m.z), ccx = cx(colOf(cell)), ccz = cz(rowOf(cell));
      if (m.x !== ccx) { m.tx = ccx; m.tz = m.z; }
      else if (m.z !== ccz) { m.tx = m.x; m.tz = ccz; }
      else if (cell === DOOR_CELL) { m.tx = DOOR_X; m.tz = 0; }
      else { const n = nextCell(S, cell, slick); m.tx = cx(colOf(n)); m.tz = cz(rowOf(n)); }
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
    if (t.traits.indexOf('Heavy') >= 0) sp = Math.trunc(sp / 2);
    if (slowed(S, t)) sp = Math.trunc(sp / 2);
    if (moveMover(S, t, sp, t.traits.indexOf('Slick') >= 0)) arriveHome(S, t);
    else pickup(S, t);
  }
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.state !== 'walk') continue;
    let sp = v.speed;
    if (S.tick < (v.rushUntil || 0)) sp *= 2;
    if (slowed(S, v)) sp = Math.trunc(sp / 2);
    if (moveMover(S, v, sp, false)) {
      v.state = 'sit';
      S.tools[v.want].sat.push(v.id);
      S.tools[v.want].sat.sort((a, b) => a - b);
      S.stats.sat++;
      ev(S, { t: 'sit', visitor: v.id, tool: v.want });
    }
  }
}
