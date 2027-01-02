/* Rumpelstiltskin has won, and he cannot help himself: he writes his name in gold thread, as large as he can jump. Then he sees what he has done, and pulls it all down behind him. */
import * as THREE from './vendor/three.module.min.js';
import { toon } from './rigs.js';
import { STITCH } from './clay/rumpel.js';
const { sin, cos, PI, max, min } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, soft = q => (q = cl(q), q * q * (3 - 2 * q));
const ROWS = ['RUMPEL', 'STILT', 'SKIN'], W = .34, TALL = .44, ALL = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
ROWS.forEach((r, y) => [...r].forEach((c, i) => STITCH[c].forEach(([x0, y0, x1, y1]) => { const at = (x, h) => [(i - r.length / 2 + .1 + x * .98) * W + .06 * (h - .5) + .09 * y, 2.3 - y * .56 + h * TALL + .03 * sin(i * 2.1 + y)]; const a = at(x0, y0), b = at(x1, y1), dx = b[0] - a[0], dy = b[1] - a[1]; ALL.push({ a, b, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, l: Math.hypot(dx, dy), r: Math.atan2(dy, dx) - PI / 2 }); })));
const N = ALL.length, FROM = .44, TO = 1.5, OH = 2.02;   // seconds: the first stroke, the last one, and the moment he hears himself
export function signed(r, key, dt) {
  if (key === 'win1') { if (r.won === undefined || r.won > .6) r.won = 0; } else if (!/^win/.test(key)) { r.won = undefined; if (r.name) r.name.visible = false; return; }
  if (r.won === undefined) return; const t = r.won += dt; let g = r.name;
  if (!g) { g = r.name = new THREE.Group(); const m = g.m = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.034, 1, 3, 8), toon(0xffc02c, { emissive: 0xc27a08, emissiveIntensity: .45 }), N); m.frustumCulled = false; g.add(m); g.pen = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 10), toon(0xfff0b0, { emissive: 0xffd060, emissiveIntensity: .8 })); g.add(g.pen); g.top = new THREE.Mesh(new THREE.SphereGeometry(.012, 6, 5), g.pen.material); g.top.position.set(0, 2.84, 0); g.add(g.top); r.root.add(g); }
  g.visible = true; g.scale.x = r.root.scale.x < 0 ? -1 : 1; g.position.set(0, 0, -.5); const now = (t - FROM) / (TO - FROM) * N; g.top.visible = t < OH + .5;
  ALL.forEach((q, i) => { const k = cl(now - i), e = t - OH - (i % 7) * .035; let x = lerp(q.a[0], q.x, k), y = lerp(q.a[1], q.y, k), a = q.r, l = q.l * k; if (e > 0) { const f = cl(e / .42), d = f * f; x = lerp(x, .44 * sin(i * 2.4) * (.5 + .5 * sin(i * 1.7)), d); y = lerp(y, .06 + .3 * (.5 + .5 * sin(i * 5.1)) * cos(i * 2.4) ** 2, d); a += d * (2 + 3 * sin(i * 3.3)); } M.compose(P.set(x, y, 0), Q.setFromEuler(E.set(0, e > 0 ? sin(i) * .8 * cl(e / .4) : 0, a)), S.set(k > 0 ? 1 : .0001, max(.0001, l), k > 0 ? 1 : .0001)); g.m.setMatrixAt(i, M); }); g.m.instanceMatrix.needsUpdate = true;
  const n = cl(now | 0, 0, N - 1), c = ALL[n], u = cl(now - n); g.pen.visible = now > 0 && now < N; g.pen.position.set(lerp(c.a[0], c.b[0], u), lerp(c.a[1], c.b[1], u), .05);
}
