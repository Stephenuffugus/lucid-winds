// node test/saves/mkold.mjs <root of a20aec2c6 satellites/imago> 5 > x.json; gzip -9 x.json. Made with the OLD code (a20aec2c6, schema 7): a Newcomer plays nights one to five, then night six to tick 2400 (mid night).
// Then 600 more ticks with a busier policy (a potato every 20 ticks, a shelf Thing every 90, the clock once), recorded; the hash after each 100 ticks is the old code's own answer.
const root = process.argv[2];
const sim = await import(root + '/src/sim/index.js');
const { BOTS } = await import(root + '/tools/bots.mjs');
const { newWorld, step, check, save, hash, canon } = sim;
const S = newWorld(+(process.argv[3] || 5));
const mem = { hit: {} };
for (;;) {
  if (S.over) { if (S.night >= 6) break; step(S, [{ k: 'next' }]); mem.hit = {}; continue; }
  if (S.night === 6 && S.tick >= 2400) break;
  step(S, BOTS.Newcomer(S, mem).filter(Boolean).filter((c) => check(S, c)));
}
const str = save(S);
const cmds = [], hashes = [];
for (let i = 0; i < 600; i++) {
  // busier than the Newcomer: every 20 ticks a potato at the walking visitor nearest the house, every 90 a shelf Thing, the roof when one sits
  const w = S.visitorIds.map((id) => S.visitors[id]).filter((v) => v.state === 'walk').sort((a, b) => a.z - b.z || a.id - b.id)[0];
  const sat = Object.keys(S.tools).some((k) => S.tools[k].sat.length);
  const want = [];
  if (i % 20 === 0) want.push(sat ? { k: 'throw', from: 'sack', roof: true } : w ? { k: 'throw', from: 'sack', cell: sim.cellAt(w.x, Math.max(0, w.z - w.speed * sim.FLIGHT)) } : null);
  if (i % 90 === 45 && w) { const slot = S.shelf.findIndex(Boolean); if (slot >= 0) want.push({ k: 'throw', from: slot, cell: sim.cellAt(w.x, Math.max(0, w.z - w.speed * sim.FLIGHT)) }); }
  if (i === 300) want.push({ k: 'clock', row: 3 });
  const c = want.filter(Boolean).filter((c) => check(S, c));
  if (c.length) cmds.push([i, c]);
  step(S, c);
  if ((i + 1) % 100 === 0) hashes.push(hash(S));
}
const things = Object.keys(JSON.parse(str).things).length;
process.stdout.write(JSON.stringify({ made: 'a20aec2c6 (schema 7): seed ' + (process.argv[3] || 5) + ', the Newcomer bot, nights 1 to 5, night six to tick 2400', schema: JSON.parse(str).schema, night: JSON.parse(str).night, tick: JSON.parse(str).tick, things, save: str, cmds, hashes }));
