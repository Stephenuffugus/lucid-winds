/* John Henry, out of the old song and nowhere else: the steel driver, and the calmest man in the tent. A hero, and drawn and written as one.
   All of his rules in one file. cast.js, combos.js and fighters.js each take their row from here by one added line.
   RHYTHM. He keeps a slow beat in his shoulders and one tap of his heel: f.mem.beat counts 0 to BEAT, and 0 is the tap. A blow begun on it lands harder, and lights f.mem.glow one step, three at most.
   Every step adds a little to everything he does, so somebody who never listens still has some of it. The price: one miss or one blocked blow and the glow goes out. The plain answer: block one, or step back. */
import { addFx, emit, shove, strike, stun, wheel } from './sim.js';

export const BEAT = 48, EARLY = 5, LATE = 8, STEPS = 3;   // ticks from tap to tap, and how far before and after it a blow still counts
const ON = .16, UP = .05, WARM = .04;                     // what the beat adds to a blow, what each step adds to that, and what each step adds to everything
const HARD = .0026;                                       // steel on hard things: what each point of their own armor over 40 adds to his blows, and each point under it takes off
/* Nobody gets round him and nobody is beneath him: the ring of kinds (sim.js, wheel) does not turn for John Henry, either way. So Tricksters do not run rings round a Brute here, and Brains get no easy meat */
const meet = (f, o) => { const a = f.def.kind, b = o.def.kind; f.mem.hard = (1 + HARD * ((o.def.armor || 0) - 40)) / wheel(a, b); f.inm = 1 / wheel(b, a); };
export const onBeat = m => m.beat >= BEAT - EARLY || m.beat <= LATE;
const light = (f, n) => { f.mem.glow = n; f.outm = (1 + WARM * n) * (f.mem.hard || 1); };
const cold = (w, f, why) => { const m = f.mem; if (!m.glow || m.dim === f.seq) return; m.dim = f.seq; light(f, f.own.a && why === 'block' ? m.glow - 1 : 0); emit(w, 'cold', f, { why, n: m.glow }); };

export const henry = { name: 'John Henry', kind: 'Brute', rig: 'steel', hp: 1215, atk: 17.4, armor: 40, wide: .98, spd: .95, color: '#4f78b8',
  rule: 'Rhythm', ruleLine: 'He taps his heel to a slow beat. A blow begun on the beat lands harder and his hammers glow a step brighter, three at most. One miss or one blocked blow and the glow goes out.',
  on: {
    warm: (w, f) => { if (f.mem.glow < STEPS) { light(f, f.mem.glow + 1); emit(w, 'glow', f, { n: f.mem.glow }); } },   // his down ending: one more step
    start: (w, f, o = w.f[1 - f.i]) => { Object.assign(f.mem, { beat: 24, glow: 0, seq: -1, dash: 0, struck: 0, dim: -1, on: 0 }); meet(f, o); light(f, 0); },
    guarded: (w, f) => cold(w, f, 'block'),
    tick: (w, f, o) => { const m = f.mem; if (w.over) return;
      m.beat = (m.beat + 1) % BEAT; if (m.struck > 0) m.struck--; if (!m.beat) emit(w, 'beat', f, { n: m.glow });
      if (f.st === 'dash' && f.t <= 1) m.dash = onBeat(m) ? 1 : 0;   // the thumb pressed it here, not when he arrives
      if (f.st !== 'atk') { if (f.st !== 'dash') m.dash = 0; return; }
      if (m.seq !== f.seq) { m.seq = f.seq; m.on = onBeat(m) || m.dash ? 1 : 0; m.dash = 0;
        if (m.on && f.mk !== 's3') { f.mv = Object.assign({}, f.mv, { dmg: f.mv.dmg * (1 + ON + UP * m.glow), stop: (f.mv.stop || 0) + 1 }); m.struck = 26; light(f, Math.min(STEPS, m.glow + 1)); emit(w, 'glow', f, { n: m.glow });
          if (f.own.d && m.glow === STEPS) m.full = f.seq; } }
      if (f.mk !== 's3' && !f.done && !(f.mv.cost && f.clean) && f.t === f.mv.su + (f.mv.hits ? f.mv.hits[f.mv.hits.length - 1] + 2 : f.mv.ac)) cold(w, f, 'miss'); },
    light: (w, f, o) => { if (f.own.d && f.mem.full === f.seq) addFx(w, o, 'crack', 240, f); } },
  counter: { name: 'Hold It There', line: 'He stops it dead on one hammer, and taps them on the chest with the other.', len: 50, at: 24,
    run: (w, f, a, s) => { strike(w, f, a, .85 * s); if (a.st === 'ko') return; shove(a, .5); stun(w, a, (f.own.c ? 96 : 66) * s); } },
  own: [
    { k: 'a', name: 'Steady Hands', cost: 1, line: 'A blocked blow dims the hammers one step, not all the way.' },
    { k: 'b', name: 'Two To A Spike', cost: 2, line: 'He strikes the spike twice, and the ground jumps twice.', mod: { s1: { hits: [0, 16], dmg: 1.75 } } },
    { k: 'c', name: 'Plenty Of Arm', cost: 2, line: 'Hold It There leaves them dizzy for longer.' },
    { k: 'd', name: 'All The Way Home', cost: 3, line: 'At full glow a quick blow on the beat cracks their armor.' }],
  moves: {
    M: { su: 5, rc: 18, reach: 1.15, dmg: 1.25, push: .5, stop: 8 }, H: { su: 10, rc: 26, reach: 1.35, step: .9, dmg: 2.1, push: 1, stop: 15, hs: 36 },
    s1: { cost: 1, name: 'Drive The Spike', thrown: 1, su: 28, hits: [0], rc: 26, reach: 3.4, dmg: 2.75, push: .3, stop: 11, hs: 36, knock: 1, fx: [{ k: 'crack', t: 250 }] },
    s2: { cost: 2, name: 'Cross The Hammers', thrown: 1, su: 26, hits: [0, 7, 14, 24], rc: 26, reach: 3.1, dmg: 1.65, push: .1, stop: 5, hs: 32, knock: 1, fx: [{ k: 'burn', t: 300, p: .5 }] },
    s3: { cost: 3, name: 'The Race', len: 218, hits: [84, 112, 150], dmg: 4.7, knock: 1, stop: 0, fx: [{ k: 'crack', t: 480, n: 2 }] } } };

/* how he feels in the hands: one up, one down, one up, steady as hammering. The fifth goes home */
export const combo = { chain: 6, style: 'Up, down, up, down. Steady as hammering.', L: { su: 5, rc: 14, reach: .98, step: .62, dmg: .84, hs: 23, stop: 5 }, U: { name: 'Back Swing', su: 7, rc: 15, reach: .98, step: .66, dmg: .88, hs: 26 }, early: { U: 1 },
  trick: { seq: 'ULULU', name: 'Flush With The Rail', pose: 'rail', line: 'Cracks their armor twice, and they go down', knock: 1, stop: 15, dmg: 1.8, push: .9, su: 9, fx: [{ k: 'crack', t: 420, n: 2 }] } };
export const nature = { immune: ['bleed'], why: 'Immune to Bleed: there is more iron in him than anything else. He meets everybody the same way, clever or quick, and the harder they are the harder his hammers land.' };
/* He steps round them in time, and his heel comes down on the beat */
export const slip = { name: 'Round The Rail', line: 'One long step round them in time, and a tap of the heel.', pose: 'slturn', at: 19, len: 34 };
