/* node tests/smooth.mjs   feeds made up frame times to smooth.js and says when it would have made the picture lighter */
import assert from 'node:assert/strict'; import { makeSmooth, makeFigures } from '../smooth.js';
const run = (list) => { const s = makeSmooth(), at = []; let t = 0; for (const ms of list) { t += ms; if (s.feed(ms)) at.push(Math.round(t)); } return at; }, of = (ms, sec) => Array(Math.round(sec * 1000 / ms)).fill(ms), say = (n, v) => console.log('ok  ', n, v.length ? 'steps at ' + v.join(', ') + ' ms' : 'no step');
let v = run(of(16.7, 60)); assert.equal(v.length, 0); say('steady 16', v); v = run(of(8.3, 60)); assert.equal(v.length, 0); say('steady 8', v);
v = run(of(30, 4)); assert(v[0] >= 450 && v[0] <= 650, v + ''); assert(v.length >= 4 && v[1] - v[0] < 1100); say('steady 30', v);
v = run([...of(16.7, 3), 200, ...of(16.7, 3)]); assert.equal(v.length, 0); say('one 200 ms spike', v); v = run([...of(16.7, 3), 240, 160, ...of(16.7, 3), 180, 90, ...of(16.7, 2)]); assert.equal(v.length, 0); say('two spikes of two', v);
v = run([...of(16.7, 2), 4000, ...of(16.7, 2)]); assert.equal(v.length, 0); say('phone asleep', v); v = run(Array(120).fill(0).map((_, i) => i % 2 ? 33.4 : 16.7)); assert(v[0] < 700); say('every other frame late', v); v = run(of(120, 4)); assert(v[0] <= 1100); say('steady 120', v);
v = run(Array(600).fill(0).map((_, i) => i % 8 ? 16.7 : 33.4)); assert.equal(v.length, 0); say('one frame in eight late', v);
{ const f = makeFigures(); for (let i = 0; i < 1000; i++) f.feed(i % 10 ? 16.7 : 33.4); const g = f.get(); assert(g.mid === 16.5 && g.slow === 33.5 && g.long === 100, JSON.stringify(g)); f.wipe(); assert.equal(f.get().n, 0); console.log('ok   figures of a fight', JSON.stringify(g)); }
