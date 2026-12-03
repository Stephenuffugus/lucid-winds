// Four seeded streams (handoff 4.12). Only these may roll dice.
import { fnv } from './fixed.js';
export const STREAMS = ['visitors', 'hatch', 'chimneyTrait', 'chimneyObject'];
export function seedStreams(seed) {
  const r = {};
  for (const n of STREAMS) r[n] = (fnv(n + ':' + (seed >>> 0)) | 0);
  return r;
}
// mulberry32, one step, state kept in S.rng[name] as a signed 32 bit integer
export function draw(S, name, n) {
  const a = (S.rng[name] + 0x6D2B79F5) | 0;
  S.rng[name] = a;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
}
