/* SUNSTRAY engine: FAMILY (pedigree and kinship lifted from Clowder's systems.js; litters with more than one father).
   Pure. Needs genome.js. A cat's parents are cat.dam and cat.sire (ids); Clowder's cat.parents = [mom, dad] also works. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./genome.js'));
  else root.SUNSTRAY = Object.assign(root.SUNSTRAY || {}, factory(root.SUNSTRAY));
})(typeof self !== 'undefined' ? self : this, function (G) {
  'use strict';
  const { sha256, rngFrom, conceive } = G;
  const parentsOf = c => c ? (c.dam && c.sire ? [c.dam, c.sire] : c.parents && c.parents[0] && c.parents[1] ? c.parents : null) : null;
  /* ---------- PEDIGREE (Clowder, unchanged maths) ----------
     kin(x, y) = coefficient of kinship (chance one allele from each is identical by descent); r = 2 kin.
     Recursion goes through the cat with the higher generation, depth-limited, so a forged cycle still ends. */
  const KIN_CLOSE = 0.25, KIN_DEPTH = 8;
  function makeFamily(byId) {
    const genMemo = new Map(), kinMemo = new Map();
    const par = id => { const p = parentsOf(id && byId(id)); return p && p[0] !== id && p[1] !== id ? p : null; };
    const twinOf = id => { const c = id && byId(id); return c && c.twin || null; };
    function gen(id, d) { if (genMemo.has(id)) return genMemo.get(id); const p = par(id); if (!p || (d || 0) > 30) return 0;
      const g = 1 + Math.max(gen(p[0], (d || 0) + 1), gen(p[1], (d || 0) + 1)); genMemo.set(id, g); return g; }
    function kin(x, y, depth) {
      if (!x || !y) return 0; if (depth === undefined) depth = KIN_DEPTH;
      const key = (x < y ? x + y : y + x) + depth; if (kinMemo.has(key)) return kinMemo.get(key);
      let v;
      if (x === y || twinOf(x) === y || twinOf(y) === x) { const p = par(x); v = 0.5 * (1 + (p && depth > 0 ? kin(p[0], p[1], depth - 1) : 0)); }
      else if (depth <= 0) v = 0;
      else { let a = x, b = y; if (gen(a) < gen(b)) { a = y; b = x; } const p = par(a); v = p ? 0.5 * (kin(p[0], b, depth - 1) + kin(p[1], b, depth - 1)) : 0; }
      kinMemo.set(key, v); return v;
    }
    const r = (a, b) => Math.min(1, 2 * kin(a, b));
    return { gen, kin, r, par, byId };
  }
  const familyOf = cats => { const m = new Map(); for (const c of cats || []) if (c && c.id) m.set(c.id, c); return makeFamily(id => m.get(id) || null); };
  /* ---------- THE FAMILY RULE ----------
     Close family never pairs. closeFamily(a, b, byId) is true for: the same cat (or its twin); a parent and child, a
     grandparent and grandchild and every older direct line; siblings and half-siblings; an aunt or uncle with a niece
     or nephew; first cousins (one shared grandparent is enough); and anything else as close by blood as first cousins
     (r of an eighth or more: a great-aunt, a double line). Read from the parent ids alone, and ONE known parent is
     enough (a stray sired by a known tom is his kitten). A cat whose parents are unknown is family to nobody but its own
     descendants. litter() below leaves such a tom out, so no caller can make kittens from close family. */
  const FAMILY_R = 0.125, LINE_DEPTH = 16;
  const knownParents = c => !c ? [] : (Array.isArray(c.parents) ? c.parents : []).concat([c.dam, c.sire]).filter((x, i, l) => x && x !== c.id && l.indexOf(x) === i);
  function closeFamily(a, b, byId, fam) {
    if (!a || !b) return false; if (a === b || (a.id && a.id === b.id)) return true;
    if ((a.twin && a.twin === b.id) || (b.twin && b.twin === a.id)) return true;
    const get = id => id === a.id ? a : id === b.id ? b : byId ? byId(id) : null;
    /* rows[d] = the ancestors d steps up, each at its nearest step only (so a forged loop still ends) */
    const ups = c => { const rows = [[c.id]], seen = new Set([c.id]);
      for (let d = 1; d <= LINE_DEPTH; d++) { const row = []; for (const id of rows[d - 1]) for (const p of knownParents(get(id))) if (!seen.has(p)) { seen.add(p); row.push(p); } if (!row.length) break; rows.push(row); }
      return rows; };
    const A = ups(a), B = ups(b), has = (rows, id, to) => { for (let d = 1; d <= to && d < rows.length; d++) if (rows[d].indexOf(id) >= 0) return true; return false; };
    if (has(A, b.id, LINE_DEPTH) || has(B, a.id, LINE_DEPTH)) return true;                                  // the direct line: parent, grandparent and on up
    for (let d = 1; d <= 2 && d < A.length; d++) for (const x of A[d]) if (has(B, x, 2)) return true;       // a shared parent or grandparent
    fam = fam || (byId ? makeFamily(byId) : null);
    return !!fam && fam.r(a.id, b.id) >= FAMILY_R - 1e-9;                                                   // as close by blood another way
  }
  function relation(a, b, byId, fam) {
    fam = fam || makeFamily(byId); const r = a.id === b.id ? 1 : fam.r(a.id, b.id);
    const pa = fam.par(a.id), pb = fam.par(b.id), nm = id => { const c = byId(id); return c ? c.name : 'a cat no longer here'; };
    let what = '';
    if (pb && pb.includes(a.id)) what = a.name + ' is ' + b.name + "'s " + (a.sex === 'F' ? 'mother' : 'father');
    else if (pa && pa.includes(b.id)) what = b.name + ' is ' + a.name + "'s " + (b.sex === 'F' ? 'mother' : 'father');
    else if (pa && pb && pa[0] === pb[0] && pa[1] === pb[1]) what = 'full siblings';
    else if (pa && pb && (pa.includes(pb[0]) || pa.includes(pb[1]))) what = 'half siblings, both from ' + nm(pa.includes(pb[0]) ? pb[0] : pb[1]);
    else if (r >= 0.24) what = 'as close as half siblings (a grandparent, an aunt or uncle, or a double line)';
    else if (r >= 0.12) what = 'about as close as first cousins';
    else if (r > 0) what = 'distant cousins';
    const level = r >= KIN_CLOSE - 1e-9 ? 2 : r > 0 ? 1 : 0;
    return { r, level, words: level === 0 ? 'Unrelated' : (level === 2 ? 'Close family: ' : 'Distant family: ') + what };
  }
  function ancestry(cat, byId, levels) {
    const rows = [[cat]]; for (let i = 1; i <= (levels || 3); i++) { const prev = rows[i - 1], row = [];
      for (const c of prev) { const p = parentsOf(c); row.push(p ? byId(p[0]) || { id: p[0], name: 'Unknown', unknown: true } : null, p ? byId(p[1]) || { id: p[1], name: 'Unknown', unknown: true } : null); }
      rows.push(row); }
    return rows;
  }
  function kinfolk(cat, all) {
    const p = parentsOf(cat), ps = c => parentsOf(c);
    return { kittens: all.filter(c => (ps(c) || []).includes(cat.id)),
      siblings: p ? all.filter(c => c.id !== cat.id && ps(c) && ps(c)[0] === p[0] && ps(c)[1] === p[1]) : [],
      half: p ? all.filter(c => { const q = ps(c); return c.id !== cat.id && q && !(q[0] === p[0] && q[1] === p[1]) && (q.includes(p[0]) || q.includes(p[1])); }) : [] };
  }

  /* ---------- LITTERS ----------
     LITTER_SIZE: chance of 1..8 kittens conceived, mean about 4 (a design spread around the usual "four, range one to
     eight or more"; no single survey behind the exact shares: NOTES "facts to check").
     More than one father: queens are induced ovulators and mate with several toms in one heat (Say, Pontier and Natoli
     1999: 70 to 83% of litters had several fathers in a dense city, 0 to 22% in the country). Model: one LEAD tom
     (picked by weight); each kitten is his with chance `lead` (default .5), otherwise any candidate by weight.
     Pass one tom for a country litter, several for a city one.
     Close family makes no litter at all (the family rule above). Parents who are distant family (second cousins and
     further) are allowed, and each conceived kitten is then lost with chance INBRED_LOSS x F, where F is the kinship of
     its parents: under one in sixteen for every pair the rule allows. A game number (cat-specific size unknown). */
  const LITTER_SIZE = [.05, .12, .22, .26, .19, .10, .04, .02], INBRED_LOSS = 1;
  function litter(queen, toms, seed, opts) {
    opts = opts || {}; const asked = (Array.isArray(toms) ? toms : [toms]).map(t => t && t.cat ? { cat: t.cat, w: t.weight || 1 } : { cat: t, w: 1 }).filter(t => t.cat && t.cat.sex === 'M');
    if (!queen || queen.sex !== 'F' || !asked.length) return null;
    const fam = opts.family || (opts.byId ? makeFamily(opts.byId) : familyOf([queen].concat(asked.map(t => t.cat), opts.cats || [])));
    const list = asked.filter(t => !closeFamily(queen, t.cat, fam.byId, fam));   /* the family rule: close family makes no kittens */
    if (!list.length) return null;
    const hash = sha256('SS5/litter|' + queen.id + '|' + list.map(t => t.cat.id).join(',') + '|' + seed), r = rngFrom(hash, 'litter');
    const W = list.reduce((a, t) => a + t.w, 0), pickTom = () => { let x = r() * W; for (const t of list) { x -= t.w; if (x < 0) return t.cat; } return list[list.length - 1].cat; };
    let x = r(), n = 1; for (let i = 0; i < LITTER_SIZE.length; i++) { x -= LITTER_SIZE[i]; if (x < 0) { n = i + 1; break; } n = i + 1; }
    const lead = pickTom(), leadShare = opts.lead === undefined ? .5 : opts.lead;
    const kittens = [], lost = [], kinOf = {};
    for (let i = 0; i < n; i++) {
      const sire = r() < leadShare ? lead : pickTom(); const F = kinOf[sire.id] === undefined ? (kinOf[sire.id] = fam.kin(queen.id, sire.id)) : kinOf[sire.id];
      const k = conceive(queen, sire, sha256(hash + '/kitten/' + i)); k.litter = hash.slice(0, 16);
      if (F > 0 && r() < INBRED_LOSS * F && !(kittens.length === 0 && i === n - 1)) lost.push(k.id); else kittens.push(k);
    }
    const sires = [...new Set(kittens.map(k => k.sire))];
    return { id: hash.slice(0, 16), dam: queen.id, conceived: n, size: kittens.length, lost: lost.length, sires, fathers: sires.length, kinship: kinOf, kittens };
  }
  return { parentsOf, KIN_CLOSE, makeFamily, familyOf, relation, closeFamily, FAMILY_R, ancestry, kinfolk, LITTER_SIZE, INBRED_LOSS, litter };
});
