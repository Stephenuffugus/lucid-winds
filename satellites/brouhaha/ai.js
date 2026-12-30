/* The rival. It sees what a player sees, later than a player would, and forgets on purpose.
   level 0 easy, 1 fair, 2 mean, 3 perfect-ish (for balance sims). */
import { rng, gap, foe, canSpecial, free, reeling, routeFor } from './sim.js';
const PRESS = { L: 'light', U: 'up', D: 'down', M: 'medium', H: 'heavy', B: 'back' };
const LV = [
  { react: 26, guard: .30, parry: .04, dodge: .10, chain: .80, idle: [50, 120], punish: .30, spec: .30, tight: 0.08 },
  { react: 17, guard: .46, parry: .14, dodge: .16, chain: .92, idle: [26, 80],  punish: .60, spec: .55, tight: 0.3 },
  { react: 10, guard: .52, parry: .28, dodge: .20, chain: .97, idle: [12, 48],  punish: .85, spec: .80, tight: 0.55 },
  { react: 6,  guard: .50, parry: .36, dodge: .14, chain: .99, idle: [6, 30],   punish: .95, spec: .95, tight: 0.8 }
];
export function makeAI(level, seed) {
  const L = LV[level], r = rng(seed ^ 0x9e37), s = { seen: -1, guard: 0, plan: null, at: 0, wait: 40, last: -1, hold: 0 };
  const span = () => L.idle[0] + r() * (L.idle[1] - L.idle[0]) | 0;
  const opener = f => { const q = f.def.routes.filter(x => routeFor(f, x.seq) >= 0 && x.seq[0] !== 'M'); return q.length && r() < .75 ? PRESS[q[r() * q.length | 0].seq[0]] : 'light'; };
  return (w, f) => { const o = think(w, f); if (o.press) o.tag = r() < L.tight; return o; };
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
      s.last = f.seq; const landed = reeling(o);
      if (f.hist.length === 1 || (s.goal && s.goal === f.hist)) { const open = f.def.routes.filter(q => routeFor(f, q.seq) >= 0 && q.seq !== f.hist && q.seq.startsWith(f.hist)); s.goal = open.length && r() < .72 ? open[r() * open.length | 0].seq : null; }
      if (landed && s.goal && s.goal.length > f.hist.length && s.goal.startsWith(f.hist) && r() < L.chain) { out.press = PRESS[s.goal[f.hist.length]]; return out; }
      const n = canSpecial(f, 3) ? 3 : canSpecial(f, 2) && r() < .75 ? 2 : canSpecial(f, 1) && r() < .5 ? 1 : 0;
      if (landed && n && f.chain >= 3 && r() < L.spec) out.press = 's' + n;
      else if (landed ? r() < L.chain : r() < .35) out.press = ['light', 'light', 'medium', 'up', 'down'][r() * 5 | 0];
      return out;
    }
    if (!free(f) || s.guard) return out;
    const open = o.st === 'stun' || o.st === 'splat' || o.st === 'air' || (o.st === 'atk' && !o.mv.cost && o.t > o.mv.su + o.mv.ac && !f.fxHold);
    if (open && g < 3.6 && s.open !== o.seq) { s.open = o.seq; if (r() < L.punish) { out.press = g < .8 ? opener(f) : 'medium'; return out; } }
    if (--s.wait <= 0) {
      s.wait = span(); const x = r();
      if (canSpecial(f, 1) && f.def.moves.s1.reach > 3 && g < 3 && x < .12) out.press = 's1';
      else if (o.st === 'block' && x < .6) s.hold = 18 + r() * 18 | 0;
      else if (x < .62) out.press = g < .8 ? opener(f) : 'medium';
      else if (x < .72 && g < 1.2) out.press = 'back';
      else if (x < .8 && g < 2) s.hold = 20;
      else if (g > 3) out.press = 'medium';
    }
    return out;
  }
}
