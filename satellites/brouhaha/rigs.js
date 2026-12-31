/* BROUHAHA skeletons. Nothing here changes a fight; it only draws one.

   HOW A BODY MOVES. A pose is a small list of numbers: where the hips are, how far it leans, where each
   hand and foot is. poses.js names the poses. Every number chases its target on a spring, so any pose can
   interrupt any other and the body still flows, overshoots and settles by itself. No clips, no blend trees.
   Then two bone IK bends the elbows and knees, and Tube wraps skin round the bones.

   Bodies are built facing +x with the camera at +z. The root is mirrored with scale.x to face left. */
import * as THREE from './vendor/three.module.min.js';
import { POSES, BASE_POSE } from './poses.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (v, a, b) => Math.max(a, Math.min(b, v));
export const INK = 0x2a1a2e;
const ramp = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 190, 190, 190, 255, 255, 255, 255, 255, 255, 255, 255, 255]), 4, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
/* Two looks from one set of bodies. ink: three flat steps of light and a plum outline.
   clay: soft light, thumb dents and fine ridges pressed into the surface, re-pressed twelve times a second
   the way real clay changes under an animator's hands. Change look.clay, then rebuild the fighters. */
export const look = { clay: true }, boil = { value: 0 };
const NOISE = `varying vec3 vC; uniform float uBoil;
float hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float dent(vec3 p){vec3 q=p+uBoil*.013;float big=nn(q*6.5+uBoil*.21),m=smoothstep(.6,.85,nn(p*4.+7.));float ridge=sin(length(p.xy-floor(p.xy*3.+.5)/3.)*150.+nn(p*9.)*5.);return big*.03+nn(q*19.)*.007+ridge*m*.0007;}
`;
function clay(m, lite) { m.customProgramCacheKey = () => 'clay' + (lite ? 1 : 0); /* lite is for the crowd: one noise lookup in place of five */ m.onBeforeCompile = s => { s.uniforms.uBoil = boil;
  s.vertexShader = 'varying vec3 vC;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvC = position;');
  s.fragmentShader = NOISE + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= .9 + .2 * nn(vC * 5. + 3.);')
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 e = -vViewPosition, sx = dFdx(e), sy = dFdy(e), r1 = cross(sy, normal), r2 = cross(normal, sx); float h = ${lite ? 'nn(vC * 7. + uBoil * .21) * .035' : 'dent(vC)'}, dt = dot(sx, r1); normal = normalize(abs(dt) * normal - sign(dt) * (dFdx(h) * r1 + dFdy(h) * r2)); }`); }; return m; }
export const toon = (c, o, lite) => look.clay ? clay(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .68, metalness: 0 }, o)), lite) : new THREE.MeshToonMaterial(Object.assign({ color: c, gradientMap: ramp }, o));
/* Black clay that is not a hole. A cool rim along every edge, a little of the tent's warm floor underneath, and worn grey
   from one small picture (mat.webp, four tiles: 0 rock, 1 tar, 2 plaster, 3 cracks) so thumb marks and wear show at phone size. */
let worn; const wornTex = () => { if (!worn) { worn = new THREE.TextureLoader().load(new URL('./mat.webp', import.meta.url).href); worn.generateMipmaps = false; worn.minFilter = THREE.LinearFilter; } return worn; };
export function dark(c, o = {}) { const m = toon(c, { roughness: o.rough || .74 }); if (!look.clay) return m; const was = m.onBeforeCompile, u = { uWorn: { value: wornTex() }, uRim: { value: new THREE.Color(o.rim || 0x9fb0d8).multiplyScalar(o.k || .7) }, uTile: { value: new THREE.Vector2((o.tile || 0) % 2 * .5, 1 - ((o.tile || 0) >> 1) * .5 - .5) } };
  m.customProgramCacheKey = () => 'claydark'; m.onBeforeCompile = s => { was(s); Object.assign(s.uniforms, u); s.fragmentShader = 'uniform sampler2D uWorn; uniform vec3 uRim; uniform vec2 uTile;\n' + s.fragmentShader
    .replace('#include <color_fragment>', '#include <color_fragment>\nfloat wr = texture2D(uWorn, uTile + .004 + .492 * fract(vec2(vC.x + vC.z * .7, vC.y) * .8)).r; diffuseColor.rgb *= .35 + 1.3 * wr; diffuseColor.rgb += .05 * smoothstep(.55, .8, wr);')
    .replace('#include <opaque_fragment>', '{ float fz = clamp(dot(normal, normalize(vViewPosition)), 0., 1.), up = smoothstep(-.7, .7, normal.y); outgoingLight += uRim * (pow(1. - fz, 3.1) * (.2 + .8 * up)) + vec3(.05, .026, .016) * (1. - up); }\n#include <opaque_fragment>'); }; return m; }
const inkMat = {};
export function ink(w) {                         // the outline: the same mesh, swollen, inside out
  return inkMat[w] || (inkMat[w] = Object.assign(new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }), {
    customProgramCacheKey: () => 'ink' + w,
    onBeforeCompile: s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${w.toFixed(4)};`); } }));
}
export function solid(geo, mat, w = .028) { const m = new THREE.Mesh(geo, mat); m.castShadow = true;
  if (w && !look.clay) { const o = new THREE.Mesh(geo, ink(w)); m.add(o); m.ink = o; } return m; }
export const ball = (r, c, x = 0, y = 0, z = 0, w) => { const m = solid(new THREE.SphereGeometry(r, 16, 12), c.isMaterial ? c : toon(c), w); m.position.set(x, y, z); return m; };

/* Skin round a curve. pts: 2 to 6 points. rad: [across the screen, toward the camera] at each point. */
export class Tube {
  constructor(mat, rings = 14, segs = 12, w = .028) {
    this.R = rings; this.S = segs; const g = this.g = new THREE.BufferGeometry(), n = rings * (segs + 1), idx = [];
    g.setAttribute('position', new THREE.BufferAttribute(this.p = new Float32Array(n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.n = new Float32Array(n * 3), 3));
    for (let i = 0; i < rings - 1; i++) for (let j = 0; j < segs; j++) { const a = i * (segs + 1) + j, b = a + segs + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    g.setIndex(idx); this.m = solid(g, mat, w); this.m.frustumCulled = false; if (this.m.ink) this.m.ink.frustumCulled = false;
    this.c = Array.from({ length: rings }, () => V()); this.rr = Array.from({ length: rings }, () => [0, 0]);
  }
  paint(fn) { const c = new Float32Array(this.p.length), k = new THREE.Color(); for (let i = 0; i < this.R; i++) { k.set(fn(i / (this.R - 1))); for (let j = 0; j <= this.S; j++) k.toArray(c, (i * (this.S + 1) + j) * 3); }
    this.g.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.m.material.vertexColors = true; this.m.material.color.set(0xffffff); return this; }
  set(pts, rad) {
    const { R, S, c, rr } = this, N = pts.length - 1, t = V(), a = V(), b = V(), z = V(0, 0, 1);
    for (let i = 0; i < R; i++) {                // two rings at each end pinch shut into a round cap
      const e = i === 0 || i === R - 1 ? 0 : i === 1 || i === R - 2 ? .62 : 1, u = cl((i - 1.4) / (R - 3.8), 0, 1) * N, k = Math.min(N - 1, u | 0), f = u - k;
      const p0 = pts[Math.max(0, k - 1)], p1 = pts[k], p2 = pts[k + 1], p3 = pts[Math.min(N, k + 2)], f2 = f * f, f3 = f2 * f;
      const q = o => .5 * (2 * p1[o] + (p2[o] - p0[o]) * f + (2 * p0[o] - 5 * p1[o] + 4 * p2[o] - p3[o]) * f2 + (3 * p1[o] - p0[o] - 3 * p2[o] + p3[o]) * f3);
      c[i].set(q('x'), q('y'), q('z')); const M = rad.length - 1, w = u / N * M, j = Math.min(M - 1, w | 0), q2 = w - j, s = q2 * q2 * (3 - 2 * q2), r1 = rad[j], r2 = rad[j + 1];
      rr[i][0] = (r1[0] + (r2[0] - r1[0]) * s) * e; rr[i][1] = (r1[1] + (r2[1] - r1[1]) * s) * e;
    }
    t.copy(c[2]).sub(c[1]).normalize(); c[0].addScaledVector(t, -rad[0][0] * .55); t.copy(c[R - 2]).sub(c[R - 3]).normalize(); c[R - 1].addScaledVector(t, rad[rad.length - 1][0] * .55);
    let o = 0;
    for (let i = 0; i < R; i++) {
      t.copy(c[Math.min(R - 1, i + 1)]).sub(c[Math.max(0, i - 1)]); if (t.lengthSq() < 1e-9) t.set(0, 1, 0); t.normalize();
      b.copy(z).addScaledVector(t, -t.z); if (b.lengthSq() < .02) b.set(1, 0, 0).addScaledVector(t, -t.x); b.normalize(); a.crossVectors(t, b);
      const slope = (rr[Math.min(R - 1, i + 1)][0] - rr[Math.max(0, i - 1)][0]) / Math.max(.02, c[Math.min(R - 1, i + 1)].distanceTo(c[Math.max(0, i - 1)]));
      for (let j = 0; j <= S; j++) { const h = j / S * Math.PI * 2, C = Math.cos(h), D = Math.sin(h), A = rr[i][0], B = rr[i][1];
        this.p[o] = c[i].x + a.x * C * A + b.x * D * B; this.p[o + 1] = c[i].y + a.y * C * A + b.y * D * B; this.p[o + 2] = c[i].z + a.z * C * A + b.z * D * B;
        const e = i === 0 ? -9 : i === R - 1 ? 9 : -slope; let x = a.x * C + b.x * D + t.x * e, y = a.y * C + b.y * D + t.y * e, w = a.z * C + b.z * D + t.z * e; const l = Math.hypot(x, y, w) || 1;
        this.n[o] = x / l; this.n[o + 1] = y / l; this.n[o + 2] = w / l; o += 3; }
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}
/* A dangling thing: hair, beard, tie, tail. Lives in the world, so it trails behind whatever it hangs from. */
export class Rope {
  constructor(n, len, rad, mat, o = {}) { this.l = len / (n - 1); this.pts = Array.from({ length: n }, () => V()); this.old = this.pts.map(() => V()); this.rad = rad; this.o = Object.assign({ stiff: .1, grav: 9 }, o); this.t = new Tube(mat, o.rings || 10, 8, .022); this.live = 0; }
  update(dt, at, dir) {
    const P = this.pts, L = this.l; if (!this.live) { P.forEach((p, i) => { p.copy(at).addScaledVector(dir, L * i); this.old[i].copy(p); }); this.live = 1; }
    const g = -this.o.grav * dt * dt, want = V();
    for (let i = 1; i < P.length; i++) { const p = P[i], q = this.old[i], x = p.x, y = p.y, z = p.z; p.x += (x - q.x) * .93; p.y += (y - q.y) * .93 + g; p.z += (z - q.z) * .93; q.set(x, y, z);
      want.copy(at).addScaledVector(dir, L * i); p.lerp(want, this.o.stiff * (1.4 - i / P.length)); }
    P[0].copy(at); for (let k = 0; k < 4; k++) for (let i = 1; i < P.length; i++) { const d = V().copy(P[i]).sub(P[i - 1]), l = d.length() || 1; P[i].copy(P[i - 1]).addScaledVector(d, L / l); if (P[i].y < .05) P[i].y = .05; }
    this.t.set(P, this.rad);
  }
}
/* Two bone IK. Limbs are noodles: past full stretch they simply stretch, which is what sells a punch. */
function bend(a, b, l, dx, dy, dz = 0) {
  const m = a.clone().add(b).multiplyScalar(.5), d = a.distanceTo(b), h = Math.sqrt(Math.max(.0004, l * l - d * d / 4)), t = b.clone().sub(a).normalize(), n = V(dx, dy, dz); n.addScaledVector(t, -n.dot(t));
  return m.addScaledVector(n.normalize(), h);
}
function eyes(g, x, y, z, r, gapz, o = {}) {      // white, pupil, lid. Returns blink(v) and look(x, y)
  const E = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(x, y, z + s * gapz); const w = ball(r, o.white || 0xffffff, 0, 0, 0, .018), p = new THREE.Mesh(new THREE.SphereGeometry(r * (o.pupil || .5), 10, 8), new THREE.MeshBasicMaterial({ color: o.dark || INK })); p.position.set(r * .72, 0, 0); w.castShadow = false; e.add(w, p); g.add(e); E.push({ e, p }); }
  return { blink: v => E.forEach(q => { q.e.scale.y = Math.max(.08, v); }), wide: v => E.forEach(q => q.p.scale.setScalar(v)) };
}

export class Rig {
  constructor(scene, f) {
    this.scene = scene; this.f = f; this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body); scene.add(this.root); this.ropes = []; this.extra = [];
    this.p = Object.assign({}, BASE_POSE[f.def.rig]); this.v = {}; for (const k in this.p) this.v[k] = 0; this.head = new THREE.Group(); this.body.add(this.head); this.hand = new THREE.Group(); this.body.add(this.hand);
    this.t = Math.random() * 9; this.blink = 2; this.flash = 0; this.mats = [];
  }
  mat(c, o) { const m = toon(c, o); this.mats.push(m); return m; }
  tube(c, r, s, w) { const t = new Tube(c.isMaterial ? c : this.mat(c), r, s, w); this.body.add(t.m); return t; }
  rope(...a) { const r = new Rope(...a); this.scene.add(r.t.m); this.ropes.push(r); return r; }
  world(v, o = this.body) { return o.localToWorld(v); }
  drive(dt, key, k = 160, z = .62, over) {       // chase the named pose. k is stiffness, z below 1 overshoots
    const base = BASE_POSE[this.f.def.rig], to = POSES[this.f.def.rig][key] || POSES[this.f.def.rig].idle, n = Math.max(1, Math.ceil(dt / .006)), h = dt / n;
    for (const i in this.p) { const g = over && i in over ? over[i] : i in to ? to[i] : base[i], c = 2 * z * Math.sqrt(k); for (let s = 0; s < n; s++) { this.v[i] += ((g - this.p[i]) * k - this.v[i] * c) * h; this.p[i] += this.v[i] * h; } }
  }
  /* between clay frames the pose holds still but the body keeps travelling, so the thumbs never feel late */
  slide() { const f = this.f, x = f.vx === undefined ? f.x : f.vx, y = f.vy2 || 0; this.root.position.x = x; this.root.position.y = y; this.ropes.forEach(r => r.t.m.position.set(x - this.sx, y - this.sy, 0)); }
  update(dt, key, k, z, over) {
    this.t += dt; this.sx = this.f.vx === undefined ? this.f.x : this.f.vx; this.sy = this.f.vy2 || 0; this.ropes.forEach(r => r.t.m.position.set(0, 0, 0)); this.drive(dt, key, k, z, over); const p = this.p, f = this.f; this.dt = dt;
    this.root.position.set(this.sx, this.sy, 0); this.root.scale.set(f.dir, 1, 1);
    const q = cl(p.sq, .35, 1.9); this.body.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q)).multiplyScalar((this.big || 1) * (this.size || 1)); this.body.position.y = p.y + (this.lift || 0); this.body.rotation.set(0, this.spin || 0, p.rot);
    if (this.greyNow !== (this.grey || 0)) { this.greyNow = this.grey || 0; for (const m of this.mats) { m.base = m.base || m.color.clone(); const g = .62 * (m.base.r * .3 + m.base.g * .5 + m.base.b * .2) + .3; m.color.copy(m.base).lerp(new THREE.Color(g * .96, g, g * .98), this.greyNow); } }
    if (this.fogNow !== !!this.foggy) { this.fogNow = !!this.foggy; for (const m of this.mats) { m.transparent = this.fogNow; m.opacity = this.fogNow ? .42 : 1; } }
    this.blink -= dt; if (this.blink < -.12) this.blink = 1.5 + Math.random() * 3; this.lid = this.blink < 0 ? .1 : 1;
    this.pose(p, dt); this.root.updateMatrixWorld(true); this.dangle && this.dangle(dt);
  }
  /* the pale flash of a blow lasts three drawn frames, whatever the clay is doing */
  glow(dt) { this.flash = Math.max(0, this.flash - dt * 16); for (const m of this.mats) if (m.emissive) { m.emissive.setRGB(1, .95, .85); m.emissiveIntensity = this.flash * .2; } }
  show(v) { this.root.visible = v; this.ropes.forEach(r => { r.t.m.visible = v; }); this.extra.forEach(e => { e.visible = v; }); }
  dispose() { const free = o => o.traverse(m => { if (m.geometry) m.geometry.dispose(); }); free(this.root); this.ropes.forEach(q => free(q.t.m)); this.extra.forEach(free); this.mats.forEach(m => m.dispose()); this.scene.remove(this.root); this.ropes.forEach(r => this.scene.remove(r.t.m)); this.extra.forEach(e => this.scene.remove(e)); }
}

/* Upright bodies share this: hips, spine, two arms, two legs. */
export class Upright extends Rig {
  bones(p, o) {
    const up = (a, l, from) => V(from.x + Math.sin(a) * l, from.y + Math.cos(a) * l, 0), H = V(p.hx, p.hy, 0), C = up(p.lean, o.spine, H), N = up(p.lean * 1.15, o.neck, C), c = Math.cos(p.twist), s = Math.sin(p.twist);
    const far = V(C.x + s * o.shoulder, C.y, -c * o.shoulder), near = V(C.x - s * o.shoulder, C.y, c * o.shoulder);
    return { H, C, N, far, near, HF: V(C.x + p.fx, p.fy, p.fz - .1), HB: V(C.x + p.bx, p.by, p.bz + .1), FF: V(p.ffx, p.ffy, -.17), FB: V(p.fbx, p.fby, .17) };
  }
  arm(t, a, b, l, r1, r2) { const e = bend(a, b, l, -.35, -1, b.z > 0 ? .5 : -.4); t.set([a, e, b], [[r1, r1], [(r1 + r2) / 2, (r1 + r2) / 2], [r2, r2]]); }
  leg(t, shoe, h, b, l, r) { const k = bend(h, b, l, 1, .15); t.set([h, k, b], [[r * 1.3, r * 1.3], [r, r], [r * .85, r * .85]]); shoe.position.set(b.x + .07, b.y + .02, b.z); }
}
class Puppet extends Upright {                    // Rasputin
  constructor(s, f) { super(s, f); const skin = this.mat(0xe9cdb0), robe = this.mat(0x54308f), hair = this.mat(0x33222b);
    this.legs = [0, 1].map(() => this.tube(0x3a2c46, 9, 8)); this.shoes = [0, 1].map(() => { const m = ball(.12, this.mat(0x5b3524)); m.scale.set(1.55, .8, 1); this.body.add(m); return m; });
    this.robe = this.tube(robe, 18, 18).paint(u => u < .1 ? 0xe0a92e : u < .16 ? 0x54308f : u < .2 ? 0xe0a92e : 0x54308f); this.arms = [0, 1].map(() => this.tube(0x54308f, 11, 10));
    this.hands = [0, 1].map(() => { const g = new THREE.Group(); g.add(ball(.105, skin)); for (let i = 0; i < 3; i++) { const q = solid(new THREE.CapsuleGeometry(.03, .13, 2, 6), skin, .016); q.position.set(.12, .03 - i * .045, (i - 1) * .03); q.rotation.z = -1.45 + i * .08; g.add(q); } this.body.add(g); return g; }); this.hands[1].add(this.hand);
    const h = this.head, sk = ball(.25, skin); sk.scale.set(.92, 1.16, .9); h.add(sk); const nose = solid(new THREE.ConeGeometry(.055, .2, 8), skin, .018); nose.rotation.z = -1.9; nose.position.set(.27, -.02, 0); h.add(nose);
    this.eye = eyes(h, .185, .07, 0, .078, .1, { pupil: .34, dark: 0x1d6f8a }); this.brow = [-1, 1].map(q => { const b = solid(new THREE.CapsuleGeometry(.027, .12, 2, 6), hair, .014); b.position.set(.235, .17, q * .1); b.rotation.set(1.57 - q * .28, 0, 0); h.add(b); return b; });
    const cap = ball(.262, hair, -.045, .075, 0); cap.scale.set(.95, 1.05, 1); h.add(cap); const tash = solid(new THREE.CapsuleGeometry(.035, .2, 3, 8), hair, .016); tash.rotation.x = 1.57; tash.position.set(.235, -.1, 0); h.add(tash);
    this.cross = new THREE.Group(); const gold = this.mat(0xe0a92e), x1 = solid(new THREE.BoxGeometry(.04, .2, .04), gold, .016), x2 = solid(new THREE.BoxGeometry(.04, .04, .14), gold, .016); x2.position.y = .03; this.cross.add(x1, x2); this.body.add(this.cross);
    this.beard = this.rope(6, .62, [[.13, .15], [.15, .15], [.1, .1], [.02, .02]], hair, { stiff: .16 }); this.locks = [-1, 1, 0].map(() => this.rope(5, .52, [[.09, .1], [.1, .1], [.03, .03]], hair, { stiff: .1 })); }
  pose(p) {
    const b = this.bones(p, { spine: .52, neck: .2, shoulder: .25 }), hem = V((p.ffx + p.fbx) / 2 - p.lean * .12, .2 + (p.ffy + p.fby) * .3, 0), knee = V((hem.x + b.H.x) / 2 + .02, b.H.y * .58, 0), spread = Math.min(.62, .3 + Math.abs(p.ffx - p.fbx) * .32);
    this.leg(this.legs[0], this.shoes[0], V(b.H.x, b.H.y - .1, -.1), b.FF, .47, .075); this.leg(this.legs[1], this.shoes[1], V(b.H.x, b.H.y - .1, .1), b.FB, .47, .075);
    this.robe.set([hem, knee, b.H, b.C, b.N], [[spread, .33], [.29, .27], [.22, .22], [.24, .3], [.1, .1]]);
    this.arm(this.arms[0], b.far, b.HF, .36, .1, .12); this.arm(this.arms[1], b.near, b.HB, .36, .1, .12);
    [b.HF, b.HB].forEach((h, i) => { const s = i ? b.near : b.far; this.hands[i].position.copy(h); this.hands[i].rotation.z = Math.atan2(h.y - s.y, h.x - s.x) + (i ? p.wrist : 0); });
    const a = p.lean + p.head; this.head.position.set(b.N.x + Math.sin(a) * .25, b.N.y + Math.cos(a) * .25, 0); this.head.rotation.set(0, -.5 + p.yaw, -a, 'ZYX'); this.cross.position.set(b.C.x + .23, b.C.y - .22, .17); this.cross.rotation.z = -p.lean;
    this.eye.blink(this.lid * p.eye); this.eye.wide(p.eye > 1.1 ? .6 : 1); this.brow.forEach(q => { q.position.y = .15 + p.eye * .045; });
  }
  dangle(dt) { const d = this.f.dir, h = this.head, w = (x, y, z) => h.localToWorld(V(x, y, z)), up = V(0, -1, 0); this.beard.update(dt, w(.12, -.17, 0), V(.25 * d, -1, .1).normalize());
    this.locks[0].update(dt, w(-.12, .02, -.2), up); this.locks[1].update(dt, w(-.1, .02, .2), up); this.locks[2].update(dt, w(-.2, .02, 0), up); }
}
function coonHead(rig, s = 1) {
  const g = new THREE.Group(), fur = rig.mat(0x8b8f9c), dark = rig.mat(0x3a3342), pale = rig.mat(0xf1ebe1); const k = ball(.25, fur); k.scale.set(1, .92, 1.08); g.add(k);
  const m = ball(.2, pale, .1, -.05, 0); m.scale.set(1, .72, 1); g.add(m); for (const q of [-1, 1]) { const e = ball(.085, fur, -.03, .23, q * .16); e.scale.set(.6, 1.1, 1); g.add(e); const i = ball(.05, dark, .012, .235, q * .16, 0); i.scale.set(.6, 1, 1); g.add(i); const p = ball(.11, dark, .155, .04, q * .1, 0); p.scale.set(.78, .82, 1.1); p.rotation.x = q * .5; g.add(p); }
  const n = ball(.075, pale, .25, -.075, 0, .018); n.scale.set(1.2, .8, 1); g.add(n); g.add(ball(.042, dark, .335, -.05, 0, .012)); g.eye = eyes(g, .2, .045, 0, .055, .098, { pupil: .55 }); g.scale.setScalar(s); return g;
}
class Stack extends Upright {                     // Three Raccoons in a coat
  constructor(s, f) { super(s, f); const coat = this.mat(0xc99653), fur = this.mat(0x8b8f9c), dark = this.mat(0x3a3342);
    this.legs = [0, 1].map(() => this.tube(fur, 8, 8)); this.shoes = [0, 1].map(() => { const m = ball(.11, dark); m.scale.set(1.5, .75, 1); this.body.add(m); return m; });
    this.coat = this.tube(coat, 20, 18); this.belt = solid(new THREE.TorusGeometry(.3, .035, 6, 20), this.mat(0x8a5a2b), .016); this.body.add(this.belt); this.arms = [0, 1].map(() => this.tube(coat, 11, 10)); this.hands = [0, 1].map(i => { const m = ball(.1, dark); this.body.add(m); return m; }); this.body.add(this.hand);
    this.head.add(this.face = coonHead(this)); const hat = this.hat = new THREE.Group(), felt = this.mat(0x5a4634), br = solid(new THREE.CylinderGeometry(.37, .39, .035, 20), felt, .02), cr = solid(new THREE.CylinderGeometry(.19, .235, .2, 16), felt, .02), bd = new THREE.Mesh(new THREE.CylinderGeometry(.226, .24, .06, 16), this.mat(0x2f8f83)); cr.position.y = .11; bd.position.y = .05; hat.add(br, cr, bd); hat.position.set(-.02, .2, 0); hat.rotation.z = .1; this.head.add(hat);
    this.collar = this.tube(coat, 8, 12); this.mid = coonHead(this, .8); this.low = coonHead(this, .74); this.body.add(this.mid, this.low); this.buttons = [0, 1, 2].map(() => { const b = ball(.035, 0x5a3a1c, 0, 0, 0, .012); this.body.add(b); return b; });
    this.tail = this.rope(7, .8, [[.07, .07], [.12, .12], [.12, .12], [.03, .03]], this.mat(0x8b8f9c), { stiff: .13, grav: 2, rings: 16 }); this.tail.t.paint(u => (u * 7 | 0) % 2 ? 0x3a3342 : 0x8b8f9c); this.tall = 1; this.tv = 0;
    this.loose = [0, 1].map(i => { const g = new THREE.Group(), h = coonHead(this, .82), b = ball(.22, fur, 0, .24, 0), t = ball(.09, dark, -.3, .3, 0); b.scale.set(1.2, 1, .9); t.scale.set(2, .8, .8); t.rotation.z = -.6; h.position.set(.18, .52, 0); h.rotation.y = -.5; g.add(b, h, t); g.visible = false; s.add(g); this.extra.push(g); g.age = 0; g.throwT = 9; return g; }); }
  pose(p, dt) {
    const n = this.f.mem.n, want = [0, .68, .85, 1][n]; this.tv += ((want - this.tall) * 130 - this.tv * 11) * dt; this.tall += this.tv * dt; const T = this.tall, q = Object.assign({}, p, { hy: p.hy * T, fy: p.fy * T, by: p.by * T });
    const b = this.bones(q, { spine: .58 * T, neck: .16, shoulder: .24 }), hem = V((p.ffx + p.fbx) / 2, .16 + (p.ffy + p.fby) * .3, 0), knee = V((hem.x + b.H.x) / 2, b.H.y * .55, 0), wob = Math.sin(this.t * 5) * .025 * (n - 1);
    this.leg(this.legs[0], this.shoes[0], V(b.H.x, b.H.y - .1, -.1), b.FF, .45 * T, .07); this.leg(this.legs[1], this.shoes[1], V(b.H.x, b.H.y - .1, .1), b.FB, .45 * T, .07); knee.x += wob; b.H.x -= wob;
    const s = .3 + Math.abs(p.ffx - p.fbx) * .22; this.coat.set([hem, knee, b.H, b.C, b.N], [[s + .07, .36], [.33, .32], [.27, .27], [.29, .31], [.14, .14]]); this.belt.position.copy(b.H); this.belt.rotation.set(1.57, p.lean * .6, 0); this.belt.scale.set(1, 1, 1);
    this.arm(this.arms[0], b.far, b.HF, .38, .1, .115); this.arm(this.arms[1], b.near, b.HB, .38, .1, .115); this.hands[0].position.copy(b.HF); this.hands[1].position.copy(b.HB); this.hand.position.copy(b.HB); this.hand.rotation.z = Math.atan2(b.HB.y - b.near.y, b.HB.x - b.near.x) + p.wrist;
    const a = p.lean + p.head; this.collar.set([V(b.N.x - .02, b.N.y - .1, 0), V(b.N.x, b.N.y + .05, 0)], [[.23, .25], [.27, .28]]); this.head.position.set(b.N.x + Math.sin(a) * .22, b.N.y + Math.cos(a) * .22, 0); this.head.rotation.set(0, -.55 + p.yaw, -a, 'ZYX'); this.face.eye.blink(this.lid * p.eye);
    const pk = (m, y, on, ph) => { m.visible = on; if (on) { m.position.set((y > b.H.y ? b.H.x + (b.C.x - b.H.x) * .5 : knee.x) + .17, y + Math.sin(this.t * 3 + ph) * .02, .2); m.rotation.set(0, -.62, Math.sin(this.t * 2 + ph) * .09); m.eye.blink(this.lid); } }; pk(this.mid, b.H.y + .24 * T, n >= 2, 0); pk(this.low, .42, n >= 3, 2);
    this.buttons.forEach((m, i) => { m.visible = n < 2 || i === 2; m.position.set(b.H.x + .2, b.H.y * (.6 + i * .24), .22); });
    this.loose.forEach((g, i) => { const on = n <= 2 - i; if (on && !g.visible) { g.visible = true; g.age = 0; g.from = this.root.position.x; } if (!on) { g.visible = false; return; } g.age += dt; g.throwT += dt; const k = Math.min(1, g.age * 1.6), d = this.f.dir, hx = cl(this.root.position.x - d * (1.25 + i * .75), -5.4, 5.4); g.from += (hx - g.from) * Math.min(1, dt * 3.5); const run = Math.abs(hx - g.from) > .08, th = g.throwT < .5 ? Math.sin(g.throwT / .5 * Math.PI) : 0;
      g.position.set(g.from, Math.sin(k * Math.PI) * 1.1 * (k < 1 ? 1 : 0) + (run ? Math.abs(Math.sin(this.t * 16 + i)) * .14 : Math.abs(Math.sin(this.t * 4 + i * 2)) * .04) + th * .35, -.75 - i * .15); g.scale.set(d, 1 + th * .2, 1); g.rotation.z = -d * th * .5 + (k < 1 ? k * 6.28 : 0); });
  }
  dangle(dt) { const d = this.f.dir; this.tail.update(dt, this.body.localToWorld(V(this.p.hx - .22, .38, 0)), V(-d, .55 + Math.sin(this.t * 3) * .25, 0).normalize()); }
}
export class Bird extends Rig {                          // Goose
  constructor(s, f, c = {}) { super(s, f); this.c = c; const w = this.mat(c.body || 0xfbf7ee), or = this.mat(c.leg || 0xf08a24), gr = this.mat(c.wing || 0xe3dccd);
    this.trunk = this.tube(w, 26, 16); this.legs = [0, 1].map(() => this.tube(or, 8, 7, .022)); this.feet = [0, 1].map(() => { const sh = new THREE.Shape(); sh.moveTo(-.08, 0); sh.quadraticCurveTo(.1, .05, .22, .17); sh.lineTo(.2, .05); sh.lineTo(.29, 0); sh.lineTo(.2, -.05); sh.lineTo(.22, -.17); sh.quadraticCurveTo(.1, -.05, -.08, 0); const m = solid(new THREE.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: false }), or, .02); m.rotation.x = -1.57; this.body.add(m); return m; });
    this.wings = [0, 1].map(() => this.tube(gr, 12, 10)); this.wings[1].m.add(this.hand);
    const h = this.head, k = ball(.17, w); k.scale.set(1.15, 1, .95); h.add(k); const bk = () => { const b = solid(new THREE.ConeGeometry(.085, .3, 10), or, .02); b.scale.z = .8; b.rotation.z = -1.57; b.position.x = .15; return b; };
    this.jaw = [new THREE.Group(), new THREE.Group()]; this.jaw.forEach((g, i) => { const b = bk(); b.scale.x = i ? .5 : .75; g.add(b); g.position.set(.13, i ? -.05 : 0, 0); h.add(g); }); const mouth = ball(.05, 0xc2394b, .17, -.03, 0, 0); h.add(mouth); this.eye = eyes(h, .075, .06, 0, .045, .135, { pupil: .75 });
    this.brow = [-1, 1].map(q => { const b = solid(new THREE.CapsuleGeometry(.016, .1, 2, 6), this.mat(INK), 0); b.position.set(.1, .125, q * .15); b.rotation.z = 1.2; h.add(b); return b; }); }
  pose(p) {
    const B = V(p.hx, p.hy, 0), c = Math.cos(p.lean), s = Math.sin(p.lean), at = (x, y) => V(B.x + x * c + y * s, B.y - x * s + y * c, 0), breast = at(.27, .03), root = at(.38, .2), H = V(p.nx, p.ny, 0), d = H.clone().sub(root), L = d.length();
    const mid = root.clone().addScaledVector(d, .5); const slack = Math.max(0, 1.02 - L) * .55 + p.kink; mid.x += (-d.y / (L || 1)) * -slack * .7 + slack * .3; mid.y += (d.x / (L || 1)) * slack * .4;
    const k9 = this.c.neck || 1, b9 = (this.c.fat || 1) * p.puff; this.trunk.set([at(-.62, .24), at(-.36, .06), at(0, -.03), breast, root.lerp(mid, .12), mid, H], [[.05, .1], [.24 * b9, .24 * b9], [.36 * b9, .34 * b9], [.31 * b9, .3 * b9], [.16 * k9, .16 * k9], [.1 * k9, .1 * k9], [.105 * k9, .105 * k9]]);
    [[p.ffx, p.ffy, -.17], [p.fbx, p.fby, .17]].forEach((q, i) => { const h = at(-.04, -.24); h.z = q[2] * .8; const t = V(q[0], q[1] + .04, q[2]), k = bend(h, t, .3, -1, .1); this.legs[i].set([h, k, t], [[.075, .075], [.045, .045], [.045, .045]]); this.feet[i].position.set(t.x, q[1] + .01, q[2]); this.feet[i].rotation.y = q[1] > .05 ? .5 : 0; this.feet[i].rotation.z = -q[1] * .8; });
    this.wings.forEach((w, i) => { const z = i ? 1 : -1, S = at(.17, .13); S.z = z * .27; const tip = V(B.x + p.wx, p.wy + (i ? 0 : p.wd), z * (.33 + p.wo)), m = bend(S, tip, .4, -.2, .8, z * .5); w.set([S, m, tip], [[.13, .05], [.21, .055], [.05, .03]]); if (i) { this.hand.position.copy(tip); this.hand.rotation.z = Math.atan2(tip.y - m.y, tip.x - m.x); } });
    this.head.position.copy(H); this.head.rotation.set(0, -.42 + p.yaw, -p.head, 'ZYX'); this.jaw[0].rotation.z = p.beak * .55; this.jaw[1].rotation.z = -p.beak * .75; this.eye.blink(this.lid * p.eye);
  }
}
class Block extends Rig {                         // The Tofu
  constructor(s, f) { super(s, f); this.zero = new THREE.Color(0xf6ecd6); this.skin = this.mat(0xf6ecd6); const g = new THREE.BoxGeometry(1.04, 1.36, .94, 12, 14, 10), P = g.attributes.position, r = .2, v = V();
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const q = V(cl(v.x, -.52 + r, .52 - r), cl(v.y, -.68 + r, .68 - r), cl(v.z, -.47 + r, .47 - r)), d = v.clone().sub(q); if (d.lengthSq() > 0) d.setLength(r); P.setXYZ(i, q.x + d.x, q.y + d.y + .68, q.z + d.z); }
    const g2 = merge(g); g2.computeVertexNormals(); this.g = g2; this.rest = Float32Array.from(g2.attributes.position.array); this.m = solid(g2, this.skin, .034); this.m.frustumCulled = false; if (this.m.ink) this.m.ink.frustumCulled = false; this.body.add(this.m);
    this.legs = [0, 1].map(() => this.tube(this.skin, 7, 8)); this.shoes = [0, 1].map(() => { const m = ball(.15, this.mat(0xc7432f)); m.scale.set(1.45, .8, 1); this.body.add(m); return m; });
    this.eye = eyes(this.head, 0, 0, 0, .1, .19, { white: INK, pupil: .32, dark: 0xffffff }); this.mouth = ball(.07, 0x8a2f35, .02, -.2, 0, .018); this.head.add(this.mouth); this.jig = 0; this.jv = 0; this.lx = f.x; this.pips = [0, 1, 2, 3, 4, 5, 6].map(i => { const m = ball(.05, 0x7fae3a, 0, 0, 0, .014); m.at = [Math.sin(i * 2.4) * .33, 1.39, Math.cos(i * 2.4) * .3]; m.visible = false; this.body.add(m); return m; }); }
  warp(x, y, z, out) {                            // bend, twist, poke, jiggle: every corner of the block goes through here
    const p = this.p, u = y / 1.36, w = this.jig * Math.sin(u * 5 + this.t * 26) * .09; let X = x * (1 + p.fat * Math.sin(u * 3.14)), Z = z * (1 + p.fat * Math.sin(u * 3.14)); const c = Math.cos(p.yaw + p.twist * u), s = Math.sin(p.yaw + p.twist * u);
    let a = X * c + Z * s, b = -X * s + Z * c, Y = y; a += (p.lean * u * u + p.shear * u) + w; const k = a > 0 ? Math.exp(-(((Y - p.py) / .3) ** 2) - (b / .36) ** 2) * Math.min(1, a / .4) : 0; a += p.poke * k; Y += p.pup * k; const q = -Math.abs(p.lean) * .12 * u; return out.set(a + p.hx, Y + q + p.hy, b);
  }
  pose(p, dt) {
    const f = this.f, vx = (f.x - this.lx) / Math.max(dt, .004); this.lx = f.x; this.jv += (-this.jig * 190 - this.jv * 5) * dt; this.jig = cl(this.jig + this.jv * dt, -1.6, 1.6); this.jv += cl(vx, -8, 8) * dt * .9;
    const A = this.g.attributes.position, r = this.rest, o = V(); for (let i = 0; i < A.count; i++) { this.warp(r[i * 3], r[i * 3 + 1], r[i * 3 + 2], o); A.setXYZ(i, o.x, o.y, o.z); } A.needsUpdate = true; this.g.computeVertexNormals();
    this.legs.forEach((t, i) => { const z = i ? .22 : -.22, x = i ? p.fbx : p.ffx, y = i ? p.fby : p.ffy; t.set([V(p.hx + x * .5, p.hy + .1, z), V(x, y + .1, z)], [[.1, .1], [.08, .08]]); this.shoes[i].position.set(x + .06, y + .07, z); });
    this.warp(.535, .86, 0, o); this.head.position.copy(o); this.head.rotation.set(0, p.yaw + p.twist * .6, -p.lean * .8); this.eye.blink(this.lid * p.eye); this.mouth.scale.set(.6, .3 + p.mouth, 1 + p.mouth * .3);
    this.warp(.1, 1.2, .5, o); this.hand.position.copy(o); this.hand.rotation.z = .9 - p.poke; const fl = f.mem.flavor, C = { burn: 0xe0522d, weak: 0x9a7bd0, crack: 0xa58a6a, healblock: 0x7fae3a, powerlock: 0x4f94c9 }; this.skin.color.lerp(fl ? new THREE.Color(C[fl]).lerp(this.zero, .28) : this.zero, Math.min(1, dt * 5)); this.pips.forEach(m => { m.visible = !!fl; if (fl) { this.warp(m.at[0], m.at[1], m.at[2], o); m.position.copy(o); m.material.color.set(C[fl]); } });
  }
}
function merge(g) {                               // weld a box so its corners shade as one skin
  const p = g.attributes.position, seen = {}, pos = [], map = []; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(n => n.toFixed(3)).join(); if (!(k in seen)) { seen[k] = pos.length / 3; pos.push(p.getX(i), p.getY(i), p.getZ(i)); } map.push(seen[k]); }
  const o = new THREE.BufferGeometry(), I = []; for (let i = 0; i < g.index.count; i += 3) { const t = [0, 1, 2].map(j => map[g.index.array[i + j]]); if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) I.push(...t); } o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setIndex(I); return o;
}
export { eyes, bend, V as vec, cl };
export const RIGS = { puppet: Puppet, stack: Stack, bird: Bird, block: Block };

/* Gear you can see. Hats go on the head anchor, hand things on the hand anchor. */
export const HAT = { puppet: [-.03, .27, 0, 1], stack: [-.03, .38, 0, .9], bird: [-.02, .14, 0, .66], block: [-.32, .5, 0, 1.25] };
export function gearMesh(id) {
  const g = new THREE.Group(), add = (geo, c, x = 0, y = 0, z = 0, w = .018) => { const m = solid(geo, toon(c), w); m.position.set(x, y, z); g.add(m); return m; }, C = THREE.CylinderGeometry, S = THREE.SphereGeometry;
  if (id === 'pan') { add(new C(.024, .024, .34, 8), 0x3a3342, .17).rotation.z = 1.57; const d = add(new C(.2, .16, .07, 20), 0x55525f, .5); d.rotation.x = 1.2; }
  if (id === 'chicken') { const b = add(new S(.11, 12, 10), 0xf4d24a, .16); b.scale.set(2, 1, 1); add(new C(.03, .045, .26, 8), 0xf4d24a, .43, .02).rotation.z = -1.4; add(new S(.06, 10, 8), 0xf4d24a, .57, .05); add(new THREE.ConeGeometry(.025, .08, 6), 0xf08a24, .65, .05).rotation.z = -1.57; add(new S(.03, 8, 6), 0xd8362f, .57, .11, 0, .012); }
  if (id === 'brolly') { add(new C(.018, .018, .72, 6), 0x5b3524, .3).rotation.z = 1.57; const c = add(new THREE.ConeGeometry(.12, .5, 8), 0xc7432f, .52); c.rotation.z = -1.57; }
  if (id === 'colander') { const m = add(new S(.27, 18, 8, 0, 6.3, 0, 1.57), 0xb9c2c9); m.scale.y = .85; for (let i = 0; i < 9; i++) { const a = i * 1.4, d = new THREE.Mesh(new S(.022, 6, 5), new THREE.MeshBasicMaterial({ color: INK })); d.position.set(Math.cos(a) * .22, .13, Math.sin(a) * .22); g.add(d); } add(new THREE.TorusGeometry(.27, .02, 6, 20), 0x8d979f).rotation.x = 1.57; }
  if (id === 'party') { add(new THREE.ConeGeometry(.15, .38, 14), 0xe8437a, 0, .19); for (const y of [.1, .2]) add(new THREE.TorusGeometry(.16 - y * .38, .016, 6, 16), 0xffd23f, 0, y, 0, 0).rotation.x = 1.57; add(new S(.055, 8, 6), 0xffd23f, 0, .39); }
  if (id === 'cone') { add(new C(.05, .18, .4, 14), 0xf2632a, 0, .22); add(new C(.107, .137, .1, 14), 0xffffff, 0, .23, 0, .01); add(new THREE.BoxGeometry(.44, .04, .44), 0xf2632a); }
  return g;
}
export function wear(rig, id, slot) { if (slot === 'pocket') return null; const m = gearMesh(id); if (slot === 'head') { const h = HAT[rig.f.def.rig] || [0, .25, 0, 1]; m.position.set(h[0], h[1], h[2]); m.scale.setScalar(h[3]); rig.head.add(m); if (rig.hat) rig.hat.visible = false; } else rig.hand.add(m); return m; }
