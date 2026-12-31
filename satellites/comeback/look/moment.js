// node look/moment.js out.json   Plays the real game (sim.js and bot.js, unchanged) and keeps one true moment for the still:
// the Workshop, job "Lock three for multiball", two locked, the third boomerang fresh off a bumper on its way to the lock.
// Everything the still draws (places, turns, rings, lit targets) comes out of this file, so nothing is posed.
const fs = require('fs'), path = require('path'), R = p => require(path.join(__dirname, '..', p));
const { TUNING: K } = R('table.js'), { createSim } = R('sim.js'), { createBot } = R('bot.js');
const FROM = +(process.env.FROM || 1), TO = +(process.env.TO || 900), found = [];
// the line a flat piece stands on right now, as sim.js works it out
const ends = (D, t, sim) => { if (D.a) return [...D.a, ...D.b]; if (D.h) return [D.x, D.d - D.h / 2, D.x, D.d + D.h / 2]; if (D.kind === 'mill') { const A = t * D.w0, c = Math.cos(A) * D.len, s = Math.sin(A) * D.len; return [D.x - c, D.d - s, D.x + c, D.d + s]; } const x = sim.devX(D, t), w = D.w || 0; return [x - w / 2, D.d, x + w / 2, D.d]; };
const snap = (sim, hist) => { const S = sim.S, T = S.table; return {
  t: S.t, table: { id: T.id, name: T.name, halfWidth: T.halfWidth, length: T.length, arch: T.arch },
  devices: T.devices.map(D => ({ ...D, x: sim.devX(D, S.t), x0: D.x, line: ends(D, S.t, sim), state: S.dev[D.id], wants: !!sim.wants(D), turn: D.kind === 'mill' ? D.w0 * S.t : 0 })),
  hands: S.hands.map(h => ({ x: h.x, on: h.on, held: h.held ? 1 : 0, left: S.t - h.left })),
  rangs: S.rangs.map(r => { const p = sim.posOf(r, S.t); return { id: r.id, state: r.state, bomb: !!r.bomb, x: p.x, y: p.y, d: p.d, bag: r.bag || 0, rattle: r.rattle || 0, hand: r.f && r.state === 'air' ? r.f.hand : r.hand, left: r.state === 'air' ? r.f.arrive - S.t : 0, trail: (hist[r.id] || []).slice(), next: r.state === 'air' && !r.f.live && r.f.arrive - S.t < 5 ? Array.from({ length: 13 }, (_, i) => { const q = sim.posOf(r, S.t + (r.f.arrive - S.t) * i / 12); return [q.x, q.y, q.d]; }) : [] }; }),
  loot: S.loot.map(L => { const u = Math.min(1, (S.t - L.t) / .35); return { x: L.fx + (L.x - L.fx) * u, d: L.fd + (L.d - L.fd) * u }; }),
  doors: S.doors.map(d => ({ done: d.done, name: d.job.name })), job: S.job && { ...S.job }, locks: S.locks.length, power: S.power, maxPower: S.maxPower, score: S.score, heat: S.heat, objective: sim.objective(), floors: S.floors, floor: S.floor }; };
// CHASE=1 FROM= TO= node look/moment.js moment.json   A true run whose last boomerang goes up the table into the lock, put into the same file for the chase picture.
if (process.env.CHASE) { const out = []; for (let seed = FROM; seed <= TO; seed++) { const sim = createSim({ seed, practice: false }), S = sim.S, bot = createBot(sim, { seed, sigma: .05, lapse: .02 }), hist = {}; let ring = [];
    while (S.real < 90 && !S.over && S.climbed === 0) { bot(); sim.step(); for (const r of S.rangs) { const h = hist[r.id] = hist[r.id] || []; if (r.state === 'air') { const p = sim.posOf(r, S.t); h.push([p.x, p.y, p.d]); if (h.length > 110) h.shift(); } else h.length = 0; }
      const ev = sim.drain(); if (ev.some(e => e.type === 'multi') && ring.length > 20) { const L = S.table.devices.find(D => D.kind === 'lock'); if (!L) break; const a = ring[ring.length - 1], q = a.rangs.filter(r => r.state === 'air').sort((x, y) => Math.hypot(x.x - L.x, x.d - L.d) - Math.hypot(y.x - L.x, y.d - L.d))[0], h = q && q.trail; if (h && h.length > 20) { const u = h[h.length - 1], w = h[h.length - 19], vd = u[2] - w[2], vx = u[0] - w[0]; if (vd > 1.6 && Math.abs(vx) < vd * .7) out.push({ seed, id: q.id, vd, vx, y: u[1], air: a.rangs.filter(r => r.state === 'air').length, chase: ring.slice(-30) }); } break; }
      if (S.locks.length === 2) { ring.push(snap(sim, hist)); if (ring.length > 40) ring.shift(); } else ring = []; } }
  out.sort((a, b) => (b.air - a.air) || (b.vd - a.vd)); out.slice(0, 8).forEach(o => console.log(o.seed, 'id', o.id, 'up', o.vd.toFixed(1), 'across', o.vx.toFixed(1), 'high', o.y.toFixed(2), 'in the air', o.air)); const o = out[+(process.env.PICK || 0)], J = JSON.parse(fs.readFileSync(process.argv[2])); if (o) { J.chase = o.chase; J.last = o.id; J.chaseSeed = o.seed; fs.writeFileSync(process.argv[2], JSON.stringify(J)); } console.log(out.length, 'found'); process.exit(); }
for (let seed = FROM; seed <= TO; seed++) {
  const sim = createSim({ seed, practice: false }), S = sim.S, bot = createBot(sim, { seed, sigma: .05, lapse: .02 }), hist = {}; let ring = [], best = null;
  while (S.real < 90 && !S.over && S.climbed === 0) {
    bot(); sim.step();
    for (const r of S.rangs) { const h = hist[r.id] = hist[r.id] || []; if (r.state === 'air') { const p = sim.posOf(r, S.t); h.push([p.x, p.y, p.d]); if (h.length > 110) h.shift(); } else h.length = 0; }
    const ev = sim.drain(), on = S.job && S.job.id === 'multi' && S.locks.length === 2;
    if (on) { ring.push(snap(sim, hist)); if (ring.length > 40) ring.shift();
      const air = S.rangs.filter(r => r.state === 'air' && !r.bomb).map(r => ({ r, p: sim.posOf(r, S.t) }));
      if (air.length >= 2 && !S.rangs.some(r => r.bomb)) for (const D of S.table.devices) { if (D.kind !== 'bumper') continue; const ago = S.t - S.dev[D.id].at; if (ago < .05 || ago > .13) continue;
        const me = air.find(a => a.r.f.live && Math.hypot(a.p.x - D.x, a.p.d - D.d) < 3); if (!me) continue;
        const others = air.filter(a => a !== me), land = others.filter(a => a.r.f.arrive - S.t > .15 && a.r.f.arrive - S.t < .62 && a.p.d > 2.2 && a.p.d < 12 && Math.abs(a.p.x) < 5.6); if (!land.length) continue;
        let apart = 99; air.forEach((a, i) => air.slice(i + 1).forEach(b => apart = Math.min(apart, Math.hypot(a.p.x - b.p.x, a.p.d - b.p.d))));
        const hands = S.hands.filter(h => h.on).length, xs = air.map(a => a.p.x), L = land[0], pad = S.hands[L.r.f.hand]; // a clear picture: three or so in the air, well apart, one coming home to a pad with a thumb on it
        const sc = (hands === 2 ? 3 : 0) + (pad.on ? 2 : 0) + (Math.abs(pad.x) > 1 ? 1.5 : 0) + Math.min(5, apart) - Math.abs(S.rangs.length - 3) * 1.5 - S.loot.length * .12 + Math.min(6, Math.max(...xs) - Math.min(...xs)) * .4 + Math.min(1.5, Math.hypot(me.p.x, me.p.d - 27.4) * .3) + (L.p.d > 5 ? 1.5 : 0) + (me.p.d > 19 ? 1.5 : 0);
        if (!best || sc > best.score) best = { seed, t: S.t, score: sc, hit: D.id, me: me.r.id, on: hands, s: snap(sim, hist) }; } }
    if (best && !best.chase && ev.some(e => e.type === 'multi') && ring.length > 20) { best.chase = ring.slice(-24); found.push(best); break; }
    if (!on) { if (S.locks.length !== 2) { ring = []; } }
  }
}
found.sort((a, b) => b.score - a.score); for (const f of found.slice(0, 6)) console.log(f.seed, f.t.toFixed(2), f.score.toFixed(1), f.hit, 'on', f.on, 'loot', f.s.loot.length, f.s.rangs.map(r => (r.state[0] + r.x.toFixed(1) + ',' + r.d.toFixed(1) + '>' + r.hand + (r.left < 50 ? ':' + r.left.toFixed(2) : ''))).join(' '));
const f = found[+(process.env.PICK || 0)]; if (f && process.argv[2]) { fs.writeFileSync(process.argv[2], JSON.stringify({ seed: f.seed, who: f.me, hit: f.hit, still: f.s, chase: f.chase })); console.log('kept', f.seed, f.t); }
console.log(found.length, 'moments found');
