/* Every pose in the game. A pose lists only what differs from the body's resting pose.
   Attack keys: <move><phase>. w is the windup, s is the strike. L1 to L4 are the lights in a chain,
   M the dash hit, E the ender, H the heavy. Specials: s1w, s1s; a and b alternate on many hits.
   Upright bodies: hx hy hips, lean spine (+ is toward the rival), twist shoulders, head nod, yaw head turn,
   f* front hand and b* back hand (x from the chest, y from the floor, z toward the camera), ff* fb* feet, y lift, rot tumble, sq squash. */
const upright = { hx: 0, hy: .93, lean: .12, twist: .4, head: -.05, yaw: 0, fx: .42, fy: 1.42, fz: 0, bx: .22, by: 1.22, bz: .08, ffx: .27, ffy: .06, fbx: -.27, fby: .06, y: 0, rot: 0, sq: 1, eye: 1, wrist: .5 };
const up = {
  idle: {}, block: { hy: .84, lean: -.06, fx: .32, fy: 1.62, bx: .26, by: 1.38, bz: .16, head: .16, ffx: .34, fbx: -.32, eye: .55 },
  dash: { lean: .62, hx: .08, hy: .86, fx: -.3, fy: 1.1, bx: -.42, by: 1.16, head: -.4, eye: .8 }, back: { lean: -.22, hx: -.08, hy: 1, fx: .5, fy: 1.55, bx: .42, by: 1.35, ffx: .42, ffy: .3, fbx: -.05, fby: .2, y: .1, eye: 1.25 },
  charge: { hx: -.12, hy: .78, lean: -.3, twist: -.9, bx: -.62, by: 1.72, fx: .4, fy: 1.2, head: .25, ffx: .38, fbx: -.36, sq: .93, eye: .6 }, Hs: { hx: .32, hy: .78, lean: .72, twist: 1.1, bx: .95, by: .62, bz: 0, fx: .5, fy: .8, head: -.3, ffx: .5, fbx: -.4, sq: 1.06 },
  L1w: { twist: -.2, fx: .05, fy: 1.42, lean: 0 }, L1s: { twist: 1, fx: 1.12, fy: 1.52, lean: .28, hx: .1, bx: .1 },
  L2w: { twist: .7, bx: -.25, by: 1.4, lean: .05 }, L2s: { twist: -.95, bx: 1.14, by: 1.48, bz: -.1, lean: .32, hx: .14, fx: .1 },
  L3w: { ffx: .1, ffy: .5, lean: -.12, hy: .98 }, L3s: { ffx: 1.22, ffy: 1.05, lean: -.42, hy: 1, fx: .1, bx: -.3, by: 1.5 },
  L4w: { hy: .7, lean: .4, bx: -.1, by: .7, twist: .8 }, L4s: { hy: 1.05, lean: -.14, bx: .72, by: 1.98, bz: -.05, twist: -.8, head: -.35, sq: 1.08 },
  Mw: { lean: .5, bx: -.45, by: 1.4, fx: .3, twist: .8 }, Ms: { lean: .62, hx: .24, bx: 1.18, by: 1.36, bz: -.05, twist: -1.1, fx: -.2, fy: 1.2, ffx: .55, fbx: -.5 },
  Ew: { lean: -.34, twist: 1.3, bx: -.72, by: 1.7, hx: -.1, fx: .55, head: .3, ffx: .32, ffy: .22 }, Es: { lean: .58, hx: .32, twist: -1.3, bx: 1.34, by: 1.28, bz: -.1, fx: -.5, fy: 1.5, ffx: .6, fbx: -.52, sq: 1.05 },
  hit: { lean: -.55, head: -.5, hx: -.12, fx: .6, fy: 1.7, bx: .35, by: 1.6, eye: .15, fbx: -.42, ffx: .3, ffy: .14 }, hit2: { lean: .5, head: .5, hx: -.16, hy: .84, fx: .1, fy: .85, bx: .25, by: .9, eye: .15 },
  stun: { lean: .22, head: .35, fx: .12, fy: .82, bx: .02, by: .8, twist: 0, eye: .5, hy: .86 }, down: { rot: 1.5, y: .2, hx: 0, lean: -.05, fx: .3, fy: 1.95, bx: .1, by: 1.95, ffx: .16, ffy: .1, fbx: -.1, fby: .02, eye: .12, head: -.2 },
  up: { hy: .6, lean: .8, fx: .3, fy: .5, bx: -.1, by: .55, head: -.3 }, win: { fx: .5, fy: 2.35, bx: -.4, by: 2.35, lean: -.08, hy: 1, head: -.25, twist: 0, sq: 1.03 }
};
export const BASE_POSE = {
  puppet: upright, stack: upright,
  bird: { hx: -.12, hy: .74, lean: -.12, nx: .4, ny: 1.6, kink: 0, head: .12, yaw: 0, beak: 0, puff: 1, wx: -.52, wy: .84, wd: 0, wo: 0, ffx: .16, ffy: 0, fbx: -.18, fby: 0, y: 0, rot: 0, sq: 1, eye: 1 },
  block: { hx: 0, hy: .16, lean: .06, shear: 0, twist: 0, yaw: -.62, fat: 0, poke: 0, py: .7, pup: 0, mouth: .1, ffx: .2, ffy: 0, fbx: -.24, fby: 0, y: 0, rot: 0, sq: 1, eye: 1 }
};
export const POSES = {
  puppet: Object.assign({}, up, {
    idle: { fx: .4, fy: 1.32, bx: .3, by: 1.1, lean: .16, head: .1 },
    s1w: { lean: -.12, fx: -.1, fy: 1.75, bx: -.1, by: 1.75, eye: .4, head: .2 }, s1s: { lean: .3, fx: .95, fy: 1.68, bx: .95, by: 1.5, eye: 1.7, head: -.1, hx: .1 },
    s2w: { bx: .28, by: 1.9, lean: -.22, head: -.55, fx: .2 }, s2s: { bx: 1.1, by: 1.5, lean: .4, twist: -.8, eye: 1.4 }, s2b: { fx: 1.1, fy: 1.6, lean: .45, twist: 1, eye: 1.4 },
    s3w: { lean: -.1, fx: .55, fy: .7, bx: -.5, by: .7, head: .5, eye: .1 }, s3s: { lean: .1, fx: .8, fy: 2.2, bx: .3, by: 2.3, head: -.2, eye: 1.8, sq: 1.1 }, s3b: { lean: .7, hx: .3, fx: 1.2, fy: .7, bx: 1.2, by: .9, eye: 1.8 },
    win: { fx: .15, fy: 1.35, bx: .15, by: 1.5, lean: -.12, head: -.3, eye: 1.7 } }),
  stack: Object.assign({}, up, {
    idle: { fx: .4, fy: 1.36, bx: .3, by: 1.2 },
    s1w: { bx: -.6, by: 1.8, fx: -.4, fy: 1.7, lean: -.25 }, s1s: { bx: 1.1, by: 1.6, lean: .35, twist: -.9 }, s1b: { fx: 1.1, fy: 1.6, lean: .35, twist: .9 },
    s2w: { lean: .5, fx: -.2, bx: -.3, hy: .82 }, s2s: { lean: .5, bx: 1.1, by: 1.3, fx: .3, fy: 1.1, twist: -.8, hx: .12 }, s2b: { lean: .5, fx: 1.1, fy: 1.05, bx: .3, by: 1.4, twist: .8, hx: .12 },
    s3w: { bx: .4, by: 2.4, fx: .3, fy: 1.2, head: -.4, lean: -.1 }, s3s: { fx: .1, fy: 1.9, bx: .1, by: 1.9, lean: -.3, eye: .1, hy: .78 }, s3b: { fx: .5, fy: 1.5, bx: .5, by: 1.6, hy: .84 } }),
  bird: {
    idle: {}, block: { nx: .12, ny: 1.32, head: .5, wx: .34, wy: 1.2, wo: .02, lean: -.3, eye: .5, kink: .1 }, dash: { lean: .22, nx: .95, ny: 1.02, head: .1, wx: -.75, wy: 1.05, wo: .25, beak: .5 }, back: { nx: .3, ny: 1.8, wx: -.1, wy: 1.7, wo: .4, y: .22, ffy: .12, fby: .16, eye: 1.3, beak: .4 },
    charge: { nx: -.35, ny: 1.55, head: -.2, wx: -.5, wy: 1.75, wo: .45, lean: -.4, hy: .66, sq: .93, eye: .6 }, Hs: { nx: 1.2, ny: .62, head: .7, wx: .55, wy: .45, wo: .15, lean: .4, hx: .1, beak: .3 },
    L1w: { nx: .1, ny: 1.75, head: -.1 }, L1s: { nx: 1.38, ny: 1.42, head: .15, beak: .7, lean: .1 }, L2w: { wx: -.4, wy: 1.5, wo: .25, nx: .25 }, L2s: { wx: 1.0, wy: 1.2, wo: -.12, nx: .3, ny: 1.55, lean: .1, hx: .05 },
    L3w: { nx: .05, ny: 1.85, head: -.3 }, L3s: { nx: 1.32, ny: 1.05, head: .5, beak: .8, lean: .2 }, L4w: { wx: -.3, wy: .5, wo: .3 }, L4s: { wx: .8, wy: 1.75, wo: -.05, nx: .3, ny: 1.8, lean: -.25, sq: 1.08 },
    Mw: { nx: .8, ny: 1.1, wx: -.7, wy: 1.2, wo: .3, lean: .2 }, Ms: { nx: 1.45, ny: .98, head: 0, beak: .6, wx: -.85, wy: 1.05, wo: .35, lean: .26, hx: .12 }, Ew: { nx: -.4, ny: 1.75, head: -.6, wx: -.4, wy: 1.8, wo: .5, lean: -.35, y: .1 }, Es: { nx: 1.42, ny: 1.15, head: .4, wx: .85, wy: .9, wo: 0, lean: .32, hx: .15, beak: 1, sq: 1.05 },
    s1w: { nx: -.1, ny: 1.75, head: -.7, puff: 1.35, wx: -.45, wy: 1.25, wo: .3, eye: .3 }, s1s: { nx: 1.25, ny: 1.35, head: -.05, beak: 1.5, puff: .85, lean: .2, wx: -.6, wy: 1.5, wo: .5, eye: 1.5 },
    s2w: { wx: -.5, wy: 1.8, wo: .5, lean: -.4, y: .25, nx: .3, ny: 1.7 }, s2s: { wx: .95, wy: 1.35, wo: 0, wd: -.7, lean: -.25, y: .28, nx: .15, ny: 1.7, beak: .8, ffx: .5, ffy: .3 }, s2b: { wx: .85, wy: .75, wo: .05, wd: .8, lean: -.2, y: .3, nx: .25, ny: 1.65, beak: .4 },
    s3w: { nx: .3, ny: 2.05, head: -.9, beak: 1.4, wx: -.6, wy: 1.7, wo: .6, puff: 1.2 }, s3s: { nx: 1, ny: 1.7, head: 0, beak: 1, wx: .8, wy: 1.5, wo: .1 }, s3b: { nx: .7, ny: 1.85, head: -.2, beak: .5, wx: .7, wy: 1.4 },
    hit: { nx: -.35, ny: 1.55, head: -.9, eye: .15, beak: .9, wx: -.1, wy: 1.5, wo: .4, lean: -.4, hx: -.2 }, hit2: { nx: .3, ny: .95, head: 1, eye: .15, beak: .7, wx: -.3, wy: 1.2, wo: .35, hx: -.2, kink: .2 }, stun: { nx: .62, ny: .98, head: .8, eye: .5, wx: -.35, wy: .4, wo: .1, beak: .4 },
    down: { rot: 1.45, y: .36, nx: .35, ny: 1.75, head: -.4, wx: .1, wy: 1.0, wo: .4, ffx: .35, ffy: .12, fbx: .2, fby: .05, eye: .12, beak: .6 }, up: { hy: .5, nx: .5, ny: 1, wx: -.2, wy: .3, wo: .3 }, win: { nx: .25, ny: 1.95, head: -.6, beak: 1, wx: -.2, wy: 1.85, wo: .5 } },
  block: {
    idle: {}, block: { sq: .84, fat: .16, lean: -.08, eye: .3, mouth: 0 }, dash: { lean: .42, shear: .18, sq: .92, y: .06, mouth: .5 }, back: { lean: -.3, y: .28, sq: 1.12, eye: 1.3, mouth: .5, ffy: .05, fby: .1 },
    charge: { sq: .68, fat: .24, lean: -.28, eye: .5, mouth: 0 }, Hs: { lean: .75, sq: 1.12, shear: .3, y: .02, hx: .12, mouth: 1.2 },
    L1w: { poke: -.18, py: .85, lean: -.06 }, L1s: { poke: 1.02, py: .85, lean: .12, twist: -.3 }, L2w: { poke: -.18, py: .5, twist: .4 }, L2s: { poke: 1.02, py: .5, lean: .16, twist: .35 }, L3w: { lean: -.3 }, L3s: { lean: .95, sq: 1.03, hx: .1, mouth: .4 }, L4w: { sq: .78, py: .3 }, L4s: { poke: .85, pup: .7, py: .9, sq: 1.16, y: .1, lean: .05 },
    Mw: { lean: .35, sq: .85 }, Ms: { hx: .42, lean: .2, fat: .12, sq: .98, mouth: .5, shear: .2 }, Ew: { twist: -1.2, lean: -.25, sq: .85 }, Es: { twist: 1.1, poke: 1.15, py: .8, lean: .35, hx: .2, mouth: 1 },
    s1w: { sq: .62, fat: .26, eye: .5 }, s1air: { y: 1.5, sq: 1.15, rot: -.7, mouth: 1, eye: 1.4 }, s1s: { rot: -1.4, y: .45, sq: .72, hx: -.35, fat: .2, eye: .2 },
    s2w: { sq: .8, fat: .2, mouth: 0, lean: -.2, eye: .4 }, s2s: { lean: .4, mouth: 2, sq: 1.08, poke: .25, py: .7 }, s2b: { lean: .15, mouth: 1.3, sq: .95 },
    s3w: { sq: 1.1, eye: .3 }, s3s: { sq: .7, fat: .2 }, s3b: { sq: .82, fat: .14, mouth: 1 },
    hit: { lean: -.55, sq: .92, eye: .15, mouth: .7, twist: .3 }, hit2: { sq: .7, fat: .22, lean: -.15, eye: .15, mouth: .5, twist: -.3 }, stun: { lean: .28, sq: .86, eye: .45, mouth: .35 }, down: { rot: 1.45, y: .42, sq: .86, eye: .12, mouth: .3 }, up: { sq: .7, fat: .2 }, win: { sq: 1.12, y: .1, mouth: 1.2, eye: .6 } }
};
/* The live fighter in, the pose name and spring settings out. The one place rules time becomes body time. */
export function animOf(w, f) {
  const o = w.f[1 - f.i], m = f.mv, t = f.t;
  if (w.cine) { const c = w.cine; if (c.i === f.i) { const h = c.m.hits, n = h.filter(x => c.t >= x - 5).length; return n ? { key: n % 2 ? 's3s' : 's3b', k: 420, z: .55 } : { key: 's3w', k: 120, z: .7 }; } return c.t < c.m.hits[0] ? { key: 'stun', k: 90, z: .6 } : { key: f.st === 'down' ? 'down' : c.t % 16 < 8 ? 'hit' : 'hit2', k: 500, z: .4 }; }
  if (f.st === 'atk') {
    let mk = f.mk; if (mk === 'L') mk = 'L' + (((f.chain - 1) % 4) + 1);
    if (m.cost) { const h = m.hits, a = m.su + h[0], n = h.filter(x => t >= m.su + x - 3).length; if (!n) return f.id === 'tofu' && f.mk === 's1' && t > 9 ? { key: 's1air', k: 190, z: .7 } : { key: mk + 'w', k: 200, z: .75 };
      if (t > m.su + h[h.length - 1] + 11) return { key: 'idle', k: 130, z: .55 }; return { key: h.length > 1 && n % 2 === 0 ? mk + 'b' : mk + 's', k: 760, z: .5 }; }
    const su = m.su; if (t < su - 2) return { key: (mk === 'H' ? 'charge' : mk + 'w'), k: 1500, z: .8 };
    if (t < su + m.ac + (m.knock ? 8 : 4)) return { key: mk + 's', k: 1700, z: .55 }; return { key: 'idle', k: 190, z: .55 };
  }
  if (f.st === 'hit') return { key: f.seqHit % 2 ? 'hit2' : 'hit', k: t < 8 ? 900 : 160, z: .5 };
  if (f.st === 'stun') return { key: 'stun', k: 110, z: .45 };
  if (f.st === 'down' || f.st === 'ko') return { key: 'down', k: 95, z: .55 };
  if (f.st === 'up') return { key: 'up', k: 260, z: .7 };
  if (f.st === 'win') return { key: 'win', k: 120, z: .4 };
  return { key: f.st, k: f.st === 'block' ? 700 : f.st === 'dash' ? 420 : f.st === 'back' ? 480 : f.st === 'charge' ? 170 : 130, z: f.st === 'block' ? .7 : .58 };
}
