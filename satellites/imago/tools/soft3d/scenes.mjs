// sparse night seven scenes, made with the rules' own modules
const mk = async (root, sim) => {
  const I = (p) => import(root + '/src/sim/' + p);
  const W = await I('world.js'), P = await I('place.js'), V = await I('visitors.js'), X = await I('impact.js');
  const S = sim.newWorld(11, 7); S.schedule = []; S.tick = 900;
  const put = (fam, c, r) => { const t = W.newThing(S, fam); P.restAt(S, t, r * 7 + c, true); t.settle = 1e9; t.latch.soil = true; return t; };
  const visitor = (type, col, row, speed) => { V.spawn(S, { type, col, cross: 0 }); const v = S.visitors[S.visitorIds[S.visitorIds.length - 1]]; v.z = row * 65536 + 32768; v.speed = speed || 0; return v; };
  const shelf = (fam, i) => { const t = W.newThing(S, fam, { owner: { k: 'shelf', at: i } }); S.shelf[i] = t.id; return t; };
  return { S, put, visitor, shelf, X, W, P };
};
const fence = (m, c, r) => { const t = m.put('Bone', c, r); t.fix = { kind: 'Rib Fence', layer: 'occ', cells: [-1, 0, 1].map((k) => r * 7 + c + k), effect: 'block' }; t.mode = 'fix'; for (const k of t.fix.cells) m.S.occ[k] = t.id; return t; };
// the door in row 4 with two Rib Fences and a few Things; what stands on the door's own square: nothing, or a Walker
const door = (on, row = 4) => async (root, sim) => {
  const m = await mk(root, sim); const { S } = m;
  fence(m, 1, row); fence(m, 5, row + 1); m.put('Bone', 5, row); m.put('Egg', 2, 2); m.put('Plant', 5, 2); m.put('Fish', 1, 6);
  const v = m.visitor('The Landlord', 3, row); v.stack = []; v.state = 'husk';
  if (on) m.put(on, 3, row);
  m.shelf('Fish', 0); m.shelf('Egg', 1);
  return { S, dbg: null, m };
};
const turned = async (root, sim) => { const m = await mk(root, sim), { S } = m; fence(m, 1, 4); m.put('Egg', 2, 2); m.put('Plant', 5, 3); m.put('Fish', 1, 6); m.shelf('Fish', 0); m.shelf('Egg', 1);
  const v = m.visitor('The Landlord', 3, 0, 40000); v.stack.splice(7); while (!S.over) sim.step(S); return { S, dbg: null, m }; };
const walk = async (root, sim) => { const m = await mk(root, sim), { S } = m; fence(m, 1, 3); m.put('Egg', 2, 2); m.shelf('Fish', 0); m.visitor('The Landlord', 3, 5, 0).stack.splice(9); return { S, dbg: null, m }; };
export const scenes = { door: door(''), doorWalker: door('Walker'), doorFar: door('Walker', 6), doorNear: door('Walker', 1), turned, walk,
  doorDawn: async (r, s) => { const x = await door('Walker')(r, s); x.S.tick = 7150; return x; }, farDawn: async (r, s) => { const x = await door('Walker', 6)(r, s); x.S.tick = 7150; return x; } };
