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
  // the newcomer script's policy in node (tools/newcomer.mjs plays the same by touch): a potato at the middle of the table
  // when the first hand comes (4 s), potatoes at the Usher until the first lay, opens the latch at the first knock, then every
  // 1.5 s throws the first shelf Thing at the nearest Usher, or the sack at the roof when one sits.
  Newcomer(S, mem) {
    const out = [];
    if (S.tick === 120) return [{ k: 'throw', from: 'sack', cell: 24 }];
    if (S.tick % 45 !== 0) return out;
    if (S.guests.length && !S.latchOpen) out.push({ k: 'latch', open: true });
    if (sitters(S)) { out.push({ k: 'throw', from: 'sack', roof: true }); return out; }
    const v = walking(S).filter((x) => x.stack.length).sort((a, b) => a.z - b.z)[0];
    if (!v) return out;
    if (S.stats.lays === 0) { if (S.tick - v.born >= 240) out.push({ k: 'throw', from: 'sack', cell: landingCell(v) }); return out; }
    const slot = S.shelf.findIndex(Boolean);
    if (slot >= 0) out.push({ k: 'throw', from: slot, cell: landingCell(v) });
    return out;
  },
};

export function play(name, seed, opts = {}) {
  const S = newWorld(seed);
  const mem = { hit: {} };
  let evictTicks = 0, firstSit = -1;
  // the round-two target: each second from the first homecoming to 215 s, with a Thing on the shelf, is there an Usher
  // on the plain with something left in it to throw at?
  const cover = { checks: 0, ok: 0 };
  const m3 = { mischief: 0, back: 0, bored: 0, kinds: {} };
  while (!S.over) {
    if (S.stats.homecomings > 0 && S.tick < 6450 && S.tick % 30 === 0 && S.shelf.some(Boolean)) {
      cover.checks++;
      if (walking(S).some((v) => v.stack.length > 0)) cover.ok++;
    }
    let cmds = BOTS[name](S, mem).filter(Boolean).filter((c) => check(S, c));
    // the Sleeper, woken once the Usher sits: can it win the shelf back through the roof?
    if (name === 'Sleeper' && opts.wake && sitters(S)) { if (firstSit < 0) firstSit = S.tick; cmds = check(S, { k: 'throw', from: 'sack', roof: true }) ? [{ k: 'throw', from: 'sack', roof: true }] : []; }
    step(S, cmds);
    for (const e of S.events) { if (e.t === 'mischief') { m3.mischief++; m3.kinds[e.kind] = (m3.kinds[e.kind] || 0) + 1; } if (e.t === 'leave') m3.back++; if (e.t === 'bored') m3.bored++; }
  }
  const shelf = S.shelf.filter(Boolean).map((id) => nameOf(S.things[id]));
  return { S, shelf, firstSit, cover, m3 };
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const N = +(process.argv[2] || 5);
  for (const [name, opts] of [['Spammer', {}], ['Gardener', {}], ['Newcomer', {}], ['Sleeper', {}], ['Sleeper', { wake: true }]]) {
    const rows = [];
    for (let seed = 1; seed <= N; seed++) {
      const { S, shelf, firstSit, cover, m3 } = play(name, seed, opts);
      const visitors = S.visitorIds.length, emptied = S.stats.emptied;
      rows.push({ seed, throws: S.stats.throws, emptied: `${emptied}/${visitors}`, sat: S.stats.sat, evicted: S.stats.evicted, home: S.stats.homecomings, shelf: shelf.length, things: S.thingIds.length, firstSit, cover: cover.checks ? `${cover.ok}/${cover.checks}` : '-', toolSat: S.stats.sat, mischief: m3.mischief, back: m3.back, bored: m3.bored, guests: S.guests.length, slots: S.shelf.length, kinds: JSON.stringify(m3.kinds) });
      if (seed === 1) console.log(`${name}${opts.wake ? ' (wakes to throw at the roof)' : ''}, seed 1, shelf at dawn: ${shelf.join(' | ') || 'empty'}`);
    }
    const avg = (k) => (rows.reduce((a, r) => a + r[k], 0) / rows.length).toFixed(1);
    console.log(`  ${name}${opts.wake ? '+wake' : ''}: throws ${avg('throws')}, emptied ${rows.map((r) => r.emptied).join(' ')}, sat ${avg('sat')}, evicted ${avg('evicted')}, homecomings ${avg('home')} (${rows.map((r) => r.home).join(',')}), shelf at dawn ${avg('shelf')}, Usher to throw at ${rows.map((r) => r.cover).join(' ')}`);
    console.log(`    M3: bored ${avg('bored')}, mischief ${avg('mischief')} ${rows[0].kinds}, walked back ${avg('back')}, guests at the glass at dawn ${avg('guests')}, shelf slots ${avg('slots')}`);
  }
}
