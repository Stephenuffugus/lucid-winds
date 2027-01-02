/* Mothman, out of the river valley stories: an enormous shy shape with red eyes, seen on a bridge at dusk and once over somebody's porch. He only wanted to look at the porch light.
   All of his rules in one file. cast.js, combos.js and fighters.js each take their row from here by one line.
   He cannot leave a lamp alone. Every bright flash in a fight (a parry, a heavy, a special, his or theirs) hangs a lamp where it happened. First his eyes go to it, then he.
   The first blow he lands while it burns, he eats the light: a little health and Power. One blow on him while he is still staring and it hurts more, and the lamp is gone.
   The pull never takes the thumb away: it moves him only while nothing is pressed, and a block, a hop, a dash or any blow ends it for that lamp.
   f.mem.lamp is how long it still burns, f.mem.at where it hangs, f.mem.gaze how long he has been looking, f.mem.stare 1 while he is lost in it, f.mem.gone how far it has pulled him. */
import { addFx, emit, heal, power, shove, strike } from './sim.js';

export const LAMP = { burn: 150, eyes: 12, step: .013, far: .62, near: .12, feed: .026, pw: 9, sore: 1.2, rest: 50 };   // ticks a lamp burns, ticks the eyes go first, the drift per tick and at most, close enough, what a lamp is worth, what a blow does to somebody staring, ticks before the next one can light
const bright = m => !!m && (m.breaks || m.cost);
/* hang one. A new flash moves the old lamp, it never makes two */
function light(w, f, x, sure) { const m = f.mem; if (!sure && w.t - m.lit < LAMP.rest) return; m.lit = w.t; m.lamp = LAMP.burn * (f.own.c ? 1.4 : 1) | 0; m.at = x; m.gaze = 0; m.gone = 0; m.stare = 1; m.lamps++; emit(w, 'mlamp', f, { x }); }
function out(w, f) { Object.assign(f.mem, { lamp: 0, stare: 0, gaze: 0 }); }
function eat(w, f) { const m = f.mem; if (m.lamp <= 0) return; out(w, f); m.ate++; m.glow = 70; heal(w, f, f.max * LAMP.feed * (f.own.a ? 1.5 : 1)); power(w, f, LAMP.pw); emit(w, 'mfed', f, { n: m.ate }); }

export const mothman = { name: 'Mothman', kind: 'Spook', rig: 'moth', hp: 1210, atk: 19, armor: 20, wide: .86, spd: 1, color: '#a3563f', tapfx: ['poison'],
  rule: 'Cannot leave a lamp alone', ruleLine: 'Every parry, heavy and special leaves a lamp burning. He drifts to it unless you press something. Land a blow while it burns and he eats the light. Hit him while he stares and it hurts him more.',
  on: {
    start: (w, f) => { Object.assign(f.mem, { lamp: 0, at: 0, gaze: 0, gone: 0, stare: 0, lit: -999, lamps: 0, ate: 0, stung: 0, glow: 0, mine: -1, theirs: -1, par: 0, opar: 0 }); },
    tick: (w, f, o) => { const m = f.mem; if (m.glow > 0) m.glow--;
      if (w.over) { out(w, f); f.inm = 1; return; }
      if (o.st === 'atk' && o.seq !== m.theirs && bright(o.mv) && o.t >= o.mv.su) { m.theirs = o.seq; light(w, f, o.x); }
      if (f.st === 'atk' && f.seq !== m.mine && bright(f.mv) && f.done) { m.mine = f.seq; light(w, f, o.x); }
      if (f.stats.parry !== m.par) { m.par = f.stats.parry; light(w, f, (f.x + o.x) / 2); } if (o.stats.parry !== m.opar) { m.opar = o.stats.parry; light(w, f, o.x); }
      if (m.lamp > 0 && --m.lamp === 0) { out(w, f); emit(w, 'mout', f, {}); }
      if (m.stare) { const d = m.at - f.x;
        if (f.held > 0 || f.st === 'block' || f.st === 'back' || f.st === 'dash' || f.st === 'charge' || f.st === 'slip' || f.st === 'atk' && f.seq !== m.mine) m.stare = 0;   // the thumb says no: he looks away from this one for good
        else if (f.st === 'idle' && ++m.gaze > LAMP.eyes && !(o.st === 'atk' && o.mv.cost)) { if (Math.abs(d) < LAMP.near || m.gone >= LAMP.far) m.stare = 0; else { const s = Math.min(LAMP.step * Math.min(1, (m.gaze - LAMP.eyes) / 10), Math.abs(d)) * Math.sign(d); f.x += s; m.gone += Math.abs(s); } } }
      f.inm = m.stare && m.gaze > 0 ? LAMP.sore : 1; },
    light: (w, f) => eat(w, f), medium: (w, f) => eat(w, f), ender: (w, f) => { if (!bright(f.mv)) eat(w, f); },
    took: (w, f, o, { how } = {}) => { const m = f.mem; if (how !== 'hit' || !m.stare || m.gaze <= 0) return; out(w, f); m.stung++; f.inm = 1; emit(w, 'msting', f, {}); },
    wick: (w, f, o) => light(w, f, o.x, 1) },   // his down ending: he leaves the light on over them
  counter: { name: 'Up Here', line: 'They hit a coat full of dust. He is hanging from the lamp above them, and he lets go.', len: 60, at: 38,
    run: (w, f, a, s) => { strike(w, f, a, 1.15 * s); if (a.st === 'ko') return; addFx(w, a, 'weak', 240, f); a.st = 'hit'; a.t = 0; a.dur = 56 * s | 0; } },
  own: [
    { k: 'a', name: 'Second Helping', cost: 1, line: 'A lamp feeds him half as much again.' },
    { k: 'b', name: 'A Dusty Coat', cost: 2, line: 'Bless You hits a quarter harder.', mod: { s1: { dmg: 2.5 } } },
    { k: 'c', name: 'Long Evenings', cost: 2, line: 'Every lamp burns for longer.' },
    { k: 'd', name: 'Butterfingers', cost: 3, line: 'Closer To The Light hits half as hard again.', mod: { s2: { dmg: 5.1 } } }],
  moves: {
    M: { su: 10, rc: 20, reach: 1.25, step: .9, dmg: 1.28 }, H: { su: 11, reach: 1.35, dmg: 2 },
    s1: { cost: 1, name: 'Bless You', thrown: 1, su: 28, hits: [0, 16, 34], rc: 28, reach: 3, dmg: 2, push: .15, stop: 6, hs: 38, knock: 1, fx: [{ k: 'poison', t: 420 }, { k: 'weak', t: 300 }] },
    s2: { cost: 2, name: 'Closer To The Light', su: 26, hits: [0, 46], rc: 30, reach: 1.9, step: 1.2, dmg: 3.4, push: .2, stop: 12, hs: 60, knock: 1, fx: [{ k: 'crack', t: 420, n: 2 }] },
    s3: { cost: 3, name: 'The Last Lamp', len: 206, hits: [74, 112, 152], dmg: 4.7, knock: 1, stop: 0, fx: [{ k: 'powerlock', t: 300 }, { k: 'weak', t: 480 }] } } };

/* how he feels in the hands: soft, wide and a little too late to stop. A feeler, a cuff, both elbows, and sorry */
export const combo = { chain: 5, style: 'Soft hands and long sleeves. Make a flash, then land one before it goes out.', L: { su: 6, rc: 14, reach: 1, step: .6, dmg: .76, hs: 24, stop: 4 }, U: { name: 'Excuse Me', su: 8, rc: 16, reach: 1, step: .6, dmg: .9, hs: 28 }, early: { U: 1 },
  trick: { seq: 'UUUU', name: 'At The Window', pose: 'bump', line: 'He bumps into them like a window at night. They go down, and the lamp is lit', knock: 1, stop: 14, dmg: 1.65, push: .9, su: 9, fx: [{ k: 'crack', t: 300 }], hit: (w, a, d) => { if (a.id === 'mothman') light(w, a, d.x, 1); } } };
export const nature = { immune: ['poison'], fears: ['burn'], why: 'Immune to Poison: he has eaten whole wardrobes, mothballs and all. Burn hurts double. He always wanted a closer look.' };
export const slip = { name: 'Once Round The Lamp', line: 'He flutters over their head, once round the light, and folds up again behind them.', pose: 'slflit', at: 19, len: 34 };
