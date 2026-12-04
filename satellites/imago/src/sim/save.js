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
// Schema steps (4 Dec, the week on one branch). A save one schema old is brought up to this one a step at a time: each step adds
// only what the newer rules read, with the value a new world starts with, and changes nothing that was in the save. A save older
// than the first step (no step written for it) still starts a new week. Proved by test/sim.mjs W.1 with a real save the test page
// made before night seven (test/saves/, schema 7, mid night six): it opens the same and plays on exactly as the old code did.
const STEPS = {
  // 7 -> 8 (night seven): the table the Landlord sits on, the turned room, a visitor's felt forms and its last bounce
  7(s) {
    if (!s.tools.table) s.tools.table = { sat: [] };
    if (s.turned === undefined) s.turned = null;
    if (s.attempt === undefined) s.attempt = 1;
    for (const id of Object.keys(s.visitors || {})) { const v = s.visitors[id]; if (!v.struck) v.struck = []; if (v.bounce === undefined) v.bounce = null; }
  },
};
export function upgrade(s) {
  while (s && typeof s === 'object' && s.schema !== SCHEMA && STEPS[s.schema]) { STEPS[s.schema](s); s.schema++; }
  return s;
}
// A saved string, resumed: the same week if it is this schema (after any steps), else a new week from `seed` (an older save, or garbage).
export function resume(str, seed) {
  let s = null;
  try { s = str ? upgrade(JSON.parse(str)) : null; } catch (_) { s = null; }
  return s && s.schema === SCHEMA ? s : newWorld(seed);
}
