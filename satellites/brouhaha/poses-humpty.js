/* Humpty Dumpty: how he stands and moves, and the plain body he wears until the clay one is here.
   He is one egg on two very short legs, so nothing in him bends but the legs: the whole of him tips, swings and arrives. The gloves go out fast and he follows them, always a little late and always with all of it.
   head: how far the shell tips on its own, over and above the lean. ty: the tie thrown about. Three blows send the egg itself: the belly bump, the long charge and the roll, and for the roll he truly goes round (turnover). */
import * as THREE from './vendor/three.module.min.js';
import { RIGS, HAT, GAIT, ball, solid, vec as V, cl } from './rigs.js';
import { Doll } from './rigs2.js';
import './rigs3.js';
import { BASE_POSE, POSES, up, upright, BEATS } from './poses.js';
import './poses2.js';
import { SHOW } from './poses3.js';
import './finishshow.js';

GAIT.humpty = { near: .09, late: .26, high: .07, lift: .2, top: .11, len: .05, slow: .2, lead: .02, toe: .35, land: .3, sink: .03, trip: .04, run: .7 };   // quick and very short: two steps for anybody else's one, and the egg dips at each

BASE_POSE.humpty = Object.assign({}, upright, { hy: .4, lean: .03, head: .02, twist: .12, fx: .68, fy: 1.06, fz: .0, bx: .6, by: .9, bz: .26, ffx: .14, fbx: -.13, wrist: 0, eye: 1, jaw: 0, brow: 0 });
POSES.humpty = Object.assign({}, up, {
  idle: {},
  /* the shell is off: he bounces, leans in and cannot wait */
  mad: { hy: .38, lean: .16, head: .04, fx: .8, fy: 1.2, fz: .02, bx: .66, by: 1.04, bz: .22, ffx: .18, fbx: -.17, eye: 1.3, brow: -1 },
  /* tried a crack with his glove. It is fine */
  fine: { lean: -.06, head: -.05, fx: .2, fy: .96, fz: -.34, bx: .5, by: 1.34, bz: .36, wrist: .5, eye: .7, brow: .7, twist: -.1 },
  dash: { lean: .34, hx: .05, hy: .37, head: .08, fx: .3, fy: .9, fz: -.44, bx: -.1, by: .86, bz: .5, ffx: .22, ffy: .1, fbx: -.2, eye: 1.1, twist: 0, brow: -.6 }, back: { lean: -.2, hx: -.08, hy: .4, head: -.06, fx: .76, fy: 1.2, fz: -.14, bx: .7, by: 1.1, bz: .28, ffx: .2, ffy: .1, fbx: -.16, eye: 1.3, twist: 0, brow: .5 },
  /* both gloves up before his face, and he sits down behind them */
  block: { hx: -.06, hy: .33, lean: .06, head: .06, fx: .56, fy: 1.24, fz: .1, bx: .6, by: 1.12, bz: .02, twist: 0, eye: .8, ffx: .2, fbx: -.2, brow: -.5 }, blocked: { hx: -.16, hy: .29, lean: -.1, head: -.04, fx: .5, fy: 1.22, fz: .08, bx: .54, by: 1.08, bz: .04, twist: 0, eye: .25, ffx: .24, fbx: -.24, sq: .93 },
  /* one: a straight near glove, quick, and the egg does not come with it */
  L1w: { twist: .5, lean: -.05, hx: -.05, bx: .2, by: 1.02, bz: .44, fx: .66, fy: 1.12, eye: 1.1 }, L1s: { twist: -.5, lean: .14, hx: .1, bx: 1.16, by: 1.2, bz: -.04, fx: .46, fy: 1.1, ffx: .26, fbx: -.18, brow: -.5 }, L1f: { twist: -.6, lean: .18, hx: .1, bx: 1.06, by: 1.14, bz: .0, fx: .46, fy: 1.1, ffx: .26 }, L1g: { twist: .0, lean: .04, bx: .7, by: 1.0, bz: .22, fx: .62 },
  /* two: the far one, over the top, and it pulls him up on his toes */
  L2w: { twist: -.5, lean: -.04, hx: -.03, fx: .24, fy: 1.36, fz: -.36, bx: .6, by: .96 }, L2s: { twist: .6, lean: .24, hx: .12, hy: .42, fx: 1.1, fy: 1.3, fz: .1, bx: .3, by: .94, bz: .4, ffx: .28, fbx: -.24, fby: .03, brow: -.5 }, L2f: { twist: .8, lean: .28, hx: .12, hy: .37, fx: .96, fy: 1.02, fz: .2, bx: .28, by: .94, bz: .42, ffx: .28, fbx: -.22 }, L2g: { twist: .2, lean: .05, fx: .7, fy: 1.06, bx: .5, by: .9 },
  /* three: low, into the belt, as if he were ringing for somebody */
  L3w: { hy: .32, twist: .6, lean: .1, hx: -.06, bx: .1, by: .7, bz: .5, fx: .6, fy: 1.16 }, L3s: { hy: .34, twist: -.6, lean: .3, hx: .13, bx: 1.1, by: .88, bz: .0, fx: .4, fy: 1.14, fz: -.2, ffx: .3, fbx: -.24 }, L3f: { hy: .36, twist: -.7, lean: .26, hx: .12, bx: 1.0, by: 1.0, bz: -.04, fx: .4, fy: 1.14, ffx: .3 }, L3g: { lean: .04, bx: .66, by: .92, bz: .26, fx: .64, fy: 1.08 },
  /* four: both gloves, flat, like shutting a door with somebody's foot in it */
  L4w: { hy: .42, lean: -.16, hx: -.08, head: -.04, fx: .36, fy: 1.1, fz: -.2, bx: .34, by: 1.06, bz: .36, twist: 0, eye: 1.2 }, L4s: { hy: .36, lean: .3, hx: .17, fx: 1.06, fy: 1.24, fz: .02, bx: 1.06, by: 1.08, bz: .06, twist: 0, ffx: .28, fbx: -.3, brow: -.7, sq: 1.02 }, L4f: { hy: .34, lean: .34, hx: .16, fx: .9, fy: 1.14, bx: .9, by: .98, bz: .14, twist: 0, ffx: .28, fbx: -.28, sq: .97 }, L4g: { hy: .4, lean: -.02, fx: .66, fy: 1.06, bx: .62, by: .94, twist: 0 },
  /* Chin Check: down he sits till there are no legs at all, and up comes a glove with an egg under it */
  Uw: { hy: .26, lean: .2, hx: -.04, twist: .5, bx: .34, by: .5, bz: .4, fx: .6, fy: 1.1, ffx: .2, fbx: -.2, eye: 1.2, sq: .92 }, Us: { hy: .44, y: .08, lean: -.12, hx: .14, head: -.06, twist: -.5, bx: .84, by: 1.74, bz: .02, fx: .3, fy: .9, fz: -.34, ffx: .18, ffy: .02, fbx: -.08, fby: .05, sq: 1.08, brow: -.6 }, Uf: { hy: .44, y: .05, lean: -.2, hx: .1, head: -.06, twist: -.6, bx: .6, by: 1.94, bz: .08, fx: .3, fy: .88, fz: -.34, ffx: .18, fbx: -.1, sq: 1.05 }, Ug: { hy: .34, lean: .0, bx: .6, by: 1.3, bz: .24, fx: .6, fy: 1.0, sq: .95 },
  /* Here He Comes: he looks where he is going, folds himself up, and goes there on his own side. Gloves and feet are tucked and the shell does the rest */
  Mw: { hy: .31, hx: -.2, lean: -.34, head: -.1, fx: .44, fy: 1.28, fz: -.3, bx: .36, by: 1.24, bz: .44, twist: 0, eye: 1.4, brow: -.8, ffx: .14, ffy: .1, fbx: -.24, sq: .94 }, Ms: { hy: .3, hx: .26, lean: .2, head: .0, fx: .4, fy: 1.14, fz: -.14, bx: .4, by: .98, bz: .2, twist: 0, eye: .1, ffx: .16, ffy: .16, fbx: .0, fby: .16, sq: 1.0 }, Mf: { hy: .33, hx: .22, lean: .24, head: .04, fx: .7, fy: .9, fz: -.4, bx: .64, by: .84, bz: .5, twist: 0, eye: .4, ffx: .28, fbx: -.18, sq: .93 }, Mg: { hy: .4, hx: .04, lean: -.1, head: -.06, yaw: .2, fx: .5, fy: 1.1, fz: -.5, bx: .42, by: 1.06, bz: .56, twist: 0, eye: .6, ffx: .16, fbx: -.16 },
  /* it met nobody: round he goes and on to his back, and there he rocks with his feet up, looking at the lamps */
  rocka: { hy: .36, hx: -.02, y: -.08, lean: .0, head: .0, fx: .62, fy: 1.3, fz: -.5, bx: .5, by: 1.24, bz: .56, twist: 0, ffx: .2, ffy: .1, fbx: .0, fby: .02, eye: 1.4, brow: .9, jaw: .7 }, rockb: { hy: .36, hx: -.02, y: -.08, lean: .0, head: .0, fx: .3, fy: 1.44, fz: -.52, bx: .74, by: 1.0, bz: .58, twist: 0, ffx: .0, ffy: .02, fbx: .2, fby: .1, eye: 1.4, brow: .9, jaw: .4 },
  /* the last of a run: a whole turn with the far glove held out, like a door in a gale */
  Ew: { hy: .36, twist: -1.3, lean: -.06, hx: -.1, fx: -.3, fy: 1.1, fz: -.5, bx: .5, by: 1.0, eye: 1.1 }, Es: { hy: .38, twist: 1.1, lean: .32, hx: .2, fx: 1.16, fy: 1.34, fz: .1, bx: .0, by: .94, bz: .5, ffx: .32, fbx: -.3, brow: -.8, sq: 1.03 }, Ef: { hy: .34, twist: 1.5, lean: .36, hx: .18, fx: .86, fy: .96, fz: .34, bx: -.04, by: .92, bz: .5, ffx: .32, fbx: -.28, sq: .96 }, Eg: { hy: .4, twist: .2, lean: -.06, fx: .7, fy: 1.04, bx: .46, by: 1.04, bz: .4 },
  /* the Belly: he breathes in until he is nearly all front, rocks back on his heels, and lets them have it. Arms stay behind, it is not their job */
  charge: { hy: .36, hx: -.24, lean: -.42, head: -.06, fx: .02, fy: 1.2, fz: -.56, bx: -.12, by: 1.14, bz: .6, twist: 0, ffx: .2, ffy: .14, fbx: -.18, eye: .7, brow: -.9, jaw: .2, sq: 1.08 }, Hs: { hy: .44, hx: .44, lean: -.3, head: .0, fx: -.16, fy: .96, fz: -.6, bx: -.3, by: .92, bz: .64, twist: 0, ffx: .3, ffy: .06, fbx: .06, eye: .5, brow: -1, sq: .93 }, Hf: { hy: .32, hx: .32, lean: -.1, head: .02, fx: .2, fy: .84, fz: -.56, bx: .1, by: .8, bz: .6, twist: 0, ffx: .34, fbx: -.02, eye: .3, sq: .88 }, Hg: { hy: .42, hx: .06, lean: .1, head: .06, fx: .6, fy: .9, fz: -.3, bx: .5, by: .86, bz: .44, twist: 0, eye: .8, sq: 1.04 },
  shovew: { hy: .38, hx: -.1, lean: -.14, fx: .36, fy: 1.04, bx: .34, by: 1.0, bz: .3, twist: 0 }, shoves: { hy: .36, hx: .2, lean: .32, fx: 1.06, fy: 1.14, bx: 1.06, by: 1.0, bz: .1, twist: 0, ffx: .32, fbx: -.32, eye: .6, brow: -.6, sq: 1.03 },
  sweepw: { hy: .28, hx: -.08, lean: -.1, fx: .5, fy: 1.1, fz: -.3, bx: .1, by: .5, bz: .56, twist: .7, eye: 1.1 }, sweeps: { hy: .25, hx: .18, lean: .42, bx: 1.06, by: .34, bz: .0, fx: .3, fy: 1.04, fz: -.4, twist: -.7, ffx: .3, fbx: -.28, eye: .9 },
  spinw: { hy: .36, twist: -1.3, lean: .0, fx: -.2, fy: 1.1, fz: -.5, bx: .5, by: 1.0 }, spins: { hy: .38, twist: 1.1, lean: .28, hx: .18, fx: 1.12, fy: 1.24, fz: .06, bx: .0, by: .94, bz: .5, ffx: .32, fbx: -.3, brow: -.6 },
  thrustw: { hy: .36, hx: -.12, lean: -.14, twist: .7, bx: .0, by: 1.06, bz: .5, fx: .6, fy: 1.1 }, thrusts: { hy: .36, hx: .24, lean: .34, twist: -.7, bx: 1.2, by: 1.24, bz: -.02, fx: .2, fy: 1.0, fz: -.3, ffx: .32, fbx: -.34, brow: -.7 },
  lurew: { hy: .42, lean: -.12, head: -.06, yaw: .2, fx: .2, fy: .9, fz: -.5, bx: .1, by: .9, bz: .56, twist: 0, eye: .4, brow: .8 },
  /* Over Easy: up he hops, tips right over in the air, and comes down with both gloves and everything he has had for breakfast */
  bouncew: { hy: .25, hx: -.06, lean: .16, fx: .5, fy: .7, fz: -.2, bx: .46, by: .66, bz: .36, twist: 0, eye: 1.2, sq: .88 }, bounces: { y: .14, hy: .44, hx: .22, lean: .5, head: .1, fx: 1.0, fy: 1.3, fz: .0, bx: 1.0, by: 1.14, bz: .08, twist: 0, ffx: .0, ffy: .2, fbx: -.24, fby: .26, brow: -1, sq: 1.06 }, bouncef: { hy: .28, hx: .2, lean: .44, head: .06, fx: .8, fy: .6, bx: .8, by: .54, bz: .2, twist: 0, ffx: .3, fbx: -.22, sq: .88 }, bounceg: { hy: .42, hx: .04, lean: -.06, fx: .66, fy: 1.0, bx: .56, by: .9, twist: 0, sq: 1.04 },
  /* Hard Boiled: he shuts his eyes and lets them. Then he opens one */
  cw: { hy: .36, hx: .04, lean: -.14, head: -.02, fx: .1, fy: .86, fz: -.56, bx: .0, by: .84, bz: .6, twist: 0, eye: .03, brow: .9, sq: 1.02 }, ce: { hy: .42, hx: -.02, lean: -.1, head: -.04, fx: .0, fy: .8, fz: -.52, bx: -.1, by: .8, bz: .56, twist: 0, eye: .5, brow: .9, jaw: .3 }, ct: { hy: .36, hx: -.12, lean: -.1, twist: .6, fx: .6, fy: 1.1, bx: .1, by: .9, bz: .5, eye: .8 }, cs: { hy: .4, hx: .2, lean: .26, twist: -.6, bx: 1.14, by: 1.24, bz: -.02, fx: .3, fy: 1.0, fz: -.3, ffx: .3, fbx: -.28, brow: -.5 },
  /* One Brick: a good look at it, all the way back, and over */
  s1w: { hy: .36, hx: -.16, lean: -.26, head: -.04, twist: .8, bx: -.2, by: 1.5, bz: .44, fx: .76, fy: 1.24, fz: -.06, eye: 1.2, brow: -.5, ffx: .26, ffy: .1, fbx: -.24 }, s1s: { hy: .4, hx: .2, lean: .34, head: .04, twist: -.8, bx: 1.1, by: 1.3, bz: -.04, fx: .1, fy: .9, fz: -.44, ffx: .32, fbx: -.3, fby: .06, brow: -.9, jaw: .5, sq: 1.03 }, s1f: { hy: .34, hx: .18, lean: .4, twist: -.9, bx: .9, by: .74, bz: .0, fx: .1, fy: .96, fz: -.42, ffx: .32, fbx: -.26 }, s1g: { hy: .41, lean: -.08, head: -.04, fx: .5, fy: 1.12, bx: .56, by: 1.1, bz: .4, twist: 0, brow: .6, eye: .8 },
  /* All the king's horses: two gloves to his mouth, he calls, he points, he gets out of the way */
  s2w: { hy: .42, hx: -.06, lean: -.24, head: -.08, fx: .56, fy: 1.36, fz: -.16, bx: .6, by: 1.3, bz: .22, twist: 0, eye: .1, jaw: 1, brow: .5, sq: 1.05 }, s2s: { hy: .4, hx: .1, lean: .12, head: .0, twist: -.5, bx: 1.1, by: 1.34, bz: .1, fx: .2, fy: .84, fz: -.44, ffx: .26, fbx: -.22, eye: 1.2, jaw: .6, brow: -.6 }, s2b: { hy: .34, hx: -.06, lean: -.12, twist: 0, fx: .5, fy: 1.5, fz: -.3, bx: .46, by: 1.46, bz: .4, eye: 1.3, jaw: .5, brow: .6, ffx: .2, fbx: -.18 }, s2p: { hy: .3, hx: -.12, lean: -.1, twist: 0, fx: .44, fy: 1.54, fz: -.1, bx: .46, by: 1.5, bz: .16, eye: .05, jaw: .2, sq: .94 }, s2f: { hy: .4, lean: .04, fx: .4, fy: 1.3, bx: .6, by: 1.2, bz: .3, twist: 0, eye: 1.1 }, s2g: { hy: .41, lean: -.06, fx: .3, fy: .9, fz: -.4, bx: .5, by: 1.1, bz: .36, twist: 0, eye: .8, brow: .7 },
  /* the Great Fall: up on the wall he sits, legs over, tips, comes down; and then he is a heap, and then he is stood up */
  s3w: { hy: .42, lean: -.1, head: -.08, fx: .3, fy: .9, fz: -.4, bx: .5, by: 1.5, bz: .3, twist: 0, eye: 1.1, brow: .5 }, s3i: { hy: .26, lean: -.06, head: -.04, fx: .3, fy: .8, fz: -.5, bx: .3, by: .8, bz: .54, twist: 0, ffx: .34, ffy: .1, fbx: .3, fby: .04, eye: .6, brow: .8 }, s3s: { hy: .34, lean: .5, head: .2, fx: .7, fy: 1.5, fz: -.5, bx: .6, by: 1.54, bz: .54, twist: 0, ffx: -.1, ffy: .3, fbx: -.24, fby: .2, eye: 1.5, brow: 1, jaw: 1 }, s3h: { hy: .24, lean: .3, head: .2, fx: .9, fy: .4, fz: -.5, bx: .8, by: .36, bz: .6, twist: 0, ffx: .2, fbx: -.3, eye: .05, sq: .8 }, s3p: { hy: .4, lean: .0, head: .0, fx: .1, fy: .7, fz: -.5, bx: .1, by: .7, bz: .56, twist: 0, eye: 1.4, brow: .7 }, s3k: { hy: .42, lean: -.12, head: -.06, fx: .56, fy: 1.0, fz: -.1, bx: .54, by: .96, bz: .2, twist: 0, eye: .6, brow: .8 },
  /* struck: an egg does not bend, so it goes over, and the feet run to stay under it. The gloves fly out because nothing else can */
  snap: { lean: -.14, head: -.14, hx: -.05, hy: .4, eye: .12, twist: .2, fx: .74, fy: 1.24, bx: .6, by: 1.2, bz: .4, jaw: .8, sq: .95 }, reel: { lean: -.34, head: -.12, hx: -.16, hy: .38, twist: -.3, fx: .9, fy: 1.5, fz: -.3, bx: .76, by: 1.4, bz: .44, eye: .2, ffx: .22, ffy: .12, fbx: -.26, jaw: .7 }, reel2: { lean: -.22, head: .1, hx: -.16, hy: .35, twist: .5, fx: .6, fy: .8, fz: -.44, bx: .82, by: 1.46, bz: .5, eye: .2, ffx: .2, fbx: -.28, jaw: .7 },
  hit: { lean: -.44, head: -.1, hx: -.12, hy: .39, fx: .9, fy: 1.54, fz: -.34, bx: .8, by: 1.46, bz: .5, eye: .12, jaw: .9, fbx: -.26, ffx: .26, ffy: .16, sq: .97 }, hit2: { lean: .4, head: .1, hx: -.16, hy: .34, twist: -.3, fx: .7, fy: .6, fz: -.3, bx: .6, by: .56, bz: .4, ffx: .2, fbx: -.26, eye: .12, jaw: .6, sq: .94 },
  fell: { lean: .4, head: .1, hx: -.3, hy: .4, y: .16, fx: .9, fy: 1.1, fz: -.3, bx: .84, by: 1.0, bz: .4, ffx: .3, ffy: .2, fbx: .1, fby: .16, twist: .2, eye: .1, jaw: .9 },
  air: { rot: 1.0, lean: .2, hy: .4, fx: .8, fy: 1.4, fz: -.4, bx: .6, by: 1.5, bz: .5, ffx: .26, ffy: .3, fbx: .16, fby: .24, eye: .12, jaw: .8 }, splat: { rot: .1, lean: -.1, hx: -.14, hy: .42, fx: .3, fy: 1.5, fz: -.6, bx: .24, by: 1.46, bz: .64, sq: .84, ffx: .2, ffy: .1, fbx: -.04, fby: .1, eye: .1 },
  stun: { lean: .1, hy: .35, head: .12, yaw: .2, fx: .3, fy: .5, fz: -.34, bx: .2, by: .46, bz: .46, twist: 0, eye: .35, jaw: .3, brow: .6 },
  down: { rot: 1.5, y: .4, hx: 0, hy: .4, lean: .0, fx: .2, fy: 1.0, fz: -.56, bx: .1, by: 1.0, bz: .6, ffx: .22, ffy: .06, fbx: .1, fby: .0, eye: .2, brow: .8, twist: 0 },
  rise: { rot: .3, y: .08, hx: -.2, hy: .3, lean: .2, fx: .6, fy: .5, bx: .1, by: .3, bz: .5, ffx: .18, fbx: -.06, eye: .8 }, up: { hy: .3, lean: .3, fx: .6, fy: .5, bx: .5, by: .44, sq: .94 },
  /* he has won. He finds a crack, breathes on it, rubs it with a glove, and it is fine */
  win1: { hy: .42, lean: -.12, head: -.08, fx: 1.0, fy: 1.6, fz: -.3, bx: .8, by: 1.66, bz: .5, twist: 0, eye: .6, jaw: .6, brow: .5 }, win2: { lean: .1, head: .06, yaw: .2, fx: .3, fy: .9, fz: -.4, bx: .52, by: .96, bz: .3, twist: .1, eye: 1.2, brow: .9 }, win3: { lean: .08, head: .04, yaw: .2, fx: .3, fy: .9, fz: -.4, bx: .58, by: 1.14, bz: .26, twist: .1, eye: .6, jaw: .2, brow: .4 }, win4: { hy: .42, lean: -.14, head: -.06, yaw: .3, fx: .2, fy: .84, fz: -.46, bx: .1, by: .84, bz: .56, twist: 0, eye: .7, brow: .8, jaw: .4, sq: 1.04 },
  win: { hy: .41, lean: -.1, head: -.06, yaw: .3, fx: .3, fy: .86, fz: -.44, bx: .7, by: 1.56, bz: .44, wrist: .5, twist: 0, eye: .8, brow: .8, jaw: .4 },
  /* the change of sides: feet in, over he goes, round behind them, and he puts his tie straight */
  sltuck: { hy: .3, lean: .1, fx: .4, fy: 1.1, fz: -.14, bx: .4, by: .96, bz: .2, twist: 0, ffx: .14, ffy: .14, fbx: .0, fby: .14, eye: .1 }, sltie: { hy: .41, lean: -.08, head: -.04, yaw: .3, fx: .5, fy: .9, fz: .0, bx: .54, by: .86, bz: .16, twist: 0, eye: .8, brow: .8 }
});
/* whatever the men in long clothes can be asked to do he can be asked too, on a quarter of the leg */
const SHORT = q => { const r = Object.assign({}, q); for (const k of ['fy', 'by']) if (r[k] > .4) r[k] *= .82; for (const k of ['fx', 'bx']) if (r[k] !== undefined) r[k] = r[k] * .8 + .2; if (r.fz !== undefined) r.fz -= .12; if (r.bz !== undefined) r.bz += .12; if (r.hy) r.hy *= .43; if (r.lean) r.lean *= .7; if (r.head) r.head *= .25; for (const k of ['ffx', 'fbx']) if (r[k]) r[k] *= .5; for (const k of ['ffy', 'fby']) if (r[k]) r[k] *= .5; return r; };
for (const k in POSES.count) if (k in POSES.puppet && !(k in POSES.humpty) && !/~|^(reel|hit)22?$/.test(k)) POSES.humpty[k] = SHORT(POSES.puppet[k]);
SHOW.humpty = { me: [[19, 'sltuck', 500, .7], [26, 'Hf', 500, .55], [34, 'sltie', 240, .7], [99, 'idle', 200, .7]], foe: [[11, 'Ms', 700, .8], [99, 'slhuh', 260, .6]] };

const SPINE = .5, NECK = .05, UP = .06, FRONT = .54, TAU = 6.28318;
/* What the jointed body and the clay one share: which pose the rules ask for, the egg as a weapon, and the way he goes round */
export const Egg = B => class extends B {
  update(dt, key, k, z, over) { const f = this.f, m = f.mem || {}; this.beatT = key === 'cw' ? (this.beatT || 0) + dt : 0; if (key === 'cw' && this.beatT > .3) { key = 'ce'; z = .6; }
    const rocks = f.st === 'atk' && f.mk === 'M' && m.rocked === f.seq && !f.plain; if (rocks) { const n = (f.t / 9 | 0) % 2; key = n ? 'rocka' : 'rockb'; k = 210; z = .5; } if (!f.plain && key === 'idle') { if (m.open) { key = 'mad'; k = 190; z = .5; } else if (this.sly > 0) { key = 'fine'; k = 150; z = .7; } }
    if ((m.cracks || 0) > (this.had1 ?? 0) && !m.open) this.sly = 1.6; this.had1 = m.cracks || 0; if (key === 'fine' || key === 'idle') this.sly = Math.max(0, (this.sly || 0) - dt);
    /* round: a roll is a whole turn and no less, whatever happens to him on the way, and it always ends on his feet. On his back is most of a quarter the other way */
    const going = key === 'Ms' || key === 'sltuck' || key === 'bounces' && false; if (going && !this.went) { this.went = 1; this.round0 = TAU; } else if (!going) this.went = 0;
    if (key === 'rollon' && !(this.round0 > dt * 20)) this.round0 = (this.round0 || 0) + TAU;
    if (this.round0 > 0) this.round0 = Math.max(0, this.round0 - dt * (key === 'sltuck' ? 15 : going ? 24 : 30)); const lie = rocks ? 1.25 + .34 * Math.sin(f.t * .35) : 0; this.back = (this.back || 0) + (lie - (this.back || 0)) * (1 - Math.exp(-(rocks ? 9 : 13) * dt)); this.turnover = (this.round0 > 0 ? this.round0 - TAU : 0) + (this.back > .004 ? this.back : 0);
    this.want = key; super.update(dt, key, k, z, over); }
  chest(q) { return [q.hx + Math.sin(q.lean) * SPINE, q.hy + Math.cos(q.lean) * SPINE]; }
  middle(q) { const C = this.chest(q), a = q.lean + q.head; return [C[0] + Math.sin(q.lean * 1.15) * NECK + Math.sin(a) * UP, C[1] + Math.cos(q.lean * 1.15) * NECK + Math.cos(a) * UP]; }
  weapon(q, key) { if (key === 'Hs' || key === 'Ms') { const m = this.middle(q); return ['head', m[0] + FRONT - .1, m[1] - .06, .1, [q.hx, q.hy + .2]]; } return super.weapon(q, key); }
  aim(foe, q, key) { return /^s[123]/.test(key) ? null : super.aim(foe, q, key); }
  tips(p, C) { const k = this.held; if (k === 'Hs' || k === 'Ms') { const m = this.middle(p); return [['hx', m[0] + FRONT - .08, [m[1] - .2, m[1], m[1] + .2], .2]]; } const g = .1; return [['fx', C[0] + p.fx + g, p.fy, C[0] + .4], ['bx', C[0] + p.bx + g, p.by, C[0] + .4]]; }
};

export const SHELL = 0x8fd6dc, MUSTARD = 0xe0a62a, PLUM = 0x6b2f52, GLOVE = 0xd6453a, YOLK = 0xffc527;
class Humpty extends Egg(Doll) {
  constructor(s, f) { super(s, f, { size: 1, coat: MUSTARD, sleeve: SHELL, leg: SHELL, shoe: PLUM, hand: GLOVE, handR: .17, rad: [[.2, .2], [.3, .3], [.3, .3], [.2, .2]], armR: [.06, .055], armL: .43, legL: .19, legR: .07, b: { spine: SPINE, neck: NECK, shoulder: .46 }, up: UP });
    this.gait = GAIT.humpty; this.tall = .5; const sh = this.mat(SHELL), bl = this.mat(0x2a2030), h = this.head, egg = ball(.54, sh); egg.scale.set(1, 1.3, 1); h.add(egg); const vest = ball(.56, this.mat(MUSTARD), 0, -.17, 0); vest.scale.set(1, .98, 1); h.add(vest);
    this.lids = [-1, 1].map(q => { const e = ball(.07, bl, .45, .24, q * .17, .01); e.scale.set(.5, 1.3, 1); h.add(e); return e; }); const tie = solid(new THREE.BoxGeometry(.05, .3, .14), this.mat(PLUM), .012); tie.position.set(.56, -.12, 0); h.add(tie); }
  extras(p) { this.lids.forEach(e => e.scale.y = Math.max(.1, 1.3 * cl(this.lid * p.eye, 0, 1.3))); this.head.rotation.z += this.turnover || 0; }
}
Object.assign(RIGS, { humpty: Humpty });
Object.assign(HAT, { humpty: [-.02, .72, 0, 1.2] });
const beat = T => t => { let a = T[0]; for (const q of T) if (t >= q[0]) a = q; return a; };
const WON = beat([[0, 'win1', 260, .55], [40, 'win2', 200, .7], [66, 'win3', 420, .5], [74, 'win2', 420, .5], [82, 'win3', 420, .5], [90, 'win2', 420, .5], [98, 'win3', 420, .5], [112, 'win4', 220, .55], [150, 'win', 220, .5]]), ACT = beat([[0, 's3w', 180, .7], [26, 's3i', 260, .6], [60, 's3s', 150, .6], [86, 's3h', 800, .55], [112, 's3p', 200, .7], [150, 's3k', 260, .6], [176, 'idle', 200, .7]]);
BEATS.humpty = { win: t => { const a = WON(t); return { key: a[1], k: a[2], z: a[3], own: 1 }; }, s3: t => { const a = ACT(t); return { key: a[1], k: a[2], z: a[3] }; },
  s1: (t, m) => { const q = t - m.su; return q < -6 ? { key: 's1w', k: 190, z: .7 } : q < 3 ? { key: 's1s', k: 820, z: .6 } : null; },
  s2: (t, m) => { const q = t - m.su; return q < -12 ? { key: 's2w', k: 200, z: .65 } : q < 2 ? { key: 's2s', k: 480, z: .6 } : q < 30 ? { key: (q / 7 | 0) % 2 ? 's2p' : 's2b', k: 300, z: .55 } : null; } };
/* being the other one in somebody's ending: the rows every two legged fighter shares */
for (const k of Object.keys(POSES.count)) if (/^f[a-z]/.test(k) && !/^fine$/.test(k) && ['puppet', 'gorgon', 'rider', 'squatch'].every(r => POSES[r][k])) POSES.humpty[k] = SHORT(POSES.count[k]);
