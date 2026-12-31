/* How much of a life a whole combo with a special on the end takes. node tests/bite.mjs   Percent of the other one's full health, no gear, every pairing. */
import { makeWorld, cap } from '../sim.js';
import { ORDER, FIGHTERS } from '../fighters.js';
import { go } from './link.mjs';
let worst = [0];
for (const id of ORDER) { const n = cap(makeWorld({ id }, { id }, 1).f[0]), seq = FIGHTERS[id].routes[0].seq.split(''), row = [];
  for (const [name, keys] of [['taps', Array(n).fill('L')], ['trick', seq]]) for (const s of ['s1', 's2', 's3']) { let sum = 0, top = 0, k = 0, only = 0;
    for (const opp of ORDER) if (opp !== id) for (let seed = 1; seed <= 12; seed++) { const r = go(id, opp, keys, 0, s, 6, 'block', 0, 1, 0, 0, seed), v = r.life / FIGHTERS[opp].hp * 100; sum += v; k++; if (v > top) top = v; if (v > worst[0]) worst = [v, id, opp, name, s]; }
    row.push(`${name}+${s} ${(sum / k).toFixed(0)} (top ${top.toFixed(0)})`); }
  console.log(id.padEnd(9), row.join('  ')); }
console.log('worst', worst.map(x => x.toFixed ? x.toFixed(0) : x).join(' '));
