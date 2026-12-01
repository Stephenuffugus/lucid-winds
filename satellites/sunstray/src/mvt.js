/* SUNSTRAY: a small Mapbox Vector Tile decoder (protobuf read by hand: layers, features, tags, geometry). The page decodes
   each zoom-14 tile it is given (the bytes MapLibre also draws) so the street rules see exactly the same features in the
   page as tools/make-fixture.js recorded for the tests. Returns features with [lon, lat] coordinates.
   Node: require('./mvt.js'); page: window.SunMVT. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(); else root.SunMVT = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var TD = typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-8') : null;
  function str(u8) { return TD ? TD.decode(u8) : Buffer.from(u8).toString('utf8'); }
  function Reader(buf) { this.b = buf; this.p = 0; this.dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength); }
  Reader.prototype.varint = function () { var r = 0, s = 0, b; do { b = this.b[this.p++]; r += (b & 0x7f) * Math.pow(2, s); s += 7; } while (b & 0x80); return r; };
  Reader.prototype.svarint = function () { var v = this.varint(); return v % 2 ? -(v + 1) / 2 : v / 2; };
  Reader.prototype.bytes = function () { var n = this.varint(), s = this.b.subarray(this.p, this.p + n); this.p += n; return s; };
  Reader.prototype.skip = function (wt) { if (wt === 0) this.varint(); else if (wt === 2) this.p += this.varint(); else if (wt === 1) this.p += 8; else if (wt === 5) this.p += 4; else throw new Error('wire ' + wt); };
  function fields(buf, fn) { var r = new Reader(buf); while (r.p < buf.length) { var tag = r.varint(); fn(Math.floor(tag / 8), tag & 7, r); } }
  function value(buf) { var v = null; fields(buf, function (f, wt, r) { if (f === 1) v = str(r.bytes()); else if (f === 2) { v = r.dv.getFloat32(r.p, true); r.p += 4; } else if (f === 3) { v = r.dv.getFloat64(r.p, true); r.p += 8; } else if (f === 4 || f === 5) v = r.varint(); else if (f === 6) v = r.svarint(); else if (f === 7) v = !!r.varint(); else r.skip(wt); }); return v; }
  function packed(buf) { var r = new Reader(buf), o = []; while (r.p < buf.length) o.push(r.varint()); return o; }
  function zz(v) { return v % 2 ? -(v + 1) / 2 : v / 2; }
  function geom(cmds) { var parts = [], x = 0, y = 0, cur = null, i = 0;
    while (i < cmds.length) { var c = cmds[i++], id = c & 7, n = c >> 3;
      if (id === 7) { if (cur && cur.length) cur.push(cur[0].slice()); continue; }
      for (var k = 0; k < n; k++) { x += zz(cmds[i]); y += zz(cmds[i + 1]); i += 2; if (id === 1) { cur = [[x, y]]; parts.push(cur); } else cur.push([x, y]); } }
    return parts; }
  /* layers: optional list of layer names to keep (saves time on the phone) */
  function decode(buf, z, tx, ty, layers) {
    var out = [], n = Math.pow(2, z);
    function toLL(px, py, ext) { var X = (tx + px / ext) / n, Y = (ty + py / ext) / n; return [X * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * Y))) * 180 / Math.PI]; }
    fields(buf, function (f, wt, r) { if (f !== 3) return r.skip(wt); var lb = r.bytes(), name = '', ext = 4096, keys = [], vals = [], feats = [];
      fields(lb, function (f2, wt2, r2) { if (f2 === 1) name = str(r2.bytes()); else if (f2 === 3) keys.push(str(r2.bytes())); else if (f2 === 4) vals.push(value(r2.bytes())); else if (f2 === 5) ext = r2.varint(); else if (f2 === 2) feats.push(r2.bytes()); else r2.skip(wt2); });
      if (layers && layers.indexOf(name) < 0) return;
      feats.forEach(function (fb) { var type = 0, tags = [], g = [];
        fields(fb, function (f3, wt3, r3) { if (f3 === 2) tags = packed(r3.bytes()); else if (f3 === 3) type = r3.varint(); else if (f3 === 4) g = packed(r3.bytes()); else r3.skip(wt3); });
        var props = {}; for (var i = 0; i < tags.length; i += 2) props[keys[tags[i]]] = vals[tags[i + 1]];
        var parts = geom(g).map(function (pt) { return pt.map(function (q) { return toLL(q[0], q[1], ext); }); });
        out.push({ layer: name, props: props, type: type === 1 ? 'Point' : type === 2 ? 'LineString' : 'Polygon', parts: parts }); }); });
    return out; }
  function tileOf(lat, lon, z) { var n = Math.pow(2, z), x = Math.floor((lon + 180) / 360 * n), r = lat * Math.PI / 180, y = Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n); return [x, y]; }
  function tileBounds(z, x, y) { var n = Math.pow(2, z), lon = function (X) { return X / n * 360 - 180; }, lat = function (Y) { return Math.atan(Math.sinh(Math.PI * (1 - 2 * Y / n))) * 180 / Math.PI; }; return [lon(x), lat(y + 1), lon(x + 1), lat(y)]; }
  var LAYERS = ['water', 'building', 'park', 'landcover', 'landuse', 'transportation', 'transportation_name', 'place', 'poi', 'water_name'];
  return { decode: decode, tileOf: tileOf, tileBounds: tileBounds, LAYERS: LAYERS };
});
