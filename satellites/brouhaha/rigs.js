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
/* a coat or a robe hangs from the hips. In a deep lunge its hem swings after them, but only so far, and its low corner stays off the sawdust. Returns the middle of the skirt, moves the hem up when it has to */
export const hang = (hem, hip, wide, at, on = 0) => { const y = hip.y * at + hem.y * (1 - at), up = Math.max(.08, y - hem.y), kn = V(hem.x + cl((hip.x - hem.x) / 2 + on, -.42 * up, .42 * up), y, 0), s = Math.abs(kn.x - hem.x) / Math.hypot(kn.x - hem.x, up); hem.y = Math.max(hem.y, wide * s + .035); kn.y = Math.max(kn.y, hem.y + up * .8); return kn; };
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
    t.copy(c[2]).sub(c[1]).normalize(); c[0].addScaledVector(t, rad[0][0] * (this.open ? .4 : -.55)); t.copy(c[R - 2]).sub(c[R - 3]).normalize(); c[R - 1].addScaledVector(t, rad[rad.length - 1][0] * .55);
    let o = 0;                                   // open: the first end is tucked up inside, as under a skirt, so its two rings look the way the third does
    for (let i = 0; i < R; i++) {
      t.copy(c[this.open && i < 2 ? 2 : Math.min(R - 1, i + 1)]).sub(c[this.open && i < 2 ? 1 : Math.max(0, i - 1)]); if (t.lengthSq() < 1e-9) t.set(0, 1, 0); t.normalize();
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

/* The numbers to add to a pose so that its blow lands on the rival, or what is left of them while the body comes home. sure: 1 when the rules' own reach covers them, 0 well outside it, so that a blow
   that misses still looks like one. A step back, a fall and somebody lying down are not followed */
const GONE = { back: 1, down: 1, ko: 1, splat: 1 };
export function follow(r, foe, key, ov, dt, sure) {
  r.foe = sure === null ? null : foe; const f = r.f, rig = f.def.rig, strike = sure !== null && f.st === 'atk' && /s$|^s\db$/.test(key) /* a special of many blows lands every second one on its other pose */ && f.done !== 9, T = r.toward || (r.toward = {}), fade = k => { for (const i in T) if (Math.abs(T[i] *= k) < .004) delete T[i]; };
  if (f.st === 'atk' && !f.done && foe.f.st === 'up') r.low = f.seq; else if (f.done && f.done !== 9) r.low = -1;   // a swing at somebody who is getting up stays low and short to its end, though he is on his feet by then
  if (strike) { const id = f.seq + key; if (r.aimed !== id) { r.aimed = id; r.landed = 0; r.toward = {}; r.had = f.mv && f.mv.cost && f.done < f.mv.hits.length ? f.done : 0; /* each blow of a special of many follows him until it lands itself */ }
    const q = Object.assign({}, BASE_POSE[rig], POSES[rig][key], ov);
    if (!r.landed) { const A = sure > 0 && (!GONE[foe.f.st] || f.done && r.on) /* the blow that fells him still lands on him */ ? r.aim(foe, q, key) : null; r.toward = {}; for (const i in A) r.toward[i] = A[i] * sure; r.landed = f.done > r.had ? 1 : 0; if (!A) r.on = null; }
    else if (r.on && (r.on.dx < 0 || key[0] === 'U')) r.toward = r.push(foe, q, key[0] === 'U' ? Math.exp(-dt * 7) : 1); }
  else { r.aimed = 0; if (f.st === 'atk' && sure !== null) { const up = r.low === f.seq && r.weapon(Object.assign({}, BASE_POSE[rig], POSES[rig][key], ov), key), i = up && up[0] + 'y', d = up ? Math.min(0, r.under(foe, ov && ov.y || 0) - up[2]) : 0;
      fade(Math.exp(-dt * (up ? 1.5 : 9))); if (d < 0 && i in r.p) T[i] = Math.min(T[i] || 0, (T[i] || 0) + (d - (T[i] || 0)) * (1 - Math.exp(-dt * 14))); } else r.toward = {}; }   // he comes up over a hand that is still out there, never into it
  const to = POSES[rig][key] || POSES[rig].idle, base = BASE_POSE[rig]; let out = ov; for (const i in r.toward) if (i in r.p) { if (out === ov) out = Object.assign({}, ov); out[i] = (ov && i in ov ? ov[i] : i in to ? to[i] : base[i]) + r.toward[i]; } return out; }
const LOOSE = { air: 1, splat: 1, down: 1, ko: 1, dash: 1 };   // nobody is standing
/* How each of them walks. near: how far a foot lets the body get away before it steps, late: the same while the other foot is in the air, high lift top: how high it goes for how long a step, len slow: how long that takes,
   lead: how far ahead of the body it is put down, in seconds of its own speed. The rest is for the old jointed bodies: toe: how much the foot rolls, land: how flat the clay goes under it, sink: how far the hips give,
   trip: a shove up to this makes them step back, a harder one drags them, run: a foot on the floor in a dash stays there too */
export const GAIT = {
  clay: { near: .13, late: .42, high: .05, lift: .22, top: .09, len: .09, slow: .1, lead: 0 },
  puppet: { near: .1, late: .3, high: .045, lift: .12, top: .05, len: .08, slow: .08, lead: .02, toe: .25, land: .35, sink: .01, trip: .05, run: 1 },        // small quick shuffles under a robe
  rider: { near: .17, late: .4, high: .07, lift: .3, top: .12, len: .12, slow: .1, lead: .04, toe: .7, land: .55, sink: .025, trip: .04, run: 1 },          // a long stride out of the hip, heel first
  squatch: { near: .2, late: .42, high: .12, lift: .35, top: .16, len: .16, slow: .14, lead: .05, toe: .35, land: 1, sink: .06, trip: .034, run: 1 },   // slow, high, and the floor knows about it
  goose: { near: .13, late: .42, high: .07, lift: .26, top: .11, len: .1, slow: .1, lead: .02, land: 1, trip: .04, run: 1 },
  count: { near: .13, late: .42, high: .05, lift: .22, top: .09, len: .09, slow: .1, lead: .03, trip: .04, run: 1 },   // clay, but his feet hold the floor in a run too
  gorgon: { near: .13, late: .24, high: .045, lift: .12, top: .06, len: .1, slow: .06, lead: .04, land: .9, sink: .015, trip: .04, run: 1 }          // no feet: three folds of the tail are picked up and laid down again, front to back
};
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
    for (const i in this.p) { const g = over && i in over ? over[i] : i in to ? to[i] : base[i], e = k * (this.pace && this.pace[i] || 1) /* what is struck goes first, the rest of him after it */, c = 2 * z * Math.sqrt(e); for (let s = 0; s < n; s++) { this.v[i] += ((g - this.p[i]) * e - this.v[i] * c) * h; this.p[i] += this.v[i] * h; } }
  }
  /* A foot that carries weight stays on its spot. The pose only says where a foot would like to be: when that is too far from the spot, it is picked up, carried over and put down,
     one foot at a time, and a foot that a blow is about to need is put there during the wind up. Only a hard shove drags them, and that leaves a groove in the sawdust.
     Gives every foot as the body wants it: [x, y] from the root. at: the same for a body without feet, a list of [x, y] that touch the floor when y is under flat */
  plant(p, dt, at, flat) {
    const f = this.f, G = this.gait || GAIT.clay, rig = f.def.rig, d = this.mirror || f.dir, k = this.body.scale, shove = Math.abs(f.kx || 0) > (G.trip || .014), held = dt >= .1, runs = G.run && f.st === 'dash', floor = at ? 0 : BASE_POSE[rig].ffy, lies = at && G.run && f.st === 'atk' /* a tail stays where it lies while the body above it strikes, and moves up only when that is too far */, slack = at && G.run ? .3 : .1, next = !at && /w$/.test(this.held) && POSES[rig][this.held.slice(0, -1) + 's'];
    const make = q => q.map(() => ({ e: 0, y: 0, u: -1, land: 0, h: 0 })), S = at ? this.folds || (this.folds = make(at)) : this.step || (this.step = make([0, 0])), loose = this.free || this.turn || (LOOSE[f.st] && !runs) || Math.abs(p.rot) > (G.run && f.st === 'up' ? 1.1 : .25) || this.sy > .05 || (p.y > .07 && !runs), v = this.wasX === undefined || dt <= 0 || held ? 0 : cl((this.sx - this.wasX) / dt, -7, 7), lead = G.lead * v; this.wasX = this.sx; flat = flat || BASE_POSE[rig].ffy + .045;
    return S.map((g, i) => {
      const X = i ? 'fbx' : 'ffx', Y = i ? 'fby' : 'ffy', px = at ? at[i][0] : p[X], py = at ? at[i][1] : p[Y], ahead = next && next[X] !== undefined && (next[Y] || 0) < flat && py < flat, want = this.sx + d * k.x * (ahead ? next[X] : px); g.skid = 0; if (g.x === undefined || Math.abs(want - g.x) > (G.run ? 2.4 : 1.2)) { g.x = want; g.u = -1; } g.land *= Math.exp(-dt * 11);
      const down = far => { g.land = (G.land || 0) * cl(.35 + Math.abs(far) * 1.6, 0, 1); };
      if (loose || py > flat || (runs && Math.abs(want - g.x) > .75)) { if (g.on) { g.e = g.x - want; if (G.run) g.y = Math.max(g.y, .05); } g.on = 0; g.u = -1; const q = Math.exp(-dt * 20); g.e *= q; g.y *= q; g.x = want + g.e; g.rest = 0; }
      else { const far = want - g.x, busy = S.some((o, j) => j !== i && o.u >= 0); if (!g.on) { g.on = 1; down(runs ? .3 : .12); } g.rest = (g.rest || 0) + dt;
        if (runs && !at) g.y = 0; else if (g.u < 0 && shove) { if (Math.abs(far) > slack && !(held && G.run)) { const to = want - Math.sign(far) * slack; g.skid = to - g.x; g.cut = g.cut || { a: g.x, t: 0 }; g.x = g.cut.b = to; } }
        else if (g.u < 0 && (Math.abs(far) > (held && G.run ? 9 : held || busy ? G.late : G.near) + (lies ? .17 : 0) || !busy && !lies && g.rest > .3 && Math.abs(far) > .05)) { g.u = 0; g.from = g.x; g.to = undefined; g.high = G.high + Math.min(G.top, Math.abs(far) * G.lift); g.len = (G.len + Math.min(.05, Math.abs(far) * G.slow)) * (G.run && f.st === 'atk' ? .55 : 1); g.leap = G.run && !at && f.st === 'atk' && Math.abs(v) > 5; if (g.leap) g.len = i ? .1 : .085; }   // out of a dash both feet fly on until the body stops, and land in the lunge and not under him
        if (g.u >= 0) { g.u += (G.run ? Math.min(dt, .034) : dt) / g.len; const e = G.run ? cl((g.u - .2) / .66, 0, 1) : cl((g.u - .14) / .74, 0, 1); if (g.leap) g.to = want + v * (1 - Math.min(1, g.u)) * g.len; else if (!G.run || g.u < .74 || g.to === undefined) g.to = lies ? want + v * .015 : want + lead + (G.run ? v * (1 - Math.min(1, g.u)) * g.len * (i && !at && f.st === 'atk' ? .9 : .6) /* in a lunge the back foot lands well up under him, or the leg drags it the rest of the way */ : 0); g.x = g.from + (g.to - g.from) * e * e * (3 - 2 * e); if (at) g.high = Math.max(g.high, G.high + cl(Math.abs(g.to - g.from) * .3, 0, .13)); /* the further a fold is carried the higher it is lifted: it is thicker than a foot and would plough the sand */ g.y = (G.run ? Math.sin(Math.PI * Math.min(1, g.u)) ** .6 : Math.sin(Math.PI * Math.min(1, g.u))) * g.high; if (g.u >= 1) { g.u = -1; g.y = g.rest = 0; down(g.x - g.from); } } else g.y *= Math.exp(-dt * 30); } if (!shove || !g.on) g.cut = null;
      if (!G.run) return [(g.x - this.sx) / (d * k.x), py + g.y / k.y]; g.h = g.on ? g.h + (floor - g.h) * (1 - Math.exp(-dt * 30)) : py;   // on the floor means on the floor, however the body rocks and bobs over it
      const c = Math.cos(p.rot), s = Math.sin(p.rot); let wx = (g.x - this.sx) * d, wy = g.h * k.y + g.y - p.y;
      if (!g.on) { const y = py * k.y + g.y, low = floor * k.y - p.y + (f.st === 'up' ? .05 : Math.min(.05, Math.abs(v) * .05)); wy = Math.max(low, s * wx + c * y); if (at) { const X = c * wx - s * y; g.x = this.sx + d * X; g.h = (wy + p.y) / k.y; g.y = 0; return [(c * X + s * wy) / k.x, (c * wy - s * X) / k.y]; } if (wy > low) return [wx / k.x, y / k.y]; wx = c * wx - s * y; }   // a loose foot goes where the pose has it, but never through the floor
      return [(c * wx + s * wy) / k.x, (c * wy - s * wx) / k.y]; }); }
  /* between clay frames the pose holds still but the body keeps travelling, so the thumbs never feel late */
  slide() { const f = this.f, x = f.vx === undefined ? f.x : f.vx, y = f.vy2 || 0; this.root.position.x = x; this.root.position.y = y; this.ropes.forEach(r => r.t.m.position.set(x - this.sx, y - this.sy, 0)); }
  /* the round places of a body a blow can land on, from the side, in the ring: [x, y, how round]. Head, chest, belly, hips */
  marks() { const o = V(), k = this.size || 1, at = (x, y, r) => { this.body.localToWorld(o.set(x, y, 0)); return [o.x + (this.f.vx ?? this.f.x) - this.root.position.x, o.y, r * k]; }; return this.rounds().map(q => at(...q)); }
  rounds() { const b = this.b, h = this.head.position; return b ? [[h.x, h.y, .23], [b.C.x, b.C.y - .06, .24], [(b.C.x + b.H.x) / 2, (b.C.y + b.H.y) / 2, .22], [b.H.x, b.H.y - .04, .23]] : [[h.x, h.y, .2]]; }
  /* where the shoulders are in a pose, before anybody is moved */
  chest(q) { const l = this.o && this.o.b ? this.o.b.spine : .52; return [q.hx + Math.sin(q.lean) * l, q.hy + Math.cos(q.lean) * l]; }
  /* what the blow of a pose lands with: the part that goes furthest forward. [name, x, y, how round, where it comes from] */
  weapon(q, key) { const C = this.chest(q), T = [['f', C[0] + q.fx, q.fy, .1, C], ['b', C[0] + q.bx, q.by, .1, C]]; if (q.ffy > .3) T.push(['foot', q.ffx + .1, q.ffy, .12, [q.hx, q.hy]]); return T.sort((a, b) => b[1] - a[1])[0]; }
  /* A blow goes where the rival really is. The pose says how it looks, and this says how far the body bends so that the same blow ends on them: down onto somebody who is doubled over, further in after somebody
     thrown back, and no deeper than their skin when they stand nose to nose. It only answers during a blow, never touches the rules, and holds still from the tick the blow has landed. Gives what to add to the pose */
  aim(foe, q, key) {
    const f = this.f, sq = cl(q.sq || 1, .35, 1.9), S = this.size || 1, kx = S / Math.sqrt(sq), ky = S * sq, x0 = f.vx ?? f.x, W = this.weapon(q, key); if (!W) return null; const [name, wx, wy, wr, from] = W;
    const M = foe.marks().map(m => [(m[0] - x0) * f.dir / kx, (m[1] - (q.y || 0)) / ky, m[2] / kx]); let best = null, cost = 99;
    const low = foe.bill && /^Hs$|^shoves$/.test(key) ? M[2] : 0; /* a heavy lands on a bird's breast: her head comes down over it as she folds, and never through the hands */
    /* through somebody: the first of them on the way there. Short of them: the place that costs the least bending, and a blow is bent sideways sooner than up or down */
    for (const m of low ? [low] : M) { const ax = wx - from[0], ay = wy - from[1], t = cl(((m[0] - from[0]) * ax + (m[1] - from[1]) * ay) / (ax * ax + ay * ay || 1), 0, 1), near = Math.hypot(from[0] + ax * t - m[0], from[1] + ay * t - m[1]) - m[2], c = near > 0 ? Math.hypot(wx - m[0], 1.4 * (wy - m[1])) - m[2] : (m[0] - m[2] - from[0]) * .1 - 9; if (c < cost) { cost = c; best = m; } }
    const [mx, my, mr] = best; let ux = (from[0] + wx) / 2 - mx, uy = (from[1] + wy) / 2 - my; if (ux > -.12) ux = -.12; const shy = foe.f.st === 'up' || this.low === f.seq ? .32 : 0 /* somebody still getting up cannot be hurt: the swing stops a hand short of him and never goes through */, n = Math.hypot(ux, uy), R = mr + wr * .3; let dx = Math.min(mx + ux / n * R - wx - shy, shy ? 0 : 9), dy = my + uy / n * R - wy;
    if (shy) dy = Math.min(dy, this.under(foe, q.y || 0) - wy); dx = cl(dx, -.7, 1); dy = cl(dy, -.85, .5); this.on = { i: M.indexOf(best), name, two: low && key === 'shoves' ? name === 'f' ? 'b' : 'f' : 0 /* a shove has both hands on her */, dx, dy, x: ux / n * R - wx, y: wy }; return this.stretch(name, dx, dy, q); }
  /* the height of a hand that is out of the way of his face, for somebody who gets up in front of it */
  under(foe, y) { const m = foe.marks()[0]; return (m[1] - m[2] - .24 - y) / (this.size || 1); }
  /* a blow that was stopped short on their skin pushes on after them as they are driven back, until the arm is as long as the pose has it. When what it hit has ducked out from under it, it swings on over them. An up goes on up */
  push(foe, q, k) { const o = this.on, f = this.f, kx = (this.size || 1) / Math.sqrt(cl(q.sq || 1, .35, 1.9)), ky = (this.size || 1) * cl(q.sq || 1, .35, 1.9), M = foe.marks(), X = m => (m[0] - (f.vx ?? f.x)) * f.dir / kx + o.x; if (o.dx < 0) { let to = 0; for (const m of M) if (Math.abs((m[1] - (q.y || 0)) / ky - o.y - o.dy) < m[2] / ky + .1) to = Math.min(to, X(m)); o.dx = cl(X(M[o.i]), o.dx, 0); if (to > o.dx) o.dx += (to - o.dx) * (1 - Math.exp(-(this.dt || .016) * 16)); } if (k < 1) { o.dy *= k; if (o.dx > 0) o.dx *= k; } return this.stretch(o.name, o.dx, o.dy, q); }
  /* The springs that sell a blow carry the hand well past where it was sent, so the hand itself is stopped at the skin: half a fist deep and no further, on both hands and on a bill. The struck body shakes in the freeze: a stopped hand goes back with it, 5 cm a picture at most, and comes on again slowly (`kept`), or it would snap and shudder */
  halt(p, only) { if (!this.foe) return; const f = this.f, many = f.mv && f.mv.cost && f.mv.hits.length > 1, id = many ? this.aimed : f.seq, on = many && !this.landed ? 1 : this.bill && f.done && this.held === 'Hs' ? .07 /* her heavy goes after him as he is knocked off his feet */ : this.after || .008 /* a hammer keeps up with him; each blow of many sets out after him again */, K = this.kept && this.kept.id === id ? this.kept : (this.kept = { id }), S = this.size || 1, q = cl(p.sq, .35, 1.9), kx = S / Math.sqrt(q), ky = S * q, x0 = this.sx, C = this.chest(p), e = this.foe, M = e.marks(), n = e.b && M[3]; if (e.neck) M.push(...e.neck()); else if (e.bill) for (const [i, k, r] of [[0, .5, .15], [1, .5, .3]]) /* a long neck and the breast under it have no gaps for a hand to slip through */ M.push([M[i][0] + (M[i + 1][0] - M[i][0]) * k, M[i][1] + (M[i + 1][1] - M[i][1]) * k, r]); if (n) M.push([n[0], n[1] * .62, n[2] * .8], [n[0], n[1] * .3, n[2] * .6]);
    const plain = !this.bill && !(f.mv && f.mv.cost), fist = this.skin && plain ? .1 : 0; /* a clay hand is as thick as this, so it does not slip in between a chin and a chest; a special keeps its own reach */
    for (const [i, tip, y, least, back = .055] of this.tips(p, C)) { if (only && i !== only) continue; let over = 0; for (const m of M) for (const up of [].concat(y)) { const h = up * ky + p.y + this.sy - m[1], w = cl((m[2] + .08 - Math.abs(h)) / .1, 0, 1); if (!w) continue; const deep = (x0 + f.dir * tip * kx - m[0]) * f.dir + Math.sqrt(Math.max(0, (m[2] + fist) ** 2 - h * h)) + .02; if (deep > over && deep < 1.3) over = Math.max(over, deep * w); }
      over = Math.min(over / kx, Math.max(0, tip - least)); const was = K['was' + i]; if (was !== undefined) over = Math.min(over, Math.max(0, !plain ? 0 : over - .07 /* but a body that whips back onto the fist takes it along: it is never left deep inside */, p[i] - was + back)); if (over > 0) p[i] -= over; K['was' + i] = p[i]; const c = K[i]; if (c !== undefined && p[i] > c + on) p[i] = c + on; else if (!over) { delete K[i]; continue; } K[i] = K['was' + i] = p[i]; if (this.v[i] > 0) this.v[i] = 0; } }
  tips(p, C) { return [['fx', C[0] + p.fx, p.fy, C[0] + .2], ['bx', C[0] + p.bx, p.by, C[0] + .2]]; }
  /* how a body shares out that bend: the hips and the back give first, the hand does the rest */
  stretch(name, dx, dy, q) { const A = {}, fwd = Math.max(0, dx); A.hx = dx > 0 ? dx * .32 : dx * .36; A.lean = cl(fwd * .22 + Math.min(0, dx) * .3 - dy * .3, -.3, .4); A.hy = dy < 0 ? dy * .2 : dy * .1;
    if (name === 'head') { A.hx = dx * .6; A.lean = cl(dx * .5 - dy * .2, -.3, .35); A.hy = dy * .75; return A; }
    if (name === 'foot') { A.lean = 0; A.hy = 0; A.ffx = dx; A.ffy = dy; return A; }
    const c = this.chest(q), e = this.chest({ ...q, hx: q.hx + A.hx, hy: q.hy + A.hy, lean: q.lean + A.lean }); A[name + 'x'] = dx - (e[0] - c[0]); A[name + 'y'] = dy; const two = this.on && this.on.two; if (two) { A[two + 'x'] = A[name + 'x']; A[two + 'y'] = dy; } return A; }
  update(dt, key, k, z, over) {
    this.t += dt; this.held = key; this.sx = this.f.vx === undefined ? this.f.x : this.f.vx; this.sy = this.f.vy2 || 0; this.ropes.forEach(r => r.t.m.position.set(0, 0, 0)); this.drive(dt, key, k, z, over); const p = this.p, f = this.f; this.dt = dt; if (this.foe && f.st === 'atk' && !this.mirror) this.halt(p);
    this.root.position.set(this.sx, this.sy, this.z || 0); this.root.scale.set(this.mirror || f.dir, 1, 1); this.root.rotation.y = this.turn || 0;
    const q = cl(p.sq, .35, 1.9); this.body.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q)).multiplyScalar((this.big || 1) * (this.size || 1)); this.body.position.y = p.y + (this.lift || 0); this.body.rotation.set(0, this.spin || 0, p.rot);
    if (!this.skin) this.greyed(this.grey || 0);
    if (this.fogNow !== !!this.foggy) { this.fogNow = !!this.foggy; for (const m of this.mats) { m.transparent = this.fogNow; m.opacity = this.fogNow ? .42 : 1; } }
    this.blink -= dt; if (this.blink < -.12) this.blink = 1.5 + Math.random() * 3; this.lid = this.blink < 0 ? .1 : 1;
    this.pose(p, dt); this.root.updateMatrixWorld(true); this.dangle && this.dangle(dt); if (f.i && this.foe && this.foe.again) this.foe.again(); /* the left one is drawn first, so a wing of hers is laid on him once more where he is now */
  }
  /* cloth, straps and whatever else he wears: paler and without colour as he turns to stone. The clay itself does it in its own way */
  greyed(g) { if (this.greyNow === g) return; this.greyNow = g; for (const m of this.mats) { if (this.skin && m === this.skin.mat || !m.color) continue; m.base = m.base || m.color.clone(); const q = .62 * (m.base.r * .3 + m.base.g * .5 + m.base.b * .2) + .3; m.color.copy(m.base).lerp(new THREE.Color(q * .96, q, q * .98), g); } }
  /* the pale flash of a blow lasts three drawn frames, whatever the clay is doing */
  glow(dt) { this.flash = Math.max(0, this.flash - dt * 16); for (const m of this.mats) if (m.emissive) { m.emissive.setRGB(1, .95, .85); m.emissiveIntensity = this.flash * .2; } }
  show(v) { this.root.visible = v; this.ropes.forEach(r => { r.t.m.visible = v; }); this.extra.forEach(e => { e.visible = v; }); }
  dispose() { const free = o => o.traverse(m => { if (m.geometry) m.geometry.dispose(); }); free(this.root); this.ropes.forEach(q => free(q.t.m)); this.extra.forEach(free); this.mats.forEach(m => m.dispose()); this.scene.remove(this.root); this.ropes.forEach(r => this.scene.remove(r.t.m)); this.extra.forEach(e => this.scene.remove(e)); }
}

/* Upright bodies share this: hips, spine, two arms, two legs. */
export class Upright extends Rig {
  bones(p, o) {
    const T = this.gait && this.stand(p, o), up = (a, l, from) => V(from.x + Math.sin(a) * l, from.y + Math.cos(a) * l, 0), H = V(p.hx, p.hy, 0); if (T) H.y -= T.drop * .7; const C = up(p.lean, o.spine, H); if (T) { H.x += T.lag; H.y -= T.drop * .3; } const N = up(p.lean * 1.15, o.neck, C), c = Math.cos(p.twist), s = Math.sin(p.twist);
    const far = V(C.x + s * o.shoulder, C.y, -c * o.shoulder), near = V(C.x - s * o.shoulder, C.y, c * o.shoulder);
    return { H, C, N, far, near, HF: V(C.x + p.fx, p.fy, p.fz - .1), HB: V(C.x + p.bx, p.by, p.bz + .1), FF: V(T ? T.F[0][0] : p.ffx, T ? T.F[0][1] : p.ffy, -.17), FB: V(T ? T.F[1][0] : p.fbx, T ? T.F[1][1] : p.fby, .17) };
  }
  /* on planted feet the hips go a third of the way with the feet and sink as far as the longer leg asks, so a leg bends and never stretches. A foot that is still out of reach peels off the floor */
  stand(p, o) {
    const F = this.plant(p, this.dt), S = this.step, G = this.gait, h = o.hip || .06, L = (o.leg || .47) * 1.97, zz = .06 * .06; let lag = cl((F[0][0] - p.ffx + F[1][0] - p.fbx) / 2, -.3, .3) * .33, drop = 0;
    const need = (x, y) => { const q = x - p.hx - lag, r = L * L - q * q - zz; return p.hy - h - y - (r > 0 ? Math.sqrt(r) : 0); }; F.forEach((q, i) => { if (S[i].on) drop = Math.max(drop, need(q[0], q[1])); }); drop = Math.min(.2, drop) + (S[0].land + S[1].land) * G.sink;
    F.forEach((q, i) => { if (!S[i].on) return; let x = q[0] - p.hx - lag, y = q[1] - (p.hy - h - drop), l; const far = L * L - x * x; if (y < 0 && far > .04) y = Math.max(y, -Math.sqrt(far)); q[1] = y + p.hy - h - drop; l = Math.hypot(x, y); if (l > L) { q[0] = p.hx + lag + x * L / l; q[1] = p.hy - h - drop + y * L / l; } });
    this.P = { legs: F.map((q, i) => ({ t: [q[0], q[1], i ? .17 : -.17] })) }; return { F, lag, drop }; }
  /* the shoe rolls through a step, toe last off the floor and heel first onto it, and the clay under it gives when it lands */
  sole(m, g) { const G = this.gait, a = m.home || (m.home = m.scale.clone()), l = g.land; m.scale.set(a.x * (1 + .22 * l), a.y * (1 - .42 * l), a.z * (1 + .3 * l)); m.position.y -= .04 * l; m.rotation.z = g.u >= 0 ? -Math.sin(g.u * 6.283) * G.toe : 0; }
  arm(t, a, b, l, r1, r2) { const e = bend(a, b, l, -.35, -1, b.z > 0 ? .5 : -.4); t.set([a, e, b], [[r1, r1], [(r1 + r2) / 2, (r1 + r2) / 2], [r2, r2]]); }
  leg(t, shoe, h, b, l, r) { const k = bend(h, b, l, 1, .15); t.set([h, k, b], [[r * 1.3, r * 1.3], [r, r], [r * .85, r * .85]]); shoe.position.set(b.x + .07, b.y + .02, b.z); }
}
class Puppet extends Upright {                    // Rasputin
  constructor(s, f) { super(s, f); this.gait = GAIT.puppet; const skin = this.mat(0xe9cdb0), robe = this.mat(0x54308f), hair = this.mat(0x33222b);
    this.legs = [0, 1].map(() => this.tube(0x3a2c46, 9, 8)); this.shoes = [0, 1].map(() => { const m = ball(.12, this.mat(0x5b3524)); m.scale.set(1.55, .8, 1); this.body.add(m); return m; });
    this.robe = this.tube(robe, 18, 18).paint(u => u < .1 ? 0xe0a92e : u < .16 ? 0x54308f : u < .2 ? 0xe0a92e : 0x54308f); this.robe.open = true; this.arms = [0, 1].map(() => this.tube(0x54308f, 11, 10));
    this.hands = [0, 1].map(() => { const g = new THREE.Group(); g.add(ball(.105, skin)); for (let i = 0; i < 3; i++) { const q = solid(new THREE.CapsuleGeometry(.03, .13, 2, 6), skin, .016); q.position.set(.12, .03 - i * .045, (i - 1) * .03); q.rotation.z = -1.45 + i * .08; g.add(q); } this.body.add(g); return g; }); this.hands[1].add(this.hand);
    const h = this.head, sk = ball(.25, skin); sk.scale.set(.92, 1.16, .9); h.add(sk); const nose = solid(new THREE.ConeGeometry(.055, .2, 8), skin, .018); nose.rotation.z = -1.9; nose.position.set(.27, -.02, 0); h.add(nose);
    this.eye = eyes(h, .185, .07, 0, .078, .1, { pupil: .34, dark: 0x1d6f8a }); this.brow = [-1, 1].map(q => { const b = solid(new THREE.CapsuleGeometry(.027, .12, 2, 6), hair, .014); b.position.set(.235, .17, q * .1); b.rotation.set(1.57 - q * .28, 0, 0); h.add(b); return b; });
    const cap = ball(.262, hair, -.045, .075, 0); cap.scale.set(.95, 1.05, 1); h.add(cap); const tash = solid(new THREE.CapsuleGeometry(.035, .2, 3, 8), hair, .016); tash.rotation.x = 1.57; tash.position.set(.235, -.1, 0); h.add(tash);
    this.cross = new THREE.Group(); const gold = this.mat(0xe0a92e), x1 = solid(new THREE.BoxGeometry(.04, .2, .04), gold, .016), x2 = solid(new THREE.BoxGeometry(.04, .04, .14), gold, .016); x2.position.y = .03; this.cross.add(x1, x2); this.body.add(this.cross);
    this.beard = this.rope(6, .62, [[.13, .15], [.15, .15], [.1, .1], [.02, .02]], hair, { stiff: .16 }); this.locks = [-1, 1, 0].map(() => this.rope(5, .52, [[.09, .1], [.1, .1], [.03, .03]], hair, { stiff: .1 })); }
  pose(p) {
    const b = this.b = /* his chest and belly stop a hand too, not only his head */ this.bones(p, { spine: .52, neck: .2, shoulder: .25, hip: .1 }), hem = V((b.FF.x + b.FB.x) / 2 - p.lean * .12, .2 + (b.FF.y + b.FB.y) * .3, 0), spread = Math.min(.62, .3 + Math.abs(b.FF.x - b.FB.x) * .32), knee = hang(hem, b.H, spread, .45, .02);
    this.leg(this.legs[0], this.shoes[0], V(b.H.x, b.H.y - .1, -.1), b.FF, .47, .075); this.leg(this.legs[1], this.shoes[1], V(b.H.x, b.H.y - .1, .1), b.FB, .47, .075); this.step.forEach((g, i) => this.sole(this.shoes[i], g));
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
export const birdBlow = { rounds() { const p = this.p, h = this.head.position; return [[h.x + .02, h.y, .2], [(h.x + p.hx + .3) / 2, (h.y + p.hy) / 2 + .1, .13], [p.hx + .1, p.hy + .04, .36]]; }, chest(q) { return [q.hx + .3, q.hy + .15]; }, tips(p) { const T = [['nx', p.nx + .3 + this.bill, p.ny - Math.sin(p.head) * .3, p.hx + .5]]; if (this.flurry()) T.push(['wx', p.hx + p.wx + (this.held === 'shoves' ? this.foe.marks()[2][2] > .3 ? .15 : .06 : this.held === 'Us' && this.foe.marks()[2][2] <= .3 ? .17 : .26) /* her feathers; the two of a shove go past the sides of a narrow body, and her Up a little into a narrow face */, [0, p.wd].map(d => p.wy + d + (this.lift || 0) + .06) /* and the far wing under the near one */, p.hx + .5, .3]); return T; }, flurry() { const f = this.f; return f.st === 'atk' && f.mv && (f.mv.cost || /^(L[24]|shove|U)s$/.test(this.held) /* her second and fourth lights and her Up are slaps of the same wing, and a shove is both of them */) && this.on && this.on.name === 'w' && !this.mirror; }, bill: .21 /* the drawn bill goes on past the place a peck is aimed with, and clothes stand off the round places it is stopped at */,
  weapon(q) { const wing = q.hx + q.wx, beak = q.nx + .3; return wing > .45 && wing > beak - .25 ? ['w', wing, q.wy, .08, [q.hx + .25, q.hy + .15]] : ['n', beak, q.ny - Math.sin(q.head) * .3, .06, [q.hx + .3, q.hy + .3]]; },
  stretch(name, dx, dy) { const A = { hx: dx * (dx > 0 ? .45 : .3), lean: cl(Math.max(0, dx) * .25 - dy * .3, -.15, .45), hy: dy < 0 ? dy * .15 : 0 }; if (name === 'w') { A.wx = dx - A.hx; A.wy = dy; A.nx = A.hx; A.ny = dy * .3; } else { A.nx = dx; A.ny = dy; } return A; } };
export class Bird extends Rig {                          // Goose
  constructor(s, f, c = {}) { super(s, f); this.c = c; const w = this.mat(c.body || 0xfbf7ee), or = this.mat(c.leg || 0xf08a24), gr = this.mat(c.wing || 0xe3dccd);
    this.trunk = this.tube(w, 26, 16); this.legs = [0, 1].map(() => this.tube(or, 8, 7, .022)); this.feet = [0, 1].map(() => { const sh = new THREE.Shape(); sh.moveTo(-.08, 0); sh.quadraticCurveTo(.1, .05, .22, .17); sh.lineTo(.2, .05); sh.lineTo(.29, 0); sh.lineTo(.2, -.05); sh.lineTo(.22, -.17); sh.quadraticCurveTo(.1, -.05, -.08, 0); const m = solid(new THREE.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: false }), or, .02); m.rotation.x = -1.57; this.body.add(m); return m; });
    this.wings = [0, 1].map(() => this.tube(gr, 12, 10)); this.wings[1].m.add(this.hand);
    const h = this.head, k = ball(.17, w); k.scale.set(1.15, 1, .95); h.add(k); const bk = () => { const b = solid(new THREE.ConeGeometry(.085, .3, 10), or, .02); b.scale.z = .8; b.rotation.z = -1.57; b.position.x = .15; return b; };
    this.jaw = [new THREE.Group(), new THREE.Group()]; this.jaw.forEach((g, i) => { const b = bk(); b.scale.x = i ? .5 : .75; g.add(b); g.position.set(.13, i ? -.05 : 0, 0); h.add(g); }); const mouth = ball(.05, 0xc2394b, .17, -.03, 0, 0); h.add(mouth); this.eye = eyes(h, .075, .06, 0, .045, .135, { pupil: .75 });
    this.brow = [-1, 1].map(q => { const b = solid(new THREE.CapsuleGeometry(.022, .07, 2, 6), this.mat(0xa89c8c), 0); b.position.set(.1, .16 + (q > 0 ? .02 : 0), q * .13); b.rotation.z = 1.75; h.add(b); return b; });
    const cap = ball(.15, this.mat(0x2f8fd8), -.05, .11, 0, 0); cap.scale.set(1.05, .8, 1); h.add(cap); this.prop = new THREE.Group(); this.prop.position.set(-.07, .26, 0); [0xe23a34, 0xf5bd2c].forEach((col, i) => { const b = ball(.07, this.mat(col), i ? .08 : -.08, 0, 0, 0); b.scale.set(1.2, .22, .5); this.prop.add(b); }); h.add(this.prop); }
  pose(p) {
    const B = V(p.hx, p.hy, 0), c = Math.cos(p.lean), s = Math.sin(p.lean), at = (x, y) => V(B.x + x * c + y * s, B.y - x * s + y * c, 0), breast = at(.27, .03), root = at(.38, .2), H = V(p.nx, p.ny, 0), d = H.clone().sub(root), L = d.length();
    const mid = root.clone().addScaledVector(d, .5); const slack = Math.max(0, 1.02 - L) * .55 + p.kink; mid.x += (-d.y / (L || 1)) * -slack * .7 + slack * .3; mid.y += (d.x / (L || 1)) * slack * .4;
    const k9 = this.c.neck || 1, b9 = (this.c.fat || 1) * p.puff; this.trunk.set([at(-.62, .24), at(-.36, .06), at(0, -.03), breast, root.lerp(mid, .12), mid, H], [[.05, .1], [.24 * b9, .24 * b9], [.36 * b9, .34 * b9], [.31 * b9, .3 * b9], [.16 * k9, .16 * k9], [.1 * k9, .1 * k9], [.105 * k9, .105 * k9]]);
    [[p.ffx, p.ffy, -.17], [p.fbx, p.fby, .17]].forEach((q, i) => { const h = at(-.04, -.24); h.z = q[2] * .8; const t = V(q[0], q[1] + .04, q[2]), k = bend(h, t, .3, -1, .1); this.legs[i].set([h, k, t], [[.075, .075], [.045, .045], [.045, .045]]); this.feet[i].position.set(t.x, q[1] + .01, q[2]); this.feet[i].rotation.y = q[1] > .05 ? .5 : 0; this.feet[i].rotation.z = -q[1] * .8; });
    this.wings.forEach((w, i) => { const z = i ? 1 : -1, S = at(.17, .13); S.z = z * .27; const tip = V(B.x + p.wx, p.wy + (i ? 0 : p.wd), z * (.33 + p.wo)), m = bend(S, tip, .4, -.2, .8, z * .5); w.set([S, m, tip], [[.13, .05], [.21, .055], [.05, .03]]); if (i) { this.hand.position.copy(tip); this.hand.rotation.z = Math.atan2(tip.y - m.y, tip.x - m.x); } });
    this.head.position.copy(H); this.head.rotation.set(0, -.42 + p.yaw, -p.head, 'ZYX'); this.jaw[0].rotation.z = p.beak * .55; this.jaw[1].rotation.z = -p.beak * .75; this.eye.blink(this.lid * p.eye); this.prop.rotation.y = this.t * 3;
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
