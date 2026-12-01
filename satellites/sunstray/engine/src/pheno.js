/* SUNSTRAY engine: PHENOTYPE (what a cat looks like, from its genes plus its seed). Pure. Needs genome.js.
   pheno(cat, force?) -> a plain object. force = { white: u, eyes: u, ... } replaces a seed draw by a fixed number
   in [0,1); the exact-odds code uses it to walk every band of every draw (no id bytes are read anywhere). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./genome.js'));
  else root.SUNSTRAY = Object.assign(root.SUNSTRAY || {}, factory(root.SUNSTRAY));
})(typeof self !== 'undefined' ? self : this, function (G) {
  'use strict';
  const { LI, alleles, seedU, traitLevels, TRAITS, TRAIT_BY } = G;
  const EUM_NAMES = [['black', 'blue'], ['chocolate', 'lilac'], ['cinnamon', 'fawn']];
  const EYE_SCALE = ['green', 'yellow green', 'hazel', 'yellow', 'gold', 'amber', 'copper'];
  const WHITE_GRADES = ['', 'locket', 'mitted', 'tuxedo', 'bicolor', 'harlequin', 'van'];
  /* WHITE IS GENETIC AND INDIVIDUAL. The KIT genotype sets the range, the seed sets where this cat falls in it.
     [grade, u from, u to, white share from, white share to]. One copy of white spotting: under half white;
     two copies: about half to nearly all (the usual teaching rule; the shares inside each range are design numbers). */
  const WHITE_ONE = [[1, 0, .2, .02, .06], [2, .2, .4, .06, .15], [3, .4, .75, .15, .35], [4, .75, 1, .35, .5]];
  const WHITE_TWO = [[4, 0, .2, .4, .55], [5, .2, .6, .55, .8], [6, .6, 1, .8, .95]];
  /* EYES that follow white (game numbers; the report found no survey): dominant white 22% odd, 27% blue;
     high white (harlequin, van) 10% odd, 9% blue; dominant blue eyes (PAX3) blue, 10% odd. */
  const EYE_W = [.22, .49], EYE_HI = [.10, .19], EYE_DBE = .10;
  /* the breakpoints of every seed draw that changes a LABEL (exact odds enumerate the bands between them) */
  const DRAW_BANDS = { white: [0, .2, .4, .6, .75, 1], eyes: [0, .10, .19, .22, .49, 1] };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  function pheno(cat, force) {
    const g = cat.g, A = k => alleles(g, k), dom = k => Math.min(...A(k)), hom = (k, i) => A(k).every(x => x === i), count = (k, i) => A(k).filter(x => x === i).length;
    const U = what => force && force[what] !== undefined ? force[what] : seedU(cat.seed || cat.id || '', what);
    const p = { sex: cat.sex };
    p.lucid = hom('X', 1);
    p.traits = traitLevels(g);
    // --- KIT: W > Ws > w > wg (gloves, recessive)
    const K = A('K'), nWs = count('K', 1);
    p.white = K.includes(0);
    p.gloves = !p.white && nWs === 0 && K.every(x => x === 3);
    p.wg = 0; p.whiteFrac = 0;
    if (p.white) p.whiteFrac = 1;
    else if (nWs) { const u = U('white'), band = nWs === 1 ? WHITE_ONE : WHITE_TWO; let b = band[band.length - 1];
      for (const x of band) if (u < x[2]) { b = x; break; }
      p.wg = b[0]; p.whiteFrac = b[3] + (b[4] - b[3]) * clamp((u - b[1]) / (b[2] - b[1]), 0, 1); }
    else if (p.gloves) p.whiteFrac = .03;
    // --- pigment
    p.dilute = hom('D', 1);
    p.amber = hom('Am', 1);                                  // MC1R: e/e turns black-based pigment to amber with age (orange is unaffected)
    p.eum = p.amber ? (p.dilute ? 'light amber' : 'amber') : EUM_NAMES[dom('B')][p.dilute ? 1 : 0];
    const O = A('O'), nO = O.filter(x => x === 0).length;
    p.orange = nO === O.length ? 'full' : nO > 0 ? 'tortie' : 'none';
    p.org = p.dilute ? 'cream' : 'red';
    // --- pattern
    p.agouti = dom('A') === 0;
    p.tabby = p.orange === 'full' || p.agouti;               // orange shows its tabby markings whatever agouti says
    p.ticked = count('Ti', 0);
    p.classic = hom('T', 1);
    p.spotted = dom('Sp') === 0 && !p.classic;
    p.pattern = p.ticked ? 'ticked' : p.spotted ? 'spotted' : p.classic ? 'classic' : 'mackerel';
    p.inhib = dom('I') === 0;
    const C = A('C'); p.cp = C.includes(0) ? null : C[0] === 2 ? 'point' : C[1] === 1 ? 'sepia' : 'mink';
    p.long = hom('L', 1);
    p.rex = hom('Cr', 1) && hom('Dr', 1) ? 'both' : hom('Cr', 1) ? 'cornish' : hom('Dr', 1) ? 'devon' : null;
    p.salmiak = hom('Sk', 1);
    p.dbe = dom('Db') === 0;
    p.curl = dom('Cu') === 0;
    p.bob = count('Jb', 0);                                  // HES7, dominant with dosage: 1 = short kinked tail, 2 = shorter pom-pom
    p.poly = dom('Pd') === 0;
    p.polyWhere = p.poly ? (U('toes') < .7 ? 'front paws' : 'all four paws') : null;   // variable expressivity, front paws mostly
    // --- what shows (lucid > dominant white > everything else)
    const hidden = p.lucid || p.white;
    p.showCp = hidden ? null : p.cp; p.showPoint = !!p.showCp;
    p.showTortie = p.orange === 'tortie' && !hidden;
    p.showTabby = p.tabby && !hidden;
    p.showWg = hidden ? 0 : p.wg;
    p.showGloves = p.gloves && !hidden;
    p.showSalmiak = p.salmiak && !hidden;
    p.showAmber = p.amber && !hidden && p.orange !== 'full' && !p.showCp;
    p.silver = !p.inhib || hidden || p.showCp ? null : p.orange === 'full' ? 'cameo' : p.agouti ? 'silver' : 'smoke';
    // --- eyes: polygenic green..copper; blue only from point, white, high white or dominant blue eyes
    p.eyeScore = ['E1', 'E2', 'E3'].reduce((n, k) => n + count(k, 0), 0);
    p.eyeGene = EYE_SCALE[p.eyeScore];
    p.eyeShade = p.eyeScore + (seedU(cat.seed || cat.id || '', 'eyeshade') - .5) * .8;   // siblings with one score still differ a little
    p.odd = false; p.eyes = p.eyeGene;
    const eu = U('eyes');
    if (p.lucid) p.eyes = 'moon';
    else if (p.cp === 'point') p.eyes = 'blue';
    else if (p.white) { if (eu < EYE_W[0]) p.odd = true; else if (eu < EYE_W[1]) p.eyes = 'blue'; }
    else if (p.dbe) { if (eu < EYE_DBE) p.odd = true; else p.eyes = 'blue'; }
    else if (p.wg >= 5) { if (eu < EYE_HI[0]) p.odd = true; else if (eu < EYE_HI[1]) p.eyes = 'blue'; }
    if (p.cp === 'mink' && p.eyes !== 'blue' && !p.odd && !p.lucid) p.eyes = 'aqua';
    p.oddSide = p.odd ? (seedU(cat.seed || cat.id || '', 'oddside') < .5 ? 'left' : 'right') : null;   // which eye is the blue one
    p.eyeText = p.lucid ? 'moonlit eyes' : p.odd ? 'odd eyes (blue and ' + (p.cp === 'mink' ? 'aqua' : p.eyeGene) + ')' : p.eyes + ' eyes';
    // --- where white reaches the nose and paws (the seed decides; more white, likelier)
    p.whiteNose = p.white || (p.whiteFrac > 0 && !p.gloves && U('blaze') < clamp((p.whiteFrac - .1) * 1.6, 0, .95));
    p.whitePaws = p.white || p.gloves || p.whiteFrac >= .06;
    p.tail = p.bob === 2 ? 'pom-pom tail' : p.bob === 1 ? 'short kinked tail' : TRAIT_BY.tailLen.levels[p.traits.tailLen] + ' tail';
    p.coatKey = p.lucid ? 'lucid' : p.white ? 'white' : p.showCp ? p.showCp : p.showTortie ? (p.showWg >= 3 ? 'calico' : 'tortie')
      : p.silver === 'smoke' ? 'smoke' : p.silver === 'silver' ? 'silver' : p.orange === 'full' ? p.org : p.eum;
    p.leather = leatherOf(p);
    p.desc = describeCat(p);
    p.accidents = accidentsOf(cat, p);
    return p;
  }

  /* ---------- nose leather and paw pads (corrected table; show-standard colours are a simplification: real cats vary) ----------
     CFA American Shorthair standard as checked in the genetics report: brown tabby brick red nose, black or brown pads;
     silver tabby brick red nose, black pads; red tabby brick red both; BLUE TABBY OLD ROSE nose, ROSE pads; cream tabby
     pink both; cameo rose both. Cinnamon pink, fawn pink and amber pink are unverified (NOTES "facts to check"). */
  const SOLID_LEATHER = { black: ['black', 'black'], blue: ['slate blue', 'blue'], chocolate: ['chocolate brown', 'rosy brown'], lilac: ['lavender pink', 'lavender pink'],
    cinnamon: ['cinnamon pink', 'cinnamon pink'], fawn: ['fawn pink', 'fawn pink'], amber: ['pink', 'pink'], 'light amber': ['pink', 'pink'] };
  const POINT_LEATHER = { black: ['seal brown', 'seal brown'], blue: ['slate', 'slate'], chocolate: ['cinnamon pink', 'cinnamon pink'], lilac: ['lavender pink', 'lavender pink'],
    cinnamon: ['cinnamon pink', 'cinnamon pink'], fawn: ['fawn pink', 'fawn pink'], amber: ['pink', 'pink'], 'light amber': ['pink', 'pink'] };
  function leatherOf(p) {
    let nose, pads;
    if (p.lucid) { nose = 'midnight'; pads = 'midnight'; }
    else if (p.white) { nose = 'pink'; pads = 'pink'; }
    else if (p.showCp) { const base = p.orange === 'full' ? (p.dilute ? ['pink', 'pink'] : ['flesh pink', 'flesh pink']) : POINT_LEATHER[p.eum]; nose = base[0]; pads = base[1];
      if (p.showTortie) { nose = 'mottled ' + nose + ' and pink'; pads = 'mottled ' + pads + ' and pink'; } }
    else if (p.orange === 'full') { if (p.silver === 'cameo') { nose = 'rose'; pads = 'rose'; } else if (p.dilute) { nose = 'pink'; pads = 'pink'; } else { nose = 'brick red'; pads = 'brick red'; } }
    else if (p.showTortie) { const s = SOLID_LEATHER[p.eum]; nose = 'mottled ' + s[0] + ' and pink'; pads = 'mottled ' + s[1] + ' and pink'; }
    else if (p.showTabby) {
      if (p.eum === 'black') { nose = 'brick red rimmed black'; pads = 'black'; }
      else if (p.eum === 'blue') { nose = 'old rose rimmed blue'; pads = 'rose'; }
      else { const s = SOLID_LEATHER[p.eum]; nose = s[0]; pads = s[1]; }
    } else { const s = SOLID_LEATHER[p.eum]; nose = s[0]; pads = s[1]; }
    if (!p.white && !p.lucid) { if (p.whiteNose) nose = 'pink'; if (p.whitePaws) pads = p.showWg >= 3 || p.showGloves ? 'pink' : 'pink and ' + pads; }
    return { nose, pads };
  }

  /* ---------- the accidents of growing (all from the SEED; the art reads these, never the genes) ---------- */
  function accidentsOf(cat, p) {
    const s = cat.seed || cat.id || '', u = w => seedU(s, w);
    return {
      stripeSeed: G.hash32(s + '/stripes'), whiteSeed: G.hash32(s + '/whitemap'), patchSeed: G.hash32(s + '/patches'),
      orangeShare: p.showTortie ? .3 + .4 * u('xratio') : null,   // a tortie's own X-inactivation ratio, 30 to 70% orange
      tortiePatches: p.showTortie ? Math.round(p.showWg >= 3 ? 6 + 6 * u('npatch') : 40 + 40 * u('npatch')) : 0,   // more white, fewer and bigger patches
      blaze: p.whiteNose, whiteFrac: p.whiteFrac, ghost: u('ghost'), tailSide: u('tailside') < .5 ? 'left' : 'right',
    };
  }

  /* ---------- the plain name of a cat (cat-fancy words, North American dialect) ---------- */
  function describeCat(p) {
    const d = [];
    if (p.long) d.push('Longhair');
    if (p.lucid) d.push('lucid');
    else if (p.white) d.push('white');
    else {
      const wg = p.showWg, tort = p.showTortie, tab = p.showTabby, pat = p.ticked === 1 ? 'ticked' : p.pattern;
      const eumP = p.eum === 'black' ? 'seal' : p.eum;
      let wSuffix = ['', 'with white locket', 'with white mittens', 'and white', 'bicolor', 'harlequin', 'van'][wg];
      if (p.showCp) {
        if (p.orange === 'full') d.push(p.org + (p.agouti ? ' lynx ' : ' ') + p.showCp);
        else if (tort) d.push((p.eum === 'blue' && !p.agouti ? 'blue-cream' : eumP + (p.agouti ? ' torbie' : ' tortie')) + ' ' + p.showCp);
        else d.push(eumP + (p.agouti ? ' lynx ' : ' ') + p.showCp);
      } else if (tort) {
        const cal = wg >= 3;
        if (p.agouti) { const col = p.eum === 'black' ? '' : p.eum === 'blue' && cal ? 'dilute ' : p.eum + ' ';
          d.push((cal && p.eum === 'blue' ? col : '') + (p.silver ? 'silver ' : '') + (cal && p.eum === 'blue' ? '' : col) + pat + (cal ? ' caliby' : ' torbie')); }
        else { const base = cal ? (p.eum === 'black' ? 'calico' : p.eum === 'blue' ? 'dilute calico' : p.eum + ' calico')
          : (p.eum === 'black' ? 'tortoiseshell' : p.eum === 'blue' ? 'blue-cream' : p.eum + ' tortie');
          d.push(base + (p.silver ? ' smoke' : '')); }
        if (cal && wg < 5) wSuffix = '';
      } else if (p.orange === 'full') d.push((p.silver ? (p.dilute ? 'cream cameo' : 'cameo') : p.org) + ' ' + pat + ' tabby');
      else if (tab) d.push((p.eum === 'black' ? (p.silver ? 'silver' : 'brown') : p.eum + (p.silver ? ' silver' : '')) + ' ' + pat + ' tabby');
      else { d.push(p.eum + (p.silver ? ' smoke' : '')); if (wg === 3) wSuffix = 'tuxedo'; }
      if (wSuffix) d.push(wSuffix);
      if (p.showGloves) d.push('with white gloves');
    }
    let s = d.join(' '); s = s[0].toUpperCase() + s.slice(1);
    const ex = [];
    if (p.showSalmiak) ex.push('salt-and-pepper coat');
    if (p.rex) ex.push(p.rex === 'both' ? 'curly coat (both curl genes)' : p.rex === 'cornish' ? 'Cornish curly coat' : 'Devon curly coat');
    if (p.curl) ex.push('curled ears'); if (p.bob) ex.push(p.bob === 2 ? 'pom-pom tail' : 'short kinked tail'); if (p.poly) ex.push('extra toes');
    return s + (ex.length ? ', ' + ex.join(', ') : '');
  }

  /* hidden recessives a cat carries without showing */
  function carries(cat) {
    const out = [], A = k => alleles(cat.g, k), het = (k, i) => { const a = A(k); return a.length === 2 && a[0] !== a[1] && a.includes(i); };
    if (het('X', 1)) out.push('lucid');
    const C = A('C'); if (C[0] === 0 && C[1] === 2) out.push('point'); if (C[0] === 0 && C[1] === 1) out.push('sepia');
    if (het('L', 1)) out.push('longhair'); if (het('D', 1)) out.push('dilute');
    if (A('B').includes(2) && Math.min(...A('B')) < 2) out.push('cinnamon'); if (A('B').includes(1) && Math.min(...A('B')) < 1) out.push('chocolate');
    if (het('A', 1)) out.push('solid'); if (het('T', 1)) out.push('classic swirls');
    const K = A('K'); if (K.includes(3) && !K.every(x => x === 3)) out.push('gloves');
    if (het('Am', 1)) out.push('amber'); if (het('Sk', 1)) out.push('salt and pepper'); if (het('Cr', 1)) out.push('Cornish curl'); if (het('Dr', 1)) out.push('Devon curl');
    return out;
  }

  /* Plain-language "why this cat looks like this": 2 to 6 short sentences, most distinctive first. */
  function explain(cat) {
    const p = pheno(cat), A = k => alleles(cat.g, k), F = cat.sex === 'F', she = F ? 'she' : 'he', She = F ? 'She' : 'He';
    const out = [], say = s => out.push(s);
    const under = keys => { let g = cat.g; for (const [k, pair] of keys) g = G.setPair(g, k, pair); return pheno({ id: cat.id, seed: cat.seed, sex: cat.sex, g }).desc.toLowerCase(); };
    if (p.lucid) { say('Two copies of the lucid gene (invented for Clowder, not a real cat gene) turn the coat into night sky and hide every other colour gene.');
      say('Underneath, ' + she + ' is genetically ' + under([['X', '00']]) + ', and can pass that on to kittens.'); }
    else if (p.white) { say('One copy of dominant white (W) is enough to cover every other colour and pattern.');
      say('Underneath, ' + she + ' is genetically ' + under([['K', '22']]) + ', and can pass that on to kittens.');
      if (p.odd || p.eyes === 'blue') say('Dominant white can also leave an iris without pigment, which is where ' + (p.odd ? 'the odd eyes' : 'the blue eyes') + ' come from. White cats with blue eyes are at higher risk of deafness.'); }
    else {
      if (p.showTortie) say("One orange and one non-orange X make a tortie; only queens have two X's.");
      else if (p.orange === 'full') say(F ? 'Both of her X chromosomes carry orange, so she is ' + p.org + ' all over. Queens need two copies.' : 'His single X chromosome carries orange, so he is ' + p.org + ' all over. Toms need only one copy.');
      const bi = Math.min(...A('B'));
      if (p.orange !== 'full' && !p.amber) { if (bi === 1) say('Two chocolate alleles lighten black to chocolate.'); if (bi === 2) say('Two copies of cinnamon, the rarest pigment allele, lighten black to cinnamon.'); }
      if (p.showAmber) say('Two copies of amber (MC1R) turn the black pigment warm with age: amber kittens are born dark.');
      if (p.dilute) { const e = { blue: 'black out to blue', lilac: 'chocolate out to lilac', fawn: 'cinnamon out to fawn', 'light amber': 'amber out to light amber' }[p.eum] || 'the colour';
        say('Two copies of dilute wash ' + (p.orange === 'full' ? 'red out to cream' : p.showTortie ? e + ' and red out to cream' : e) + '.'); }
      if (p.showCp === 'point') say('Two point alleles make pigment heat-sensitive, so colour develops on the cool ears, face, paws and tail. The same gene makes the eyes blue.');
      if (p.showCp === 'mink') say('One sepia and one point allele meet halfway: mink, with a soft mask and aqua eyes.');
      if (p.showCp === 'sepia') say('Two sepia alleles darken the points only a little, so the body stays nearly full colour.');
      if (p.showTabby) {
        if (p.orange === 'full' && !p.agouti) say('Orange always shows its tabby markings, even on a cat whose agouti genes say solid.');
        if (p.showCp) { if (p.agouti) say('Agouti puts tabby bars on the points, which is called a lynx point.'); }
        else if (p.ticked === 2) say('Two copies of Ticked erase the stripes, leaving a flecked coat.');
        else if (p.ticked === 1) say('One copy of Ticked clears the body stripes but leaves bars on the legs, tail and face.');
        else if (p.pattern === 'spotted') say('A spotted modifier breaks mackerel stripes into spots. (A game simplification: the real genes are not known.)');
        else if (p.pattern === 'classic') say('Two copies of the blotched allele turn narrow stripes into broad swirls.');
      } else if (!p.showCp && !p.showTortie) say('Two copies of non-agouti hide the tabby pattern, giving a solid coat.');
      if (p.silver === 'silver') say('One copy of Inhibitor strips the warm colour from between the stripes, leaving silver.');
      if (p.silver === 'smoke') say('One copy of Inhibitor bleaches the base of each hair: on a solid coat that is smoke.');
      if (p.silver === 'cameo') say('One copy of Inhibitor pales the ground under the red stripes: cameo.');
      if (p.showWg) say((A('K')[0] === 1 && A('K')[1] === 1 ? 'Two copies of white spotting give a lot of white' : 'One copy of white spotting gives some white') + '; where in that range a cat falls is down to how it grew (here: ' + WHITE_GRADES[p.showWg] + ').');
      if (p.showGloves) say('Two copies of the gloving version of KIT give white feet only, cut off sharply.');
      if (p.showSalmiak) say('Two copies of salt and pepper (a change near KIT, found in Finnish cats) leave each hair dark at the root and white at the tip.');
      if (p.dbe) say('One copy of dominant blue eyes (PAX3) gives blue eyes on an ordinarily coloured cat.');
    }
    if (p.rex) say(p.rex === 'both' ? 'Two copies of both curl genes, Cornish and Devon, give a curly coat.' : 'Two copies of the ' + (p.rex === 'cornish' ? 'Cornish (LPAR6)' : 'Devon (KRT71)') + ' curl gene give a wavy coat.');
    if (p.long) say('Two copies of the recessive longhair allele give the long coat.');
    if (p.curl) say('One copy of Curl is enough to curl the ears back. It is harmless.');
    if (p.bob) say(p.bob === 2 ? 'Two copies of the Japanese bobtail gene (HES7) give a very short pom-pom tail. It is harmless.' : 'One copy of the Japanese bobtail gene (HES7) shortens and kinks the tail. It is harmless.');
    if (p.poly) say('One copy of Polydactyl adds extra toes, here on the ' + p.polyWhere + '.');
    if (!p.lucid && !p.odd && !['blue', 'aqua'].includes(p.eyes)) say('Eye colour adds up from several small genes: ' + p.eyeScore + ' of 6 pigment alleles, which gives ' + p.eyes + ' eyes.');
    if (out.length < 2) say(She + ' may still carry hidden recessives that show up in kittens.');
    return out.slice(0, 6);
  }

  /* ---------- the LAYERS: one label per visible layer. The vocabulary shared by odds, rarity, field notes and
     "what carried on". loci = what the label depends on; draws = seed draws it depends on. ---------- */
  const tint = p => p.lucid ? 'lucid' : p.white ? 'all white' : p.orange === 'full' ? p.org : p.orange === 'tortie' ? (p.dilute ? 'blue-cream' : 'tortie') : p.eum;
  const LAYERS = {
    colour: { name: 'Colour', group: 'coat', loci: ['X', 'K', 'B', 'D', 'O', 'Am'], draws: [], label: tint },
    pattern: { name: 'Pattern', group: 'coat', loci: ['X', 'K', 'A', 'O', 'T', 'Sp', 'Ti'], draws: [], label: p => p.lucid || p.white ? null : p.showTabby ? (p.ticked === 2 ? 'ticked tabby' : p.ticked === 1 ? 'ticked tabby with bars' : p.pattern + ' tabby') : 'solid' },
    points: { name: 'Points', group: 'coat', loci: ['X', 'K', 'C'], draws: [], label: p => p.lucid || p.white ? null : p.showCp || 'none' },
    silver: { name: 'Silver', group: 'coat', loci: ['X', 'K', 'C', 'I', 'A', 'O'], draws: [], label: p => p.lucid || p.white ? null : p.silver || 'none' },
    white: { name: 'White', group: 'coat', loci: ['X', 'K'], draws: ['white'], label: p => p.lucid || p.white ? null : p.showWg ? WHITE_GRADES[p.showWg] : p.showGloves ? 'white gloves' : 'none' },
    salt: { name: 'Salt and pepper', group: 'coat', loci: ['X', 'K', 'Sk'], draws: [], label: p => p.lucid || p.white ? null : p.showSalmiak ? 'salt and pepper' : 'none' },
    coat: { name: 'Coat', group: 'coat', loci: ['L', 'Cr', 'Dr'], draws: [], label: p => (p.long ? 'long' : 'short') + (p.rex === 'both' ? ' curly coat' : p.rex === 'cornish' ? ' Cornish curly coat' : p.rex === 'devon' ? ' Devon curly coat' : 'hair') },
    curl: { name: 'Ear curl', group: 'ears', loci: ['Cu'], draws: [], label: p => p.curl ? 'curled ears' : 'straight ears' },
    tail: { name: 'Tail', group: 'tail', loci: ['Jb'], draws: [], label: p => p.bob === 2 ? 'pom-pom tail' : p.bob === 1 ? 'short kinked tail' : 'full tail' },
    toes: { name: 'Toes', group: 'paws', loci: ['Pd'], draws: [], label: p => p.poly ? 'extra toes' : 'usual toes' },
    eyes: { name: 'Eyes', group: 'eyes', loci: ['X', 'K', 'C', 'Db', 'E1', 'E2', 'E3'], draws: ['white', 'eyes'], label: p => p.lucid ? 'moonlit' : p.odd ? 'odd eyes' : p.eyes },
  };
  for (const T of TRAITS) LAYERS[T.k] = { name: T.name, group: T.group, loci: T.loci, draws: [], trait: T, label: p => T.levels[p.traits[T.k]] };
  function layersOf(p) { const o = {}; for (const k in LAYERS) o[k] = LAYERS[k].label(p); return o; }

  return { EUM_NAMES, EYE_SCALE, WHITE_GRADES, WHITE_ONE, WHITE_TWO, DRAW_BANDS, pheno, leatherOf, describeCat, carries, explain, LAYERS, layersOf };
});
