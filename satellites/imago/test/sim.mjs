// node test/sim.mjs : the rule suite. Waits only in simulation ticks.
import { readFileSync, readdirSync } from 'node:fs';
import { newWorld, step, run, apply, check, save, load, hash, nameOf, formsOf, cellOf, cellAt, U, STUBS } from '../src/sim/index.js';
import { newThing } from '../src/sim/world.js';
import { restAt } from '../src/sim/place.js';
import { spawn } from '../src/sim/visitors.js';
import { invariants } from './invariants.mjs'; // the sack check lives there now (M5)
import { joinGuests, moodOf } from '../src/sim/guests.js';
import { become, makeFixture, split } from '../src/sim/contacts.js';
import { activeCount } from '../src/sim/world.js';
import { BECOME } from '../src/sim/rules.js';
import { bentStep } from '../src/sim/impact.js';
import { whereOf } from '../src/sim/names.js';
import { linesForThing, linesForSack } from '../src/view/panel.js';

let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('ok   ' + name); }
  catch (e) { fail++; console.log('FAIL ' + name + '\n     ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join('\n     ') : e)); }
}
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((m || '') + ' expected ' + JSON.stringify(b) + ' got ' + JSON.stringify(a)); }
function ok(v, m) { if (!v) throw new Error(m || 'not true'); }
const quiet = (seed = 1) => { const S = newWorld(seed); S.schedule = []; return S; };
const until = (S, pred, max, cmds) => { const lim = S.tick + max; while (S.tick < lim && !S.over) { step(S, cmds && cmds(S)); invariants(S); if (pred(S)) return true; } return false; };
const put = (S, fam, c, r, o) => { const th = newThing(S, fam, o); restAt(S, th, cellOf(c, r), true); return th; };
const evs = []; // events seen by until(), cleared per test
const watch = (S, max, cmds) => { evs.length = 0; const lim = S.tick + max; while (S.tick < lim && !S.over) { step(S, cmds && cmds(S)); invariants(S); for (const e of S.events) evs.push(e); } };

t('the simulation files use no clock, dice, page or fractions', () => {
  for (const f of readdirSync(new URL('../src/sim/', import.meta.url), { recursive: true })) {
    if (!f.endsWith('.js')) continue;
    const src = readFileSync(new URL('../src/sim/' + f, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    for (const bad of ['Math.random', 'Date', 'performance', 'window', 'document', '/view/', '/input/', 'Math.floor(', 'parseFloat'])
      ok(src.indexOf(bad) < 0, f + ' uses ' + bad);
    ok(!/\d\.\d/.test(src.replace(/'[^'\n]*'/g, "''")), f + ' has a decimal literal');
  }
});

t('first-night proof, scripted (first-fish.json)', () => {
  const sc = JSON.parse(readFileSync(new URL('../tools/scripts/first-fish.json', import.meta.url), 'utf8'));
  const S = newWorld(sc.seed);
  const by = {}; for (const c of sc.commands) (by[c.tick] = by[c.tick] || []).push(c);
  const seen = [];
  while (S.tick < 3000) { step(S, by[S.tick]); invariants(S); for (const e of S.events) seen.push(e); }
  const usher = S.visitors[1];
  const lay1 = seen.find((e) => e.t === 'lay');
  eq(lay1.tick, 912, 'the potato lands 12 ticks after the throw and the Usher lays');
  const fish = S.things[lay1.thing];
  eq(lay1.cell, cellOf(3, 7), 'the Fish lies behind the Usher (far row, its column)');
  const plant = seen.find((e) => e.t === 'become' && e.id === fish.id && e.to === 'Plant');
  eq(plant.tick, 912 + 60, 'Fishplant 60 ticks after landing on soil');
  const walker = seen.find((e) => e.t === 'become' && e.id === fish.id && e.to === 'Walker');
  eq(walker.tick, plant.tick + 300, 'Walker 300 ticks after becoming a Plant');
  const knock = seen.find((e) => e.t === 'knock' && e.id === fish.id);
  ok(knock && knock.tick < 2100, 'it reaches the door and knocks');
  const home = seen.find((e) => e.t === 'home' && e.id === fish.id);
  ok(home, 'the latch lets it in');
  eq(home.gen, 2, 'one generation older');
  const atHome = seen.filter((e) => e.t === 'home' && e.id === fish.id)[0];
  eq(atHome.slot, 0, 'lowest free slot');
  const lays2 = seen.filter((e) => e.t === 'lay' && e.by === fish.id);
  eq(lays2.length, 2, 'Heavy: the Usher lays two');
  eq(usher.stack.length, 0, 'the Usher is empty');
  eq(usher.state, 'husk', 'and stands as a husk');
  eq(S.things[lays2[0].thing].traits, ['Legged'], 'a Walker striker leaves Legged on what is laid');
  // it comes home a Walker, as the handoff's first-night proof says; thrown again and walking a second time it may grow its door
  const firstHome = seen.find((e) => e.t === 'home' && e.id === fish.id);
  const door = seen.find((e) => e.t === 'become' && e.id === fish.id && JSON.stringify(e).indexOf('Spare Room') >= 0);
  ok(!door || door.tick > firstHome.tick, 'it is still a Walker when it first comes home (the door, if any, grows later: ' + (door ? door.tick : 'never') + ' after ' + firstHome.tick + ')');
  eq(formsOf(fish).slice(0, 3), ['Fish', 'Fishplant', 'Walker'], 'its first three forms');
});

t('the homecomer is Heavy Slick Rooting, 2nd generation', () => {
  const S = newWorld(1);
  run(S, [{ tick: 900, k: 'throw', from: 'sack', cell: 45 }, { tick: 1500, k: 'latch', open: true }], 2100);
  const th = S.things[S.shelf[0]];
  eq(th.traits, ['Heavy', 'Slick', 'Rooting']);
  eq(nameOf(th), 'Heavy Slick Rooting Walker, 2nd generation');
});

t('Soil fires once per resting episode; a fresh rest makes a Tree, which lays Eggs', () => {
  const S = quiet();
  const f = put(S, 'Fish', 2, 4);
  watch(S, 200);
  eq(f.fam, 'Plant'); eq(f.fix, null, 'no Tree in the same episode');
  // lift and set down again: a fresh episode
  S.occ[f.cell] = 0; restAt(S, f, cellOf(2, 5), true); f.age = 0;
  watch(S, 61);
  eq(f.fix && f.fix.kind, 'Tree');
  watch(S, 2000);
  const eggs = evs.filter((e) => e.t === 'born' && e.by === f.id);
  eq(eggs.length, 3, 'three Eggs a night');
  ok(evs.filter((e) => e.t === 'become' && e.to === 'Nest').length >= 1, 'an Egg on soil becomes a Nest');
});

t('a Thing on a ter fixture is not on bare soil and ages twice as fast (Doormat)', () => {
  const S = quiet();
  const p = put(S, 'Tuber', 3, 3); p.latch.soil = true; // its soil already spent
  watch(S, 900);
  eq(p.fix && p.fix.kind, "Yesterday's Doormat");
  eq(p.fix.cells.length, 3, 'spreads to three cells');
  const e = put(S, 'Egg', 3, 3);
  watch(S, 301);
  ok(evs.some((x) => x.t === 'become' && x.id === e.id && x.contact === 'Time'), 'the Egg ages double and hatches into Something Else');
  ok(e.fam !== 'Egg' && e.traits.indexOf('Hollow') >= 0 && e.traits.length === 2, 'random family, Hollow plus one rare trait: ' + nameOf(e));
});

t('Egg on soil: Nest, three small Walkers, then Bone', () => {
  const S = quiet();
  const e = put(S, 'Egg', 3, 6);
  watch(S, 181);
  eq(e.fix && e.fix.kind, 'Nest');
  watch(S, 3 * 360 + 2);
  eq(evs.filter((x) => x.t === 'born' && x.by === e.id).length, 3);
  eq(e.fam, 'Bone'); eq(e.fix, null); ok(e.traits.indexOf('Hollow') >= 0);
});

t('Tuber on soil: Potato Vine for 600 ticks, slows the Usher, returns a Tuber that keeps its spent Soil', () => {
  const S = quiet();
  const p = put(S, 'Tuber', 3, 7);
  watch(S, 61);
  eq(p.fix && p.fix.kind, 'Potato Vine');
  spawn(S, { type: 'Usher', col: 3 });
  const v = S.visitors[S.visitorIds[0]];
  let slowSeen = false;
  for (let i = 0; i < 100; i++) { const z = v.z; step(S); invariants(S); if (z - v.z === 51) slowSeen = true; }
  ok(slowSeen, 'half speed while crossing the vine');
  watch(S, 500);
  eq(p.fix, null); eq(p.fam, 'Tuber'); ok(p.latch.soil, 'still spent');
});

t('Heavy lays two, Sharp lays from the bottom, Heavy+Sharp two from the bottom', () => {
  for (const [traits, want] of [[[], ['Fish']], [['Heavy'], ['Fish', 'Fish']], [['Sharp'], ['Egg']], [['Heavy', 'Sharp'], ['Egg', 'Fish']]]) {
    const S = quiet();
    spawn(S, { type: 'Usher', col: 2 });
    const v = S.visitors[S.visitorIds[0]];
    const s = newThing(S, 'Bone', { traits, owner: { k: 'shelf', at: 0 } }); S.shelf[0] = s.id;
    apply(S, { k: 'throw', from: 0, cell: cellAt(v.x, v.z) });
    watch(S, 13);
    eq(evs.filter((e) => e.t === 'lay').map((e) => S.things[e.thing].fam), want, traits.join('+'));
    ok(evs.filter((e) => e.t === 'lay').every((e) => S.things[e.thing].traits[0] === 'Sharp'), 'Bone leaves Sharp');
  }
});

t('a full shelf: the guest waits at the window, owned by the window', () => {
  const S = quiet();
  for (let i = 0; i < 7; i++) { const x = newThing(S, 'Fish', { owner: { k: 'shelf', at: i } }); S.shelf[i] = x.id; }
  const w = put(S, 'Walker', 3, 1);
  apply(S, { k: 'latch', open: true });
  watch(S, 300);
  eq(w.owner.k, 'guest'); eq(S.guests, [w.id]);
  S.shelf[6] = 0; S.things[S.thingIds[6]].owner = { k: 'jar' }; S.jar = S.thingIds[6]; // free a slot (as the jar would)
  watch(S, 2);
  eq(w.owner, { k: 'shelf', at: 6 }); eq(w.gen, 2);
});

t('admit names a guest out of order', () => {
  const S = quiet();
  const a = put(S, 'Walker', 3, 1), b = put(S, 'Walker', 4, 1);
  watch(S, 200);
  eq(S.guests.length, 2);
  apply(S, { k: 'admit', id: S.guests[1] }); apply(S, { k: 'latch', open: true });
  const second = S.guests[1];
  watch(S, 1);
  eq(S.shelf[0], second);
});

t('a full board: lays stay inside, the striker waits as a parcel, nothing lost', () => {
  const S = quiet();
  for (let r = 0; r < 8; r++) for (let c = 0; c < 7; c++) { const x = put(S, 'Bone', c, r); x.latch.soil = true; x.agedOut = true; }
  spawn(S, { type: 'Usher', col: 3 });
  const v = S.visitors[S.visitorIds[0]];
  apply(S, { k: 'throw', from: 'sack', cell: 52 });
  watch(S, 13);
  eq(v.stack.length, 3, 'nothing laid'); eq(S.parcels.length, 1, 'the potato waits as a parcel');
  const pid = S.parcels[0];
  const gone = S.things[S.occ[0]]; S.occ[0] = 0; gone.owner = { k: 'jar' }; gone.mode = 'wait'; gone.cell = -1; S.jar = gone.id;
  watch(S, 1);
  eq(S.things[pid].owner.k, 'world'); eq(S.things[pid].cell, 0);
});

t('the 64 cap never refuses a throw (2 Dec ruling: being unable to throw is a lock-up)', () => {
  const S = quiet();
  for (let i = 0; i < 56; i++) put(S, 'Bone', i % 7, Math.trunc(i / 7));
  for (let i = 0; i < 8; i++) { const x = newThing(S, 'Fish', { owner: { k: 'parcel', at: 0 } }); S.parcels.push(x.id); }
  eq(check(S, { k: 'throw', from: 'sack', cell: 3 }), true, 'at 64');
  for (let i = 0; i < 40; i++) { const x = newThing(S, 'Fish', { owner: { k: 'parcel', at: 0 } }); S.parcels.push(x.id); }
  eq(check(S, { k: 'throw', from: 'sack', roof: true }), true, 'at 104');
});

t('the Usher sits on the shelf; the shelf refuses; roof throws knock it off', () => {
  const S = newWorld(7); S.schedule = [{ tick: 0, type: 'Usher', col: 3 }];
  const x = newThing(S, 'Fish', { owner: { k: 'shelf', at: 0 } }); S.shelf[0] = x.id;
  ok(until(S, (S) => S.tools.shelf.sat.length === 1, 6000), 'it reaches the door');
  const v = S.visitors[S.tools.shelf.sat[0]];
  eq(v.state, 'sit');
  eq(check(S, { k: 'throw', from: 0, cell: 10 }), false, 'a sat-on shelf cannot be thrown from');
  const w = put(S, 'Walker', 3, 2); apply(S, { k: 'latch', open: true });
  watch(S, 200);
  eq(w.owner.k, 'guest', 'and takes no guests');
  const lays = [];
  for (let i = 0; i < 6 && v.state === 'sit'; i++) {
    ok(apply(S, { k: 'throw', from: 'sack', roof: true }), 'the sack always works');
    watch(S, 25); for (const e of evs) if (e.t === 'lay') lays.push(e);
  }
  eq(v.state, 'gone'); eq(S.tools.shelf.sat, []);
  eq(lays.length, 3, 'potatoes are Heavy: two then one');
  ok(lays.every((e) => Math.trunc(e.cell / 7) <= 1), 'what they lay comes out at the sill: ' + lays.map((e) => e.cell));
  watch(S, 31);
  eq(w.owner.k, 'shelf', 'the guest is let in once the shelf is free');
});

t('commands refused: recovery, empty slot, bad cell, throws too late for dawn', () => {
  const S = quiet();
  ok(apply(S, { k: 'throw', from: 'sack', cell: 10 }));
  eq(apply(S, { k: 'throw', from: 'sack', cell: 11 }), false, 'recovery');
  watch(S, 24);
  ok(check(S, { k: 'throw', from: 'sack', cell: 11 }));
  eq(check(S, { k: 'throw', from: 3, cell: 11 }), false, 'empty slot');
  eq(check(S, { k: 'throw', from: 'sack', cell: 56 }), false, 'off the table');
  eq(check(S, { k: 'throw', from: 'sack', cell: 1.5 }), false, 'a fraction');
  eq(S.log.tonight.length, 1, 'refusals are never logged');
  S.tick = 6888; S.throwReadyAt = 0;
  eq(check(S, { k: 'throw', from: 'sack', cell: 11 }), false, 'would land in dawn');
});

t("dawn: exactly one Time step, timed fixtures curl up, visitors go dormant, then nothing moves", () => {
  const S = quiet();
  const f = put(S, 'Fish', 1, 1); f.latch.soil = true;
  const p = put(S, 'Plant', 2, 2); p.latch.soil = true;
  const vine = put(S, 'Tuber', 5, 5);
  spawn(S, { type: 'Usher', col: 6 });
  S.tick = 6800;
  watch(S, 99);
  eq(vine.fix && vine.fix.kind, 'Potato Vine');
  watch(S, 2);
  eq(f.fam, 'Bone', 'Fish -> Bones'); eq(p.fam, 'Walker', 'Plant -> Walker');
  eq(vine.fix, null, 'the vine curled up'); eq(vine.fam, 'Tuber', 'and was not stepped again');
  eq(S.visitors[S.visitorIds[0]].state, 'dormant');
  const snap = save(S);
  watch(S, 298);
  eq(p.mode, 'rest', 'the night is still'); eq(S.over, false);
  watch(S, 1); eq(S.over, true);
});

t('a Walker with nowhere to go but round a Rib Fence goes round', () => {
  const S = quiet();
  const b = put(S, 'Bone', 3, 2); b.epTicks = 0;
  watch(S, 61);
  eq(b.fix && b.fix.kind, 'Rib Fence'); eq(b.fix.cells.length, 3);
  const w = put(S, 'Walker', 3, 5);
  let crossed = false;
  for (let i = 0; i < 900 && w.owner.k === 'world'; i++) { step(S); invariants(S); if (w.mode === 'walk' && b.fix.cells.indexOf(cellAt(w.x, w.z)) >= 0) crossed = true; }
  eq(w.owner.k, 'guest', 'it got home'); eq(crossed, false, 'without crossing the fence');
});

t('save in the middle, load, finish: the same hash as the unbroken night', () => {
  const cmds = [{ tick: 900, k: 'throw', from: 'sack', cell: 52 }, { tick: 1500, k: 'latch', open: true }, { tick: 2100, k: 'throw', from: 0, cell: 38 }, { tick: 2500, k: 'throw', from: 'sack', roof: true }];
  const A = run(newWorld(5), cmds, 7200);
  const B = run(newWorld(5), cmds, 1777);
  const C = load(save(B));
  run(C, cmds, 7200);
  eq(hash(C), hash(A));
  eq(hash(run(newWorld(5), cmds, 7200)), hash(A), 'same seed twice');
});

t('every unbuilt becoming is listed in STUBS and changes nothing', () => {
  ok(STUBS.length >= 12, 'stubs listed: ' + STUBS.length); // night five: the Wind rows left the list
  const S = quiet();
  const w = put(S, 'Plant', 0, 7);
  const before = JSON.stringify(w);
  S.events = []; eq(become(S, w, 'Light'), false); // the Long Wrist is the one row still stubbed
  eq(JSON.stringify(w), before); ok(S.events.some((e) => e.t === 'stub' && e.name === 'The Long Wrist'));
});

// ---- M3 part 1: guests have moods ----
const guest = (S, fam, o) => { const g = newThing(S, fam, o); joinGuests(S, g); return g; };
const fullShelf = (S, fam = 'Fish') => { for (let i = 0; i < S.shelf.length; i++) if (!S.shelf[i]) { const x = newThing(S, fam, { owner: { k: 'shelf', at: i } }); S.shelf[i] = x.id; } };

t('M3.1 a guest is Polite 20 s, Bored 15 s, then (a plain Walker has no mischief) walks back, parked, and sits down as a Sitter', () => {
  const S = quiet();
  const w = guest(S, 'Walker');
  watch(S, 599); eq(moodOf(S, w), 'polite');
  watch(S, 2); eq(moodOf(S, w), 'bored'); ok(evs.some((e) => e.t === 'bored' && e.id === w.id));
  watch(S, 450);
  eq(w.owner.k, 'world'); eq(w.cell, 3, 'it rests on the door cell'); ok(w.parked, 'parked'); eq(S.guests, []); eq(S.rude, 0, 'no rudeness spent');
  watch(S, 61);
  eq([w.fam, w.variant], ['Plant', 'Sitter'], 'Walker + Soil, parked: a Sitter'); ok(w.traits.indexOf('Legged') >= 0, 'leaving Walker it keeps its legs');
});

t('M3.1 an Egg guest hatches on the sill (Something Else) and joins the queue again as a Polite guest; one rudeness a night', () => {
  const S = quiet();
  const a = guest(S, 'Fish', { traits: ['Legged'] });
  const e = guest(S, 'Egg', { traits: ['Legged'] });
  watch(S, 30); const b = guest(S, 'Egg', { traits: ['Legged'] });
  watch(S, 1021);
  eq(a.owner.k, 'world', 'the Fish with legs walks back (its mischief needs the glass)'); ok(a.parked);
  const tell = evs.find((x) => x.t === 'tell'); eq(tell && tell.id, e.id, 'the Egg starts its tell at 35 s');
  watch(S, 60);
  ok(evs.some((x) => x.t === 'mischief' && x.id === e.id && x.kind === 'hatch'));
  ok(e.fam !== 'Egg' && e.lineage[e.lineage.length - 1][1] === 'Something Else', 'hatched: ' + nameOf(e));
  eq(e.owner.k, 'guest'); eq(S.guests[S.guests.length - 1], e.id, 'at the back of the queue'); eq(moodOf(S, e), 'polite');
  eq(S.rude, 1);
  watch(S, 40);
  eq(b.owner.k, 'world', 'the second Egg runs out of patience after the night\'s rudeness: it only walks back'); ok(!evs.some((x) => x.t === 'tell'));
});

t('M3.1 a Bone with legs rattles: the nearest visitor rushes for 3 s; it settles as a Rib Fence in row 0, off the door', () => {
  const S = quiet();
  spawn(S, { type: 'Usher', col: 3 });
  const v = S.visitors[S.visitorIds[0]];
  const b = guest(S, 'Bone', { traits: ['Legged'] });
  watch(S, 1050);
  watch(S, 61);
  ok(evs.some((x) => x.t === 'rush' && x.visitor === v.id));
  const z1 = v.z; watch(S, 10); eq(z1 - v.z, 2 * 10 * v.speed, 'double speed while rushed');
  eq(b.fix && b.fix.kind, 'Rib Fence'); ok(b.fix.cells.every((c) => c < 7 && c !== 3), 'row 0, never the door cell: ' + b.fix.cells);
  watch(S, 90); const z2 = v.z; watch(S, 10); eq(z2 - v.z, 10 * v.speed, 'then its own speed');
});

t('M3.1 a Tuber with legs wears the sack: one of the next five potatoes is born Legged, and walks home', () => {
  const S = quiet();
  const p = guest(S, 'Tuber', { traits: ['Legged'] });
  watch(S, 1111);
  ok(S.sackLegs && S.sackLegs.by === p.id, 'the souvenir is recorded'); const n = S.sackLegs.left; ok(n >= 1 && n <= 5);
  eq(p.owner.k, 'world'); ok(p.parked);
  const born = [];
  for (let i = 0; i < 5; i++) { ok(apply(S, { k: 'throw', from: 'sack', cell: 40 + i })); born.push(S.flights[S.flights.length - 1].id); watch(S, 24); }
  const legged = born.filter((id) => S.things[id].traits.indexOf('Legged') >= 0);
  eq(legged, [born[n - 1]], 'exactly the one it said'); eq(S.sackLegs, null);
});

t('M3.1 an empty Spare Room lets itself in to a full shelf, points, changes its mind on a tap, and holds its passenger', () => {
  const S = quiet();
  fullShelf(S);
  const r = guest(S, 'Walker', { variant: 'The Spare Room' });
  watch(S, 1051);
  const tell = evs.find((x) => x.t === 'tell'); eq(tell.kind, 'room'); eq(tell.slot, 0, 'it points at the first shelf Thing');
  eq(check(S, { k: 'point', slot: 9 }), false);
  ok(apply(S, { k: 'point', slot: 4 }), 'a tap on another shelf Thing changes its mind');
  const p = S.things[S.shelf[4]];
  watch(S, 60);
  eq(S.shelf[4], r.id, 'it sits in that Thing\'s slot'); eq(r.pay, [p.id]); eq(p.owner, { k: 'in', at: r.id }); eq(r.gen, 2);
  eq(check(S, { k: 'point', slot: 2 }), false, 'no tell, no point');
});

t('M3.1 anything Hollow at a full shelf unpacks on the sill: its payload joins the queue as a Polite guest', () => {
  const S = quiet();
  fullShelf(S);
  const h = guest(S, 'Fish', { traits: ['Legged', 'Hollow'] });
  const q = newThing(S, 'Tuber', { owner: { k: 'in', at: h.id } }); h.pay = [q.id];
  watch(S, 1111);
  ok(evs.some((x) => x.t === 'mischief' && x.kind === 'unpack'));
  eq(h.pay, []); eq(q.owner.k, 'guest'); eq(S.guests, [q.id]); eq(h.owner.k, 'world');
});

// ---- M3 part 2: containers ----
t('M3.2 Walker + Time is The Spare Room: it picks up the next resting Thing whole, carries it home, and lets it out on impact', () => {
  const S = quiet();
  const f = put(S, 'Fish', 3, 3, { traits: ['Sharp'] }); f.latch.soil = true; f.agedOut = true;
  const w = put(S, 'Walker', 3, 6); w.age = 719;
  watch(S, 1);
  eq(w.variant, 'The Spare Room'); eq(w.fam, 'Walker'); eq(w.traits, [], 'same family: no trait');
  ok(until(S, () => w.pay.length > 0, 600), 'it meets the Fish');
  eq(f.owner, { k: 'in', at: w.id }); eq(f.traits, ['Sharp'], 'carried whole'); eq(S.occ[cellOf(3, 3)], 0);
  ok(until(S, () => w.owner.k === 'guest', 600), 'home with its passenger');
  apply(S, { k: 'latch', open: true }); watch(S, 1);
  eq(w.owner.k, 'shelf'); eq(f.owner, { k: 'in', at: w.id }, 'the passenger stays inside on the shelf');
  watch(S, 30);
  ok(apply(S, { k: 'throw', from: w.owner.at, cell: cellOf(1, 4) }));
  watch(S, 13);
  eq(w.cell, cellOf(1, 4)); eq(f.owner.k, 'world'); eq(w.pay, []);
  ok(evs.some((e) => e.t === 'release' && e.passenger === f.id && e.why === 'impact'));
  eq(Math.max(Math.abs(f.cell % 7 - 1), Math.abs(Math.trunc(f.cell / 7) - 4)), 1, 'by the placement rule, next to it');
});

t('M3.2 Hollow: one payload slot, released on impact (a roof throw too); no container inside a container', () => {
  const S = quiet();
  const h = newThing(S, 'Fish', { traits: ['Hollow'], owner: { k: 'shelf', at: 0 } }); S.shelf[0] = h.id;
  const q = newThing(S, 'Egg', { owner: { k: 'in', at: h.id } }); h.pay = [q.id];
  ok(apply(S, { k: 'throw', from: 0, roof: true })); watch(S, 13);
  eq(q.owner.k, 'world'); eq(Math.trunc(q.cell / 7), 0, 'out at the sill');
  const room = put(S, 'Walker', 5, 6, { variant: 'The Spare Room' });
  const hol = put(S, 'Fish', 5, 3, { traits: ['Hollow'] }); hol.latch.soil = true; hol.agedOut = true;
  const plain = put(S, 'Fish', 5, 2); plain.latch.soil = true; plain.agedOut = true;
  ok(until(S, () => room.pay.length > 0, 900));
  eq(room.pay, [plain.id], 'it walked over the Hollow Fish and took the plain one'); eq(hol.owner.k, 'world');
});

t('M3.2 a container that stops being one lets its passenger out (a Spare Room sits down as a Sitter)', () => {
  const S = quiet();
  const r = put(S, 'Walker', 2, 2, { variant: 'The Spare Room' }); r.parked = true;
  const p = newThing(S, 'Tuber', { owner: { k: 'in', at: r.id } }); r.pay = [p.id];
  watch(S, 61);
  eq(r.variant, 'Sitter'); eq(r.pay, []); eq(p.owner.k, 'world');
  ok(evs.some((e) => e.t === 'release' && e.why === 'spill'));
});

// ---- M3 part 3: The Previous Version ----
t('M3.3 Bone + Time is The Previous Version: a permanent ground fixture; a Thing resting on it copies its traits once an episode', () => {
  const S = quiet();
  const b = put(S, 'Bone', 2, 4, { traits: ['Slick', 'Hollow'] }); b.latch.soil = true; b.age = 1349;
  watch(S, 1);
  eq(b.fix && b.fix.kind, 'The Previous Version'); eq(b.fix.layer, 'ter'); eq(b.fix.until, 0, 'permanent'); eq(S.occ[b.cell], 0, 'others can rest on it');
  const f = put(S, 'Fish', 2, 4, { traits: ['Heavy', 'Legged'] }); f.parked = true;
  const before = { fam: f.fam, gen: f.gen, mark: f.mark, lineage: JSON.stringify(f.lineage) };
  watch(S, 1);
  eq(f.traits, ['Slick', 'Hollow'], 'its traits, copied'); eq({ fam: f.fam, gen: f.gen, mark: f.mark, lineage: JSON.stringify(f.lineage) }, before, 'and nothing else');
  f.traits = ['Sharp']; watch(S, 5); eq(f.traits, ['Sharp'], 'once per resting episode');
  S.occ[f.cell] = 0; restAt(S, f, b.cell, true); watch(S, 1); eq(f.traits, ['Slick', 'Hollow'], 'a fresh rest copies again');
  watch(S, 7000); eq(b.fix && b.fix.kind, 'The Previous Version', 'still there after dawn');
});

// ---- M3 part 4: the no-path rule ----
const wallRow = (S, r) => { const out = []; for (let c = 0; c < 7; c++) { const p = put(S, 'Plant', c, r); makeFixture(S, p, BECOME.Plant.Soil, 'test'); out.push(p); } return out; };
t('M3.4 no path: a walker waits (never walks through); a visitor warns for 2 s, folds one marked blocker into a token, goes home', () => {
  const S = quiet(); S.tick = 600; // the visit (dusk would hand tokens straight back)
  const wall = wallRow(S, 2);
  const w = put(S, 'Walker', 3, 5, { traits: ['Heavy'] });
  watch(S, 400);
  eq(w.owner.k, 'world'); ok(w.noPath, 'it waits'); ok(Math.trunc(w.z / U) >= 3, 'on its side of the wall');
  ok(evs.some((e) => e.t === 'noPath' && e.id === w.id));
  spawn(S, { type: 'Usher', col: 3, cross: 900 });
  const v = S.visitors[S.visitorIds[S.visitorIds.length - 1]];
  ok(until(S, () => S.events.some((e) => e.t === 'warn'), 3000), 'a warning');
  const warn = S.events.find((e) => e.t === 'warn');
  eq(warn.fixture, wall[3].id, 'it marks the Tree straight ahead'); eq(warn.at, S.tick - 1 + 60);
  const z = v.z; watch(S, 59); eq(v.z, z, 'it waits 2 s'); eq(wall[3].fix && wall[3].fix.kind, 'Tree');
  watch(S, 1);
  ok(evs.some((e) => e.t === 'fold' && e.id === wall[3].id));
  eq(wall[3].owner, { k: 'parcel', at: cellOf(3, 2), dusk: true, why: 'folded' }, 'a dormant token until dusk'); eq(wall[3].fix, null);
  ok(until(S, () => v.state === 'sit', 3000), 'the visitor reaches the house');
  ok(w.owner.k === 'guest' || w.owner.k === 'shelf', 'and the walker got home through the gap');
  eq(wall.filter((p) => p.fix).length, 6, 'one fixture folded, no more');
  watch(S, 7200); eq(wall[3].owner.k, 'parcel', 'still folded away at the end of the night (it returns at dusk)');
});

t('M3.4 a Slick walker slides past; a walker standing where a fence forms steps off it', () => {
  const S = quiet();
  wallRow(S, 2);
  const w = put(S, 'Walker', 1, 4, { traits: ['Slick'] });
  ok(until(S, () => w.owner.k === 'guest', 900), 'Slick gets home through the wall');
  const S2 = quiet();
  const w2 = put(S2, 'Walker', 3, 4);
  ok(until(S2, () => w2.mode === 'walk' && w2.z < cellOf(0, 4) * 0 + 4 * U + U / 2 - 1000, 200));
  const under = cellAt(w2.x, w2.z); const tr = put(S2, 'Plant', under % 7, Math.trunc(under / 7)); makeFixture(S2, tr, BECOME.Plant.Soil, 'test');
  ok(until(S2, () => w2.owner.k === 'guest', 900), 'it steps off the new Tree and gets home');
});

// ---- M3 part 5: the husk signpost ----
t('M3.5 an emptied Usher is a signpost: a walker passing within half a cell turns round once for 3 s, then goes home', () => {
  const S = quiet();
  spawn(S, { type: 'Usher', col: 3 });
  const v = S.visitors[S.visitorIds[0]];
  v.stack.forEach((id) => { S.things[id].owner = { k: 'jar' }; }); S.jar = v.stack[0]; // (only to empty it for the test:)
  for (const id of v.stack.slice(1)) { const x = S.things[id]; x.owner = { k: 'world' }; restAt(S, x, cellOf(id % 2 ? 0 : 6, 7), true); x.agedOut = true; x.latch.soil = true; }
  v.stack = []; v.state = 'husk'; v.x = 3 * U + U / 2; v.z = 4 * U + U / 2;
  const w = put(S, 'Walker', 3, 6);
  ok(until(S, () => S.events.some((e) => e.t === 'turn'), 400), 'it turns');
  const zTurn = w.z; watch(S, 90);
  ok(w.z > zTurn, 'it walked away from the house for 3 s'); eq(w.turned, [v.id]);
  watch(S, 900);
  eq(w.owner.k, 'guest', 'then it carries on home, past the signpost again');
  eq(evs.filter((e) => e.t === 'turn').length, 0, 'once per walker per husk'); eq(w.turned, [v.id]);
});

// ---- M3 part 6: the Bent shelf ----
t('M3.6 a sat-on shelf comes back Bent: an eighth slot, swaps with the next slot every 20 s, saved', () => {
  const S = newWorld(7); S.schedule = [{ tick: 0, type: 'Usher', col: 3 }];
  const a = newThing(S, 'Fish', { owner: { k: 'shelf', at: 0 } }); S.shelf[0] = a.id;
  ok(until(S, (S) => S.tools.shelf.sat.length === 1, 6000));
  for (let i = 0; i < 6 && S.tools.shelf.sat.length; i++) { apply(S, { k: 'throw', from: 'sack', roof: true }); watch(S, 25); }
  eq(S.tools.shelf.sat, []); eq(S.tools.shelf.bent, true); eq(S.shelf.length, 8);
  const at0 = S.tools.shelf.cycle.at;
  const b = newThing(S, 'Egg', { owner: { k: 'shelf', at: 7 } }); S.shelf[7] = b.id;
  ok(check(S, { k: 'throw', from: 7, cell: 20 }), 'the eighth slot throws');
  while (S.tick <= at0) { step(S); invariants(S); }
  eq(S.shelf[0], 0); eq(S.shelf[1], a.id, 'slot 0 and 1 traded places'); eq(a.owner.at, 1);
  const str = save(S); const L = load(str); eq(L.tools.shelf.bent, true); eq(L.shelf.length, 8);
  for (let k = 0; k < 7; k++) { S.tick = S.tools.shelf.cycle.at; bentStep(S); invariants(S); }
  eq(S.shelf[0], a.id, 'riding the cycle, it goes round all eight and slot 7 trades with slot 0'); eq(S.shelf[6], b.id);
});

// ---- M3 part 7: finding things ----
t('M3.7 the inspect panel says where a Thing is whenever it is not simply resting; a container names its passenger', () => {
  const S = quiet(); S.tick = 600;
  spawn(S, { type: 'Usher', col: 3 });
  const v = S.visitors[S.visitorIds[0]];
  eq(whereOf(S, S.things[v.stack[0]]), 'inside the Usher');
  const r = newThing(S, 'Walker', { variant: 'The Spare Room', owner: { k: 'shelf', at: 2 } }); S.shelf[2] = r.id;
  const p = newThing(S, 'Fish', { traits: ['Slick'], owner: { k: 'in', at: r.id } }); r.pay = [p.id];
  eq(whereOf(S, p), 'inside the Spare Room on the shelf');
  ok(linesForThing(r, S).indexOf('Carrying Slick Fish, 1st generation.') >= 0, 'tapping the container names its passenger: ' + linesForThing(r, S));
  const g = guest(S, 'Fish', { traits: ['Legged'] });
  eq(whereOf(S, g), 'waiting at the glass (polite)'); S.tick += 700; eq(whereOf(S, g), 'waiting at the glass (bored)'); S.tick -= 700;
  const q = newThing(S, 'Bone'); q.owner = { k: 'parcel', at: 3 }; q.mode = 'wait'; S.parcels.push(q.id);
  eq(whereOf(S, q), 'waiting for a free cell');
  q.owner = { k: 'parcel', at: 3, dusk: true, why: 'folded' }; eq(whereOf(S, q), 'folded away until dusk');
  const rest = put(S, 'Egg', 0, 7); eq(whereOf(S, rest), '', 'simply resting: nothing to say');
  eq(linesForThing(rest, S).length, 3);
  S.sackLegs = { by: 1, left: 3 }; ok(linesForSack(S).indexOf('The 3rd potato from now has legs.') >= 0, 'the sack says which');
});

// ---- M3 part 8: growth limits ----
t('M3.8 past 64 Things a lay waits as a parcel until dusk (counted on the sack); past 12 visitors an arrival waits with a count', () => {
  const S = quiet(); S.tick = 600;
  for (let i = 0; i < 49; i++) { const x = put(S, 'Bone', i % 7, Math.trunc(i / 7)); x.latch.soil = true; x.agedOut = true; }
  for (let i = 0; i < 15; i++) { const x = newThing(S, 'Fish', { owner: { k: 'parcel', at: 0 } }); x.mode = 'wait'; S.parcels.push(x.id); }
  eq(activeCount(S), 64);
  spawn(S, { type: 'Usher', col: 3 });
  const v = S.visitors[S.visitorIds[0]];
  const s0 = newThing(S, 'Fish', { owner: { k: 'shelf', at: 0 } }); S.shelf[0] = s0.id; S.things[s0.id].traits = ['Heavy'];
  ok(apply(S, { k: 'throw', from: 0, cell: cellAt(v.x, v.z) }));
  watch(S, 13);
  const laid = evs.filter((e) => e.t === 'lay'); eq(laid.length, 2, 'it still lays: nothing stays stuck inside');
  ok(laid.every((e) => S.things[e.thing].owner.dusk && S.things[e.thing].owner.why === 'full'), 'they wait until dusk');
  ok(linesForSack(S).indexOf('3 waiting until dusk.') >= 0, 'with a count: ' + linesForSack(S));
  const S2 = quiet(); S2.tick = 600;
  for (let i = 0; i < 14; i++) S2.schedule.push({ tick: 601, type: 'Usher', col: i % 7, cross: 3000 });
  watch(S2, 2);
  eq(S2.visitorIds.length, 12); eq(S2.visitorParcels.length, 2);
});

t('M3.8 a Nest and a Tree keep their caps even when folded and made again; splits spend and share the brood budget', () => {
  const S = quiet(); S.tick = 600;
  const tr = put(S, 'Plant', 3, 5); makeFixture(S, tr, BECOME.Plant.Soil, 'test');
  watch(S, 1201); eq(tr.produced, 2);
  S.occ[tr.fix.cells[0]] = 0; tr.fix = null; restAt(S, tr, cellOf(3, 5), true); makeFixture(S, tr, BECOME.Plant.Soil, 'test');
  watch(S, 2400);
  eq(evs.filter((e) => e.t === 'born' && e.by === tr.id).length, 1, 'only one more Egg: three a night');
  const S3 = quiet();
  const pa = put(S3, 'Plant', 2, 2);
  S3.brood[pa.root] = 4;
  const kids = split(S3, pa, 'Plant', 3);
  eq(kids.length, 3); eq(S3.brood[pa.root], 1); ok(kids.every((k) => k.root === pa.root), 'children share the root budget');
  const more = split(S3, kids[0], 'Plant', 3);
  eq(more.length, 1, 'a child\'s split spends the same budget'); eq(S3.brood[pa.root], 0);
  invariants(S3);
});

t('M3.2 (fuzz seed 730) a Thing that stopped being a container this tick, passenger still inside, is never picked up', () => {
  const S = quiet();
  const r = put(S, 'Walker', 3, 3, { variant: 'The Spare Room' }); r.parked = true;
  const p = newThing(S, 'Tuber', { owner: { k: 'in', at: r.id } }); r.pay = [p.id];
  const h = put(S, 'Walker', 3, 6, { traits: ['Hollow'] });
  r.epTicks = 0; // it sits down (Sitter) on the very tick the Hollow walker reaches its cell
  let n = 0; while (S.tick < 400) { step(S); invariants(S); if (S.events.some((e) => e.t === 'become' && e.id === r.id)) n++; }
  eq(n, 1); ok(h.pay.indexOf(r.id) < 0);
});


// ---------------- M4: yesterday arrives ----------------
import { scheduleFor } from '../src/sim/nights/index.js';
import { fold } from '../src/sim/movers.js';
const toEnd = (S, cmds) => { while (!S.over) { step(S, cmds && cmds(S)); invariants(S); } };

t('M4.1 the week: next only after dawn, the same plain, ids go on, guests wait, tokens come back at dusk, dormant visitors stay', () => {
  const S = newWorld(3);
  ok(!check(S, { k: 'next' }), 'next is refused while the night runs');
  const tr = put(S, 'Plant', 0, 6); makeFixture(S, tr, BECOME.Plant.Soil, 'test');
  const nest = put(S, 'Egg', 5, 6); makeFixture(S, nest, BECOME.Egg.Soil, 'test');
  const fence = put(S, 'Bone', 6, 2); makeFixture(S, fence, BECOME.Bone.Soil, 'test');
  const home0 = fence.fix.cells[0]; fold(S, fence, 0); eq(fence.owner.dusk, true); eq(fence.owner.at, home0);
  const g = put(S, 'Walker', 0, 0); S.occ[g.cell] = 0; joinGuests(S, g);
  toEnd(S);
  eq(fence.owner.k, 'parcel', 'a folded token waits through night one');
  ok(S.visitorIds.some((v) => S.visitors[v].state === 'dormant'), 'some visitor walked offstage dormant');
  const dormant = S.visitorIds.filter((v) => S.visitors[v].state === 'dormant');
  const nextId = S.nextId, things = S.thingIds.length, made = tr.produced;
  ok(made >= 1, 'the Tree dropped Eggs on night one');
  ok(!check(S, { k: 'throw', from: 'sack', cell: 10 }), 'nothing else is heard after dawn');
  step(S, [{ k: 'next' }]); invariants(S);
  eq([S.night, S.tick, S.over, S.phase], [2, 0, false, 'dusk']);
  eq(S.events.map((e) => e.t), ['night']);
  eq(S.schedule, scheduleFor(2));
  eq(S.thingIds.length, things, 'every Thing carried over'); eq(S.nextId, nextId);
  eq(S.guests.indexOf(g.id) >= 0 || g.owner.k !== 'guest', true);
  if (g.owner.k === 'guest') eq(moodOf(S, g), 'polite');
  eq([tr.fix.kind, tr.produced], ['Tree', 0], 'a Tree drops three a night'); ok(nest.produced === undefined || nest.produced >= 0);
  watch(S, 601);
  eq(fence.owner.k, 'world', 'the folded token came back during dusk'); ok(fence.cell === home0 || (S.occ[home0] !== 0 && Math.abs(fence.cell - home0) <= 1), 'to its own cell, else the nearest');
  ok(dormant.every((v) => S.visitors[v].state === 'dormant'), 'dormant visitors do not return');
  const fresh = S.visitorIds.filter((v) => S.visitors[v].born === 600 && S.visitors[v].state !== 'dormant');
  eq(fresh.length, 1, 'night two\'s first arrival at 20 s'); ok(Math.min(...fresh) >= nextId, 'ids never restart');
  toEnd(S); step(S, [{ k: 'next' }]); eq(S.night, 3);
  for (let n = 3; n < 7; n++) { toEnd(S); step(S, [{ k: 'next' }]); }
  eq(S.night, 7); toEnd(S); ok(!check(S, { k: 'next' }), 'no eighth night');
});

import { litAt, lampCells } from '../src/sim/index.js';
const night2 = (seed = 1) => { const S = newWorld(seed, 2); S.schedule = []; return S; };
const usherAt = (S, type, c, r) => { spawn(S, { type, col: c, cross: 0 }); const v = S.visitors[S.visitorIds[S.visitorIds.length - 1]]; v.x = c * U + U / 2; v.z = r * U + U / 2; v.speed = 0; return v; };

t('M4.2 the lamp: night two only; a 3x3 patch clipped at the edges; moved, not copied; Bent lights the row; one litAt', () => {
  const S1 = quiet(); ok(!check(S1, { k: 'lamp', cell: 20 }), 'no lamp on night one');
  const S = night2(); eq(S.lamp.cell, -1); eq(lampCells(S), []);
  ok(apply(S, { k: 'lamp', cell: cellOf(3, 3) })); eq(lampCells(S).length, 9); ok(litAt(S, cellOf(4, 4)) && !litAt(S, cellOf(5, 3)));
  ok(apply(S, { k: 'lamp', cell: 0 })); eq(lampCells(S), [0, 1, 7, 8], 'clipped at the corner'); ok(!litAt(S, cellOf(3, 3)), 'moved, not copied');
  ok(apply(S, { k: 'lamp', cell: 55 })); eq(lampCells(S), [47, 48, 54, 55]);
  S.lamp.bent = true; ok(apply(S, { k: 'lamp', cell: cellOf(2, 4) })); eq(lampCells(S), [28, 29, 30, 31, 32, 33, 34], 'Bent: the full row');
  ok(!S.log.tonight.some((c) => c.k === 'throw'), 'the lamp is no throw');
});

t('M4.2 Light fires once per exposure: an Egg hatches on purpose (a Walker, its traits kept); a Lantern Fish lights five cells for 20 s', () => {
  const S = night2();
  const e = put(S, 'Egg', 1, 4, { traits: ['Heavy', 'Sharp'] });
  const f = put(S, 'Fish', 5, 4);
  apply(S, { k: 'lamp', cell: cellOf(1, 4) });
  watch(S, 1);
  eq([e.fam, e.traits], ['Walker', ['Heavy', 'Sharp', 'Hollow']], 'hatched with all its traits (and Egg\'s own as it leaves Egg)');
  eq(evs.filter((x) => x.t === 'become' && x.contact === 'Light').length, 1);
  apply(S, { k: 'lamp', cell: cellOf(5, 4) });
  watch(S, 1);
  eq(f.fix && f.fix.kind, 'Lantern Fish');
  ok(litAt(S, cellOf(5, 4)) && litAt(S, cellOf(5, 6) - 0) === false && litAt(S, cellOf(6, 4)));
  apply(S, { k: 'lamp', cell: cellOf(0, 0) });
  ok(litAt(S, cellOf(5, 5)) && litAt(S, cellOf(4, 4)) && litAt(S, cellOf(5, 3)) && !litAt(S, cellOf(4, 5)), 'its own cell and the four beside it');
  watch(S, 600);
  eq([f.fam, f.fix], ['Fish', null], 'after 20 s it curls back into a Fish');
  ok(!litAt(S, cellOf(5, 5)));
  const w = put(S, 'Tuber', 3, 6), u = put(S, 'Tuber', 2, 6);
  apply(S, { k: 'lamp', cell: cellOf(3, 6) }); watch(S, 2);
  eq([w.variant, u.variant], ['Watcher', 'Watcher']);
  eq(evs.filter((x) => x.t === 'become' && x.contact === 'Light').length, 2, 'once, not every tick');
});

t('M4.2 a fresh deliberate use is a new contact; leaving the light clears the latch; a Watcher shows the stacks in its row', () => {
  const S = night2();
  const f = put(S, 'Fish', 2, 2);
  apply(S, { k: 'lamp', cell: cellOf(2, 2) }); watch(S, 601);
  eq([f.fam, f.fix, f.latch.light], ['Fish', null, true], 'back to a Fish under the lamp: already lit, no second contact');
  watch(S, 30); eq(f.fix, null);
  apply(S, { k: 'lamp', cell: cellOf(2, 3) }); watch(S, 1);
  eq(f.fix && f.fix.kind, 'Lantern Fish', 'moving the lamp is a fresh use');
  const S2 = night2();
  const w = put(S2, 'Tuber', 0, 5, { variant: 'Watcher' });
  const v = usherAt(S2, 'Usher', 4, 5), v2 = usherAt(S2, 'Usher', 4, 6);
  watch(S2, 1); eq([v.seen, v2.seen], [w.id, 0]);
});

t('M4.3 the Moth Choir: Egg x4, solid only where light falls; a throw in the dark passes through and still lands on the cell', () => {
  const S = night2();
  const m = usherAt(S, 'Moth Choir', 3, 5);
  eq([m.kind, m.want, m.stack.map((id) => S.things[id].fam)], ['moths', 'lamp', ['Egg', 'Egg', 'Egg', 'Egg']]);
  watch(S, 1); eq(m.solid, false);
  apply(S, { k: 'throw', from: 'sack', cell: cellOf(3, 5) });
  watch(S, 13);
  eq(m.stack.length, 4, 'no lay in the dark'); ok(evs.some((x) => x.t === 'through' && x.visitor === m.id));
  const land = evs.find((x) => x.t === 'land'); eq(land.cell, cellOf(3, 5), 'it lands on the cell');
  apply(S, { k: 'lamp', cell: cellOf(3, 6) }); watch(S, 30); eq(m.solid, true);
  apply(S, { k: 'throw', from: 'sack', cell: cellOf(3, 5) }); watch(S, 13);
  eq(m.stack.length, 3, 'in the light it lays');
});

t('M4.3 the Moth Choir walks toward the lamp\'s column, else to the door; it squats on the lamp; evicted, the lamp comes back Bent', () => {
  const S = night2();
  apply(S, { k: 'lamp', cell: cellOf(6, 4) });
  spawn(S, { type: 'Moth Choir', col: 1, cross: 1500 });
  const m = S.visitors[S.visitorIds[0]];
  let firstRow0 = -1;
  until(S, () => { const r = Math.trunc(m.z / U); if (firstRow0 < 0 && r === 0) firstRow0 = Math.trunc(m.x / U); return m.state === 'sit'; }, 1600);
  eq(firstRow0, 6, 'reached row 0 in the lamp\'s column'); eq(m.state, 'sit'); eq(S.tools.lamp.sat, [m.id]);
  ok(S.tick - 1 <= 1500 + 1, 'in time'); eq(lampCells(S), [], 'a sat-on lamp lights nothing');
  ok(!check(S, { k: 'lamp', cell: 3 }), 'the lamp cannot be moved while sat on');
  for (let i = 0; i < 10 && m.state === 'sit'; i++) { apply(S, { k: 'throw', from: 'sack', roof: true }); watch(S, 25); }
  eq(m.state, 'gone'); eq(S.lamp.bent, true); eq(lampCells(S), [28, 29, 30, 31, 32, 33, 34], 'Bent: a full row');
  const S2 = night2();
  spawn(S2, { type: 'Moth Choir', col: 1, cross: 1500 });
  const m2 = S2.visitors[S2.visitorIds[0]]; let col0 = -1;
  until(S2, () => { if (col0 < 0 && Math.trunc(m2.z / U) === 0) col0 = Math.trunc(m2.x / U); return m2.state === 'sit'; }, 1600);
  eq([col0, m2.state], [1, 'sit'], 'no lamp: to the door, down its own column');
});

t('M4.3 night two: three Ushers and three Moth Choirs, every one can reach the house by 230 s wherever the lamp is', () => {
  const lines = scheduleFor(2);
  eq(lines.filter((e) => e.type === 'Usher').length, 3); eq(lines.filter((e) => e.type === 'Moth Choir').length, 3);
  for (const lampCol of [-1, 0, 6]) {
    const S = newWorld(1, 2);
    if (lampCol >= 0) apply(S, { k: 'lamp', cell: cellOf(lampCol, 4) });
    while (S.tick < 6900) step(S);
    eq(S.visitorIds.map((v) => S.visitors[v].state), ['sit', 'sit', 'sit', 'sit', 'sit', 'sit'], 'lamp column ' + lampCol);
  }
});

t('M4.3 a Moth Choir\'s husk is a streetlamp: it lights its cell for good', () => {
  const S = night2();
  const m = usherAt(S, 'Moth Choir', 2, 4);
  apply(S, { k: 'lamp', cell: cellOf(2, 4) }); watch(S, 1);
  for (let i = 0; i < 6 && m.state === 'walk'; i++) { apply(S, { k: 'throw', from: 'sack', cell: cellOf(2, 4) }); watch(S, 25); }
  eq(m.state, 'husk');
  apply(S, { k: 'lamp', cell: 55 }); watch(S, 1);
  ok(litAt(S, cellOf(2, 4)) && !litAt(S, cellOf(2, 3)), 'its cell only');
  while (!S.over) step(S); step(S, [{ k: 'next' }]); ok(litAt(S, cellOf(2, 4)), 'and the next night');
});

import { echoFootprint } from '../src/sim/index.js';
// a quiet week: no visitors on any night; `plan[night]` = [[tick, cmd], ...]
function week(nights, plan, seed = 1) {
  const S = quiet(seed); const seen = [];
  for (let n = 1; n <= nights; n++) {
    if (n > 1) { step(S, [{ k: 'next' }]); S.schedule = []; }
    const at = new Map(); for (const [tk, c] of (plan[n] || [])) { if (!at.has(tk)) at.set(tk, []); at.get(tk).push(c); }
    while (!S.over) { step(S, at.get(S.tick)); invariants(S); for (const e of S.events) seen.push(Object.assign({ night: n }, e)); }
  }
  return { S, seen };
}
const N1PLAN = [[700, { k: 'throw', from: 'sack', cell: cellOf(3, 4) }], [1000, { k: 'throw', from: 'sack', cell: cellOf(0, 6) }],
  [1300, { k: 'latch', open: true }], [1400, { k: 'throw', from: 'sack', roof: true }], [6850, { k: 'throw', from: 'sack', cell: 20 }]];

t('M4.4 night two rehearses night one: a hand 60 ticks before each recorded throw, rehearsal true, and nothing falls', () => {
  const { S, seen } = week(2, { 1: N1PLAN });
  const hands = seen.filter((e) => e.night === 2 && e.t === 'hand');
  eq(hands.map((h) => [h.tick, h.cell, h.at, h.rehearsal]), [[640, cellOf(3, 4), 700, true], [940, cellOf(0, 6), 1000, true], [1340, -1, 1400, true]]);
  eq(seen.filter((e) => e.night === 2 && (e.t === 'echo' || e.t === 'land')).length, 0, 'nothing falls on night two');
  eq(S.sky.length, 0, 'night two threw nothing: night three\'s sky is empty');
});

t('M4.4 the echo log: what is recorded (throws from shelf or sack onto plain or roof, tick, cell, source, snapshot), and what is not', () => {
  const S = quiet();
  S.tick = 700; const sh = put(S, 'Fish', 2, 2, { traits: ['Slick'] }); S.occ[sh.cell] = 0; sh.owner = { k: 'shelf', at: 0 }; S.shelf[0] = sh.id;
  ok(apply(S, { k: 'latch', open: true })); ok(apply(S, { k: 'throw', from: 0, cell: 30 }));
  ok(!apply(S, { k: 'throw', from: 'sack', cell: 31 }), 'refused in the recovery: not recorded');
  S.tick = 800; ok(apply(S, { k: 'throw', from: 'sack', roof: true }));
  S.tick = 6841; S.throwReadyAt = 0; ok(apply(S, { k: 'throw', from: 'sack', cell: 3 }), 'still allowed at 228.03 s...');
  eq(S.draft.map((e) => [e.tick, e.cell, e.roof, e.source, e.throwId]), [[700, 30, false, 'shelf', sh.id], [800, -1, true, 'sack', sh.id + 1]], '...but counts for no sky');
  eq(S.draft[0].snap.fam, 'Fish'); eq(S.draft[0].snap.traits, ['Slick']); eq(S.draft[0].snap.gen, 1); eq(S.draft[0].snap.mark, sh.mark);
  const S2 = newWorld(2, 2); S2.schedule = [];
  for (const c of [{ k: 'lamp', cell: 10 }, { k: 'latch', open: true }, { k: 'admit', id: 1 }, { k: 'point', slot: 0 }]) apply(S2, c);
  watch(S2, 7200);
  eq(S2.draft.length + S2.sky.length, 0, 'the lamp, a latch, an admit, a refused point, everything that happened by itself: nothing');
});

t('M4.4 from night three echoes are real: same cell, same tick, a new id, echoOf, the original untouched, a hand 60 before', () => {
  const plan2 = [[700, { k: 'throw', from: 'sack', cell: cellOf(3, 5) }], [1000, { k: 'throw', from: 'sack', cell: cellOf(6, 2) }], [1300, { k: 'throw', from: 'sack', roof: true }]];
  const S = quiet(); for (let n = 1; n < 2; n++) { while (!S.over) step(S); step(S, [{ k: 'next' }]); S.schedule = []; }
  const at = new Map(plan2.map(([k, c]) => [k, [c]]));
  while (!S.over) step(S, at.get(S.tick));
  const sky = S.sky.slice(); eq(sky.map((e) => [e.tick, e.cell]), [[700, cellOf(3, 5)], [1000, cellOf(6, 2)], [1300, -1]]);
  const orig = S.things[sky[0].throwId];
  step(S, [{ k: 'next' }]); S.schedule = [];
  eq(S.sky.length, 3, 'the sky carries into night three');
  watch(S, 700);
  const bare = (o) => JSON.stringify(Object.assign({}, o, { age: 0 })); // it may age by itself in the same tick
  const before = bare(orig);
  const hands = evs.filter((e) => e.t === 'hand'); eq(hands.map((h) => [h.tick, h.cell, h.rehearsal]), [[640, cellOf(3, 5), false]]);
  watch(S, 1);
  const echo = evs.find((e) => e.t === 'echo'); ok(echo, 'an echo fell');
  eq([echo.tick, echo.cell, echo.of], [700, cellOf(3, 5), orig.id]);
  const E = S.things[echo.id]; ok(E.id > orig.id && E.id !== orig.id, 'its own id'); eq(E.echoOf, orig.id);
  eq([E.fam, E.mark, E.knock], ['Tuber', orig.mark, orig.knock]);
  eq(bare(orig), before, 'the original is untouched wherever it is');
  const land = evs.find((e) => e.t === 'land' && e.id === E.id); eq([land.tick, land.target, land.echo], [700, cellOf(3, 5), true], 'it lands on the cell (and rests by the placement rule: the original holds that cell)');
  watch(S, 7200 - S.tick);
  const echoes = evs.filter((e) => e.t === 'echo'); eq(echoes.map((e) => [e.tick, e.cell]), [[1000, cellOf(6, 2)], [1300, -1]]);
  eq(S.sky.length, 0, 'echoes do not echo: an echo\'s fall is never recorded');
});

t('M4.4 an echo is three cells wide, centred, clipped at both edges, whatever its generation; a visitor it lands on lays', () => {
  eq(echoFootprint(cellOf(3, 4)), [cellOf(2, 4), cellOf(3, 4), cellOf(4, 4)]);
  eq(echoFootprint(cellOf(0, 4)), [cellOf(0, 4), cellOf(1, 4)]); eq(echoFootprint(cellOf(6, 7)), [cellOf(5, 7), cellOf(6, 7)]);
  for (const [col, hitCol] of [[0, 1], [6, 5], [3, 4], [3, 2]]) {
    const S = newWorld(1, 3); S.schedule = [];
    S.sky = [{ throwId: 999, tick: 700, cell: cellOf(col, 5), roof: false, source: 'shelf', snap: { fam: 'Fish', variant: '', traits: [], gen: 7, lineage: [['Fish', '']], mark: 3, knock: 'LSL' } }];
    S.tick = 690; const v = usherAt(S, 'Usher', hitCol, 5); const far = usherAt(S, 'Usher', col <= 3 && hitCol > col ? hitCol + 1 : hitCol - 1, 5);
    watch(S, 11);
    eq([v.stack.length, far.stack.length], [2, 3], 'col ' + col + ': the neighbour lays, two cells away does not (gen 7 would cover more)');
  }
});

t('M4.4 an echo that comes home and is thrown is an ordinary throw, recorded once', () => {
  const S = newWorld(1, 3); S.schedule = [];
  S.sky = [{ throwId: 999, tick: 700, cell: cellOf(3, 3), roof: false, source: 'sack', snap: { fam: 'Walker', variant: '', traits: ['Legged'], gen: 2, lineage: [['Walker', '']], mark: 3, knock: 'LSL' } }];
  apply(S, { k: 'latch', open: true });
  watch(S, 701); const E = S.things[evs.find((e) => e.t === 'echo').id];
  until(S, () => E.owner.k === 'shelf', 3000);
  eq(E.owner.k, 'shelf', 'it walked home and came in');
  const n = S.draft.length; ok(apply(S, { k: 'throw', from: E.owner.at, cell: 40 }));
  eq(S.draft.length, n + 1); eq(S.draft.filter((e) => e.throwId === E.id).length, 1);
  eq(S.draft[S.draft.length - 1].snap.gen, 3, 'snapshot at the moment of the throw');
});

import { resume, SCHEMA } from '../src/sim/index.js';
t('M4.5 save and resume keep the sequence: the night, the sky, the draft, the lamp and its Bent state; an older save starts a new week', () => {
  const cmds = { 1: [[700, { k: 'throw', from: 'sack', cell: 24 }], [2000, { k: 'throw', from: 'sack', cell: 10 }]],
    2: [[30, { k: 'lamp', cell: 31 }], [900, { k: 'throw', from: 'sack', cell: 33 }], [1500, { k: 'throw', from: 'sack', roof: true }], [3000, { k: 'lamp', cell: 12 }]],
    3: [[800, { k: 'throw', from: 'sack', cell: 45 }]] };
  const play = (S, from) => {
    for (let n = S.night; n <= 3; n++) {
      if (S.over) { step(S, [{ k: 'next' }]); }
      const at = new Map(); for (const [tk, c] of (cmds[S.night] || [])) at.set(tk, [c]);
      while (!S.over) { step(S, at.get(S.tick)); if (from && from(S)) return S; }
    }
    return S;
  };
  const A = newWorld(5); A.lamp.bent = true; play(A);
  const h = hash(A);
  for (const [night, tick] of [[2, 950], [2, 6950], [3, 600], [3, 701]]) {
    const B = newWorld(5); B.lamp.bent = true;
    play(B, (S) => S.night === night && S.tick === tick);
    const str = save(B);
    const C = resume(str, 77);
    eq([C.night, C.tick, C.sky.length, C.draft.length, C.lamp.cell, C.lamp.bent], [B.night, B.tick, B.sky.length, B.draft.length, B.lamp.cell, true]);
    play(C);
    eq(hash(C), h, 'saved on night ' + night + ' at ' + tick);
  }
  eq(A.schema, SCHEMA); eq(SCHEMA, 8); // night seven: schema 8
  const old = JSON.parse(save(newWorld(9))); old.schema = 1; old.night = 1; old.tick = 3000;
  const R = resume(JSON.stringify(old), 77); eq([R.schema, R.seed, R.night, R.tick], [SCHEMA, 77, 1, 0], 'an older save starts a new week');
  eq(resume('not json', 78).seed, 78);
});

t('M4.2 Bone in light: a Chalk Line three cells long for 20 s; a walker that touches it follows it to the far end, then goes home', () => {
  const S = night2();
  const b = put(S, 'Bone', 2, 3);
  apply(S, { k: 'lamp', cell: cellOf(2, 3) }); watch(S, 1);
  eq([b.fix && b.fix.kind, b.fix && b.fix.cells], ['Chalk Line', [cellOf(1, 3), cellOf(2, 3), cellOf(3, 3)]]);
  eq(S.occ[cellOf(2, 3)], 0, 'it lies on the ground: a Thing may stand on it');
  apply(S, { k: 'lamp', cell: 55 });
  const w = put(S, 'Walker', 2, 6); w.settle = 0; w.age = -5000;
  watch(S, 400);
  const fo = evs.find((e) => e.t === 'follow' && e.id === w.id); ok(fo, 'it followed the line'); eq(fo.to, cellOf(1, 3), 'to the end farther from the door');
  ok(evs.some((e) => e.t === 'chalkEnd' && e.id === w.id), 'reached the end');
  eq(evs.filter((e) => e.t === 'follow' && e.id === w.id).length, 1, 'once per line');
  until(S, () => b.fix === null, 700); eq(b.fam, 'Bone', 'after 20 s it is a Bone again');
});

t('M4.1 at dusk waiting parcels come back only while fewer than 64 Things are active; a brood budget is per night', () => {
  const S = quiet();
  const ps = []; for (let i = 0; i < 6; i++) { const p = newThing(S, 'Bone'); p.owner = { k: 'parcel', at: 30, dusk: true, why: 'full' }; p.mode = 'wait'; S.parcels.push(p.id); ps.push(p); }
  for (let i = 0; i < 61; i++) { const th = newThing(S, 'Bone'); th.owner = { k: 'in', at: 0 }; } // stand-ins that are not active
  while (!S.over) step(S);
  for (let i = 0; i < 61; i++) { const th = S.things[ps[5].id + 1 + i]; th.owner = { k: 'parcel', at: 0, dusk: true, why: 'full' }; th.mode = 'wait'; S.parcels.push(th.id); }
  S.parcels.sort((a, b) => a - b);
  const pa = put(S, 'Plant', 0, 0); S.brood[pa.root] = 0;
  step(S, [{ k: 'next' }]); S.schedule = [];
  eq(S.brood[pa.root], 12, 'the budget is 12 again');
  step(S); step(S);
  ok(activeCount(S) <= 64, 'no more than 64 active after dusk unpacking (' + activeCount(S) + ')');
  ok(S.parcels.length > 0, 'the rest wait for the next dusk');
});

t('M4.2 Walker in light: a Shadow Twin walks the mirrored column for 8 s; a visitor that meets it stops to look for 3 s, once', () => {
  const S = night2();
  const w = put(S, 'Walker', 1, 5); w.settle = 99999; // it stays put for the test
  const v = usherAt(S, 'Usher', 5, 3); v.speed = 200;
  apply(S, { k: 'lamp', cell: cellOf(1, 5) }); watch(S, 1);
  eq(w.fam, 'Walker', 'the Walker itself does not change');
  eq(S.shadows.length, 1); eq(Math.trunc(S.shadows[0].x / U), 5, 'the mirrored column');
  watch(S, 80);
  const look = evs.find((e) => e.t === 'look' && e.visitor === v.id); ok(look, 'the Usher stopped to look');
  const z0 = v.z; watch(S, 60); eq(v.z, z0, 'standing still while it looks');
  watch(S, 200); ok(v.z < z0, 'then walks on');
  eq(S.shadows.length, 0, 'gone after 8 s'); eq(evs.filter((e) => e.t === 'look').length, 0, 'once per shadow');
});

// ---- Everything comes home (the director's ruling, 2 Dec) ----
const fullPlain = (S) => { // 56 resting Bones that will not change, and 8 parcels waiting for a cell: 64 active
  for (let i = 0; i < 56; i++) { const x = put(S, 'Bone', i % 7, Math.trunc(i / 7)); x.latch.soil = true; x.agedOut = true; x.age = -99999; }
  for (let i = 0; i < 8; i++) { const x = newThing(S, 'Fish', { owner: { k: 'parcel', at: 0 } }); x.mode = 'wait'; S.parcels.push(x.id); }
  eq(activeCount(S), 64);
};
t('R.1 at dawn the plain potatoes roll home: which do and which do not', () => {
  const S = quiet(); S.tick = 6880;
  const plain = put(S, 'Tuber', 0, 3), old = put(S, 'Tuber', 1, 3, { gen: 4 }); old.lineage.push(['Tuber', 'Watcher'], ['Tuber', '']);
  const watcher = put(S, 'Tuber', 2, 3, { variant: 'Watcher' }), legged = put(S, 'Tuber', 3, 3, { traits: ['Legged'] });
  const heavy = put(S, 'Tuber', 4, 3, { traits: ['Heavy'] }), bone = put(S, 'Bone', 5, 6); // away from the Doormats the Heavy and Legged potatoes become
  for (const x of [plain, old, watcher, legged, heavy, bone]) { x.latch.soil = true; x.settle = 99999; }
  const shelfed = newThing(S, 'Tuber', { owner: { k: 'shelf', at: 0 } }); S.shelf[0] = shelfed.id;
  ok(apply(S, { k: 'throw', from: 'sack', cell: 50 })); const flying = S.things[S.flights[0].id]; // lands at 6892: rests at dawn, rolls
  watch(S, 30);
  eq(evs.find((e) => e.t === 'rollHome').n, 3);
  eq(S.sack, [plain.id, old.id, flying.id], 'the plain potatoes, oldest first (a potato that was a Watcher once rolls too)');
  for (const x of [plain, old, flying]) { eq([x.owner.k, x.cell, x.mode, x.fam], ['sack', -1, 'wait', 'Tuber']); ok(S.occ.indexOf(x.id) < 0, 'off the plain'); }
  eq(old.gen, 4, 'a real Thing: it keeps its generation and lineage'); eq(old.lineage.length, 3);
  for (const x of [watcher, legged, heavy, bone]) eq(x.owner.k, 'world', x.fam + ' ' + x.variant + ' ' + x.traits + ' stays out');
  eq(bone.lineage.length, 2, 'the Bone still had its Time step');
  eq(S.shelf[0], shelfed.id, 'a potato on the shelf is home already');
  eq(linesForSack(S).indexOf('3 potatoes came home last night.') >= 0, true, linesForSack(S).join(' / '));
  eq(whereOf(S, plain), 'in the potato sack');
});
t('R.1 the order at dawn: a Vine curls up into a potato that rolls home before the Time step (no Doormat is made of it)', () => {
  const S = quiet(); S.tick = 6880;
  const v = put(S, 'Tuber', 3, 3); become(S, v, 'Soil');
  eq(v.fix && v.fix.kind, 'Potato Vine'); ok(v.fix.until > 7200, 'it would outlast the night');
  watch(S, 30);
  eq([v.owner.k, v.fix, v.fam, v.variant, v.traits], ['sack', null, 'Tuber', '', []], 'curled up, then rolled home');
  eq(S.ter.filter((x) => x.k === 'fix').length, 0, 'no Doormat on the plain');
  const d = put(S, 'Tuber', 1, 1); become(S, d, 'Time'); ok(d.fix && d.fix.kind === "Yesterday's Doormat");
});
t('R.1 a throw from the sack hands out the oldest potato first, its id and mark kept; an empty sack makes a new one', () => {
  const S = quiet(); S.tick = 6880;
  const a = put(S, 'Tuber', 0, 3), b = put(S, 'Tuber', 1, 3); a.latch.soil = true; b.latch.soil = true; a.settle = b.settle = 99999;
  watch(S, 30); eq(S.sack, [a.id, b.id]);
  while (!S.over) step(S);
  step(S, [{ k: 'next' }]); S.schedule = [];
  eq(S.sack, [a.id, b.id], 'the sack carries into the next night');
  S.tick = 700; const n0 = S.stats.born;
  ok(apply(S, { k: 'throw', from: 'sack', cell: cellOf(3, 4) })); eq(S.flights[0].id, a.id, 'the oldest first'); eq(S.draft[0].throwId, a.id);
  eq(S.draft[0].snap.mark, a.mark, 'its own mark');
  watch(S, 13); eq([a.owner.k, a.cell, a.mode, a.latch.soil, a.epStart], ['world', cellOf(3, 4), 'rest', false, 712], 'it rests as fresh');
  S.throwReadyAt = 0; ok(apply(S, { k: 'throw', from: 'sack', cell: 40 })); eq(S.flights[0].id, b.id);
  S.throwReadyAt = 0; ok(apply(S, { k: 'throw', from: 'sack', cell: 41 })); eq(S.stats.born, n0 + 1, 'the sack empty: a new potato');
  eq(S.sack, []);
});
t('R.2 an echo at the cap still falls, a visitor it lands on lays, and the echo waits as a dusk parcel; no echo is held', () => {
  const S = newWorld(1, 3); S.schedule = [];
  S.sky = [{ throwId: 999, tick: 700, cell: cellOf(3, 5), roof: false, source: 'sack', snap: { fam: 'Tuber', variant: '', traits: [], gen: 1, lineage: [['Tuber', '']], mark: 3, knock: 'LSL' } }];
  S.tick = 690; fullPlain(S);
  const v = usherAt(S, 'Usher', 3, 5);
  watch(S, 11);
  const e = evs.find((x) => x.t === 'echo'); ok(e, 'the echo fell at the cap'); eq(e.tick, 700);
  eq(evs.filter((x) => x.t === 'echoHeld').length, 0);
  eq(v.stack.length, 2, 'the visitor laid');
  const E = S.things[e.id]; eq([E.owner.k, E.owner.dusk, E.owner.why], ['parcel', true, 'full'], 'the echo waits until dusk');
  const laid = evs.filter((x) => x.t === 'lay'); ok(laid.every((x) => S.things[x.thing].owner.dusk), 'and so does what was laid');
  eq(activeCount(S), 64, 'the plain still holds 64');
});
t('R.3 a throw at the cap (sack, shelf or roof) is accepted, does its impact, and the Thing waits as a dusk parcel', () => {
  const S = quiet(); S.tick = 690; fullPlain(S);
  const v = usherAt(S, 'Usher', 2, 4);
  ok(apply(S, { k: 'throw', from: 'sack', cell: cellOf(2, 4) }), 'from the sack');
  const p = S.flights[0].id;
  watch(S, 13);
  eq(v.stack.length, 2, 'it hit: the visitor laid'); eq([S.things[p].owner.k, S.things[p].owner.dusk], ['parcel', true]);
  const sh = newThing(S, 'Fish', { owner: { k: 'shelf', at: 0 } }); S.shelf[0] = sh.id; S.throwReadyAt = 0;
  const v2 = usherAt(S, 'Usher', 5, 4);
  ok(apply(S, { k: 'throw', from: 0, cell: cellOf(5, 4) }), 'from the shelf'); watch(S, 13);
  eq(v2.stack.length, 2, 'the second visitor laid'); eq(sh.owner.dusk, true);
  S.throwReadyAt = 0; ok(apply(S, { k: 'throw', from: 'sack', roof: true }), 'at the roof'); watch(S, 13);
  eq(activeCount(S), 64);
  while (!S.over) step(S);
  step(S, [{ k: 'next' }]); S.schedule = []; watch(S, 2);
  ok(activeCount(S) <= 64, 'at dusk the parcels come back only up to the cap');
});
t('R.5 the save keeps the sack (schema 3): the same potatoes, in order, and the same week after', () => {
  const S = quiet(); S.tick = 6880; for (let c = 0; c < 4; c++) { const x = put(S, 'Tuber', c, 2); x.latch.soil = true; x.settle = 99999; }
  watch(S, 30); while (!S.over) step(S); step(S, [{ k: 'next' }]); S.schedule = [];
  S.tick = 700; apply(S, { k: 'throw', from: 'sack', cell: 30 });
  const C = resume(save(S), 5); eq([C.sack, C.sackHome], [S.sack, S.sackHome]); eq(C.sack.length, 3);
  for (const X of [S, C]) { while (!X.over) step(X); }
  eq(hash(C), hash(S));
});


// ---------------------------------------------------------------- M6a: the Finger, Press, the Twins
import { lay } from '../src/sim/impact.js';
import { PRESS_RECOVERY, HOLD, WELCOME, WALK as WALK6 } from '../src/sim/rules.js';
const q3 = (seed = 1) => { const S = newWorld(seed, 3); S.schedule = []; S.tick = 700; return S; };
const walkerAt = (S, c, r, dz = 0) => { const w = newThing(S, 'Walker'); w.owner = { k: 'world' }; w.mode = 'walk'; w.x = c * U + U / 2; w.z = r * U + U / 2 + dz; w.tx = -1; w.tz = -1; return w; };
const twinsAt = (S, col, row) => {
  spawn(S, { type: 'Twins', col, cross: 0 });
  const ids = S.visitorIds.slice(-2), A = S.visitors[ids[0]], B = S.visitors[ids[1]];
  for (const v of [A, B]) { v.z = row * U + U / 2; v.speed = 0; }
  return [A, B];
};
const striker = (S) => newThing(S, 'Tuber', { owner: { k: 'jar' } }); // a stand-in Thing for lay(); never on the board
const unJar = (S, t) => { delete S.things[t.id]; S.thingIds.splice(S.thingIds.indexOf(t.id), 1); S.stats.born--; };

t('M6a.1 the finger is given at night three: refused on nights one and two, allowed on three', () => {
  for (const n of [1, 2]) { const S = newWorld(1, n); S.schedule = []; S.tick = 700; put(S, 'Fish', 2, 3); ok(!check(S, { k: 'press', cell: cellOf(2, 3) }), 'night ' + n); }
  const S = q3(); put(S, 'Fish', 2, 3); ok(check(S, { k: 'press', cell: cellOf(2, 3) }));
  ok(!check(S, { k: 'press', cell: 56 }) && !check(S, { k: 'press', cell: -1 }) && !check(S, { k: 'press' }), 'a cell on the board');
});
t('M6a.1 a press spends a 60 tick recovery; not while the finger is sat on', () => {
  const S = q3(); put(S, 'Fish', 2, 3); put(S, 'Fish', 4, 3);
  ok(apply(S, { k: 'press', cell: cellOf(2, 3) })); eq(S.finger.readyAt, 700 + PRESS_RECOVERY); eq(PRESS_RECOVERY, 60);
  S.tick += 59; ok(!check(S, { k: 'press', cell: cellOf(4, 3) }), 'still recovering');
  S.tick += 1; ok(check(S, { k: 'press', cell: cellOf(4, 3) }), 'recovered');
  S.tools.finger.sat = [999]; ok(!check(S, { k: 'press', cell: cellOf(4, 3) }), 'sat on');
});
t('M6a.1 a press that touches nothing, or only a visitor, is refused and spends no recovery', () => {
  const S = q3(); usherAt(S, 'Usher', 3, 4);
  ok(!apply(S, { k: 'press', cell: cellOf(1, 1) }), 'empty'); ok(!apply(S, { k: 'press', cell: cellOf(3, 4) }), 'only a visitor');
  eq(S.finger.readyAt, 0); eq(S.log.tonight.length, 0);
});
t('M6a.1 what a press touches: the resting Thing first; else the walker nearest the middle; event press {cell, id}; not a throw', () => {
  const S = q3(); const r = put(S, 'Fish', 3, 4); const w1 = walkerAt(S, 3, 4, 9000);
  apply(S, { k: 'press', cell: cellOf(3, 4) });
  const e = S.events.find((x) => x.t === 'press'); eq([e.cell, e.id], [cellOf(3, 4), r.id], 'the resting one'); eq(w1.fam, 'Walker');
  const S2 = q3(); const a = walkerAt(S2, 2, 5, 20000), b = walkerAt(S2, 2, 5, -6000);
  apply(S2, { k: 'press', cell: cellOf(2, 5) });
  eq([b.fam, a.fam], ['Egg', 'Walker'], 'the nearer to the middle');
  eq([S2.draft.length, S2.stats.throws, S2.flights.length, S2.stats.presses], [0, 0, 0, 1], 'not in the sky, not a throw');
  eq(S2.log.tonight[0].k, 'press');
});
t('M6a.2 Walker + Press: folded back into an Egg, same id, mark, traits, generation; lineage grows; rests where pressed', () => {
  const S = q3(); const w = walkerAt(S, 4, 5); w.traits = ['Heavy', 'Slick']; w.gen = 3; const mark = w.mark, n = w.lineage.length;
  apply(S, { k: 'press', cell: cellOf(4, 5) });
  eq([w.fam, w.variant, w.mark, w.traits, w.gen, w.lineage.length, w.mode, w.cell], ['Egg', '', mark, ['Heavy', 'Slick'], 3, n + 1, 'rest', cellOf(4, 5)]);
  watch(S, 150); eq(w.mode, 'rest', 'an Egg does not walk on');
  const S2 = q3(); const busy = put(S2, 'Bone', 1, 6); const w2 = walkerAt(S2, 1, 6, 20000); busy.settle = 0;
  S2.occ[cellOf(1, 6)] = busy.id;
  // the resting Bone is touched first on that cell; press the walker by making the resting one a fixture first
  makeFixture(S2, busy, BECOME.Bone.Soil, 'test');
  apply(S2, { k: 'press', cell: cellOf(1, 6) });
  eq(w2.fam, 'Egg'); ok(w2.cell >= 0 && w2.cell !== cellOf(1, 6), 'the nearest free cell');
});
t('M6a.2 Egg + Press: Yolk Sun lights its own cell until dawn, then curls back into an Egg on its cell', () => {
  const S = q3(); const e = put(S, 'Egg', 2, 2);
  apply(S, { k: 'press', cell: cellOf(2, 2) });
  eq(e.fix.kind, 'Yolk Sun'); ok(litAt(S, cellOf(2, 2)), 'lit'); ok(!litAt(S, cellOf(3, 2)), 'only its own cell');
  const v = usherAt(S, 'Moth Choir', 2, 2); watch(S, 1); eq(v.solid, true, 'the Moth Choir is solid on it');
  const w = walkerAt(S, 2, 2); watch(S, 1); ok(evs.some((x) => x.t === 'shadow' && x.id === w.id), 'Light\'s becomings fire on it');
  S.tick = 6890; watch(S, 15);
  ok(evs.some((x) => x.t === 'become' && x.id === e.id && x.from === 'Yolk Sun' && x.to === 'Egg'), 'curls back at dawn');
  eq(e.cell, cellOf(2, 2));
});
t('M6a.2 Bone + Press: Salt on its cell and the four beside it (clipped); legs will not cross, visitors may; at dawn the Bone', () => {
  const S = q3(); const b = put(S, 'Bone', 0, 3);
  apply(S, { k: 'press', cell: cellOf(0, 3) });
  eq(b.fix.kind, 'Salt'); eq(b.fix.cells, [cellOf(0, 2), cellOf(0, 3), cellOf(1, 3), cellOf(0, 4)]);
  // a wall of Salt across row 2 but column 6; a walker behind it goes round through column 6 and never stands on Salt
  const S2 = q3();
  for (const c of [1, 4]) { const x = put(S2, 'Bone', c, 2); S2.finger.readyAt = 0; apply(S2, { k: 'press', cell: cellOf(c, 2) }); }
  const w = walkerAt(S2, 2, 5); let onSalt = false, home = false;
  const salty = new Set(); for (const c of [0, 1, 2, 3, 4, 5]) salty.add(cellOf(c, 2));
  for (let i = 0; i < 1500 && !home; i++) { step(S2); invariants(S2); if (w.owner.k === 'world' && salty.has(cellAt(w.x, w.z))) onSalt = true; if (w.owner.k === 'guest') home = true; }
  ok(home && !onSalt, 'went round (home ' + home + ', on salt ' + onSalt + ')');
  // the door itself salted: a walker waits; an Usher walks over it
  const S3 = q3(); const b3 = put(S3, 'Bone', 3, 1); apply(S3, { k: 'press', cell: cellOf(3, 1) });
  const w3 = walkerAt(S3, 3, 4); const u = usherAt(S3, 'Usher', 5, 2); u.speed = 3000;
  watch(S3, 400); eq(w3.owner.k, 'world', 'the walker waits'); ok(evs.some((x) => x.t === 'noPath' && x.id === w3.id));
  eq(u.state, 'sit', 'the visitor crossed');
  S3.tick = 6890; watch(S3, 15);
  const back = evs.find((x) => x.t === 'become' && x.id === b3.id && x.from === 'Salt');
  ok(back && back.to === 'Bone', 'folded back into the Bone'); eq(b3.cell, cellOf(3, 1), 'on its middle cell');
});
t('M6a.2 nothing resting on Salt changes or ages: no Soil, no Time, no Light, no Press, no dawn step', () => {
  const S = q3(); const b = put(S, 'Bone', 2, 4); apply(S, { k: 'press', cell: cellOf(2, 4) });
  const f = put(S, 'Fish', 3, 4), p = put(S, 'Plant', 2, 5);
  S.lamp.cell = cellOf(3, 4);
  watch(S, 700); eq([f.fam, f.variant, f.age, f.fix, p.fam, p.fix, p.age], ['Fish', '', 0, null, 'Plant', null, 0]);
  S.finger.readyAt = 0; ok(!check(S, { k: 'press', cell: cellOf(3, 4) }), 'no Press');
  S.tick = 6890; watch(S, 15); eq([f.fam, p.fam], ['Fish', 'Plant'], 'the dawn Time step passes them by');
});
t('M6a.2 Plant + Press: Welcome Tongue for 480 ticks; a walker crossing it moves at double speed; then the Plant', () => {
  const S = q3(); const p = put(S, 'Plant', 3, 5); apply(S, { k: 'press', cell: cellOf(3, 5) });
  eq([p.fix.kind, p.fix.until - S.tick, WELCOME], ['Welcome Tongue', 480, 480]);
  const w = walkerAt(S, 3, 5, 20000); const z0 = w.z; watch(S, 1); eq(z0 - w.z, 2 * WALK6, 'double');
  const w2 = walkerAt(S, 1, 6, 20000); const z1 = w2.z; watch(S, 1); eq(z1 - w2.z, WALK6, 'single elsewhere');
  watch(S, 480); ok(evs.some((x) => x.t === 'become' && x.id === p.id && x.to === 'Plant'), 'curls back'); eq(p.fix === null || p.fix.kind !== 'Welcome Tongue', true);
});
t('M6a.2 Tuber + Press: The Apology holds the first visitor 120 ticks (it can be hit and lays), then the Tuber; one use', () => {
  const S = q3(); const a = put(S, 'Tuber', 3, 5); apply(S, { k: 'press', cell: cellOf(3, 5) });
  eq(a.fix.kind, 'The Apology');
  const v = usherAt(S, 'Usher', 3, 6); v.speed = 2000;
  let held = -1; for (let i = 0; i < 80 && held < 0; i++) { step(S); if (S.events.some((x) => x.t === 'hold')) held = S.tick; }
  ok(held > 0, 'held'); const z = v.z; eq(HOLD, 120);
  S.throwReadyAt = 0; apply(S, { k: 'throw', from: 'sack', cell: cellAt(v.x, v.z) }); watch(S, 13);
  eq(v.z, z, 'it does not walk'); ok(evs.some((x) => x.t === 'lay' && x.visitor === v.id), 'it lays as usual');
  watch(S, 120); ok(v.z < z, 'let go'); eq([a.fam, a.fix], ['Tuber', null], 'back into the Tuber');
});
t('M6a.2 Fish + Press: Three Little Excuses: three Eggs, the Fish one of them, two new from the brood budget', () => {
  const S = q3(); const f = put(S, 'Fish', 3, 3); const b0 = S.brood[f.root];
  apply(S, { k: 'press', cell: cellOf(3, 3) });
  const e = S.events.find((x) => x.t === 'excuses');
  eq([f.fam, e.kids.length, S.brood[f.root], f.cell], ['Egg', 2, b0 - 2, cellOf(3, 3)]);
  for (const k of e.kids) { const c = S.things[k]; eq([c.fam, c.root, c.mode], ['Egg', f.root, 'rest']); ok(Math.max(Math.abs(c.cell % 7 - 3), Math.abs(Math.trunc(c.cell / 7) - 3)) === 1, 'nearest free'); }
  const S2 = q3(); const g = put(S2, 'Fish', 0, 0); S2.brood[g.root] = 1; apply(S2, { k: 'press', cell: 0 });
  eq(S2.events.find((x) => x.t === 'excuses').kids.length, 1, 'the budget limits it');
});
t('M6a.2 the Press rows are real: no Press stub left', () => {
  for (const f of ['Tuber', 'Fish', 'Plant', 'Walker', 'Egg', 'Bone']) ok(BECOME[f].Press.op !== 'stub', f);
  ok(!STUBS.some((s) => /\/Press:/.test(s)), 'STUBS');
});
t('M6a.3 one Twins line makes two visitors in mirrored columns, each carrying Plant, Egg and wanting the latch', () => {
  const S = q3(); spawn(S, { type: 'Twins', col: 1, cross: 2400 });
  const [A, B] = S.visitorIds.map((id) => S.visitors[id]);
  eq([cellAt(A.x, A.z) % 7, cellAt(B.x, B.z) % 7, A.twin, B.twin, A.speed === B.speed], [1, 5, B.id, A.id, true]);
  eq([A.stack.map((i) => S.things[i].fam), A.want], [['Plant', 'Egg'], 'latch']);
});
t('M6a.3 hit one: it lays; at that tick the other reaches for the nearest resting Thing within 3 cells (a 20 tick reach)', () => {
  const S = q3(); const [A, B] = twinsAt(S, 1, 4);
  const near = put(S, 'Bone', 5, 2), far = put(S, 'Fish', 1, 1); // B is at (5,4): the Bone is 2 away
  S.throwReadyAt = 0; apply(S, { k: 'throw', from: 'sack', cell: cellOf(1, 4) }); watch(S, 13);
  const r = evs.find((x) => x.t === 'reach');
  ok(evs.some((x) => x.t === 'lay' && x.visitor === A.id), 'A laid');
  eq([r.visitor, r.id, r.done - r.tick, B.captive, B.stack[0], near.owner], [B.id, near.id, 20, near.id, near.id, { k: 'in', at: B.id }]);
  eq(B.size, 3, 'one more bulge'); eq(far.owner.k, 'world');
  const S2 = q3(); const [C] = twinsAt(S2, 1, 4); put(S2, 'Fish', 1, 0);
  S2.throwReadyAt = 0; apply(S2, { k: 'throw', from: 'sack', cell: cellOf(1, 4) }); watch(S2, 13);
  ok(!evs.some((x) => x.t === 'reach'), 'none in reach: nothing'); eq(S2.visitors[C.twin].captive, 0);
});
t('M6a.3 hit the other within 30 ticks: it lays too and sets its captive down where it stands', () => {
  const S = q3(); const [A, B] = twinsAt(S, 1, 4); const cap = put(S, 'Bone', 5, 2);
  S.throwReadyAt = 0; apply(S, { k: 'throw', from: 'sack', cell: cellOf(1, 4) }); watch(S, 1);
  S.throwReadyAt = 0; S.tick += 0; watch(S, 11); // A is hit at +12
  apply(S, { k: 'throw', from: 'sack', cell: cellOf(5, 4) }); watch(S, 13); // B at +25: 13 ticks later
  const g = evs.find((x) => x.t === 'letGo');
  ok(g && g.id === cap.id, 'let go'); ok(evs.some((x) => x.t === 'lay' && x.visitor === B.id && x.thing !== cap.id), 'and laid one of its own');
  eq([B.captive, cap.owner.k, B.stack.length, cap.traits], [0, 'world', 1, []]);
  ok(Math.max(Math.abs(cap.cell % 7 - 5), Math.abs(Math.trunc(cap.cell / 7) - 4)) <= 1, 'where it stands');
});
t('M6a.3 later than 30 ticks: the captive stays and comes out first at its next lay, as it was', () => {
  const S = q3(); const [A, B] = twinsAt(S, 1, 4); const cap = put(S, 'Bone', 5, 2); cap.traits = ['Slick'];
  const s1 = striker(S); lay(S, A, s1, cellOf(1, 5)); eq(B.captive, cap.id);
  S.tick += 31; lay(S, B, s1, cellOf(5, 5));
  eq([B.captive, cap.owner.k, cap.traits, B.stack.map((i) => S.things[i].fam)], [0, 'world', ['Slick'], ['Plant', 'Egg']]);
  unJar(S, s1); invariants(S);
});
t('M6a.3 an emptied twin leaves an arch: a walker passing its cell moves to the mirrored column, once per walker per arch', () => {
  const S = q3(); const [A, B] = twinsAt(S, 1, 4); const s1 = striker(S);
  lay(S, A, s1, cellOf(1, 5)); S.tick += 40; lay(S, A, s1, cellOf(1, 5)); unJar(S, s1);
  eq(A.state, 'husk');
  const w = walkerAt(S, 1, 6); let moved = 0;
  for (let i = 0; i < 400 && w.owner.k === 'world'; i++) { step(S); invariants(S); for (const e of S.events) if (e.t === 'arch' && e.id === w.id) moved++; }
  eq(moved, 1); ok(w.turned.length === 0, 'not a signpost');
});
t('M6a.3 a twin on the latch: it cannot be opened or closed; evicted by the roof, the latch comes back Bent (one guest every 120 ticks)', () => {
  const S = q3(); const [A] = twinsAt(S, 3, 0); A.x = 3 * U + U / 2; A.z = U / 2; A.speed = 3000;
  watch(S, 30); eq(A.state, 'sit'); eq(S.tools.latch.sat, [A.id]);
  ok(!check(S, { k: 'latch', open: true }), 'stuck');
  for (let i = 0; i < 3 && A.state === 'sit'; i++) { S.throwReadyAt = 0; apply(S, { k: 'throw', from: 'sack', roof: true }); watch(S, 30); }
  eq([A.state, S.tools.latch.bent], ['gone', true]); ok(check(S, { k: 'latch', open: true }));
  apply(S, { k: 'latch', open: true });
  for (let i = 0; i < 3; i++) { const g = newThing(S, 'Fish'); joinGuests(S, g); }
  const homes = []; watch(S, 300); for (const e of evs) if (e.t === 'home') homes.push(e.tick);
  ok(homes.length >= 2 && homes[1] - homes[0] === 120, 'every 120: ' + homes);
});
t('M6a.4 night three\'s schedule: Ushers, Moth Choirs, two pairs of Twins, the first at 40 s or later, all home by 230 s (M6b: night four has its own)', () => {
  const N = scheduleFor(3);
  eq(N.filter((e) => e.type === 'Twins').length, 2); ok(N.some((e) => e.type === 'Usher') && N.some((e) => e.type === 'Moth Choir'));
  ok(N.filter((e) => e.type === 'Twins').every((e) => e.tick >= 1200)); ok(N.every((e) => e.tick + e.cross <= 6900));
  ok(JSON.stringify(scheduleFor(4)) !== JSON.stringify(N), 'night four is M6b\'s own');
  // and they do reach the house when nobody plays
  const S = newWorld(3, 3); while (!S.over) step(S);
  eq(S.stats.sat, N.length + 2, 'every visitor sat');
});

t('M6a.6 the save: a night closed in its middle with a held twin, a Yolk Sun and Salt comes back the same; the next 600 ticks match', () => {
  const S = q3(); const [A, B] = twinsAt(S, 1, 5); A.speed = B.speed = 300; put(S, 'Bone', 5, 3);
  S.throwReadyAt = 0; apply(S, { k: 'throw', from: 'sack', cell: cellOf(1, 5) }); watch(S, 13); ok(B.captive, 'held');
  put(S, 'Egg', 2, 2); apply(S, { k: 'press', cell: cellOf(2, 2) }); watch(S, 61);
  put(S, 'Bone', 0, 6); apply(S, { k: 'press', cell: cellOf(0, 6) }); watch(S, 2);
  ok(S.things[S.occ[cellOf(2, 2)]].fix.kind === 'Yolk Sun' && S.ter[cellOf(0, 6)].k === 'fix', 'both on the board');
  const str = save(S); const C = resume(str, 9);
  eq(save(C), str, 'the saved string equals save(state) after a reload');
  const hs = [], hc = [];
  for (let i = 0; i < 600; i++) { step(S); step(C); hs.push(hash(S)); hc.push(hash(C)); }
  eq(hc, hs);
});

// ---------------------------------------------------------------- M6b: the Glass, Water, The Tide
import { wetAt, wetMap, visitorCells } from '../src/sim/index.js';
import { RAIN, REFILL, SMELL, SMELL_TELL, BLOOM, BREATH, CORAL_EVERY, CORAL_LAY, DRIFT, GLASS_NIGHT, WALK as WALK7, AGE as AGE7 } from '../src/sim/rules.js';
const q4 = (seed = 1) => { const S = newWorld(seed, 4); S.schedule = []; S.tick = 700; return S; };
const rainOn = (S, cells, until = 99999, at = S.tick) => { S.rains.push({ cell: cells[0], cells, at, until, fish: 0 }); }; // at = now: a fresh pour // standing water for a test
const becameBy = (id, contact) => evs.filter((x) => x.t === 'become' && x.id === id && x.contact === contact);

t('M6b.1 the glass is given at night four: refused on nights one to three, allowed on four; a cell on the board', () => {
  for (const n of [1, 2, 3]) { const S = newWorld(1, n); S.schedule = []; S.tick = 700; ok(!check(S, { k: 'pour', cell: 20 }), 'night ' + n); }
  eq(GLASS_NIGHT, 4); const S = q4(); ok(check(S, { k: 'pour', cell: 20 }));
  ok(!check(S, { k: 'pour', cell: 56 }) && !check(S, { k: 'pour', cell: -1 }) && !check(S, { k: 'pour' }), 'on the board');
  S.tick = 6900; ok(!check(S, { k: 'pour', cell: 20 }), 'not at dawn');
});
t('M6b.1 a pour rains on the 3x3 round the cell (clipped) for 90 ticks; while it rains those cells are wet', () => {
  const S = q4(); ok(apply(S, { k: 'pour', cell: cellOf(3, 4) }));
  const e = S.events.find((x) => x.t === 'pour'); eq(e.cells.length, 9); eq([RAIN, e.until - 700], [90, 90]);
  ok(wetAt(S, cellOf(2, 3)) && wetAt(S, cellOf(4, 5)) && !wetAt(S, cellOf(5, 4)) && !wetAt(S, cellOf(3, 6)), 'the 3x3');
  watch(S, 89); ok(wetAt(S, cellOf(3, 4)), 'still raining at +89'); watch(S, 1); ok(!wetAt(S, cellOf(3, 4)), 'dry at +90'); eq(S.rains.length, 0);
  const S2 = q4(); apply(S2, { k: 'pour', cell: 0 }); eq(S2.rains[0].cells, [0, 1, 7, 8], 'clipped at the corner');
});
t('M6b.1 the glass refills in 240 ticks: refused while it refills, allowed after; not while it is sat on', () => {
  const S = q4(); apply(S, { k: 'pour', cell: 20 }); eq([REFILL, S.glass.readyAt], [240, 940]);
  S.tick = 939; ok(!check(S, { k: 'pour', cell: 30 }), 'refilling'); S.tick = 940; ok(check(S, { k: 'pour', cell: 30 }), 'full');
  S.tools.glass.sat = [999]; ok(!check(S, { k: 'pour', cell: 30 }), 'sat on');
});
t('M6b.1 a pour is not a throw: not in the sky\'s draft, no flight, no throw counted; logged as a pour', () => {
  const S = q4(); apply(S, { k: 'pour', cell: 20 });
  eq([S.draft.length, S.flights.length, S.stats.throws, S.stats.pours, S.log.tonight[0].k, S.log.tonight[0].cell], [0, 0, 0, 1, 'pour', 20]);
});
t('M6b.2 wet is terrain: a Thing rests on a wet cell; a walker and a visitor cross it at their own speed', () => {
  const S = q4(); const b = put(S, 'Tuber', 1, 1); b.latch.water = true; rainOn(S, [cellOf(1, 1), cellOf(5, 3), cellOf(5, 4)], 99999, S.tick - 1);
  const u = usherAt(S, 'Usher', 5, 4); u.speed = 500; const z0 = u.z;
  watch(S, 1); eq([S.occ[cellOf(1, 1)], b.mode], [b.id, 'rest'], 'it rests there'); eq(z0 - u.z, 500, 'the visitor is not slowed');
  const S2 = q4(); const w = walkerAt(S2, 3, 4, 20000); w.variant = 'x'; w.latch.water = true; rainOn(S2, [cellOf(3, 4)], 99999, S2.tick - 1); const z1 = w.z; watch(S2, 1); eq(z1 - w.z, WALK7, 'the walker is not slowed');
});
t('M6b.2 a Thing rained on touches Water once per exposure; leaving wet ground clears the latch', () => {
  const S = q4(); const e = put(S, 'Egg', 2, 2);
  apply(S, { k: 'pour', cell: cellOf(2, 2) }); watch(S, 90);
  eq(becameBy(e.id, 'Water').length, 1, 'once'); eq([e.variant, e.latch.water], ['Lifeboat Egg', true]);
  watch(S, 1); eq(e.latch.water, false, 'dry: cleared');
});
t('M6b.2 a Thing that walks into a wet cell touches Water there', () => {
  const S = q4(); rainOn(S, [cellOf(3, 2)]); const w = walkerAt(S, 3, 4);
  let at = -1; for (let i = 0; i < 200 && at < 0; i++) { step(S); invariants(S); if (S.events.some((x) => x.t === 'become' && x.id === w.id && x.contact === 'Water')) at = cellAt(w.x, w.z); }
  eq(at, cellOf(3, 2)); eq(w.variant, 'Trouser Fish');
});
t('M6b.2 a fresh pour is always a new contact, even for a Thing that was already wet (a Bent glass pours twice)', () => {
  const S = q4(); S.glass.bent = true; const w = walkerAt(S, 3, 5, -20000);
  apply(S, { k: 'pour', cell: cellOf(3, 5) }); watch(S, 1); eq(w.variant, 'Trouser Fish');
  watch(S, 2); eq(w.variant, 'Trouser Fish', 'still wet, no second contact');
  ok(apply(S, { k: 'pour', cell: cellAt(w.x, w.z) }), 'a Bent glass never empties'); watch(S, 1);
  eq(w.variant, 'Fish in a Coat', 'the fresh pour touched it again');
});
t('M6b.2 Things on Salt do not change in the rain', () => {
  const S = q4(); const b = put(S, 'Bone', 2, 4); S.finger.readyAt = 0; apply(S, { k: 'press', cell: cellOf(2, 4) });
  const e = put(S, 'Egg', 3, 4); apply(S, { k: 'pour', cell: cellOf(3, 4) }); watch(S, 90);
  eq([e.fam, e.variant], ['Egg', '']); eq(b.fix.kind, 'Salt', 'Salt is a fixture: the rain leaves it be');
});
t('M6b.3 Walker + Water: a Trouser Fish (a Fish variant, Legged, same id) walks home at one and a half times Walker speed', () => {
  const S = q4(); const w = walkerAt(S, 3, 6); const id = w.id, mark = w.mark;
  apply(S, { k: 'pour', cell: cellOf(3, 6) }); watch(S, 1);
  eq([w.id, w.mark, w.fam, w.variant, w.traits.indexOf('Legged') >= 0], [id, mark, 'Fish', 'Trouser Fish', true]);
  const z = w.z; watch(S, 1); eq(z - w.z, Math.trunc(WALK7 * 3 / 2));
  const S2 = q4(); const a = walkerAt(S2, 3, 6), b = walkerAt(S2, 1, 6); S2.occ.fill(0);
  apply(S2, { k: 'pour', cell: cellOf(3, 6) });
  let ha = -1, hb = -1; for (let i = 0; i < 900 && (ha < 0 || hb < 0); i++) { step(S2); invariants(S2); if (ha < 0 && a.owner.k === 'guest') ha = S2.tick; if (hb < 0 && b.owner.k === 'guest') hb = S2.tick; }
  ok(ha > 0 && hb > 0 && ha < hb, 'home sooner: ' + ha + ' < ' + hb);
});
t('M6b.3 Egg + Water: a Lifeboat Egg picks up the Thing resting nearest it within one cell (beside before corner), whole', () => {
  const S = q4(); const e = put(S, 'Egg', 3, 4); const corner = put(S, 'Bone', 4, 5), side = put(S, 'Fish', 3, 5), far = put(S, 'Plant', 5, 4);
  for (const x of [corner, side, far]) { x.latch.water = true; x.latch.soil = true; }
  rainOn(S, [cellOf(3, 4)]); watch(S, 2);
  eq(e.variant, 'Lifeboat Egg'); eq([e.pay, side.owner, side.cell], [[side.id], { k: 'in', at: e.id }, -1]);
  eq([corner.owner.k, far.owner.k], ['world', 'world']);
});
t('M6b.3 a Lifeboat drifts one cell toward the sill every 60 ticks on wet ground; on dry ground it rests and sets its passenger down beside it at its Time step', () => {
  const S = q4(); const e = put(S, 'Egg', 2, 5); const p = put(S, 'Tuber', 2, 6); p.latch.soil = true;
  rainOn(S, [cellOf(2, 5), cellOf(2, 4), cellOf(2, 3)]); p.latch.water = true;
  watch(S, 2); eq(e.pay, [p.id]);
  watch(S, DRIFT); eq(e.cell, cellOf(2, 4), 'one cell toward the sill'); watch(S, DRIFT); eq(e.cell, cellOf(2, 3));
  watch(S, DRIFT * 2); eq(e.cell, cellOf(2, 2), 'onto dry ground'); watch(S, DRIFT); eq(e.cell, cellOf(2, 2), 'and there it rests'); eq(e.pay, [p.id], 'still carrying');
  e.age = AGE7.Egg - 2; watch(S, 3);
  ok(evs.some((x) => x.t === 'release' && x.passenger === p.id && x.why === 'ashore'), 'set down at its Time step');
  eq([p.owner.k, p.mode], ['world', 'rest']); ok(Math.max(Math.abs(p.cell % 7 - 2), Math.abs(Math.trunc(p.cell / 7) - 2)) === 1, 'beside it');
});
t('M6b.3 Plant + Water: Bloom for 480 ticks, then the Plant; a visitor within three cells turns toward it 20 ticks, walks to it, smells it 150 ticks, then goes on; once', () => {
  const S = q4(); const p = put(S, 'Plant', 2, 3); apply(S, { k: 'pour', cell: cellOf(2, 3) }); watch(S, 1);
  eq([p.fix.kind, p.fix.until - (S.tick - 1), BLOOM], ['Bloom', 480, 480]);
  const v = usherAt(S, 'Usher', 5, 3); v.speed = 3000; const far = usherAt(S, 'Usher', 6, 7); far.speed = 0;
  watch(S, 1); const tell = evs.find((x) => x.t === 'smellTell'); ok(tell && tell.visitor === v.id, 'the tell'); eq(tell.until - tell.tick, SMELL_TELL);
  const x0 = v.x; watch(S, SMELL_TELL - 1); eq(v.x, x0, 'it stands turned toward it');
  let sm = null; for (let i = 0; i < 100 && !sm; i++) { step(S); sm = S.events.find((x) => x.t === 'smell'); }
  ok(sm, 'smelling'); eq([cellAt(v.x, v.z), sm.until - sm.tick, SMELL], [cellOf(2, 3), 150, 150]);
  watch(S, 149); eq(cellAt(v.x, v.z), cellOf(2, 3), 'stands there'); watch(S, 2); ok(evs.some((x) => x.t === 'smellDone'), 'goes on');
  watch(S, 40); ok(cellAt(v.x, v.z) !== cellOf(2, 3), 'walking again'); ok(!evs.some((x) => x.t === 'smellTell' && x.visitor === v.id), 'once');
  ok(!S.visitors[far.id].smelled.length, 'four cells away: no detour');
  S.tick = p.fix.until - 1; watch(S, 2); eq([p.fix, p.fam], [null, 'Plant'], 'curls back into the Plant');
});
t('M6b.3 Tuber + Water: Potato\'s Breath for 240 ticks over the 3x3; the Twins cannot reach a resting Thing inside the cloud', () => {
  const S = q4(); const [A, B] = twinsAt(S, 1, 4);
  const hid = put(S, 'Bone', 5, 2), seen = put(S, 'Fish', 3, 6); const tub = put(S, 'Tuber', 5, 1);
  for (const x of [hid, seen]) x.latch.soil = true;
  rainOn(S, [cellOf(5, 1)], S.tick + 1); watch(S, 1); eq([tub.fix.kind, tub.fix.until - (S.tick - 1), BREATH], ["Potato's Breath", 240, 240]);
  S.throwReadyAt = 0; apply(S, { k: 'throw', from: 'sack', cell: cellOf(1, 4) }); watch(S, 13);
  eq([B.captive, hid.owner.k], [seen.id, 'world'], 'it took the one it could see');
  watch(S, 240); eq([tub.fix, tub.fam], [null, 'Tuber'], 'curls back into the Tuber');
});
t('M6b.3 Bone + Water: Coral, permanent, grows a cell every 240 ticks onto the nearest free soil beside it, four at most', () => {
  const S = q4(); const b = put(S, 'Bone', 3, 4); put(S, 'Fish', 3, 3).latch.soil = true;
  rainOn(S, [cellOf(3, 4)], S.tick + 1); watch(S, 1); eq([b.fix.kind, b.fix.until, b.fix.cells], ['Coral', 0, [cellOf(3, 4)]]);
  watch(S, CORAL_EVERY); eq(b.fix.cells.length, 2); eq(b.fix.cells[1], cellOf(2, 4), 'nearest free soil (the Fish holds the cell in front)');
  watch(S, CORAL_EVERY * 4); eq(b.fix.cells.length, 4, 'four at most');
  S.tick = 6890; watch(S, 15); eq(b.fix && b.fix.kind, 'Coral', 'permanent: through dawn');
});
t('M6b.3 a visitor crossing Coral lays one Thing by the normal rules, at most once every 120 ticks for each Coral', () => {
  const S = q4(); const b = put(S, 'Bone', 3, 4); rainOn(S, [cellOf(3, 4)], S.tick + 1); watch(S, 1);
  const v = usherAt(S, 'Usher', 3, 4); v.speed = 0;
  watch(S, 1); const l = evs.filter((x) => x.t === 'lay' && x.visitor === v.id); eq(l.length, 1, 'one');
  eq(S.things[l[0].thing].traits, ['Sharp'], 'what it lays leaves with the Coral\'s family trait (Bone: Sharp)');
  watch(S, CORAL_LAY - 2); eq(evs.filter((x) => x.t === 'lay').length, 0, 'not before 120'); watch(S, 2); eq(evs.filter((x) => x.t === 'lay').length, 1, 'again at 120');
});
t('M6b.3 Fish + Water: Fish in a Coat holds two new Fish; unpacks one into the nearest free cell each time one is free, itself the last', () => {
  const S = q4(); const f = put(S, 'Fish', 0, 7); f.latch.soil = true; const b0 = S.brood[f.root];
  const walls = []; for (const [c, r] of [[1, 7], [0, 6], [1, 6]]) { const x = put(S, 'Bone', c, r); x.latch.soil = true; x.latch.water = true; walls.push(x); }
  const n0 = S.stats.born;
  rainOn(S, [cellOf(0, 7)], S.tick + 1); watch(S, 1);
  eq([f.variant, f.coatFish.length, S.stats.born - n0, S.brood[f.root]], ['Fish in a Coat', 2, 2, b0 - 2]);
  for (const k of f.coatFish) eq([S.things[k].owner, S.things[k].coated, S.things[k].fam], [{ k: 'coat', at: f.id }, true, 'Fish']);
  watch(S, 200); eq(f.coatFish.length, 2, 'no free cell: they wait');
  S.occ[walls[0].cell] = 0; walls[0].owner = { k: 'jar' }; walls[0].cell = -1; S.jar = walls[0].id;
  watch(S, 40); eq(f.coatFish.length, 1, 'one out'); const out = evs.find((x) => x.t === 'uncoat'); eq(out.cell, cellOf(1, 7));
  S.occ[walls[1].cell] = 0; walls[1].owner = { k: 'shelf', at: 0 }; walls[1].cell = -1; S.shelf[0] = walls[1].id;
  watch(S, 80); eq([f.coatFish.length, f.variant], [0, ''], 'and itself the last');
});
t('M6b.3 a cohort that has put on the coat once never does it again', () => {
  const S = q4(); const f = put(S, 'Fish', 3, 4); f.latch.soil = true; rainOn(S, [cellOf(3, 4)], S.tick + 1); watch(S, 100);
  const kids = evs.find((x) => x.t === 'coat').kids.map((k) => S.things[k]);
  eq(f.coatFish.length, 0, 'unpacked'); const n = S.stats.born;
  for (const x of [f].concat(kids)) { eq(x.coated, true, 'the mark on #' + x.id); x.fam = 'Fish'; x.variant = ''; S.events = []; eq(become(S, x, 'Water'), false, '#' + x.id); }
  eq(S.stats.born, n, 'no new Fish');
});
t('M6b.3 the Water rows are real: no Water stub left', () => {
  for (const f of ['Tuber', 'Fish', 'Plant', 'Walker', 'Egg', 'Bone']) ok(BECOME[f].Water.op !== 'stub', f);
  ok(!STUBS.some((s) => /\/Water: [A-Z][^(]*\(M3\)/.test(s)), 'STUBS');
});
t('M6b.4 The Tide: one visitor three cells wide carrying Fish, Fish, Fish, Bone, wanting the glass', () => {
  const S = q4(); const v = usherAt(S, 'The Tide', 3, 5);
  eq([v.kind, v.want, v.stack.map((i) => S.things[i].fam)], ['tide', 'glass', ['Fish', 'Fish', 'Fish', 'Bone']]);
  eq(visitorCells(v).sort((a, b) => a - b), [cellOf(2, 5), cellOf(3, 5), cellOf(4, 5)]);
});
t('M6b.4 every cell The Tide covers is wet while it covers it: what it walks over touches Water', () => {
  const S = q4(); const v = usherAt(S, 'The Tide', 3, 6); v.speed = 2000;
  const e = put(S, 'Egg', 4, 4), b = put(S, 'Bone', 5, 2); for (const x of [e, b]) x.latch.soil = true;
  ok(wetAt(S, cellOf(4, 6)) && !wetAt(S, cellOf(4, 4)), 'its three cells only');
  watch(S, 100); eq(e.variant, 'Lifeboat Egg', 'the Egg under it'); eq(b.fix, null, 'the Bone out of its way stays a Bone');
});
t('M6b.4 The Tide is hit by a throw that lands on any of its three cells', () => {
  const S = q4(); const v = usherAt(S, 'The Tide', 3, 4);
  S.throwReadyAt = 0; apply(S, { k: 'throw', from: 'sack', cell: cellOf(4, 4) }); watch(S, 13);
  ok(evs.some((x) => x.t === 'lay' && x.visitor === v.id), 'the side cell'); eq(v.stack.length, 3);
});
t('M6b.4 its husk is a pond: its middle cell is wet for good (and next night), and it is no signpost', () => {
  const S = q4(); const v = usherAt(S, 'The Tide', 2, 3); const s1 = striker(S);
  for (let i = 0; i < 4; i++) { S.tick += 20; lay(S, v, s1, cellOf(2, 4)); } unJar(S, s1);
  eq(v.state, 'husk'); ok(wetAt(S, cellOf(2, 3)) && !wetAt(S, cellOf(1, 3)), 'the middle cell');
  const w = walkerAt(S, 2, 5); let water = 0; for (let i = 0; i < 300 && w.owner.k === 'world'; i++) { step(S); invariants(S); for (const e of S.events) { if (e.t === 'become' && e.id === w.id && e.contact === 'Water') water++; if (e.t === 'turn') throw new Error('a signpost'); } }
  eq(water, 1, 'the walker crossing it touched Water');
  S.tick = 7199; step(S); step(S, [{ k: 'next' }]); ok(wetAt(S, cellOf(2, 3)), 'still wet next night');
});
t('M6b.4 a Tide at the house sits on the glass (no pour); evicted by the roof, the glass comes back Bent: never empties, wets one cell', () => {
  const S = q4(); const v = usherAt(S, 'The Tide', 3, 0); v.speed = 3000;
  watch(S, 30); eq([v.state, S.tools.glass.sat], ['sit', [v.id]]); ok(!check(S, { k: 'pour', cell: 20 }), 'out of use');
  for (let i = 0; i < 4 && v.state === 'sit'; i++) { S.throwReadyAt = 0; apply(S, { k: 'throw', from: 'sack', roof: true }); watch(S, 30); }
  eq([v.state, S.glass.bent], ['gone', true]);
  ok(apply(S, { k: 'pour', cell: cellOf(3, 4) })); eq(S.rains[0].cells, [cellOf(3, 4)], 'one cell'); ok(check(S, { k: 'pour', cell: 20 }), 'never empties');
});

t('M6b.5 night four\'s schedule: Ushers, Moth Choirs, one pair of Twins, two Tides, the first not before 30 s, all home by 230 s (night five has its own: the Weather)', () => {
  const N = scheduleFor(4);
  eq([N.filter((e) => e.type === 'Twins').length, N.filter((e) => e.type === 'The Tide').length], [1, 2]);
  ok(N.some((e) => e.type === 'Usher') && N.some((e) => e.type === 'Moth Choir'));
  ok(N.filter((e) => e.type === 'The Tide').every((e) => e.tick >= 900)); ok(N.every((e) => e.tick + e.cross <= 6900));
  ok(JSON.stringify(scheduleFor(5)) !== JSON.stringify(N), 'night five is its own');
  const S = newWorld(3, 4); while (!S.over) { step(S); }
  eq(S.stats.sat, N.length + 1, 'every visitor sat (the Twins are two)');
  ok(S.visitorIds.every((id) => { const v = S.visitors[id]; return v.state === 'dormant' && v.born + (N.find((e) => e.tick === v.born) || {}).cross <= 6900; }), 'all timed to reach the house by 230 s');
});
t('M6b.6 a Fish with legs, a guest gone up to something: a 60 tick tell, it drinks the glass; the next pour leaves one new Fish on its middle cell after the rain; then the glass is a glass again', () => {
  const S = q4(); const g = newThing(S, 'Fish', { traits: ['Legged'] }); joinGuests(S, g); g.gArr = S.tick - 1050;
  watch(S, 1); const tell = evs.find((x) => x.t === 'tell'); eq([tell.kind, tell.at - tell.tick], ['drink', 60]);
  watch(S, 60); ok(evs.some((x) => x.t === 'drink' && x.id === g.id), 'drinks'); eq(S.glass.drunk, g.id); eq(g.owner.k, 'world', 'then walks back');
  const n = S.stats.born; apply(S, { k: 'pour', cell: cellOf(2, 5) }); watch(S, 89); eq(S.stats.born, n, 'not during the rain');
  watch(S, 1); const f = evs.find((x) => x.t === 'glassFish'); ok(f, 'a Fish'); eq([f.cell, S.things[f.id].fam, S.stats.born], [cellOf(2, 5), 'Fish', n + 1]);
  S.tick = S.glass.readyAt; apply(S, { k: 'pour', cell: cellOf(5, 5) }); watch(S, 91); ok(!evs.some((x) => x.t === 'glassFish'), 'a glass again');
});
t('M6b.8 the save (schema 5): a night closed in its middle with rain falling, a Tide on the plain and a Lifeboat carrying a passenger comes back the same; the next 600 ticks match', () => {
  const S = q4(); const v = usherAt(S, 'The Tide', 3, 6); v.speed = 200;
  const e = put(S, 'Egg', 1, 4); const p = put(S, 'Bone', 1, 5); p.latch.soil = true;
  apply(S, { k: 'pour', cell: cellOf(1, 3) }); watch(S, 3); eq(e.pay, [p.id], 'carrying'); // the Bone lies just outside the rain ok(S.rains.length && v.state === 'walk', 'rain and a Tide');
  const f = put(S, 'Fish', 5, 1); f.latch.soil = true; rainOn(S, [cellOf(5, 1)], S.tick + 1); watch(S, 1); ok(f.coatFish.length, 'a coat with Fish waiting');
  const str = save(S); const C = resume(str, 9);
  eq(save(C), str, 'the saved string equals save(state) after a reload'); eq(C.schema, SCHEMA);
  const hs = [], hc = [];
  for (let i = 0; i < 600; i++) { step(S); step(C); invariants(C); hs.push(hash(S)); hc.push(hash(C)); }
  eq(hc, hs);
});

// ---------------------------------------------------------------- Night five: the Breath, Wind, The Weather
import { gustLine, gustCells, gustMap, nextArrival } from '../src/sim/index.js';
import { BREATH_NIGHT, GUST, GUST_RECOVERY, GLIDE, WHISTLE, WEATHER_EVERY, WEATHER_TELL, BROOD as BROOD5 } from '../src/sim/rules.js';
const q5 = (seed = 1) => { const S = newWorld(seed, 5); S.schedule = []; S.tick = 700; return S; };
const blowNow = (S, cell, dir) => { S.breath.readyAt = 0; ok(apply(S, { k: 'gust', cell, dir }), 'gust accepted'); };
const settled = (S, id) => S.things[id].mode !== 'glide';

t('N5.1 the breath is given at night five: refused on nights one to four; a cell on the board and one of four directions', () => {
  for (const n of [1, 2, 3, 4]) { const S = newWorld(1, n); S.schedule = []; S.tick = 700; ok(!check(S, { k: 'gust', cell: 20, dir: 0 }), 'night ' + n); }
  eq(BREATH_NIGHT, 5); const S = q5(); ok(check(S, { k: 'gust', cell: 20, dir: 0 }));
  for (const d of [1, 2, 3]) ok(check(S, { k: 'gust', cell: 20, dir: d }));
  ok(!check(S, { k: 'gust', cell: 20, dir: 4 }) && !check(S, { k: 'gust', cell: 20 }) && !check(S, { k: 'gust', cell: 56, dir: 0 }) && !check(S, { k: 'gust', cell: -1, dir: 1 }), 'on the board, four directions');
  S.tick = 6900; ok(!check(S, { k: 'gust', cell: 20, dir: 0 }), 'not at dawn');
});
t('N5.1 a gust blows from the cell along its direction to the edge; 4 s before the next; not while the breath is sat on', () => {
  eq(gustLine(cellOf(3, 4), 0), [cellOf(3, 4), cellOf(3, 3), cellOf(3, 2), cellOf(3, 1), cellOf(3, 0)], 'toward the house');
  eq(gustLine(cellOf(3, 4), 1), [cellOf(3, 4), cellOf(3, 5), cellOf(3, 6), cellOf(3, 7)], 'away');
  eq(gustLine(cellOf(2, 4), 2), [cellOf(2, 4), cellOf(1, 4), cellOf(0, 4)], 'left');
  eq(gustLine(cellOf(5, 4), 3), [cellOf(5, 4), cellOf(6, 4)], 'right');
  const S = q5(); ok(apply(S, { k: 'gust', cell: cellOf(3, 4), dir: 0 }));
  const e = S.events.find((x) => x.t === 'gust'); eq([e.cells.length, e.until - S.tick, GUST], [5, GUST, 15]);
  eq(gustMap(S)[cellOf(3, 2)], 0); eq(gustMap(S)[cellOf(4, 2)], -1);
  eq([GUST_RECOVERY, S.breath.readyAt], [120, 820]);
  S.tick = 819; ok(!check(S, { k: 'gust', cell: 20, dir: 0 }), 'recovering'); S.tick = 820; ok(check(S, { k: 'gust', cell: 20, dir: 0 }), 'ready');
  S.tools.breath.sat = [999]; ok(!check(S, { k: 'gust', cell: 20, dir: 0 }), 'sat on');
});
t('N5.1 a gust is not a throw: not in the sky\'s draft, no flight, no throw counted; logged with its direction', () => {
  const S = q5(); apply(S, { k: 'gust', cell: 20, dir: 2 });
  eq([S.draft.length, S.flights.length, S.stats.throws, S.stats.gusts, S.log.tonight[0].k, S.log.tonight[0].cell, S.log.tonight[0].dir], [0, 0, 0, 1, 'gust', 20, 2]);
});
t('N5.2 a Thing on the line touches Wind once for that gust; one off the line does not; a new gust is a new contact', () => {
  const S = q5(); const b = put(S, 'Bone', 3, 3), off = put(S, 'Bone', 4, 3); for (const x of [b, off]) x.latch.soil = true;
  blowNow(S, cellOf(3, 5), 0); watch(S, GUST + 5);
  eq(becameBy(b.id, 'Wind').length, 1); eq(evs.filter((x) => x.t === 'whistle').length, 1, 'once for the gust');
  eq(off.variant, '', 'off the line');
  S.tick = S.breath.readyAt; blowNow(S, cellOf(3, 5), 0); watch(S, 3); eq(evs.filter((x) => x.t === 'whistle' && x.id === b.id).length, 1, 'a new gust whistles again');
});
t('N5.2 a walker that walks onto the line while the gust lives touches Wind there; Things on Salt do not change', () => {
  const S = q5(); const w = walkerAt(S, 3, 3); watch(S, 18); ok(cellAt(w.x, w.z) === cellOf(3, 3), 'not yet on the line'); // a walker 3 ticks from row 2
  blowNow(S, cellOf(3, 2), 2); watch(S, GUST);
  ok(becameBy(w.id, 'Wind').length === 1 || w.variant === 'Tumbler', 'it walked into the gust');
  const S2 = q5(); const bone = put(S2, 'Bone', 3, 6); bone.latch.soil = true; apply(S2, { k: 'press', cell: bone.cell }); // Salt on 3,6 and round it
  const e = put(S2, 'Egg', 2, 6); e.latch.soil = true;
  blowNow(S2, cellOf(2, 6), 3); watch(S2, GUST + 2); eq([e.variant, e.mode], ['', 'rest'], 'an Egg on Salt stays as it is');
});
t('N5.3 Tuber + Wind: a Rolling Spud (same id) rolls down the gust line and hits the first visitor it meets; that visitor lays', () => {
  const S = q5(); const p = put(S, 'Tuber', 3, 6); p.latch.soil = true;
  const near = usherAt(S, 'Usher', 3, 3), far = usherAt(S, 'Usher', 3, 1);
  blowNow(S, cellOf(3, 6), 0); watch(S, 60);
  eq(p.variant, 'Rolling Spud'); ok(evs.some((x) => x.t === 'lay' && x.visitor === near.id), 'the first visitor lays');
  ok(!evs.some((x) => x.t === 'lay' && x.visitor === far.id), 'it stops there'); eq([p.mode, Math.abs(p.cell - cellOf(3, 3)) <= 8], ['rest', true]);
  const S2 = q5(); const p2 = put(S2, 'Tuber', 1, 5); p2.latch.soil = true; blowNow(S2, cellOf(1, 5), 3); ok(until(S2, () => settled(S2, p2.id), 200)); eq([p2.cell, p2.mode], [cellOf(6, 5), 'rest'], 'no visitor: to the end of the line');
});
t('N5.3 Fish + Wind: a Flying Fish glides to the end of the gust over everything and lands as an Egg (same id, Slick)', () => {
  const S = q5(); const f = put(S, 'Fish', 3, 7); f.latch.soil = true;
  const fence = put(S, 'Bone', 3, 4); fence.latch.soil = true; makeFixture(S, fence, BECOME.Bone.Soil, 'Soil'); // a Rib Fence across the column
  const u = usherAt(S, 'Usher', 3, 5);
  blowNow(S, cellOf(3, 7), 0); watch(S, 3); eq([f.variant, f.mode], ['Flying Fish', 'glide']);
  ok(until(S, () => settled(S, f.id), 200)); eq([f.cell, f.fam, f.traits], [cellOf(3, 0), 'Egg', ['Slick']]);
  ok(u.stack.length === 3, 'it hit nothing');
});
t('N5.3 Plant + Wind: Forwarding Addresses: the Plant and two new seedlings land on the next three cells downwind, one brood budget', () => {
  const S = q5(); const pl = put(S, 'Plant', 0, 3); pl.latch.soil = true; pl.age = 1;
  const born = S.stats.born; blowNow(S, cellOf(0, 3), 3); watch(S, 120);
  const e = evs.find((x) => x.t === 'addresses'); eq(e.kids.length, 2); eq(S.stats.born, born + 2);
  const all = [pl.id].concat(e.kids).map((id) => S.things[id]);
  eq(all.map((k) => k.cell).sort((a, b) => a - b), [cellOf(1, 3), cellOf(2, 3), cellOf(3, 3)]);
  ok(all.every((k) => k.fam === 'Plant' && k.variant === '' && k.root === pl.root), 'three Plants, one root'); eq(S.brood[pl.root], BROOD5 - 2);
});
t('N5.3 Walker + Wind: a Tumbler rolls through visitors as one impact (each lays once), then curls into an Egg at the end of the gust', () => {
  const S = q5(); const w = put(S, 'Plant', 1, 7); w.latch.soil = true; S.things[w.id].fam = 'Walker'; w.settle = 99999;
  const a = usherAt(S, 'Usher', 1, 5), b = usherAt(S, 'Usher', 1, 2);
  blowNow(S, cellOf(1, 7), 0); watch(S, 3); eq(w.variant, 'Tumbler');
  ok(until(S, () => settled(S, w.id), 200)); watch(S, 1);
  eq([a.stack.length, b.stack.length], [2, 2], 'each laid once'); eq([w.fam, w.traits.indexOf('Legged') >= 0], ['Egg', true]);
});
t('N5.3 Egg + Wind: a Runaway Button rolls on its edge to the end of the gust and hits nothing', () => {
  const S = q5(); const e = put(S, 'Egg', 6, 2); e.latch.soil = true; const u = usherAt(S, 'Usher', 4, 2);
  blowNow(S, cellOf(6, 2), 2); watch(S, 3); eq(e.variant, 'Runaway Button');
  ok(until(S, () => settled(S, e.id), 200)); eq([e.cell, e.fam, u.stack.length], [cellOf(0, 2), 'Egg', 3]);
});
t('N5.3 Bone + Wind: The Whistling Finger: every visitor in its row stops and looks 4 s, once per gust; it stays on its cell', () => {
  const S = q5(); const b = put(S, 'Bone', 0, 4); b.latch.soil = true;
  const u = usherAt(S, 'Usher', 5, 4), other = usherAt(S, 'Usher', 5, 6); u.speed = 1000; other.speed = 1000;
  blowNow(S, cellOf(0, 6), 0); watch(S, 3);
  eq([b.variant, b.cell], ['The Whistling Finger', cellOf(0, 4)]); eq(WHISTLE, 120);
  const z0 = u.z; watch(S, 100); eq(u.z, z0, 'it stands looking'); ok(other.z !== 6 * U + U / 2, 'the visitor in another row walks on');
});
t('N5.3 Rooting: cannot be blown, but Wind still transforms it', () => {
  const S = q5(); const p = put(S, 'Tuber', 2, 5, { traits: ['Rooting'] }); p.latch.soil = true;
  blowNow(S, cellOf(2, 5), 0); watch(S, 30); eq([p.variant, p.cell, p.mode], ['Rolling Spud', cellOf(2, 5), 'rest']);
});
t('N5.3 the Wind rows are real: no Wind stub left', () => {
  for (const f of ['Tuber', 'Fish', 'Plant', 'Walker', 'Egg', 'Bone']) ok(BECOME[f].Wind.op !== 'stub', f);
  ok(!STUBS.some((s) => /\/Wind: /.test(s)), 'STUBS'); ok(!STUBS.some((s) => /last gust/.test(s)), 'the Lifeboat stub is gone');
});
t('N5.3 a Lifeboat Egg follows the last gust that crossed it (it is not tipped into a Runaway Button); else it drifts toward the sill', () => {
  const S = q5(); const e = put(S, 'Egg', 2, 4); e.latch.soil = true; e.variant = 'Lifeboat Egg';
  rainOn(S, [cellOf(2, 4), cellOf(3, 4), cellOf(4, 4)]);
  blowNow(S, cellOf(2, 4), 3); watch(S, 130);
  ok(evs.some((x) => x.t === 'sail' && x.id === e.id), 'sails'); eq(e.variant, 'Lifeboat Egg', 'still a boat'); eq(e.cell, cellOf(4, 4), 'two drifts to the right');
});
t('N5.4 The Weather: carries Plant, Plant, Fish, wants the breath; every 10 s it gusts from the cell in front of it toward the house, with a 2 s tell', () => {
  const S = q5(); const v = usherAt(S, 'The Weather', 3, 6);
  eq([v.kind, v.want, v.stack.map((i) => S.things[i].fam)], ['weather', 'breath', ['Plant', 'Plant', 'Fish']]);
  const p = put(S, 'Tuber', 3, 4); p.latch.soil = true;
  watch(S, WEATHER_EVERY - WEATHER_TELL + 1); ok(evs.some((x) => x.t === 'weatherTell' && x.at - x.tick === WEATHER_TELL), 'the tell, 2 s ahead'); ok(!evs.some((x) => x.t === 'gust'));
  watch(S, WEATHER_TELL + 2); const g = evs.find((x) => x.t === 'gust'); ok(g, 'a gust');
  eq([g.by, g.dir, g.cells[0]], [v.id, 0, cellOf(3, 5)]); eq(p.variant, 'Rolling Spud', 'the potato in its column is blown at the house');
  ok(until(S, () => settled(S, p.id), 200)); eq(p.cell, cellOf(3, 0));
});
t('N5.4 a Weather\'s husk is a weathervane: it shows where the next visitor will enter', () => {
  const S = q5(); S.schedule = [{ tick: 900, type: 'Usher', col: 6, cross: 2000 }, { tick: 1500, type: 'Usher', col: 2, cross: 2000 }];
  const v = usherAt(S, 'The Weather', 3, 5); const s1 = striker(S);
  for (let i = 0; i < 3; i++) { S.tick += 20; lay(S, v, s1, cellOf(3, 6)); } unJar(S, s1);
  eq(v.state, 'husk'); eq(nextArrival(S), { tick: 900, col: 6, type: 'Usher' }); S.tick = 900; eq(nextArrival(S).col, 2);
  S.tick = 2000; eq(nextArrival(S), null);
});
t('N5.4 a Weather at the house sits on the breath; evicted by the roof, the breath comes back Bent: it blows both ways along the line', () => {
  const S = q5(); const v = usherAt(S, 'The Weather', 3, 0); v.speed = 3000;
  watch(S, 30); eq([v.state, S.tools.breath.sat], ['sit', [v.id]]); ok(!check(S, { k: 'gust', cell: 20, dir: 0 }), 'out of use');
  for (let i = 0; i < 3 && v.state === 'sit'; i++) { S.throwReadyAt = 0; apply(S, { k: 'throw', from: 'sack', roof: true }); watch(S, 30); }
  eq([v.state, S.breath.bent], ['gone', true]);
  blowNow(S, cellOf(3, 4), 0); eq(S.gusts[0].parts.length, 2); eq(gustCells(cellOf(3, 4), 0, true).sort((a, b) => a - b), [3, 10, 17, 24, 31, 38, 45, 52]);
  const a = put(S, 'Egg', 3, 6), b = put(S, 'Egg', 3, 2); a.latch.soil = b.latch.soil = true; S.gusts = []; S.tick = S.breath.readyAt;
  blowNow(S, cellOf(3, 4), 0); ok(until(S, () => settled(S, a.id) && settled(S, b.id) && a.mode === 'rest', 200));
  eq([a.cell, Math.trunc(b.cell / 7)], [cellOf(3, 7), 0], 'one blown away from the house, one toward it (row 0; the door\'s cell holds the roof\'s potatoes)');
});
t('N5.5 night five\'s schedule: Ushers, a Moth Choir, the Twins, a Tide and two Weathers, the first not before 30 s, all home by 230 s; night 6 and night 7 have their own casts', () => {
  const N = scheduleFor(5);
  eq(N.filter((e) => e.type === 'The Weather').length, 2); ok(N.filter((e) => e.type === 'The Weather').every((e) => e.tick >= 900));
  ok(['Usher', 'Moth Choir', 'Twins', 'The Tide'].every((k) => N.some((e) => e.type === k))); ok(N.every((e) => e.tick + e.cross <= 6900));
  ok(JSON.stringify(scheduleFor(7)) !== JSON.stringify(scheduleFor(6))); ok(JSON.stringify(scheduleFor(6)) !== JSON.stringify(N));
  const S = newWorld(3, 5); let gusts = 0; while (!S.over) { step(S); for (const e of S.events) if (e.t === 'gust') gusts++; }
  eq(S.stats.sat, N.length + 1, 'every visitor sat (the Twins are two)'); ok(gusts >= 10, 'the Weathers gusted: ' + gusts);
});
t('N5.6 dawn: what is still gliding comes down where it is before the Time step; nothing is lost', () => {
  const S = q5(); const f = put(S, 'Fish', 3, 7); f.latch.soil = true; S.tick = 6895; blowNow(S, cellOf(3, 7), 0);
  watch(S, 6); invariants(S); ok(f.mode !== 'glide', 'down'); eq(S.gusts.length, 0);
  S.tick = 7199; step(S); step(S, [{ k: 'next' }]); eq([S.night, S.breath.readyAt >= 0], [6, true]);
});
t('N5.6 the save (schema 6): a night closed with a gust blowing, Things gliding and a Weather about to gust comes back the same; the next 600 ticks match', () => {
  const S = q5(); const v = usherAt(S, 'The Weather', 2, 6); v.speed = 300;
  const p = put(S, 'Tuber', 4, 7), e = put(S, 'Egg', 4, 5), pl = put(S, 'Plant', 4, 3); for (const x of [p, e, pl]) x.latch.soil = true;
  blowNow(S, cellOf(4, 7), 0); watch(S, 4); ok(S.gusts.length && S.thingIds.some((id) => S.things[id].mode === 'glide'), 'a gust and gliders');
  const str = save(S); const C = resume(str, 9);
  eq(save(C), str); eq(C.schema, SCHEMA);
  const hs = [], hc = [];
  for (let i = 0; i < 600; i++) { step(S); step(C); invariants(C); hs.push(hash(S)); hc.push(hash(C)); }
  eq(hc, hs);
});

import { gustDirOf } from '../src/input/pointer.js';
import { linesForVisitor as lfv5 } from '../src/view/panel.js';
t('N5.1 the page: a drag up the table blows at the house, down away from it, sideways left or right; a lift that rolls on past the square keeps the way; no crossing: toward the house', () => {
  const up = [{ cell: cellOf(3, 7) }, { cell: cellOf(3, 6) }, { cell: cellOf(3, 5) }];
  eq(gustDirOf(up, cellOf(3, 5)), 0); eq(gustDirOf(up.slice().reverse(), cellOf(3, 7)), 1);
  eq(gustDirOf([{ cell: cellOf(4, 2) }, { cell: cellOf(3, 2) }], cellOf(3, 2)), 2); eq(gustDirOf([{ cell: cellOf(2, 2) }, { cell: cellOf(3, 2) }], cellOf(3, 2)), 3);
  eq(gustDirOf(up.concat([{ cell: cellOf(3, 4) }]), cellOf(3, 5)), 0, 'rolled on past it'); eq(gustDirOf([{ cell: 20 }], 20), 0); eq(gustDirOf([], -1), 0);
});
t('N5.7 panel words: each Wind form and The Weather (walking, sitting, husk) in plain words', () => {
  const S = q5(); const p = put(S, 'Tuber', 2, 5); p.latch.soil = true; blowNow(S, cellOf(2, 5), 3); watch(S, 3);
  ok(linesForThing(p, S).some((l) => /rolls with the wind/.test(l)), 'Rolling Spud');
  const v = usherAt(S, 'The Weather', 3, 5); ok(lfv5(S, v).some((l) => /blows a wind at the house/.test(l)));
  S.schedule = [{ tick: 9000, type: 'The Tide', col: 4, cross: 100 }]; v.state = 'husk'; ok(lfv5(S, v).some((l) => /column 5/.test(l)), 'the vane names the column');
});

import { CLOCK_RECOVERY, SORRY, CLOCK_NIGHT, AGE as AGE8 } from '../src/sim/rules.js';
import { sackNext } from '../src/sim/index.js';
const q6 = (seed = 1) => { const S = newWorld(seed, 6); S.schedule = []; S.tick = 700; return S; };
const wind = (S, row) => { S.clock.readyAt = 0; ok(apply(S, { k: 'clock', row }), 'clock accepted'); };
const rowOfT = (t) => Math.trunc((t.mode === 'rest' ? t.cell : cellAt(t.x, t.z)) / 7);
const shelfThing = (S, fam, i) => { const x = newThing(S, fam, { owner: { k: 'shelf', at: i } }); S.shelf[i] = x.id; return x; };
t('N6.1 the clock is given at night six: refused on nights one to five; a row on the board; 16 s to wind again; not while sat on', () => {
  for (let n = 1; n <= 5; n++) { const S = newWorld(1, n); S.tick = 700; ok(!check(S, { k: 'clock', row: 3 }), 'night ' + n); }
  const S = q6(); ok(!check(S, { k: 'clock', row: 8 }) && !check(S, { k: 'clock', row: -1 }) && !check(S, { k: 'clock' }));
  ok(apply(S, { k: 'clock', row: 3 })); eq(S.clock.readyAt, 700 + CLOCK_RECOVERY); ok(!check(S, { k: 'clock', row: 2 }), 'winding');
  S.tick = 700 + CLOCK_RECOVERY; ok(check(S, { k: 'clock', row: 2 }));
  S.tools.clock.sat.push(99); ok(!check(S, { k: 'clock', row: 2 }), 'a Creditor on it');
});
t('N6.1 a wind is not a throw: not in the sky\'s draft, no flight, no throw counted; logged with its row', () => {
  const S = q6(); put(S, 'Plant', 2, 3); wind(S, 3);
  eq([S.draft.length, S.flights.length, S.stats.throws, S.stats.winds], [0, 0, 0, 1]); eq(S.log.tonight[S.log.tonight.length - 1], { tick: 700, k: 'clock', row: 3 });
});
t('N6.1 a wind gives every Thing in the row one Time step at once (resting or walking); other rows, fixtures and Things on Salt do not change', () => {
  const S = q6();
  const p = put(S, 'Plant', 1, 3), f = put(S, 'Fish', 5, 3), w = walkerAt(S, 3, 3), far = put(S, 'Plant', 1, 4);
  const tree = put(S, 'Plant', 6, 3); makeFixture(S, tree, BECOME.Plant.Soil, 'test');
  const b = put(S, 'Bone', 3, 6); makeFixture(S, b, BECOME.Bone.Press, 'test'); const salted = put(S, 'Plant', 3, 5); // Salt covers (3,5)
  wind(S, 3); step(S); invariants(S);
  eq([p.fam, f.fam, f.variant, w.variant, far.fam, tree.fix && tree.fix.kind], ['Walker', 'Bone', 'Bones', 'The Spare Room', 'Plant', 'Tree']);
  S.clock.readyAt = 0; ok(apply(S, { k: 'clock', row: 5 })); eq(salted.fam, 'Plant', 'on Salt nothing ages');
});
t('N6.2 a Bent clock says sorry for 1 s, then turns each Thing in the row one step back in its lineage; id, generation, traits kept; a second tick goes further back', () => {
  const S = q6(); S.clock.bent = true;
  const t1 = put(S, 'Fish', 2, 4); become(S, t1, 'Soil'); become(S, t1, 'Time'); t1.gen = 3; t1.latch.soil = true; // Fish, Fishplant, Walker
  const tr = t1.traits.slice();
  wind(S, 4); eq(t1.fam, 'Walker'); ok(S.clock.sorry, 'sorry first'); ok(!check(S, { k: 'clock', row: 4 }), 'not while it says sorry');
  watch(S, SORRY); eq(t1.fam, 'Walker', 'not before the sorry ends'); watch(S, 1);
  ok(evs.some((e) => e.t === 'tock' && e.bent && e.ids.indexOf(t1.id) >= 0));
  eq([t1.fam, t1.variant, t1.gen, t1.traits], ['Plant', 'Fishplant', 3, tr]); t1.latch.soil = true; // (a Rooting Plant would be a Tree a second later)
  S.clock.readyAt = 0; S.tick = Math.max(S.tick, 700); ok(apply(S, { k: 'clock', row: rowOfT(t1) })); watch(S, SORRY + 1);
  eq([t1.fam, t1.variant], ['Fish', ''], 'one further back');
});
t('N6.3 the jar keeps one Thing: a shelf Thing goes in (only when it is empty, from night six); it does not age; thrown from the jar it flies like a shelf Thing', () => {
  const S0 = newWorld(1, 5); shelfThing(S0, 'Fish', 0); ok(!check(S0, { k: 'jar', from: 0 }), 'not before night six');
  const S = q6(); const a = shelfThing(S, 'Fish', 0), b = shelfThing(S, 'Egg', 1);
  ok(!check(S, { k: 'jar', from: 2 }), 'an empty slot');
  ok(apply(S, { k: 'jar', from: 0 })); eq([S.jar, S.shelf[0], a.owner.k], [a.id, 0, 'jar']); invariants(S);
  ok(!check(S, { k: 'jar', from: 1 }), 'the jar is full');
  watch(S, 600); eq([a.fam, a.age], ['Fish', 0], 'nothing ages in the jar');
  S.throwReadyAt = 0; ok(apply(S, { k: 'throw', from: 'jar', cell: cellOf(3, 4) })); eq(S.jar, 0); eq(S.draft[S.draft.length - 1].throwId, a.id);
  watch(S, 20); eq([a.owner.k, a.mode], ['world', 'rest']);
  ok(!check(S, { k: 'throw', from: 'jar', cell: 10 }), 'an empty jar throws nothing'); eq(b.owner.k, 'shelf');
});
t('N6.3 the jar is out of reach of the Bent shelf\'s swaps', () => {
  const S = q6(); const a = shelfThing(S, 'Fish', 0); apply(S, { k: 'jar', from: 0 }); shelfThing(S, 'Egg', 0);
  S.tools.shelf.bent = true; S.shelf.push(0); S.tools.shelf.cycle = { i: 0, at: S.tick + 1 };
  watch(S, 1300); eq(S.jar, a.id); eq(a.owner.k, 'jar');
});
t('N6.4 The Creditor ages everything within one cell of it one Time step as it passes, once per Thing; farther Things do not change', () => {
  const S = q6(); const v = usherAt(S, 'The Creditor', 3, 5);
  eq([v.kind, v.want, v.stack.map((id) => S.things[id].fam)], ['creditor', 'clock', ['Bone', 'Bone', 'Egg']]);
  const near = put(S, 'Plant', 2, 4), side = put(S, 'Fish', 4, 5), far = put(S, 'Plant', 1, 5), wk = walkerAt(S, 3, 6);
  for (const x of [near, side, far]) x.latch.soil = true;
  watch(S, 1); eq([near.fam, side.variant, far.fam, wk.variant], ['Walker', 'Bones', 'Plant', 'The Spare Room']);
  eq(evs.filter((e) => e.t === 'credit').length, 3);
  watch(S, 30); eq(near.variant, '', 'once per Thing: a Walker stays a Walker'); eq(evs.filter((e) => e.t === 'credit').length, 0);
});
t('N6.4 The Creditor sits on the clock (out of use); evicted by the roof it comes back Bent; its husk is a sundial: Things resting there age twice as fast', () => {
  const S = q6(); const v = usherAt(S, 'The Creditor', 3, 0); v.x = 3 * U + U / 2; v.z = 0; v.speed = 2000;
  until(S, () => v.state === 'sit', 60); eq(S.tools.clock.sat, [v.id]); ok(!check(S, { k: 'clock', row: 2 }));
  for (let i = 0; i < 3; i++) { S.throwReadyAt = 0; apply(S, { k: 'throw', from: 'sack', roof: true }); watch(S, 30); }
  eq(v.state, 'gone'); ok(S.clock.bent, 'Bent'); ok(check(S, { k: 'clock', row: 2 }));
  const S2 = q6(); const h = usherAt(S2, 'The Creditor', 2, 3); h.state = 'husk'; h.stack = [];
  for (const id of S2.thingIds) if (S2.things[id].owner.k === 'in') { const x = S2.things[id]; restAt(S2, x, cellOf(6, 7 - S2.thingIds.indexOf(id) % 3), true); x.latch.soil = true; }
  const on = put(S2, 'Plant', 2, 3), off = put(S2, 'Plant', 4, 3); on.latch.soil = off.latch.soil = true;
  watch(S2, 150); eq([on.fam, off.fam], ['Walker', 'Plant']);
});
t('N6.5 The Appetite eats the resting Thing on its path onto the top of its stack; not a fixture, not one hidden in Potato\'s Breath, not a Glass Thing; it comes out when it lays', () => {
  const S = q6(); const v = usherAt(S, 'The Appetite', 3, 4);
  eq([v.kind, v.want, v.stack.length], ['appetite', 'sack', 1]);
  const a = put(S, 'Fish', 3, 4); a.latch.soil = true; a.traits = ['Heavy'];
  watch(S, 1); eq([a.owner.k, a.owner.at, v.stack[0], v.size], ['in', v.id, a.id, 2]); ok(evs.some((e) => e.t === 'eat' && e.id === a.id));
  v.x = 1 * U + U / 2; const g = put(S, 'Egg', 1, 4); g.traits = ['Glass']; watch(S, 1); eq(g.owner.k, 'world', 'Glass is not seen');
  v.x = 5 * U + U / 2; const tub = put(S, 'Tuber', 6, 4); become(S, tub, 'Water'); const hidden = put(S, 'Egg', 5, 4); watch(S, 1); eq(hidden.owner.k, 'world', 'under the Breath');
  v.x = 0 * U + U / 2; v.z = 6 * U + U / 2; const tr = put(S, 'Plant', 0, 6); become(S, tr, 'Soil'); watch(S, 1); ok(tr.fix, 'a Tree is a fixture: not eaten');
  const st = striker(S); lay(S, v, st, cellOf(3, 7)); unJar(S, st); invariants(S); eq([a.owner.k, a.mode], ['world', 'rest']); eq(a.traits, ['Heavy'], 'laid by a potato: Heavy');
});
t('N6.5 The Appetite on Salt turns inside out: everything it carries comes out at once as it was, the Salt folds back into Bone, it is a husk', () => {
  const S = q6(); const v = usherAt(S, 'The Appetite', 3, 4);
  const a = put(S, 'Fish', 3, 4); a.traits = ['Slick']; watch(S, 1); eq(v.stack.length, 2);
  const b = put(S, 'Bone', 3, 3); makeFixture(S, b, BECOME.Bone.Press, 'test'); ok(b.fix && b.fix.effect === 'salt');
  v.z = 3 * U + U / 2; watch(S, 1); invariants(S);
  eq([v.state, v.stack.length], ['husk', 0]); eq([a.owner.k, a.traits], ['world', ['Slick']], 'as it was'); ok(!b.fix && b.fam === 'Bone' && b.owner.k === 'world', 'Bone again');
  ok(evs.some((e) => e.t === 'insideOut' && e.ids.length === 2 && e.salt === b.id));
});
t('N6.5 the well (the Appetite\'s husk): a Thing thrown onto it drops in and comes back next night, onto the shelf', () => {
  const S = q6(); const v = usherAt(S, 'The Appetite', 2, 5); v.state = 'husk'; for (const id of v.stack.slice()) { const x = S.things[id]; v.stack.splice(v.stack.indexOf(id), 1); restAt(S, x, cellOf(6, 7), true); }
  S.throwReadyAt = 0; ok(apply(S, { k: 'throw', from: 'sack', cell: cellOf(2, 5) })); const id = S.flights[0].id;
  watch(S, 20); invariants(S); eq(S.things[id].owner, { k: 'well', at: v.id }); ok(evs.some((e) => e.t === 'well' && e.id === id));
  S.tick = 7199; step(S); invariants(S); eq(S.things[id].owner.k, 'well', 'it stays down the well through dawn');
  step(S, [{ k: 'next' }]); invariants(S); eq(S.things[id].owner.k, 'shelf'); eq(S.shelf.indexOf(id) >= 0, true);
});
t('N6.5 The Appetite sits on the sack and the sack still hands out potatoes; evicted, the sack comes back Bent: every third potato has its eyes open', () => {
  const S = q6(); const v = usherAt(S, 'The Appetite', 3, 0); v.z = 0; v.speed = 2000;
  until(S, () => v.state === 'sit', 60); eq(S.tools.sack.sat, [v.id]);
  S.throwReadyAt = 0; ok(apply(S, { k: 'throw', from: 'sack', roof: true }), 'the sack still throws'); watch(S, 30);
  eq(v.state, 'gone'); ok(S.tools.sack.bent); eq(sackNext(S), 3);
  const made = [];
  for (let i = 0; i < 6; i++) { S.throwReadyAt = 0; apply(S, { k: 'throw', from: 'sack', cell: cellOf(i, 6) }); made.push(S.flights[S.flights.length - 1].id); watch(S, 1); }
  eq(made.map((id) => S.things[id].variant), ['', '', 'Watcher', '', '', 'Watcher']);
});
t('N6.6 night six\'s schedule: two Creditors and two Appetites with Ushers, a Moth Choir and a Weather; the first not before 30 s; all home by 230 s; night 7 has its own cast', () => {
  const N = scheduleFor(6);
  eq(N.filter((e) => e.type === 'The Creditor').length, 2); eq(N.filter((e) => e.type === 'The Appetite').length, 2);
  ok(N.filter((e) => e.type === 'The Creditor' || e.type === 'The Appetite').every((e) => e.tick >= 900)); ok(N.every((e) => e.tick + e.cross <= 6900));
  ok(scheduleFor(7).some((e) => e.type === 'The Landlord'));
  const S = newWorld(3, 6); while (!S.over) step(S);
  eq(S.stats.sat, N.length, 'every visitor sat'); eq([S.tools.clock.sat.length, S.tools.sack.sat.length], [0, 0], 'dawn empties the tools');
});
t('N6.7 the save (schema 7): a night closed with a Bent clock saying sorry, a Thing down a well, an Appetite carrying what it ate and a full jar comes back the same; the next 600 ticks match', () => {
  const S = q6(); S.clock.bent = true; const ap = usherAt(S, 'The Appetite', 3, 6); ap.speed = 200; const e = put(S, 'Egg', 3, 6); e.latch.soil = true;
  const cr = usherAt(S, 'The Creditor', 5, 6); cr.speed = 200; put(S, 'Plant', 4, 5).latch.soil = true;
  const h = usherAt(S, 'The Appetite', 1, 2); h.state = 'husk'; const wellThing = S.things[h.stack[0]]; h.stack = []; wellThing.owner = { k: 'well', at: h.id };
  shelfThing(S, 'Fish', 2); apply(S, { k: 'jar', from: 2 });
  put(S, 'Plant', 1, 4).latch.soil = true; wind(S, 4); watch(S, 2); ok(S.clock.sorry && ap.stack.indexOf(e.id) >= 0, 'sorry pending, eaten');
  const str = save(S); const C = resume(str, 9);
  eq(save(C), str); eq(C.schema, SCHEMA);
  const hs = [], hc = [];
  for (let i = 0; i < 600; i++) { step(S); step(C); invariants(C); hs.push(hash(S)); hc.push(hash(C)); }
  eq(hc, hs);
});

import { linesForVisitor as lfv6, linesForSack as lfs6 } from '../src/view/panel.js';
t('N6.8 panel words: The Creditor and The Appetite walking, sitting and emptied; a Thing in the jar and down a well; the Bent sack', () => {
  const S = q6(); const c = usherAt(S, 'The Creditor', 3, 5), a = usherAt(S, 'The Appetite', 1, 5);
  ok(lfv6(S, c).some((l) => /walks backwards/.test(l)) && lfv6(S, a).some((l) => /mouth on legs/.test(l)));
  c.state = 'sit'; a.state = 'sit'; ok(lfv6(S, c).some((l) => /Sitting on the clock/.test(l)) && lfv6(S, a).some((l) => /still gives potatoes/.test(l)));
  c.state = 'husk'; a.state = 'husk'; ok(lfv6(S, c).some((l) => /sundial/.test(l)) && lfv6(S, a).some((l) => /well/.test(l)));
  const f = shelfThing(S, 'Fish', 0); apply(S, { k: 'jar', from: 0 }); ok(linesForThing(f, S).some((l) => /In the jar/.test(l)));
  const g = put(S, 'Egg', 5, 5); S.occ[g.cell] = 0; g.cell = -1; g.mode = 'wait'; g.owner = { k: 'well', at: a.id }; ok(linesForThing(g, S).some((l) => /Down the well/.test(l)));
  S.tools.sack.bent = true; S.tools.sack.n = 1; ok(lfs6(S).some((l) => /eyes open\. The one after next does/.test(l)));
});

// ---------- Night seven: The Landlord, the turned room, the end of the week ----------
import { weekEnd, doorAt, weekTally, LANDLORD_LEN, canAgain } from '../src/sim/index.js';
const q7 = (seed = 1) => { const S = newWorld(seed, 7); S.schedule = []; S.tick = 700; return S; };
const landlord = (S, cross = 6000) => { spawn(S, { type: 'The Landlord', col: 3, cross }); return S.visitors[S.visitorIds[S.visitorIds.length - 1]]; };
const hurl = (S, from, cell) => { S.throwReadyAt = 0; const okd = apply(S, { k: 'throw', from, cell }); return okd; };
const rowOfV = (v) => Math.trunc(cellAt(v.x, v.z) / 7);
t('N7.1 The Landlord stands in the middle of the far row and its body is the whole row: a potato at any column of that row makes it lay, behind it in that column', () => {
  const S = q7(); const L = landlord(S);
  eq([cellAt(L.x, L.z), L.stack.length, L.kind, L.want], [cellOf(3, 7), 12, 'landlord', 'table']);
  eq(visitorCells(L), [0, 1, 2, 3, 4, 5, 6].map((c) => cellOf(c, 7)));
  L.speed = 0; hurl(S, 'sack', cellOf(0, 7)); watch(S, 14);
  const lay1 = evs.find((e) => e.t === 'lay'); ok(lay1, 'it laid');
  ok(S.things[lay1.thing].cell % 7 <= 1, 'laid at the throw\'s side, not the middle: ' + S.things[lay1.thing].cell);
  eq(L.stack.length, 11); eq(S.things[lay1.thing].traits, ['Heavy']);
});
t('N7.2 in each row it feels each form only once: a second potato bounces off ("seen", no lay); a Fish then lays; Heavy lays two; Sharp from the bottom; a row nearer, it has forgotten', () => {
  const S = q7(); const L = landlord(S); L.speed = 0;
  hurl(S, 'sack', cellOf(2, 7)); watch(S, 40); eq(L.stack.length, 11);
  hurl(S, 'sack', cellOf(4, 7)); watch(S, 14); eq(L.stack.length, 11, 'a second potato'); ok(evs.some((e) => e.t === 'seen' && e.form === 'Potato'));
  shelfThing(S, 'Fish', 0); hurl(S, 0, cellOf(5, 7)); watch(S, 40); eq(L.stack.length, 10, 'a Fish is new');
  const b = shelfThing(S, 'Bone', 1); b.traits = ['Heavy', 'Sharp']; const bottom = L.stack.slice(-2).reverse();
  hurl(S, 1, cellOf(1, 7)); watch(S, 14); eq(L.stack.length, 8, 'Heavy lays two');
  eq(evs.filter((e) => e.t === 'lay').map((e) => e.thing), bottom, 'Sharp: from the bottom');
  eq(L.struck, ['Potato', 'Fish', 'Bone']);
  const w = shelfThing(S, 'Bone', 2); w.traits = ['Heavy']; hurl(S, 2, cellOf(3, 7)); watch(S, 14); eq(L.stack.length, 8, 'Heavy is not a new form');
  L.speed = 4000; watch(S, 40); ok(evs.some((e) => e.t === 'forget'), 'a step into row six'); eq(L.struck, []);
  L.speed = 0; hurl(S, 'sack', cellOf(4, rowOfV(L))); watch(S, 14); eq(L.stack.length, 7, 'a new row: a potato lays again');
});
t('N7.3 it crosses in a fixed time: straight down the middle; a Rib Fence, a Potato Vine and The Apology in its way do not slow or stop it; at the house it sits on the table and the room turns at once', () => {
  const S = q7(); const fence = put(S, 'Bone', 3, 4); become(S, fence, 'Soil'); const vine = put(S, 'Tuber', 3, 5); become(S, vine, 'Soil');
  const ap = put(S, 'Tuber', 3, 2); become(S, ap, 'Press');
  const L = landlord(S, 3000); const t0 = S.tick; eq(L.speed, Math.trunc((LANDLORD_LEN + 2999) / 3000));
  shelfThing(S, 'Egg', 0); let thrown = false;
  const done = until(S, () => S.over, 3100, (W) => { if (!thrown && L.z < L.speed * 6) { thrown = true; return [{ k: 'throw', from: 0, cell: cellOf(6, 6) }]; } return null; });
  ok(done && S.turned, 'the room turned'); ok(S.tick - t0 <= 3001, 'on time: ' + (S.tick - t0));
  eq(L.state, 'dormant'); eq(S.turned.visitor, L.id); eq(weekEnd(S), 'turned'); ok(canAgain(S)); ok(!check(S, { k: 'next' }), 'no next night after a turn');
  eq(S.flights.length, 0, 'what was in the air came down'); eq(S.draft.length, 0, 'the failed attempt is not tomorrow\'s sky');
  ok(Object.keys(S.tools).every((k) => !S.tools[k].sat.length)); invariants(S);
});
t('N7.4 emptied with twelve lays (six Heavy forms), it is a door; at the end of night seven the week ends with the door; no next night', () => {
  const S = q7(); const L = landlord(S); L.speed = 0;
  ['Tuber', 'Fish', 'Plant', 'Walker', 'Egg', 'Bone'].forEach((f, i) => { const x = shelfThing(S, f, i); x.traits = ['Heavy']; if (f === 'Walker') x.parked = true; });
  for (let i = 0; i < 6; i++) { hurl(S, i, cellOf(i, 7)); watch(S, 30); }
  eq(L.stack.length, 0); eq(L.state, 'husk'); eq(doorAt(S), cellOf(3, 7));
  while (!S.over) step(S); invariants(S);
  eq(weekEnd(S), 'door'); ok(!check(S, { k: 'next' }) && !check(S, { k: 'again' }));
  const T = weekTally(S); eq(T.laid, 12); ok(T.throws >= 6);
});
t('N7.5 the room turned: {k:"again"} plays night seven again from the board as it stood; attempt two; the old Landlord stays a dormant token with what it carried; nothing lost', () => {
  const S = newWorld(4, 7); const f = shelfThing(S, 'Fish', 3);
  while (!S.over) { step(S); invariants(S); }
  eq(weekEnd(S), 'turned'); const n = S.thingIds.length, old = S.turned.visitor, inside = S.visitors[old].stack.slice();
  ok(apply(S, { k: 'again' })); eq([S.night, S.tick, S.attempt, S.over, S.turned], [7, 0, 2, false, null]);
  eq(S.shelf[3], f.id); eq(S.thingIds.length, n); eq(S.visitors[old].state, 'dormant'); eq(S.visitors[old].stack, inside);
  while (!S.over) { step(S); invariants(S); }
  eq(weekEnd(S), 'turned'); eq(S.visitorIds.filter((id) => S.visitors[id].kind === 'landlord').length, 2);
});
t('N7.6 the save (schema 8): mid night seven with the forms it has felt, and a turned room, come back the same; the next ticks match and {k:"again"} matches', () => {
  const S = q7(); const L = landlord(S, 4000); hurl(S, 'sack', cellOf(1, 7)); watch(S, 30); shelfThing(S, 'Fish', 0); hurl(S, 0, cellOf(5, 7)); watch(S, 2);
  const str = save(S), C = resume(str, 9); eq(save(C), str); eq(C.visitors[L.id].struck, ['Potato']);
  while (!S.over) { step(S); step(C); } eq(hash(C), hash(S)); ok(S.turned);
  const D = resume(save(S), 9); apply(S, { k: 'again' }); apply(D, { k: 'again' }); for (let i = 0; i < 900; i++) { step(S); step(D); } eq(hash(D), hash(S)); invariants(D);
});
t('N7.7 night seven\'s schedule: the Landlord first at 20 s crossing in 200 s, then one of every visitor of the week; the whole week from night one with nobody playing ends with the room turned', () => {
  const N = scheduleFor(7); eq(N[0].type, 'The Landlord'); eq(N[0].col, 3); ok(N.every((e) => e.tick + e.cross <= 6900));
  ok(['Usher', 'Moth Choir', 'Twins', 'The Tide', 'The Weather', 'The Creditor', 'The Appetite'].every((k) => N.some((e) => e.type === k)));
  const S = newWorld(5); while (true) { while (!S.over) step(S); invariants(S); if (!apply(S, { k: 'next' })) break; }
  eq(S.night, 7); eq(weekEnd(S), 'turned'); eq(S.turned.squat.indexOf('The Landlord') >= 0, true);
});

import { linesForVisitor as lfv7 } from '../src/view/panel.js';
import { weekCardLines } from '../src/view/draw.js';
t('N7.8 words: the Landlord walking (what it has felt in this row), sitting and emptied; the week\'s card for a door and for a turned room', () => {
  const S = q7(); const L = landlord(S); L.speed = 0;
  ok(lfv7(S, L).some((l) => /feels each kind of Thing only once/.test(l)) && lfv7(S, L).some((l) => /Nothing felt in this row yet/.test(l)));
  hurl(S, 'sack', cellOf(2, 7)); watch(S, 30); ok(lfv7(S, L).some((l) => /Felt in this row: Potato\./.test(l)));
  L.state = 'husk'; ok(lfv7(S, L).some((l) => /A door/.test(l)));
  S.over = true; S.tick = 7200; ok(weekCardLines(S)[1].indexOf('left a door') >= 0);
  const T = newWorld(4, 7); while (!T.over) step(T); ok(weekCardLines(T).some((l) => /room turned/.test(l)));
  eq(weekCardLines(newWorld(1)), null);
});

t('N7.9 after a turned room, a timed fixture keeps the time it had left (no dawn curled it): a Potato Vine made just before the turn', () => {
  const S = q7(); const L = landlord(S, 300); const p = put(S, 'Tuber', 1, 3); become(S, p, 'Soil'); ok(p.fix && p.fix.until > 0);
  const left = p.fix.until; until(S, () => S.over, 400); ok(S.turned); const end = S.tick;
  apply(S, { k: 'again' }); eq(p.fix.until, left - end); invariants(S);
  until(S, () => !p.fix, left - end + 2); ok(!p.fix, 'it curls up when its time is out');
});

// ---- The week on one branch (4 Dec): a save the test page made before night seven still opens, and plays on as it did ----
import { gunzipSync } from 'node:zlib';
import { upgrade } from '../src/sim/index.js';
t('W.1 an old save (schema 7, made by the test page\'s code a20aec2c6 mid night six) steps to schema 8 adding only the new fields, and the next 600 ticks with the recorded throws give the old code\'s own hashes', () => {
  const F = JSON.parse(gunzipSync(readFileSync(new URL('./saves/a20aec2c6-night6.json.gz', import.meta.url))).toString());
  eq([F.schema, F.night, F.tick], [7, 6, 2400]);
  const before = JSON.parse(F.save);
  const S = resume(F.save, 99);
  eq([S.schema, S.seed, S.night, S.tick, S.over], [SCHEMA, before.seed, 6, 2400, false], 'the same week, the same night and tick, not a new week');
  eq(S.thingIds, before.thingIds); eq(S.shelf, before.shelf); eq(S.sack, before.sack); eq(S.guests, before.guests); eq(S.stats, before.stats);
  // take the step's own additions out again: what is left is the old save, letter for letter
  const strip = (W) => { const c = JSON.parse(save(W)); c.schema = 7; delete c.tools.table; delete c.turned; for (const id of Object.keys(c.visitors)) { delete c.visitors[id].struck; delete c.visitors[id].bounce; } return c; };
  eq(save(strip(S)), F.save, 'nothing in the old save changed');
  eq(S.tools.table, { sat: [] }); eq(S.turned, null); ok(Object.values(S.visitors).every((v) => Array.isArray(v.struck) && v.bounce === null));
  invariants(S);
  const at = new Map(F.cmds); const hs = [];
  for (let i = 0; i < 600; i++) { step(S, at.get(i) || []); invariants(S); if ((i + 1) % 100 === 0) hs.push(hash(strip(S))); }
  eq(hs, F.hashes, 'the next 600 ticks play exactly as the old code played them');
  eq(upgrade({ schema: 6, night: 3 }).schema, 6, 'a save older than the first step is left alone (a new week, as before)');
  eq(resume(JSON.stringify({ schema: 6, night: 3 }), 5).night, 1);
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
