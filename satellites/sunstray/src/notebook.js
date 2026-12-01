/* SUNSTRAY game: THE NOTEBOOK. What is proved about a cat's hidden genes, and what it may carry and how likely,
   worked out ONLY from what the cat and its family SHOW (it never reads a hidden gene, as a keeper could not).
   Rules: a parent that showed a recessive trait proves the child carries it; a kitten that shows one proves both its
   parents carry it; otherwise a likelihood from the family (founders from the world's allele frequency). Pure. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../engine/src/index.js'));
  else root.SunNotebook = factory(root.SUNSTRAY);
})(typeof self !== 'undefined' ? self : this, function (S) {
  'use strict';
  /* the recessives a keeper can follow: [plain words, locus, allele index, layer it shows in] */
  const GENES = [['long hair', 'L', 1], ['colourpoint', 'C', 2], ['dilute (soft grey or cream)', 'D', 1], ['solid colour (no stripes)', 'A', 1], ['classic swirls', 'T', 1],
    ['chocolate', 'B', 1], ['cinnamon', 'B', 2], ['white gloves', 'K', 3], ['salt and pepper', 'Sk', 1], ['Cornish curls', 'Cr', 1], ['Devon curls', 'Dr', 1], ['amber', 'Am', 1]];
  const ENGINE_NAME = { 'long hair': 'longhair', colourpoint: 'point', 'dilute (soft grey or cream)': 'dilute', 'solid colour (no stripes)': 'solid', 'classic swirls': 'classic swirls', chocolate: 'chocolate', cinnamon: 'cinnamon', 'white gloves': 'gloves', 'salt and pepper': 'salt and pepper', 'Cornish curls': 'Cornish curl', 'Devon curls': 'Devon curl', amber: 'amber' };
  /* does this cat SHOW the trait (two copies, visible)? read from the phenotype the way a keeper would see it */
  function shows(cat, name) {
    const p = S.pheno(cat);
    switch (name) {
      case 'long hair': return !!p.long;
      case 'colourpoint': return p.cp === 'point' && !p.white && !p.lucid;
      case 'dilute (soft grey or cream)': return !!p.dilute && !p.white && !p.lucid;
      case 'solid colour (no stripes)': return !p.agouti && p.orange === 'none' && !p.white && !p.lucid && !p.showCp;
      case 'classic swirls': return !!p.classic && p.showTabby && !p.ticked;
      case 'chocolate': return /chocolate|lilac/.test(p.eum) && p.orange !== 'full' && !p.white && !p.lucid;
      case 'cinnamon': return /cinnamon|fawn/.test(p.eum) && p.orange !== 'full' && !p.white && !p.lucid;
      case 'white gloves': return !!p.showGloves;
      case 'salt and pepper': return !!p.showSalmiak;
      case 'Cornish curls': return p.rex === 'cornish' || p.rex === 'both';
      case 'Devon curls': return p.rex === 'devon' || p.rex === 'both';
      case 'amber': return !!p.showAmber;
    }
    return false;
  }
  const freq = (k, i) => { const l = S.LOCI[S.LI[k]]; return l.f[i] || 0; };
  /* chance a cat passes one copy to a kitten, from what is known about it (memoised per call) */
  function notebook(cat, all) {
    const byId = {}; for (const c of all || []) byId[c.id] = c; byId[cat.id] = cat;
    const kidsOf = id => (all || []).filter(c => c.dam === id || c.sire === id);
    const out = [];
    for (const [name, k, i] of GENES) {
      if (shows(cat, name)) { out.push({ gene: name, status: 'shows', p: 1, why: 'shows it: two copies' }); continue; }
      const memo = {};
      const carrierP = (c, depth) => {   // P(at least one copy | what this cat shows), from the family
        if (!c) return 2 * freq(k, i) / (1 + freq(k, i));
        if (memo[c.id] !== undefined) return memo[c.id];
        if (shows(c, name)) return (memo[c.id] = 2);  // 2 = two copies
        const dam = byId[c.dam], sire = byId[c.sire];
        if ((dam && shows(dam, name)) || (sire && shows(sire, name))) return (memo[c.id] = 1);
        if (kidsOf(c.id).some(x => shows(x, name))) return (memo[c.id] = 1);
        if (depth > 6 || (!dam && !sire)) return (memo[c.id] = 2 * freq(k, i) / (1 + freq(k, i)));
        const pass = x => { if (!x) return freq(k, i); const q = carrierP(x, depth + 1); return q === 2 ? 1 : q * .5; };
        const a = pass(dam), b = pass(sire), het = a * (1 - b) + b * (1 - a), notHom = 1 - a * b;
        return (memo[c.id] = notHom > 0 ? het / notHom : 0);
      };
      const dam = byId[cat.dam], sire = byId[cat.sire];
      const pr = (dam && shows(dam, name)) ? dam : (sire && shows(sire, name)) ? sire : null;
      if (pr) { out.push({ gene: name, status: 'proved', p: 1, why: 'proved: ' + pr.name + ' shows it, so every kitten of ' + (pr.sex === 'F' ? 'hers' : 'his') + ' gets a copy' }); continue; }
      const kit = kidsOf(cat.id).find(x => shows(x, name));
      if (kit) { out.push({ gene: name, status: 'proved', p: 1, why: 'proved by ' + kit.name + ', who shows it: both parents must carry it' }); continue; }
      const p = carrierP(cat, 0);
      if (p >= .02) out.push({ gene: name, status: 'maybe', p, why: (cat.dam || cat.sire ? 'from the family' : 'from strays in general') + ': about ' + Math.round(p * 100) + ' in 100' });
    }
    const order = { proved: 0, maybe: 1, shows: 2 };
    return out.sort((x, y) => order[x.status] - order[y.status] || y.p - x.p);
  }
  return { notebook, shows, GENES, ENGINE_NAME };
});
