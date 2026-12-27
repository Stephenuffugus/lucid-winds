/* SUNSTRAY game: the screens. Home (the room), Cats, Pair, Door; the first minute; the litter page; the cat card.
   Rules live in rules.js (pure); drawing comes from SunArt (art/sunart.js, the art lane's kit); the engine is window.SunEngine (src/engine-name.js). */
(function (W) {
  'use strict';
  var R = W.SunRules, E = W.SunEngine, A = W.SunArt, NB = W.SunNotebook, V = W.SunVoice, ECON = R.ECON;
  var DEV_LINE = 'In development, version 0.2.1';   /* the one line that marks unseen work; switch off here */
  var $ = function (s) { return document.querySelector(s); };
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* ---- the clock (tests move it: ?clock=ISO or SS.advance(hours)) ---- */
  var OFF = 0; (function () { var m = /[?&]clock=([^&]+)/.exec(location.search); if (m) { var t = Date.parse(decodeURIComponent(m[1])); if (!isNaN(t)) OFF = t - Date.now(); } })();
  function now() { return Date.now() + OFF; }
  var st = null, VW = 390, VH = 844, roomInfo = null, roomHour = -1, tab = 'home';
  var agents = {}, SPR_H = 104, viewRoom = 'front', ART_ROOM = { front: 'front', back: 'front:sprig' };
  function save() { if (st) { try { W.SunSave.save(R.serialize(st)); } catch (e) { } } }
  /* ================= the room ================= */
  function roomH() { return st && st.step === 'home' ? VH - 64 : VH; }
  function drawRoom(force) {
    var h = R.hourOf(now()), hh = Math.floor(h); if (!force && hh === roomHour && roomInfo) return; roomHour = hh;
    var rh = roomH(); roomInfo = A.room(ART_ROOM[viewRoom] || 'front', VW, rh, { hour: h, weather: 'clear' }); dimToRoom();
    var c = $('#room-bg'); c.width = roomInfo.canvas.width; c.height = roomInfo.canvas.height; c.style.width = VW + 'px'; c.style.height = rh + 'px'; c.getContext('2d').drawImage(roomInfo.canvas, 0, 0);
    placeHint(); drawFurniture();
  }
  /* the hint lives on plain wall: right of the window, under the top bar, above the door (never over the window or a cat) */
  function placeHint() { var w = roomInfo.window, d = roomInfo.door, hEl = $('#hint'), x0 = w.x + w.w + 10, x1 = VW - 10;
    hEl.style.left = x0 + 'px'; hEl.style.width = Math.max(120, x1 - x0) + 'px'; hEl.style.top = Math.max(66, w.y + 8) + 'px'; hEl.style.maxHeight = Math.max(40, d.y - w.y - 16) + 'px'; }
  /* the art kit tints the room by the hour (roomInfo.tint, a lamp pool at night): dim the paper cut-outs on top to match */
  function dimToRoom() { var f = !roomInfo.tint ? '' : roomInfo.light === 'night' ? 'brightness(0.7) saturate(0.85)' : 'brightness(0.9)';   /* the art kit's own night match (art/gallery.js) */
    $('#cats').style.filter = f; $('#furn').style.filter = f; var nd = $('.note-door'); if (nd) nd.style.filter = f; }   /* the note on the floor dims with the room */
  /* the warm spots: two cats never share one. Each napper takes the free spot nearest the middle of the sun (or lamp) patch;
     a spot is taken while another cat lies within a cat's width of it (SPOT_W across, SPOT_H deep) */
  var SPOT_W = 96, SPOT_H = 58;
  function clash(x, y, ax, ay) { return Math.abs(x - ax) < SPOT_W && Math.abs(y - ay) < SPOT_H; }
  function warmSpots(n) { var z = roomInfo.sun || roomInfo.lamp, cx = z.x + z.w / 2, cy = z.y + z.h * .7, b = floorBox(), cand = [], out = [];
    for (var dx = -240; dx <= 240; dx += 20) for (var dy = -60; dy <= 90; dy += 15) { var x = cx + dx, y = cy + dy; if (x < 64 || x > VW - 64 || y < b.y0 - 20 || y > b.y1) continue; cand.push({ x: x, y: y, d: Math.abs(dx) + Math.abs(dy) * 3 }); }
    cand.sort(function (a, c) { return a.d - c.d; });
    for (var i = 0; i < n; i++) { var f = cand.filter(function (c) { return !out.some(function (o) { return clash(c.x, c.y, o.x, o.y); }); })[0] || { x: cx, y: cy + i * SPOT_H }; out.push({ x: f.x, y: f.y }); }
    return out; }
  function warmSpot(i) { return warmSpots(i + 1)[i]; }
  /* a free place on the floor for a cat that is not napping: away from the warm spots in use and from where other cats are or are going */
  /* round 5: a kitten may tuck against a grown cat's back or side, never over its head. headSide: the side of the sprite the
     head is on (a curled cat's head is drawn at its left, every other pose looks right; flip mirrors it) */
  function headSide(o) { return (o.pose === 'curl' ? -1 : 1) * (o.flip ? -1 : 1); }
  function isKit(id) { var c = st && (st.cats[id] || (agents[id] && agents[id].cat)); return !!c && R.stage(c, now()) === 'kitten'; }
  function kitBad(x, y, o, ox, oy) { var dx = x - ox, dy = y - oy; if (Math.abs(dy) >= SPOT_H) return false;
    if (Math.abs(dx) < SPOT_W * .5) return true;                                   /* on its body */
    return dx * headSide(o) > 0 && Math.abs(dx) < SPOT_W * 1.05; }                   /* at its head */
  function freeFloor(self, x, y) { var kit = isKit(self); for (var id in agents) { var o = agents[id]; if (id === self || o.stray) continue;
      var ok = kit && !isKit(id) ? !kitBad(x, y, o, o.x, o.y) && !(o.tx !== null && o.tx !== undefined && kitBad(x, y, o, o.tx, o.ty))
        : kit || isKit(id) ? !(Math.abs(x - o.x) < SPOT_W * .55 && Math.abs(y - o.y) < SPOT_H * .6) && !(o.tx !== null && o.tx !== undefined && Math.abs(x - o.tx) < SPOT_W * .55 && Math.abs(y - o.ty) < SPOT_H * .6)
        : !(clash(x, y, o.x, o.y) || (o.tx !== null && o.tx !== undefined && clash(x, y, o.tx, o.ty)));
      if (!ok) return false; } return true; }
  /* a tuck spot against a grown cat's back */
  function tuckBy(o, i) { var b = floorBox(), sd = -headSide(o); return { x: Math.max(b.x0, Math.min(b.x1, o.x + sd * (SPOT_W * .62 + (i || 0) * 34))), y: Math.max(b.y0, Math.min(b.y1, o.y + 8 + ((i || 0) % 2) * 16)) }; }
  function pickFloor(self, fx, fy) { var b = floorBox(), best = null; for (var k = 0; k < 12; k++) { var x = fx(), y = fy(); x = Math.max(b.x0, Math.min(b.x1, x)); y = Math.max(b.y0, Math.min(b.y1, y)); if (freeFloor(self, x, y)) return { x: x, y: y }; if (!best) best = { x: x, y: y }; } return best; }
  function floorBox() { return { x0: 30, x1: VW - 30, y0: roomInfo.floorY + 40, y1: roomH() - 30 }; }
  var KIT_H = {};   /* per cat and age bucket: the h that makes a kitten's sitting sprite at least MIN_KIT_H tall */
  var MIN_KIT_H = 50;
  function spriteH(cat) { var ad = R.ageDays(cat, now()); if (ad >= ECON.ADULT_DAYS) return SPR_H; var key = cat.id + '|' + Math.round(ad * 4);
    if (!KIT_H[key]) { var t = A.catSprite(cat, { pose: 'sit', h: SPR_H, ageDays: ad }); KIT_H[key] = t.h < MIN_KIT_H ? Math.round(SPR_H * MIN_KIT_H / t.h) : SPR_H; } return KIT_H[key]; }
  function sprite(cat, pose, o) { o = o || {}; var s = A.catSprite(cat, { pose: pose, h: spriteH(cat), ageDays: R.ageDays(cat, now()), eyes: pose === 'curl' ? 'closed' : o.eyes }); if (o.now && !s.real) A.flush(); return s; }
  var POSES_USED = ['sit', 'sit34', 'curl', 'walk', 'pounce'];
  function warmSprites(cat) { POSES_USED.forEach(function (p) { sprite(cat, p); }); }   /* queues the real sprites (built in idle time) */
  function agentFor(cat) {
    var a = agents[cat.id]; if (a) return a;
    var b = floorBox(), r = E.rngFrom(cat.id, 'place');
    a = agents[cat.id] = { id: cat.id, cat: cat, x: b.x0 + r() * (b.x1 - b.x0), y: b.y0 + r() * (b.y1 - b.y0), pose: 'sit34', flip: r() < .5, tx: null, ty: null, until: 0, mode: 'idle' };
    var e = el('button', 'cat'); e.setAttribute('aria-label', cat.name); e.dataset.id = cat.id; e.appendChild(el('div', 'glow')); e.appendChild(el('canvas'));
    e.addEventListener('click', function (ev) { ev.stopPropagation(); tapCat(cat.id); });
    $('#cats').appendChild(e); a.el = e; return a;
  }
  function paint(a) {
    var cat = st.cats[a.id] || a.cat, s = sprite(cat, a.pose), c = a.el.querySelector('canvas');
    /* a new pose or age arrives as a paper silhouette first: keep showing the cat's last real sprite until it is built */
    if (s.real) a.lastReal = s; else if (a.lastReal) s = a.lastReal;
    if (a.spr !== s || a.sprC !== s.canvas) { a.spr = s; a.sprC = s.canvas; c.width = s.canvas.width; c.height = s.canvas.height; c.style.width = s.w + 'px'; c.style.height = s.h + 'px'; c.getContext('2d').drawImage(s.canvas, 0, 0); }
    var fx = a.flip ? -1 : 1, left = a.x - (a.flip ? s.w - s.footX : s.footX), top = a.y - s.footY;
    a.el.style.width = s.w + 'px'; a.el.style.height = s.h + 'px';
    c.style.transform = 'scaleX(' + fx + ')';
    a.el.style.transform = 'translate(' + left.toFixed(1) + 'px,' + top.toFixed(1) + 'px)'; a.el.style.zIndex = Math.round(a.y);
    var w = a.nap ? R.warmth(st, a.id, now()) : 0; a.el.querySelector('.glow').style.opacity = w ? (.25 + .75 * w).toFixed(2) : 0;
    a.el.classList.toggle('full', w >= 1 && R.napLeft(st, a.id, now()) > 0);
  }
  function syncCats() {
    var want = {}; R.inRoom(st).forEach(function (c) { if ((c.room || 'front') === viewRoom) want[c.id] = 1; });
    var wc = st.cats[st.firstPair.queen]; if (st.step === 'motes' && wc.home === 'window') want[wc.id] = 1;
    var s = R.strayToday(st, now()); if (st.step === 'home' && s && s.cat && viewRoom === 'front') { want[s.cat.id] = 1; }
    for (var id in agents) if (!want[id]) { agents[id].el.remove(); delete agents[id]; }
    for (var k in want) { var cat = st.cats[k] || (s && s.cat && s.cat.id === k ? s.cat : null); if (cat) agentFor(cat).stray = !st.cats[k] || cat.home === 'window'; }
  }
  /* behaviour: nappers to the warm patch, kittens tumble near their mother, bold cats come to the finger, shy ones watch */
  function think(a, t) {
    var cat = st.cats[a.id] || a.cat; if (!cat) return;
    if (a.stray || cat.home === 'window') { var win = roomInfo.window; a.x = win.x + win.w * .62; a.y = win.y + win.h + 9; a.pose = 'sit'; a.nap = false; a.el.classList.add('window'); return; }
    a.el.classList.remove('window');
    if (a.script) return;
    var naps = R.nappers(st, now()).filter(function (id) { return st.cats[id] && (st.cats[id].room || 'front') === viewRoom; }), ni = naps.indexOf(a.id), stage = R.stage(cat, now());
    if (ni >= 0 && !a.finger) { var p = warmSpots(naps.length)[ni];
      for (var kid in agents) { var ka = agents[kid]; if (kid === a.id || ka.stray || !isKit(kid) || ka.tx !== null && ka.tx !== undefined) continue;   /* a kitten in the way of a napper moves off first */
        if (kitBad(ka.x, ka.y, a, p.x, p.y)) { var kp2 = pickFloor(kid, function () { return p.x + (Math.random() - .5) * 300; }, function () { return p.y + (Math.random() - .5) * 140; }); ka.tx = kp2.x; ka.ty = kp2.y; ka.pose = 'walk'; ka.speed = 70; } } a.nap = true; if (Math.hypot(a.x - p.x, a.y - p.y) > 6) { a.tx = p.x; a.ty = p.y; a.pose = 'walk'; } else { a.tx = null; a.pose = st.step === 'pair' ? 'sit34' : 'curl'; } return; }
    a.nap = false;
    if (t < a.until && a.tx === null) return;
    if (a.tx !== null) return;
    var b = floorBox(), r = Math.random(), bold = R.boldOf(cat, now());
    if (a.finger && bold >= 3) { a.tx = a.finger.x; a.ty = a.finger.y; a.pose = 'walk'; a.finger = null; return; }
    if (a.finger) { a.flip = a.finger.x < a.x; a.finger = null; a.pose = 'sit34'; a.until = t + 2500; return; }
    if (stage === 'kitten' && !freeFloor(a.id, a.x, a.y) && a.tx === null) { var mv = pickFloor(a.id, function () { return a.x + (Math.random() - .5) * 260; }, function () { return a.y + (Math.random() - .5) * 120; }); a.tx = mv.x; a.ty = mv.y; a.pose = 'walk'; a.speed = 70; return; }   /* never left lying over a head */
    if (stage === 'kitten') { var m = agents[cat.dam]; var cx = m ? m.x : (b.x0 + b.x1) / 2, cy = m ? m.y + 20 : (b.y0 + b.y1) / 2;
      if (m && r < .3) { var tk = tuckBy(m, Math.floor(Math.random() * 3)); if (freeFloor(a.id, tk.x, tk.y)) { a.tx = tk.x; a.ty = tk.y; a.pose = 'walk'; a.speed = 70; return; } }   /* tuck against her back */
      if (r < .6) { var kp = pickFloor(a.id, function () { return cx + (Math.random() - .5) * 220; }, function () { return cy + (Math.random() - .5) * 110; }); a.tx = kp.x; a.ty = kp.y; a.pose = 'walk'; a.speed = 70; }
      else { a.pose = Math.random() < .5 ? 'sit34' : 'loaf'; a.until = t + 1200 + Math.random() * 2500; } return; }
    if (r < .35) { var fp = pickFloor(a.id, function () { return b.x0 + Math.random() * (b.x1 - b.x0); }, function () { return b.y0 + Math.random() * (b.y1 - b.y0); }); a.tx = fp.x; a.ty = fp.y; a.pose = 'walk'; a.speed = 38; }
    else { a.pose = r < .7 ? 'sit34' : r < .85 ? 'loaf' : 'curl'; a.until = t + 4000 + Math.random() * 7000; }
  }
  var last = 0;
  function frame(t) {
    var dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
    if (st && roomInfo) {
      for (var id in agents) { var a = agents[id]; think(a, t);
        if (a.tx !== null && a.tx !== undefined) { var dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy), sp = (a.speed || 45) * dt;
          if (d <= sp) { a.x = a.tx; a.y = a.ty; a.tx = null; if (a.done) { var f = a.done; a.done = null; f(); } else if (!a.nap) { a.pose = 'sit34'; a.until = t + 3000 + Math.random() * 4000; } }
          else { a.x += dx / d * sp; a.y += dy / d * sp; a.flip = dx < 0; } }
        paint(a); }
    }
    requestAnimationFrame(frame);
  }
  /* ================= the Sunbeam ring ================= */
  function drawRing(pulse) {
    var c = $('#ring-c'), D = Math.min(2, W.devicePixelRatio || 1), s = 72 * D; c.width = s; c.height = s; var g = c.getContext('2d'), n = ECON.BEAMS_PER_CAT, have = Math.min(n, st.beams);
    g.fillStyle = '#f7eedb'; g.beginPath(); g.arc(s / 2, s / 2, s * .5, 0, Math.PI * 2); g.fill();
    g.drawImage(A.ui.sunbeam(72, have / n, { dpr: D }), 0, 0, s, s);
    if (pulse && have) { var a = -Math.PI / 2 + (have - .5) / n * Math.PI * 2; g.fillStyle = 'rgba(246,211,106,.55)'; g.beginPath(); g.arc(s / 2 + Math.cos(a) * s * .4, s / 2 + Math.sin(a) * s * .4, s * .07, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#4b2f36'; g.fillStyle = 'rgba(251,246,232,.9)'; g.beginPath(); g.arc(s / 2, s / 2 + 1 * D, 12 * D, 0, Math.PI * 2); g.fill(); g.fillStyle = '#4b2f36'; g.font = 'bold ' + (15 * D) + 'px ' + 'Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(st.beams), s / 2, s / 2 + 1.5 * D);
    $('#ring').setAttribute('aria-label', st.beams + ' Sunbeams');
  }
  function hint(t) { $('#hint').textContent = t || ''; }
  function floatText(x, y, t) { var f = el('div', 'float', t); f.style.left = x + 'px'; f.style.top = y + 'px'; $('#fx').appendChild(f); requestAnimationFrame(function () { f.style.transform = 'translateY(-40px)'; f.style.opacity = 0; }); setTimeout(function () { f.remove(); }, 1100); }
  /* ================= the first minute ================= */
  var hand = null;
  function handAt(x, y) {
    if (!hand) { hand = el('canvas', 'hand'); var D = Math.min(2, W.devicePixelRatio || 1); hand.width = 56 * D; hand.height = 70 * D; var g = hand.getContext('2d'); g.scale(D, D);
      /* a cut-paper hand pointing up: palm, curled fingers, one long index finger */
      var P2 = A._.P, cut = function (pts, s) { return P2.cut(pts, 'hand' + s, { step: 4, amp: .3, wander: .5 }); };
      P2.piece(g, cut(P2.rectPts(16, 2, 13, 40, 6), 'f'), '#f7e2cf', 1.2, 'hf');
      P2.piece(g, cut(P2.ellipse(22.5, 4, 6.5, 4, 0, 12), 't'), '#f7e2cf', 0, 'ht');
      P2.piece(g, cut([[10, 30], [16, 26], [30, 26], [38, 30], [44, 34], [46, 46], [42, 60], [30, 66], [18, 64], [10, 52], [8, 40]], 'p'), '#f3d6bf', 1.4, 'hp');
      [[31, 33], [37, 36], [42, 41]].forEach(function (k, i) { P2.piece(g, cut(P2.ellipse(k[0], k[1], 5, 6, 0, 12), 'k' + i), '#f7e2cf', .6, 'hk' + i); });
      P2.piece(g, cut(P2.rectPts(12, 60, 32, 10, 4), 'c'), '#a4bfcf', .8, 'hc');
      $('#fx').appendChild(hand); }
    hand.style.display = 'block'; hand.style.left = (x - 22) + 'px'; hand.style.top = (y + 22) + 'px';
  }
  function hideHand() { if (hand) hand.style.display = 'none'; }
  var motes = [];
  function startMotes() {
    var z = roomInfo.sun || roomInfo.lamp, n = st.motes, spots = [[1.05, -.4], [.55, -1.5], [.15, -1.2], [.3, 1.7], [.8, 1.4]];
    hint('Tap the warm light');
    for (var i = 0; i < n; i++) (function (i) { setTimeout(function () {
      var m = el('button', 'mote pop'); m.setAttribute('aria-label', 'warm light'); var p = spots[(i + ECON.FIRST_MOTES - n) % 5];
      m.style.left = Math.max(40, Math.min(VW - 40, z.x + z.w * p[0])) + 'px'; m.style.top = (z.y + z.h * .5 + p[1] * 40) + 'px';
      m.addEventListener('click', function (ev) { ev.stopPropagation(); V.touch(); tapMote(m); }); $('#fx').appendChild(m); m.style.pointerEvents = 'auto'; motes.push(m);
      if (motes.length === 1) pointNext();
    }, 350 + i * 320); })(i);
  }
  function pointNext() { var m = motes.filter(function (x) { return !x.classList.contains('go'); })[0]; if (m) handAt(parseFloat(m.style.left), parseFloat(m.style.top)); else hideHand(); }
  function tapMote(m) {
    if (m.classList.contains('go')) return; var r = R.tapMote(st, now()); if (!r.ok) return;
    m.classList.add('go'); m.style.left = (VW / 2) + 'px'; m.style.top = '44px'; setTimeout(function () { m.remove(); drawRing(true); }, 700);
    pointNext(); save();
    if (r.cameIn) { hideHand(); hint(''); setTimeout(windowCatComesIn, 800); }
  }
  function windowCatComesIn() {
    var q = st.cats[st.firstPair.queen], a = agents[q.id], tom = agents[st.firstPair.tom]; drawRing();
    a.el.classList.remove('window'); a.stray = false;
    a.script = true; a.pose = 'pounce'; a.speed = 260; a.tx = a.x; a.ty = roomInfo.floorY + 36;   /* a hop down from the sill, then across to him */
    a.done = function () { a.pose = 'walk'; a.speed = 90; a.tx = Math.min(VW - 70, tom.x + 120); a.ty = tom.y + 6; a.done = function () { a.pose = 'sit34'; a.flip = true; meetCard(q); }; };
  }
  /* her card: name, "one of a kind", two notes with arrows to the features they name */
  var ANCHOR = { colour: [.55, .55], pattern: [.6, .6], white: [.45, .82], points: [.35, .25], coat: [.75, .6], eyes: [.38, .3], tail: [.85, .7], toes: [.4, .95], curl: [.35, .1], earSize: [.3, .1], build: [.6, .65] };
  function featuresOf(cat, other) {
    var L = R.layers(cat), O = other ? R.layers(other) : {}, ks = ['colour', 'white', 'pattern', 'coat', 'eyes', 'tail', 'toes', 'curl', 'points'], out = [];
    ks.forEach(function (k) { if (L[k] && L[k] !== O[k] && !/^none$|usual toes|straight ears|full tail/.test(L[k])) out.push([k, L[k]]); });
    return out.slice(0, 2);
  }
  function meetCard(q) {
    var o = $('#overlay'); o.hidden = false; o.innerHTML = '';
    var c = el('div', 'card'); c.innerHTML = '<div class="nm">' + esc(q.name) + '</div><div class="one">one of a kind</div>';
    var wrap = el('div'); wrap.style.position = 'relative'; wrap.style.height = '220px'; var po = { ageDays: R.ageDays(q, now()) }, por = A.catPortrait(q, 200, po); por.className = 'portrait'; por.style.margin = '0 auto'; wrap.appendChild(por);
    var arr = el('canvas'); arr.width = 272; arr.height = 220; arr.style.position = 'absolute'; arr.style.left = '0'; arr.style.top = '0'; wrap.appendChild(arr); c.appendChild(wrap);
    var g = arr.getContext('2d'), fe = featuresOf(q, st.cats[st.firstPair.tom]);
    fe.forEach(function (f, i) { var hnd = A.ui.hand(R.plain(f[1]).replace(/^./, function (x) { return x.toUpperCase(); }), 17), side = i ? 1 : 0;
      hnd.style.position = 'absolute'; hnd.style.top = (i ? 150 : 10) + 'px'; hnd.style[side ? 'right' : 'left'] = '-6px'; wrap.appendChild(hnd);
      var an = ANCHOR[f[0]] || [.5, .5], fr = A.featureAt(q, { ageDays: po.ageDays, portrait: 200 }, FEATURE[f[0]] || 'coat'), px = fr ? 36 + fr.x + fr.w / 2 : 36 + 200 * an[0], py = fr ? fr.y + fr.h / 2 : 200 * an[1], hx = side ? 272 - 30 : 30, hy = (i ? 150 : 10) + 30;
      A.ui.arrow(g, hx, hy, px, py); });
    o.appendChild(c);
    var close = function () { o.hidden = true; o.innerHTML = ''; showHeart(); };
    o.onclick = close; setTimeout(function () { if (!o.hidden && o.contains(c)) close(); }, 3200);
    V.meow(E.voice(q, R.lifeDays(q, now())));
  }
  /* the one clear way to put them together: a heart between them */
  var heart = null;
  function showHeart() {
    if (st.step !== 'pair') return; var q = agents[st.firstPair.queen], t = agents[st.firstPair.tom]; if (!q || !t) return;
    q.script = true; t.script = true; t.pose = 'sit34'; t.flip = false; q.pose = 'sit34'; q.flip = true;
    if (!heart) { heart = el('button', 'heart'); heart.setAttribute('aria-label', 'Put them together'); heart.appendChild(A.ui.icon('heart', 46)); heart.addEventListener('click', function (ev) { ev.stopPropagation(); firstPairing(); }); $('#fx').appendChild(heart); heart.style.pointerEvents = 'auto'; }
    heart.style.left = ((q.x + t.x) / 2) + 'px'; heart.style.top = (Math.min(q.y, t.y) - 70) + 'px';
    hint('Tap the heart');
  }
  function firstPairing() {
    var r = R.pair(st, st.firstPair.queen, st.firstPair.tom, now()); if (!r.ok) return; heart.remove(); heart = null; hint(''); save();
    var q = st.cats[st.firstPair.queen], t = st.cats[st.firstPair.tom]; V.purr(E.voice(q, 400), 1.5);
    setTimeout(function () { litterPage(r.litter); }, 500);
  }
  /* ================= the litter page ================= */
  var FEATURE = { colour: 'coat', pattern: 'pattern', silver: 'coat', salt: 'coat', points: 'coat', coat: 'coat', fullness: 'coat', build: 'coat', legs: 'paws', white: 'white', eyes: 'eyes', eyeShape: 'eyes', eyeSize: 'eyes', eyeSpace: 'eyes', eyeTilt: 'eyes',
    earSize: 'ears', earSet: 'ears', earTip: 'ears', tufts: 'ears', curl: 'ears', tail: 'tail', tailLen: 'tail', carriage: 'tail', toes: 'paws', muzzle: 'eyes', noseSize: 'eyes', noseShape: 'eyes', whiskers: 'eyes' };
  /* a portrait in a box that can light one PART of the cat when the art kit can say where it is (SunArt.featureAt) */
  function portraitBox(cat, size) {
    var box = el('div', 'pbox'), o = { pose: 'sit34', ageDays: R.ageDays(cat, now()) }, p = A.catPortrait(cat, size, o); p.classList.add('portrait');
    box.style.width = size + 'px'; box.style.height = size + 'px'; box.appendChild(p); box._cat = cat; box._size = size; box._opts = o; return box;
  }
  function lightPart(box, layer) {
    box.querySelectorAll('.part').forEach(function (x) { x.remove(); }); var p = box.querySelector('.portrait');
    if (!layer) { p.classList.remove('lit'); return; }
    if (typeof A.featureAt !== 'function') { p.classList.add('lit'); return; }   // until the art lane's featureAt: the whole cat
    var cat = box._cat, size = box._size, r = A.featureAt(cat, { pose: 'sit34', ageDays: box._opts.ageDays, portrait: size }, FEATURE[layer] || 'coat');
    if (!r) r = A.featureAt(cat, { pose: 'sit34', ageDays: box._opts.ageDays, portrait: size }, 'coat'); if (!r) { p.classList.add('lit'); return; }
    var d = el('div', 'part'); d.style.left = r.x + 'px'; d.style.top = r.y + 'px'; d.style.width = r.w + 'px'; d.style.height = r.h + 'px'; box.appendChild(d);
  }
  function litterPage(L) {
    L.kittens.forEach(function (id) { if (st.cats[id]) warmSprites(st.cats[id]); });   /* their room sprites build while the page is read */
    var o = $('#overlay'); o.hidden = false; o.onclick = null; o.innerHTML = ''; o.scrollTop = 0;
    var q = st.cats[L.dam], t = st.cats[L.sire], pg = el('div', 'page litter'), small = VH < 760, PS = small ? 92 : 132, KS = small ? 76 : 118;
    pg.appendChild(el('h2', '', (L.kittens.length === 1 ? 'One kitten' : 'A litter of ' + ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][L.kittens.length])));
    var par = el('div', 'parents'), pcs = {};
    [[q, 'mother'], [t, 'father']].forEach(function (x) { var col = el('div', 'pcol'), bx = portraitBox(x[0], PS); col.appendChild(el('div', 'featnote')); col.appendChild(bx); col.appendChild(el('div', 'nm', esc(x[0].name) + ', ' + x[1])); par.appendChild(col); pcs[x[0].id] = col; });
    pg.appendChild(par);
    var kits = el('div', 'kits');
    R.litterTags(st, L).forEach(function (row) {
      var k = st.cats[row.id], col = el('div', 'kcol'), bx = portraitBox(k, KS); col.appendChild(bx);
      var kt = el('div', 'kt'); col.appendChild(kt);
      kt.appendChild(el('div', 'nm', esc(k.name) + ' <span class="ds">' + (k.sex === 'F' ? 'girl, ' : 'boy, ') + esc(R.plain(E.pheno(k).desc.toLowerCase())) + '</span>'));
      row.tags.forEach(function (tg) { var b = el('button', 'tagb'), it = tg.item; b.appendChild(A.ui.tag(R.plain(tg.text), tg.tone, { size: 14 })); b.setAttribute('aria-label', R.plain(tg.text));
        b.addEventListener('click', function () { lightTag(pg, b, bx, it, it.from === 'dam' ? [pcs[q.id]] : it.from === 'sire' ? [pcs[t.id]] : [pcs[q.id], pcs[t.id]]); }); kt.appendChild(b); });
      kits.appendChild(col);
    });
    pg.appendChild(kits);
    var tree = el('canvas'); tree.id = 'tree'; pg.appendChild(tree);
    var btn = el('div', 'btns stick'), wb = el('button', 'sa-btn', 'Welcome them home'); wb.id = 'welcome'; btn.appendChild(wb); pg.appendChild(btn);
    wb.addEventListener('click', function () { R.welcome(st, L.id); save(); o.hidden = true; o.innerHTML = ''; afterLitter(L); });
    o.appendChild(pg);
    requestAnimationFrame(function () { drawTree(pg, tree, par, kits); });
  }
  function drawTree(pg, tree, par, kits) {
    var D = Math.min(2, W.devicePixelRatio || 1), r = pg.getBoundingClientRect(); tree.width = r.width * D; tree.height = r.height * D; tree.style.width = r.width + 'px'; tree.style.height = r.height + 'px';
    var g = tree.getContext('2d'); g.scale(D, D); var pr = par.getBoundingClientRect(), y0 = pr.bottom - r.top, x1 = pr.left - r.left + pr.width * .27, x2 = pr.left - r.left + pr.width * .73, mx = (x1 + x2) / 2, lx = 14;
    A.ui.treeLine(g, [[x1, y0 - 6], [x1, y0 + 4], [x2, y0 + 4], [x2, y0 - 6]]); A.ui.treeLine(g, [[mx, y0 + 4], [mx, y0 + 10], [lx, y0 + 10]]);
    var ks = kits.querySelectorAll('.kcol'), lastY = y0 + 10;
    ks.forEach(function (k) { var pp = k.querySelector('.pbox').getBoundingClientRect(), y = pp.top - r.top + pp.height * .6; A.ui.treeLine(g, [[lx, y], [pp.left - r.left + 8, y]]); lastY = y; });
    A.ui.treeLine(g, [[lx, y0 + 10], [lx, lastY]]);
  }
  function lightTag(pg, b, kbox, it, parentCols) {
    pg.querySelectorAll('.pbox').forEach(function (x) { lightPart(x, null); }); pg.querySelectorAll('.tagb.on').forEach(function (x) { x.classList.remove('on'); }); pg.querySelectorAll('.featnote').forEach(function (x) { x.innerHTML = ''; });
    b.classList.add('on'); lightPart(kbox, it.layer);
    parentCols.forEach(function (col) { lightPart(col.querySelector('.pbox'), it.layer); col.querySelector('.featnote').appendChild(A.ui.hand(it.kind === 'new' ? 'carried it, hidden' : R.plain(it.look), 14)); });
  }
  function afterLitter(L) {
    st.step = 'home'; R.placeCats(st); save(); $('#tabs').hidden = false; $('#room').classList.add('tabbed'); drawRoom(true);
    for (var id in agents) agents[id].script = false;
    var q = agents[L.dam]; L.kittens.forEach(function (id, i) { var cat = st.cats[id]; if (cat.home !== 'room') return; var a = agentFor(cat), tk = q ? tuckBy(q, i) : { x: VW / 2 + (i - 1.5) * 50, y: 600 }; a.x = tk.x; a.y = tk.y; if (!freeFloor(a.id, a.x, a.y)) { var f2 = pickFloor(a.id, function () { return tk.x + (Math.random() - .5) * 200; }, function () { return tk.y + (Math.random() - .5) * 90; }); a.x = f2.x; a.y = f2.y; } a.pose = 'sit34'; });
    refresh();
    setTimeout(function () { R.tickRequests(st, now()); save(); noteUnderDoor(); }, 1600);
  }
  /* ================= the note under the door ================= */
  function noteUnderDoor() {
    var old = $('.note-door'); if (old) old.remove(); if (!st.requests.length) return;
    var d = roomInfo.door, n = el('button', 'note-door', 'a note'); n.setAttribute('aria-label', 'A note under the door');
    /* it slides out from under the door and comes to lie on the floor in front of it, clear of the door's foot */
    var nx = Math.max(8, Math.min(VW - 70, d.x + d.w / 2 - 31)), ny = Math.max(d.y + d.h, roomInfo.floorY) + 16;
    n.style.left = nx + 'px'; n.style.top = (d.y + d.h - 30) + 'px'; n.style.opacity = '0'; $('#fx').appendChild(n); n.style.pointerEvents = 'auto'; n.style.minHeight = '48px'; n.style.minWidth = '62px'; if (roomInfo) dimToRoom();
    requestAnimationFrame(function () { requestAnimationFrame(function () { n.style.top = ny + 'px'; n.style.opacity = '1'; }); });
    n.addEventListener('click', function (ev) { ev.stopPropagation(); showTab('door'); });
  }
  /* ================= tapping cats ================= */
  function tapCat(id) {
    V.touch(); var cat = st.cats[id];
    if (!cat || cat.home === 'window') { if (st.step === 'home') showTab('door'); return; }
    if (st.step !== 'home') { V.purr(E.voice(cat, R.lifeDays(cat, now())), 1.2); return; }
    var a = agents[id], got = R.pet(st, id, now());
    if (got) { floatText(a.x, a.y - 70, '+1'); drawRing(true); save(); V.purr(E.voice(cat, R.lifeDays(cat, now())), 1.2); return; }
    V.purr(E.voice(cat, R.lifeDays(cat, now()))); save(); catCard(id);
  }
  /* ================= the cat card ================= */
  function catCard(id) {
    var cat = st.cats[id], o = $('#overlay'); o.hidden = false; o.onclick = null; o.innerHTML = ''; o.scrollTop = 0; var pg = el('div', 'page'), all = st.order.map(function (k) { return st.cats[k]; });
    var p = E.pheno(cat), pool = E.pool(ECON.HOME_CELL), rare = E.rarityHere(pool, cat), por = A.catPortrait(cat, 200, { ageDays: R.ageDays(cat, now()) }); por.className = 'portrait';
    pg.appendChild(por);
    var nm = el('input', 'rename'); nm.value = cat.name; nm.setAttribute('aria-label', 'Name'); nm.maxLength = 24; nm.addEventListener('change', function () { var v = nm.value.replace(/[<>&"]/g, '').trim(); if (v) { cat.name = v; save(); } });
    var c1 = el('div'); c1.style.textAlign = 'center'; c1.appendChild(nm); pg.appendChild(c1);
    var stg = R.stage(cat, now()); pg.appendChild(el('div', 'one', (cat.sex === 'F' ? 'queen' : 'tom') + ', ' + stg + (cat.home === 'basket' ? ', waiting in the basket' : cat.home === 'gone' ? ', went to ' + esc(cat.leftTo || 'a new home') : '') + '<br>' + esc(R.plain(p.desc)) + ', ' + esc(p.eyeText)));
    pg.lastChild.style.textAlign = 'center';
    if (cat.home !== 'gone' && st.step === 'home') { var bt = el('div', 'btns');
      [['Play', 'play'], ['Feed', 'feed']].forEach(function (x) { var b = el('button', 'sa-btn quiet', x[0]); b.addEventListener('click', function () { var n = R.care(st, id, x[1], now()); b.textContent = n ? x[0] + ': +1 Sunbeam' : x[0] + ': done for today'; drawRing(); save(); V.meow(E.voice(cat, R.lifeDays(cat, now()))); }); bt.appendChild(b); });
      var mw = el('button', 'sa-btn quiet', 'Hear'); mw.addEventListener('click', function () { V.touch(); V.meow(E.voice(cat, R.lifeDays(cat, now()))); }); bt.appendChild(mw); pg.appendChild(bt); }
    pg.appendChild(el('div', 'grp', 'Looks, and how many strays here share them'));
    var L = R.layers(cat); ['colour', 'pattern', 'white', 'points', 'silver', 'coat', 'eyes', 'tail', 'toes', 'curl', 'earSize', 'build', 'bold', 'cuddle', 'pitch'].forEach(function (k) {
      if (L[k] === null || L[k] === undefined) return; var rr = rare[k], shown = k === 'colour' && L[k] === 'black' && p.showTabby && !p.silver ? 'brown (black-based)' : L[k]; pg.appendChild(el('div', 'lay', '<span>' + esc(E.LAYERS[k].name) + ': ' + esc(R.plain(shown)) + '</span><span class="r">' + esc(rr ? rr.words : '') + '</span>')); });
    pg.appendChild(el('div', 'grp', 'Family'));
    var fam = E.kinfolk(cat, all), dam = st.cats[cat.dam], sire = st.cats[cat.sire];
    pg.appendChild(el('div', '', dam || sire ? 'Mother ' + esc(dam ? dam.name : 'unknown') + ', father ' + esc(sire ? sire.name : 'unknown') : esc(cat.from || 'Parents unknown')));
    if (fam.kittens.length) pg.appendChild(el('div', '', 'Kittens: ' + fam.kittens.map(function (k) { return esc(k.name); }).join(', ')));
    if (fam.siblings.length) pg.appendChild(el('div', '', 'Littermates: ' + fam.siblings.map(function (k) { return esc(k.name); }).join(', ')));
    pg.appendChild(el('div', 'grp', 'Notebook'));
    var nb = NB.notebook(cat, all).filter(function (x) { return x.status !== 'shows'; }).slice(0, 6), ul = el('ul', 'nb');
    if (!nb.length) ul.appendChild(el('li', '', 'Nothing hidden worth noting yet.'));
    nb.forEach(function (x) { ul.appendChild(el('li', x.status, (x.status === 'proved' ? 'Carries ' : 'May carry ') + esc(R.plain(x.gene)) + ', ' + esc(x.why))); }); pg.appendChild(ul);
    pg.appendChild(el('div', 'grp', 'Card code'));
    var code = el('div', '', '<code style="font-size:12px;word-break:break-all">' + esc(R.catCode(cat)) + '</code>'); pg.appendChild(code);
    var bt2 = el('div', 'btns'), cl = el('button', 'sa-btn', 'Close'); cl.addEventListener('click', function () { o.hidden = true; o.innerHTML = ''; }); bt2.appendChild(cl); pg.appendChild(bt2);
    o.appendChild(pg);
  }
  /* ================= the tabs ================= */
  function showTab(t) {
    tab = t; document.querySelectorAll('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === t); });
    var sh = $('#sheet'), mt = $('#map-tab');
    if (t !== 'map' && !mt.hidden) { mt.hidden = true; W.SunMap.close(); }
    if (t === 'map') { sh.hidden = true; mt.hidden = false; W.SunMap.open(mt, GAME); return; }
    if (t === 'home') { sh.hidden = true; return; }
    sh.hidden = false; sh.innerHTML = ''; sh.scrollTop = 0;
    if (t === 'cats') catsTab(sh); else if (t === 'pair') pairTab(sh); else if (t === 'door') doorTab(sh);
  }
  function catRow(c, sub, onclick) { var r = el('button', 'row'); r.appendChild(A.catPortrait(c, 56, { ageDays: R.ageDays(c, now()) })); var tx = el('div', '', esc(c.name) + '<div class="sub">' + sub + '</div>'); r.appendChild(tx); r.addEventListener('click', onclick || function () { catCard(c.id); }); return r; }
  function catsTab(sh) {
    sh.appendChild(el('h2', '', 'Your cats'));
    var room = R.owned(st).filter(function (c) { return c.home === 'room'; }), bask = R.owned(st).filter(function (c) { return c.home === 'basket'; }), gone = R.everyone(st).filter(function (c) { return c.home === 'gone'; });
    sh.appendChild(el('div', 'grp', 'At home, ' + room.length + ' of ' + st.beds + ' beds'));
    room.forEach(function (c) { sh.appendChild(catRow(c, (c.sex === 'F' ? 'queen' : 'tom') + ', ' + R.stage(c, now()) + ', ' + esc(R.plain(E.pheno(c).desc.toLowerCase())))); });
    if (bask.length) { sh.appendChild(el('div', 'grp', 'Waiting in the basket for a bed')); bask.forEach(function (c) { sh.appendChild(catRow(c, R.stage(c, now()) + ', ' + esc(R.plain(E.pheno(c).desc.toLowerCase())))); }); }
    var bb = el('div', 'btns'), b = el('button', 'sa-btn quiet', 'Another bed, ' + ECON.BED_COST + ' Sunbeams'); b.addEventListener('click', function () { if (R.buyBed(st)) { save(); drawRing(); refresh(); showTab('cats'); } else b.textContent = 'Not enough Sunbeams yet'; }); bb.appendChild(b); sh.appendChild(bb);
    if (st.rooms.length < 2) { var rb = el('button', 'sa-btn quiet', 'A second room, ' + ECON.SECOND_ROOM_COST + ' Sunbeams'); rb.addEventListener('click', function () { if (R.buyRoom(st)) { save(); drawRing(); refresh(); showTab('cats'); } else rb.textContent = 'Not enough Sunbeams yet'; }); bb.appendChild(rb); }
    sh.appendChild(el('div', 'grp', 'A cat from a card code'));
    var cin = el('input', 'rename'); cin.placeholder = 'SS5.'; cin.style.fontSize = '14px'; cin.style.width = '100%'; sh.appendChild(cin);
    var cb = el('div', 'btns'), rd = el('button', 'sa-btn quiet', 'Read the code'); rd.addEventListener('click', function () { var c = R.readCode(cin.value, now()); if (!c) { rd.textContent = 'That code does not read'; return; } if (st.cats[c.id]) { rd.textContent = c.name + ' is already here'; return; } c.home = 'basket'; c.from = 'came by a card code'; R.addCat(st, c); R.placeCats(st); save(); refresh(); showTab('cats'); }); cb.appendChild(rd); sh.appendChild(cb);
    if (gone.length) { sh.appendChild(el('div', 'grp', 'Gone to new homes')); gone.forEach(function (c) { sh.appendChild(catRow(c, 'with ' + esc(c.leftTo || 'a new family'))); }); }
    sh.appendChild(el('div', 'dev', DEV_LINE + '. Your cats stay on this phone: no account. Only the Map tab asks OpenFreeMap for street maps.' + (W.SUNSTRAY_PREVIEW ? '' : ' <a href="privacy.html">Privacy</a>')));
  }
  var pick = { q: null, t: null };
  /* THE PAIR SCREEN offers only grown cats, and for the queen picked only toms who are not her family (R.isFamily, the
     same rule R.pair holds). A tom already picked steps back when a queen of his family is picked: the one line says why. */
  function pairTab(sh) {
    sh.appendChild(el('h2', '', 'Pair'));
    var t = now(), home = R.owned(st), grown = home.filter(function (c) { return R.stage(c, t) === 'adult'; });
    var qs = grown.filter(function (c) { return c.sex === 'F'; }), ts = grown.filter(function (c) { return c.sex === 'M'; });
    st.pending.forEach(function (p) { sh.appendChild(el('div', 'note', esc(st.cats[p.dam].name) + ' and ' + esc(st.cats[p.sire].name) + ': kittens in ' + Math.max(1, Math.ceil((p.readyAt - t) / 6e4)) + ' minutes')); });
    var q = st.cats[pick.q], m = st.cats[pick.t], family = false;
    if (q && qs.indexOf(q) < 0) { pick.q = null; q = null; }
    if (m && ts.indexOf(m) < 0) { pick.t = null; m = null; }
    if (q && m && R.isFamily(st, q, m)) { family = true; pick.t = null; m = null; }
    if (q) ts = ts.filter(function (c) { return !R.isFamily(st, q, c); });
    function chooser(list, key, label, sex) { sh.appendChild(el('div', 'grp', label)); var row = el('div', 'pick');
      list.forEach(function (c) { var b = el('button', pick[key] === c.id ? 'on' : ''); b.appendChild(A.catPortrait(c, 64, { ageDays: R.ageDays(c, t) })); b.appendChild(el('div', '', esc(c.name)));
        b.addEventListener('click', function () { pick[key] = c.id; showTab('pair'); }); row.appendChild(b); });
      if (list.length) sh.appendChild(row);
      else if (key === 't' && q) sh.appendChild(el('div', 'one', 'No match for ' + esc(q.name) + ' at home yet. A stray from the window could be one.'));
      else sh.appendChild(el('div', 'one', home.some(function (c) { return c.sex === sex; }) ? 'None grown yet.' : 'None at home yet.')); }
    chooser(qs, 'q', 'A queen', 'F'); chooser(ts, 't', 'A tom', 'M');
    if (family) { sh.appendChild(el('div', 'one', esc(R.FAMILY))); return; }
    if (!q || !m) { if (qs.length && ts.length) sh.appendChild(el('div', 'one', 'Pick one of each.')); return; }
    var can = R.canPair(st, q, m, t);
    var od = R.oddsFor(q, m); sh.appendChild(el('div', 'grp', 'Each kitten'));
    od.rows.forEach(function (r) { var bx = el('div', 'bars'); bx.appendChild(el('div', '', '<b>' + esc(r.name) + '</b>'));
      r.bars.slice(0, 4).forEach(function (x) { bx.appendChild(el('div', 'b', '<span class="lbl">' + esc(x.label) + '</span><i style="width:' + Math.round(x.p * 45) + '%"></i><span>' + Math.round(x.p * 100) + '%</span>')); }); sh.appendChild(bx); });
    if (od.carries.length) { sh.appendChild(el('div', 'grp', 'May also appear, hidden')); sh.appendChild(el('div', 'one', od.carries.slice(0, 6).map(function (x) { return esc(x.label) + ' ' + Math.round(x.p * 100) + '%'; }).join(', '))); }
    var bt = el('div', 'btns'), go = el('button', 'sa-btn', can.ok ? 'Pair them' : esc(can.why)); go.disabled = !can.ok;
    go.addEventListener('click', function () { var r = R.pair(st, q.id, m.id, now()); save(); if (r.litter) litterPage(r.litter); else showTab('pair'); }); bt.appendChild(go); sh.appendChild(bt);
  }
  var reqDraw = {};
  function wantedCat(req) {
    if (reqDraw[req.id]) return reqDraw[req.id];
    var FORCE = { points: { point: [['C', '22']], mink: [['C', '12']], sepia: [['C', '11']] }, toes: { 'extra toes': [['Pd', '00']] }, curl: { 'curled ears': [['Cu', '00']] }, tail: { 'pom-pom tail': [['Jb', '00']], 'short kinked tail': [['Jb', '01']] }, coat: { 'long hair': [['L', '11']] } };
    for (var i = 0; i < 400; i++) { var c = E.newCat('want|' + req.id + '|' + i), fs = [];
      Object.keys(req.want).forEach(function (k) { var f = FORCE[k] && FORCE[k][req.want[k]]; if (f) fs = fs.concat(f); }); fs.forEach(function (f) { c.g = E.setPair(c.g, f[0], f[1]); });
      c.born = 0; if (R.matches(c, Object.assign({}, req.want, { bold: undefined }), 1e13) || i === 399) { delete req.want.bold_; return (reqDraw[req.id] = c); } }
  }
  function doorTab(sh) {
    sh.appendChild(el('h2', '', 'The door'));
    var t = now(), s = R.strayToday(st, t);
    sh.appendChild(el('div', 'grp', 'At the window'));
    if (s && s.cat) { var r = catRow(s.cat, esc(R.plain(E.pheno(s.cat).desc)) + (s.shy ? ', shy: needs visits on two different days' : '') + '<br>' + (st.strays.gift ? 'Followed you home from your first walk. Free.' : s.given + ' of ' + s.need + ' Sunbeams given'), function () {}); sh.appendChild(r);
      var paid = s.given >= s.need, bt = el('div', 'btns'), b = el('button', 'sa-btn', paid ? 'Let ' + (s.cat.sex === 'F' ? 'her' : 'him') + ' in' : st.beams ? 'Give Sunbeams (you have ' + st.beams + ')' : 'No Sunbeams to give yet'); b.disabled = !st.beams && !paid; b.addEventListener('click', function () { var g = R.giveStray(st, now()); save(); drawRing(); if (g.cameIn) { refresh(); sh.innerHTML = ''; showTab('home'); } else showTab('door'); }); bt.appendChild(b); sh.appendChild(bt); }
    else if (s && s.arrivesAt) sh.appendChild(el('div', 'one', 'Nobody yet. Strays come most often at dawn and dusk.'));
    else sh.appendChild(el('div', 'one', 'No more strays today.'));
    sh.appendChild(el('div', 'grp', 'Notes under the door'));
    if (!st.requests.length) sh.appendChild(el('div', 'one', 'No notes now.'));
    st.requests.forEach(function (req) {
      var n = el('div', 'note'); n.appendChild(el('div', '', 'From ' + esc(req.family) + ':'));
      n.appendChild(el('div', 'want', 'Looking for ' + esc(R.plain(req.text)) + '.'));
      var row = el('div'); row.style.display = 'flex'; row.style.alignItems = 'center'; row.style.gap = '8px'; var wc = wantedCat(req); if (wc) { row.appendChild(A.catPortrait(wc, 80)); }
      var fk = Object.keys(req.want).filter(function (k) { return k !== 'bold'; })[0]; if (fk) row.appendChild(A.ui.hand('look: ' + R.plain(req.want[fk]), 15)); n.appendChild(row);
      n.appendChild(el('div', 'one', 'Gift: ' + req.gift + ' Sunbeams and a ' + esc((A.furniture.filter(function (f) { return f.id === req.furniture; })[0] || { name: req.furniture }).name.toLowerCase())));
      var match = R.owned(st).filter(function (c) { return R.stage(c, t) !== 'kitten' && R.matches(c, req.want, t); });
      match.forEach(function (c) { var b = el('button', 'sa-btn quiet', 'Send ' + esc(c.name)); b.addEventListener('click', function () { var r = R.fulfil(st, req.id, c.id, now()); if (r.ok) { save(); drawRing(); refresh(); showTab('door'); } }); n.appendChild(b); });
      if (!match.length) n.appendChild(el('div', 'one', 'None of your grown cats fits yet.'));
      sh.appendChild(n); });
    if (st.store.length) { sh.appendChild(el('div', 'grp', 'Gifts to place in the room')); st.store.forEach(function (it) { sh.appendChild(el('div', 'one', esc((A.furniture.filter(function (f) { return f.id === it.id; })[0] || {}).name || it.id) + ', from ' + esc(it.from))); }); sh.appendChild(el('div', 'one', 'Tap a ring in the room at home to place the first one.')); }
  }
  /* ================= furniture in the room ================= */
  /* the art kit's pieces each have a kind that says where they stand: floor pieces on the floor slots, tall ones in the corner
     or by the lamp, rugs on the rug, wall pieces on the wall, sill pieces on the sill, the curtain at the window */
  var FURN_SCALE = .62, FITS = { floor: ['floor'], tall: ['tall'], rug: ['rug'], wall: ['wall'], sill: ['sill'], window: ['window'] };
  function fitsSlot(id, sl) { var p = A.furniture.filter(function (x) { return x.id === id; })[0]; return !!p && (FITS[p.kind] || ['floor']).indexOf(sl.kind) >= 0; }
  function drawFurniture() {
    var f = $('#furn'); f.innerHTML = ''; if (!roomInfo || !st) return;
    roomInfo.slots.forEach(function (sl) { var it = st.furniture[sl.id];
      if (it) { var src = A.furnitureSprite(it.id, FURN_SCALE); if (!src) return; var c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0);
        c.className = 'furn'; c.style.width = src.cssW + 'px'; c.style.height = src.cssH + 'px'; c.style.left = (sl.x - src.footX) + 'px';
        c.style.top = (sl.kind === 'wall' || sl.kind === 'window' ? sl.y - src.pad : sl.y - src.footY) + 'px'; f.appendChild(c);
        if (!it.from) return; var lb = el('div', 'furn-from', 'from ' + esc(it.from)); lb.style.left = sl.x + 'px'; lb.style.top = (sl.y + 8) + 'px'; f.appendChild(lb); }
      else if (st.store.length && st.step === 'home' && tab === 'home' && fitsSlot(st.store[0].id, sl)) { var b = el('button', 'slot-plus', '+'); b.setAttribute('aria-label', 'Place a gift here'); b.style.left = sl.x + 'px'; b.style.top = sl.y + 'px';
        b.addEventListener('click', function (ev) { ev.stopPropagation(); R.placeFurniture(st, 0, sl.id); save(); drawFurniture(); }); f.appendChild(b); } });
  }
  /* ================= refresh ================= */
  function refresh() {
    syncCats(); drawRing(); drawFurniture();
    var bk = R.owned(st).filter(function (c) { return c.home === 'basket'; }).length, bb = $('#basket-btn');
    var rs = $('#room-switch'); if (!rs) { rs = el('button', 'room-switch'); rs.id = 'room-switch'; $('#room').appendChild(rs); rs.addEventListener('click', function (ev) { ev.stopPropagation(); viewRoom = viewRoom === 'front' ? 'back' : 'front'; drawRoom(true); refresh(); }); }
    rs.hidden = st.rooms.length < 2 || st.step !== 'home'; rs.textContent = viewRoom === 'front' ? 'To the back room' : 'To the front room';
    bb.hidden = !bk || st.step !== 'home'; bb.innerHTML = ''; bb.appendChild(A.ui.icon('basket', 30)); bb.appendChild(document.createTextNode(String(bk)));
    if (st.step === 'home') { var s = R.strayToday(st, now()); hint(s && s.cat && s.given === 0 && !st.requests.length ? 'Someone is at the window' : ''); if (st.requests.length && !$('.note-door')) noteUnderDoor(); }
  }
  function tick() { if (!st) return; var r = R.tick(st, now()); if (r.born.length) { save(); r.born.forEach(function (L) { if (!L.seen) litterPage(L); }); } if (r.reqs.length) { save(); noteUnderDoor(); } drawRoom(); syncCats(); }
  /* ================= start ================= */
  function salt() { var a = new Uint32Array(4); (W.crypto || W.msCrypto).getRandomValues(a); return Array.prototype.map.call(a, function (x) { return x.toString(16); }).join(''); }
  function boot() {
    VW = W.innerWidth; VH = W.innerHeight; $('#art-css').textContent = A.css; $('#dev-line').textContent = DEV_LINE;
    document.body.style.backgroundImage = A.ui.paper('cream');
    var tb = { home: 'Home', cats: 'Cats', pair: 'Pair', door: 'Door', map: 'Map' };
    document.querySelectorAll('#tabs button').forEach(function (b) { var k = b.dataset.tab; b.appendChild(A.ui.icon(k, 26)); b.appendChild(el('span', '', tb[k])); b.addEventListener('click', function () { V.touch(); showTab(k); if (k === 'home') refresh(); }); });
    var mu = $('#mute'); mu.appendChild(A.ui.icon('sound', 24)); mu.classList.toggle('off', V.isMuted()); mu.addEventListener('click', function (ev) { ev.stopPropagation(); V.touch(); V.setMuted(!V.isMuted()); mu.classList.toggle('off', V.isMuted()); });
    $('#ring').addEventListener('click', function () { if (st && st.step === 'home') showTab('door'); });
    $('#room').addEventListener('pointerdown', function (ev) { V.touch(); if (!st || st.step !== 'home') return; var r = $('#room').getBoundingClientRect(), p = { x: ev.clientX - r.left, y: ev.clientY - r.top }; for (var id in agents) agents[id].finger = p; });
    $('#basket-btn').addEventListener('click', function () { showTab('cats'); });
    var fresh = /[?&]new=1/.test(location.search);
    W.SunSave.init().then(function () { return fresh ? W.SunSave.wipe().then(function () { return null; }) : W.SunSave.load(R.deserialize); }).then(function (loaded) {
      st = loaded || R.newState(now(), salt()); if (!loaded) save();
      return A.ready;
    }).then(function () {
      drawRoom(true);
      var tom = st.cats[st.firstPair.tom], q = st.cats[st.firstPair.queen];
      /* every pose the first minute shows, built under the cover, so no paper silhouette flashes while she comes in */
      if (st.step === 'motes' || st.step === 'pair' || st.step === 'litter') { warmSprites(tom); warmSprites(q); A.flush(); }
      if (st.step === 'home') { $('#tabs').hidden = false; $('#room').classList.add('tabbed'); drawRoom(true); var v = R.visit(st, now()); if (v) setTimeout(function () { floatText(VW / 2 + 30, 60, '+' + v + ' for coming back'); }, 900); save(); }
      syncCats();
      if (st.step === 'motes') { var a = agents[tom.id]; var p = warmSpot(0); a.x = p.x; a.y = p.y; a.pose = 'curl'; a.nap = true; }
      requestAnimationFrame(frame);
      $('#cover').classList.add('gone');
      refresh();
      if (st.step === 'motes') setTimeout(startMotes, 500);
      else if (st.step === 'pair') { var qa = agents[q.id], ta = agents[tom.id]; qa.x = Math.min(VW - 70, ta.x + 120); qa.y = ta.y; setTimeout(showHeart, 300); }
      else if (st.step === 'litter') { var L = st.litters[st.litters.length - 1]; if (L) litterPage(L); }
      setInterval(tick, 5000); tick();
      A.onSprite(function () { for (var id in agents) agents[id].spr = null; });
    }).catch(function (e) { console.error(e); $('#cover .cover-sub').textContent = 'The house did not open this time. Reload the page to try again.'; });
  }
  /* what the Map tab (src/map.js) may use of the game */
  var GAME = { state: function () { return st; }, now: now, save: save, drawRing: function () { drawRing(true); }, refresh: function () { refresh(); },
    overlay: function () { var o = $('#overlay'); o.hidden = false; o.onclick = null; o.innerHTML = ''; o.scrollTop = 0; return o; }, closeOverlay: function () { var o = $('#overlay'); o.hidden = true; o.innerHTML = ''; } };
  W.SS = { state: function () { return st; }, room: function () { return roomInfo; }, advance: function (h) { OFF += h * 36e5; roomHour = -1; tick(); refresh(); }, now: now, agents: agents, showTab: showTab };
  if (!W.SUNSTRAY_PREVIEW && 'serviceWorker' in navigator && location.protocol !== 'file:' && !/[?&]nosw=1/.test(location.search)) navigator.serviceWorker.register('sw.js?v=8').catch(function () { });
  W.addEventListener('load', boot);
})(window);
