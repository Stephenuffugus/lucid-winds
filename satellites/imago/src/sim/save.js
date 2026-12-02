// A save loses nothing. hash() is a 32 bit FNV over the canonical string.
import { fnv } from './fixed.js';
import { SCHEMA, newWorld } from './world.js';
export function canon(v) {
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
  return JSON.stringify(v);
}
export const save = (S) => canon(S);
export const load = (str) => JSON.parse(str);
export const hash = (S) => fnv(canon(S));
// A saved string, resumed: the same week if it is this schema, else a new week from `seed` (an older save, or garbage).
export function resume(str, seed) {
  let s = null;
  try { s = str ? JSON.parse(str) : null; } catch (_) { s = null; }
  return s && s.schema === SCHEMA ? s : newWorld(seed);
}
