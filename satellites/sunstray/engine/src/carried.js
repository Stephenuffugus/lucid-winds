/* SUNSTRAY engine: WHAT CARRIED ON. Pure. Needs genome.js, pheno.js.
   carriedOn(kitten, dam, sire) -> data a screen can show: the two or three most visible things the kitten took from
   each parent, and anything new that both parents carried hidden, ordered so the visible, surprising things come first.
   It compares what SHOWS (the layers of pheno), so it never claims an invisible gene as a look. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./genome.js'), require('./pheno.js'));
  else root.SUNSTRAY = Object.assign(root.SUNSTRAY || {}, factory(root.SUNSTRAY, root.SUNSTRAY));
})(typeof self !== 'undefined' ? self : this, function (G, P) {
  'use strict';
  const { alleles } = G;
  /* how much a layer shows at a glance (a screen's first line should be the coat, not the whiskers) and its short noun */
  const SHOW = {
    colour: [10, 'coat colour'], pattern: [9, 'pattern'], points: [9, 'points'], white: [8, 'white markings'], silver: [7, 'silver'], salt: [7, 'salt-and-pepper coat'],
    coat: [7, 'coat'], eyes: [7, 'eye colour'], tail: [7, 'tail'], curl: [7, 'curled ears'], toes: [6, 'extra toes'],
    earSize: [5, 'ears'], fullness: [4, 'ruff'], build: [4, 'build'], tufts: [4, 'ear tufts'], muzzle: [4, 'muzzle'], legs: [3, 'legs'], tailLen: [3, 'tail length'],
    earTip: [3, 'ear tips'], earSet: [3, 'ear set'], eyeShape: [3, 'eye shape'], eyeSize: [2, 'eye size'], noseShape: [2, 'nose'], noseSize: [2, 'nose size'],
    whiskers: [2, 'whiskers'], eyeSpace: [2, 'eye spacing'], eyeTilt: [2, 'eye tilt'], carriage: [2, 'tail carriage'],
    pitch: [2, 'voice'], length: [1, 'long calls'], trill: [2, 'trill'], rasp: [1, 'husky voice'], bold: [2, 'boldness'], play: [1, 'playfulness'], cuddle: [1, 'cuddliness'], chat: [1, 'chattiness'],
  };
  /* looks that are a surprise in themselves (uncommon in strays everywhere) */
  const SPECIAL = /point|mink|sepia|silver|smoke|cameo|salt|curly|curled|kinked|pom-pom|extra toes|odd|blue|aqua|amber|cinnamon|chocolate|lilac|fawn|ticked|gloves|van|harlequin|lucid|all white/;
  /* the hidden recessives: how a kitten SHOWS each one (two copies) and which layer then changes */
  const RECESSIVE = {
    dilute: [g => hom(g, 'D', 1), 'colour'], chocolate: [g => Math.min(...alleles(g, 'B')) === 1, 'colour'], cinnamon: [g => hom(g, 'B', 2), 'colour'],
    solid: [g => hom(g, 'A', 1), 'pattern'], 'classic swirls': [g => hom(g, 'T', 1), 'pattern'], longhair: [g => hom(g, 'L', 1), 'coat'],
    point: [g => hom(g, 'C', 2), 'points'], sepia: [g => alleles(g, 'C').every(x => x > 0) && alleles(g, 'C').includes(1), 'points'],
    gloves: [g => hom(g, 'K', 3), 'white'], amber: [g => hom(g, 'Am', 1), 'colour'], 'salt and pepper': [g => hom(g, 'Sk', 1), 'salt'],
    'Cornish curl': [g => hom(g, 'Cr', 1), 'coat'], 'Devon curl': [g => hom(g, 'Dr', 1), 'coat'], lucid: [g => hom(g, 'X', 1), 'colour'],
  };
  /* an ABSENT look (no white, usual toes) is passed on too, but it is not a sight: worded "like her father", ranked low */
  const ABSENT = { white: ['none', 'no white'], points: ['none', 'no points'], silver: ['none', 'no silver'], salt: ['none', 'no salt and pepper'],
    toes: ['usual toes', 'usual toes'], curl: ['straight ears', 'straight ears'], tail: ['full tail', 'a full tail'], coat: ['shorthair', 'a short coat'] };
  function hom(g, k, i) { return alleles(g, k).every(x => x === i); }
  /* coarse classes where the seed (not the genes) moves the exact label: white amount, odd or blue eyes */
  const coarse = (key, label) => key === 'white' ? (label === 'none' ? 'none' : label === 'white gloves' ? 'gloves' : 'white') : key === 'eyes' && /odd|blue/.test(label) ? 'blue-ish' : label;
  function carriedOn(kitten, dam, sire) {
    const pk = P.pheno(kitten), Lk = P.layersOf(pk), Ld = dam ? P.layersOf(P.pheno(dam)) : null, Ls = sire ? P.layersOf(P.pheno(sire)) : null;
    const she = kitten.sex === 'F' ? 'her' : 'his', items = [];
    const push = (it) => { it.score = +(it.score).toFixed(2); items.push(it); };
    // 1. new: both parents carried it hidden, and the kitten shows it
    const cd = dam ? P.carries(dam) : [], cs = sire ? P.carries(sire) : [], newLayers = new Set();
    for (const name in RECESSIVE) { const [shows, layer] = RECESSIVE[name]; if (!cd.includes(name) || !cs.includes(name) || !shows(kitten.g) || Lk[layer] === null) continue;
      if (Lk[layer] === Ld[layer] || Lk[layer] === Ls[layer]) continue;   // it shows exactly like a parent: not new to the eye
      newLayers.add(layer);
      push({ kind: 'new', from: 'both', layer, look: Lk[layer], carried: name, text: 'new: ' + (SHOW[layer] ? Lk[layer] : name) + ', both parents carried it', score: (SHOW[layer] || [5])[0] * 1.8 + (SPECIAL.test(Lk[layer]) ? 3 : 0) }); }
    // 2. from one parent, or a mix of both
    for (const key in SHOW) {
      const k = Lk[key]; if (k === null || k === undefined || newLayers.has(key) || !Ld || !Ls) continue;
      const d = Ld[key], s = Ls[key], w = SHOW[key][0], noun = SHOW[key][1], T = P.LAYERS[key].trait, special = SPECIAL.test(k) ? 2.5 : 0;
      let from = null, kind = 'from';
      if (k === d && k === s) continue;                                       // like both parents: nothing to tell
      if (k === d) from = 'dam'; else if (k === s) from = 'sire';
      else if (T) { const lk = pk.traits[key], ld = T.levels.indexOf(d), ls = T.levels.indexOf(s);
        if (lk > Math.max(ld, ls) || lk < Math.min(ld, ls)) { kind = 'beyond'; from = 'both'; }
        else if (Math.abs(lk - ld) < Math.abs(lk - ls)) from = 'dam'; else if (Math.abs(lk - ls) < Math.abs(lk - ld)) from = 'sire'; else { kind = 'mix'; from = 'both'; } }
      else { const ck = coarse(key, k), cdd = coarse(key, d), css = coarse(key, s);
        if (ck === cdd && ck !== css) from = 'dam'; else if (ck === css && ck !== cdd) from = 'sire'; else { kind = 'mix'; from = 'both'; } }
      const parent = from === 'dam' ? she + ' mother' : from === 'sire' ? she + ' father' : null;
      const absent = ABSENT[key] && ABSENT[key][0] === k;
      if (absent && kind !== 'from') continue;
      if (absent) { push({ kind, from, layer: key, look: k, dam: d, sire: s, text: ABSENT[key][1] + ', like ' + parent, score: w * .3 }); continue; }
      const text = kind === 'from' ? noun + ' from ' + parent : kind === 'beyond' ? noun + ': ' + k + ', past both parents' : noun + ': a mix of both parents';
      const score = kind === 'from' ? w + special : kind === 'beyond' ? w * .9 + special : w * .5 + special * .5;
      push({ kind, from, layer: key, look: k, dam: d, sire: s, text, score });
    }
    items.sort((a, b) => b.score - a.score || (a.layer < b.layer ? -1 : 1));
    const top = f => items.filter(f).slice(0, 3);
    return { fromDam: top(x => x.kind === 'from' && x.from === 'dam'), fromSire: top(x => x.kind === 'from' && x.from === 'sire'),
      hidden: items.filter(x => x.kind === 'new'), other: top(x => x.kind === 'mix' || x.kind === 'beyond'),
      headline: items.filter(x => x.kind === 'new' || x.kind === 'from').slice(0, 4).map(x => x.text) };
  }
  return { carriedOn, SHOW, RECESSIVE };
});
