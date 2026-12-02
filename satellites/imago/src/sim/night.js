// Phases and dawn (handoff section 8).
import { PHASE } from './rules.js';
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
  ev(S, { t: 'dawn' });
}
