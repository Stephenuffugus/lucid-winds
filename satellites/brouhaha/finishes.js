/* The three other endings of a combo. The last blow of a chain may be chosen once the fighter has earned it: a flick down keeps them there (D), a swipe at them
   takes them to the boards (M), a swipe away leaves them lying and you out of reach (B). A plain tap is the ender it always was, and still hurts the most.
   Rules only, no drawing (finishshow.js draws them). Which ones a fighter HAS is the card's business: f.books.finish = { D: 1, M: 1, B: 1 }, and D: 2 for the second half.
   Without that not one number of a fight is different, which tests/finishes.mjs holds. The names and lines are the card's too: WHO in books/data.js.
   Times count from the blow, T = 0, held breath left out. Nobody waits longer than after the plain ender: yours is as long as its recovery, theirs as long as the fall.
   What is left of a finish after you have control back goes on by itself while you stand still, and lets go of you the moment you do anything else. */
import { WHO } from './books/data.js';
import { HALF, nip, heal, stacks, addFx, emit } from './sim.js';

/* which endings are built and looked at, one letter each. A fighter who is not here sleeps, whatever the card says */
export const READY = { goose: 'DMB', dracula: 'DMB', medusa: 'DMB', bigfoot: 'DMB', rasputin: 'DMB', horseman: 'DMB', monster: 'DMB', mummy: 'DMB', monkey: 'DMB', wolf: 'DMB' };
READY.alien = 'DMB';
READY.robin = 'DMB';
READY.baba = 'DMB';
READY.bunyan = 'DMB';
READY.gingerbread = 'DMB';
READY.humpty = 'DMB';
READY.ghost = 'DMB';
READY.mothman = 'DMB';
READY.minotaur = 'DMB';
READY.piper = 'DMB';
READY.henry = 'DMB';
READY.cyclops = 'DMB';
READY.kraken = 'DMB';
READY.rumpel = 'DMB';
READY.phoenix = 'DMB';
export const PRESS_OF = { down: 'D', medium: 'M', back: 'B' }, WORD = { D: 'down', M: 'fwd', B: 'back' };
export const SHARE = { D: .9, M: .8, B: .7 };   // of the plain ender
export const AWAY = 4.9;                        // how far apart the two are left by B, middle to middle
export const MORE = 36;                         // the second half of D comes at this tick
const TAKE = 18, GRAB = 7, BEATS = { D: 46, B: 44 };

export const awake = (f, k) => !!(f.books && f.books.finish && f.books.finish[k] && (READY[f.id] || '').includes(k));
export const nameOf = (id, k) => WHO[id][WORD[k]][0];
export const lineOf = (id, k) => WHO[id][WORD[k]][1];
export const moreOf = id => WHO[id].more;
/* the blow itself is the fighter's own ender with another ending, so it is thrown, blocked, dodged and slipped on the very same ticks */
export const finishMove = (id, k, E) => Object.assign({}, E, { fin: k, name: nameOf(id, k), dmg: E.dmg * SHARE[k], pose: 'F' + k });

/* what D leaves them with, in the card's words; more is the second half, on top of its sting */
const DOWN = {
  goose: { do: (w, f, o) => f.def.on.ender(w, f, o) },
  dracula: { do: (w, f) => { if (stacks(f === w.f[0] ? w.f[1] : w.f[0], 'bleed')) heal(w, f, f.max * .04); }, more: (w, f) => heal(w, f, f.max * .02) },
  medusa: { do: (w, f, o) => stone(w, f, o, 1), more: (w, f, o) => stone(w, f, o, 2) },
  horseman: { do: (w, f, o) => addFx(w, o, 'shock', 240, f) },
  bigfoot: { do: (w, f, o) => addFx(w, o, 'crack', 300, f) },
  monster: { do: (w, f, o) => f.def.on.read(w, f, o) },
  mummy: { do: (w, f, o) => f.def.on.read(w, f, o) },
  monkey: { do: (w, f, o) => f.def.on.vain(w, f, o) },
  wolf: { do: (w, f, o) => f.def.on.excuse(w, f, o) },
  robin: { do: (w, f, o) => f.def.on.offer(w, f, o) },
  baba: { do: (w, f, o) => f.def.on.seconds(w, f, o) },
  rasputin: { do: (w, f, o) => addFx(w, o, 'weak', 240, f) }
};
DOWN.ghost = { do: (w, f, o) => f.def.on.chill(w, f, o) };
DOWN.alien = { do: (w, f, o) => f.def.on.exam(w, f, o) };
DOWN.bunyan = { do: (w, f, o) => f.def.on.beaver(w, f, o) };
DOWN.gingerbread = { do: (w, f, o) => f.def.on.tray(w, f) };
DOWN.humpty = { do: (w, f, o) => addFx(w, o, 'crack', 300, f) };
DOWN.mothman = { do: (w, f, o) => f.def.on.wick(w, f, o) };
DOWN.minotaur = { do: (w, f, o) => addFx(w, o, 'weak', 240, f), more: (w, f, o) => addFx(w, o, 'weak', 360, f) };   // tied up in string: whatever they swing is softer for a while
DOWN.piper = { do: (w, f, o) => addFx(w, o, 'weak', 240, f), more: (w, f, o) => addFx(w, o, 'weak', 360, f) };   // tucked in under the bill: whatever they swing is softer for a while
DOWN.henry = { do: (w, f) => f.def.on.warm(w, f) };
DOWN.cyclops = { do: (w, f, o) => addFx(w, o, 'weak', 240, f), more: (w, f, o) => addFx(w, o, 'weak', 360, f) };   // patted flat, and then used as a step: whatever they swing is softer for a while
DOWN.kraken = { do: (w, f, o) => addFx(w, o, 'weak', 240, f), more: (w, f, o) => addFx(w, o, 'weak', 360, f) };   // very clean, and very soft
DOWN.rumpel = { do: (w, f, o) => { addFx(w, o, 'weak', 240, f); f.def.on.spool(w, f); }, more: (w, f, o) => addFx(w, o, 'weak', 360, f) };   // wound in thread: softer for a while, and one length stays on the spindle
DOWN.phoenix = { do: (w, f, o) => addFx(w, o, 'burn', 240, f), more: (w, f, o) => addFx(w, o, 'burn', 300, f) };   // sat on by something that is still warm
/* the third Stone sets them hard, and somebody lying down cannot be: so a finish never spends it, it only brings them up to two */
function stone(w, f, o, upto) { const had = stacks(o, 'stone'); if (had >= 2) { for (const e of o.fx) if (e.k === 'stone') e.t = Math.max(e.t, 380); } else if (had < upto || upto === 1) addFx(w, o, 'stone', f.own.a ? 720 : 380, f); }

export const apart = w => (w.f[0].def.wide + w.f[1].def.wide) / 2 + .3;
const ramp = (q, r = .3) => (q = Math.max(0, Math.min(1, q)), q < r ? q * q / (2 * r) / (1 - r / 2) : (q - r / 2) / (1 - r / 2));   // sets off slowly and arrives at a run
const out = q => 1 - (1 - Math.max(0, Math.min(1, q))) ** 2;

/* the blow has landed and they are going down */
export function begin(w, a, d, k) {
  const s = w.fin = { i: a.i, k, t: 0, dir: a.dir, ax: a.x, dx: d.x, with: 1, sting: a.mv.dmg / SHARE.D / 6, ko: d.st === 'ko', more: k === 'D' && a.books.finish.D > 1 ? 1 : 0 };
  a.kx = d.kx = 0; d.stuck = 1;
  if (k === 'M') { s.to = s.dir * HALF; s.n = Math.max(16, Math.min(38, Math.round(Math.abs(s.to - s.dx) / .34))); s.len = Math.max(40, GRAB + s.n + 10); }
  else if (k === 'B') { const need = Math.max(0, AWAY - Math.abs(a.x - d.x)), room = HALF - s.dir * -a.x; s.back = Math.min(need, Math.max(0, room)); s.on = need - s.back; s.len = BEATS.B; }
  else s.len = BEATS.D + (s.more ? 20 : 0);
}
const still = f => f.st === 'atk' && !!f.mv.fin || f.st === 'idle' || f.st === 'win';
export function fin(w) {
  const s = w.fin, a = w.f[s.i], d = w.f[1 - s.i], t = ++s.t;
  if (w.link || w.cine || a.st === 'ko' || !(d.st === 'down' || d.st === 'ko' || d.st === 'win' || d.st === 'up' && t > 20)) { w.fin = null; return; }
  if (s.with && !still(a)) s.with = 0;
  d.kx = 0;
  if (s.k === 'M') { const q = ramp((t - GRAB) / s.n);
    if (t <= GRAB + s.n) { d.x = s.dx + (s.to - s.dx) * q; if (s.with) { const beside = s.to - s.dir * apart(w); a.x = d.x - s.dir * (Math.abs(s.dx - s.ax) * (1 - q) + Math.abs(s.to - beside) * q); } }
    if (t === GRAB + s.n) emit(w, 'finbeat', d, { n: 'M', b: 'boards', by: a.id }); }
  else if (s.k === 'B') { if (s.with && t <= 22) a.x = s.ax - s.dir * s.back * out((t - 3) / 19); if (t <= 22) d.x = s.dx + s.dir * s.on * out(t / 22);
    if (t === 22) emit(w, 'finbeat', a, { n: 'B', b: 'gone', by: a.id }); }
  else if (!w.over) { const D = DOWN[a.id];
    if (t === TAKE) { D.do(w, a, d); emit(w, 'finbeat', d, { n: 'D', b: 'take', by: a.id }); }
    if (t === MORE && s.more) { emit(w, 'finbeat', d, { n: 'D', b: 'more', by: a.id }); if (D.more) D.more(w, a, d); nip(w, a, d, s.sting); } }
  if (t >= s.len) w.fin = null;
}
