/* The Minotaur's three big ones. One: he stamps, and everything he has been holding in comes out of his nose at once.
   Two: a shelf of very good china. He is being careful. You can see him being careful. Three: somebody has put the maze back. He goes through it the only way he knows. */
import * as THREE from './vendor/three.module.min.js';
import { SHOWS } from './shows.js';
import { toon, solid, ball } from './rigs.js';
const { sin, cos, PI, abs, max, min } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, out = k => 1 - (1 - cl(k)) ** 3, soft = k => { k = cl(k); return k * k * (3 - 2 * k); };
const once = (S, k, make) => S.d[k] || (S.d[k] = make()), put = (g, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; }, CREAM = 0xfbf1dc, BLUE = 0x2f6fc4, STEAM = 0xfff6ec, WOOD = 0x8a5632, WOODL = 0xb77a48, STONE = 0xf0dcb4, TERRA = 0xc2603a, RED = 0xe0263c;
const nose = (me, d, s) => me.head.localToWorld(V(.46, -.07, .09 * s));
const chest = foe => foe.P && foe.P.C && foe.P.C.length ? foe.body.localToWorld(V(...foe.P.C)) : foe.head.getWorldPosition(V()).add(V(0, -.6, 0));
/* where the front of them is at that height */
const front = (foe, d, y, X) => { let b = null, c = 99; try { for (const m of foe.marks()) { const k = abs(m[1] - y) - m[2]; if (k < c) { c = k; b = m; } } } catch (_) {} return b ? b[0] - d * b[2] * .8 : X - d * .35; };
const struck = (v, foe, d, q, big) => { if (q < 0 || q > 16) return; const k = (1 - q / 16) ** 1.5; foe.tip -= d * .3 * big * k; foe.squeeze = 1 - .18 * big * k; foe.jolt = d * .1 * big * k + sin(q * 2.6) * .03 * k; };

/* ---- blue and white, and older than anybody in the tent */
const lathe = (p, c) => solid(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 22), toon(c, { side: THREE.DoubleSide }), .012), hoop = (r, t, c) => solid(new THREE.TorusGeometry(r, t, 7, 22), toon(c), 0);
const plate = () => { const g = new THREE.Group(), q = new THREE.Group(); q.add(lathe([[.01, 0], [.12, .0], [.2, .035], [.26, .05], [.255, .065], [.19, .05], [.11, .018], [.01, .018]], CREAM)); put(q, hoop(.222, .013, BLUE).rotateX(PI / 2), 0, .057); put(q, hoop(.07, .012, BLUE).rotateX(PI / 2), 0, .024); q.rotation.x = PI / 2; g.add(q); return g; };
const cup = () => { const g = new THREE.Group(); g.add(lathe([[.01, -.1], [.07, -.1], [.08, -.08], [.13, .0], [.15, .11], [.135, .11], [.11, .0], [.01, -.06]], CREAM)); put(g, hoop(.147, .013, BLUE).rotateX(PI / 2), 0, .07); put(g, hoop(.06, .018, CREAM), .17, .02); return g; };
const pot = () => { const g = new THREE.Group(), b = ball(.19, toon(CREAM), 0, 0, 0, .014); b.scale.y = .9; g.add(b); put(g, hoop(.19, .016, BLUE).rotateX(PI / 2), 0, -.01); const s = put(g, solid(new THREE.CylinderGeometry(.026, .05, .24, 12), toon(CREAM), .01), -.23, .05); s.rotation.z = .8; put(g, hoop(.09, .02, BLUE), .22, .01); put(g, lathe([[.09, 0], [.07, .035], [.01, .05]], BLUE), 0, .155); g.add(ball(.032, toon(BLUE), 0, .225, 0, .006)); return g; };
const vase = () => { const g = new THREE.Group(); g.add(lathe([[.01, -.26], [.09, -.26], [.1, -.22], [.18, -.06], [.17, .06], [.07, .17], [.06, .22], [.11, .27], [.095, .27], [.045, .22]], CREAM)); for (const [r, y] of [[.184, -.03], [.125, -.18], [.066, .19]]) put(g, hoop(r, .014, BLUE).rotateX(PI / 2), 0, y); return g; };
const KINDS = [plate, cup, pot, vase], PLACE = [[-.34, 1.36], [.36, 1.28], [-.3, .74], [.3, .78]];
/* the dresser it all lives on. Three boards, two sides and a curly top */
const shelf = S => once(S, 'shelf', () => { const g = new THREE.Group(), w = toon(WOOD), l = toon(WOODL), bx = (x, y, z, m) => solid(new THREE.BoxGeometry(x, y, z), m, .018); for (const s of [-1, 1]) put(g, bx(.1, 2.1, .42, w), s * .68, 1.05); for (const y of [.12, .48, 1.06, 1.62]) put(g, bx(1.32, .08, .44, l), 0, y); put(g, bx(1.32, 2.0, .05, toon(0x5f3a26)), 0, 1.06, -.2); put(g, bx(1.56, .1, .52, w), 0, 2.12); for (const x of [-.4, 0, .4]) { const c = ball(x ? .13 : .2, w, x, 2.16, 0, .014); c.scale.z = .5; g.add(c); }
  g.own = []; for (const [k, x, y] of [[0, .05, .76], [0, .02, 1.34], [1, .5, 1.77], [3, 0, 1.93], [1, -.5, 1.77], [2, .0, .27], [0, -.45, .38], [1, .42, .26]]) { const q = KINDS[k](); q.scale.setScalar(k === 0 ? .85 : .9); put(g, q, x, y, .06); g.own.push(q); } S.g.add(g); return g; });
/* ---- one wall of it: blocks laid by somebody who wanted nobody to leave */
const BR = new THREE.BoxGeometry(.3, .44, .52, 2, 2, 2); { const A = BR.attributes.position; for (let i = 0; i < A.count; i++) { const x = A.getX(i) / .15, y = A.getY(i) / .22, z = A.getZ(i) / .26, e = (abs(x) > .9) + (abs(y) > .9) + (abs(z) > .9), k = e > 2 ? .88 : e > 1 ? .955 : 1; A.setXYZ(i, x * .15 * (e > 1 ? k : 1.03), y * .22 * k, z * .26 * k); } BR.computeVertexNormals(); }
const wall = (S, k) => once(S, 'wall' + k, () => { const g = new THREE.Group(); g.b = []; for (let r = 0; r < 5; r++) for (let c = -1; c < 2; c++) { const m = solid(BR, toon(r === 3 ? TERRA : (r + c + k & 1) ? STONE : 0xe3c894), .012); m.home = V(0, .225 + r * .45, c * .53 + (r & 1 ? .07 : -.07)); m.position.copy(m.home); m.traverse(n => { n.receiveShadow = false; }); g.add(m); g.b.push(m); } S.g.add(g); return g; });

SHOWS.minotaur = {
  s1(v, S, { f, me, foe, t, m, H, d, X, Y, R: to, short }) {
    /* he goes back on his hoof to do it, so that there is somewhere for it all to come out */
    const q = t - m.su; if (q > -24) f.vx = f.x - d * max(0, min(.62, 1.85 - abs(foe.f ? foe.f.x - f.x : X - f.x))) * soft((q + 24) / 14) * (1 - soft((q - 16) / 12)); const end = short ? V(to, 1.1, 0) : chest(foe), fx = short ? to : front(foe, d, end.y, X); v.want = q < -6 ? { x: Y + d * .5, y: 1.5, ty: 1.4, span: 4.4, k: 9 } : { x: (X + Y) / 2 + d * .1, y: 1.6, ty: 1.45, span: max(4.9, abs(X - Y) + 3.1), k: 11 };
    /* it starts to leak before he is ready: two small ones, one from each side */
    for (const [n, s] of [[-19, 1], [-13, -1], [-9, 1]]) S.at(H + n, () => { const p = nose(me, d, s); v.chip('spark', p.x + d * .06, p.y, STEAM, 2, d); });
    S.at(H - 5, () => { v.puff(Y + d * .62, 10, 1.3); v.c.shake = .3; });
    /* and then both barrels: a string of fat clay clouds from each nostril, small where they leave him and big where they land */
    const J = once(S, 'jet', () => [1, -1].flatMap(s => [...Array(9)].map((_, i) => { const g = new THREE.Group(); g.s = s; g.i = i; for (const [x, y, z, r] of [[0, 0, 0, .17], [.12, .05, .04, .13], [-.11, .04, .02, .135]]) g.add(ball(r, toon(i % 3 === 1 ? 0xffe6d6 : STEAM), x, y, z, 0)); S.g.add(g); return g; })));
    for (const g of J) { const u = (q + 7 - g.i * 1.25) / 7.5, on = q > -7 && u > 0 && u < 1.16; g.visible = on; if (!on) continue; const a = nose(me, d, g.s), k = cl(u), b = V(fx - d * .12, end.y - .06 + g.s * (.13 + .03 * (g.i * 5 % 9)), .1 + .05 * (g.i * 4 % 9 - 4)); g.position.copy(a).lerp(b, k); g.position.y += .1 * sin(k * PI) * g.s ; g.position.x -= d * max(0, u - 1) * .5; g.scale.setScalar(lerp(.34, .62 + .05 * (g.i * 7 % 9), k) * (u > 1 ? 1 - ((u - 1) / .16) ** 2 : 1)); g.rotation.z = g.i * 1.3 + t * .12 * g.s; }
    if (!short) struck(v, foe, d, q, 1.1); S.at(H, () => { v.c.shake = .55; v.puff(fx, 9, 1.4, STEAM, end.y); if (!short) { foe.flash = .5; v.chip('spark', fx, end.y, STEAM, 9, d); } }); S.at(H + 7, () => v.puff(short ? to : X, 9, 1.3));
    /* what is left over goes straight up */
    for (const [n, s] of [[17, 1], [22, -1]]) S.at(H + n, () => { const p = nose(me, d, s); v.chip('spark', p.x + d * .05, p.y + .05, STEAM, 2); }); },

  s2(v, S, { me, foe, t, m, H, d, X, Y, hits, R: to, short }) {
    const q = t - m.su, last = hits[4], x = short ? to : X, mid = Y + (x - Y) * .5, G = shelf(S), c = short ? V(x, 1.1, 0) : chest(foe), come = soft((t - 1) / 17); v.want = { x: (x + Y) / 2, y: 1.75, ty: 1.55, span: max(5.4, abs(x - Y) + 3.3), k: 9 };
    /* it is wheeled in behind them, and everybody can see where this is going. Last of all the whole dresser comes over, slowly, and then not slowly */
    const fall = cl((q - last + 13) / 13) ** 2.4, rest = q - last, gone = rest > 9; G.visible = !gone; const wob = q > 0 && fall <= 0 ? sin(q * 1.1) * .025 * (1 - ((q % 10) / 10)) : 0; G.position.set(mid + d * fall * .62, -2.7 * (1 - come) * 0 + (1 - come) * 3.4, lerp(-.78, -.1, soft(fall * 1.4))); G.rotation.z = -d * (fall * 1.02 + wob) + (fall > 0 ? 0 : 0); S.at(18, () => { v.puff(mid, 9, 1.3); v.c.shake = .25; });
    PLACE.forEach(([px, py], i) => { const P = once(S, 'p' + i, () => { const g = KINDS[i](); S.g.add(g); return g; }), n = hits[i], k = (q - n + 9) / 9, a = V(mid + px, py + G.position.y, -.66), ty = [c.y + .32, c.y, c.y + .1, c.y + .36][i], bx = short ? x : front(foe, d, ty, X), b = V(bx, ty, .2); P.visible = k < 1 && !gone; if (!P.visible) return; if (k <= 0) { P.position.copy(a); P.rotation.set(0, 0, k > -.7 ? sin(k * 20) * .16 : 0); return; } P.position.copy(a).lerp(b, k); P.position.y += sin(k * PI) * .34; P.position.z += sin(k * PI) * .5; P.rotation.set(i ? k * 2 : .25, i ? k * 3 : d * .5 * k, -d * k * 7); P.scale.setScalar(1 + .25 * sin(k * PI)); });
    hits.forEach((n, i) => { if (!short) struck(v, foe, d, q - n, i < 4 ? .55 : 1.2); S.at(H + n, () => { const y = i < 4 ? [c.y + .32, c.y, c.y + .1, c.y + .36][i] : 1.2, bx = short ? x : front(foe, d, y, X); v.chip('cone', bx, y, CREAM, i < 4 ? 8 : 18, -d); v.chip('cone', bx, y, BLUE, i < 4 ? 4 : 9, -d); v.c.shake = i < 4 ? .22 : .9; if (!short) foe.flash = i < 4 ? .3 : .55; if (i === 4) { v.puff(x, 18, 2.1); v.chip('spark', x, .9, WOODL, 12); } }); });
    if (rest > 0) { G.position.y -= rest * .03; G.scale.setScalar(max(.01, 1 - (rest / 9) ** 2)); } else G.scale.setScalar(1);
    /* one cup, still going round, a good while after */
    const L = once(S, 'cup', () => { const g = cup(); S.g.add(g); return g; }), r = (rest - 4) / 24; L.visible = r > 0 && r < 1.2; if (L.visible) { L.position.set(mid + d * .1, .11 + abs(sin(r * 9)) * .1 * max(0, 1 - r), .6); L.rotation.set(0, r * 14, .5 * max(0, 1 - r) * sin(r * 20)); } },

  s3(v, S, { f, me, foe, t, m, d, X, Y, hits }) {
    const [h1, h2, h3] = hits, at = [3.55, 2.4, 1.25].map(k => X - d * k), from = X - d * 4.7, near = X - d * .98;
    v.want = t < 36 ? { x: from + d * .4, y: 1.55, ty: 1.45, span: 4.6, k: 7 } : { x: (from + X) / 2 + d * .1, y: 2.05, ty: 1.55, span: 7.4, k: 8 };
    /* three walls, and each one shuts behind the last */
    at.forEach((x, k) => { const W = wall(S, k), T0 = 38 + k * 9, h = hits[k], drop = cl((t - T0) / 9) ** 2, q = t - h + (k < 2 ? 3 : 2); W.visible = t > T0; W.rotation.y = -d * .42; W.position.set(x, (1 - drop) * 5, -.1); S.at(T0 + 9, () => { v.puff(x, 9, 1.4); v.c.shake = .35; });
      W.b.forEach((b, i) => { if (q < 0) { const bulge = k === 0 || t > hits[k - 1] ? soft((q + 14) / 12) * .0 : 0; b.position.copy(b.home); b.position.x += bulge; b.rotation.set(0, 0, 0); b.scale.setScalar(1); return; } const r = i / 3 | 0, s = (i * 7 % 5 - 2) / 2, vx = d * (.13 + .035 * (i * 3 % 4)) * (r > 0 && r < 4 ? 1.2 : .6), vy = .05 + .024 * r + .01 * s, y = b.home.y + vy * q - .0066 * q * q; b.position.set(b.home.x + vx * min(q, 13) * .8, max(.14, y), b.home.z * (1 + q * .03) + .03 * s * min(q, 16)); const roll = y > .14 ? q : 14; b.rotation.set(roll * .11 * s, roll * .07, -d * roll * .13); b.scale.setScalar(1 - soft((q - 26) / 12)); });
      S.at(h - (k < 2 ? 3 : 2), () => { v.c.shake = .6; v.puff(x, 14, 1.9, 0xf3e2c2, 1.1); v.chip('spark', x, 1.4, TERRA, 9, d); v.chip('spark', x, 1, STONE, 9, d); }); });
    /* he only moves when he is going through something */
    const go = (a, b, t0, n) => lerp(a, b, soft((t - t0) / n)), here = t < h1 - 8 ? from : t < h2 - 8 ? go(from, at[0] + d * .12, h1 - 8, 12) : t < h3 - 8 ? go(at[0] + d * .12, at[1] + d * .12, h2 - 8, 12) : go(at[1] + d * .12, near, h3 - 8, 9); f.vx = t > m.len - 16 ? lerp(near, f.x, soft((t - m.len + 16) / 14)) : here;
    for (const h of hits) for (const n of [-6, -2, 3]) S.at(h + n, () => v.puff(f.vx - d * .4, 4, .9));
    hits.forEach((h, i) => { struck(v, foe, d, t - h, i < 2 ? .7 : 1.4); S.at(h, () => { const c = chest(foe), b = front(foe, d, c.y, X); v.chip('spark', b, c.y, i < 2 ? STONE : RED, 10, -d); v.c.shake = i < 2 ? .5 : 1; foe.flash = .5; if (i === 2) { v.puff(X, 20, 2.3); } }); }); } };
