// Levers A and C (the rules builder, 3 Dec; NOTES "The three levers"). Both switches are off in rules.js; nothing here runs then.
// A, ECHO_MELT: an echo that nothing picked up on the night it fell melts back into the sky at dawn: owner {k:"sky"}, kept in
// S.melted (so nothing is lost and nothing is copied), event melt {id}. Picked up = it hit a visitor when it fell (impact.js),
// it changed form at all (its lineage grew: soil taken, lit, wet, blown, pressed, aged, ...), it carries a passenger, or the
// player's command touched it. Only an echo resting on the plain or waiting as a parcel melts; one walking is on its way home.
// C, DAWN_PACK: at dawn every permanent fixture (a Tree, a Nest, The Previous Version, Coral, The Apology) the player did not
// touch all night is packed into a dormant token: off the plain, owner {k:"packed", at: its first cell}, kept in S.packed with its
// fixture in t.packed (the screen that places it again at dusk is not built). Event pack {id, kind}.
// A touch (both): the Thing a throw threw, and whatever rests on the cells a command aimed at: a throw's target cell, a press, a
// pour's rain, a gust's line, a wound clock's row, the lamp's patch where it was put. Marked t.touched = the night.
import { COLS, cellOf } from './fixed.js';
import { ECHO_MELT, DAWN_PACK } from './rules.js';
import { ev } from './world.js';
import { rainCells } from './water.js';
import { gustCells } from './wind.js';
import { lampCells } from './light.js';

function cellsOf(S, cmd) {
  if (cmd.k === 'throw') return cmd.roof ? [] : [cmd.cell];
  if (cmd.k === 'press') return [cmd.cell];
  if (cmd.k === 'pour') return rainCells(cmd.cell, S.glass.bent);
  if (cmd.k === 'gust') return gustCells(cmd.cell, cmd.dir, S.breath.bent);
  if (cmd.k === 'lamp') return lampCells(S);
  if (cmd.k === 'clock') { const out = []; for (let c = 0; c < COLS; c++) out.push(cellOf(c, cmd.row)); return out; }
  return [];
}
// called once per accepted command (commands.js), never per tick
export function touch(S, cmd, thrown) {
  if (thrown) thrown.touched = S.night;
  for (const c of cellsOf(S, cmd)) {
    if (S.occ[c]) S.things[S.occ[c]].touched = S.night;
    if (S.ter[c].k === 'fix') S.things[S.ter[c].id].touched = S.night;
  }
}
// echo.js: an echo remembers the night it fell and its lineage's length then
export function fell(S, t) { if (ECHO_MELT) { t.fellN = S.night; t.fellLen = t.lineage.length; } }

// dawn, first (night.js): before anything curls up, rolls home or ages
export function meltEchoes(S) {
  if (!ECHO_MELT) return;
  const melt = [];
  for (const id of S.thingIds) {
    const t = S.things[id];
    if (!t.echoOf || t.fellN !== S.night || t.picked || t.touched === S.night || t.pay.length || t.lineage.length !== t.fellLen) continue;
    const resting = t.owner.k === 'world' && t.mode === 'rest' && !t.fix;
    if (resting || t.owner.k === 'parcel') melt.push(t);
  }
  if (!melt.length) return;
  if (!S.melted) S.melted = [];
  const gone = new Set();
  for (const t of melt) {
    if (t.owner.k === 'world' && S.occ[t.cell] === t.id) S.occ[t.cell] = 0;
    else gone.add(t.id);
    t.owner = { k: 'sky' };
    t.mode = 'wait'; t.cell = -1; t.tx = -1; t.tz = -1; t.parked = false; t.follow = null;
    S.melted.push(t.id);
    ev(S, { t: 'melt', id: t.id });
  }
  if (gone.size) S.parcels = S.parcels.filter((id) => !gone.has(id));
}

// dawn, after the timed fixtures curl up and before the Time step (night.js): what the night left alone is packed
export function packFixtures(S) {
  if (!DAWN_PACK) return;
  for (const id of S.thingIds) {
    const t = S.things[id], f = t.fix;
    if (!f || f.until !== 0 || t.owner.k !== 'world' || t.touched === S.night || t.pay.length) continue;
    for (const n of f.cells) {
      if (f.layer === 'occ' && S.occ[n] === t.id) S.occ[n] = 0;
      if (f.layer === 'ter' && S.ter[n].k === 'fix' && S.ter[n].id === t.id) S.ter[n] = { k: 'soil' };
    }
    if (f.blocks) S.fieldDirty = true;
    t.packed = f; t.fix = null;
    t.owner = { k: 'packed', at: f.cells[0] };
    t.mode = 'wait'; t.cell = -1; t.tx = -1; t.tz = -1; t.parked = false; t.follow = null;
    if (!S.packed) S.packed = [];
    S.packed.push(t.id);
    ev(S, { t: 'pack', id: t.id, kind: f.kind });
  }
}
