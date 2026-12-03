// Light (M4): the Lamp, Lantern Fish, the Moth Choir's streetlamp husks, and the Light contact (handoff 4.4). One question,
// litAt(S, cell), that everything asks.
import { COLS, ROWS, CELLS, colOf, rowOf, cellOf, cellAt } from './fixed.js';
import { become, onSalt } from './contacts.js';
import { ev } from './world.js';

const around = (cell, out, cross) => {
  const c0 = colOf(cell), r0 = rowOf(cell);
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (cross && dr && dc) continue;
    const c = c0 + dc, r = r0 + dr;
    if (c >= 0 && c < COLS && r >= 0 && r < ROWS) out[cellOf(c, r)] = 1;
  }
};
// The cells the lamp lights: a 3x3 patch clipped at the edges, or (Bent) its whole row. None while it is sat on.
export function lampCells(S) {
  const L = S.lamp, out = [];
  if (!L || L.cell < 0 || (S.tools.lamp && S.tools.lamp.sat.length)) return out;
  const m = new Array(CELLS).fill(0);
  if (L.bent) for (let c = 0; c < COLS; c++) m[cellOf(c, rowOf(L.cell))] = 1;
  else around(L.cell, m, false);
  for (let i = 0; i < CELLS; i++) if (m[i]) out.push(i);
  return out;
}
// 56 cells, 1 where light falls: the lamp, every Lantern Fish (its cell and the four beside it), every streetlamp husk (its cell).
export function litMap(S) {
  const m = new Array(CELLS).fill(0);
  for (const c of lampCells(S)) m[c] = 1;
  for (const id of S.thingIds) { const t = S.things[id]; if (t.fix && t.fix.effect === 'light') around(t.fix.cells[0], m, true); else if (t.fix && t.fix.effect === 'sun') m[t.fix.cells[0]] = 1; } // a Yolk Sun lights its own cell (M6a)
  for (const vid of S.visitorIds) { const v = S.visitors[vid]; if (v.state === 'husk' && v.kind === 'moths') m[cellAt(v.x, v.z)] = 1; }
  return m;
}
export const litAt = (S, cell) => cell >= 0 && cell < CELLS && litMap(S)[cell] === 1;

// Step 4, light: a Thing on the plain (resting or walking, not a fixture) that stands in light fires its Light becoming once per
// exposure. Leaving the light clears the latch; becoming does not. Moving the lamp is a fresh deliberate use: everything in its new
// patch gets a new contact. A Thing that already changed this tick waits (its latch stays open, so it fires next tick).
export function lightStep(S) {
  const m = litMap(S);
  const fresh = S.lamp && S.lamp.movedAt === S.tick ? lampCells(S) : [];
  for (const id of S.thingIds) {
    const t = S.things[id];
    if (t.owner.k !== 'world' || t.fix || (t.mode !== 'rest' && t.mode !== 'walk')) continue;
    if (onSalt(S, t)) continue; // nothing on Salt changes (M6a)
    const cell = t.mode === 'rest' ? t.cell : cellAt(t.x, t.z);
    if (!m[cell]) { t.latch.light = false; continue; }
    if (fresh.indexOf(cell) >= 0 && t.lampAt !== S.tick) { t.latch.light = false; t.lampAt = S.tick; }
    if (t.latch.light || t.changedAt === S.tick) continue;
    t.latch.light = true;
    become(S, t, 'Light');
  }
  // what the views read: is a Moth Choir solid this tick; does a Watcher show a visitor's stack
  const watchRows = new Array(ROWS).fill(0);
  for (const id of S.thingIds) { const t = S.things[id]; if (t.owner.k === 'world' && !t.fix && t.variant === 'Watcher' && t.mode === 'rest') watchRows[rowOf(t.cell)] = t.id; }
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.state !== 'walk') continue;
    const cell = cellAt(v.x, v.z);
    if (v.kind === 'moths') v.solid = m[cell] === 1;
    v.seen = watchRows[rowOf(cell)];
  }
}
// {k:"lamp", cell}: put the lamp on a cell, or move it. Not while it is sat on.
export function placeLamp(S, cell) {
  S.lamp.cell = cell;
  S.lamp.movedAt = S.tick;
  ev(S, { t: 'lamp', cell, bent: S.lamp.bent });
}
export function bendLamp(S) {
  if (S.lamp.bent) return;
  S.lamp.bent = true;
  ev(S, { t: 'bent', tool: 'lamp' });
}
