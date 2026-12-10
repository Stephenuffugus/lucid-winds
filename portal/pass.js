/* TODAY and PASSPORT: a quiet way into the arcade (working name Beam Pass). OFF unless this browser opened
 * /portal/?pass=1; ?pass=0 turns it off again and keeps what was saved. The switch is the last script of
 * portal/index.html; with it off this file is never loaded and nothing of it is in the page.
 *
 * THE LAW: nothing here grants, takes, moves or counts a Sunbeam. It reads the Sunbeam module's own state and
 * says it truthfully. It saves only under sws:beam-pass:v1: and reads no game's keys.
 * HEARTS ARE ONE LIST: the arcade's own favorites, read and written through the arcade's own functions (Hearts).
 *   on             the switch              played:<slug>  a run was played (written by /pass-mark.js in the game)
 *   route          the pinned route        done:<route>   a finished route, one per route: the souvenir
 *   last           the last balance seen   asked:<slug>   "Play this again?" was asked
 *
 * THE ROUTE. Games: portal/route-roster.json (made by scripts/pass_roster.mjs), only those that send the mark.
 * Chosen by ALGO "beam-route-1": the slugs sorted, then a Fisher Yates shuffle driven by mulberry32, seeded with
 * FNV-1a of "beam-route-1|<what>|<UTC date>". 1. the spotlight, the same for everyone on that UTC date. 2. one with
 * no mark here; when none is left, the longest unplayed, called Rediscover. 3. one played before (a heart first,
 * then the latest); on a first visit one of STARTERS. Never the same game twice; two games make a route of two.
 * A route is pinned when first shown and stays until it is finished or let go. A stop is done when its game's
 * mark count has gone up since the stop was pinned. Nothing counts days.
 *
 * Plain ES5. The rules are in Core, tested without a browser by portal/test/pass.mjs. */
(function (root) {
  'use strict';
  var PRE = 'sws:beam-pass:v1:', ALGO = 'beam-route-1';
  var STARTERS = ['hues', 'blooming-words', 'pong'];

  /* ───────────── Core: the rules, no page ───────────── */
  function parse(t) { try { var v = JSON.parse(t); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } }
  function fnv(s) { var h = 0x811c9dc5, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul ? Math.imul(h, 0x01000193) : (h + (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24)) | 0; } return h >>> 0; }
  function mul32(a) { return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function shuffle(list, what) {
    var a = list.slice().sort(), r = mul32(fnv(ALGO + '|' + what)), i, j, t;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function dayOf(ms) { return new Date(ms).toISOString().slice(0, 10); }
  function eligible(roster) {
    var g = (roster && roster.games) || {};
    return Object.keys(g).filter(function (s) { return g[s].mark === true; }).sort();
  }
  function without(list, s) { return list.filter(function (x) { return x !== s; }); }

  /* [{slug, role}] in the order shown: the discovery, the spotlight, the familiar one.
     salt and avoid only matter for a second route on the same day: they steer the two free picks elsewhere. */
  function choose(roster, marks, favs, day, salt, avoid) {
    var pool = eligible(roster), out = [], rest, found, pick, spot;
    if (!pool.length) return out;
    avoid = avoid || [];
    spot = shuffle(pool, 'spotlight|' + day)[0];
    function fresh(list) { var f = list.filter(function (s) { return avoid.indexOf(s) < 0; }); return f.length ? f : list; }
    function last(s) { return (marks[s] && marks[s].last) || 0; }
    rest = shuffle(without(pool, spot), 'stops|' + day + (salt ? '|' + salt : ''));
    if (rest.length) {
      found = rest.filter(function (s) { return !marks[s]; });
      if (found.length) pick = { slug: fresh(found)[0], role: 'new' };
      else pick = { slug: fresh(rest).slice().sort(function (a, b) { return last(a) - last(b); })[0], role: 'rediscover' };
      out.push(pick);
      rest = without(rest, pick.slug);
    }
    out.push({ slug: spot, role: 'spot' });
    if (rest.length) {
      found = rest.filter(function (s) { return marks[s]; });
      if (found.length) {
        found = fresh(found).slice().sort(function (a, b) { return (favs[b] ? 1 : 0) - (favs[a] ? 1 : 0) || last(b) - last(a); });
        out.push({ slug: found[0], role: 'again' });
      } else {
        found = STARTERS.filter(function (s) { return rest.indexOf(s) >= 0; });
        out.push({ slug: fresh(found.length ? found : rest)[0], role: 'start' });
      }
    }
    return out;
  }

  /* store: get(key) text or null, set(key, text) true only if really kept, keys() */
  function under(store, kind) {
    var o = {}, p = PRE + kind + ':';
    store.keys().forEach(function (k) { if (k.indexOf(p) === 0) o[k.slice(p.length)] = parse(store.get(k)) || {}; });
    return o;
  }
  function readMarks(store) {
    var m = under(store, 'played'), o = {};
    Object.keys(m).forEach(function (s) { if (m[s].count > 0) o[s] = m[s]; });
    return o;
  }
  function readFavs(store) { return (store.favs && store.favs()) || {}; }   /* slug -> true; see Hearts */
  function count(marks, s) { return (marks[s] && marks[s].count) || 0; }
  function readRoute(store) {
    var r = parse(store.get(PRE + 'route'));
    return r && r.id && r.n > 0 && r.stops && r.stops.length ? r : null;
  }
  function stopOf(roster, marks, slug, role) {
    var g = roster.games[slug];
    return { slug: slug, role: role, base: count(marks, slug), title: g.title, path: g.path };
  }
  function make(store, roster, day, old) {
    var marks = readMarks(store), n = old ? old.n : 0, picks, route;
    Object.keys(under(store, 'done')).forEach(function (id) { n = Math.max(n, parseInt(id.replace('route-', ''), 10) || 0); });
    n++;
    picks = choose(roster, marks, readFavs(store), day, old && old.day === day ? n : 0, old ? old.stops.map(function (s) { return s.slug; }) : []);
    if (!picks.length) return null;
    route = { v: 1, id: 'route-' + n, n: n, day: day, roster: roster.version, algo: ALGO,
      stops: picks.map(function (p) { return stopOf(roster, marks, p.slug, p.role); }) };
    store.set(PRE + 'route', JSON.stringify(route));
    return route;
  }
  /* the pinned route, or a new one when there is none */
  function pin(store, roster, day) { return readRoute(store) || (roster ? make(store, roster, day, null) : null); }
  /* a new route in place of the one the player was looking at; a second tab that looked at an older one changes nothing */
  function renew(store, roster, day, id) {
    var r = readRoute(store);
    if (r && r.id !== id) return r;
    return make(store, roster, day, r) || r;
  }
  function swapTo(roster, route, i) {
    var ring = shuffle(eligible(roster), 'swap|' + route.id), used = route.stops.map(function (s) { return s.slug; }), at = ring.indexOf(used[i]), k, s;
    for (k = 1; k <= ring.length; k++) { s = ring[(at + k + ring.length) % ring.length]; if (used.indexOf(s) < 0) return s; }
    return null;
  }
  function swap(store, roster, id, i, slug) {
    var r = readRoute(store), marks = readMarks(store), to;
    if (!r || r.id !== id || !r.stops[i] || r.stops[i].slug !== slug || count(marks, slug) > r.stops[i].base) return r;
    to = swapTo(roster, r, i);
    if (!to) return r;
    r.stops[i] = stopOf(roster, marks, to, marks[to] ? 'again' : 'new');
    store.set(PRE + 'route', JSON.stringify(r));
    return r;
  }
  /* where the route stands; finishing it writes ONE souvenir, keyed by the route, however many tabs look */
  function settle(store, roster, route) {
    var marks = readMarks(store), all = true, fixed = false, key = PRE + 'done:' + route.id, has;
    var stops = route.stops.map(function (s) {
      if (count(marks, s.slug) < s.base) { s.base = count(marks, s.slug); fixed = true; }   /* marks were cleared: never ask for more than one run */
      var done = count(marks, s.slug) > s.base, g = roster && roster.games[s.slug];
      if (!done) all = false;
      return { slug: s.slug, role: s.role, title: s.title, path: s.path, done: done, gone: !!roster && !(g && g.mark === true) };
    });
    has = !!store.get(key);
    if (all && !has) {
      has = store.set(key, JSON.stringify({ n: route.n, day: dayOf(Date.now()), games: stops.map(function (s) { return s.title; }) }));
    } else if (has) { all = true; stops.forEach(function (s) { s.done = true; }); }
    if (fixed && !all) store.set(PRE + 'route', JSON.stringify(route));
    return { stops: stops, complete: all, saved: all && has };
  }
  function souvenirs(store) {
    var d = under(store, 'done');
    return Object.keys(d).map(function (id) { return d[id]; }).sort(function (a, b) { return (b.n || 0) - (a.n || 0); });
  }

  /* ── The arcade page's own things. w is its window: FEATURED, GAMES, favKey, favMap, swsFavToggle ── */
  function cardOf(w, slug) {
    var id = slug.replace(/^play-/, ''), feat = id === slug, list = (feat ? w.FEATURED : w.GAMES) || [], i;
    for (i = 0; i < list.length; i++) if (feat ? String(list[i].url || '').split('?')[0] === '/satellites/' + slug + '/' : list[i][0] === id) return { g: list[i], feat: feat };
    return null;
  }
  /* behind the arcade's tester key for this browser (its rule, in card()): then it is no tile here either */
  function shut(w, slug) {
    var c = cardOf(w, slug);
    if (!c || !(c.feat ? c.g.beta : c.g[4] === 'beta')) return false;
    return !(w._swsShelfOf && w._swsShelfOf(c.g, c.feat) === 'ready') && !(w.swsDevOK && w.swsDevOK());
  }
  /* ONE LIST OF HEARTS, the arcade's. flip() is a tap on the arcade's own heart; then every drawn heart of that game,
     "My games" and the count say the same. true only when the browser really kept it. */
  function Hearts(w) {
    function key(slug) { var c = w.favKey && w.favMap && w.swsFavToggle ? cardOf(w, slug) : null; return c ? w.favKey(c.g, c.feat) : null; }
    function on(slug) { var k = key(slug); return !!(k && w.favMap()[k]); }
    function saved() { try { return w.localStorage.getItem('sws_favs'); } catch (e) { return null; } }
    return {
      key: key, on: on,
      flip: function (slug) {
        var k = key(slug), b, is, m;
        if (!k) return false;
        b = w.document.createElement('span');
        b.setAttribute('data-fk', k);
        w.swsFavToggle(null, b);
        is = on(slug);
        Array.prototype.forEach.call(w.document.querySelectorAll('.fav-btn'), function (h) {
          if (h.getAttribute('data-fk') !== k) return;
          h.className = 'fav-btn' + (is ? ' on' : ''); h.textContent = is ? '♥' : '♡'; h.setAttribute('aria-pressed', is ? 'true' : 'false');
        });
        try { if (is && w._swsCat === 'fav') w.renderGarden('fav'); } catch (e) {}
        try { w.renderYourArcade(); } catch (e) {}
        m = parse(saved());
        return !!(m && m[k]) === is;
      },
      /* another tab may have changed the list: the arcade reads it again at its next look */
      again: function () { if (saved()) w._favCache = null; }
    };
  }

  /* "Play this again?": the newest game played in the last half hour that was never asked about and is newer than the
     last one asked (since). So a new game takes the place of an unanswered one, and "Not now" is never followed by an
     older game. It looks at the marks only, because on the way back from a game the page is drawn twice, in any order. */
  function nextAsk(marks, skip, since, now) {
    var best = null;
    Object.keys(marks).forEach(function (s) {
      var t = marks[s].last;
      if (t > since && now - t <= 1800000 && !skip(s) && (!best || t > marks[best].last)) best = s;
    });
    return best;
  }

  /* The balance, told truthfully. s: {ready, online, signedIn, confirmed, pending, last} -> {text, wait, more} */
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function whole(n) { n = Math.floor(Number(n)); return n > 0 ? n : 0; }
  function balance(s) {
    var n = whole(s.confirmed), p = whole(s.pending), k = Math.floor(n / 30);
    if (!s.ready || !s.online) {
      return { wait: true, text: typeof s.last === 'number' ? 'Last saved: ' + whole(s.last) : 'Your Sunbeams have not loaded yet.' };
    }
    if (s.signedIn) return { wait: false, text: plural(n, 'Sunbeam', 'Sunbeams') + ' · ' + plural(k, 'plant', 'plants') + ' ready · ' + (n - k * 30) + ' toward the next',
      more: 'Lucid Winds may ask you to sign in once more.' };
    if (p) return { wait: false, text: p + ' collected on this browser. Growing a plant needs a free account, and not every Sunbeam collected before sign-in carries over.' };
    return { wait: false, text: 'Games collect Sunbeams as you play. Growing a plant needs a free account.' };
  }

  var LEN = { 'under 2 min': 'Under 2 minutes', '2 to 10': '2 to 10 minutes', 'a sitting': 'A longer sit' };
  var READ = { none: 'no reading', 'a little': 'a little reading', 'a lot': 'a lot of reading' };
  function why(g) {
    if (g && g.firm === false) return g.line || '';   /* its tags are a first guess: not told to a player */
    var t = (g && g.tags) || {};
    return [LEN[t.length], t.hands, READ[t.reading]].filter(Boolean).join(', ');
  }

  var Core = { PRE: PRE, ALGO: ALGO, STARTERS: STARTERS, dayOf: dayOf, eligible: eligible, choose: choose, pin: pin, renew: renew,
    swap: swap, swapTo: swapTo, settle: settle, souvenirs: souvenirs, readMarks: readMarks, readFavs: readFavs, readRoute: readRoute, balance: balance, why: why,
    cardOf: cardOf, shut: shut, Hearts: Hearts, nextAsk: nextAsk };
  if (typeof module !== 'undefined' && module.exports) { module.exports = Core; return; }

  /* ───────────── The page ───────────── */
  var d = root.document, wrap = d.querySelector('body > .wrap'), head = wrap && wrap.querySelector('header');
  if (!head || d.getElementById('bp')) return;

  var mem = {}, kept = true;   /* a browser that keeps nothing still gets a working page for this visit */
  var store = {
    get: function (k) { if (mem.hasOwnProperty(k)) return mem[k]; try { return root.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) {
      try { root.localStorage.setItem(k, v); if (root.localStorage.getItem(k) === v) { delete mem[k]; return true; } } catch (e) {}
      mem[k] = v; kept = false; return false;
    },
    keys: function () {
      var o = Object.keys(mem), i, k;
      try { for (i = 0; i < root.localStorage.length; i++) { k = root.localStorage.key(i); if (k.indexOf(PRE) === 0 && o.indexOf(k) < 0) o.push(k); } } catch (e) {}
      return o;
    },
    favs: function () { var o = {}; Object.keys((roster && roster.games) || {}).forEach(function (s) { if (hearts.on(s)) o[s] = true; }); return o; }
  };
  var hearts = Hearts(root);

  var roster = null, tab = 'today', asking = null, askedAt = 0, seenRun = 0, note = '', bp, body, S = root.Sunbeam, beamsReady = false, beams = null;
  var ROLE = { 'new': 'New to you', rediscover: 'Rediscover', spot: 'Spotlight', again: 'You have played this', start: 'Easy to pick up' };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function nice(slug) { return slug.replace(/^play-/, '').replace(/-+/g, ' ').replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); }); }
  function dateWords(day) { var p = String(day).split('-'), M = 'January February March April May June July August September October November December'.split(' '); return p.length === 3 ? (+p[2]) + ' ' + M[p[1] - 1] : ''; }

  /* the arcade's own card: its picture and its address with today's stamp. No second list of pictures. */
  function card(slug) {
    var L = root.LIVE_THUMB || {}, o = { url: null, pic: null }, c, g, id = slug.replace(/^play-/, '');
    function v(u) { return u + (u.indexOf('?') >= 0 ? '&' : '?') + 'v=20260916p'; }
    try {
      c = cardOf(root, slug); g = c && c.g;
      if (g && id !== slug) o.pic = L['g:' + id] ? v('/portal-assets/thumbs/live/' + L['g:' + id] + '.webp') : v('/portal-assets/screenshots/' + id + '.' + ((root.EXT || {})[id] || 'png'));
      else if (g) { o.url = g.url; o.pic = L['s:' + g.nm] ? v('/portal-assets/thumbs/live/' + L['s:' + g.nm] + '.webp') : (g.thumb ? v(g.thumb) : null); }
    } catch (e) {}
    return o;
  }
  function pic(slug, lazy, stamp) {
    var c = card(slug);
    return '<span class="bp-pic">' + (c.pic ? '<img alt="" decoding="async"' + (lazy ? ' loading="lazy"' : '') + ' src="' + esc(c.pic) + '">' : '') + (stamp || '') + '</span>';
  }
  function href(slug, path) { return esc(card(slug).url || path); }
  function heart(slug, title, on, word) {
    if (!hearts.key(slug)) return '';   /* not in the arcade's list: nowhere to keep it */
    return '<button type="button" class="' + (word ? 'bp-quiet' : 'bp-heart') + '" data-do="heart" data-slug="' + esc(slug) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="Favorite: ' + esc(title) + '">' + (on ? '♥' : '♡') + (word ? ' ' + word : '') + '</button>';
  }
  var STAMP = '<span class="bp-stamp" data-art="stamp">Explored</span>';   /* ART SLOT: --bp-stamp-art */

  function askView(marks, favs) {
    var best = nextAsk(marks, function (s) { return favs[s] || !hearts.key(s) || store.get(PRE + 'asked:' + s); }, askedAt, Date.now());
    if (best) { asking = best; askedAt = marks[best].last; store.set(PRE + 'asked:' + best, '{"on":1}'); }
    if (!asking || favs[asking]) return '';
    return '<div class="bp-ask"><span><b>' + esc(titleOf(asking)) + '</b><br>Play this again?</span>' + heart(asking, titleOf(asking), false, 'Yes') +
      '<button type="button" class="bp-quiet" data-do="unask">Not now</button></div>';
  }
  function titleOf(slug) { return roster && roster.games[slug] ? roster.games[slug].title : nice(slug); }

  /* Coming back from a game the browser may hand back this page as it was left, and the module tells nobody.
     So ask it each time: a new listener is told the present state at once, then leaves. */
  function look() {
    if (!beamsReady) return;
    try { var off = S.onChange(function (s) { beams = s; }); if (off) off(); } catch (e) {}
    /* the arcade's own chip gets the same news, in the arcade's own words (its setBal) */
    var n = d.getElementById('bal'), p = d.getElementById('pend'), t;
    if (!beams || !n || !p) return;
    if (n.textContent !== String(beams.confirmed)) n.textContent = beams.confirmed;
    t = beams.pending > 0 ? '(+' + beams.pending + ' pending)' : '';
    if (p.textContent !== t) p.textContent = t;
  }
  function balanceCard() {
    var last = parse(store.get(PRE + 'last')), online = root.navigator.onLine !== false, s = beams || {};
    var confirmed = beamsReady && s.signedIn && s.awake;
    if (confirmed && online && (!last || last.n !== s.confirmed)) store.set(PRE + 'last', JSON.stringify({ n: s.confirmed }));
    if (beamsReady && s.awake && !s.signedIn && last) { store.set(PRE + 'last', 'null'); last = null; }   /* signed out: not their number now */
    var b = balance({ ready: beamsReady && (!s.signedIn || s.awake), online: online, signedIn: s.signedIn, confirmed: s.confirmed, pending: s.pending,
      last: s.signedIn ? s.confirmed : (last ? last.n : undefined) });
    var a = d.querySelector('.flagship a.btn.play'), to = (a && a.getAttribute('href')) || 'https://lucidwinds.com/?from=portal';
    return '<section class="bp-beams" aria-label="Sunbeams"><h2>A new plant: 30 Sunbeams</h2><p>' + esc(b.text) + '</p>' + (b.more ? '<p class="bp-more">' + esc(b.more) + '</p>' : '') +
      (b.wait ? '<button type="button" class="bp-btn" disabled>Open Lucid Winds</button>' : '<a class="bp-btn" href="' + esc(to) + '">Open Lucid Winds</a>') + '</section>';
  }

  /* what just happened, where the eye lands on the way back from a game */
  function panelWords(st, marks) {
    var done = st.stops.filter(function (s) { return s.done; }), left = st.stops.length - done.length;
    if (st.complete) return 'That was the whole route.<br>Well played.';
    if (!done.length) return 'A few good games for today.<br>No hurry.';
    done.sort(function (a, b) { return (marks[b.slug] || {}).last - (marks[a.slug] || {}).last; });
    return '<b>' + esc(done[0].title) + '</b> is in your passport.<br>' + (left === 1 ? 'One game left' : left + ' games left') + ' on this route. No hurry.';
  }

  function todayView() {
    var day = dayOf(Date.now()), route = pin(store, roster, day), marks = readMarks(store), favs = readFavs(store), h = '', st, hero = -1, i, s;
    if (route) st = settle(store, roster, route);
    h += '<div class="bp-panel" data-art="home-panel"><p>' + (route ? panelWords(st, marks) : 'A quiet day here.') + '</p></div>';   /* ART SLOT: --bp-home-art */
    h += askView(marks, favs);
    if (!route) {
      return h + '<section class="bp-hero"><div class="bp-in"><h2>No route right now</h2><p>The games are all still here.</p><button type="button" class="bp-btn" data-do="tab" data-tab="all">All games</button></div></section>' + balanceCard();
    }
    for (i = 0; i < st.stops.length; i++) if (!st.stops[i].done && hero < 0 && !st.stops[i].gone) hero = i;
    if (st.complete) {
      h += '<section class="bp-hero bp-fin"><div class="bp-in"><h2>Route complete</h2><p>' + esc(st.stops.map(function (x) { return x.title; }).join(', ')) + '.</p><p>' +
        (st.saved ? 'A souvenir is in your passport.' : 'This browser did not keep the souvenir.') + '</p>' +
        '<button type="button" class="bp-btn" data-do="tab" data-tab="passport">Open passport</button>' +
        (roster && eligible(roster).length ? '<button type="button" class="bp-quiet" data-do="renew" data-id="' + esc(route.id) + '">Another route</button>' : '') + '</div></section>';
    }
    function swapBtn(i, s) { return roster && swapTo(roster, route, i) ? '<button type="button" class="bp-quiet" data-do="swap" data-id="' + esc(route.id) + '" data-i="' + i + '" data-slug="' + esc(s.slug) + '" aria-label="Change game: put another game in place of ' + esc(s.title) + '">Change game</button>' : ''; }   /* job 321: "Swap" did not say what it swaps */
    if (hero >= 0) {
      s = st.stops[hero];
      h += '<section class="bp-hero"><h2>' + (marks[s.slug] ? 'Next on your route' : 'Your next discovery') + '</h2><a class="bp-shot" tabindex="-1" aria-hidden="true" href="' + href(s.slug, s.path) + '">' + pic(s.slug) + '</a>' +
        '<div class="bp-in"><h3>' + esc(s.title) + '</h3><p>' + esc(roster ? why(roster.games[s.slug]) : '') + '</p>' +
        '<div class="bp-row"><a class="bp-btn bp-play" href="' + href(s.slug, s.path) + '">Play</a>' + swapBtn(hero, s) + '</div></div></section>';
    }
    if (!st.complete) {
      h += '<ol class="bp-stops">';
      for (i = 0; i < st.stops.length; i++) {
        s = st.stops[i];
        if (i === hero) continue;
        h += '<li class="bp-stop' + (s.done ? ' done' : '') + '"><a href="' + href(s.slug, s.path) + '">' + pic(s.slug) + '<span><b>' + esc(s.title) + '</b><small>' +
          (s.done ? 'Played' : s.gone ? 'Resting today' : esc(ROLE[s.role] || '')) + '</small></span></a>' + (s.done ? STAMP : swapBtn(i, s)) + '</li>';
      }
      h += '</ol>';
      if (!kept) h += '<p class="bp-say">This browser is not keeping notes, so this route will not be remembered. The games play as always.</p>';
      if (roster) {
        h += route.day === day ? '<p class="bp-say"><button type="button" class="bp-quiet" data-do="renew" data-id="' + esc(route.id) + '">Show me other games</button></p>'
          : '<p class="bp-say">This route stays as long as you like. There is a new one too.<br><button type="button" class="bp-quiet" data-do="renew" data-id="' + esc(route.id) + '">Take the new one</button></p>';
      }
    }
    return h + balanceCard();
  }

  function tile(slug, marks, favs) {
    var g = roster && roster.games[slug], t = titleOf(slug), inner = pic(slug, true, marks[slug] ? STAMP : '') + '<b>' + esc(t) + '</b>';
    return '<li class="bp-tile">' + (g ? '<a href="' + href(slug, g.path) + '">' + inner + '</a>' : '<span>' + inner + '</span>') + heart(slug, t, !!favs[slug]) + '</li>';
  }
  function passportView() {
    var marks = readMarks(store), favs = readFavs(store), sv = souvenirs(store), all = roster ? Object.keys(roster.games).filter(function (s) { return !shut(root, s); }) : [], h;
    function byTitle(a, b) { return titleOf(a) < titleOf(b) ? -1 : 1; }
    /* a game that left the shelf keeps its stamp */
    var first = Object.keys(marks).concat(eligible(roster).filter(function (s) { return !marks[s]; })).sort(function (a, b) { return (marks[b] ? 1 : 0) - (marks[a] ? 1 : 0) || byTitle(a, b); });
    var rest = all.filter(function (s) { return first.indexOf(s) < 0; }).sort(function (a, b) { return (favs[b] ? 1 : 0) - (favs[a] ? 1 : 0) || roster.games[a].shelf - roster.games[b].shelf; });   /* the arcade's own order: its best first */
    /* no row of zeros on a first look */
    h = (Object.keys(marks).length ? '<div class="bp-counts"><p><b>' + Object.keys(marks).length + '</b>Games explored</p><p><b>' + sv.length + '</b>Routes completed</p></div>'
      : '<div class="bp-panel" data-art="home-panel"><p>Play a game from Today and its stamp lands here.</p></div>') + '<p class="bp-say">' + (kept ? 'Kept on this browser.' : 'This browser is not keeping notes.') + '</p>';
    if (sv.length) h += '<h2 class="bp-h">Souvenirs</h2><ul class="bp-souv">' + sv.map(function (s) { return '<li><b>' + esc(dateWords(s.day)) + '</b> ' + esc((s.games || []).join(', ')) + '</li>'; }).join('') + '</ul>';
    if (first.length) h += '<h2 class="bp-h">Play one, get its stamp</h2><ul class="bp-grid">' + first.map(function (s) { return tile(s, marks, favs); }).join('') + '</ul>';
    if (rest.length) h += '<h2 class="bp-h">More games to try</h2><p class="bp-say">No stamps for these yet, but hearts work.</p><ul class="bp-grid">' + rest.map(function (s) { return tile(s, marks, favs); }).join('') + '</ul>';
    return h;
  }

  function draw() {
    look();
    var f = d.activeElement, again = f && body.contains(f) ? f.getAttribute('data-do') : null, b, m, run;
    d.documentElement.classList[tab === 'all' ? 'remove' : 'add']('bp-away');
    Array.prototype.forEach.call(bp.querySelectorAll('.bp-tabs button'), function (t) {
      if (t.getAttribute('data-tab') === tab) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
    });
    body.innerHTML = tab === 'all' ? '' : (tab === 'passport' ? passportView() : todayView()) + (note ? '<p class="bp-note" role="status">' + esc(note) + '</p>' : '');
    d.documentElement.classList[body.querySelector('.bp-ask') ? 'add' : 'remove']('bp-asking');   /* a low screen makes room (pass.css) */
    /* back from a game opened lower down, the browser keeps that place: what just happened is at the top */
    if (tab === 'today') {
      m = readMarks(store);
      run = Object.keys(m).reduce(function (t, s) { return Math.max(t, m[s].last || 0); }, 0);
      if (run > seenRun) root.scrollTo(0, 0);
      seenRun = run;
    }
    if (again) { b = body.querySelector('[data-do="' + again + '"]'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} }
  }
  function go(t) {
    tab = t; note = '';
    try { root.sessionStorage.setItem(PRE + 'tab', t); } catch (e) {}
    draw();
    if (t !== 'all') root.scrollTo(0, 0);
    else try { root.swsRefit(); } catch (e) {}   /* the arcade's one-row shelves cannot measure while Today hides them */
  }
  function act(e) {
    var b = e.target.closest ? e.target.closest('[data-do]') : null, k, slug;
    if (!b) return;
    k = b.getAttribute('data-do'); slug = b.getAttribute('data-slug'); note = '';
    if (k === 'tab') return go(b.getAttribute('data-tab'));
    if (k === 'swap') swap(store, roster, b.getAttribute('data-id'), +b.getAttribute('data-i'), slug);
    if (k === 'renew') renew(store, roster, dayOf(Date.now()), b.getAttribute('data-id'));
    if (k === 'unask') asking = null;
    if (k === 'heart') {
      /* a heart that changed elsewhere since this was drawn: show it, do not turn it back */
      if (hearts.on(slug) === (b.getAttribute('aria-pressed') === 'true') && !hearts.flip(slug)) note = 'This browser did not keep that heart.';
      else if (slug === asking) { asking = null; note = titleOf(slug) + ' is a favorite.'; }
    }
    draw();
  }

  function start() {
    var t = null;
    try { t = root.sessionStorage.getItem(PRE + 'tab'); } catch (e) {}
    /* a link into the arcade (#catalog, a game page) opens what it names */
    tab = root.location.hash.length > 1 ? 'all' : (t === 'all' || t === 'passport' ? t : 'today');
    bp = d.createElement('div');
    bp.id = 'bp';
    bp.innerHTML = '<nav class="bp-tabs" aria-label="Arcade pages"><button type="button" data-do="tab" data-tab="today">Today</button>' +
      '<button type="button" data-do="tab" data-tab="passport">Passport</button><button type="button" data-do="tab" data-tab="all">All games</button></nav><div id="bp-body"></div>';
    wrap.insertBefore(bp, head.nextSibling);
    body = d.getElementById('bp-body');
    bp.addEventListener('click', act);
    draw();
    root.addEventListener('pageshow', function (e) { if (e.persisted) { hearts.again(); draw(); } });
    root.addEventListener('storage', function (e) { if (e.key === 'sws_favs') hearts.again(); if (!e.key || e.key === 'sws_favs' || e.key.indexOf(PRE) === 0) draw(); });
    root.addEventListener('online', draw);
    root.addEventListener('offline', draw);
    d.addEventListener('visibilitychange', function () { if (!d.hidden) draw(); });
    /* The module's own state. init() is the arcade's own call again: it reads this device only and wakes nothing. */
    if (S && S.init && S.onChange) {
      Promise.resolve(S.init({ gameId: 'portal' })).then(function () {
        beamsReady = true;
        /* only the card is redrawn: the first touch wakes the module, and that touch may be on Play */
        S.onChange(function (s) {
          beams = s;
          var old = body.querySelector('.bp-beams'), h = old && balanceCard();
          if (old && old.getAttribute('data-h') !== h) { old.insertAdjacentHTML('afterend', h); old.nextSibling.setAttribute('data-h', h); old.parentNode.removeChild(old); }
        });
      })['catch'](function () {});
    }
  }

  /* The style first, then the roster, then the page: a file that does not come leaves the arcade as it is. */
  var css = d.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/portal/pass.css?v=4';
  css.onload = function () {
    fetch('/portal/route-roster.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { roster = j && j.games ? j : null; }, function () {}).then(start);
  };
  d.head.appendChild(css);
})(typeof window !== 'undefined' ? window : this);
