// Becomings (rules.js rows), Soil episodes, natural ageing, fixture timers and producers.
import { COLS, colOf, rowOf, cellOf, cellAt } from './fixed.js';
import { BECOME, LEAVES, AGE, SOIL, SOIL_EGG, SOIL_ROOTING, PHASE, FAMS, RARE, MAX_THINGS } from './rules.js';
import { addTrait, ev, newThing, activeCount } from './world.js';
import { findCell, restAt, placeOrParcel, arrive, duskParcel } from './place.js';
import { draw } from './rng.js';
import { coat, ashore } from './water.js';
import { windBecome } from './wind.js';
import { sundials } from './eaters.js';

// M6a: a cell covered by Salt (Bone + Press). Nothing resting on it changes or ages; legs will not cross it (movers.js).
export const salted = (S, cell) => { const g = cell >= 0 ? S.ter[cell] : null; return !!g && g.k === 'fix' && !!S.things[g.id].fix && S.things[g.id].fix.effect === 'salt'; };
export const onSalt = (S, t) => t.owner.k === 'world' && t.mode === 'rest' && !t.fix && salted(S, t.cell);

function morphTo(S, t, fam, variant, contact) {
  const from = t.fam;
  if (fam !== from) addTrait(t, LEAVES[from]);
  t.fam = fam; t.variant = variant || '';
  t.lineage.push([fam, t.variant]);
  t.age = 0; t.agedOut = false; t.parked = false;
  t.changedAt = S.tick;
  ev(S, { t: 'become', id: t.id, from, to: fam, variant: t.variant, contact });
}

// A walking Thing that must become a fixture stops on the nearest free cell first.
function anchor(S, t) {
  if (t.mode === 'rest') return t.cell;
  const cell = findCell(S, cellAt(t.x, t.z));
  if (cell < 0) return -1;
  restAt(S, t, cell, false);
  return cell;
}

// `avoid`: a cell the fixture never spreads onto (the door, for a mischief fence)
export function makeFixture(S, t, row, contact, avoid = -1) {
  const f = row.fix;
  // a ground fixture needs bare soil under it; until then the becoming waits (null = try again next tick)
  if (f.layer === 'ter' && t.mode === 'rest' && S.ter[t.cell].k !== 'soil') return null;
  const cell = anchor(S, t);
  if (cell < 0) return null;
  if (f.layer === 'ter' && S.ter[cell].k !== 'soil') return null;
  const c0 = colOf(cell), r0 = rowOf(cell);
  const cells = [cell];
  if (f.span === 3 || f.span === 5) {
    // span 3: the cells left and right; span 5 (Salt): and the cells in front and behind, clipped at the edge
    const ds = f.span === 3 ? [[-1, 0], [1, 0]] : [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const [dc, dr] of ds) {
      const c = c0 + dc, r = r0 + dr;
      if (c < 0 || c >= COLS || r < 0 || r >= 8) continue;
      const n = cellOf(c, r);
      if (n === avoid) continue;
      if (f.layer === 'occ' ? S.occ[n] === 0 : S.ter[n].k === 'soil') cells.push(n);
    }
  }
  cells.sort((a, b) => a - b);
  const until = f.dur > 0 ? S.tick + f.dur : f.dur < 0 ? PHASE.dawn : 0;
  t.fix = { kind: row.name, layer: f.layer, blocks: f.blocks, cells, until, ret: f.produce && f.produce.then ? f.produce.then : t.fam,
    effect: f.effect || '', produce: f.produce ? { fam: f.produce.fam, every: f.produce.every, max: f.produce.max, made: t.produced || 0, nextAt: S.tick + f.produce.every } : null };
  if (f.grow) { t.fix.grow = { every: f.grow.every, max: f.grow.max, nextAt: S.tick + f.grow.every }; t.fix.nextLay = 0; } // Coral (M6b, water.js)
  t.mode = 'fixture'; t.parked = false;
  if (f.layer === 'occ') for (const n of cells) S.occ[n] = t.id;
  else { S.occ[cell] = 0; for (const n of cells) S.ter[n] = { k: 'fix', id: t.id }; }
  if (f.blocks) S.fieldDirty = true;
  t.lineage.push([t.fam, row.name]);
  t.age = 0; t.agedOut = false; t.changedAt = S.tick;
  ev(S, { t: 'become', id: t.id, from: t.fam, to: row.name, fixture: true, contact });
  return true;
}

// End a fixture: it curls back into its return form on its own cell, or the nearest.
export function unfix(S, t) {
  const f = t.fix;
  for (const n of f.cells) {
    if (f.layer === 'occ' && S.occ[n] === t.id) S.occ[n] = 0;
    if (f.layer === 'ter' && S.ter[n].k === 'fix' && S.ter[n].id === t.id) S.ter[n] = { k: 'soil' };
  }
  if (f.blocks) S.fieldDirty = true;
  const from = f.kind;
  t.fix = null;
  t.mode = 'rest';
  if (f.ret !== t.fam) { addTrait(t, LEAVES[t.fam]); t.fam = f.ret; t.variant = ''; }
  t.lineage.push([t.fam, '']);
  t.age = 0; t.agedOut = false; t.changedAt = S.tick;
  const home = t.cell;
  if (S.occ[home] === 0) restAt(S, t, home, false); else placeOrParcel(S, t, home, true);
  ev(S, { t: 'become', id: t.id, from, to: t.fam, contact: 'return' });
}

// Apply BECOME[fam][contact]. True if the Thing changed form.
export function become(S, t, contact) {
  const row = BECOME[t.fam] && BECOME[t.fam][contact];
  if (!row || row.op === 'never') return false;
  if (row.op === 'stub') { ev(S, { t: 'stub', id: t.id, contact, name: row.name }); return false; }
  if (row.op === 'morph') {
    if (row.to === t.fam && (row.variant || '') === t.variant) return false; // already that form (a Spare Room ageing again)
    morphTo(S, t, row.to, row.variant, contact); return true;
  }
  if (row.op === 'shadow') {
    // Shadow Twin: the Walker stays as it is; its shadow stands up in the mirrored column for 8 s (one at a time)
    if (S.shadows.some((s) => s.of === t.id)) return false;
    const x = (COLS - 1 - colOf(cellAt(t.x, t.z))) * 65536 + 32768;
    S.shadows.push({ of: t.id, x, z: t.z, until: S.tick + row.dur, look: row.look, met: [] });
    ev(S, { t: 'shadow', id: t.id, x, z: t.z, until: S.tick + row.dur });
    return false;
  }
  if (row.op === 'sitter') { if (!t.parked) return false; morphTo(S, t, row.to, row.variant, contact); return true; }
  if (row.op === 'fixture') return makeFixture(S, t, row, contact);
  if (row.op === 'fold') {
    // Walker + Press: the finger folds it back into an Egg: same id, mark, traits, generation; it rests on the cell it was pressed
    // in (it is walking there) or, if that cell holds a resting Thing, the nearest free one
    const from = t.fam;
    t.fam = 'Egg'; t.variant = '';
    t.lineage.push(['Egg', '']);
    t.age = 0; t.agedOut = false; t.parked = false; t.changedAt = S.tick;
    t.follow = null; t.turnUntil = 0; t.noPath = false;
    if (t.mode === 'walk') { const cell = cellAt(t.x, t.z); if (S.occ[cell] === 0) restAt(S, t, cell, true); else placeOrParcel(S, t, cell, true); }
    ev(S, { t: 'become', id: t.id, from, to: 'Egg', variant: '', contact });
    return true;
  }
  if (row.op === 'excuses') {
    // Fish + Press: Three Little Excuses. The Fish becomes one of three Eggs (its id); two new Eggs are split off by the placement
    // rule, spending the root's brood budget (what cannot be placed waits, as the parcel rule says)
    if (t.mode === 'walk' && anchor(S, t) < 0) return null;
    morphTo(S, t, 'Egg', '', contact);
    t.lineage[t.lineage.length - 1][1] = 'Three Little Excuses';
    const kids = split(S, t, 'Egg', row.n);
    for (const k of kids) k.lineage = [['Egg', 'Three Little Excuses']];
    ev(S, { t: 'excuses', id: t.id, kids: kids.map((k) => k.id) });
    return true;
  }
  if (row.op === 'blow' || row.op === 'addresses' || row.op === 'whistle') return windBecome(S, t, row); // night five (wind.js)
  if (row.op === 'coat') return coat(S, t, row.n) ? (morphTo(S, t, 'Fish', 'Fish in a Coat', contact), true) : false; // Fish + Water (water.js)
  if (row.op === 'hatch') {
    const others = FAMS.filter((f) => f !== 'Egg');
    const fam = others[draw(S, 'hatch', others.length)];
    const rare = RARE[draw(S, 'hatch', RARE.length)];
    morphTo(S, t, fam, '', contact);
    t.lineage[t.lineage.length - 1][1] = 'Something Else';
    addTrait(t, rare);
    return true;
  }
  return false;
}

const onDoormat = (S, t) => t.mode === 'rest' && S.ter[t.cell].k === 'fix' && S.things[S.ter[t.cell].id].fix.effect === 'age2';

// Step 4: The Previous Version: a Thing set down or coming to rest on it copies its traits (and nothing else), once an episode.
export function copyStep(S) {
  for (const id of S.thingIds) {
    const t = S.things[id];
    if (t.owner.k !== 'world' || t.mode !== 'rest' || t.fix || t.copyEp === t.ep) continue;
    const g = S.ter[t.cell];
    if (g.k !== 'fix') continue;
    const pv = S.things[g.id];
    if (pv.fix.effect !== 'copy') continue;
    t.copyEp = t.ep;
    t.traits = pv.traits.slice();
    ev(S, { t: 'copy', id: t.id, from: pv.id, traits: t.traits.slice() });
  }
}
// Step 4: soil fires once a resting episode, after the family's delay on bare soil.
export function soilStep(S) {
  for (const id of S.thingIds) {
    const t = S.things[id];
    if (t.owner.k !== 'world' || t.mode !== 'rest' || t.latch.soil || t.changedAt === S.tick || t.epStart === S.tick) continue;
    if (S.ter[t.cell].k !== 'soil') continue;
    if (t.variant === 'Lifeboat Egg') continue; // M6b: a boat is not set in the ground; it waits for its Time step (NOTES)
    t.epTicks++;
    const delay = t.traits.indexOf('Rooting') >= 0 ? SOIL_ROOTING : t.fam === 'Egg' ? SOIL_EGG : SOIL;
    if (t.epTicks >= delay) { t.latch.soil = true; become(S, t, 'Soil'); }
  }
}

// Step 5: natural ageing. Walking counts. Fixtures, shelf, guests and visitors' insides do not.
export function ageStep(S) {
  const dial = sundials(S); // night six: a Creditor's husk
  for (const id of S.thingIds) {
    const t = S.things[id];
    if (t.owner.k !== 'world' || t.fix || (t.mode !== 'rest' && t.mode !== 'walk')) continue;
    if (t.changedAt === S.tick || onSalt(S, t)) continue; // nothing on Salt ages (M6a)
    t.age += onDoormat(S, t) || (dial && t.mode === 'rest' && dial.indexOf(t.cell) >= 0) ? 2 : 1;
    if (!t.agedOut && t.age >= AGE[t.fam]) { ashore(S, t); if (become(S, t, 'Time') === false) t.agedOut = true; } // a Lifeboat sets its passenger down first (M6b)
  }
}

// Step 7: fixture timers and producers.
export function fixtureStep(S) {
  for (const id of S.thingIds) {
    const t = S.things[id];
    if (!t.fix) continue;
    const f = t.fix;
    if (f.until > 0 && S.tick >= f.until) { unfix(S, t); continue; }
    const p = f.produce;
    if (!p || p.made >= p.max || S.tick < p.nextAt) continue;
    if (S.brood[t.root] <= 0) { p.made++; t.produced = p.made; p.nextAt = S.tick + p.every; ev(S, { t: 'brood', id: t.id }); }
    else {
      const full = activeCount(S) >= MAX_THINGS;
      const cell = full ? -1 : findCell(S, f.cells[0]);
      if (cell < 0 && !full) continue; // no room: try again next tick
      const child = newThing(S, p.fam, { root: t.root, parents: [t.id] });
      if (p.fam === 'Walker') child.lineage = [['Egg', ''], ['Walker', '']];
      S.brood[t.root]--;
      if (full) duskParcel(S, child, f.cells[0], 'full'); else restAt(S, child, cell, true);
      p.made++; t.produced = p.made; p.nextAt = S.tick + p.every;
      ev(S, { t: 'born', id: child.id, by: t.id, cell });
    }
    if (p.made >= p.max && f.ret !== t.fam) unfix(S, t); // a Nest folds into Bone after its three
  }
}

// A split (Three Little Excuses is the first, M6a; Forwarding Addresses, Fish in a Coat, Many are not built). It calls this: up to n children of family `fam`, each spending one from the root's brood budget (shared: children keep
// the parent's root), each placed by the placement rule from the parent's cell. Returns the children made.
export function split(S, parent, fam, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    if (S.brood[parent.root] <= 0) { ev(S, { t: 'brood', id: parent.id }); break; }
    S.brood[parent.root]--;
    const child = newThing(S, fam, { root: parent.root, parents: [parent.id] });
    arrive(S, child, parent.cell >= 0 ? parent.cell : 0);
    out.push(child);
  }
  return out;
}
