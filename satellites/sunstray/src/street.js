/* SUNSTRAY: THE STREET, pure rules. Where strays stand, when they are out, how many, what kind of place a block is, sun
   patches, the gathering, field notes and the words for "how far". No DOM, no clock of its own (every call takes `now` in
   ms), no Math.random, no network. The map data comes in as NORMALIZED FEATURES (normFeature), made by the page from the
   tiles already on the phone (MapLibre querySourceFeatures) or by tools/make-fixture.js from recorded tiles for tests.
   Node: require('./street.js'); page: a plain <script> after the engine, defines the global SunStreet.
   Nothing here ever stores a coordinate: what a save may keep are cell ids, block ids and spot indexes. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../engine/src/index.js'));
  else root.SunStreet = factory(root.SUNSTRAY);
})(typeof self !== 'undefined' ? self : this, function (S) {
  'use strict';
  /* ---------- the numbers of place and density (the economy's numbers live in rules.js ECON) ---------- */
  const CFG = {
    BLOCK_M: 400,                 // the block grid: about 400 m on a side
    SLOT_CHANCE: { dawn: .6, dusk: .7, day: .3, night: .12 },   // a block holds a stray in this slot with this chance (times the kind's lean)
    KIND_LEAN: { park: 1.2, shops: 1.15, waterfront: 1.05, homes: 1, plain: .8 },
    FLOOR_M: 600,                 // in every slot at least one stray within this of the player
    FIRST_MIN_M: 120, FIRST_MAX_M: 250,   // the first walk's cat waits this far away
    DAWN_BEFORE: 45, DAWN_AFTER: 75, DUSK_BEFORE: 75, DUSK_AFTER: 45,   // minutes around sunrise and sunset
    PATCHES: { park: 3, waterfront: 2, shops: 1, homes: 1, plain: 1 },  // sun patches per block per day (+1 if it has a square)
    AREA_BLOCKS: 4,               // the gathering: one per area of 4 x 4 blocks (about 1.6 km), moved every week
    COLONY_MIN: 4, COLONY_MAX: 6,
    MET_DAYS: 3,                  // a stray you have met waits at its spot this many days after your last visit
    BIG_CLEAR_M: 14,              // never this close to the centre line of a big road or a railway
    PAVEMENT_M: 9,                // a pavement spot sits this far beside a small street's centre line
    SMALL_CLEAR_M: 4.5,           // never this close to the centre line of a small street (half its carriageway and the kerb)
    SERVICE_CLEAR_M: 3.5,         //   (a service road or lane is narrower)
    JUNCTION_M: 15,
    PATCH_CLEAR_PX: 50,           // a sun patch and a stray's paper spot keep this far apart on screen at the walking zoom (16)               // never this close to where two streets meet at an angle (a junction or a sharp corner)
  };
  const RAD = Math.PI / 180, M_LAT = 110574, mLon = lat => 111320 * Math.cos(lat * RAD);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const u32 = s => S.hash32(s) / 4294967296;

  /* ================= normalized features =================
     { k: kind, g: 'A' (area) | 'L' (line) | 'P' (point), c: [[[lon, lat], ...], ...], n: name?, r: rank? }
     kinds: water, green, square, bld, closed, home, shop (areas); big, small, path, rail (lines); place, pname, sname,
     wname, shoppoi (points or lines with names). */
  const CLOSED = ['school', 'university', 'college', 'kindergarten', 'hospital', 'military', 'industrial', 'cemetery', 'railway', 'quarry', 'garages', 'zoo', 'dam', 'prison', 'landfill', 'theme_park', 'bus_station', 'stadium'];
  const GREEN_COVER = ['park', 'recreation_ground', 'grass', 'village_green', 'meadow', 'forest', 'wood', 'scrub', 'heath'];
  const GREEN_USE = ['park', 'playground', 'village_green', 'recreation_ground', 'garden_public'];
  const BIG = ['motorway', 'trunk', 'primary', 'secondary'], SMALL = ['tertiary', 'minor', 'service', 'living_street', 'residential'], PATH = ['path', 'pedestrian', 'track', 'footway', 'cycleway'];
  const SHOPS = ['shop', 'grocery', 'cafe', 'restaurant', 'bar', 'bakery', 'fast_food', 'clothing_store', 'butcher', 'beer', 'ice_cream', 'alcohol_shop', 'pharmacy', 'hairdresser', 'laundry', 'florist', 'books', 'bank', 'marketplace', 'pub', 'greengrocer', 'convenience', 'deli', 'jewelry', 'shoes', 'gift', 'art_gallery'];
  const PLACES = ['neighbourhood', 'quarter', 'suburb', 'village', 'hamlet', 'town', 'island'];
  function normFeature(layer, p, type, parts) {
    p = p || {}; const cl = p.class, sub = p.subclass, g = type === 'Polygon' || type === 'MultiPolygon' ? 'A' : type === 'Point' || type === 'MultiPoint' ? 'P' : 'L';
    const o = k => ({ k, g, c: parts });
    if (layer === 'water' && g === 'A') return o('water');
    if (layer === 'building' && g === 'A') return o('bld');
    if (layer === 'park' && g === 'A') return Object.assign(o('green'), p.name ? { n: p.name } : {});
    if (layer === 'landcover' && g === 'A') { if (cl === 'wetland' || sub === 'wetland') return o('closed'); if (GREEN_COVER.indexOf(sub) >= 0 || (cl === 'wood')) return o('green'); return null; }
    if (layer === 'landuse' && g === 'A') { if (CLOSED.indexOf(cl) >= 0) return o('closed'); if (GREEN_USE.indexOf(cl) >= 0) return o('green');
      if (cl === 'residential') return o('home'); if (cl === 'commercial' || cl === 'retail') return o('shop'); return null; }
    if (layer === 'transportation') { if (p.brunnel === 'tunnel') return null;
      if (g === 'A' && (cl === 'pedestrian' || sub === 'pedestrian')) return o('square');
      if (g !== 'L') return null;
      if (cl === 'rail' || cl === 'transit') return o('rail');
      if (BIG.indexOf(cl) >= 0) return o('big'); if (SMALL.indexOf(cl) >= 0) return cl === 'service' ? Object.assign(o('small'), { sv: 1 }) : o('small'); if (PATH.indexOf(cl) >= 0) return o('path'); return null; }
    if (layer === 'transportation_name' && p.name && g === 'L' && p.brunnel !== 'tunnel' && !/\bTunnel\b/.test(p.name) && (BIG.concat(['tertiary', 'minor', 'pedestrian'])).indexOf(cl) >= 0) return Object.assign(o('sname'), { n: p.name, r: BIG.indexOf(cl) >= 0 ? 1 : cl === 'tertiary' ? 2 : 3 });
    if (layer === 'place' && p.name && PLACES.indexOf(cl) >= 0) return Object.assign(o('place'), { n: p.name, r: PLACES.indexOf(cl) });
    if (layer === 'poi' && g === 'P') { if (cl === 'park' && p.name) return Object.assign(o('pname'), { n: p.name, r: p.rank || 20 }); if (SHOPS.indexOf(cl) >= 0) return o('shoppoi'); return null; }
    if (layer === 'water_name' && p.name) return Object.assign(o('wname'), { n: p.name });
    return null;
  }
  /* GeoJSON geometry -> parts (rings or lines) */
  function partsOf(geom) {
    if (!geom) return []; const t = geom.type, c = geom.coordinates;
    if (t === 'Point') return [[c]]; if (t === 'MultiPoint') return c.map(x => [x]); if (t === 'LineString') return [c]; if (t === 'MultiLineString') return c;
    if (t === 'Polygon') return c; if (t === 'MultiPolygon') return [].concat.apply([], c); return [];
  }

  /* ================= a set of features in local metres, with a bucket index ================= */
  function FeatureSet(feats, lat0, lon0) {
    this.lat0 = lat0; this.lon0 = lon0; this.kx = mLon(lat0); this.all = []; this.grid = new Map(); this.G = 60;
    for (const f of feats || []) this.add(f);
  }
  FeatureSet.prototype.xy = function (lon, lat) { return [(lon - this.lon0) * this.kx, (lat - this.lat0) * M_LAT]; };
  FeatureSet.prototype.ll = function (x, y) { return [this.lon0 + x / this.kx, this.lat0 + y / M_LAT]; };
  FeatureSet.prototype.add = function (f) {
    if (!f || !f.c) return;
    if (f.k === 'bld' && f.c.length > 1) { for (const r of f.c) this.add({ k: 'bld', g: 'A', c: [r] }); return; }   // one building per ring (tiles merge them)
    const parts = f.c.map(pt => pt.map(q => this.xy(q[0], q[1]))); let x0 = 1e18, y0 = 1e18, x1 = -1e18, y1 = -1e18;
    for (const pt of parts) for (const q of pt) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
    if (x0 > x1) return; const F = { k: f.k, g: f.g, n: f.n, r: f.r, sv: f.sv, parts, bb: [x0, y0, x1, y1] }; this.all.push(F);
    const G = this.G; for (let i = Math.floor(x0 / G); i <= Math.floor(x1 / G); i++) for (let j = Math.floor(y0 / G); j <= Math.floor(y1 / G); j++) { const key = i + ',' + j; let b = this.grid.get(key); if (!b) this.grid.set(key, b = []); b.push(F); }
  };
  FeatureSet.prototype.near = function (x, y, r) { const G = this.G, out = new Set(); for (let i = Math.floor((x - r) / G); i <= Math.floor((x + r) / G); i++) for (let j = Math.floor((y - r) / G); j <= Math.floor((y + r) / G); j++) { const b = this.grid.get(i + ',' + j); if (b) for (const f of b) out.add(f); } return out; };
  function inRing(x, y, ring) { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  /* area: even-odd over all rings (holes come out right whatever their order) */
  function inArea(x, y, F) { if (x < F.bb[0] || x > F.bb[2] || y < F.bb[1] || y > F.bb[3]) return false; let c = false; for (const r of F.parts) if (inRing(x, y, r)) c = !c; return c; }
  function segDist(x, y, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy; let t = L ? ((x - a[0]) * dx + (y - a[1]) * dy) / L : 0; t = clamp(t, 0, 1); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); }
  /* the nearest segment of a line feature: distance and direction (radians) */
  function lineNear(x, y, F, r) { let d = 1e18; const a = []; for (const l of F.parts) for (let i = 1; i < l.length; i++) { const e = segDist(x, y, l[i - 1], l[i]); if (e < d) d = e; if (e <= r) a.push(Math.atan2(l[i][1] - l[i - 1][1], l[i][0] - l[i - 1][0])); } return { d, a }; }
  function lineDist(x, y, F) { let d = 1e18; for (const l of F.parts) for (let i = 1; i < l.length; i++) d = Math.min(d, segDist(x, y, l[i - 1], l[i])); return d; }
  /* what is under a point: the kinds of areas it is inside, and how close the nearest big road or railway is */
  FeatureSet.prototype.at = function (x, y) {
    const R0 = Math.max(CFG.BIG_CLEAR_M, CFG.JUNCTION_M) + 1, o = { in: {}, bigM: 1e9, smallM: 1e9, svcM: 1e9, junction: false, near: this.near(x, y, R0) }, dirs = [];
    for (const F of o.near) { if (F.g === 'A' && inArea(x, y, F)) o.in[F.k] = F;
      else if (F.g === 'L' && (F.k === 'big' || F.k === 'rail' || F.k === 'small')) { const nd = lineNear(x, y, F, CFG.JUNCTION_M);
        if (F.k === 'small') { if (F.sv) o.svcM = Math.min(o.svcM, nd.d); else o.smallM = Math.min(o.smallM, nd.d); } else o.bigM = Math.min(o.bigM, nd.d);
        if (F.k !== 'rail') nd.a.forEach(a => dirs.push({ a, F })); } }
    /* a junction: stretches of two different carriageways within JUNCTION_M whose directions differ by more than 30 degrees */
    for (let i = 0; i < dirs.length && !o.junction; i++) for (let j = i + 1; j < dirs.length; j++) { if (dirs[i].F === dirs[j].F) continue; let da = Math.abs(dirs[i].a - dirs[j].a) % Math.PI; if (da > Math.PI / 2) da = Math.PI - da; if (da > Math.PI / 6) { o.junction = true; break; } }
    return o;
  };
  /* public ground: never water, a building, closed ground (school, hospital, military, industrial, cemetery, railway land
     and the like), and never within BIG_CLEAR_M of a big road or a railway */
  FeatureSet.prototype.isPublic = function (x, y) { const a = this.at(x, y); return !a.in.water && !a.in.bld && !a.in.closed && a.bigM > CFG.BIG_CLEAR_M && a.smallM > CFG.SMALL_CLEAR_M && a.svcM > CFG.SERVICE_CLEAR_M && !a.junction; };

  /* ================= blocks ================= */
  const B_LAT = CFG.BLOCK_M / M_LAT;
  function blockAt(lat, lon) { const by = Math.floor(lat / B_LAT), mid = (by + .5) * B_LAT, w = CFG.BLOCK_M / mLon(mid), bx = Math.floor((lon + 180) / w); return 'b' + by + '_' + bx; }
  function blockInfo(id) { const m = /^b(-?\d+)_(\d+)$/.exec(String(id || '')); if (!m) return null; const by = +m[1], bx = +m[2], lat0 = by * B_LAT, mid = lat0 + B_LAT / 2, w = CFG.BLOCK_M / mLon(mid);
    const lon0 = bx * w - 180; return { id, by, bx, lat0, lat1: lat0 + B_LAT, lon0, lon1: lon0 + w, lat: mid, lon: lon0 + w / 2, cell: S.cellAt(mid, lon0 + w / 2) }; }
  function blocksAround(lat, lon, radiusM) { const out = [], dy = Math.ceil(radiusM / CFG.BLOCK_M) + 1;
    for (let j = -dy; j <= dy; j++) { const la = lat + j * B_LAT, by = Math.floor(la / B_LAT), mid = (by + .5) * B_LAT, w = CFG.BLOCK_M / mLon(mid), bx0 = Math.floor((lon + 180) / w);
      for (let i = -dy; i <= dy; i++) { const id = 'b' + by + '_' + (bx0 + i), I = blockInfo(id); if (dist(lat, lon, clamp(lat, I.lat0, I.lat1), clamp(lon, I.lon0, I.lon1)) <= radiusM) out.push(id); } }
    return out; }
  function dist(lat1, lon1, lat2, lon2) { return Math.hypot((lon2 - lon1) * mLon((lat1 + lat2) / 2), (lat2 - lat1) * M_LAT); }
  function bearing(lat1, lon1, lat2, lon2) { return (Math.atan2((lon2 - lon1) * mLon((lat1 + lat2) / 2), (lat2 - lat1) * M_LAT) / RAD + 360) % 360; }

  /* spots in a block where a cat may stand, in a fixed order (so a save can keep an index): paths every 30 m, pavements
     beside small streets every 35 m on both sides, and a 40 m grid inside parks and squares. Each is checked public. */
  function blockSpots(fs, id) {
    const I = blockInfo(id), a = fs.xy(I.lon0, I.lat0), b = fs.xy(I.lon1, I.lat1), x0 = a[0], y0 = a[1], x1 = b[0], y1 = b[1], out = [], seen = new Set();
    const inB = (x, y) => x >= x0 && x < x1 && y >= y0 && y < y1;
    const push = (x, y, on) => { if (!inB(x, y)) return; const key = Math.round(x / 6) + ',' + Math.round(y / 6); if (seen.has(key)) return; seen.add(key);
      if (!fs.isPublic(x, y)) return; const ll = fs.ll(x, y); out.push({ i: out.length, x, y, lon: ll[0], lat: ll[1], on }); };
    const cands = fs.near((x0 + x1) / 2, (y0 + y1) / 2, CFG.BLOCK_M * .75), list = [...cands].filter(F => F.bb[2] >= x0 && F.bb[0] <= x1 && F.bb[3] >= y0 && F.bb[1] <= y1);
    list.sort((p, q) => (p.bb[0] - q.bb[0]) || (p.bb[1] - q.bb[1]) || p.k.localeCompare(q.k));
    for (const F of list) {
      if (F.g === 'L' && (F.k === 'path' || F.k === 'small')) for (const l of F.parts) {
        let carry = 0; const step = F.k === 'path' ? 30 : 35;
        for (let i = 1; i < l.length; i++) { const p0 = l[i - 1], p1 = l[i], L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (!L) continue; const ux = (p1[0] - p0[0]) / L, uy = (p1[1] - p0[1]) / L;
          for (let s = step - carry; s < L; s += step) { const x = p0[0] + ux * s, y = p0[1] + uy * s;
            if (F.k === 'path') push(x, y, 'path'); else { push(x - uy * CFG.PAVEMENT_M, y + ux * CFG.PAVEMENT_M, 'pavement'); push(x + uy * CFG.PAVEMENT_M, y - ux * CFG.PAVEMENT_M, 'pavement'); } }
          carry = (carry + L) % step; } }
      if (F.g === 'A' && (F.k === 'green' || F.k === 'square')) { const g = 40, gx0 = Math.max(x0, F.bb[0]), gx1 = Math.min(x1, F.bb[2]), gy0 = Math.max(y0, F.bb[1]), gy1 = Math.min(y1, F.bb[3]);
        for (let x = Math.ceil(gx0 / g) * g; x < gx1; x += g) for (let y = Math.ceil(gy0 / g) * g; y < gy1; y += g) if (inArea(x, y, F)) push(x, y, F.k === 'square' ? 'square' : 'green'); }
    }
    return out;
  }
  /* what kind of place a block is: sampled on a 20 m grid (+ shop points) */
  function blockKind(fs, id) {
    const I = blockInfo(id), a = fs.xy(I.lon0, I.lat0), b = fs.xy(I.lon1, I.lat1), n = { water: 0, green: 0, shop: 0, home: 0, square: 0, all: 0 };
    for (let x = a[0] + 10; x < b[0]; x += 20) for (let y = a[1] + 10; y < b[1]; y += 20) { n.all++; const at = fs.at(x, y).in; if (at.water) n.water++; else if (at.green) n.green++; else if (at.square) n.square++; if (at.shop) n.shop++; if (at.home) n.home++; }
    let shops = 0; for (const F of fs.near((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, CFG.BLOCK_M)) if (F.k === 'shoppoi') { const p = F.parts[0][0]; if (p[0] >= a[0] && p[0] < b[0] && p[1] >= a[1] && p[1] < b[1]) shops++; }
    const f = k => n.all ? n[k] / n.all : 0;
    const kind = f('water') >= .08 && f('green') < .4 ? 'waterfront' : f('green') >= .3 ? 'park' : (shops >= 8 || f('shop') >= .2) ? 'shops' : f('home') >= .3 ? 'homes' : 'plain';
    return { kind, water: +f('water').toFixed(3), green: +f('green').toFixed(3), shop: +f('shop').toFixed(3), home: +f('home').toFixed(3), square: n.square > 0, shops };
  }
  const KIND_WORDS = { park: 'a park cat', waterfront: 'a waterfront cat', shops: 'a market cat', homes: 'a garden cat', plain: 'a street cat' };
  const KIND_PLACE = { park: 'the park', waterfront: 'the water', shops: 'the shops', homes: 'the houses', plain: 'the street' };

  /* ================= the sun, and the four slots ================= */
  /* sunrise and sunset (NOAA's simple equations, the same as the small SunCalc formula): ms UTC, or null in polar day or night */
  function sunTimes(now, lat, lon) {
    const J2000 = 2451545, day = Math.floor(now / 864e5 + 2440587.5 - J2000 + .5 - lon / 360) , n = day + .0008;   // days since J2000 at local noon
    const Js = n - lon / 360, M = (357.5291 + .98560028 * Js) % 360, C = 1.9148 * Math.sin(M * RAD) + .02 * Math.sin(2 * M * RAD) + .0003 * Math.sin(3 * M * RAD);
    const L = (M + C + 180 + 102.9372) % 360, Jt = J2000 + Js + .0053 * Math.sin(M * RAD) - .0069 * Math.sin(2 * L * RAD);
    const dec = Math.asin(Math.sin(L * RAD) * Math.sin(23.4397 * RAD)), cosw = (Math.sin(-.833 * RAD) - Math.sin(lat * RAD) * Math.sin(dec)) / (Math.cos(lat * RAD) * Math.cos(dec));
    const noon = (Jt - 2440587.5) * 864e5; if (cosw > 1) return { rise: null, set: null, noon, polar: 'night' }; if (cosw < -1) return { rise: null, set: null, noon, polar: 'day' };
    const w = Math.acos(cosw) / RAD / 360 * 864e5; return { rise: noon - w, set: noon + w, noon, polar: null };
  }
  const pad = x => (x < 10 ? '0' : '') + x;
  function dayKey(now) { const d = new Date(now); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  /* the slot at a place and time. The night after dusk and the small hours before dawn are ONE night (keyed by the evening's date). */
  function slotAt(now, lat, lon) {
    const t = sunTimes(now, lat, lon), MIN = 6e4;
    if (t.polar) return { slot: t.polar, id: dayKey(now) + '/' + t.polar, sunUp: t.polar === 'day', t };
    const dawn0 = t.rise - CFG.DAWN_BEFORE * MIN, dawn1 = t.rise + CFG.DAWN_AFTER * MIN, dusk0 = t.set - CFG.DUSK_BEFORE * MIN, dusk1 = t.set + CFG.DUSK_AFTER * MIN;
    let slot = 'night', key = dayKey(now);
    if (now >= dawn0 && now < dawn1) slot = 'dawn'; else if (now >= dawn1 && now < dusk0) slot = 'day'; else if (now >= dusk0 && now < dusk1) slot = 'dusk';
    else if (now < dawn0 && now < t.noon) key = dayKey(now - 12 * 36e5);
    // a sun this function computed for a "day" whose noon is far from now (high latitudes) still answers honestly by the times above
    return { slot, id: key + '/' + slot, sunUp: now >= t.rise && now < t.set, t, light: slot === 'night' ? 'night' : slot === 'dawn' || slot === 'dusk' ? 'dusk' : 'day' };
  }
  /* ISO week of the local date (Monday first): the gathering moves every week */
  function weekKey(now) { const d = new Date(now); const t = new Date(d.getFullYear(), d.getMonth(), d.getDate()); const dow = (t.getDay() + 6) % 7; t.setDate(t.getDate() - dow + 3);
    const first = new Date(t.getFullYear(), 0, 4), wk = 1 + Math.round(((t - first) / 864e5 - 3 + ((first.getDay() + 6) % 7)) / 7); return t.getFullYear() + '-W' + pad(wk); }

  /* ================= strays on the street ================= */
  const freqOf = p => k => p.freqs[k];
  const POSES = { dawn: ['sit', 'walk', 'loaf', 'sit34'], dusk: ['walk', 'sit', 'sit34', 'loaf'], day: ['loaf', 'sit', 'curl', 'sit34'], night: ['sit', 'curl', 'loaf', 'sit'] };
  /* the cat itself: drawn from the cell's mix, personal to the player (salt), leaning by the kind of place: bold cats on
     shopping streets, shy ones in parks, cuddly ones among the houses, chatty ones by the water */
  const LEAN = { shops: c => S.pheno(c).traits.bold, park: c => -S.pheno(c).traits.bold, homes: c => S.pheno(c).traits.cuddle || 0, waterfront: c => S.pheno(c).traits.chat || 0 };
  function strayCat(key, cell, kind, salt) {
    const p = S.pool(cell), r = u32('SS/street/lean|' + key + '|' + salt), cs = [];
    for (let j = 0; j < 3; j++) cs.push(S.newCat(S.sha256('SS/street/cat|' + key + '|' + (salt || '') + '|' + j), { freqOf: freqOf(p), src: 'stray' }));
    let c = cs[0]; if (LEAN[kind] && r < .7) c = cs.slice().sort((a, b) => LEAN[kind](b) - LEAN[kind](a))[0];
    c.cell = cell; return c;
  }
  function pickSpot(spots, kind, key) {
    if (!spots.length) return null; const pref = kind === 'park' ? ['green', 'path'] : kind === 'waterfront' ? ['path', 'pavement', 'green'] : kind === 'shops' ? ['square', 'pavement'] : ['pavement', 'path', 'green', 'square'];
    const h = S.hash32('SS/street/spot|' + key), good = spots.filter(s => pref.indexOf(s.on) >= 0), from = good.length && (h % 10) < 8 ? good : spots;
    return from[(h >>> 4) % from.length];
  }
  /* does a block hold a stray in this slot? The roll is the same for every player (how many cats a street has), WHO it is depends on the player */
  function blockRoll(block, slotId) { return u32('SS/street/on|' + block + '|' + slotId); }
  /* the stray of one block in one slot, or null. `info` = { spots, kind } from blockSpots and blockKind; forced = a density floor */
  function blockStray(block, slotId, info, salt, forcedSpot, tag) {
    if (!info || !info.spots.length) return null; const slot = slotId.split('/')[1], chance = (CFG.SLOT_CHANCE[slot] || .3) * (CFG.KIND_LEAN[info.kind.kind] || 1), forced = forcedSpot !== undefined && forcedSpot !== null;
    const roll = blockRoll(block, slotId); if (roll >= chance && !forced) return null;
    const key = block + '|' + slotId + (tag ? '|' + tag : ''), spot = forced ? (info.spots[forcedSpot] || info.spots[0]) : pickSpot(info.spots, info.kind.kind, key + '|' + salt), I = blockInfo(block), cat = strayCat(key, I.cell, info.kind.kind, salt);
    const poses = POSES[slot] || POSES.day, pose = poses[S.hash32('SS/street/pose|' + key + salt) % poses.length];
    return { id: cat.id, cat, block, cell: I.cell, slotId, spot: spot.i, lat: spot.lat, lon: spot.lon, on: spot.on, kind: info.kind.kind, pose, forced, h: key };
  }
  /* the density floor: if no stray stands within FLOOR_M of the player, the block that came closest to holding one (among
     blocks with public ground near the player) is made to hold one, on a spot within reach of the floor. Returns
     { block, spot } (block id and spot index: the game remembers them for the slot so the cat never jumps), or null. */
  function floorPick(list, infos, slotId, lat, lon, salt, radius) {
    const R0 = radius || CFG.FLOOR_M; if (list.some(s => dist(lat, lon, s.lat, s.lon) <= R0)) return null;
    let best = null; for (const b in infos) { const inf = infos[b]; if (!inf || !inf.spots.length) continue;
      const near = inf.spots.filter(s => dist(lat, lon, s.lat, s.lon) <= R0 * .85); if (!near.length) continue;
      const r = blockRoll(b, slotId); if (!best || r < best.r) best = { b, r, near }; }
    if (!best) return null; const s = best.near[S.hash32('SS/street/floor|' + best.b + '|' + slotId + '|' + salt) % best.near.length];
    return { block: best.b, spot: s.i };
  }
  /* every stray standing among the known blocks in a slot. memo = { slot, picks: [{ block, spot }] } (kept in the save:
     ids only), updated in place when the floor adds a cat near the player. pos = { lat, lon, r? } or null (r: a smaller floor
     radius, used for the view when nobody walks: the screen itself is never empty). */
  function strayField(infos, slotId, salt, pos, memo) {
    if (memo && memo.slot !== slotId) { memo.slot = slotId; memo.picks = []; }
    const out = [], byBlock = {};
    for (const b in infos) { const s = blockStray(b, slotId, infos[b], salt); if (s) { out.push(s); byBlock[b] = s; } }
    const forced = memo ? memo.picks : [];
    /* a floor cat in a block that already holds one is a second cat there (its own key) */
    const floorCat = f => blockStray(f.block, slotId, infos[f.block], salt, f.spot, 'floor');
    for (const f of forced) if (infos[f.block]) { const s = floorCat(f); if (s) out.push(s); }
    let added = null; if (pos) { const fp = floorPick(out, infos, slotId, pos.lat, pos.lon, salt, pos.r); if (fp) { const s = floorCat(fp); if (s) { out.push(s); added = fp; if (memo) memo.picks.push(fp); } } }
    return { list: out, added };
  }
  /* the first walk: one stray waiting 120 to 250 m away on public ground; always a bold one (it comes on the first day) */
  function firstWalkSpot(infos, lat, lon, salt) {
    const c = []; for (const b in infos) { const inf = infos[b]; if (!inf) continue; for (const s of inf.spots) { const d = dist(lat, lon, s.lat, s.lon); if (d >= CFG.FIRST_MIN_M && d <= CFG.FIRST_MAX_M) c.push({ b, s, d, w: s.on === 'green' || s.on === 'path' ? 2 : 1 }); } }
    if (!c.length) return null; c.sort((p, q) => (p.b < q.b ? -1 : p.b > q.b ? 1 : p.s.i - q.s.i)); const W = c.reduce((a, x) => a + x.w, 0); let x = u32('SS/street/first|' + salt) * W, pick = c[0];
    for (const it of c) { x -= it.w; if (x < 0) { pick = it; break; } } return { block: pick.b, spot: pick.s.i, d: Math.round(pick.d) };
  }
  function firstWalkCat(block, salt) { const I = blockInfo(block), p = S.pool(I.cell);
    for (let j = 0; j < 40; j++) { const c = S.newCat(S.sha256('SS/street/firstcat|' + salt + '|' + j), { freqOf: freqOf(p), src: 'stray' }); if (S.pheno(c).traits.bold >= 3 || j === 39) { c.cell = I.cell; return c; } } }

  /* ================= sun patches ================= */
  /* metres that PATCH_CLEAR_PX make at zoom 16 at this latitude (512 px tiles) */
  function patchClearM(lat) { return CFG.PATCH_CLEAR_PX * 40075016.7 * Math.cos(lat * RAD) / (512 * 65536); }
  /* avoid: points ({ lat, lon }) a patch must keep clear of (the strays standing now); a patch keeps its id and moves on */
  function blockPatches(block, day, info, avoid) {
    if (!info.spots.length) return []; const n = (CFG.PATCHES[info.kind.kind] || 1) + (info.kind.square ? 1 : 0), out = [], used = new Set();
    const pref = info.spots.filter(s => s.on === 'green' || s.on === 'square'), pool = pref.length >= n ? pref : info.spots, cm = avoid && avoid.length ? patchClearM(info.spots[0].lat) : 0;
    for (let i = 0; i < n * 6 && out.length < n; i++) { const h = S.hash32('SS/street/patch|' + block + '|' + day + '|' + i), s = pool[h % pool.length]; if (used.has(s.i)) continue; used.add(s.i);
      if (cm && avoid.some(a => dist(a.lat, a.lon, s.lat, s.lon) < cm)) continue;
      out.push({ id: block + '|' + day + '|' + out.length, block, spot: s.i, lat: s.lat, lon: s.lon, on: s.on, beams: 1 + (h >>> 8) % 3 }); }
    return out;
  }

  /* ================= the first meeting: no look-alike beside the gift (round 5) =================
     When the stray standing nearest the first-walk cat has her coat colour and pattern, a different cat of the same block's
     pool stands there instead (same spot, same block, its own key): the first impression is "every cat is one of a kind". */
  const lookOf = c => { const L = S.layersOf(S.pheno(c)); return L.colour + '|' + L.pattern; };
  function unlikeNearest(list, gift, salt) {
    if (!gift || !gift.cat) return { list, swapped: null }; const g = lookOf(gift.cat); let near = null;
    for (const s of list) { if (s.id === gift.id || s.first || s.met || s.colony) continue; const d = dist(gift.lat, gift.lon, s.lat, s.lon); if (!near || d < near.d) near = { s, d }; }
    if (!near || lookOf(near.s.cat) !== g) return { list, swapped: null };
    const o = near.s; let cat = null; for (let k = 1; k <= 24 && !cat; k++) { const c = strayCat((o.h || o.block + '|' + o.slotId) + '|unlike' + k, o.cell, o.kind, salt || ''); if (lookOf(c) !== g) cat = c; }
    if (!cat) return { list, swapped: null };
    const n2 = Object.assign({}, o, { id: cat.id, cat, unlike: true }); return { list: list.map(x => x === o ? n2 : x), swapped: { from: o.id, to: cat.id } };
  }

  /* ================= the gathering ================= */
  /* an area: 4 rows of blocks, and a band of longitude 4 blocks wide at the area's middle latitude; a block belongs to the
     area its CENTRE falls in. (Round 4: the old rule took block columns 4k..4k+3 in every row, but a row's column numbers
     shift with latitude (blocks are 400 m wide at their own row's middle), so an area was a long slanted strip and its
     gathering could stand 3 km or more from a walker inside it.) */
  function areaBand(ay) { const A = CFG.AREA_BLOCKS, mid = (ay * A + A / 2) * B_LAT; return A * CFG.BLOCK_M / mLon(mid); }
  function areaOf(block) { const I = blockInfo(block), A = CFG.AREA_BLOCKS, ay = Math.floor(I.by / A); return 'a' + ay + '_' + Math.floor((I.lon + 180) / areaBand(ay)); }
  function areaBlocks(area) { const m = /^a(-?\d+)_(\d+)$/.exec(area), A = CFG.AREA_BLOCKS, ay = +m[1], ax = +m[2], wA = areaBand(ay), out = [];
    for (let j = 0; j < A; j++) { const by = ay * A + j, w = CFG.BLOCK_M / mLon((by + .5) * B_LAT), i0 = Math.floor(ax * wA / w) - 1, i1 = Math.ceil((ax + 1) * wA / w) + 1;
      for (let bx = i0; bx <= i1; bx++) { const id = 'b' + by + '_' + bx; if (areaOf(id) === area) out.push(id); } }
    return out; }
  /* the area a player is in: the walker's own spot, else the home cell's centre (never the place the map is dragged to) */
  function areaAt(lat, lon) { return areaOf(blockAt(lat, lon)); }
  /* this week's gathering block of an area: the area's blocks in a weekly hashed order, the first with public ground. A block
     not yet known (tiles not loaded) earlier in the order means "not known yet" (null), never a different answer. */
  function gatheringBlock(area, week, infos) {
    const order = areaBlocks(area).map(b => ({ b, h: S.hash32('SS/street/gather|' + area + '|' + week + '|' + b) })).sort((p, q) => p.h - q.h);
    for (const o of order) { const inf = infos[o.b]; if (inf === undefined) return null; if (inf && inf.spots.some(s => s.on === 'green' || s.on === 'square' || s.on === 'path')) return o.b; }
    return null;
  }
  function gathering(area, week, infos, salt) {
    const b = gatheringBlock(area, week, infos); if (!b) return null; const inf = infos[b], pub = inf.spots.filter(s => s.on === 'green' || s.on === 'square' || s.on === 'path');
    const s = pub[S.hash32('SS/street/gspot|' + area + '|' + week) % pub.length], I = blockInfo(b), n = CFG.COLONY_MIN + S.hash32('SS/street/gn|' + area + '|' + week) % (CFG.COLONY_MAX - CFG.COLONY_MIN + 1), cats = [];
    for (let i = 0; i < n; i++) { const c = strayCat(area + '|' + week + '|colony' + i, I.cell, inf.kind.kind, salt); cats.push(c); }
    /* each colony cat stands on its own public spot of the block: the spots nearest the gathering's, 12 m apart or more
       (every spot is public ground by construction, checked like any stray's) */
    const near = inf.spots.filter(q => q.i !== s.i).map(q => ({ q, d: dist(s.lat, s.lon, q.lat, q.lon) })).sort((a, c) => a.d - c.d), places = [];
    for (const x of near) { if (places.length >= n) break; if (x.d < 12 || places.some(p => dist(p.lat, p.lon, x.q.lat, x.q.lon) < 12)) continue; places.push({ spot: x.q.i, lat: x.q.lat, lon: x.q.lon, d: Math.round(x.d) }); }
    return { area, week, block: b, spot: s.i, lat: s.lat, lon: s.lon, cell: I.cell, kind: inf.kind.kind, cats: cats.slice(0, places.length), places };
  }

  /* ================= words: names, how far, field notes ================= */
  const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  function crossings(fs, x0, y0, x1, y1) {
    let n = 0; const minx = Math.min(x0, x1), maxx = Math.max(x0, x1), miny = Math.min(y0, y1), maxy = Math.max(y0, y1); 
    const pts = [];
    for (const F of fs.all) { if (F.g !== 'L' || (F.k !== 'small' && F.k !== 'big') || F.sv || F.bb[2] < minx || F.bb[0] > maxx || F.bb[3] < miny || F.bb[1] > maxy) continue;
      for (const l of F.parts) for (let i = 1; i < l.length; i++) { const q = segXP([x0, y0], [x1, y1], l[i - 1], l[i]); if (q !== null) pts.push(q); } }
    pts.sort((a, b) => a - b); for (let i = 0; i < pts.length; i++) if (!i || pts[i] - pts[i - 1] > 25) n++;   // a dual carriageway or a fork counts once
    return n;
  }
  /* where along a->b (metres from a) the segment c-d crosses it, or null */
  function segXP(a, b, c, d) { const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1], den = rx * sy - ry * sx; if (!den) return null;
    const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den, u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t * Math.hypot(rx, ry) : null; }
  function segX(a, b, c, d) { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b); }
  /* the nearest named thing to a point, by kinds, within r metres */
  function nearestName(fs, x, y, kinds, r) {
    let best = null; for (const F of fs.near(x, y, r)) { if (kinds.indexOf(F.k) < 0) continue; const nm = F.n; if (F.k === 'green' && !nm) continue;
      const d = F.g === 'A' ? (inArea(x, y, F) ? 0 : lineDist(x, y, F)) : F.g === 'L' ? lineDist(x, y, F) : Math.hypot(F.parts[0][0][0] - x, F.parts[0][0][1] - y);
      if (d <= r && (!best || d < best.d)) best = { n: nm, d, k: F.k }; }
    return best;
  }
  /* "two streets north, by the park" */
  function farWords(fs, from, to) {
    const d = dist(from.lat, from.lon, to.lat, to.lon), a = fs.xy(from.lon, from.lat), b = fs.xy(to.lon, to.lat);
    const dir = DIRS[Math.round(bearing(from.lat, from.lon, to.lat, to.lon) / 45) % 8], n = crossings(fs, a[0], a[1], b[0], b[1]);
    let where = d < 35 ? 'right here' : n === 0 ? (d < 120 ? 'just ' + dir + ' of you' : 'a short walk ' + dir) : (NUM[Math.min(10, n)] || n) + (n === 1 ? ' street ' : ' streets ') + dir;
    const at = fs.at(b[0], b[1]).in, park = nearestName(fs, b[0], b[1], ['green', 'pname'], 60), water = [...fs.near(b[0], b[1], 50)].some(F => F.k === 'water' && (inArea(b[0], b[1], F) || lineDist(b[0], b[1], F) < 50));
    let by = '';
    if (at.green || at.square) by = park && park.n ? 'in ' + park.n : at.square ? 'in the square' : 'in the park';
    else if (park && park.n) by = 'by ' + park.n; else if (water) by = 'by the water';
    else { const st = nearestName(fs, b[0], b[1], ['sname'], 40); if (st) by = 'on ' + st.n; }
    return { metres: Math.round(d), streets: n, dir, words: where + (by ? ', ' + by : '') };
  }
  /* the name of a place from the map data: the nearest neighbourhood-sized place name */
  function placeName(fs, lat, lon) { const p = fs.xy(lon, lat); let best = null;
    for (const F of fs.all) if (F.k === 'place') { const q = F.parts[0][0], d = Math.hypot(q[0] - p[0], q[1] - p[1]) * (1 + .15 * (F.r || 0)); if (!best || d < best.d) best = { n: F.n, d }; }
    return best ? best.n : null; }
  /* labels for the overlay: the neighbourhood, the bigger parks, a few main streets (only names the map data carries) */
  function labels(fs, bbox, max) {
    max = max || { place: 2, park: 3, street: 3 }; const [w, s, e, n] = bbox, inB = (lon, lat) => lon >= w && lon <= e && lat >= s && lat <= n, out = [], used = new Set();
    const pl = fs.all.filter(F => F.k === 'place').map(F => ({ F, ll: fs.ll(F.parts[0][0][0], F.parts[0][0][1]) })).filter(x => inB(x.ll[0], x.ll[1])).sort((a, b) => (a.F.r - b.F.r) || a.F.n.localeCompare(b.F.n));
    for (const x of pl) { if (out.filter(o => o.kind === 'place').length >= max.place || used.has(x.F.n)) continue; used.add(x.F.n); out.push({ kind: 'place', n: x.F.n, lon: x.ll[0], lat: x.ll[1] }); }
    const pk = fs.all.filter(F => F.k === 'pname').map(F => ({ F, ll: fs.ll(F.parts[0][0][0], F.parts[0][0][1]) })).filter(x => inB(x.ll[0], x.ll[1])).sort((a, b) => (a.F.r - b.F.r) || a.F.n.localeCompare(b.F.n));
    for (const x of pk) { if (out.filter(o => o.kind === 'park').length >= max.park || used.has(x.F.n)) continue; used.add(x.F.n); out.push({ kind: 'park', n: x.F.n, lon: x.ll[0], lat: x.ll[1] }); }
    const by = new Map(); for (const F of fs.all) if (F.k === 'sname') for (const l of F.parts) for (let i = 1; i < l.length; i++) { const m = [(l[i - 1][0] + l[i][0]) / 2, (l[i - 1][1] + l[i][1]) / 2], ll = fs.ll(m[0], m[1]); if (!inB(ll[0], ll[1])) continue;
      const L = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]), cur = by.get(F.n); if (!cur || L > cur.L || (L === cur.L && F.r < cur.r)) by.set(F.n, { n: F.n, r: F.r, L, lon: ll[0], lat: ll[1], ang: Math.atan2(l[i][1] - l[i - 1][1], l[i][0] - l[i - 1][0]) }); }
    [...by.values()].filter(x => x.L > 40).sort((a, b) => (a.r - b.r) || (b.L - a.L)).slice(0, max.street).forEach(x => out.push({ kind: 'street', n: x.n, lon: x.lon, lat: x.lat, ang: x.ang }));
    return out;
  }
  /* genes the place has that the house does not: alleles at a real locus common enough here (1 in 100 or more) that no
     cat of yours carries. Words for each, and how many local strays carry it. */
  const GENE_WORDS = { 'B/b': 'chocolate', 'B/bl': 'cinnamon', 'D/d': 'soft grey or cream colours', 'A/a': 'solid colour (no tabby)', 'T/mc': 'classic swirls', 'Sp/Sp': 'spots', 'Ti/Ti': 'ticked coat',
    'I/I': 'silver', 'O/O': 'ginger', 'K/W': 'all white', 'K/Ws': 'white patches', 'K/wg': 'white gloves', 'C/cb': 'Burmese shading', 'C/cs': 'Siamese points', 'L/l': 'long hair', 'Cu/Cu': 'curled ears',
    'Jb/Jb': 'short kinked tail', 'Pd/Pd': 'extra toes', 'Am/e': 'amber', 'Db/Db': 'blue eyes', 'Sk/sa': 'salt and pepper', 'Cr/r': 'Cornish curl', 'Dr/re': 'Devon curl' };
  function genesMissing(p, cats) {
    const out = []; for (const key in GENE_WORDS) { const [k, al] = key.split('/'), l = S.LOCI[S.LI[k]], ai = l.al.indexOf(al), f = p.freqs[k][ai]; if (!(f >= .01)) continue;
      if ((cats || []).some(c => S.alleles(c.g, k).indexOf(ai) >= 0)) continue;
      const carry = k === 'O' ? f : 1 - (1 - f) * (1 - f); out.push({ gene: GENE_WORDS[key], locus: k, freq: +f.toFixed(4), carriers: +carry.toFixed(3), words: S.oneIn(carry).replace(' strays here', ' strays here carry it').replace('most strays here', 'most strays here carry it') }); }
    return out.sort((a, b) => b.freq - a.freq);
  }
  const EYES = /^(hazel|gold|green|copper|blue|aqua|odd eyes|amber eyes|yellow)$/, PATTERNS = /tabby$|^solid$|^ticked/;
  const lookWord = l => EYES.test(l) ? l + ' eyes' : PATTERNS.test(l) ? null : /^(point|mink|sepia)$/.test(l) ? l + ' colouring' : /hair$|curl|tail|toes|ears/.test(l) ? l : l + ' coats';
  const oneCatIn = sh => sh >= .5 ? 'most cats here' : 'about 1 cat in ' + (1 / sh < 10 ? Math.round(1 / sh) : Math.round(1 / sh / 5) * 5) + ' here';
  /* sources as plain names and years ("Sources: Todd 1977; Searle 1949."): the engine's citation text is left as it is */
  function plainSources(text) { const out = []; String(text || '').replace(/([A-Z][A-Za-z]+(?: and [A-Z][A-Za-z]+)?),? (1[89]\d\d|20\d\d)/g, (m, a, y) => { const k = a + ' ' + y; if (out.indexOf(k) < 0) out.push(k); return m; });
    if (/Xu 2016|Lyons 2016/.test(text) && !out.length) out.push('Xu 2016');
    return out.length ? (out.length === 1 ? 'Source: ' : 'Sources: ') + out.join('; ') + '.' : ''; }
  /* field notes in sentences a tired person can read; the citations go in a small credit line of their own */
  function fieldNotes(cell, opts) {
    opts = opts || {}; const p = S.pool(cell), D = S.describe(p), I = S.cellInfo(cell), K = p.knownFor;
    const common = D.common.map(x => lookWord(x.look)).filter(Boolean).slice(0, 3), rare = D.rare.map(x => lookWord(x.look) || x.look).slice(0, 3);
    const pat = D.commonestPattern.look, mostly = pat === 'solid' ? 'Mostly one colour, no stripes.' : 'Mostly ' + pat.replace(/y$/, 'ie') + 's.', rmax = D.rare.slice(0, 3).reduce((a, x) => Math.max(a, x.share), 0), rN = rmax ? (function (n) { return n < 100 ? Math.round(n / 5) * 5 : n < 1000 ? Math.round(n / 50) * 50 : Math.round(n / 500) * 500; })(1 / rmax) : 0;
    const like = mostly + (common.length ? ' Common here: ' + common.join(', ') + '.' : '') + (rare.length ? ' Rare: ' + rare.join(', ') + ' (each 1 cat in ' + rN.toLocaleString('en-GB') + ' or fewer).' : '');
    let known = null, knownCredit = null;
    if (K) { const n = oneCatIn(K.share);
      known = K.kind === 'nearby' ? K.anchor + ' is known for ' + K.words + '; ' + n + '.' : K.kind === 'local' ? 'Known here for ' + K.words + '; ' + n + '.' : 'This place is known for ' + K.words + '; ' + n + '.';
      knownCredit = K.kind === 'local' ? 'A local quirk of this game, estimated.' : plainSources(K.source) + (K.numbers === 'surveyed' && K.kind !== 'surveyed' ? ' The number here is blended from that survey.' : K.kind === 'surveyed' ? '' : ' The number here is estimated.'); }
    const A0 = p.anchor, source = p.source === 'surveyed' && A0 ? 'Surveyed in ' + A0.name + (A0.n ? ' (' + A0.n + ' cats)' : '') + '. ' + plainSources(A0.source)
      : A0 ? 'Estimated for ' + A0.name + '. ' + plainSources(A0.source) : p.remote > .6 ? D.sourceText : 'Estimated from the nearest surveys: ' + p.nearest.map(x => x.name.replace(/ \((.*)\)$/, ' ($1)') + ', ' + x.km + ' km away').join('; ') + '.';
    return { cell, name: opts.name || 'a place ' + Math.round(I.heightKm * 10) / 10 + ' km across', surveyed: p.source === 'surveyed', source, like, common, rare,
      knownFor: K ? K.words : null, known, knownCredit, knownLayer: K ? K.layer : null, missing: genesMissing(p, opts.cats || []).slice(0, 5), pattern: pat };
  }
  /* one cat of the place showing what it is known for (for the notebook page): personal, from the cell's pool */
  function knownCat(cell, salt) { const p = S.pool(cell), K = p.knownFor && S.KNOWN.find(k => k.words === p.knownFor.words);
    for (let i = 0; i < 80; i++) { const c = S.newCat(S.sha256('SS/street/known|' + cell + '|' + (salt || '') + '|' + i), { freqOf: freqOf(p), src: 'stray' }); if (!K || K.re.test(S.layersOf(S.pheno(c))[K.layer] || '') || i === 79) return c; } }
  /* reach, accuracy and speed */
  function reachM(accuracy, ECON) { const base = ECON.STREET_REACH_M, max = ECON.STREET_REACH_MAX_M, ok = ECON.ACCURACY_OK_M; if (!(accuracy > ok)) return base; return Math.min(max, base + (accuracy - ok)); }
  /* speed in km/h over the fixes of the last `win` ms (fixes in memory only: { t, lat, lon, speed? }) */
  function speedKmh(fixes, win) {
    win = win || 15000; if (!fixes || fixes.length < 2) return 0; const last = fixes[fixes.length - 1], rep = last.speed > 0 ? last.speed * 3.6 : 0; let first = null;
    for (let i = fixes.length - 2; i >= 0; i--) { if (last.t - fixes[i].t <= win) first = fixes[i]; else break; } if (!first) first = fixes[fixes.length - 2];
    const dt = (last.t - first.t) / 1000; if (dt < 2) return rep; return Math.max(rep, dist(first.lat, first.lon, last.lat, last.lon) / dt * 3.6); }

  return { CFG, normFeature, partsOf, FeatureSet, inArea, blockAt, blockInfo, blocksAround, blockSpots, blockKind, KIND_WORDS, KIND_PLACE, dist, bearing, sunTimes, slotAt, dayKey, weekKey,
    strayCat, blockRoll, blockStray, floorPick, strayField, firstWalkSpot, firstWalkCat, blockPatches, patchClearM, unlikeNearest, lookOf, areaOf, areaBlocks, areaAt, gatheringBlock, gathering, farWords, placeName, labels, genesMissing, fieldNotes, knownCat, plainSources, reachM, speedKmh, GENE_WORDS };
});
