/* The lamp he cannot leave alone. One enamel shade, a cage of two wires, a bulb and a cord that goes up out of sight.
   The same lamp hangs in the ring when a flash goes off, comes down for his second special, and is the last one lit in his third. */
import * as THREE from './vendor/three.module.min.js';
import { toon, solid } from './rigs.js';
const P2 = (...p) => p.map(q => new THREE.Vector2(...q));
/* light with a soft edge that is made, not drawn over the picture: rings of it, each a little wider and a little weaker */
const halo = (r, c) => { const g = new THREE.CircleGeometry(r, 36), n = g.attributes.position.count, a = new Float32Array(n * 4), q = new THREE.Color(c); for (let i = 0; i < n; i++) { q.toArray(a, i * 4); a[i * 4 + 3] = i ? 0 : 1; } g.setAttribute('color', new THREE.BufferAttribute(a, 4)); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); };
export function hangLamp(size = 1, cord = 6, enamel = 0x2f7f78) {
  const g = new THREE.Group(), sw = new THREE.Group(), L = new THREE.Group();   // g sits at the bulb, sw swings from the top of the cord, L is the lamp
  sw.position.y = cord; L.position.y = -cord; g.add(sw); sw.add(L);
  const line = solid(new THREE.CylinderGeometry(.014, .014, cord, 6).translate(0, -cord / 2 + .3, 0), toon(0x3a2a30), 0); sw.add(line);
  const shade = new THREE.Group(); shade.add(solid(new THREE.LatheGeometry(P2([.06, .36], [.085, .34], [.09, .24], [.15, .2], [.34, .05], [.37, .0], [.36, -.025], [.33, .0], [.14, .15], [.02, .17]), 30), toon(enamel, { roughness: .35, side: THREE.DoubleSide }), .014), solid(new THREE.TorusGeometry(.362, .022, 8, 34).rotateX(Math.PI / 2).translate(0, -.008, 0), toon(0xfff0d2), 0)); L.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.105, 18, 14), toon(0xffe9a8, { emissive: 0xffb43a, emissiveIntensity: 1.5 })); bulb.position.y = .02; bulb.scale.y = 1.15; L.add(bulb);
  const glow = halo(.78, 0xffb347); glow.position.set(0, -.02, .12); glow.renderOrder = 4; L.add(glow); g.scale.setScalar(size);
  let a = 0, v = 0;
  return { g, sw, L, shade, line, bulb, glow, hit: n => { v += n; }, on(k) { bulb.material.emissiveIntensity = 1.5 * k; bulb.material.color.setHex(k > .05 ? 0xffe9a8 : 0x8f8478); glow.visible = k > .02; glow.material.opacity = .7 * k; },
    tick(dt) { dt = Math.min(dt, .04); v += (-a * 15 - v * .9) * dt; a += v * dt; sw.rotation.z = a; return a; } };
}
/* an ending that brings its own lamp asks the one over the ring to wait: n counts frames down */
export const HUSH = { n: 0 };
