/* The nine far worlds. Each has ONE thing that changes how you ride. All of it is a handful of parts, placed by the track
   data and run by the race clock, so the picture and the riding always agree:
     shorts  a second line across a bend, shut or open by lap (corn, snow), by the clock (tide, crust) or over a drop (river, roofs, craters)
     lifts   a place that throws you over the slow ground behind it, only while it is on (steam vents, the crane's cars)
     zones   belt, boost, flip, dry, ash, plank and gap
     holes   thin ice that gives way on later laps;  logs  that roll across the way
   Falling costs about a second and a half and never ends a race. No drawing in here: worlddraw.js shows what this file knows. */
import { S } from './state.js';

export const G0 = 1150;
export const WORLDS = [
  { id: 'ice',    name: 'Frozen Lake',    ground: 'ice',    grip: 0.36, off: 0.72, tip: 'Thin ice cracks each lap. A short way opens on lap 2.' },
  { id: 'beach',  name: 'Low Tide Beach', ground: 'beach',  grip: 0.8,  off: 0.9,  tip: 'When the sea goes out, the wet sand is the fast way.' },
  { id: 'junk',   name: 'The Junkyard',   ground: 'junk',   grip: 1,    off: 0.9,  tip: 'Ride the belt side that moves your way. Jump off the cars the crane drops.' },
  { id: 'farm',   name: 'Harvest Farm',   ground: 'farm',   grip: 1,    off: 0.66, tip: 'The tractor cuts a new short way each lap.' },
  { id: 'jungle', name: 'Jungle River',   ground: 'jungle', grip: 0.92, off: 0.8,  tip: 'Jump the river, or take the rope bridge round.' },
  { id: 'lava',   name: 'Smoke Mountain', ground: 'lava',   grip: 0.95, off: 0.85, tip: 'Steam throws you over the ash. Glowing crust is about to break.' },
  { id: 'roofs',  name: 'City Roofs',     ground: 'roofs',  grip: 1.05, off: 1, edge: 24, kick: 1.22, tip: 'Hit the ramps fast. The big gap is the short way.' },
  { id: 'moon',   name: 'The Moon',       ground: 'moon',   grip: 0.8,  off: 0.85, g: G0 / 6, kick: 0.36, crooked: 0.7, push: 1.5, air: 1.7, tip: 'You weigh very little here. Land pointing down the track.' },
  { id: 'ring',   name: 'Ring Station',   ground: 'ring',   grip: 1.1,  off: 1, edge: 26, tip: 'No fence out here. Ride the bright strips.' },
];
export const worldOf = id => WORLDS.find(w => w.id === id) || null;
/* which world a track of the list belongs to: 0 the back field and its friends, 1..9 the far ones */
export const worldNo = ti => ti < 12 ? 0 : Math.floor(ti / 4) - 2;

export const TIDE = 20;                                       // seconds from low tide to low tide
export const tideAt = t => 0.5 - 0.5 * Math.cos((t / TIDE + 0.62) * 6.2832);     // 0 out, 1 in
export const LIFTT = { vent: { per: 5.2, on: 3 }, car: { per: 9, on: 6 } };
export const liftOn = (l, t) => { const k = LIFTT[l.kind], p = (((t + l.ph) % k.per) + k.per) % k.per; return { on: p < k.on, p: p / k.on, wait: p < k.on ? 0 : k.per - p, left: k.on - p }; };
export const CRUST = { per: 15, glow: 7, gone: 10.5 };        // whole, then glowing, then open, then whole again
export const crustAt = (sh, t) => { const p = (((t + sh.ph) % CRUST.per) + CRUST.per) % CRUST.per; return { p, glow: p < CRUST.glow ? 0 : Math.min(1, (p - CRUST.glow) / (CRUST.gone - CRUST.glow)), gone: p >= CRUST.gone }; };
export const CUT = 3.4;                                       // seconds the tractor (or the thaw) needs to open a way

/* a def turned or mirrored: everything that sits on the line moves with it */
export function turnWorld(def, W, mirror, reverse) {
  const s = (mirror ? -1 : 1) * (reverse ? -1 : 1), mx = p => mirror ? [W - p[0], p[1]] : [p[0], p[1]], o = {};
  if (def.shorts) o.shorts = def.shorts.map(h => { let pts = h.pts.map(mx); if (reverse) pts = pts.reverse(); const q = Object.assign({}, h, { pts, a: reverse ? 1 - h.b : h.a, b: reverse ? 1 - h.a : h.b }); if (h.lip != null && reverse) q.lip = 1 - h.lip - h.gap; if (h.holeT != null && reverse) q.holeT = 1 - h.holeT; return q; });
  if (def.jumps) o.jumps = def.jumps.map(j => Object.assign({}, j, { t: reverse ? 1 - j.t - j.len : j.t }));
  if (def.lifts) o.lifts = def.lifts.map(j => Object.assign({}, j, { t: reverse ? 1 - j.t - j.len : j.t, side: j.side * s }));
  if (def.holes) o.holes = def.holes.map(j => Object.assign({}, j, { t: reverse ? 1 - j.t : j.t, side: j.side * s }));
  if (def.logs) o.logs = def.logs.map(j => Object.assign({}, j, { t: reverse ? 1 - j.t : j.t }));
  if (def.zones) o.sides = s;
  if (mirror) o.flipX = !def.flipX;
  return o;
}
/* the zones that come with the parts: a ramp and its drop, the slow ground behind a lift */
export function partZones(def) {
  const z = [];
  for (const j of def.jumps || []) z.push({ a: j.t - 0.004, b: j.t + 0.004, type: 'ramp', part: 1 }, { a: j.t + 0.005, b: j.t + j.len, type: 'gap' });
  for (const l of def.lifts || []) z.push({ a: l.t + 0.012, b: l.t + l.len, type: l.kind === 'vent' ? 'ash' : 'scrap' });
  return z;
}
export function buildWorld(track, line) {
  const def = track.def, w = worldOf(def.world); track.world = w; track.shorts = []; if (!w) return; const N = track.N;
  track.shorts = (def.shorts || []).map((h, k) => {
    const ia = Math.round(h.a * N) % N, ib = Math.round(h.b * N) % N, pts = line([track.pts[ia]].concat(h.pts, [track.pts[ib]])), n = pts.length, nor = [];
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; nor.push([-dy / L, dx / L]); }
    return { k, h, ia, ib, pts, n, nor, w: h.w || (w.edge ? 118 : 84), need: h.need || 0, kind: h.kind, lap: h.lap || 0, ph: h.ph || 0, lip: h.lip != null ? Math.round(h.lip * n) : -1, end: h.lip != null ? Math.round((h.lip + h.gap) * n) : -1, hole: h.holeT != null ? Math.round(h.holeT * n) : -1, holeLap: h.holeLap || 99, v: h.v || 1, openT: null };
  });
  const at = (t, side) => { const i = ((Math.round(t * N) % N) + N) % N, p = track.pts[i], q = track.normals[i], o = side * track.width; return { i, x: p[0] + q[0] * o, y: p[1] + q[1] * o, side }; };
  track.lifts = (def.lifts || []).map(l => Object.assign(at(l.t, l.side), { kind: l.kind, ph: l.ph || 0, len: l.len, r: l.kind === 'vent' ? 27 : 30 }));
  track.holes = (def.holes || []).map(l => Object.assign(at(l.t, l.side), { r: l.r || 25, lap: l.lap }));
  track.logs = (def.logs || []).map(l => Object.assign(at(l.t, 0), { per: l.per, ph: l.ph || 0 }));
}
export const logSide = (l, t) => 0.36 * Math.sin((t / l.per + l.ph) * 6.2832);       // which part of the road the log covers, in road widths

/* is this short way open to ride now?  'open' ride it, 'slow' it will hold you, 'gone' you would fall */
export function shortState(sh, t) {
  if (sh.kind === 'corn' || sh.kind === 'snow') return sh.openT != null && t - sh.openT > CUT * 0.9 ? 'open' : 'slow';
  if (sh.kind === 'tide') return tideAt(t) < 0.5 ? 'open' : 'slow';
  if (sh.kind === 'crust') return crustAt(sh, t).gone ? 'gone' : 'open';
  return 'open';
}
/* called each frame of a race before the bikes move: which lap the leader is on opens the lap ways */
export const news = [];                                       // things to be heard: {n, x, y}
let tideWas = 0;
export function worldTick(dt) {
  const T = S.track, race = S.race; if (!T || !T.world) return; let lap = 1; for (const b of S.bikes) lap = Math.max(lap, b.lap); T.lapNow = Math.min(lap, race.laps);
  for (const sh of T.shorts) if ((sh.kind === 'corn' || sh.kind === 'snow') && sh.openT == null && race.started && lap >= sh.lap) { sh.openT = race.t; const p = sh.pts[sh.n >> 1]; news.push({ n: sh.kind === 'corn' ? 'tractor' : 'crack', x: p[0], y: p[1] }); }
  if (T.world.id === 'beach') { const q = tideAt(race.t) < 0.5 ? 1 : 0; if (q !== tideWas) { tideWas = q; if (race.started) news.push({ n: 'tide', x: 800, y: 450, open: q }); } }
}

/* where a bike is: on the round itself or on a short way (then its place on the round is worked out from how far along it is) */
export function locate(b, near) {
  const T = S.track; near.line = -1; near.hw = T.width / 2; near.t = 0; if (!T.world || !T.shorts.length) return near; const N = T.N; let best = near.dist - near.hw;
  for (const sh of T.shorts) {
    const span = sh.ib - sh.ia, rel = b.idx - sh.ia; if (b.line !== sh.k && (rel < -14 || rel > span + 6)) continue;
    let bd = 1e9, bi = 0; const lo = b.line === sh.k ? Math.max(0, b.si - 14) : 0, hi = b.line === sh.k ? Math.min(sh.n - 1, b.si + 14) : sh.n - 1;
    for (let i = lo; i <= hi; i++) { const p = sh.pts[i], d = (p[0] - b.x) ** 2 + (p[1] - b.y) ** 2; if (d < bd) { bd = d; bi = i; } }
    const d = Math.sqrt(bd), over = d - sh.w / 2; if (over < best - (b.line === sh.k ? -6 : 4) && !(b.line !== sh.k && over > 0)) { best = over; near.line = sh.k; near.dist = d; near.hw = sh.w / 2; near.t = bi / (sh.n - 1); near.si = bi; near.idx = (sh.ia + Math.round(near.t * span)) % N; }
  }
  return near;
}
/* side of the road the bike is on, -0.5..0.5 of its width */
export function sideOf(b, i) { const T = S.track, p = T.pts[i], q = T.normals[i]; return ((b.x - p[0]) * q[0] + (b.y - p[1]) * q[1]) / T.width; }

const SLOW = { dry: 0.7, ash: 0.46, scrap: 0.46, plank: 0.93 };
/* the ground's say in top speed and grip. n: where it is. Returns {top, grip, carry} (carry: units a second along the road, from a belt) */
const out = { top: 1, grip: 1, carry: 0, boost: false, off: false };
export function groundOf(b, near, zone, grip) {
  const T = S.track, w = T.world, t = S.race.t; out.top = 1; out.grip = w.grip; out.carry = 0; out.boost = false; out.off = near.dist > near.hw;
  if (out.off) { out.top = w.off; if (w.id === 'ice') out.grip = 1.6; return out; }        // the snow bank catches you
  if (near.line >= 0) { const sh = T.shorts[near.line], st = shortState(sh, t);
    if (st === 'slow') { out.top = 0.42; out.grip = 0.9; } else if (sh.kind === 'tide') { out.top = 1.14; out.grip = 0.75; } else if (sh.kind === 'snow') { out.top = 1.16; out.grip = 2; } else if (sh.kind === 'corn') out.top = 0.9; else out.top = 1.1; out.top *= sh.v; return out; }
  if (SLOW[zone]) { const m = SLOW[zone]; out.top = m + (1 - m) * Math.min(0.75, grip * 1.1); out.grip *= 0.85; }
  else if (zone === 'belt') out.carry = sideOf(b, near.idx) * T.zoneNow.side > -0.04 ? 150 : -80;
  else if (zone === 'boost') out.boost = Math.abs(sideOf(b, near.idx) - T.zoneNow.side * 0.27) < 0.2;
  else if (zone === 'flip') { out.top = 1.08; out.grip *= 0.7; }
  return out;
}
/* would this bike fall here? returns the place to put it back, or null */
export function dropAt(b, near, zone) {
  const T = S.track, w = T.world, N = T.N, t = S.race.t; if (b.safeT > 0) return null;
  if (near.line >= 0) { const sh = T.shorts[near.line], i = near.si;
    if (sh.lip >= 0 && i > sh.lip + 1 && i < sh.end) return { sh, i: Math.min(sh.n - 1, sh.end + 2), kind: 'gap' };
    if (shortState(sh, t) === 'gone' && i > 5 && i < sh.n - 6) return { sh, i: Math.min(sh.n - 4, i + 6), kind: 'crust', main: true };
    if (sh.hole >= 0 && T.lapNow >= sh.holeLap) { const p = sh.pts[sh.hole], q = sh.nor[sh.hole], o = sh.w * 0.35; if (Math.hypot(b.x - p[0] - q[0] * o, b.y - p[1] - q[1] * o) < 19) return { sh, i: Math.min(sh.n - 1, sh.hole + 5), kind: 'hole' }; }
    return null; }
  if (zone === 'gap' && near.dist < near.hw + 40) { let i = near.idx, g = 0; while (T.zoneAt(T.frac(i)) === 'gap' && g++ < 60) i = (i + 1) % N; return { i: (i + 2) % N, kind: 'gap' }; }
  if (w.edge && near.dist > near.hw + w.edge && zone !== 'flip') return { i: Math.min(N - 1, near.idx + 3), kind: 'edge' };
  for (const h of T.holes) if (T.lapNow >= h.lap && Math.hypot(b.x - h.x, b.y - h.y) < h.r - 5) return { i: (h.i + 5) % N, kind: 'hole' };
  return null;
}
/* a lift under the wheels that is on right now */
export function liftUnder(b) { const T = S.track; for (const l of T.lifts) if (Math.hypot(b.x - l.x, b.y - l.y) < l.r + 8 && liftOn(l, S.race.t).on) return l; return null; }
export function logUnder(b) { const T = S.track; for (const l of T.logs) { const p = T.pts[l.i], q = T.normals[l.i], dx = b.x - p[0], dy = b.y - p[1], lat = dx * q[0] + dy * q[1], al = dx * q[1] - dy * q[0]; if (Math.abs(al) < 15 && Math.abs(lat - logSide(l, S.race.t) * T.width) < T.width * 0.2) return l; } return null; }

/* What a rider who knows the place aims for: {x, y} or null for the plain line. b.use: does this rider use the world's thing this lap */
export function aim(b, look) {
  const T = S.track, N = T.N, t = S.race.t; if (!T.world) return null;
  if (b.line >= 0) { const sh = T.shorts[b.line], j = b.si + look; if (j < sh.n) return sh.pts[j]; return T.pts[(sh.ib + j - sh.n) % N]; }
  if (b.use) for (const sh of T.shorts) { const d = sh.ia - b.idx; if (b.wantS === sh.k && b.wantL !== b.lap) b.wantS = -1; if (d > look || d < (b.wantS === sh.k ? -46 : -7)) continue;
    const eta = Math.max(0, d) * 12 / Math.max(120, b.speed); if (d > -7 || b.wantS !== sh.k) { b.wantS = -1; let ok = 1; for (let q = 0; q <= 4; q++) if (shortState(sh, t + eta + q / 4 * sh.n * 12 / 250) !== 'open') ok = 0; if (!ok) continue; }
    if (sh.lip >= 0 && b.speed + sh.lip * 1.6 < (sh.need || 0) + 12) continue; b.wantS = sh.k; b.wantL = b.lap; return sh.pts[Math.max(0, Math.min(sh.n - 1, look - d))]; }
  let lat = 0; const ahead = i => ((i - b.idx) % N + N) % N, sg = b.use ? 1 : -1, z = T.zoneInfo(T.frac((b.idx + look) % N)) || T.zoneInfo(T.frac(b.idx));
  if (z && z.type === 'belt') lat = z.side * 0.22 * sg; else if (z && z.type === 'boost') lat = z.side * 0.27 * sg;
  for (const l of T.lifts) { const d = ahead(l.i); if (d < look + 12 && d > 0) lat = b.use ? l.side : -Math.sign(l.side || 1) * 0.27; }
  for (const h of T.holes) { const d = ahead(h.i); if (d < look + 8 && T.lapNow >= h.lap) lat = -Math.sign(h.side) * 0.24; }
  for (const l of T.logs) { const d = ahead(l.i); if (d < look + 8) { const s = logSide(l, t + d * 12 / Math.max(120, b.speed)); lat = s > 0 ? -0.3 : 0.3; } }
  if (!lat) return null; const i = (b.idx + look) % N, p = T.pts[i], q = T.normals[i]; return [p[0] + q[0] * lat * T.width, p[1] + q[1] * lat * T.width];
}
