/* node tests/power.mjs feed  [id]      how many of your combos until a rival who only stands there holds three
   node tests/power.mjs off   [n] [id]  you stand off, guard and hop: how often does a rival spend a special in open play, by level and by bars
   node tests/power.mjs fight [n] [id]  the same pair of thumbs twice against every rival: one ignores their power, one manages it
   n is fights per pairing and level, id is one rival, so a long table can be split. Rivals are built as the game builds them, without gear. */
import { makeWorld, step, gap, foe, free, reeling, canSpecial, rng, stacks, BAR } from '../sim.js';
import { ORDER } from '../fighters.js'; import { makeAI } from '../ai.js'; import { RIVAL } from '../skills.js';
const LVN = ['easy', 'fair', 'mean'], OWN = { a: 1, b: 1, c: 1, d: 1 }, mean = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0;
const world = (you, them, lv, s) => makeWorld({ id: you, skills: RIVAL[lv] }, { id: them, skills: RIVAL[lv], own: lv === 2 ? OWN : {}, hpx: [.85, 1, 1.1][lv], atkx: [.75, 1, 1.1][lv] }, s);

/* A pair of thumbs, no better than a person: sees a thing late, answers most of what it sees, likes long combos. People who play
   the harder rivals have learned a little, so late and guard follow the level.
   manage: it also reads the rival's bars. From two bars on it keeps a combo to two blows and ends it with its own special or a
   shove, now and then hops back to ask for a special, has its guard ready for the answer and hits what is wasted. At three it mostly
   keeps away and guards until they lose patience. It ends a power effect with a heavy. Nothing else differs, not even the dice. */
export function thumbs(seed, manage, lv = 1) {
  const r = rng(seed ^ 0x51f1), s = { seen: -1, at: 0, plan: null, guard: 0, hold: 0, wait: 30, last: -1, out: 0, tell: 0 }, late = [14, 12, 9][lv], sees = [.42, .52, .62][lv];
  return (w, f) => {
    const o = foe(w, f), g = gap(w), out = {}, feeds = manage && stacks(o, 'brew') > 0, careful = manage && o.pw >= 1.9 * BAR;
    if (s.guard > 0) { s.guard--; out.block = true; } if (s.hold > 0) { s.hold--; out.heavy = true; }
    // the tell before a special out of nothing can be read by anybody. Whoever is waiting for it nearly always does
    if (w.ev.some(e => e.k === 'lured' && e.i === o.i)) { s.tell = w.t + 50; if (r() < (careful ? .9 : sees)) { s.plan = 'block'; s.at = w.t + late + (r() * 6 | 0); } }
    const sp = o.st === 'atk' && !!o.mv.cost, threat = o.st === 'dash' || o.st === 'charge' || (o.st === 'atk' && !o.canc && o.t < o.mv.su + 2);
    if (threat && o.seq !== s.seen && g < 5.4 && !(sp && w.t < s.tell)) { s.seen = o.seq; const x = r(), k = sees + (sp ? .2 : 0);
      s.plan = o.st === 'charge' ? (x < .6 ? 'back' : null) : x < k ? 'block' : x < k + .1 ? 'back' : null; s.at = w.t + late + (r() * 8 | 0); }
    if (s.plan && w.t >= s.at) { if (s.plan === 'block') s.guard = (sp || w.t < s.tell ? 46 : 24) + r() * 20 | 0; else if (free(f)) out.press = 'back'; s.plan = null; return out; }
    if (f.st === 'atk' && f.canc && f.t - f.canc >= 3 && s.last !== f.seq) { s.last = f.seq; const hit = reeling(o);
      if (careful && f.chain >= 2) { const n = hit && [3, 2, 1].find(k => canSpecial(f, k)); if (n) out.press = 's' + n; else if (hit) s.hold = 6; else s.out = 1; return out; }
      const c = canSpecial(f, 3) ? 3 : canSpecial(f, 2) && r() < .5 ? 2 : canSpecial(f, 1) && r() < .25 ? 1 : 0;
      if (hit && c && f.chain >= 3 && r() < .6) out.press = 's' + c; else if (r() < (hit ? .9 : .3)) out.press = r() < .8 ? 'light' : 'medium'; return out; }
    if (!free(f) || s.guard || s.hold) return out;
    const open = o.st === 'stun' || o.st === 'splat' || o.st === 'air' || (o.st === 'atk' && o.t > o.mv.su + (o.mv.cost ? o.mv.hits[o.mv.hits.length - 1] : o.mv.ac));
    if (open && g < 3.6 && s.open !== o.seq) { s.open = o.seq; if (r() < (manage && o.wasted ? .9 : .6)) { out.press = g < .8 ? 'light' : 'medium'; return out; } }
    if (s.out) { s.out = 0; if (g < 2 && Math.abs(f.x) < 4) out.press = 'back'; s.wait = 20 + r() * 20 | 0; return out; }
    if (--s.wait <= 0) { const x = r(); s.wait = 18 + r() * 50 | 0;
      if (manage && o.pw >= 3 * BAR && x < .75) { if (x < .4 && g < 2.2 && Math.abs(f.x) < 4) out.press = 'back'; else s.guard = 30 + r() * 30 | 0; }
      else if (feeds && x < .6 && g < 1.8) s.hold = 22;
      else if (careful && x < .15) { if (g < 1.4 && Math.abs(f.x) < 4) out.press = 'back'; }
      else if (x < .12) s.hold = 22; else if (x < .9) out.press = g < .8 ? 'light' : 'medium'; else out.press = 'back'; }
    return out;
  };
}

/* You keep away for fifteen seconds: guard what comes, hop back when it is close, never hit. Counts a special only if it came out of
   nothing. One out of their own combo on you is their combo, not your bait. */
export function standOff(them, lv, bars, N, secs = 15) { let n = 0; const first = [];
  for (let s = 1; s <= N; s++) { const w = world('goose', them, lv, s), ai = makeAI(lv, s * 7), f = w.f[0], o = w.f[1]; while (w.intro) step(w); o.pw = bars * BAR; let guard = 0; const t0 = w.t;
    while (w.t - t0 < 60 * secs) { w.ev = []; const g = gap(w), hot = o.st === 'dash' || (o.st === 'atk' && !o.canc), was = o.st === 'atk'; if (hot) guard = 20; else if (guard) guard--; f.hp = f.max; o.pw = Math.max(o.pw, bars * BAR);
      step(w, { block: guard > 0, press: !hot && !guard && g < 1.4 && Math.abs(f.x) < 4 && w.t % 30 === 0 ? 'back' : null }, ai(w, o));
      if (w.ev.some(e => e.k === 'special' && e.i === 1)) { if (!was && !reeling(f)) { n++; first.push((w.t - t0) / 60); } break; } } }
  return { rate: n / N, after: mean(first) }; }

export function bout(you, them, lv, s, manage) { const w = world(you, them, lv, s * 31 + lv), me = thumbs(s * 7 + 1, manage, lv), ai = makeAI(lv, s * 13 + 5), o = w.f[1], q = { three: 0, third: 0, small: 0, wasted: 0, combos: 0, first: -1 }; let full = 0, run = 0;
  while (!w.over && w.t < 14400) { const was = o.pw, a = me(w, w.f[0]); w.ev = []; step(w, a, ai(w, o));
    for (const e of w.ev) { if (e.i !== 1) continue; if (e.k === 'special') { if (e.n === 3) q.third++; else { q.small++; if (was >= 300) q.wasted++; } } if (e.k === 'hit' && ++run === 2) q.combos++; }
    if (free(o) || o.st === 'up') run = 0; if (o.pw >= 300 && !full) { q.three++; if (q.first < 0) q.first = q.combos; } full = o.pw >= 300; }
  q.win = w.over && w.over.win === 0 ? 1 : 0; q.len = w.t / 60; return q; }

if (process.argv[1].endsWith('power.mjs')) { const [, , what = 'fight', a, b] = process.argv, only = isNaN(a) ? a : b, N = isNaN(a) || !a ? 10 : +a, THEM = only ? [only] : ORDER;
  if (what === 'feed') for (const them of THEM) { const row = [];
    for (const you of ORDER) if (you !== them) { const w = makeWorld({ id: you }, { id: them }, 3), f = w.f[0], o = w.f[1]; o.mem.lives = 0; let combos = 0, down = 0, dmg = 0;
      while (w.t < 60 * 200 && o.pw < 300 && combos < 60) { const h = o.hp; step(w, { press: free(f) && gap(w) > .8 ? 'medium' : 'light' }); dmg += h - o.hp; o.hp = o.max; w.ev = []; if (o.st === 'down' && !down) combos++; down = o.st === 'down'; }
      row.push(`${you} ${combos} (${(dmg / o.max).toFixed(1)} lives)`); }
    console.log(them.padEnd(9), 'holds three after full combos of', row.join(', ')); }
  if (what === 'off') for (const them of THEM) for (const lv of [0, 1, 2]) console.log(them.padEnd(9), LVN[lv].padEnd(5), 'spends in open play within 15 s:', [1, 2, 3].map(n => { const q = standOff(them, lv, n, N); return `${n} bar${n > 1 ? 's' : ''} ${String(Math.round(100 * q.rate)).padStart(3)}%${q.rate ? ' after ' + q.after.toFixed(1) + ' s' : ''}`; }).join(' | '));
  if (what === 'fight') { const all = [[], []], z = (l, k) => mean(l.map(q => q[k])), pct = v => String(Math.round(100 * v)).padStart(3) + '%';
    const say = l => `wins ${pct(z(l, 'win'))}, at three ${z(l, 'three').toFixed(2)}, thirds eaten ${z(l, 'third').toFixed(2)}, combos ${z(l, 'combos').toFixed(1)}, smaller specials ${z(l, 'small').toFixed(1)} (${z(l, 'wasted').toFixed(2)} wasted from three), ${z(l, 'len').toFixed(1)} s`;
    for (const them of THEM) for (const lv of [0, 1, 2]) { const l = [0, 1].map(m => ORDER.filter(y => y !== them).flatMap(you => Array.from({ length: N }, (_, s) => bout(you, them, lv, s + 1, m)))); l.forEach((x, m) => { x.forEach(q => { q.lv = lv; }); all[m].push(...x); });
      console.log(them.padEnd(9), LVN[lv].padEnd(5), 'IGNORES', say(l[0]), '|| MANAGES', say(l[1])); }
    const f = all[0].filter(q => q.first >= 0); console.log(`\na rival first holds three after ${mean(f.map(q => q.first)).toFixed(1)} of your combos, in ${pct(f.length / all[0].length)} of the fights that ignore it`);
    for (const lv of [0, 1, 2]) ['IGNORES', 'MANAGES'].forEach((n, m) => console.log(LVN[lv].padEnd(5), n, say(all[m].filter(q => q.lv === lv)))); ['IGNORES', 'MANAGES'].forEach((n, m) => console.log('all  ', n, say(all[m]))); } }
