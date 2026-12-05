// Night seven: The Landlord (handoff 6 and 8). As wide as the horizon: its body is its whole row, so any throw into that row hits
// it. It walks straight down the middle column at the fixed speed of its schedule line, whatever is in its way (nothing slows,
// holds, turns or blocks it; it never squeezes). In each row it stands in it feels each form only once: a striker of a form that
// already made it lay in this row bounces off ("seen"); a step into the next row and it has forgotten (v.struck is cleared). Eight
// rows, twelve Things: potatoes alone lay at most eight; a second form in some rows (or Heavy, which lays two) empties it.
// Emptied, it is a door.
// If it reaches the house it sits on the table and the room turns at once: the night ends there (turnRoom).
import { U, ROWS, colOf, rowOf, cellOf, cellAt, clamp } from './fixed.js';
import { WEEK } from './nights/index.js';
import { ev } from './world.js';
import { formName } from './names.js';
import { arrive } from './place.js';
import { windDawn } from './wind.js';

export const LANDLORD_LEN = 7 * U + U / 2; // from the far row's centre to the door, straight down column 3
export const isLandlord = (v) => v.kind === 'landlord';
// the key a striker is remembered by: its form's name (a plain potato and a Watcher are two forms; Heavy does not make a new one)
export const formKey = (t) => formName(t);
// where a lay lands when the Landlord is hit at a cell: behind it, in the column of the impact (it is the whole row)
export const landlordBehind = (v, cell) => cellOf(colOf(cell), clamp(rowOf(cellAt(v.x, v.z)) + 1, 0, ROWS - 1));
// the forms it has felt in this row, and whether a striker would make it lay
export const felt = (v, t) => (v.struck || []).indexOf(formKey(t)) >= 0;

// called by moveStep for a walking Landlord: true when it reaches the door
export function landlordWalk(S, v) {
  const r0 = rowOf(cellAt(v.x, v.z));
  v.z = Math.max(0, v.z - v.speed);
  if (rowOf(cellAt(v.x, v.z)) !== r0 && v.struck.length) { v.struck = []; ev(S, { t: 'forget', visitor: v.id, row: rowOf(cellAt(v.x, v.z)) }); }
  return v.z === 0;
}
// It sat on the table: the room turns at once. Every visitor walking or sitting becomes a dormant token (the intruders), the tools
// are free again (not Bent: nobody was evicted), what is in the air comes down where it was going, what glides comes down where
// it is. Tonight's throws never become the sky (handoff 7: the failed attempt's throws are never used). The night is over.
export function turnRoom(S, v) {
  const squat = [];
  for (const tool of Object.keys(S.tools)) for (const id of S.tools[tool].sat) squat.push(S.visitors[id].type);
  S.turned = { visitor: v.id, tick: S.tick, attempt: S.attempt, squat };
  windDawn(S);
  const fl = S.flights.slice().sort((a, b) => a.id - b.id);
  S.flights = [];
  for (const f of fl) {
    const t = S.things[f.id];
    const at = arrive(S, t, f.roof ? 3 : f.cell);
    ev(S, { t: 'land', id: t.id, cell: at, target: f.roof ? 3 : f.cell, hits: [], echo: !!f.echo, turned: true });
  }
  S.clock.sorry = null;
  for (const vid of S.visitorIds) { const w = S.visitors[vid]; if (w.state === 'walk' || w.state === 'sit') w.state = 'dormant'; }
  for (const tool of Object.keys(S.tools)) S.tools[tool].sat = [];
  S.draft = [];
  ev(S, { t: 'roomTurn', visitor: v.id, squat }); // not 'turn': that is a signpost turning a walker
}
// The end of the week, derived (never saved): null before the last night is over; 'turned' when the room turned (night seven may
// be tried again from there); 'door' when a Landlord was emptied; 'dawn' when the week ended with no Landlord met (old saves, fuzz).
export function weekEnd(S) {
  if (!S.over) return null;
  if (S.turned) return 'turned';
  if (S.night < WEEK) return null;
  return S.visitorIds.some((id) => isLandlord(S.visitors[id]) && S.visitors[id].state === 'husk') ? 'door' : 'dawn';
}
// the door: the cell of the first emptied Landlord, or -1
export function doorAt(S) {
  for (const id of S.visitorIds) { const v = S.visitors[id]; if (isLandlord(v) && v.state === 'husk') return cellAt(v.x, v.z); }
  return -1;
}
// the week's tally for the last card: homecomings, the oldest Thing on the shelf or in the jar, how many the Landlord laid
export function weekTally(S) {
  let oldest = 0;
  for (const id of S.shelf.concat(S.jar ? [S.jar] : [])) if (id && (!oldest || S.things[id].gen > S.things[oldest].gen)) oldest = id;
  let laid = 0;
  for (const id of S.visitorIds) if (isLandlord(S.visitors[id])) laid = Math.max(laid, 12 - S.visitors[id].stack.length);
  return { homecomings: S.stats.homecomings, throws: S.stats.throws, emptied: S.stats.emptied, oldest, laid, attempt: S.attempt };
}
