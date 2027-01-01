/* Every pose in the game. A pose lists only what differs from the body's resting pose.
   Attack keys: <move><phase>. w is the windup, s is the strike. L1 to L4 are the lights in a chain,
   M the dash hit, E the ender, H the heavy. Specials: s1w, s1s; a and b alternate on many hits.
   Upright bodies: hx hy hips, lean spine (+ is toward the rival), twist shoulders, head nod, yaw head turn,
   f* front hand and b* back hand (x from the chest, y from the floor, z toward the camera), ff* fb* feet, y lift, rot tumble, sq squash. */
export const upright = { hx: 0, hy: .93, lean: .12, twist: .4, head: -.05, yaw: 0, fx: .42, fy: 1.42, fz: 0, bx: .22, by: 1.22, bz: .08, ffx: .27, ffy: .06, fbx: -.27, fby: .06, y: 0, rot: 0, sq: 1, eye: 1, wrist: .5 };
export const up = {
  hookw: { fx: 1.2, fy: 1.5, bx: 1.1, by: 1.35, lean: .45, hx: .15 }, hooks: { fx: .15, fy: 1.2, bx: .05, by: 1.15, lean: -.4, hx: -.2, twist: 0, ffx: .45, fbx: -.45 },
  s1w: { bx: -.55, by: 1.75, fx: .3, lean: -.25, twist: 1 }, s1s: { bx: 1.15, by: 1.55, lean: .38, twist: -1, hx: .1 }, s1b: { fx: 1.15, fy: 1.5, lean: .32, twist: 1, hx: .1 },
  s2w: { hy: .78, lean: .3, fx: -.15, fy: 1.1, bx: -.3, by: 1.1 }, s2s: { bx: 1.12, by: 1.35, lean: .45, twist: -.9, hx: .15, fx: .1 }, s2b: { fx: 1.12, fy: 1.5, lean: .4, twist: .9, hx: .15, bx: .1 },
  s3w: { fx: .3, fy: 1.95, bx: -.1, by: 2.05, head: -.25, lean: -.12, hy: .97 }, s3s: { fx: .7, fy: 2.2, bx: .5, by: 2.3, lean: .1, head: -.1, sq: 1.08 }, s3b: { fx: 1.1, fy: .8, bx: 1.05, by: .95, lean: .6, hx: .25 },
  idle: {}, block: { hx: -.1, hy: .82, lean: -.16, fx: .4, fy: 1.6, bx: .34, by: 1.36, bz: .16, head: .16, ffx: .38, fbx: -.4, eye: 1.05 },
  dash: { lean: .62, hx: .08, hy: .86, fx: -.3, fy: 1.1, bx: -.42, by: 1.16, head: -.4, eye: .8 }, back: { lean: -.22, hx: -.08, hy: 1, fx: .5, fy: 1.55, bx: .42, by: 1.35, ffx: .42, ffy: .3, fbx: -.05, fby: .2, y: .1, eye: 1.25 },
  charge: { hx: -.12, hy: .78, lean: -.3, twist: -.9, bx: -.62, by: 1.72, fx: .4, fy: 1.2, head: .25, ffx: .38, fbx: -.36, sq: .93, eye: .6 }, Hs: { hx: .32, hy: .78, lean: .5, twist: 1.1, bx: 1.02, by: .62, bz: 0, fx: .5, fy: .8, head: -.3, ffx: .5, fbx: -.4, sq: 1.06 },
  L1w: { twist: -.2, fx: .05, fy: 1.42, lean: 0 }, L1s: { twist: 1, fx: 1.12, fy: 1.52, lean: .28, hx: .1, bx: .1 },
  L2w: { twist: .7, bx: -.25, by: 1.4, lean: .05 }, L2s: { twist: -.95, bx: 1.14, by: 1.48, bz: -.1, lean: .32, hx: .14, fx: .1 },
  L3w: { ffx: .1, ffy: .5, lean: -.12, hy: .98 }, L3s: { ffx: 1.22, ffy: 1.05, lean: -.42, hy: 1, fx: .1, bx: -.3, by: 1.5 },
  L4w: { hy: .7, lean: .4, bx: -.1, by: .7, twist: .8 }, L4s: { hy: 1.05, lean: -.14, bx: .72, by: 1.98, bz: -.05, twist: -.8, head: -.35, sq: 1.08 },
  Mw: { lean: .5, bx: -.45, by: 1.4, fx: .3, twist: .8 }, Ms: { lean: .62, hx: .24, bx: 1.18, by: 1.36, bz: -.05, twist: -1.1, fx: -.2, fy: 1.2, ffx: .55, fbx: -.5 },
  Ew: { lean: -.34, twist: 1.3, bx: -.72, by: 1.7, hx: -.1, fx: .55, head: .3, ffx: .32, ffy: .22 }, Es: { lean: .58, hx: .32, twist: -1.3, bx: 1.34, by: 1.28, bz: -.1, fx: -.5, fy: 1.5, ffx: .6, fbx: -.52, sq: 1.05 },
  shovew: { lean: -.1, fx: .1, fy: 1.4, bx: .05, by: 1.35, hy: .82, twist: 0 }, shoves: { lean: .5, hx: .2, fx: 1.15, fy: 1.45, bx: 1.12, by: 1.3, bz: -.05, twist: 0, ffx: .5, fbx: -.5, sq: 1.05 },
  sweepw: { hy: .62, lean: .3, ffx: -.2, ffy: .1, bx: -.4, by: .8 }, sweeps: { hy: .52, lean: -.35, ffx: 1.25, ffy: .1, fbx: -.2, fx: -.2, fy: .9, bx: -.5, by: .35, head: -.2 },
  spinw: { hy: .75, twist: 1.6, lean: .2, bx: -.4, by: 1.3 }, spins: { hy: .9, twist: -1.7, lean: .35, hx: .3, bx: .95, by: 1.25, fx: -.6, fy: 1.4, y: .15 },
  air: { rot: .95, lean: -.35, fx: .7, fy: 1.9, bx: .3, by: 1.95, ffx: .5, ffy: .4, fbx: .1, fby: .28, head: -.5, eye: .15 }, splat: { rot: .12, lean: -.12, hx: -.18, fx: .3, fy: 1.95, fz: -.2, bx: .2, by: 1.9, bz: .3, head: -.5, sq: .9, ffx: .3, ffy: .16, fbx: -.05, fby: .16, eye: .1 },
  cw: { hy: .84, lean: .02, fx: .72, fy: 1.55, bx: -.15, by: 1.05, head: .1, twist: .9, eye: 1.7 }, cs: { lean: .42, hx: .22, fx: .85, fy: 1.95, bx: .8, by: 1.9, head: .12, eye: 2, sq: 1.08, twist: 0 },
  hit: { lean: -.55, head: -.5, hx: -.12, fx: .6, fy: 1.7, bx: .35, by: 1.6, eye: .15, fbx: -.42, ffx: .3, ffy: .14 }, hit2: { lean: -.18, head: -.02, hx: -.12, hy: .84, twist: -.9, fx: .3, fy: .95, bx: -.1, by: 1.15, ffx: .2, fbx: -.46, eye: .15 },
  /* the blow that fells somebody, held for as long as the fight holds its breath: folded round the fist, off his feet. And the give of a blow that met a guard */
  fell: { lean: .5, head: .3, hx: -.42, hy: .84, y: .14, fx: .8, fy: 1.44, bx: .6, by: 1.46, bz: .1, ffx: .28, ffy: .2, fbx: .1, fby: .12, twist: .2, eye: .1, sq: .96 }, blocked: { hx: -.24, hy: .72, lean: -.3, fx: .22, fy: 1.46, bx: .16, by: 1.24, bz: .12, head: .3, ffx: .34, fbx: -.46, eye: .5, sq: .94 },
  stun: { lean: .22, head: .35, fx: .12, fy: .82, bx: .02, by: .8, twist: 0, eye: .5, hy: .86 }, down: { rot: 1.5, y: .2, hx: 0, lean: -.05, fx: .3, fy: 1.95, bx: .1, by: 1.95, ffx: .16, ffy: .1, fbx: -.1, fby: .02, eye: .12, head: -.2 },
  /* the second half of lying down: he sits up over his own hips, knees in, before he stands */ rise: { rot: .1, y: .03, hx: -.62, hy: .34, lean: -.12, head: .2, fx: -.05, fy: .75, bx: -.8, by: .16, ffx: .16, fbx: -.12, eye: .8 },
    up: { hy: .6, lean: .8, fx: .3, fy: .5, bx: -.1, by: .55, head: -.3 }, win: { fx: .5, fy: 2.35, bx: -.4, by: 2.35, lean: -.08, hy: 1, head: -.25, twist: 0, sq: 1.03 }
};
export const BASE_POSE = {
  puppet: upright, stack: upright,
  bird: { hx: -.12, hy: .74, lean: -.12, nx: .4, ny: 1.6, kink: 0, head: .12, yaw: 0, beak: 0, puff: 1, wx: -.52, wy: .84, wd: 0, wo: 0, ffx: .16, ffy: 0, fbx: -.18, fby: 0, y: 0, rot: 0, sq: 1, eye: 1 },
  block: { hx: 0, hy: .16, lean: .06, shear: 0, twist: 0, yaw: -.62, fat: 0, poke: 0, py: .7, pup: 0, mouth: .1, ffx: .2, ffy: 0, fbx: -.24, fby: 0, y: 0, rot: 0, sq: 1, eye: 1 }
};
export const POSES = {
  puppet: Object.assign({}, up, {
    /* he hardly minds. His head is knocked round and nothing else is, and then he looks at whoever did it. A heavy lifts him stiff as a board, still looking, and he goes over the same way */
    snap: { lean: -.02, head: -.5, hx: -.03, eye: .5, twist: .15 }, reel: { lean: -.1, head: .14, yaw: .3, hx: -.08, twist: .1, eye: 1.3 }, reel2: { lean: -.06, head: -.12, yaw: -.35, hx: -.08, twist: -.25, eye: .75 },
    fell: { rot: .16, y: .16, lean: -.04, hx: -.14, hy: 1, head: .55, fx: .24, fy: .8, bx: -.16, by: .8, ffx: .1, ffy: .06, fbx: -.06, fby: .03, eye: 1.3, twist: 0 }, down: { rot: 1.5, y: .2, hx: 0, hy: .98, lean: 0, head: 0, fx: .2, fy: .84, bx: -.02, by: .84, ffx: .08, ffy: .06, fbx: -.05, fby: .04, eye: 1.2, twist: 0 },
    /* and up again like a board on a hinge, nobody helping */ rise: { rot: .62, y: .06, hx: 0, hy: .98, lean: 0, head: .1, fx: .2, fy: .84, bx: -.02, by: .84, ffx: .05, ffy: .03, fbx: -.05, fby: .03, eye: 1.3 }, up: { hx: 0, hy: 1, lean: .02, head: .12, fx: .2, fy: .84, bx: -.02, by: .84, eye: 1.3 },
    blocked: { hx: -.16, hy: .78, lean: -.22, fx: .3, fy: 1.5, bx: .24, by: 1.3, head: .2, ffx: .36, fbx: -.42, eye: 1.3 },
    idle: { fx: .4, fy: 1.32, bx: .3, by: 1.1, lean: .16, head: .1 },
    s1w: { lean: -.12, fx: -.1, fy: 1.75, bx: -.1, by: 1.75, eye: .4, head: .2 }, s1s: { lean: .3, fx: .95, fy: 1.68, bx: .95, by: 1.5, eye: 1.7, head: -.1, hx: .1 },
    s2w: { bx: .28, by: 1.9, lean: -.22, head: -.55, fx: .2 }, s2s: { bx: 1.1, by: 1.5, lean: .4, twist: -.8, eye: 1.4 }, s2b: { fx: 1.1, fy: 1.6, lean: .45, twist: 1, eye: 1.4 },
    s3w: { lean: -.1, fx: .55, fy: .7, bx: -.5, by: .7, head: .5, eye: .1 }, s3s: { lean: .1, fx: .8, fy: 2.2, bx: .3, by: 2.3, head: -.2, eye: 1.8, sq: 1.1 }, s3b: { lean: .7, hx: .3, fx: 1.2, fy: .7, bx: 1.2, by: .9, eye: 1.8 },
    win: { fx: .15, fy: 1.35, bx: .15, by: 1.5, lean: -.12, head: -.3, eye: 1.7 } }),
  stack: Object.assign({}, up, {
    cw: { sq: .42, hy: .7, lean: .2, fx: .3, fy: .6, bx: .1, by: .6, head: .7, eye: .1 }, cs: { sq: 1.22, hy: 1.02, fx: .6, fy: 2.3, bx: .1, by: 2.4, lean: .15, y: .12, head: -.2, eye: 1.4 },
    L1s: { twist: .8, fx: 1.05, fy: 1.7, lean: .2, hx: .1, bx: -.2 }, L2w: { hy: .8, bx: .1, by: .7 }, L2s: { hy: .82, bx: 1.05, by: .85, twist: -.7, lean: .42, hx: .12 }, L3w: { twist: 1.3 }, L3s: { twist: -1.4, bx: 1.05, by: 1.35, fx: 1.0, fy: 1.7, lean: .3, hx: .15 }, L4w: { ffx: .1, ffy: .4, lean: -.1 }, L4s: { ffx: 1.1, ffy: .55, lean: -.3, bx: -.3, by: 1.5 },
    idle: { fx: .4, fy: 1.36, bx: .3, by: 1.2 },
    s1w: { bx: -.6, by: 1.8, fx: -.4, fy: 1.7, lean: -.25 }, s1s: { bx: 1.1, by: 1.6, lean: .35, twist: -.9 }, s1b: { fx: 1.1, fy: 1.6, lean: .35, twist: .9 },
    s2w: { lean: .5, fx: -.2, bx: -.3, hy: .82 }, s2s: { lean: .5, bx: 1.1, by: 1.3, fx: .3, fy: 1.1, twist: -.8, hx: .12 }, s2b: { lean: .5, fx: 1.1, fy: 1.05, bx: .3, by: 1.4, twist: .8, hx: .12 },
    s3w: { bx: .4, by: 2.4, fx: .3, fy: 1.2, head: -.4, lean: -.1 }, s3s: { fx: .1, fy: 1.9, bx: .1, by: 1.9, lean: -.3, eye: .1, hy: .78 }, s3b: { fx: .5, fy: 1.5, bx: .5, by: 1.6, hy: .84 } }),
  bird: {
    idle: {}, block: { hx: -.16, hy: .62, nx: -.14, ny: 1.76, head: .12, wx: .66, wy: 1.28, wo: .02, lean: -.34, eye: 1.2, kink: .16, ffx: .34, fbx: -.34 }, dash: { lean: .16, nx: .36, ny: 1.36, head: .22, kink: .1, wx: -.75, wy: 1.05, wo: .25, beak: .15 } /* she runs in with the neck drawn back and only lets it go at the end */, back: { nx: .3, ny: 1.8, wx: -.1, wy: 1.7, wo: .4, y: .22, ffy: .12, fby: .16, eye: 1.3, beak: .4 },
    charge: { nx: -.35, ny: 1.55, head: -.2, wx: -.5, wy: 1.75, wo: .45, lean: -.4, hy: .66, sq: .93, eye: .6 }, Hs: { nx: 1.15, ny: .72, head: .5, wx: .55, wy: .45, wo: .15, lean: .4, hx: .1, beak: .3 },
    L1w: { nx: .1, ny: 1.75, head: -.1 }, L1s: { nx: 1.38, ny: 1.42, head: .15, beak: .7, lean: .1 }, L2w: { wx: -.4, wy: 1.5, wo: .25, nx: .25 }, L2s: { wx: 1.0, wy: 1.2, wo: -.12, nx: .3, ny: 1.55, lean: .1, hx: .05 },
    L3w: { nx: .05, ny: 1.85, head: -.3 }, L3s: { nx: 1.32, ny: 1.05, head: .5, beak: .8, lean: .2 }, L4w: { wx: -.3, wy: .5, wo: .3, lean: .1, hx: -.06 }, L4s: { wx: 1.02, wy: 1.7, wo: -.05, nx: .3, ny: 1.8, lean: -.08, hx: .14, sq: 1.06 },
    Mw: { nx: .22, ny: 1.3, head: .3, kink: .14, wx: -.7, wy: 1.2, wo: .3, lean: .06, hx: -.1 }, Ms: { nx: 1.45, ny: .98, head: 0, beak: .6, wx: -.85, wy: 1.05, wo: .35, lean: .26, hx: .12 }, Ew: { nx: -.4, ny: 1.75, head: -.6, wx: -.4, wy: 1.8, wo: .5, lean: -.35, y: .1 }, Es: { nx: 1.42, ny: 1.15, head: .4, wx: .85, wy: .9, wo: 0, lean: .32, hx: .15, beak: 1, sq: 1.05 },
    s1w: { nx: -.1, ny: 1.75, head: -.7, puff: 1.35, wx: -.45, wy: 1.25, wo: .3, eye: .3 }, s1s: { nx: 1.25, ny: 1.35, head: -.05, beak: 1.5, puff: .85, lean: .2, wx: -.6, wy: 1.5, wo: .5, eye: 1.5 },
    s2w: { wx: -.5, wy: 1.8, wo: .5, lean: -.4, y: .25, nx: .3, ny: 1.7 }, s2s: { wx: .95, wy: 1.35, wo: 0, wd: -.7, lean: -.25, y: .28, nx: .15, ny: 1.7, beak: .8, ffx: .5, ffy: .3 }, s2b: { wx: .85, wy: .75, wo: .05, wd: .8, lean: -.2, y: .3, nx: .25, ny: 1.65, beak: .4 },
    s3w: { nx: .3, ny: 2.05, head: -.9, beak: 1.4, wx: -.6, wy: 1.7, wo: .6, puff: 1.2 }, s3s: { nx: 1, ny: 1.7, head: 0, beak: 1, wx: .8, wy: 1.5, wo: .1 }, s3b: { nx: .7, ny: 1.85, head: -.2, beak: .5, wx: .7, wy: 1.4 },
    hookw: { nx: 1.45, ny: 1.2, head: .6, lean: .25, beak: .9 }, hooks: { nx: .15, ny: 1.35, head: .9, lean: -.35, kink: .25, wx: -.3, wy: 1.5, wo: .4, hx: -.15 }, flapw: { wx: -.4, wy: 1.8, wo: .5, hy: .6 }, flaps: { wx: .95, wy: 1.0, wo: 0, lean: -.45, y: .35, ffx: .75, ffy: .45, fbx: .55, fby: .35, nx: .1, ny: 1.75, beak: 1 },
    air: { rot: 1.1, nx: .1, ny: 1.75, head: -.6, wx: .2, wy: 1.5, wo: .6, ffx: .5, ffy: .3, fbx: .3, fby: .2, eye: .12, beak: 1 }, splat: { rot: .35, hx: -.3, nx: .1, ny: 1.8, head: -.9, wx: -.1, wy: 1.6, wo: .7, ffx: .4, ffy: .3, fbx: .2, fby: .2, eye: .1, beak: 1.2, sq: .85 },
    cw: { hy: .46, lean: .3, nx: .85, ny: .42, head: .1, eye: 1.4, wx: -.7, wy: .5, wo: .15, sq: .9 }, cs: { nx: 1.4, ny: .9, head: .3, beak: 1.3, lean: .25, hx: .15, wx: -.6, wy: 1.5, wo: .4 },
    hit: { nx: -.35, ny: 1.55, head: -.9, eye: .15, beak: .9, wx: .5, wy: 1.15, wo: .7, lean: -.4, hx: -.2 }, hit2: { nx: .04, ny: 1.18, head: -.25, eye: .15, beak: .7, wx: -.3, wy: 1.2, wo: .45, lean: -.15, hx: -.18, kink: .2 },
    /* hit, she is all open: the neck cracks back like a whip, then over the other way, bill wide and both wings thrown out to the sides. Behind her guard she is all shut: bill closed, wings folded across her front */
    snap: { nx: -.5, ny: 1.62, head: -1.25, eye: .15, beak: 1, wx: .1, wy: 1.35, wo: .75, lean: -.2, hx: -.08, kink: .1 }, reel: { nx: -.16, ny: 1.5, head: .62, eye: .15, beak: .9, wx: -.12, wy: 1.62, wo: .85, lean: -.34, hx: -.22, kink: .5, ffx: .3, fbx: -.3 }, reel2: { nx: -.3, ny: 1.42, head: -.5, yaw: .85, eye: .2, beak: 1, wx: .05, wy: 1.2, wo: .9, lean: -.3, hx: -.2, kink: .55, ffx: .3, fbx: -.3 },
    fell: { hx: -.42, hy: .92, y: .2, lean: .3, nx: .5, ny: .96, head: .62, eye: .1, beak: 1.05, wx: .4, wy: 1.5, wo: .8, kink: .1, ffx: .5, ffy: .3, fbx: .3, fby: .22, puff: .92 }, blocked: { hx: -.26, hy: .56, nx: -.24, ny: 1.6, head: .3, wx: .52, wy: 1.16, wo: -.02, lean: -.44, eye: .55, kink: .34, ffx: .3, fbx: -.42 },
    stun: { nx: .62, ny: .98, head: .8, eye: .5, wx: -.35, wy: .4, wo: .1, beak: .4 },
    down: { rot: 2.78, y: 1.17, nx: .72, ny: 1.24, head: .1, wx: .2, wy: 1.14, wo: .7, ffx: .35, ffy: .12, fbx: .2, fby: .05, eye: .12, beak: .6 }, rise: { rot: .95, y: .06, hy: .62, nx: .3, ny: 1.5, head: .2, wx: -.35, wy: .5, wo: .55, ffx: .5, ffy: .3, fbx: .35, fby: .2, eye: .7, beak: .1 }, up: { hy: .5, nx: .5, ny: 1, wx: -.2, wy: .3, wo: .3 }, win: { nx: .25, ny: 1.95, head: -.6, beak: 1, wx: -.2, wy: 1.85, wo: .5 } },
  block: {
    idle: {}, block: { sq: .84, fat: .16, lean: -.08, eye: .3, mouth: 0 }, dash: { lean: .42, shear: .18, sq: .92, y: .06, mouth: .5 }, back: { lean: -.3, y: .28, sq: 1.12, eye: 1.3, mouth: .5, ffy: .05, fby: .1 },
    charge: { sq: .68, fat: .24, lean: -.28, eye: .5, mouth: 0 }, Hs: { lean: .75, sq: 1.12, shear: .3, y: .02, hx: .12, mouth: 1.2 },
    L1w: { poke: -.18, py: .85, lean: -.06 }, L1s: { poke: 1.02, py: .85, lean: .12, twist: -.3 }, L2w: { poke: -.18, py: .5, twist: .4 }, L2s: { poke: 1.02, py: .5, lean: .16, twist: .35 }, L3w: { lean: -.3 }, L3s: { lean: .95, sq: 1.03, hx: .1, mouth: .4 }, L4w: { sq: .78, py: .3 }, L4s: { poke: .85, pup: .7, py: .9, sq: 1.16, y: .1, lean: .05 },
    Mw: { lean: .35, sq: .85 }, Ms: { hx: .42, lean: .2, fat: .12, sq: .98, mouth: .5, shear: .2 }, Ew: { twist: -1.2, lean: -.25, sq: .85 }, Es: { twist: 1.1, poke: 1.15, py: .8, lean: .35, hx: .2, mouth: 1 },
    s1w: { sq: .62, fat: .26, eye: .5 }, s1air: { y: 1.5, sq: 1.15, rot: -.7, mouth: 1, eye: 1.4 }, s1s: { rot: -1.4, y: .45, sq: .72, hx: -.35, fat: .2, eye: .2 },
    s2w: { sq: .8, fat: .2, mouth: 0, lean: -.2, eye: .4 }, s2s: { lean: .4, mouth: 2, sq: 1.08, poke: .25, py: .7 }, s2b: { lean: .15, mouth: 1.3, sq: .95 },
    s3w: { sq: 1.1, eye: .3 }, s3s: { sq: .7, fat: .2 }, s3b: { sq: .82, fat: .14, mouth: 1 },
    shovew: { sq: .75, fat: .25, lean: -.2 }, shoves: { sq: 1.05, fat: .22, lean: .4, hx: .35, mouth: 1 }, popw: { sq: .55, fat: .3 }, pops: { sq: 1.4, y: .15, lean: .15, hx: .2, mouth: 1.1, eye: 1.4 },
    air: { rot: .9, sq: 1.12, eye: .15, mouth: 1 }, splat: { rot: .1, sq: 1.15, fat: .3, lean: -.1, hx: -.1, eye: .1, mouth: .8 }, cw: { poke: -.62, py: .85, lean: -.3, sq: .9, fat: .2, eye: 1.5, mouth: .8 }, cs: { poke: .95, py: .85, lean: .45, sq: 1.12, hx: .2, mouth: 1.4 },
    hit: { lean: -.55, sq: .92, eye: .15, mouth: .7, twist: .3 }, hit2: { sq: .7, fat: .22, lean: -.15, eye: .15, mouth: .5, twist: -.3 }, stun: { lean: .28, sq: .86, eye: .45, mouth: .35 }, down: { rot: 1.45, y: .42, sq: .86, eye: .12, mouth: .3 }, up: { sq: .7, fat: .2 }, win: { sq: 1.12, y: .1, mouth: 1.2, eye: .6 } }
};
/* The live fighter in, the pose name and spring settings out. The one place rules time becomes body time. */
/* Where a joke needs its poses in a set order, the fighter says so here: t is the show's own tick */
const BEATS = { dracula: {
  s1: (t, m) => t < m.su - 1 ? { key: t % 12 < 6 ? 's1w' : 's1w2', k: 620, z: .7 } : t < m.su + 9 ? { key: 's1s', k: 1500, z: .72 } : t < m.su + 24 ? { key: 's1b', k: 260, z: .6 } : null,
  s2: t => t < 14 ? { key: 's2w', k: 260, z: .7 } : t < 57 ? { key: 's2s', k: 300, z: .7 } : t < 73 ? { key: 's2b', k: 420, z: .6 } : t < 77 ? { key: 'hit', k: 1200, z: .5 } : t < 90 ? { key: 's2s', k: 260, z: .6 } : null,
  s3: t => t < 22 ? { key: 's3w', k: 110, z: .8 } : t < 34 ? { key: 's3l', k: 200, z: .7 } : t < 58 ? { key: 's3s', k: 900, z: 1 } : t < 69 ? { key: 's3r', k: 210, z: .8 } : t < 77 ? { key: 'bitew', k: 700, z: .55 } : t < 80 ? { key: 'bites', k: 900, z: .6 } : t < 140 ? { key: 's3s', k: 300, z: .9 } : { key: 's3b', k: 420, z: .5 } } };
/* How a blow is carried, all in one table. lead is how many ticks before it can land the body starts to go, k and z are the spring (stiffness, below 1 it swings past and comes back).
   A blow goes wind up, blow, follow through, home. A struck body goes struck, sinking out of it, home. Nothing ever has to cross its whole reach in one picture. */
export const CARRY = { thrown: { k: 700, z: .5, share: .85 }, cue: { k: 170, z: .8 }, gather: { k: 460, z: .85 }, wind: { k: 760, z: .8 }, lead: { L: 3, U: 4, M: 3, E: 4, H: 4, R: 4 }, blow: { k: 1250, z: .62 }, big: { k: 980, z: .6 }, hold: 2, holdBig: 6, through: { k: 150, z: .62, share: .5 }, home: { k: 110, z: .72 }, hit: { k: 760, z: .5, t: 7 }, sink: { k: 95, z: .6, share: .55 } };
/* a pose part of the way from standing at ease to another one, made the first time it is asked for */
const part = (f, key, share) => { const P = POSES[f.def.rig], n = key + '~' + share, to = P[key]; if (!to) return 'idle'; if (!P[n]) { const b = Object.assign({}, BASE_POSE[f.def.rig], P.idle), q = P[n] = {}; for (const i in Object.assign({}, b, to)) { const a = b[i], c = i in to ? to[i] : BASE_POSE[f.def.rig][i]; q[i] = typeof a === 'number' && typeof c === 'number' ? a + (c - a) * share : c; } } return n; };
/* the same blow taken on the other shoulder: his own second pose where he has one, else the first with the arms changed over */
const other = (f, key) => { const P = POSES[f.def.rig], n = key + '2', q = P[key]; if (!P[n]) { const b = Object.assign({}, BASE_POSE[f.def.rig], P.idle, q); P[n] = Object.assign({}, q, { twist: -(q.twist || 0), fx: b.bx, fy: b.by, bx: b.fx, by: b.fy }); } return n; };
export function animOf(w, f) {
  const o = w.f[1 - f.i], m = f.mv, t = f.t;
  if (w.cine) { const c = w.cine; if (c.i === f.i) { if (BEATS[f.id]) return BEATS[f.id].s3(c.t); const h = c.m.hits, n = h.filter(x => c.t >= x - 5).length; return n ? { key: n % 2 ? 's3s' : 's3b', k: 420, z: .55 } : { key: 's3w', k: 120, z: .7 }; } return c.t < c.m.hits[0] ? { key: 'stun', k: 90, z: .6 } : { key: f.st === 'down' ? 'down' : c.t % 16 < 8 ? 'hit' : 'hit2', k: 500, z: .4 }; }
  if (w.snap) { const c = w.snap, k = w.f[c.i].def.counter; if (c.i === f.i) return c.t < k.at - 3 ? { key: 'cw', k: 520, z: .6 } : c.t < k.at + 13 ? { key: 'cs', k: 1500, z: .5 } : { key: 'idle', k: 180, z: .6 }; if (c.t < k.at) return { key: 'Ms', k: 700, z: .8 }; }
  if (f.ready && (f.st === 'idle' || f.st === 'atk')) return { key: 'L' + ((f.st === 'atk' ? f.chain % 4 : 0) + 1) + 'w', k: CARRY.gather.k, z: CARRY.gather.z };   // the thumb is down: he is already drawing back
  if (f.cue && f.st === 'idle') return { key: f.cue.key, k: CARRY.cue.k, z: CARRY.cue.z };   // a rival about to open draws back slowly enough to be read
  if (f.st === 'atk') {
    const bt = m.cost && BEATS[f.id] && BEATS[f.id][f.mk], q = bt && bt(t, m); if (q) return q; let mk = f.mk; if (mk === 'L') mk = 'L' + (((f.chain - 1) % 4) + 1);
    if (m.cost) { const h = m.hits, a = m.su + h[0], n = h.filter(x => t >= m.su + x - 3).length; if (!n) return f.id === 'tofu' && f.mk === 's1' && t > 9 ? { key: 's1air', k: 190, z: .7 } : { key: mk + 'w', k: 200, z: .75 };
      if (t > m.su + h[h.length - 1] + 11) return { key: 'idle', k: 130, z: .55 }; return { key: h.length > 1 && n % 2 === 0 ? mk + 'b' : mk + 's', k: 760, z: .5 }; }
    if (f.done === 9) return { key: part(f, 'hit', CARRY.thrown.share), k: CARRY.thrown.k, z: CARRY.thrown.z };   // it met a clean block: the blow is thrown back, and he is open for as long as it looks
    if (mk[0] === 'R' || mk === 'D') mk = m.pose || 'E'; if (mk[0] === 'F') mk = POSES[f.def.rig][m.pose + 's'] ? m.pose : 'E';
    const C = CARRY, su = m.su, end = su + m.ac + (m.knock ? C.holdBig : C.hold), lead = Math.min(su - 1, Math.max(C.lead[m.fin ? 'E' : f.mk[0]] || 3, (m.early || 0) + 3) /* the arm is out by the first tick that counts */); if (t < su - lead) return { key: (mk === 'H' ? 'charge' : mk + 'w'), k: C.wind.k, z: C.wind.z };
    if (t < end) { const q = m.knock || f.mk[0] === 'R' ? C.big : C.blow; return { key: mk + 's', k: q.k, z: q.z }; }
    if (t < end + m.rc * .4) return { key: part(f, mk + 's', C.through.share), k: C.through.k, z: C.through.z }; return { key: 'idle', k: C.home.k, z: C.home.z };
  }
  if (f.st === 'hit' && f.dur < 900 && POSES[f.def.rig].snap) { /* the head goes first, the body goes after it while the head comes back over, then they sag and stand. Every second blow turns them the other way, and a heavy one lasts longer */
    const C = CARRY, big = f.dur >= 32 ? 1.6 : 1, key = f.seqHit % 2 ? other(f, 'reel') : 'reel'; return t < 3 * big ? { key: 'snap', k: 1500, z: .62 } : t < 9 * big ? { key, k: 620, z: .55 } : { key: part(f, key, C.sink.share), k: C.sink.k, z: C.sink.z }; }
  if (f.st === 'hit') { const key = f.seqHit % 2 && f.dur < 32 ? 'hit2' : 'hit' /* a heavy always throws the arms up and the head back */, C = CARRY; return t < C.hit.t || f.dur > 900 ? { key, k: C.hit.k, z: C.hit.z } : { key: part(f, key, C.sink.share), k: C.sink.k, z: C.sink.z }; }
  if (f.st === 'air') return { key: 'air', k: 150, z: .7 }; if (f.st === 'splat') return { key: 'splat', k: 600, z: .35 };
  if (f.st === 'stun') return { key: 'stun', k: 110, z: .45 };
  if (f.st === 'down' && f.dur - f.t < 20 && POSES[f.def.rig].rise) return { key: 'rise', k: 75, z: .85 };   // still felled by the rules, but already gathering himself
  if ((f.st === 'down' || f.st === 'ko') && f.t < 2 && w.stop > 0 && !(f.y > .05) && POSES[f.def.rig].fell) return { key: 'fell', k: 900, z: .6 };   // struck off his feet, and held there while time stands still
  if (f.st === 'down' || f.st === 'ko') return { key: 'down', k: 95, z: .55 };
  if (f.st === 'up') return { key: 'up', k: 130, z: .85 };
  if (f.st === 'win') return { key: 'win', k: 120, z: .4 };
  if (f.st === 'block' && (w.stop > 0 || Math.abs(f.kx) > .008) && f.t >= 99 && POSES[f.def.rig].blocked) return { key: 'blocked', k: 1300, z: .6 };   // the guard gives under the blow, then stands again
  return { key: f.st, k: f.st === 'block' ? 700 : f.st === 'dash' ? 420 : f.st === 'back' ? 480 : f.st === 'charge' ? 170 : 130, z: f.st === 'block' ? .7 : .58 };
}
