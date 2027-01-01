/* Medusa as a skeleton. Both the sculpting tool and the game read this file, so the clay always fits the bones.
   bones(P) turns a pose in points into one frame per bone: 12 numbers, three axes and a place. */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => sc(a, 1 / (len(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), lim = (v, a, b) => Math.max(a, Math.min(b, v));
const S = ['F', 'N'], each = f => S.flatMap(s => f.map(n => n + s)), up = n => [...Array(n).keys()];
/* in front of x and above y nothing smears, so her eyes stay readable */
export const FACE = [-.08, 1.68];
export const TAIL = 11, SNAKES = 8, LINKS = 6, MOUTHS = 4;
export const NAMES = ['hips', 'waist', 'chest', 'neck', 'head', 'jaw', ...each(['arm', 'el', 'fore', 'hand', 'fin', 'tip', 'thumb', 'eye', 'lid', 'low', 'brow', 'cheek']), ...up(MOUTHS).map(i => 'mouth' + i), ...up(TAIL).map(i => 't' + i), ...up(SNAKES * LINKS).map(i => 's' + i)];
const at = Object.fromEntries(NAMES.map((n, i) => [n, i]));
/* places on the head, from its centre. z is for the near side */
export const HEAD = { jaw: [.02, -.09, 0], eye: [.128, .035, .087], brow: [.175, .142, .09], cheek: [.09, -.07, .1], mouth: [.157, -.138, 0] };
/* the crown: eight snakes fanned from her brow to the back of her head, near and far by turns */
export const FAN = up(SNAKES).map(i => { const a = 1.12 - i * .36, z = [.3, -.42, .5, -.5, .52, -.5, .42, -.3][i]; return { a, z, root: [Math.sin(a) * .115 - .035, .175 + Math.cos(a) * .045, z * .24], dir: unit([Math.sin(a) * 1.15, Math.cos(a) * .56 + .1, z * 1.05]), L: [.4, .36, .3, .31, .29, .35, .38, .44][i] }; });
/* a straight rope of six points becomes a living snake: it winds as it goes and the winding travels */
export const wind = (pts, i, t = 0) => { const d = unit(sub(pts[5], pts[0])), side = unit(cross(d, unit([Math.sin(i * 2.1) * .5, .1, 1]))), out = cross(d, side); return pts.map((p, k) => { const u = k / 5, w = Math.min(1, u * 2.2); return add(add(p, side, w * .056 * Math.sin(u * 5.6 + i * 2.4 - t)), out, w * .03 * Math.cos(u * 4.4 + i * 1.3 - t * .8)); }); };
/* where a snake looks: over her shoulder at whoever she looks at, each a little its own way */
export const gaze = i => unit([.95 - i * .06, [.1, .25, .02, .3, .04, .35, .25, .1][i], FAN[i].z * 1.5]);
/* the line of the tail: six places become eleven points, the ones between bowed as a curve would be */
export const tailLine = pts => { const all = [pts[0]]; for (let i = 0; i < 5; i++) { const o = pts[Math.max(0, i - 1)], u = pts[i], v = pts[i + 1], n = pts[Math.min(5, i + 2)]; all.push(u.map((c, j) => (c + v[j]) * 9 / 16 - (o[j] + n[j]) / 16), v); } return all; };
export const TAILR = [.235, .24, .205, .16, .1, .025], tailR = i => i & 1 ? (TAILR[i >> 1] + TAILR[(i >> 1) + 1]) / 2 : TAILR[i >> 1];
export const REST = { H0: [0, 1.0, 0], C: [0, 1.52, 0], N: [0, 1.72, 0], H: [0, 1.97, 0], twist: 0, chest: 1, yaw: 0, pitch: 0, big: 1, lid: 1, low: 0, look: 0, brow: [0, 0], lift: 0, cheek: 1, jaw: 0, mouth: -1,
  arms: [-1, 1].map(s => ({ S: [0, 1.53, s * .225], m: [0, 1.4, s * .6], t: [.02, 1.34, s * 1.0], f: [0, 0, s], up: [1, 0, 0], curl: 0 })),
  tail: tailLine([[0, 1.02, 0], [.05, .6, 0], [-.03, .2, 0], [-.46, .15, .17], [-.92, .1, -.05], [-1.34, .05, .06]]), snakes: FAN.map((f, i) => { const o = [f.root[0], 1.97 + f.root[1], f.root[2]]; return { p: wind(up(LINKS).map(k => add(o, f.dir, f.L * k / 5)), i), f: gaze(i) }; }) };
REST.tailR = up(TAIL).map(i => [tailR(i), tailR(i)]);
const set = (o, i, x, y, z, p) => { i *= 12; o[i] = x[0]; o[i + 1] = x[1]; o[i + 2] = x[2]; o[i + 3] = y[0]; o[i + 4] = y[1]; o[i + 5] = y[2]; o[i + 6] = z[0]; o[i + 7] = z[1]; o[i + 8] = z[2]; o[i + 9] = p[0]; o[i + 10] = p[1]; o[i + 11] = p[2]; };
/* y along d, z as near to n as it can be */
const limb = (o, i, p, d, n, along = 1, round = 1) => { const y = unit(d), z = unit(sub(n, sc(y, dot(n, y)))), x = cross(y, z); set(o, i, sc(x, round), sc(y, along), sc(z, round), p); return z; };
/* turn v by the shortest turn that takes a to b */
/* f, brought no further from d than the angle whose cosine is c */
const near = (f, d, c) => { const k = dot(f, d); if (k >= c) return f; const side = add(f, d, -k), l = len(side); return l < .01 ? d : add(add([0, 0, 0], d, c), side, Math.sqrt(1 - c * c) / l); };
const swing = (v, a, b) => { const s = add(a, b), k = 1 + dot(a, b); return k < .02 ? v : add(add(v, s, -dot(v, s) / k), b, 2 * dot(v, a)); };
const reach = (p, i) => sub(p[Math.min(p.length - 1, i + 1)], p[Math.max(0, i - 1)]);
/* a line of points as a chain of bones: each lies along the line, stretches with it, and passes its roll on to the next */
const chain = (o, first, pts, rest, n, wide) => { let y0, z; pts.forEach((p, i) => { const d = reach(pts, i), y = unit(d); z = unit(i ? swing(z, y0, y) : sub(n, sc(y, dot(n, y)))); y0 = y; const w = wide ? wide(i) : [1, 1]; set(o, first + i, sc(cross(y, z), w[0]), sc(y, lim(len(d) / rest[i], .55, 1.8)), sc(z, w[1]), p); }); return z; };
const TL = REST.tail.map((_, i) => len(reach(REST.tail, i))), SL = REST.snakes.map(q => q.p.map((_, i) => len(reach(q.p, i))));
const UP = [0, 1, 0], RA = REST.arms.map(a => unit(sub(a.m, a.S))), LA = len(sub(REST.arms[0].m, REST.arms[0].S)), LB = len(sub(REST.arms[0].t, REST.arms[0].m));
export function bones(P, o = new Float32Array(NAMES.length * 12)) {
  const spine = unit(sub(P.C, P.H0)), nk = unit(sub(P.N, P.C)), tw = (y, a, g = 1) => { const Z = [-Math.sin(a), 0, Math.cos(a)], X = unit(cross(y, Z)); return [sc(X, g), y, sc(unit(cross(X, y)), g)]; };
  const tall = len(sub(P.C, P.H0)) / .52; { const a = tw(spine, P.twist * .3); set(o, 0, a[0], sc(a[1], tall), a[2], P.H0); } { const a = tw(spine, P.twist * .62, P.chest * .5 + .5); set(o, 1, a[0], sc(a[1], tall), a[2], mix(P.H0, P.C, .45)); } { const a = tw(unit(add(spine, nk, .4)), P.twist, P.chest); set(o, 2, a[0], a[1], a[2], P.C); } { const a = tw(nk, P.twist * .5), l = Math.min(1.5, len(sub(P.N, P.C)) / .2); set(o, 3, a[0], sc(a[1], l), a[2], P.N); }
  const ca = Math.cos(-P.pitch), sa = Math.sin(-P.pitch), cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), K = P.big, rot = v => { const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy; return [x * ca - v[1] * sa, x * sa + v[1] * ca, z]; }, on = v => add(P.H, rot(v), K); set(o, 4, sc(rot([1, 0, 0]), K), sc(rot(UP), K * (P.tall || 1)), sc(rot([0, 0, 1]), K), P.H);
  /* a piece on the head: first turned about z, then about x, then scaled */
  const piece = (n, v, rz = 0, rx = 0, k = 1) => { const c = Math.cos(rz), s = Math.sin(rz), C = Math.cos(rx), Q = Math.sin(rx), q = K * Math.max(.002, k); set(o, at[n], sc(rot([c, s * C, s * Q]), q), sc(rot([-s, c * C, c * Q]), q), sc(rot([0, -Q, C]), q), on(v)); };
  piece('jaw', [HEAD.jaw[0], HEAD.jaw[1] - P.jaw * .045, 0], -P.jaw * .2);
  S.forEach((n, i) => { const s = i ? 1 : -1, m = v => [v[0], v[1], v[2] * s], wide = 1 + Math.max(0, P.lid - 1) * .4; piece('eye' + n, m(HEAD.eye), P.look, 0, wide); piece('lid' + n, m(HEAD.eye), -1.5 * (1 - Math.min(1.12, P.lid)), 0, wide); piece('low' + n, m(HEAD.eye), P.low, 0, wide); const b = m(HEAD.brow); b[1] += P.lift * (i ? 1 : .4); b[0] -= Math.max(0, b[1] - HEAD.brow[1]) * .6; piece('brow' + n, b, 0, s * lim(P.brow[i], -.36, .36)); piece('cheek' + n, m(HEAD.cheek), 0, 0, P.cheek); });
  for (let i = 0; i < MOUTHS; i++) piece('mouth' + i, HEAD.mouth, 0, 0, P.mouth < 0 || P.mouth === i ? 1 : .001);
  P.arms.forEach((g, i) => { const n = S[i], a = sub(g.m, g.S), b = sub(g.t, g.m), da = unit(a), db = unit(b), back = i ? cross(g.f, g.up) : cross(g.up, g.f), h1 = swing(UP, RA[i], da), h2 = unit(add(h1, back, 1.2)), la = lim(len(a) / LA, .75, 1.5), lb = lim(len(b) / LB, .75, 1.6), thin = l => l > 1 ? 1 / Math.sqrt(l) : 1; limb(o, at['arm' + n], g.S, a, h1, la, thin(la)); limb(o, at['el' + n], g.m, add(da, db), add(h1, h2)); limb(o, at['fore' + n], g.m, b, h2, lb, thin(lb));
    const Z = sc(back, i ? -1 : 1), k = g.big || 1; limb(o, at['hand' + n], g.t, g.f, Z, k, k); const kn = add(g.t, g.f, .09 * k), bend = q => add(sc(g.f, Math.cos(q)), back, -Math.sin(q)), f1 = bend(g.curl), f2 = bend(g.curl * 2.1); const place = (nm, p, f) => { const y = unit(f), x = g.up, z = cross(x, y); set(o, at[nm + n], sc(x, k), sc(y, k), sc(z, k), p); }; place('fin', kn, f1); place('tip', add(kn, f1, .085 * k), f2); /* the thumb folds over the fingers as they close */ const c = lim((g.curl - .3) / .95, 0, 1), rot = (v, ax, q) => { const w = cross(ax, v), d = ax[0] * v[0] + ax[1] * v[1] + ax[2] * v[2], C = Math.cos(q), D = Math.sin(q); return v.map((e, j) => e * C + w[j] * D + ax[j] * d * (1 - C)); }, X = unit(g.up), Y = unit(g.f), side = cross(X, Y), hand = side[0] * back[0] + side[1] * back[1] + side[2] * back[2] > 0 ? 1 : -1, fold = v => rot(rot(v, side, .75 * c), Y, -hand * 1.25 * c); set(o, at['thumb' + n], sc(fold(X), k), sc(fold(Y), k), sc(fold(side), k), add(add(g.t, g.f, .03 * k), g.up, .07 * k)); });
  chain(o, at.t0, P.tail, TL, [0, 0, 1], i => [P.tailR[i][0] / tailR(i), P.tailR[i][1] / tailR(i)]);
  /* the last bone of a snake is its head: it looks where it wants, with its crown up, but no further round than a neck of clay bends or twists */
  P.snakes.forEach((q, i) => { const b = at.s0 + i * LINKS, d = unit(sub(q.p[LINKS - 1], q.p[LINKS - 2])), f = near(unit(q.f), d, .72), z = swing(chain(o, b, q.p, SL[i], rot([0, 0, 1]), () => [K, K]), d, f), lie = cross([0, -1, 0], f); limb(o, b + LINKS - 1, q.p[LINKS - 1], f, add(z, lie, 1.6 * lim(1 + 1.4 * dot(z, lie), 0, 1)), K, K); });
  return o; }
