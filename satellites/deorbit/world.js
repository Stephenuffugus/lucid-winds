/* DEORBIT renderer. Reads engine state and events, never writes to the engine.
   One scene, drawn once per player: each view puts its own planet up front and the
   other one out by the star, so a split screen is two passes over the same scene. */
import * as THREE from './lib/three.module.min.js';
import { MAX, IRON, Q, PIECES, TUNE } from './engine.js?v=20261229b';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PIQ = Math.PI / 4, TILT = 60 * Math.PI / 180, ELEV = 26 * Math.PI / 180;
export const LANDS = [null, '#2f8dff', '#35b558', '#f4b23c', '#9a5cff', '#8ee3ff', '#ee5236', '#ff86bd', '#4a4152'];
const COL = LANDS.map(c => c && new THREE.Color(c));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const hash = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- block shape, in cell space: s along facing, t along right, w up ---------- */
function shape() {
  const pts = [], shade = [], S = 3, g = 0.03, bv = 0.085, h = 0.8;
  const tri = (a, b, c, k) => {
    // cell space is right handed as (t, s, w): flip any triangle that faces inward
    const p = [a, b, c].map(q => V(q[1], q[0], q[2])), n = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0]));
    const m = p[0].clone().add(p[1]).add(p[2]).divideScalar(3).sub(V(.5, .5, .45));
    for (const q of n.dot(m) < 0 ? [a, c, b] : [a, b, c]) { pts.push(q); shade.push(typeof k === 'function' ? k(q) : k); }
  };
  const quad = (a, b, c, d, k) => { tri(a, b, c, k); tri(a, c, d, k); };
  const top = (i, j) => { const lo = g + bv, r = 1 - 2 * lo, e = i === 0 || j === 0 || i === S || j === S; return [lo + r * i / S, lo + r * j / S, 1 + (e ? 0 : (hash(i * 7 + j) - .3) * .16)]; };
  for (let i = 0; i < S; i++) for (let j = 0; j < S; j++) quad(top(i, j), top(i + 1, j), top(i + 1, j + 1), top(i, j + 1), .94 + hash(i * 3 + j + 9) * .12);
  const side = [(k, i, w) => [i + k * (1 - 2 * i), i, w], (k, i, w) => [i + k * (1 - 2 * i), 1 - i, w], (k, i, w) => [i, i + k * (1 - 2 * i), w], (k, i, w) => [1 - i, i + k * (1 - 2 * i), w]];
  for (const f of side) for (let j = 0; j < S; j++) {
    const a = j / S, b = (j + 1) / S;
    quad(f(a, g, h), f(b, g, h), f(b, g + bv, 1), f(a, g + bv, 1), 1.16);
    quad(f(a, g, 0), f(b, g, 0), f(b, g, h), f(a, g, h), q => q[2] > .1 ? .66 : .34);
  }
  return { pts, shade };
}
function frameShape(o, i) {                 // a flat square outline, for ghosts and gaps
  const pts = [], S = 3;
  const e = [k => [[o + k * (1 - 2 * o), o], [i + k * (1 - 2 * i), i]], k => [[o + k * (1 - 2 * o), 1 - o], [i + k * (1 - 2 * i), 1 - i]], k => [[o, o + k * (1 - 2 * o)], [i, i + k * (1 - 2 * i)]], k => [[1 - o, o + k * (1 - 2 * o)], [1 - i, i + k * (1 - 2 * i)]]];
  for (const f of e) for (let j = 0; j < S; j++) { const [a, b] = f(j / S), [c, d] = f((j + 1) / S); pts.push(a, b, d, a, d, c); }
  return pts;
}
const SHAPE = shape(), FRAME = frameShape(.04, .15), GAP = frameShape(.13, .34);

function dirOf(N, f, s, t, out) {
  const a = Math.tan(((f.a + s) / N * 2 - 1) * PIQ), b = Math.tan(((f.b + t) / N * 2 - 1) * PIQ);
  return out.set(f.n[0] + f.u[0] * a + f.r[0] * b, f.n[1] + f.u[1] * a + f.r[1] * b, f.n[2] + f.u[2] * a + f.r[2] * b).normalize();
}
const corners = (N, f) => [[0, 0], [1, 0], [1, 1], [0, 1]].map(c => dirOf(N, f, c[0], c[1], V()));
const _a = V(), _b = V(), _c = V();
function bil(c, s, t, out) { _a.copy(c[0]).lerp(c[1], s); _b.copy(c[3]).lerp(c[2], s); return out.copy(_a).lerp(_b, t).normalize(); }

/* ---------- little things that grow on the land ---------- */
function merge(parts) {
  const pos = [], nor = [], col = [];
  for (const [g0, color, x, y, z, sc = 1, rx = 0, rz = 0] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone();
    g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), Array.isArray(sc) ? V(...sc) : V(sc, sc, sc)));
    g.deleteAttribute('normal'); g.computeVertexNormals();
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    const c = new THREE.Color(color); for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return o;
}
function props() {
  const cone = new THREE.ConeGeometry(1, 2, 6), cyl = new THREE.CylinderGeometry(1, 1, 1, 6), ico = new THREE.IcosahedronGeometry(1, 0), oct = new THREE.OctahedronGeometry(1, 0), ball = new THREE.IcosahedronGeometry(1, 1);
  const tree = (x, z, s) => [[cyl, '#7a4a2c', x, .1 * s, z, [.05 * s, .25 * s, .05 * s]], [cone, '#1f8f49', x, .38 * s, z, [.24 * s, .2 * s, .24 * s]], [cone, '#4fd06c', x, .6 * s, z, [.17 * s, .17 * s, .17 * s]]];
  return [null,
    merge([[ball, '#ffffff', -.2, .0, .1, [.3, .05, .09]], [ball, '#d8f0ff', .2, .0, -.18, [.22, .045, .07]], [ball, '#ffffff', .14, .0, .3, [.15, .04, .06]]]),
    merge([...tree(-.18, .1, 1), ...tree(.2, -.14, .82), ...tree(.12, .26, .62)]),
    merge([[cyl, '#2f9d57', 0, .22, 0, [.085, .5, .085]], [cyl, '#2f9d57', .14, .24, 0, [.05, .05, .05]], [cyl, '#38b465', .18, .32, 0, [.05, .2, .05]], [cyl, '#38b465', -.16, .27, 0, [.05, .16, .05]], [cyl, '#2f9d57', -.11, .2, 0, [.05, .05, .05]], [ico, '#d98a2b', .26, .04, .24, .08]]),
    merge([[oct, '#d9b8ff', 0, .24, 0, [.13, .42, .13], 0, .1], [oct, '#b483ff', .2, .14, .08, [.09, .27, .09], .1, -.45], [oct, '#f0dcff', -.18, .12, -.06, [.08, .22, .08], .1, .5]]),
    merge([[cone, '#ffffff', -.08, .22, 0, [.24, .24, .24]], [cone, '#8fd8f5', .2, .13, .12, [.15, .15, .15]], [cone, '#e8fbff', .08, .1, -.24, [.13, .12, .13]]]),
    merge([[cyl, '#b83420', 0, .1, 0, [.26, .22, .26]], [cyl, '#ff8a5c', 0, .23, 0, [.21, .07, .21]], [cyl, '#c9402a', .02, .32, 0, [.14, .14, .14]], [cyl, '#ffb088', .02, .41, 0, [.15, .04, .15]]]),
    merge([[cyl, '#8a5140', 0, .14, 0, [.05, .32, .05]], [ball, '#ff9ccb', 0, .4, 0, .2], [ball, '#ffd0e6', .14, .34, .07, .13], [ball, '#ff7ab4', -.13, .33, -.04, .13]]),
    merge([[ico, '#2c2534', -.05, .06, 0, [.28, .2, .25], .4, .2], [ico, '#ff7a1c', .16, .03, .14, .1, .2, .1], [ico, '#51465e', .2, .05, -.16, [.15, .13, .13], .1, .6], [ico, '#ffb83c', -.2, .02, .22, .07]])
  ];
}

/* ---------- shaders ---------- */
const NOISE = `float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p*=2.03;a*=.5;}return s;}`;
const VS = `varying vec3 vP;varying vec3 vN;varying vec3 vE;void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vE=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`;
const OUT = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`;
const coreMat = N => new THREE.ShaderMaterial({
  uniforms: { t: { value: 0 }, heat: { value: 0 }, N: { value: N } }, vertexShader: VS,
  fragmentShader: `uniform float t,heat,N;varying vec3 vP;varying vec3 vN;varying vec3 vE;${NOISE}
  void main(){vec3 p=normalize(vP),q=abs(p);vec2 c;if(q.x>q.y&&q.x>q.z)c=p.yz/q.x;else if(q.y>q.z)c=p.xz/q.y;else c=p.xy/q.z;
  c=(atan(c)*1.27324+1.)*.5*N;vec2 e=min(fract(c),1.-fract(c));float d=min(e.x,e.y);
  float n=fbm(p*4.+vec3(0,t*.05,0)),v=fbm(p*9.-vec3(t*.12));
  float line=smoothstep(.10+n*.05,.015,d),pool=smoothstep(.56-heat*.16,.72,v*.6+n*.55);
  vec3 rock=mix(vec3(.05,.022,.06),vec3(.17,.07,.12),n)*(.5+.7*max(0.,dot(vN,normalize(vec3(-.4,.7,.6)))));
  vec3 lava=mix(vec3(.62,.05,.012),vec3(1.5,.36,.04),v*.8+heat*.35);
  gl_FragColor=vec4(rock+lava*(line*(.75+.5*heat)+pool*.85),1.);${OUT}`
});
const starMat = () => new THREE.ShaderMaterial({
  uniforms: { t: { value: 0 }, flash: { value: 0 } }, vertexShader: VS,
  fragmentShader: `uniform float t,flash;varying vec3 vP;varying vec3 vN;varying vec3 vE;${NOISE}
  void main(){vec3 p=normalize(vP);float n=fbm(p*3.5+t*.08),m=fbm(p*8.-t*.15+n);float f=pow(1.-max(0.,dot(vN,vE)),1.6);
  vec3 c=mix(vec3(.75,.09,.01),vec3(1.7,.72,.10),clamp(m*1.7+n*.5-.45,0.,1.));gl_FragColor=vec4(c*(1.+f*.6)+flash*3.,1.);${OUT}`
});
const airMat = () => new THREE.ShaderMaterial({
  uniforms: { c: { value: new THREE.Color('#5fb8ff') }, k: { value: 1 } }, vertexShader: VS, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  fragmentShader: `uniform vec3 c;uniform float k;varying vec3 vP;varying vec3 vN;varying vec3 vE;void main(){float d=max(0.,dot(-vN,vE));gl_FragColor=vec4(c,pow(d,2.6)*1.15*k);${OUT}`
});
function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.55)'); g.addColorStop(.45, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}

/* ---------- sparks: one pooled point cloud per planet ---------- */
class Sparks {
  constructor(tex, n = 420) {
    this.n = n; this.i = 0; this.p = []; for (let i = 0; i < n; i++) this.p.push({ l: 0, m: 1, x: V(), v: V(), c: new THREE.Color(), s: 0 });
    const g = this.g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('size', new THREE.BufferAttribute(new Float32Array(n), 1));
    this.mat = new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, px: { value: 800 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float size;attribute vec3 color;varying vec3 vC;uniform float px;void main(){vC=color;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=size*length(modelMatrix[0].xyz)*px/-m.z;}`,
      fragmentShader: `uniform sampler2D map;varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.)*texture2D(map,gl_PointCoord).a;\n#include <colorspace_fragment>\n}` });
    this.o = new THREE.Points(g, this.mat); this.o.frustumCulled = false;
  }
  add(x, v, c, s, l) { const p = this.p[this.i = (this.i + 1) % this.n]; p.x.copy(x); p.v.copy(v); p.c.copy(c); p.s = s; p.l = p.m = l; }
  step(dt) {
    const P = this.g.attributes.position.array, C = this.g.attributes.color.array, S = this.g.attributes.size.array;
    this.p.forEach((p, i) => {
      if (p.l > 0) { p.l -= dt; p.x.addScaledVector(p.v, dt); p.v.multiplyScalar(1 - dt * 1.6); }
      const k = Math.max(0, p.l / p.m); P[i * 3] = p.x.x; P[i * 3 + 1] = p.x.y; P[i * 3 + 2] = p.x.z; C[i * 3] = p.c.r * k; C[i * 3 + 1] = p.c.g * k; C[i * 3 + 2] = p.c.b * k; S[i] = p.l > 0 ? p.s * (.4 + .6 * k) : 0;
    });
    for (const k of ['position', 'color', 'size']) this.g.attributes[k].needsUpdate = true;
  }
}

/* ---------- a planet ---------- */
class Ball {
  constructor(world, grid, i) {
    this.w = world; this.g = grid; this.i = i; const N = this.N = grid.N;
    this.root = new THREE.Group(); this.ball = new THREE.Group(); this.root.add(this.ball);
    this.core = new THREE.Mesh(world.sphere, coreMat(N)); this.core.scale.setScalar(.985); this.ball.add(this.core);
    this.air = new THREE.Mesh(world.sphere, airMat()); this.air.scale.setScalar(1.62); this.root.add(this.air);
    this.blocks = []; const f0 = { n: [0, 0, 1], u: [0, 1, 0], r: [1, 0, 0] };
    for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) {
      const pos = new Float32Array(SHAPE.pts.length * 3), col = new Float32Array(pos.length), d = V(), f = { ...f0, a, b };
      SHAPE.pts.forEach((p, k) => { dirOf(N, f, p[0], p[1], d).multiplyScalar(1 + p[2] * (Q - 1)); d.toArray(pos, k * 3); col.fill(SHAPE.shade[k], k * 3, k * 3 + 3); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
      const m = new THREE.InstancedMesh(g, world.blockMat, 6 * MAX); m.setColorAt(0, COL[1]); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0;
      this.blocks.push(m); this.ball.add(m);
    }
    this.props = world.props.map(g => { if (!g) return null; const m = new THREE.InstancedMesh(g, world.propMat, grid.C); m.frustumCulled = false; m.castShadow = true; m.count = 0; this.ball.add(m); return m; });
    // face basis and prop stand for every cell
    this.basis = grid.frames.map(f => new THREE.Matrix4().makeBasis(V(...f.r), V(...f.u), V(...f.n)));
    this.stand = grid.frames.map((f, k) => { const d = dirOf(N, f, .5, .5, V()); return { d, q: new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), hash(k) * 6.28)) }; });
    // falling piece, its ghost, the gaps to fill
    this.piece = []; for (let k = 0; k < 4; k++) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SHAPE.pts.length * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(SHAPE.pts.length * 3), 3)); const m = new THREE.Mesh(g, world.pieceMat); m.frustumCulled = false; m.castShadow = true; this.piece.push(m); this.ball.add(m); }
    this.ghost = this.frames(4, '#fff6dc'); this.gaps = this.frames(20, '#ffd23a');
    this.rocks = new THREE.InstancedMesh(world.rockGeo, world.rockMat, 80); this.rocks.frustumCulled = false; this.root.add(this.rocks);
    this.chunks = new THREE.InstancedMesh(world.chunkGeo, world.chunkMat, 120); this.chunks.setColorAt(0, COL[1]); this.chunks.frustumCulled = false; this.ball.add(this.chunks);
    this.bits = []; this.sparks = new Sparks(world.glow); this.ball.add(this.sparks.o);
    this.trail = new Sparks(world.glow, 260); this.root.add(this.trail.o);
    this.arrow = new THREE.Mesh(new THREE.ConeGeometry(.13, .3, 4), new THREE.MeshBasicMaterial({ color: '#ffc531' })); this.root.add(this.arrow);
    this.reset();
  }
  reset() { this.anim = new Map(); this.grow = new Float32Array(this.g.C).fill(1); this.land = null; this.kick = 0; this.kv = 0; this.q = null; this.heat = 0; this.shape = null; this.fallP = 0; this.root.visible = true; this.bits.length = 0; this.hot = []; }
  frames(n, color) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * FRAME.length * 3), 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .9, toneMapped: false, side: THREE.DoubleSide, depthWrite: false })); m.frustumCulled = false; this.ball.add(m); return m;
  }
  setFrames(mesh, list, F = FRAME) {                 // list of [corners, layer]
    const P = mesh.geometry.attributes.position.array; let k = 0;
    for (const [c, l] of list) { const r = Math.pow(Q, l) * 1.012; for (const p of F) { bil(c, p[0], p[1], _c).multiplyScalar(r); _c.toArray(P, k); k += 3; } }
    mesh.geometry.setDrawRange(0, k / 3); mesh.geometry.attributes.position.needsUpdate = true; mesh.visible = k > 0;
  }
  events(p) {
    const C = this.g.C;
    for (const e of p.ev) {
      if (e.e === 'lock') {
        for (const [l, c] of e.put) { this.anim.set(l * C + c, { from: e.from, t: 0, d: e.from - l > .5 ? .1 : .01 }); this.grow[c] = -.12; this.burst(c, l, COL[e.land], 4, .5); }
        this.kv -= e.from - e.l > 1 ? 2.6 : 1.1;
      } else if (e.e === 'rock') {
        this.anim.set(e.l * C + e.id, { from: e.l + 1.2, t: 0, d: .07 }); this.grow[e.id] = -.05; this.burst(e.id, Math.min(e.l, MAX - 1), new THREE.Color('#ff8a2a'), 9, 1.3); this.kv -= 1.5; this.w.shake = Math.max(this.w.shake, .5);
      } else if (e.e === 'clear') this.w.shake = Math.max(this.w.shake, .35 * e.bands.length);
      else if (e.e === 'quake') {
        for (const [c, l, w] of e.moves) { this.anim.set(w * C + c, { from: l, t: 0, d: .2 }); }
        for (const [l, c, land] of this.was || []) { this.burst(c, l, COL[land], 3, 1.6); this.chunk(c, l, land); this.grow[c] = 0; }
        this.was = null; this.kv += 3;
      }
      if (e.e === 'clear') this.was = e.cells;
    }
  }
  burst(c, l, color, n, v) {
    const d = this.stand[c].d, x = V();
    for (let i = 0; i < n; i++) { x.copy(d).multiplyScalar(Math.pow(Q, l + 1)).add(V(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(.3)); this.sparks.add(x, V().copy(d).multiplyScalar(v * (.4 + Math.random())).add(V(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(v)), color, .16 + Math.random() * .16, .35 + Math.random() * .4); }
  }
  chunk(c, l, land) { if (this.bits.length > 116) return; const d = this.stand[c].d; for (let i = 0; i < 2; i++) this.bits.push({ x: d.clone().multiplyScalar(Math.pow(Q, l + .5)), v: d.clone().multiplyScalar(2.2 + Math.random() * 2).add(V(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(2)), r: Math.random() * 6, l: .9 + Math.random() * .4, land, s: .07 + Math.random() * .08 }); }

  step(p, dt, T) {
    const g = this.g, C = g.C, N = this.N, M = this.M || (this.M = new THREE.Matrix4()), S = this.S || (this.S = new THREE.Matrix4()), col = new THREE.Color();
    const load = clamp(p.load()); this.heat += (load - this.heat) * Math.min(1, dt * 3);
    const danger = clamp((this.heat - .7) / .3);
    this.core.material.uniforms.t.value = T; this.core.material.uniforms.heat.value = this.heat;
    this.air.material.uniforms.c.value.set('#4fb4ff').lerp(col.set('#ff3a1e'), clamp((this.heat - .35) * 1.7)); this.air.material.uniforms.k.value = .8 + danger * (.5 + .5 * Math.sin(T * 9));
    // bounce
    this.kv += (-this.kick * 190 - this.kv * 15) * dt; this.kick += this.kv * dt; this.ball.position.y = this.kick * .8;
    // which bands are nearly there
    const hot = []; for (let l = 0; l < MAX; l++) for (let b = 0; b < g.bands.length; b++) { let n = 0; for (const c of g.bands[b]) if (p.cells[l * C + c]) n++; if (n >= 4 * N * .56 && n < 4 * N) hot.push([n, l, b]); }
    hot.sort((x, y) => y[0] - x[0]); hot.length = Math.min(hot.length, 2); this.hot = hot;
    const gl = [], seen = new Set(); let lead = null;
    for (const [, l, b] of hot) for (const c of g.bands[b]) if (!p.cells[l * C + c] && !seen.has(l * C + c) && gl.length < 20) { seen.add(l * C + c); gl.push([this.cor(c), l]); if (!lead) lead = []; if (b === hot[0][2] && l === hot[0][1]) lead.push(c); }
    this.setFrames(this.gaps, gl, GAP); this.gaps.material.opacity = .88 + .12 * Math.sin(T * 4.5); this.lead = lead;
    const wave = new Map(); for (const [, l, b] of hot) g.bands[b].forEach((c, k) => { const w = Math.pow(.5 + .5 * Math.sin(k / (4 * N) * 12.57 - T * 5), 6); wave.set(l * C + c, Math.max(w, wave.get(l * C + c) || 0)); });
    // blocks
    const cp = p.state === 'clear' ? 1 - clamp(p.t / TUNE.clearT) : 0;
    this.blocks.forEach(m => m.count = 0);
    for (let i = 0; i < p.cells.length; i++) {
      const v = p.cells[i]; if (!v) continue;
      const c = i % C, l = (i - c) / C, f = g.frames[c], m = this.blocks[f.a * N + f.b]; let y = l; const an = this.anim.get(i);
      if (an) { an.t += dt; const k = clamp(an.t / an.d); y = an.from + (l - an.from) * k * k; if (k >= 1) this.anim.delete(i); }
      const doom = p.doomed && p.doomed.has(i); let s = Math.pow(Q, y); if (doom) s *= 1 + .1 * cp * cp;
      M.copy(this.basis[c]).multiply(S.makeScale(s, s, s)); m.setMatrixAt(m.count, M);
      col.copy(COL[v]).multiplyScalar(.9 + hash(i * 1.7) * .2);
      if (doom) col.lerp(new THREE.Color(4, 3.1, 1.6), cp); else if (wave.has(i)) { const w = wave.get(i); col.multiplyScalar(1 + w * .5); col.r += w * .5; col.g += w * .36; col.b += w * .1; }
      m.setColorAt(m.count++, col);
    }
    this.blocks.forEach(m => { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; });
    // props on whatever is on top
    this.props.forEach(m => m && (m.count = 0)); const pos = V(), sc = V();
    for (let c = 0; c < C; c++) {
      const t = p.top(c); if (!t) continue; const i = (t - 1) * C + c, m = this.props[p.cells[i]]; if (this.anim.has(i)) { this.grow[c] = Math.min(this.grow[c], 0); continue; }
      this.grow[c] = Math.min(1, this.grow[c] + dt * 3.2); const k = this.grow[c]; if (k <= 0) continue;
      const e = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2), r = Math.pow(Q, t), z = r * e * (3.4 / N) * .44 * (p.doomed && p.doomed.has(i) ? 1 - cp : 1);
      m.setMatrixAt(m.count++, M.compose(pos.copy(this.stand[c].d).multiplyScalar(r * 1.004), this.stand[c].q, sc.set(z, z, z)));
    }
    this.props.forEach(m => m && (m.instanceMatrix.needsUpdate = true));
    this.stepPiece(p, dt); this.stepView(p, dt); this.stepBits(dt); this.sparks.step(dt); this.trail.step(dt);
  }
  cor(c) { const k = this.cc || (this.cc = []); return k[c] || (k[c] = corners(this.N, this.g.frames[c])); }
  stepPiece(p, dt) {
    const cur = p.cur;
    if (!cur) { this.piece.forEach(m => m.visible = false); this.ghost.visible = false; this.shape = null; return; }
    const N = this.N, land = PIECES[cur.type].land;
    if (!this.shape || this.shapeOf !== cur) { this.shapeOf = cur; this.shape = cur.cells.map(c => corners(N, c.f)); this.fly = cur.alt; }
    const k = 1 - Math.exp(-dt * 26);
    cur.cells.forEach((c, i) => { if (!this.shape[i]) this.shape[i] = corners(N, c.f); const to = corners(N, c.f); this.shape[i].forEach((v, j) => v.lerp(to[j], k).normalize()); });
    this.fly += (cur.alt - this.fly) * (1 - Math.exp(-dt * 20));
    const lay = p.landing(), r = Math.pow(Q, Math.min(lay, this.fly)) + Math.max(0, this.fly - lay) * .19, th = Math.pow(Q, Math.min(this.fly, lay)) * (Q - 1), mid = V(); this.shape.slice(0, cur.cells.length).forEach(s => s.forEach(v => mid.add(v))); mid.normalize();
    const kk = clamp(Math.pow(Q, lay) * 1.04 / r, .2, 1), d = V();
    this.piece.forEach((m, i) => {
      m.visible = i < cur.cells.length; if (!m.visible) return; const P = m.geometry.attributes.position.array, K = m.geometry.attributes.color.array, co = COL[land];
      SHAPE.pts.forEach((q, j) => { bil(this.shape[i], q[0], q[1], d); d.multiplyScalar(kk).addScaledVector(mid, 1 - kk).normalize().multiplyScalar(r + q[2] * th); d.toArray(P, j * 3); const s = SHAPE.shade[j]; K[j * 3] = co.r * s; K[j * 3 + 1] = co.g * s; K[j * 3 + 2] = co.b * s; });
      m.geometry.attributes.position.needsUpdate = m.geometry.attributes.color.needsUpdate = true; m.geometry.computeVertexNormals();
    });
    this.setFrames(this.ghost, this.shape.slice(0, cur.cells.length).map(s => [s, lay])); this.ghost.material.opacity = .95;
  }
  stepView(p, dt) {
    const f = (p.cur ? p.cur.frame : p.frame), y = dirOf(this.N, f, .5, .5, V()), up = dirOf(this.N, f, 1, .5, V()).sub(dirOf(this.N, f, 0, .5, V()));
    const z = up.addScaledVector(y, -up.dot(y)).normalize().negate(), x = V().crossVectors(y, z);
    const ql = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    const qw = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2 - TILT);
    const to = qw.multiply(ql.invert());
    if (!this.q) { this.q = to; this.ball.quaternion.copy(to); }
    this.ball.quaternion.slerp(to, 1 - Math.exp(-dt * 13));
  }
  stepBits(dt) {
    const M = this.M, col = new THREE.Color(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = V(); this.bits = this.bits.filter(b => (b.l -= dt) > 0);
    this.bits.forEach((b, i) => { b.x.addScaledVector(b.v, dt); b.r += dt * 6; const z = b.s * Math.min(1, b.l * 2); this.chunks.setMatrixAt(i, M.compose(b.x, q.setFromEuler(e.set(b.r, b.r * .7, 0)), s.set(z, z, z))); this.chunks.setColorAt(i, col.copy(COL[b.land]).multiplyScalar(1.5)); });
    this.chunks.count = this.bits.length; this.chunks.instanceMatrix.needsUpdate = true; if (this.chunks.instanceColor) this.chunks.instanceColor.needsUpdate = true;
  }
  /* Incoming meteors need no state of their own: each one's place comes from its
     countdown. Fly over from the rival, ring the planet, then dive at the cell. */
  stepRocks(p, T, dt, from, tick) {
    const M = this.M, q = new THREE.Quaternion(), e = new THREE.Euler(), s = V(), x = V(), o = V(), d = V(), n = Math.min(80, p.incoming.length), F = TUNE.flight;
    for (let i = 0; i < n; i++) {
      const m = p.incoming[i], h = hash(m.id + i * 3.3), a = m.t * 1.5 + h * 6.28 + i * .4, rad = 2.25 + h * .35;
      o.set(Math.cos(a) * rad, Math.sin(a) * rad * .28 + .5 + (h - .5) * .25, Math.sin(a) * rad * -.9);
      const go = clamp((F - m.t + i * .05) / 1.5), dive = clamp(1 - m.t / .42);
      x.copy(from).lerp(o, 1 - Math.pow(1 - go, 2)); x.y += Math.sin(go * Math.PI) * 1.2 * (go < 1 ? 1 : 0);
      if (dive > 0) { d.copy(this.stand[m.id].d).applyQuaternion(this.ball.quaternion); x.lerp(d.multiplyScalar(Math.pow(Q, p.top(m.id) + 1.2)), dive * dive); }
      const z = .11 + h * .06; this.rocks.setMatrixAt(i, M.compose(x, q.setFromEuler(e.set(T * 3 + h * 9, T * 2, h * 5)), s.set(z, z, z)));
      if (tick && (i + this.w.tick) % 2 === 0) this.trail.add(x, V(0, 0, 0), this.w.fire, go < 1 || dive > 0 ? .5 : .26, go < 1 || dive > 0 ? .4 : .22);
    }
    this.rocks.count = n; this.rocks.instanceMatrix.needsUpdate = true;
  }
  point(cam, T) {                              // a gold pointer at the rim when the gap is round the back
    this.arrow.visible = false; if (!this.lead || !this.lead.length) return;
    const v = V(), to = cam.getWorldDirection(V()).negate(); let best = null, bd = -2;
    for (const c of this.lead) { const k = v.copy(this.stand[c].d).applyQuaternion(this.ball.quaternion).dot(to); if (k > bd) { bd = k; best = v.clone(); } }
    if (bd > .22) return; best.addScaledVector(to, -best.dot(to)).normalize();
    this.arrow.visible = true; this.arrow.position.copy(best).multiplyScalar(1.95 + .08 * Math.sin(T * 7)).addScaledVector(to, .5); this.arrow.quaternion.setFromUnitVectors(V(0, 1, 0), best);
  }
  free() { this.root.removeFromParent(); this.blocks.forEach(m => m.geometry.dispose()); this.core.material.dispose(); }
}

/* ---------- the sky, the star, the views ---------- */
export class World {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.autoClear = false;
    this.dpr = Math.min(2, window.devicePixelRatio || 1); this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(38, 1, .1, 400); this.T = 0; this.shake = 0; this.tick = 0;
    this.glow = glowTex(); this.fire = new THREE.Color('#ff7a22'); this.sphere = new THREE.SphereGeometry(1, 48, 32); this.props = props();
    this.blockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: 0 });
    this.pieceMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 });
    this.propMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 });
    this.rockMat = new THREE.MeshStandardMaterial({ color: '#6a4a58', emissive: '#ff3c08', emissiveIntensity: .22, roughness: .8, flatShading: true }); this.rockGeo = new THREE.IcosahedronGeometry(1, 0);
    this.chunkMat = new THREE.MeshStandardMaterial({ roughness: .5, emissive: '#ffb040', emissiveIntensity: .35 }); this.chunkGeo = new THREE.BoxGeometry(1, 1, 1);
    const s = this.scene; s.add(new THREE.HemisphereLight('#a9b4ff', '#5a2140', 1.35));
    const k = this.key = new THREE.DirectionalLight('#fff0d8', 3.1); k.position.set(-5, 9, 7); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 24 }); k.shadow.bias = -.002; k.shadow.normalBias = .03; s.add(k, k.target);
    this.rim = new THREE.DirectionalLight('#ff8a3c', 2.2); s.add(this.rim, this.rim.target);
    this.star = new THREE.Mesh(this.sphere, starMat()); s.add(this.star);
    this.halo = [['#ffb14a', 5.2, .95], ['#ff5a2a', 11, .5], ['#ff3f6a', 20, .22]].map(([c, z, o]) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glow, color: c, opacity: o, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.userData = { z, o }; s.add(m); return m; });
    this.sky(); this.balls = []; this.flash = 0;
  }
  sky() {
    const rt = new THREE.WebGLRenderTarget(1024, 512, { type: THREE.HalfFloatType }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 u;${NOISE}void main(){float a=(u.x-.5)*6.28318,b=(u.y-.5)*3.14159;vec3 d=vec3(cos(b)*cos(a),sin(b),cos(b)*sin(a));float n=fbm(d*2.2+4.),m=fbm(d*4.6+n*2.2),w=smoothstep(.42,.78,n*.6+m*.5);
      vec3 c=mix(vec3(.010,.008,.030),vec3(.045,.018,.085),n);c+=w*mix(vec3(.17,.03,.20),vec3(.03,.13,.22),smoothstep(.35,.65,m))*.75;c+=pow(w,3.)*vec3(.30,.10,.08)*.5;gl_FragColor=vec4(c,1.);}` }));
    const s = new THREE.Scene(); s.add(q); this.r.setRenderTarget(rt); this.r.render(s, this.cam); this.r.setRenderTarget(null); rt.texture.mapping = THREE.EquirectangularReflectionMapping; this.scene.background = rt.texture;
    const n = 900, p = new Float32Array(n * 3), c = new Float32Array(n * 3), z = new Float32Array(n), v = V(), tint = [[1, 1, 1], [.75, .85, 1], [1, .85, .65], [1, .7, .8]];
    for (let i = 0; i < n; i++) { v.set(hash(i) - .5, hash(i + .3) - .5, hash(i + .7) - .5).normalize().multiplyScalar(180); v.toArray(p, i * 3); const t = tint[i % 4], b = .35 + hash(i * 3.1) * .65; c.set(t.map(x => x * b), i * 3); z[i] = hash(i * 9.7) > .95 ? 6 : 1.4 + hash(i * 5.3) * 1.5; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('size', new THREE.BufferAttribute(z, 1));
    this.stars = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { map: { value: this.glow }, k: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute float size;attribute vec3 color;varying vec3 c;uniform float k;void main(){c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=size*2.2*k;}', fragmentShader: 'uniform sampler2D map;varying vec3 c;void main(){gl_FragColor=vec4(c,1.)*pow(texture2D(map,gl_PointCoord).a,.8);}' })); this.stars.frustumCulled = false; this.scene.add(this.stars);
  }
  setMatch(m) { if (!this.balls.length || this.balls[0].N !== m.grid.N || this.balls.length !== m.p.length) { this.balls.forEach(b => b.free()); this.balls = m.p.map((p, i) => { const b = new Ball(this, m.grid, i); this.scene.add(b.root); return b; }); } this.balls.forEach(b => { b.g = m.grid; b.reset(); }); this.flash = 0; }
  size(w, h) { this.W = w; this.H = h; this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.stars.material.uniforms.k.value = this.dpr; }
  slower() { if (this.dpr <= 1.3) { if (!this.key.castShadow) return; this.key.castShadow = false; } else this.dpr = Math.max(1.2, this.dpr * .8); this.size(this.W, this.H); }
  step(m, dt) { this.T += dt; this.tick++; this.shake = Math.max(0, this.shake - dt * 2.2); this.flash = Math.max(0, this.flash - dt * .7); this.balls.forEach((b, i) => { b.events(m.p[i]); b.step(m.p[i], dt, this.T); }); }
  // fall: null, or {i, k}: planet i is k of the way into the star
  draw(m, views, dt, fall, calm) {
    const { r, cam, T } = this; r.setScissorTest(true); this.star.material.uniforms.t.value = T; this.star.material.uniforms.flash.value = this.flash;
    views.forEach((v, vi) => {
      const [x, y, w, h] = v.rect, asp = w / h, me = v.i, port = asp < .8; r.setViewport(x, y, w, h); r.setScissor(x, y, w, h);
      cam.aspect = asp; const big = m.p[me] ? this.balls[me].tall = (this.balls[me].tall || 1.4) + (Math.pow(Q, [...Array(m.grid.C).keys()].reduce((a, c) => Math.max(a, m.p[me].top(c)), 1)) - (this.balls[me].tall || 1.4)) * .03 : 1.4;
      const half = Math.tan(cam.fov * Math.PI / 360), need = 1.42 + (big - 1.19) * .55, D = Math.max((need + 1.05) / half, need * 1.08 / (half * asp)) * (v.zoom || 1);
      const aim = V(0, port ? .75 : .55, 0); cam.up.set(0, 1, 0); cam.position.set(0, Math.sin(ELEV) * D, Math.cos(ELEV) * D).add(aim); cam.lookAt(aim); if (v.flip) cam.rotateZ(Math.PI); if (v.shift) cam.setViewOffset(w, h, v.shift[0] * w, v.shift[1] * h, w, h); else if (cam.view) cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      const spot = (nx, ny, d) => { const p = V(nx, ny, .5).unproject(cam).sub(cam.position).normalize(); return p.multiplyScalar(d).add(cam.position); };
      const sp = v.side ? spot(-.16, .3, D + 30) : port ? spot(-.55, .52, D + 34) : spot(-.66, .52, D + 30), rp = v.side ? spot(-.2, -.42, D + 9) : port ? spot(.52, .4, D + 9) : spot(.66, .3, D + 8), slots = m.p.map((_, i) => i === me ? V(0, 0, 0) : rp);
      const sw = m.p[0].crit0 / m.p[0].crit(), sr = (port ? 1.55 : 1.9) * (.75 + sw * .35) * (1 + this.flash * .7);
      this.star.position.copy(sp); this.star.scale.setScalar(sr); this.halo.forEach((q, i) => { q.position.copy(sp); const z = sr * q.userData.z * (1 + .03 * Math.sin(T * (2 + i)) + this.flash * 1.4); q.scale.set(z, z, 1); q.material.opacity = Math.min(1, q.userData.o + this.flash * .8); });
      this.rim.position.copy(sp); this.balls.forEach((b, i) => {
        let pos = slots[i].clone(), s = 1, ghosted = false;
        if (fall && fall.i === i) { const k = fall.k, e = k * k * (3 - 2 * k); const side = V(1, .2, 0).applyQuaternion(cam.quaternion).multiplyScalar((i === me ? (port ? 1.5 : 5) : (port ? 1.2 : -4)) * Math.sin(e * Math.PI)); pos.lerp(sp, e).add(side); s = 1 - .3 * e; ghosted = k >= 1; }
        b.root.visible = !ghosted; b.root.position.copy(pos); b.root.scale.setScalar(s);
        b.ghost.visible = b.ghost.visible && i === me && !fall; b.gaps.visible = b.gaps.visible && i === me && !fall && !calm; if (i === me && !calm && !fall) b.point(cam, T); else b.arrow.visible = false;
        const o = slots[1 - i] ? slots[1 - i].clone().sub(slots[i]) : V(4, 9, -12); b.stepRocks(m.p[i], T, dt, o, vi === 0); b.rocks.visible = !(fall && fall.i === i);
        b.sparks.mat.uniforms.px.value = b.trail.mat.uniforms.px.value = h * this.dpr / (2 * half);
        if (fall && fall.i === i && vi === 0 && fall.k < 1) for (let j = 0; j < 3; j++) b.trail.add(V(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(2), sp.clone().sub(pos).normalize().multiplyScalar(-2.5), this.fire, 1.2, .8);
      });
      if (this.shake > 0) { cam.position.x += Math.sin(T * 71) * this.shake * .07; cam.position.y += Math.cos(T * 83) * this.shake * .07; }
      if (fall && v.look) { cam.lookAt(aim.clone().lerp(sp, v.look * .02)); if (v.flip) cam.rotateZ(Math.PI); }
      r.clear(); r.render(this.scene, cam);
      // frames hidden for this pass come back for the next
      this.balls.forEach((b, i) => { b.ghost.visible = !!m.p[i].cur; b.gaps.visible = b.hot.length > 0; });
    });
  }
}
