// The Upper Room (handoff 9): every throw from the shelf or the sack onto the plain or the roof is written into tonight's draft
// (S.draft); at dawn the draft is committed as tomorrow's sky (S.sky). Night 2 rehearses (a hand, nothing falls); from night 3
// each entry falls again: a NEW Thing from the snapshot, on the same cell at the same tick, three cells wide.
import { COLS, colOf, rowOf, cellOf } from './fixed.js';
import { newThing, ev } from './world.js';
import { fell } from './levers.js';

export const HAND_BEFORE = 60;   // the hand-shaped shadow crosses the window 2 s before
export const SKY_LAST = 6840;    // the last throw that counts for tomorrow's sky is at 228 s (handoff 8)
export const ECHO_NIGHT = 3;     // real echoes begin on night 3; night 2 only rehearses

// the Thing as it was at the moment of the throw (no passenger: a copy of what it carried would be a second copy of a Thing)
const snapOf = (t) => ({ fam: t.fam, variant: t.variant, traits: t.traits.slice(), gen: t.gen, lineage: t.lineage.map((l) => l.slice()), mark: t.mark, knock: t.knock });

// called by commands.js for an accepted throw, before the Thing leaves its slot or the sack
export function record(S, t, cmd) {
  if (S.tick > SKY_LAST) return;
  S.draft.push({ throwId: t.id, tick: S.tick, cell: cmd.roof ? -1 : cmd.cell, roof: !!cmd.roof, source: cmd.from === 'sack' ? 'sack' : 'shelf', snap: snapOf(t) });
}
// dawn: the draft becomes tomorrow's sky
export function commitSky(S) { S.sky = S.draft; S.draft = []; }

// a footprint three cells wide, centred on the cell, clipped at the edges (whatever the generation)
export function echoFootprint(cell) {
  const c0 = colOf(cell), r = rowOf(cell), out = [];
  for (let c = c0 - 1; c <= c0 + 1; c++) if (c >= 0 && c < COLS) out.push(cellOf(c, r));
  return out;
}

// Step 1, before the flights land: hands for entries 60 ticks ahead; from night 3, echoes made and dropped this very tick.
export function skyStep(S) {
  if (!S.sky.length || S.night < 2) return;
  for (let i = 0; i < S.sky.length; i++) {
    const e = S.sky[i];
    if (e.tick - HAND_BEFORE === S.tick) ev(S, { t: 'hand', cell: e.cell, roof: e.roof, at: e.tick, rehearsal: S.night < ECHO_NIGHT });
    if (S.night < ECHO_NIGHT || e.tick !== S.tick) continue;
    // an echo always falls at its second, whatever the count (it is weather); at the cap it waits as a dusk parcel after its impact
    const s = e.snap;
    const t = newThing(S, s.fam, { variant: s.variant, traits: s.traits, gen: s.gen });
    t.lineage = s.lineage.map((l) => l.slice());
    t.mark = s.mark; t.knock = s.knock; t.echoOf = e.throwId;
    fell(S, t); // lever A (levers.js)
    t.owner = { k: 'flight', at: S.tick };
    t.mode = 'fly'; t.cell = -1;
    const f = { id: t.id, from: 'sky', land: S.tick, echo: true };
    if (e.roof) f.roof = true; else f.cell = e.cell;
    S.flights.push(f);
    ev(S, { t: 'echo', id: t.id, of: e.throwId, cell: e.cell, roof: e.roof });
  }
}
