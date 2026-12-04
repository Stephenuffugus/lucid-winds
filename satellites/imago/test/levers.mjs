// node test/levers.mjs : the three levers' six switches (rules.js), each ON in its own test, beside the same scene with it OFF.
// Every switch is off again after each test. The old suites (sim, fuzz, score) run with every switch off and do not import this.
import { newWorld, step, check, apply, cellOf, cellAt, BECOME, setSwitches, switchesFrom, switchesNow, PHASE } from '../src/sim/index.js';
import { newThing, bodyCount, activeCount } from '../src/sim/world.js';
import { restAt, arrive } from '../src/sim/place.js';
import { spawn } from '../src/sim/visitors.js';
import { makeFixture } from '../src/sim/contacts.js';
import { lay } from '../src/sim/impact.js';
import { invariants } from './invariants.mjs';

let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('ok   ' + name); }
  catch (e) { fail++; console.log('FAIL ' + name + '\n     ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join('\n     ') : e)); }
  finally { setSwitches({}); }
}
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((m || '') + ' expected ' + JSON.stringify(b) + ' got ' + JSON.stringify(a)); }
function ok(v, m) { if (!v) throw new Error(m || 'not true'); }
const quiet = (seed = 1) => { const S = newWorld(seed); S.schedule = []; return S; };
const put = (S, fam, c, r, o) => { const th = newThing(S, fam, o); restAt(S, th, cellOf(c, r), true); return th; };
const evs = [];
const play = (S, until, cmds) => { evs.length = 0; while (S.tick < until && !S.over) { step(S, cmds && cmds(S)); invariants(S); for (const e of S.events) evs.push(e); } };

t('every switch is off unless a tool or a test turns it on; switchesFrom reads letters', () => {
  eq(switchesNow(), { ECHO_MELT: false, BODY_CAP: 0, DAWN_PACK: false, VISITOR_EXTRA: 0, SACK_READY: 0, NO_HEAVY_EARLY: false });
  eq(switchesFrom('a, d,E'), { ECHO_MELT: true, VISITOR_EXTRA: 1, SACK_READY: 60 });
  setSwitches(switchesFrom('B'));
  eq(switchesNow().BODY_CAP, 40);
});

// A. Night three; four of last night's potatoes fall: one late with nothing near (it melts), one early (it takes soil: a Vine,
// so it stays), one late that the player throws at (touched: it stays), one late on a walking Usher (it hit: it stays).
function skyScene(on) {
  setSwitches(on ? { ECHO_MELT: true } : {});
  const S = quiet(); S.night = 3;
  const snap = { fam: 'Tuber', variant: '', traits: [], gen: 1, lineage: [['Tuber', '']], mark: 0, knock: 'SLS' };
  S.sky = [
    { throwId: 1001, tick: 6850, cell: cellOf(1, 4), roof: false, source: 'sack', snap },
    { throwId: 1002, tick: 700, cell: cellOf(5, 4), roof: false, source: 'sack', snap },
    { throwId: 1003, tick: 6850, cell: cellOf(3, 4), roof: false, source: 'sack', snap },
  ];
  let usher = null;
  play(S, PHASE.dawn + 1, (W) => {
    if (W.tick === 6700) { spawn(W, { type: 'Usher', col: 5, cross: 0 }); usher = W.visitors[W.visitorIds[W.visitorIds.length - 1]]; }
    if (W.tick === 6849) W.sky.push({ throwId: 1004, tick: 6850, cell: cellAt(usher.x, usher.z), roof: false, source: 'sack', snap });
    if (W.tick === 6860) return [{ k: 'throw', from: 'sack', cell: cellOf(3, 4) }];
    return null;
  });
  const byOf = {}; for (const id of S.thingIds) if (S.things[id].echoOf) byOf[S.things[id].echoOf] = S.things[id];
  return { S, byOf, usher };
}
t('A ECHO_MELT on: the echo nothing picked up melts back into the sky at dawn; the changed, touched and hitting ones stay', () => {
  const { S, byOf, usher } = skyScene(true);
  ok(usher && usher.stack.length < 3, 'the late echo on the Usher made it lay');
  const melts = evs.filter((e) => e.t === 'melt');
  eq(melts.map((e) => e.id), [byOf[1001].id], 'one melt, the untouched late potato');
  eq(byOf[1001].owner, { k: 'sky' }); eq(S.melted, [byOf[1001].id]);
  ok(S.sack.indexOf(byOf[1001].id) < 0, 'it did not roll home to the sack');
  ok(byOf[1002].lineage.length > 1 && byOf[1002].owner.k !== 'sky', 'the early one took soil and stays');
  ok(byOf[1003].touched === 3 && byOf[1003].owner.k !== 'sky', 'the touched one stays');
  ok(byOf[1004].picked === 1 && byOf[1004].owner.k !== 'sky', 'the one that hit stays');
});
t('A ECHO_MELT off: the same night melts nothing; the late untouched potato rolls home to the sack as before', () => {
  const { S, byOf } = skyScene(false);
  eq(evs.filter((e) => e.t === 'melt').length, 0); ok(!S.melted, 'no S.melted');
  ok(S.sack.indexOf(byOf[1001].id) >= 0, 'it rolled home');
  ok(byOf[1001].touched === undefined && byOf[1003].touched === undefined, 'nothing is marked with the switch off');
});

// B. 39 bodies and 10 Previous Versions (ground) on the plain: 49 active, far under 64.
function capScene(on) {
  setSwitches(on ? { BODY_CAP: 40 } : {});
  const S = quiet();
  for (let i = 0; i < 39; i++) put(S, 'Tuber', i % 7, Math.trunc(i / 7));
  for (let i = 39; i < 49; i++) { const b = put(S, 'Bone', i % 7, Math.trunc(i / 7)); ok(makeFixture(S, b, BECOME.Bone.Time, 'Time'), 'a Previous Version'); }
  return S;
}
t('B BODY_CAP 40 on: ground fixtures do not count; the 40th body rests, the 41st and a thrown potato wait as dusk parcels and stay waiting', () => {
  const S = capScene(true);
  eq([activeCount(S), bodyCount(S)], [49, 39]);
  const out = { owner: { k: 'guest' } }; // arriving from off the plain, as a guest walking back does (a fresh Thing owned by the world counts itself)
  const a = newThing(S, 'Fish', out); ok(arrive(S, a, cellOf(1, 7)) >= 0, 'the 40th body rests');
  const b = newThing(S, 'Fish', out); eq(arrive(S, b, cellOf(2, 7)), -1, 'the 41st waits');
  eq(b.owner, { k: 'parcel', at: cellOf(2, 7), dusk: true, why: 'full' });
  ok(apply(S, { k: 'throw', from: 'sack', cell: cellOf(6, 7) }), 'a throw is never refused');
  play(S, 40);
  const pot = S.things[S.thingIds[S.thingIds.length - 1]];
  eq(pot.owner.k, 'parcel', 'the thrown potato did its impact and waits'); ok(pot.owner.dusk, 'until dusk');
  eq(S.parcels.length, 2, 'the two wait in S.parcels (the count a view shows)'); eq(bodyCount(S), 40); ok(activeCount(S) < 64);
});
t('B BODY_CAP off: the same plain takes both Fish and the potato', () => {
  const S = capScene(false);
  ok(arrive(S, newThing(S, 'Fish', { owner: { k: 'guest' } }), cellOf(1, 7)) >= 0 && arrive(S, newThing(S, 'Fish', { owner: { k: 'guest' } }), cellOf(2, 7)) >= 0);
  apply(S, { k: 'throw', from: 'sack', cell: cellOf(6, 7) }); play(S, 40);
  eq(S.parcels.length, 0);
});

// C. Two Trees and a Previous Version; the player throws at one Tree.
function packScene(on) {
  setSwitches(on ? { DAWN_PACK: true } : {});
  const S = quiet();
  const t1 = put(S, 'Plant', 1, 3), t2 = put(S, 'Plant', 3, 3), pv = put(S, 'Bone', 5, 3);
  ok(makeFixture(S, t1, BECOME.Plant.Soil, 'Soil') && makeFixture(S, t2, BECOME.Plant.Soil, 'Soil') && makeFixture(S, pv, BECOME.Bone.Time, 'Time'));
  play(S, PHASE.dawn + 1, (W) => (W.tick === 100 ? [{ k: 'throw', from: 'sack', cell: cellOf(3, 3) }] : null));
  return { S, t1, t2, pv };
}
t('C DAWN_PACK on: at dawn the Tree and the Previous Version nobody touched are packed into tokens; the Tree thrown at stays', () => {
  const { S, t1, t2, pv } = packScene(true);
  const packs = evs.filter((e) => e.t === 'pack');
  ok(packs.some((e) => e.id === t1.id && e.kind === 'Tree') && packs.some((e) => e.id === pv.id && e.kind === 'The Previous Version'), 'both packed');
  ok(!packs.some((e) => e.id === t2.id), 'the touched Tree is not');
  eq(t1.owner, { k: 'packed', at: cellOf(1, 3) }); eq(t1.packed.kind, 'Tree'); ok(!t1.fix && S.occ[cellOf(1, 3)] !== t1.id, 'off the plain');
  ok(S.ter[cellOf(5, 3)].k !== 'fix' || S.ter[cellOf(5, 3)].id !== pv.id, 'the ground is bare');
  ok(t2.fix && t2.fix.kind === 'Tree' && t2.owner.k === 'world', 'the touched Tree is still a Tree');
  ok(S.packed.indexOf(t1.id) >= 0 && S.packed.indexOf(pv.id) >= 0);
  step(S, [{ k: 'next' }]); play(S, 700); // the next night: a token stays a token and makes nothing
  eq(t1.owner.k, 'packed'); ok(!evs.some((e) => e.t === 'born' && e.by === t1.id), 'a packed Tree drops no Egg');
});
t('C DAWN_PACK off: the same night packs nothing', () => {
  const { S, t1, pv } = packScene(false);
  eq(evs.filter((e) => e.t === 'pack').length, 0); ok(t1.fix && pv.fix && !S.packed);
});

t('D VISITOR_EXTRA 1 on: an Usher carries 3 on night one, 5 on night three (Fish Fish Egg Fish Fish); twins 3 each on night two; the Landlord keeps twelve', () => {
  const fams = (S, v) => v.stack.map((id) => S.things[id].fam);
  setSwitches({ VISITOR_EXTRA: 1 });
  const S = quiet();
  spawn(S, { type: 'Usher', col: 3, cross: 0 }); eq(fams(S, S.visitors[S.visitorIds[0]]).length, 3);
  S.night = 3; spawn(S, { type: 'Usher', col: 2, cross: 0 }); eq(fams(S, S.visitors[S.visitorIds[1]]), ['Fish', 'Fish', 'Egg', 'Fish', 'Fish']);
  S.night = 2; spawn(S, { type: 'Twins', col: 1, cross: 0 }); eq(fams(S, S.visitors[S.visitorIds[2]]), ['Plant', 'Egg', 'Plant']); eq(S.visitors[S.visitorIds[3]].stack.length, 3);
  S.night = 7; spawn(S, { type: 'The Landlord', col: 3, cross: 0 }); eq(S.visitors[S.visitorIds[4]].stack.length, 12);
  invariants(S);
  setSwitches({}); const T = quiet(); T.night = 3; spawn(T, { type: 'Usher', col: 2, cross: 0 }); eq(T.visitors[T.visitorIds[0]].stack.length, 3, 'off: 3 on night three');
});

t('E SACK_READY 60 on: after a sack throw the sack waits 60 ticks; the shelf is ready after the usual 24', () => {
  setSwitches({ SACK_READY: 60 });
  const S = quiet();
  const f = newThing(S, 'Fish', { owner: { k: 'shelf', at: 0 } }); S.shelf[0] = f.id;
  ok(apply(S, { k: 'throw', from: 'sack', cell: cellOf(3, 5) }));
  play(S, 24);
  ok(!check(S, { k: 'throw', from: 'sack', cell: cellOf(3, 5) }), 'the sack is not ready at 24');
  ok(check(S, { k: 'throw', from: 0, cell: cellOf(3, 5) }), 'the shelf is');
  play(S, 59); ok(!check(S, { k: 'throw', from: 'sack', cell: cellOf(3, 5) }), 'not at 59');
  play(S, 60); ok(check(S, { k: 'throw', from: 'sack', cell: cellOf(3, 5) }), 'ready at 60');
  step(S, null); while (!S.over) step(S, null); step(S, [{ k: 'next' }]);
  ok(check(S, { k: 'throw', from: 'sack', cell: cellOf(3, 5) }), 'a new night starts with the sack ready');
  setSwitches({}); const T = quiet(); apply(T, { k: 'throw', from: 'sack', cell: cellOf(3, 5) }); play(T, 24);
  ok(check(T, { k: 'throw', from: 'sack', cell: cellOf(3, 5) }), 'off: ready at 24');
});

t('F NO_HEAVY_EARLY on: a potato makes an Usher lay a Fish with no trait on nights one and two, Heavy on night three; other strikers unchanged', () => {
  const laidBy = (night, fam) => {
    const S = quiet(); S.night = night;
    spawn(S, { type: 'Usher', col: 3, cross: 0 });
    const v = S.visitors[S.visitorIds[0]], st = newThing(S, fam);
    lay(S, v, st, cellOf(3, 6));
    return S.things[S.thingIds.find((id) => S.things[id].owner.k === 'world')].traits;
  };
  setSwitches({ NO_HEAVY_EARLY: true });
  eq(laidBy(1, 'Tuber'), []); eq(laidBy(2, 'Tuber'), []); eq(laidBy(3, 'Tuber'), ['Heavy']); eq(laidBy(1, 'Fish'), ['Slick']);
  setSwitches({}); eq(laidBy(1, 'Tuber'), ['Heavy'], 'off: Heavy on night one');
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
