/* The rival. It sees what a player sees, later than a player would, and forgets on purpose.
   level 0 easy, 1 fair, 2 mean, 3 perfect-ish (for balance sims).
   bait: how easily it falls for a player who stands off, guards or has just hopped back. It then spends a smaller special out of
   nothing, after a tell a thumb can read. Easy rivals fall often, mean ones seldom, nobody never.
   cue: ticks it visibly draws back before a plain opening blow or dash. Hop away or hit it in that time and the blow is wasted.
   link: how often its last blow, the one that knocks you down, runs straight into a special.
   slip: how often one that has a slip (SLIPS in fighters.js) tries it on what is coming. meet: how often it opens on somebody who has one
   with an up hit or a held heavy, more so when it has just been slipped.
   AND IT READS HABITS. Nothing here looks at the thumb: it remembers how busy you have been (heat), and how you opened the last few times (same).
   wary: how often it has its guard up already when you are close, before any heat. wise: how much each point of heat adds to that, up to sure.
   wake: how often it gets up behind its guard. answer: how often it hits back in the gap of a string it is blocking, and after: how many blocked blows it waits for.
   read: how often it has its reply ready when you open the same way a third time in a row. A heavy still breaks any guard, so the way through is to stop, look and mix. */
import { rng, gap, foe, canSpecial, free, reeling, cap, emit, slipOf } from './sim.js';
import { atEgg } from './phoenix.js';
/* how much health and hurt a rival has beside the same fighter in your hands: easy, fair, mean */
export const HPX = [.85, 1, 1.05], ATKX = [.75, 1, .95];
const PRESS = { L: 'light', U: 'up' };
const LV = [
  { react: 26, guard: .30, parry: .04, dodge: .10, chain: .80, idle: [50, 120], punish: .30, spec: .30, bait: .42, tell: 18, link: .16, cue: 20, slip: .12, meet: .08, wary: 0, wise: .02, sure: .16, wake: .12, answer: .08, after: 3, read: .05 },
  { react: 17, guard: .46, parry: .14, dodge: .16, chain: .92, idle: [26, 80],  punish: .60, spec: .55, bait: .24, tell: 14, link: .38, cue: 11, slip: .40, meet: .18, wary: .1, wise: .055, sure: .5, wake: .5, answer: .34, after: 2, read: .3 },
  { react: 10, guard: .52, parry: .28, dodge: .20, chain: .9, idle: [20, 64],  punish: .8, spec: .80, bait: .06, tell: 10, link: .5, cue: 9, slip: .20, meet: .30, wary: .2, wise: .105, sure: .9, wake: .92, answer: .78, after: 1, read: .7 },
  { react: 6,  guard: .50, parry: .36, dodge: .14, chain: .99, idle: [6, 30],   punish: .95, spec: .95, bait: .04, tell: 8, link: .85, cue: 0, slip: .55, meet: .42, wary: .25, wise: .1, sure: .88, wake: .93, answer: .85, after: 1, read: .8 }
];
export function makeAI(level, seed) {
  const L = LV[level], r = rng(seed ^ 0x9e37), s = { seen: -1, guard: 0, plan: null, at: 0, wait: 40, last: -1, hold: 0, calm: 0, lure: null, tell: 0, heat: 0, hot: -1, opens: [], took: 0, stance: 0, woke: 0, due: 0 };
  const span = () => L.idle[0] + r() * (L.idle[1] - L.idle[0]) | 0;
  const opener = f => f.def.routes[0].seq[0] === 'U' && r() < .5 ? 'up' : 'light';
  // the next key of their own combo, if what has been pressed so far still fits it
  const next = f => { const q = f.def.routes[0].seq; for (let n = Math.min(f.hist.length, q.length - 1); n >= 0; n--) if (f.hist.endsWith(q.slice(0, n)) && f.chain + q.length - n <= cap(f)) return PRESS[q[n]]; return null; };
  // what it would throw from here if it lost its patience: the bigger of the two it can pay for and nearly reach
  const itch = (f, g) => [2, 1].find(n => { const m = f.def.moves['s' + n]; return canSpecial(f, n) && g < m.reach + (m.step || 0) + (level < 2 ? .5 : 0); }) || 0;
  // a plain opener is announced: the body draws back first (f.cue is only read by the drawing), and only then is it pressed
  const ask = (f, press, part = 1) => { const t = Math.round(L.cue * part); if (!t) return { press }; f.cue = { press, t, key: press === 'up' ? 'Uw' : press === 'light' ? 'L1w' : 'Mw' }; return {}; };
  // the first blow at somebody who has a slip: now and then one that cannot be slipped. Nothing here is rolled against anybody else
  const start = (f, o, press, part) => { if (slipOf(o) && r() < L.meet * (o.slipT === undefined ? .4 : 1.6)) { if (press === 'light') press = 'up'; else if (o.slipT !== undefined && r() < .35) { s.hold = 20; return {}; } } return ask(f, press, part); };
  return think;
  function think(w, f) {
    const o = foe(w, f), g = gap(w), out = {}; if (f.cue && (!free(f) || s.guard > 0 || s.hold > 0)) f.cue = null;
    if (o.mem.egg > 0) { const e = atEgg(w, f, o, s, r, L); if (e) return e; }
    /* how busy they are, and how they open. A point for every blow, dash or charge they begin, half of it gone in two seconds */
    s.heat *= .9943; if (o.seq !== s.hot) { s.hot = o.seq; if (o.st === 'atk' || o.st === 'dash' || o.st === 'charge') { s.heat = Math.min(12, s.heat + 1); if (!o.canc && o.chain <= 1 || o.st !== 'atk') { const k = o.st === 'atk' ? o.mk : o.st; if (!(k === 'M' && s.opens.at(-1) === 'dash')) { s.opens.push(k); if (s.opens.length > 4) s.opens.shift(); } } } }
    const n3 = s.opens.slice(-2), same = n3.length === 2 && n3.every(k => k === n3[0]) ? n3[0] : '';
    /* getting up: it knows what usually comes now */
    if (f.st === 'up' && f.t === 1) s.woke = r() < L.wake ? 1 : 0; if (s.woke && free(f)) { s.woke = 0; if (canSpecial(f, 1) && g < 1.3 && s.heat > 5 && r() < L.read * .3) { s.guard = 0; return { press: canSpecial(f, 2) ? 's2' : 's1' }; } s.guard = Math.max(s.guard, 22 + r() * 22 | 0); }
    /* in the gap of a string it is blocking: one quick blow into the next one's wind up. Only a guard that has been held hears the blows */
    if (f.st === 'block' && o.st === 'atk' && o.done && !o.clean && o.canc && s.took !== o.seq) { s.took = o.seq; s.due = (s.due || 0) + 1; if (s.due >= L.after && o.chain < cap(o) && !o.mv.cost) { if (r() < L.answer) { s.due = 0; s.guard = 0; s.goal = r() < .6; return { press: o.chain % 2 ? 'light' : opener(f) }; } } s.guard = Math.max(s.guard, 16); } if (f.st !== 'block') s.due = 0;
    /* the last blow of a string spent on a guard, or a blow at nothing: the guard comes down at once and it goes for them */
    if (s.guard > 0 && free(f) && o.st === 'atk' && !o.mv.cost && o.t > o.mv.su + o.mv.ac && (o.chain >= cap(o) || !o.done) && g < 2.6 && s.open !== o.seq && r() < L.punish) { s.open = o.seq; s.guard = 0; return { press: g < .8 ? opener(f) : 'medium' }; }
    if (s.guard > 0) { s.guard--; out.block = true; if (!s.keen) out.dull = true; } else s.keen = 0;   // a guard that is only a guard never counters by luck: a counter is something it set out to do
    if (s.hold > 0) { s.hold--; out.heavy = true; }
    else if (f.def.runs && f.st === 'idle' && !s.guard && !s.lure && !s.plan && g >= f.def.runs && o.st !== 'atk' && o.st !== 'dash' && r() < L.chain * .05) { s.hold = 17 + r() * 14 | 0; out.heavy = true; }   // somebody whose heavy needs room uses it when there is some
    const threat = o.st === 'dash' || o.st === 'charge' || (o.st === 'atk' && o.t < o.mv.su + 2 && (!o.canc));
    if (threat && o.seq !== s.seen && g < 4.2) {
      s.seen = o.seq; const slip = slipOf(f) && o.st !== 'charge' && r() < L.slip, x = r();
      if (o.st === 'charge') s.plan = x < .45 ? 'back' : x < .45 + L.punish * .5 ? 'medium' : null;
      else s.plan = x < L.guard ? 'block' : x < L.guard + L.parry ? 'parry' : x < L.guard + L.parry + L.dodge ? 'back' : null;
      s.at = w.t + (o.st === 'dash' ? Math.max(2, L.react * (.5 + r() * .5)) : L.react * (.4 + r() * .6));
      if (slip) { s.plan = 'slip'; s.at = Math.min(s.at, w.t + Math.round(L.react * .3)); }
      else if (same && (same === o.st || same === o.mk) && o.st !== 'charge' && r() < L.read) { s.plan = r() < .55 ? 'parry' : r() < .6 ? 'block' : 'back'; s.at = w.t + Math.round(L.react * .4); if (w.t - (s.said || -999) > 420) { s.said = w.t; emit(w, 'read', f); } }   // the same way in a third time: it was waiting for that
    }
    if (s.plan === 'slip' && o.st === 'atk' && o.mk === 'H' && o.mem.run > 1 && o.mv.su - o.t > 4) return out;   // a long run is slipped late or not at all
    if (s.plan && w.t >= s.at) {
      if (free(f)) {
        if (s.plan === 'block') { s.guard = 26 + r() * 26 | 0; s.plan = null; }
        else if (s.plan === 'parry') { if ((o.st === 'atk' && o.mv.su - o.t <= 5) || (o.st === 'dash' && g < .95)) { s.guard = 12; s.keen = 1; s.plan = null; } else if (!threat) s.plan = null; }
        else if (s.plan === 'slip') { if (o.st === 'atk' && o.t < o.mv.su) { out.press = 'medium'; s.plan = null; } else if (o.st !== 'dash') s.plan = null; }   // it does not know yet what the blow is: an up hit fools it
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
    if (f.cue) { if (--f.cue.t > 0) return {}; const press = f.cue.press; f.cue = null; return { press }; }
    if (o.turned && s.back !== f.slipT) { s.back = f.slipT; if (r() < L.punish) return ask(f, 'light', .5); }   // it is behind them: the one quick blow
    /* close to somebody busy it keeps its hands up between its own goes. Asked again three times a second, so there is always a next gap */
    if (!s.guard && g < 2.2 && --s.stance <= 0) { s.stance = 20; if ((o.st === 'idle' || o.st === 'dash' || o.st === 'atk') && r() < Math.min(L.sure, L.wary + L.wise * s.heat)) s.guard = 20 + r() * 16 | 0; }
    if (s.guard) return out;
    if (hop || s.calm > 80) { s.calm = Math.min(s.calm, 40); const n = itch(f, g); if (n && r() < L.bait * (hop ? 1.3 : 1) * (canSpecial(f, 3) ? 1.6 : 1)) { s.lure = 's' + n; s.tell = L.tell; emit(w, 'lured', f, { n }); return {}; } }
    const open = o.st === 'stun' || o.st === 'splat' || o.st === 'air' || (o.st === 'atk' && (!o.mv.cost || o.wasted) && o.t > o.mv.su + o.mv.ac && !f.fxHold);
    if (open && g < 3.6 && s.open !== o.seq) { s.open = o.seq; if (r() < L.punish) return start(f, o, g < .8 ? opener(f) : 'medium', .7); }
    if (--s.wait <= 0) {
      const full = canSpecial(f, 3); s.wait = full ? span() * .55 | 0 : span(); const x = r();
      // three bars in hand: it wants to land them and it shows. It walks in, hardly ever hops away, and takes any two blows as its chance
      if (full && g > .8 && x < .8) { emit(w, 'eager', f); return ask(f, 'medium'); }
      if (o.st === 'block' && x < .6) s.hold = 18 + r() * 18 | 0;
      else if (x < .62) return start(f, o, g < .8 ? opener(f) : 'medium');
      else if (x < .72 && g < 1.2) out.press = 'back';
      else if (x < .8 && g < 2) s.hold = 20;
      else if (g > 3) return start(f, o, 'medium');
    }
    return out;
  }
}
