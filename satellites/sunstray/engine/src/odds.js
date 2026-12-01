/* SUNSTRAY engine: EXACT ODDS. Pure. Needs genome.js, pheno.js.
   One enumerator answers two questions with the same code:
     pairOdds(dam, sire)  : the exact chance of every label of every layer for one kitten of this pair;
     shares(freqOf)       : the exact share of every label among strays drawn from a gene pool (world.js uses it).
   A "distribution" is dist(k, sex) -> [[pair, chance]] for one locus. The enumerator walks the loci a layer reads
   (pairs merged into phenotype classes, see genome.classOf) and the bands of the seed draws it reads, builds synthetic
   cats and asks the REAL pheno(), so the odds can never drift from the engine. Additive traits are convolved directly. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./genome.js'), require('./pheno.js'));
  else root.SUNSTRAY = Object.assign(root.SUNSTRAY || {}, factory(root.SUNSTRAY, root.SUNSTRAY));
})(typeof self !== 'undefined' ? self : this, function (G, P) {
  'use strict';
  const { LOCI, LI, alleles, classOf, pairStr } = G;
  const PLAIN_SPEC = { B: '00', D: '00', A: '11', T: '00', Sp: '11', Ti: '11', I: '11', O: '11', K: '22', C: '00', L: '00', Cu: '11', Jb: '11', Pd: '11', X: '00', Am: '00', Db: '11', Sk: '00', Cr: '00', Dr: '00' };
  const PLAIN = { F: LOCI.map(l => PLAIN_SPEC[l.k] || '01').join('') };
  PLAIN.M = G.setPair(PLAIN.F, 'O', '1-');
  const merge = list => { const m = new Map(); for (const [k, p] of list) if (p > 0) m.set(k, (m.get(k) || 0) + p); return [...m.entries()]; };
  /* Mendelian outcomes at one locus for a kitten of this sex */
  function pairDist(dam, sire) {
    const memo = {};
    return (k, sex) => { const key = k + sex; if (memo[key]) return memo[key]; const l = LOCI[LI[k]], m = alleles(dam.g, k), d = alleles(sire.g, k), out = [], w = 1 / (m.length * d.length);
      for (const a of m) for (const b of d) out.push([l.kind === 'sex' ? (sex === 'M' ? a + '-' : pairStr(a, b)) : l.kind === 'ordered' ? '' + a + b : pairStr(a, b), w]);
      if (l.kind === 'sex' && sex === 'M') { const o = []; for (const a of m) o.push([a + '-', 1 / m.length]); return memo[key] = merge(o.map(([pr, q]) => [classOf(k, pr), q])); }
      return memo[key] = merge(out.map(([pr, q]) => [classOf(k, pr), q])); };
  }
  /* Hardy-Weinberg genotypes from allele frequencies (random mating, loci independent) */
  function poolDist(freqOf) {
    const memo = {};
    return (k, sex) => { const key = k + sex; if (memo[key]) return memo[key]; const l = LOCI[LI[k]], f = freqOf(k) || l.f, out = [];
      if (l.kind === 'sex' && sex === 'M') { f.forEach((x, a) => out.push([a + '-', x])); return memo[key] = merge(out); }
      for (let a = 0; a < f.length; a++) for (let b = 0; b < f.length; b++) out.push([l.kind === 'ordered' ? '' + a + b : pairStr(a, b), f[a] * f[b]]);
      return memo[key] = merge(out.map(([pr, q]) => [classOf(k, pr), q])); };
  }
  const bandsOf = what => { const b = P.DRAW_BANDS[what], out = []; for (let i = 0; i + 1 < b.length; i++) out.push([(b[i] + b[i + 1]) / 2, b[i + 1] - b[i]]); return out; };
  const FIXED_DRAWS = { toes: .5, blaze: .99 };
  /* general enumeration of one label function over some loci and draws */
  function enumerate(dist, loci, draws, fn) {
    const acc = new Map(), add = (label, q) => { if (label === null || label === undefined) return; acc.set(label, (acc.get(label) || 0) + q); };
    const bandLists = draws.map(bandsOf);
    for (const sex of ['F', 'M']) {
      const per = loci.map(k => dist(k, sex));
      const rec = (i, g, q) => {
        if (q === 0) return;
        if (i === loci.length) { const walk = (j, force, w) => { if (j === draws.length) { add(fn(P.pheno({ id: '', seed: 'odds', sex, g }, force), sex), q * .5 * w); return; }
            for (const [u, bw] of bandLists[j]) walk(j + 1, Object.assign({}, force, { [draws[j]]: u }), w * bw); };
          walk(0, Object.assign({ white: .5, eyes: .99 }, FIXED_DRAWS), 1); return; }
        for (const [pair, pq] of per[i]) rec(i + 1, G.setPair(g, loci[i], pair), q * pq);
      };
      rec(0, PLAIN[sex], 1);
    }
    return acc;
  }
  /* an additive trait: convolve the per-locus counts (the father's copy weighted for paternal traits) */
  function traitDist(dist, T) {
    let d = new Map([[0, 1]]);
    for (const k of T.loci) { const oc = dist(k, 'F'), next = new Map();
      for (const [n0, p0] of d) for (const [pair, q] of oc) { const n = (pair[0] === '0') + (T.paternal ? T.paternal : 1) * (pair[1] === '0'); next.set(n0 + n, (next.get(n0 + n) || 0) + p0 * q); }
      d = next; }
    const acc = new Map(); for (const [n, p] of d) acc.set(T.levels[n], (acc.get(T.levels[n]) || 0) + p); return acc;
  }
  /* eyes: whether an override applies (moonlit, blue, aqua, odd) reads X, K, C, Db and two draws; otherwise the
     additive score decides, so the score is convolved in instead of enumerating 27 more combinations each time */
  function eyeDist(dist) {
    let score = new Map([[0, 1]]);
    for (const k of ['E1', 'E2', 'E3']) { const next = new Map(); for (const [s0, p0] of score) for (const [pair, q] of dist(k, 'F')) { const n = (pair[0] === '0') + (pair[1] === '0'); next.set(s0 + n, (next.get(s0 + n) || 0) + p0 * q); } score = next; }
    const over = enumerate(dist, ['X', 'K', 'C', 'Db'], ['white', 'eyes'], p => p.lucid ? 'moonlit' : p.odd ? 'odd eyes' : p.eyes === 'blue' || p.eyes === 'aqua' ? p.eyes : 'score');
    const acc = new Map(); for (const [label, p] of over) { if (label !== 'score') acc.set(label, (acc.get(label) || 0) + p); else for (const [sc, q] of score) { const e = P.EYE_SCALE[sc]; acc.set(e, (acc.get(e) || 0) + p * q); } }
    return acc;
  }
  const sorted = acc => [...acc.entries()].map(([label, p]) => ({ label, p })).filter(x => x.p > 1e-15).sort((a, b) => b.p - a.p);
  function layerDist(dist, key) { const L = P.LAYERS[key]; if (L.trait) return sorted(traitDist(dist, L.trait)); if (key === 'eyes') return sorted(eyeDist(dist)); return sorted(enumerate(dist, L.loci, L.draws, L.label)); }
  /* the exact chance of every label of every layer, for one kitten of dam x sire */
  function pairOdds(dam, sire, only) {
    const dist = pairDist(dam, sire), o = { sex: [{ label: 'queen', p: .5 }, { label: 'tom', p: .5 }] };
    for (const key of only || Object.keys(P.LAYERS)) o[key] = layerDist(dist, key);
    o.carries = carryOdds(dam, sire, dist);
    return o;
  }
  const CARRY_LOCUS = { lucid: 'X', point: 'C', sepia: 'C', longhair: 'L', dilute: 'D', cinnamon: 'B', chocolate: 'B', solid: 'A', 'classic swirls': 'T', gloves: 'K', amber: 'Am', 'salt and pepper': 'Sk', 'Cornish curl': 'Cr', 'Devon curl': 'Dr' };
  function carryOdds(dam, sire, dist) {
    const raw = G.pairStr; const out = [];
    for (const [label, k] of Object.entries(CARRY_LOCUS)) { let p = 0; const l = LOCI[LI[k]], m = alleles(dam.g, k), d = alleles(sire.g, k);
      for (const sex of ['F', 'M']) for (const a of m) for (const b of d) { const g = G.setPair(PLAIN[sex], k, raw(a, b)); if (P.carries({ sex, g }).includes(label)) p += .5 / (m.length * d.length); }
      if (p > 0) out.push({ label, p }); }
    return out.sort((a, b) => b.p - a.p);
  }
  /* the exact share of every label among strays drawn from allele frequencies (freqOf(k) -> array) */
  function shares(freqOf, only) { const dist = poolDist(freqOf), o = {}; for (const key of only || Object.keys(P.LAYERS)) o[key] = layerDist(dist, key); return o; }
  /* the chance that one kitten matches every label in want ({layer: label}), exactly and jointly */
  function wantChance(dam, sire, want) {
    const keys = Object.keys(want), loci = [...new Set(keys.flatMap(k => P.LAYERS[k].loci))], draws = [...new Set(keys.flatMap(k => P.LAYERS[k].draws))];
    const acc = enumerate(pairDist(dam, sire), loci, draws, p => keys.every(k => P.LAYERS[k].label(p) === want[k]) ? 'y' : 'n'); return acc.get('y') || 0;
  }
  return { PLAIN, pairDist, poolDist, enumerate, traitDist, eyeDist, layerDist, pairOdds, carryOdds, shares, wantChance, CARRY_LOCUS };
});
