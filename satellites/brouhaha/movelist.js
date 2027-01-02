/* The move list, without a page: what a fighter can do, read from the same data the rules read, and a small ring that shows any of it.
   Nothing about a fighter is written down here a second time. moves.js draws it. */
import { makeWorld, step, FX } from './sim.js';
import { awake, nameOf, lineOf, moreOf } from './finishes.js';
import { FIGHTERS, SLIP, SLIPS } from './fighters.js';

/* Moves a rank will open, for later. Empty means the row is not on the page at all.
   { who: 'goose', name, seq: 'LLUUL', pose: 'L4', line, fx: ['bleed'], locked: true, rank: 'what opens it' }   who left out: everyone has it */
export const EARNED = [];

/* what the thumbs do. sign: which picture, side: which half of the phone. word: said small under the name */
const L = f => 'L' + ((f - 1) % 4 + 1) + 's';
const BASICS = [
  { k: 'L', name: 'Quick hit', word: 'tap', side: 'r', pose: 'L1s', line: 'Quick. Keep tapping to keep hitting.', seq: 'L' },
  { k: 'U', name: d => d.moves.U.name, word: 'flick up', side: '', pose: 'Us', line: 'A hit of its own, no tap needed. Mix it in with taps for a combo.', seq: 'U' },
  { k: 'M', name: 'Dash in', word: 'swipe at them', side: '', pose: 'Ms', line: 'From far away, with a hit at the end.', seq: 'M', x: 1.75 },
  { k: 'H', name: 'Heavy', word: 'hold', side: 'r', pose: 'Hs', line: 'Slow. Breaks a block, so use it on anyone who hides.', seq: 'H', foe: 'guard' },
  { k: 'S', name: 'Shove', word: 'hit, then hold', side: 'r', pose: 'shoves', line: 'Any time they still reel from your hit: off their feet.', seq: 'LS' },
  { k: 'G', name: 'Block', word: 'hold', side: 'l', pose: 'block', line: 'Hold it and most of the hurt stays out.', act: 'guard', foe: 'swing' },
  { k: 'C', name: d => d.counter.name, word: 'block just before a hit', side: 'l', pose: 'cs', line: d => d.counter.line, act: 'counter', foe: 'once', need: 'counter' },
  { k: 'B', name: 'Hop back', word: 'swipe away', side: '', pose: 'back', line: 'Out of reach. Time it and the hit goes past.', act: 'hop', foe: 'once' },
  { k: 'P', sign: 'M', name: (d, id) => SLIP[id].name, word: 'swipe at them just before a hit', side: '', pose: (d, id) => SLIP[id].pose, line: (d, id) => SLIP[id].line, act: 'slip', foe: 'once', only: 'slip' }
];
const said = (v, d, id) => typeof v === 'function' ? v(d, id) : v;
const posesOf = (d, seq, last) => [...seq].map((k, i) => i === seq.length - 1 && last ? last : k === 'L' ? L(i + 1) : k + 's');

/* What a special does to them is asked of the rules, not written down: it is thrown once at somebody standing and once at somebody blocking */
const asked = {};
export function effects(id) {
  if (asked[id]) return asked[id]; const out = {}, other = id === 'goose' ? 'rasputin' : 'goose';
  for (const n of [1, 2, 3]) { const fx = new Set((FIGHTERS[id].moves['s' + n].fx || []).map(e => e.k)), r = { fx, hits: 0, down: false, stun: false, heals: false, drains: false, sure: true };
    for (const block of [false, true]) { const w = makeWorld({ id }, { id: other }, 77), [a, b] = w.f; w.intro = 0; a.x = -.75; b.x = .75; a.pw = n * 100; b.pw = 150; a.hp = a.max >> 1; const hp = a.hp; let low = 150;
      for (let t = 0; t < 420; t++) { w.ev = []; step(w, { press: t === 12 ? 's' + n : null }, { block }); if (block) { if (w.ev.some(e => e.k === 'blocked')) r.sure = false; } else { r.hits += w.ev.filter(e => e.k === 'hit').length; b.fx.forEach(e => fx.add(e.k)); if (b.st === 'down' || b.st === 'air') r.down = true; if (b.st === 'stun') r.stun = true; low = Math.min(low, b.pw); } if (t > 30 && !w.cine && a.st === 'idle' && b.st === 'idle') break; }
      if (!block) { r.heals = a.hp - hp > a.max * .01; r.drains = low < 140; } }
    r.fx = [...fx].filter(k => FX[k]); out[n] = r; }
  /* and the combo of their own, played through once */
  const D = makeDemo(makeWorld({ id }, { id: other }, 1).f[0], other), got = new Set(); D.show({ seq: FIGHTERS[id].routes[0].seq }); for (let t = 0; t < 400; t++) { D.w.ev = []; if (D.step()) break; D.w.f[1].fx.forEach(e => got.add(e.k)); } out.route = [...got].filter(k => FX[k]);
  return asked[id] = out;
}
const words = r => [r.hits > 1 && r.hits + ' hits', r.down && 'Knocks them down', r.stun && 'Stuns', r.drains && 'Takes power', r.heals && 'Heals', r.sure && 'Cannot be blocked'].filter(Boolean);

/* f is a fighter in a world: its def, and the skills it has learned */
export function listOf(f) {
  const d = f.def, q = d.routes[0], fxOf = m => (m.fx || []).map(e => e.k), told = effects(f.id);
  const basics = BASICS.filter(b => (!b.need || f.skills[b.need]) && (!b.only || SLIPS.includes(f.id))).map(b => Object.assign({}, b, { name: said(b.name, d, f.id), line: said(b.line, d, f.id), poses: [said(b.pose, d, f.id)], fx: b.k === 'U' ? fxOf(d.moves.U) : [] }));
  const combo = { k: 'R', name: q.name, line: q.line, seq: q.seq, poses: posesOf(d, q.seq, q.pose + 's'), fx: told.route };
  const n = d.chain, taps = { k: 'E', name: 'Ender', line: n + ' taps in a row put them on their back. Tap as fast as you like.', seq: 'L'.repeat(n), poses: posesOf(d, 'L'.repeat(n), 'Es'), fx: d.tapfx || [] };
  const cs = 'M' + 'L'.repeat(n - 2) + 'M', classic = { k: 'K', name: 'Bread And Butter', line: 'Swipe in, ' + (n - 2 > 1 ? n - 2 + ' taps' : 'one tap') + ', swipe again. Works for everybody.', seq: cs, poses: posesOf(d, cs, 'Es'), fx: [], x: 1.75 };
  const specials = [1, 2, 3].map(n => { const m = d.moves['s' + n], r = told[n], w = words(r); return { k: 's' + n, n, name: m.name, word: ['One bar', 'Two bars', 'Three bars'][n - 1], fx: r.fx, words: w, line: (w.length ? w : r.fx.map(k => FX[k].name)).join('. '), seq: String(n), poses: ['s' + n], x: n < 3 && m.reach > 3 ? 1.35 : .75 }; });
  const earned = EARNED.filter(e => !e.who || e.who === f.id).map((e, i) => ({ k: 'X' + i, name: e.name, line: e.line || '', seq: e.seq, poses: posesOf(d, e.seq, e.pose && e.pose + 's'), fx: e.fx || [], locked: !!e.locked, rank: e.rank || '' }));
  /* the other endings this fighter has woken: each is shown at the end of a plain combo, the way it is thrown */
  [['D', 'D'], ['M', 'M'], ['B', 'B']].forEach(([k, s]) => { if (!awake(f, k)) return; const seq = 'L'.repeat(n - 1) + s; earned.push({ k: 'F' + k, name: nameOf(f.id, k), line: lineOf(f.id, k) + (k === 'D' && f.books.finish.D > 1 ? ' ' + moreOf(f.id) : ''), seq, poses: posesOf(d, seq, 'F' + k + 's'), fx: [], locked: false, rank: '' }); });
  return { basics, combo, classic, taps, specials, earned, immune: d.immune, fears: d.fears, why: d.why, rule: d.rule, ruleLine: d.ruleLine };
}

/* A ring of its own. It never touches the fight: two new fighters, one move, over and over */
const PRESS = { L: 'light', U: 'up', D: 'down', M: 'medium', H: 'heavy', S: 'heavy', B: 'back', 1: 's1', 2: 's2', 3: 's3' };
export function makeDemo(f, foeId) {
  const fresh = (it) => { const w = makeWorld({ id: f.id, gear: f.gear.map(g => g.id), skills: f.skills, own: f.own }, { id: foeId }, 9), x = it && it.x || .75; w.intro = 0; w.t = 20; if (f.books) w.f[0].books = f.books; w.f[0].x = -x; w.f[1].x = x; w.f[0].pw = 300; return w; };
  const w = fresh(), D = { w, it: null, T: 0, n: 0, runs: 0, rest: 0, on: 0 };
  /* the bodies on the stage hold on to these two fighters, so a new go writes over them and keeps the objects */
  const over = (a, b) => { for (const k in a) if (!(k in b)) delete a[k]; return Object.assign(a, b); };
  D.again = () => { const q = fresh(D.it), two = w.f; two.forEach((o, i) => { over(o, q.f[i]); o.px = o.vx = o.x; o.py = 0; }); delete q.f; over(w, Object.assign(q, { f: two })); D.T = D.n = D.rest = D.on = 0; };
  D.show = it => { D.it = it; D.runs = 0; D.again(); };
  /* the Ghost is shown worn solid: a list of blows that go through a sheet teaches nobody */
  if (foeId === 'ghost' || f.id === 'ghost') { const go = D.again; D.again = () => { go(); w.f.forEach((o, i) => { if (o.id === 'ghost' && (i || D.it && D.it.act === 'guard')) Object.assign(o.mem, { drift: 0, solid: 1 }); }); }; }
  D.step = () => { const it = D.it; if (!it) return; const [a, o] = w.f, me = { press: null, block: false, heavy: false }, they = { press: null, block: false }, T = ++D.T, swung = o.st === 'atk' && o.mv, near = swung ? o.mv.su - o.t : 99;
    if (it.foe === 'guard') they.block = true; if (it.foe === 'once' && T === 30) they.press = 'light'; if (it.foe === 'swing' && T >= 34 && T < 120 && o.st === 'idle') they.press = 'light';
    if (it.act === 'guard') me.block = T > 14 && T < 175; else if (it.act === 'counter') me.block = near <= 4 && near > -2; else if (it.act === 'hop') { if (near === 3) me.press = 'back'; } else if (it.act === 'slip') { if (near === 3) me.press = 'medium'; }
    else if (it.seq) { const k = it.seq[D.n], open = D.n ? a.st === 'atk' && a.canc && a.t - a.canc >= 3 : T >= 26 && a.st === 'idle'; if (k && open) { me.press = PRESS[k]; D.on = ++D.n; if (k === 'H' || k === 'S') D.held = k === 'H' ? 44 : 22; } if (D.held > 0) { D.held--; me.heavy = true; } }
    w.f.forEach(q => { q.px = q.x; q.py = q.y; }); step(w, me, they);
    const still = !w.cine && !w.snap && !w.slip && w.f.every(q => q.st === 'idle'), done = it.seq ? D.n > 0 : T > 60; D.rest = still && done ? D.rest + 1 : 0; if (D.rest > (it.act === 'guard' ? 70 : 34) || T > 900 || w.over) { D.runs++; return true; } };
  return D;
}
