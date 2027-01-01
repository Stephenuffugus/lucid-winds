/* The Creature: how he stands and moves, and the plain body he wears until the clay one is here.
   He was made in pieces, so the pieces start one after another: hips, then chest, then the long arm, and the head last of all.
   head above 0 looks down, and he looks down at everybody. His front hand is a fine one, his near hand came from somebody who worked. */
import * as THREE from './vendor/three.module.min.js';
import { RIGS, HAT, GAIT, solid, ball, eyes, vec as V } from './rigs.js';
import { Doll } from './rigs2.js';
import './rigs3.js';
import { BASE_POSE, POSES, up, upright, BEATS } from './poses.js';
import './poses2.js';
import { SHOW } from './poses3.js';
import './finishshow.js';

GAIT.patch = { near: .22, late: .46, high: .08, lift: .3, top: .13, len: .17, slow: .14, lead: .06, toe: .55, land: .7, sink: .035, trip: .04, run: 1 };   // the longest stride of all of them, and the slowest

BASE_POSE.patch = Object.assign({}, upright, { hy: 1.04, lean: .17, head: .2, twist: .32, fx: .46, fy: 1.24, bx: .12, by: .92, bz: .12, ffx: .25, fbx: -.27, wrist: .7, jaw: 0, brow: 0 });
POSES.patch = Object.assign({}, up, {
  idle: {},
  dash: { lean: .5, hx: .1, hy: .94, fx: .5, fy: 1.16, bx: -.5, by: 1.0, head: -.1, twist: .6, ffx: .46, fbx: -.5 }, back: { lean: -.18, hx: -.1, hy: 1.06, fx: .62, fy: 1.5, bx: .5, by: 1.36, ffx: .44, ffy: .2, fbx: -.16, fby: .1, y: .06, head: .3, eye: 1.3 },
  /* he does not know how to guard. He puts both long arms in front of his face, as he did when they threw stones */
  block: { hx: -.12, hy: .9, lean: -.06, fx: .44, fy: 1.84, bx: .46, by: 1.58, bz: .1, head: .34, twist: .1, ffx: .36, fbx: -.42, eye: .8, wrist: .2 },
  blocked: { hx: -.28, hy: .82, lean: -.24, fx: .2, fy: 1.84, bx: .22, by: 1.56, bz: .14, head: .46, twist: .1, ffx: .36, fbx: -.5, eye: .35, sq: .94 },
  /* one: the fine hand comes down on them from above, like a hand on a shoulder that is much too heavy */
  L1w: { twist: -.45, fx: -.08, fy: 2.02, lean: -.04, head: .24, bx: .22, by: 1.0 }, L1s: { twist: 1.05, fx: 1.16, fy: 1.42, lean: .3, hx: .1, bx: -.24, by: .96, head: .22, ffx: .42 },
  /* two: the near arm swings up from his knee, a pendulum with a fist on it */
  L2w: { twist: .95, bx: -.62, by: .84, lean: .1, head: .1, fx: .5, fy: 1.3 }, L2s: { twist: -.35, yaw: -.5, bx: 1.18, by: 1.34, bz: -.05, lean: .34, hx: .16, fx: -.1, fy: 1.1, head: .1, ffx: .44, fbx: -.4 },
  /* three: the back of the long front arm, out flat, as one sends a branch aside */
  L3w: { twist: -1.05, fx: -.35, fy: 1.5, lean: .08, bx: .3, by: 1.0, head: .2 }, L3s: { twist: 1.15, fx: 1.22, fy: 1.58, fz: .1, lean: .22, hx: .16, bx: -.5, by: 1.06, head: .12, ffx: .46, fbx: -.44 },
  /* four: both of them together, straight down */
  L4w: { hy: 1.08, lean: -.16, fx: .12, fy: 2.3, bx: .04, by: 2.24, twist: 0, head: -.06, ffx: .3, fbx: -.3 }, L4s: { hy: .88, lean: .56, hx: .2, fx: 1.0, fy: 1.14, bx: .98, by: 1.0, bz: -.02, twist: 0, head: -.06, ffx: .5, fbx: -.46, sq: .96 },
  /* chin up: two fingers under the chin, and then the whole arm */
  Uw: { hy: .8, lean: .5, bx: .42, by: .62, twist: .5, fx: .3, fy: 1.06, head: -.12, ffx: .36, fbx: -.34 }, Us: { hy: 1.1, lean: -.02, hx: .1, bx: .92, by: 2.14, bz: 0, twist: -.25, yaw: -.55, fx: .02, fy: 1.04, head: .16, ffx: .4, fbx: -.26, sq: 1.06 },
  /* the blow out of a run: the forearm, held across, like a gate that is being shut */
  Mw: { lean: .1, hy: .96, bx: -.3, by: 1.5, fx: .2, fy: 1.2, twist: .9, head: .1, ffx: .3, fbx: -.34 }, Ms: { lean: .44, hx: .26, hy: .94, bx: 1.06, by: 1.5, bz: -.1, twist: -.4, yaw: -.5, fx: -.3, fy: 1.1, head: .06, ffx: .6, fbx: -.52 },
  Ew: { lean: -.22, twist: 1.25, bx: -.72, by: 1.5, hx: -.12, fx: .6, fy: 1.4, head: .2, ffx: .34, fbx: -.34 }, Es: { lean: .5, hx: .3, twist: -.5, yaw: -.5, bx: 1.3, by: 1.36, bz: -.1, fx: -.5, fy: 1.3, head: 0, ffx: .62, fbx: -.54, sq: 1.04 },
  /* the big one: the working hand goes up until it stops, and waits there for the rest of him */
  charge: { hx: -.16, hy: .96, lean: -.24, twist: .3, yaw: -.3, bx: -.46, by: 2.26, fx: .62, fy: 1.42, head: .34, ffx: .4, fbx: -.4, eye: .8, sq: .97 }, Hs: { hx: .32, hy: .8, lean: .62, twist: 1.1, bx: 1.06, by: .84, bz: 0, fx: .1, fy: .86, head: -.26, ffx: .58, fbx: -.46, sq: 1.04 },
  shovew: { lean: -.12, hy: .92, hx: -.1, fx: .14, fy: 1.56, bx: .1, by: 1.42, twist: 0, ffx: .32, fbx: -.34 }, shoves: { lean: .44, hx: .24, hy: .94, fx: 1.16, fy: 1.48, bx: 1.12, by: 1.32, bz: -.02, twist: 0, head: .1, ffx: .56, fbx: -.5, sq: 1.04 },
  sweepw: { hy: .78, lean: .4, twist: .9, bx: -.6, by: .62, fx: .4, fy: 1, ffx: .3, fbx: -.4 }, sweeps: { hy: .74, lean: .66, twist: -1, bx: 1.08, by: .42, bz: -.05, hx: .1, fx: -.3, fy: 1.1, head: -.2, ffx: .5, fbx: -.5 },
  spinw: { hy: .94, twist: 1.6, lean: .12, bx: -.5, by: 1.3, fx: .5, fy: 1.5 }, spins: { hy: 1, twist: -1.7, lean: .28, hx: .24, bx: 1.06, by: 1.4, fx: -.66, fy: 1.5, head: .1, ffx: .46, fbx: -.46 },
  thrustw: { fx: -.3, fy: 1.5, bx: .3, by: 1.2, lean: -.16, twist: -.9 }, thrusts: { fx: 1.36, fy: 1.5, bx: -.5, by: 1.2, lean: .4, hx: .28, twist: 1.1, ffx: .62, fbx: -.52 },
  lurew: { lean: -.14, hy: 1.08, head: .3, fx: .7, fy: 1.5, bx: .2, by: 1.4, twist: .2, eye: 1.5, brow: 1 },
  /* current company: he has them by both hands, and looks up, because he knows what is coming */
  holdw: { lean: .2, hx: .04, hy: .96, twist: 0, fx: .56, fy: 1.9, bx: .5, by: 1.84, bz: .2, head: .1, ffx: .36, fbx: -.34 }, holds: { lean: .12, hx: .2, hy: .98, twist: 0, fx: 1.06, fy: 1.5, bx: 1.02, by: 1.34, bz: .1, head: -.62, ffx: .5, fbx: -.4, eye: .3, jaw: .8, sq: 1.05 },
  /* the counter: he has caught the fist and is looking at it. Then he shakes the hand that was in it, with both of his */
  cw: { hy: 1, lean: -.1, hx: -.42, fx: .98, fy: 1.56, bx: .1, by: 1.0, twist: .8, head: .36, eye: 1.3, brow: 1, ffx: -.02, fbx: -.74 }, cs: { hy: .98, lean: .28, hx: -.22, fx: 1.0, fy: 1.22, bx: .98, by: 1.1, bz: 0, twist: .1, head: .24, eye: .9, jaw: .4, brow: 1, ffx: .12, fbx: -.6 },
  /* the three big ones */
  s1w: { hy: .98, lean: -.2, hx: -.1, fx: .1, fy: 2.28, bx: -.24, by: 2.2, bz: .16, twist: .1, head: .12, ffx: .36, fbx: -.4, eye: 1.1 }, s1s: { hy: .92, lean: .52, hx: .22, fx: 1.06, fy: 1.5, bx: 1.02, by: 1.36, twist: 0, head: -.1, ffx: .6, fbx: -.5, sq: 1.04 }, s1b: { hy: .96, lean: .42, hx: .18, twist: -1.1, bx: 1.24, by: 1.5, bz: 0, fx: -.34, fy: 1.2, head: 0, ffx: .56, fbx: -.5 },
  s2w: { hy: 1.08, lean: -.16, hx: 0, fx: .6, fy: 2.1, fz: -.2, bx: -.5, by: 2.06, bz: .3, twist: 0, head: -.66, eye: .2, jaw: .2, ffx: .24, fbx: -.24, sq: 1.03 }, s2s: { hy: .98, lean: .3, hx: .1, fx: 1.06, fy: 1.62, bx: .96, by: 1.4, bz: .1, twist: 0, head: .02, eye: 1.7, jaw: .9, ffx: .46, fbx: -.42, sq: 1.05 }, s2b: { hy: .92, lean: .2, hx: .04, fx: .82, fy: 1.86, bx: .76, by: 1.66, bz: .14, twist: .2, head: -.3, eye: .3, jaw: .5, ffx: .46, fbx: -.42, sq: .95 },
  /* his film: he leans into a wind nobody else has noticed, says a line to the sky, breaks the ice, watches the other one go up, and turns his face from the splash */
  s3l: { hy: 1.08, lean: -.12, hx: 0, fx: .72, fy: 1.78, bx: -.12, by: 1.0, bz: .14, twist: .3, head: -.5, brow: 1, eye: .9, jaw: .6, ffx: .26, fbx: -.24 }, s3c: { hy: 1.08, lean: -.06, hx: 0, fx: .3, fy: 1.02, bx: .66, by: 2.02, bz: .1, twist: -.2, head: -.52, eye: 1.3, ffx: .24, fbx: -.22 }, s3d: { hy: .92, lean: -.24, hx: -.16, fx: .5, fy: 1.86, bx: .4, by: 1.66, bz: .14, twist: .3, head: .3, yaw: .7, eye: .1, ffx: .34, fbx: -.44 }, s3e: { hy: 1.0, lean: .34, hx: .06, fx: .16, fy: 1.32, bx: -.42, by: 1.0, bz: .2, twist: .3, head: .34, eye: .5, ffx: .34, fbx: -.26 },
  s3w: { hy: 1.02, lean: .3, hx: 0, fx: .86, fy: 1.2, bx: .16, by: 1.42, bz: .1, twist: .5, head: .2, brow: 1, eye: .9, ffx: .3, fbx: -.3 }, s3s: { hy: 1.06, lean: -.12, hx: .06, fx: .5, fy: 2.3, bx: .34, by: 2.24, twist: 0, head: -.1, eye: 1.2, jaw: .4, ffx: .34, fbx: -.34, sq: 1.05 }, s3b: { hy: .82, lean: .74, hx: .24, fx: 1.06, fy: .8, bx: 1.02, by: .74, twist: 0, head: -.2, eye: .8, ffx: .56, fbx: -.5 },
  /* struck, his parts do not agree about it: the head goes one way, a shoulder another, and the arms arrive afterwards */
  snap: { lean: .02, head: -.72, yaw: .3, hx: -.06, hy: 1.02, eye: .15, jaw: .6, twist: .2, fx: .4, fy: 1.2, bx: .1, by: .96 }, reel: { lean: -.34, head: .34, yaw: .35, hx: -.2, hy: .94, twist: -.6, fx: .86, fy: 1.56, bx: .5, by: 1.24, bz: .3, eye: .2, jaw: .6, ffx: .3, ffy: .1, fbx: -.48 }, reel2: { lean: -.3, head: -.2, yaw: -.5, hx: -.2, hy: .92, twist: .7, fx: .5, fy: 1.1, bx: .72, by: 1.6, bz: .2, eye: .2, jaw: .6, ffx: .3, ffy: .1, fbx: -.48 },
  hit: { lean: -.5, head: -.42, hx: -.14, hy: .98, fx: .74, fy: 1.74, bx: .5, by: 1.56, eye: .15, jaw: .7, fbx: -.46, ffx: .3, ffy: .14 }, hit2: { lean: -.14, head: .1, hx: -.14, hy: .92, twist: -.9, fx: .44, fy: 1.0, bx: -.16, by: 1.14, ffx: .2, fbx: -.5, eye: .15, jaw: .4 },
  fell: { lean: .56, head: .34, hx: -.44, hy: .92, y: .14, fx: .96, fy: 1.4, bx: .78, by: 1.3, bz: .1, ffx: .36, ffy: .22, fbx: .14, fby: .14, twist: .2, eye: .1, jaw: .8, sq: .97 },
  air: { rot: .95, lean: -.3, fx: .86, fy: 1.9, bx: .4, by: 2.1, ffx: .56, ffy: .4, fbx: .1, fby: .28, head: -.3, eye: .15, jaw: .6 }, splat: { rot: .12, lean: -.1, hx: -.18, fx: .4, fy: 2.1, fz: -.2, bx: .24, by: 2.06, bz: .3, head: -.4, sq: .9, ffx: .3, ffy: .16, fbx: -.05, fby: .16, eye: .1 },
  stun: { lean: .34, hy: .94, hx: 0, head: .5, fx: .16, fy: .74, bx: .1, by: .68, twist: .1, eye: .45, jaw: .3 },
  /* felled, he lies as he was first laid out, hands on his breast, and he does not care for it */
  down: { rot: 1.5, y: .24, hx: 0, hy: 1.04, lean: 0, fx: .24, fy: 1.36, bx: .18, by: 1.26, bz: .02, ffx: .06, ffy: .05, fbx: -.05, fby: .03, head: 0, eye: .1, twist: 0 },
  rise: { rot: .1, y: .03, hx: -.64, hy: .36, lean: -.08, head: .36, fx: .1, fy: .66, bx: -.84, by: .16, ffx: .24, fbx: -.06, eye: .8 }, up: { hy: .72, lean: .74, fx: .36, fy: .52, bx: .02, by: .56, head: -.1 },
  /* after each blow the long arm goes on past the place (f), and then he takes the hand back to his coat and looks at it, as if somebody else had left it there (g) */
  L1f: { twist: 1.25, fx: .92, fy: .74, lean: .36, hx: .08, bx: -.3, by: 1.1, head: .3, ffx: .42 }, L1g: { twist: .5, fx: .34, fy: 1.42, lean: .1, hx: -.02, bx: .1, by: 1.0, head: .4, eye: .8 },
  L2f: { twist: -.5, yaw: -.5, bx: .84, by: 1.94, bz: 0, lean: .16, hx: .1, fx: -.2, fy: 1.16, head: -.06, ffx: .44, fbx: -.4 }, L2g: { twist: -.3, bx: .46, by: 1.5, bz: .06, lean: .08, fx: .3, fy: 1.1, head: .36, eye: .8 },
  L3f: { twist: 1.45, fx: .78, fy: 1.84, fz: -.3, lean: .1, hx: .12, bx: -.56, by: 1.2, head: .06, ffx: .46, fbx: -.44 }, L3g: { twist: .6, fx: .6, fy: 1.5, lean: .06, bx: 0, by: 1.04, head: .34, brow: .8 },
  L4f: { hy: .76, lean: .74, hx: .1, fx: .7, fy: .5, bx: .66, by: .42, bz: 0, twist: 0, head: -.3, ffx: .5, fbx: -.46, sq: .95 }, L4g: { hy: .96, lean: .3, fx: .5, fy: 1.1, bx: .44, by: 1.0, bz: .1, twist: 0, head: .4, eye: .8, brow: .8 },
  Uf: { hy: 1.14, lean: -.16, hx: .04, bx: .5, by: 2.4, bz: 0, twist: -.15, yaw: -.5, fx: .1, fy: 1.0, head: -.24, ffx: .36, fbx: -.24 }, Ug: { hy: 1.02, lean: .04, bx: .4, by: 1.7, bz: .08, twist: -.1, fx: .36, fy: 1.16, head: .1, eye: 1.2 },
  Mf: { lean: .34, hx: .2, hy: .92, bx: .64, by: 1.36, bz: -.2, twist: -.65, yaw: -.5, fx: -.44, fy: 1.2, head: .2, ffx: .56, fbx: -.46 }, Mg: { lean: .1, hy: 1, bx: .34, by: 1.3, bz: .1, twist: -.3, fx: .24, fy: 1.2, head: .36, eye: .8 },
  Ef: { lean: .52, hx: .22, twist: -.75, yaw: -.55, bx: .86, by: .92, bz: -.2, fx: -.6, fy: 1.44, head: .1, ffx: .6, fbx: -.5 }, Eg: { lean: .18, twist: -.3, bx: .44, by: 1.36, bz: .1, fx: .16, fy: 1.14, head: .42, brow: 1, eye: .8 },
  Hf: { hx: .24, hy: .72, lean: .78, twist: 1.3, bx: .66, by: .3, bz: 0, fx: -.1, fy: .9, head: -.34, ffx: .56, fbx: -.46, sq: .95 }, Hg: { hy: .94, lean: .28, twist: .2, bx: .44, by: 1.2, bz: .1, fx: .5, fy: 1.32, head: .44, brow: 1.2, eye: .8 },
  s1f: { hy: .88, lean: .54, hx: .12, fx: .7, fy: .7, bx: .84, by: .74, twist: -.5, head: -.16, ffx: .56, fbx: -.5 }, s1g: { hy: 1, lean: .14, fx: .5, fy: 1.3, bx: .42, by: 1.16, bz: .12, twist: .1, head: .36, eye: .9 },
  s2f: { hy: .84, lean: .5, hx: .06, fx: .5, fy: .7, bx: .44, by: .6, bz: .1, twist: .1, head: .3, eye: .4, jaw: .4, ffx: .46, fbx: -.42, sq: .95 }, s2g: { hy: 1.02, lean: .04, fx: .42, fy: 1.1, bx: .2, by: 1.0, twist: .2, head: -.2, eye: .9, jaw: .2 },
  /* he has won, and would much rather have been asked to stay: a hand on his heart, and the other held out */
  win1: { hy: 1, lean: .2, hx: -.06, fx: .6, fy: 1.42, bx: .54, by: 1.28, bz: .16, twist: .1, head: .5, brow: 1, eye: .75 }, win2: { hy: .9, lean: .4, hx: .06, fx: .98, fy: 1.02, bx: .14, by: 1.3, bz: .1, twist: .7, head: .16, brow: 1.3, eye: .9, ffx: .44, fbx: -.34 },
  win3: { hy: 1.08, lean: 0, fx: .46, fy: 2.1, bx: .18, by: 1.42, bz: .08, twist: .4, head: .06, brow: 1, eye: 1.2, jaw: .3 }, win4: { hy: 1.06, lean: .02, fx: .74, fy: 2.02, bx: .18, by: 1.42, bz: .08, twist: .4, head: .12, brow: 1, eye: 1.1, jaw: .2 },
  win: { hy: 1.06, lean: .06, twist: .5, fx: .86, fy: 1.5, bx: .18, by: 1.42, bz: .08, head: .1, brow: 1.2, eye: .9 },
  /* the change of sides */
  sldip: { hy: .84, lean: .46, hx: .1, fx: .78, fy: 1.24, bx: .74, by: 1.16, bz: .14, twist: 0, head: -.1, ffx: .4, fbx: -.34 }, sllift: { hy: 1.1, lean: -.04, hx: .04, fx: .3, fy: 2.36, bx: .22, by: 2.3, bz: .1, twist: 0, head: -.44, ffx: .26, fbx: -.24, eye: 1.2, sq: 1.06 },
  slover: { hy: 1.04, lean: -.3, hx: .1, fx: -.5, fy: 2.1, bx: -.56, by: 2.0, bz: .1, twist: 0, head: -.36, ffx: .32, fbx: -.24, eye: 1.2 }, slset: { hy: .9, lean: -.34, hx: .16, fx: -.84, fy: 1.5, bx: -.9, by: 1.4, twist: 0, head: -.1, ffx: .34, fbx: -.3 },
  slsorry: { hy: .96, lean: .46, hx: -.06, fx: .52, fy: 1.0, bx: .18, by: 1.4, bz: .06, twist: .4, head: .2, brow: 1.3, eye: .7, ffx: .26, fbx: -.3 }
});
/* whatever the two men in long clothes can both be asked to do, he can be asked too */
for (const k in POSES.count) if (k in POSES.puppet && !(k in POSES.patch) && !/~|^(reel|hit)22?$/.test(k)) POSES.patch[k] = Object.assign({}, POSES.puppet[k]);
/* held up in the air by the arms, like somebody small */
for (const k in POSES) if (!('aloft' in POSES[k])) POSES[k].aloft = k === 'bird' ? { hy: .78, lean: -.06, nx: .3, ny: 1.55, head: .7, beak: .4, eye: 1.8, wx: -.3, wy: 1.5, wo: .9, ffx: .1, ffy: .1, fbx: -.14, fby: .04 } : { hy: .96, lean: 0, head: .4, fx: .46, fy: 1.66, bx: .34, by: 1.6, bz: .3, twist: 0, eye: 1.8, jaw: .5, ffx: .14, ffy: .12, fbx: -.14, fby: .06 };
SHOW.monster = { me: [[6, 'sldip', 760, .7], [17, 'sllift', 620, .68], [24, 'slover', 420, .8], [30, 'slset', 620, .75], [44, 'slsorry', 300, .7], [99, 'idle', 200, .7]], foe: [[3, 'Ms', 700, .8], [27, 'aloft', 620, .5], [99, 'slhuh', 260, .6]] };

const SKIN = 0xe0c67c, FINE = 0xeedca6, COAT = 0x3c6b78, HAIR = 0x1d1a22;
class Patch extends Doll {
  constructor(s, f) {
    super(s, f, { size: 1.22, coat: COAT, sleeve: COAT, leg: 0x5a4a40, shoe: 0x3a2a24, hand: FINE, handR: .1, skirt: [.3, .25], hem: .46, rad: [[.2, .22], [.2, .3], [.09, .1]], armR: [.095, .075], armL: .45, legL: .53, legR: .08, b: { spine: .54, neck: .16, shoulder: .31, leg: .53 }, up: .26 });
    this.gait = GAIT.patch; this.tall = .8; const sk = this.mat(SKIN), hr = this.mat(HAIR), h = this.head;
    /* the coat belonged to somebody shorter: it ends above the knee and the sleeves end half way down the forearm */
    this.torso.paint(u => u < .06 ? 0x2a4b55 : u > .9 ? SKIN : COAT); this.arms.forEach((a, i) => a.paint(u => u > .74 ? (i ? SKIN : FINE) : u > .68 ? 0x2a4b55 : COAT)); this.legs.forEach(l => l.paint(u => u > .72 ? SKIN : 0x5a4a40));
    this.hands[1].children[0].material = sk; this.hands[1].children[0].scale.setScalar(1.42); this.hands[1].children[1].material = sk; this.hands[1].children[1].scale.setScalar(1.3); const pin = ball(.045, this.mat(FINE), .1, -.02, .03); pin.scale.set(2, .7, .7); this.hands[0].add(pin);
    const k = ball(.215, sk); k.scale.set(.94, 1.32, .86); h.add(k); const jaw = ball(.14, sk, .05, -.2, 0); jaw.scale.set(1, .8, .9); h.add(jaw); h.add(ball(.05, sk, .215, -.03, 0, .012)); for (const q of [-1, 1]) { const c = ball(.055, sk, .15, -.06, q * .125, 0); h.add(c); }
    const br = solid(new THREE.CapsuleGeometry(.026, .2, 3, 8), hr, 0); br.rotation.x = 1.57; br.position.set(.19, .115, 0); h.add(br); this.brow = br; this.eye = eyes(h, .165, .05, 0, .05, .085, { white: 0xf7f1cf, pupil: .36, dark: 0x8fa6a0 });
    const lip = this.mouth = ball(.055, 0x16131a, .19, -.17, 0, 0); lip.scale.set(.5, .34, 1.2); h.add(lip); const cap = ball(.225, hr, -.055, .09, 0); cap.scale.set(.98, 1.18, 1.02); h.add(cap);
    this.locks = [-1.1, -.55, 0, .55, 1.1].map((z, i) => { const r = this.rope(7, .74 - Math.abs(z) * .1, [[.08, .08], [.085, .1], [.06, .07], [.015, .02]], hr, { stiff: .06, grav: 8 }); r.z0 = z; return r; });
    this.col = this.tube(0x2a4b55, 7, 12);
  }
  extras(p, b) { this.col.set([V(b.N.x - .02, b.N.y - .1, 0), V(b.N.x - .04, b.N.y + .06, 0)], [[.13, .17], [.16, .19]]); this.mouth.scale.set(.5, .34 + (p.jaw || 0) * .9, 1.2); this.brow.position.y = .115 + (p.brow || 0) * .03; }
  dangle(dt) { const d = this.f.dir, h = this.head; for (const r of this.locks) r.update(dt, h.localToWorld(V(-.13 + Math.abs(r.z0) * .1, .12 - Math.abs(r.z0) * .03, r.z0 * .17)), V(-.35 * d, -1, r.z0 * .2).normalize()); }
}
Object.assign(RIGS, { patch: Patch });
Object.assign(HAT, { patch: [-.05, .34, 0, .95] });
const ACT = [[0, 's3w', 90], [26, 's3l', 110], [58, 's3s', 200], [70, 's3b', 620], [86, 's3s', 260], [94, 's3b', 620], [106, 's3c', 130], [129, 's3d', 420], [148, 's3e', 130]];
/* he looks at his hands, then offers one to whoever is lying there, then finds a whole tent looking back at him, and waves */
const WON = [[0, 'win1', 110, .8], [44, 'win2', 90, .75], [96, 'win', 100, .7], [134, 'win3', 150, .6], [146, 'win4', 190, .6], [157, 'win3', 190, .6], [168, 'win4', 190, .6], [180, 'win', 80, .8]];
BEATS.monster = { win: t => { let a = WON[0]; for (const q of WON) if (t >= q[0]) a = q; return { key: a[1], k: a[2], z: a[3], own: 1 }; }, s3: t => { let a = ACT[0]; for (const q of ACT) if (t >= q[0]) a = q; return { key: a[1], k: a[2], z: a[2] > 400 ? .6 : .72 }; } };
/* being the other one in somebody's ending: the rows every two legged fighter shares */
for (const k of Object.keys(POSES.count)) if (/^f[a-z]/.test(k) && !POSES.patch[k] && ['puppet', 'gorgon', 'rider', 'squatch'].every(r => POSES[r][k])) POSES.patch[k] = POSES.count[k];
