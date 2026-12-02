// node test/sim.mjs : the rule suite. Waits only in simulation ticks.
import { readFileSync, readdirSync } from 'node:fs';
import { newWorld, step, run, apply, check, save, load, hash, nameOf, formsOf, cellOf, cellAt, U, STUBS } from '../src/sim/index.js';
import { newThing } from '../src/sim/world.js';
import { restAt } from '../src/sim/place.js';
import { spawn } from '../src/sim/visitors.js';
import { invariants } from './invariants.mjs';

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
  eq(formsOf(fish), ['Fish', 'Fishplant', 'Walker'], 'its forms');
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

t('the 64 cap refuses a sack throw', () => {
  const S = quiet();
  for (let i = 0; i < 56; i++) put(S, 'Bone', i % 7, Math.trunc(i / 7));
  for (let i = 0; i < 8; i++) { const x = newThing(S, 'Fish', { owner: { k: 'parcel', at: 0 } }); S.parcels.push(x.id); }
  eq(check(S, { k: 'throw', from: 'sack', cell: 3 }), false);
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
  ok(STUBS.length >= 20, 'stubs listed: ' + STUBS.length);
  const S = quiet();
  const w = put(S, 'Walker', 0, 7); w.age = 719;
  const before = JSON.stringify(w.lineage);
  step(S);
  eq(JSON.stringify(w.lineage), before); ok(S.events.some((e) => e.t === 'stub' && e.name === 'The Spare Room'));
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
