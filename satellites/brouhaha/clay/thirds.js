/* The two staged films. Same contract as shows.js: a show runs on every drawn frame, only draws, and gets its bodies handed back clean.
   Every number that places something is measured from the two fighters, so it plays the same at any spot in the ring and facing either way.
   Until the sculpted pieces have arrived a show answers false and the plainer staging in shows.js plays instead. */
import { Group } from '../vendor/three.module.min.js';
import { piece, props, flock, grave } from './cinema.js';
import { bigfoot } from './third-bigfoot.js';
import { medusa, rasputin, horseman } from './thirds-more.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, out = k => 1 - (1 - cl(k)) ** 3, inn = k => cl(k) ** 2, soft = k => { k = cl(k); return k * k * (3 - 2 * k); }, sin = Math.sin, PI = Math.PI;
const over = k => { k = cl(k); return 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; };                                  // arrives a little too far and settles
const noise = i => { const q = sin(i * 127.1 + 3.7) * 43758.5453; return q - Math.floor(q); };

/* The Plan. She never moves a feather. Heads come up behind him, then all of them go through him */
function goose(v, S, { t, tk, H, d, X, Y, m, f, o, foe }) { const F = S.d.F || (S.d.F = flock(26)); if (!F) return false; if (!F.g.parent) S.g.add(F.g); const L = m.hits[m.hits.length - 1]; if (S.d.X === undefined) { S.d.X = X; S.d.Y = Y; } X = S.d.X; Y = S.d.Y; const face = (a, b) => Math.atan2(-b, a);
  F.start();
  /* she takes three steps back out of the way before it starts. Nobody notices */
  if (t >= 22 && t < m.len - 8) f.vx = d * Math.min(d * Y, d * X - 2.5);
  /* faces rise behind him, one after the other, and all look the same way */
  if (t >= 22 && t < H + 5) for (let i = 0; i < 6; i++) { const x = X + d * [-1.15, .95, -.3, 1.75, -2.05, .35][i], z = [-1.15, -1.3, -1.75, -1.55, -1.7, -2.1][i], a = t - 23 - i * 2.6, k = over(a / 6); if (a > 0) F.set(t > 40 ? 2 : 1, x, lerp(-1.7, [.02, -.1, .3, .16, .24, .5][i], k), z, 1.02 + noise(i) * .16, face(X + d * .2 - x, 1.2 - z) + (i % 2 ? .12 : -.12) * d, (1 - k) * .3, .92 + noise(i + 9) * .1, 1 + .16 * sin(cl(a / 8) * PI)); }
  /* the charge. Those in her lane go round her; the last of them has run out from under him when he comes down */
  const sp = .245, N = 18, gap = .53; if (t >= 44 && t < L + 14) for (let i = 0; i < N; i++) { const late = i * gap + noise(i + 3) * .3, raw = (t - H + 1) * sp - late, j = Math.max(0, Math.floor((raw + 4.8) / (N * gap))), rel = raw - j * N * gap; if (rel < -4.8 || rel > 5.2 || H + (1.2 + late + j * N * gap) / sp > L - 5) continue; const lane = ((i * .618) % 1 - .5) * 2.4, x = X + d * rel, by = Math.exp(-(((x - f.vx) / .8) ** 2)), z = lane + (lane < 0 ? -1 : 1) * by * Math.max(0, .75 - Math.abs(lane)), step = Math.floor(t / 4) + i, up = Math.abs(sin((t + i * 5) * .33)); F.set(i % 3 === 0 || step % 5 === 0 ? 2 : step % 2, x, up * .17, z, .7 + noise(i + 20) * .3, d > 0 ? (noise(i) - .5) * .3 : PI + (noise(i) - .5) * .3, -.05 - up * .08, .9 + noise(i + 40) * .12, 1 + (up - .5) * .16); if (tk % 6 === 0 && i % 5 === 0) S.at('d' + i + '-' + tk, () => v.heap.sawdust(x, 2, .7)); }
  /* he is carried off on their backs, feet first, and put down flat */
  const cx = cl(X + d * 1.6, -3.9, 3.9), c = cl((t - H) / (L - H)); if (t >= H && t < L) { const up = Math.min(1, (t - H + 1) / 5), top = inn((t - L + 6) / 6); o.vx = lerp(X, cx, c) + d * .6 * up * (1 - top); foe.fly = .86 * up + sin(t * .6) * .08 + sin(cl((t - 98) / 26) * PI) * .7 * (t > 98); foe.tip2 = 1.42 * up * (1 - top * .9) + sin(t * .7) * .1 + (t > 98 ? sin(cl((t - 98) / 26) * PI) * .3 : 0); } else if (t >= L) { o.vx = cx; foe.flat = 1; }
  if (t >= m.len - 8) { o.vx = X; f.vx = Y; }
  S.at(H, () => { v.c.shake = .5; v.chip('feather', X, 1.3, 0xffffff, 6); }); S.at(H + 24, () => v.chip('feather', o.vx, 1.1, 0xffffff, 3)); S.at(L, () => { v.c.shake = .55; v.puff(cx, 12, 1.5, 0xe7d3ac, .2); v.chip('feather', cx, .9, 0xffffff, 3); });
  /* one of them is late. It climbs on top, looks you in the eye, and says it */
  if (t >= L - 2) { const k = cl((t - L + 2) / 9), x = lerp(cx + d * 2.2, cx, k), hop = k > .7 ? sin(cl((k - .7) / .3) * PI) * .34 : 0, on = k >= 1 ? .46 : k > .7 ? lerp(0, .46, (k - .7) / .3) : 0, say = t > L + 11; F.set(say ? 2 : k < 1 ? Math.floor(t / 4) % 2 : 1, x, on + hop + (k < 1 ? Math.abs(sin(t * .5)) * .05 : 0), .12, .66, k < .95 ? (d > 0 ? PI : 0) : -PI / 2 - d * .3, 0, 1, say ? 1.1 : k >= 1 && t < L + 10 ? .92 : 1); }
  F.done(); return true; }

/* An Early Night. A box slides up behind the rival. What gets out of it takes them back in */
function dracula(v, S, { t, H, d, X, Y, m, f, o, me, foe }) { if (!props()) return false; if (!S.d.box) { S.d.X = X; S.d.Y = Y; const b = S.d.box = piece('box'), lid = S.d.lid = piece('lid'); lid.position.set(0, .49, -.54); b.add(lid); S.g.add(b); S.d.cap = piece('cap'); S.d.cap.matrixAutoUpdate = false; S.g.add(S.d.cap); S.d.z = [0, 1, 2].map(() => { const z = piece('zed'); S.g.add(z); return z; }); } X = S.d.X; Y = S.d.Y;
  const { box, lid, cap } = S.d, L = m.hits[m.hits.length - 1], cx = grave(X, d), rx = cx - d * 1.72, end = t >= m.len - 8; box.visible = t >= 33 && !end;
  /* the box: slides in, stops with a bump, creaks */
  const come = out((t - 33) / 13), hops = [H + 15, H + 25, H + 31, H + 41], hop = hops.reduce((q, h, i) => { const k = (t - h) / 7; return k > 0 && k < 1 ? [sin(k * PI) * (.16 + i * .05), (i % 2 ? 1 : -1) * sin(k * PI) * .09, sin(k * PI)] : q; }, [0, 0, 0]);
  box.position.set(lerp(cx + d * 6, cx, come), hop[0], 0); box.rotation.z = hop[1] - (t > 33 && t < 46 ? d * .04 * sin((t - 33) / 13 * PI) : 0); box.scale.x = -d;
  const wide = -1.95, a = t < 47 ? 0 : t < 58 ? lerp(0, wide, soft((t - 47) / 11) * .8 + .2 * inn((t - 47) / 11)) : t < 78 ? wide : t < H ? lerp(wide, 0, inn((t - 78) / (H - 78))) : t < H + 6 ? -.12 * sin((t - H) / 6 * PI) : t < L - 3 ? -.34 * hop[2] : lerp(0, wide - .1, out((t - L + 3) / 5)); lid.rotation.x = a;
  /* he comes up stiff as a plank, turns out his cloak, and falls back with what he caught */
  me.mirror = t >= 33 && !end ? -d : 0; f.vx = end || t < 33 ? Y : cx - d * .78; if (t >= 33 && !end) { me.fly = .33; if (t < 57 || t > H && t < L - 2) me.show(false); }
  if (t >= 33 && !end) { const drag = inn((t - 74) / 8); if (t <= H) { o.vx = lerp(t < 40 ? lerp(X, rx, soft((t - 33) / 7)) : rx, cx - d * .8, drag); foe.tip2 = -1.35 * inn((t - 75) / 8); foe.fly = .42 * out((t - 74) / 6); if (t > 66) foe.jolt = sin(t * 1.9) * .03; } else if (t < L) foe.show(false); else { const k = cl((t - L) / 11), lx = cl(cx - d * 2.5, -4.2, 4.2); o.vx = lerp(cx - d * .8, lx, k); foe.fly = .5 * (1 - k) + sin(k * PI) * .95; foe.spin2 = -(1 - k) * 4.4; foe.grey = 1; } } else o.vx = X;
  S.at(46, () => { v.c.shake = .14; v.heap.sawdust(cx - d * 1.2, 14, .9); }); S.at(H, () => { v.c.shake = .6; v.heap.sawdust(cx, 26, 1.7); v.heap.sawdust(cx - d * 1.1, 12, 1.2); }); hops.forEach((h, i) => { S.at(h + 6, () => { v.c.shake = .16 + i * .05; v.heap.sawdust(cx + (i % 2 ? .9 : -.9), 10, .9); }); S.at(h + 3, () => v.heap.lumps(cx - d * .3, .62, .5, [o.def.color, 0x5a3d2a], 3, 0, .5)); });
  S.at(L - 3, () => { v.c.shake = .55; v.heap.sawdust(cx, 20, 1.6); v.heap.lumps(cx, .6, .2, [0x5a3d2a, 0x4c3324], 7, 0, 1); }); S.at(L + 11, () => { v.c.shake = .4; v.puff(cl(cx - d * 2.5, -4.2, 4.2), 9, 1.1, 0xc9c4bc, .15); }); S.at(L, () => { me.y = Math.max(me.y, .8); });
  /* three letters, over and over, the way it is written down */
  S.d.z.forEach((z, i) => { const age = t - H - 14 - i * 5, k = (age % 22) / 16; z.visible = age > 0 && k < 1 && t < L - 3; if (z.visible) { z.position.set(cx + d * (.75 + k * .16 + i * .1), .78 + out(k) * (.62 + i * .16), .3); z.rotation.z = (i % 2 ? -.2 : .14) + sin(t * .5 + i) * .08; z.scale.setScalar(over(k * 2.4) * (k > .8 ? (1 - k) * 5 : 1) * (.55 + i * .24)); } });
  cap.visible = (t < 32 && t > 14 || t >= L - 1) && !end; me.head.updateWorldMatrix(true, false); cap.matrix.copy(me.head.matrixWorld); return true; }
/* what each of them needs, one of each, for the warm up in view.js */
goose.taste = () => { const F = flock(1); F.start(); for (const k of [0, 1, 2]) F.set(k, 0, 0, 0, 1); F.done(); return F.g; };
dracula.taste = () => { const g = new Group(); g.add(...['box', 'lid', 'cap', 'zed'].map(piece)); return g; };
export const THIRDS = { goose, dracula, bigfoot, medusa, rasputin, horseman };
