/* THE CRATE: three finds in the straw, and you pull one out.
   No page in here, so node can prove the rules. The three hashes are written to
   the phone BEFORE the ticket is spent, and the same three come back until one
   is pulled: closing the page never buys three new ones. */
(function (root) {
  'use strict';
  var KEY = 'attic_crate_v1', HEX = /^[0-9a-fz][0-9a-f]{63}$/;

  /* rand() gives a 64 digit hash, item(h) says what it is. No two of a kind in
     one crate, or there would be nothing to choose. The kind comes from another
     part of the hash than the condition, so this moves no odds of a good one. */
  function make(rand, item, wish) {
    var out = [], seen = {}, i, h, it, n = 0;
    if (wish) for (i = 0; i < 6000 && !out.length; i++) { h = rand(); it = item(h); if (wish(it)) { out.push(h); seen[it.cls] = 1; } }
    while (out.length < 3 && n++ < 400) { h = rand(); it = item(h); if (seen[it.cls]) continue; seen[it.cls] = 1; out.push(h); }
    while (out.length < 3) out.push(rand());
    /* the wished for one does not always lie on top */
    if (wish) { i = parseInt(out[1].slice(-2), 16) % 3; h = out[0]; out[0] = out[i]; out[i] = h; }
    return { v: 1, h: out, paid: 0 };
  }
  function read(raw) {
    var o; try { o = JSON.parse(raw); } catch (e) { return null; }
    if (!o || !(o.h instanceof Array) || o.h.length !== 3) return null;
    for (var i = 0; i < 3; i++) if (typeof o.h[i] !== 'string' || !HEX.test(o.h[i])) return null;
    return { v: 1, h: o.h.slice(), paid: o.paid ? 1 : 0 };
  }
  function write(c) { return c ? JSON.stringify(c) : ''; }
  /* a wish: something on the list that can be told by kind and years alone */
  function wishFor(wants, got) {
    var w = [], i;
    for (i = 0; i < wants.length; i++) if (!got[wants[i].id] && wants[i].t === 'clsEra') w.push(wants[i]);
    if (!w.length) for (i = 0; i < wants.length; i++) if (!got[wants[i].id] && wants[i].c && wants[i].t === 'clsGrade') w.push(wants[i]);
    if (!w.length) return null;
    return function (it) { for (var j = 0; j < w.length; j++) if (it.cls === w[j].c && (!w[j].e || it.era === w[j].e)) return true; return false; };
  }
  /* does this shape LOOK like something on the list? Kind and years only: the condition is never told */
  function looksWanted(it, wants, got) {
    for (var i = 0; i < wants.length; i++) { var g = wants[i]; if (got[g.id]) continue; if (g.c && g.c === it.cls && (!g.e || g.e === it.era) && g.t !== 'errorCls') return g; if (g.t === 'era' && g.e === it.era) return g; }
    return null;
  }
  var api = { KEY: KEY, make: make, read: read, write: write, wishFor: wishFor, looksWanted: looksWanted };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ATTIC_CRATE = api;
})(typeof window !== 'undefined' ? window : this);
