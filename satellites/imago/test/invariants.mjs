// Nothing is lost, nothing is copied. Checked after every tick by the suites.
import { CELLS } from '../src/sim/fixed.js';
// The sack is an owner (2 Dec): each potato in S.sack is there once, owned {k:"sack"}, off the plain; then the checks below run
// over everything else (a sack potato that were also on a cell, a shelf or in a flight would fail there: its owner is not theirs).
// Moved here from the two wrappers in sim.mjs and fuzz.mjs (M5).
export function invariants(S) {
  const inSack = new Set();
  for (const id of (S.sack || [])) {
    const t = S.things[id];
    if (!t || t.owner.k !== 'sack' || t.mode !== 'wait' || t.cell !== -1) throw new Error('#' + id + ' in the sack is not owned by it at tick ' + S.tick);
    if (inSack.has(id)) throw new Error('#' + id + ' in the sack twice');
    inSack.add(id);
  }
  for (const id of S.thingIds) if (S.things[id].owner.k === 'sack' && !inSack.has(id)) throw new Error('#' + id + ' owned by the sack but not in it');
  // the three levers (3 Dec), only when switched on: a melted echo is in the sky (S.melted, owner {k:"sky"}), a packed fixture is a
  // token (S.packed, owner {k:"packed"}); each there once, off the plain, then left out of the checks below as the sack is
  for (const [list, k] of [[S.melted, 'sky'], [S.packed, 'packed']]) {
    if (!list) continue;
    for (const id of list) {
      const t = S.things[id];
      if (!t || t.owner.k !== k || t.mode !== 'wait' || t.cell !== -1 || t.fix) throw new Error('#' + id + ' in ' + k + ' is not owned by it at tick ' + S.tick);
      if (inSack.has(id)) throw new Error('#' + id + ' twice (' + k + ')');
      inSack.add(id);
    }
  }
  for (const id of S.thingIds) { const k = S.things[id].owner.k; if ((k === 'sky' || k === 'packed') && !inSack.has(id)) throw new Error('#' + id + ' owned by ' + k + ' but not listed'); }
  baseInvariants(inSack.size ? Object.assign({}, S, { thingIds: S.thingIds.filter((id) => !inSack.has(id)), stats: Object.assign({}, S.stats, { born: S.stats.born - inSack.size }) }) : S);
}
function baseInvariants(S) {
  const seen = new Map();
  const own = (id, where, n) => { if (seen.has(id)) throw new Error(`#${id} owned twice: ${seen.get(id)} and ${where} ${n === undefined ? '' : n} at tick ${S.tick}`); seen.set(id, where); }; // no string is built unless it fails
  for (let c = 0; c < CELLS; c++) {
    const id = S.occ[c];
    if (!id) continue;
    const t = S.things[id];
    if (!t || t.owner.k !== 'world') throw new Error(`cell ${c} holds #${id} not in the world`);
    if (t.fix) { if (t.fix.layer !== 'occ' || t.fix.cells.indexOf(c) < 0) throw new Error(`cell ${c} wrongly holds fixture #${id}`); if (c === t.fix.cells[0]) own(id, 'fixture'); }
    else { if (t.cell !== c || t.mode !== 'rest') throw new Error(`cell ${c} holds #${id} which is ${t.mode} at ${t.cell}`); own(id, 'cell', c); }
  }
  for (let c = 0; c < CELLS; c++) if (S.ter[c].k === 'fix') { const t = S.things[S.ter[c].id]; if (!t.fix || t.fix.layer !== 'ter') throw new Error(`terrain ${c} points at a non-fixture`); if (c === t.fix.cells[0]) own(t.id, 'ter fixture'); }
  for (let i = 0; i < S.shelf.length; i++) if (S.shelf[i]) { const t = S.things[S.shelf[i]]; if (t.owner.k !== 'shelf' || t.owner.at !== i) throw new Error('shelf owner mismatch'); own(t.id, 'shelf', i); }
  if (S.jar) own(S.jar, 'jar');
  for (const id of S.guests) { if (S.things[id].owner.k !== 'guest') throw new Error('guest owner'); own(id, 'guest'); }
  for (const f of S.flights) { if (S.things[f.id].owner.k !== 'flight') throw new Error('flight owner'); own(f.id, 'flight'); }
  for (const id of S.parcels) { if (S.things[id].owner.k !== 'parcel') throw new Error('parcel owner'); own(id, 'parcel'); }
  // M6a: a twin's captive is carried in its stack (one more bulge), owned by that twin, once; twins point at each other
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.captive && v.stack.indexOf(v.captive) < 0) throw new Error(`twin ${vid}'s captive #${v.captive} is not in its stack at tick ${S.tick}`);
    if (v.twin && (!S.visitors[v.twin] || S.visitors[v.twin].twin !== vid)) throw new Error(`twin ${vid} is not its twin's twin`);
  }
  // M6b: a Fish in a Coat's waiting Fish: each owned {k:"coat", at: the coat}, in its coatFish once; a Lifeboat Egg's passenger is
  // its pay (the container check below), and never a container
  for (const id of S.thingIds) {
    const c = S.things[id];
    if (c.owner.k === 'coat' && (!S.things[c.owner.at] || S.things[c.owner.at].coatFish.indexOf(id) < 0)) throw new Error(`#${id} owned by coat #${c.owner.at} but not in it`);
    if (!c.coatFish || !c.coatFish.length) continue;
    for (const k of c.coatFish) { const t = S.things[k]; if (!t || t.owner.k !== 'coat' || t.owner.at !== id || t.mode !== 'wait' || t.cell !== -1) throw new Error(`#${k} waiting in coat #${id} has owner ${t && JSON.stringify(t.owner)} at tick ${S.tick}`); own(k, 'in coat', id); }
  }
  // night six: down a well (an Appetite's husk), until the next dusk
  for (const id of S.thingIds) { const t = S.things[id]; if (t.owner.k !== 'well') continue; const v = S.visitors[t.owner.at]; if (!v || v.kind !== 'appetite' || v.state !== 'husk' || t.mode !== 'wait' || t.cell !== -1) throw new Error(`#${id} down a well that is not one at tick ${S.tick}`); own(id, 'well', v.id); }
  if (S.jar && S.things[S.jar].owner.k !== 'jar') throw new Error('jar owner');
  for (const vid of S.visitorIds) for (const id of S.visitors[vid].stack) { const o = S.things[id].owner; if (o.k !== 'in' || o.at !== vid) throw new Error('stack owner'); own(id, 'in visitor', vid); }
  // containers: a passenger is in exactly one container, and no container holds a container
  for (const id of S.thingIds) {
    const c = S.things[id];
    if (c.pay.length > 1) throw new Error(`#${id} holds ${c.pay.length}`);
    for (const p of c.pay) {
      const t = S.things[p];
      if (!t || t.owner.k !== 'in' || t.owner.at !== id) throw new Error(`passenger #${p} of #${id} has owner ${t && JSON.stringify(t.owner)}`);
      if (t.pay.length) throw new Error(`container #${id} holds container #${p}`);
      if (t.variant === 'The Spare Room') throw new Error(`a Spare Room #${p} inside #${id}`);
      own(p, 'in thing', id);
    }
  }
  for (const id of S.thingIds) {
    const t = S.things[id];
    if (t.owner.k === 'in' && !S.visitors[t.owner.at] && !S.things[t.owner.at]) throw new Error(`#${id} inside nothing`);
    if (t.owner.k === 'world' && (t.mode === 'walk' || t.mode === 'glide')) own(id, t.mode === 'glide' ? 'gliding' : 'walking'); // night five: blown
    if (!seen.has(id)) throw new Error(`#${id} (${t.fam}, owner ${JSON.stringify(t.owner)}, mode ${t.mode}) is nowhere at tick ${S.tick}`);
    if (!(Number.isInteger(t.x) && Number.isInteger(t.z) && Number.isInteger(t.age) && Number.isInteger(t.gen) && Number.isInteger(t.epTicks))) for (const k of ['x', 'z', 'age', 'gen', 'epTicks']) if (!Number.isInteger(t[k])) throw new Error(`#${id}.${k} = ${t[k]}`);
    const tr = t.traits;
    if (tr.length > 3) throw new Error('too many traits');
    if ((tr.length > 1 && tr[0] === tr[1]) || (tr.length > 2 && (tr[0] === tr[2] || tr[1] === tr[2]))) throw new Error('a trait twice');
  }
  if (seen.size !== S.thingIds.length || S.thingIds.length !== S.stats.born) throw new Error('count mismatch');
  for (let i = 1; i < S.thingIds.length; i++) if (S.thingIds[i] <= S.thingIds[i - 1]) throw new Error('thingIds not ascending');
  for (const vid of S.visitorIds) { const v = S.visitors[vid]; if (!Number.isInteger(v.x) || !Number.isInteger(v.z)) throw new Error('visitor fraction'); }
}
