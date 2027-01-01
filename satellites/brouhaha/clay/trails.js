/* What travels drags: when the whole figure is carried along, the ribs come after the hips and the head after the ribs, and when it stops they swing past and come back.
   Used by the bodies that stand on a long coil or under a long robe. It is off while a blow is thrown or taken, so a fist still lands where it is aimed. */
import { cl } from '../rigs.js';
const FREE = /^(idle|back|dash|block|up|win\d?)$/;
export function trails(rig, dt, key, sink) {
  const g = rig.towed || (rig.towed = { x: rig.root.position.x, key, v: 0 }), d = rig.f.dir, x = rig.root.position.x, on = FREE.test(key);
  if (dt > 0) { const v = (x - g.x) * d / dt; g.v = Math.abs(x - g.x) > .9 || rig.fresh && dt > .04 ? 0 : v; g.x = x; }
  const to = on ? cl(-g.v * (key === 'dash' ? .02 : .04), -.3, .34) : 0, lean = rig.late('towlean', to, dt, on ? 190 : 900, on ? .42 : 1), head = rig.late('towhead', -lean * .7, dt, on ? 120 : 900, on ? .36 : 1), L = rig.lag.towland || (rig.lag.towland = [0, 0]);
  if (key !== g.key) { if (key === 'idle' && /^(back|dash|up)$/.test(g.key)) L[1] -= sink * (g.key === 'back' ? 4 : 2.4); g.key = key; }   // the weight comes down after the feet do
  return { lean, head, land: rig.late('towland', 0, dt, 210, .5) };
}
