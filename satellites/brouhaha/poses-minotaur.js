/* The Minotaur: how he stands and moves, and the plain body he wears until the clay one is here.
   All of him is at the front: a chest like a wardrobe, a head that hangs off it, and two thin legs behind trying to keep up. He leads with the forehead in everything, also in thinking.
   mp: how far the map is open between his hands, 0 is rolled up in his belt. mr: how far round he has turned it. ear: up is glad, down is not. */
import * as THREE from './vendor/three.module.min.js';
import { RIGS, HAT, GAIT, ball, solid, eyes, vec as V, cl } from './rigs.js';
import { Doll } from './rigs2.js';
import './rigs3.js';
import { BASE_POSE, POSES, up, upright, BEATS } from './poses.js';
import './poses2.js';
import { SHOW } from './poses3.js';
import './finishshow.js';

GAIT.minotaur = { near: .15, late: .34, high: .08, lift: .26, top: .13, len: .11, slow: .14, lead: .03, toe: .6, land: .7, sink: .04, trip: .045, run: 1 };   // thin legs under a wardrobe: picked up high, and every hoof comes down with all of him on it

BASE_POSE.minotaur = Object.assign({}, upright, { hy: .86, lean: .3, head: -.16, twist: .3, fx: .5, fy: .98, fz: -.2, bx: .3, by: .9, bz: .24, ffx: .25, fbx: -.25, wrist: 0, mp: 0, mr: 0, ear: 0, jaw: 0, brow: 0 });
POSES.minotaur = Object.assign({}, up, {
  /* fists hanging, forehead first, waiting for somebody to tell him which way */
  idle: {},
  dash: { lean: .74, hx: .04, hy: .76, head: .16, fx: .1, fy: .78, fz: -.34, bx: -.2, by: .74, bz: .36, ffx: .46, fbx: -.5, ear: -.6, twist: .1 }, back: { lean: -.02, hx: -.12, hy: .9, head: -.3, fx: .5, fy: 1.24, fz: -.34, bx: .42, by: 1.2, bz: .36, ffx: .34, ffy: .26, fbx: -.14, fby: .1, y: .06, eye: 1.3, ear: .6 },
  /* he puts his forehead in the way. It is the thickest thing in the building */
  block: { hx: -.1, hy: .68, lean: .5, head: .5, fx: .46, fy: 1.2, fz: -.22, bx: .42, by: 1.1, bz: .26, twist: 0, eye: .4, ear: -.7, ffx: .34, fbx: -.42 }, blocked: { hx: -.26, hy: .62, lean: .34, head: .62, fx: .34, fy: 1.22, fz: -.22, bx: .3, by: 1.12, bz: .26, twist: 0, eye: .1, ear: -1, ffx: .38, fbx: -.5, sq: .93 },
  /* one: the near fist, straight off the shoulder, no thinking */
  L1w: { twist: .9, bx: -.34, by: 1.3, bz: .2, hx: -.08, lean: .16, head: -.06, fx: .46, fy: 1.1, eye: 1.1 }, L1s: { twist: -.95, bx: 1.08, by: 1.4, bz: -.02, lean: .46, hx: .14, hy: .82, head: -.3, fx: -.06, fy: 1.0, fz: -.3, ffx: .44, fbx: -.34, eye: .6, ear: -.4 }, L1f: { twist: -1.2, bx: .92, by: 1.16, bz: -.16, lean: .54, hx: .16, hy: .8, head: -.3, fx: -.1, fy: .98, fz: -.3, ffx: .44, fbx: -.34, ear: -.3 }, L1g: { twist: -.3, bx: .5, by: 1.02, lean: .34, head: -.14, fx: .3, fy: 1.0, ffx: .36 },
  /* two: the far one comes round the outside like a gate */
  L2w: { twist: -.9, fx: -.3, fy: 1.24, fz: -.56, lean: .14, hx: -.06, head: .0, bx: .3, by: 1.0, yaw: .1 }, L2s: { twist: 1.1, fx: 1.02, fy: 1.3, fz: .08, lean: .46, hx: .14, hy: .8, head: -.2, bx: -.3, by: .9, bz: .32, ffx: .44, fbx: -.36, ear: -.4 }, L2f: { twist: 1.5, fx: .72, fy: 1.12, fz: .4, lean: .5, hx: .16, hy: .78, head: -.1, bx: -.36, by: .9, bz: .32, ffx: .44, fbx: -.36 }, L2g: { twist: .7, fx: .5, fy: 1.0, fz: .1, lean: .34, bx: .1, by: .9, ffx: .36 },
  /* three: one thin leg, and a hoof on the end of it that weighs more than the leg */
  L3w: { hy: .84, hx: -.14, lean: .04, head: .24, fx: .44, fy: 1.3, fz: -.36, bx: .2, by: 1.2, bz: .4, ffx: .1, ffy: .5, fbx: -.16, twist: 0, eye: 1.2 }, L3s: { hy: .82, hx: .1, lean: -.26, head: .44, fx: .3, fy: 1.5, fz: -.46, bx: -.1, by: 1.4, bz: .5, ffx: 1.0, ffy: .6, fbx: -.1, twist: 0, ear: .5 }, L3f: { hy: .78, hx: .16, lean: .02, head: .3, fx: .34, fy: 1.3, fz: -.42, bx: .0, by: 1.24, bz: .46, ffx: .8, ffy: .24, fbx: -.14, twist: 0 }, L3g: { hy: .8, hx: .1, lean: .3, head: -.1, ffx: .46, ffy: .06, fx: .4, fy: 1.06, bx: .2, by: 1.0, fbx: -.24, twist: .2 },
  /* the last of a run: both fists joined over his head, and down they come like somebody driving a post */
  Ew: { hy: .92, hx: -.14, lean: -.16, head: -.16, fx: .0, fy: 2.16, fz: -.08, bx: -.02, by: 2.14, bz: .1, twist: 0, eye: 1.2, ffx: .2, fbx: -.34, sq: 1.05, ear: .5 }, Es: { hy: .7, hx: .2, lean: .74, head: -.46, fx: .84, fy: 1.14, fz: .0, bx: .84, by: 1.1, bz: .04, twist: 0, eye: .5, ffx: .48, fbx: -.46, sq: .95, ear: -.8 }, Ef: { hy: .62, hx: .2, lean: .9, head: -.5, fx: .66, fy: .6, fz: .0, bx: .66, by: .56, bz: .04, twist: 0, eye: .3, ffx: .48, fbx: -.46, sq: .92, ear: -.5 }, Eg: { hy: .78, hx: .06, lean: .5, head: -.3, fx: .5, fy: .8, bx: .4, by: .78, twist: .1, ffx: .4, fbx: -.34 },
  /* Chin Up: the nose goes down to the floorboards, and comes up under them, points first */
  Uw: { hy: .58, hx: -.06, lean: .86, head: .5, fx: .2, fy: .5, fz: -.3, bx: .1, by: .48, bz: .36, twist: 0, eye: .8, ear: -.8, ffx: .36, fbx: -.4, sq: .93 }, Us: { hy: .92, hx: .1, lean: .26, head: -.0, fx: -.2, fy: .96, fz: -.44, bx: -.3, by: .92, bz: .5, twist: 0, eye: .3, ffx: .34, fbx: -.34, sq: 1.08, ear: -.2 }, Uf: { hy: .96, hx: .1, lean: -.02, head: -.5, fx: -.1, fy: 1.1, fz: -.46, bx: -.2, by: 1.06, bz: .52, twist: 0, eye: .2, ffx: .3, fbx: -.26, sq: 1.04, ear: .5 }, Ug: { hy: .88, lean: .18, head: -.2, fx: .4, fy: 1.0, bx: .2, by: .96, twist: .2, eye: 1, ear: .3 },
  /* Mind The Horns: the same, from lower, turning, and whoever is on the end of it goes over his shoulder */
  tossw: { hy: .52, hx: -.1, lean: .96, head: .6, yaw: -.5, fx: .3, fy: .3, fz: -.36, bx: .2, by: .3, bz: .4, twist: -.6, eye: .7, ear: -1, ffx: .4, fbx: -.46, sq: .9 }, tosss: { hy: .96, hx: .2, lean: .34, head: -.1, yaw: .2, fx: .1, fy: 1.5, fz: -.56, bx: -.1, by: 1.46, bz: .6, twist: .5, eye: .1, ffx: .34, fbx: -.3, sq: 1.1, ear: .2 }, tossf: { hy: 1.0, hx: .04, lean: -.34, head: -.56, yaw: .3, fx: .1, fy: 1.76, fz: -.5, bx: -.2, by: 1.7, bz: .56, twist: .6, eye: .1, ffx: .26, fbx: -.24, sq: 1.06, ear: .8 }, tossg: { hy: .88, lean: .06, head: -.3, yaw: .5, fx: .4, fy: 1.0, bx: .2, by: 1.0, twist: .3, eye: 1.2, ear: .6 },
  /* the medium: a shoulder, the whole side of the wardrobe. He looks away while he does it, as if it had nothing to do with him */
  Mw: { hy: .74, hx: -.26, lean: .1, head: .1, yaw: .2, twist: .9, fx: .5, fy: 1.14, fz: -.1, bx: -.06, by: 1.0, bz: .2, ffx: .12, ffy: .16, fbx: -.44, eye: .8, ear: -.5, sq: .96 }, Ms: { hy: .76, hx: .34, lean: .66, head: -.3, yaw: .6, twist: -1.35, fx: -.4, fy: .9, fz: -.3, bx: -.0, by: .84, bz: .2, ffx: .58, fbx: -.48, eye: .3, ear: -.8, sq: 1.02 }, Mf: { hy: .72, hx: .38, lean: .76, head: -.26, yaw: .7, twist: -1.6, fx: -.44, fy: .86, fz: -.2, bx: -.04, by: .78, bz: .2, ffx: .6, fbx: -.44, eye: .3, ear: -.6, sq: .97 }, Mg: { hy: .82, hx: .1, lean: .3, head: -.1, yaw: .5, twist: -.5, fx: .1, fy: .94, bx: .24, by: .9, ffx: .4, fbx: -.3, eye: 1.1 },
  /* the big one. Down on his knuckles, one hoof raking the boards behind him. Then the horns are where his face was */
  charge: { hy: .66, hx: -.26, lean: 1.04, head: -.16, fx: .32, fy: .2, fz: -.3, bx: .16, by: .2, bz: .36, twist: 0, ffx: .2, fbx: -.36, eye: 1.1, ear: -1, brow: 1, sq: .97 }, paw: { hy: .68, hx: -.3, lean: 1.08, head: .0, fx: .36, fy: .2, fz: -.3, bx: .2, by: .2, bz: .36, twist: 0, ffx: .2, fbx: -.78, fby: .2, eye: .9, ear: -1, brow: 1, sq: .95 },
  /* the run itself: legs going round like a cartoon, arms flying behind, and nothing in front but horn */
  gala: { hy: .74, hx: -.06, lean: .98, head: .34, fx: -.5, fy: 1.1, fz: -.46, bx: -.8, by: .9, bz: .5, twist: .3, ffx: .6, ffy: .1, fbx: -.72, fby: .46, eye: .7, ear: -1, brow: 1 }, galb: { hy: .84, hx: -.06, lean: .9, head: .4, fx: -.8, fy: .9, fz: -.46, bx: -.5, by: 1.1, bz: .5, twist: -.3, ffx: -.72, ffy: .46, fbx: .6, fby: .1, eye: .7, ear: -1, brow: 1, sq: 1.03 },
  Hs: { hy: .8, hx: .3, lean: .84, head: .36, fx: -.66, fy: .94, fz: -.46, bx: -.74, by: .9, bz: .5, twist: 0, ffx: .66, fbx: -.62, eye: .1, ear: -1, brow: 1, sq: 1.05 }, Hf: { hy: .84, hx: .26, lean: .5, head: .1, fx: -.3, fy: 1.1, fz: -.5, bx: -.4, by: 1.06, bz: .56, twist: 0, ffx: .6, fbx: -.5, eye: .2, ear: -.6, sq: 1.02 }, Hg: { hy: .84, hx: .06, lean: .3, head: -.1, fx: .3, fy: .98, bx: .1, by: .94, ffx: .36, fbx: -.3, ear: .3, eye: 1.1 },
  /* lost. He trips to a stop, opens the map, turns it round, turns it back, and will not ask */
  skid: { hy: .68, hx: -.14, lean: -.1, head: -.1, fx: .7, fy: 1.46, fz: -.5, bx: .5, by: 1.5, bz: .56, twist: 0, ffx: .5, ffy: .06, fbx: .02, eye: 1.5, ear: 1, sq: .94 },
  lost1: { hy: .84, lean: .14, head: .46, fx: .64, fy: 1.24, fz: -.26, bx: .64, by: 1.24, bz: .28, twist: 0, mp: 1, mr: 0, eye: .8, ear: .1, brow: -1 }, lost2: { hy: .84, lean: .1, head: .3, yaw: .3, fx: .62, fy: 1.5, fz: -.14, bx: .66, by: 1.0, bz: .16, twist: 0, mp: 1, mr: 1.6, eye: 1.2, ear: -.4, brow: -1 }, lost3: { hy: .88, lean: .04, head: -.3, yaw: .9, fx: .56, fy: 1.02, fz: -.24, bx: .56, by: 1.02, bz: .28, twist: 0, mp: .9, mr: 3.14, eye: 1.3, ear: .9, brow: -1 },
  shovew: { hy: .76, hx: -.12, lean: .1, head: .0, fx: .1, fy: 1.24, fz: -.2, bx: .06, by: 1.2, bz: .24, twist: 0 }, shoves: { hy: .76, hx: .24, lean: .54, head: -.3, fx: .96, fy: 1.3, fz: -.14, bx: .96, by: 1.26, bz: .16, twist: 0, ffx: .48, fbx: -.44, eye: .5, sq: 1.02 },
  sweepw: { hy: .7, hx: -.1, lean: .3, head: .2, ffx: -.1, ffy: .2, fbx: -.2, fx: .4, fy: 1.1, bx: .1, by: 1.0, bz: .3, twist: 0 }, sweeps: { hy: .7, hx: .16, lean: -.16, head: .4, ffx: .98, ffy: .26, fbx: -.08, fx: .2, fy: 1.3, fz: -.4, bx: -.1, by: 1.2, bz: .46, twist: 0 },
  spinw: { hy: .8, twist: -1.3, lean: .1, fx: -.3, fy: 1.24, fz: -.4, bx: .3, by: 1.0 }, spins: { hy: .8, twist: 1.2, lean: .4, hx: .18, fx: 1.04, fy: 1.3, fz: .04, bx: -.4, by: .96, head: -.14, ffx: .46, fbx: -.4 },
  thrustw: { hy: .8, hx: -.1, lean: .1, bx: -.34, by: 1.2, twist: .9, fx: .4, fy: 1.1 }, thrusts: { hy: .8, hx: .2, lean: .5, bx: 1.08, by: 1.36, bz: 0, twist: -.95, fx: 0, fy: 1.0, head: -.3, ffx: .46, fbx: -.38, eye: .5 },
  lurew: { hy: .84, lean: .2, head: .2, yaw: .6, fx: .64, fy: 1.24, fz: -.2, bx: .64, by: 1.24, bz: .24, mp: 1, mr: .4, eye: 1.1 },
  /* Wrong Turn: he has the map up, he sets off the other way, and his back half arrives first */
  cw: { hy: .84, hx: -.1, lean: .02, head: .3, yaw: -.8, fx: .5, fy: 1.24, fz: -.2, bx: .5, by: 1.24, bz: .2, twist: 0, mp: 1, mr: 1, eye: 1.3, ear: .6, ffx: .1, fbx: -.3 }, ct: { hy: .76, hx: -.3, lean: -.14, head: .2, yaw: -1.1, fx: .5, fy: 1.1, bx: .4, by: 1.1, bz: .2, twist: .5, mp: .5, mr: 1, eye: 1.0, ffx: -.1, ffy: .14, fbx: -.5 }, cs: { hy: .8, hx: .5, lean: -.5, head: .5, yaw: -1, fx: .3, fy: 1.5, fz: -.5, bx: .1, by: 1.46, bz: .56, twist: .3, mp: 0, eye: 1.5, ear: 1, ffx: .5, fbx: -.16, sq: 1.02 },
  /* Stamp And Snort: up goes the hoof, he holds it there, and everything he has comes down and out of his nose */
  s1w: { hy: .92, hx: -.12, lean: -.1, head: .3, fx: .5, fy: 1.5, fz: -.5, bx: .24, by: 1.5, bz: .56, twist: 0, ffx: .34, ffy: .66, fbx: -.1, eye: .7, ear: -.8, brow: 1, sq: 1.04 }, s1s: { hy: .68, hx: .16, lean: .62, head: -.3, fx: .0, fy: .8, fz: -.56, bx: -.16, by: .76, bz: .6, twist: 0, ffx: .6, fbx: -.44, eye: .1, ear: -1, jaw: 1, brow: 1, sq: .9 }, s1f: { hy: .72, hx: .12, lean: .56, head: -.34, fx: .1, fy: .8, fz: -.5, bx: -.06, by: .76, bz: .54, twist: 0, ffx: .56, fbx: -.44, eye: .3, ear: -.8, jaw: .6, sq: .97 }, s1g: { hy: .84, lean: .24, head: -.1, fx: .44, fy: 1.0, bx: .26, by: .96, ffx: .36, ear: 0 },
  /* The China Shop: in he goes on the tips of his hooves, elbows in, hardly breathing. Then he turns to see what that was */
  s2w: { hy: .98, hx: -.04, lean: .04, head: .1, fx: .36, fy: 1.36, fz: -.1, bx: .34, by: 1.34, bz: .12, twist: 0, ffx: .1, ffy: .14, fbx: -.08, fby: .12, eye: 1.5, ear: .8, sq: 1.06 }, s2s: { hy: .78, hx: .14, lean: .3, head: -.1, yaw: .8, fx: .8, fy: 1.5, fz: -.3, bx: -.6, by: 1.2, bz: .4, twist: 1.1, ffx: .44, fbx: -.34, eye: 1.5, ear: 1 }, s2b: { hy: .8, hx: .1, lean: .24, head: -.1, yaw: -.9, fx: -.5, fy: 1.2, fz: -.5, bx: .86, by: 1.44, bz: .1, twist: -1.1, ffx: .4, fbx: -.34, eye: 1.5, ear: 1 }, s2h: { hy: .9, hx: -.06, lean: .0, head: .0, yaw: .5, fx: .4, fy: 1.7, fz: -.2, bx: .34, by: 1.7, bz: .24, twist: 0, eye: 1.5, ear: 1, ffx: .12, fbx: -.1, sq: 1.05 }, s2f: { hy: .76, hx: .0, lean: .2, head: .4, fx: .3, fy: 1.6, fz: -.14, bx: .3, by: 1.6, bz: .16, twist: 0, eye: .05, ear: -.8, sq: .95 }, s2g: { hy: .84, lean: .2, head: .0, yaw: .5, fx: .4, fy: 1.0, bx: .2, by: .96, twist: 0, eye: 1.1 },
  /* Dead End: map out and off he goes, the wrong way, twice. Then there is a shorter way */
  s3w: { hy: .84, lean: .14, head: .46, fx: .64, fy: 1.24, fz: -.26, bx: .64, by: 1.24, bz: .28, twist: 0, mp: 1, mr: 3.14, eye: .9, brow: -1 }, s3i: { hy: .88, lean: .02, head: -.3, yaw: .9, fx: .56, fy: 1.02, fz: -.24, bx: -.2, by: 1.9, bz: .4, twist: 0, mp: .4, mr: 3.14, eye: 1.3, ear: .9, brow: -1 }, s3s: { hy: .78, hx: .3, lean: .86, head: .36, fx: -.66, fy: .94, fz: -.46, bx: -.74, by: .9, bz: .5, twist: 0, ffx: .6, fbx: -.6, eye: .1, ear: -1, brow: 1, sq: 1.05 }, s3h: { hy: .7, hx: -.26, lean: 1.0, head: .1, fx: .3, fy: .3, bx: .1, by: .3, bz: .36, twist: 0, ffx: .2, fbx: -.5, ear: -1, brow: 1 },
  /* struck: the head is heavy and hangs off the front, so it swings and takes the rest along */
  snap: { lean: .2, head: -.9, yaw: .4, hx: -.06, hy: .84, eye: .1, twist: .2, ear: 1, jaw: .7 }, reel: { lean: -.16, head: .3, yaw: .6, hx: -.2, hy: .8, twist: -.6, fx: .66, fy: 1.4, bx: .46, by: 1.2, bz: .36, eye: .15, ear: .8, ffx: .3, ffy: .2, fbx: -.42, jaw: .6 }, reel2: { lean: -.06, head: -.5, yaw: -.6, hx: -.2, hy: .78, twist: .7, fx: .44, fy: .9, bx: .6, by: 1.5, bz: .3, eye: .15, ear: .8, ffx: .32, fbx: -.44, jaw: .6 },
  hit: { lean: -.3, head: -.5, hx: -.14, hy: .84, fx: .64, fy: 1.5, fz: -.3, bx: .5, by: 1.4, bz: .36, eye: .1, ear: 1, jaw: .8, fbx: -.42, ffx: .36, ffy: .24 }, hit2: { lean: .8, head: .4, hx: -.22, hy: .74, twist: -.4, fx: .44, fy: .6, bx: .34, by: .6, ffx: .26, fbx: -.44, eye: .1, ear: -.6, jaw: .6 },
  fell: { lean: .8, head: .4, hx: -.46, hy: .8, y: .16, fx: .8, fy: 1.1, bx: .7, by: 1.0, bz: .2, ffx: .46, ffy: .3, fbx: .2, fby: .24, twist: .2, eye: .1, ear: 1, sq: .97 },
  air: { rot: 1.0, lean: .4, hy: .78, fx: .6, fy: 1.5, fz: -.3, bx: .4, by: 1.6, bz: .36, ffx: .6, ffy: .5, fbx: .4, fby: .4, head: .1, eye: .1, ear: 1 }, splat: { rot: .12, lean: .0, hx: -.2, hy: .86, fx: .4, fy: 1.8, fz: -.5, bx: .3, by: 1.76, bz: .6, head: -.5, sq: .88, ffx: .34, ffy: .2, fbx: -.05, fby: .16, eye: .1, ear: 1 },
  stun: { lean: .36, hy: .76, hx: 0, head: .3, yaw: .2, fx: .34, fy: .7, fz: -.3, bx: .2, by: .66, bz: .34, twist: 0, eye: .4, ear: -.8 },
  /* flat on his back he takes up the whole floor, hooves in the air, and goes on looking for north */
  down: { rot: 1.5, y: .34, hx: 0, hy: .84, lean: .06, fx: .5, fy: 1.5, fz: -.5, bx: .4, by: 1.2, bz: .5, ffx: .4, ffy: .3, fbx: .26, fby: .16, head: -.1, yaw: .2, eye: .6, ear: .6, twist: 0 },
  rise: { rot: .1, y: .03, hx: -.4, hy: .42, lean: .6, head: -.1, fx: .4, fy: .2, bx: -.2, by: .14, ffx: .3, fbx: -.16, eye: .8 }, up: { hy: .64, lean: .9, fx: .4, fy: .36, bx: .2, by: .3, head: -.3 },
  /* he has won, as far as he knows. Out comes the map, he shows them where they are, and points, quite sure, the wrong way */
  win1: { hy: .86, lean: .14, head: .4, fx: .64, fy: 1.24, fz: -.26, bx: .64, by: 1.24, bz: .28, twist: 0, mp: 1, mr: 0, eye: .9 }, win2: { hy: .86, lean: .1, head: .2, yaw: .3, fx: .62, fy: 1.5, fz: -.14, bx: .66, by: 1.0, bz: .16, twist: 0, mp: 1, mr: 1.6, eye: 1.2, ear: -.3 }, win3: { hy: .88, lean: .06, head: .1, yaw: .6, fx: .6, fy: 1.34, fz: -.26, bx: .6, by: 1.34, bz: .28, twist: 0, mp: 1, mr: 3.14, eye: 1.2, ear: .8 }, win4: { hy: .92, lean: -.06, head: -.2, yaw: .9, fx: .2, fy: .94, fz: -.4, bx: -.9, by: 1.66, bz: .3, twist: .5, mp: 0, eye: .9, ear: 1 },
  win: { hy: .94, lean: -.1, head: -.16, yaw: .7, fx: .24, fy: .9, fz: -.44, bx: -.96, by: 1.74, bz: .3, twist: .6, mp: 0, eye: .8, ear: 1, jaw: .4 },
  /* the change of sides: round behind them with his nose on the string, left, and left again */
  sldip: { hy: .68, hx: .1, lean: .8, head: .5, fx: .6, fy: .5, fz: -.1, bx: .4, by: .44, bz: .2, twist: 0, eye: 1.2, ear: .4, ffx: .4, fbx: -.3 }, slstring: { hy: .76, hx: .1, lean: .6, head: .4, yaw: .4, fx: .7, fy: .9, fz: 0, bx: .3, by: .8, bz: .2, twist: -.4, eye: 1.3, ear: .6, ffx: .5, ffy: .2, fbx: -.4 }, slwhere: { hy: .88, hx: -.06, lean: .02, head: -.2, yaw: .8, fx: .6, fy: 1.4, fz: -.4, bx: .4, by: 1.44, bz: .46, twist: 0, eye: 1.5, ear: 1, sq: 1.04 }
});
/* four: he runs out of hands and uses the forehead. Arms thrown back, chin up, and down it comes */
Object.assign(POSES.minotaur, {
  L4w: { hy: .92, hx: -.16, lean: -.1, head: -.42, fx: .0, fy: 1.2, fz: -.5, bx: -.16, by: 1.14, bz: .5, twist: 0, ffx: .26, fbx: -.3, eye: 1.2, ear: .5, sq: 1.05 }, L4s: { hy: .78, hx: .32, lean: .8, head: .3, fx: -.4, fy: 1.0, fz: -.48, bx: -.5, by: .96, bz: .5, twist: 0, ffx: .54, fbx: -.48, eye: .1, ear: -1, brow: 1, sq: .96 },
  L4f: { hy: .74, hx: .34, lean: .92, head: .4, fx: -.46, fy: .92, fz: -.46, bx: -.54, by: .88, bz: .5, twist: 0, ffx: .54, fbx: -.5, eye: .1, ear: -.8, brow: 1, sq: .94 }, L4g: { hy: .84, hx: .06, lean: .44, head: .0, fx: .2, fy: 1.0, fz: -.36, bx: .04, by: .96, bz: .34, twist: .1, ffx: .4, fbx: -.34, eye: .7, ear: -.2 } });
for (const k in POSES.count) if (k in POSES.puppet && !(k in POSES.minotaur) && !/~|^(reel|hit)22?$/.test(k)) POSES.minotaur[k] = Object.assign({}, POSES.puppet[k]);
SHOW.minotaur = { me: [[6, 'sldip', 620, .75], [19, 'slstring', 420, .7], [34, 'slwhere', 420, .6], [99, 'idle', 200, .7]], foe: [[11, 'Ms', 700, .8], [99, 'slhuh', 260, .6]] };

/* where his head hangs, off the front of the chest, and where the points of the horns are from there */
export const NECK = .08, OUT = [.25, -.02], UP = .1, TIP = [.12, .42];
const HORN = /^(U|toss|H|s3)s$|^shornss$/, RUN = /^(charge|Hs)$/;
/* What the jointed body and the clay one share: the raking hoof, the legs going round, the map, and the blows that land with the horns or with a shoulder */
export const Lost = B => class extends B {
  update(dt, key, k, z, over) { const f = this.f, m = f.mem || {}, mv = f.mv; this.gt = (this.gt || 0) + dt;
    if (!f.plain) {
      if (f.st === 'charge' && key === 'charge') { key = f.t % 22 > 12 ? 'paw' : 'charge'; k = 230; z = .55; }
      else if (key === 'charge' && f.st === 'atk' && f.mk === 'H' && m.run && f.t < mv.su) { key = this.gt * 60 % 10 < 5 ? 'gala' : 'galb'; k = 900; z = .7; this.free = true; }
      else if (m.lost > 0 && /^(H[fg]|idle|stun|snap|reel2?|hit2?)$/.test(key) && !this.free) { const n = this.lt = (this.lt || 0) + dt; key = n < .14 ? 'skid' : n < .5 ? 'lost1' : n < .86 ? 'lost2' : n % .8 < .5 ? 'lost1' : 'lost3'; k = n < .14 ? 500 : 260; z = .6; } }
    if (!(m.lost > 0)) this.lt = 0;
    this.beatT = key === 'cw' ? (this.beatT || 0) + dt : 0; if (this.beatT > .3) key = 'ct';
    super.update(dt, key, k, z, over); }
  crown(q) { const C = this.chest(q), a = q.lean + q.head; return [C[0] + Math.sin(q.lean * 1.15) * NECK + OUT[0] + Math.sin(a) * UP, C[1] + Math.cos(q.lean * 1.15) * NECK + OUT[1] + Math.cos(a) * UP]; }
  tine(q) { const h = this.crown(q), a = q.lean + q.head, c = Math.cos(a), s = Math.sin(a); return [h[0] + TIP[0] * c + TIP[1] * s, h[1] - TIP[0] * s + TIP[1] * c]; }
  weapon(q, key) { const C = this.chest(q); if (HORN.test(key)) { const e = this.tine(q); return ['head', e[0], e[1], .08, this.crown(q)]; } if (key === 'Ms') return ['head', C[0] + .46, C[1] - .04, .16, [C[0] - .2, C[1] - .1]]; if (key === 'cs') return ['head', C[0] + .3, C[1] - .1, .2, [C[0], C[1] - .3]]; if (key === 'L3s' || key === 'sweeps') return ['foot', q.ffx + .12, q.ffy, .12, [q.hx, q.hy]]; return super.weapon(q, key); }
  aim(foe, q, key) { return /^s[123]/.test(key) ? null : super.aim(foe, q, key); }
  tips(p, C) { const k = this.held; if (HORN.test(k)) { const e = this.tine(p), h = this.crown(p); return [['hx', e[0], [e[1], (e[1] + h[1]) / 2], h[0] - .1]]; } if (k === 'Ms') return [['hx', C[0] + .46, [C[1] + .1, C[1] - .16], .1]]; if (k === 'cs') return [['hx', C[0] + .3, C[1] - .1, .1]]; if (k === 'L3s' || k === 'sweeps') return [['ffx', p.ffx + .14, p.ffy, p.hx + .1]]; return super.tips(p, C); }
};

export const CLAY = 0xb5522f, HIDE = 0x7c3524, HORNC = 0xf2e2bd, HOOF = 0x3a2326, STRING = 0xe0263c, PAPER = 0xf4e3b4, BRASS = 0xe8b23c, KILT = 0xf0e6cf;
/* the map. A maze on it, a red cross, and an arrow that says up, which he has at the bottom */
export function chart(m) { const g = new THREE.Group(), pg = solid(new THREE.BoxGeometry(.012, .56, .74), m(PAPER), .014); g.add(pg); const ln = (y, z, h, w, c = 0x6b4a3a) => { const q = new THREE.Mesh(new THREE.BoxGeometry(.006, h, w), m(c)); q.position.set(.01, y, z); const r = q.clone(); r.position.x = -.01; g.add(q, r); };
  for (const [y, z, h, w] of [[.16, 0, .02, .46], [-.16, .04, .02, .38], [0, -.22, .32, .02], [0, .22, .32, .02], [.07, .04, .02, .24], [-.01, -.1, .17, .02], [-.07, .05, .02, .2], [.02, .13, .1, .02]]) ln(y, z, h, w); ln(.0, .03, .07, .025, STRING); ln(.0, .03, .025, .07, STRING); ln(.21, -.2, .05, .02, STRING); return g; }
class Bull extends Lost(Doll) {
  constructor(s, f) {
    super(s, f, { size: 1.08, coat: CLAY, sleeve: 0x93402a, leg: HIDE, shoe: HOOF, hand: HIDE, handR: .15, rad: [[.19, .21], [.23, .27], [.42, .52], [.27, .3]], armR: [.17, .13], armL: .46, legL: .45, legR: .062, b: { spine: .56, neck: NECK, shoulder: .48, leg: .45 }, up: UP });
    this.gait = GAIT.minotaur; this.tall = .7; const h = this.head, m = c => this.mat(c), sk = m(CLAY), hd = m(HIDE), hn = m(HORNC), ho = m(HOOF), st = m(STRING), br = m(BRASS);
    this.torso.paint(u => u < .2 ? KILT : u < .25 ? BRASS : CLAY); this.shoes.forEach(q => q.home = V(1.2, 1.05, 1.1));
    const k = ball(.25, sk); k.scale.set(1, .95, .95); const mz = ball(.17, m(0xd98a62), .25, -.11, 0); mz.scale.set(1, .8, 1.1); h.add(k, mz, ball(.03, ho, .4, -.07, .07, 0), ball(.03, ho, .4, -.07, -.07, 0)); this.eye = eyes(h, .2, .07, 0, .1, .08, { pupil: .55 });
    const ring = solid(new THREE.TorusGeometry(.065, .018, 6, 16), br, .01); ring.rotation.y = 1.57; ring.position.set(.42, -.18, 0); h.add(ring); this.ring = ring;
    const curl = z => new THREE.CatmullRomCurve3([V(0, .12, z * .18), V(-.04, .16, z * .44), V(.02, .28, z * .64), V(.12, .44, z * .62)]); for (const z of [-1, 1]) for (let i = 0, c = curl(z); i < 9; i++) { const q = c.getPoint(i / 8); h.add(ball(.088 - i * .0085, hn, q.x, q.y, q.z, .016)); }
    this.ears = [-1, 1].map(z => { const e = ball(.09, hd, 0, 0, z * .09, .014), g = new THREE.Group(); e.scale.set(.45, .6, 1.5); g.add(e); g.position.set(-.06, .06, z * .24); h.add(g); return g; });
    const yarn = ball(.13, st, .02, .27, .62, .016); h.add(yarn); this.thread = this.rope(7, .8, [[.016, .016], [.016, .016]], st, { stiff: .02, grav: 7, rings: 14 });
    this.mane = [0, 1, 2, 3, 4].map(i => { const q = ball(.2 - Math.abs(i - 2) * .02, hd); this.body.add(q); return q; }); this.tail = this.rope(6, .62, [[.035, .035], [.03, .03], [.08, .08], [.03, .03]], hd, { stiff: .07, grav: 6 });
    this.map = chart(m); this.body.add(this.map); this.roll = solid(new THREE.CylinderGeometry(.05, .05, .5, 10), m(PAPER), .014); this.body.add(this.roll);
  }
  rounds() { const r = super.rounds(); r[1][2] = .3; return r; }
  extras(p, b, dt) { const h = this.head, c = this.crown(p); h.position.set(c[0] + (b.C.x - this.chest(p)[0]), c[1] + (b.C.y - this.chest(p)[1]), 0); this.ears.forEach((e, i) => { e.rotation.x = (i ? -1 : 1) * p.ear * .6; });
    this.mane.forEach((q, i) => { const u = i / 4; q.position.set(b.C.x - .2 + u * .34, b.C.y + .1 + Math.sin(u * 3) * .1, 0); }); const o = cl(p.mp, 0, 1); this.map.visible = o > .15; this.map.scale.set(1, 1, Math.max(.05, o)); this.map.position.set((b.HF.x + b.HB.x) / 2 + .04, (b.HF.y + b.HB.y) / 2 + .1, (b.HF.z + b.HB.z) / 2); this.map.rotation.set(0, -.95, 0); this.map.rotateZ(-.2); this.map.rotateX(p.mr);
    this.roll.visible = o <= .15; this.roll.position.set(b.H.x - .2, b.H.y + .12, .1); this.roll.rotation.set(.5, 0, .7); }
  dangle(dt) { const d = this.f.dir, H = this.b.H; this.tail.update(dt, this.body.localToWorld(V(H.x - .2, H.y + .02, 0)), V(-.8 * d, -.6, 0).normalize()); this.thread.update(dt, this.head.localToWorld(V(.02, .2, .68)), V(0, -1, 0)); }
}
Object.assign(RIGS, { minotaur: Bull });
Object.assign(HAT, { minotaur: [-.04, .24, 0, .95] });
const beat = T => t => { let a = T[0]; for (const q of T) if (t >= q[0]) a = q; return a; };
const WON = beat([[0, 'win1', 150, .7], [44, 'win2', 200, .6], [78, 'win3', 200, .6], [116, 'win4', 240, .5], [150, 'win', 120, .55]]), ACT = beat([[0, 's3w', 160, .7], [34, 's3i', 200, .65], [58, 's3w', 160, .7], [80, 's3h', 260, .7], [92, 's3s', 700, .6], [102, 's3h', 240, .7], [124, 's3s', 700, .6], [136, 's3h', 240, .7], [157, 's3s', 800, .6], [176, 'lost3', 220, .6], [194, 'lost1', 200, .65]]);
BEATS.minotaur = { win: t => { const a = WON(t); return { key: a[1], k: a[2], z: a[3], own: 1 }; }, s3: t => { const a = ACT(t); return { key: a[1], k: a[2], z: a[3] }; },
  s1: (t, m) => { const q = t - m.su; return q < -4 ? { key: 's1w', k: 190, z: .65 } : q < 12 ? { key: 's1s', k: 900, z: .6 } : null; },
  s2: (t, m) => { const q = t - m.su; return q < -4 ? { key: 's2w', k: 190, z: .65 } : q < 5 ? { key: 's2s', k: 620, z: .6 } : q < 15 ? { key: 's2b', k: 620, z: .6 } : q < 25 ? { key: 's2s', k: 620, z: .6 } : q < 34 ? { key: 's2b', k: 620, z: .6 } : q < 50 ? { key: 's2h', k: 320, z: .6 } : q < 66 ? { key: 's2f', k: 260, z: .6 } : null; } };
/* being the other one in somebody's ending: the rows every two legged fighter shares */
for (const k of Object.keys(POSES.count)) if (/^f[a-z]/.test(k) && !POSES.minotaur[k] && ['puppet', 'gorgon', 'rider', 'squatch'].every(r => POSES[r][k])) POSES.minotaur[k] = POSES.count[k];
