// node tools/week.mjs [seeds=3] : the bots across four nights (M4; the fourth M6b). Each night's own numbers, and what the sky did on night 3.
// On night 2 and 3 every throwing bot also uses the lamp: it puts it on the cell of the nearest Moth Choir (so it is solid
// there) and throws at the roof whenever anything sits on any tool.
import { newWorld, step, check, cellAt, FLIGHT } from '../src/sim/index.js';
import { activeCount } from '../src/sim/world.js';
import { formName } from '../src/sim/names.js';
import { BOTS } from './bots.mjs';

const walking = (S) => S.visitorIds.map((id) => S.visitors[id]).filter((v) => v.state === 'walk');
const anySat = (S) => Object.keys(S.tools).some((k) => S.tools[k].sat.length);
export function withLamp(policy) {
  return (S, mem) => {
    if (anySat(S)) return [{ k: 'throw', from: 'sack', roof: true }];
    const out = [];
    const m = walking(S).filter((v) => v.kind === 'moths' && v.stack.length).sort((a, b) => a.z - b.z)[0];
    if (S.night >= 2 && m && S.tick % 15 === 0) { const c = cellAt(m.x, Math.max(0, m.z - m.speed * FLIGHT)); if (S.lamp.cell !== c) out.push({ k: 'lamp', cell: c }); }
    return out.concat(policy(S, mem));
  };
}
// M6a: the Gardener's finger. From night three, when the shelf is full and guests are waiting, it folds the walking Walker
// nearest the house back into an Egg (one fewer at a full door). It presses nothing else: no Salt, no Tongue, no Apology.
export function withFinger(policy) {
  return (S, mem) => {
    const out = policy(S, mem);
    if (process.env.NOFINGER || S.night < 3 || S.tick < S.finger.readyAt || S.shelf.indexOf(0) >= 0 || !S.guests.length) return out;
    const w = S.thingIds.map((id) => S.things[id]).filter((t) => t.owner.k === 'world' && t.mode === 'walk' && t.fam === 'Walker').sort((a, b) => a.z - b.z || a.id - b.id)[0];
    if (w) out.push({ k: 'press', cell: cellAt(w.x, w.z) });
    return out;
  };
}
// M6b: the Gardener's glass. On night four, once a night: when a walking Tide is two rows from the house (its middle in row 2
// or nearer) and plain Walkers walk in rows at or in front of it, it pours on the Walker nearest the house, so it becomes a
// Trouser Fish and gets home sooner. NOGLASS=1 turns it off.
export function withGlass(policy) {
  return (S, mem) => {
    const out = policy(S, mem);
    if (process.env.NOGLASS || S.night < 4 || mem.poured) return out;
    const tide = walking(S).find((v) => v.kind === 'tide' && Math.trunc(v.z / 65536) <= 2);
    if (!tide) return out;
    const tr = Math.trunc(tide.z / 65536);
    const w = S.thingIds.map((id) => S.things[id]).filter((t) => t.owner.k === 'world' && t.mode === 'walk' && t.fam === 'Walker' && Math.trunc(t.z / 65536) <= tr + 1).sort((a, b) => a.z - b.z || a.id - b.id)[0];
    if (!w) return out;
    const c = { k: 'pour', cell: cellAt(w.x, w.z) };
    if (check(S, c)) { mem.poured = 1; out.push(c); }
    return out;
  };
}
// Night five: the Gardener's breath. Whenever the breath is ready: a walking visitor still carrying, and behind it (farther from
// the house) in its own column a resting potato or walker: it blows from that Thing's square toward the house, so a Rolling Spud
// or a Tumbler rolls into the visitor's back. NOBREATH=1 turns it off.
export function withBreath(policy) {
  return (S, mem) => {
    const out = policy(S, mem);
    if (process.env.NOBREATH || S.night < 5 || S.tick < S.breath.readyAt || S.tools.breath.sat.length) return out;
    for (const v of walking(S).filter((x) => x.stack.length && x.z < 8 * 65536).sort((a, b) => a.z - b.z)) {
      const vc = cellAt(v.x, v.z), col = vc % 7, row = Math.trunc(vc / 7);
      for (let r = row + 1; r < 8; r++) {
        const id = S.occ[r * 7 + col]; if (!id) continue;
        const t = S.things[id]; if (t.fix || t.mode !== 'rest' || (t.fam !== 'Tuber' && t.fam !== 'Walker') || t.traits.indexOf('Rooting') >= 0) continue;
        const c = { k: 'gust', cell: r * 7 + col, dir: 0 };
        if (check(S, c)) { out.push(c); return out; }
      }
    }
    return out;
  };
}
// Night six: the Gardener's clock. Whenever the clock is ready and not sat on: the row holding the most resting, plain Plants (two
// at least; fixtures and Fishplants count, Trees do not) is wound, so they become Walkers now and start home. NOCLOCK=1 turns it off.
export function withClock(policy) {
  return (S, mem) => {
    const out = policy(S, mem);
    if (process.env.NOCLOCK || S.night < 6 || S.tick < S.clock.readyAt || S.clock.sorry || S.tools.clock.sat.length) return out;
    const n = new Array(8).fill(0);
    for (const id of S.thingIds) { const t = S.things[id]; if (t.owner.k === 'world' && t.mode === 'rest' && !t.fix && t.fam === 'Plant') n[Math.trunc(t.cell / 7)]++; }
    let best = -1; for (let r = 0; r < 8; r++) if (n[r] >= 2 && (best < 0 || n[r] > n[best])) best = r;
    if (best >= 0) out.push({ k: 'clock', row: best });
    return out;
  };
}
const G4 = withGlass(withFinger(BOTS.Gardener));
const G5 = withBreath(G4);
const G6 = withClock(G5);
const PLAN = {
  Spammer: [BOTS.Spammer, BOTS.Spammer, BOTS.Spammer, BOTS.Spammer, BOTS.Spammer, BOTS.Spammer],
  Gardener: [BOTS.Gardener, BOTS.Gardener, withFinger(BOTS.Gardener), G4, G5, G6],
  'Gardener, spams night 2': [BOTS.Gardener, BOTS.Spammer, withFinger(BOTS.Gardener), G4, G5, G6],
  Newcomer: [BOTS.Newcomer, BOTS.Newcomer, BOTS.Newcomer, BOTS.Newcomer, BOTS.Newcomer, BOTS.Newcomer],
  Sleeper: [BOTS.Sleeper, BOTS.Sleeper, BOTS.Sleeper, BOTS.Sleeper, BOTS.Sleeper, BOTS.Sleeper],
};
export const NIGHTS = +(process.env.NIGHTS || 6); // night six
export function week(name, seed, forms) {
  const S = newWorld(seed);
  const rows = [];
  for (let n = 1; n <= NIGHTS; n++) {
    if (n > 1) step(S, [{ k: 'next' }]);
    const pol = name === 'Sleeper' ? PLAN[name][n - 1] : withLamp(PLAN[name][n - 1]);
    const mem = { hit: {} };
    const s0 = Object.assign({}, S.stats);
    const r = { night: n, tocked: 0, credit: 0, eat: 0, inside: 0, well: 0, wind: 0, gustHits: 0, weatherGusts: 0, trouser: 0, trouserHome: 0, water: 0, echoes: 0, held: 0, echoLays: 0, hands: 0, peak: 0, echoParcel: 0, echoEmptied: 0, refused: 0, dusk: 0, rolled: 0, parcelThrows: 0 };
    while (!S.over) {
      const want = pol(S, mem).filter(Boolean);
      const cmds = want.filter((c) => check(S, c));
      // a throw refused although the arm is ready, the night not ending and no tool sat on: only the 64 cap could do that
      for (const c of want) if (c.k === 'throw' && cmds.indexOf(c) < 0 && S.tick >= S.throwReadyAt && S.tick + FLIGHT < 6900 && (c.from === 'sack' || !S.tools.shelf.sat.length) && (c.from === 'sack' || S.shelf[c.from])) r.refused++;
      step(S, cmds);
      for (const e of S.events) {
        if (e.t === 'become' && e.contact === 'Wind') r.wind++; if (e.t === 'gustHit') r.gustHits++; if (e.t === 'gust' && e.by !== 'breath') r.weatherGusts++;
        if (e.t === 'become' && e.contact === 'Water') { r.water++; if (e.variant === 'Trouser Fish') r.trouser++; }
        if (e.t === 'knock' && S.things[e.id].variant === 'Trouser Fish') r.trouserHome++;
        if (e.t === 'tock') r.tocked += e.ids.length; if (e.t === 'credit') r.credit++; if (e.t === 'eat') r.eat++; if (e.t === 'insideOut') r.inside++; if (e.t === 'well') r.well++;
        if (e.t === 'echo') r.echoes++; if (e.t === 'echoHeld') r.held++; if (e.t === 'hand') r.hands++;
        if (e.t === 'lay' && S.things[e.by] && S.things[e.by].echoOf) { r.echoLays++; if (!S.visitors[e.visitor].stack.length) r.echoEmptied++; }
        if (e.t === 'land' && e.cell < 0 && S.things[e.id].owner.dusk) { if (e.echo) r.echoParcel++; else r.parcelThrows++; }
      }
      if (S.tick === 600) r.dusk = activeCount(S);
      if (forms && n === 3 && S.tick === 600) forms(S);
      let act = 0; for (const id of S.thingIds) { const o = S.things[id].owner.k; if (o === 'world' || o === 'flight') act++; } if (act > r.peak) r.peak = act;
    }
    for (const k of ['throws', 'lays', 'homecomings', 'emptied', 'sat', 'evicted', 'presses', 'pours', 'gusts', 'winds']) r[k] = (S.stats[k] || 0) - (s0[k] || 0);
    r.visitors = S.visitorIds.filter((v) => S.visitors[v].born !== undefined).length;
    r.shelf = S.shelf.filter(Boolean).length; r.slots = S.shelf.length; r.guests = S.guests.length; r.bentLamp = S.lamp.bent ? 1 : 0;
    r.drafted = S.sky.length; r.rolled = S.sackHome; r.sack = S.sack.length;
    rows.push(r);
  }
  return rows;
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const N = +(process.argv[2] || 3);
  if (process.argv[3]) { // node tools/week.mjs 1 Spammer : the forms of everything active at night three's dusk (tick 600), seed N
    week(process.argv[3], N, (S) => {
      const n = {};
      for (const id of S.thingIds) { const t = S.things[id], o = t.owner.k; if (o !== 'world' && o !== 'flight' && !(o === 'parcel' && !t.owner.dusk)) continue; const k = t.fam + ' / ' + formName(t) + (t.traits.length ? ' [' + t.traits.join(' ') + ']' : '') + (t.mode === 'walk' ? ' walking' : ''); n[k] = (n[k] || 0) + 1; }
      console.log(activeCount(S) + ' active at night 3 dusk; sack ' + S.sack.length + '; dusk parcels ' + S.parcels.filter((id) => S.things[id].owner.dusk).length);
      for (const [k, v] of Object.entries(n).sort((a, b) => b[1] - a[1])) console.log(String(v).padStart(3) + '  ' + k);
    });
    process.exit(0);
  }
  console.log('| Bot | night | throws (counted for tomorrow) | refused for the cap | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (became parcels) | lays by echoes (visitors emptied) | throws that became parcels | potatoes rolled home at dawn (in the sack) | active at dusk | most Things active | presses | pours | Water contacts (Trouser Fish made, home) | gusts by the breath (by Weathers) | Wind contacts | hits by a Spud or Tumbler | winds of the clock (Things aged) | aged by Creditors | eaten by Appetites (inside out) | into a well |');
  console.log('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const name of Object.keys(PLAN)) {
    const all = []; for (let seed = 1; seed <= N; seed++) all.push(week(name, seed));
    for (let n = 0; n < NIGHTS; n++) {
      const avg = (k) => (all.reduce((a, w) => a + w[n][k], 0) / N).toFixed(1).replace(/\.0$/, '');
      const e3 = n >= 2;
      console.log(`| ${name} | ${n + 1} | ${avg('throws')} (${avg('drafted')}) | ${avg('refused')} | ${avg('emptied')} | ${avg('sat')} | ${avg('homecomings')} | ${avg('shelf')} of ${avg('slots')} | ${avg('guests')} | ${e3 ? avg('echoes') + ' (' + avg('echoParcel') + ')' : '-'} | ${e3 ? avg('echoLays') + ' (' + avg('echoEmptied') + ')' : '-'} | ${avg('parcelThrows')} | ${avg('rolled')} (${avg('sack')}) | ${avg('dusk')} | ${avg('peak')} | ${avg('presses')} | ${avg('pours')} | ${avg('water')} (${avg('trouser')}, ${avg('trouserHome')}) | ${avg('gusts')} (${avg('weatherGusts')}) | ${avg('wind')} | ${avg('gustHits')} | ${avg('winds')} (${avg('tocked')}) | ${avg('credit')} | ${avg('eat')} (${avg('inside')}) | ${avg('well')} |`);
    }
  }
}
