/* DEORBIT renderer. Reads engine state and events, never writes to the engine.
   One scene, drawn once per player: each view puts its own planet up front and the
   other one out by the star, so a split screen is two passes over the same scene. */
import * as THREE from './lib/three.module.min.js';
import { MAX, IRON, Q, PIECES, TUNE } from './engine.js?v=20261229e';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PIQ = Math.PI / 4, TILT = 60 * Math.PI / 180, ELEV = 26 * Math.PI / 180;
export const LANDS = [null, '#2f8dff', '#35b558', '#f4b23c', '#9a5cff', '#8ee3ff', '#ee5236', '#ff86bd', '#4a4152'];
const COL = LANDS.map(c => c && new THREE.Color(c));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const hash = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- the land: one block, shaped by what it touches ----------
   Cell space: s along facing, t along right, w up. A block knows its four sides (0 open, 1 another
   land, 2 the same land) and its four corners (0 a gap somewhere, 1 all covered, 2 all the same land).
   Same lands run into each other with no seam, other lands meet in a shallow valley, and only an open
   side gets a shore and a cliff: so the one thing with an edge on it is a gap.
   A corner of the shape is [what, s side, t side, ring, s, t, rise]: what 0 inside, 1 and 4 the middle
   of a side, 2 and 3 the two points of a corner; ring 0 foot, 1 lip, 2 rim. bend() here and BEND in the
   shader are the same sums. */
const EDGE = .03, BEVEL = .1, ROUND = .1, LIP = .82, SWELL = .42;
const PAINT = [null, ['#2f8dff', '#1c6cf0', '#eafcff', '#1746b8'], ['#35b558', '#219247', '#f7e08e', '#7d5236'], ['#f6b63c', '#e8932a', '#ffe9ae', '#b3592c'], ['#9a5cff', '#7b3cf0', '#dcc4ff', '#47279c'], ['#6accf4', '#a4e4fb', '#f4fcff', '#2f86c4'], ['#ee5236', '#d03a2a', '#ffb066', '#74222f'], ['#ff86bd', '#f2629f', '#ffe0ec', '#9c3c6e'], ['#4a4152', '#352c40', '#75657f', '#2a2132']].map(p => p && p.map(c => new THREE.Color(c)));
function solid() {
  const pts = [], S = .27, line = ring => { const o = []; for (const [k, hs, ht] of [[3, 0, 0], [2, 0, 0], [1, 0, 0], [2, 0, 1], [3, 0, 1], [4, 0, 1], [3, 1, 1], [2, 1, 1], [1, 1, 0], [2, 1, 0], [3, 1, 0], [4, 0, 0]]) o.push([k, hs, ht, ring, 0, 0, 0]); return o; };
  const foot = line(0), lip = line(1), rim = line(2), g = [0, 1, 2].map(i => [0, 1, 2].map(j => [0, 0, 0, 2, S + i * (.5 - S), S + j * (.5 - S), i === 1 && j === 1 ? 1 : .75]));
  const o = {}, at = v => { bend(v, [0, 0, 0, 0], [0, 0, 0, 0], o); return V(o.t, o.s, o.w); };
  const tri = (a, b, c) => { const p = [a, b, c].map(at), n = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])), m = p[0].clone().add(p[1]).add(p[2]).divideScalar(3).sub(V(.5, .5, .4)); pts.push(...(n.dot(m) < 0 ? [a, c, b] : [a, b, c])); };
  for (let i = 0; i < 12; i++) { const j = (i + 1) % 12; tri(foot[i], foot[j], lip[j]); tri(foot[i], lip[j], lip[i]); tri(lip[i], lip[j], rim[j]); tri(lip[i], rim[j], rim[i]); }
  const ring = [g[0][0], g[0][1], g[0][2], g[1][2], g[2][2], g[2][1], g[2][0], g[1][0]];      // the inside, once round, in the same order as the rim
  const near = [0, 0, 1, 2, 2, 3, 4, 4, 5, 6, 6, 7];
  for (let i = 0; i < 12; i++) { const j = (i + 1) % 12; tri(rim[i], rim[j], ring[near[j]]); if (near[i] !== near[j]) tri(rim[i], ring[near[j]], ring[near[i]]); }
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { tri(g[i][j], g[i + 1][j], g[i][j + 1]); tri(g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]); } else { tri(g[i][j], g[i + 1][j], g[i + 1][j + 1]); tri(g[i][j], g[i + 1][j + 1], g[i][j + 1]); }
  return pts;
}
function bend(v, J, K, o) {
  const k = v[0], r = v[3]; if (!k) { o.s = v[4]; o.t = v[5]; o.w = 1; o.up = v[6]; o.shore = 0; return o; }
  const S = J[v[1]], T = J[2 + v[2]], flip = k > 2, x = flip ? T : S, y = flip ? S : T, open = x > 0 ? 0 : EDGE; let p, q;
  if (k === 1 || k === 4) { p = x > 1 ? 0 : open + (r > 1 ? BEVEL : 0); q = .5; o.up = x > 1 ? .75 : 0; o.w = x > 1 || r > 1 ? 1 : r || x > 0 ? LIP : 0; o.shore = x > 0 ? 0 : r > 1 ? .5 : 1; }
  else {
    const d = K[v[2] ? 3 - v[1] : v[1]], all = d > 0, same = d > 1;
    if (r > 1) { p = x > 1 ? 0 : open + BEVEL; q = same ? 0 : x > 1 ? EDGE + BEVEL : y > 1 ? ROUND : EDGE + BEVEL + ROUND; } else { p = open; q = all ? 0 : x > 0 ? EDGE : y > 0 ? ROUND : EDGE + ROUND; }
    o.up = same ? 1 : 0; o.w = same || r > 1 ? 1 : r || all ? LIP : 0; o.shore = all ? 0 : r > 1 ? .5 : 1;
  }
  const hs = v[1], ht = v[2], a = flip ? q : p, b = flip ? p : q; o.s = k === 4 ? .5 : hs ? 1 - a : a; o.t = k === 1 ? .5 : ht ? 1 - b : b; return o;
}
const swell = d => .5 + .5 * Math.sin(d.x * 7.1 + d.y * 3.3 + d.z * 5.7 + 2 * Math.sin(d.x * 2.9 + d.y * 6.1 - d.z * 4.3));   // the lie of the land, the same everywhere on one world
function frameShape(o, i) {                 // a flat square outline, for ghosts and gaps
  const pts = [], S = 3;
  const e = [k => [[o + k * (1 - 2 * o), o], [i + k * (1 - 2 * i), i]], k => [[o + k * (1 - 2 * o), 1 - o], [i + k * (1 - 2 * i), 1 - i]], k => [[o, o + k * (1 - 2 * o)], [i, i + k * (1 - 2 * i)]], k => [[1 - o, o + k * (1 - 2 * o)], [1 - i, i + k * (1 - 2 * i)]]];
  for (const f of e) for (let j = 0; j < S; j++) { const [a, b] = f(j / S), [c, d] = f((j + 1) / S); pts.push(a, b, d, a, d, c); }
  return pts;
}
const SHAPE = solid(), FRAME = frameShape(.04, .15), GAP = frameShape(.13, .34);
const bar = (a, b, c, d, w) => { const e = [a + w, b - w], f = [a - w, b + w], g = [c - w, d + w], h = [c + w, d - w]; return b < d ? [e, f, g, e, g, h] : [[a - w, b - w], [a + w, b + w], [c + w, d + w], [a - w, b - w], [c + w, d + w], [c - w, d - w]]; };
const CRUSH = [...FRAME, ...bar(.2, .2, .8, .8, .05), ...bar(.2, .8, .8, .2, .05)];   // the same outline with a cross in it: too tall, this one is crushed

function dirOf(N, f, s, t, out) {
  const a = Math.tan(((f.a + s) / N * 2 - 1) * PIQ), b = Math.tan(((f.b + t) / N * 2 - 1) * PIQ);
  return out.set(f.n[0] + f.u[0] * a + f.r[0] * b, f.n[1] + f.u[1] * a + f.r[1] * b, f.n[2] + f.u[2] * a + f.r[2] * b).normalize();
}
const corners = (N, f) => [[0, 0], [1, 0], [1, 1], [0, 1]].map(c => dirOf(N, f, c[0], c[1], V()));
const _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _f = V(), _s = V(), UP = V(0, 1, 0);
const _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _m = new THREE.Matrix4(), _n = new THREE.Matrix4(), _k = new THREE.Color(), _u = new THREE.Euler();
const EMBER = new THREE.Color('#ff8a2a'), BURN = new THREE.Color('#ff4416'), CALM = new THREE.Color('#4fb4ff'), HOT = new THREE.Color('#ff3a1e'), BLAST = new THREE.Color(2.6, 1.55, .34);
const _w = new THREE.Matrix4(), BREAK = .5;                                      // BREAK: how far into the fall the lost world starts to come apart
const _J = [0, 0, 0, 0], _K = [0, 0, 0, 0], STILL = V(), LIFT = .19, LQ = Math.log(Q), TILTED = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2 - TILT);   // LIFT: how far apart layers look while a piece is still up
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

/* ---------- the modelled pieces: art/pieces.bin, made by tools/pieces.py ----------
   Every land piece of a planet is ONE instanced draw. All shapes lie in one small texture,
   and each instance says where its own shape starts, so three variants of eight lands
   cost no more draws than one. If the file never comes, the drawn props() above stay. */
const VARIANTS = [null, ...['ocean', 'jungle', 'desert', 'crystal', 'ice', 'clay', 'blossom'].map(l => [l + 1, l + 2, l + 3]), ['meteor1', 'meteor2']];
const WIDE = 1024, REACH = .37;                                       // REACH: the furthest any land piece stands from its middle, in its own units
const PULL = `uniform highp usampler2D bank;attribute vec2 from;varying vec4 vLand;\n`, FETCH = `vec3 transformed=vec3(0.);vLand=vec4(0.);if(gl_VertexID<int(from.y)){int g=int(from.x)+gl_VertexID;uvec4 w=texelFetch(bank,ivec2(g&${WIDE - 1},g/${WIDE}),0);
transformed=vec3(ivec3(int(w.x&65535u),int(w.x>>16),int(w.y&65535u))-32768)/8192.;vLand=vec4(pow(vec3(w.y>>16&255u,w.y>>24,w.z&255u)/255.,vec3(2.2)),float(w.z>>8));}`;
function landMat(bank) {                                              // bank: read the shape from the texture; without it, from the mesh's own corners
  const m = new THREE.MeshStandardMaterial({ roughness: .62, flatShading: true });
  m.onBeforeCompile = o => {
    if (bank) o.uniforms.bank = { value: bank };
    o.vertexShader = (bank ? PULL : 'attribute vec4 land;varying vec4 vLand;\n') + o.vertexShader.replace('#include <begin_vertex>', bank ? FETCH : 'vec3 transformed=position;vLand=vec4(pow(land.rgb,vec3(2.2)),land.a);');
    o.fragmentShader = 'varying vec4 vLand;\n' + o.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb*=vLand.rgb;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vLand.rgb*(vec3(.24,.19,.15)+vLand.a*1.5);');
  };
  m.customProgramCacheKey = () => bank ? 'bank' : 'land'; return m;
}
class Kit {
  constructor(buf) {
    const d = new DataView(buf); if (d.getUint32(0) !== 0x44454f31) throw new Error('not a pieces file');
    const h = d.getUint32(4, true), at = 8 + h, n = (buf.byteLength - at) / 10; this.head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, h))); this.d = d; this.at = at;
    const T = new Uint32Array(WIDE * Math.ceil(n / WIDE) * 4); let max = 0;
    for (let i = 0; i < n; i++) { const o = at + i * 10, u = k => d.getInt16(o + k, true) + 32768, c = k => d.getUint8(o + 6 + k); T[i * 4] = (u(0) | u(2) << 16) >>> 0; T[i * 4 + 1] = (u(4) | c(0) << 16 | c(1) << 24) >>> 0; T[i * 4 + 2] = c(2) | c(3) << 8; }
    this.bank = new THREE.DataTexture(T, WIDE, T.length / 4 / WIDE, THREE.RGBAIntegerFormat, THREE.UnsignedIntType); this.bank.internalFormat = 'RGBA32UI'; this.bank.needsUpdate = true;
    for (const l of VARIANTS) if (l) for (const v of l) max = Math.max(max, this.head[v][1]);
    this.dummy = new THREE.BufferAttribute(new Int8Array(max * 3), 3); this.mat = landMat(this.bank); this.solid = landMat(null); this.geo = {};
    this.deep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); this.deep.onBeforeCompile = o => { o.uniforms.bank = { value: this.bank }; o.vertexShader = PULL + o.vertexShader.replace('#include <begin_vertex>', FETCH); };
  }
  // one planet's worth of land pieces, any mix of lands
  field(n) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', this.dummy); const from = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); g.setAttribute('from', from);
    const m = new THREE.InstancedMesh(g, this.mat, n); m.customDepthMaterial = this.deep; m.pick = (j, land, h) => { const v = VARIANTS[land], p = this.head[v[Math.floor(h * v.length) % v.length]]; from.array[j * 2] = p[0]; from.array[j * 2 + 1] = p[1]; from.needsUpdate = true; }; return m;
  }
  // a piece that stands alone, as a mesh of its own
  one(id) {
    if (this.geo[id]) return this.geo[id]; const [a, n] = this.head[id], P = new Float32Array(n * 3), L = new Uint8Array(n * 4), g = new THREE.BufferGeometry();
    for (let i = 0; i < n; i++) { const o = this.at + (a + i) * 10; for (let k = 0; k < 3; k++) P[i * 3 + k] = this.d.getInt16(o + k * 2, true) / 8192; for (let k = 0; k < 3; k++) L[i * 4 + k] = this.d.getUint8(o + 6 + k); L[i * 4 + 3] = this.d.getUint8(o + 9) * 255; }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('land', new THREE.BufferAttribute(L, 4, true)); return this.geo[id] = g;
  }
}

/* ---------- shaders ---------- */
const NOISE = `float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p*=2.03;a*=.5;}return s;}`;
const VS = `varying vec3 vP;varying vec3 vN;varying vec3 vE;void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vE=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`;
const OUT = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`;
/* The block shader. Every block of a planet is one instanced draw: cell says which part of a cube face it
   is, join and nook what it touches, kin its land, how deep inland it lies, how hot its band is, and whether lava lights its foot. */
const BEND = `attribute vec4 bk;attribute vec3 bs;attribute vec4 cell;attribute vec4 join;attribute vec4 nook;attribute vec4 kin;uniform float t;
varying vec4 vK;varying vec4 vS;varying vec3 vD;flat varying float vLd;flat varying vec3 vF;
float swell(vec3 d){return .5+.5*sin(dot(d,vec3(7.1,3.3,5.7))+2.*sin(dot(d,vec3(2.9,6.1,-4.3))));}
vec3 onBall(vec2 st){vec2 a=tan((cell.xy+st*cell.z)*.7853982);return normalize(vec3(a.y,a.x,1.));}
vec3 landAt(){float w=1.,up=bs.z,sh=0.;vec2 st=bs.xy;int k=int(bk.x+.5);float r=bk.w;
if(k>0){int hs=int(bk.y+.5),ht=int(bk.z+.5);float S=join[hs],T=join[2+ht];bool fl=k>2;float x=fl?T:S,y=fl?S:T,o=x>.5?0.:${EDGE};vec2 e;
if(k==1||k==4){bool m=x>1.5;e=vec2(m?0.:o+(r>1.5?${BEVEL}:0.),.5);up=m?.75:0.;w=m||r>1.5?1.:(r>.5||x>.5?${LIP}:0.);sh=x>.5?0.:r>1.5?.5:1.;}
else{float d=nook[ht>0?3-hs:hs];bool al=d>.5,sm=d>1.5;
if(r>1.5)e=vec2(x>1.5?0.:o+${BEVEL},sm?0.:x>1.5?${EDGE + BEVEL}:y>1.5?${ROUND}:${EDGE + BEVEL + ROUND});else e=vec2(o,al?0.:x>.5?${EDGE}:y>.5?${ROUND}:${EDGE + ROUND});
up=sm?1.:0.;w=sm||r>1.5?1.:(r>.5||al?${LIP}:0.);sh=al?0.:r>1.5?.5:1.;}
if(fl)e=e.yx;st=vec2(hs>0?1.-e.x:e.x,ht>0?1.-e.y:e.y);if(k==4)st.x=.5;if(k==1)st.y=.5;}
vec3 d=onBall(st);vD=normalize(mat3(instanceMatrix)*d);float h=swell(vD);if(kin.x<1.5)h=.35*h+.3+.3*sin(dot(vD,vec3(13.,9.,-11.))+t*1.3);if(k==0)up*=.55+.45*kin.y;w+=up*h*${SWELL};
vK=vec4(w,sh,kin.y,kin.z);vS=vec4(st,kin.w,0.);vLd=kin.x;vF=vD;return d*(1.+w*${(Q - 1).toFixed(3)});}
`;
const SUN = [-5, 9, 7];                                             // where the star's light comes from, over your left shoulder
const SHADE = `uniform vec4 cloud[5];uniform vec3 sun;vec3 shaded(vec3 d){float s=0.;for(int i=0;i<5;i++)s+=cloud[i].w*smoothstep(.955,.985,dot(d,cloud[i].xyz));return mix(vec3(.50,.47,.68),vec3(1.05,1.02,.97),smoothstep(-.62,.5,dot(d,sun)))*(1.-.5*min(1.,s));}\n`;
const pal = k => PAINT.map(p => p ? p[k] : new THREE.Color(0));
function blockMat(own) {                                              // own: this planet's clock, heat and clouds
  const u = { ...own, topC: { value: pal(0) }, patC: { value: pal(1) }, shoC: { value: pal(2) }, clfC: { value: pal(3) } };
  const m = new THREE.MeshStandardMaterial({ roughness: .6, flatShading: true });
  m.onBeforeCompile = o => {
    Object.assign(o.uniforms, u);
    o.vertexShader = BEND + o.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=onBall(vec2(.5));').replace('#include <begin_vertex>', 'vec3 transformed=landAt();');
    o.fragmentShader = `uniform vec3 topC[9],patC[9],shoC[9],clfC[9];uniform float t,heat;varying vec4 vK;varying vec4 vS;varying vec3 vD;flat varying float vLd;flat varying vec3 vF;${NOISE}${SHADE}\n` + o.fragmentShader.replace('#include <color_fragment>', `
int L=int(vLd+.5);float n=ns(vD*5.5+vLd*3.7),n2=ns(vD*19.+vLd),w=vK.x,hot=0.;vec3 c;
if(w<${(LIP - .012).toFixed(3)}){float lay=w*3.1+n*.9+n2*.25,f=fract(lay);c=clfC[L]*(.7+.5*w)*(f<.42?1.2:.9);if(w>.66-.3*n2)c=mix(topC[L],patC[L],step(.5,n))*.86;if(L==1)c=mix(c,shoC[1],.55*step(.63,ns(vec3(vD.xy*26.,vD.z*26.+w*2.+t*1.4))));}
else{float fa=h3(floor(vF*37.)+vLd);c=mix(topC[L],patC[L],clamp(smoothstep(.47,.51,n*.75+n2*.25)*.55+step(.6,fa)*.6,0.,1.))*(.93+.14*fract(fa*7.3));
if(L==1){float r=sin(dot(vD,vec3(21.,-17.,14.))+n*7.+t*.9);c=mix(c,shoC[1],.5*step(.93,r)*step(.38,n2));}
if(L==3){float r=sin(vD.y*34.+vD.x*13.+n*8.);c=mix(c,shoC[3],.4*step(.72,r));}
if(L==8){hot=smoothstep(.055,.015,abs(n-.5))*smoothstep(1.2,.9,w+vK.y);}
float s=vK.y+(n2-.5)*.3;c=mix(c,shoC[L],smoothstep(.6-fwidth(s),.6+fwidth(s),s)*(L==1?.8:.85));if(vK.y<.02)c*=mix(.72,1.,smoothstep(${LIP},1.,w));}
vec2 e2=min(vS.xy,1.-vS.xy);float e=min(e2.x,e2.y),fw=fwidth(e);c*=1.-(1.-smoothstep(.012,.012+fw*1.6,e))*(.08+.5*vK.w);
diffuseColor.rgb=c*shaded(vD)+vColor;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=L==1?.3:L==4||L==5?.34:.72;')
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=c*vec3(.13,.10,.12)+vec3(2.,.5,.05)*hot+vec3(1.5,.32,.04)*vS.z*pow(max(0.,1.-w*2.),2.)*(.35+.7*heat);`);
  };
  m.customProgramCacheKey = () => 'block';
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); d.onBeforeCompile = o => { o.uniforms.t = own.t; o.vertexShader = BEND + o.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=landAt();'); }; d.customProgramCacheKey = () => 'blockdeep';
  return { m, d };
}
/* The bare core: dark plates, one to a cell but each its own shape, with fire between them. Where the plates
   lie never changes, so it is worked out once into a picture (r the way to a great crack, g to any crack, b which plate, a grain). */
const LL = `vec2 ll(vec3 d){return vec2(atan(d.z,d.x)*.1591549+.5,asin(clamp(d.y,-1.,1.))*.3183099+.5);}\n`;
function cracks(r, grid) {
  const N = grid.N, n = grid.C, big = Array.from({ length: Math.round(n / 7) }, (_, i) => V(hash(i * 3.3) - .5, hash(i * 5.1 + 2) - .5, hash(i * 7.7 + 4) - .5).normalize());
  const sites = grid.frames.map((f, i) => { const d = dirOf(N, f, .5 + (hash(i * 2.1) - .5) * .5, .5 + (hash(i * 4.7 + 1) - .5) * .5, V()); let b = 0; big.forEach((v, k) => { if (v.dot(d) > big[b].dot(d)) b = k; }); return new THREE.Vector4(d.x, d.y, d.z, b); });
  const rt = new THREE.WebGLRenderTarget(1024, 512, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping }), s = new THREE.Scene();
  const m = new THREE.ShaderMaterial({ uniforms: { s: { value: sites } }, depthTest: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform vec4 s[${n}];varying vec2 u;${NOISE}void main(){float x=(u.x-.5)*6.28318,y=(u.y-.5)*3.14159;vec3 d=vec3(cos(y)*cos(x),sin(y),cos(y)*sin(x)),q=d;
    d=normalize(d+(vec3(ns(q*6.),ns(q*6.+9.),ns(q*6.+19.))-.5)*${(.62 / N).toFixed(3)}+(vec3(ns(q*17.),ns(q*17.+9.),ns(q*17.+19.))-.5)*${(.16 / N).toFixed(3)});int a=0;float m=9.;for(int i=0;i<${n};i++){float k=distance(d,s[i].xyz);if(k<m){m=k;a=i;}}
    float e=1.,f=1.;for(int j=0;j<${n};j++)if(j!=a){vec3 v=s[j].xyz-s[a].xyz;float k=dot((s[j].xyz+s[a].xyz)*.5-d,normalize(v));e=min(e,k);if(abs(s[j].w-s[a].w)>.5)f=min(f,k);}gl_FragColor=vec4(f,e,h3(vec3(float(a)*.37,1.7,2.3)),fbm(q*9.));}` });
  s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)); r.setRenderTarget(rt); r.render(s, new THREE.Camera()); r.setRenderTarget(null); m.dispose(); return rt.texture;
}
const coreMat = (own, map) => new THREE.ShaderMaterial({
  uniforms: { ...own, map: { value: map } }, vertexShader: VS,
  fragmentShader: `uniform sampler2D map;uniform float t,heat;varying vec3 vP;varying vec3 vN;varying vec3 vE;${LL}${SHADE}
  void main(){vec3 p=normalize(vP);float H=min(heat,1.7),burn=max(0.,heat-1.);vec4 k=texture2D(map,ll(p));float big=k.r,any=k.g,g=k.a,flow=texture2D(map,ll(normalize(p+vec3(.05*sin(t*.11),.04*t*.1,.05*cos(t*.13))))).a;
  vec3 tilt=fract(vec3(k.b*7.3,k.b*13.7,k.b*29.1))-.5,n=normalize(vN+tilt*.62);float lit=max(0.,dot(n,normalize(vec3(-.4,.72,.56)))),edge=smoothstep(.0,.05,any);
  vec3 rock=mix(vec3(.060,.030,.085),vec3(.135,.052,.095),fract(k.b*5.1))*(.38+1.25*lit*lit)*(.8+.5*g);rock*=mix(.35,1.,edge);rock+=vec3(.30,.13,.16)*lit*(1.-smoothstep(.0,.012,abs(any-.040)))*.3;
  float wide=.010+.032*smoothstep(.3,.75,g)+.022*H,fire=smoothstep(wide,wide*.35,big),thin=smoothstep(.016+.012*H,.004,any)*(.16+.9*H),beat=.75+.5*flow+.16*sin(t*1.7+g*9.);
  vec3 lava=mix(vec3(1.1,.13,.015),vec3(2.2,.85,.14),smoothstep(wide*.75,.0,big)*(.55+.45*flow));
  vec3 c=rock*shaded(p)+lava*fire*beat*(.95+.5*H)+vec3(.75,.12,.01)*burn*.22*(.5+g)+vec3(1.,.20,.03)*thin*beat+vec3(.95,.16,.03)*exp(-big*17.)*(.30+.65*H)*beat;gl_FragColor=vec4(c,1.);${OUT}`
});
// the star: the same baked plates, all of them alight. Each is one flat facet that breathes at its own pace, deep orange toward the rim.
// near: 0 a lamp in the corner, 1 it fills the picture, and then it boils in small grains. scar: where a world has just gone in, and w the seconds since
const starMat = () => new THREE.ShaderMaterial({
  uniforms: { t: { value: 0 }, flash: { value: 0 }, map: { value: null }, near: { value: 0 }, scar: { value: new THREE.Vector4(0, 0, 1, -1) } }, vertexShader: VS,
  fragmentShader: `uniform sampler2D map;uniform float t,flash,near;uniform vec4 scar;varying vec3 vP;varying vec3 vN;varying vec3 vE;${LL}
  vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
  vec3 grain(vec3 p){vec3 i=floor(p-.5),b=vec3(0.);float a=9.,c=9.;for(int j=0;j<8;j++){vec3 g=i+vec3(float(j&1),float(j>>1&1),float(j>>2&1)),h=h33(g),o=g+.5+(h-.5)*.8+.12*sin(t*.7+h*6.28)-p;float d=dot(o,o);if(d<a){c=a;a=d;b=h;}else c=min(c,d);}return vec3(b.x,sqrt(c)-sqrt(a),b.y);}
  vec3 blaze(float h){return h<.5?mix(vec3(.62,.085,.004),vec3(1.0,.27,.014),h*2.):mix(vec3(1.0,.27,.014),vec3(1.75,.78,.11),h*2.-1.);}
  void main(){vec3 q=normalize(vP),p=q;float a=t*.035;p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;vec4 k=texture2D(map,ll(p));
  vec3 tilt=fract(vec3(k.b*7.3,k.b*13.7,k.b*29.1))-.5,n=normalize(vN+tilt*.9);float mu=max(0.,dot(vN,vE)),id=fract(k.b*5.1+.13),own=.5+.5*sin(t*(.4+fract(k.b*17.)*.8)+k.b*40.);
  float flow=texture2D(map,ll(normalize(p*1.02+vec3(.05*sin(t*.13),.05*cos(t*.11),.05*cos(t*.1))))).a,heat=clamp(.10+.42*id+.22*own+1.1*(max(0.,dot(n,normalize(vE+vec3(-.35,.5,.2))))-.72)+.5*(flow-.5),0.,1.);
  float seam=smoothstep(.004,.03,k.g);heat=mix(.34,heat,mix(1.,smoothstep(.0,.014,k.g),near));vec3 g=vec3(.5,1.,.5);
  if(near>0.){g=grain(p*9.);heat=clamp(heat*mix(1.,.82,near)+near*((g.x-.5)*.34+.10*sin(t*(.6+g.z)+g.z*40.)-.20*smoothstep(.12,.0,g.y)),0.,1.);}
  vec3 c=blaze(heat)*mix(.80,1.,seam);
  c+=vec3(.9,.42,.06)*exp(-k.r*42.)*(.25+.5*own);
  if(scar.w>=0.){float d=distance(q,scar.xyz),w=scar.w,j=d+(g.x-.5)*.10+(flow-.5)*.12,cool=exp(-w*.10),wave=sin(d*26.-w*5.)*exp(-d*2.4)*smoothstep(w*1.1+.05,w*1.1-.25,d);
    c*=1.+.55*wave*cool+.10*wave;float crust=smoothstep(.20,.25,j)*smoothstep(.44,.36,j);c=mix(c,vec3(.10,.018,.022)+vec3(1.5,.30,.02)*smoothstep(.10,.0,g.y)*(.6+.6*cool),crust*.92);
    c=mix(c,mix(vec3(1.9,.62,.06),vec3(3.2,2.3,1.1),smoothstep(.20,.02,j)*(.45+.55*cool)*(.85+.15*sin(t*3.+g.z*9.))),smoothstep(.25,.19,j));}
  c*=mix(vec3(.72,.36,.2),vec3(1.),smoothstep(.0,.6,mu));gl_FragColor=vec4(c+flash*vec3(.75,.36,.07),1.);${OUT}`
});
// the star's own fire: chunky curled tongues standing on its edge, each rising and sinking at its own pace
const TONGUE = Array.from({ length: 15 }, (_, i) => [i / 15 * Math.PI * 2 + (hash(i * 3.7) - .5) * .3, .55 + .75 * hash(i * 8.3 + 1), hash(i * 5.1 + 4) > .5 ? 1 : -1]);
function tongueGeo() {
  const g = new THREE.ConeGeometry(.5, 1, 5, 4).toNonIndexed(), p = g.attributes.position, c = [], lo = new THREE.Color(1.35, .5, .06), hi = new THREE.Color(.95, .10, .02), k = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) + .5; p.setXYZ(i, p.getX(i) * (1 + .5 * y * (1 - y)) + .55 * y * y, y, p.getZ(i)); }
  for (let i = 0; i < p.count; i += 3) { const h = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3; k.copy(lo).lerp(hi, clamp(h * 1.25 + (hash(i) - .5) * .35)); for (let j = 0; j < 3; j++) c.push(k.r, k.g, k.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g;
}
const airMat = () => new THREE.ShaderMaterial({
  uniforms: { c: { value: new THREE.Color('#5fb8ff') }, k: { value: 1 } }, vertexShader: VS, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  fragmentShader: `uniform vec3 c;uniform float k;varying vec3 vP;varying vec3 vN;varying vec3 vE;void main(){float d=max(0.,dot(-vN,vE));gl_FragColor=vec4(c,pow(d,2.6)*1.15*k);${OUT}`
});
function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.55)'); g.addColorStop(.45, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}

// a cloud: a flat bank of a few chunky lumps
function puffGeo() {
  const p = [], n = []; for (const [x, y, z, r] of [[0, .16, 0, .52], [.55, .04, .12, .40], [-.54, .06, -.08, .43], [.2, .02, .44, .36], [-.26, .02, -.42, .35], [.98, -.06, .0, .25], [-.98, -.05, .04, .26]]) { const g = new THREE.IcosahedronGeometry(r, r > .38 ? 1 : 0), a = g.attributes.position; g.rotateY(x * 9); for (let i = 0; i < a.count; i++) p.push(a.getX(i) + x, Math.max(-.24, a.getY(i) * .95 + y), a.getZ(i) + z); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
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
    this.o = new THREE.Points(g, this.mat); this.o.frustumCulled = false; this.o.visible = false; this.left = 0;
  }
  add(x, v, c, s, l) { const p = this.p[this.i = (this.i + 1) % this.n]; p.x.copy(x); p.v.copy(v); p.c.copy(c); p.s = s; p.l = p.m = l; if (l > this.left) this.left = l; }
  step(dt) {
    if (this.left <= 0) { this.o.visible = false; return; } this.left -= dt; this.o.visible = true;   // nothing alight: no work, no upload, no draw
    const P = this.g.attributes.position.array, C = this.g.attributes.color.array, S = this.g.attributes.size.array;
    for (let i = 0; i < this.n; i++) { const p = this.p[i];
      if (p.l > 0) { p.l -= dt; p.x.addScaledVector(p.v, dt); p.v.multiplyScalar(1 - dt * 1.6); }
      const k = Math.max(0, p.l / p.m); P[i * 3] = p.x.x; P[i * 3 + 1] = p.x.y; P[i * 3 + 2] = p.x.z; C[i * 3] = p.c.r * k; C[i * 3 + 1] = p.c.g * k; C[i * 3 + 2] = p.c.b * k; S[i] = p.l > 0 ? p.s * (.4 + .6 * k) : 0;
    }
    const A = this.g.attributes; A.position.needsUpdate = A.color.needsUpdate = A.size.needsUpdate = true;
  }
}

/* ---------- a planet ---------- */
class Ball {
  constructor(world, grid, i) {
    this.w = world; this.g = grid; this.i = i; const N = this.N = grid.N;
    this.root = new THREE.Group(); this.ball = new THREE.Group(); this.root.add(this.ball);
    this.far = false;
    this.sky = [0, 1, 2, 3, 4].map(() => new THREE.Vector4(0, 1, 0, 0)); this.own = { t: { value: 0 }, heat: { value: 0 }, cloud: { value: this.sky }, sun: { value: new THREE.Vector3(...SUN).normalize() } };
    this.core = new THREE.Mesh(world.sphere, coreMat(this.own, world.plates(grid))); this.core.scale.setScalar(.985); this.core.renderOrder = 1; this.ball.add(this.core);   // after the blocks, so covered lava costs nothing
    this.air = new THREE.Mesh(world.sphere, airMat()); this.air.scale.setScalar(1.62); this.root.add(this.air);
    // every block of the crust in one draw: the shape is bent in the shader by what each block touches
    const n = SHAPE.length, room = grid.C * MAX, g = new THREE.BufferGeometry(), put = (k, z, f) => { const A = new Float32Array(n * z); SHAPE.forEach((v, i) => A.set(f(v), i * z)); g.setAttribute(k, new THREE.BufferAttribute(A, z)); };
    put('position', 3, v => [v[4], v[5], 0]); put('bk', 4, v => v.slice(0, 4)); put('bs', 3, v => v.slice(4)); this.info = {}; for (const k of ['cell', 'join', 'nook', 'kin']) g.setAttribute(k, this.info[k] = new THREE.InstancedBufferAttribute(new Float32Array(room * 4), 4));
    const mats = this.mats = blockMat(this.own), m = new THREE.InstancedMesh(g, mats.m, room); m.customDepthMaterial = mats.d; m.setColorAt(0, new THREE.Color(0)); m.frustumCulled = false; m.receiveShadow = true; m.count = 0; this.crust = m; this.blocks = [m]; this.ball.add(m);
    // face basis, neighbours and prop stand for every cell
    this.basis = grid.frames.map(f => new THREE.Matrix4().makeBasis(V(...f.r), V(...f.u), V(...f.n)));
    this.by = grid.frames.map(f => [grid.fwd(f, -1), grid.fwd(f, 1), grid.right(f, -1), grid.right(f, 1)].map(h => grid.id(h)));
    this.over = grid.frames.map(f => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => grid.id(grid.right(grid.fwd(f, a), b))));
    this.stand = grid.frames.map((f, k) => { const d = dirOf(N, f, .5, .5, V()); return { d, hill: swell(d), q: new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), hash(k) * 6.28)), room: Math.min(...[[0, .5], [1, .5], [.5, 0], [.5, 1]].map(e => dirOf(N, f, e[0], e[1], _d).distanceTo(d))) }; });
    // falling piece, its ghost, the gaps to fill
    const pn = SHAPE.length * 4, pg = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) pg.setAttribute(k, new THREE.BufferAttribute(new Float32Array(pn * 3), 3));
    this.piece = new THREE.Mesh(pg, world.pieceMat); this.piece.frustumCulled = false; this.ball.add(this.piece); this.shape = [0, 1, 2, 3].map(() => [V(), V(), V(), V()]); this.mid = V();
    this.ghost = this.frames(4, '#fff6dc'); this.gaps = this.frames(20, '#ffd23a');
    // the landing place again, faint and through everything, so a hill in front never hides it
    const thru = new THREE.Mesh(this.ghost.geometry, new THREE.MeshBasicMaterial({ color: '#fff6dc', transparent: true, opacity: .34, toneMapped: false, side: THREE.DoubleSide, depthWrite: false, depthTest: false })); thru.frustumCulled = false; this.ghost.add(thru); this.thru = thru;
    // the rival's landmark rides the pole of the band both worlds open with
    const o = grid.fwd(grid.frames[0], 1), under = -1; this.mark = new THREE.Mesh(world.sphere, world.propMat); this.mark.visible = false; this.ball.add(this.mark); this.markDir = V(...o.u).multiplyScalar(under);
    this.markOn = this.stand.map((s, c) => [c, s.d.dot(this.markDir)]).filter(e => e[1] > (N === 4 ? .9 : .97)).map(e => e[0]); this.mark.quaternion.setFromUnitVectors(UP, this.markDir);
    this.rocks = new THREE.InstancedMesh(world.rockGeo, world.rockMat, 80); this.rocks.frustumCulled = false; this.root.add(this.rocks);
    this.chunks = new THREE.InstancedMesh(world.chunkGeo, world.chunkMat, 120); this.chunks.setColorAt(0, COL[1]); this.chunks.frustumCulled = false; this.ball.add(this.chunks);
    this.bits = []; this.sparks = new Sparks(world.glow); this.ball.add(this.sparks.o);
    this.trail = new Sparks(world.glow, 420); this.root.add(this.trail.o);
    this.arrow = new THREE.Mesh(new THREE.ConeGeometry(.13, .3, 4), new THREE.MeshBasicMaterial({ color: '#ffc531' })); this.root.add(this.arrow);
    this.puffs = new THREE.InstancedMesh(world.puffGeo, world.puffMat, 5); this.puffs.frustumCulled = false; this.ball.add(this.puffs);
    this.deep = new Float32Array(grid.C); this.dress(); this.reset();
  }
  // the land pieces: the modelled ones when their file is here, the drawn ones until then
  dress() {
    const { kit } = this.w, C = this.g.C; if (this.props) for (const m of new Set(this.props)) if (m) { m.removeFromParent(); m.dispose(); }
    const make = m => { m.frustumCulled = false; m.count = m.fix = 0; this.ball.add(m); return m; }, all = kit && make(kit.field(C + 4));
    this.props = this.w.props.map(g => g && (all || make(new THREE.InstancedMesh(g, this.w.propMat, C + 4)))); this.flora = [...new Set(this.props.filter(Boolean))];
    if (kit) { this.rocks.geometry = kit.one('meteor'); }
    this.casts = [...this.blocks, ...this.flora, this.piece, this.mark]; this.cast = null; this.held = null; this.rev = -1; this.crown(this.who);
  }
  crown(id) { this.who = id; this.wide = id === 'pip' ? .92 : .8; const { kit } = this.w; this.crowned = !!(kit && id && kit.head[id]); if (this.crowned) { this.mark.geometry = kit.one(id); this.mark.material = kit.solid; } this.mark.visible = this.crowned; this.rev = -1; }
  // seen small, a world shows one large landmark for each stretch of the same land
  away(on) { if (this.far !== on) { this.far = on; this.rev = -1; this.held = null; } }
  // how big a piece may stand on a cell and still never lean over the next one
  fit(c) { return this.w.kit ? this.stand[c].room / REACH : (3.4 / this.N) * .44; }
  reset() { this.w.calm = false; if (this.loose) { this.loose = false; this.core.scale.setScalar(.985); this.air.visible = true; this.mark.visible = this.crowned; } this.anim = new Map(); this.grow = new Float32Array(this.g.C).fill(1); this.land = null; this.kick = 0; this.kv = 0; this.q = null; this.heat = 0; this.rev = -1; this.lean = null; this.held = null; this.lay = 0; this.gk = -1; this.tall = 1.4; this.peak = 1; this.busy = false; this.lit = []; this.beat = new Map(); this.sky.forEach(o => o.w = 0); this.root.visible = true; this.bits.length = 0; this.hot = []; }
  frames(n, color) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * CRUSH.length * 3), 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .9, toneMapped: false, side: THREE.DoubleSide, depthWrite: false })); m.frustumCulled = false; this.ball.add(m); return m;
  }
  setFrames(mesh, list, F = FRAME) {                 // list of [corners, layer, and a shape of its own if it has one]
    const P = mesh.geometry.attributes.position.array; let k = 0;
    for (const [c, l, own] of list) { const r = Math.pow(Q, l) * (l ? 1.045 : 1.014); for (const p of own || F) { bil(c, p[0], p[1], _c).multiplyScalar(r); _c.toArray(P, k); k += 3; } }
    mesh.geometry.setDrawRange(0, k / 3); mesh.geometry.attributes.position.needsUpdate = true; mesh.visible = k > 0;
  }
  events(p) {
    const C = this.g.C;
    for (const e of p.ev) {
      if (e.e === 'lock') {
        for (const [l, c] of e.put) { this.anim.set(l * C + c, { from: Math.log(Math.pow(Q, e.l) + Math.max(0, e.from - e.l) * LIFT) / LQ, t: 0, d: (e.from - e.l > .5 ? .1 : .01) + (e.l - l) * .05 }); this.grow[c] = .3; this.burst(c, l, COL[e.land], 4, .5); }
        this.kv -= e.from - e.l > 1 ? 2.6 : 1.1;
      } else if (e.e === 'rock') {
        this.anim.set(e.l * C + e.id, { from: e.l + 1.2, t: 0, d: .07 }); this.grow[e.id] = -.05; this.burst(e.id, Math.min(e.l, MAX - 1), EMBER, 9, 1.3); this.kv -= 1.5; this.w.shake = Math.max(this.w.shake, .5);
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

  // a few slow clouds and the shadow each lays on the ground. One melts away before it can cover the piece, a gap that matters or the middle of the view
  drift(dt, T) {
    const m = this.puffs, eye = _e.set(0, Math.sin(ELEV), Math.cos(ELEV)).applyQuaternion(_q.copy(this.ball.quaternion).invert()), open = this.w.calm; let n = 0; this.own.sun.value.set(...SUN).normalize().applyQuaternion(_q);
    for (let i = 0; i < 5; i++) {
      const o = this.sky[i], a = i * 2.4 + T * .02 * (1 + i * .16), y = [-.55, .35, .05, .78, -.2][i], r = Math.sqrt(1 - y * y); _d.set(Math.cos(a) * r, y, Math.sin(a) * r); if (i & 1) _d.set(_d.y, _d.z, _d.x);
      let to = clamp(((open ? .62 : .45) - _d.dot(eye)) * 5); if (!open && this.held && _d.dot(this.mid) > .35) to = 0; if (this.lead) for (const c of this.lead) if (_d.dot(this.stand[c].d) > .7) to = 0;
      const w = this.loose ? 0 : o.w + (to - o.w) * (1 - Math.exp(-dt * (to < o.w ? 24 : 1.2))); o.set(_d.x, _d.y, _d.z, w); if (w < .03) continue;
      const z = (.3 + .1 * hash(i + 3)) * w; m.setMatrixAt(n++, _m.compose(_a.copy(_d).multiplyScalar(clamp(this.tall + .14, 1.42, 1.72)), _q.setFromUnitVectors(UP, _d), _s.set(z, z * .9, z)));
    }
    m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true;
  }
  step(p, dt, T) {
    const load = clamp(p.load()); this.heat += (load - this.heat) * Math.min(1, dt * 3);
    const danger = clamp((this.heat - .7) / .3), core = this.own, air = this.air.material.uniforms;
    core.t.value = T; core.heat.value = this.heat;
    air.c.value.copy(CALM).lerp(HOT, clamp((this.heat - .35) * 1.7)); air.k.value = .8 + danger * (.5 + .5 * Math.sin(T * 9));
    // bounce
    this.kv += (-this.kick * 190 - this.kv * 15) * dt; this.kick += this.kv * dt; this.ball.position.y = this.kick * .8;
    // the board is only read again when the rules say it changed, and only redrawn while something on it moves
    const fresh = p.rev !== this.rev; if (fresh) { this.rev = p.rev; this.scan(p); }
    const busy = this.anim.size > 0 || !!p.doomed; if (fresh || busy || this.busy) this.busy = this.build(p, dt) || busy;
    this.tall += (Math.pow(Q, this.peak) - this.tall) * (1 - Math.exp(-dt * 1.8));
    if (this.hot.length) { this.gaps.material.opacity = .88 + .12 * Math.sin(T * 4.5); this.shimmer(T); }
    this.stepPiece(p, dt); this.stepView(p, dt); this.drift(dt, T); this.stepBits(dt); this.sparks.step(dt); this.trail.step(dt);
  }
  // which bands are nearly there, where their gaps are, how tall the world stands
  scan(p) {
    const g = this.g, C = g.C, N = this.N, hot = []; this.peak = 1; for (let c = 0; c < C; c++) this.peak = Math.max(this.peak, p.top(c));
    for (let l = 0; l < MAX; l++) for (let b = 0; b < g.bands.length; b++) { let n = 0; for (const c of g.bands[b]) if (p.cells[l * C + c]) n++; if (n >= 4 * N * .56 && n < 4 * N) hot.push([n, l, b]); }
    hot.sort((x, y) => y[0] - x[0]); hot.length = Math.min(hot.length, 2); this.hot = hot;
    const gl = [], seen = new Set(); let lead = null;
    for (const [, l, b] of hot) for (const c of g.bands[b]) if (!p.cells[l * C + c] && !seen.has(l * C + c) && gl.length < 20) { seen.add(l * C + c); gl.push([this.cor(c), l]); if (!lead) lead = []; if (b === hot[0][2] && l === hot[0][1]) lead.push(c); }
    this.setFrames(this.gaps, gl, GAP); this.lead = lead;
    this.beat.clear(); for (const [, l, b] of hot) g.bands[b].forEach((c, k) => { const i = l * C + c; if (!this.beat.has(i)) this.beat.set(i, []); this.beat.get(i).push(k / (4 * N) * 12.57); });
  }
  // what a block touches: J its sides, K its corners. Two blocks touch only while they move as one
  touch(p, i, c, lo, J, K) {
    const X = p.cells, A = this.anim, G = p.doomed, v = X[i], a = A.get(i), d = !!(G && G.has(i)), B = this.by[c], O = this.over[c];
    const link = q => { const u = X[q]; if (!u) return 0; const b = A.get(q); if (a ? !b || a.from !== b.from || a.d !== b.d : b) return 0; if (G && G.has(q) !== d) return 0; return u === v ? 2 : 1; };
    for (let k = 0; k < 4; k++) J[k] = link(lo + B[k]);
    for (let k = 0; k < 4; k++) { const s = J[k === 1 || k === 2 ? 1 : 0], t = J[k > 1 ? 3 : 2]; K[k] = s && t ? Math.min(s, t, link(lo + O[k])) : 0; }
    return (J[0] > 1) + (J[1] > 1) + (J[2] > 1) + (J[3] > 1);
  }
  lay1(j, c, land, deep, line, low) { const N = this.N, f = this.g.frames[c], I = this.info; j *= 4; const a = I.cell.array; a[j] = f.a / N * 2 - 1; a[j + 1] = f.b / N * 2 - 1; a[j + 2] = 2 / N; I.join.array.set(_J, j); I.nook.array.set(_K, j); const k = I.kin.array; k[j] = land; k[j + 1] = deep; k[j + 2] = line; k[j + 3] = low; }
  sent() { const m = this.crust; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; for (const k in this.info) this.info[k].needsUpdate = true; }
  build(p, dt) {
    const C = this.g.C, A = this.anim, gone = p.doomed, cp = p.state === 'clear' ? 1 - clamp(p.t / TUNE.clearT) : 0, m = this.crust; let more = false; this.lit.length = 0;
    const open = i => !p.cells[i] || A.has(i) || (gone && gone.has(i)); m.count = 0; this.deep.fill(0);
    for (let i = 0; i < p.cells.length; i++) {
      const v = p.cells[i]; if (!v) continue; const c = i % C, l = (i - c) / C, an = A.get(i), doom = gone && gone.has(i), y4 = this.by[c], lo = i - c, cap = l === MAX - 1 || open(i + C); let y = l;
      if (!an && !doom && !cap && !open(lo + y4[0]) && !open(lo + y4[1]) && !open(lo + y4[2]) && !open(lo + y4[3])) continue;   // walled in on every side: nobody can see it
      const deep = this.touch(p, i, c, lo, _J, _K) / 4; if (cap) this.deep[c] = deep;
      if (an) { an.t += dt; const k = clamp(an.t / an.d); y = an.y = an.from + (l - an.from) * k * k; if (k >= 1) an.done = true; }
      const j = m.count++; let s = Math.pow(Q, y); if (doom) s *= 1 + .1 * cp * cp; this.lay1(j, c, v, deep, this.beat.has(i) ? 1 : 0, l ? 0 : 1);
      m.setMatrixAt(j, _m.copy(this.basis[c]).multiply(_n.makeScale(s, s, s)));
      _k.setRGB(0, 0, 0); if (doom) _k.lerp(BLAST, cp); else if (this.beat.has(i)) this.lit.push({ m, j, k: this.beat.get(i), r: 0, g: 0, b: 0 });
      m.setColorAt(j, _k);
    }
    this.sent();
    // props on whatever is on top
    for (const m of this.flora) m.count = 0;
    if (this.crowned) { let t = 0; for (const c of this.markOn) t = Math.max(t, p.top(c)); const r = Math.pow(Q, t); this.mark.position.copy(this.markDir).multiplyScalar(r * .985); this.mark.scale.setScalar(r * this.wide); }
    for (let c = 0; c < C; c++) {
      const t = p.top(c); if (!t || this.crowned && this.markOn.includes(c)) continue; const i = (t - 1) * C + c, m = this.props[p.cells[i]], an = A.get(i); if (an && this.grow[c] < .3) { this.grow[c] = Math.min(this.grow[c], 0); continue; }
      if (this.far && this.by[c].some(d => d < c && p.top(d) && p.cells[(p.top(d) - 1) * C + d] === p.cells[i])) { this.grow[c] = Math.max(this.grow[c], .99); continue; }
      if (!an && this.grow[c] < 1) { this.grow[c] = Math.min(1, this.grow[c] + dt * 3.2); more = true; } const k = this.grow[c]; if (k <= 0) continue;
      const e = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2), r = Math.pow(Q, an ? an.y + 1 : t), z = r * e * this.fit(c) * (this.far ? 1.75 : .84 + .32 * this.deep[c]) * (gone && gone.has(i) ? 1 - cp : 1), up = 1 + this.stand[c].hill * SWELL * (Q - 1) * (.5 + .4 * this.deep[c]);
      if (m.pick) m.pick(m.count, p.cells[i], hash(c * 3.7 + 2)); m.setMatrixAt(m.count++, _m.compose(_a.copy(this.stand[c].d).multiplyScalar(r * up), this.stand[c].q, _s.set(z, z, z)));
    }
    for (const m of this.flora) { m.fix = m.count; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; }
    for (const [i, an] of A) if (an.done || !p.cells[i]) { A.delete(i); more = true; }
    return more;
  }
  // the lost world comes apart: k 0 whole, 1 nothing left. Outer blocks go first, each turning over, glowing, then drawn to the star (pull)
  shatter(p, k, pull) {
    const C = this.g.C, peak = Math.max(1, this.peak), m = this.crust; m.count = 0; this.piece.visible = false; _J.fill(0); _K.fill(0); for (const m of this.flora) m.count = 0;
    const part = (i, l, c, u) => {                    // how a loose part has moved: into _m
      const z = Math.pow(1 - u, .5) * (1 + .25 * Math.sin(u * Math.PI)), o = Math.pow(Q, l + .5), d = this.stand[c].d, h = hash(i * 3.1) - .5, g = hash(i * 5.7) - .5;
      _a.copy(d).multiplyScalar(o * (1 + u * 1.1)).addScaledVector(pull, u * u * 2.4); _a.x += h * u * 2.2; _a.y += g * u * 2.2;
      _s.set(h, g, .4).normalize(); _q.setFromAxisAngle(_s, u * (3 + h * 5)); _m.compose(_a, _q, _s.set(z, z, z)); return _m.multiply(_n.makeTranslation(-d.x * o, -d.y * o, -d.z * o));
    };
    for (let i = 0; i < p.cells.length; i++) {
      const v = p.cells[i]; if (!v) continue; const c = i % C, l = (i - c) / C, u = clamp((k - (1 - (l + 1) / peak) * .34 - hash(i * 2.3) * .22) / .44); if (u >= 1) continue;
      const s = Math.pow(Q, l), top = p.top(c) === l + 1; part(i, l, c, u);
      if (top && !(this.crowned && this.markOn.includes(c))) { const t = this.props[v], z = s * Q * this.fit(c) * (1 - u); if (t.pick) t.pick(t.count, v, hash(c * 3.7 + 2)); t.setMatrixAt(t.count++, _w.compose(_a.copy(this.stand[c].d).multiplyScalar(s * Q * 1.004), this.stand[c].q, _s.set(z, z, z)).premultiply(_m)); }
      this.lay1(m.count, c, v, 0, 0, 0); m.setMatrixAt(m.count, _m.multiply(this.basis[c]).multiply(_n.makeScale(s, s, s)));
      _k.copy(EMBER).multiplyScalar(clamp(u * 3) * (.35 + 1.5 * Math.sin(Math.min(1, u * 1.6) * Math.PI))); m.setColorAt(m.count++, _k);
    }
    this.sent();
    for (const m of this.flora) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; }
    if (this.crowned) { const u = clamp(k / .4), r = Math.pow(Q, peak); this.mark.visible = u < 1; this.mark.position.copy(this.markDir).multiplyScalar(r * (.985 + u)); this.mark.scale.setScalar(r * this.wide * (1 - u)); }
    this.core.scale.setScalar(.985 * Math.sqrt(Math.max(0, 1 - Math.pow(clamp(k / .86), 1.7)))); this.own.heat.value = 1 + k * 5; this.air.visible = k < .3; this.puffs.visible = false; this.loose = true;
  }
  shimmer(T) {
    for (const o of this.lit) { let w = 0; for (const k of o.k) w = Math.max(w, Math.pow(.5 + .5 * Math.sin(k - T * (this.ready ? 11 : 5)), this.ready ? 2 : 6)); const P = o.m.instanceColor.array, j = o.j * 3, u = 1 + w * .5; P[j] = o.r * u + w * .5; P[j + 1] = o.g * u + w * .36; P[j + 2] = o.b * u + w * .1; o.m.instanceColor.needsUpdate = true; }
  }
  cor(c) { const k = this.cc || (this.cc = []); return k[c] || (k[c] = corners(this.N, this.g.frames[c])); }
  // the same four corners, counted from the way this copy of the cell is facing
  facing(c) { const h = this.g.frames[c.id], u = c.f.u, d = v => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]; return d(h.u) > .5 ? 0 : d(h.r) > .5 ? 1 : d(h.u) < -.5 ? 2 : 3; }
  // where the piece would stand one step on, for the part of a step the finger has already travelled
  step1(p) {
    const f = p.cur ? p.cur.frame : p.frame, d = this.lean.d, t = p.cur ? p.cur.type * 4 + p.cur.rot : -1;
    if (this.sf !== f || this.sd !== d || this.st !== t) { this.sf = f; this.sd = d; this.st = t; let h = this.to = p.beside(d, f); if (p.cur) { for (let k = 0; k < p.cur.rot; k++) h = this.g.turn(h); this.toC = this.g.place(p.cur.type, h); } }
  }
  // the falling piece is one piece of country too: its blocks are knit where they touch, and coloured by what is shore, top and cliff
  knit(cur, land, fresh) {
    let key = cur.type * 4 + cur.rot; for (const c of cur.cells) key = key * 151 + c.id; if (!fresh && key === this.kk) return; this.kk = key;
    const g = this.g, C = cur.cells, has = f => C.some(c => c.id === g.id(f)) ? 2 : 0, sn = SHAPE.length, F = this.flat || (this.flat = new Float32Array(sn * 12)), K = this.piece.geometry.attributes.color.array, [top, pat, sho, clf] = PAINT[land], o = {};
    C.forEach((c, i) => {
      const f = c.f, u = [g.fwd(f, -1), g.fwd(f, 1)]; _J[0] = has(u[0]); _J[1] = has(u[1]); _J[2] = has(g.right(f, -1)); _J[3] = has(g.right(f, 1));
      [[0, -1], [1, -1], [1, 1], [0, 1]].forEach(([a, b], k) => { _K[k] = _J[a] && _J[b > 0 ? 3 : 2] ? has(g.right(u[a], b)) : 0; });
      SHAPE.forEach((v, j) => { bend(v, _J, _K, o); const e = (i * sn + j) * 3; F[e] = o.s; F[e + 1] = o.t; F[e + 2] = o.w + o.up * .12; });
      for (let j = 0; j < sn; j += 3) { let w = 9, h = 0; for (let k = 0; k < 3; k++) { bend(SHAPE[j + k], _J, _K, o); w = Math.min(w, o.w); h += o.shore; } _k.copy(w < .5 ? clf : h > 1.9 ? sho : hash(j + i * 7) > .6 ? pat : top).multiplyScalar(w < .5 ? 1 : .96 + hash(j * 1.3) * .1); for (let k = 0; k < 3; k++) _k.toArray(K, (i * sn + j + k) * 3); }
    });
    this.piece.geometry.attributes.color.needsUpdate = true;
  }
  stepPiece(p, dt) {
    const cur = p.cur, M = this.piece;
    if (!cur) { M.visible = this.ghost.visible = false; if (this.held) { const m = this.props[PIECES[this.held.type].land]; m.count = m.fix; m.visible = m.count > 0; } this.held = null; this.gk = -1; this.crush = false; this.ready = 0; return; }
    const n = cur.cells.length, land = PIECES[cur.type].land, fresh = this.held !== cur, sn = SHAPE.length, lay = this.lay = p.landing(), lean = this.lean;
    if (fresh) { if (this.held) for (const m of this.flora) { m.count = m.fix; m.visible = m.count > 0; } this.held = cur; this.fly = cur.alt; this.sc = Math.pow(Q, lay); }
    if (lean) this.step1(p); const B = lean && this.toC.length === n ? this.toC : null, rate = fresh ? 1 : 1 - Math.exp(-dt * (lean ? 30 : 26)); let far = fresh ? 1 : 0;
    this.mid.set(0, 0, 0);
    for (let i = 0; i < n; i++) {
      const A4 = this.cor(cur.cells[i].id), a = this.facing(cur.cells[i]), B4 = B && this.cor(B[i].id), b = B ? this.facing(B[i]) : 0;
      for (let j = 0; j < 4; j++) { _d.copy(A4[(j + a) % 4]); if (B) _d.lerp(B4[(j + b) % 4], lean.k).normalize(); const v = this.shape[i][j]; far = Math.max(far, v.distanceToSquared(_d)); if (far > 1e-7) v.lerp(_d, i >= this.sn ? 1 : rate).normalize(); this.mid.add(v); }
    }
    this.sn = n; this.mid.normalize(); this.fly += (cur.alt - this.fly) * (1 - Math.exp(-dt * 20)); this.sc += (Math.pow(Q, lay) - this.sc) * (1 - Math.exp(-dt * 24));
    const G = M.geometry, P = G.attributes.position.array, R = G.attributes.normal.array;
    if (far > 1e-7) {                            // cut the piece to the ground it hovers over; while it only falls, it is only moved
      this.knit(cur, land, fresh); const E = this.flat; for (let i = 0, k = 0, e = 0; i < n; i++) for (let j = 0; j < sn; j++, k += 3, e += 3) bil(this.shape[i], E[e], E[e + 1], _d).multiplyScalar(1 + E[e + 2] * (Q - 1)).toArray(P, k);
      for (let k = 0; k < n * sn * 3; k += 9) { _d.fromArray(P, k); _e.fromArray(P, k + 3).sub(_d); _f.fromArray(P, k + 6).sub(_d); _e.cross(_f).normalize(); for (let j = 0; j < 9; j += 3) _e.toArray(R, k + j); }
      G.attributes.position.needsUpdate = G.attributes.normal.needsUpdate = true; G.setDrawRange(0, n * sn);
    }
    M.visible = true; M.scale.setScalar(this.sc); M.position.copy(this.mid).multiplyScalar(Math.max(0, this.fly - lay) * LIFT);
    // its own land rides on it, drawn with the same things already growing on the ground
    const m = this.props[land], z0 = this.sc * Q; m.count = m.fix;
    for (let i = 0; i < (this.far ? 1 : n); i++) { _d.set(0, 0, 0); for (const v of this.shape[i]) _d.add(v); _d.normalize(); _q.setFromUnitVectors(UP, _d).multiply(_r.setFromAxisAngle(UP, hash(cur.type * 5 + i) * 6.28)); const z = z0 * this.fit(cur.cells[i].id) * (this.far ? 1.75 : 1); if (m.pick) m.pick(m.count, land, hash(cur.type * 5 + i + .5)); m.setMatrixAt(m.count++, _m.compose(_e.copy(_d).multiplyScalar(this.sc * Q * 1.004).add(M.position), _q, _s.set(z, z, z))); }
    m.visible = true; m.instanceMatrix.needsUpdate = true;
    // the outline lies on the ground each block will come to rest on. Gold: this drop closes a band. A red cross: that block is crushed
    let key = lay; for (const c of cur.cells) key = key * 151 + c.id;
    if (key !== this.gk || this.gv !== p.rev) {
      this.gk = key; this.gv = p.rev; const at = p.rest(), g = this.ghost.material, t = this.thru.material; this.crush = at.some(([l]) => l >= MAX); this.ready = p.closes().length;
      this.setFrames(this.ghost, at.map(([l, c]) => [this.cor(c), l, l >= MAX ? CRUSH : FRAME])); g.color.set(this.crush ? '#ff3b22' : this.ready ? '#ffc21a' : '#fff6dc'); t.color.copy(g.color);
    }
    const low = 1 - clamp((this.fly - lay - .4) / 2.4); this.thru.material.opacity = (this.crush ? .75 : this.ready ? .6 : .34) + low * (this.crush ? .25 : this.ready ? .4 : .6);
    this.ghost.visible = true;
  }
  face(f, out) {                                 // the turn that brings frame f to the front of the world, heading up the screen
    dirOf(this.N, f, .5, .5, _d); dirOf(this.N, f, 1, .5, _e).sub(dirOf(this.N, f, 0, .5, _f)); _e.addScaledVector(_d, -_e.dot(_d)).normalize().negate(); _f.crossVectors(_d, _e);
    return out.setFromRotationMatrix(_m.makeBasis(_f, _d, _e)).invert().premultiply(TILTED);
  }
  stepView(p, dt) {
    this.face(p.cur ? p.cur.frame : p.frame, _q); if (this.lean) { this.step1(p); _q.slerp(this.face(this.to, _r), this.lean.k); }
    if (!this.q) { this.q = true; this.ball.quaternion.copy(_q); }
    this.ball.quaternion.slerp(_q, 1 - Math.exp(-dt * (this.lean ? 30 : 15)));
  }
  stepBits(dt) {
    const B = this.bits, m = this.chunks; if (!B.length) { m.visible = false; return; } let n = 0;
    for (const b of B) { if ((b.l -= dt) <= 0) continue; B[n] = b; b.x.addScaledVector(b.v, dt); b.r += dt * 6; const z = b.s * Math.min(1, b.l * 2); m.setMatrixAt(n, _m.compose(b.x, _q.setFromEuler(_u.set(b.r, b.r * .7, 0)), _s.set(z, z, z))); m.setColorAt(n++, _k.copy(COL[b.land]).multiplyScalar(1.5)); }
    B.length = m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
  }
  /* Incoming meteors need no state of their own: each one's place comes from its
     countdown. Fly over from the rival, ring the planet, then dive at the cell. */
  rockAt(p, m, i, t, from, x) {
    const h = hash(m.id + i * 3.3), a = t * 1.5 + h * 6.28 + i * .4, rad = Math.max(2.25, this.tall + .55) + h * .35, go = clamp((TUNE.flight - t + i * .05) / 1.5), dive = clamp(1 - t / .42);
    _b.set(Math.cos(a) * rad, Math.sin(a) * rad * .28 + .5 + (h - .5) * .25, Math.sin(a) * rad * -.9); x.copy(from).lerp(_b, 1 - Math.pow(1 - go, 2)); x.y += Math.sin(go * Math.PI) * 1.2 * (go < 1 ? 1 : 0);
    if (dive > 0) { _d.copy(this.stand[m.id].d).applyQuaternion(this.ball.quaternion); x.lerp(_d.multiplyScalar(Math.pow(Q, p.top(m.id) + 1.2)), dive * dive); }
    return go < 1 || dive > 0;
  }
  stepRocks(p, T, dt, from, tick) {
    const n = Math.min(80, p.incoming.length), x = _a, few = n < 14; if (!n) { this.rocks.visible = false; return; }
    for (let i = 0; i < n; i++) {
      const m = p.incoming[i], h = hash(m.id + i * 3.3), z = .12 + h * .05; this.rockAt(p, m, i, Math.max(0, m.t - .05), from, _e); const fast = this.rockAt(p, m, i, m.t, from, x); _e.sub(x).normalize(); this.rocks.setMatrixAt(i, _m.compose(x, _q.setFromUnitVectors(_f.set(0, 0, 1), _e).multiply(_r.setFromAxisAngle(_f, T * 3 + h * 9)), _s.set(z, z, z)));
      if (tick && (i + this.w.tick) % 2 === 0) for (let k = 0; k < (fast && few ? 3 : 1); k++) { if (k) this.rockAt(p, m, i, m.t + k * dt * .67, from, x); this.trail.add(x, STILL, this.w.fire, fast ? .46 - k * .04 : .26, fast ? .4 : .24); }   // a fast one leaves an unbroken tail, not beads
    }
    this.rocks.count = n; this.rocks.visible = true; this.rocks.instanceMatrix.needsUpdate = true;
  }
  point(cam, T) {                              // a gold pointer at the rim when the gap is round the back
    this.arrow.visible = false; if (!this.lead || !this.lead.length) return;
    const v = _a, to = cam.getWorldDirection(_b).negate(), best = _c; let bd = -2;
    for (const c of this.lead) { v.copy(this.stand[c].d).applyQuaternion(this.ball.quaternion); const k = v.dot(to); if (k > bd) { bd = k; best.copy(v); } }
    if (bd > .22) return; best.addScaledVector(to, -best.dot(to)).normalize();
    this.arrow.visible = true; this.arrow.position.copy(best).multiplyScalar(this.tall + .55 + .08 * Math.sin(T * 7)).addScaledVector(to, .5); this.arrow.quaternion.setFromUnitVectors(UP, best);
  }
  free() { this.root.removeFromParent(); this.crust.geometry.dispose(); this.mats.m.dispose(); this.mats.d.dispose(); this.core.material.dispose(); }
}

/* ---------- keeping pace ----------
   Quality comes down in small steps nobody sees (8 percent of the pixels each), one second
   of slow frames at a time, and never goes back up while a match is on. If the last step
   bought nothing, pixels were not the trouble: the next match starts with them back. A match that ran clean
   from start to end earns one step back at the next start, unless that step has failed twice. */
export class Pace {
  constructor() { this.q = 0; this.last = 14; this.fails = []; this.rest(90); this.good = 0; this.from = this.back = null; this.stuck = 0; }
  rest(n) { this.wait = n; this.n = this.sum = this.bad = 0; }
  frame(ms) {                                    // one frame's length in; true when the quality step moved
    if (ms > 250) return false; if (this.wait > 0) { this.wait--; return false; }
    this.n++; this.sum += ms; if (ms > 21) this.bad++; if (this.n < 60 && this.sum < 1500) return false;
    const avg = this.sum / this.n, rough = this.bad / this.n; this.rest(0);
    if (avg <= 18 && rough < .15) { this.good++; return false; }
    this.good = 0; if (avg < this.stuck * 1.3) return false;
    // a screen shows whole refreshes only, so half the way down can still read as no gain: judge at the last step
    if (this.q >= this.last) { if (this.from && avg > this.from.avg * .95) { this.stuck = avg; this.back = this.from.q; } return false; }
    if (!this.from) this.from = { q: this.q, avg };
    this.fails[this.q] = (this.fails[this.q] || 0) + 1; this.q = Math.min(this.last, this.q + (avg > 32 ? 3 : avg > 24 ? 2 : 1)); this.rest(15); return true;
  }
  start() { this.from = null; if (this.back !== null) { this.q = this.back; this.back = null; this.good = 0; this.rest(60); return true; } const up = this.q > 0 && this.good > 20 && (this.fails[this.q - 1] || 0) < 2; if (up) this.q--; this.good = 0; this.rest(60); return up; }
}

/* ---------- the sky, the star, the views ---------- */
export class World {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.autoClear = false; r.info.autoReset = false; this.pace = new Pace(); this.sm = 1024;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(38, 1, .1, 400); this.T = 0; this.shake = 0; this.tick = 0;
    this.glow = glowTex(); this.fire = new THREE.Color('#ff7a22'); this.sphere = new THREE.SphereGeometry(1, 48, 32); this.props = props();
    this.pieceMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, flatShading: true });
    this.propMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 });
    this.rockMat = new THREE.MeshStandardMaterial({ color: '#54435c', roughness: .85, flatShading: true });
    this.rockMat.onBeforeCompile = o => { o.vertexShader = 'varying float vHot;\n' + o.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHot=position.z/length(position);'); o.fragmentShader = 'varying float vHot;\n' + o.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=mix(vec3(1.6,.20,.02),vec3(3.2,1.5,.35),smoothstep(.45,.9,vHot))*smoothstep(.12,.3,vHot);'); }; this.rockGeo = new THREE.IcosahedronGeometry(1, 0);
    this.chunkMat = new THREE.MeshStandardMaterial({ roughness: .5, emissive: '#ffb040', emissiveIntensity: .35 }); this.chunkGeo = new THREE.BoxGeometry(1, 1, 1);
    this.puffGeo = puffGeo(); this.puffMat = new THREE.MeshStandardMaterial({ color: '#fff4fa', emissive: '#b07cc8', emissiveIntensity: .42, roughness: 1, flatShading: true });
    const s = this.scene; s.add(new THREE.HemisphereLight('#c3b8ff', '#6a2440', 1.25));
    const k = this.key = new THREE.DirectionalLight('#ffe2b2', 3.9); k.position.set(...SUN); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 24 }); k.shadow.bias = -.002; k.shadow.normalBias = .03; s.add(k, k.target);
    this.rim = new THREE.DirectionalLight('#ff8a3c', 2.2); s.add(this.rim, this.rim.target);
    this.star = new THREE.Mesh(this.sphere, starMat()); this.star.renderOrder = 1; s.add(this.star);
    this.fires = new THREE.InstancedMesh(tongueGeo(), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), TONGUE.length); this.fires.frustumCulled = false; this.star.add(this.fires); this.scar = V(0, 0, 1);
    this.boom = new Sparks(this.glow, 520); s.add(this.boom.o); this.tail = new Sparks(this.glow, 26); Object.assign(this.tail.mat, { blending: THREE.NormalBlending, premultipliedAlpha: true, fragmentShader: this.tail.mat.fragmentShader.replace('vec4(vC,1.)', 'vec4(vC,min(1.,vC.r))') }); s.add(this.tail.o); this.ring = new THREE.Mesh(new THREE.RingGeometry(.955, 1, 72), new THREE.MeshBasicMaterial({ color: '#ffb04a', transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); this.ring.visible = false; s.add(this.ring); this.burst = 0;
    this.halo = [['#ffb14a', 5.2, .95], ['#ff5a2a', 11, .5], ['#ff3f6a', 20, .22]].map(([c, z, o]) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glow, color: c, opacity: o, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.userData = { z, o }; s.add(m); return m; });
    this.sky(); this.balls = []; this.flash = 0;
    fetch('./art/pieces.bin?v=20261229e').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => { this.kit = new Kit(b); this.balls.forEach(b => b.dress()); }).catch(() => { this.kit = null; });
  }
  sky() {
    const rt = new THREE.WebGLRenderTarget(1024, 512, { type: THREE.HalfFloatType }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 u;${NOISE}void main(){float a=(u.x-.5)*6.28318,b=(u.y-.5)*3.14159;vec3 d=vec3(cos(b)*cos(a),sin(b),cos(b)*sin(a));float n=fbm(d*2.2+4.),m=fbm(d*4.6+n*2.2),w=smoothstep(.42,.78,n*.6+m*.5);
      vec3 c=mix(vec3(.010,.008,.030),vec3(.045,.018,.085),n);c+=w*mix(vec3(.17,.03,.20),vec3(.03,.13,.22),smoothstep(.35,.65,m))*.75;c+=pow(w,3.)*vec3(.30,.10,.08)*.5;
      vec3 f=vec3(0.,${(-Math.sin(ELEV)).toFixed(4)},${(-Math.cos(ELEV)).toFixed(4)}),up=vec3(0.,-f.z,f.y);float z=dot(d,f);if(z>.2){vec2 p=vec2(d.x,dot(d,up))/z;float k=fbm(d*7.+n*3.),l=p.x*.95+p.y*.55+(n-.5)*.75+(k-.5)*.30;      // a river of gas lies slantwise behind the worlds, so an upright picture has one too
      float river=exp(-l*l*26.),vein=smoothstep(.10,.0,abs(l+.05+(k-.5)*.22))*smoothstep(.35,.65,k);vec3 g=mix(vec3(.21,.035,.17),vec3(.022,.13,.24),smoothstep(-.28,.22,-p.y+(k-.5)*.5));c+=smoothstep(.2,.5,z)*(1.-.8*smoothstep(.12,.29,p.y))*(g*river*(.02+1.25*k*k)+vec3(.24,.10,.13)*vein*river*.35);}
      gl_FragColor=vec4(c,1.);}` }));
    const s = new THREE.Scene(); s.add(q); this.r.setRenderTarget(rt); this.r.render(s, this.cam); this.r.setRenderTarget(null); rt.texture.mapping = THREE.EquirectangularReflectionMapping; this.scene.background = rt.texture;
    const n = 900, p = new Float32Array(n * 3), c = new Float32Array(n * 3), z = new Float32Array(n), v = V(), tint = [[1, 1, 1], [.75, .85, 1], [1, .85, .65], [1, .7, .8]];
    for (let i = 0; i < n; i++) { v.set(hash(i) - .5, hash(i + .3) - .5, hash(i + .7) - .5).normalize().multiplyScalar(180); v.toArray(p, i * 3); const t = tint[i % 4], b = .35 + hash(i * 3.1) * .65; c.set(t.map(x => x * b), i * 3); z[i] = hash(i * 9.7) > .95 ? 6 : 1.4 + hash(i * 5.3) * 1.5; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('size', new THREE.BufferAttribute(z, 1));
    this.stars = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { map: { value: this.glow }, k: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute float size;attribute vec3 color;varying vec3 c;uniform float k;void main(){c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=size*2.2*k;}', fragmentShader: 'uniform sampler2D map;varying vec3 c;void main(){gl_FragColor=vec4(c,1.)*pow(texture2D(map,gl_PointCoord).a,.8);}' })); this.stars.frustumCulled = false; this.scene.add(this.stars);
  }
  plates(grid) { const k = this.crackle || (this.crackle = {}); return k[grid.N] || (k[grid.N] = cracks(this.r, grid)); }   // once for each size of world
  setMatch(m) { if (!this.balls.length || this.balls[0].N !== m.grid.N || this.balls.length !== m.p.length) { this.balls.forEach(b => b.free()); this.balls = m.p.map((p, i) => { const b = new Ball(this, m.grid, i); this.scene.add(b.root); return b; }); } this.star.material.uniforms.map.value = this.plates(m.grid); this.balls.forEach(b => { b.g = m.grid; b.reset(); b.crown(b.i && m.bot ? m.bot.r.id : b.i && m.bots ? this.guest : null); }); this.flash = 0; this.burst = 0; this.boom.left = 0; if (this.pace.start()) this.size(this.W, this.H); }
  // at most 1.6 million pixels, less by the quality step; the last steps soften and then drop the shadows
  size(w, h) {
    if (!w) return; const q = this.pace.q, k = this.key; this.W = w; this.H = h; this.dpr = Math.max(.7, Math.min(2, window.devicePixelRatio || 1, Math.sqrt(1.6e6 / (w * h))) * Math.pow(.92, q / 2));
    this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.stars.material.uniforms.k.value = this.dpr;
    const sm = q < 7 ? 1024 : 512; if (sm !== this.sm) { this.sm = sm; k.shadow.mapSize.set(sm, sm); if (k.shadow.map) { k.shadow.map.dispose(); k.shadow.map = null; } } k.castShadow = q < 13;
  }
  frame(ms) { if (this.pace.frame(ms)) this.size(this.W, this.H); }
  // the renderer's own count for the last frame, every view and shadow pass together
  cost() { const i = this.r.info.render; return { draws: i.calls, triangles: i.triangles, pixels: Math.round(this.W * this.dpr) * Math.round(this.H * this.dpr), sharpness: +this.dpr.toFixed(2), step: this.pace.q }; }
  hit() { this.flash = 1.4; this.burst = 1e-4; this.shake = 1.2; this.spray = true; }   // a world has gone in
  step(m, dt) { this.T += dt; if (this.burst > 0) this.burst += dt; this.boom.step(dt); this.tick++; this.shake = Math.max(0, this.shake - dt * 2.2); this.flash = Math.max(0, this.flash - dt * .7); this.balls.forEach((b, i) => { b.events(m.p[i]); b.step(m.p[i], dt, this.T); }); }
  /* Where everything stands in one view, in screen parts from -1 to 1. The star and the rival
     share the top corners just under the orbit line, always whole; the piece falls between them.
     v.rect is in CSS pixels, so the line's 66 px are the same on every screen. */
  plan(asp, h) {
    const top = 1 - 132 / h;
    if (asp < .8) return { sink: .27, rival: .15, sun: .11, x: 1 - .07 - .15 / asp, y: top - .28, sx: .11 / asp - 1 + .08, sy: top - .2 };
    if (asp < 1.5) return { grow: asp > 1.02 ? 1.24 : 1.16, sink: asp > 1.02 ? .2 : .15, rival: .17, sun: .13, x: 1 - .06 - .17 / asp, y: top - .34, sx: .13 / asp - 1 + .07, sy: top - .26 };
    return { sink: .2, rival: .25, sun: .2, x: .64, y: .16, sx: -.64, sy: .36 };
  }
  // a ball near the edge of a wide picture is stretched by the lens: lean it back by as much, so a round thing looks round (k 1 all the way, 0 not at all)
  round(o, k) {
    const { cam } = this, c = _c.copy(o.position).applyMatrix4(cam.matrixWorldInverse); o.matrixAutoUpdate = false; _w.compose(o.position, o.quaternion, o.scale);
    if (k > 0 && c.z < 0) { const a = k * c.x / c.z, b = k * c.y / c.z; _m.set(1, 0, a, -a * c.z, 0, 1, b, -b * c.z, 0, 0, 1, 0, 0, 0, 0, 1); _w.premultiply(cam.matrixWorldInverse).premultiply(_m).premultiply(cam.matrixWorld); }
    o.matrix.copy(_w); o.matrixWorldNeedsUpdate = true;
  }
  // fall: null, or {i, k}: planet i is k of the way into the star. calm: the menu's own quiet view
  draw(m, views, dt, fall, calm) {
    const { r, cam, T } = this, Y = this.Y || (this.Y = { aim: V(), sp: V(), rp: V(), off: V(), dir: V(), p0: V(), pf: V(), q0: new THREE.Quaternion(), qf: new THREE.Quaternion(), at: [V(), V()], v: V(), w: V() });
    r.info.reset(); r.setScissorTest(true); this.star.material.uniforms.t.value = T; this.star.material.uniforms.flash.value = this.flash;
    TONGUE.forEach(([a, z, way], i) => { const live = .5 + .5 * Math.sin(T * (.5 + z * .5) + i * 2.4), A = a + T * .03, wide = z * (.20 + .05 * live); _q.setFromAxisAngle(_s.set(0, 0, 1), A - Math.PI / 2); _m.compose(_a.set(Math.cos(A), Math.sin(A), 0).multiplyScalar(.95), _q, _s.set(wide * way, .06 + z * (.05 + .17 * live), wide)); this.fires.setMatrixAt(i, _m); }); this.fires.instanceMatrix.needsUpdate = true;
    const scene = fall && !calm; if (!scene) this.tail.o.visible = false;
    for (let vi = 0; vi < views.length; vi++) {
      const v = views[vi], [x, y, w, h] = v.rect, asp = w / h, me = v.i, port = asp < .8, L = this.plan(asp, h); r.setViewport(x, y, w, h); r.setScissor(x, y, w, h);
      cam.aspect = asp; const go = scene ? clamp(fall.k / .36) : 0, e = go * go * (3 - 2 * go), my = this.balls[me].tall;
      const big = calm ? 1.4 : scene ? my + (Math.max(...this.balls.map(b => b.tall)) - my) * e : my, half = Math.tan(cam.fov * Math.PI / 360), need = 1.42 + (big - 1.19) * (calm ? .55 : .76), D = Math.max((need + 1.05) / half, need * 1.08 / (half * asp)) * (v.zoom || calm ? v.zoom || 1 : L.grow || 1);
      const aim = Y.aim.set(0, calm ? port ? .42 : .55 : L.sink * D * half / Math.cos(ELEV), 0); this.calm = !!calm; cam.up.copy(UP); cam.position.set(0, Math.sin(ELEV) * D, Math.cos(ELEV) * D).add(aim); cam.lookAt(aim); if (v.shift) cam.setViewOffset(w, h, v.shift[0] * w, v.shift[1] * h, w, h); else if (cam.view) cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      const spot = (out, nx, ny, d) => out.set(nx, ny, .5).unproject(cam).sub(cam.position).normalize().multiplyScalar(d).add(cam.position), sw = m.p[0].crit0 / m.p[0].crit();
      const sp = calm ? v.side ? spot(Y.sp, -.16, .3, D + 30) : port ? spot(Y.sp, -.55, .52, D + 34) : spot(Y.sp, -.66, .52, D + 30) : spot(Y.sp, L.sx, L.sy, D + 30);
      const rp = calm ? v.side ? spot(Y.rp, -.2, -.42, D + 9) : port ? spot(Y.rp, .52, .4, D + 9) : spot(Y.rp, .66, .3, D + 8) : spot(Y.rp, L.x, L.y, D + 9);
      const base = calm ? (port ? 1.55 : 1.9) * (.75 + sw * .35) : L.sun * half * (D + 30) * (.72 + .28 * sw), sr = base * (1 + this.flash * .7);
      // the crash is its own shot: the camera flies in until the star fills the frame and the falling world comes round it
      const R = Math.max(base / ((port ? .92 : .74) * half * asp), base / (.52 * half)), ax = base * (port ? .46 : 1.5), ay = base * (port ? 1.3 : 1.08), low = base * (port ? .3 : .1);
      if (scene) {
        Y.p0.copy(cam.position); Y.q0.copy(cam.quaternion); Y.dir.copy(sp).sub(Y.p0).normalize(); Y.pf.copy(sp).addScaledVector(Y.dir, -R); cam.position.copy(Y.pf); cam.lookAt(sp); cam.rotateX(-Math.atan((port ? .1 : .06) * half)); Y.qf.copy(cam.quaternion);
        cam.position.lerpVectors(Y.p0, Y.pf, e); cam.quaternion.slerpQuaternions(Y.q0, Y.qf, e); cam.updateMatrixWorld();
      }
      this.fires.quaternion.copy(cam.quaternion); const su = this.star.material.uniforms; su.near.value = e; su.scar.value.set(this.scar.x, this.scar.y, this.scar.z, scene && fall.k >= 1 ? this.burst : -1);
      const shot = (out, X, Z, U) => out.set(X, Z, U).applyQuaternion(Y.qf).add(sp);
      this.star.position.copy(sp); this.star.scale.setScalar(sr); this.round(this.star, 1 - e); this.halo.forEach((q, i) => { q.position.copy(sp).sub(cam.position); q.position.multiplyScalar(1 + sr * 1.05 / q.position.length()).add(cam.position); const z = sr * q.userData.z * (1 + .03 * Math.sin(T * (2 + i)) + this.flash * .5); q.scale.set(z, z, 1); q.material.opacity = Math.min(1, q.userData.o + this.flash * .2); });
      this.rim.position.copy(sp);
      const mine = m.p.length > 1 ? Y.off.copy(rp) : Y.off.set(4, 9, -12);
      for (let i = 0; i < this.balls.length; i++) {
        const b = this.balls[i], own = i === me, pos = Y.at[i]; if (views.length < 2) b.away(!own && port && !calm && !fall); let s = own || calm ? 1 : L.rival * half * (D + 9) / (b.tall + .3), hide = false; pos.copy(own ? STILL : rp);
        if (fall && calm && fall.i === i) { const k = fall.k, q = k * k * (3 - 2 * k); pos.lerp(sp, q).add(Y.v.set(1, .2, 0).applyQuaternion(cam.quaternion).multiplyScalar((own ? (port ? 1.5 : 5) : (port ? 1.2 : -4)) * Math.sin(q * Math.PI))); s = 1 - .3 * q; hide = k >= 1; }
        if (scene) {
          Y.w.copy(b.root.position); const small = base * .5 / b.tall;
          // it comes up from below, once round the star and down onto its face, coming apart on the last leg until nothing is left
          if (fall.i === i) {
            const u = clamp((fall.k - .22) / .78), size = u => small * ((port ? 1.02 : 1.25) - (port ? .3 : .55) * u), at = (u, out) => { const a = -1.5 + 6.4 * Math.pow(u, 1.35), g = 1 - (port ? .8 : .62) * Math.pow(u, 2.2), X = Math.cos(a) * ax * g, Z = Math.sin(a) * ay * g - low * (1 - u); return shot(out, X, Z, Math.sqrt(Math.max(0, base * base - X * X - Z * Z)) + size(u) * b.tall * (1.5 - 1.7 * u * u)); };
            at(u, Y.v); this.scar.copy(Y.v).sub(sp).normalize(); pos.lerp(Y.v, e); s += (size(u) - s) * e; hide = fall.k >= 1;
            if (vi === 0 && fall.k > BREAK && !hide) { Y.w.copy(sp).sub(pos).normalize().applyQuaternion(_q.copy(b.ball.quaternion).invert()); b.shatter(m.p[i], clamp((fall.k - BREAK) / (.985 - BREAK)), Y.w); }
            // the burning tail is laid along the way it has just come
            const n = this.tail.n; for (let j = 0; j < n; j++) { const t = this.tail.p[j], w = u - .012 * (j + 1); t.v.set(0, 0, 0); t.m = 1; t.l = w > 0 && !hide ? e * e * e * (1 - j / n) : 0; if (t.l > 0) { at(w, t.x).sub(Y.v).multiplyScalar(e).add(pos); t.x.addScaledVector(Y.dir, size(u) * b.tall * .6); t.s = size(u) * b.tall * (2.5 - 1.5 * j / n); t.c.copy(BURN); } } this.tail.left = 1; this.tail.step(0);
          }
          else { shot(Y.v, -half * asp * (port ? .66 : .74) * R * 1.1, half * (port ? .55 : .5) * R * 1.1, -R * .1); pos.lerp(Y.v, e); s += (half * (port ? .085 : .15) * R * 1.1 / (b.tall + .3) - s) * e; }
        }
        b.root.visible = !hide; b.root.position.copy(pos); b.root.scale.setScalar(s); this.round(b.root, own ? 0 : 1 - e); if (own !== b.cast) { b.cast = own; for (const o of b.casts) o.castShadow = own; }
        b.ghost.visible = b.held !== null && own && !fall; b.gaps.visible = b.hot.length > 0 && own && !fall && !calm; if (own && !calm && !fall) b.point(cam, T); else b.arrow.visible = false;
        if (fall && fall.i === i) b.rocks.visible = false; else { Y.v.copy(mine); if (!own) Y.v.negate(); b.stepRocks(m.p[i], T, dt, Y.v.divideScalar(s), vi === 0); }
        b.sparks.mat.uniforms.px.value = b.trail.mat.uniforms.px.value = this.boom.mat.uniforms.px.value = this.tail.mat.uniforms.px.value = h * this.dpr / (2 * half);
        if (scene && fall.i === i && vi === 0 && fall.k < 1 && fall.k > .02 && (views.length < 2 || e >= 1)) for (let j = 0; j < 6; j++) { Y.v.set(Math.random() - .5, Math.random() - .5, Math.random() - .5); this.boom.add(Y.p0.copy(pos).addScaledVector(Y.v, s * b.tall * 1.7), Y.v.multiplyScalar(s * .9), j % 3 ? this.fire : EMBER, s * b.tall * (.35 + Math.random() * .4), .5 + Math.random() * .7); }
      }
      if (scene && this.spray) { this.spray = false; if (this.burst < .5) for (let j = 0; j < 420; j++) { Y.v.set(Math.random() - .5, Math.random() - .5, Math.random() - .3).normalize().applyQuaternion(cam.quaternion); this.boom.add(Y.w.copy(sp).addScaledVector(Y.v, base * .85), Y.v.multiplyScalar(base * (.5 + Math.random() * 2.2)), j % 3 ? this.fire : COL[1 + j % 7], base * (.1 + Math.random() * .26), .9 + Math.random() * 1.6); } }
      const u = clamp(this.burst / 1.1); this.ring.visible = !!scene && this.burst > 0 && u < 1; if (this.ring.visible) { this.ring.position.copy(sp); this.ring.quaternion.copy(cam.quaternion); this.ring.scale.setScalar(base * (1 + 3.2 * (1 - Math.pow(1 - u, 3)))); this.ring.material.opacity = .8 * (1 - u) * (1 - u); }
      if (v.flip) cam.rotateZ(Math.PI);
      if (this.shake > 0) { cam.position.x += Math.sin(T * 71) * this.shake * .07; cam.position.y += Math.cos(T * 83) * this.shake * .07; }
      r.clear(); r.render(this.scene, cam);
    }
  }
}
