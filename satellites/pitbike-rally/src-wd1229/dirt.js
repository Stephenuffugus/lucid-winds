/* The dug track. A height map is raised from the track's own line (bed, banks, berms, tabletops, whoops, ruts), lit by one
   lamp from the upper left in flat tones with a dot screen at the change, then laid on the screen front over back so a
   bank hides what is behind it. An uneven ink line runs where that happens. Works on any track, turned or mirrored, so the
   daily track gets the same ground. No DOM in here: tools/look_ground.mjs runs the same code. */
export const K = 0.75;                                  // how far one unit of height climbs the screen
export const HT = { bank: 9, berm: 27, table: 46, whoop: 13, rise: 78, flat: 118, fall: 92, stand: 15 };
const LX = -0.66, LY = -0.34, LZ = 0.67, INK = [23, 18, 14];

/* The nine far worlds. void: what lies past the edge of the road (streets, space). lane: how the riding ground is marked.
   crowd: people and bunting. big: one of each near the road. plants: the rest. sea, corn, lakes: the odd grounds. */
const FAR = {
  ice:    { far: 1, crowd: 1, lane: 'ice', flat: 0.35, grass: ['#e9f0f0', '#d3e2e8', '#fbfcf8'], tuft: '#9fb9c4', dirt: '#86bfd4', hi: '#c5e6ec', dust: '#eef6f8', big: ['hut', 'iceblocks', 'holefish', 'hut', 'iceblocks', 'snowman', 'holefish'], plants: ['pine', 'pine', 'iceblocks', 'pine', 'rockgrey'], weather: 'snow', tint: [0.97, 1, 1.03] },
  beach:  { far: 1, crowd: 1, lane: 'sand', flat: 0.6, sea: 1, grass: ['#efd596', '#e6c67f', '#f8e5b0'], tuft: '#a58a46', dirt: '#bd8648', hi: '#dfae6c', dust: '#f0d9a2', big: ['beachhut', 'lighthouse', 'guard', 'castle', 'beachhut', 'parasol', 'rowboat', 'parasol'], plants: ['palm', 'palm', 'parasol', 'castle', 'palm', 'rowboat'], weather: 'clouds', tint: null },
  junk:   { far: 1, crowd: 1, lane: 'dirt', grass: ['#8c7a62', '#7b6b57', '#a08c6e'], tuft: '#4a3f33', dirt: '#5d4636', hi: '#8a6a50', dust: '#a58c74', big: ['harborcrane', 'wreckpile', 'cargobox', 'cargobox', 'harborcrane', 'wreckpile'], plants: ['wreck', 'wreckpile', 'scrapheap', 'drums', 'tyres3', 'scrapheap', 'wreck'], weather: 'dust', tint: [1.02, 0.98, 0.94] },
  farm:   { far: 1, crowd: 1, lane: 'dirt', corn: 1, grass: ['#c79a34', '#b58a2c', '#dcb24a'], tuft: '#7d6a22', dirt: '#7d4f2c', hi: '#ac733f', dust: '#cfa567', big: ['barn', 'scarecrow', 'hayroll', 'pumpkins', 'hayroll', 'scarecrow', 'barn'], plants: ['hayroll', 'pumpkins', 'oak', 'hayroll', 'wheat', 'pumpkins'], weather: 'chaff', tint: null },
  jungle: { far: 1, crowd: 1, lane: 'dirt', river: 1, grass: ['#3f7d44', '#2f6a3d', '#5a9a4c'], tuft: '#1f4a30', dirt: '#74462a', hi: '#a8693b', dust: '#a5835a', big: ['idol', 'logjam', 'idol', 'logjam'], plants: ['palm', 'jungletree', 'fern', 'palm', 'fern', 'jungletree', 'palm', 'fern'], weather: 'mist', tint: [0.94, 1.02, 0.95] },
  lava:   { far: 1, lane: 'dirt', lakes: 1, grass: ['#4a3d3f', '#3c3236', '#5c4b4a'], tuft: '#251d20', dirt: '#6d5450', hi: '#9c7a6c', dust: '#a08a84', big: ['minicone', 'spire', 'minicone', 'spire'], plants: ['spire', 'chartree', 'rockgrey', 'chartree', 'spire'], weather: 'ember', tint: [1.04, 0.96, 0.96] },
  roofs:  { far: 1, lane: 'roof', flat: 0.3, void: 'city', edge: 10, grass: ['#6d6478', '#5c5468', '#80758a'], tuft: '#2e2838', dirt: '#b7a08e', hi: '#e8cfb4', dust: '#d8cbbf', big: ['neonA', 'watertank', 'neonB', 'watertank', 'skip', 'neonA', 'neonB'], plants: ['acbox', 'aerial', 'watertank', 'acbox', 'skip', 'neonB', 'acbox', 'neonA'], weather: 'night', tint: [0.9, 0.88, 1.1] },
  moon:   { far: 1, lane: 'dust', flat: 0.7, void: 'cliff', edge: 74, grass: ['#bdbab6', '#a8a5a5', '#d3cfc8'], tuft: '#6d6a70', dirt: '#66626d', hi: '#97929a', dust: '#d5d2cc', big: ['lander', 'dome', 'dish', 'moonflag', 'dome', 'moonflag'], plants: ['moonrock', 'moonflag', 'moonrock', 'solar'], weather: 'stars', tint: [0.98, 0.98, 1.05] },
  ring:   { far: 1, lane: 'metal', flat: 0.1, void: 'space', edge: 10, grass: ['#8a93a5', '#79839a', '#9aa3b2'], tuft: '#333', dirt: '#7d879c', hi: '#b4bccb', dust: '#cfe6f2', big: ['pod', 'beacon', 'solar', 'dome', 'beacon', 'pod', 'solar'], plants: ['solar', 'beacon', 'pod', 'beacon'], weather: 'stars', tint: null },
};
export const GROUNDS = {
  meadow:  { grass: ['#7d9f45', '#6a8f3c', '#94b254'], tuft: '#4d7030', dirt: '#8a5a32', hi: '#b57a42', plants: ['oak', 'oak', 'bush', 'bush', 'pine'], weather: 'clouds', tint: null },
  desert:  { grass: ['#d9ad62', '#cc9b50', '#e6c27a'], tuft: '#a67a3c', dirt: '#a5673a', hi: '#cf8c50', plants: ['cactus', 'cactus', 'rockred', 'bush'], weather: 'sand', tint: null },
  canyon:  { grass: ['#c27a48', '#b46c3e', '#d38d58'], tuft: '#8d4f2c', dirt: '#8b4f30', hi: '#b96f42', plants: ['butte', 'rockred', 'cactus', 'deadtree', 'rockred'], weather: 'dust', tint: null },
  prairie: { grass: ['#c9ab4e', '#b99a42', '#dcc064'], tuft: '#94782f', dirt: '#80522f', hi: '#ad7340', plants: ['wheat', 'wheat', 'oak', 'bush', 'wheat'], weather: 'chaff', tint: null },
  stadium: { grass: ['#4f7a4c', '#466f45', '#5c8a55'], tuft: '#33563a', dirt: '#7d5236', hi: '#b67f50', plants: ['bush', 'tyrerow', 'bush', 'bale1', 'bush', 'tyres3'], weather: 'flash', tint: [0.86, 0.88, 1.06] },
  swamp:   { grass: ['#667c42', '#586d3b', '#778c4c'], tuft: '#3d4f2b', dirt: '#5e4029', hi: '#8a6340', plants: ['reeds', 'reeds', 'deadtree', 'bush', 'reeds'], weather: 'mist', tint: [0.92, 1.0, 0.96] },
  storm:   { grass: ['#5d7466', '#51685c', '#6d8472'], tuft: '#3a4d45', dirt: '#574030', hi: '#856449', plants: ['deadtree', 'rockgrey', 'reeds', 'pine'], weather: 'rain', tint: [0.86, 0.93, 1.04] },
  ridge:   { grass: ['#dfe5e6', '#c9d4d8', '#f0f2ee'], tuft: '#8fa2a8', dirt: '#77523a', hi: '#a87a55', plants: ['pine', 'pine', 'rockgrey', 'pine'], weather: 'snow', tint: [0.96, 0.99, 1.04] },
};
Object.assign(GROUNDS, FAR);
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export function rngOf(a) { return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const ss = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
function noiseTile(seed, cell) {                        // 256 x 256, wraps, about -1..1
  const r = rngOf(seed), n = 256 / cell | 0, g = new Float32Array(n * n), o = new Float32Array(65536);
  for (let i = 0; i < g.length; i++) g[i] = r() * 2 - 1;
  for (let y = 0; y < 256; y++) { const fy = y / cell, iy = fy | 0, ty = ss(0, 1, fy - iy), a = (iy % n) * n, b = ((iy + 1) % n) * n;
    for (let x = 0; x < 256; x++) { const fx = x / cell, ix = fx | 0, tx = ss(0, 1, fx - ix), i0 = ix % n, i1 = (ix + 1) % n;
      const p = g[a + i0] + (g[a + i1] - g[a + i0]) * tx, q = g[b + i0] + (g[b + i1] - g[b + i0]) * tx; o[y * 256 + x] = p + (q - p) * ty; } }
  return o;
}
let T = null;
function tiles() { return T || (T = { a: noiseTile(11, 64), b: noiseTile(23, 16), c: noiseTile(37, 4), d: noiseTile(51, 8) }); }

/* The track's line in screen units, with length, side, bend and the places of the jumps. */
export function lineOf(track, up) {
  const P = track.pts.map(p => up ? [900 - p[1], p[0]] : [p[0], p[1]]), n = P.length, pts = [], src = [];
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(d / 9));
    for (let j = 0; j < k; j++) { pts.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); src.push(i + j / k); } }
  const m = pts.length, S = new Float32Array(m + 1), tx = new Float32Array(m), ty = new Float32Array(m), kv = new Float32Array(m), X = new Float32Array(m), Y = new Float32Array(m);
  for (let i = 0; i < m; i++) { X[i] = pts[i][0]; Y[i] = pts[i][1]; const b = pts[(i + 1) % m]; S[i + 1] = S[i] + Math.hypot(b[0] - X[i], b[1] - Y[i]); }
  for (let i = 0; i < m; i++) { const a = pts[(i + m - 2) % m], b = pts[(i + 2) % m], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; tx[i] = (b[0] - a[0]) / d; ty[i] = (b[1] - a[1]) / d; }
  const raw = new Float32Array(m);
  for (let i = 0; i < m; i++) { const a = (i + m - 4) % m, b = (i + 4) % m, c = tx[a] * ty[b] - ty[a] * tx[b]; raw[i] = Math.asin(Math.max(-1, Math.min(1, c))) / 72; }
  for (let i = 0; i < m; i++) { let s = 0; for (let j = -5; j <= 5; j++) s += raw[(i + j + m) % m]; kv[i] = s / 11; }
  const L = S[m], sAt = f => { const t = f * n; let lo = 0; while (lo < m - 1 && src[lo + 1] <= t) lo++; return S[lo]; };
  const zones = track.def.zones.map((z, zi) => ({ type: z.type, a: sAt(z.a), b: sAt(Math.min(0.9999, z.b)), shift: !!z.shift, zi }));
  const ramps = zones.filter(z => z.type === 'ramp' && !track.def.zones[z.zi].part).map(z => z.a), kicks = zones.filter(z => z.type === 'ramp' && track.def.zones[z.zi].part).map(z => z.a);
  // a rhythm section: the longest straight with nothing else on it
  const busy = i => { if (Math.abs(kv[i]) > 0.0021) return true; const s = S[i]; if (s < 90 || s > L - 120) return true;
    for (const z of zones) { const lo = z.a - (z.type === 'ramp' ? 110 : 25), hi = (z.type === 'ramp' ? z.a + 260 : z.b + 25); if (s > lo && s < hi) return true; if (s + L < hi || s - L > lo) return true; } return false; };
  let best = 0, bi = 0, run = 0; for (let i = 0; i < m; i++) { if (busy(i)) run = 0; else if (++run > best) { best = run; bi = i; } }
  let wh = null; { const len = S[bi] - S[Math.max(0, bi - best + 1)], cnt = Math.min(7, Math.floor((len - 30) / 40)); if (cnt >= 3) { const mid = S[bi] - len / 2; wh = [mid - cnt * 20, mid + cnt * 20]; } }
  if (track.world) wh = null;
  // the short ways are laid on behind the round: point m is empty, then one run of points for each
  const A = { X: Array.from(X).concat(X[0]), Y: Array.from(Y).concat(Y[0]), S: Array.from(S), tx: Array.from(tx).concat(1), ty: Array.from(ty).concat(0), kv: Array.from(kv).concat(0) }, hv = new Array(m).fill(track.width / 2).concat(-1e4), vd = new Array(m + 1).fill(0), runs = [];
  for (const z of zones) if (z.type === 'gap') for (let i = 0; i < m; i++) if (S[i] >= z.a && S[i] <= z.b) vd[i] = 1;
  for (const sh of track.shorts || []) {
    const Q = sh.pts.map(p => up ? [900 - p[1], p[0]] : p), n0 = A.X.length, s0 = -4000 * (sh.k + 1); let s = s0;
    for (let i = 0; i < Q.length; i++) { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (i) s += Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]);
      A.X.push(Q[i][0]); A.Y.push(Q[i][1]); A.S.push(s); A.tx.push((b[0] - a[0]) / d); A.ty.push((b[1] - a[1]) / d); A.kv.push(0); hv.push(sh.w / 2); vd.push(sh.lip >= 0 && i > sh.lip && i < sh.end ? 1 : 0); }
    runs.push({ sh, a: n0, b: A.X.length, s0, lip: sh.lip >= 0 ? A.S[n0 + sh.lip] : null, end: sh.lip >= 0 ? A.S[n0 + sh.end] : null });
  }
  return Object.assign({ m, L, zones, ramps, kicks, wh, hw: track.width / 2, hv, vd, runs, M: A.X.length }, A);
}
export function tableAt(ds, L) {                         // height of a tabletop, 0..1, ds = length past the lip
  if (ds > L / 2) ds -= L; if (ds < -L / 2) ds += L;
  if (ds < -HT.rise || ds > HT.flat + HT.fall) return 0;
  if (ds < 0) { const t = 1 + ds / HT.rise; return t * t * (1.6 - 0.6 * t); }
  if (ds < HT.flat) return 1 - 0.1 * ds / HT.flat;
  const t = 1 - (ds - HT.flat) / HT.fall; return 0.9 * t * t * (3 - 2 * t);
}

/* Bakes in steps (a generator) so a phone can show the gate board meanwhile.  view: {up, U0, V0, Wu, Hv} in units. */
export function* bakeGround(track, ground, view, ppu, seed) {
  const G = GROUNDS[ground] || GROUNDS.meadow, N = tiles(), ln = lineOf(track, view.up), { X, Y, S, tx, ty, kv, m, L, hw, hv, vd, runs, M } = ln, far = !!G.far, crowdOn = !far || !!G.crowd, W = far ? farGround(G, ln, view, N, track) : null;
  view.ppu0 = ppu; const w = Math.round(view.Wu * ppu), h = Math.round(view.Hv * ppu), U0 = view.U0, V0 = view.V0, inv = 1 / ppu;
  // nearest piece of line on a coarse net
  const CS = 6, cw = Math.ceil(view.Wu / CS) + 2, ch = Math.ceil(view.Hv / CS) + 2, near = new Int32Array(cw * ch), nd = new Float32Array(cw * ch);
  const br = ln.zones.find(z => z.type === 'bridge'), hop = new Uint8Array(m); if (br) for (let i = 0; i < m; i++) hop[i] = S[i] > br.a + 40 && S[i] < br.b - 40 ? 1 : 0;   // under a bridge the ground belongs to the lower lane
  for (let y = 0; y < ch; y++) { const v = V0 + y * CS; for (let x = 0; x < cw; x++) { const u = U0 + x * CS; let bd = 1e9, b = 0;
    for (let i = 0; i < m; i += 2) { if (hop[i]) continue; const dx = u - X[i], dy = v - Y[i], d = dx * dx + dy * dy; if (d < bd) { bd = d; b = i; } } bd = Math.sqrt(bd);
    for (const R of runs) { let d2 = 1e9, b2 = 0; for (let i = R.a; i < R.b; i++) { const dx = u - X[i], dy = v - Y[i], d = dx * dx + dy * dy; if (d < d2) { d2 = d; b2 = i; } } d2 = Math.sqrt(d2) - hv[b2] + hw; if (d2 < bd) { bd = d2; b = b2; } }
    near[y * cw + x] = b; nd[y * cw + x] = bd; } if ((y & 31) === 31) yield 0; }
  const field = (u, v) => { const x = Math.max(0, Math.min(cw - 1, Math.round((u - U0) / CS))), y = Math.max(0, Math.min(ch - 1, Math.round((v - V0) / CS))); return nd[y * cw + x] - hw; };
  // spectator bank along the top edge of the screen
  const standV = view.up ? -8 : 58;
  const H = new Float32Array(w * h), E = new Float32Array(w * h), Sp = new Float32Array(w * h), La = new Float32Array(w * h), Tb = new Uint8Array(w * h);
  const zs = ln.zones.filter(z => (z.type === 'mud' || z.type === 'sand') && !z.shift), na = N.a, nb = N.b, nc = N.c;
  const tab = new Float32Array(M + 1), who = new Float32Array(M + 1), mudT = new Float32Array(M + 1), sandT = new Float32Array(M + 1), Vd = far ? new Uint8Array(w * h) : null;
  for (let i = 0; i < M; i++) { const s = S[i]; let t = 0; if (i > m) { for (const R of runs) if (R.lip != null && i >= R.a && i < R.b) { const d = s - R.lip; if (d > -52 && d <= 6) t = 0.55 * (1 + d / 58) ** 2; } tab[i] = t; continue; }
    for (const r of ln.ramps) t = Math.max(t, tableAt(s - r, L)); for (const r of ln.kicks) { const d = s - r; if (d > -60 && d <= 8) t = Math.max(t, 0.6 * (1 + d / 68) ** 2); } tab[i] = t;
    if (ln.wh && s > ln.wh[0] && s < ln.wh[1]) who[i] = 0.5 - 0.5 * Math.cos((s - ln.wh[0]) / 40 * 2 * Math.PI);
    for (const z of zs) { const f = ss(z.a - 14, z.a + 14, s) * (1 - ss(z.b - 14, z.b + 14, s)); if (z.type === 'mud') mudT[i] = Math.max(mudT[i], f); else sandT[i] = Math.max(sandT[i], f); } }
  for (let y = 0; y < h; y++) {
    const v = V0 + y * inv, cy = Math.min(ch - 1, Math.round((v - V0) / CS)) * cw;
    for (let x = 0; x < w; x++) {
      const u = U0 + x * inv, k = y * w + x, ci = cy + Math.min(cw - 1, Math.round((x * inv) / CS)); let i0 = near[ci], ds, lat, e, gone = 0;
      const nl = na[((v * 0.55) & 255) << 8 | ((u * 0.55) & 255)], nm = nb[((v * 0.9) & 255) << 8 | ((u * 0.9) & 255)], nf = nc[((v * 1.1) & 255) << 8 | ((u * 1.1) & 255)];
      let ht = HT.bank + nl * 5 + nm * 1.6;
      if (nd[ci] < hw + 90) {
        let bd = 1e9, bs = 0, bl = 0, bi = i0;
        const lo = i0 > m ? i0 - 3 : 0, hp = hv[i0]; let rA = 0, rB = 0; if (i0 > m) for (const R of runs) if (i0 >= R.a && i0 < R.b) { rA = R.a; rB = R.b - 2; }
        for (let j = -3; j <= 2; j++) { const i = i0 > m ? Math.max(rA, Math.min(rB, i0 + j)) : (i0 + j + m) % m, i2 = i0 > m ? i + 1 : (i + 1) % m, ex = X[i2] - X[i], ey = Y[i2] - Y[i], l2 = ex * ex + ey * ey || 1; let t = ((u - X[i]) * ex + (v - Y[i]) * ey) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
          const dx = u - X[i] - ex * t, dy = v - Y[i] - ey * t, d = dx * dx + dy * dy; if (d < bd) { bd = d; bs = S[i] + t * Math.sqrt(l2); bi = i; bl = (dx * -ty[i] + dy * tx[i]) >= 0 ? 1 : -1; } }
        const d = Math.sqrt(bd) + hw - hp; lat = (d - hw + hp) * bl * hw / hp; e = d - hw + nm * 3.2 + nf * 1.2; if (vd[bi]) gone = 1;
        const c = kv[bi], amt = Math.min(1, Math.max(0, Math.abs(c) * 280 - 0.2)), outer = c * bl < 0, B = outer ? HT.berm * amt : 0;
        const bank = HT.bank + 5 + B;
        if (e < 0) {
          const q = 1 + e / (hw * (0.3 + 0.32 * (outer ? amt : 0))); ht = q > 0 ? bank * q * q * (outer ? 1 : 0.8) : 0;
          const wob = nl * 9 + 5 * Math.sin(bs * 0.013), r1 = Math.sin((lat + wob) * 0.42 + Math.sin(bs * 0.021) * 1.4), r2 = Math.sin((lat - wob) * 0.23 + 1.7);
          const worn = (G.flat || 1) * Math.max(0.12, 0.62 + nl * 0.75) * (1 - 0.75 * Math.max(tab[bi], who[bi] > 0 ? 0.8 : 0)) * (0.75 + 0.7 * amt); ht += (r1 > 0 ? r1 * 0.8 : r1 * 1.9) * worn + r2 * 0.9 * worn + nf * 0.6 + nm * 0.8;
          const mu = mudT[bi], sa = sandT[bi]; if (mu > 0) ht -= mu * (2.5 + nm * 2.5); if (sa > 0) ht += sa * (2 + 1.5 * Math.sin(bs * 0.42 + nl * 5 + lat * 0.05));
        } else { const o = 1 - ss(0, outer ? 34 + 26 * amt : 26, e); ht = ht + (bank - HT.bank) * o + nf * 1.5 * o; }
        const eS = d - hw + nl * 4, side = 1 - ss(-12, 34, eS); ht += tab[bi] * HT.table * side + who[bi] * HT.whoop * (1 - ss(-12, 14, eS));
        Sp[k] = bs; La[k] = lat; Tb[k] = tab[bi] * 200;
      } else e = 90;
      if (crowdOn && v < standV + 26 && e > 10) { const f = ss(10, 30, e), t = (standV - v + nl * 5) / 30; if (t > 0) { const st = Math.floor(t), fr = t - st; ht += f * Math.min(5, st + ss(0, 0.28, fr)) * HT.stand; } }
      if (W) { const q = W.at(u, v, e, gone, nl, nm, nf, i0, ht); if (q) { ht = q[0]; Vd[k] = q[1]; if (q[1] && e < 12) e = 12; } }
      H[k] = ht; E[k] = e;
    }
    if ((y & 63) === 63) yield 0.45 * y / h;
  }
  // faces across the track (take-offs, landings, whoops): steepness by length, so a jump reads as one lit face and one dark back
  const nS = Math.ceil(L) + 2, SL = new Float32Array(nS), FX = new Float32Array(nS), CR = new Float32Array(nS), up1 = s => { let t = 0; for (const r of ln.ramps) t = Math.max(t, tableAt(s - r, L)); return t * HT.table + (ln.wh && s > ln.wh[0] && s < ln.wh[1] ? (0.5 - 0.5 * Math.cos((s - ln.wh[0]) / 40 * 2 * Math.PI)) * HT.whoop : 0); };
  for (let i = 0, j = 0; i < nS; i++) { while (j < m - 1 && S[j + 1] < i) j++; SL[i] = (up1(i + 2) - up1(i - 2)) / 4; const dt = -(tx[j] * LX + ty[j] * LY) / 0.742; FX[i] = Math.sign(dt || 1) * Math.max(0.62, Math.abs(dt)); }
  for (let i = 1; i < nS - 1; i++) if (SL[i - 1] > 0.05 && SL[i] <= 0.05 || SL[i - 1] > 0 && SL[i] <= 0 && ln.wh && i > ln.wh[0] && i < ln.wh[1]) CR[i] = 1;
  // colour and light
  const col = new Uint32Array(w * h), g0 = hex(G.grass[0]), g1 = hex(G.grass[1]), g2 = hex(G.grass[2]), d0 = hex(G.dirt), d1 = hex(G.hi), wet = [60, 37, 21], straw = [227, 190, 98], tn = G.tint || [1, 1, 1];
  const night = ground === 'stadium', wetAll = ground === 'storm' ? 0.55 : ground === 'swamp' ? 0.35 : 0;
  const lsx = -LX / LZ, stepU = [3, 7, 13, 21, 32, 46], sdx = stepU.map(t => Math.round(LX / 0.742 * t * ppu)), sdy = stepU.map(t => Math.round(LY / 0.742 * t * ppu)), rise = stepU.map(t => t * LZ / 0.742 * 0.82);
  for (let y = 0; y < h; y++) {
    const ya = y > 0 ? -w : 0, yb = y < h - 1 ? w : 0, v = V0 + y * inv;
    for (let x = 0; x < w; x++) {
      const k = y * w + x, u = U0 + x * inv, e = E[k], hh = H[k];
      const gx = (H[k + (x < w - 1 ? 1 : 0)] - H[k - (x > 0 ? 1 : 0)]) * 0.5 * ppu * 1.35, gy = (H[k + yb] - H[k + ya]) * 0.5 * ppu * 1.35;
      let lam = (-gx * LX - gy * LY + LZ) / Math.sqrt(gx * gx + gy * gy + 1), sh = 0;
      for (let j = 0; j < 6; j++) { const sx = x + sdx[j], sy = y + sdy[j]; if (sx < 0 || sy < 0 || sx >= w) break; const dh = H[sy * w + sx] - hh - rise[j]; if (dh > sh) sh = dh; }
      const nm = nb[((v * 0.7 + 40) & 255) << 8 | ((u * 0.7) & 255)], nl = na[((v * 0.4 + 90) & 255) << 8 | ((u * 0.4) & 255)], nf = nc[((v * 1.3) & 255) << 8 | ((u * 1.3) & 255)], nd2 = N.d[((v * 1.05) & 255) << 8 | ((u * 1.05) & 255)];
      let r, g, b, gloss = 0, lip = 0;
      if (W && Vd[k]) { col[k] = W.paint(Vd[k], u, v, x, y, nl, nm, nf, e, sh, lam); continue; }
      if (e < 0 || (e < 16 && nm * 9 + nf * 5 > e - 1)) {       // dirt, with loose dirt thrown over the edge
        const s = Sp[k], lat = La[k], line = Math.exp(-lat * lat / (hw * hw * 0.16)); let t = 0.42 + nl * 0.34 + nd2 * 0.16 - line * 0.34; t = t < 0 ? 0 : t > 1 ? 1 : t; t = Math.round(t * 5) / 5;
        r = d0[0] + (d1[0] - d0[0]) * t; g = d0[1] + (d1[1] - d0[1]) * t; b = d0[2] + (d1[2] - d0[2]) * t;
        if (nf > 0.62) { r *= 0.74; g *= 0.74; b *= 0.74; } else if (nf < -0.7) { r = r * 1.13 + 6; g = g * 1.12 + 5; b = b * 1.1 + 4; }
        if (Tb[k] > 60 && e < -5) for (const q of ln.ramps) { let ds = s - q; if (ds > L / 2) ds -= L; if (ds < -L / 2) ds += L; if (ds > -11 && ds < 2) { const red = ((Math.floor((lat + hw) / 15)) & 1) === 0, edge = ds > 0 || ds < -9; r = edge ? 23 : red ? 216 : 239; g = edge ? 18 : red ? 57 : 227; b = edge ? 14 : red ? 43 : 198; lip = 1; }
          else if (ds > -66 && ds < -18) { const ar = ds + 62 - Math.abs(((lat + hw * 2) % 40) - 20) * 1.1; if (ar > 0 && ar < 13 && Math.abs(lat) < hw - 14 && nf < 0.72) { r = 239; g = 227; b = 198; } } }
        if (W) { const q = W.lane(s, lat, e, r, g, b, nl, nm, nf, u, v, Tb[k]); r = q[0]; g = q[1]; b = q[2]; gloss = q[3]; lip = q[4]; }
        let mu = 0, sa = 0; for (const z of zs) { const q = Math.min(s - z.a, z.b - s) + nm * 13 + nl * 6; if (q > 0 && e < -3) { if (z.type === 'mud') mu = 1; else sa = 1; } }
        if (!mu && wetAll && nl + nm * 0.5 > 0.62 - wetAll && e < -6) mu = 0.8;
        if (mu) { r += (wet[0] - r) * 0.86 * mu; g += (wet[1] - g) * 0.86 * mu; b += (wet[2] - b) * 0.86 * mu; gloss = mu; }
        if (sa) { r += (straw[0] - r) * 0.8; g += (straw[1] - g) * 0.8; b += (straw[2] - b) * 0.8; }
      } else {
        const t = nl + nm * 0.45, q = t > 0.34 ? g2 : t < -0.3 ? g1 : g0; r = q[0]; g = q[1]; b = q[2];
        if (nf > 0.6) { r *= 0.84; g *= 0.86; b *= 0.82; } else if (nf < -0.72) { r = r * 1.08 + 6; g = g * 1.08 + 6; b *= 1.04; }
        if (e < (30 + nm * 9 + nl * 6) * Math.min(1, Tb[k] / 130) && Tb[k] > 14) { const t = 0.35 + nl * 0.3; r = d0[0] + (d1[0] - d0[0]) * t; g = d0[1] + (d1[1] - d0[1]) * t; b = d0[2] + (d1[2] - d0[2]) * t; }
        if (e < 30 && nm * 0.6 + nl * 0.3 > e / 30 - 0.35) { r += (d1[0] - r) * 0.45; g += (d1[1] - g) * 0.45; b += (d1[2] - b) * 0.45; }
        if (W && G.sea) { const q = W.sand(u, v, r, g, b, nm, nf); r = q[0]; g = q[1]; b = q[2]; gloss = q[3]; }
        if (crowdOn && v < standV + 20 && H[k] > HT.bank + 8) { r += (d0[0] - r) * 0.3; g += (d0[1] - g) * 0.3; b += (d0[2] - b) * 0.3; }
      }
      lam += nm * 0.035; const dot = ((x * 0.7071 + y * 0.7071) / (2.6 * ppu) + 1e4) % 1 - 0.5, dot2 = ((x * 0.7071 - y * 0.7071) / (2.6 * ppu) + 1e4) % 1 - 0.5, scr = dot * dot + dot2 * dot2 < 0.09;
      let q = lam > 0.83 ? 1.2 : lam > 0.52 ? 1 : lam > 0.44 ? (scr ? 0.72 : 1) : lam > 0.26 ? 0.72 : lam > 0.18 ? (scr ? 0.5 : 0.72) : 0.5;
      if (e < 10) { const si = Math.max(0, Math.min(nS - 1, Math.round(Sp[k] + nm * 2.2))), f = SL[si] * FX[si], fa = f + nf * 0.05;
        if (Math.abs(SL[si]) > 0.09) { q = fa > 0.24 ? 1.3 : fa > 0.1 ? (scr ? 1.3 : 1.04) : fa < -0.24 ? 0.52 : fa < -0.1 ? (scr ? 0.5 : 0.74) : 0.92; gloss *= 0.5; }
        if (!lip && e < -2 && CR[Math.max(0, Math.min(nS - 1, Math.round(Sp[k] + nm * 1.2)))]) { r = 236; g = 196; b = 132; q = 1; } }
      if (lip) q = Math.max(q, 0.86);
      if (sh > 1.2 && !lip) q = Math.min(q, 0.6); else if (sh > 0.2 && scr) q = Math.min(q, 0.66);
      if (q > 1) { r = r * q + 8; g = g * q + 6; b *= 1.12; } else if (q < 1) { r *= q; g *= q * 0.98; b *= q * 1.07; }
      if (gloss && gloss < 2 && q >= 0.72 && lam > 0.62 && lam < 0.72 && nl + nd2 * 0.7 > 0.28) { r = 169 * 0.8; g = 207 * 0.78; b = 218 * 0.8; }   // sky lying in the wet
      // ink: the edge of the dig, and strokes down the steep faces
      const st = Sp[k]; if (e > -1.6 - nm * 1.5 && e < 1.2 + nl * 1.4 && nl + nm > -0.75) { r = r * 0.25 + 17; g = g * 0.25 + 14; b = b * 0.25 + 11; }
      else if (gy > 0.42 + nm * 0.12 && e < 40 && ((st + nm * 7) % 15 + 15) % 15 < 1.5 + nl) { r *= 0.42; g *= 0.4; b *= 0.4; }
      r *= tn[0]; g *= tn[1]; b *= tn[2];
      col[k] = 0xff000000 | (b > 255 ? 255 : b) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r);
    }
    if ((y & 63) === 63) yield 0.45 + 0.45 * y / h;
  }
  // lay it on the screen, far to near
  const out = new Uint32Array(w * h), kp = K * ppu, ink = 0xff000000 | INK[2] << 16 | INK[1] << 8 | INK[0];
  for (let x = 0; x < w; x++) {
    let prev = -1e9; const wk = 1.9 * ppu * (1 + 0.6 * nb[(x * 3) & 255]);
    for (let y = 0; y < h; y++) {
      const k = y * w + x, ys = y - H[k] * kp, yn = y < h - 1 ? y + 1 - H[k + w] * kp : h + 60; let a = Math.ceil(ys), b = Math.ceil(yn); if (b <= a) b = a + (y === h - 1 ? 60 : 0);
      if (y === 0 && a > 0) a = 0;
      if (ys < prev - 5 * ppu) { const t = Math.max(1, Math.round(wk)); for (let j = a - t; j < a; j++) if (j >= 0 && j < h) out[j * w + x] = ink; }
      const c = col[k];
      if (W && y < h - 1 && H[k] - H[k + w] > 9) { const t = a + Math.max(1, ppu * 2.4 | 0), kd = Vd[k] || 1; for (let j = a < 0 ? 0 : a; j < b && j < h; j++) out[j * w + x] = j < t ? ink : W.wall(x, j - a, kd, Vd[k + w]); prev = Math.max(ys, prev - 0.75); continue; }
      for (let j = a < 0 ? 0 : a; j < b && j < h; j++) out[j * w + x] = c; prev = Math.max(ys, prev - 0.75);
    }
  }
  for (let k = 0; k < out.length; k++) if (!out[k]) out[k] = k >= w ? out[k - w] : col[k];
  // heights the bikes ride on, on a 4 unit net, ruts smoothed out
  const HS = 4, hwid = Math.ceil(view.Wu / HS) + 1, hh2 = Math.ceil(view.Hv / HS) + 1, hg = new Float32Array(hwid * hh2);
  for (let y = 0; y < hh2; y++) for (let x = 0; x < hwid; x++) { let s = 0; for (let j = 0; j < 4; j++) { const px = Math.min(w - 1, Math.round((x * HS + (j & 1) * 3) * ppu)), py = Math.min(h - 1, Math.round((y * HS + (j >> 1) * 3) * ppu)); s += H[py * w + px]; } hg[y * hwid + x] = s / 4; }
  const hr = hg; let hs = hg; if (W) { hs = hg.map(q => q < 0 ? Math.max(q, -4) : G.corn ? Math.min(q, 16) : q); }
  const reader = hg => (u, v) => { let x = (u - U0) / HS, y = (v - V0) / HS; x = x < 0 ? 0 : x > hwid - 1.01 ? hwid - 1.01 : x; y = y < 0 ? 0 : y > hh2 - 1.01 ? hh2 - 1.01 : y; const i = x | 0, j = y | 0, fx = x - i, fy = y - j, k = j * hwid + i;
    return (hg[k] * (1 - fx) + hg[k + 1] * fx) * (1 - fy) + (hg[k + hwid] * (1 - fx) + hg[k + hwid + 1] * fx) * fy; }, heightAt = reader(hs), rawAt = W ? reader(hr) : heightAt;
  return { w, h, ppu, pixels: out, heightAt, field, line: ln, ground, G, view, standV, seed, rawAt, wet: W && G.sea ? W.wet(w, h, ppu, field) : null, dress: dress(ln, field, rawAt, G, ground, view, standV, seed, W) };
}

/* Where every solid thing stands. Returns fixed things (drawn into the ground), the crowd (drawn live) and rope lines. */
function dress(ln, field, heightAt, G, ground, view, standV, seed, W) {
  const r = rngOf(seed * 977 + 5), fixed = [], crowd = [], ropes = [], took = [], { X, Y, S, tx, ty, kv, m, hw } = ln;
  const x0 = view.U0, x1 = x0 + view.Wu, y0 = view.V0, y1 = y0 + view.Hv;
  const free = (u, v, rad, gap) => { if (u < x0 + rad * 0.4 || u > x1 - rad * 0.4 || v < y0 + rad * 0.5 || v > y1 - 4) return false; if (field(u, v) < gap + rad) return false; if ((!W || G.crowd) && v < standV + 14 + rad) return false; if (W && !W.okAt(u, v, rad)) return false;
    for (const t of took) if (Math.hypot(u - t[0], (v - t[1])) < rad + t[2]) return false; return true; };
  const put = (n, u, v, rad) => { fixed.push([n, u, v]); if (rad) took.push([u, v, rad]); };
  const spot = (rad, gap, score, tries) => { let b = null, bs = -1e9; for (let i = 0; i < (tries || 500); i++) { const u = x0 + r() * view.Wu, v = y0 + r() * view.Hv; if (!free(u, v, rad, gap)) continue; const s = score(u, v); if (s > bs) { bs = s; b = [u, v]; } } return b; };
  const cu = (x0 + x1) / 2, cv = (y0 + y1) / 2;
  const tufts = [], grass = () => { for (let i = 0; i < 900; i++) { const u = x0 + r() * view.Wu, v = y0 + r() * view.Hv; if (field(u, v) > 18 && (!W || W.okAt(u, v, 0))) tufts.push([u, v, r()]); } };
  if (W) for (const n of G.big) { const big = { lighthouse: 40, barn: 52, harborcrane: 48, wreckpile: 44, lander: 46 }[n] || 34, p = spot(big, G.void === 'space' ? 26 : 13, (u, v) => { let q = -Math.abs(field(u, v) - big - 26); for (const t of took) q -= 30000 / (120 + Math.hypot(u - t[0], v - t[1])); return q - (v > y1 - 130 || v < y0 + 90 ? 160 : 0) + r() * 30; }, 260); if (p) put(n, p[0], p[1], big); }
  if (W && !G.crowd) { for (let i = 0, c = 0; i < 1500 && c < (G.void === 'space' ? 9 : 52); i++) { const u = x0 + r() * view.Wu, v = y0 + r() * view.Hv, n = G.plants[Math.floor(r() * G.plants.length)], b = n === 'solar' ? 60 : 24; if (!free(u, v, b, 14)) continue; put(n, u, v, b * (0.8 + r() * 0.5)); c++; } grass(); if (G.void === 'space') tufts.length = 0; fixed.sort((a, b) => a[2] - b[2]); return { fixed, crowd, ropes, tufts }; }
  const tw = spot(42, 26, (u, v) => -Math.hypot(u - X[0], v - Y[0]) - (v > y1 - 200 ? 400 : 0), 900); if (tw) put('tower', tw[0], tw[1], 46);
  const pit = spot(66, 22, (u, v) => -Math.hypot(u - cu, v - cv) * 0.5 - (v > y1 - 190 ? 300 : 0), 900);
  if (pit) { put('tent', pit[0] - 26, pit[1] - 10); put('van', pit[0] + 42, pit[1] + 24); put('tyres2', pit[0] - 40, pit[1] + 38); put('bale0', pit[0] + 2, pit[1] + 48); put('fan2a', pit[0] - 8, pit[1] + 30); took.push([pit[0], pit[1], 78]); }
  // bales and tyres round the outside of the bends, a stack on each apex
  let last = -99; for (let i = 0; i < m; i++) { const a = Math.abs(kv[i]); if (a < 0.0032 || S[i] - last < 46) continue; const sg = kv[i] > 0 ? -1 : 1, d = hw + 47, u = X[i] + -ty[i] * d * sg, v = Y[i] + tx[i] * d * sg;
    if (field(u, v) < 36 || (W && !W.okAt(u, v, 0)) || u < x0 + 8 || u > x1 - 8 || v < y0 + 20 || v > y1 - 4 || v < standV + 12) continue; let hit = false; for (const t of took) if (Math.hypot(u - t[0], v - t[1]) < t[2] + 6) hit = true; if (hit) continue;
    last = S[i]; const q = Math.floor(S[i] / 46) % 4; const flat = Math.abs(tx[i]) > 0.8, steep = Math.abs(tx[i]) < 0.4; put(q === 3 ? 'tyres3' : flat ? 'bale0' : steep ? 'bale2' : 'bale1', u, v, 20);
    if (q === 1 && a > 0.005) { const d2 = -(hw + 17), u2 = X[i] - ty[i] * d2 * sg, v2 = Y[i] + tx[i] * d2 * sg; if (field(u2, v2) > 12 && field(u2, v2) < 24) put('tyres3', u2, v2, 14); } }
  // rope with bunting along the straights
  for (const sg of [1, -1]) { let prev = null, l0 = -99; for (let i = 0; i < m; i++) { const u = X[i] - ty[i] * (hw + 34) * sg, v = Y[i] + tx[i] * (hw + 34) * sg; if (S[i] - l0 < 74) continue; l0 = S[i]; const s = S[i];
      const ok = Math.abs(kv[i]) < 0.0032 && field(u, v) > 27 && (!W || W.okAt(u, v, 0)) && u > x0 + 6 && u < x1 - 6 && v > standV + 16 && v < y1 - 6 && !took.some(t => Math.hypot(u - t[0], v - t[1]) < t[2] + 4) && !(Math.hypot(u - X[0], v - Y[0]) < 60);
      if (!ok) { prev = null; continue; } put('post', u, v, 5); if (prev) ropes.push([prev[0], prev[1], u, v]); prev = [u, v]; } }
  // the bank of people along the top
  for (let row = 0; row < 5; row++) { const v = standV - 14 - row * 30; if (v < y0 - 10) break; for (let u = x0 + 8 + (row % 2) * 10; u < x1; u += 19 + r() * 9) { if (field(u, v) < 30 || r() < 0.1) continue; crowd.push([Math.floor(r() * 8), u, v + r() * 6, r()]); } }
  // pens of people beside the track, more of them where it is widest
  for (let c = 0; c < 7; c++) { const p = spot(52, 14, (u, v) => { let q = -Math.abs(field(u, v) - 70) * 1.2; for (const o of crowd.pens || []) q -= 60000 / (200 + Math.hypot(u - o[0], v - o[1])); return q - (v > y1 - 170 ? 200 : 0) + r() * 30; }, 500); if (!p) break; (crowd.pens = crowd.pens || []).push(p); took.push([p[0], p[1], 62]);
    const nn = 5; for (let row = 0; row < 3; row++) for (let j = 0; j < nn; j++) { if (r() < 0.12) continue; crowd.push([Math.floor(r() * 8), p[0] + (j - nn / 2 + 0.5) * 20 + (row % 2) * 9 + r() * 5, p[1] - 18 + row * 17 + r() * 4, r()]); }
    put('post', p[0] - 58, p[1] + 34); put('post', p[0] + 58, p[1] + 34); put('post', p[0], p[1] + 36); ropes.push([p[0] - 58, p[1] + 34, p[0], p[1] + 36], [p[0], p[1] + 36, p[0] + 58, p[1] + 34]); }
  crowd.sort((a, b) => a[2] - b[2]);
  if (ground === 'stadium') for (let i = 0; i < 9; i++) { const p = spot(34, 20, (u, v) => -Math.abs(field(u, v) - 66) * 2 + Math.min(420, ...fixed.filter(q => q[0] === 'flood').map(q => Math.hypot(q[1] - u, q[2] - v))), 260); if (p) put('flood', p[0], p[1], 34); }
  for (const n of ['balestack', 'sign', 'tyrerow', 'balestack']) { const p = spot(40, 12, (u, v) => -Math.abs(field(u, v) - 50) + r() * 80, 200); if (p) put(n, p[0], p[1], 44); }
  if (ground === 'ridge') { const p = spot(24, 12, () => r(), 100); if (p) put('snowman', p[0], p[1], 24); }
  for (let i = 0, c = 0; i < 1500 && c < (ground === 'meadow' ? 46 : 60); i++) { const u = x0 + r() * view.Wu, v = y0 + r() * view.Hv, n = G.plants[Math.floor(r() * G.plants.length)], big = n === 'butte' ? 50 : n === 'oak' || n === 'pine' || n === 'flood' || n === 'tyrerow' ? 30 : 18; if (!free(u, v, big, n === 'butte' ? 40 : 20)) continue;
    put(n, u, v, big * (0.75 + r() * 0.5)); c++; for (let j = 0; j < 2; j++) { const a = r() * 6.28, d = big * (1.1 + r()), u2 = u + Math.cos(a) * d, v2 = v + Math.sin(a) * d * 0.8, n2 = G.plants[Math.floor(r() * G.plants.length)]; if (n !== 'flood' && n2 !== 'butte' && n2 !== 'flood' && free(u2, v2, 14, 22)) { put(n2, u2, v2, 15); } } }
  grass();
  fixed.sort((a, b) => a[2] - b[2]); return { fixed, crowd, ropes, tufts };
}

/* What is odd about the ground of a far world: what lies past the road, the marks on the road, the walls, the wet sand. */
function farGround(G, ln, view, N, track) {
  const pack = (r, g, b, a) => ((a == null ? 255 : a) << 24 | (b > 255 ? 255 : b < 0 ? 0 : b) << 16 | (g > 255 ? 255 : g < 0 ? 0 : g) << 8 | (r > 255 ? 255 : r < 0 ? 0 : r)) >>> 0;
  const hash = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const hw = ln.hw, up = view.up, wy = (u, v) => up ? 900 - u : v, id = track.def.world, { X, Y, S, tx, ty } = ln, hole = 0x00010101;
  // middle and heading of each gap in a short way
  const gaps = ln.runs.filter(R => R.lip != null).map(R => { let i = R.a; while (i < R.b - 1 && S[i] < (R.lip + R.end) / 2) i++; return { u: X[i], v: Y[i], tx: tx[i], ty: ty[i], r: (R.end - R.lip) / 2 }; });
  const low = id === 'beach' && ln.runs.length && ln.runs[0].sh.pts.reduce((a, p) => a + p[1], 0) / ln.runs[0].sh.pts.length < 450, seaIn = (u, v) => low ? 190 - wy(u, v) : wy(u, v) - 640;
  const zoneN = new Uint8Array(Math.ceil(ln.L) + 2); ln.zones.forEach((z, i) => { if (/dry|ash|scrap|belt|plank|boost|flip/.test(z.type)) for (let q = Math.max(0, z.a | 0); q < z.b && q < zoneN.length; q++) zoneN[q] = i + 1; });
  const side = i => track.def.zones[ln.zones[i].zi].side || 1;
  const BW = 124, BH = 112, block = (u, v) => { const a = Math.floor((u + 4000) / BW), b = Math.floor((v + 4000) / BH), fu = u + 4000 - a * BW, fv = v + 4000 - b * BH; return { a, b, fu, fv, st: fu < 27 || fv < 27, h: hash(a, b) }; };
  const lake = (u, v) => N.a[((v * 0.5 + 60) & 255) << 8 | ((u * 0.5 + 31) & 255)];
  const cornAt = (u, v) => N.a[((v * 0.42 + 17) & 255) << 8 | ((u * 0.42 + 77) & 255)] > -0.12 && v > (up ? 60 : 110) && v < (up ? 1555 : 862);
  // the moon ends only where the open sky reaches in from outside: a narrow slit or a pocket between two roads stays ground
  const CS = 24, CO = 480, CW = Math.ceil((view.Wu || 1600) / CS) + 60, CH = Math.ceil((view.Hv || 1600) / CS) + 60; let sky = null;
  const openSky = (u, v) => {
    if (!sky) { sky = new Uint8Array(CW * CH); const wide = (G.edge + hw - 62 + 104) ** 2, st = []; const far = k => { const cu = (k % CW + 0.5) * CS - CO, cv = ((k / CW | 0) + 0.5) * CS - CO; for (let i = 0; i < ln.M; i += 4) if ((cu - X[i]) ** 2 + (cv - Y[i]) ** 2 < wide) return false; return true; };
      for (let x = 0; x < CW; x++) st.push(x, (CH - 1) * CW + x); for (let y = 0; y < CH; y++) st.push(y * CW, y * CW + CW - 1);
      while (st.length) { const k = st.pop(); if (sky[k]) continue; if (!far(k)) { sky[k] = 2; continue; } sky[k] = 1; const x = k % CW, y = k / CW | 0; if (x) st.push(k - 1); if (x < CW - 1) st.push(k + 1); if (y) st.push(k - CW); if (y < CH - 1) st.push(k + CW); }
    }
    const x = (u + CO) / CS | 0, y = (v + CO) / CS | 0; if (x < 2 || y < 2 || x > CW - 3 || y > CH - 3) return true;
    for (let b = -2; b < 3; b++) for (let a = -2; a < 3; a++) if (sky[(y + b) * CW + x + a] === 1) return true; return false; };
  return {
    // height and kind of the ground at a place, or null for plain ground.  kinds: 1 roof top, 2 street, 3 space, 4 river, 5 lava, 6 corn, 7 crater
    at(u, v, e, gone, nl, nm, nf, i0, ht) {
      if (G.void === 'city') { if (e < G.edge && !gone) return null; const b = block(u, v); return b.st ? [-118, 2] : [-30 - b.h * 42 + (b.fu < 31 || b.fv < 31 || b.fu > BW - 4 || b.fv > BH - 4 ? 5 : 0), 1]; }
      if (G.void === 'space') return e < G.edge && !gone ? null : [-34, 3];
      if (id === 'moon') { if (gone && e < 20) return [-46, 7]; for (const g of gaps) { const d = Math.hypot(u - g.u, (v - g.v)) + nm * 7; if (d < g.r && (e > 8 || gone)) return [-46, 7]; if (e > 4 && d < g.r + 26) return [ht + 9 * (1 - (d - g.r) / 26), 0]; } if (e > G.edge + nl * 26 + nm * 3 && openSky(u, v)) return [-70, 3];
        if (e > 26) { const q = N.b[((v * 0.34) & 255) << 8 | ((u * 0.34) & 255)]; if (q > 0.46) return [ht - (q - 0.46) * 60, 0]; if (q > 0.34) return [ht + (q - 0.34) * 40, 0]; } return null; }
      if (G.river) { for (const g of gaps) { const du = u - g.u, dv = v - g.v, al = du * g.tx + dv * g.ty, pe = du * -g.ty + dv * g.tx, wob = 26 * Math.sin(pe * 0.011) * Math.min(1, Math.abs(pe) / 160); if (Math.abs(al + wob) < g.r + nm * 5 - 3 && (e > 6 || gone)) return [-24, 4]; } return gone ? [-24, 4] : null; }
      if (gone) return [-60, 7];
      if (G.lakes && e > 34) { const q = lake(u, v) + nm * 0.12; if (q > 0.36) return [-5, 5]; if (q > 0.29) return [ht + 5, 0]; return null; }
      if (G.corn && e > 17 + nm * 3 && cornAt(u, v)) return [HT.bank + 25 + nm * 3 + nf * 3, 6];
      return null;
    },
    okAt(u, v, rad) { if (G.void === 'city') { const b = block(u, v), q = Math.min(26, rad * 0.5); return !b.st && b.fu > 27 + q && b.fv > 30 + q && b.fu < BW - q; } if (G.corn) return !cornAt(u, v) || rad > 60; if (G.lakes) return lake(u, v) < 0.2;
      if (id === 'moon' || G.river) { for (const g of gaps) { const du = u - g.u, dv = v - g.v; if (id === 'moon' ? Math.hypot(du, dv) < g.r + 30 : Math.abs(du * g.tx + dv * g.ty) < g.r + 44) return false; } } if (id === 'moon') { let d = 1e9; for (let i = 0; i < ln.M; i += 4) if (i !== ln.m) d = Math.min(d, (u - X[i]) ** 2 + (v - Y[i]) ** 2); return Math.sqrt(d) < G.edge + hw - 62; }
      if (G.sea) return seaIn(u, v) < 2; return true; },
    paint(kind, u, v, x, y, nl, nm, nf, e, sh, lam) {
      let r, g, b;
      if (kind === 3) return hole;
      if (kind === 1) { const q = block(u, v), c = [[96, 92, 134], [106, 92, 124], [88, 98, 136], [102, 104, 138]][(q.h * 97 | 0) % 4], ed = q.fu < 31 || q.fv < 31 || q.fu > BW - 4 || q.fv > BH - 4; let f = ed ? 1.22 : 0.92 + nl * 0.1 + (nf > 0.6 ? -0.16 : 0); if (!ed && (q.fu < 34 || q.fv < 34)) f = 0.45; if (sh > 1) f *= 0.7; r = c[0] * f; g = c[1] * f; b = c[2] * f; }
      else if (kind === 2) { const q = block(u, v), mid = q.fu < 27 ? q.fu - 13 : q.fv - 13, run = q.fu < 27 ? v : u; r = 34; g = 29; b = 50; if (nm > 0.3) { r = 42; g = 36; b = 60; } if (Math.abs(mid) < 1.2 && (run / 9 & 1)) { r = 150; g = 130; b = 90; } const car = hash(run / 17 | 0, q.a * 31 + q.b + (mid > 0 ? 7 : 3)); if (car > 0.86 && Math.abs(Math.abs(mid) - 6.5) < 3.2) { const l = ((run % 17) + 17) % 17; if (l < 13) { const w = mid > 0; r = l < 4 ? 255 : 90; g = l < 4 ? (w ? 226 : 70) : 40; b = l < 4 ? (w ? 150 : 50) : 60; } } }
      else if (kind === 4) { const q = Math.sin((u + v) * 0.05 + nl * 4) + nm; r = 58; g = 128; b = 132; if (q > 0.9) { r = 92; g = 168; b = 160; } else if (q < -0.9) { r = 40; g = 98; b = 112; } if (nf > 0.62 && nm > 0.1) { r = 226; g = 238; b = 220; } if (sh > 4) { r *= 0.62; g *= 0.66; b *= 0.72; } }
      else if (kind === 5) { const q = Math.abs(nm + nl * 0.5); if (q < 0.07) { r = 255; g = 232; b = 120; } else if (q < 0.2) { r = 246; g = 160; b = 40; } else { r = 214; g = 74; b = 30; } if (nf > 0.6) { r *= 0.5; g *= 0.4; b *= 0.5; } if (sh > 2) { r *= 0.7; g *= 0.6; } }
      else if (kind === 6) { const t = nf + nm * 0.6; r = 206; g = 160; b = 52; if (t > 0.45) { r = 244; g = 208; b = 98; } else if (t < -0.35) { r = 116; g = 122; b = 42; } if (N.c[((v * 0.8) & 255) << 8 | ((u * 1.7) & 255)] > 0.52) { r *= 0.42; g *= 0.42; b *= 0.4; } if (((up ? u : v) / 13 | 0) & 1) { r *= 0.9; g *= 0.92; b *= 0.9; } }
      else { r = 64 + nl * 14; g = 62 + nl * 14; b = 72 + nl * 14; if (nf > 0.55) { r *= 0.6; g *= 0.6; b *= 0.65; } if (sh > 6) { r *= 0.5; g *= 0.5; b *= 0.6; } if (id !== 'moon') { r = 30; g = 24; b = 30; } }
      return pack(r, g, b);
    },
    wall(x, d, kind, below) {
      const X1 = x / view.ppu0, D = d / view.ppu0; let r, g, b;
      if (G.void === 'city') { const c = hash(X1 / 124 | 0, kind) * 3 | 0, base = [[70, 54, 82], [82, 52, 58], [56, 58, 88]][c]; r = base[0]; g = base[1]; b = base[2]; const wx = X1 % 15, wd = D % 17; if (wx > 4 && wx < 11.5 && wd > 6 && wd < 14) { const lit = hash(X1 / 15 | 0, D / 17 | 0) > 0.8; if (lit) { r = 250; g = 206; b = 104; } else { r = 32; g = 30; b = 52; } } if (D > 66) { r *= 0.7; g *= 0.7; b *= 0.75; } }
      else if (G.void === 'space') { r = 92; g = 100; b = 122; if (D < 7) { r = 196; g = 204; b = 214; } else if (X1 % 26 < 1.8) { r = 34; g = 32; b = 42; } else if (D > 13 && D < 19 && X1 % 26 > 8 && X1 % 26 < 19) { r = 246; g = 201; b = 40; } if (D > 24) { r *= 0.6; g *= 0.6; b *= 0.68; } }
      else if (id === 'moon') { const n = N.b[(x * 0.8 & 255) | ((d * 0.3 & 255) << 8)]; r = 104; g = 102; b = 112; if (n > 0.1) { r = 78; g = 76; b = 88; } if (n > 0.52) { r = g = 28; b = 34; } if (D > 34) { r *= 0.7; g *= 0.7; b *= 0.76; } }
      else if (kind === 6) { const n = X1 % 6.4; r = 170; g = 138; b = 44; if (n < 1.5) { r = 44; g = 40; b = 18; } else if (n < 3) { r = 224; g = 190; b = 84; } if (D > 13) { r *= 0.62; g *= 0.62; b *= 0.6; } }
      else { const n = X1 % 9; r = 96; g = 62; b = 40; if (n < 1.3) { r = 40; g = 26; b = 20; } if (D > 14) { r *= 0.75; g *= 0.75; b *= 0.8; } }
      return pack(r, g, b);
    },
    // marks on the riding ground.  returns r, g, b, gloss (2 = no sky in it), lip
    lane(s, lat, e, r, g, b, nl, nm, nf, u, v, tb) {
      let gl = 0, lip = 0; const L = G.lane, m = (a, k) => ((a % k) + k) % k;
      if (L === 'ice') { gl = 0; const c = Math.abs(N.b[((v * 0.31) & 255) << 8 | ((u * 0.31) & 255)]); if (c < 0.022) { r = 40; g = 84; b = 116; } else if (c < 0.05) { r = 226; g = 244; b = 246; } const q = m(lat * 0.55 + s * 0.09 + nl * 8, 23); if (q < 0.8 && nm > -0.2) { r = 244; g = 250; b = 250; } }
      else if (L === 'roof') { if (m(s, 92) < 2 || (m(lat, 40) < 1.2 && nl > -0.2)) { r *= 0.62; g *= 0.62; b *= 0.68; } if (e > -11 && e < -6) { r = 236; g = 214; b = 150; } }
      else if (L === 'metal') { r = r * 0.6 + 58; g = g * 0.6 + 62; b = b * 0.6 + 72; const q = m(s, 46); if (q < 2 || m(lat + 200, 34) < 1.4) { r = 52; g = 54; b = 70; } else if (q < 5 && m(lat + 200, 34) < 4.4) { r = 226; g = 230; b = 232; } if (e > -12 && e < -3) { const y = m(s + lat, 22) < 11; r = y ? 246 : 30; g = y ? 201 : 26; b = y ? 40 : 30; gl = 2; } }
      else if (L === 'dust') { if (m(s * 1 + nm * 6, 58) < 5 && Math.abs(nl) < 0.3) { r *= 0.8; g *= 0.8; b *= 0.84; } }
      const zi = s >= 0 ? zoneN[Math.min(zoneN.length - 1, s | 0)] : 0;
      if (zi && e < -3) { const z = ln.zones[zi - 1], a = lat / (hw * 2) * side(zi - 1), edge = Math.min(s - z.a, z.b - s), t = z.type;
        if (t === 'dry') { if (edge > nm * 12) { r = 246; g = 224; b = 164; if (m(s + 6 * Math.sin(lat * 0.09), 13) < 3) { r = 214; g = 176; b = 104; } } }
        else if (t === 'ash') { if (edge > nm * 12) { const q = nm + nf * 0.6; r = 74; g = 68; b = 74; if (q > 0.5) { r = 118; g = 110; b = 114; } else if (q < -0.6) { r = 40; g = 34; b = 40; } } }
        else if (t === 'scrap') { if (edge > nm * 10) { const c = hash(u / 9 | 0, v / 7 | 0), q = [[112, 70, 48], [84, 86, 88], [128, 60, 44], [62, 54, 50], [136, 106, 58], [80, 62, 50]][c * 6 | 0]; r = q[0]; g = q[1]; b = q[2]; if (m(u, 9) < 1.4 || m(v, 7) < 1.4) { r = 34; g = 26; b = 22; } } }
        else if (t === 'belt') { const w = Math.abs(lat); r = 62; g = 58; b = 62; if (m(s, 14) < 2) { r = 40; g = 36; b = 40; } if (Math.abs(a + 0.04) < 0.018 || w > hw - 13) { const y = m(s, 24) < 12; r = y ? 246 : 26; g = y ? 201 : 20; b = y ? 40 : 18; lip = 1; } else if (a < -0.04) { r += 34; g += 6; b += 2; } }
        else if (t === 'plank') { const n = Math.floor(s / 13), c = hash(n, 7); r = 150 + c * 50; g = 104 + c * 38; b = 58 + c * 24; if (m(s, 13) < 2.4) { r = 36; g = 24; b = 18; } if (Math.abs(lat) > hw - 11 && Math.abs(lat) < hw - 6) { r = 226; g = 196; b = 120; } gl = 2; lip = 1; }
        else if (t === 'boost') { const q = Math.abs(a - 0.27); if (q < 0.2) { const c = m(s - Math.abs(q) * hw * 1.6, 34); r = 40; g = 60; b = 84; if (c < 15) { r = 90; g = 226; b = 224; } if (q > 0.18) { r = 23; g = 18; b = 14; } lip = 1; } }
        else if (t === 'flip') { const c = (Math.floor(s / 26) + Math.floor((lat + 300) / 26)) & 1; r = c ? 122 : 78; g = c ? 78 : 52; b = c ? 168 : 124; if (edge < 9) { r = 246; g = 201; b = 40; } lip = 1; } }
      if (tb > 40 && e < -5) for (const q of ln.kicks.concat(ln.runs.map(R => R.lip))) if (q != null) { const d = s - q; if (d > -14 && d < 9) { const c = m(lat + 200, 30) < 15; r = c ? 216 : 239; g = c ? 57 : 227; b = c ? 43 : 198; lip = 1; } }
      if (s < 0 && id === 'beach' && e < -3) { r = 150; g = 112; b = 70; if (m(s + 5 * Math.sin(lat * 0.12), 17) < 3) { r = 118; g = 88; b = 60; } gl = 1; }
      if (s < 0 && id === 'lava' && e < -3) { const q = Math.abs(N.b[((v * 0.5) & 255) << 8 | ((u * 0.5) & 255)]); r = 70; g = 56; b = 58; if (q < 0.05) { r = 28; g = 20; b = 24; } else if (nm > 0.2) { r = 92; g = 74; b = 72; } }
      return [r, g, b, gl, lip];
    },
    sand(u, v, r, g, b, nm, nf) { const d = seaIn(u, v) + nm * 10; if (d < 0) return [r, g, b, 0]; if (d < 6) return [122, 84, 50, 0]; const k = d > 120 ? 0.6 : 0.74, q = Math.sin(d * 0.16 + nm * 3) > 0.72 ? 0.9 : 1; return [r * k * q, g * (k - 0.02) * q, b * (k + 0.08) * q, 1]; },
    /* at which height of the tide each spot goes under, half the size of the ground: 0..250, 255 never */
    wet(w, h, ppu, field) { const W2 = w >> 1, H2 = h >> 1, o = new Uint8Array(W2 * H2).fill(255); for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const u = view.U0 + x * 2 / ppu, v = view.V0 + y * 2 / ppu + 5, n = N.b[((v * 0.8) & 255) << 8 | ((u * 0.8) & 255)], d = seaIn(u, v) + n * 9; if (d < 8) continue; let t = 1 - (d - 8) / 200, ms = 1e9, mr = 1e9;
      for (let i = 0; i < ln.m; i += 2) { const q = (u - X[i]) ** 2 + (v - Y[i]) ** 2; if (q < mr) mr = q; } if (Math.sqrt(mr) < hw + 13 + n * 3) continue; for (const R of ln.runs) for (let i = R.a; i < R.b; i++) { const q = (u - X[i]) ** 2 + (v - Y[i]) ** 2; if (q < ms) ms = q; } if (Math.sqrt(ms) < 46) t = Math.max(0.4, Math.min(0.62, t)); o[y * W2 + x] = Math.max(2, Math.min(246, t * 250)); } return { w: W2, h: H2, map: o }; },
  };
}
