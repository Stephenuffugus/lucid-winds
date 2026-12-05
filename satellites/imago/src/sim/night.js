// Phases and dawn (handoff section 8).
import { PHASE, BROOD } from './rules.js';
import { NIGHT } from './fixed.js';
import { scheduleFor, WEEK } from './nights/index.js';
import { commitSky } from './echo.js';
import { become, unfix, onSalt } from './contacts.js';
import { ev } from './world.js';
import { ashore, waterDawn } from './water.js';
import { spillStep } from './containers.js';
import { windDawn } from './wind.js';
import { wellsReturn } from './eaters.js';
import { meltEchoes, packFixtures } from './levers.js';

export function phaseOf(tick) {
  return tick >= PHASE.dawn ? 'dawn' : tick >= PHASE.small ? 'small' : tick >= PHASE.visit ? 'visit' : 'dusk';
}
// A plain potato resting on the plain rolls home to the sack at dawn (the director's ruling, 2 Dec: "everything comes home, even
// the potatoes"): Tuber, no variant, no traits, carrying nothing, not a fixture.
export const rollsHome = (t) => t.owner.k === 'world' && t.mode === 'rest' && !t.fix && t.fam === 'Tuber' && !t.variant && !t.traits.length && !t.pay.length;
export function toSack(S, t) {
  if (t.cell >= 0 && S.occ[t.cell] === t.id) S.occ[t.cell] = 0;
  t.owner = { k: 'sack' };
  t.mode = 'wait'; t.cell = -1; t.tx = -1; t.tz = -1; t.parked = false; t.follow = null;
  t.latch = { soil: false, water: false, light: false, gust: 0 }; // as a fresh rest will have them when it comes out
  S.sack.push(t.id);
  S.sack.sort((a, b) => a - b); // oldest (lowest id) first
}
// Dawn: timed fixtures curl up; then the plain potatoes roll home; then everything still outside gets exactly one Time step;
// visitors become dormant tokens.
export function dawn(S) {
  // what rests on Salt does not take the dawn's Time step, though the Salt itself curls up first (M6a; handoff: an Egg on Salt waits for ever)
  S.clock.sorry = null; // night six: a Bent clock's sorry not yet run out at dawn turns nothing back
  windDawn(S); // night five: what is gliding comes down where it is, before anything else at dawn
  meltEchoes(S); // lever A (off unless switched on): an echo nothing picked up tonight melts back into the sky
  const kept = new Set(S.thingIds.filter((id) => onSalt(S, S.things[id])));
  for (const id of S.thingIds) { const t = S.things[id]; if (t.fix && t.fix.until > 0) unfix(S, t); }
  packFixtures(S); // lever C (off unless switched on): the permanent fixtures the player left alone tonight are packed
  let home = 0;
  for (const id of S.thingIds) { const t = S.things[id]; if (rollsHome(t)) { toSack(S, t); home++; } }
  S.sackHome = home;
  if (home) ev(S, { t: 'rollHome', n: home });
  const outside = S.thingIds.filter((id) => { const t = S.things[id]; return t.owner.k === 'world' && !t.fix && !kept.has(id); });
  for (const id of outside) { ashore(S, S.things[id]); become(S, S.things[id], 'Time'); } // a Lifeboat sets its passenger down first (M6b)
  spillStep(S); waterDawn(S); // what stopped being a container or a coat at this step lets its passengers out (M6b)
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
export const canNext = (S) => S.over && !S.turned && S.night < WEEK;
export function nextNight(S) {
  S.night++;
  S.log.last = S.log.tonight;
  startNight(S);
  ev(S, { t: 'night', n: S.night });
}
// Night seven: {k:"again"} after the room turned (handoff 7, losing a night): the same night restarts with the board as it stood at
// the turn. The intruders are already dormant tokens (landlord.js turnRoom); the shelf, the jar, guests and Bent tools are as they
// were; yesterday's sky falls again; the failed attempt's throws were dropped from the draft. The schedule comes again, Landlord too.
export const canAgain = (S) => S.over && !!S.turned;
export function againNight(S) {
  S.turned = null;
  S.attempt = (S.attempt || 1) + 1;
  startNight(S);
  ev(S, { t: 'again', n: S.night, attempt: S.attempt });
}
// A night starts on the plain as it stands. Every timer kept as a tick moves back by the length of the night just played (a whole
// night, or up to the turn) so it means the same thing.
function startNight(S) {
  const end = S.tick;
  const back = (v) => (v > 0 ? v - end : v);
  S.tick = 0; S.over = false; S.phase = 'dusk';
  S.schedule = scheduleFor(S.night);
  S.visitorParcels = [];
  S.throwReadyAt = 0; S.admitAt = 0; S.admitNext = 0; S.rude = 0;
  if (S.sackReadyAt) S.sackReadyAt = 0; // lever E (only a world that played with it on has one)
  S.flights = []; S.shadows = [];
  S.log.tonight = [];
  for (const id of S.thingIds) {
    const t = S.things[id];
    t.driftAt = 0; t.coatAt = Math.max(0, back(t.coatAt)); // M6b
    if (t.fix && t.fix.grow) { t.fix.grow.nextAt = Math.max(0, back(t.fix.grow.nextAt)); t.fix.nextLay = Math.max(0, back(t.fix.nextLay || 0)); }
    // night seven: after a turned room no dawn curled the timed fixtures up; one that lasts a while keeps the time it had left (one
    // that lasts until dawn still does). After a whole night there are none (dawn curls them all).
    if (t.fix && t.fix.until > 0 && t.fix.until !== PHASE.dawn) t.fix.until = Math.max(1, back(t.fix.until));
    t.changedAt = -1; t.epStart = back(t.epStart); t.settle = back(t.settle); t.slowUntil = back(t.slowUntil); t.turnUntil = back(t.turnUntil);
    if (t.owner.k === 'guest') { t.gArr = 0; t.gTell = null; } // guests who waited outside start the new dusk Polite
    if (t.fix && t.fix.produce) {
      const p = t.fix.produce;
      p.nextAt = Math.max(0, back(p.nextAt));
      if (t.fix.ret === t.fam) { p.made = 0; t.produced = 0; } // a Tree drops three a night; a Nest's three are three in all
    }
  }
  for (const r of Object.keys(S.brood)) S.brood[r] = BROOD; // a brood budget is 12 extra descendants per night (handoff 4.10)
  // M6b: the glass's refill carries over; rain does not, but a drunk glass's Fish not yet left comes with the next pour
  S.glass.readyAt = Math.max(0, back(S.glass.readyAt)); S.glass.at = -1; S.glass.cell = -1;
  for (const r of S.rains) if (r.fish) S.glass.drunk = r.fish;
  S.rains = [];
  S.clock.readyAt = Math.max(0, back(S.clock.readyAt)); S.clock.at = -1; S.clock.row = -1; S.clock.sorry = null; // night six
  for (const vid of S.visitorIds) S.visitors[vid].aged = S.visitors[vid].aged || [];
  wellsReturn(S); // night six: what fell down a well comes back at dusk
  S.gusts = []; S.breath.readyAt = Math.max(0, back(S.breath.readyAt)); S.breath.at = -1; S.breath.cell = -1; // night five
  S.finger.readyAt = Math.max(0, back(S.finger.readyAt)); S.finger.at = -1; S.finger.cell = -1; S.finger.id = 0;
  const cy = S.tools.shelf.cycle;
  if (cy) cy.at = Math.max(0, back(cy.at));
  S.events = [];
}
