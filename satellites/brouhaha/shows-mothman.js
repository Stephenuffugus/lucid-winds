/* Mothman's three big ones. One: he shakes out his coat, and it is forty years of dust. They sneeze three times, and he says bless you each time.
   Two: he takes them up to see the lamp. It is a lovely lamp, and he forgets that he was holding somebody.
   Three: the lamps in the tent go out one after another until there is one, and it hangs over the other one's head. */
import * as THREE from './vendor/three.module.min.js';
import { SHOWS } from './shows.js';
import { toon, solid } from './rigs.js';
import { hangLamp } from './mothlamp.js';
const { sin, cos, PI, abs, max, min, floor } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, out = k => 1 - (1 - cl(k)) ** 3, soft = k => { k = cl(k); return k * k * (3 - 2 * k); }, hump = (t, a, b) => t <= a || t >= b ? 0 : sin((t - a) / (b - a) * PI);
const once = (S, k, make) => S.d[k] || (S.d[k] = make()), dice = n => { const q = sin(n * 127.1 + 31.7) * 43758.5453; return q - Math.floor(q); };
const DUST = [0xd9a46c, 0xf3d9ad, 0xb9694a, 0xe8bd86], RUST = 0xc8452c, CREAM = 0xf6dfba;
const struck = (v, foe, d, q, big) => { if (q < 0 || q > 16) return; const k = (1 - q / 16) ** 1.5; foe.tip -= d * .3 * big * k; foe.squeeze = 1 - .17 * big * k; foe.jolt = d * .1 * big * k + sin(q * 2.6) * .03 * k; };
/* the end of a wing, where the dust comes off */
const tipOf = (me, i, d, Y) => { const w = me.P && me.P.wing && me.P.wing[i]; if (!w || w.f === undefined) return V(Y + d * .5, 1, 0); return me.body.localToWorld(V(w.p[0] - sin(w.f) * .8, w.p[1] - cos(w.f) * .8, w.p[2])); };
/* many lumps in one call */
const lumps = (S, k, n, geo, cols) => once(S, k, () => { const m = new THREE.InstancedMesh(geo, toon(0xffffff), n), c = new THREE.Color(); for (let i = 0; i < n; i++) m.setColorAt(i, c.setHex(cols[i % cols.length])); m.frustumCulled = false; m.castShadow = true; S.g.add(m); m.o = new THREE.Object3D(); return m; });
const put = (m, i, p, s, a = 0, b = 0) => { m.o.position.copy(p); m.o.rotation.set(b, a, a * .7); m.o.scale.setScalar(max(.0001, s)); m.o.updateMatrix(); m.setMatrixAt(i, m.o.matrix); };
const lumpy = () => { const g = new THREE.SphereGeometry(1, 14, 10), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + .16 * sin(x * 4 + 1) * cos(y * 3.4) + .1 * sin(z * 5); P.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; };
const scale = () => { const g = new THREE.SphereGeometry(1, 8, 6).scale(.62, 1, .12); return g; };

SHOWS.mothman = {
  s1(v, S, { me, foe, t, m, H, d, X, Y, hits, R: to, short }) {
    const q = t - m.su, N = 22, D = lumps(S, 'dust', N * 3, lumpy(), DUST), C = lumps(S, 'scales', 30, scale(), [RUST, CREAM, 0x6d4a44]), f = foe.head.getWorldPosition(V()), face = short ? V(to, 1.1, .1) : V(f.x - d * .16, f.y - .02, f.z + .14);
    v.want = q < -8 ? { x: Y + d * .5, y: 1.65, ty: 1.55, span: 4.9, k: 9 } : { x: (X + Y) / 2 + d * .1, y: 1.65, ty: 1.55, span: max(5, abs(X - Y) + 3.2), k: 11 };
    /* each beat of the wings throws one armful: off the edge of the wing, a fat slow roll, and all of it into the face */
    hits.forEach((h, n) => { const a0 = h - 9; for (let i = 0; i < N; i++) { const e = n * N + i, r1 = dice(e + 1), r2 = dice(e + 40), r3 = dice(e + 90), u = (q - a0 - r1 * 4) / (8 + r1 * 2), from = S.d['f' + e] || (u > 0 ? (S.d['f' + e] = tipOf(me, i % 2, d, Y).add(V((r2 - .5) * .3, (r3 - .3) * .5, 0))) : V(0, -9, 0));
        const ang = r2 * 6.28, late = q - h - 3, w = late > 0 ? out(late / 14) : 0, p = from.clone().lerp(face, cl(u) ** .8); p.y += sin(cl(u) * PI) * (.12 + .3 * r3); p.x += cos(ang) * (.1 + .42 * w) * cl(u); p.y += sin(ang) * (.12 + .3 * w) * cl(u) + w * .12; p.z += (r3 - .35) * .5 * cl(u); p.y -= max(0, late - 10) ** 2 * .0012;
        const s = u <= 0 ? 0 : (.03 + .062 * r1 * r1 + .012 * r3) * (.5 + .75 * cl(u) + .4 * w) * (1 - soft((late - 6 - r1 * 6) / 10)); put(D, e, p, s, r1 * 6 + t * .05); }
      for (let i = 0; i < 10; i++) { const e = n * 10 + i, r1 = dice(e + 7), r2 = dice(e + 61), u = (q - a0 - r1 * 3) / (11 + 8 * r2), from = S.d['c' + e] || (u > 0 ? (S.d['c' + e] = tipOf(me, i % 2, d, Y)) : V(0, -9, 0)), p = from.clone().lerp(V(face.x + d * (r2 - .3) * 1.1, face.y + (r1 - .5) * .9, face.z + .3 * r2), out(u)); p.y -= max(0, u - .5) ** 2 * .5; p.x += sin(t * .3 + e) * .05; put(C, e, p, u <= 0 ? 0 : .062 * (1 - soft((u - 1.7) / .7)), t * .3 + e, t * .22 + e); }
      const s = q - h; if (!short) { /* in goes the breath, and out it comes, all over his coat */ foe.tip -= d * .16 * hump(s, 3, 11); foe.tip += d * (n === 2 ? .46 : .3) * hump(s, 10, 19); foe.squeeze *= 1 + .07 * hump(s, 3, 11) - .1 * hump(s, 10, 17); struck(v, foe, d, s, .45); S.at(H + h + 11, () => { const z = foe.head.getWorldPosition(V()); v.puff(z.x - d * .3, 4, .8, 0xfff3e2, z.y - .08); v.chip('spark', z.x - d * .3, z.y - .06, 0xf3d9ad, 6, -d); v.c.shake = .14 + n * .08; }); }
      S.at(H + h, () => { v.c.shake = .22; if (!short) foe.flash = .3; }); });
    D.instanceMatrix.needsUpdate = C.instanceMatrix.needsUpdate = true; },

  s2(v, S, { me, foe, t, m, H, d, X, Y, hits, R: to, short }) {
    const q = t - m.su, last = hits[1], mid = (X + Y) / 2, L = once(S, 'lamp', () => { const l = hangLamp(1.25, 5); S.g.add(l.g); return l; }), come = out((q + 24) / 20), go = soft((q - last - 8) / 16), up = soft((q - 3) / 17), fall = cl((q - last + 9) / 9) ** 2, home = soft((q - last + 3) / 14);
    v.want = q < -4 ? { x: mid + d * .1, y: 2.0, ty: 2.1, span: max(6, abs(X - Y) + 3.8), k: 8 } : q < last - 8 ? { x: mid + d * .1, y: 2.3, ty: 2.3, span: max(7.4, abs(X - Y) + 4.6), k: 8 } : { x: mid + d * .2, y: 2.05, ty: 2.05, span: max(7, abs(X - Y) + 4.4), k: 10 };
    L.g.position.set(mid + d * .06, 3.5 + (1 - come) * 2.6 + go * 3, .05); L.tick(t - (S.d.p ?? t) > 0 ? (t - S.d.p) / 60 : 0); S.d.p = t; L.on(1); if (short) return;
    me.fly = .5 * up * (1 - home); const held = me.fly + max(0, me.body.position.y) + .12; if (q > 2) foe.fly = q < last - 9 ? (S.d.h = held) : (S.d.h || 0) * (1 - fall);
    /* their legs go like somebody on a swing that is too high */
    if (q > 4 && q < last) { foe.tip += d * .1 * sin(t * .55) * up * (1 - fall); foe.tip += d * .32 * fall * (1 - cl((q - last + 1) / 2)); }
    struck(v, foe, d, q, .5); if (q >= last) { struck(v, foe, d, q - last, 1); foe.squeeze = q - last < 13 ? lerp(1.34, 1, out((q - last) / 13)) : 1; }
    S.at(H, () => { foe.flash = .35; v.c.shake = .25; v.puff(Y, 6, 1); }); [12, 27].forEach((n, i) => S.at(H + n, () => { L.hit(d * (i ? -.9 : 1.3)); v.chip('spark', mid, 3.45, 0xffd36a, 7); foe.flash = .2; v.c.shake = .16; }));
    S.at(H + last, () => { v.c.shake = .85; v.puff(X, 15, 2); v.ring(X, .06, 0, 0xffc46a, .5, 2, .4, 0, 0, 1); foe.flash = .5; v.chip('spark', X, .5, 0xffb347, 12); }); },

  s3(v, S, { me, foe, f, t, m, d, X, Y, hits }) {
    const [h1, h2, h3] = hits, top = 3.15, rows = once(S, 'rows', () => [-2.1, -1, 1, 2.1].map((x, i) => { const l = hangLamp(1, 5, [0xb5532f, 0x2f7f78, 0xd99a34, 0x7a4a7c][i]); l.x = x; l.off = [30, 46, 54, 38][i]; S.g.add(l.g); return l; })), L = once(S, 'lamp', () => { const l = hangLamp(1.3, 5, 0xc8452c); S.g.add(l.g); return l; }), dt = cl((t - (S.d.p ?? t)) / 60, 0, .04); S.d.p = t;
    const black = t >= h3 + 10 && t < 173 ? 1 : 0, back = soft((t - 172) / 10), lit = rows.reduce((n, l) => n + (t < l.off ? 1 : 0), 0) / 4, k = black ? .03 : back > 0 ? back : .16 + .84 * lit;
    /* the light in the tent is theirs, so it goes with them. What is left comes down from the last one */
    if (t < m.len - 9) { const b = S.d.b || (S.d.b = [v.sun.intensity, v.sky.intensity, v.back.intensity, v.sun.position.clone()]), one = back > 0 ? 0 : 1 - lit; v.sun.intensity = black ? .05 : lerp(b[0] * lerp(1, .78, one), b[0], back); v.sun.position.copy(b[3]).lerp(V(X - d * .6, 6.4, 2.6), one * .85); v.sky.intensity = b[1] * lerp(k, 1, back) * (black ? 1.6 : 1); v.back.intensity = b[2] * lerp(k, 1, back); for (const q of v.paint) { if (!S.d.paint) S.d.paint = v.paint.map(z => z.m.color.clone()); } v.paint.forEach((z, i) => z.m.color.copy(S.d.paint[i]).multiplyScalar(max(.1, lerp(k, 1, back)))); }
    rows.forEach((l, i) => { l.g.position.set(X + l.x * 1.25, top + .45 + .16 * (i % 2), -1.1); const on = t < l.off || t > 172 + i * 3; l.on(on ? 1 : 0); S.at(l.off, () => { l.hit(.5 * (i % 2 ? 1 : -1)); }); l.tick(dt); });
    /* he is not after anybody. The lamp is there, they are in front of it, and he has never once looked where he was going */
    const a1 = soft((t - h1 + 12) / 11), b1 = soft((t - h1 - 7) / 20), a2 = soft((t - h2 + 11) / 10), b2 = soft((t - h2 - 7) / 20), a3 = soft((t - h3 + 16) / 12), near = X - d * .98, far = Y, at = t < h1 + 7 ? lerp(far, near, a1) : t < h2 - 11 ? lerp(near, near - d * .9, b1) : t < h2 + 7 ? lerp(near - d * .9, near, a2) : t < h3 - 16 ? lerp(near, near - d * .8, b2) : t < h3 + 14 ? lerp(near - d * .8, X - d * .7, a3) : lerp(X - d * .7, X - d * 1.5, soft((t - h3 - 14) / 20));
    f.vx = at; me.fly = .34 * hump(t, h1 - 12, h1 + 2) + .5 * soft((t - h1 - 8) / 14) * (1 - soft((t - h2 + 10) / 9)) + .5 * soft((t - h2 - 8) / 12) * (1 - soft((t - h3 + 16) / 6)) + 1.05 * soft((t - h3 + 16) / 9) * (1 - cl((t - h3 + 4) / 4) ** 2);
    /* the lamp: it swings, it swings, and then it comes down with him on it */
    const drop = cl((t - h3 + 4) / 4) ** 2, hd = foe.head.getWorldPosition(V()); L.tick(dt); L.g.position.set(X, top, .05); L.on(t < h3 ? 1 : t < h3 + 10 ? (floor(t / 2) % 2 ? .9 : .3) : 0); L.line.visible = t < h3 - 4 || t < h3; const hat = t >= h3; if (hat) { L.sw.rotation.z = 0; L.line.visible = false; L.g.position.copy(hd); L.g.position.y += .1; L.g.rotation.z = foe.tip * .8 - d * .16; } else L.g.position.y = lerp(top, hd.y + .35, drop);
    [h1, h2].forEach((h, i) => { struck(v, foe, d, t - h, .8); S.at(h, () => { L.hit(d * (i ? 1.9 : 1.4)); v.c.shake = .5; foe.flash = .45; v.chip('spark', X - d * .3, 1.5, 0xffb347, 10); v.puff(X, 6, 1.2); }); });
    if (t >= h3) { struck(v, foe, d, t - h3, 1.1); foe.squeeze = t - h3 < 15 ? lerp(1.42, 1, out((t - h3) / 15)) : 1; foe.tip += d * .07 * sin(t * .22) * soft((t - h3 - 8) / 8); } S.at(h3, () => { v.c.shake = 1; v.puff(X, 16, 2.1); v.chip('spark', X, 1.9, 0xffd36a, 16); v.chip('cone', X, 1.9, 0xfff0d2, 8); });
    /* black. Two red lamps are still on, and they are his. They blink */
    const E = once(S, 'eyes', () => [0, 1].map(() => { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.SphereGeometry(.135, 20, 14).scale(1, 1, .5), new THREE.MeshBasicMaterial({ color: 0xff2a12 })), b = new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 10).scale(1, 1, .4), new THREE.MeshBasicMaterial({ color: 0xffc24a })); b.position.set(.03, .03, .07); g.add(a, b); S.g.add(g); return g; })), blink = (t > 161 && t < 163.5) ? .08 : 1;
    E.forEach((g, i) => { g.visible = !!black && t > h3 + 11; const p = me.head.getWorldPosition(V()); p.x += d * (i ? .24 : -.06); p.z += .42; g.position.copy(p); g.scale.set(1, blink, 1); });
    v.want = t < 26 ? { x: Y + d * .45, y: 1.75, ty: 1.6, span: 5.2, k: 8 } : t < h1 - 12 ? { x: (X + Y) / 2 + d * .3, y: 2.2, ty: 2.15, span: max(7.6, abs(X - Y) + 4.6), k: 6 } : t < h3 - 16 ? { x: X - d * .5, y: 2, ty: 1.85, span: 6.8, k: 7 } : t < 172 ? { x: X - d * .35, y: 1.8, ty: 1.7, span: 5.8, k: 8 } : { x: X - d * .7, y: 1.7, ty: 1.5, span: 5.6, k: 7 }; },

  c(v, S, { me, foe, t, m, H, d, X }) { const q = t - H, L = once(S, 'lamp', () => { const l = hangLamp(1.15, 5); S.g.add(l.g); return l; }), in1 = out((t - 4) / 12), p = me.head.getWorldPosition(V()); S.d.top = q < 0 ? p : S.d.top || p; L.g.position.set(lerp(X, S.d.top.x, .5), max(3.1, S.d.top.y + .45) + (1 - in1) * 2.4 + 3 * soft((q - 8) / 14), .05); L.tick(cl((t - (S.d.p ?? t)) / 60, 0, .04)); S.d.p = t; L.on(1); struck(v, foe, d, q, 1);
    S.at(14, () => L.hit(.7)); S.at(H, () => { L.hit(-1.6); v.c.shake = .5; foe.flash = .5; v.puff(X, 8, 1.4, 0xd9a46c); }); } };
