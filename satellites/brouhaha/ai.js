/* The rival. It sees what a player sees, later than a player would, and forgets on purpose.
   level 0 easy, 1 fair, 2 mean, 3 perfect-ish (for balance sims).
   bait: how easily it falls for a player who stands off, guards or has just hopped back. It then spends a smaller special out of
   nothing, after a tell a thumb can read. Easy rivals fall often, mean ones seldom, nobody never.
   link: how often its last blow, the one that knocks you down, runs straight into a special. */
import { rng, gap, foe, canSpecial, free, reeling, cap, emit } from './sim.js';
const PRESS = { L: 'light', U: 'up' };
const LV = [
  { react: 26, guard: .30, parry: .04, dodge: .10, chain: .80, idle: [50, 120], punish: .30, spec: .30, bait: .42, tell: 18, link: .16 },
  { react: 17, guard: .46, parry: .14, dodge: .16, chain: .92, idle: [26, 80],  punish: .60, spec: .55, bait: .24, tell: 14, link: .38 },
  { react: 10, guard: .52, parry: .28, dodge: .20, chain: .97, idle: [12, 48],  punish: .85, spec: .80, bait: .06, tell: 10, link: .66 },
  { react: 6,  guard: .50, parry: .36, dodge: .14, chain: .99, idle: [6, 30],   punish: .95, spec: .95, bait: .04, tell: 8, link: .85 }
];
export function makeAI(level, seed) {
  const L = LV[level], r = rng(seed ^ 0x9e37), s = { seen: -1, guard: 0, plan: null, at: 0, wait: 40, last: -1, hold: 0, calm: 0, lure: null, tell: 0 };
  const span = () => L.idle[0] + r() * (L.idle[1] - L.idle[0]) | 0;
  const opener = f => f.def.routes[0].seq[0] === 'U' && r() < .5 ? 'up' : 'light';
  // the next key of their own combo, if what has been pressed so far still fits it
  const next = f => { const q = f.def.routes[0].seq; for (let n = Math.min(f.hist.length, q.length - 1); n >= 0; n--) if (f.hist.endsWith(q.slice(0, n)) && f.chain + q.length - n <= cap(f)) return PRESS[q[n]]; return null; };
  // what it would throw from here if it lost its patience: the bigger of the two it can pay for and nearly reach
  const itch = (f, g) => [2, 1].find(n => { const m = f.def.moves['s' + n]; return canSpecial(f, n) && g < m.reach + (m.step || 0) + (level < 2 ? .5 : 0); }) || 0;
  return think;
  function think(w, f) {
    const o = foe(w, f), g = gap(w), out = {};
    if (s.guard > 0) { s.guard--; out.block = true; }
    if (s.hold > 0) { s.hold--; out.heavy = true; }
    const threat = o.st === 'dash' || o.st === 'charge' || (o.st === 'atk' && o.t < o.mv.su + 2 && (!o.canc));
    if (threat && o.seq !== s.seen && g < 4.2) {
      s.seen = o.seq; const x = r();
      if (o.st === 'charge') s.plan = x < .45 ? 'back' : x < .45 + L.punish * .5 ? 'medium' : null;
      else s.plan = x < L.guard ? 'block' : x < L.guard + L.parry ? 'parry' : x < L.guard + L.parry + L.dodge ? 'back' : null;
      s.at = w.t + (o.st === 'dash' ? Math.max(2, L.react * (.5 + r() * .5)) : L.react * (.4 + r() * .6));
    }
    if (s.plan && w.t >= s.at) {
      if (free(f)) {
        if (s.plan === 'block') { s.guard = 26 + r() * 26 | 0; s.plan = null; }
        else if (s.plan === 'parry') { if ((o.st === 'atk' && o.mv.su - o.t <= 5) || (o.st === 'dash' && g < .95)) { s.guard = 12; s.plan = null; } else if (!threat) s.plan = null; }
        else { out.press = s.plan; s.plan = null; }
      } else s.plan = null;
      return out;
    }
    if (f.st === 'atk' && f.canc && f.t - f.canc >= 2 && s.last !== f.seq) {
      s.last = f.seq; const landed = reeling(o) || f.link > 0, floored = f.link > 0 && !reeling(o);
      if (floored) { const n = canSpecial(f, 3) ? 3 : canSpecial(f, 2) && r() < .75 ? 2 : canSpecial(f, 1) ? 1 : 0; if (n && r() < L.link) out.press = 's' + n; return out; }
      if (f.hist.length <= 1) s.goal = r() < .55; const go = s.goal && landed && next(f);
      if (go && !(canSpecial(f, 3) && f.chain >= 2) && r() < L.chain) { out.press = go; return out; }
      const n = canSpecial(f, 3) ? 3 : canSpecial(f, 2) && r() < .75 ? 2 : canSpecial(f, 1) && r() < .5 ? 1 : 0;
      if (landed && n && (n === 3 ? f.chain >= 2 && r() < .5 + L.spec / 2 : f.chain >= 3 && r() < L.spec)) out.press = 's' + n;
      else if (landed ? r() < L.chain : r() < .35) out.press = r() < .75 ? 'light' : 'medium';
      return out;
    }
    // your quiet: standing off, guarding, hopping away. A hop back is the readable moment, and so is every long half second of nothing
    const quiet = o.st === 'idle' || o.st === 'block' || o.st === 'back', hop = o.st === 'back' && s.seenHop !== o.seq; s.calm = quiet ? s.calm + (o.st === 'idle' ? 1 : 2) : 0; if (hop) s.seenHop = o.seq;
    if (!free(f)) { s.lure = null; return out; }
    if (s.lure) { if (--s.tell > 0) return {}; out.press = s.lure; s.lure = null; s.guard = s.hold = 0; return { press: out.press }; }
    if (s.guard) return out;
    if (hop || s.calm > 80) { s.calm = Math.min(s.calm, 40); const n = itch(f, g); if (n && r() < L.bait * (hop ? 1.3 : 1) * (canSpecial(f, 3) ? 1.6 : 1)) { s.lure = 's' + n; s.tell = L.tell; emit(w, 'lured', f, { n }); return {}; } }
    const open = o.st === 'stun' || o.st === 'splat' || o.st === 'air' || (o.st === 'atk' && (!o.mv.cost || o.wasted) && o.t > o.mv.su + o.mv.ac && !f.fxHold);
    if (open && g < 3.6 && s.open !== o.seq) { s.open = o.seq; if (r() < L.punish) { out.press = g < .8 ? opener(f) : 'medium'; return out; } }
    if (--s.wait <= 0) {
      const full = canSpecial(f, 3); s.wait = full ? span() * .55 | 0 : span(); const x = r();
      // three bars in hand: it wants to land them and it shows. It walks in, hardly ever hops away, and takes any two blows as its chance
      if (full && g > .8 && x < .8) { out.press = 'medium'; emit(w, 'eager', f); return out; }
      if (o.st === 'block' && x < .6) s.hold = 18 + r() * 18 | 0;
      else if (x < .62) out.press = g < .8 ? opener(f) : 'medium';
      else if (x < .72 && g < 1.2) out.press = 'back';
      else if (x < .8 && g < 2) s.hold = 20;
      else if (g > 3) out.press = 'medium';
    }
    return out;
  }
}
