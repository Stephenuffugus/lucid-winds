/* node tests/run.mjs          rules checks, then the matchup table
   node tests/run.mjs 400      same with 400 fights per pairing */
import assert from 'node:assert/strict';
import { makeWorld, step, gap, stacks, addFx, T, wheel, WHEEL, BAR } from '../sim.js';
import { FIGHTERS } from '../fighters.js';
import { GEAR } from '../gear.js';
import { makeAI } from '../ai.js';
const ids = Object.keys(FIGHTERS);
const W = (a, b, g = [], h = []) => { const w = makeWorld({ id: a, gear: g }, { id: b, gear: h }, 5); while (w.intro) step(w); w.ev = []; return w; };
const run = (w, n, a = {}, b = {}) => { for (let i = 0; i < n; i++) { step(w, a, b); } };
const near = w => { w.f[0].x = -.7; w.f[1].x = .7; };
const saw = (w, k) => w.ev.some(e => e.k === k);
const T1 = {
  'a light in range hits, out of range whiffs'() { let w = W('goose', 'rasputin'); near(w); step(w, { press: 'light' }); run(w, 20); assert(saw(w, 'hit')); w = W('goose', 'rasputin'); w.f[0].x = -3; step(w, { press: 'light' }); run(w, 40); assert(!saw(w, 'hit')); },
  'a medium closes the starting gap and hits'() { const w = W('tofu', 'rasputin'); step(w, { press: 'medium' }); run(w, 50); assert(saw(w, 'hit')); },
  'five links and the fifth knocks down'() { for (const id of ids) { const w = W(id, 'rasputin'); near(w); let n = 0; for (let i = 0; i < 200 && w.f[1].st !== 'down'; i++) step(w, { press: 'light' }); n = w.ev.filter(e => e.k === 'hit').length; assert.equal(n, 5, id); assert.equal(w.f[1].st, 'down'); } },
  'mashing never makes more than five in a row'() { const w = W('goose', 'tofu'); near(w); let run5 = 0, best = 0; for (let i = 0; i < 900; i++) { w.ev = []; step(w, { press: 'light' }); if (saw(w, 'hit')) best = Math.max(best, ++run5); if (w.f[1].st === 'idle' || w.f[1].st === 'up') run5 = 0; } assert(best <= 5, String(best)); },
  'holding block takes a sliver, a late block parries'() { let w = W('goose', 'rasputin'); near(w); run(w, 20, {}, { block: 1 }); const h = w.f[1].hp; step(w, { press: 'light' }, { block: 1 }); run(w, 12, {}, { block: 1 }); assert(saw(w, 'blocked')); assert(h - w.f[1].hp < 5); w = W('goose', 'rasputin'); near(w); step(w, { press: 'light' }); step(w); run(w, 20, {}, { block: 1 }); assert(saw(w, 'parry')); assert.equal(w.f[0].st, 'stun'); },
  'tapping block over and over does not parry'() { const w = W('goose', 'rasputin'); near(w); for (let i = 0; i < 30; i++) step(w, {}, { block: i % 4 < 2 }); step(w, { press: 'light' }, { block: 0 }); for (let i = 0; i < 14; i++) step(w, {}, { block: i % 4 < 2 }); assert(!saw(w, 'parry')); },
  'a heavy breaks a block'() { const w = W('tofu', 'rasputin'); near(w); run(w, 22, { heavy: 1 }, { block: 1 }); run(w, 20, {}, { block: 1 }); assert(saw(w, 'break')); assert.equal(w.f[1].st, 'stun'); },
  'a light beats a heavy being charged'() { const w = W('tofu', 'rasputin'); near(w); step(w, { heavy: 1 }); run(w, 3, { heavy: 1 }); step(w, { heavy: 1 }, { press: 'light' }); run(w, 14, { heavy: 1 }); assert(w.ev.some(e => e.k === 'hit' && e.i === 0 && e.caught)); },
  'a clean dodge costs nothing and sharpens'() { const w = W('goose', 'rasputin'); near(w); const h = w.f[1].hp; step(w, { press: 'light' }); step(w); step(w, {}, { press: 'back' }); run(w, 12); assert(saw(w, 'evade')); assert.equal(w.f[1].hp, h); assert(stacks(w.f[1], 'sharp')); },
  'two blows on one tick clash'() { const w = W('rasputin', 'rasputin'); near(w); step(w, { press: 'light' }, { press: 'light' }); run(w, 20); assert(saw(w, 'clash')); },
  'no bar, no special; three bars cannot be blocked'() { for (const id of ids) { const w = W(id, 'tofu'); near(w); step(w, { press: 's1' }); assert(!saw(w, 'special')); w.f[0].pw = 300; const h = w.f[1].hp; step(w, { press: 's3' }, { block: 1 }); run(w, 220, {}, { block: 1 }); assert(h - w.f[1].hp > 120, id); assert.equal(w.cine, null); assert(w.f[0].pw < BAR); } },
  'every special lands and ends'() { for (const id of ids) for (const s of ['s1', 's2']) { const w = W(id, 'rasputin'); near(w); w.f[0].pw = 200; step(w, { press: s }); run(w, 130); assert(saw(w, 'hit'), id + s); assert.equal(w.f[0].st, 'idle', id + s); } },
  'Rasputin gets up twice, heal block keeps him down'() { let w = W('tofu', 'rasputin'); for (let k = 0; k < 3; k++) { w.f[1].hp = 1; w.f[1].st = 'idle'; near(w); step(w, { press: 'light' }); run(w, 120); } assert.equal(w.ev.filter(e => e.k === 'revive').length, 2); assert(w.over); w = W('tofu', 'rasputin'); near(w); addFx(w, w.f[1], 'healblock', 300); w.f[1].hp = 1; step(w, { press: 'light' }); run(w, 20); assert(w.over); },
  'the goose steals gear and gives it back'() { const w = W('goose', 'rasputin', [], ['pan']); near(w); for (let i = 0; i < 90; i++) step(w, { press: 'light' }); assert(saw(w, 'steal')); assert.equal(w.f[0].loot.length, 1); run(w, 600); assert.equal(w.f[0].loot.length, 0); assert.equal(w.f[1].gear[0].gone, 0); },
  'tofu soaks the first debuff, cannot bleed'() { const w = W('tofu', 'goose'); addFx(w, w.f[0], 'bleed', 200, w.f[1]); assert.equal(stacks(w.f[0], 'bleed'), 0); addFx(w, w.f[0], 'burn', 200, w.f[1]); assert.equal(w.f[0].mem.flavor, 'burn'); assert.equal(stacks(w.f[0], 'burn'), 0); near(w); for (let i = 0; i < 90; i++) step(w, { press: 'light' }); assert(w.ev.some(e => e.k === 'fx' && e.i === 1 && e.fx === 'burn')); },
  'raccoons fall out at two thirds and one third'() { const w = W('tofu', 'raccoons'); near(w); w.f[1].hp = w.f[1].max * .66 + 1; step(w, { press: 'light' }); run(w, 30); assert.equal(w.f[1].mem.n, 2); assert(w.f[1].spd > 1); },
  'the wheel closes'() { WHEEL.forEach((k, i) => { assert.equal(wheel(k, WHEEL[(i + 1) % 5]), 1.2); assert.equal(wheel(WHEEL[(i + 1) % 5], k), .85); }); },
  'every piece of gear runs a whole fight'() { for (const g of Object.keys(GEAR)) assert(fight('goose', 'tofu', 3, [g], [g]).over, g); },
  'same seed, same fight'() { const a = fight('goose', 'raccoons', 11), b = fight('goose', 'raccoons', 11); assert.deepEqual([a.t, a.f[0].hp, a.f[1].hp], [b.t, b.f[0].hp, b.f[1].hp]); },
  'nobody leaves the ring or stands inside anybody'() { for (let s = 0; s < 12; s++) { const w = makeWorld({ id: ids[s % 4] }, { id: ids[(s + 1) % 4] }, s), A = makeAI(2, s), B = makeAI(2, s + 9); while (!w.over && w.t < 9000) { step(w, A(w, w.f[0]), B(w, w.f[1])); w.ev = []; assert(Math.abs(w.f[0].x) <= 4.601 && Math.abs(w.f[1].x) <= 4.601); assert(gap(w) > .2, String(gap(w))); assert(Number.isFinite(w.f[0].hp)); } } }
};
function fight(a, b, s, g = [], h = [], lv = 2) { const w = makeWorld({ id: a, gear: g }, { id: b, gear: h }, s), A = makeAI(lv, s * 7 + 1), B = makeAI(lv, s * 13 + 5); while (!w.over && w.t < 60 * 240) { step(w, A(w, w.f[0]), B(w, w.f[1])); w.ev = []; } return w; }
let bad = 0; for (const [n, f] of Object.entries(T1)) { try { f(); console.log('ok   ' + n); } catch (e) { bad++; console.log('FAIL ' + n + '\n     ' + String(e.stack).split('\n').slice(0, 4).join('\n     ')); } }
const N = +process.argv[2] || 120; let secs = [], tot = {};
console.log('\nrow wins % against column, mean AI, no gear, ' + N * 2 + ' fights each'); console.log(' '.repeat(10) + ids.map(i => i.padStart(10)).join(''));
for (const a of ids) { let row = a.padEnd(10); for (const b of ids) { if (a === b) { row += '         .'; continue; } let n = 0; for (let s = 1; s <= N; s++) { let w = fight(a, b, s); secs.push(w.t / 60); if (w.over && w.over.win === 0) n++; w = fight(b, a, s + 5000); if (w.over && w.over.win === 1) n++; } tot[a] = (tot[a] || 0) + n; row += String(Math.round(100 * n / N / 2)).padStart(10); } console.log(row + '   all ' + Math.round(100 * tot[a] / N / 6)); }
secs.sort((x, y) => x - y); console.log('fight length seconds: shortest ' + secs[0].toFixed(0) + ', middle ' + secs[secs.length >> 1].toFixed(0) + ', longest ' + secs.at(-1).toFixed(0));
process.exit(bad ? 1 : 0);
