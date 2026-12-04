// The only inputs. check() never changes anything; apply() logs what it accepts.
import { CELLS } from './fixed.js';
import { FLIGHT, RECOVERY, PHASE, LAMP_NIGHT, FINGER_NIGHT, GLASS_NIGHT, BREATH_NIGHT, CLOCK_NIGHT, SACK_READY, ECHO_MELT, DAWN_PACK } from './rules.js';
import { touch } from './levers.js';
import { windClock, clockReady, toJar } from './clock.js';
import { sackEyes } from './eaters.js';
import { ROWS } from './fixed.js';
import { blow } from './wind.js';
import { pour, glassFull } from './water.js';
import { press, pressTarget } from './finger.js';
import { placeLamp } from './light.js';
import { record } from './echo.js';
import { newThing, ev } from './world.js';
import { pointable } from './guests.js';
import { canNext, nextNight, canAgain, againNight } from './night.js';
// the guest whose Spare Room tell is running (the first, in order of arrival)
export function roomTelling(S) { for (const id of S.guests) { const g = S.things[id]; if (g.gTell && g.gTell.kind === 'room' && S.tick < g.gTell.at) return g; } return null; }

const okCell = (c) => Number.isInteger(c) && c >= 0 && c < CELLS;
export function check(S, cmd) {
  if (!cmd) return false;
  if (cmd.k === 'next') return canNext(S);
  if (cmd.k === 'again') return canAgain(S); // night seven: the room turned; the same night again from the board as it stood
  if (S.over) return false;
  if (cmd.k === 'latch') return typeof cmd.open === 'boolean' && !S.tools.latch.sat.length; // a twin on the latch: it is stuck as it is
  // M6a: from night three, the finger not sat on, its recovery run out, and the press touching a Thing (else it is refused: the
  // token shakes and no recovery is spent)
  if (cmd.k === 'press') return S.night >= FINGER_NIGHT && okCell(cmd.cell) && !S.tools.finger.sat.length && S.tick >= S.finger.readyAt && S.tick < PHASE.dawn && pressTarget(S, cmd.cell) > 0;
  // M6b: from night four, the glass not sat on and full
  if (cmd.k === 'pour') return S.night >= GLASS_NIGHT && okCell(cmd.cell) && !S.tools.glass.sat.length && glassFull(S) && S.tick < PHASE.dawn;
  // night five: the breath not sat on, its recovery run out; a cell and one of four directions (wind.js DIRS)
  if (cmd.k === 'gust') return S.night >= BREATH_NIGHT && okCell(cmd.cell) && Number.isInteger(cmd.dir) && cmd.dir >= 0 && cmd.dir < 4 && !S.tools.breath.sat.length && S.tick >= S.breath.readyAt && S.tick < PHASE.dawn;
  // night six: the clock (a row; not sat on, wound) and the jar (a shelf Thing goes in when the jar is empty)
  if (cmd.k === 'clock') return S.night >= CLOCK_NIGHT && Number.isInteger(cmd.row) && cmd.row >= 0 && cmd.row < ROWS && !S.tools.clock.sat.length && clockReady(S) && S.tick < PHASE.dawn;
  if (cmd.k === 'jar') return S.night >= CLOCK_NIGHT && !S.jar && Number.isInteger(cmd.from) && cmd.from >= 0 && cmd.from < S.shelf.length && S.shelf[cmd.from] !== 0 && !S.tools.shelf.sat.length;
  if (cmd.k === 'admit') return S.guests.indexOf(cmd.id) >= 0;
  if (cmd.k === 'point') return Number.isInteger(cmd.slot) && cmd.slot >= 0 && cmd.slot < S.shelf.length && !!roomTelling(S) && pointable(S, cmd.slot);
  if (cmd.k === 'lamp') return S.night >= LAMP_NIGHT && okCell(cmd.cell) && !S.tools.lamp.sat.length && S.tick < PHASE.dawn;
  if (cmd.k !== 'throw') return false;
  if (S.tick < S.throwReadyAt) return false;
  if (S.tick + FLIGHT >= PHASE.dawn) return false;
  if (!cmd.roof && !okCell(cmd.cell)) return false;
  if (cmd.from === 'jar') return S.night >= CLOCK_NIGHT && S.jar !== 0; // night six: the kept Thing, thrown like a shelf Thing
  // never refused for the 64 cap: past it the potato waits as a dusk parcel after its impact. Lever E: a sack not ready yet
  if (cmd.from === 'sack') return !SACK_READY || S.tick >= (S.sackReadyAt || 0);
  if (!Number.isInteger(cmd.from) || cmd.from < 0 || cmd.from >= S.shelf.length) return false;
  if (S.tools.shelf.sat.length) return false;
  return S.shelf[cmd.from] !== 0;
}
export function apply(S, cmd) {
  if (!check(S, cmd)) return false;
  let t = null; // a throw: the Thing thrown
  if (cmd.k === 'next') { nextNight(S); S.log.tonight.push({ tick: 0, k: 'next' }); return true; }
  if (cmd.k === 'again') { againNight(S); S.log.tonight.push({ tick: 0, k: 'again' }); return true; }
  if (cmd.k === 'latch') { S.latchOpen = cmd.open; if (cmd.open && S.admitAt < S.tick) S.admitAt = S.tick; ev(S, { t: 'latch', open: cmd.open }); }
  else if (cmd.k === 'lamp') placeLamp(S, cmd.cell);
  else if (cmd.k === 'press') press(S, cmd.cell); // not a throw: not in the sky's draft, no flight
  else if (cmd.k === 'pour') pour(S, cmd.cell); // not a throw: not in the sky's draft, no flight
  else if (cmd.k === 'gust') blow(S, cmd.cell, cmd.dir); // not a throw: not in the sky's draft, no flight
  else if (cmd.k === 'clock') windClock(S, cmd.row); // night six: not a throw
  else if (cmd.k === 'jar') toJar(S, cmd.from); // night six
  else if (cmd.k === 'admit') { S.admitNext = cmd.id; }
  else if (cmd.k === 'point') { const g = roomTelling(S); g.gTell.slot = cmd.slot; ev(S, { t: 'point', id: g.id, slot: cmd.slot }); }
  else {
    if (cmd.from === 'sack') {
      // the oldest potato that rolled home comes out first (same id, same mark); only an empty sack makes a new one
      if (S.sack.length) { t = S.things[S.sack.shift()]; ev(S, { t: 'sackOut', id: t.id }); } else t = newThing(S, 'Tuber');
      // the Tuber guest's souvenir: one of the next five potatoes is born Legged
      sackEyes(S, t); // night six: a Bent sack opens every third potato's eyes
      if (S.sackLegs) { S.sackLegs.left--; if (S.sackLegs.left === 0) { t.traits = ['Legged']; S.sackLegs = null; ev(S, { t: 'leggedPotato', id: t.id }); } }
    }
    else if (cmd.from === 'jar') { t = S.things[S.jar]; S.jar = 0; } // night six
    else { t = S.things[S.shelf[cmd.from]]; S.shelf[cmd.from] = 0; }
    record(S, t, cmd); // the Upper Room's log (echo.js)
    t.owner = { k: 'flight', at: S.tick + FLIGHT };
    t.mode = 'fly'; t.cell = -1; t.parked = false;
    const f = { id: t.id, from: cmd.from, land: S.tick + FLIGHT };
    if (cmd.roof) f.roof = true; else f.cell = cmd.cell;
    S.flights.push(f);
    S.throwReadyAt = S.tick + RECOVERY;
    if (SACK_READY && cmd.from === 'sack') S.sackReadyAt = S.tick + SACK_READY; // lever E: the shelf is ready after RECOVERY, the sack after this
    S.stats.throws++;
    if (cmd.roof) S.stats.roofThrows++;
    ev(S, { t: 'throw', id: t.id, from: cmd.from, cell: cmd.roof ? -1 : cmd.cell, roof: !!cmd.roof, land: f.land });
  }
  if (ECHO_MELT || DAWN_PACK) touch(S, cmd, t); // levers A and C: what this command touched is marked for tonight (levers.js)
  const rec = { tick: S.tick, k: cmd.k };
  for (const key of ['from', 'cell', 'roof', 'open', 'id', 'slot', 'dir', 'row']) if (cmd[key] !== undefined) rec[key] = cmd[key];
  S.log.tonight.push(rec);
  return true;
}
