// Guests and their moods (handoff section 7, "Guests"). A guest is Polite for 600 ticks, Bored for 450, then Up to something:
// its mischief once, with a 60 tick tell, then it walks back onto the plain and rests (parked). One big rudeness a night (Proper).
import { DOOR_CELL } from './fixed.js';
import { BECOME, POLITE, BORED, TELL, RUSH } from './rules.js';
import { ev } from './world.js';
import { become, makeFixture } from './contacts.js';
import { arrive, findCell, restAt } from './place.js';
import { isContainer } from './containers.js';
import { GLASS_NIGHT } from './rules.js';

export function moodOf(S, t) {
  if (t.gTell) return 'up';
  const a = S.tick - t.gArr;
  return a < POLITE ? 'polite' : a < POLITE + BORED ? 'bored' : 'up';
}
export function joinGuests(S, t) {
  t.owner = { k: 'guest' };
  t.mode = 'wait'; t.cell = -1; t.tx = -1; t.tz = -1;
  t.gArr = S.tick; t.gTell = null; t.parked = false;
  S.guests.push(t.id);
}
const freeSlot = (S) => S.shelf.indexOf(0);
// the shelf Things a Spare Room may point at: anything that is not itself a container
export function pointable(S, slot) {
  const id = S.shelf[slot];
  return !!id && !isContainer(S.things[id]);
}
function defaultPoint(S) { for (let i = 0; i < S.shelf.length; i++) if (pointable(S, i)) return i; return -1; }

export function mischiefOf(S, t) {
  if (t.pay.length && freeSlot(S) < 0) return 'unpack';
  if (t.variant === 'The Spare Room' && !t.pay.length) return S.tools.shelf.sat.length ? 'none' : 'room';
  if (t.fam === 'Egg') return 'hatch';
  if (t.fam === 'Bone') return 'rattle';
  if (t.fam === 'Tuber') return 'sack';
  if (t.fam === 'Fish' && S.night >= GLASS_NIGHT && !S.tools.glass.sat.length && !S.glass.drunk) return 'drink'; // M6b: a Fish with legs drinks the glass
  return 'none'; // a Plant with legs needs the flower box (STUBS); a plain Walker has no mischief
}
const leaveGuests = (S, t) => { const i = S.guests.indexOf(t.id); if (i >= 0) S.guests.splice(i, 1); t.gTell = null; };

// it walks back onto the plain and rests, parked (row 0, the door's cell, by the placement rule)
export function walkBack(S, t) {
  leaveGuests(S, t);
  t.parked = true;
  const cell = arrive(S, t, DOOR_CELL);
  ev(S, { t: 'leave', id: t.id, cell });
}

function doMischief(S, t) {
  const kind = t.gTell.kind;
  ev(S, { t: 'mischief', id: t.id, kind });
  if (kind === 'hatch') {
    // hatches on the sill, unsupervised: Something Else, which joins the queue again as a Polite guest
    leaveGuests(S, t);
    t.changedAt = -1;
    become(S, t, 'Time');
    joinGuests(S, t);
    return;
  }
  if (kind === 'rattle') {
    // the nearest visitor walks toward the house (double speed) for 3 s; the Bone settles as a Rib Fence in row 0
    let best = null, bd = 0;
    for (const vid of S.visitorIds) {
      const v = S.visitors[vid];
      if (v.state !== 'walk') continue;
      const d = Math.abs(v.x - (3 * 65536 + 32768)) + v.z;
      if (!best || d < bd) { best = v; bd = d; }
    }
    if (best) { best.rushUntil = S.tick + RUSH; ev(S, { t: 'rush', visitor: best.id, until: best.rushUntil }); }
    leaveGuests(S, t);
    t.parked = true;
    const cell = findCell(S, DOOR_CELL, DOOR_CELL, true);
    if (cell < 0) { arrive(S, t, DOOR_CELL); return; }
    restAt(S, t, cell, true);
    if (makeFixture(S, t, BECOME.Bone.Soil, 'mischief', DOOR_CELL) !== true) ev(S, { t: 'leave', id: t.id, cell });
    return;
  }
  if (kind === 'sack') {
    // wears the sack as a sleeping bag: one of the next five potatoes has legs (which one is fixed and shown)
    S.sackLegs = { by: t.id, left: 1 + (t.id % 5) };
    ev(S, { t: 'sackLegs', by: t.id, left: S.sackLegs.left });
    walkBack(S, t);
    return;
  }
  if (kind === 'room') {
    if (S.tools.shelf.sat.length) { walkBack(S, t); return; }
    let slot = t.gTell.slot;
    if (slot < 0 || !pointable(S, slot)) slot = defaultPoint(S);
    leaveGuests(S, t);
    if (slot >= 0) {
      const p = S.things[S.shelf[slot]];
      p.owner = { k: 'in', at: t.id };
      t.pay = [p.id];
      ev(S, { t: 'tuck', id: t.id, passenger: p.id, slot });
    } else {
      slot = freeSlot(S);
      if (slot < 0) { walkBack(S, t); return; }
    }
    t.owner = { k: 'shelf', at: slot };
    t.gen++;
    S.shelf[slot] = t.id;
    S.stats.homecomings++;
    ev(S, { t: 'home', id: t.id, slot, gen: t.gen });
    return;
  }
  if (kind === 'drink') {
    // drinks the glass, then becomes the glass: the next pour leaves one Fish on its middle cell after the rain (water.js)
    S.glass.drunk = t.id;
    ev(S, { t: 'drink', id: t.id });
    walkBack(S, t);
    return;
  }
  if (kind === 'unpack') {
    // unpacks its luggage on the sill: the payload joins the queue as a Polite guest
    const p = S.things[t.pay.shift()];
    joinGuests(S, p);
    ev(S, { t: 'unpack', id: t.id, passenger: p.id });
    walkBack(S, t);
    return;
  }
  walkBack(S, t);
}

export function guestStep(S) {
  for (const id of S.guests.slice()) {
    if (S.guests.indexOf(id) < 0) continue;
    const t = S.things[id];
    const a = S.tick - t.gArr;
    if (a === POLITE) ev(S, { t: 'bored', id });
    if (a < POLITE + BORED) continue;
    if (!t.gTell) {
      const kind = S.rude >= S.rudeMax ? 'none' : mischiefOf(S, t);
      if (kind === 'none') { walkBack(S, t); continue; }
      S.rude++;
      t.gTell = { kind, at: S.tick + TELL, slot: kind === 'room' ? defaultPoint(S) : -1 };
      ev(S, { t: 'tell', id, kind, at: t.gTell.at, slot: t.gTell.slot });
      continue;
    }
    if (S.tick >= t.gTell.at) doMischief(S, t);
  }
}
