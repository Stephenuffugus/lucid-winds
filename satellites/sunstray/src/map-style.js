/* SUNSTRAY: THE PICTURE-BOOK MAP STYLE. Our own style for MapLibre GL on the OpenMapTiles schema: paper land, sage parks,
   sky-blue paper water with an ink edge, ink roads in two weights, hatched buildings. No glyphs, no sprite, no text layers:
   every pattern is drawn here on a canvas and handed to the map with addImage, so the map asks no server for anything but
   tiles. Tiles come through the custom 'sst' protocol (src/map-tiles.js), which never asks above zoom 14.
   Page: window.SunMapStyle = { style(opts), images(dpr), PAL }. */
(function (W) {
  'use strict';
  var PAL = {
    paper: '#f3e8cf', paperDeep: '#ecdfc0', home: '#f1e3c6', shop: '#f0d7c0', grey: '#e4ddcc', closed: '#e6dcc6',
    sage: '#c9d6ac', sageDeep: '#b3c690', wood: '#b8c99a', sageInk: '#7f9563',
    water: '#bcd5e0', waterInk: '#5d7f93', waterHi: '#d8e7ec',
    ink: '#3a2a20', inkSoft: '#6b5544', road: '#fbf4e2', rail: '#6b5544', build: '#e6d8b8'
  };
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rng(s) { s = s >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function toImage(c) { var g = c.getContext('2d'); return { width: c.width, height: c.height, data: new Uint8Array(g.getImageData(0, 0, c.width, c.height).data.buffer) }; }
  /* diagonal pencil hatching on warm card, for buildings */
  function hatch(D) {
    var s = 12 * D, c = canvas(s, s), g = c.getContext('2d'), r = rng(7);
    g.fillStyle = PAL.build; g.fillRect(0, 0, s, s);
    g.strokeStyle = 'rgba(90,66,48,.32)'; g.lineWidth = .8 * D;
    for (var i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * s - 1, s + 1); g.lineTo(i * s + s + 1, -1); g.stroke(); }
    for (var k = 0; k < 10; k++) { g.fillStyle = 'rgba(255,248,230,' + (.1 + r() * .15) + ')'; g.fillRect(r() * s, r() * s, D, D); }
    return toImage(c);
  }
  /* tiny tree loops on parks and woods, like the notebook's */
  function trees(D, dense) {
    var s = (dense ? 40 : 56) * D, c = canvas(s, s), g = c.getContext('2d'), r = rng(dense ? 11 : 5);
    g.strokeStyle = 'rgba(95,120,70,.55)'; g.lineWidth = .9 * D;
    var n = dense ? 4 : 3; for (var i = 0; i < n; i++) { var x = (i + .3 + r() * .4) / n * s, y = (.2 + r() * .6) * s, rr = (2.3 + r()) * D;
      g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(x, y + rr); g.lineTo(x, y + rr + 2.5 * D); g.stroke(); }
    return toImage(c);
  }
  /* ink ripples for water */
  function ripples(D) {
    var s = 48 * D, c = canvas(s, s), g = c.getContext('2d');
    g.strokeStyle = 'rgba(80,115,135,.35)'; g.lineWidth = .8 * D;
    [[8, 12], [30, 30], [14, 40]].forEach(function (p) { g.beginPath(); var x = p[0] * D, y = p[1] * D; g.moveTo(x, y); g.quadraticCurveTo(x + 3 * D, y - 2.2 * D, x + 6 * D, y); g.quadraticCurveTo(x + 9 * D, y + 2.2 * D, x + 12 * D, y); g.stroke(); });
    return toImage(c);
  }
  function images(dpr) { var D = Math.min(2, Math.max(1, Math.round(dpr || 1))); return { hatch: hatch(D), trees: trees(D, false), woods: trees(D, true), ripples: ripples(D), D: D }; }
  var MAJOR = ['motorway', 'trunk', 'primary', 'secondary'], MINOR = ['tertiary', 'minor', 'service', 'raceway', 'busway'], PATHS = ['path', 'track', 'pedestrian'];
  function zw(a, b, c) { return ['interpolate', ['exponential', 1.6], ['zoom'], 12, a, 15, b, 18, c]; }
  /* opts.tiles: the tile url template (sst://...) */
  function style(opts) {
    opts = opts || {};
    var cls = function (list) { return ['in', ['get', 'class'], ['literal', list]]; };
    return {
      version: 8, name: 'sunstray-paper',
      sources: { omt: { type: 'vector', tiles: [opts.tiles || 'sst://t/{z}/{x}/{y}'], minzoom: 0, maxzoom: 14 } },
      layers: [
        { id: 'paper', type: 'background', paint: { 'background-color': PAL.paper } },
        { id: 'landuse-home', type: 'fill', source: 'omt', 'source-layer': 'landuse', filter: cls(['residential', 'suburb', 'neighbourhood', 'quarter']), paint: { 'fill-color': PAL.home, 'fill-opacity': .7 } },
        { id: 'landuse-shop', type: 'fill', source: 'omt', 'source-layer': 'landuse', filter: cls(['commercial', 'retail']), paint: { 'fill-color': PAL.shop, 'fill-opacity': .6 } },
        { id: 'landuse-closed', type: 'fill', source: 'omt', 'source-layer': 'landuse', filter: cls(['industrial', 'railway', 'garages', 'military', 'school', 'university', 'college', 'hospital', 'cemetery', 'quarry']), paint: { 'fill-color': PAL.closed, 'fill-opacity': .8 } },
        { id: 'grass', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: cls(['grass', 'farmland', 'wetland']), paint: { 'fill-color': PAL.sage, 'fill-opacity': .75 } },
        { id: 'wood', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: cls(['wood']), paint: { 'fill-color': PAL.wood, 'fill-opacity': .85 } },
        { id: 'wood-trees', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: cls(['wood']), minzoom: 13, paint: { 'fill-pattern': 'woods', 'fill-opacity': .9 } },
        { id: 'park', type: 'fill', source: 'omt', 'source-layer': 'park', paint: { 'fill-color': PAL.sage, 'fill-opacity': .85 } },
        { id: 'landuse-green', type: 'fill', source: 'omt', 'source-layer': 'landuse', filter: cls(['park', 'playground', 'pitch', 'garden', 'recreation_ground', 'village_green', 'allotments', 'zoo']), paint: { 'fill-color': PAL.sage, 'fill-opacity': .7 } },
        { id: 'park-trees', type: 'fill', source: 'omt', 'source-layer': 'park', minzoom: 14, paint: { 'fill-pattern': 'trees', 'fill-opacity': .8 } },
        { id: 'park-edge', type: 'line', source: 'omt', 'source-layer': 'park', paint: { 'line-color': PAL.sageInk, 'line-width': 1, 'line-opacity': .55, 'line-blur': .4 } },
        { id: 'water', type: 'fill', source: 'omt', 'source-layer': 'water', paint: { 'fill-color': PAL.water } },
        { id: 'water-ripples', type: 'fill', source: 'omt', 'source-layer': 'water', minzoom: 13, paint: { 'fill-pattern': 'ripples', 'fill-opacity': .9 } },
        { id: 'water-hi', type: 'line', source: 'omt', 'source-layer': 'water', paint: { 'line-color': PAL.waterHi, 'line-width': 3, 'line-offset': 2.5, 'line-opacity': .8 } },
        { id: 'water-edge', type: 'line', source: 'omt', 'source-layer': 'water', paint: { 'line-color': PAL.waterInk, 'line-width': 1.1, 'line-opacity': .85, 'line-blur': .3 } },
        { id: 'waterway', type: 'line', source: 'omt', 'source-layer': 'waterway', paint: { 'line-color': PAL.waterInk, 'line-width': zw(.6, 1.2, 3), 'line-opacity': .7 } },
        { id: 'buildings', type: 'fill', source: 'omt', 'source-layer': 'building', minzoom: 14, paint: { 'fill-pattern': 'hatch', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14, .5, 15.5, .9] } },
        { id: 'buildings-ink', type: 'line', source: 'omt', 'source-layer': 'building', minzoom: 15, paint: { 'line-color': PAL.inkSoft, 'line-width': .6, 'line-opacity': .45 } },
        { id: 'paths', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: ['all', cls(PATHS), ['!=', ['get', 'brunnel'], 'tunnel']], minzoom: 14,
          paint: { 'line-color': PAL.inkSoft, 'line-width': zw(.5, .8, 1.6), 'line-dasharray': [3, 2.5], 'line-opacity': .8 } },
        { id: 'rail', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: ['all', cls(['rail', 'transit']), ['!=', ['get', 'brunnel'], 'tunnel']],
          paint: { 'line-color': PAL.rail, 'line-width': zw(.6, 1, 2), 'line-dasharray': [1, 1.2], 'line-opacity': .65 } },
        { id: 'minor-ink', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: ['all', cls(MINOR), ['!=', ['get', 'brunnel'], 'tunnel']], layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': PAL.ink, 'line-width': zw(.4, 1.1, 2.6), 'line-opacity': .78, 'line-blur': .25 } },
        { id: 'major-ink', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: ['all', cls(MAJOR), ['!=', ['get', 'brunnel'], 'tunnel']], layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': PAL.ink, 'line-width': zw(1.4, 5.5, 16), 'line-opacity': .85, 'line-blur': .3 } },
        { id: 'major-paper', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: ['all', cls(MAJOR), ['!=', ['get', 'brunnel'], 'tunnel']], layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': PAL.road, 'line-width': zw(.4, 3.6, 13) } }
      ]
    };
  }
  W.SunMapStyle = { style: style, images: images, PAL: PAL };
})(window);
