/* Fast Math: which problem comes next. Pure functions, no page, no clock of its own; Node runs the same file (tools/fair.mjs).
   A rung is one skill at one grade and one size. The state is plain data, saved under lw_fm_climb. */
(function (root) {
  'use strict';
  var ORDER = ['count', 'bond', 'add', 'sub', 'place', 'mul', 'div', 'frac'];
  function hard(it) {
    if (it.s === 'mul') return it.g < 4 ? Math.min(it.p[0], it.p[1]) * 3 + it.a / 10 : it.a;
    if (it.s === 'div') return it.g < 4 ? Math.min(it.a, it.p[1]) * 3 + it.p[0] / 10 : it.p[0];
    if (it.s === 'sub') return it.p[0] + it.p[1] / 100; if (it.s === 'bond') return it.p[1] || it.a; if (it.s === 'frac') return +it.p[1] || 0;
    if (it.s === 'place') return +String(it.q).replace(/\D/g, '') || 0; return it.a;
  }
  function make(set) {
    var lad = {}, by = {}, i, j, g, s, l, n, z, rungs;
    for (i = 0; i < set.items.length; i++) by[set.items[i].id] = set.items[i];
    for (i = 0; i < ORDER.length; i++) { s = ORDER[i]; rungs = [];
      for (g = 0; g < 6; g++) { l = []; for (j = 0; j < set.items.length; j++) if (set.items[j].s === s && set.items[j].g === g) l.push(set.items[j]);
        if (!l.length) continue; l.sort(function (a, b) { return hard(a) - hard(b) || (a.id < b.id ? -1 : 1); });
        n = Math.max(1, Math.min(4, Math.floor(l.length / 10))); for (z = 0; z < n; z++) rungs.push({ g: g, items: l.slice(Math.floor(z * l.length / n), Math.floor((z + 1) * l.length / n)) }); }
      lad[s] = rungs; }
    return { lad: lad, by: by, order: ORDER };
  }
  function at(C, s, g) { var r = C.lad[s], i, b = 0; for (i = 0; i < r.length; i++) { if (r[i].g === g) return i; if (r[i].g < g) b = i; } return b; }
  function has(C, s, g) { var r = C.lad[s], i; for (i = 0; i < r.length; i++) if (r[i].g === g) return true; return false; }
  function fresh(g) { return { v: 1, g: g === undefined ? 1 : g, r: {}, kind: '', t: 0, hot: 0, fast: 0, hist: [], due: [], ok: [], last: [], place: g === undefined ? 3 : 0, known: 0, right: 0, sets: 0, m: {} }; }
  function whole(s) { var f = fresh(), k; if (!s || s.v !== 1) return f; for (k in f) if (s[k] === undefined || typeof s[k] !== typeof f[k]) s[k] = f[k]; return s; }
  function rung(C, st, s) { var r = st.r[s]; if (r === undefined || !C.lad[s][r]) { r = st.r[s] = at(C, s, st.g); } return r; }
  function begin(C, st, kind, again) {                        // a set of one kind; again: the fact just missed comes first
    if (!C.lad[kind]) kind = has(C, 'add', st.g) ? 'add' : 'mul';
    st.kind = kind; st.hist = []; st.hot = st.fast = 0; st.known = 0; rung(C, st, kind);
    if (again && C.by[again]) { st.due = st.due.filter(function (d) { return d.id !== again; }); st.due.unshift({ id: again, at: st.t }); st.last = st.last.filter(function (x) { return x !== again; }); }
    return st;
  }
  function pick(list, rnd) { return list[Math.floor(rnd() * list.length) % list.length]; }
  function twin(C, st, it) { var o = C.by[st.last[0]]; return !!(o && o.s === it.s && o.t && o.t === it.t); }
  function clash(C, st, it) { var k; for (k = 0; k < st.last.length; k++) { if (st.last[k] === it.id) return true; } return twin(C, st, it); }
  function next(C, st, rnd) {
    var i, d = -1, it, l, tries, r, small;
    st.due = st.due.filter(function (x) { return C.by[x.id]; });
    for (i = 0; i < st.due.length; i++) if (st.due[i].at <= st.t && st.due[i].id !== st.last[0] && !twin(C, st, C.by[st.due[i].id]) && (d < 0 || st.due[i].at < st.due[d].at)) d = i;
    if (d >= 0 && !(st.known && st.due[d].at + 1 >= st.t)) { it = C.by[st.due[d].id]; st.due.splice(d, 1); return { it: it, tiles: true, back: true }; }
    if (st.known) { st.known = 0; l = st.ok.filter(function (x) { return C.by[x] && C.by[x].s === st.kind && x !== st.last[0] && !clash(C, st, C.by[x]); }); if (l.length) { it = C.by[l[l.length - 1]]; return { it: it, tiles: tiled(st, it), back: false }; } }
    r = rung(C, st, st.kind); l = C.lad[st.kind][r].items; small = st.place === 3 && st.t === 0;
    for (tries = 0; tries < 60; tries++) { it = pick(l, rnd); if (small && it.a > 6) continue; if (!clash(C, st, it) && !waiting(st, it)) break; }
    return { it: it, tiles: tiled(st, it), back: false };
  }
  function waiting(st, it) { var i; for (i = 0; i < st.due.length; i++) if (st.due[i].id === it.id) return true; return false; }
  function tiled(st, it) { return it.g < 2 || it.s === 'frac' || st.place > 0; }
  function answer(C, st, it, val, ms, back) {
    var right = val === it.a, out = { right: right, up: 0, why: '' }, r = rung(C, st, st.kind), L = C.lad[st.kind], i, g, bad;
    st.t++; st.last.unshift(it.id); st.last.length = Math.min(st.last.length, 6); st.m[it.s] = st.m[it.s] || [0, 0]; st.m[it.s][0]++;
    if (right) { st.right++; st.m[it.s][1]++; st.ok = st.ok.filter(function (x) { return x !== it.id; }); st.ok.push(it.id); if (st.ok.length > 24) st.ok.shift(); }
    else { for (i = 0; i < it.w.length; i++) if (it.w[i][0] === val) out.why = it.w[i][1]; st.due = st.due.filter(function (x) { return x.id !== it.id; }); st.due.push({ id: it.id, at: st.t + 2 }); while (st.due.length > 6) st.due.shift(); }
    if (st.place > 0) {                                        // the first three: quick and right jumps a whole grade
      st.place--; if (!right) st.place = 0; else if (ms < 3000) { g = Math.min(5, L[r].g + 1); st.g = Math.max(st.g, g); if (!has(C, st.kind, g)) st.kind = has(C, 'mul', g) ? 'mul' : 'add'; st.r[st.kind] = at(C, st.kind, g); out.up = 1; return out; } }
    if (back) return out;                                      // a problem come back moves nothing
    st.hist.push(right ? 1 : 0); if (st.hist.length > 4) st.hist.shift();
    if (right) { st.hot++; st.fast = ms < 4000 ? st.fast + 1 : 0; } else st.hot = st.fast = 0;
    for (bad = 0, i = 0; i < st.hist.length; i++) if (!st.hist[i]) bad++;
    if (bad >= 2) { st.known = 1; st.hist = []; if (r > 0) { st.r[st.kind] = r - 1; if (L[r - 1].g < st.g) st.g = L[r - 1].g; out.up = -1; } }
    else if ((st.hot >= 3 || st.fast >= 2) && r < L.length - 1) { st.r[st.kind] = r + 1; st.hot = st.fast = 0; st.hist = []; if (L[r + 1].g > st.g) st.g = L[r + 1].g; out.up = 1; }
    return out;
  }
  /* after a set: one sure kind, one step up, one new kind */
  function slips(C, st) {
    var o = [], i, s, b, q, best = null, up = '', nw = ''; function used(x) { for (var k = 0; k < o.length; k++) if (o[k].s === x) return true; return false; }
    s = st.kind; if (s && st.r[s] < C.lad[s].length - 1) up = s; else for (i = ORDER.length - 1; i >= 0; i--) if (ORDER[i] !== s && has(C, ORDER[i], Math.min(5, st.g + 1)) && (st.r[ORDER[i]] === undefined || st.r[ORDER[i]] < C.lad[ORDER[i]].length - 1)) up = ORDER[i];
    if (!up) up = s || 'add';
    for (i = 0; i < ORDER.length; i++) { b = ORDER[i]; if (b !== up && !st.m[b] && has(C, b, st.g) && !nw) nw = b; }
    if (!nw) for (i = 0; i < ORDER.length; i++) { b = ORDER[i]; if (b !== up && has(C, b, st.g) && (!nw || (st.m[b] ? st.m[b][0] : 0) < (st.m[nw] ? st.m[nw][0] : 0))) nw = b; }
    for (i = 0; i < ORDER.length; i++) { b = ORDER[i]; if (b === up || b === nw || C.lad[b][0].g > st.g) continue; q = st.m[b] ? st.m[b][1] / (st.m[b][0] + 2) : 0; if (!best || q > best.q) best = { s: b, q: q }; }
    if (best) o.push({ s: best.s, why: 'sure' }); if (!used(up)) o.push({ s: up, why: 'up' }); if (nw && !used(nw)) o.push({ s: nw, why: 'new' });
    for (i = 0; i < o.length; i++) { b = C.lad[o[i].s]; q = b[st.r[o[i].s] === undefined ? at(C, o[i].s, st.g) : st.r[o[i].s]].items; o[i].id = q[Math.floor(q.length / 2)].id; }
    return o;
  }
  /* starting higher in one tap: a dot on the beam is a grade */
  function grade(C, g) { var st = fresh(g), k = g < 1 ? 'count' : g < 3 ? 'add' : 'mul'; st.kind = k; st.r[k] = at(C, k, g); return st; }
  root.FM_CLIMB = { make: make, fresh: fresh, whole: whole, begin: begin, next: next, answer: answer, slips: slips, grade: grade, rung: rung, order: ORDER };
})(typeof window !== 'undefined' ? window : globalThis);
