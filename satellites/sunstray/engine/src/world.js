/* SUNSTRAY engine: THE CATS OF EVERY PLACE. Pure, no server, no library. Needs genome.js, pheno.js, odds.js.
   GRID: neighbourhood cells about 3.3 km on a side (gene pools; the only place unit a server should ever hear) and
   16 x 16 sub-cells about 200 m on a side (where a stray stands; stays on the phone). Ids are short strings:
   cell "4mn-99z" (row and column in base 36), sub-cell "4mn-99z.a7" (two hex digits). Rows are 0.03 degrees of
   latitude; each row holds as many cells as fit its circumference, so cells stay roughly square at every latitude,
   the poles hold a handful of cells, and longitude wraps, so the date line is an ordinary border.
   POOL: allele frequencies of every locus in a cell = surveyed anchors + a smooth distance blend + gentle local
   variation + one "known for" rare look. See NOTES.md for every number and source. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./genome.js'), require('./pheno.js'), require('./odds.js'));
  else root.SUNSTRAY = Object.assign(root.SUNSTRAY || {}, factory(root.SUNSTRAY, root.SUNSTRAY, root.SUNSTRAY));
})(typeof self !== 'undefined' ? self : this, function (G, P, O) {
  'use strict';
  const { LOCI, LI, sha256, rngFrom, hash32, mulberry } = G;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = t => t * t * (3 - 2 * t), RAD = Math.PI / 180;
  /* ---------- the grid ---------- */
  const STEP = 0.03, ROWS = Math.round(180 / STEP), SUB = 16;
  const rowCount = row => Math.max(1, Math.floor(360 * Math.cos((-90 + (row + .5) * STEP) * RAD) / STEP));
  const wrapLon = lon => ((((lon + 180) % 360) + 360) % 360);   // 0..360 from the antimeridian
  function cellAt(lat, lon) {
    if (!isFinite(lat) || !isFinite(lon)) return null;
    const row = clamp(Math.floor((clamp(lat, -90, 90) + 90) / STEP), 0, ROWS - 1), n = rowCount(row);
    const col = clamp(Math.floor(wrapLon(lon) / 360 * n), 0, n - 1);
    return row.toString(36) + '-' + col.toString(36);
  }
  function cellInfo(id) {
    const m = /^([0-9a-z]{1,3})-([0-9a-z]{1,4})$/.exec(String(id || '')); if (!m) return null;
    const row = parseInt(m[1], 36), col = parseInt(m[2], 36); if (!(row >= 0 && row < ROWS)) return null; const n = rowCount(row); if (!(col >= 0 && col < n)) return null;
    const lat0 = -90 + row * STEP, lon0 = col / n * 360 - 180, w = 360 / n;
    return { id, row, col, n, lat0, lat1: lat0 + STEP, lon0, lon1: lon0 + w, lat: lat0 + STEP / 2, lon: lon0 + w / 2,
      heightKm: STEP * 111.195, widthKm: w * 111.195 * Math.cos((lat0 + STEP / 2) * RAD) };
  }
  function subAt(lat, lon) { const c = cellAt(lat, lon); if (!c) return null; const I = cellInfo(c);
    const sx = clamp(Math.floor((wrapLon(lon) - wrapLon(I.lon0 + 1e-12) + (wrapLon(lon) < wrapLon(I.lon0 + 1e-12) ? 360 : 0)) / (I.lon1 - I.lon0) * SUB), 0, SUB - 1);
    const sy = clamp(Math.floor((lat - I.lat0) / STEP * SUB), 0, SUB - 1);
    return c + '.' + sx.toString(16) + sy.toString(16); }
  function subInfo(sid) { const m = /^(.+)\.([0-9a-f])([0-9a-f])$/.exec(String(sid || '')); if (!m) return null; const I = cellInfo(m[1]); if (!I) return null;
    const sx = parseInt(m[2], 16), sy = parseInt(m[3], 16);
    let lon = I.lon0 + (sx + .5) / SUB * (I.lon1 - I.lon0); if (lon >= 180) lon -= 360;
    return { id: sid, cell: m[1], sx, sy, lat: I.lat0 + (sy + .5) / SUB * STEP, lon }; }
  function neighbours(id) {
    const I = cellInfo(id); if (!I) return []; const out = new Set();
    for (const dr of [-1, 0, 1]) { const row = I.row + dr; if (row < 0 || row >= ROWS) continue; const n = rowCount(row);
      if (dr === 0) { if (n > 1) { out.add(row.toString(36) + '-' + ((I.col + 1) % n).toString(36)); out.add(row.toString(36) + '-' + ((I.col - 1 + n) % n).toString(36)); } continue; }
      const a = wrapLon(I.lon0), w = I.lon1 - I.lon0, c0 = Math.floor(a / 360 * n), c1 = Math.floor(((a + w) / 360 * n) - 1e-9);
      for (let c = c0; c <= c1; c++) out.add(row.toString(36) + '-' + (((c % n) + n) % n).toString(36)); }
    out.delete(id); return [...out];
  }
  function km(lat1, lon1, lat2, lon2) { const a = Math.sin((lat2 - lat1) * RAD / 2) ** 2 + Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin((lon2 - lon1) * RAD / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(a))); }

  /* ---------- ANCHORS ----------
     surveyed: numbers measured in a street survey, exactly as the genetics report gives them (allele frequencies).
       O = orange, a = non-agouti, tb = blotched (classic), d = dilute, Pd = polydactyl allele.
     estimated: regional design values where the report says a trait is common but gives no usable survey number.
     Every value not given falls back to the anchor's region, then to the world default. */
  const T1971 = 'Todd 1971, Gene frequencies in world cat populations (tables)', T1977 = 'Todd 1977, Cats and Commerce (Sci Am)';
  const two = (minorIndex, x) => minorIndex === 0 ? [x, 1 - x] : [1 - x, x];
  const SV = (O_, a, tb, d) => { const o = {}; if (O_ !== null) o.O = two(0, O_); if (a !== null) o.A = two(1, a); if (tb !== null) o.T = two(1, tb); if (d !== null) o.D = two(1, d); return o; };
  const pdFromShare = s => 1 - Math.sqrt(1 - s);                              // dominant: allele frequency from the share of cats showing it
  const REGIONS = {
    world: {},
    europe: {}, americas: {}, oceania: {},
    na_northeast: { Pd: two(0, .03) },                                         // Todd 1977: polydactyly frequent in New England; between surveyed points
    north_atlantic: { O: two(0, .30), K: [.05, .19, .757, .003] },             // Todd 1977 pattern: orange and dominant white high
    anatolia: { K: [.12, .33, .547, .003] },                                   // Van region: W and Ws common (exact numbers unknown)
    east_asia: { Jb: two(0, .16), C: [.95, .02, .03] },                        // HES7 bobtails common (Xu 2016); numbers unknown
    se_asia: { Jb: two(0, .37), C: [.80, .08, .12] },                          // kinked tails very common; Siamese and Burmese alleles from here
    nordic: {},
  };
  const ANCHORS = [
    { key: 'london', name: 'London', lat: 51.507, lon: -0.128, region: 'europe', surveyed: SV(.107, .762, .814, .142), n: 700, source: 'Searle 1949, in ' + T1971 },
    { key: 'paris', name: 'Paris', lat: 48.857, lon: 2.352, region: 'europe', surveyed: SV(.066, .74, .76, .33), n: 1000, source: 'Dreux, in ' + T1971 },
    { key: 'mayenne', name: 'Mayenne (rural Brittany)', lat: 48.30, lon: -0.61, region: 'europe', surveyed: SV(.140, .66, .58, .26), n: 300, source: 'Dreux, in ' + T1971 },
    { key: 'chamonix', name: 'Chamonix', lat: 45.924, lon: 6.869, region: 'europe', surveyed: SV(.12, .70, .76, .31), n: 94, source: 'Dreux, in ' + T1971 },
    { key: 'marseille', name: 'Marseille', lat: 43.296, lon: 5.370, region: 'europe', surveyed: SV(.07, .69, .70, .30), n: 272, source: 'Dreux, in ' + T1971 },
    { key: 'venice', name: 'Venice', lat: 45.440, lon: 12.316, region: 'europe', surveyed: SV(.058, .579, .483, .348), n: 210, source: 'Searle 1966, in ' + T1971 },
    { key: 'newyork', name: 'New York', lat: 40.713, lon: -74.006, region: 'americas', surveyed: SV(.145, .752, .473, .443), n: 250, source: 'Todd 1966, in ' + T1971 },
    { key: 'boston', name: 'Boston', lat: 42.360, lon: -71.058, region: 'na_northeast', surveyed: Object.assign(SV(.193, .642, .443, .426), { Pd: two(0, pdFromShare(.10)) }), n: 300, source: 'Todd 1964, in ' + T1971 + '; polydactyly "more than 10 percent", ' + T1977 },
    { key: 'rochester', name: 'Rochester', lat: 43.157, lon: -77.615, region: 'americas', surveyed: SV(.196, .643, .444, .421), n: 150, source: 'Searle, in ' + T1971 },
    { key: 'philadelphia', name: 'Philadelphia', lat: 39.953, lon: -75.165, region: 'americas', surveyed: SV(.262, .68, .48, .47), n: 115, source: 'Tinney and Griesemer, in ' + T1971 },
    { key: 'columbus', name: 'Columbus, Ohio', lat: 39.961, lon: -82.999, region: 'americas', surveyed: SV(.289, .637, .312, .501), n: 250, source: 'Todd, in ' + T1971 },
    { key: 'sanfrancisco', name: 'San Francisco', lat: 37.775, lon: -122.419, region: 'americas', surveyed: SV(.32, .70, .50, .13), n: 120, source: 'Tinney and Griesemer, in ' + T1971 },
    { key: 'brisbane', name: 'Brisbane', lat: -27.470, lon: 153.026, region: 'oceania', surveyed: SV(.14, .81, .68, .45), n: 400, source: 'Moffatt, in ' + T1971 },
    { key: 'christchurch', name: 'Christchurch (South Island)', lat: -43.532, lon: 172.637, region: 'oceania', surveyed: SV(null, .81, null, .33), n: 170, source: 'Marples, in ' + T1971 + ' (South Island survey)' },
    { key: 'halifax', name: 'Halifax', lat: 44.649, lon: -63.575, region: 'na_northeast', surveyed: { Pd: two(0, pdFromShare(.10)) }, source: T1977 + ': polydactyly "as common in Halifax as in Boston", more than 10 percent' },
    { key: 'aoshima', name: 'Aoshima Island', lat: 33.736, lon: 132.483, region: 'east_asia', surveyed: SV(.580, .276, null, null), source: 'Aoshima survey, PMC10090102 (island founder effect)', island: true },
    // estimated anchors: the report says the trait is common here, with no survey number fit to show as fact
    { key: 'van', name: 'Van, eastern Turkey', lat: 38.494, lon: 43.380, region: 'anatolia', estimated: { O: two(0, .25) }, source: 'Van University KIT study (W, Ws present; deafness 14%); ' + T1977 + ' (orange and white at Van); numbers estimated' },
    { key: 'reykjavik', name: 'Reykjavik', lat: 64.146, lon: -21.94, region: 'north_atlantic', estimated: {}, source: T1977 + ': orange and dominant white high in Iceland; numbers estimated', island: true },
    { key: 'torshavn', name: 'Torshavn, Faroe Islands', lat: 62.009, lon: -6.772, region: 'north_atlantic', estimated: {}, source: T1977 + ': orange and dominant white high in the Faroes; numbers estimated', island: true },
    { key: 'douglas', name: 'Douglas, Isle of Man', lat: 54.150, lon: -4.479, region: 'north_atlantic', estimated: {}, source: T1977 + ': orange and white high on the Isle of Man (the Manx tail gene is left out of this game); numbers estimated', island: true },
    { key: 'tokyo', name: 'Tokyo', lat: 35.676, lon: 139.650, region: 'east_asia', estimated: {}, source: 'Japanese Bobtail origin; HES7 (Xu 2016, Lyons 2016); numbers estimated' },
    { key: 'beijing', name: 'Beijing', lat: 39.904, lon: 116.407, region: 'east_asia', estimated: { Jb: two(0, .2) }, source: 'HES7 found in Chinese short-tailed feral cats (Xu 2016); numbers estimated' },
    { key: 'hongkong', name: 'Hong Kong', lat: 22.320, lon: 114.169, region: 'east_asia', estimated: { Jb: two(0, pdFromShare(.30)) }, source: '"30%" kinked tails, one popular-book survey reported by SCMP: uncertain, estimated' },
    { key: 'bangkok', name: 'Bangkok', lat: 13.756, lon: 100.502, region: 'se_asia', estimated: { Jb: two(0, pdFromShare(.60)), C: [.78, .07, .15] }, source: '"60%" kinked tails (same popular survey, uncertain); the Siamese point allele traces to Thai cats; estimated' },
    { key: 'singapore', name: 'Singapore', lat: 1.352, lon: 103.820, region: 'se_asia', estimated: { Jb: two(0, pdFromShare(.70)) }, source: '"70%" kinked tails (same popular survey, uncertain); Darwin 1868 noted short tails in the Malay archipelago; estimated', island: true },
    { key: 'yangon', name: 'Yangon', lat: 16.866, lon: 96.195, region: 'se_asia', estimated: { C: [.80, .13, .07] }, source: 'the Burmese (sepia) allele traces to cats of Burma; numbers estimated' },
    { key: 'helsinki', name: 'Helsinki', lat: 60.170, lon: 24.940, region: 'nordic', estimated: { Sk: two(1, .02) }, source: 'salt and pepper (salmiak) found in a handful of Finnish cats, Anim Genet 2024; numbers estimated' },
    { key: 'oslo', name: 'Oslo', lat: 59.913, lon: 10.752, region: 'nordic', estimated: { Am: two(1, .01) }, source: 'amber traced to one Norwegian Forest cat born 1981 (UC Davis); numbers estimated' },
  ];
  /* DOCUMENTED LOOKS: what a place is truly known for, from the genetics report, with its source. At such an anchor (and
     in cells where that anchor dominates the blend) this replaces the hashed quirk. A surveyed look keeps its surveyed
     rate exactly; a documented look with estimated numbers is raised to about 1 in 5 like a quirk, and says so. */
  const DOC = {
    london: ['classic (blotched) tabbies', T1977 + ': blotched tabby above 80 percent in Britain; Searle 1949 London tb .814'],
    boston: ['cats with extra toes', T1977 + ': polydactyly in more than 10 percent of cats in New England'],
    halifax: ['cats with extra toes', T1977 + ': polydactyly as common in Halifax as in Boston'],
    aoshima: ['orange cats', 'Aoshima survey, PMC10090102: O = 0.58, almost all red and tortie'],
    van: ['all-white cats', 'Van University KIT study and ' + T1977 + ': white and odd-eyed cats at Lake Van'],
    reykjavik: ['orange cats', T1977 + ': orange (with dominant white) high in Iceland'],
    torshavn: ['orange cats', T1977 + ': orange (with dominant white) high in the Faroes'],
    douglas: ['orange cats', T1977 + ': orange (with dominant white) high on the Isle of Man'],
    tokyo: ['short kinked tails', 'Xu 2016, Lyons 2016: HES7 bobtails, the Japanese Bobtail type'],
    beijing: ['short kinked tails', 'Xu 2016: HES7 short tails in Chinese feral cats'],
    hongkong: ['short kinked tails', 'Xu 2016: kinked tails "remain quite common today in Southeast and East Asia"'],
    singapore: ['short kinked tails', 'Darwin 1868 and Xu 2016: short kinked tails common in the Malay archipelago'],
    bangkok: ['pointed cats', 'the Siamese point allele (TYR cs) traces to Thai street cats (report part 4)'],
    yangon: ['pointed cats', 'the Burmese sepia allele (TYR cb) traces to cats of Burma (report part 4)'],
  };
  for (const A of ANCHORS) if (DOC[A.key]) A.knownFor = { words: DOC[A.key][0], source: DOC[A.key][1] };
  const world = k => LOCI[LI[k]].f;
  for (const A of ANCHORS) { A.cell = cellAt(A.lat, A.lon); A.freqs = {}; A.kind = A.surveyed ? 'surveyed' : 'estimated';
    for (const l of LOCI) A.freqs[l.k] = ((A.surveyed && A.surveyed[l.k]) || (A.estimated && A.estimated[l.k]) || REGIONS[A.region][l.k] || l.f).slice(); }
  const ANCHOR_BY_CELL = {}; for (const A of ANCHORS) ANCHOR_BY_CELL[A.cell] = A;
  /* blend weights: Shepard inverse-distance weighting, w = 1 / (d^2 + 10^2) with d in km, so a cell beside an anchor is
     almost exactly the anchor and halfway between two anchors is an even mix. The world default pulls like an anchor
     800 km away, so a place far from every survey drifts back to the world default. The result is a cline (Todd's word). */
  const EPS_KM = 10, W_WORLD = 1 / (800 * 800 + EPS_KM * EPS_KM);
  const wOf = d => 1 / (d * d + EPS_KM * EPS_KM);
  /* gentle local variation: a smooth 3D value-noise field on the globe per allele (lattice about 60 km), so a cell and
     its neighbours are alike but not the same, with no seam at the date line and no squeeze at the poles. Amplitude
     grows with distance from any anchor: far-off places get odder mixes (a stand-in for founder effects). */
  const NOISE_KM = 60, NS = 6371 / NOISE_KM;
  const lattice = (k, j, x, y, z) => hash32('SS5/noise|' + k + '|' + j + '|' + x + '|' + y + '|' + z) / 4294967296 * 2 - 1;
  function noise(k, j, lat, lon) {
    const X = Math.cos(lat * RAD) * Math.cos(lon * RAD) * NS, Y = Math.cos(lat * RAD) * Math.sin(lon * RAD) * NS, Z = Math.sin(lat * RAD) * NS;
    const ix = Math.floor(X), iy = Math.floor(Y), iz = Math.floor(Z), fx = smooth(X - ix), fy = smooth(Y - iy), fz = smooth(Z - iz); let v = 0;
    for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) for (let dz = 0; dz < 2; dz++)
      v += lattice(k, j, ix + dx, iy + dy, iz + dz) * (dx ? fx : 1 - fx) * (dy ? fy : 1 - fy) * (dz ? fz : 1 - fz);
    return v;
  }
  const norm = f => { const s = f.reduce((a, b) => a + b, 0); return f.map(x => x / s); };

  /* ---------- KNOWN FOR: one uncommon look per cell, lifted to about 1 in 5 strays ---------- */
  const KNOWN_TARGET = .2;
  const KNOWN = [
    { layer: 'pattern', re: /^classic/, k: 'T', a: 1, w: 3, words: 'classic (blotched) tabbies' },
    { layer: 'pattern', re: /^spotted/, k: 'Sp', a: 0, w: 1, words: 'spotted tabbies' },
    { layer: 'pattern', re: /^ticked/, k: 'Ti', a: 0, w: 1.2, words: 'ticked tabbies' },
    { layer: 'colour', re: /^(red|cream)$/, k: 'O', a: 0, w: 3, words: 'orange cats' },
    { layer: 'colour', re: /^(blue|lilac|fawn|cream|blue-cream|light amber)$/, k: 'D', a: 1, w: 3, words: 'blue and cream (dilute) cats' },
    { layer: 'colour', re: /^(chocolate|lilac)$/, k: 'B', a: 1, w: .6, words: 'chocolate cats' },
    { layer: 'colour', re: /^(cinnamon|fawn)$/, k: 'B', a: 2, w: .3, words: 'cinnamon cats' },
    { layer: 'colour', re: /amber/, k: 'Am', a: 1, w: .3, words: 'amber cats' },
    { layer: 'colour', re: /^all white$/, k: 'K', a: 0, w: 1, words: 'all-white cats' },
    { layer: 'white', re: /^(tuxedo|bicolor|harlequin|van)$/, k: 'K', a: 1, w: 2.5, words: 'cats with lots of white' },
    { layer: 'white', re: /^white gloves$/, k: 'K', a: 3, w: .3, words: 'cats with white gloves' },
    { layer: 'silver', re: /^(silver|smoke|cameo)$/, k: 'I', a: 0, w: 2, words: 'silver and smoke cats' },
    { layer: 'points', re: /^(point|mink|sepia)$/, k: 'C', a: 2, w: 1.2, words: 'pointed cats' },
    { layer: 'points', re: /^sepia$/, k: 'C', a: 1, w: .4, words: 'sepia cats' },
    { layer: 'coat', re: /^long/, k: 'L', a: 1, w: 3, words: 'longhairs' },
    { layer: 'coat', re: /Cornish/, k: 'Cr', a: 1, w: .3, words: 'Cornish curly coats' },
    { layer: 'coat', re: /Devon/, k: 'Dr', a: 1, w: .3, words: 'Devon curly coats' },
    { layer: 'salt', re: /^salt/, k: 'Sk', a: 1, w: .3, words: 'salt-and-pepper coats' },
    { layer: 'tail', re: /kinked|pom-pom/, k: 'Jb', a: 0, w: 1.5, words: 'short kinked tails' },
    { layer: 'toes', re: /^extra/, k: 'Pd', a: 0, w: 1.5, words: 'cats with extra toes' },
    { layer: 'curl', re: /^curled/, k: 'Cu', a: 0, w: .5, words: 'curled ears' },
    { layer: 'eyes', re: /^(blue|odd eyes)$/, k: 'Db', a: 0, w: .3, words: 'blue-eyed cats' },
  ];
  const lookShare = (freqs, K) => O.shares(k => freqs[k], [K.layer])[K.layer].filter(x => K.re.test(x.label)).reduce((s, x) => s + x.p, 0);
  function setAllele(f, a, x) { const rest = 1 - f[a], out = f.map((v, i) => i === a ? x : rest > 0 ? v * (1 - x) / rest : (1 - x) / (f.length - 1)); return out; }
  function liftFor(freqs, K) {
    let f = freqs[K.k], s = lookShare(freqs, K); if (s >= KNOWN_TARGET) return { f, share: s };
    let lo = f[K.a], hi = 1, best = null;                                 // bisection on the allele frequency: exact shares, never a guess
    for (let it = 0; it < 18; it++) { const mid = (lo + hi) / 2, f2 = setAllele(freqs[K.k], K.a, mid), sh = lookShare(Object.assign({}, freqs, { [K.k]: f2 }), K);
      if (sh >= KNOWN_TARGET) { hi = mid; best = { f: f2, share: sh }; } else lo = mid; if (hi - lo < .002) break; }
    return best || { f: setAllele(freqs[K.k], K.a, hi), share: lookShare(Object.assign({}, freqs, { [K.k]: setAllele(freqs[K.k], K.a, hi) }), K) };
  }

  /* ---------- pool(cell) ---------- */
  const memo = new Map();
  function pool(cell) {
    if (memo.has(cell)) return memo.get(cell);
    const I = cellInfo(cell); if (!I) return null;
    const A0 = ANCHOR_BY_CELL[cell], dists = ANCHORS.map(A => ({ A, d: km(I.lat, I.lon, A.lat, A.lon) })).sort((a, b) => a.d - b.d);
    const dmin = dists[0].d, remote = clamp((dmin - 300) / 2700, 0, 1), base = {};
    let tot = W_WORLD; const ws = dists.map(x => { const w = wOf(x.d); tot += w; return w; });
    if (A0) for (const l of LOCI) base[l.k] = A0.freqs[l.k].slice();
    else for (const l of LOCI) {
      let f = l.f.map(x => x * W_WORLD); dists.forEach((x, i) => { const af = x.A.freqs[l.k]; for (let j = 0; j < f.length; j++) f[j] += ws[i] * af[j]; }); f = f.map(x => x / tot);
      const amp = (.1 + .3 * remote) * smooth(clamp(dmin / 25, 0, 1));
      if (amp > 0 && l.k !== 'X') f = norm(f.map((x, j) => x * Math.exp(amp * noise(l.k, j, I.lat, I.lon))));
      base[l.k] = f;
    }
    const freqs = Object.assign({}, base);
    // known for: a weighted pick from the cell's own hash; looks already high in the region are likelier
    let knownFor = null;
    // a documented look: this cell is the anchor, or the anchor pulls at least half of the blend
    const lead = dists[0], leadPull = A0 ? 1 : wOf(lead.d) / tot, docA = A0 ? (A0.knownFor ? A0 : null) : (lead.A.knownFor && leadPull >= .5 ? lead.A : null);
    if (docA) {
      const K = KNOWN.find(K => K.words === docA.knownFor.words), surveyedLocus = !!(docA.surveyed && docA.surveyed[K.k]);
      if (!surveyedLocus) { const lifted = liftFor(freqs, K); freqs[K.k] = lifted.f; }
      knownFor = { layer: K.layer, words: K.words, locus: K.k, allele: LOCI[LI[K.k]].al[K.a], share: lookShare(freqs, K),
        kind: A0 ? (surveyedLocus ? 'surveyed' : 'documented') : 'nearby', numbers: surveyedLocus ? 'surveyed' : 'estimated', anchor: docA.name, km: Math.round(A0 ? 0 : lead.d), source: docA.knownFor.source };
    } else { // at a surveyed anchor the quirk never touches a surveyed locus, so the surveyed numbers come back exactly
      const r = mulberry(hash32('SS5/knownfor|' + cell)), boost = K => clamp(base[K.k][K.a] / Math.max(1e-9, world(K.k)[K.a]), 1, 4);
      const can = KNOWN.filter(K => !(A0 && A0.surveyed && A0.surveyed[K.k]));
      const wts = can.map(K => K.w * boost(K)), W = wts.reduce((a, b) => a + b, 0); let x = r() * W, K = can[0];
      for (let i = 0; i < can.length; i++) { x -= wts[i]; if (x < 0) { K = can[i]; break; } }
      const lifted = liftFor(freqs, K); freqs[K.k] = lifted.f;
      knownFor = { layer: K.layer, words: K.words, locus: K.k, allele: LOCI[LI[K.k]].al[K.a], share: lifted.share, kind: 'local', numbers: 'estimated', source: null };
    }
    const near = dists.slice(0, 3).map((x, i) => ({ name: x.A.name, km: Math.round(x.d), kind: x.A.kind, pull: +(ws[i] / tot).toFixed(3) }));
    const out = { cell, lat: I.lat, lon: I.lon, freqs, base, source: A0 && A0.surveyed ? 'surveyed' : 'estimated', anchor: A0 ? { name: A0.name, kind: A0.kind, source: A0.source, n: A0.n || null, surveyed: Object.keys(A0.surveyed || {}) } : null,
      nearest: near, remote: +remote.toFixed(3), knownFor, island: !!(A0 && A0.island), visitors: null };
    if (memo.size > 400) memo.delete(memo.keys().next().value); memo.set(cell, out); return out;
  }
  const freqOfPool = p => k => p.freqs[k];
  /* shares of every layer label in a pool (exact, cached on the pool object) */
  function poolShares(p) { if (!p._shares) Object.defineProperty(p, '_shares', { value: O.shares(freqOfPool(p)), enumerable: false }); return p._shares; }

  /* ---------- visitors: cats keepers set down here shift the pool, capped, fading over a month ----------
     visitor = { cat, keeper, weight (default 1), ageDays }. The place is modelled as N_LOCAL breeding cats: a visitor of
     weight 1 adds 1/N_LOCAL of the next generation's genes; one keeper can move at most KEEPER_CAP, all keepers together
     TOTAL_CAP. fade = 1 - ageDays/30 (gone after a month). */
  const N_LOCAL = 40, KEEPER_CAP = .05, TOTAL_CAP = .25, FADE_DAYS = 30;
  const fadeOf = age => clamp(1 - (age || 0) / FADE_DAYS, 0, 1);
  function catFreqs(cat, k) { const l = LOCI[LI[k]], a = G.alleles(cat.g, k), f = new Array(l.al.length).fill(0); for (const x of a) f[x] += 1 / a.length; return f; }
  function poolWith(p, visitors) {
    const by = new Map();
    for (const v of visitors || []) { if (!v || !v.cat) continue; const w = (v.weight === undefined ? 1 : v.weight) * fadeOf(v.ageDays); if (w <= 0) continue;
      const key = v.keeper || 'anon:' + v.cat.id; if (!by.has(key)) by.set(key, []); by.get(key).push({ cat: v.cat, w }); }
    let shares = [...by.entries()].map(([keeper, list]) => ({ keeper, list, s: Math.min(KEEPER_CAP, list.reduce((a, x) => a + x.w, 0) / N_LOCAL) }));
    const S = shares.reduce((a, x) => a + x.s, 0); if (S > TOTAL_CAP) shares = shares.map(x => Object.assign(x, { s: x.s * TOTAL_CAP / S }));
    const total = Math.min(S, TOTAL_CAP), freqs = {};
    for (const l of LOCI) { const f = p.freqs[l.k].map(x => x * (1 - total));
      for (const x of shares) { const W = x.list.reduce((a, y) => a + y.w, 0); for (const y of x.list) { const cf = catFreqs(y.cat, l.k); for (let j = 0; j < f.length; j++) f[j] += x.s * y.w / W * cf[j]; } }
      freqs[l.k] = f; }
    const toms = []; for (const v of visitors || []) if (v && v.cat && v.cat.sex === 'M' && fadeOf(v.ageDays) > 0) toms.push({ cat: v.cat, w: (v.weight === undefined ? 1 : v.weight) * fadeOf(v.ageDays), keeper: v.keeper });
    return Object.assign({}, p, { freqs, visitors: { shift: +total.toFixed(4), keepers: shares.map(x => ({ keeper: x.keeper, share: +x.s.toFixed(4) })), toms } });
  }
  /* a stray who is a visiting tom's kitten: one gamete from him, one from a local queen drawn from the pool */
  function siredStray(p, tom, hash) {
    const h = /^[0-9a-f]{32,}$/.test(hash) ? hash : sha256(hash), r = rngFrom(h, 'meiosis'), sex = r() < .5 ? 'F' : 'M', fo = freqOfPool(p); let g = '';
    for (const l of LOCI) { const m = G.poolGamete(fo, l.k, r), d = G.gameteAllele(tom, l.k, r);
      if (l.kind === 'sex') g += sex === 'M' ? m + '-' : G.pairStr(m, G.alleles(tom.g, l.k)[0]); else g += G.storePair(l, m, d, sex); }
    const id = h.slice(0, 16); return { id, seed: h.slice(16, 32), sex, g, name: G.nameFrom(id), dam: null, sire: tom.id, src: 'stray', damFrom: p.cell };
  }

  /* ---------- strays(cell, daySlot, playerSalt) ----------
     daySlot "2026-11-30/dusk" (slots: dawn, day, dusk, night; cats are most active at dawn and dusk). The number of strays
     is the same for every player; WHO they are depends on the player's salt. opts.visitors: cats set down here (poolWith),
     and toms among them sire some strays (each tom adds TOM_SHARE x weight x fade, capped at TOMS_CAP). */
  const SLOTS = { dawn: [3, 5], day: [1, 3], dusk: [3, 5], night: [2, 3] }, TOM_SHARE = .1, TOMS_CAP = .3;
  function slotOfHour(h) { return h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night'; }
  function strays(cell, daySlot, playerSalt, opts) {
    opts = opts || {}; let p = opts.pool || pool(cell); if (!p) return [];
    if (opts.visitors && opts.visitors.length) p = poolWith(p, opts.visitors);
    const slot = (String(daySlot).split('/')[1] || 'day'), range = SLOTS[slot] || SLOTS.day;
    const n = range[0] + hash32('SS5/count|' + cell + '|' + daySlot) % (range[1] - range[0] + 1);
    const toms = (p.visitors && p.visitors.toms) || [], tomShare = Math.min(TOMS_CAP, toms.reduce((a, t) => a + TOM_SHARE * t.w, 0)), TW = toms.reduce((a, t) => a + t.w, 0);
    const I = cellInfo(cell), out = [];
    for (let i = 0; i < n; i++) {
      const h = sha256('SS5/stray|' + cell + '|' + daySlot + '|' + (playerSalt || '') + '|' + i), r = rngFrom(h, 'where');
      let c;
      if (toms.length && rngFrom(h, 'sired')() < tomShare) { let x = rngFrom(h, 'whichtom')() * TW, tom = toms[0]; for (const t of toms) { x -= t.w; if (x < 0) { tom = t; break; } } c = siredStray(p, tom.cat, h); }
      else { c = G.newCat(h, { freqOf: freqOfPool(p), src: 'stray' }); }
      c.cell = cell; c.slot = slot; c.sub = cell + '.' + Math.floor(r() * SUB).toString(16) + Math.floor(r() * SUB).toString(16);
      out.push(c);
    }
    return out;
  }

  /* ---------- field notes and local rarity ---------- */
  const ABSENT = new Set(['none', 'usual toes', 'straight ears', 'full tail', 'shorthair']);
  function oneIn(s) { if (s <= 0) return 'none expected here'; if (s >= .5) return 'most strays here'; if (s < 1e-4) return 'fewer than 1 in 10,000 strays here'; const n = 1 / s, r = n < 10 ? Math.round(n) : n < 100 ? Math.round(n / 5) * 5 : n < 1000 ? Math.round(n / 50) * 50 : Math.round(n / 500) * 500; return 'about 1 in ' + r + ' strays here'; }
  function describe(p) {
    const S = poolShares(p), look = ['colour', 'pattern', 'white', 'points', 'silver', 'salt', 'coat', 'tail', 'toes', 'curl', 'eyes'];
    const all = []; for (const key of look) for (const x of S[key]) if (!ABSENT.has(x.label)) all.push({ layer: key, label: x.label, share: x.p });
    const pat = S.pattern.slice().sort((a, b) => b.p - a.p)[0], tab = S.pattern.filter(x => x.label !== 'solid').sort((a, b) => b.p - a.p)[0];
    const common = all.filter(x => x.share >= .15).sort((a, b) => b.share - a.share).map(x => ({ look: x.label, share: +x.share.toFixed(3), words: oneIn(x.share) }));
    const rare = all.filter(x => x.share >= 2e-4 && x.share < .02 && !/^(moonlit|lucid)$/.test(x.label)).sort((a, b) => a.share - b.share).slice(0, 6).map(x => ({ look: x.label, share: +x.share.toFixed(5), words: oneIn(x.share) }));
    const surveyed = p.source === 'surveyed';
    const sourceText = surveyed ? 'Surveyed: ' + p.anchor.name + ' (' + p.anchor.source + (p.anchor.n ? ', ' + p.anchor.n + ' cats' : '') + '). Surveyed genes: ' + p.anchor.surveyed.join(', ') + '; the rest estimated.'
      : p.anchor ? 'Estimated: ' + p.anchor.name + ' (' + p.anchor.source + ').'
      : p.remote > .6 ? 'Estimated: far from any survey, so a local founder mix of our own making.' : 'Estimated from the nearest surveys: ' + p.nearest.map(x => x.name + ' (' + x.km + ' km)').join(', ') + '.';
    return { cell: p.cell, source: p.source, sourceText, commonestPattern: { look: pat.label, share: +pat.p.toFixed(3), words: oneIn(pat.p) }, commonestTabby: tab ? { look: tab.label, share: +tab.p.toFixed(3), words: oneIn(tab.p) } : null, common, rare,
      knownFor: p.knownFor ? knownWords(p) : null,
      visitors: p.visitors ? { shift: p.visitors.shift } : null };
  }
  /* the known-for sentence: a hashed quirk is never worded as a fact; a documented look names its source */
  function knownWords(p) {
    const K = p.knownFor, base = 'known for ' + K.words + ', ' + oneIn(K.share);
    const words = K.kind === 'surveyed' ? base + ' (surveyed: ' + K.source + ')'
      : K.kind === 'documented' ? base + ' (documented: ' + K.source + '; the number here is estimated)'
      : K.kind === 'nearby' ? base + ', as ' + K.anchor + ' (' + K.km + ' km away) is known for (' + K.source + '; the number here is ' + (K.numbers === 'surveyed' ? 'blended from that survey' : 'estimated') + ')'
      : base + ' (a local quirk of this game, estimated)';
    return { look: K.words, share: +K.share.toFixed(3), kind: K.kind, words };
  }
  /* "about 1 in N strays here" for every layer of one cat */
  function rarityHere(p, cat) {
    const S = poolShares(p), L = P.layersOf(P.pheno(cat)), out = {};
    for (const key in L) { if (L[key] === null || L[key] === undefined) continue; const hit = (S[key] || []).find(x => x.label === L[key]), s = hit ? hit.p : 0;
      out[key] = { look: L[key], share: s, words: oneIn(s) }; }
    return out;
  }
  return { STEP, SUB, cellAt, cellInfo, subAt, subInfo, neighbours, km, ANCHORS, REGIONS, pool, poolShares, poolWith, siredStray, strays, SLOTS, slotOfHour, describe, rarityHere, oneIn,
    KNOWN, KNOWN_TARGET, N_LOCAL, KEEPER_CAP, TOTAL_CAP, FADE_DAYS, TOM_SHARE, TOMS_CAP, fadeOf };
});
