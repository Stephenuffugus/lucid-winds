/* SUNSTRAY: THE MAP TAB (build 2, the street). The opening page (where do your cats live), the picture-book map, strays
   as cut-paper cats, their cards, our own hand-lettered labels, walking, sun patches, field notes and the gathering.
   Rules: src/street.js (SunStreet) and src/rules.js (SunRules). Tiles: src/map-tiles.js (SunTiles), the only door out.
   The player's position lives in memory while this tab is open; the save keeps cell ids, block ids and spot indexes.
   Page: window.SunMap = { open(container, game), close() }. */
(function (W) {
  'use strict';
  var R = W.SunRules, E = W.SunEngine, A = W.SunArt, ST = W.SunStreet, T = W.SunTiles, ECON = R.ECON, P = A._.P;
  var G = null, root = null, map = null, fs = null, infos = {}, queue = [], queued = {}, mk = { stray: {}, patch: {}, label: [], flag: null, me: null }, field = [], patches = [], gather = null;
  var lastDrag = 0, walk = { on: false, watch: null, pos: null, acc: null, fixes: [], speed: 0, lastFixAt: 0 }, opened = false, mode = 'map', toastT = 0, refreshT = 0, slot = null, card = null;
  var $ = function (s, r) { return (r || root).querySelector(s); };
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function st() { return G.state(); }
  function now() { return G.now(); }
  var NUMW = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  var SLOTW = { dawn: 'at dawn', day: 'today', dusk: 'at dusk', night: 'tonight' };

  /* ================= open and close ================= */
  function open(container, game) {
    G = game; T.open(); if (!root) build(container); root.hidden = false; opened = true; R.ensureStreet(st());
    var s = st().street;
    if (!s.home && !s.opened) openingPage(); else startMap();
    document.addEventListener('visibilitychange', onVis);
  }
  function close() {
    opened = false; stopWatch(); walk.on = false; walk.pos = null; walk.fixes = []; T.close();
    document.removeEventListener('visibilitychange', onVis);
    if (map) { try { map.remove(); } catch (e) { } map = null; } mk = { stray: {}, patch: {}, label: [], flag: null, me: null };
    if (root) { root.hidden = true; $('.map-pane').innerHTML = ''; hideCard(); var op = $('.map-open'); if (op) op.remove(); }
  }
  function onVis() { if (document.hidden) stopWatch(); else if (opened && walk.on) startWatch(); }
  function build(container) {
    root = el('div', 'map-root'); container.appendChild(root);
    root.innerHTML = '<div class="map-pane"></div><div class="map-wash"></div><div class="map-grain"></div><canvas class="map-frame"></canvas>' +
      '<div class="map-top"><div class="map-place"></div><div class="map-line"></div></div>' +
      '<button class="map-beams" aria-label="Sunbeams"></button><button class="map-notes" aria-label="Field notes"></button>' +
      '<button class="map-me" aria-label="Back to me" hidden></button><div class="map-bottom"><button class="sa-btn map-walk">Walk with it</button></div>' +
      '<div class="map-pointers"></div><div class="map-credit"></div><div class="map-toast" hidden></div><div class="map-card" hidden></div>';
    $('.map-grain').style.backgroundImage = A.ui.paper('cream');
    $('.map-credit').innerHTML = T.CREDIT;
    var nb = $('.map-notes'); nb.appendChild(notebookIcon(30)); nb.addEventListener('click', function () { W.SunVoice.touch(); fieldIndex(); });
    $('.map-walk').addEventListener('click', function () { W.SunVoice.touch(); if (walk.on) stopWalking(); else askWalk(); });
    $('.map-me').addEventListener('click', function () { lastDrag = 0; if (map && walk.pos) map.easeTo({ center: [walk.pos.lon, walk.pos.lat], zoom: Math.max(map.getZoom(), 16) }); });
    $('.map-beams').addEventListener('click', function () { toast('Sunbeams: ' + st().beams + '. Thirty bring a stray home.'); });
    W.addEventListener('resize', function () { if (opened) { drawFrame(); applyPadding(); } });
    T.onTile(function () { if (opened) schedule(); });
    A.onSprite(function () { if (opened) repaintCats(); });
  }

  /* ================= the opening page: where do your cats live? ================= */
  function openingPage() {
    mode = 'opening'; root.classList.add('opening'); var p = el('div', 'map-open'); root.appendChild(p);
    p.innerHTML = '<div class="mo-page"><h2>Where do your cats live?</h2><p>Strays come to your window from the streets around your home. Each place has its own kind of cats.</p>' +
      '<div class="btns"><button class="sa-btn mo-find">Find me</button><button class="sa-btn quiet mo-point">I\'ll point</button></div>' +
      '<p class="mo-small">Only the neighbourhood is kept (about 3 km across), never the spot.</p><button class="mo-close sa-btn quiet">Not now</button></div>';
    p.querySelector('.mo-find').addEventListener('click', function () { W.SunVoice.touch(); findMe(p); });
    p.querySelector('.mo-point').addEventListener('click', function () { W.SunVoice.touch(); p.remove(); pointMode(); });
    p.querySelector('.mo-close').addEventListener('click', function () { st().street.opened = true; G.save(); p.remove(); startMap(); });
    drawFrame();
  }
  function findMe(p) {
    var msg = p.querySelector('.mo-small'); if (!navigator.geolocation) { msg.textContent = 'This phone cannot say where it is. Point on the map instead.'; return; }
    msg.textContent = 'Asking the phone once...';
    navigator.geolocation.getCurrentPosition(function (pos) {
      var lat = pos.coords.latitude, lon = pos.coords.longitude, cell = E.cellAt(lat, lon); R.setHome(st(), cell, 'find', null, now()); st().street.opened = true; G.save(); G.refresh();
      p.remove(); startMap({ lat: lat, lon: lon }, 15.5, true);   // the spot is used for this view only, then forgotten
    }, function () { msg.textContent = 'The phone did not say. You can point on the map instead.'; }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
  }
  function pointMode() {
    mode = 'point'; startMap({ lat: 30, lon: 0 }, 1.2);
    var bar = el('div', 'map-pointbar'); bar.innerHTML = '<div class="mp-line">Drag the map to where you live, then tap Here.</div><div class="btns"><button class="sa-btn mp-here">Here</button><button class="sa-btn quiet mp-cancel">Not now</button></div>';
    root.appendChild(bar); var pin = el('div', 'map-pin'); pin.appendChild(pinCanvas()); root.appendChild(pin);
    bar.querySelector('.mp-here').addEventListener('click', function () { var c = map.getCenter(), cell = E.cellAt(c.lat, c.lng);
      if (map.getZoom() < 9) { map.easeTo({ zoom: Math.min(12, map.getZoom() + 3) }); line('Closer, then Here again.'); return; }
      R.setHome(st(), cell, 'point', null, now()); st().street.opened = true; G.save(); G.refresh(); bar.remove(); pin.remove(); mode = 'map'; root.classList.remove('pointing'); map.setMinZoom(13); map.easeTo({ zoom: 15.5 }); schedule(); });
    bar.querySelector('.mp-cancel').addEventListener('click', function () { st().street.opened = true; G.save(); bar.remove(); pin.remove(); mode = 'map'; root.classList.remove('pointing'); var I = E.cellInfo(R.homeCell(st())); map.setMinZoom(13); map.jumpTo({ center: [I.lon, I.lat], zoom: 15.5 }); schedule(); });
    line('');
  }

  /* ================= the map ================= */
  function startMap(center, zoom, fromFind) {
    root.classList.remove('opening'); root.classList.toggle('pointing', mode === 'point');
    if (mode !== 'point') mode = 'map'; if (!center) { var I = E.cellInfo(R.homeCell(st())); center = { lat: I.lat, lon: I.lon }; }
    if (!fs) fs = new ST.FeatureSet([], center.lat, center.lon);
    if (!map) {
      T.register(W.maplibregl);
      var imgs = W.SunMapStyle.images(W.devicePixelRatio || 1);
      map = new W.maplibregl.Map({ container: $('.map-pane'), style: W.SunMapStyle.style(), center: [center.lon, center.lat], zoom: zoom || 15.5, minZoom: mode === 'point' ? 0 : 13, maxZoom: 18,
        attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, maxPitch: 0, fadeDuration: 0, renderWorldCopies: mode === 'point' });
      map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation();
      map.on('styleimagemissing', function (e) { if (imgs[e.id]) map.addImage(e.id, imgs[e.id], { pixelRatio: imgs.D }); });
      map.on('moveend', schedule); map.on('load', function () { applyPadding(); schedule(); }); map.on('move', clampSoon); map.on('dragstart', function () { lastDrag = Date.now(); });
      W.SunMap._map = map;
    } else map.jumpTo({ center: [center.lon, center.lat], zoom: zoom || map.getZoom() });
    drawFrame(); schedule();
    if (fromFind) line('Home is set. Strays at your window come from here now.');
  }
  /* the torn paper edge around the map and the grain over it */
  function drawFrame() {
    var c = $('.map-frame'), w = root.clientWidth, h = root.clientHeight; if (!w || !h) return; var D = Math.min(2, W.devicePixelRatio || 1);
    c.width = w * D; c.height = h * D; c.style.width = w + 'px'; c.style.height = h + 'px'; var g = c.getContext('2d'); g.scale(D, D);
    g.fillStyle = '#e2d1ad'; g.fillRect(0, 0, w, h); var r = P.rng('torn' + w + 'x' + h), pts = [], ins = 7;
    for (var x = ins; x <= w - ins; x += 6) pts.push([x, ins + r() * 4]); for (var y = ins; y <= h - ins; y += 6) pts.push([w - ins - r() * 4, y]);
    for (x = w - ins; x >= ins; x -= 6) pts.push([x, h - ins - r() * 4]); for (y = h - ins; y >= ins; y -= 6) pts.push([ins + r() * 4, y]);
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); g.fill();
    g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(80,58,40,.45)'; g.lineWidth = 1; g.stroke();
    g.strokeStyle = 'rgba(255,250,236,.7)'; g.lineWidth = 2; g.translate(1.5, 1.5); g.stroke();
  }
  function schedule() { if (refreshT) return; refreshT = setTimeout(function () { refreshT = 0; refreshField(); }, 120); }
  /* blocks to know: the ones in view (when zoomed in), and the ones around the walker */
  function wantedBlocks() {
    var out = {}; if (!map || mode === 'point') return out; var b = map.getBounds(), z = map.getZoom();
    if (z >= 14.5) { var c = b.getCenter(), rad = Math.min(1100, ST.dist(b.getSouth(), b.getWest(), b.getNorth(), b.getEast()) / 2 + 100); ST.blocksAround(c.lat, c.lng, rad).forEach(function (id) { out[id] = 1; }); }
    if (walk.pos) ST.blocksAround(walk.pos.lat, walk.pos.lon, ST.CFG.FLOOR_M + 100).forEach(function (id) { out[id] = 1; });
    return out;
  }
  function addTileFeatures() { for (var k in T.decoded) { var d = T.decoded[k]; if (d.added) continue; d.added = true; d.feats.forEach(function (f) { fs.add(f); }); } }
  /* blocks are worked out a few at a time in idle time (each takes some tens of milliseconds) */
  function pump() {
    var t0 = performance.now(); addTileFeatures();
    while (queue.length && performance.now() - t0 < 24) { var id = queue.shift(); delete queued[id]; if (infos[id]) continue; var I = ST.blockInfo(id);
      if (!T.covered(I.lon0, I.lat0, I.lon1, I.lat1)) continue; infos[id] = { spots: ST.blockSpots(fs, id), kind: ST.blockKind(fs, id) }; }
    if (queue.length) setTimeout(pump, 16); else schedule();
  }
  function refreshField() {
    if (!map || !opened) return; addTileFeatures();
    var want = wantedBlocks(), missing = 0; for (var id in want) if (!infos[id]) { var I = ST.blockInfo(id);
      if (T.covered(I.lon0, I.lat0, I.lon1, I.lat1)) { if (!queued[id]) { queued[id] = 1; queue.push(id); } } else { missing++; T.ensureAround(I.lat, I.lon, 250); } }
    if (queue.length) setTimeout(pump, 0);
    var c = map.getCenter(), cI = E.cellInfo(E.cellAt(c.lat, c.lng)); slot = ST.slotAt(now(), cI.lat, cI.lon);
    root.dataset.light = slot.light; root.dataset.slot = slot.slot;
    var near = {}; for (var b in want) if (infos[b]) near[b] = infos[b];
    var s = st(), memo = s.street.floor, fpos = walk.pos;
    if (!fpos && map.getZoom() >= 15) { var bnd = map.getBounds(), half = Math.min(ST.dist(c.lat, bnd.getWest(), c.lat, bnd.getEast()), ST.dist(bnd.getSouth(), c.lng, bnd.getNorth(), c.lng)) / 2; fpos = { lat: c.lat, lon: c.lng, r: Math.max(80, half * .7) }; }   // nobody walking: the screen itself is never empty
    var F = ST.strayField(near, slot.id, s.salt, fpos, memo); if (F.added) G.save();
    var list = F.list.filter(function (x) { return !owned(x.id); });
    R.metWaiting(s, now(), ST.CFG.MET_DAYS).forEach(function (m) { var inf = infos[m.block]; if (!inf || !inf.spots[m.spot] || owned(m.id)) return; var sp = inf.spots[m.spot];
      list = list.filter(function (x) { return x.id !== m.id; }); list.push({ id: m.id, cat: m.cat, cell: m.cell, block: m.block, spot: m.spot, lat: sp.lat, lon: sp.lon, kind: m.kind, pose: 'sit', met: m, first: m.first }); });
    var fw = s.street.first; if (fw && !fw.done && !s.street.met[fw.id] && !owned(fw.id) && infos[fw.block] && infos[fw.block].spots[fw.spot]) { var sp2 = infos[fw.block].spots[fw.spot], cat = ST.firstWalkCat(fw.block, s.salt);
      list = list.filter(function (x) { return x.id !== cat.id; }); list.push({ id: cat.id, cat: cat, cell: cat.cell, block: fw.block, spot: fw.spot, lat: sp2.lat, lon: sp2.lon, kind: infos[fw.block].kind.kind, pose: 'sit', first: true }); }
    // the gathering of this area
    /* the gathering of the player's OWN area: the walker's, else home's (never the area the map is dragged to); no home yet: the view's */
    gather = null; var hm = s.street.home ? E.cellInfo(s.street.home) : null, me0 = walk.pos || (hm ? { lat: hm.lat, lon: hm.lon } : { lat: c.lat, lon: c.lng }), area = ST.areaAt(me0.lat, me0.lon), ab = ST.areaBlocks(area), ainf = {};
    ab.forEach(function (b2) { if (infos[b2]) ainf[b2] = infos[b2]; else { var I2 = ST.blockInfo(b2); if (T.covered(I2.lon0, I2.lat0, I2.lon1, I2.lat1)) { if (!queued[b2]) { queued[b2] = 1; queue.push(b2); } } else T.ensureAround(I2.lat, I2.lon, 200); } });
    if (queue.length) setTimeout(pump, 0);
    gather = ST.gathering(area, ST.weekKey(now()), ainf, s.salt);
    if (gather) { gather.name = gatherName(gather); gather.cats.forEach(function (cat, i) { if (owned(cat.id) || list.some(function (x) { return x.id === cat.id; })) return; var pl = gather.places[i];
      list.push({ id: cat.id, cat: cat, cell: gather.cell, block: gather.block, spot: pl.spot, lat: pl.lat, lon: pl.lon, kind: gather.kind, pose: ['loaf', 'sit', 'curl', 'sit34'][i % 4], colony: gather.week }); }); }
    var gift = list.filter(function (x) { return x.first; })[0]; if (gift && R.ECON.FIRST_WALK_GIFT && !s.street.giftUsed) list = ST.unlikeNearest(list, gift, s.salt).list;   /* no look-alike beside the first-walk cat */
    field = list;
    patches = []; if (slot.sunUp) { var day = R.dayKey(now()); for (var pb in near) ST.blockPatches(pb, day, near[pb], list).forEach(function (p) { if (!R.patchTaken(s, p.id, now())) patches.push(p); }); }
    drawMarkers(); drawLabels(); topLine(missing);
    if (walk.pos && !s.street.first) tryFirstWalk();
    var cellNow = walk.pos ? E.cellAt(walk.pos.lat, walk.pos.lon) : null;
    if (cellNow && fs.all.length) { var nm = ST.placeName(fs, walk.pos.lat, walk.pos.lon), known = !!s.street.cells[cellNow]; R.noteCell(s, cellNow, nm, now()); if (!known) G.save(); }
    if (s.street.home && !s.street.homeName && fs.all.length) { var hI = E.cellInfo(s.street.home), hn = ST.placeName(fs, hI.lat, hI.lon); if (hn && ST.dist(c.lat, c.lng, hI.lat, hI.lon) < 2500) { s.street.homeName = hn; R.noteCell(s, s.street.home, hn, now()); G.save(); } }
  }
  function owned(id) { var c = st().cats[id]; return !!(c && c.home !== 'window'); }
  /* the week's place name: a named park or square near the spot first, then a street, then the neighbourhood */
  function gatherName(g) { var p = fs.xy(g.lon, g.lat), best = null;
    fs.near(p[0], p[1], 400).forEach(function (F) { if (!F.n) return; var q = F.g === 'P' ? F.parts[0][0] : null, inside = F.g === 'A' && ST.inArea(p[0], p[1], F),
        d = q ? Math.hypot(q[0] - p[0], q[1] - p[1]) : inside ? 0 : 999, rank = F.k === 'green' || F.k === 'square' ? (inside ? 0 : 9) : F.k === 'pname' ? 1 : F.k === 'wname' && d < 150 ? 3 : F.k === 'sname' ? 4 : 9;
      if (F.k === 'sname' || (F.k === 'wname' && !q)) d = (function () { var m = 1e9; F.parts.forEach(function (l) { l.forEach(function (v) { m = Math.min(m, Math.hypot(v[0] - p[0], v[1] - p[1])); }); }); return m; })();
      if (rank === 9 || d > 400) return; var score = rank * 1000 + d; if (!best || score < best.s) best = { n: F.n, s: score }; });
    return best ? best.n : ST.placeName(fs, g.lat, g.lon) || 'a quiet corner'; }
  /* ================= markers: cats, sun patches, the flag, the walker ================= */
  function marker(elm, lat, lon, anchor) { return new W.maplibregl.Marker({ element: elm, anchor: anchor || 'bottom' }).setLngLat([lon, lat]).addTo(map); }
  function catButton(s) {
    var b = el('button', 'map-cat'); b.setAttribute('aria-label', 'A stray: ' + s.cat.name); var c = el('canvas'); b.appendChild(c); b._s = s; paintCat(b);
    b.addEventListener('click', function (ev) { ev.stopPropagation(); W.SunVoice.touch(); showCard(b._s); }); return b; }
  /* a cut-paper cat standing on a small cream spot of paper (so it reads on a busy street) */
  var MAP_POSE = { curl: 'loaf', walk: 'sit34', sit: 'sit34' };   /* on the map a cat always shows its face */
  function paintCat(b) { var s = b._s, pose = MAP_POSE[s.pose] || s.pose || 'sit', sp = A.catSprite(s.cat, { pose: pose, h: 46, ageDays: 6 }), c = b.querySelector('canvas'); if (!s.cat || !sp) return; b._real = sp.real;
    var D = A.dpr || 1, W2 = Math.max(sp.w, 50) + 8, H2 = sp.h + 10; c.width = Math.ceil(W2 * D); c.height = Math.ceil(H2 * D); c.style.width = W2 + 'px'; c.style.height = H2 + 'px';
    var g = c.getContext('2d'); g.setTransform(D, 0, 0, D, 0, 0); var cx = W2 / 2, fy = H2 - 6;
    P.piece(g, P.cut(P.ellipse(cx, fy, Math.min(26, sp.w * .5 + 6), 7, 0, 18), 'spot' + s.id, { step: 4, amp: .4, wander: .6 }), '#fbf3dc', .9, 'spot');
    g.save(); if (E.hash32(s.id) % 2) { g.translate(W2, 0); g.scale(-1, 1); } g.drawImage(sp.canvas, (W2 - sp.w) / 2, fy - sp.footY, sp.w, sp.h);
    if (sp.real) mapEyes(g, s.cat, pose, sp, (W2 - sp.w) / 2, fy - sp.footY, D); g.restore(); }
  /* at marker size a dark coat swallows the eyes: give them two light dots of at least 2 px (only on the map's small sprites) */
  function mapEyes(g, cat, pose, sp, ox, oy, D) {
    var r = A.featureAt(cat, { pose: pose, h: 46, ageDays: 6 }, 'eyes'); if (!r || r.w < 2) return;
    var x0 = Math.round((ox + r.x) * D), y0 = Math.round((oy + r.y) * D), w = Math.max(1, Math.round(r.w * D)), h = Math.max(1, Math.round(r.h * D)), lum = 255;
    try { var d = g.getImageData(x0, y0, w, h).data, sum = 0, n = 0; for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { sum += .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; n++; } lum = n ? sum / n : 255; } catch (e) { return; }
    if (lum > 95) return;
    var col = { blue: '#9cc3dc', aqua: '#9fd6cf', green: '#b9d27a', 'odd eyes': '#cfe0a0', copper: '#e0a050', hazel: '#d6c26a' }[E.pheno(cat).eyeText && E.pheno(cat).eyeText.split(' ')[0]] || '#f0d36a', cy = oy + r.y + r.h / 2, ex = r.w > 6 ? [ox + r.x + r.w * .27, ox + r.x + r.w * .73] : [ox + r.x + r.w / 2];
    ex.forEach(function (x) { g.fillStyle = col; g.beginPath(); g.ellipse(x, cy, Math.max(1.1, r.w * .11), Math.max(1.1, r.h * .3), 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1d1512'; g.fillRect(x - .25, cy - Math.max(.8, r.h * .22), .5, Math.max(1.6, r.h * .44)); }); }
  function S_HASH(id) { return E.hash32(id); }
  function repaintCats() { for (var id in mk.stray) if (!mk.stray[id].el._real) paintCat(mk.stray[id].el); }
  function drawMarkers() {
    var z = map.getZoom(), showCats = z >= 14.5, seen = {};
    root.style.setProperty('--catscale', Math.max(.55, Math.min(1, .55 + (z - 14.5) * .3)).toFixed(2));
    field.forEach(function (s) { if (!showCats) return; seen[s.id] = 1; var m = mk.stray[s.id];
      if (!m) { var e = catButton(s); m = mk.stray[s.id] = { el: e, m: marker(e, s.lat, s.lon) }; } else { m.el._s = s; m.m.setLngLat([s.lon, s.lat]); }
      var lit = inReach(s); m.el.classList.toggle('lit', lit.ok); m.el.classList.toggle('met', !!s.met); });
    for (var id in mk.stray) if (!seen[id]) { mk.stray[id].m.remove(); delete mk.stray[id]; }
    if (Object.keys(mk.stray).some(function (k) { return !mk.stray[k].el._real; })) { A.flush(); repaintCats(); }   /* a handful of small sprites: build them now, never show a faceless silhouette */
    var ps = {}; patches.forEach(function (p) { if (z < 15.5) return; /* sun patches are a close-up thing */ ps[p.id] = 1; var m = mk.patch[p.id]; if (!m) { var e = el('button', 'map-sun'); e.setAttribute('aria-label', 'A sun patch'); e.appendChild(sunPatchCanvas(p.id)); e._p = p;
        e.addEventListener('click', function (ev) { ev.stopPropagation(); W.SunVoice.touch(); tapPatch(e._p); }); m = mk.patch[p.id] = { el: e, m: marker(e, p.lat, p.lon, 'center') }; }
      m.el.classList.toggle('lit', inReach(p).ok); });
    for (var pid in mk.patch) if (!ps[pid]) { mk.patch[pid].m.remove(); delete mk.patch[pid]; }
    if (mk.flag && (!gather || mk.flag.key !== gather.block + gather.week)) { mk.flag.m.remove(); mk.flag = null; }
    if (gather && !mk.flag) makeFlag(walk.pos && map.project([walk.pos.lon, walk.pos.lat]).x > map.project([gather.lon, gather.lat]).x ? 'left' : 'right');
    if (walk.pos) { if (!mk.me) { var me = el('div', 'map-me-dot'); me.appendChild(el('div', 'hd')); me.appendChild(meCanvas()); mk.me = { el: me, m: marker(me, walk.pos.lat, walk.pos.lon, 'center') }; } else mk.me.m.setLngLat([walk.pos.lon, walk.pos.lat]);
      var px = 2 * ST.CFG.FLOOR_M; mk.me.el.style.setProperty('--reach', (reachM() / metresPerPx() * 2).toFixed(0) + 'px'); }
    else if (mk.me) { mk.me.m.remove(); mk.me = null; }
    if (mk.me) { mk.me.el.style.zIndex = 6; } if (mk.flag) mk.flag.el.style.zIndex = 1;
    if (mk.me) { var hd = mk.me.el.querySelector('.hd'); if (walk.heading !== null && walk.heading !== undefined && !isNaN(walk.heading)) { hd.style.display = 'block'; hd.style.transform = 'rotate(' + walk.heading.toFixed(0) + 'deg)'; } else hd.style.display = 'none'; }
    clampSoon();
    var bm = $('.map-beams'); bm.innerHTML = ''; var cv = A.ui.sunbeam(52, Math.min(1, st().beams / ECON.BEAMS_PER_CAT)); bm.appendChild(cv); bm.appendChild(el('span', '', String(st().beams)));
  }
  /* ===== the chrome: the part of the map no marker may sit under (banner, buttons, credit, edges) ===== */
  function safeBox() { var W0 = root.clientWidth, H0 = root.clientHeight, top = $('.map-top'), bot = $('.map-bottom .sa-btn'), cr = $('.map-credit'), rr = root.getBoundingClientRect();
    var t = top ? top.getBoundingClientRect().bottom - rr.top + 6 : 100, b = H0 - 8; if (bot && bot.offsetParent) b = Math.min(b, bot.getBoundingClientRect().top - rr.top - 6); if (cr) b = Math.min(b, cr.getBoundingClientRect().top - rr.top - 4);
    var card = $('.map-card'); if (card && !card.hidden) b = Math.min(b, (card.offsetParent === root ? card.offsetTop : card.getBoundingClientRect().top - rr.top) - 6);   /* offsetTop = where the card will REST; its rise is a transform, and on a slow phone it is still rising when the cat is placed */
    return { l: 12, r: W0 - 12, t: t, b: b }; }
  function applyPadding() { if (!map) return; var B = safeBox(); map.setPadding({ top: B.t, bottom: root.clientHeight - B.b, left: 12, right: 12 }); }
  /* a marker is shown only when its whole box is inside the safe box */
  function fits(m, B) { var r = m.getElement().getBoundingClientRect(), rr = root.getBoundingClientRect(); if (!r.width) return true; var x0 = r.left - rr.left, x1 = r.right - rr.left, y0 = r.top - rr.top, y1 = r.bottom - rr.top;
    return x0 >= B.l && x1 <= B.r && y0 >= B.t && y1 <= B.b; }
  var clampQ = 0; function clampSoon() { if (clampQ) return; clampQ = requestAnimationFrame(function () { clampQ = 0; clampAll(); }); }
  function clampAll() { if (!map || !root) return; var B = safeBox();
    for (var id in mk.stray) { var m = mk.stray[id]; m.el.style.visibility = 'visible'; m.el.style.visibility = fits(m.m, B) ? 'visible' : 'hidden'; }
    for (var pid in mk.patch) { var q = mk.patch[pid]; q.el.style.visibility = 'visible'; q.el.style.visibility = fits(q.m, B) ? 'visible' : 'hidden'; }
    if (mk.flag) { var fl = mk.flag, inner = fl.el.firstChild; fl.el.style.visibility = 'visible'; inner.style.transform = '';
      var r = fl.el.getBoundingClientRect(), rr = root.getBoundingClientRect(), over = r.right - rr.left - B.r, under = B.l - (r.left - rr.left), sh = over > 0 ? -Math.min(over, r.width - 20) : under > 0 ? Math.min(under, r.width - 20) : 0;
      if (sh) inner.style.transform = 'translateX(' + sh + 'px)';   /* the flag leans into the map rather than being cut */
      fl.el.style.visibility = r.top - rr.top >= B.t && r.bottom - rr.top <= B.b && r.left - rr.left + sh >= B.l - 1 && r.right - rr.left + sh <= B.r + 1 ? 'visible' : 'hidden';
      if (mk.me) { var a = mk.me.el.getBoundingClientRect(), f = fl.el.getBoundingClientRect(); if (a.right > f.left && a.left < f.right && a.bottom > f.top && a.top < f.bottom) {   /* the flag yields: its ribbon goes to the side of the pole away from the walker */
        var want = map.project([walk.pos.lon, walk.pos.lat]).x > map.project([gather.lon, gather.lat]).x ? 'left' : 'right'; if (want !== fl.side) { fl.m.remove(); mk.flag = null; makeFlag(want); } } } }
    pointers(B); if (slot && mode === 'map') topLine(); }   /* the banner counts what is on screen now */
  /* paper pointers at the edge for what the banner talks about, when it is off the visible map */
  function pointers(B) {
    var box = $('.map-pointers'); box.innerHTML = ''; var cd = $('.map-card'); if (!map || mode !== 'map' || map.getZoom() < 14.5 || (cd && !cd.hidden)) return; /* with a card open the card says where */ var from = walk.pos || (function () { var c = map.getCenter(); return { lat: c.lat, lon: c.lng }; })(), items = [];
    var fw = field.filter(function (x) { return x.first; })[0], lit = field.filter(function (x) { return inReach(x).ok; })[0];
    if (fw) items.push({ s: fw, t: 'your cat' }); if (lit && lit !== fw) items.push({ s: lit, t: 'a cat' });
    if (gather && ST.areaAt(from.lat, from.lon) === gather.area) items.push({ s: gather, t: 'the gathering' });   /* only from inside its own area: never farther than the area's far corner */
    var rr = root.getBoundingClientRect(), cx = (B.l + B.r) / 2, cy = (B.t + B.b) / 2;
    items.slice(0, 3).forEach(function (it, k) { var q = map.project([it.s.lon, it.s.lat]); if (q.x >= B.l && q.x <= B.r && q.y >= B.t && q.y <= B.b) return;
      var dx = q.x - cx, dy = q.y - cy, sx = dx ? ((dx > 0 ? B.r - 70 : B.l + 70) - cx) / dx : 1e9, sy = dy ? ((dy > 0 ? B.b - 26 : B.t + 26) - cy) / dy : 1e9, k2 = Math.min(Math.abs(sx), Math.abs(sy));
      var x = cx + dx * k2, y = cy + dy * k2 + k * 0, d = ST.dist(from.lat, from.lon, it.s.lat, it.s.lon), p = el('button', 'map-pointer'), ang = Math.atan2(dy, dx) * 180 / Math.PI;
      p.innerHTML = '<i style="transform:rotate(' + ang.toFixed(0) + 'deg)"></i><span>' + esc(it.t) + ', ' + (d < 1000 ? Math.round(d / 10) * 10 + ' m' : (d / 1000).toFixed(1) + ' km') + '</span>';
      p.style.left = x + 'px'; p.style.top = y + 'px'; p.addEventListener('click', function (ev) { ev.stopPropagation(); lastDrag = Date.now(); map.easeTo({ center: [it.s.lon, it.s.lat], duration: 600 }); }); box.appendChild(p); });
    var ps = box.querySelectorAll('.map-pointer'); for (var i = 1; i < ps.length; i++) { var a = ps[i - 1].getBoundingClientRect(), b2 = ps[i].getBoundingClientRect(); if (a.bottom > b2.top && a.top < b2.bottom && a.right > b2.left && a.left < b2.right) ps[i].style.top = (parseFloat(ps[i].style.top) + (b2.top > a.top ? 1 : -1) * (a.height + 6)) + 'px'; }
    clearOfToast();
  }
  /* a toast and a pointer never overlap: a pointer that would sit under the toast moves above it (and above any pointer it then meets) */
  function hits(a, b) { return a.bottom > b.top - 4 && a.top < b.bottom + 4 && a.right > b.left - 4 && a.left < b.right + 4; }
  function clearOfToast() {
    var t = $('.map-toast'); if (!t || t.hidden) return; var tr = t.getBoundingClientRect(), rr = root.getBoundingClientRect(), ps = [].slice.call(root.querySelectorAll('.map-pointer')), placed = [];
    ps.sort(function (a, b) { return b.getBoundingClientRect().top - a.getBoundingClientRect().top; });
    ps.forEach(function (p) { var r = p.getBoundingClientRect(), guard = 0;
      while (guard++ < 8 && (hits(r, tr) || placed.some(function (q) { return hits(r, q); }))) { var lim = tr.top; placed.forEach(function (q) { if (hits(r, q)) lim = Math.min(lim, q.top); }); if (!hits(r, tr) && lim === tr.top) break;
        p.style.top = (parseFloat(p.style.top) - (r.bottom - lim) - 8) + 'px'; r = p.getBoundingClientRect(); }
      placed.push(r); }); }
  function makeFlag(side) { var fe = el('button', 'map-flag'); fe.setAttribute('aria-label', 'The gathering at ' + gather.name); fe.appendChild(flagCanvas(gather.name, side === 'left')); fe.addEventListener('click', function (ev) { ev.stopPropagation(); showGathering(); });
    mk.flag = { key: gather.block + gather.week, el: fe, side: side, m: marker(fe, gather.lat, gather.lon, side === 'left' ? 'bottom-right' : 'bottom-left') }; fe.style.zIndex = 1; clampSoon(); }
  function metresPerPx() { var c = map.getCenter(); return 40075016.7 * Math.cos(c.lat * Math.PI / 180) / (512 * Math.pow(2, map.getZoom())); }
  /* labels: parks and main streets (the neighbourhood is in the banner); one wins, a colliding one drops */
  function drawLabels() {
    mk.label.forEach(function (m) { m.remove(); }); mk.label = []; if (map.getZoom() < 14.5 || mode === 'point') return;
    var b = map.getBounds(), B = safeBox(), taken = [];
    var cats = []; for (var id in mk.stray) { var q = map.project(mk.stray[id].m.getLngLat()); cats.push([q.x - 26, q.y - 52, q.x + 26, q.y]); }
    ST.labels(fs, [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()], { place: 0, park: 3, street: 3 }).forEach(function (L) {
      var size = L.kind === 'park' ? 16 : 14, cvs = A.ui.hand(L.n, size, { ink: L.kind === 'park' ? '#4e6b3a' : '#3a2a20' }), deg = 0;
      if (L.kind === 'street') { deg = -L.ang * 180 / Math.PI; if (deg > 90) deg -= 180; if (deg < -90) deg += 180; }
      var pt = map.project([L.lon, L.lat]), w = cvs.cssW || 100, h = cvs.cssH || 20, rad = deg * Math.PI / 180, hw = (Math.abs(Math.cos(rad)) * w + Math.abs(Math.sin(rad)) * h) / 2, hh = (Math.abs(Math.sin(rad)) * w + Math.abs(Math.cos(rad)) * h) / 2;
      var box = [pt.x - hw, pt.y - hh, pt.x + hw, pt.y + hh]; if (box[0] < B.l || box[2] > B.r || box[1] < B.t || box[3] > B.b) return;
      var hit = function (o) { return box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1]; }; if (taken.some(hit) || cats.some(hit)) return; taken.push(box);
      var e = el('div', 'map-label ' + L.kind); e.appendChild(cvs); if (deg) cvs.style.transform = 'rotate(' + deg.toFixed(1) + 'deg)'; mk.label.push(marker(e, L.lat, L.lon, 'center')); });
  }
  /* cut-paper pieces drawn here: a sun patch, the walker, the gathering's flag, a pin, a notebook */
  function cv(w, h) { var D = Math.min(2, W.devicePixelRatio || 1), c = document.createElement('canvas'); c.width = w * D; c.height = h * D; c.style.width = w + 'px'; c.style.height = h + 'px'; var g = c.getContext('2d'); g.scale(D, D); return { c: c, g: g }; }
  function sunPatchCanvas(seed) { var k = cv(46, 46), g = k.g, r = P.rng('sp' + seed), pts = [];
    for (var i = 0; i < 14; i++) { var a = i / 14 * Math.PI * 2, rr = 15 + r() * 5; pts.push([23 + Math.cos(a) * rr, 23 + Math.sin(a) * rr * .8]); }
    P.piece(g, P.cut(pts, 'sp' + seed, { step: 5, amp: .6, wander: .9 }), '#efc46a', 1.1, 'sp'); P.piece(g, P.cut(P.ellipse(20, 20, 7, 5, 0, 12), 'sq' + seed, { step: 4, amp: .4 }), '#f7e39a', .3, 'sq');
    A.ui.doodle(g, 'sun', 23, 23, 15, { col: '#9a6a20' }); return k.c; }
  /* the walker: a 28 px cut-paper disc, terracotta on a cream ring with an ink edge and a soft shadow */
  function meCanvas() { var k = cv(36, 36), g = k.g; P.piece(g, P.cut(P.ellipse(18, 18, 14, 14, 0, 22), 'me1', { step: 4, amp: .4 }), '#fbf5e4', 2.2, 'me1'); A.ui.ink(g, P.ellipse(18, 18, 14, 14, 0, 30).concat([P.ellipse(18, 18, 14, 14, 0, 30)[0]]), { w: 1.2 });
    P.piece(g, P.cut(P.ellipse(18, 18, 9, 9, 0, 16), 'me2', { step: 3, amp: .3 }), '#c0643f', .8, 'me2'); P.piece(g, P.cut(P.ellipse(16, 16, 3, 3, 0, 8), 'me3', { step: 2, amp: .2 }), '#f2b48f', 0, 'me3'); return k.c; }
  function pinCanvas() { var k = cv(34, 50), g = k.g; P.piece(g, P.cut([[17, 48], [6, 24], [5, 14], [10, 6], [17, 3], [24, 6], [29, 14], [28, 24]], 'pin', { step: 5, amp: .5 }), '#c0643f', 1.3, 'pin');
    P.piece(g, P.cut(P.ellipse(17, 15, 5.5, 5.5, 0, 12), 'pin2', { step: 3, amp: .3 }), '#fbf5e4', .3, 'pin2'); return k.c; }
  function flagCanvas(name, poleRight) { var t = 'the gathering: ' + name, tw = Math.min(220, A.ui.measure(t, 14) + 18), W2 = tw + 12, k = cv(W2, 64), g = k.g;
    if (poleRight) { g.translate(W2, 0); g.scale(-1, 1); }
    A.ui.ink(g, [[4, 62], [4, 4]], { w: 2.2 }); P.piece(g, P.cut([[6, 6], [6 + tw, 8], [6 + tw - 8, 21], [6 + tw, 34], [6, 32]], 'flag' + name, { step: 7, amp: .6 }), '#f1cf8a', 1.2, 'flag');
    A.ui.tape(g, 9, 9, 14, { angle: -.6 }); if (poleRight) { g.setTransform(k.c.width / W2, 0, 0, k.c.width / W2, 0, 0); }
    g.save(); var x0 = poleRight ? 14 : 12; g.beginPath(); g.rect(poleRight ? 12 : 8, 8, tw - 14, 26); g.clip(); A.ui.handDraw(g, t, x0, 25, 14, {}); g.restore(); return k.c; }
  function notebookIcon(s) { var k = cv(s, s), g = k.g; P.piece(g, P.cut(P.rectPts(s * .2, s * .12, s * .62, s * .76, 3), 'nb', { step: 5, amp: .4 }), '#dde5cc', 1, 'nb');
    A.ui.ink(g, [[s * .3, s * .14], [s * .3, s * .86]], { w: 1.3 }); [.35, .5, .65].forEach(function (y, i) { A.ui.ink(g, [[s * .4, s * y], [s * .72, s * y]], { w: .9, seed: i + 3 }); }); return k.c; }

  /* ================= reach, walking ================= */
  function reachM() { return ST.reachM(walk.acc, ECON); }
  function tooFast() { return walk.speed > ECON.SPEED_LIMIT_KMH; }
  function inReach(s) { if (!walk.on || !walk.pos) return { ok: false, why: 'walk' }; var d = ST.dist(walk.pos.lat, walk.pos.lon, s.lat, s.lon); if (tooFast()) return { ok: false, why: 'fast', d: d };
    return { ok: d <= reachM(), why: d <= reachM() ? '' : 'far', d: d }; }
  function askWalk() {
    var s = st().street; if (s.walkEver) return startWalking();
    var p = el('div', 'map-ask'); p.innerHTML = '<div class="mo-page small"><p class="ask-line">Your position stays on this phone.</p><div class="btns"><button class="sa-btn ask-go">Walk</button><button class="sa-btn quiet ask-no">Not now</button></div></div>';
    root.appendChild(p); p.querySelector('.ask-go').addEventListener('click', function () { p.remove(); s.walkEver = true; G.save(); startWalking(); });
    p.querySelector('.ask-no').addEventListener('click', function () { p.remove(); });
  }
  function startWalking() { if (!navigator.geolocation) { toast('This phone cannot say where it is.'); return; } walk.on = true; $('.map-walk').textContent = 'Stop walking'; $('.map-walk').classList.add('quiet'); $('.map-me').hidden = false; line('Finding you...'); startWatch(); }
  function stopWalking() { walk.on = false; stopWatch(); walk.pos = null; walk.fixes = []; walk.speed = 0; $('.map-walk').textContent = 'Walk with it'; $('.map-walk').classList.remove('quiet'); $('.map-me').hidden = true; schedule(); }
  function startWatch() { if (walk.watch !== null || !navigator.geolocation) return; walk.watch = navigator.geolocation.watchPosition(onFix, onFixErr, { enableHighAccuracy: true, maximumAge: 3000, timeout: 30000 }); }
  function stopWatch() { if (walk.watch !== null && navigator.geolocation) navigator.geolocation.clearWatch(walk.watch); walk.watch = null; }
  function onFixErr(e) { if (e && e.code === 1) { stopWalking(); line('Location is off for this game. The map still works without it.'); } else line('Waiting for the phone to say where you are...'); }
  function onFix(p) {
    var first = !walk.pos; walk.pos = { lat: p.coords.latitude, lon: p.coords.longitude }; walk.acc = p.coords.accuracy;
    walk.heading = typeof p.coords.heading === 'number' && !isNaN(p.coords.heading) && (p.coords.speed || 0) > .4 ? p.coords.heading : null;
    walk.fixes.push({ t: p.timestamp || Date.now(), lat: walk.pos.lat, lon: walk.pos.lon, speed: p.coords.speed }); if (walk.fixes.length > 40) walk.fixes.shift(); walk.speed = ST.speedKmh(walk.fixes);
    if (!fs || fs.all.length === 0) fs = new ST.FeatureSet([], walk.pos.lat, walk.pos.lon);
    T.ensureAround(walk.pos.lat, walk.pos.lon, ST.CFG.FLOOR_M + 200);
    if (first && map) map.jumpTo({ center: [walk.pos.lon, walk.pos.lat], zoom: Math.max(16, map.getZoom()) });
    else if (map && Date.now() - lastDrag > 20000) { var q = map.project([walk.pos.lon, walk.pos.lat]), W0 = root.clientWidth, H0 = root.clientHeight;   // follow the walker unless the player has just dragged the map
      var SB = safeBox(); if (q.x < SB.l + 40 || q.x > SB.r - 40 || q.y < SB.t + 40 || q.y > SB.b - 40) map.easeTo({ center: [walk.pos.lon, walk.pos.lat], duration: 600 }); }
    schedule();
  }
  /* the first walk: one stray waits 120 to 250 m away */
  function tryFirstWalk() {
    var s = st(), around = {}, ready = true; ST.blocksAround(walk.pos.lat, walk.pos.lon, ST.CFG.FIRST_MAX_M + 60).forEach(function (b) { if (infos[b]) around[b] = infos[b]; else ready = false; });
    if (!ready) return; var f = ST.firstWalkSpot(around, walk.pos.lat, walk.pos.lon, s.salt); if (!f) { s.street.first = { none: true, done: true }; G.save(); return; }
    var cat = ST.firstWalkCat(f.block, s.salt); s.street.first = { block: f.block, spot: f.spot, id: cat.id, done: false }; G.save(); schedule();
    var sp = around[f.block].spots[f.spot]; lastDrag = Date.now() - 12000;   /* show the walker and the cat together once, then follow the walker again */
    map.fitBounds([[Math.min(sp.lon, walk.pos.lon), Math.min(sp.lat, walk.pos.lat)], [Math.max(sp.lon, walk.pos.lon), Math.max(sp.lat, walk.pos.lat)]], { padding: 40, maxZoom: 17, duration: 800 });
    toast('A cat is waiting nearby. Follow the map to it.');
  }
  var lastMissing = 0;
  function cardOpen() { var c = root && $('.map-card'), o = document.getElementById('overlay'); return !!((c && !c.hidden) || (o && !o.hidden)); }
  /* the banner never asks for something already done: while a card or a page is open its line says what is, not what to do */
  function topLine(missing) {
    if (missing === undefined) missing = lastMissing; lastMissing = missing; var said = null, l0 = line; line = function (t) { said = t; };
    try { topLine0(missing); } finally { line = l0; }
    if (said === null) return; if (cardOpen()) said = /^(Come closer to see the cats\.|Walk with it.*)$/.test(said) ? '' : said.replace(/ (Tap it|Drag the map to find them|Keep walking|Follow the map to it)\.$/, '');
    line(said);
  }
  function topLine0(missing) {
    var s = st(), c = map.getCenter(), name = fs && fs.all.length ? ST.placeName(fs, c.lat, c.lng) : null; $('.map-place').textContent = mode === 'point' ? 'Where do your cats live?' : (name || '');
    if (mode === 'point') return; if (map.getZoom() < 14.5) return line('Come closer to see the cats.');
    if (!fs.all.length && missing) return line('The map needs a signal to draw the streets.');
    var n = field.length, sw = SLOTW[slot.slot] || '';
    var SBx = safeBox(), inView = Object.keys(mk.stray).filter(function (id) { return fits(mk.stray[id].m, SBx); }).length,   /* the cats the player can see: on the map and not under the chrome */ cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
    if (!walk.on) return line(inView ? cap((inView === 1 ? 'one cat is out near here ' : (NUMW[inView] || inView) + ' cats are out near here ') + sw + '.') : n ? 'Cats are out nearby ' + sw + '. Drag the map to find them.' : 'The cats are hiding just now.');
    if (!walk.pos) return line('Finding you...');
    if (tooFast()) return line('Too fast: cats only meet walkers.');
    var near = null; field.forEach(function (x) { var d = ST.dist(walk.pos.lat, walk.pos.lon, x.lat, x.lon); if (!near || d < near.d) near = { s: x, d: d }; });
    if (near && near.d <= reachM()) return line('A cat is close. Tap it.');
    if (near) return line('Nearest cat: ' + ST.farWords(fs, walk.pos, near.s).words + '.');
    line('No cat near yet. Keep walking.');
  }
  var line = function (t) { var l = $('.map-line'); if (l) l.textContent = t || ''; };
  function toast(t) { var e = $('.map-toast'); e.textContent = t; e.hidden = false; clearTimeout(toastT); clampSoon(); toastT = setTimeout(function () { e.hidden = true; clampSoon(); }, 3200); }

  /* ================= sun patches ================= */
  function tapPatch(p) {
    var r = inReach(p); if (!r.ok) return toast(r.why === 'fast' ? 'Too fast: cats only meet walkers.' : r.why === 'walk' ? 'Walk with it, then step into the sun to gather it.' : 'Walk to the sun patch to gather it.');
    var g = R.collectPatch(st(), p, now()); if (!g.ok) return toast(g.why === 'taken today' ? 'You took this one today.' : 'That is enough sun for today. More tomorrow.');
    G.save(); G.drawRing(); toast('+' + g.n + ' Sunbeam' + (g.n > 1 ? 's' : '') + ' from the sun patch'); schedule();
  }

  /* ================= the card of a stray ================= */
  var LAYER_WORD = { colour: 'Colour', pattern: 'Pattern', white: 'White', points: 'Points', silver: 'Silver', coat: 'Coat', tail: 'Tail', toes: 'Toes', curl: 'Ears', eyes: 'Eyes', salt: 'Coat' };
  function rarest(cat, cell) { var rh = E.rarityHere(E.pool(cell), cat), best = null; for (var k in rh) { if (!LAYER_WORD[k]) continue; var x = rh[k]; if (/^(none|usual toes|straight ears|full tail|shorthair)$/.test(x.look)) continue; if (!best || x.share < best.share) best = { k: k, look: x.look, share: x.share, words: x.words }; } return best; }
  function showCard(s) {
    card = s; var c = $('.map-card'), cat = s.cat, r = inReach(s), rar = rarest(cat, s.cell), p = E.pheno(cat), m = st().street.met[s.id];
    c.innerHTML = ''; c.hidden = false; c.classList.remove('up'); requestAnimationFrame(function () { c.classList.add('up'); }); if (map) topLine();
    setTimeout(function () { if (!map || card !== s) return; applyPadding(); var B = safeBox(), q = map.project([s.lon, s.lat]);   /* the cat of the open card stands in the strip above it */
      if (q.x < B.l + 30 || q.x > B.r - 30 || q.y < B.t + 60 || q.y > B.b - 10) { lastDrag = Date.now(); map.easeTo({ center: [s.lon, s.lat], duration: 500 }); } clampSoon(); }, 380);
    var top = el('div', 'mc-top'), por = A.catPortrait(cat, 112, { ageDays: 6 }); por.className = 'portrait'; top.appendChild(por);
    var tx = el('div', 'mc-tx'); tx.appendChild(el('div', 'nm', esc(cat.name)));
    var kw = (s.colony ? 'One of the gathering, ' : '') + (ST.KIND_WORDS[s.kind] || 'a street cat'); kw = kw.charAt(0).toUpperCase() + kw.slice(1);
    tx.appendChild(el('div', 'one', esc(kw) + (cat.sex === 'F' ? ', a queen' : ', a tom') + (R.isShy(cat) ? ', shy' : '') + '. One of a kind.'));
    tx.appendChild(el('div', 'ds', esc(R.plain(p.desc)))); top.appendChild(tx); c.appendChild(top);
    if (rar) c.appendChild(el('div', 'mc-rare', esc(LAYER_WORD[rar.k]) + ': ' + esc(R.plain(rar.look)) + ', ' + esc(rar.words)));
    var where = walk.pos ? ST.farWords(fs, walk.pos, s).words : (farFromNothing(s));
    c.appendChild(el('div', 'mc-far', esc(where.replace(/^./, function (x) { return x.toUpperCase(); })) + '.'));
    var bt = el('div', 'btns');
    if (!walk.on) bt.appendChild(button('Walk to meet ' + (cat.sex === 'F' ? 'her' : 'him'), function () { hideCard(); askWalk(); }));
    else if (r.why === 'fast') c.appendChild(el('div', 'mc-say', 'Too fast: cats only meet walkers.'));
    else if (!r.ok) c.appendChild(el('div', 'mc-say', 'Walk closer to meet ' + (cat.sex === 'F' ? 'her' : 'him') + ' (about ' + Math.round(r.d / 10) * 10 + ' m).'));
    else { var met = R.streetMeet(st(), s, now(), placeFor(s)); G.save(); m = met.met;
      if (R.isFirstGift(st(), s.id)) {   /* the director's gift: the first cat of the first walk, once per save */
        c.appendChild(el('div', 'mc-say gift', (cat.sex === 'F' ? 'She has' : 'He has') + ' decided to follow you home.'));
        bt.appendChild(button('Take ' + (cat.sex === 'F' ? 'her' : 'him') + ' home', function () { var g = R.streetGift(st(), s.id, now()); G.save(); G.drawRing(); G.refresh();
          st().street.first.done = true; toast(g.cameIn ? g.cameIn.name + ' is on the way home.' : cat.name + ' will be at your window tomorrow. No bed is free yet.'); hideCard(); schedule(); }));
        bt.appendChild(button('Close', hideCard, true)); c.appendChild(bt); return; }
      c.appendChild(el('div', 'mc-say', m.given + ' of ' + ECON.BEAMS_PER_CAT + ' Sunbeams given' + (met.shy ? '. Shy: needs visits on two different days.' : '.')));
      var gb = button(st().beams ? 'Give Sunbeams (you have ' + st().beams + ')' : 'No Sunbeams to give yet', function () {
        var g = R.streetGive(st(), s.id, now()); G.save(); G.drawRing(); G.refresh();
        if (g.cameIn) { if (s.first) { st().street.first.done = true; } toast(g.cameIn.name + ' is on the way home.'); hideCard(); schedule(); G.after && G.after('home', g.cameIn); W.SunVoice.meow && W.SunVoice.meow(E.voice(cat, 400)); }
        else showCard(s); }); gb.disabled = !st().beams; bt.appendChild(gb); }
    bt.appendChild(button('Close', hideCard, true)); c.appendChild(bt);
  }
  function farFromNothing(s) { var p = fs.xy(s.lon, s.lat), at = fs.at(p[0], p[1]).in, w = ST.farWords(fs, s, s).words.replace(/^right here,? ?/, ''); return w ? w : at.green ? 'In the park' : 'Out on the street'; }
  function placeFor(s) { return ST.placeName(fs, s.lat, s.lon) || 'the street'; }
  function button(t, fn, quiet) { var b = el('button', 'sa-btn' + (quiet ? ' quiet' : ''), esc(t)); b.addEventListener('click', function (ev) { ev.stopPropagation(); fn(); }); return b; }
  function hideCard() { var c = root && $('.map-card'); if (c) { c.hidden = true; c.classList.remove('up'); c.innerHTML = ''; } card = null; if (map) { applyPadding(); clampSoon(); if (slot) topLine(); } }
  function showGathering() {
    if (!gather) return; var c = $('.map-card'); c.innerHTML = ''; c.hidden = false; c.classList.add('up'); topLine();
    c.appendChild(el('div', 'nm', 'The gathering at ' + esc(gather.name)));
    c.appendChild(el('div', 'one', 'A colony of ' + NUMW[gather.cats.length] + ' cats meets here this week. Next week they move somewhere else nearby.'));
    var row = el('div', 'mc-row'); gather.cats.forEach(function (cat) { var pc = A.catPortrait(cat, 56, { ageDays: 6 }); pc.className = 'portrait'; row.appendChild(pc); }); c.appendChild(row);
    c.appendChild(el('div', 'mc-far', walk.pos ? esc(ST.farWords(fs, walk.pos, gather).words.replace(/^./, function (x) { return x.toUpperCase(); })) + '.' : 'Walk there to meet them.'));
    var bt = el('div', 'btns'); bt.appendChild(button('Show me', function () { hideCard(); map.easeTo({ center: [gather.lon, gather.lat], zoom: 17 }); })); bt.appendChild(button('Close', hideCard, true)); c.appendChild(bt);
  }

  /* ================= field notes ================= */
  /* the notebook: lined note paper, a strip of tape, the heading in the hand */
  function notebook(title, size) { var pg = el('div', 'page notes'); pg.style.backgroundImage = A.ui.paper('note');
    var tp = cv(120, 26); A.ui.tape(tp.g, 60, 13, 96, { angle: -.08, h: 20 }); tp.c.className = 'fn-tape'; pg.appendChild(tp.c);
    var h = el('div', 'fn-head'); h.appendChild(A.ui.hand(title, size || 28, { weight: 'bold', wrap: Math.min(320, (W.innerWidth || 360) - 60), align: 'center' })); pg.appendChild(h); return pg; }
  function fieldIndex() {
    var s = st(), o = G.overlay(), pg = notebook('Field notes', 30);
    var cells = Object.keys(s.street.cells).sort(function (a, b) { var A1 = s.street.cells[a], B1 = s.street.cells[b]; return (B1.home ? 1 : 0) - (A1.home ? 1 : 0) || (A1.first < B1.first ? -1 : 1); });
    if (s.street.home && cells.indexOf(s.street.home) < 0) cells.unshift(s.street.home);
    if (!cells.length) pg.appendChild(el('div', 'one', 'No places yet. Pick a home, or walk somewhere new: every place you stand in gets a page.'));
    cells.forEach(function (cell) { var c = s.street.cells[cell] || {}, fn = ST.fieldNotes(cell, { name: c.name, cats: R.owned(s) }), b = el('button', 'row');
      b.innerHTML = '<div>' + esc(c.name || 'An unnamed place') + (cell === s.street.home ? ' <span class="sub">(home)</span>' : '') + '<div class="sub">' + (fn.missing.length ? (NUMW[fn.missing.length] || fn.missing.length).replace(/^./, function (x) { return x.toUpperCase(); }) + (fn.missing.length === 1 ? ' gene' : ' genes') + ' here your house does not have' : 'Your house has every gene common here') + '. ' + (c.met && c.met.length ? (NUMW[c.met.length] || c.met.length) + ' met here.' : 'No cats met here yet.') + (fn.knownFor ? '<br>Known for ' + esc(R.plain(fn.knownFor)) + '.' : '') + '</div></div>';
      b.addEventListener('click', function () { fieldPage(cell); }); pg.appendChild(b); });
    pg.appendChild(el('div', 'dev', 'A page for every place you have stood in. Each holds the cats of that place.'));
    var bt = el('div', 'btns'); bt.appendChild(button('Close', function () { G.closeOverlay(); schedule(); })); pg.appendChild(bt); o.appendChild(pg);
  }
  function fieldPage(cell) {
    var s = st(), c = s.street.cells[cell] || {}, fn = ST.fieldNotes(cell, { name: c.name, cats: R.owned(s) }), o = G.overlay(), pg = notebook(c.name || 'An unnamed place', 28);
    if (fn.knownFor) { var kc = ST.knownCat(cell, s.salt), fig = el('div', 'fn-fig'), pc = A.catPortrait(kc, 92, { ageDays: 6 }); pc.className = 'portrait'; fig.appendChild(pc); fig.appendChild(A.ui.hand('one of its ' + R.plain(fn.knownFor), 14, { wrap: 110, align: 'center' })); pg.appendChild(fig); }
    if (cell === s.street.home) pg.appendChild(el('div', 'one', 'Home. Strays at your window come from here.'));
    pg.appendChild(el('div', 'grp hook', 'Genes here your house does not have'));
    if (fn.missing.length) { var ul = el('ul', 'nb'); fn.missing.forEach(function (m) { ul.appendChild(el('li', '', '<b>' + esc(R.plain(m.gene)) + '</b>: ' + esc(m.words))); }); pg.appendChild(ul); pg.appendChild(el('div', 'one', 'Bring one of these home and your kittens can have it.')); }
    else pg.appendChild(el('div', 'one', 'None: your house already has every gene common here.'));
    pg.appendChild(el('div', 'grp', 'What its cats are like')); pg.appendChild(el('div', 'fn-text', esc(R.plain(fn.like))));
    if (fn.known) { pg.appendChild(el('div', 'grp', 'Known for')); pg.appendChild(el('div', 'fn-text', esc(R.plain(fn.known)))); pg.appendChild(el('div', 'src', esc(fn.knownCredit))); }
    pg.appendChild(el('div', 'grp', fn.surveyed ? 'The numbers here were surveyed' : 'The numbers here are estimated')); pg.appendChild(el('div', 'src', esc(fn.source)));
    pg.appendChild(el('div', 'grp', 'Cats met here'));
    var ids = c.met || [], row = el('div', 'mc-row wrap'); ids.forEach(function (id) { var cat = s.cats[id] || (s.street.met[id] && s.street.met[id].cat); if (!cat) return; var f = el('div', 'fn-cat'); var pc = A.catPortrait(cat, 64, { ageDays: 6 }); pc.className = 'portrait'; f.appendChild(pc); f.appendChild(el('div', 'sub', esc(cat.name) + (s.cats[id] ? ', home' : ', waiting'))); row.appendChild(f); });
    if (!row.children.length) pg.appendChild(el('div', 'one', 'None yet.')); else pg.appendChild(row);
    var bt = el('div', 'btns'); bt.appendChild(button('All places', function () { fieldIndex(); })); bt.appendChild(button('Close', function () { G.closeOverlay(); schedule(); }, true)); pg.appendChild(bt);
    o.appendChild(pg);
  }

  W.SunMap = { open: open, close: close, fieldIndex: fieldIndex, fieldPage: fieldPage,
    _debug: function () { return { mode: mode, walk: { on: walk.on, has: !!walk.pos, speed: walk.speed, acc: walk.acc, watching: walk.watch !== null }, infos: Object.keys(infos).length, field: field.map(function (s) { return { id: s.id, kind: s.kind, first: !!s.first, colony: s.colony || null, met: !!s.met, lit: inReach(s).ok, d: walk.pos ? Math.round(ST.dist(walk.pos.lat, walk.pos.lon, s.lat, s.lon)) : null }; }),
      patches: patches.map(function (p) { return { id: p.id, lit: inReach(p).ok, d: walk.pos ? Math.round(ST.dist(walk.pos.lat, walk.pos.lon, p.lat, p.lon)) : null }; }), gather: gather ? { name: gather.name, n: gather.cats.length, lat: gather.lat, lon: gather.lon, area: gather.area, d: walk.pos ? Math.round(ST.dist(walk.pos.lat, walk.pos.lon, gather.lat, gather.lon)) : null } : null, slot: slot, tiles: T.stats, decoded: Object.keys(T.decoded).length }; },
    _meErr: function () { if (!mk.me || !walk.pos) return null; var r = mk.me.el.getBoundingClientRect(), rr = root.getBoundingClientRect(), q = map.project([walk.pos.lon, walk.pos.lat]), m = mk.me.m.getLngLat();
      return { px: Math.round(Math.hypot(r.left + r.width / 2 - rr.left - q.x, r.top + r.height / 2 - rr.top - q.y)), markerVsPos: Math.round(ST.dist(m.lat, m.lng, walk.pos.lat, walk.pos.lon)) }; },
    _chrome: function () { var B = safeBox(), rr = root.getBoundingClientRect(), bad = [];
      root.querySelectorAll('.map-cat,.map-sun,.map-flag,.map-label').forEach(function (e) { if (e.style.visibility === 'hidden') return; var r = (e.classList.contains('map-flag') ? e.firstChild : e).getBoundingClientRect();   /* a flag is drawn where its leaning ribbon is */ if (!r.width) return; var x0 = r.left - rr.left, x1 = r.right - rr.left, y0 = r.top - rr.top, y1 = r.bottom - rr.top;
        if (x0 < B.l - 1 || x1 > B.r + 1 || y0 < B.t - 1 || y1 > B.b + 1) bad.push(e.className); });
      return { bad: bad, pointers: [].map.call(root.querySelectorAll('.map-pointer span'), function (x) { return x.textContent; }) }; },
    _safe: function () { return safeBox(); }, _show: function (id) { var s = field.filter(function (x) { return x.id === id; })[0]; if (s) showCard(s); return !!s; }, _patch: function (id) { var p = patches.filter(function (x) { return x.id === id; })[0]; if (p) tapPatch(p); return !!p; } };
})(window);
