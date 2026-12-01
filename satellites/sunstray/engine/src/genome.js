/* SUNSTRAY engine: GENOME v5 (hashing, randomness, the loci, meiosis, share codes, Clowder imports).
   Pure, deterministic, no DOM, no clock. Works with require() in node and as a plain <script> (global SUNSTRAY).
   A cat is { id, seed, sex, g, name, dam, sire }. g is the GENOME (what is inherited); seed is the cat's own
   16-hex "embryo" (the accidents of growing: where white stops, patch layout, stripe layout, eye shade, odd-eye side).
   Nothing genetic is ever read from the seed, and nothing in the genome is drawn from it. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SUNSTRAY = Object.assign(root.SUNSTRAY || {}, factory());
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  /* ---------- hashing and randomness ---------- */
  const SHA_K = (() => { const k = []; let n = 2; const isP = x => { for (let i = 2; i * i <= x; i++) if (x % i === 0) return false; return true; };
    while (k.length < 64) { if (isP(n)) k.push(Math.floor((Math.cbrt(n) % 1) * 4294967296) >>> 0); n++; } return k; })();
  function sha256(str) {
    const bytes = []; const s = unescape(encodeURIComponent(String(str)));
    for (let i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i));
    const bitLen = bytes.length * 8; bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    const hi = Math.floor(bitLen / 4294967296), lo = bitLen >>> 0;
    bytes.push(hi >>> 24 & 255, hi >>> 16 & 255, hi >>> 8 & 255, hi & 255, lo >>> 24 & 255, lo >>> 16 & 255, lo >>> 8 & 255, lo & 255);
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const w = new Array(64), rr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let off = 0; off < bytes.length; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = (bytes[off + i * 4] << 24 | bytes[off + i * 4 + 1] << 16 | bytes[off + i * 4 + 2] << 8 | bytes[off + i * 4 + 3]) >>> 0;
      for (let i = 16; i < 64; i++) { const a = w[i - 15], b = w[i - 2];
        w[i] = (w[i - 16] + (rr(a, 7) ^ rr(a, 18) ^ (a >>> 3)) + w[i - 7] + (rr(b, 17) ^ rr(b, 19) ^ (b >>> 10))) >>> 0; }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + SHA_K[i] + w[i]) >>> 0;
        const t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      for (let i = 0; i < 8; i++) H[i] = (H[i] + [a, b, c, d, e, f, g, h][i]) >>> 0;
    }
    return H.map(x => x.toString(16).padStart(8, '0')).join('');
  }
  function mulberry(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /* independent deterministic stream per (key, purpose); the same construction as Clowder, so imports match */
  function rngFrom(id, salt) { return mulberry(parseInt(sha256(id + '/' + salt).slice(0, 8), 16)); }
  /* a fast non-cryptographic 32-bit hash for map noise (thousands of calls per pool) */
  function hash32(str) { let h = 0x811c9dc5; const s = String(str); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; }
  /* one uniform number in [0,1) for a named accident of a cat's growing, read from its SEED only */
  const seedU = (seed, what) => { const r = mulberry(hash32(seed + '/grow/' + what)); r(); return r(); };

  /* ---------- THE LOCI (v5) ----------
     Two characters per locus, each an allele index into al (index 0 = most dominant; for additive loci index 0 adds).
     The first 40 loci keep Clowder's order and indices (so CL4 cats import cleanly); v5 loci are appended.
     kind: dom (complete dominance series), semi (dosage: one copy and two copies differ), sex (X-linked: a tom
     carries one allele, written "<a>-"), kit (the KIT series), cp (the TYR colourpoint series), add (additive:
     level = number of index-0 alleles), ordered (additive, but the two characters are [from mother, from father],
     not sorted: used for boldness, where the father's copy counts double).
     real: 'real' = the named gene and its inheritance are published; 'simplified' = real trait, the model is a
     stand-in (polygenic traits as a few additive loci); 'invented' = not a real cat gene.
     f = the WORLD DEFAULT frequency (anywhere unsurveyed); every place on the map has its own (world.js). */
  const ADD = (k, name, group) => ({ k, name, al: ['+', '-'], f: [.5, .5], kind: 'add', real: 'simplified', group });
  const ORD = (k, name, group) => ({ k, name, al: ['+', '-'], f: [.5, .5], kind: 'ordered', real: 'simplified', group });
  const LOCI = [
    { k: 'B', name: 'Pigment', al: ['B', 'b', 'bl'], f: [.985, .012, .003], kind: 'dom', real: 'real', group: 'colour', gene: 'TYRP1' },
    { k: 'D', name: 'Dilute', al: ['D', 'd'], f: [.67, .33], kind: 'dom', real: 'real', group: 'colour', gene: 'MLPH' },
    { k: 'A', name: 'Agouti', al: ['A', 'a'], f: [.32, .68], kind: 'dom', real: 'real', group: 'pattern', gene: 'ASIP' },
    { k: 'T', name: 'Tabby', al: ['Mc', 'mc'], f: [.5, .5], kind: 'dom', real: 'real', group: 'pattern', gene: 'Taqpep' },
    { k: 'Sp', name: 'Spotted', al: ['Sp', 'sp'], f: [.1, .9], kind: 'dom', real: 'simplified', group: 'pattern', gene: 'not identified' },
    { k: 'Ti', name: 'Ticked', al: ['Ti', 'ti'], f: [.02, .98], kind: 'semi', real: 'real', group: 'pattern', gene: 'DKK4' },
    { k: 'I', name: 'Inhibitor', al: ['I', 'i'], f: [.04, .96], kind: 'dom', real: 'real', group: 'colour', gene: 'unknown (mapped 2009)' },
    { k: 'O', name: 'Orange', al: ['O', 'o'], f: [.22, .78], kind: 'sex', real: 'real', group: 'colour', gene: 'ARHGAP36 deletion' },
    { k: 'K', name: 'White (KIT)', al: ['W', 'Ws', 'w', 'wg'], f: [.01, .19, .797, .003], kind: 'kit', real: 'real', group: 'white', gene: 'KIT' },
    { k: 'C', name: 'Colourpoint', al: ['C', 'cb', 'cs'], f: [.965, .01, .025], kind: 'cp', real: 'real', group: 'colour', gene: 'TYR' },
    { k: 'L', name: 'Coat length', al: ['L', 'l'], f: [.67, .33], kind: 'dom', real: 'real', group: 'coat', gene: 'FGF5' },
    Object.assign(ADD('E1', 'Eye pigment 1', 'eyes'), { f: [.42, .58] }), Object.assign(ADD('E2', 'Eye pigment 2', 'eyes'), { f: [.42, .58] }), Object.assign(ADD('E3', 'Eye pigment 3', 'eyes'), { f: [.42, .58] }),
    { k: 'Cu', name: 'Curl', al: ['Cu', 'cu'], f: [.005, .995], kind: 'dom', real: 'real', group: 'ears', gene: 'not published' },
    { k: 'Jb', name: 'Bobtail', al: ['Jb', 'jb'], f: [.03, .97], kind: 'semi', real: 'real', group: 'tail', gene: 'HES7' },
    { k: 'Pd', name: 'Polydactyl', al: ['Pd', 'pd'], f: [.01, .99], kind: 'dom', real: 'real', group: 'paws', gene: 'ZRS (SHH enhancer)' },
    { k: 'X', name: 'Lucid', al: ['X', 'x'], f: [1, 0], kind: 'dom', real: 'invented', group: 'colour', gene: 'invented (Clowder)' },
    ADD('Ez1', 'Ear size 1', 'ears'), ADD('Ez2', 'Ear size 2', 'ears'), ADD('Ez3', 'Ear size 3', 'ears'),
    ADD('Et1', 'Ear set 1', 'ears'), ADD('Et2', 'Ear set 2', 'ears'), ADD('Ep1', 'Ear tip 1', 'ears'), ADD('Ep2', 'Ear tip 2', 'ears'),
    ADD('Yh1', 'Eye shape 1', 'eyes'), ADD('Yh2', 'Eye shape 2', 'eyes'), ADD('Yz1', 'Eye size 1', 'eyes'), ADD('Yz2', 'Eye size 2', 'eyes'),
    ADD('Ys1', 'Eye spacing 1', 'eyes'), ADD('Ys2', 'Eye spacing 2', 'eyes'), ADD('Yt1', 'Eye tilt 1', 'eyes'), ADD('Yt2', 'Eye tilt 2', 'eyes'),
    ADD('Nz1', 'Nose size 1', 'nose'), ADD('Nz2', 'Nose size 2', 'nose'), ADD('Mz1', 'Muzzle 1', 'nose'), ADD('Mz2', 'Muzzle 2', 'nose'), ADD('Mz3', 'Muzzle 3', 'nose'),
    ADD('Ns1', 'Nose shape 1', 'nose'), ADD('Ns2', 'Nose shape 2', 'nose'),
    // ---- v5 (SUNSTRAY): body, coat, extras, voice, temperament
    ADD('Bd1', 'Build 1', 'body'), ADD('Bd2', 'Build 2', 'body'), ADD('Bd3', 'Build 3', 'body'),
    ADD('Lg1', 'Leg length 1', 'body'), ADD('Lg2', 'Leg length 2', 'body'),
    ADD('Tl1', 'Tail length 1', 'tail'), ADD('Tl2', 'Tail length 2', 'tail'),
    ADD('Tc1', 'Tail carriage 1', 'tail'), ADD('Tc2', 'Tail carriage 2', 'tail'),
    ADD('Cf1', 'Coat fullness 1', 'coat'), ADD('Cf2', 'Coat fullness 2', 'coat'),
    ADD('Wh1', 'Whiskers 1', 'face'), ADD('Wh2', 'Whiskers 2', 'face'),
    ADD('Tf1', 'Ear tufts 1', 'ears'), ADD('Tf2', 'Ear tufts 2', 'ears'),
    { k: 'Am', name: 'Amber', al: ['E', 'e'], f: [.998, .002], kind: 'dom', real: 'real', group: 'colour', gene: 'MC1R' },
    { k: 'Db', name: 'Dominant blue eyes', al: ['Db', 'db'], f: [.002, .998], kind: 'dom', real: 'real', group: 'eyes', gene: 'PAX3' },
    { k: 'Sk', name: 'Salt and pepper', al: ['N', 'sa'], f: [.998, .002], kind: 'dom', real: 'real', group: 'colour', gene: 'deletion near KIT (salmiak)' },
    { k: 'Cr', name: 'Cornish curl', al: ['R', 'r'], f: [.997, .003], kind: 'dom', real: 'real', group: 'coat', gene: 'LPAR6' },
    { k: 'Dr', name: 'Devon curl', al: ['Re', 're'], f: [.997, .003], kind: 'dom', real: 'real', group: 'coat', gene: 'KRT71' },
    ADD('Vp1', 'Voice pitch 1', 'voice'), ADD('Vp2', 'Voice pitch 2', 'voice'),
    ADD('Vl1', 'Voice length 1', 'voice'), ADD('Vl2', 'Voice length 2', 'voice'),
    ADD('Vt1', 'Trill 1', 'voice'), ADD('Vt2', 'Trill 2', 'voice'),
    ADD('Vr1', 'Rasp 1', 'voice'), ADD('Vr2', 'Rasp 2', 'voice'),
    ORD('Bo1', 'Boldness 1', 'temper'), ORD('Bo2', 'Boldness 2', 'temper'),
    ADD('Pl1', 'Playfulness 1', 'temper'), ADD('Pl2', 'Playfulness 2', 'temper'),
    ADD('Cd1', 'Cuddliness 1', 'temper'), ADD('Cd2', 'Cuddliness 2', 'temper'),
    ADD('Ch1', 'Chattiness 1', 'temper'), ADD('Ch2', 'Chattiness 2', 'temper'),
  ];
  // Lucid: world frequency of the lucid allele is ZERO (f = [1, 0]): it never appears in a stray. It only arrives on cats
  // imported from Clowder, where it was an invented, labelled fantasy gene, and is still inherited normally from them.
  const LI = {}; LOCI.forEach((l, i) => { LI[l.k] = i; l.i = i; });
  const NLOCI = LOCI.length, GLEN = NLOCI * 2, CODE_PREFIX = 'SS5';
  const LEGACY_LOCI = 40, LEGACY_GLEN = 80;

  /* ---------- the additive traits (level = count of '+'; boldness counts the father's copy twice) ---------- */
  const L5 = (a, b, c, d, e) => [a, b, c, d, e];
  const TRAITS = [
    { k: 'earSize', group: 'ears', name: 'Ear size', loci: ['Ez1', 'Ez2', 'Ez3'], levels: ['tiny', 'small', 'smallish', 'medium', 'largish', 'large', 'very large'] },
    { k: 'earSet', group: 'ears', name: 'Ear set', loci: ['Et1', 'Et2'], levels: L5('close and high', 'fairly high', 'medium set', 'fairly wide', 'wide and low') },
    { k: 'earTip', group: 'ears', name: 'Ear tip', loci: ['Ep1', 'Ep2'], levels: L5('rounded', 'softly rounded', 'medium', 'fairly pointed', 'pointed') },
    { k: 'tufts', group: 'ears', name: 'Ear tufts', loci: ['Tf1', 'Tf2'], levels: L5('bare tips', 'a few hairs', 'small tufts', 'tufted', 'lynx tips') },
    { k: 'eyeShape', group: 'eyes', name: 'Eye shape', loci: ['Yh1', 'Yh2'], levels: L5('round', 'roundish', 'oval', 'nearly almond', 'almond') },
    { k: 'eyeSize', group: 'eyes', name: 'Eye size', loci: ['Yz1', 'Yz2'], levels: L5('small', 'smallish', 'medium', 'large', 'very large') },
    { k: 'eyeSpace', group: 'eyes', name: 'Eye spacing', loci: ['Ys1', 'Ys2'], levels: L5('close set', 'fairly close', 'medium', 'fairly wide', 'wide set') },
    { k: 'eyeTilt', group: 'eyes', name: 'Eye tilt', loci: ['Yt1', 'Yt2'], levels: L5('level', 'barely tilted', 'slightly upswept', 'upswept', 'very upswept') },
    { k: 'noseSize', group: 'nose', name: 'Nose size', loci: ['Nz1', 'Nz2'], levels: L5('button', 'small', 'medium', 'broad', 'very broad') },
    { k: 'noseShape', group: 'nose', name: 'Nose shape', loci: ['Ns1', 'Ns2'], levels: L5('narrow and pointed', 'fairly narrow', 'medium', 'broad', 'broad heart') },
    // muzzle: the short end is "short", never flat: the face never reaches a brachycephalic shape (welfare)
    { k: 'muzzle', group: 'nose', name: 'Muzzle', loci: ['Mz1', 'Mz2', 'Mz3'], levels: ['short', 'fairly short', 'medium short', 'medium', 'medium long', 'fairly long', 'long'] },
    { k: 'whiskers', group: 'face', name: 'Whiskers', loci: ['Wh1', 'Wh2'], levels: L5('short and sparse', 'fine', 'medium', 'long', 'long and full') },
    { k: 'build', group: 'body', name: 'Build', loci: ['Bd1', 'Bd2', 'Bd3'], levels: ['very slim', 'slim', 'lithe', 'medium', 'sturdy', 'stocky', 'very stocky'] },
    // legs: every level is inside the healthy range; no short-legged (chondrodysplastic) gene exists in this game (welfare)
    { k: 'legs', group: 'body', name: 'Legs', loci: ['Lg1', 'Lg2'], levels: L5('fairly short', 'a little short', 'medium', 'a little long', 'long') },
    { k: 'tailLen', group: 'tail', name: 'Tail length', loci: ['Tl1', 'Tl2'], levels: L5('fairly short', 'medium short', 'medium', 'long', 'very long') },
    { k: 'carriage', group: 'tail', name: 'Tail carriage', loci: ['Tc1', 'Tc2'], levels: L5('low', 'level', 'raised', 'high', 'upright with a hook') },
    { k: 'fullness', group: 'coat', name: 'Coat fullness', loci: ['Cf1', 'Cf2'], levels: L5('sleek', 'light', 'medium', 'full', 'very full (ruff and breeches)') },
    { k: 'pitch', group: 'voice', name: 'Voice pitch', loci: ['Vp1', 'Vp2'], levels: L5('deep', 'low', 'medium', 'high', 'squeaky') },
    { k: 'length', group: 'voice', name: 'Call length', loci: ['Vl1', 'Vl2'], levels: L5('clipped', 'short', 'medium', 'long', 'drawn out') },
    { k: 'trill', group: 'voice', name: 'Trill', loci: ['Vt1', 'Vt2'], levels: L5('never trills', 'rarely trills', 'sometimes trills', 'often trills', 'trills at everything') },
    { k: 'rasp', group: 'voice', name: 'Rasp', loci: ['Vr1', 'Vr2'], levels: L5('clear', 'mostly clear', 'a little husky', 'husky', 'raspy') },
    { k: 'bold', group: 'temper', name: 'Bold or shy', loci: ['Bo1', 'Bo2'], paternal: 2, levels: ['very shy', 'shy', 'a little shy', 'in between', 'a little bold', 'bold', 'very bold'] },
    { k: 'play', group: 'temper', name: 'Playful or lazy', loci: ['Pl1', 'Pl2'], levels: L5('very lazy', 'lazy', 'in between', 'playful', 'very playful') },
    { k: 'cuddle', group: 'temper', name: 'Cuddly or aloof', loci: ['Cd1', 'Cd2'], levels: L5('aloof', 'reserved', 'in between', 'cuddly', 'a lap cat') },
    { k: 'chat', group: 'temper', name: 'Chatty or quiet', loci: ['Ch1', 'Ch2'], levels: L5('silent', 'quiet', 'in between', 'chatty', 'never stops talking') },
  ];
  const TRAIT_BY = {}; TRAITS.forEach(T => TRAIT_BY[T.k] = T);
  /* the level of a trait from a genome: '+' (index 0) adds 1; for paternal traits the father's copy (second char) adds 2 */
  function traitLevel(g, T) { let n = 0; for (const k of T.loci) { const i = LI[k] * 2; if (T.paternal) n += (g[i] === '0') + T.paternal * (g[i + 1] === '0'); else n += (g[i] === '0') + (g[i + 1] === '0'); } return n; }
  function traitLevels(g) { const o = {}; for (const T of TRAITS) o[T.k] = traitLevel(g, T); return o; }

  /* ---------- genome helpers ---------- */
  function pickAllele(f, r) { let x = r(), i = 0; for (; i < f.length - 1; i++) { x -= f[i]; if (x < 0) break; } while (f[i] === 0 && i > 0) i--; return i; }
  const pairStr = (a, b) => a <= b ? '' + a + b : '' + b + a;
  /* the pair as stored: sorted, except ordered loci ([mother's, father's]) and a tom's single X ("<a>-") */
  function storePair(l, fromMom, fromDad, sex) { if (l.kind === 'sex' && sex === 'M') return fromMom + '-'; if (l.kind === 'ordered') return '' + fromMom + fromDad; return pairStr(fromMom, fromDad); }
  function alleles(g, k) { const i = LI[k] * 2; const a = +g[i], b = g[i + 1] === '-' ? null : +g[i + 1]; return b === null ? [a] : [a, b]; }
  function setPair(g, k, pair) { const i = LI[k] * 2; return g.slice(0, i) + pair + g.slice(i + 2); }
  function genoText(g) { return LOCI.map(l => l.k + ':' + alleles(g, l.k).map(i => l.al[i]).join('/')).join('  '); }
  /* A random genome from allele frequencies: freqOf(k) -> array (default the world frequencies). */
  function randomGenome(r, sex, freqOf) {
    let g = ''; for (const l of LOCI) { const f = (freqOf && freqOf(l.k)) || l.f;
      if (l.kind === 'sex' && sex === 'M') g += pickAllele(f, r) + '-'; else g += storePair(l, pickAllele(f, r), pickAllele(f, r), sex); }
    return g;
  }
  /* The phenotype class of a pair: two pairs with the same class give the same look everywhere (used to make exact
     odds fast; tests/genome.test.js checks the claim against pheno()). */
  function classOf(k, pair) {
    const l = LOCI[LI[k]]; if (pair[1] === '-') return pair; const a = +pair[0], b = +pair[1];
    switch (l.kind) {
      case 'dom': return Math.min(a, b) === 0 ? '00' : pairStr(a, b) === '11' ? '11' : l.al.length === 3 && Math.min(a, b) === 1 ? '11' : pairStr(a, b);
      case 'kit': if (a === 0 || b === 0) return '00'; if (a === 1 && b === 1) return '11'; if (a === 1 || b === 1) return '12'; if (a === 2 || b === 2) return '22'; return '33';
      case 'cp': if (a === 0 || b === 0) return '00'; return pairStr(a, b);
      case 'add': { const n = (a === 0) + (b === 0); return n === 2 ? '00' : n === 1 ? '01' : '11'; }
      default: return pair;   // semi, sex, ordered: every pair is its own class
    }
  }

  /* ---------- names ---------- */
  const NAMES = ['Mochi','Biscuit','Juniper','Pickle','Olive','Waffles','Pepper','Clementine','Fig','Marzipan','Noodle','Otis','Poppy','Quill','Sprout','Tansy','Wren','Bramble','Clover','Dumpling','Ember','Fennel','Gizmo','Hazel','Iggy','Jasper','Kiwi','Linus','Maple','Nutmeg','Orzo','Pumpkin','Radish','Sesame','Tofu','Ursa','Velvet','Willow','Yuzu','Ziggy','Acorn','Basil','Cricket','Dot','Echo','Flint','Huckle','Indigo','Jellybean','Kettle','Lark','Miso','Nimbus','Opal','Pistachio','Rune','Saffron','Thistle','Vesper','Whisper','Zephyr','Button','Chai','Dandy','Fable','Gus','Hobnob','Kip','Lentil','Moth','Nettle','Pudding','Rook','Sorrel','Tater','Birdie','Cosmo'];
  function nameFrom(id) { const r = rngFrom(id, 'name'); return NAMES[Math.floor(r() * NAMES.length)]; }

  /* ---------- making cats ----------
     newCat(hash): a founder from a 64-hex hash (or any string), genes drawn at the given frequencies.
     id = first 16 hex, seed = the next 16: two independent halves of one hash. */
  function newCat(hash, opts) {
    opts = opts || {}; const h = /^[0-9a-f]{32,}$/.test(hash) ? hash : sha256(hash);
    const r = rngFrom(h, 'genome'), sex = opts.sex || (r() < .5 ? 'F' : 'M');
    const id = h.slice(0, 16);
    return { id, seed: h.slice(16, 32), sex, g: randomGenome(r, sex, opts.freqOf), name: nameFrom(id), dam: null, sire: null, src: opts.src || 'founder' };
  }
  /* One gamete allele at one locus. A tom passes his single X to daughters only (the caller handles sons). */
  function gameteAllele(cat, k, r) { const a = alleles(cat.g, k); return a[Math.floor(r() * a.length)]; }
  /* Conceive one kitten from a dam and a sire, from a hash: sex, then one allele from each parent per locus,
     independent (no linkage). The kitten gets a fresh seed: littermates with the same genes still differ. */
  function conceive(dam, sire, hash) {
    const r = rngFrom(hash, 'meiosis'), sex = r() < .5 ? 'F' : 'M'; let g = '';
    for (const l of LOCI) {
      const m = gameteAllele(dam, l.k, r), d = gameteAllele(sire, l.k, r);
      if (l.kind === 'sex') g += sex === 'M' ? m + '-' : pairStr(m, alleles(sire.g, l.k)[0]);
      else g += storePair(l, m, d, sex);
    }
    const id = hash.slice(0, 16);
    return { id, seed: hash.slice(16, 32), sex, g, name: nameFrom(id), dam: dam.id, sire: sire.id, src: 'born' };
  }
  /* a gamete from allele frequencies (a "local cat we never meet"): used for strays sired by a visiting tom */
  function poolGamete(freqOf, k, r) { const l = LOCI[LI[k]]; return pickAllele((freqOf && freqOf(k)) || l.f, r); }

  /* ---------- SHARE CODES ----------
     SS5.<F|M><152 genome chars>.<16 hex id>.<16 hex seed>.<urlencoded name>
     Clowder codes CL4 (80 chars), CL3 (76) and CL2 (36) import the same way every time (importLegacy). CL1 is rejected. */
  function encodeCat(cat) { return CODE_PREFIX + '.' + cat.sex + cat.g + '.' + cat.id + '.' + cat.seed + '.' + encodeURIComponent(cat.name || '').replace(/\./g, '%2E'); }
  function validGenome(sex, g) {
    if (g.length !== GLEN) return false;
    for (let i = 0; i < NLOCI; i++) { const l = LOCI[i], a = g[i * 2], b = g[i * 2 + 1];
      if (!/[0-9]/.test(a) || +a >= l.al.length) return false;
      if (l.kind === 'sex') { if (sex === 'M') { if (b !== '-') return false; } else if (b === '-' || +b >= l.al.length || +b < +a) return false; continue; }
      if (b === '-' || !/[0-9]/.test(b) || +b >= l.al.length) return false;
      if (l.kind !== 'ordered' && +b < +a) return false; }
    return true;
  }
  /* The old Clowder (CL2/CL3/CL4) genome to v5, deterministically, from the old cat's id:
     1. a 36- or 76-char genome gets Clowder's own fill for its missing face loci (rngFrom(id,'v3loci'), one stream from locus 18),
        exactly as Clowder's upgradeGenome does, so a cat looks the same face in both games;
     2. Bobtail is re-read: in Clowder the bobtail allele was recessive (index 1), in v5 it is the dominant allele (index 0).
        An old bobtail (jb/jb) keeps its short tail as two copies (Jb/Jb); an old long-tailed carrier becomes jb/jb
        (in real cats one copy would already show, so the old hidden copy cannot be kept without changing the cat's look);
     3. the v5 loci are drawn at world frequencies from rngFrom(id,'SS5/v5loci');
     4. the seed is sha256('SS5/seed/'+id), so the accidents of growing are fixed for ever too. */
  function importLegacy(id, sex, g) {
    let out = g;
    if (g.length < LEGACY_GLEN) { const r = rngFrom(id, 'v3loci'); out = g;
      for (let i = 18; i < LEGACY_LOCI; i++) { const pair = pairStr(pickAllele([.5, .5], r), pickAllele([.5, .5], r)); if (i >= g.length / 2) out += pair; } }
    const jb = LI.Jb * 2; out = out.slice(0, jb) + (out.slice(jb, jb + 2) === '11' ? '00' : '11') + out.slice(jb + 2);
    const r5 = rngFrom(id, 'SS5/v5loci');
    for (let i = LEGACY_LOCI; i < NLOCI; i++) { const l = LOCI[i]; out += storePair(l, pickAllele(l.f, r5), pickAllele(l.f, r5), sex); }
    return { g: out, seed: sha256('SS5/seed/' + id).slice(0, 16) };
  }
  function cleanName(s) { return String(s).replace(/[<>&"']/g, '').slice(0, 28).trim() || 'Visitor'; }
  function decodeCat(code) {
    try {
      const s = String(code).trim();
      let m = new RegExp('^SS5\\.([FM])([0-9-]{' + GLEN + '})\\.([0-9a-f]{16})\\.([0-9a-f]{16})\\.(.{0,90})$').exec(s);
      if (m) { if (!validGenome(m[1], m[2])) return null; return { id: m[3], seed: m[4], sex: m[1], g: m[2], name: cleanName(decodeURIComponent(m[5])), dam: null, sire: null, src: 'visitor' }; }
      for (const [pre, len] of [['CL4', 80], ['CL3', 76], ['CL2', 36]]) {
        m = new RegExp('^' + pre + '\\.([FM])([0-9-]{' + len + '})\\.([0-9a-f]{16})\\.(.{1,90})$').exec(s); if (!m) continue;
        const sex = m[1], g = m[2];
        for (let i = 0; i < len / 2; i++) { const a = g[i * 2], b = g[i * 2 + 1], l = LOCI[i], n = l.k === 'K' ? 3 : l.al.length;   // Clowder's KIT had 3 alleles
          if (a === '-' || +a >= n) return null;
          if (b === '-') { if (!(l.k === 'O' && sex === 'M')) return null; } else { if (+b >= n || +b < +a) return null; if (l.k === 'O' && sex === 'M') return null; } }
        const up = importLegacy(m[3], sex, g);
        return { id: m[3], seed: up.seed, sex, g: up.g, name: cleanName(decodeURIComponent(m[4])), dam: null, sire: null, src: 'visitor', from: pre };
      }
      return null;
    } catch (e) { return null; }
  }

  return { sha256, mulberry, rngFrom, hash32, seedU, LOCI, LI, NLOCI, GLEN, CODE_PREFIX, LEGACY_GLEN, TRAITS, TRAIT_BY, traitLevel, traitLevels,
    pickAllele, pairStr, storePair, alleles, setPair, genoText, randomGenome, classOf, nameFrom, newCat, gameteAllele, conceive, poolGamete,
    encodeCat, decodeCat, validGenome, importLegacy };
});
