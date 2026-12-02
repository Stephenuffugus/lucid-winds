// node test/fuzz.mjs [seeds=200] : random commands for whole nights; the invariants after every tick.
import { newWorld, step, check, save, load, hash, NIGHT } from '../src/sim/index.js';
import { invariants } from './invariants.mjs';

function rng(seed) { let a = seed | 0; return (n) => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; }; }

function night(seed, cmdsIn) {
  const R = rng(seed * 7919 + 1);
  const S = newWorld(seed);
  if (seed % 2) for (let i = 0, n = 1 + R(6); i < n; i++) S.schedule.push({ tick: 600 + R(1800), type: 'Usher', col: R(7), cross: R(2) ? 900 + R(3000) : 0 });
  const cmds = cmdsIn || [];
  const byTick = new Map();
  if (cmdsIn) for (const c of cmdsIn) { if (!byTick.has(c.tick)) byTick.set(c.tick, []); byTick.get(c.tick).push(c); }
  const saveAt = 300 + R(6600);
  let saved = null;
  const rate = 2 + R(30);
  while (!S.over) {
    let now = byTick.get(S.tick);
    if (!cmdsIn) {
      now = [];
      if (R(rate) === 0) {
        const k = R(10);
        let c;
        if (k < 4) c = { k: 'throw', from: 'sack', cell: R(56) };
        else if (k < 7) c = { k: 'throw', from: R(7), cell: R(56) };
        else if (k < 8) c = { k: 'throw', from: R(3) ? 'sack' : R(7), roof: true };
        else if (k < 9) c = { k: 'latch', open: R(4) > 0 };
        else c = { k: 'admit', id: S.guests.length ? S.guests[R(S.guests.length)] : 999 };
        if (R(5) === 0 || check(S, c)) { c.tick = S.tick; now.push(c); cmds.push(c); }
      }
    }
    step(S, now);
    invariants(S);
    if (S.tick === saveAt) saved = save(S);
  }
  return { S, cmds, saved, saveAt };
}

const N = +(process.argv[2] || 200);
let bad = 0, homes = 0, things = 0, lays = 0, sat = 0;
const t0 = process.hrtime.bigint();
for (let seed = 1; seed <= N; seed++) {
  try {
    const a = night(seed);
    const h = hash(a.S);
    const b = night(seed, a.cmds);
    if (hash(b.S) !== h) throw new Error('same seed and commands gave a different hash');
    const L = load(a.saved);
    const rest = a.cmds.filter((c) => c.tick >= a.saveAt);
    const byTick = new Map();
    for (const c of rest) { if (!byTick.has(c.tick)) byTick.set(c.tick, []); byTick.get(c.tick).push(c); }
    while (!L.over) { step(L, byTick.get(L.tick)); invariants(L); }
    if (hash(L) !== h) throw new Error('save at ' + a.saveAt + ', load, finish: a different hash');
    homes += a.S.stats.homecomings; things += a.S.thingIds.length; lays += a.S.stats.lays; sat += a.S.stats.sat;
  } catch (e) { bad++; console.log(`seed ${seed}: ${e.message}`); if (bad > 5) break; }
}
const ms = Number(process.hrtime.bigint() - t0) / 1e6;
console.log(`${N} seeds, ${bad} failed; ${things} Things made, ${lays} lays, ${homes} homecomings, ${sat} sittings; ${Math.round(ms)} ms`);
process.exit(bad ? 1 : 0);
