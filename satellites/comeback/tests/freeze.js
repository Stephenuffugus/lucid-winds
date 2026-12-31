// node tests/freeze.js   The big moment freezes the game and gives it back exactly.
// Two copies of the same game: one plays straight through, one stops for the moment at every multiball while the drawing layer reads everything it reads. Same frames otherwise.
const assert = require('assert'), { createSim } = require('../sim.js'), { createBot } = require('../bot.js'), { createMoment } = require('../moment.js'), { stateHash } = require('./hash.js'), { TUNING: K } = require('../table.js');
let moments = 0, frames = 0, shown = [];
for (let seed = 1; seed <= 6; seed++) {
  const make = () => { const sim = createSim({ seed, practice: true }), bot = createBot(sim, { seed, sigma: .07 }); return { sim, bot, acc: 0 }; }, A = make(), B = make(), M = createMoment();
  const frame = (G, dt, m) => { if (m && m.on) { const S = G.sim.S; for (const o of S.table.devices) { G.sim.wants(o); if (o.kind === 'mover') G.sim.devX(o, S.t); } for (const r of S.rangs) G.sim.posOf(r, S.t + G.acc); G.sim.objective(); frames++; if (m.tick(dt)) return []; return null; }
    G.acc += dt * G.sim.S.speed; while (G.acc >= K.step) { G.bot(); G.sim.step(); G.acc -= K.step; } return G.sim.drain(); };
  let i = 0, before = null; const at = [], dt = () => 1 / 60 + ((i * 7919) % 13) / 4000;
  for (; i < 9000; i++) { const d = dt(), a = frame(A, d); assert.equal(stateHash(A.sim.S), at[i] = stateHash(A.sim.S));
    const b = frame(B, d, M); assert.equal(stateHash(B.sim.S), at[i], `seed ${seed} frame ${i}`); assert.equal(B.acc, A.acc); assert.equal(b.length, a.length);
    if (b.some(e => e.type === 'multi')) { M.start(); before = stateHash(B.sim.S); const acc = B.acc; while (M.on) frame(B, 1 / 60, M); const after = stateHash(B.sim.S); assert.equal(after, before); assert.equal(B.acc, acc); moments++; if (shown.length < 3) shown.push(`${before} before, ${after} after`); } }
}
assert(moments > 5, moments + ' moments');
console.log(`ok  ${moments} moments frozen, ${frames} frames drawn while frozen, every state equal bit for bit, and 54,000 frames later both games are still the same game`); for (const s of shown) console.log('    ' + s);
