/* SUNSTRAY: THE ONE DOOR TO THE TILE HOST. Every map tile the game ever asks for goes through here:
   - only while the Map tab is open (SunTiles.open / close), only from OpenFreeMap (TILEJSON below), never above zoom 14
     (an empty tile is answered without asking anyone);
   - the last tiles are kept in a small capped cache (Cache Storage, at most CACHE_MAX), so a walk with poor signal still
     shows the block;
   - each zoom-14 tile is also decoded here (SunMVT) into the street's normalized features, so the rules see what is drawn.
   Page: window.SunTiles. Needs maplibregl, SunMVT, SunStreet. */
(function (W) {
  'use strict';
  var TILEJSON = 'https://tiles.openfreemap.org/planet', HOST = 'tiles.openfreemap.org', MAXZ = 14, CACHE = 'sunstray-tiles-v1', CACHE_MAX = 80, TJ_KEY = 'sunstray-tilejson', TJ_DAYS = 7;
  var isOpen = false, tmpl = null, tjWait = null, decoded = {}, pending = {}, listeners = [], stats = { asked: 0, net: 0, cache: 0, refusedZ: 0, closed: 0, bytes: 0 };
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function template() {
    if (tmpl) return Promise.resolve(tmpl);
    var saved = lsGet(TJ_KEY), fresh = saved && saved.tiles && Date.now() - saved.at < TJ_DAYS * 864e5;
    if (fresh) { tmpl = saved.tiles; return Promise.resolve(tmpl); }
    if (!tjWait) tjWait = fetch(TILEJSON, { credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function (r) { return r.json(); }).then(function (j) {
      var t = j && j.tiles && j.tiles[0]; if (!t || new URL(t).host !== HOST) throw new Error('tile host changed');
      lsSet(TJ_KEY, { tiles: t, at: Date.now() }); return (tmpl = t);
    }).catch(function () { tjWait = null; if (saved && saved.tiles) return (tmpl = saved.tiles); throw new Error('no tiles'); });
    return tjWait;
  }
  function cacheKey(z, x, y) { return 'https://tiles.cache.invalid/' + z + '/' + x + '/' + y; }
  function fromCache(z, x, y) { if (!W.caches) return Promise.resolve(null); return caches.open(CACHE).then(function (c) { return c.match(cacheKey(z, x, y)); }).then(function (r) { return r ? r.arrayBuffer() : null; }).catch(function () { return null; }); }
  function toCache(z, x, y, buf) { if (!W.caches) return; caches.open(CACHE).then(function (c) { return c.put(cacheKey(z, x, y), new Response(buf.slice(0))).then(function () { return c.keys(); }).then(function (ks) {
    if (ks.length > CACHE_MAX) return Promise.all(ks.slice(0, ks.length - CACHE_MAX).map(function (k) { return c.delete(k); })); }); }).catch(function () { }); }
  var EMPTY = new ArrayBuffer(0);
  /* the one function that fetches a tile. A tile asked twice (the map and the street rules both want it) is fetched once:
     the last MEM_MAX answers stay in memory while the tab is open. */
  var mem = {}, memKeys = [], MEM_MAX = 60;
  function tile(z, x, y, signal) {
    var key = z + '/' + x + '/' + y; stats.asked++;
    if (mem[key]) return mem[key].then(function (b) { return b.slice(0); });
    var p = fetchTile(z, x, y); mem[key] = p; memKeys.push(key); while (memKeys.length > MEM_MAX) delete mem[memKeys.shift()];
    p.then(function (b) { if (!b.byteLength) { delete mem[key]; } }); return p.then(function (b) { return b.slice(0); });
  }
  function fetchTile(z, x, y) { var signal = null;
    if (!isOpen) { stats.closed++; return Promise.resolve(EMPTY); }
    if (!(z >= 0 && z <= MAXZ)) { stats.refusedZ++; return Promise.resolve(EMPTY); }
    var net = template().then(function (t) {
      var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 8000); if (signal) signal.addEventListener('abort', function () { ctl.abort(); });
      return fetch(t.replace('{z}', z).replace('{x}', x).replace('{y}', y), { signal: ctl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error('tile ' + r.status); return r.arrayBuffer(); });
    });
    return net.then(function (buf) { stats.net++; stats.bytes += buf.byteLength; toCache(z, x, y, buf); return buf; }, function () {
      return fromCache(z, x, y).then(function (b) { if (b) { stats.cache++; return b; } return EMPTY; }); })
      .then(function (buf) { if (z === MAXZ && buf.byteLength) gotZ14(x, y, buf); else if (z === MAXZ) gotZ14(x, y, null); return buf; });
  }
  /* decode a zoom-14 tile into normalized features, a little later (never inside the map's own frame) */
  function gotZ14(x, y, buf) {
    var key = x + '/' + y; if (decoded[key] || pending[key]) return; pending[key] = 1;
    setTimeout(function () { var feats = [];
      try { if (buf) W.SunMVT.decode(new Uint8Array(buf), MAXZ, x, y, W.SunMVT.LAYERS).forEach(function (f) { var n = W.SunStreet.normFeature(f.layer, f.props, f.type, f.parts); if (n) feats.push(n); }); } catch (e) { feats = []; }
      decoded[key] = { x: x, y: y, feats: feats, at: Date.now(), empty: !buf }; delete pending[key];
      listeners.forEach(function (fn) { try { fn(key, decoded[key]); } catch (e) { } }); }, 0);
  }
  /* make sure the zoom-14 tiles around a point are fetched and decoded (floors, the first walk, the gathering need blocks
     a little beyond the screen). Still the same door, still zoom 14. */
  function ensureAround(lat, lon, radiusM) {
    if (!isOpen) return; var d = radiusM / 111000, a = W.SunMVT.tileOf(lat + d, lon - d / Math.cos(lat * Math.PI / 180), MAXZ), b = W.SunMVT.tileOf(lat - d, lon + d / Math.cos(lat * Math.PI / 180), MAXZ);
    for (var x = a[0]; x <= b[0]; x++) for (var y = a[1]; y <= b[1]; y++) { var k = x + '/' + y; if (!decoded[k] && !pending[k]) tile(MAXZ, x, y); }
  }
  /* is every zoom-14 tile that could hold features of this box (plus the tiles' 50 m buffer) decoded? */
  function covered(w, s, e, n) { var m = 50 / 111000, a = W.SunMVT.tileOf(n + m, w - m * 1.6, MAXZ), b = W.SunMVT.tileOf(s - m, e + m * 1.6, MAXZ);
    for (var x = a[0]; x <= b[0]; x++) for (var y = a[1]; y <= b[1]; y++) if (!decoded[x + '/' + y]) return false; return true; }
  function register(maplibregl) {
    maplibregl.addProtocol('sst', function (p, ac) { var m = /^sst:\/\/t\/(\d+)\/(\d+)\/(\d+)/.exec(p.url); if (!m) return Promise.resolve({ data: EMPTY });
      return tile(+m[1], +m[2], +m[3], ac && ac.signal).then(function (b) { return { data: b }; }); });
  }
  W.SunTiles = { register: register, tile: tile, ensureAround: ensureAround, covered: covered, decoded: decoded, onTile: function (fn) { listeners.push(fn); },
    open: function () { isOpen = true; }, close: function () { isOpen = false; mem = {}; memKeys = []; }, isOpen: function () { return isOpen; }, stats: stats, MAXZ: MAXZ, HOST: HOST,
    CREDIT: '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">&copy; OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' };
})(window);
