/* Dracula, from the 1897 book and nothing later: tall, thin, black from head to foot, long white moustache, a beak of
   a nose, brows that nearly meet, pointed ears, teeth over the lip, broad hands with long nails.
   His age is his meter. this.y is his youth, 0 starved to 1 fed, and it bends everything: back, neck, hair, moustache, cheeks.
   Three blacks (cloak and coat, waistcoat, boots) keep their shape by a cool rim and a warm fill, see dark() in rigs.js. */
import * as THREE from './vendor/three.module.min.js';
import { RIGS, HAT, Tube, solid, ball, dark, vec as V, cl, eyes } from './rigs.js';
import { Doll } from './rigs2.js'; import { BASE_POSE, POSES, up, upright } from './poses.js';
const Cap = THREE.CapsuleGeometry, lerp = (a, b, t) => a + (b - a) * t;

/* A cloak: seven strings of clay hung from shoulder to shoulder with one thick sheet laid over them. fan opens it like wings. */
class Cloak {
  constructor(mat, len = 1.25, cols = 7, rows = 7) { this.C = cols; this.R = rows; this.l = len / (rows - 1); this.P = Array.from({ length: cols }, () => Array.from({ length: rows }, () => V())); this.O = this.P.map(c => c.map(() => V())); this.live = 0;
    const W = this.W = (cols - 1) * 2 + 1, H = this.H = (rows - 1) * 2 + 1, g = this.g = new THREE.BufferGeometry(), n = W * H * 2, idx = []; g.setAttribute('position', new THREE.BufferAttribute(this.p = new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const at = (s, i, j) => s * W * H + i * W + j; for (let i = 0; i < H - 1; i++) for (let j = 0; j < W - 1; j++) { const a = at(0, i, j), b = at(0, i + 1, j), c = at(0, i, j + 1), d = at(0, i + 1, j + 1); idx.push(a, b, c, b, d, c); const e = at(1, i, j), f = at(1, i + 1, j), h = at(1, i, j + 1), k = at(1, i + 1, j + 1); idx.push(e, h, f, f, h, k); }
    const seam = (l) => { for (let q = 0; q < l.length - 1; q++) { const [i, j] = l[q], [m, o] = l[q + 1]; idx.push(at(0, i, j), at(1, i, j), at(0, m, o), at(1, i, j), at(1, m, o), at(0, m, o)); } };
    seam(Array.from({ length: W }, (_, j) => [H - 1, W - 1 - j])); seam(Array.from({ length: H }, (_, i) => [H - 1 - i, 0])); seam(Array.from({ length: H }, (_, i) => [i, W - 1])); g.setIndex(idx); this.t = { m: solid(g, mat) }; this.t.m.frustumCulled = false; mat.side = THREE.DoubleSide; }
  update(dt, tops, dirs, stiff, back) { const L = this.l;
    this.P.forEach((c, k) => { const at = tops[k], dir = dirs[k], old = this.O[k]; if (!this.live) c.forEach((p, i) => { p.copy(at).addScaledVector(dir, L * i); old[i].copy(p); });
      for (let i = 1; i < this.R; i++) { const p = c[i], q = old[i], x = p.x, y = p.y, z = p.z; p.x += (x - q.x) * .92; p.y += (y - q.y) * .92 - 8 * dt * dt; p.z += (z - q.z) * .92; q.set(x, y, z); p.lerp(V().copy(at).addScaledVector(dir, L * i), stiff * (1.35 - i / this.R)); }
      c[0].copy(at); for (let it = 0; it < 4; it++) for (let i = 1; i < this.R; i++) { const d = V().copy(c[i]).sub(c[i - 1]), l = d.length() || 1; c[i].copy(c[i - 1]).addScaledVector(d, L / l); if (c[i].y < .04) c[i].y = .04; back(c[i]); } }); this.live = 1; this.sheet(); }
  sheet() { const { W, H, p, P } = this, S = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), n = this.C - 1, m = this.R - 1, grid = [];
    const row = i => { const r = Math.min(m - 1, i >> 1), t = i / 2 - r; return P.map(c => { const a = c[Math.max(0, r - 1)], b = c[r], d = c[r + 1], e = c[Math.min(m, r + 2)]; return [S(a.x, b.x, d.x, e.x, t), S(a.y, b.y, d.y, e.y, t), S(a.z, b.z, d.z, e.z, t)]; }); };
    for (let i = 0; i < H; i++) { const q = row(i); for (let j = 0; j < W; j++) { const r = Math.min(n - 1, j >> 1), t = j / 2 - r, a = q[Math.max(0, r - 1)], b = q[r], c = q[r + 1], d = q[Math.min(n, r + 2)], o = (i * W + j) * 3, sag = i === H - 1 ? (j % 4 === 2 ? .05 : j % 4 === 0 ? -.03 : .015) : 0; for (let k = 0; k < 3; k++) p[o + k] = S(a[k], b[k], c[k], d[k], t) + (k === 1 ? sag : 0); } }
    const N = W * H * 3, e1 = V(), e2 = V(); for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) { const o = (i * W + j) * 3, l = (i * W + Math.max(0, j - 1)) * 3, r = (i * W + Math.min(W - 1, j + 1)) * 3, u = (Math.max(0, i - 1) * W + j) * 3, d = (Math.min(H - 1, i + 1) * W + j) * 3;
      e1.set(p[r] - p[l], p[r + 1] - p[l + 1], p[r + 2] - p[l + 2]); e2.set(p[d] - p[u], p[d + 1] - p[u + 1], p[d + 2] - p[u + 2]); e1.cross(e2).normalize(); for (let k = 0; k < 3; k++) p[N + o + k] = p[o + k] + [e1.x, e1.y, e1.z][k] * .035; }
    this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals(); }
}

const WHITE = new THREE.Color(0xf4f1e8), IRON = new THREE.Color(0x666c78), WAX = new THREE.Color(0xb3aeae), WARM = new THREE.Color(0xeed6c2), ASH = new THREE.Color(0x857d82), RUDDY = new THREE.Color(0xe9b49e);
class Count extends Doll {
  constructor(s, f) {
    const coat = dark(0x24252a, { rim: 0xb4bccb, k: .8, tile: 2 }), boots = dark(0x141418, { rim: 0xd8dce6, k: .9, tile: 1, rough: .28 }), vest = dark(0x4b4140, { rim: 0xc4b4a8, k: .4, tile: 0 });
    super(s, f, { coat, sleeve: coat, leg: boots, shoe: boots, hand: 0xd6cfc4, handR: .1, skirt: [.23, .22], hem: .3, rad: [[.16, .17], [.19, .24], [.09, .1]], armR: [.082, .08], armL: .41, legR: .066, legL: .5, up: .29, yaw: -.5, b: { spine: .56, neck: .2, shoulder: .24 } });
    this.y = f.mem.youth === undefined ? .3 : f.mem.youth; this.fl = 0; this.fv = 0; this.py = 0;
    const m = (c, o) => this.mat(c, o), h = this.head, bm = boots; this.hair = m(0xf4f1e8); this.skin = this.hands[0].children[0].material; this.palm = this.hands[1].children[0].material; this.flush = m(0xa9a4a2); const nail = m(0xf0e6c8, { roughness: .35 }), skin = this.skin, hair = this.hair;
    this.shoes.forEach(q => q.scale.set(1.6, .66, .8));
    this.hands.forEach((g, k) => { g.children[0].scale.set(1.05, 1.12, .8); for (let i = 0; i < 4; i++) { const y = .078 - i * .052, l = [.075, .1, .1, .07][i], q = solid(new Cap(.036, l * .85, 3, 7), k ? this.palm : skin), n = solid(new THREE.ConeGeometry(.024, .085, 6), nail); q.rotation.z = -1.57 + (i - 1.5) * -.13; q.position.set(.115, y, 0); n.rotation.z = -1.57 + (i - 1.5) * -.13; n.position.set(.115 + l * .5 + .072, y * 1.22, 0); g.add(q, n); } });
    /* the head: a high domed brow, hair kept to the back and sides */
    const skull = ball(.245, skin); skull.scale.set(.88, 1.2, .82); skull.position.y = .03; const jaw = ball(.15, skin, .06, -.19, 0); jaw.scale.set(1.0, .9, .92); h.add(skull, jaw, ball(.062, skin, .15, -.285, 0));
    const beak = new Tube(skin, 11, 10); beak.set([V(.19, .13, 0), V(.29, .11, 0), V(.39, .02, 0), V(.385, -.085, 0)], [[.024, .024], [.04, .032], [.044, .036], [.014, .016]]); h.add(beak.m); [-1, 1].forEach(q => h.add(ball(.026, skin, .3, -.045, q * .034)));
    this.ears = [-1, 1].map(q => { const g = new THREE.Group(), e = solid(new THREE.ConeGeometry(.075, .3, 9), skin); e.scale.z = .42; e.position.y = .1; const lobe = ball(.06, skin, .01, -.03, 0); lobe.scale.z = .5; g.add(e, lobe); g.position.set(-.03, .02, q * .2); g.rotation.set(q * .5, 0, .32); h.add(g); return g; });
    this.sock = [-1, 1].map(q => { const b = ball(.078, this.flush, .15, .02, q * .115); h.add(b); return b; }); this.eye = eyes(h, .2, .055, 0, .077, .1, { white: 0xf6efdc, pupil: .42, dark: 0x8e2a22 });
    this.lids = [-1, 1].map(q => { const b = solid(new THREE.SphereGeometry(.085, 14, 8, 0, 6.2832, 0, 1.5), skin); b.position.set(.197, .057, q * .1); h.add(b); return b; });
    this.brow = [-1, 1].map(q => { const g = new THREE.Group(), a = solid(new Cap(.036, .1, 3, 8), hair), c = solid(new THREE.ConeGeometry(.034, .11, 7), hair); a.rotation.x = 1.57; c.position.z = q * .1; c.rotation.x = q * 1.75; g.add(a, c); g.position.set(.235, .165, q * .085); h.add(g); return g; });
    this.cheek = [-1, 1].map(q => { const b = ball(.085, this.flush, .13, -.09, q * .12); h.add(b); return b; }); this.bone = [-1, 1].map(q => { const b = ball(.05, skin, .165, -.005, q * .165); h.add(b); return b; });
    this.maw = ball(.07, 0x3a1518, .205, -.185, 0); h.add(this.maw); this.fang = [-1, 1].map(q => { const c = solid(new THREE.ConeGeometry(.02, .1, 7), m(0xffffff, { roughness: .3 })); c.rotation.z = 3.14; c.position.set(.245, -.205, q * .045); h.add(c); return c; });
    const cap = ball(.25, hair, -.085, .045, 0); cap.scale.set(.84, 1.16, 1.0); h.add(cap); this.tuft = [-1, 1].map(q => { const b = ball(.085, hair, -.05, -.03, q * .19); b.scale.set(1, 1.5, .6); h.add(b); return b; });
    this.tash = [-1, 1].map(() => { const t = new Tube(hair, 11, 8); h.add(t.m); return t; }); this.locks = [-1, 0, 1].map(() => this.rope(5, .4, [[.08, .1], [.085, .1], [.03, .04]], hair, { stiff: .18 }));
    /* the coat: waistcoat, two lapels, a soft folded collar and a neckcloth */
    this.vest = ball(.17, vest); this.vest.scale.set(.62, 1.5, .95); this.body.add(this.vest); this.btn = [0, 1, 2, 3].map(() => { const b = ball(.019, bm); this.body.add(b); return b; }); this.lap = [-1, 1].map(() => this.tube(coat, 7, 7)); this.fold = solid(new THREE.TorusGeometry(.115, .05, 8, 18), coat); this.body.add(this.fold); this.knot = ball(.06, bm); this.body.add(this.knot);
    this.cloak = new Cloak(coat, 1.36); s.add(this.cloak.t.m); this.ropes.push(this.cloak); [coat, boots, vest].forEach(q => this.mats.includes(q) || this.mats.push(q));
  }
  mat(c, o) { if (!c.isMaterial) return super.mat(c, o); if (!this.mats.includes(c)) this.mats.push(c); return c; }
  tint(m, c) { m.base = c.clone(); if (!this.grey) m.color.copy(c); else this.greyNow = null; }
  pose(p, dt) { const want = this.f.mem.youth === undefined ? .3 : this.f.mem.youth; this.y += (want - this.y) * Math.min(1, dt * 2.2); const y = this.y, o = 1 - y, st = p.stoop === undefined ? 1 : p.stoop, c = new THREE.Color();
    this.o.b.spine = .5 + .12 * y; this.o.b.neck = .15 + .08 * y; this.o.up = .25 + .05 * y;
    super.pose(Object.assign({}, p, { lean: p.lean + (.3 * o - .1 * y) * st, hx: p.hx - .09 * o * st, hy: p.hy - .05 * o * st + .07 * y * st, head: p.head + (-.12 * o + .02) * st, eye: p.eye * lerp(.7, 1, y) }), dt);
    if (Math.abs(y - (this.shown === undefined ? -9 : this.shown)) > .004) { this.shown = y; const k = cl((y - .1) / .75, 0, 1); this.tint(this.hair, c.copy(WHITE).lerp(IRON, k)); this.tint(this.skin, c.copy(WAX).lerp(WARM, k)); this.tint(this.palm, c.copy(WAX).lerp(WARM, k)); this.tint(this.flush, c.copy(ASH).lerp(RUDDY, k)); }
    const v = (this.head.position.y - this.py) / Math.max(.008, dt); this.py = this.head.position.y; this.fv += ((-v * .22 - this.fl) * 190 - this.fv * 13) * Math.min(dt, .03); this.fl = cl(this.fl + this.fv * Math.min(dt, .03), -1.1, 1.1); }
  extras(p, b, dt) { const y = this.y, o = 1 - y, ln = Math.atan2(b.C.x - b.H.x, b.C.y - b.H.y), at = (x, u, z) => V(b.C.x + Math.cos(ln) * x + Math.sin(ln) * u, b.C.y - Math.sin(ln) * x + Math.cos(ln) * u, z), jaw = p.jaw || 0, lid = this.lid * p.eye;
    this.vest.position.copy(at(.115, -.16, .05)); this.vest.rotation.z = -ln; this.btn.forEach((q, i) => q.position.copy(at(.215 - Math.abs(i - 1.2) * .012, -.02 - i * .1, .1)));
    this.lap[0].set([at(.12, .1, -.04), at(.17, -.12, -.07), at(.14, -.46, -.13)], [[.03, .05], [.034, .08], [.03, .05]]); this.lap[1].set([at(.09, .12, .13), at(.13, -.1, .2), at(.12, -.46, .2)], [[.03, .05], [.036, .085], [.03, .05]]);
    this.fold.position.copy(b.N).add(V(-.01, -.035, 0)); this.fold.rotation.set(1.57, .25 + p.lean * .8, 0); this.knot.position.copy(b.N).add(V(.1, -.045, .03));
    /* the moustache tells his age: it hangs when he is starved and turns up at the ends when he is fed */
    const f = this.fl * .16, up = lerp(-.4, .06, y); this.tash.forEach((t, i) => { const q = i ? 1 : -1; t.set([V(.27, -.085, q * .012), V(.265, -.12, q * .1), V(.205, lerp(-.23, -.15, y) + f * .4, q * lerp(.17, .22, y)), V(lerp(.18, .16, y), up + f, q * lerp(.185, .33, y))], [[.036, .042], [.05, .058], [lerp(.044, .036, y), .04], [.012, .013]]); });
    this.brow.forEach((g, i) => { const q = i ? 1 : -1; g.position.y = .15 + p.eye * .025 + (p.brow || 0) * .05; g.rotation.x = q * lerp(.42, -.3, y); }); this.lids.forEach(l => { l.rotation.z = lerp(-1.1, lerp(.42, .8, y), cl(lid, 0, 1)); l.visible = p.eye > .3 && this.lid > .5; });
    this.cheek.forEach((q, i) => { q.scale.set(lerp(.8, .95, y), lerp(1.2, .95, y), lerp(.72, 1, y)); q.position.z = (i ? 1 : -1) * lerp(.105, .128, y); }); this.bone.forEach(q => q.scale.setScalar(lerp(1.15, .5, y))); this.sock.forEach(q => q.scale.setScalar(lerp(1.05, .6, y)));
    this.maw.scale.set(.7, .25 + jaw * 1.35, .9); this.maw.position.y = -.175 - jaw * .06; this.fang.forEach(q => { q.position.y = -.2 + jaw * .02; q.scale.setScalar(1 + jaw * .5); }); this.tuft.forEach(q => { q.rotation.z = -.2; }); }
  dangle(dt) { const d = this.f.dir, p = this.p, h = this.head, w = (x, y, z) => h.localToWorld(V(x, y, z)); [-1, 0, 1].forEach((q, i) => this.locks[i].update(dt, w(-.2 + Math.abs(q) * .07, -.05, q * .17), V(-.25 * d, -1, q * .12).normalize()));
    const b = this.b, fan = cl(p.fan || 0, 0, 1.2), M = q => this.body.localToWorld(q), tw = .42, n = this.cloak.C - 1, tops = [], dirs = [], org = M(V(0, 0, 0)), rot = q => M(q).sub(org).normalize();
    for (let i = 0; i <= n; i++) { const a = (i / n - .5) * 2, bz = a * .25, bx = b.C.x - .06 - Math.sqrt(Math.max(0, 1 - a * a)) * .15 + Math.abs(a) * .03 - (a > 0 ? .02 : 0); tops.push(M(V(bx, b.C.y + .13 - Math.abs(a) * .1, bz))); const lift = fan * (.35 + .65 * Math.abs(a)), sw = Math.sin((this.tk = (this.tk || 0) + dt / (n + 1)) * 1.7 + i * .5) * .05; dirs.push(rot(V(-.5 + sw - Math.abs(a) * .1 - fan * .5 * (1 - Math.abs(a) * .3) + (a < 0 ? fan * .5 : 0), -1 + lift * 1.5, a * (.22 + fan * 1.1)))); }
    const cx = M(V(b.C.x, 0, 0)).x, hx = M(V(b.H.x, 0, 0)).x, top = b.C.y, bot = b.H.y; this.cloak.update(dt, tops, dirs, .09 + fan * .3, q => { if (this.root.visible === false || Math.abs(p.rot) > .5) return; const t = cl((q.y - bot) / (top - bot), 0, 1), lim = lerp(hx, cx, t) - d * .16; if (fan < .3 && (q.x - lim) * d > 0) q.x = lerp(q.x, lim, .6); }); }
}
Object.assign(RIGS, { count: Count });
Object.assign(HAT, { count: [-.05, .3, 0, .95] });

/* His poses. fan opens the cloak, jaw the mouth, brow lifts an eyebrow, stoop is how much his age may bend this pose.
   He is dignified: he glides, he never hurries, he falls like a plank with his arms folded. The jokes break that. */
BASE_POSE.count = Object.assign({}, upright, { fan: 0, jaw: 0, brow: 0, stoop: 1, hy: .98, lean: .06, twist: .15, fx: .42, fy: 1.3, bx: -.16, by: 1.02, bz: .14, ffx: .2, fbx: -.2, wrist: .9 });
POSES.count = Object.assign({}, up, {
  idle: {}, dash: { lean: .2, hy: 1, y: .07, ffx: .05, fbx: -.05, ffy: .02, fx: .12, fy: 1.05, bx: -.3, by: 1, fan: .5, head: -.16, brow: 1, stoop: .5 }, back: { lean: -.14, hy: 1, y: .07, ffx: .05, fbx: -.05, fx: .5, fy: 1.5, bx: -.1, by: 1.1, fan: .3, head: .06, brow: 1, stoop: .6 },
  block: { hy: .88, lean: -.14, fx: .66, fy: 1.76, bx: .16, by: 1.3, head: .02, yaw: -.55, brow: 1, eye: .8, ffx: .3, fbx: -.3, wrist: .2 },
  L1w: { twist: -.3, fx: -.05, fy: 1.55, lean: -.02, brow: 1 }, L1s: { twist: 1, fx: 1.18, fy: 1.6, lean: .2, hx: .08, bx: -.2, by: 1.05, brow: 1, fan: .15 },
  L2w: { twist: .7, bx: -.1, by: 2.05, lean: -.1, fan: .3 }, L2s: { twist: -1, bx: 1.18, by: 1.22, bz: -.05, lean: .32, hx: .14, fx: .1, fy: 1.2, fan: .45 },
  L3w: { fx: .1, fy: 1.15, lean: .12, hy: .9, twist: -.5 }, L3s: { twist: 1.1, fx: 1.2, fy: 1.42, lean: .3, hx: .15, bx: -.4, by: 1.2, fan: .35, head: .1 },
  L4w: { bx: -.45, by: 1.85, twist: .9, lean: -.16, fan: .5 }, L4s: { bx: 1.1, by: 1.75, twist: -1.1, lean: .24, hx: .16, fx: 0, fan: .6, jaw: .3 },
  Uw: { hy: .84, lean: .24, bx: .15, by: .7, twist: .5, fx: .2, fy: 1.1, brow: 1 }, Us: { hy: 1.05, lean: -.06, bx: .92, by: 2.12, bz: 0, twist: -.9, head: -.15, fx: .05, fy: 1.1, fan: .5, brow: 1.4, sq: 1.06, ffx: .32, stoop: .4 },
  bitew: { hy: 1.04, lean: -.3, hx: -.1, head: -.4, jaw: 1, fx: .85, fy: 2.0, bx: .7, by: 2.1, twist: 0, fan: 1.1, eye: 1.5, sq: 1.1, ffx: .3, fbx: -.35, stoop: .2 }, bites: { hy: .94, lean: .62, hx: .36, head: .42, jaw: .75, fx: .72, fy: 1.5, bx: .62, by: 1.62, twist: 0, fan: 1.15, eye: .3, ffx: .62, fbx: -.42, stoop: .1 },
  Mw: { lean: .16, y: .06, ffx: .05, fbx: -.05, bx: -.4, by: 1.6, fx: .3, twist: .8, fan: .7, stoop: .5 }, Ms: { lean: .46, hx: .24, bx: 1.2, by: 1.4, bz: -.05, twist: -1.1, fx: -.2, fy: 1.2, ffx: .55, fbx: -.5, fan: .7 },
  Ew: { lean: -.2, twist: 0, fx: .15, fy: 1.5, bx: .1, by: 1.42, hx: -.1, hy: .9, fan: .5, head: .05, brow: 1 }, Es: { lean: .4, hx: .26, twist: 0, fx: 1.2, fy: 1.5, bx: 1.16, by: 1.34, bz: .05, ffx: .58, fbx: -.5, fan: .9, jaw: .6, sq: 1.04 },
  charge: { hx: -.14, hy: .86, lean: -.2, twist: -1, bx: -.62, by: 1.95, fx: .45, fy: 1.35, head: .1, ffx: .36, fbx: -.36, fan: .9, eye: .8, sq: .95, stoop: .6 }, Hs: { hx: .3, hy: .82, lean: .56, twist: 1.1, bx: 1.02, by: .8, fx: .5, fy: 1.0, fan: .9, ffx: .62, fbx: -.5, jaw: .5, stoop: .5 },
  cw: { hy: .98, lean: -.08, fx: .34, fy: 1.14, bx: -.22, by: 1.04, head: -.12, eye: 1.15, brow: 1.4, twist: .1, stoop: .5 }, cs: { hy: 1, lean: .02, hx: 0, fx: .44, fy: 1.46, bx: .32, by: 1.42, bz: .02, head: .28, eye: .55, brow: 1, twist: -.2, stoop: .4 },
  hit: { lean: -.45, head: -.6, hx: -.14, fx: .62, fy: 1.75, bx: .3, by: 1.65, eye: 1.7, jaw: 1, brow: 1.8, fbx: -.42, ffx: .3, ffy: .14, fan: .4, stoop: .2 }, hit2: { lean: .5, head: .4, hx: -.16, hy: .84, fx: .15, fy: .9, bx: .28, by: .95, eye: .15, jaw: .7, stoop: .3 },
  stun: { lean: .16, head: .3, fx: .12, fy: .84, bx: .02, by: .82, twist: 0, eye: .5, hy: .88, jaw: .55 }, air: { rot: .95, lean: -.3, fx: .7, fy: 1.9, bx: .3, by: 1.95, ffx: .5, ffy: .4, fbx: .1, fby: .28, head: -.5, eye: 1.6, jaw: 1, brow: 1.6, fan: .8, stoop: 0 },
  down: { rot: 1.5, y: .24, hx: 0, hy: .95, lean: 0, fx: .2, fy: 1.4, bx: .14, by: 1.32, bz: .02, ffx: .05, ffy: .05, fbx: -.05, fby: .05, head: 0, eye: .1, twist: 0, stoop: 0 }, up: { rot: .75, y: .12, hy: .95, lean: 0, fx: .2, fy: 1.4, bx: .14, by: 1.32, bz: .02, ffx: .05, fbx: -.05, twist: 0, head: 0, eye: 1.1, brow: 1, stoop: 0 },
  win: { fx: .4, fy: 1.44, bx: .26, by: 1.4, bz: .02, lean: -.1, hy: 1.02, head: -.02, eye: .7, brow: 1.6, twist: -.15, stoop: .25 },
  s1w: { hx: -.32, hy: .34, lean: 1.34, head: -1.02, fx: .62, fy: .1, fz: -.12, bx: -.05, by: .1, bz: .16, ffx: -.62, ffy: .1, fbx: -1.02, fby: .1, twist: 0, eye: 1.2, jaw: .25, brow: 1, wrist: 0, stoop: 0 }, s1w2: { hx: -.32, hy: .3, lean: 1.42, head: -1.12, fx: .1, fy: .1, fz: -.16, bx: .56, by: .1, bz: .12, ffx: -1.02, ffy: .1, fbx: -.6, fby: .1, twist: 0, eye: 1.2, jaw: .25, brow: 1, wrist: 0, stoop: 0 },
  s1s: { hy: 1.12, lean: -.12, hx: .05, head: -.3, fx: .3, fy: 1.25, bx: -.18, by: 1.1, sq: 1.18, y: .1, ffx: .1, fbx: -.1, brow: 1.8, eye: 1.3, stoop: 0, fan: .3 }, s1b: { hy: 1, lean: 0, fx: .3, fy: 1.5, bx: .2, by: 1.36, bz: .02, head: .1, eye: .7, brow: 1.4, ffx: .12, fbx: -.12, stoop: .3 },
  s2w: { hy: .96, lean: -.12, fx: .85, fy: 2.2, bx: -.75, by: 2.2, twist: 0, fan: 1.2, head: -.2, jaw: .8, eye: 1.4, stoop: 0 }, s2s: { fx: .4, fy: 1.46, bx: .28, by: 1.42, head: .2, eye: .6, brow: 1, stoop: .4 }, s2b: { fx: .4, fy: 1.46, bx: .28, by: 1.42, head: -.3, eye: 1.4, brow: 1.6, stoop: .4 },
  s3w: { lean: -.1, head: -.3, fx: .42, fy: 1.75, bx: -.2, by: 1.0, jaw: 1, eye: .1, brow: 1.4, hy: .97 }, s3s: { rot: 1.5, y: .2, hy: .95, lean: 0, fx: .2, fy: 1.4, bx: .14, by: 1.32, bz: .02, ffx: .05, ffy: .05, fbx: -.05, fby: .05, eye: .1, twist: 0, stoop: 0 }, s3b: { hy: 1.02, lean: -.08, fx: .75, fy: 2.0, bx: -.5, by: 2.0, twist: 0, eye: 1.3, brow: 1.6, jaw: .6, stoop: 0, fan: .7 } });
