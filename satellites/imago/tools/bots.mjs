// node tools/bots.mjs [seeds=5] : three scripted players for night one (ENGINEERING 11).
import { newWorld, step, check, cellAt, nameOf, FLIGHT, U } from '../src/sim/index.js';

const walking = (S) => S.visitorIds.map((id) => S.visitors[id]).filter((v) => v.state === 'walk');
// where a visitor will be when a throw made now lands
const landingCell = (v) => cellAt(v.x, Math.max(0, v.z - v.speed * FLIGHT));
const nearest = (S) => walking(S).sort((a, b) => a.z - b.z || a.id - b.id)[0];
const sitters = (S) => S.tools.shelf.sat.length > 0;
const oldestSlot = (S) => { let best = -1; for (let i = 0; i < 7; i++) if (S.shelf[i] && (best < 0 || S.shelf[i] < S.shelf[best])) best = i; return best; };

export const BOTS = {
  // a potato at the nearest visitor whenever the recovery allows; the roof when it sits. Opens the latch once.
  Spammer(S) {
    const out = [];
    if (S.tick === 0) out.push({ k: 'latch', open: true });
    if (sitters(S)) out.push({ k: 'throw', from: 'sack', roof: true });
    else { const v = nearest(S); if (v) out.push({ k: 'throw', from: 'sack', cell: landingCell(v) }); }
    return out;
  },
  // one potato at each visitor early, lets everything home, then throws the oldest shelf Thing first
  Gardener(S, mem) {
    const out = [];
    if (S.tick === 0) out.push({ k: 'latch', open: true });
    const slot = oldestSlot(S);
    if (sitters(S)) { out.push(slot >= 0 && false ? null : { k: 'throw', from: 'sack', roof: true }); return out; }
    const fresh = walking(S).filter((v) => !mem.hit[v.id]).sort((a, b) => a.id - b.id)[0];
    if (fresh && check(S, { k: 'throw', from: 'sack', cell: landingCell(fresh) })) { mem.hit[fresh.id] = 1; out.push({ k: 'throw', from: 'sack', cell: landingCell(fresh) }); return out; }
    const v = nearest(S);
    if (v && v.stack.length && slot >= 0) out.push({ k: 'throw', from: slot, cell: landingCell(v) });
    return out;
  },
  Sleeper() { return []; },
};

export function play(name, seed, opts = {}) {
  const S = newWorld(seed);
  const mem = { hit: {} };
  let evictTicks = 0, firstSit = -1;
  while (!S.over) {
    let cmds = BOTS[name](S, mem).filter(Boolean).filter((c) => check(S, c));
    // the Sleeper, woken once the Usher sits: can it win the shelf back through the roof?
    if (name === 'Sleeper' && opts.wake && sitters(S)) { if (firstSit < 0) firstSit = S.tick; cmds = check(S, { k: 'throw', from: 'sack', roof: true }) ? [{ k: 'throw', from: 'sack', roof: true }] : []; }
    step(S, cmds);
  }
  const shelf = S.shelf.filter(Boolean).map((id) => nameOf(S.things[id]));
  return { S, shelf, firstSit };
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const N = +(process.argv[2] || 5);
  for (const [name, opts] of [['Spammer', {}], ['Gardener', {}], ['Sleeper', {}], ['Sleeper', { wake: true }]]) {
    const rows = [];
    for (let seed = 1; seed <= N; seed++) {
      const { S, shelf, firstSit } = play(name, seed, opts);
      const visitors = S.visitorIds.length, emptied = S.stats.emptied;
      rows.push({ seed, throws: S.stats.throws, emptied: `${emptied}/${visitors}`, sat: S.stats.sat, evicted: S.stats.evicted, home: S.stats.homecomings, shelf: shelf.length, things: S.thingIds.length, firstSit });
      if (seed === 1) console.log(`${name}${opts.wake ? ' (wakes to throw at the roof)' : ''}, seed 1, shelf at dawn: ${shelf.join(' | ') || 'empty'}`);
    }
    const avg = (k) => (rows.reduce((a, r) => a + r[k], 0) / rows.length).toFixed(1);
    console.log(`  ${name}${opts.wake ? '+wake' : ''}: throws ${avg('throws')}, emptied ${rows.map((r) => r.emptied).join(' ')}, sat ${avg('sat')}, evicted ${avg('evicted')}, homecomings ${avg('home')} (${rows.map((r) => r.home).join(',')}), shelf at dawn ${avg('shelf')}`);
  }
}
