// Phases and dawn (handoff section 8).
import { PHASE, BROOD } from './rules.js';
import { NIGHT } from './fixed.js';
import { scheduleFor, WEEK } from './nights/index.js';
import { commitSky } from './echo.js';
import { become, unfix } from './contacts.js';
import { ev } from './world.js';

export function phaseOf(tick) {
  return tick >= PHASE.dawn ? 'dawn' : tick >= PHASE.small ? 'small' : tick >= PHASE.visit ? 'visit' : 'dusk';
}
// Dawn: everything outside gets exactly one Time step; timed fixtures curl up; visitors become dormant tokens.
export function dawn(S) {
  const outside = S.thingIds.filter((id) => { const t = S.things[id]; return t.owner.k === 'world' && !t.fix; });
  for (const id of outside) become(S, S.things[id], 'Time');
  for (const id of S.thingIds) { const t = S.things[id]; if (t.fix && t.fix.until > 0) unfix(S, t); }
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.state === 'walk' || v.state === 'sit') v.state = 'dormant';
  }
  for (const tool of Object.keys(S.tools)) S.tools[tool].sat = [];
  commitSky(S);
  ev(S, { t: 'dawn' });
}

// {k:"next"}: the next night on the SAME plain (handoff 8). The tick starts again at 0; Things, fixtures, husks, the shelf, Bent
// state and guests carry over; every timer kept as a tick is moved back by one night so it means the same thing. Ids never restart.
// Dormant visitors stay dormant (their Things inside them, owned); arrivals that waited past 12 visitors are dropped (no Thing exists).
export const canNext = (S) => S.over && S.night < WEEK;
export function nextNight(S) {
  const back = (v) => (v > 0 ? v - NIGHT : v);
  S.night++;
  S.tick = 0; S.over = false; S.phase = 'dusk';
  S.schedule = scheduleFor(S.night);
  S.visitorParcels = [];
  S.throwReadyAt = 0; S.admitAt = 0; S.admitNext = 0; S.rude = 0;
  S.flights = []; S.shadows = [];
  S.log.last = S.log.tonight; S.log.tonight = [];
  for (const id of S.thingIds) {
    const t = S.things[id];
    t.changedAt = -1; t.epStart = back(t.epStart); t.settle = back(t.settle); t.slowUntil = back(t.slowUntil); t.turnUntil = back(t.turnUntil);
    if (t.owner.k === 'guest') { t.gArr = 0; t.gTell = null; } // guests who waited outside start the new dusk Polite
    if (t.fix && t.fix.produce) {
      const p = t.fix.produce;
      p.nextAt = Math.max(0, back(p.nextAt));
      if (t.fix.ret === t.fam) { p.made = 0; t.produced = 0; } // a Tree drops three a night; a Nest's three are three in all
    }
  }
  for (const r of Object.keys(S.brood)) S.brood[r] = BROOD; // a brood budget is 12 extra descendants per night (handoff 4.10)
  const cy = S.tools.shelf.cycle;
  if (cy) cy.at = Math.max(0, back(cy.at));
  S.events = [];
  ev(S, { t: 'night', n: S.night });
}
