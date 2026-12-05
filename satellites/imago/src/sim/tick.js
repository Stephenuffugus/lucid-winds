// One tick, in the handoff's order (ENGINEERING 3.3).
import { NIGHT } from './fixed.js';
import { PHASE } from './rules.js';
import { apply } from './commands.js';
import { spawnStep } from './visitors.js';
import { landFlights, bentStep } from './impact.js';
import { admitStep } from './home.js';
import { guestStep } from './guests.js';
import { soilStep, ageStep, fixtureStep, copyStep } from './contacts.js';
import { moveStep } from './movers.js';
import { parcelStep } from './place.js';
import { spillStep } from './containers.js';
import { phaseOf, dawn } from './night.js';
import { lightStep } from './light.js';
import { skyStep } from './echo.js';
import { waterStep, coralStep, boatStep } from './water.js';
import { windStep, glideStep } from './wind.js';
import { clockStep } from './clock.js';
import { creditorStep, appetiteStep } from './eaters.js';

export function step(S, cmds) {
  if (S.over) { // only {k:"next"} is heard after dawn; it starts the next night and that call ticks nothing
    S.events = [];
    if (cmds) for (const c of cmds) if (c.k === 'next' || c.k === 'again') apply(S, c);
    return;
  }
  S.events = [];
  if (cmds) for (const c of cmds) apply(S, c);
  S.phase = phaseOf(S.tick);
  if (S.tick === PHASE.dawn) dawn(S);
  if (S.phase !== 'dawn') {
    clockStep(S); // night six: a Bent clock's sorry runs out
    spawnStep(S);
    skyStep(S);
    landFlights(S);
    admitStep(S);
    bentStep(S);
    guestStep(S);
    copyStep(S);
    creditorStep(S); // night six: a body contact
    lightStep(S);
    waterStep(S);
    windStep(S);
    soilStep(S);
    ageStep(S);
    moveStep(S);
    appetiteStep(S); // night six: eats what rests on its path; inside out on Salt
    glideStep(S);
    coralStep(S);
    fixtureStep(S);
    parcelStep(S);
    boatStep(S);
    spillStep(S);
  }
  S.tick++;
  if (S.tick >= NIGHT || S.turned) { S.over = true; S.events.push({ t: 'over' }); } // night seven: a turned room ends the night at once
}
// Play a whole command list ({tick, ...cmd}) up to a tick.
export function run(S, commands, until) {
  const byTick = new Map();
  for (const c of commands) { if (!byTick.has(c.tick)) byTick.set(c.tick, []); byTick.get(c.tick).push(c); }
  while (S.tick < until && !S.over) step(S, byTick.get(S.tick));
  return S;
}
