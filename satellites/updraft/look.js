/* UPDRAFT, the painted look. Everything the eye sees in the field, drawn with one small WebGL batcher.
   It decides nothing: it reads the flight and the wind, and never writes to either. index.html still holds the
   plain canvas drawing, and uses it when a phone has no WebGL or the pictures do not arrive.
   Pictures: assets/look/bits.webp (one sheet) and one land-<season>.webp at a time. Recipe: the LOOK notes. */
var LOOK = (function () {
  'use strict';
  var L = { on: false, ready: false, t: 0, climb: 0, dpr: 2.5, q: 0, season: 'summer', demo: null };
  var BASE = 'assets/look/', V = '?v=1', PI2 = Math.PI * 2;
  var A = /*ATLAS*/{"w":2048,"h":1344,"s":{"tree_autumn":[2,2,431,443],"tree_spring":[437,2,429,441],"tree_summer":[870,2,429,437],"tree_winter":[1303,2,432,406],"bank":[2,449,1000,250],"balloon0":[1006,449,152,213],"balloon1":[1162,449,152,213],"cloud0":[1318,449,447,212],"reel0":[1769,449,200,200],"reel1":[2,703,200,200],"reel2":[206,703,200,200],"reel3":[410,703,200,200],"reel4":[614,703,200,200],"reel5":[818,703,200,200],"reel6":[1022,703,200,200],"reel7":[1226,703,200,200],"cloud1":[1430,703,385,183],"robin0":[1819,703,140,176],"robin1":[2,907,143,176],"cloud4":[149,907,500,162],"moon":[653,907,160,160],"cloud2":[817,907,329,136],"glow":[1150,907,128,128],"basket":[1282,907,224,123],"tuftF_autumn":[1510,907,120,110],"tuftF_spring":[1634,907,120,110],"tuftF_summer":[1758,907,120,110],"tuftF_winter":[1882,907,120,110],"puff":[2,1087,110,100],"cloud3":[116,1087,251,99],"bird0":[371,1087,120,96],"bird1":[495,1087,120,96],"bird2":[619,1087,120,96],"tuftA_autumn":[743,1087,120,96],"tuftA_spring":[867,1087,120,96],"tuftA_summer":[991,1087,120,96],"tuftA_winter":[1115,1087,120,96],"tuftB_autumn":[1239,1087,120,96],"tuftB_spring":[1363,1087,120,96],"tuftB_summer":[1487,1087,120,96],"tuftB_winter":[1611,1087,120,96],"wisp0":[2,1191,510,93],"hat":[516,1191,156,85],"bow":[676,1191,96,64],"seed":[776,1191,48,64],"wisp1":[828,1191,413,58],"shadow":[1245,1191,128,48],"leaf":[1377,1191,36,44],"leafG":[1417,1191,36,44],"streak":[1457,1191,16,40],"petal":[1477,1191,36,36],"band":[1517,1191,8,32],"star":[1529,1191,32,32],"flake":[1565,1191,28,28],"white":[1597,1191,8,8]}}/*END*/;
  var cv, gl, prog, skyProg, vbo, ibo, two = false, MAX = 4000, F, U, n = 0, curTex = null, S = {}, SU = {};
  var bits = null, lands = {}, cloth = null, clothId = '', brush = null, white;
  var SEASONS = ['summer', 'autumn', 'winter', 'spring'];
  var clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; }, lerp = function (a, b, t) { return a + (b - a) * t; };
  var sm = function (a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  var rnd = function (i) { var x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

  /* ---------------------------------------------------------------- the light, by the hour */
  /* top, mid, low, horizon | land light | cloud light | sun colour | glow strength */
  var N0 = [[8, 13, 42], [19, 34, 88], [42, 64, 128], [82, 104, 168], [.34, .43, .74], [.36, .43, .72], [200, 214, 255], .35];
  var HOURS = [[0].concat(N0), [4.6].concat(N0),
    [5.7, [66, 88, 170], [170, 140, 196], [246, 170, 146], [255, 222, 170], [1.0, .84, .88], [1.08, .86, .86], [255, 190, 110], 1],
    [7.6, [58, 128, 206], [130, 190, 232], [214, 232, 234], [255, 240, 208], [1.05, .98, .9], [1.02, .97, .93], [255, 236, 180], .8],
    [10, [34, 110, 200], [92, 172, 232], [172, 220, 243], [240, 246, 232], [1, 1, 1], [1, 1, 1], [255, 246, 214], .55],
    [15, [34, 110, 200], [92, 172, 232], [172, 220, 243], [240, 246, 232], [1, 1, 1], [1, 1, 1], [255, 246, 214], .55],
    [17, [58, 120, 192], [146, 190, 214], [248, 218, 160], [255, 206, 124], [1.12, .95, .74], [1.1, .94, .78], [255, 214, 130], 1],
    [18.6, [44, 50, 116], [130, 84, 154], [236, 122, 110], [255, 186, 104], [.88, .64, .68], [1.05, .66, .64], [255, 150, 84], 1.1],
    [19.8, [18, 25, 74], [54, 56, 124], [142, 92, 150], [224, 144, 134], [.52, .48, .72], [.66, .5, .68], [255, 150, 110], .6],
    [21].concat(N0), [24.01].concat(N0)];
  var sky = {};
  function light(h) {
    var i, a, b, t, k, c; h = ((h % 24) + 24) % 24;
    for (i = 0; i < HOURS.length - 2 && HOURS[i + 1][0] <= h; i++);
    a = HOURS[i]; b = HOURS[i + 1]; t = sm(a[0], b[0], h);
    var nm = ['top', 'mid', 'low', 'hor', 'gr', 'cl', 'sun'];
    for (k = 0; k < 7; k++) { sky[nm[k]] = []; for (c = 0; c < 3; c++) sky[nm[k]][c] = lerp(a[k + 1][c], b[k + 1][c], t); }
    sky.glow = lerp(a[8], b[8], t); sky.night = clamp(1 - (sky.gr[1] - .43) / .4, 0, 1);
    sky.kt = [lerp(sky.gr[0], 1, .5), lerp(sky.gr[1], 1, .5), lerp(sky.gr[2], 1, .5)]; sky.h = h;
  }

  /* ---------------------------------------------------------------- WebGL, one batch */
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function pr(v, f, at) { var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); at.forEach(function (a, i) { gl.bindAttribLocation(p, i, a); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link'); return p; }
  function setup() {
    prog = pr('attribute vec2 p;attribute vec2 q;attribute vec4 m;attribute vec4 d;uniform vec2 r;varying vec2 u;varying vec4 vm;varying vec4 vd;void main(){u=q;vm=m;vd=d;gl_Position=vec4(p.x*r.x-1.,1.-p.y*r.y,0.,1.);}',
      'precision mediump float;uniform sampler2D s;varying vec2 u;varying vec4 vm;varying vec4 vd;void main(){vec4 c=texture2D(s,u);vec3 o=c.rgb*vm.rgb*2.+vd.rgb*c.a;gl_FragColor=vec4(o*vm.a,c.a*vm.a*(1.-vd.a));}', ['p', 'q', 'm', 'd']);
    S.r = gl.getUniformLocation(prog, 'r'); S.s = gl.getUniformLocation(prog, 's');
    skyProg = pr('attribute vec2 p;varying vec2 u;void main(){u=p;gl_Position=vec4(p*2.-1.,0.,1.);}',
      'precision highp float;varying vec2 u;uniform sampler2D s;uniform vec3 a,b,c,d,sc;uniform vec4 k;uniform vec4 sp;void main(){float y=(1.-u.y);float h=max(0.,(k.x-y)/k.x)*k.z+k.y;' +
      'vec2 bp=vec2(u.x*k.w,y);float n=texture2D(s,bp*vec2(.55,1.3)+vec2(k.y*.1,-k.y)).r-.5;float n2=texture2D(s,bp*vec2(1.7,3.1)+.37).r-.5;h+=n*.10+n2*.03;' +
      'vec3 o=mix(d,c,smoothstep(0.,.2,h));o=mix(o,b,smoothstep(.12,.52,h));o=mix(o,a,smoothstep(.42,1.25,h));' +
      'vec2 e=(vec2(u.x*k.w,y)-sp.xy);float r=length(e*vec2(1.,1.12));o+=sc*sp.z*(.55*exp(-r*5.)+.22*exp(-r*1.9))*(1.-o*.55);o+=(n2*.022);gl_FragColor=vec4(o,1.);}', ['p']);
    ['a', 'b', 'c', 'd', 'sc', 'k', 'sp', 's'].forEach(function (x) { SU[x] = gl.getUniformLocation(skyProg, x); });
    var ab = new ArrayBuffer(MAX * 4 * 24), ix = new Uint16Array(MAX * 6), i; F = new Float32Array(ab); U = new Uint32Array(ab);
    for (i = 0; i < MAX; i++) { ix[i * 6] = i * 4; ix[i * 6 + 1] = i * 4 + 1; ix[i * 6 + 2] = i * 4 + 2; ix[i * 6 + 3] = i * 4; ix[i * 6 + 4] = i * 4 + 2; ix[i * 6 + 5] = i * 4 + 3; }
    vbo = gl.createBuffer(); ibo = gl.createBuffer(); S.tri = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, S.tri); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, F.byteLength, gl.DYNAMIC_DRAW);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
    /* the brush marks in the sky: soft strokes on a tile that repeats */
    var c = document.createElement('canvas'), g, k; c.width = c.height = 256; g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
    for (i = 0; i < 260; i++) { var x = rnd(i) * 256, y = rnd(i + 300) * 256, w = 24 + rnd(i + 600) * 60, hh = 3 + rnd(i + 900) * 12, v = rnd(i + 1200) < .5 ? 255 : 0; for (k = 0; k < 9; k++) { g.save(); g.translate(x + ((k % 3) - 1) * 256, y + ((k / 3 | 0) - 1) * 256); g.rotate(-.16 + rnd(i + 77) * .3); g.scale(w, hh); var gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, 'rgba(' + v + ',' + v + ',' + v + ',.13)'); gr.addColorStop(1, 'rgba(' + v + ',' + v + ',' + v + ',0)'); g.fillStyle = gr; g.fillRect(-1, -1, 2, 2); g.restore(); } }
    brush = tex(c, true);
  }
  function tex(img, rep, old) {
    flush(); var t = old || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); curTex = null;
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    var w = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE, mip = two || rep; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }
  function use(t) { if (t !== curTex) { flush(); curTex = t; } }
  function flush() {
    if (!n) return;
    gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, F.subarray(0, n * 24));
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 8); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 24, 16); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 24, 20);
    gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2); gl.enableVertexAttribArray(3);
    gl.uniform2f(S.r, 2 / W, 2 / H); gl.uniform1i(S.s, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, curTex);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.drawElements(gl.TRIANGLES, n * 6, gl.UNSIGNED_SHORT, 0); L.draws++; L.quads += n; n = 0;
  }
  /* a colour: light on the picture, 1 is the picture as painted, up to 2 */
  function C(r, g, b, a) { return ((clamp(a === undefined ? 1 : a, 0, 1) * 255) << 24 | (clamp(b, 0, 2) * 127.5) << 16 | (clamp(g, 0, 2) * 127.5) << 8 | (clamp(r, 0, 2) * 127.5)) >>> 0; }
  /* what is added on top, 0 to 1; glow 1 makes the whole piece light instead of paint */
  function D(r, g, b, glow) { return ((glow || 0) * 255 << 24 | (clamp(b, 0, 1) * 255) << 16 | (clamp(g, 0, 1) * 255) << 8 | (clamp(r, 0, 1) * 255)) >>> 0; }
  function vtx(o, x, y, u, v, c, d) { F[o] = x; F[o + 1] = y; F[o + 2] = u; F[o + 3] = v; U[o + 4] = c; U[o + 5] = d; }
  /* corners in order: top left, top right, bottom right, bottom left */
  function quad(x0, y0, x1, y1, x2, y2, x3, y3, u0, v0, u1, v1, c0, c1, c2, c3, d) {
    if (n >= MAX - 1) flush(); var o = n * 24; n++; d = d || 0;
    vtx(o, x0, y0, u0, v0, c0, d); vtx(o + 6, x1, y1, u1, v0, c1, d); vtx(o + 12, x2, y2, u1, v1, c2, d); vtx(o + 18, x3, y3, u0, v1, c3, d);
  }
  /* a picture: x, y is where its anchor (ax, ay) sits; o: rot, skew, flip, sy, c, d, ax, ay */
  function spr(nm, x, y, w, o) {
    var a = A.s[nm]; if (!a) return; use(bits); o = o || {};
    var h = w * a[3] / a[2] * (o.sy || 1), ax = o.ax === undefined ? .5 : o.ax, ay = o.ay === undefined ? .5 : o.ay, l = -w * ax, t = -h * ay, r = l + w, b = t + h, k = o.skew || 0;
    var cs = 1, sn = 0; if (o.rot) { cs = Math.cos(o.rot); sn = Math.sin(o.rot); }
    var u0 = a[0] / A.w, u1 = (a[0] + a[2]) / A.w, v0 = a[1] / A.h, v1 = (a[1] + a[3]) / A.h, c = o.c === undefined ? white : o.c, cb = o.cb === undefined ? c : o.cb; if (o.flip) { var z = u0; u0 = u1; u1 = z; }
    var tl = l + k * h, tr = r + k * h, tt = t + Math.abs(k) * h * .22;
    quad(x + tl * cs - tt * sn, y + tl * sn + tt * cs, x + tr * cs - tt * sn, y + tr * sn + tt * cs, x + r * cs - b * sn, y + r * sn + b * cs, x + l * cs - b * sn, y + l * sn + b * cs, u0, v0, u1, v1, c, c, cb, cb, o.d);
  }
  /* a soft strip along points [x, y, halfwidth, colour]; the picture runs across it */
  function strip(P, m, nm, d) {
    var a = A.s[nm || 'band'], i, p, q, dx, dy, l, nx, ny, px = 0, py = 0, u = (a[0] + a[2] / 2) / A.w, v0 = (a[1] + .5) / A.h, v1 = (a[1] + a[3] - .5) / A.h; use(bits);
    for (i = 0; i < m; i++) {
      p = P[Math.max(0, i - 1)]; q = P[Math.min(m - 1, i + 1)]; dx = q[0] - p[0]; dy = q[1] - p[1]; l = Math.sqrt(dx * dx + dy * dy) || 1; nx = -dy / l; ny = dx / l;
      if (i) { p = P[i - 1]; q = P[i]; quad(p[0] + px * p[2], p[1] + py * p[2], q[0] + nx * q[2], q[1] + ny * q[2], q[0] - nx * q[2], q[1] - ny * q[2], p[0] - px * p[2], p[1] - py * p[2], u, v0, u, v1, p[3], q[3], q[3], p[3], d); }
      px = nx; py = ny;
    }
  }
  /* light of the hour on a piece, with an optional lift and alpha */
  function G1(k, a, w) { var g = sky.gr; k = k === undefined ? 1 : k; w = w || 0; return C(lerp(g[0], 1, w) * k, lerp(g[1], 1, w) * k, lerp(g[2], 1, w) * k, a); }

  /* ---------------------------------------------------------------- the things in the scene */
  var tufts = [], clouds = [], bitsAir = [], fronts = [], streaks = [], puffs = [], fleck = [];
  var w0 = { side: .3, str: .3, g: 0 }, sag = 0, sagV = 0, roll = 0, reelA = 0, lastL = 0, eAge = 0, endAt = null, lastSt = null, gPrev = -9, shake = 0, crackAt = -9, slow = 0, slowN = 0, grace = 90, pend = 0;
  function onPath(tx, ty) { var v = (ty - 434) / 730; if (v < 0) return false; var u = Math.pow(v, .526), x = 812 + Math.sin(u * 5.2 + .3) * (20 + 120 * u) - 28 * u + u * u * 190; return Math.abs(tx - x) < 6 + Math.pow(u, 1.7) * 84; }
  function seed() {
    var i, N = Math.round(clamp(W * .42 + 110, 240, 460)); tufts = [];
    for (i = 0; i < N; i++) { var d = .12 + .9 * Math.pow(rnd(i + 5), .8), r = rnd(i + 400); tufts.push({ x: rnd(i + 900) * 1.12 - .06, d: d, k: r < .56 || d < .3 ? 'tuftA_' : r < .84 || d < .52 ? 'tuftB_' : 'tuftF_', s: .75 + rnd(i + 1500) * .6, p: rnd(i + 2100) * PI2, f: rnd(i + 2500) < .5, l: .86 + rnd(i + 2900) * .24 }); }
    tufts.sort(function (a, b) { return a.d - b.d; });
    clouds = []; for (i = 0; i < 10; i++) clouds.push({ x: rnd(i * 3 + 1) * .9 + (i % 2) * .62, a: 26 + i * 15.5 + rnd(i + 70) * 6, k: 'cloud' + (i * 2 % 5), s: (.62 + rnd(i + 90) * .5) * (i % 3 === 2 ? .6 : 1), f: rnd(i + 110) < .5, z: i % 3 === 2 ? .55 : 1 });
    bitsAir = []; for (i = 0; i < 44; i++) bitsAir.push({ x: rnd(i + 3000), y: rnd(i + 3100), z: .22 + Math.pow(rnd(i + 3200), 2.2) * 1.7, p: rnd(i + 3300) * PI2, r: rnd(i + 3400) });
  }
  function flying() { var s = G.screen; return G.st || null; }
  function gustSoon(st, dt) { var p = kitePos(st); return gustAt(st.wind, p.x, p.z, st.t + dt); }
  function puffAt(k, x, y, o) { if (puffs.length > 130) puffs.shift(); o.k = k; o.x = x; o.y = y; o.t = 0; o.hz = VIEW.horizon; puffs.push(o); }

  /* where the camera looks: it tips up as the kite climbs, so the horizon sinks and the sky opens */
  function camera(dt, st) {
    var alt = st && G.st ? (st.ended === 'clean' || st.ended === 'tumble' ? 0 : altitude(st)) : 6, k = dt ? 1 - Math.exp(-dt * (alt < L.climb ? 1.6 : 1.1)) : 0;
    L.climb += (alt - L.climb) * k; if (!st || !st.ended) L.imp = -1; L.down = G.st && G.st.ended && G.st.ended !== 'snap' && G.st.ended !== 'daily' && (G.screen === 'end' || G.screen === 'play') ? Math.min(1, (L.down || 0) + dt / 1.3) : 0; aim();
  }
  function aim() {
    var wide = W > H * 1.15, c = sm(12, 92, L.climb); VIEW.horizon = (wide ? .69 : .665) + (wide ? .15 : .19) * c; if (!G.st) VIEW.horizon = wide ? .72 : .7; if (L.down > .001) VIEW.horizon = lerp(VIEW.horizon, wide ? .46 : .37, L.down * L.down * (3 - 2 * L.down));
    VIEW.elPx = H * (VIEW.horizon - (wide ? .2 : .17)) / 1.05; L.c = c;
  }
  L.tick = function (dt) {
    if (!L.on) return; var i, st = G.st, C0 = CONFIG; dt = Math.min(.05, dt); L.auto(dt);
    if (st !== lastSt) { if (st) { eAge = 0; endAt = null; lastL = st.L; crackAt = -9; if (lastSt) L.climb = 0; fronts = []; streaks = []; nextSeason(); } lastSt = st; }
    if (!st) { /* the title flies a kite of its own */
      if (!L.demo || L.demo.ended || L.demo.kite.id !== G.save.kite) { L.demo = newFlight({ mood: 'fresh', seed: 7, kite: G.save.kite, doodad: G.save.doodad, L: 24, el: .72, launched: true, mabel: false }); }
      if (G.motion) { st = L.demo; setInput(st, Math.sin(L.t * .9) > .86, Math.sin(L.t * .43) * .3); for (i = 0; i < Math.round(dt * 120); i++) step(st, 1 / 120); st.L = 24; if (st.el < .4) { st.el = .4; st.vEl = Math.max(0, st.vEl); } }
      st = L.demo;
    }
    var live = !G.st || G.screen === 'play' || G.screen === 'end'; if (!live) { camera(dt, st); return; }
    if (G.motion) L.t += dt; camera(dt, st);
    var eye = windEye(st), k = 1 - Math.exp(-dt * 6), ve = Math.sin(st.veer); w0.side += ((clamp(ve * 2.2, -1, 1) * .7 + .38 * (ve >= 0 ? 1 : -1)) - w0.side) * (1 - Math.exp(-dt * 1.4)); w0.str += (eye.strength - w0.str) * k; w0.g += (st.gust - w0.g) * k;
    if (st.ended && G.st) { if (!eAge) { var ks0 = kiteScreen(st); endAt = { x: ks0.x, y: ks0.y, s: ks0.size, h: st.heading, alt: altitude(st), dir: w0.side >= 0 ? 1 : -1 }; } eAge += dt; }
    tailTick(st, dt);
    /* the string: a spring between slack and tight, so a pull is seen to run up it */
    var T = Math.max(.05, st.tension), want = st.onGround ? .16 : clamp(VIEW.lineW * st.L / (8 * T), .02, .15) * (st.hold ? .55 : 1.25); sagV += ((want - sag) * 90 - sagV * 9) * dt; sag += sagV * dt;
    roll += (clamp(st.vAz * .085, -.85, .85) - roll) * (1 - Math.exp(-dt * 7)); reelA += (st.L - lastL) * 5; lastL = st.L; if (st.hold && G.st) reelA -= dt * 9;
    L.kick = Math.max(0, (L.kick || 0) - dt * 3.2);
    shake = st.snagged ? 1 : Math.max(0, shake - dt * 1.5); if (st.crackT > crackAt) crackAt = st.crackT;
    if (!G.motion) return;
    /* a gust is seen a breath before it is felt: it runs up the meadow, away from you, and reaches the kite as the pull does */
    var amp = st.wind.gustAmp || .15, soon = gustSoon(st, 1.3), th = amp * .22;
    if (gPrev < th && soon >= th && fronts.length < 3 && !st.ended) { fronts.push({ t: 0, a: clamp(.55 + base(st) * .5, .5, 1) }); for (i = 0; i < 9; i++) pendStreak(st, i * .8); blowIn(); }
    gPrev = soon;
    if (soon > amp * .35 && Math.random() < dt * 2.4 && streaks.length < 13) pendStreak(st, Math.random() * 5);
    for (i = fronts.length - 1; i >= 0; i--) { fronts[i].t += dt / 1.45; if (fronts[i].t > 1.25) fronts.splice(i, 1); }
    for (i = streaks.length - 1; i >= 0; i--) { streaks[i].t += dt * streaks[i].v; if (streaks[i].t > 1.5) streaks.splice(i, 1); }
    var ws = (30 + 190 * w0.str * (1 + w0.g)) * (w0.side >= 0 ? 1 : -1) * (.45 + Math.abs(w0.side) * .6);
    for (i = 0; i < bitsAir.length; i++) { var b = bitsAir[i]; b.x += ws * b.z * dt / W * .55; b.y += (Math.sin(L.t * 1.1 + b.p) * .02 - (L.season === 'winter' ? -.075 : L.season === 'autumn' && i % 3 === 0 ? -.05 : .016)) * dt * (1 + b.z); if (b.x > 1.06) b.x -= 1.12; if (b.x < -.06) b.x += 1.12; if (b.y > 1.05) b.y -= 1.1; if (b.y < -.05) b.y += 1.1; }
    for (i = puffs.length - 1; i >= 0; i--) { var p = puffs[i]; p.t += dt / p.life; if (p.t >= 1) { puffs.splice(i, 1); continue; } p.vy = (p.vy || 0) + (p.g || 0) * dt; p.vx = (p.vx || 0) + (ws * (p.w || 0) - (p.vx || 0)) * dt * 1.6; p.x += p.vx * dt; p.y += p.vy * dt; if (p.fl !== undefined && p.y > p.fl) { p.y = p.fl; p.vy = 0; p.vx *= .8; } }
    var tr = tree(); /* Mabel sheds when a gust shakes her, and more when she holds a kite */
    if (Math.random() < dt * (st.snagged ? 9 : Math.max(0, w0.str * (1 + w0.g) - .42) * 5)) puffAt(L.season === 'winter' ? 'flake' : L.season === 'spring' ? 'petal' : L.season === 'autumn' ? 'leaf' : 'leafG', tr.x + (Math.random() - .5) * tr.w * .8, tr.y - tr.h * (.5 + Math.random() * .4), { vx: 0, vy: 6, g: 16, w: .5, life: 2.6, s: L.season === 'winter' ? 7 : 8, sp: 3, fl: tr.y + 8 });
    if (st.ended && G.st) ending(st, dt);
  };
  /* the tail you see follows the physics' chain the way cloth does: the root at once, the tip late, and no joint
     may fold. Metres, like the chain it follows. */
  var VT = null, vtOf = null;
  function tailTick(st, dt) {
    var p = st.tail.pts, i, N = p.length; if (vtOf !== st.tail) { VT = p.map(function (q) { return { u: q.u, w: q.w }; }); vtOf = st.tail; }
    var pa = null, seg = st.tail.seg; VT[0].u = p[0].u; VT[0].w = p[0].w;
    for (i = 1; i < N; i++) { var r = 1 - Math.exp(-dt * lerp(15, 4.2, Math.sqrt(i / N))); VT[i].u += (p[i].u + (st.onGround || st.ended ? 0 : w0.side * i * seg * (.08 + .5 * gk())) - VT[i].u) * r; VT[i].w += (p[i].w - VT[i].w) * r; }
    for (i = 1; i < N; i++) { var a = VT[i - 1], b = VT[i], an = Math.atan2(b.w - a.w, b.u - a.u); if (pa !== null) { var d = wrapPi(an - pa); if (d > .34) an = pa + .34; else if (d < -.34) an = pa - .34; } b.u = a.u + Math.cos(an) * seg; b.w = a.w + Math.sin(an) * seg; pa = an; }
  }
  function base(st) { return st.wind.gustAmp; }
  function gk() { var a = (G.st || L.demo).wind.gustAmp || .15; return clamp(w0.g / a, 0, 1.2) * (a > .5 ? 1 : a > .3 ? .85 : .6); } /* 0 in a lull, 1 at the top of a gust */
  function blowIn() { /* what a gust picks up on its way: it crosses the whole picture */
    var i, d = w0.side >= 0 ? 1 : -1, k = { summer: ['petal', 'leafG', 'seed'], autumn: ['leaf', 'leaf', 'seed'], winter: ['flake', 'flake', 'flake'], spring: ['petal', 'petal', 'seed'] }[L.season];
    for (i = 0; i < 26; i++) { var z = .5 + Math.random() * .9; puffAt(k[i % 3], d > 0 ? -W * Math.random() * .7 : W * (1 + Math.random() * .7), H * (VIEW.horizon - .22 + Math.random() * .46), { vx: d * (150 + 170 * z), vy: -20 - Math.random() * 46, g: 18, w: 1.9 * z, life: 2.6 + Math.random(), s: (L.season === 'winter' ? 8 : 13) * z, sp: 7 }); }
  }
  function pendStreak(st, i) { var d = w0.side >= 0 ? 1 : -1; streaks.push({ t: -i * .11, v: .62 + Math.random() * .3, x: d > 0 ? -.25 + Math.random() * .45 : 1.25 - Math.random() * .45, y: VIEW.horizon + .16 - Math.random() * .62, d: d, c: 0, p: Math.random() * 6, w: 1.7 + Math.random() * 2.4 }); }
  function ending(st, dt) {
    if (st.ended === 'snap' || st.ended === 'daily') return; var e = L.end, i, land = e ? e.T : .5; if (!e) return;
    if (eAge - dt < land && eAge >= land) { /* down: a puff of the meadow */
      var ks = e.x, y = e.gy, W0 = L.season === 'winter';
      for (i = 0; i < 14; i++) { var q = Math.random(); puffAt('puff', ks + (Math.random() - .5) * e.s * .9, y + 2 - q * e.s * .3, { vx: (i - 6.5) * 21 * (1.3 - q), vy: -8 - q * 70, g: 60, life: .7 + Math.random() * .7, s: e.s * (.4 + Math.random() * .75), tint: W0 ? [1.15, 1.17, 1.2] : [.98, .88, .66], a: .62 }); }
      for (i = 0; i < 46; i++) puffAt(W0 ? 'flake' : ['leafG', 'leafG', 'petal', 'seed'][i % 4], ks + (Math.random() - .5) * e.s * .7, y - 2, { vx: (Math.random() - .5) * 340, vy: -110 - Math.random() * 260, g: 420, w: .1, life: 1.2 + Math.random() * .9, s: 8 + Math.random() * 9, sp: 9, fl: y + 4 + Math.random() * 26 });
      L.kick = 1;
    }
  }
  function nextSeason() { var f = G.st && G.st.daily ? seedFromString(G.st.daily) : (G.save.journal.flights | 0); L.want = L.pick || SEASONS[f % 4]; load(L.want, function () { if (L.want) L.season = L.want; load(SEASONS[(SEASONS.indexOf(L.season) + 1) % 4]); }); }
  L.show = function (s) { L.want = s; load(s, function () { L.season = s; }); };
  function art(f) { return (window.UPDRAFT_ART && window.UPDRAFT_ART[f]) || BASE + f + V; } /* a one-file page can carry the pictures itself */
  function load(s, cb) {
    if (lands[s]) { if (lands[s].t && cb) cb(); else if (cb) lands[s].cb = cb; return; }
    var im = new Image(), r = lands[s] = { t: null, cb: cb }; im.onload = function () { if (!gl) return; r.t = tex(im); var k, o = SEASONS.filter(function (x) { return lands[x] && lands[x].t && x !== s && x !== L.season; }); if (o.length > 1) { gl.deleteTexture(lands[o[0]].t); delete lands[o[0]]; } if (r.cb) r.cb(); L.ready = !!bits; };
    im.onerror = function () { delete lands[s]; if (!L.ready) L.on = false; }; im.src = art('land-' + s + '.webp');
  }
  /* sharpness steps down by itself when frames run slow, then the grass thins */
  L.auto = function (dt) { if (grace > 0) { grace--; return; } slow += dt; if (++slowN < 40) return; var ms = slow / slowN * 1000; slow = slowN = 0; if (ms > 20 && L.q < 4) { L.q++; L.dpr = [2.5, 2, 1.6, 1.3, 1.3][L.q]; grace = 50; } };
  L.size = function () { if (!cv) return; cv.width = CV.width; cv.height = CV.height; cv.style.width = W + 'px'; cv.style.height = H + 'px'; seed(); aim(); };
  L.init = function () {
    white = C(1, 1, 1, 1); cv = document.createElement('canvas'); cv.id = 'field'; CV.parentNode.insertBefore(cv, CV);
    var o = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' };
    function up() { gl = cv.getContext('webgl2', o); two = !!gl; if (!gl) gl = cv.getContext('webgl', o); if (!gl) return; setup(); bits = null; lands = {}; clothId = ''; cloth = null; L.on = true; L.ready = false; L.season = L.want || SEASONS[(G.save.journal.flights | 0) % 4];
      var im = new Image(); im.onload = function () { bits = tex(im); L.ready = !!(lands[L.season] && lands[L.season].t); }; im.onerror = function () { L.on = false; cv.style.display = 'none'; CV.style.background = ''; }; im.src = art('bits.webp'); load(L.season); }
    try { up(); } catch (e) { gl = null; L.on = false; if (window.console) console.warn('look off: ' + e.message); }
    if (!L.on) { cv.style.display = 'none'; return; }
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); L.on = false; }); cv.addEventListener('webglcontextrestored', function () { try { up(); } catch (x) { } });
    L.size();
  };
  L.canvas = function () { return cv; }; L.fronts = function () { return fronts; };

  /* ---------------------------------------------------------------- drawing, far to near */
  function bend(x) { var u = (x - W / 2) / (W / 2); return L.c * L.c * u * u * Math.min(30, H * .04); }
  function landK() { return Math.max(.5 * (1 - .24 * L.c), W * 1.1 / 2048, (H * (1 - VIEW.horizon) + 4) / 770, L.down > 0 ? (H - H * VIEW.horizon + 6) / 768 : 0); }
  var az = 0, hy = 0;
  function LX(tx, par) { return W / 2 + (tx - 1024) * landK() - az * (par === undefined ? 18 : par); }
  function LY(ty, x) { return hy + (ty - 382) * landK() + bend(x); }
  function tree() { var x = azToX(Math.atan2(CONFIG.MABEL_X, CONFIG.MABEL_Z)), h = H * .47 / 1.05 * .43 * (W > H * 1.15 ? 1.25 : 1) * (1 - .34 * L.c); return { x: x, y: H * VIEW.horizon + .035 * H + bend(x), h: h, w: h * .95 }; }
  function skyPass(sp) {
    flush(); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(skyProg); gl.bindBuffer(gl.ARRAY_BUFFER, S.tri); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.disableVertexAttribArray(3);
    var u3 = function (k, c) { gl.uniform3f(SU[k], c[0] / 255, c[1] / 255, c[2] / 255); }; u3('a', sky.top); u3('b', sky.mid); u3('c', sky.low); u3('d', sky.hor); u3('sc', sky.sun);
    gl.uniform4f(SU.k, hy / H + .02, L.c * .22, 1.02, W / H); gl.uniform4f(SU.sp, (sp.sun > 0 ? sp.x : sp.mx) / H, (sp.sun > 0 ? sp.y : sp.my) / H, sky.glow * Math.max(sp.sun, sp.moon * .8), 0); gl.uniform1i(SU.s, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, brush); curTex = null; gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  /* a height in the sky (metres) to the screen: things up there come down past the kite as it climbs, and the
     ones left below gather over the hills */
  function skyY(a, par) { var e = a - L.climb * (par || .8); e = e > 40 ? e : 7 * Math.log(1 + Math.exp(e / 7)); return hy - e * H * .0088; }
  function drawSky(st) {
    var sp = sunPos(VIEW.hour), i, t = L.t, M = Math.min(W, H * 1.1), hide = VIEW.hide, c = [sky.cl[0] * (1 + .45 * sky.night), sky.cl[1] * (1 + .5 * sky.night), sky.cl[2] * (1 + .4 * sky.night)], nb = .97 - .42 * sky.night, x, y, kp = G.st ? kiteScreen(st) : { x: 0, y: 0 };
    if (hide.indexOf('sun') >= 0) sp.sun = 0; if (hide.indexOf('moon') >= 0) sp.moon = 0;
    if (!G.st && W <= H) { sp.x = W * .16; sp.y = H * .3; } skyPass(sp); if (!bits) return;
    var str = Math.max(sp.stars, .5 * sm(.8, 1, L.c) * (1 - sky.night)) ; if (hide.indexOf('stars') >= 0) str = 0;
    if (str > .01) for (i = 0; i < 90; i++) { var tw = .55 + .45 * Math.sin(t * (1.2 + rnd(i) * 2) + i * 2.1), big = rnd(i + 40) > .9; spr(big ? 'star' : 'flake', rnd(i + 10) * W, rnd(i + 200) * hy * .86, big ? 11 + 5 * tw : 2 + rnd(i + 80) * 3, { c: C(1, 1, 1, str * tw * (.45 + .55 * rnd(i + 60))), d: D(0, 0, 0, 1) }); }
    if (sp.moon > 0) { spr('glow', sp.mx, sp.my, M * .62, { c: C(.75, .85, 1.1, .5 * sp.moon), d: D(0, 0, 0, 1) }); spr('moon', sp.mx, sp.my, M * .15, { c: C(1.05, 1.05, 1.05, sp.moon) }); }
    if (sp.sun > 0) { var s = sky.sun; spr('glow', sp.x, sp.y, M * .7, { c: C(s[0] / 255, s[1] / 255 * .94, s[2] / 255 * .8, .4 * sp.sun), d: D(0, 0, 0, 1) }); spr('moon', sp.x, sp.y, M * .15, { c: C(0, 0, 0, sp.sun), d: D(1, lerp(.72, .97, clamp(sky.gr[2] * 1.6 - .6, 0, 1)), lerp(.42, .84, clamp(sky.gr[2] * 1.6 - .6, 0, 1)), 0) }); spr('glow', sp.x, sp.y, M * .34, { c: C(1, .92, .7, .55 * sp.sun), d: D(0, 0, 0, 1) }); }
    /* high wisps, then the big clouds */
    var drift = t * .0045 * (st.wind.base * st.env), cc, k;
    for (i = 0; i < 6; i++) { x = ((rnd(i + 21) * 1.6 + drift * .5) % 1.6 - .3) * W; y = skyY(46 + i * 24, .62); if (y > -60 && y < hy - 30) spr('wisp' + i % 2, x, y, M * (1 + rnd(i + 33) * .5), { c: C(c[0] * 1.06, c[1] * 1.06, c[2] * 1.06, .62) }); }
    for (i = clouds.length - 1; i >= 0; i--) {
      cc = clouds[i]; y = skyY(cc.a, .8 * cc.z + .1); if (y < -140 || y > hy + 20) continue; k = cc.s * lerp(.5, 1, sm(0, H * .3, hy - y)); var wd = M * .98 * k * (1 + .16 * w0.str), span = 1 + wd / W;
      x = (((cc.x + drift * (.35 + cc.z * .45) - st.az * .05 * cc.z) % (span + .3) + span + .3) % (span + .3)) * W - wd / 2; var kd = G.st ? Math.sqrt((x - kp.x) * (x - kp.x) + (y - kp.y) * (y - kp.y) * 2.2) / M : 9, ca = lerp(.6, 1, sm(.12, .55, kd)), hz = .12 + (1 - cc.z) * .5 + .32 * sm(H * .26, 0, hy - y), sh = sky.low;
      spr(cc.k, x, y, wd, { flip: cc.f, c: C(c[0] * (1 - hz), c[1] * (1 - hz), c[2] * (1 - hz), ca), cb: C(c[0] * (1 - hz) * nb, c[1] * (1 - hz) * nb, c[2] * (1 - hz) * (nb + .06), ca * .92), d: D(sh[0] / 255 * hz, sh[1] / 255 * hz, sh[2] / 255 * hz) });
    }
    air(0, st, M); air(1, st, M);
  }
  function air(k, st, M) { /* balloons */
    var y = skyY(k ? 112 : 58, .9), x = W * (k ? .16 : .87) + Math.sin(L.t * .11 + k) * W * .05 - st.az * 20, w = M * (k ? .11 : .135) * lerp(.45, 1, sm(0, H * .3, hy - y)); if (y < -w * 1.5) return;
    spr('balloon' + (1 - k), x, y + Math.sin(L.t * .5 + k * 2) * 4, w, { rot: Math.sin(L.t * .6 + k) * .035, c: G1(.84, 1, .25), d: D(sky.low[0] / 255 * .2, sky.low[1] / 255 * .2, sky.low[2] / 255 * .2) });
    if (sky.night > .3) spr('glow', x, y + w * .35, w * 1.5, { c: C(1.4, .8, .35, sky.night * (.5 + .12 * Math.sin(L.t * 9))), d: D(0, 0, 0, 1) });
  }
  function birds(st) {
    if (sky.night > .75) return; var i, x, y, f, s, M = Math.min(W, H * 1.1), c = G1(1.05, 1, .2);
    var th = VIEW.hide.indexOf('patch') < 0 ? thermalAt(st.daily ? st.wind.hour : VIEW.hour) : 0;
    /* swallows ride the warm air over the sunny patch */
    if (th > .15) for (i = 0; i < 3; i++) { var a = L.t * (.62 + i * .06) + i * 2.1, px = azToX(Math.atan2(CONFIG.THERMAL_X, CONFIG.THERMAL_Z)); x = px + Math.cos(a) * W * .11; y = hy - VIEW.elPx * (.26 + i * .1) + Math.sin(a) * 14; f = Math.sin(a) > 0; bird(x, y, M * (.052 + .012 * Math.sin(a)), Math.sin(a) < 0, L.t * 7 + i, c, .18 * Math.cos(a), th); }
    /* and a loose line of them higher up */
    for (i = 0; i < 5; i++) { y = skyY(80 + i * 1.6, 1) + Math.sin(L.t + i) * 5; x = ((L.t * .021 + (i % 2 ? i : -i) * .035) % 1.5 + 1.5) % 1.5 * W - W * .25; if (y > -20 && y < hy - 20) bird(x, y, M * .06, true, L.t * 6 + i * 1.3, c, 0, 1); }
  }
  function bird(x, y, w, right, ph, c, rot, a) { var g = Math.sin(ph * .37) > .1, f = g ? 1 + (Math.sin(ph) > 0 ? 0 : 0) : [0, 1, 2, 1][Math.floor(((ph * .8) % 4 + 4) % 4)]; spr('bird' + f, x, y, w, { flip: !right, rot: rot, c: a < 1 ? (c & 0xffffff | (a * 255) << 24) >>> 0 : c }); }

  function drawLand(st) {
    var ld = lands[L.season], k = landK(), i, x0, x1, y0, y1, g = sky.gr, N = 10, u, w = 2048 * k; if (!ld || !ld.t) { L.need = 1; return; } use(ld.t);
    var hz = .16 + .4 * L.c, h = sky.hor, cH = C(g[0] * (1 - hz), g[1] * (1 - hz), g[2] * (1 - hz)), dH = D(h[0] / 255 * hz, h[1] / 255 * hz, h[2] / 255 * hz), hl = W / 2 - w / 2 - az * 7, yy = hy - (250 - 34) * k * .92, hh = 252 * k;
    for (i = 0; i < N; i++) { x0 = hl + w * i / N; x1 = hl + w * (i + 1) / N; if (x1 < 0 || x0 > W) continue; quad(x0, yy + bend(x0), x1, yy + bend(x1), x1, yy + hh + bend(x1), x0, yy + hh + bend(x0), i / N, 0, (i + 1) / N, 251 / 1152, cH, cH, cH, cH, dH); }
    /* the tops of the clouds, once the kite is above them */
    var b = sm(48, 84, L.climb), cl = sky.cl; if (b > .01) for (i = 0; i < 5; i++) { var bw = Math.min(W, H * 1.1) * (1.15 - .13 * (i % 3)), sp0 = 1 + bw / W; u = ((i * .37 + L.t * .003 * (1 + i % 2) * st.wind.base * .4) % sp0) - bw / W / 2; spr('bank', u * W, hy + 3 - (i % 3) * 5, bw, { sy: .8, ay: .8, flip: i % 2 === 1, c: C(cl[0], cl[1], cl[2], b * .93), cb: C(cl[0], cl[1], cl[2], b * .5) }); }
    use(ld.t); hl = W / 2 - w / 2 - az * 18; var c1 = C(g[0], g[1], g[2]), fa = .98 - .1 * sky.night, c2 = C(g[0] * fa * .84, g[1] * fa * .84, g[2] * fa * .9), ty;
    var hT = .34 * L.c, cT = C(g[0] * (1 - hT * .5), g[1] * (1 - hT * .5), g[2] * (1 - hT * .5)), dT = D(h[0] / 255 * hT * .4, h[1] / 255 * hT * .4, h[2] / 255 * hT * .4); for (var r = 0; r < 2; r++) { var v0 = r ? 640 : 253, v1 = r ? 1152 : 640; for (i = 0; i < N; i++) { x0 = hl + w * i / N; x1 = hl + w * (i + 1) / N; if (x1 < 0 || x0 > W) continue; quad(x0, LY(v0, x0), x1, LY(v0, x1), x1, LY(v1, x1), x0, LY(v1, x0), i / N, v0 / 1152, (i + 1) / N, v1 / 1152, r ? c1 : cT, r ? c1 : cT, r ? c2 : c1, r ? c2 : c1, r ? 0 : dT); } }
    /* lamps in the farm windows, and smoke that shows the wind */
    var fx = LX(800), fy = LY(382 + 26, LX(800));
    if (sky.night > .25) { var nn = sky.night; [[-34, 2], [-12, 4], [24, 8]].forEach(function (q, j) { spr('glow', fx + q[0] * k, fy + q[1] * k, 34 * k, { c: C(1.8, 1.2, .5, nn), d: D(0, 0, 0, 1) }); }); spr('glow', fx, fy + 6, 190 * k, { c: C(1.2, .7, .25, nn * .5), d: D(0, 0, 0, 1) }); }
    for (i = 0; i < 9; i++) { u = ((L.t * .11 + i / 9) % 1); spr('puff', fx - 8 * k + w0.side * u * (30 + 70 * w0.str), fy - 72 * k - u * 34 * (1.2 - w0.str), (5 + 22 * u) * (k * 2), { c: C(sky.cl[0], sky.cl[1], sky.cl[2], .5 * Math.sin(u * 3.14)) }); }
    /* cloud shadows cross the fields */
    if (sky.night < .8) for (i = 0; i < 4; i++) { u = ((rnd(i + 5) * 1.8 + L.t * .012 * st.wind.base * .4) % 1.8) - .4; y0 = hy + (H - hy) * (.1 + i * .22); spr('shadow', u * W, y0, W * (.6 + i * .16), { sy: .55, c: C(.1, .1, .34, .2 * (1 - sky.night)) }); }
  }
  function drawPatch(st) {
    var th = thermalAt(st.daily ? st.wind.hour : VIEW.hour), i; if (th <= 0 || VIEW.hide.indexOf('patch') >= 0 || !G.st) return;
    var px = azToX(Math.atan2(CONFIG.THERMAL_X, CONFIG.THERMAL_Z)), py = hy + .085 * VIEW.elPx + bend(px), M = Math.min(W, H * 1.1);
    spr('shadow', px, py, M * .5, { sy: .8, c: C(1.4, 1.2, .6, .3 * th), d: D(0, 0, 0, 1) }); spr('glow', px, py - M * .1, M * .34, { sy: 1.5, c: C(1.3, 1.1, .6, .12 * th), d: D(0, 0, 0, 1) });
    for (i = 0; i < 9; i++) { var ph = (L.t * .07 + rnd(i + 9)) % 1; spr('seed', px + (rnd(i) - .5) * M * .2 + Math.sin(ph * 8 + i) * 12 + ph * w0.side * 30, py - ph * H * .36, 6 + 7 * rnd(i + 3), { rot: Math.sin(L.t * 1.4 + i) * .5, c: G1(1.1, .95 * th * Math.sin(ph * 3.14)) }); }
  }
  /* the wind a tuft feels: near grass feels the gust first */
  function gustG(st, d) { return G.motion ? gustAt(st.wind, 0, 20, st.t + 1.45 * clamp(d, 0, 1)) : 0; }
  var gs = [];
  function drawGrass(st, from, to) {
    var i, q, y, x, s, S0 = L.season, bs = st.wind.base * st.env / 12, g = sky.gr, k, l, lean, wv, GH = H - hy, step2 = L.q >= 4 ? 2 : 1, lk = landK(); if (VIEW.hide.indexOf('grass') >= 0) return;
    for (i = 0; i <= 8; i++) gs[i] = gustG(st, i / 8);
    for (i = 0; i < tufts.length; i += step2) {
      q = tufts[i]; if (q.d < from || q.d >= to) continue; y = hy + q.d * GH * 1.03; x = ((q.x * W - az * 22 * q.d) % (W * 1.12) + W * 1.12) % (W * 1.12) - W * .06; var tx = 1024 + (x - W / 2 + az * 18) / lk, tyy = 382 + (y - hy) / lk; if (onPath(tx, tyy) || Math.pow((tx - 1090) / 170, 2) + Math.pow((tyy - 494) / 34, 2) < 1) continue; if (y > H - 74 && Math.abs(x - W / 2 - 14) < 56) continue;
      wv = gs[Math.round(clamp(q.d, 0, 1) * 8)]; k = clamp(bs * (1 + wv), 0, 1.3); k = clamp(k + Math.max(0, wv) * .5, 0, 1.6); lean = w0.side * (.1 + 1.15 * k) + (G.motion ? Math.sin(L.t * (2.4 + 5 * k) + x * .035 + q.p) * (.06 + .2 * k) + Math.sin(L.t * 1.3 + x * .012 - q.d * 6) * .07 : 0);
      l = q.l * (1 + Math.max(0, wv) * .7) * (.92 + .16 * (1 - q.d)); s = (13 + 58 * Math.pow(q.d, 1.15)) * q.s * (1 - .3 * L.c); for (var fi = 0; fi < fronts.length; fi++) { var fu = fronts[fi].t, fd = q.d - (1.04 - Math.pow(clamp(fu, 0, 1.2), .62) * 1.0), bmp = Math.exp(-fd * fd / .022) * fronts[fi].a * (fu < 1 ? 1 : Math.max(0, 1 - (fu - 1) * 5)); if (G.motion && bmp > .02) { lean += (w0.side >= 0 ? 1 : -1) * bmp * .75; l *= 1 + bmp * .5; } } var sqh = 1; if (L.imp > 0 && L.end) { var ddx = (x - L.end.x) / (L.end.s * 1.5), ddy = (y - L.end.gy) / (L.end.s * .7), dq = ddx * ddx + ddy * ddy; if (dq < 1) { sqh = lerp(.45, 1, dq); lean += (ddx > 0 ? 1 : -1) * (1 - dq) * (.7 + Math.exp(-L.imp * 3) * Math.sin(L.imp * 16) * .5); } } spr(q.k + S0, x, y + 3 + bend(x), s, { ay: .97, flip: q.f, sy: sqh, skew: lean * .62, c: C(g[0] * l, g[1] * l, g[2] * l), cb: C(g[0] * l * .74, g[1] * l * .78, g[2] * l * .82) });
    }
  }
  function drawFronts() { var i, j, f, u, y; for (i = 0; i < fronts.length; i++) { f = fronts[i]; for (j = 0; j < 3; j++) { u = f.t - j * .07; if (u < 0 || u > 1) continue; y = H + 20 - (H - hy) * Math.pow(u, .62) * 1.02; spr('shadow', W * (.5 + w0.side * .25 * (u - .5)) + (j - 1) * W * .16, y, W * (1.7 - .8 * u), { sy: lerp(.5, .16, u), c: C(.8, 1.05, .3, .3 * f.a * Math.sin(u * 3.14) * (1 - sky.night * .6)), d: D(0, 0, 0, 1) }); } } }
  var SP = []; for (var z = 0; z < 80; z++) SP.push([0, 0, 0, 0]);
  function drawStreaks() {
    var i, j, s, u, x, y, m = 22, p, al; for (i = 0; i < streaks.length; i++) { s = streaks[i]; if (s.t <= 0) continue;
      for (j = 0; j < m; j++) { u = clamp(s.t - .42 * (1 - j / (m - 1)), 0, 1.02); x = s.x * W + s.d * u * W * .92; y = s.y * H - u * H * .07 + Math.sin(u * 4 + s.p) * H * .018; if (s.c && u > .62) { var a = (u - .62) / .4 * 5.2, r = Math.min(W, H) * .045; x = (s.x + s.d * .62 * .92) * W + s.d * (Math.sin(a) * r + (u - .62) * W * .12); y = s.y * H - .62 * H * .07 + Math.sin(.62 * 4 + s.p) * H * .018 - (1 - Math.cos(a)) * r; }
        al = Math.sin(j / (m - 1) * 3.14) * .95 * (1 - sm(1.02, 1.45, s.t)) * (1 - .45 * sky.night); p = SP[j]; p[0] = x; p[1] = y; p[2] = s.w * 1.7 * Math.sin(j / (m - 1) * 3.14) + .4; p[3] = C(1, 1, 1, al); }
      for (j = 0; j < m; j++) { SP[j][1] += 3; p = SP[j][3]; SP[j][3] = C(.35, .4, .8, ((p >>> 24) / 255) * .28); } strip(SP, m, 'streak'); for (j = 0; j < m; j++) { SP[j][1] -= 3; SP[j][3] = C(1, 1, 1, Math.min(1, (SP[j][3] >>> 24) / 255 / .28)); } strip(SP, m, 'streak'); }
  }
  function drawAir() {
    var i, b, S0 = L.season, nm, w, a, N = S0 === 'winter' ? 44 : 13; if (L.q >= 3) N = N / 2; if (!G.motion) N = N / 2;
    for (i = 0; i < N; i++) { b = bitsAir[i]; var ff = sky.night > .5 && (S0 === 'summer' || S0 === 'spring'); nm = S0 === 'winter' ? 'flake' : S0 === 'autumn' ? (i % 3 ? 'seed' : 'leaf') : S0 === 'spring' ? (i % 2 ? 'seed' : 'petal') : 'seed';
      if (ff) { a = Math.max(0, Math.sin(L.t * 1.6 + b.p * 3)); spr('glow', b.x * W + Math.sin(L.t * .7 + b.p) * 18, hy - 12 + b.y * (H - hy) * .9, 13 + 10 * b.z, { c: C(1.5, 1.7, .5, a * .95), d: D(0, 0, 0, 1) }); if (i % 3) continue; }
      w = (nm === 'flake' ? 5 : 11) * b.z + 2; spr(nm, b.x * W, b.y * H, w, { rot: nm === 'seed' ? .5 * w0.side + Math.sin(L.t * 1.5 + b.p) * .4 : L.t * (1.2 + b.r) + b.p, sy: nm === 'seed' || nm === 'flake' ? 1 : .35 + .65 * Math.abs(Math.cos(L.t * 2.2 + b.p)), c: G1(1.12, .9, .35) }); }
  }
  function drawPuffs() { var i, p, a; for (i = 0; i < puffs.length; i++) { p = puffs[i]; a = (p.a || 1) * (1 - sm(.55, 1, p.t)); var tt = p.tint || [1, 1, 1], g = sky.gr; spr(p.k, p.x, p.y + hy - p.hz * H, p.s * (p.k === 'puff' ? .5 + p.t * 1.2 : 1), { rot: p.sp ? p.t * p.sp + i : 0, sy: p.sp ? .4 + .6 * Math.abs(Math.cos(p.t * 9 + i)) : 1, c: C(tt[0] * g[0], tt[1] * g[1], tt[2] * g[2], a) }); } }
  function drawTree(st) {
    var t = tree(), a = A.s['tree_' + L.season], i, N = 7; if (!a) return; var g = sky.gr; spr('shadow', t.x + t.w * .22, t.y - 1, t.w * 1.25, { sy: .62, c: C(.1, .1, .32, .42) }); use(bits);
    var u0 = a[0] / A.w, u1 = (a[0] + a[2]) / A.w, w = t.h * a[2] / a[3], sway = G.motion ? w0.side * (w0.str * (1 + w0.g) * .12 + gk() * .11) + Math.sin(L.t * 1.7) * .012 + Math.sin(L.t * 5.3) * .02 * w0.str : 0, jig = shake * Math.sin(L.t * 31) * .02, pr2 = null;
    for (i = 0; i <= N; i++) { var f = i / N, h = 1 - f, y = t.y - t.h * h, off = (sway * h * h + jig * h) * t.h + (G.motion ? Math.sin(L.t * (4 + 4 * w0.str) + f * 7) * h * t.w * .016 * (.3 + w0.str * 2 + gk()) : 0), v = (a[1] + a[3] * f) / A.h, c = C(g[0] * lerp(1.34, 1, f), g[1] * lerp(1.26, 1, f), g[2] * lerp(1.12, 1.05, f)); if (pr2) quad(t.x - w / 2 + pr2[0], pr2[1], t.x + w / 2 + pr2[0], pr2[1], t.x + w / 2 + off, y, t.x - w / 2 + off, y, u0, pr2[2], u1, v, pr2[3], pr2[3], c, c, 0); pr2 = [off, y, v, c]; }
  }
  function drawSock2(st) {
    var px = W / 2 + Math.min(W * .23, 120), bs = H - 26, top = bs - 92, eye = windEye(st), d = sockDir(st.veer, eye.bend), i, g = sky.gr, len = 56, x, y, P = SP, j, wob; spr('shadow', px + 10, bs, 34, { sy: .5, c: C(.1, .1, .3, .4) });
    P[0][0] = px; P[0][1] = bs; P[1][0] = px; P[1][1] = top - 6; for (i = 0; i < 2; i++) { P[i][2] = 2.6; P[i][3] = C(g[0] * .78, g[1] * .52, g[2] * .34); } strip(P, 2); for (i = 0; i < 2; i++) { P[i][0] -= 1; P[i][2] = .8; P[i][3] = C(g[0] * 1.3, g[1], g[2] * .7, .8); } strip(P, 2);
    var nx = -d.dy, ny = d.dx, cols = [[1.12, .42, .2], [1.12, 1.02, .88]], M2 = 15, px2 = null; use(bits); var wa = A.s.white, uu = (wa[0] + 4) / A.w, vv = (wa[1] + 4) / A.h;
    for (i = 0; i <= M2; i++) { var u = i / M2; wob = G.motion ? Math.sin(L.t * (7 + 9 * w0.str) - u * 6) * u * (3 + 4 * w0.str) : 0; var droop = u * u * 10 * (1 - d.lift); x = px + d.dx * len * u + nx * wob; y = top + d.dy * len * u + ny * wob + droop; var r = lerp(10, 5, u) * (1 + .1 * Math.sin(L.t * 14 - u * 9) * w0.str); var q = [x, y, r];
      if (px2) { var co = cols[Math.floor((i - 1) / 3) % 2], bands = [[-1, -.35, .8], [-.35, .3, 1.12], [.3, 1, .72]], up = nx * -.5 + ny * -.86 > 0 ? 1 : -1; for (j = 0; j < 3; j++) { var b = bands[j], l = b[2] * (up > 0 && j === 2 ? 1.2 : up < 0 && j === 0 ? 1.2 : 1), c = C(co[0] * l * g[0], co[1] * l * g[1], co[2] * l * g[2]); quad(px2[0] + nx * px2[2] * b[0], px2[1] + ny * px2[2] * b[0], q[0] + nx * q[2] * b[0], q[1] + ny * q[2] * b[0], q[0] + nx * q[2] * b[1], q[1] + ny * q[2] * b[1], px2[0] + nx * px2[2] * b[1], px2[1] + ny * px2[2] * b[1], uu, vv, uu, vv, c, c, c, c, 0); } } px2 = q; }
    P[0][0] = px + nx * 10.5; P[0][1] = top + ny * 10.5; P[1][0] = px - nx * 10.5; P[1][1] = top - ny * 10.5; for (i = 0; i < 2; i++) { P[i][2] = 2; P[i][3] = C(g[0] * .5, g[1] * .4, g[2] * .4); } strip(P, 2);
  }
  function hand() { return { x: W / 2, y: H - 62 }; }
  function drawReel2() { var h = hand(), f = Math.floor((((reelA / PI2) % 1) + 1) % 1 * 8) % 8, s = 92; spr('shadow', h.x + 10, H - 22, 96, { sy: .75, c: C(.1, .1, .3, .55) }); spr('reel' + f, h.x, h.y + 16, s, { c: G1(1.12, 1, .15) }); }
  var LP = []; for (z = 0; z < 34; z++) LP.push([0, 0, 0, 0]);
  /* the string: it sags when slack, straightens as it takes the pull, and hums when it is near its limit */
  function drawString(st, ks, kr) {
    var h = hand(), x1 = ks.x, y1 = ks.y, x0 = h.x + 4, y0 = h.y - 8, dx = x1 - x0, dy = y1 - y0, l = Math.sqrt(dx * dx + dy * dy) || 1, i, m = 30, u, sg = sag * l * 1.35, sd = st.az >= 0 ? -1 : 1, hum = G.motion ? sm(.5, 1, st.tN) * 2.2 : 0, nx = -dy / l, ny = dx / l, p, g = sky.night, w = Math.max(.75, 1.05), hot = sm(.7, 1, st.tN);
    if (st.ended === 'snap' && G.st) { /* it lets go and falls in loops */ var e = Math.min(1, eAge / 1.6), fall = e * e; for (i = 0; i < m; i++) { u = i / (m - 1); p = LP[i]; p[0] = x0 + dx * u * (1 - .35 * e) + Math.sin(u * 14 + eAge * 3) * 12 * u * e; p[1] = Math.min(y0 + (H - hy) * .02 + 10 - u * (H - hy) * .55, y0 + dy * u * (1 - fall) + fall * (Math.cos(u * 11) * 10 - u * (H - hy) * .5)); if (fall >= 1) p[1] += Math.sin(u * 20) * 4; p[2] = 1; p[3] = C(1, 1, 1, .85); } strip(LP, m, 'streak'); return null; }
    var mx = x0 + dx * .5 + sd * nx * sg * .6 + (G.st && !st.onGround ? w0.side * l * (.05 + .07 * gk()) : 0), my = y0 + dy * .5 + Math.abs(sg);
    for (i = 0; i < m; i++) { u = i / (m - 1); p = LP[i]; var a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u, v = Math.sin(u * 3.14) * Math.sin(u * 22 + L.t * 62) * hum + Math.sin(u * 3.14 * 2 - L.t * 7) * sagV * 6; p[0] = a * x0 + b * mx + c * x1 + nx * v; p[1] = a * y0 + b * my + c * y1 + ny * v; }
    for (i = 0; i < m; i++) { LP[i][2] = 3; LP[i][3] = C(.22, .16, .42, .55 * (1 - g * .5)); LP[i][1] += 1.2; } strip(LP, m, 'streak');
    for (i = 0; i < m; i++) { u = i / (m - 1); var gl0 = Math.exp(-Math.pow((u - .35 - .1 * Math.sin(L.t * .7)) * 9, 2)); LP[i][1] -= 1.2; LP[i][2] = w * lerp(2.4, 1.7, u) + gl0 * .6; LP[i][3] = C(1 + hot * .3, 1 - hot * .45, .95 - hot * .6, .95); } strip(LP, m, 'streak');
    return { x0: x0, y0: y0, mx: mx, my: my };
  }

  /* ---------------------------------------------------------------- the kite is cloth */
  var KP = { diamond: { a: '#e4452f', b: '#fff1d4', c: '#f4b43a', bows: [[1.1, .32, .22], [1.12, .78, .24], [1.1, 1.02, .86]], tail: [[1.12, .34, .22], [1.14, 1.04, .9]] },
    delta: { a: '#168a94', b: '#ffd25a', c: '#fff4dc', bows: [[1.14, .8, .28], [.2, .72, .78]], tail: [[.16, .66, .72], [1.14, .86, .4]] },
    box: { a: '#3767c4', b: '#fff1d4', c: '#ef5f4a', bows: [[1.1, .42, .32], [.4, .6, 1.1]], tail: [[.34, .56, 1.06], [1.14, 1.04, .9]] },
    sled: { a: '#8c55c8', b: '#ff8f5a', c: '#ffd968', bows: [[1.14, .62, .36], [.72, .46, 1.06]], tail: [[.74, .46, 1.04], [1.14, .74, .4]] },
    dragon: { a: '#1e9c5c', b: '#f6c23e', c: '#e4452f', bows: [], tail: [[.16, .82, .42], [1.14, .86, .28]] } };
  function paintCloth(id, px) {
    var c = document.createElement('canvas'), g = c.getContext('2d'), s = px / 2.2, i, k, p = KP[id] || KP.diamond, sh2 = KITE_SHAPE[id] || KITE_SHAPE.diamond, P = sh2.poly; c.width = c.height = px; g.translate(px / 2, px / 2); g.scale(s, -s); g.lineJoin = g.lineCap = 'round';
    var path = function (q) { g.beginPath(); q.forEach(function (v, j) { if (j) g.lineTo(v[0], v[1]); else g.moveTo(v[0], v[1]); }); g.closePath(); };
    var fill = function (q, col) { path(q); g.fillStyle = col; g.fill(); }, stitch = function (q, w) { g.save(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = w || .012; g.setLineDash([.035, .03]); g.beginPath(); q.forEach(function (v, j) { if (j) g.lineTo(v[0], v[1]); else g.moveTo(v[0], v[1]); }); g.stroke(); g.restore(); };
    var weave = function () { g.save(); g.globalCompositeOperation = 'source-atop'; for (i = 0; i < 90; i++) { g.strokeStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(60,20,60,.045)'; g.lineWidth = .012; g.beginPath(); g.moveTo(-1.1, -1.1 + i * .0245); g.lineTo(1.1, -1.1 + i * .0245 + .04); g.stroke(); g.beginPath(); g.moveTo(-1.1 + i * .0245, -1.1); g.lineTo(-1.1 + i * .0245, 1.1); g.stroke(); } g.restore(); };
    if (id === 'box') {
      [[.92, 1, p.a], [-.2, 0, p.b]].forEach(function (q, j) { var y = q[0], h = .7, d = .16; fill([[-.5, y - .02], [-.14, y + .1], [.5, y - .24], [.2, y - .3]], j ? '#c9b89c' : '#1f3f86'); fill([[-.5, y], [.16, y - .24], [.16, y - .24 - h], [-.5, y - h]], q[2]); fill([[.16, y - .24], [.5, y - .16], [.5, y - .16 - h], [.16, y - .24 - h]], j ? '#e6d2ae' : '#27509e');
        fill([[-.5, y - .3], [.16, y - .54], [.16, y - .66], [-.5, y - .42]], p.c); fill([[.16, y - .54], [.5, y - .46], [.5, y - .58], [.16, y - .66]], '#c94836'); stitch([[-.47, y - .04], [.13, y - .27]]); stitch([[-.47, y - h + .05], [.13, y - .24 - h + .05]]); }); weave();
      [[-.5, .96, -.94], [.16, .74, -1.12], [.5, .8, -1.04]].forEach(function (q) { g.strokeStyle = '#7a4a26'; g.lineWidth = .05; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[0], q[2]); g.stroke(); g.strokeStyle = '#d9a066'; g.lineWidth = .016; g.beginPath(); g.moveTo(q[0] - .01, q[1]); g.lineTo(q[0] - .01, q[2]); g.stroke(); });
    } else {
      g.save(); path(P); g.clip(); g.fillStyle = p.a; g.fillRect(-1.1, -1.1, 2.2, 2.2);
      if (id === 'diamond') { fill([[-1, .12], [0, .12], [0, -1.1], [-1, -1.1]], p.b); fill([[0, .12], [1, .12], [1, 1.1], [0, 1.1]], p.b); fill([[0, .12], [1, .12], [1, -1.1], [0, -1.1]], p.a);
        for (i = 0; i < 12; i++) { var a0 = i / 12 * PI2; fill([[Math.cos(a0) * .2, .12 + Math.sin(a0) * .2], [Math.cos(a0 + .17) * .37, .12 + Math.sin(a0 + .17) * .37], [Math.cos(a0 + .34) * .2, .12 + Math.sin(a0 + .34) * .2]], p.c); } g.fillStyle = p.c; g.beginPath(); g.arc(0, .12, .23, 0, PI2); g.fill(); g.fillStyle = '#ffd97a'; g.beginPath(); g.arc(-.03, .15, .16, 0, PI2); g.fill(); }
      if (id === 'delta') { for (i = -1; i <= 1; i += 2) { fill([[0, .62], [i * .95, -.72], [i * .74, -.62], [0, .3]], p.b); fill([[0, .12], [i * .55, -.52], [i * .38, -.45], [0, -.1]], p.c); } fill([[0, 1], [.2, .72], [0, .55], [-.2, .72]], '#ef5f4a'); }
      if (id === 'sled') { var cl = ['#ef5f4a', '#ff9f4a', '#ffd968', '#59b98a', '#3f8fd0', '#8c55c8']; for (i = 0; i < 6; i++) fill([[-.75 + i * .25, 1], [-.5 + i * .25, 1], [-.5 + i * .25 - (i - 2.5) * .06, -1], [-.75 + i * .25 - (i - 3) * .06, -1]], cl[i]); g.globalCompositeOperation = 'destination-out'; fill([[-.13, -.35], [.13, -.35], [0, -.12]], '#000'); g.globalCompositeOperation = 'source-over'; }
      if (id === 'dragon') { fill([[0, .05], [.5, .42], [0, .5], [-.5, .42]], p.b); for (i = -1; i <= 1; i += 2) { g.fillStyle = '#fff8e0'; g.beginPath(); g.ellipse(i * .19, .58, .115, .135, 0, 0, PI2); g.fill(); g.fillStyle = '#20202c'; g.beginPath(); g.arc(i * .175, .56, .062, 0, PI2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(i * .175 - .02, .585, .02, 0, PI2); g.fill(); fill([[i * .06, .84], [i * .3, .74], [i * .3, .8]], p.c); } fill([[-.1, .3], [.1, .3], [0, .1]], p.c); g.fillStyle = '#7c2015'; g.beginPath(); g.arc(-.06, .37, .02, 0, PI2); g.arc(.06, .37, .02, 0, PI2); g.fill(); }
      weave(); g.restore();
      /* folds where the cloth is drawn tight to the frame */
      g.save(); path(P); g.clip(); for (i = 0; i < 22; i++) { var q0 = P[i % P.length], ex = -q0[0] * .2 + (rnd(i) - .5) * .7, ey = q0[1] * .1 + (rnd(i + 30) - .5) * .7; var gd = g.createLinearGradient(q0[0], q0[1], ex, ey); gd.addColorStop(0, i % 2 ? 'rgba(255,255,255,.22)' : 'rgba(60,20,70,.2)'); gd.addColorStop(1, 'rgba(120,80,120,0)'); g.strokeStyle = gd; g.lineWidth = .03; g.beginPath(); g.moveTo(q0[0], q0[1]); g.quadraticCurveTo((q0[0] + ex) / 2 + .06, (q0[1] + ey) / 2, ex, ey); g.stroke(); } g.restore();
      path(P); g.strokeStyle = 'rgba(70,24,40,.62)'; g.lineWidth = .05; g.stroke(); path(P); g.strokeStyle = 'rgba(255,240,215,.5)'; g.lineWidth = .016; g.stroke(); g.save(); g.scale(.93, .93); stitch(P.concat([P[0]])); g.restore();
      sh2.spars.forEach(function (sp, j) { g.strokeStyle = 'rgba(60,20,50,.3)'; g.lineWidth = .075; g.beginPath(); g.moveTo(sp[0][0] + .02, sp[0][1] - .02); g.lineTo(sp[1][0] + .02, sp[1][1] - .02); g.stroke(); g.strokeStyle = '#8a5730'; g.lineWidth = .045; g.beginPath(); g.moveTo(sp[0][0], sp[0][1]); g.lineTo(sp[1][0], sp[1][1]); g.stroke(); g.strokeStyle = '#e2ad72'; g.lineWidth = .016; g.beginPath(); g.moveTo(sp[0][0] - .008, sp[0][1] + .008); g.lineTo(sp[1][0] - .008, sp[1][1] + .008); g.stroke(); });
    }
    return c;
  }
  L.mark = function (id, px) { return paintCloth(id, px); };
  var GN = 12, vz = [], vx = [], vy = [], vc = [];
  function drawCloth(st, k) {
    if (clothId !== st.kite.id) { cloth = tex(paintCloth(st.kite.id, 512), false, cloth); clothId = st.kite.id; } use(cloth);
    var i, j, o = 0, t = L.t, s = k.s, tn = clamp(st.tN, 0, 1.2), slack = k.limp !== undefined ? k.limp : clamp(1.15 - tn * 1.3, .12, 1.1), x, y, e, ax, H1 = GN + 1, cs = Math.cos(k.h), sn = Math.sin(k.h), shud = st.strain && G.motion ? 1 : 0, yaw = Math.cos(k.roll || 0), g = sky.kt, box = st.kite.id === 'box', cy = st.kite.id === 'dragon' ? .42 : .12, fr = G.motion ? 1 : 0;
    for (j = 0; j <= GN; j++) for (i = 0; i <= GN; i++, o++) { x = -1.1 + 2.2 * i / GN; y = 1.1 - 2.2 * j / GN; ax = Math.abs(x);
      e = box ? .12 : Math.min(1, ax * 2.2) * (.35 + .65 * Math.min(1, Math.abs(y - cy) * 2.2)); var bil = box ? .1 * Math.cos(x * 2) : (.34 * (.35 + tn + .35 * gk()) * Math.sin(Math.min(1, ax * 1.5) * 3.14) * Math.max(0, 1 - Math.abs(y - cy) * .7));
      vz[o] = -bil + e * fr * (slack * (.12 * Math.sin(ax * 7 - y * 5 - t * 15) + .06 * Math.sin(ax * 13 + y * 9 - t * 24)) + .035 * Math.sin(ax * 9 - t * 31) * (.4 + tn) + shud * .05 * Math.sin(y * 21 + t * 90)) + (k.crush || 0) * .28 * e * Math.sin(ax * 11 + y * 13); }
    for (j = 0, o = 0; j <= GN; j++) for (i = 0; i <= GN; i++, o++) { x = -1.1 + 2.2 * i / GN; y = 1.1 - 2.2 * j / GN; var zz = vz[o], zx = (vz[i < GN ? o + 1 : o] - vz[i ? o - 1 : o]) / (i && i < GN ? .367 : .183), zy = (vz[j ? o - H1 : o] - vz[j < GN ? o + H1 : o]) / (j && j < GN ? .367 : .183);
      var X = (x * (yaw - Math.abs(zz) * .42) + zz * Math.sin(k.roll || 0) * 1.4), Y = y * (k.flat || 1) + zz * .34; vx[o] = k.x + (X * cs + Y * sn) * s; vy[o] = k.y + (X * sn - Y * cs) * s * (k.sq || 1);
      var wx = -zx * cs - zy * sn, wy = -zx * sn + zy * cs, lt = clamp(.94 + (wx * -.42 + wy * -.5) * .62 - (k.dim || 0), .42, 1.5), sp = Math.max(0, lt - 1.16) * .5; vc[o] = C(g[0] * lt + sp, g[1] * lerp(lt, .97, lt < .94 ? .06 : 0) + sp, g[2] * lerp(lt, 1, lt < .94 ? .2 : 0) + sp * .8, k.a === undefined ? 1 : k.a); }
    for (j = 0; j < GN; j++) for (i = 0; i < GN; i++) { o = j * H1 + i; quad(vx[o], vy[o], vx[o + 1], vy[o + 1], vx[o + 1 + H1], vy[o + 1 + H1], vx[o + H1], vy[o + H1], i / GN, j / GN, (i + 1) / GN, (j + 1) / GN, vc[o], vc[o + 1], vc[o + 1 + H1], vc[o + H1], 0); }
  }
  var TX = [], TY = [], RP = []; for (z = 0; z < 80; z++) RP.push([0, 0, 0, 0]);
  /* the tail: the physics' own chain, smoothed, with a wave running down it and the ribbon turning over as it goes */
  function drawTail2(st, k, gy) {
    var pts = vtOf === st.tail ? VT : st.tail.pts, N = pts.length, tl = st.kite.tailLen + (st.doodad.tailAdd || 0), sc = k.s * (st.kite.id === 'dragon' ? 5.6 : 6.6) / st.kite.tailLen, i, j, m = 0, dd = VIEW.hide.indexOf('doodad') < 0 ? st.doodad.id : 'none', serp = st.kite.id === 'dragon', pal = KP[st.kite.id] || KP.diamond, sub = 4, u, g = sky.kt, t = L.t, fr = G.motion ? 1 : 0;
    var bx = pts[0].u, by = pts[0].w, sh2 = KITE_SHAPE[st.kite.id], at = sh2.tailAt || (st.kite.id === 'box' ? [-.17, -1.02] : st.kite.id === 'dragon' ? [0, .08] : sh2.poly[2]), cs = Math.cos(k.h), sn = Math.sin(k.h), ox = k.x + (at[0] * cs + at[1] * (k.flat || 1) * sn) * k.s, oy = k.y + (at[0] * sn - at[1] * (k.flat || 1) * cs) * k.s * (k.sq || 1);
    for (i = 0; i < N; i++) { var px = ox + (pts[i].u - bx) * sc, py = oy - (pts[i].w - by) * sc; if (k.off) { px += k.off[0] * i; py += k.off[1] * i; } TX[i] = px; TY[i] = py; }
    for (var ps = 0; ps < 2; ps++) for (i = 1; i < N - 1; i++) { TX[i] = TX[i] * .5 + (TX[i - 1] + TX[i + 1]) * .25; TY[i] = TY[i] * .5 + (TY[i - 1] + TY[i + 1]) * .25; }
    for (i = 0; i < N - 1; i++) for (j = 0; j < sub; j++) { var f = j / sub, p0 = Math.max(0, i - 1), p2 = i + 1, p3 = Math.min(N - 1, i + 2), f2 = f * f, f3 = f2 * f; var cr = function (A0) { return .5 * (2 * A0[i] + (A0[p2] - A0[p0]) * f + (2 * A0[p0] - 5 * A0[i] + 4 * A0[p2] - A0[p3]) * f2 + (3 * A0[i] - A0[p0] - 3 * A0[p2] + A0[p3]) * f3); }; SP[m][0] = cr(TX); SP[m][1] = cr(TY); m++; }
    SP[m][0] = TX[N - 1]; SP[m][1] = TY[N - 1]; m++;
    var wind = (.35 + w0.str * (1 + w0.g)) * fr * (st.snagged ? .4 : 1) * (k.calm === undefined ? 1 : k.calm);
    for (i = 1; i < m; i++) { u = i / (m - 1); var dx = SP[Math.min(m - 1, i + 1)][0] - SP[i - 1][0], dy = SP[Math.min(m - 1, i + 1)][1] - SP[i - 1][1], l = Math.sqrt(dx * dx + dy * dy) || 1, wv = (Math.sin(u * 10 - t * 7.5) * .22 + Math.sin(u * 19 - t * 12) * (.06 + .07 * gk())) * k.s * Math.min(1, u * 2.4) * wind; RP[i][0] = SP[i][0] - dy / l * wv; RP[i][1] = SP[i][1] + dx / l * wv; } RP[0][0] = SP[0][0]; RP[0][1] = SP[0][1];
    /* on the grass it lies down in curves */
    if (gy !== null) for (i = 0; i < m; i++) if (RP[i][1] > gy) { var ov = RP[i][1] - gy; RP[i][1] = gy + ov * .17 + Math.sin(ov * .045) * 5; RP[i][0] += (w0.side >= 0 ? 1 : -1) * ov * .55 + Math.sin(ov * .035) * k.s * .3; }
    if (k.lie) for (i = 1; i < m; i++) { u = i / (m - 1); RP[i][1] = lerp(RP[i][1], gy + Math.sin(i * .42) * k.s * .07 - k.s * .04, k.lie * Math.min(1, u * 5)); }
    var wb = k.s * (serp ? .3 : .165), add = tl > st.kite.tailLen ? st.kite.tailLen / tl : 2;
    var ribbon = function (off, ph, cols, wm, from) { var Q = SP, q, nseg; for (i = 0; i < m; i++) { u = i / (m - 1); var a = u * 9 - t * 5.2 * fr + ph, tw = serp ? 1 : Math.cos(a) * .8 + .2 * Math.cos(a * 2.3), w = Math.max(.75, wb * wm * (1 - .62 * u) * (serp ? 1 : .46 + .54 * Math.abs(tw))), ci = Math.floor(u * (serp ? 15 : 6.99)) % cols.length, co = u > add ? [[.5, .86, .36], [1.14, 1.04, .9]][Math.floor(u * 12) % 2] : cols[ci], l2 = serp ? .82 + .3 * Math.sin(u * 47) : tw > 0 ? .9 + .3 * tw : .74 + .14 * -tw; q = Q[i]; q[0] = RP[i][0] + off * Math.sin(u * 8 - t * 6 + ph) * u; q[1] = RP[i][1] + off * .6 * Math.cos(u * 7 - t * 5 + ph) * u; q[2] = w; var bk = tw > 0 || serp ? 1 : .9; q[3] = C(co[0] * l2 * g[0], co[1] * l2 * g[1] * bk, co[2] * l2 * g[2] * bk * bk); } strip(Q, m); };
    if (dd === 'streamers') { ribbon(k.s * .34, 1.6, [[1.14, .8, .28]], .8); ribbon(-k.s * .34, 3.4, [[.42, .8, .36]], .8); }
    if (serp) { use(bits); for (i = 4; i < m - 3; i += 4) { var pp = RP[i], qq = RP[i + 3], ddx = qq[0] - pp[0], ddy = qq[1] - pp[1], ll = Math.sqrt(ddx * ddx + ddy * ddy) || 1, sd = i % 8 ? 1 : -1, fl = wb * (1 - .6 * i / m) * 2.1, cc = C(1.14 * g[0], .72 * g[1], .22 * g[2]), wa = A.s.white, uu = (wa[0] + 4) / A.w, vv = (wa[1] + 4) / A.h, tx0 = (pp[0] + qq[0]) / 2 - ddy / ll * sd * fl - ddx * .5, ty0 = (pp[1] + qq[1]) / 2 + ddx / ll * sd * fl - ddy * .5; quad(pp[0], pp[1], tx0, ty0, qq[0], qq[1], (pp[0] + qq[0]) / 2, (pp[1] + qq[1]) / 2, uu, vv, uu, vv, cc, C(1.2 * g[0], .5 * g[1], .15 * g[2]), cc, cc, 0); } }
    if (!serp) for (i = 0; i < m; i++) { u = i / (m - 1); SP[i][0] = RP[i][0] + 1; SP[i][1] = RP[i][1] + 1.6; SP[i][2] = Math.max(1.4, wb * (1 - .62 * u) * .95 + 1); SP[i][3] = C(.3, .12, .3, .3); } if (!serp) strip(SP, m);
    ribbon(0, 0, pal.tail, 1);
    if (!serp) for (i = 0; i < 6; i++) { j = Math.round(m * (.13 + i * .152)); if (j >= m - 1) break; var r = Math.atan2(RP[j + 1][1] - RP[j - 1][1], RP[j + 1][0] - RP[j - 1][0]) + Math.PI / 2, co2 = pal.bows[i % pal.bows.length]; spr('bow', RP[j][0], RP[j][1], k.s * .56 * (1 - i * .075), { rot: r + Math.sin(t * 9 - i) * .22 * fr, sy: .85 + .2 * Math.sin(t * 11 - i * 1.4) * fr, c: C(co2[0] * g[0], co2[1] * g[1], co2[2] * g[2]) }); }
    else { var T1 = RP[m - 1], T0 = RP[m - 4], ta = Math.atan2(T1[1] - T0[1], T1[0] - T0[0]); spr('bow', T1[0], T1[1], k.s * .7, { rot: ta + Math.PI / 2, c: C(1.14 * g[0], .5 * g[1], .2 * g[2]) }); }
    if (st.t - st.crackT < .22 && G.motion) { var ca = (st.t - st.crackT) / .22; spr('star', RP[m - 1][0], RP[m - 1][1], k.s * (.5 + ca), { rot: ca, c: C(1.2, 1.15, .9, 1 - ca), d: D(0, 0, 0, 1) }); }
    return RP[m - 1];
  }
  function groundY(z) { return hy + 1.6 / Math.max(4, z) * VIEW.elPx; }
  /* where the kite is drawn: the flight's own place, and after the flight what a kite would do next */
  function pose(st, ks) {
    var k = { x: ks.x, y: ks.y, s: ks.size, h: st.heading, roll: roll, flat: 1 }, M = Math.min(W, H * 1.1), z = st.L * Math.cos(st.el), dgn = st.kite.id === 'dragon' ? 1.32 : 1, gy = groundY(z) + bend(ks.x), e = eAge;
    if (!G.st) { var wide = W > H * 1.15; k.s = M * (wide ? .17 : .165); k.x = W * (wide ? .3 : .64) + (st.az - st.veer) * W * .22 + Math.sin(L.t * .5) * W * .03; k.y = H * (wide ? .36 : .36) + Math.sin(L.t * .8) * H * .014 - (st.el - .85) * H * .1; k.h = clamp(wrapPi(st.heading), -.7, .7) + .12; k.gy = null; return k; }
    k.s *= dgn; k.gy = gy + k.s * .12; k.lift = clamp((altitude(st) - 3) / 9, 0, 1); if (!st.ended) k.gy += k.lift * k.lift * H * .4;
    if (st.onGround && !st.ended) { k.h = (G.motion ? Math.sin(L.t * 2.1) * .05 + Math.sin(L.t * 5.7) * .02 * (1 + w0.g) : 0) + w0.side * .1 + (st.hold ? Math.sin(L.t * 23) * .02 : 0); k.limp = .8; k.calm = .5; }
    if (st.ended === 'snap') { /* it flutters off over the trees */ var u = e * .34, dir = endAt ? endAt.dir : 1, far = 1 / (1 + u * 1.5); k.x = ks.x + dir * W * (.1 * u + .11 * u * u) + Math.sin(e * 2.1) * 26 * far; k.y = Math.min(hy - 4, ks.y + H * (.02 * Math.sin(e * 3) + .055 * u * u - .05 * Math.sin(Math.min(3.14, e * 1.4)))); k.s *= far; k.h = st.heading + Math.sin(e * 2.3) * 1.1 + e * .5 * dir; k.limp = 1.3; k.roll = Math.sin(e * 3.1) * 1.1; k.a = 1 - sm(4.4, 6.5, u * 1.4); k.gy = null; }
    else if (st.ended && st.ended !== 'daily') {
      var alt = endAt ? endAt.alt : 0, T = .55 + Math.min(1.2, alt / 34), v = clamp(e / T, 0, 1), dr = st.az < 0 ? -1 : 1, x1 = clamp(ks.x + dr * k.s * .6 * (alt > 3 ? 1.4 : .5), W * .52, W * .7), gz = hy + (H - hy) * (W > H * 1.15 ? .02 : .2) + bend(x1), fall = alt > 3 ? v * v * (3 - 2 * v) : v * v, af = Math.max(0, e - T), tp = sm(.12, .44, af), b = af > .3 ? Math.exp(-(af - .3) * 6) * Math.abs(Math.sin((af - .3) * 11)) : 0, soft = st.ended === 'clean' ? 1 : 0;
      /* it comes in on its nose, stands there for a blink, then topples flat, bounces once and settles */
      k.s *= lerp(1, Math.max(1, M * .21 / k.s), v); k.x = lerp(ks.x, x1, v) + Math.sin(v * 9) * k.s * .55 * (1 - v) * (alt > 3 ? 1 : 0) + dr * tp * k.s * .35; k.y = lerp(ks.y, gz - k.s * lerp(.78, .45, soft), fall) + k.s * lerp(.68, .35, soft) * tp - b * k.s * .3;
      var hN = soft ? dr * .5 : dr * 2.75, hTo = soft ? dr * 1.05 : dr * 1.95; k.h = lerp(lerp(st.heading, hN, sm(.1, .95, v)), hTo, tp) + Math.sin(v * 8) * .3 * (1 - v) + b * .22 * dr; k.sq = lerp(1, .48, tp) + b * .3; k.flat = 1 - .34 * Math.exp(-af * 9) * (af > 0 ? 1 : 0) * (soft ? .4 : 1) - .12 * b; k.crush = af > 0 ? Math.exp(-af * 3.2) : 0; k.limp = lerp(1.2, .3, sm(.2, 1.4, af)); k.roll = 0; k.down = v; k.gy = gz + k.s * .08; k.calm = lerp(1, .15, sm(.2, 1.3, af)); L.imp = af; k.lie = sm(.15, 1.2, af);
      L.end = { x: x1, gy: gz, s: k.s, T: T };
    }
    if (G.motion && !st.ended && !st.onGround && !st.snagged) { k.x += w0.side * gk() * M * .045; k.h += w0.side * gk() * .09 + Math.sin(L.t * 13) * .03 * gk(); }
    if (st.snagged && G.motion) { k.h += Math.sin(L.t * 9) * .12; k.limp = 1; }
    return k;
  }
  function drawRobin(k) { /* someone comes to look */
    var e = eAge - L.end.T - .9; if (e < 0) return; var d = k.x > W * .6 ? -1 : 1, u = clamp(e / 1.5, 0, 1), hop = Math.abs(Math.sin(u * 3.14 * 4)), x = k.x + d * lerp(W * .42, k.s * .72, u), y = k.gy + 6 - hop * 16 * (u < 1 ? 1 : 0) - sm(.8, 1, u) * k.s * .1, look = u >= 1 && Math.sin(e * 1.3) > .5; spr('shadow', x, k.gy + 8, k.s * .55, { sy: .5, c: C(.1, .1, .3, .4) }); spr(u < 1 && hop > .3 ? 'robin1' : 'robin0', x, y, k.s * .44, { ay: 1, flip: (d > 0) !== look, sy: u >= 1 ? 1 + Math.sin(e * 7) * .02 : 1, c: G1(1.1, 1, .25) });
  }
  L.kitePose = function (st, ks) { hy = H * VIEW.horizon; return pose(st, ks); };
  L.render = function () {
    var kk = G.motion ? (L.kick || 0) : 0; if (kk > 0 || L.kicked) { cv.style.transform = kk > 0 ? 'translate(' + (Math.sin(kk * 26) * kk * 5).toFixed(1) + 'px,' + (Math.sin(kk * 19 + 1) * kk * 9).toFixed(1) + 'px) scale(1.025)' : ''; L.kicked = kk > 0; }
    var st = G.st || L.demo, ks; if (!gl) return; L.draws = L.quads = 0; light(VIEW.hour); if (!st) st = L.demo = newFlight({ mood: 'fresh', seed: 7, kite: G.save.kite, L: 24, el: .72, launched: true, mabel: false });
    hy = H * VIEW.horizon; az = G.st ? st.az : Math.sin(L.t * .1) * .3; drawSky(st); if (!bits) { flush(); return; }
    drawLand(st); if (!(lands[L.season] && lands[L.season].t)) { flush(); return; }
    birds(st); drawPatch(st); drawFronts(); drawGrass(st, 0, .24); drawTree(st);
    var M = Math.min(W, H * 1.1), gh = H - hy, hx = W * .15, hyy = hy + gh * .4; if (L.season !== 'winter') { spr('shadow', hx + 6, hyy + 1, M * .15, { sy: .6, c: C(.1, .12, .25, .5) }); spr('hat', hx, hyy, M * .13, { ay: .85, rot: Math.sin(L.t * 2.2) * .03 * (1 + w0.g * 2), c: G1(1.08) }); }
    spr('shadow', W * .88 + 5, hy + gh * .5, M * .28, { sy: .6, c: C(.1, .12, .25, .45) }); spr('basket', W * .88, hy + gh * .49, M * .25, { ay: .8, c: G1(1.08) });
    ks = kiteScreen(st); var k = pose(st, ks), up = 1;
    if (VIEW.hide.indexOf('kite') < 0 && G.st && st.ended !== 'snap' && !st.snagged) { var sg0 = groundY(st.L * Math.cos(st.el)) + bend(k.x); if (st.ended) sg0 = k.gy; up = clamp((sg0 - k.y) / (H * .5), 0, 1); if (up < .98) spr('shadow', k.x + 10 + up * 60, sg0 + k.s * .06, k.s * lerp(1.9, 1, up), { sy: .7, c: C(.08, .08, .28, .5 * (1 - up)) }); }
    drawGrass(st, .24, .8); var low = k.down > 0;
    if (VIEW.hide.indexOf('sock') < 0 && G.st) drawSock2(st); if (G.st && G.screen !== 'end') drawReel2();
    if (low) { cloths(); drawGrass(st, .8, 9); } else { drawGrass(st, .8, 9); cloths(); }
    function cloths() {
      var p = null, bz = KITE_PAINT[st.kite.id] || KITE_PAINT.diamond, cs = Math.cos(k.h), sn = Math.sin(k.h), at = function (q) { return [k.x + (q[0] * cs + q[1] * k.flat * sn) * k.s, k.y + (q[0] * sn - q[1] * k.flat * cs) * k.s]; }, tow = at([0, .3]);
      if (!st.ended || st.ended === 'daily' || st.ended === 'snap') { p = drawString(st, { x: tow[0], y: tow[1] + k.s * .16 }, k); }
      else { var h1 = hand(), qn = 24; for (var qi = 0; qi < qn; qi++) { var qu = qi / (qn - 1), tq = Math.min(1, eAge / .9), sx0 = lerp(h1.x + 4, tow[0], qu), sy0 = lerp(h1.y - 8, tow[1], qu); LP[qi][0] = sx0 + Math.sin(qu * 9 + 1) * 26 * tq * Math.sin(qu * 3.14); LP[qi][1] = sy0 + Math.sin(qu * 3.14) * H * .05 * tq; LP[qi][2] = 1.7; LP[qi][3] = C(1, 1, .95, G.screen === 'end' ? .45 : .8); } strip(LP, qn, 'streak'); }
      var tip = VIEW.hide.indexOf('tail') < 0 && (k.a === undefined || k.a > .4) ? drawTail2(st, k, k.gy) : null; L.tip = tip; if (VIEW.hide.indexOf('kite') < 0) { drawCloth(st, k); if (p) bz.bridle.forEach(function (q) { var a = at(q); SP[0][0] = a[0]; SP[0][1] = a[1]; SP[1][0] = tow[0]; SP[1][1] = tow[1] + k.s * .16; SP[0][2] = SP[1][2] = 1; SP[0][3] = SP[1][3] = C(1.1, 1.05, .95, .8); strip(SP, 2, 'streak'); }); }
      L.line = p; L.k = k; if (st.ended && st.ended !== 'snap' && st.ended !== 'daily' && G.st && L.end) drawRobin(k);
    }
    if (G.motion) drawStreaks(); drawPuffs(); drawAir();
    if (st.strain && !st.ended && G.motion && G.st) { var sa = .3 + .14 * Math.sin(st.t * 40), c = C(1.3, .35, .1, sa), z0 = C(1.3, .35, .1, 0), a = A.s.white, uu = (a[0] + 4) / A.w, vv = (a[1] + 4) / A.h, b = 34; use(bits); quad(0, 0, W, 0, W, b, 0, b, uu, vv, uu, vv, c, c, z0, z0, 0); quad(0, H - b, W, H - b, W, H, 0, H, uu, vv, uu, vv, z0, z0, c, c, 0); quad(0, 0, b, 0, b, H, 0, H, uu, vv, uu, vv, c, z0, z0, c, 0); quad(W - b, 0, W, 0, W, H, W - b, H, uu, vv, uu, vv, z0, c, c, z0, 0); }
    flush();
  };
  return L;
})();
