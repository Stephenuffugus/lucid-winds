// A save loses nothing. hash() is a 32 bit FNV over the canonical string.
import { fnv } from './fixed.js';
export function canon(v) {
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
  return JSON.stringify(v);
}
export const save = (S) => canon(S);
export const load = (str) => JSON.parse(str);
export const hash = (S) => fnv(canon(S));
