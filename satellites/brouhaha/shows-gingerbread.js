/* The Gingerbread Man's three big ones. One: his own buttons, thrown, and they stick. Two: the rolling pin that made him, and he is on top of it this time.
   Three: there were forty of them on that tray, and somebody has just left the oven door open. */
import * as THREE from './vendor/three.module.min.js';
import { SHOWS } from './shows.js';
import { toon, solid } from './rigs.js';
const { sin, cos, PI, abs, max, min } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, out = k => 1 - (1 - cl(k)) ** 3, soft = k => { k = cl(k); return k * k * (3 - 2 * k); };
const once = (S, k, make) => S.d[k] || (S.d[k] = make()), PINK = 0xff4f9a, ROSE = 0xff9cc6, WOOD = 0xc98a4b, PALE = 0xe2ad6c, GINGER = 0xe2913c, CRUMB = 0xf6cf8c, FLOUR = 0xfff6e6;
const put = (g, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; };
const hand = (me, d) => me.hand && me.hand.getWorldPosition ? me.hand.getWorldPosition(V()) : V(me.f.vx + d * .5, 1.1, .1);
const chest = foe => foe.P && foe.P.C && foe.P.C.length ? foe.body.localToWorld(V(...foe.P.C)) : foe.head.getWorldPosition(V()).add(V(0, -.6, 0));
const struck = (v, foe, d, q, big) => { if (q < 0 || q > 16) return; const k = (1 - q / 16) ** 1.5; foe.tip -= d * .3 * big * k; foe.squeeze = 1 - .18 * big * k; foe.jolt = d * .1 * big * k + sin(q * 2.6) * .03 * k; };

/* a button: a fat disc of icing with a dished face and two holes, the same one he wears */
const button = (S, i) => once(S, 'b' + i, () => { const g = new THREE.Group(), q = [[0, -.045], [.13, -.045], [.155, -.02], [.155, .025], [.13, .05], [.1, .05], [.085, .028], [0, .024]].map(p => new THREE.Vector2(...p)); put(g, solid(new THREE.LatheGeometry(q, 30).rotateX(PI / 2), toon(PINK), .014)); for (const s of [-1, 1]) put(g, solid(new THREE.CylinderGeometry(.021, .021, .03, 12).rotateX(PI / 2), toon(0x7a1244), 0), s * .038, 0, .016); g.visible = false; S.g.add(g); return g; });
/* the pin: turned wood, two handles, and flour where it has been working */
export const pin = S => once(S, 'pin', () => { const g = new THREE.Group(), r = g.r = new THREE.Group(), lathe = (p, c, o) => solid(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 30).rotateX(PI / 2), toon(c), o); r.add(lathe([[0, -.72], [.17, -.72], [.205, -.69], [.21, -.4], [.21, .4], [.205, .69], [.17, .72], [0, .72]], WOOD, .018));
  for (const s of [-1, 1]) { const h = lathe([[.045, 0], [.05, .05], [.075, .13], [.08, .2], [.06, .28], [0, .3]], 0x9a5a2c, .014); h.position.z = s * .72; if (s < 0) h.rotation.y = PI; r.add(h); } for (let i = 0; i < 9; i++) { const a = i * 2.4, m = solid(new THREE.BoxGeometry(.006, .03 + .02 * (i % 3), .2 + .1 * (i % 4)), toon(i % 2 ? PALE : FLOUR), 0); m.position.set(cos(a) * .209, sin(a) * .209, -.5 + i * .125); m.rotation.z = a; r.add(m); } g.add(r); S.g.add(g); return g; });

/* one of the forty, as a cutter leaves him. Body, icing and currants are three meshes, each drawn forty times at once */
const join = list => { const n = list.map(g => g.index ? g.toNonIndexed() : g), P = [], N = []; for (const g of n) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return o; };
const fat = (pts, r) => { const g = []; for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = new THREE.CapsuleGeometry(r, l, 4, 10); c.rotateZ(-Math.atan2(b[0] - a[0], b[1] - a[1])); c.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); c.scale(1, 1, .055 / r); g.push(c); } return g; };
const dough = (e = 0) => join([new THREE.SphereGeometry(.15 + e, 18, 12).scale(1, .95, (.06 + e) / (.15 + e)).translate(0, .47, 0), ...fat([[0, .3], [0, .2]], .115 + e), ...fat([[-.05, .29], [-.23, .33]], .055 + e), ...fat([[.05, .29], [.23, .33]], .055 + e), ...fat([[-.05, .16], [-.1, .05]], .06 + e), ...fat([[.05, .16], [.1, .05]], .06 + e)]);
const batch = S => once(S, 'batch', () => { const disc = (x, y, r, z = .06) => new THREE.SphereGeometry(r, 10, 8).scale(1, 1, .5).translate(x, y, z), mk = (g, m) => { const q = new THREE.InstancedMesh(g, m, 40); q.frustumCulled = false; q.castShadow = true; S.g.add(q); return q; };
  const rim = mk(dough(.016), new THREE.MeshBasicMaterial({ color: 0x4a2312, side: THREE.BackSide })); rim.castShadow = false; return [rim, mk(dough(), toon(GINGER)), mk(join([disc(0, .28, .026), disc(0, .2, .026), new THREE.TorusGeometry(.1, .022, 6, 14, PI).translate(0, .49, .035), ...[-1, 1].map(s => new THREE.TorusGeometry(.03, .012, 6, 10, PI).rotateZ(PI).translate(s * .0, .435, .055)).slice(0, 1)]), toon(PINK)), mk(join([disc(-.05, .49, .022), disc(.05, .49, .022)]), toon(0x24100f))]; });
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();

SHOWS.gingerbread = {
  s1(v, S, { me, foe, t, m, H, d, X, Y, hits, R: to, short }) {
    const q = t - m.su; v.want = q < -8 ? { x: Y + d * .5, y: 1.4, ty: 1.25, span: 4.3, k: 9 } : { x: (X + Y) / 2 + d * .15, y: 1.6, ty: 1.45, span: max(4.9, abs(X - Y) + 3), k: 11 };
    /* each one leaves his mitt, turns over on the way, and goes on flat: one, two, three, like a shirt front */
    hits.forEach((n, i) => { const B = button(S, i), u = (q - n + 6) / 6, c = chest(foe), end = short ? V(to, .1, .25 + i * .1) : V(c.x - d * .16, c.y + .2 - i * .2, c.z + .44), from = S.d['f' + i]; if (q < n - 8) { B.visible = false; return; }
      if (u < 0) { const h = hand(me, d); B.visible = true; B.position.copy(h).add(V(d * .05, .06, .12)); B.scale.setScalar(out((q - n + 8) / 2)); B.rotation.set(0, 0, 0); return; } if (!from) { S.d['f' + i] = hand(me, d).add(V(d * .1, .06, .12)); return; }
      const gone = soft((q - n - 30 - i * 4) / 14), k = cl(u), hit = u >= 1; B.visible = gone < .98; B.position.copy(from).lerp(end, k); B.position.y += sin(k * PI) * .14 - gone * .7; if (!hit) B.rotation.set(t * 1.3, -d * .5, t * .7); else B.rotation.set(-.1, -d * .35, .3 * (i - 1) + gone * .8); const pop = hit ? 1 + .55 * (1 - out((q - n) / 7)) : 1; B.scale.set(pop * 1.15, pop * 1.15, hit ? .8 : 1.15); B.scale.multiplyScalar(1 - gone);
      if (!short) struck(v, foe, d, q - n, .55); S.at(H + n, () => { if (short) return v.puff(to, 3, .5); v.c.shake = .18; foe.flash = .35; v.chip('spark', end.x, end.y, i === 1 ? ROSE : PINK, 7, -d); v.ring(end.x, end.y, end.z, PINK, .1, .55, .25); }); }); },

  s2(v, S, { me, foe, t, m, H, d, X, Y, hits, short }) {
    const q = t - m.su, P = pin(S), come = soft((t - 3) / 11), on = soft((t - 12) / 5) * (1 - soft((q - 1) / 5)), past = max(0, q + 1), R = .21, under = lerp(Y - d * 3, Y + d * .05, come), x = q < -1 ? under : lerp(Y + d * .1, X, cl((q + 1) / 3)) + d * max(0, past - 3) * .11;
    v.want = q < -12 ? { x: Y + d * .3, y: 1.6, ty: 1.3, span: 5, k: 9 } : { x: (X + Y) / 2 + d * .25, y: 1.7, ty: 1.3, span: max(5.1, abs(X - Y) + 3.1), k: 10 };
    const over = !short && past > 0 ? sin(cl((past - 1) / 11) * PI) : 0; P.position.set(x, R + .14 * over, .08); P.r.rotation.z = -x / R; P.rotation.y = .12 * d * sin(t * .3) * (q < 0 ? 1 : .3); P.scale.setScalar(max(.01, out(t / 6) * (1 - soft((q - 30) / 8)))); P.visible = q < 38;
    /* he is up on it with his feet going the other way. Then it goes on without him */
    me.fly = R * 2 * on + .16 * sin(cl((t - 9) / 8) * PI);
    if (!short && q >= 0) { const flat = soft(q / 3) * (1 - soft((q - 17) / 4)), spring = q > 17 ? 1 - .28 * sin((q - 17) * .62) * Math.exp(-(q - 17) * .13) : 1; const low = flat > .01 && q < 21; foe.shrink = low ? lerp(1, .5, flat) : 2 - spring; foe.squeeze = (low ? lerp(1, 1.5, flat) : spring) / foe.shrink; foe.jolt = q < 14 ? sin(q * 2.2) * .035 : 0; }
    if (t > 5 && q < 24 && t % 4 < 1) v.puff(x - d * .2, 1, .5, FLOUR, .1);
    S.at(H, () => { if (short) return; v.c.shake = .5; foe.flash = .4; v.chip('spark', X - d * .2, .5, CRUMB, 10, d); v.puff(X, 8, 1.2, FLOUR, .3); }); S.at(H + hits[1], () => { if (short) return; v.c.shake = .7; foe.flash = .35; v.ring(X, .06, 0, ROSE, .4, 1.9, .35, 0, 0, 1); v.puff(X, 10, 1.5, FLOUR, .2); }); },

  s3(v, S, { me, foe, t, m, H, d, X, Y, hits }) {
    const [h1, h2, h3] = hits, B = batch(S); v.want = t < 34 ? { x: Y + d * .5, y: 1.5, ty: 1.35, span: 4.5, k: 8 } : t > h3 + 10 ? { x: (X + Y) / 2 + d * .2, y: 1.6, ty: 1.3, span: max(5.4, abs(X - Y) + 3), k: 7 } : { x: (X + Y) / 2 + d * .25, y: 1.95, ty: 1.35, span: max(6.6, abs(X - Y) + 4), k: 8 };
    /* thirteen, thirteen and fourteen. Nobody runs in step, and the last one is late and very small */
    for (let i = 0; i < 40; i++) { const w = i < 13 ? 0 : i < 26 ? 1 : 2, n = i - [0, 13, 26][w], r = ((i * 7919) % 97) / 97, r2 = ((i * 5441) % 89) / 89, late = i === 39 ? 20 : 0, sp = .105 + .012 * r, q = t - hits[w] - late + 2 - n * .62 * (.7 + r * .6), x = X + d * q * sp, z = i === 39 ? .75 : -.75 + 1.65 * ((n * 5) % 13) / 12, near = cl(1 - abs(x - X) / .7), ph = t * .62 + r * 9, hop = abs(sin(ph)) * .11 + near * .2 * (1 - abs(z) * .5), on = abs(x - X) < 6.6 ? 1 : 0, k = on * (i === 39 ? .78 : 1.12 + .2 * r2) * (1 + .1 * sin(ph * 2));
      E.set(.05, d * .42 + .15 * sin(ph), -d * .17 + sin(ph) * .23); Q.setFromEuler(E); M.compose(V(x, hop + .02, z), Q, V(max(.0001, k), max(.0001, on * k * (1 + .08 * cos(ph * 2))), max(.0001, k))); for (const b of B) b.setMatrixAt(i, M); }
    for (const b of B) b.instanceMatrix.needsUpdate = true;
    /* the first lot trip him, the second lot carry him, and the third lot put him down */
    const up = soft((t - h1) / 9), down = soft((t - h3 + 3) / 6) ** 2, bob = sin(t * .5) * .05, h = .58 * up * (1 - down); foe.fly = h + bob * up * (1 - down) + .5 * sin(cl((t - h2) / 20) * PI); foe.tip += d * (.16 * sin(t * .31)) * up * (1 - down) - d * .5 * sin(cl((t - h2) / 22) * PI); foe.jolt = sin(t * 1.2) * .03 * up * (1 - down);
    struck(v, foe, d, t - h1, .7); struck(v, foe, d, t - h2, .8); if (t >= h3) { struck(v, foe, d, t - h3, 1); foe.squeeze = t - h3 < 14 ? lerp(1.45, 1, out((t - h3) / 14)) : 1; }
    if (t > h1 - 24 && t < h3 + 30 && t % 5 < 1) v.puff(X - d * 1.6 + d * ((t * .37) % 3), 2, .7, FLOUR, .1);
    S.at(34, () => { v.puff(Y - d * .9, 8, 1.3, FLOUR, .5); v.c.shake = .15; }); S.at(h1, () => { v.c.shake = .4; foe.flash = .4; v.chip('spark', X - d * .2, .5, CRUMB, 10, d); }); S.at(h2, () => { v.c.shake = .5; foe.flash = .4; v.chip('spark', X, .9, ROSE, 12); v.ring(X, .7, .2, PINK, .2, 1.2, .3); }); S.at(h3, () => { v.c.shake = .9; foe.flash = .5; v.puff(X, 15, 2, FLOUR); v.ring(X, .06, 0, ROSE, .5, 2.2, .4, 0, 0, 1); v.chip('spark', X, .5, CRUMB, 14); }); } };
