/* THE MARK: "a run was played here". Worth nothing: no Sunbeam is granted, taken or counted here.
 *
 *   <script src="/pass-mark.js?v=1" async></script>
 *   window.PassMark && PassMark.played('hues', 'run');     // at the real end of a run, won or lost
 *
 * Call it BEFORE any Sunbeam cap helper, so a player at today's cap still gets the mark.
 * Always guard the call: an old cached page or a missing file must be harmless.
 * kind is 'run' (a run ended) or 'kept' (something the player made was kept).
 *
 * It writes one small record on this browser, sws:beam-pass:v1:played:<slug> = {first, last, count, kind},
 * and sends nothing anywhere. The arcade's Today and Passport pages read it (portal/pass.js). The slug is the
 * game's slug in portal/shelves.json. Returns true only when the record was really written.
 */
(function (w) {
  'use strict';
  var PRE = 'sws:beam-pass:v1:played:';
  function played(slug, kind) {
    try {
      if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(String(slug))) return false;
      var key = PRE + slug, now = Date.now(), r = null;
      try { r = JSON.parse(w.localStorage.getItem(key)); } catch (e) {}
      if (!r || typeof r !== 'object' || !(r.count > 0)) r = { first: now, last: 0, count: 0 };
      /* one ending that reports itself twice is one run */
      if (r.last && now >= r.last && now - r.last < 1000) return true;
      r.last = now;
      r.count = Math.floor(r.count) + 1;
      r.kind = kind === 'kept' ? 'kept' : 'run';
      var text = JSON.stringify(r);
      w.localStorage.setItem(key, text);
      return w.localStorage.getItem(key) === text;
    } catch (e) { return false; }
  }
  w.PassMark = { v: 1, played: played };
})(window);
