// The only inputs. check() never changes anything; apply() logs what it accepts.
import { CELLS } from './fixed.js';
import { FLIGHT, RECOVERY, PHASE, MAX_THINGS } from './rules.js';
import { newThing, activeCount, ev } from './world.js';

const okCell = (c) => Number.isInteger(c) && c >= 0 && c < CELLS;
export function check(S, cmd) {
  if (!cmd || S.over) return false;
  if (cmd.k === 'latch') return typeof cmd.open === 'boolean';
  if (cmd.k === 'admit') return S.guests.indexOf(cmd.id) >= 0;
  if (cmd.k !== 'throw') return false;
  if (S.tick < S.throwReadyAt) return false;
  if (S.tick + FLIGHT >= PHASE.dawn) return false;
  if (!cmd.roof && !okCell(cmd.cell)) return false;
  if (cmd.from === 'sack') return activeCount(S) < MAX_THINGS;
  if (!Number.isInteger(cmd.from) || cmd.from < 0 || cmd.from > 6) return false;
  if (S.tools.shelf.sat.length) return false;
  return S.shelf[cmd.from] !== 0;
}
export function apply(S, cmd) {
  if (!check(S, cmd)) return false;
  if (cmd.k === 'latch') { S.latchOpen = cmd.open; if (cmd.open && S.admitAt < S.tick) S.admitAt = S.tick; ev(S, { t: 'latch', open: cmd.open }); }
  else if (cmd.k === 'admit') { S.admitNext = cmd.id; }
  else {
    let t;
    if (cmd.from === 'sack') t = newThing(S, 'Tuber');
    else { t = S.things[S.shelf[cmd.from]]; S.shelf[cmd.from] = 0; }
    t.owner = { k: 'flight', at: S.tick + FLIGHT };
    t.mode = 'fly'; t.cell = -1;
    const f = { id: t.id, from: cmd.from, land: S.tick + FLIGHT };
    if (cmd.roof) f.roof = true; else f.cell = cmd.cell;
    S.flights.push(f);
    S.throwReadyAt = S.tick + RECOVERY;
    S.stats.throws++;
    if (cmd.roof) S.stats.roofThrows++;
    ev(S, { t: 'throw', id: t.id, from: cmd.from, cell: cmd.roof ? -1 : cmd.cell, roof: !!cmd.roof, land: f.land });
  }
  const rec = { tick: S.tick, k: cmd.k };
  for (const key of ['from', 'cell', 'roof', 'open', 'id']) if (cmd[key] !== undefined) rec[key] = cmd[key];
  S.log.tonight.push(rec);
  return true;
}
