/* One clay body: a single skin with baked thumb marks, bent by bones, drawn in one call.
   load(name) brings the three files made by tools/clay/make.mjs; new Skin(data) gives a body; skin.set(P) poses it from points. */
import * as THREE from '../vendor/three.module.min.js';
import { clayLook } from './look.js';
import * as GOOSE from './goose.js'; import * as DRACULA from './dracula.js';
import * as RASPUTIN from './rasputin.js'; import * as MEDUSA from './medusa.js'; import * as BIGFOOT from './bigfoot.js'; import * as HORSEMAN from './horseman.js';
import * as MONSTER from './monster.js';
import * as MUMMY from './mummy.js';
import * as MONKEY from './monkey.js';
import * as WOLF from './wolf.js';
import * as ALIEN from './alien.js';
import * as ROBIN from './robin.js';
import * as BABA from './baba.js';
import * as BUNYAN from './bunyan.js';
import * as HENRY from './henry.js';
import * as GINGER from './gingerbread.js';
import * as HUMPTY from './humpty.js';
import * as GHOST from './ghost.js';
import * as MOTHMAN from './mothman.js';
import * as MINOTAUR from './minotaur.js';
import * as PIPER from './piper.js';
import * as CYCLOPS from './cyclops.js';
import * as RUMPEL from './rumpel.js';
import * as PHOENIX from './phoenix.js';
import * as KRAKEN from './kraken.js';
export const BODIES = { mummy: MUMMY, wolf: WOLF, monkey: MONKEY, monster: MONSTER, goose: GOOSE, dracula: DRACULA, rasputin: RASPUTIN, medusa: MEDUSA, bigfoot: BIGFOOT, horseman: HORSEMAN }, ready = {};
BODIES.alien = ALIEN;
BODIES.robin = ROBIN;
BODIES.baba = BABA;
BODIES.bunyan = BUNYAN;
BODIES.henry = HENRY;
BODIES.gingerbread = GINGER;
BODIES.humpty = HUMPTY;
BODIES.ghost = GHOST;
BODIES.mothman = MOTHMAN;
BODIES.minotaur = MINOTAUR;
BODIES.piper = PIPER;
BODIES.cyclops = CYCLOPS;
BODIES.rumpel = RUMPEL;
BODIES.phoenix = PHOENIX;
BODIES.kraken = KRAKEN;
export const V = '?v=23';
/* the page fetches; the look tool, which has no page, hands in its own two readers. x.z.bin is x.bin packed small (about half); a phone that cannot unpack takes the plain one */
const grab = async u => { const r = await fetch(u); if (!r.ok) throw Error(u); return r; }, packed = async u => new Response((await grab(u.replace('.bin', '.z.bin'))).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), plain = async u => (await grab(u)).arrayBuffer();
export const from = { bytes: u => window.DecompressionStream ? packed(u).catch(() => plain(u)) : plain(u), picture: u => new Promise((ok, no) => new THREE.TextureLoader().load(u, ok, undefined, no)) };
export async function load(name) { if (ready[name]) return ready[name]; const at = new URL('./' + name, import.meta.url).href, [b, map, bump] = await Promise.all([from.bytes(at + '.bin' + V), from.picture(at + '-c.webp' + V), from.picture(at + '-n.webp' + V)]);
  const n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let o = 4 + n; const take = (T, k) => { const a = new T(b, o, k); o += a.byteLength; return a; }, { nv, ni, lo, hi } = h, p16 = take(Uint16Array, nv * 4), n8 = take(Int8Array, nv * 4), uv = take(Uint16Array, nv * 2).slice(), si = take(Uint8Array, nv * 4).slice(), sw = take(Uint8Array, nv * 4).slice() /* copies, or the whole file would stay in memory behind them */, st = take(Uint8Array, ni * 2), ix = new Uint16Array(ni), p = new Float32Array(nv * 3), nm = new Int8Array(nv * 3), gl = new Float32Array(nv), rg = new Uint8Array(nv); for (let i = 0, a = 0; i < ni; i++) { const z = st[i] | st[ni + i] << 8; ix[i] = a += z >> 1 ^ -(z & 1); } /* the triangles come as steps from one corner to the next, which packs to half */
  for (let i = 0; i < nv; i++) { for (let k = 0; k < 3; k++) { p[i * 3 + k] = lo[k] + p16[i * 4 + k] / 65535 * (hi[k] - lo[k]); nm[i * 3 + k] = n8[i * 4 + k]; } gl[i] = p16[i * 4 + 3] / 65535; if (h.reg) { rg[i] = gl[i] * 4 + .0001; gl[i] = gl[i] * 4 - rg[i]; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nm, 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); g.setAttribute('gloss', new THREE.BufferAttribute(gl, 1)); g.setAttribute('region', new THREE.BufferAttribute(rg, 1)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3);
  for (const t of [map, bump]) { t.flipY = false; t.anisotropy = 4; t.needsUpdate = true; } map.colorSpace = THREE.SRGBColorSpace; return ready[name] = { name, g, map, bump, body: BODIES[name] }; }
export function clayMat(data) { const m = new THREE.MeshStandardMaterial({ map: data.map, normalMap: data.bump, roughness: 1, metalness: 0 }); m.dents = [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, 0)); m.shake = { value: .6 }; m.step = { value: 0 }; m.grey = { value: 0 }; m.rock = { value: new THREE.Vector4(.3, 1.9, 0, 0) }; m.split = { value: new THREE.Vector3(0, 0, 0) }; m.smear = { value: 0 }; m.blow = { value: new THREE.Vector4(0, 0, 0, 0) }; m.blowT = { value: 0 }; m.was = { value: null }; m.wash = { value: new THREE.Vector4(1, 1, 1, 0) }; m.fed = { value: 1 }; m.face = { value: new THREE.Vector2(...(data.body.FACE || [9, 9])) }; m.hair = { value: new THREE.Color(1, 1, 1) };
  m.customProgramCacheKey = () => 'skin'; m.onBeforeCompile = s => { s.uniforms.uStep = m.step; s.uniforms.uGrey = m.grey; s.uniforms.uRock = m.rock; s.uniforms.uSplit = m.split; s.uniforms.uSmear = m.smear; s.uniforms.uBlow = m.blow; s.uniforms.uBlowT = m.blowT; s.uniforms.uWas = m.was; s.uniforms.uWash = m.wash; s.uniforms.uFed = m.fed; s.uniforms.uHair = m.hair; s.uniforms.uShake = m.shake; s.uniforms.uFace = m.face; s.uniforms.uDent = { value: m.dents };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute float gloss, region; varying float vGloss, vRegion; varying vec3 vRest; uniform vec2 uFace; uniform float uStep, uShake, uSmear; uniform vec4 uDent[4], uBlow; uniform float uBlowT; uniform highp sampler2D uWas;
mat4 wasBone(float i) { int n = textureSize(uWas, 0).x, j = int(i) * 4, x = j % n, y = j / n; return mat4(texelFetch(uWas, ivec2(x, y), 0), texelFetch(uWas, ivec2(x + 1, y), 0), texelFetch(uWas, ivec2(x + 2, y), 0), texelFetch(uWas, ivec2(x + 3, y), 0)); }`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
vGloss = gloss; vRegion = region; vRest = position; vec3 clay = vec3(0.); { for (int i = 0; i < 4; i++) { float s = uDent[i].w; if (s > .0005) { vec3 q = position - uDent[i].xyz; float g = exp(-dot(q, q) * 95.); clay -= objectNormal * s * g; objectNormal -= q * 190. * s * g; } }
vec3 w = position * 9. + uStep * vec3(2.1, 4.7, 3.3), c = cos(w.yzx + 1.7 * sin(w.zxy * .7)); clay += c * .0021 * uShake; objectNormal = normalize(objectNormal + c.zxy * .03 * uShake); }`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
transformed += clay;`)
      /* a smear: for one held picture the trailing side of anything fast is pulled back toward where it was */
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>
if (uSmear > .01) { vec4 a = bindMatrix * vec4(transformed * 0. + position, 1.); vec4 w = (wasBone(skinIndex.x) * a * skinWeight.x + wasBone(skinIndex.y) * a * skinWeight.y + wasBone(skinIndex.z) * a * skinWeight.z + wasBone(skinIndex.w) * a * skinWeight.w); vec3 d = (bindMatrixInverse * w).xyz - transformed; float l = length(d);
if (l > .06) { d /= l; float back = smoothstep(-.1, .9, dot(normalize(objectNormal), d)), rough = .9 + .1 * sin(position.y * 41. + position.z * 37. + position.x * 23.); /* a face stays clean, or the smear would cover the eyes */ float face = smoothstep(uFace.y - .1, uFace.y + .1, position.y) * smoothstep(uFace.x - .14, uFace.x + .04, position.x); transformed += d * min(l * .6, .34) * back * rough * uSmear * (1. - face) * mix(1., .28, smoothstep(uFace.y - .3, uFace.y - .12, position.y)) /* a skull pulled long looks like a hood */ * (region > .5 && region < 1.5 ? .22 : 1.) * (gloss > .6 ? 0. : 1.); } }`);
    /* a blow goes in: a hollow where it lands, the clay it pushes aside standing round it, and a wave that runs away from it over the whole body. xyz where, w how deep */
    s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `if (abs(uBlow.w) > .002) { vec3 q = transformed - uBlow.xyz; float r = length(q) + .001, hole = uBlow.w * exp(-r * r * 8.5), lip = abs(uBlow.w) * .5 * exp(-(r - .42) * (r - .42) * 26.), run = abs(uBlow.w) * .3 * sin(r * 17. - uBlowT * 46.) * exp(-r * 1.5) * smoothstep(.1, .4, r); vec3 D = vec3(-.96, .1, -.26), o = q / r;
transformed += D * hole + o * (lip + run); vec3 N = normalize(vNormal), dv = normalMatrix * (q * (-17. * hole)); vNormal = normalize(N - dv * dot(normalize(normalMatrix * D), N) - normalize(normalMatrix * o) * abs(uBlow.w) * (.3 * 17. * cos(r * 17. - uBlowT * 46.) * exp(-r * 1.5) * smoothstep(.1, .4, r) * .5 - 26. * (r - .42) * exp(-(r - .42) * (r - .42) * 26.) * .35)); }
#include <project_vertex>`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vGloss, vRegion; varying vec3 vRest; uniform float uGrey, uFed; uniform vec4 uRock; uniform vec3 uSplit; float rocky = 0., edge = 0.;
vec3 chip3(vec3 p) { return fract(sin(vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)))) * 43758.5453); } uniform vec4 uWash; uniform vec3 uHair;`).replace('#include <color_fragment>', `#include <color_fragment>
/* region 1 is skin that goes from candle wax to warm as he feeds, region 2 is hair that takes one colour */
if (vRegion > 1.5) diffuseColor.rgb *= uHair; else if (vRegion > .5 && uFed < 1.) { float g = dot(diffuseColor.rgb, vec3(.3, .59, .11)) / .6; diffuseColor.rgb = mix(mix(vec3(.47, .43, .53) * pow(g, 1.4), diffuseColor.rgb * .8, .16), diffuseColor.rgb, uFed); }
/* stone: it runs over him from one spot (uRock) as far as uGrey says, splits into plates (uSplit.x) and the plates drop off one after another (uSplit.y), from the top down and only past uSplit.z. His eyes stay his own until he is all stone */
if (uGrey > .004) { vec3 q = vRest; float far = distance(q, uRock.xyz) + .05 * sin(q.x * 13. + q.y * 7.) + .045 * sin(q.y * 17. - q.z * 11.), R = uGrey * 2.6, gap = R - far; rocky = smoothstep(-.012, .012, gap) * (1. - step(.6, vGloss) * (1. - smoothstep(.85, .98, uGrey))); edge = exp(-gap * gap * 190.) * uRock.w;
float line = 0.; if (uSplit.x > .01 && rocky > 0.) { vec3 s = q * 5.2 + .25 * sin(q.yzx * 9.), c = floor(s - .5), w = vec3(0.); float a = 9., b = 9.; for (int i = 0; i < 8; i++) { vec3 o = c + vec3(float(i & 1), float((i >> 1) & 1), float(i >> 2)), h = chip3(o), v = o + .22 + h * .56 - s; float l = dot(v, v); if (l < a) { b = a; a = l; w = h; } else if (l < b) b = l; }
line = (1. - smoothstep(.0, .13 * uSplit.x, sqrt(b) - sqrt(a))) * step(w.y * .8, uSplit.x); if (far > uSplit.z * 2.6) rocky *= step(uSplit.y * 1.02, w.x * .5 + .5 * (1. - clamp(q.y * .48, 0., 1.))); }
float g = dot(diffuseColor.rgb, vec3(.3, .5, .2)), m = .5 + .25 * sin(q.x * 31. + 2. * sin(q.y * 19.)) + .25 * sin(q.y * 43. + 3. * sin(q.z * 23. + q.x * 7.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .96, .92) * (g * .5 + .25) * (.84 + .26 * m) * (1. - .86 * line), rocky); } diffuseColor.rgb = mix(diffuseColor.rgb, uWash.rgb * (.35 + .65 * dot(diffuseColor.rgb, vec3(.33))), uWash.a);`).replace('#include <emissivemap_fragment>', `/* a struck body flares in its own colours. White on a black coat looked like a ghost */
totalEmissiveRadiance *= diffuseColor.rgb * 3. + .12; totalEmissiveRadiance += vec3(.34, 1., .5) * edge;
#if NUM_DIR_LIGHTS > 1
{ vec3 lamp = directionalLights[0].color + directionalLights[1].color; totalEmissiveRadiance += diffuseColor.rgb * lamp * vec3(.062, .046, .029) * smoothstep(.75, -.6, normal.y); } /* the lit floor gives a little warmth back to whatever leans over it. It dims with the lamps, so the films keep their dark */
#endif`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = mix(.86, mix(.16, .9, rocky), vGloss);`); clayLook(s); }; return m; }
export class Skin { constructor(data, mat) { const { NAMES, REST, bones } = this.body = data.body, n = NAMES.length; this.went = this.rest = 0; this.mat = mat || clayMat(data); const r = bones(REST, new Float32Array(n * 12)); this.now = r.slice(); const M = i => new THREE.Matrix4().set(r[i], r[i + 3], r[i + 6], r[i + 9], r[i + 1], r[i + 4], r[i + 7], r[i + 10], r[i + 2], r[i + 5], r[i + 8], r[i + 11], 0, 0, 0, 1);
    this.bones = NAMES.map((name, i) => { const b = new THREE.Bone(); b.name = name; b.matrixAutoUpdate = false; b.matrix.copy(M(i * 12)); return b; }); this.group = new THREE.Group(); const mesh = this.mesh = new THREE.SkinnedMesh(data.g, this.mat); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; /* the bones are not in the scene: three would walk all ninety of them two or three times a picture */ this.group.add(mesh); mesh.bind(new THREE.Skeleton(this.bones, NAMES.map((_, i) => M(i * 12).invert())), new THREE.Matrix4());
    const k = mesh.skeleton; this.at = new Float64Array(16); this.fresh = true; k.update = () => this.place(); k.computeBoneTexture(); const t = k.boneTexture.image; this.old = new THREE.DataTexture(new Float32Array(k.boneMatrices.length), t.width, t.height, THREE.RGBAFormat, THREE.FloatType); this.old.needsUpdate = true; this.mat.was.value = this.old; }
  /* a new pose begins: remember where the last one was, for the smear a blow leaves behind it */
  turn(smear = 0) { if (smear > 0) { this.old.image.data.set(this.mesh.skeleton.boneMatrices); this.old.needsUpdate = true; } this.mat.smear.value = smear; this.went = 9; }
  /* between poses: the smear closes, the dents press out, and the next of four slightly different sculpts comes only when some part has travelled a hand's breadth, so a body at rest never crawls */
  work(dt) { const m = this.mat; m.smear.value = dt > .03 ? 0 : Math.max(0, m.smear.value - dt * 15); this.rest += dt; if (this.went > .16 && this.rest > .08) { this.went = this.rest = 0; m.step.value = (m.step.value + 1) % 4; } for (const d of m.dents) if (d.w > 0) d.w = Math.max(0, d.w - dt * .0143); }
  free() { this.old.dispose(); this.mesh.skeleton.dispose(); }
  dent(x, y, z, w) { const D = this.mat.dents; let k = 0; for (let i = 1; i < 4; i++) if (D[i].w < D[k].w) k = i; for (let i = 0; i < 4; i++) if (D[i].w > 0 && Math.hypot(D[i].x - x, D[i].y - y, D[i].z - z) < .1) k = i; D[k].set(x, y, z, Math.min(.06, Math.max(w, D[k].w * .6 + w))); }
  set(P) { const a = this.now, L = this.last ||= new Float32Array(a.length); L.set(a); this.body.bones(P, a); let far = 0; for (let o = 9; o < a.length; o += 12) far = Math.max(far, Math.abs(L[o] - a[o]) + Math.abs(L[o + 1] - a[o + 1])); this.went += far; this.fresh = true; }
  /* three asks for this once a picture, just before it draws: every bone from the body to the ring, times the way back out of its rest. Nothing moved, nothing is sent */
  place() { const k = this.mesh.skeleton, W = this.mesh.matrixWorld.elements, w = this.at; let same = !this.fresh; for (let i = 0; i < 16; i++) if (w[i] !== W[i]) { w[i] = W[i]; same = false; } if (same) return; this.fresh = false; const a = this.now, B = k.boneMatrices, I = k.boneInverses, x0 = w[0], x1 = w[1], x2 = w[2], y0 = w[4], y1 = w[5], y2 = w[6], z0 = w[8], z1 = w[9], z2 = w[10], t0 = w[12], t1 = w[13], t2 = w[14];
    for (let i = 0, o = 0, q = 0; i < I.length; i++, o += 12, q += 16) { const e = I[i].elements, a0 = a[o], a1 = a[o + 1], a2 = a[o + 2], b0 = a[o + 3], b1 = a[o + 4], b2 = a[o + 5], c0 = a[o + 6], c1 = a[o + 7], c2 = a[o + 8], d0 = a[o + 9], d1 = a[o + 10], d2 = a[o + 11];
      for (let r = 0; r < 3; r++) { const X = r ? r > 1 ? x2 : x1 : x0, Y = r ? r > 1 ? y2 : y1 : y0, Z = r ? r > 1 ? z2 : z1 : z0, T = r ? r > 1 ? t2 : t1 : t0, A = X * a0 + Y * a1 + Z * a2, N = X * b0 + Y * b1 + Z * b2, C = X * c0 + Y * c1 + Z * c2, D = X * d0 + Y * d1 + Z * d2 + T;
        B[q + r] = A * e[0] + N * e[1] + C * e[2]; B[q + 4 + r] = A * e[4] + N * e[5] + C * e[6]; B[q + 8 + r] = A * e[8] + N * e[9] + C * e[10]; B[q + 12 + r] = A * e[12] + N * e[13] + C * e[14] + D * e[15]; } B[q + 15] = 1; } k.boneTexture.needsUpdate = true; } }
