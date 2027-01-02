/* The Gingerbread Man: how he runs and stands, and the plain body he wears until the clay one is here.
   He is as flat as a book, so he fights with his front turned to the house: shoulders, hips and face all lie in one sheet, and a blow is that sheet swinging open or shut like a cover.
   He is never still. His feet jog even when he is only being rude. twist is how far his front is turned to us: 0 is edge on, 1.5 is flat to the glass, and only his counter goes near 0.
   lk: where the eyes look, up or down. rn: the jog on the spot, 0 to 1. */
import * as THREE from './vendor/three.module.min.js';
import { RIGS, HAT, GAIT, ball, solid, cl } from './rigs.js';
import { Doll } from './rigs2.js';
import './rigs3.js';
import { BASE_POSE, POSES, up, upright, BEATS } from './poses.js';
import './poses2.js';
import { SHOW } from './poses3.js';
import './finishshow.js';

GAIT.gingerbread = { near: .1, late: .2, high: .12, lift: .3, top: .17, len: .06, slow: .15, lead: .03, toe: .5, land: .3, sink: .02, trip: .04, run: 1 };   // quick high knees, off the toe before it is down

BASE_POSE.gingerbread = Object.assign({}, upright, { hy: .62, lean: .08, head: -.02, twist: .95, fx: .42, fy: 1.16, fz: .06, bx: -.3, by: .86, bz: .16, ffx: .2, fbx: -.2, wrist: 0, lk: 0, rn: 0, jaw: .25, brow: 0 });
POSES.gingerbread = Object.assign({}, up, {
  /* one mitt up in your face, the other on his hip, and both feet going */
  idle: { rn: 1 },
  /* nobody has hit him for a while: he leans out and waves his ears at you */
  rude: { lean: .24, head: .1, fx: .24, fy: 1.5, fz: .1, bx: -.16, by: 1.5, bz: .2, hy: .58, jaw: 1, eye: 1.2, twist: 1.1, rn: .6, yaw: .1 },
  /* forward he runs, knees high and elbows going; backward he skips, and waves */
  dash: { lean: .46, hx: .06, hy: .62, head: -.36, fx: .36, fy: 1.14, fz: 0, bx: -.44, by: .86, bz: .1, ffx: .34, ffy: .2, fbx: -.36, twist: .8, eye: 1.1, jaw: .8 }, back: { lean: -.24, hx: -.1, hy: .66, head: .14, fx: .56, fy: 1.36, bx: -.46, by: 1.2, ffx: .28, ffy: .22, fbx: -.18, fby: .1, y: .1, twist: 1.1, eye: 1.2, jaw: .9 },
  /* guard: both mitts flat in front like the lid of a tin, and he looks over them */
  block: { hx: -.1, hy: .52, lean: .1, head: .14, fx: .46, fy: 1.24, fz: .06, bx: .34, by: 1.02, bz: .2, twist: .7, eye: .8, jaw: .1, ffx: .24, fbx: -.26, brow: -.4 }, blocked: { hx: -.24, hy: .47, lean: -.06, head: .3, fx: .34, fy: 1.2, fz: .06, bx: .26, by: 1.0, bz: .2, twist: .8, eye: .2, jaw: .1, ffx: .26, fbx: -.36, sq: .93 },
  /* one: a slap with the front mitt, straight off the run */
  L1w: { twist: .55, fx: -.02, fy: 1.24, fz: -.1, hx: -.04, lean: -.02, head: .06, bx: -.3, by: 1.0, eye: 1.1, ffx: .1, ffy: .1 }, L1s: { twist: 1.4, fx: 1.0, fy: 1.28, fz: .04, lean: .2, hx: .12, head: -.16, bx: -.5, by: .92, ffx: .36, fbx: -.24, eye: .8, jaw: .8 },
  L1f: { twist: 1.5, fx: .84, fy: 1.1, fz: .1, lean: .24, hx: .12, bx: -.5, by: .96, ffx: .34, ffy: .03, fbx: -.24 }, L1g: { twist: 1.1, fx: .5, fy: 1.2, lean: .08, hx: .03, bx: -.34, by: .92, jaw: .4 },
  /* two: the back one comes all the way round, and the cover shuts */
  L2w: { twist: 1.55, bx: -.6, by: 1.3, bz: .1, hx: -.05, lean: -.08, head: .1, fx: .44, fy: 1.0, eye: 1.1 }, L2s: { twist: .3, bx: .98, by: 1.34, bz: .0, lean: .26, hx: .14, hy: .6, head: -.1, fx: -.06, fy: .94, fz: -.2, ffx: .3, fbx: -.32, eye: .7, jaw: .7 },
  L2f: { twist: .3, bx: .76, by: 1.02, bz: -.06, lean: .32, hx: .14, hy: .57, head: 0, fx: -.1, fy: .94, fz: -.2, ffx: .3, fbx: -.3 }, L2g: { twist: .7, bx: .16, by: 1.0, bz: .2, lean: .1, fx: .3, fy: 1.08 },
  /* three: a heel, high, leaning right back to look at it */
  L3w: { hy: .6, hx: -.1, lean: .1, head: .2, twist: 1.1, fx: .3, fy: 1.2, bx: -.3, by: 1.1, ffx: .06, ffy: .3, fbx: -.14, eye: 1.2 }, L3s: { hy: .64, hx: .16, lean: -.54, head: .5, twist: 1.3, fx: .2, fy: 1.36, bx: -.56, by: 1.0, bz: .2, ffx: .9, ffy: .7, fbx: -.02, eye: 1, jaw: .9 },
  L3f: { hy: .62, hx: .12, lean: -.38, head: .34, twist: 1.3, fx: .3, fy: 1.3, bx: -.52, by: 1.0, bz: .2, ffx: .62, ffy: .5, fbx: -.02, jaw: .8 }, L3g: { hy: .62, hx: .04, lean: .06, head: 0, twist: 1.1, fx: .36, fy: 1.2, bx: -.3, by: .9, ffx: .24, ffy: .06, fbx: -.14 },
  /* four: both mitts together, flat, as if he were shutting you in a book */
  L4w: { hy: .66, lean: -.14, hx: -.08, head: .06, twist: 1.4, fx: .34, fy: 1.66, fz: -.06, bx: -.52, by: 1.6, bz: .16, eye: 1.2, jaw: .9, sq: 1.04 }, L4s: { hy: .58, lean: .36, hx: .18, head: -.1, twist: .8, fx: .96, fy: 1.36, fz: -.04, bx: .9, by: 1.12, bz: .16, ffx: .36, fbx: -.36, eye: .5, sq: .98 },
  L4f: { hy: .55, lean: .42, hx: .18, twist: .8, fx: .84, fy: 1.18, bx: .78, by: .98, bz: .14, ffx: .36, fbx: -.36, sq: .95 }, L4g: { hy: .62, lean: .04, hx: .02, twist: 1, fx: .5, fy: 1.12, bx: -.1, by: 1.1, bz: .2, jaw: .8 },
  /* Mind Your Chin: down he folds, and up comes the mitt with all of him behind it, on one toe */
  Uw: { hy: .44, lean: .36, hx: -.06, head: -.14, lk: .8, twist: 1.5, bx: -.36, by: .5, bz: .16, fx: .4, fy: .9, ffx: .24, fbx: -.28, eye: 1.2, jaw: .2, sq: .94 }, Us: { hy: .72, lean: -.06, hx: .14, head: -.24, lk: 1, twist: .4, bx: .66, by: 1.66, bz: .04, fx: -.2, fy: .84, fz: -.2, ffx: .2, ffy: .2, fbx: .0, eye: 1.3, jaw: 1, sq: 1.08 },
  Uf: { hy: .76, lean: -.18, hx: .1, head: -.3, lk: 1, twist: .35, bx: .42, by: 1.86, bz: .06, fx: -.26, fy: .84, ffx: .22, ffy: .26, fbx: .02, eye: 1.4, jaw: 1, sq: 1.06 }, Ug: { hy: .62, lean: .02, twist: .8, bx: .06, by: 1.3, bz: .2, fx: .3, fy: 1.0, head: 0, jaw: .6 },
  /* the medium: he opens like a door, right back on his heel, and slams. The mitt is the handle, the door is him */
  Mw: { hy: .6, hx: -.22, lean: -.3, head: .1, twist: 1.6, bx: -.74, by: 1.5, bz: -.04, fx: .36, fy: 1.14, fz: .1, ffx: .26, ffy: .16, fbx: -.3, eye: 1.3, jaw: .1, brow: -.5, sq: .98 }, Ms: { hy: .56, hx: .26, lean: .42, head: -.06, twist: .26, bx: 1.1, by: 1.3, bz: -.06, fx: -.4, fy: 1.1, fz: -.22, ffx: .5, fbx: -.48, eye: .4, jaw: 1, brow: -.5, sq: 1.03 },
  Mf: { hy: .5, hx: .26, lean: .56, head: .06, twist: .25, bx: .84, by: .76, bz: -.16, fx: -.46, fy: 1.2, fz: -.2, ffx: .5, fbx: -.46, eye: .3, sq: .93 }, Mg: { hy: .6, hx: .06, lean: .1, head: -.02, twist: .8, bx: .2, by: .9, bz: .2, fx: .24, fy: 1.1, ffx: .26, fbx: -.24, eye: 1.1, jaw: .7 },
  /* the last of a run: a cartwheel of a slap, the far mitt over the top */
  Ew: { hy: .66, twist: .4, lean: -.2, hx: -.14, fx: -.5, fy: 1.5, fz: -.16, bx: .2, by: 1.0, bz: .24, head: .1, eye: 1.2, ffx: .1, ffy: .14, fbx: -.28 }, Es: { hy: .55, twist: 1.55, lean: .4, hx: .24, fx: 1.08, fy: 1.24, fz: .06, bx: -.62, by: 1.16, bz: .1, head: -.12, ffx: .46, fbx: -.44, eye: .4, jaw: 1, sq: 1.02 },
  Ef: { hy: .49, twist: 1.6, lean: .54, hx: .24, fx: .8, fy: .7, fz: .12, bx: -.6, by: 1.36, bz: .1, head: .0, ffx: .46, fbx: -.44, eye: .4, sq: .93 }, Eg: { hy: .6, lean: .0, head: 0, twist: 1.1, fx: .4, fy: 1.1, bx: -.36, by: .9, jaw: .8, eye: 1.1 },
  /* the big one: he crouches like a cat on a shelf, then all of him goes, flat, arms and legs out, and lands on you like a tray */
  charge: { hy: .4, hx: -.2, lean: .34, head: -.24, twist: 1.0, fx: -.1, fy: .7, fz: .1, bx: -.56, by: .84, bz: .2, ffx: .2, fbx: -.34, eye: 1.3, jaw: .1, brow: -.6, lk: .4, sq: .88 }, Hs: { y: .2, hy: .76, hx: .5, lean: .42, head: -.2, twist: .62, fx: .6, fy: 1.5, fz: -.42, bx: -.3, by: 1.56, bz: .5, ffx: .06, ffy: .44, fbx: -.5, fby: .5, eye: 1.2, jaw: 1, sq: 1.06 },
  Hf: { y: 0, hy: .4, hx: .24, lean: .5, head: -.2, twist: .9, fx: .56, fy: .74, fz: .0, bx: -.2, by: .7, bz: .24, ffx: .42, fbx: -.4, eye: .3, jaw: .4, sq: .84 }, Hg: { hy: .6, hx: .06, lean: .0, head: .04, twist: 1.05, fx: .4, fy: 1.1, bx: -.3, by: .86, eye: 1.1, jaw: 1 },
  shovew: { hy: .56, hx: -.1, lean: -.06, head: .1, twist: .9, fx: .1, fy: 1.14, bx: -.1, by: 1.08, bz: .2, eye: 1.1 }, shoves: { hy: .56, hx: .22, lean: .44, head: -.14, twist: .7, fx: .98, fy: 1.24, bx: .92, by: 1.08, bz: .12, ffx: .36, fbx: -.4, eye: .5, jaw: .8, sq: 1.02 },
  sweepw: { hy: .44, hx: -.06, lean: .24, head: 0, twist: .9, ffx: -.06, ffy: .12, fbx: -.24, fx: .3, fy: .9, bx: -.36, by: .6 }, sweeps: { hy: .42, hx: .2, lean: -.4, head: .36, twist: 1.4, ffx: .96, ffy: .32, fbx: -.06, fx: .1, fy: 1.1, bx: -.5, by: .6, bz: .2, eye: 1.2, jaw: .9 },
  spinw: { hy: .62, twist: .4, lean: -.06, hx: -.1, fx: -.4, fy: 1.36, fz: -.12, bx: .2, by: 1.0, bz: .2 }, spins: { hy: .57, twist: 1.55, lean: .32, hx: .2, fx: 1.06, fy: 1.24, fz: .04, bx: -.56, by: 1.1, head: -.1, ffx: .4, fbx: -.4, eye: .5, jaw: .9 },
  thrustw: { hy: .6, hx: -.12, lean: -.1, bx: -.56, by: 1.2, bz: .1, twist: 1.5, fx: .4, fy: 1.0, head: .1 }, thrusts: { hy: .57, hx: .24, lean: .36, bx: 1.08, by: 1.28, bz: -.02, twist: .3, fx: -.2, fy: 1.0, fz: -.2, head: -.1, ffx: .4, fbx: -.4, eye: .5, jaw: .8 },
  lurew: { hy: .62, lean: .0, head: .04, yaw: .2, twist: 1.1, fx: .3, fy: 1.0, bx: -.3, by: 1.5, bz: .2, eye: 1.2, jaw: 1 },
  /* Three Coats: he has a good look at both mitts, and wipes them on you, down one side and up the other */
  coatw: { hy: .64, hx: -.1, lean: -.06, head: .2, lk: -.8, twist: 1.1, fx: .24, fy: 1.3, fz: .16, bx: -.14, by: 1.26, bz: .26, eye: 1.3, jaw: .2, ffx: .2, fbx: -.24 }, coats: { hy: .54, hx: .22, lean: .4, head: -.04, twist: .8, fx: .94, fy: 1.5, fz: -.02, bx: .9, by: .92, bz: .16, ffx: .38, fbx: -.38, eye: .8, jaw: 1, sq: 1.02 }, coatf: { hy: .52, hx: .2, lean: .42, head: 0, twist: .8, fx: .9, fy: .9, fz: .02, bx: .84, by: 1.44, bz: .12, ffx: .38, fbx: -.38, eye: .9, jaw: 1 }, coatg: { hy: .62, hx: 0, lean: .0, head: .1, lk: -.6, twist: 1.1, fx: .36, fy: 1.06, fz: .2, bx: -.26, by: 1.04, bz: .3, eye: 1.1, jaw: .8 },
  /* Side On: he is a line. Then the flat of him comes round */
  cw: { hy: .68, hx: -.16, lean: -.02, head: .0, yaw: .9, twist: -.06, fx: .02, fy: .74, fz: -.14, bx: .02, by: .72, bz: .16, ffx: -.06, fbx: -.2, eye: .9, jaw: .05, sq: 1.05 }, ce: { hy: .68, hx: -.18, lean: .03, head: .02, yaw: .7, twist: -.02, fx: .03, fy: .76, fz: -.14, bx: .03, by: .74, bz: .16, ffx: -.06, fbx: -.2, eye: 1.4, jaw: 1, sq: 1.05 }, ct: { hy: .6, hx: -.16, lean: -.14, head: .1, twist: 1.6, bx: -.7, by: 1.3, bz: .06, fx: .3, fy: 1.0, ffx: .1, fbx: -.3, eye: 1.1, jaw: .3 }, cs: { hy: .58, hx: .2, lean: .32, head: -.1, twist: .28, bx: 1.06, by: 1.42, bz: -.02, fx: -.3, fy: 1.0, fz: -.2, ffx: .4, fbx: -.4, eye: .6, jaw: 1, sq: 1.03 },
  /* Not My Buttons: a hand on the top button and a look of real pain, then off it comes, and so do the others */
  s1w: { hy: .6, hx: -.06, lean: .04, head: .3, lk: -1, twist: 1.25, bx: .1, by: 1.0, bz: .34, fx: .4, fy: 1.2, fz: .1, eye: 1.3, jaw: .2, brow: .7 }, s1p: { hy: .62, hx: -.14, lean: -.16, head: .04, twist: 1.55, bx: -.6, by: 1.4, bz: .14, fx: .5, fy: 1.1, eye: .9, jaw: .8, ffx: .24, ffy: .12, fbx: -.28, brow: -.5 }, s1s: { hy: .58, hx: .16, lean: .28, head: -.1, twist: .4, bx: .96, by: 1.3, bz: .0, fx: -.16, fy: .94, fz: -.14, ffx: .38, fbx: -.34, eye: .7, jaw: 1, brow: -.5 }, s1b: { hy: .59, hx: .08, lean: .12, head: .02, twist: 1.2, bx: .06, by: .96, bz: .34, fx: .2, fy: 1.0, ffx: .34, fbx: -.32, eye: 1 }, s1f: { hy: .58, hx: .14, lean: .2, twist: .5, bx: .74, by: 1.1, bz: .1, fx: 0, fy: .96, ffx: .36, fbx: -.34, jaw: .6 }, s1g: { hy: .6, lean: .06, head: .34, lk: -1, twist: 1.25, bx: .06, by: .9, bz: .32, fx: .2, fy: .9, fz: .28, eye: 1.2, jaw: .1, brow: .8 },
  /* The Rolling Pin: he whistles for it, hops up on it, and runs on the top as it goes over you */
  s2w: { hy: .62, hx: -.1, lean: -.12, head: .0, yaw: .3, twist: 1.1, fx: .3, fy: .9, bx: -.06, by: 1.42, bz: .3, eye: 1.1, jaw: 1, lk: .3 }, s2j: { y: .3, hy: .6, hx: -.06, lean: .12, head: -.06, twist: 1.1, fx: .5, fy: 1.5, bx: -.56, by: 1.46, bz: .1, ffx: .2, ffy: .36, fbx: -.2, fby: .28, eye: 1.3, jaw: 1 }, s2s: { y: .42, hy: .58, hx: .12, lean: .3, head: -.16, twist: 1.0, fx: .66, fy: 1.3, bx: -.6, by: 1.3, bz: .1, ffx: .2, ffy: .05, fbx: -.2, eye: 1.2, jaw: 1, rn: 2 }, s2f: { y: .06, hy: .52, hx: .1, lean: .1, head: 0, twist: 1.1, fx: .5, fy: 1.24, bx: -.5, by: 1.2, ffx: .3, fbx: -.3, sq: .92, jaw: .8 }, s2g: { hy: .62, lean: -.04, head: 0, twist: 1.2, fx: .2, fy: .84, fz: .2, bx: -.24, by: .84, bz: .26, jaw: .9 },
  /* A Batch Of Forty: pulls the oven door down, stands aside, counts them by, and is last over the top himself */
  s3w: { hy: .6, hx: -.1, lean: -.1, head: -.1, lk: .6, twist: 1.3, fx: .1, fy: 1.7, bx: -.4, by: 1.66, bz: .2, eye: 1.2, jaw: .2 }, s3o: { hy: .48, hx: -.04, lean: .36, head: 0, twist: 1.2, fx: .5, fy: .74, fz: .1, bx: -.1, by: .7, bz: .24, eye: .8, jaw: .9, sq: .95 }, s3c: { hy: .63, hx: 0, lean: -.1, head: .0, yaw: .3, twist: 1.2, fx: .62, fy: 1.3, fz: .1, bx: -.3, by: .86, bz: .2, eye: 1, jaw: .8 }, s3n: { hy: .63, hx: 0, lean: -.02, head: .12, yaw: .2, twist: 1.2, fx: .56, fy: 1.0, fz: .14, bx: -.3, by: .86, bz: .2, eye: .8, jaw: .2 },
  /* struck: he goes all in one piece, like a tray that has been dropped, and his feet leave the floor at anything */
  snap: { lean: -.1, head: -.36, yaw: .2, hx: -.06, hy: .62, eye: .1, twist: 1.2, fx: .5, fy: 1.1, bx: -.3, by: 1.1, jaw: .9, ffx: .3, ffy: .1 }, reel: { lean: -.4, head: .1, yaw: .3, hx: -.18, hy: .6, twist: 1.5, fx: .5, fy: 1.5, bx: -.6, by: 1.3, bz: .1, eye: .15, ffx: .34, ffy: .24, fbx: -.3, jaw: .9 }, reel2: { lean: -.3, head: -.2, yaw: -.2, hx: -.18, hy: .58, twist: .5, fx: .4, fy: 1.0, bx: .1, by: 1.5, bz: .2, eye: .15, ffx: .3, ffy: .1, fbx: -.34, jaw: .9 },
  hit: { lean: -.5, head: -.1, hx: -.12, hy: .62, twist: 1.35, fx: .6, fy: 1.56, bx: -.56, by: 1.5, bz: .1, eye: .1, jaw: 1, fbx: -.3, ffx: .36, ffy: .3 }, hit2: { lean: .56, head: .2, hx: -.24, hy: .54, twist: .7, fx: .56, fy: .9, bx: .3, by: .84, bz: .2, ffx: .24, fbx: -.34, eye: .1, jaw: .8 },
  fell: { lean: .56, head: .2, hx: -.44, hy: .6, y: .24, fx: .76, fy: 1.2, bx: .5, by: 1.1, bz: .2, ffx: .4, ffy: .34, fbx: .14, fby: .26, twist: .8, eye: .1, jaw: 1, sq: .97 },
  air: { rot: 1.2, lean: .1, hy: .6, fx: .6, fy: 1.5, bx: -.56, by: 1.4, bz: .1, ffx: .34, ffy: .2, fbx: -.34, fby: .24, head: .0, twist: 1.3, eye: .15, jaw: 1 }, splat: { rot: .05, lean: -.04, hx: -.14, hy: .66, fx: .62, fy: 1.5, fz: 0, bx: -.6, by: 1.44, bz: .1, head: -.06, sq: .96, ffx: .36, ffy: .2, fbx: -.36, fby: .16, twist: 1.5, eye: .1, jaw: .6 },
  stun: { lean: .16, hy: .54, hx: 0, head: .3, yaw: .2, fx: .26, fy: .66, fz: .0, bx: -.26, by: .62, bz: .16, twist: 1.1, eye: .4, lk: -.5, jaw: .5 },
  /* down: flat on his back, quite flat, all four corners out. He would stack */
  down: { rot: 1.52, y: .12, hx: 0, hy: .62, lean: 0, fx: .6, fy: 1.24, fz: 0, bx: -.6, by: 1.2, bz: .1, ffx: .3, ffy: .1, fbx: -.3, fby: .1, head: 0, eye: .15, twist: 1.3, jaw: .4 },
  rise: { rot: .1, y: .02, hx: -.34, hy: .3, lean: .3, head: -.1, fx: .3, fy: .5, bx: -.6, by: .12, ffx: .2, fbx: -.06, eye: .8, twist: 1 }, up: { hy: .44, lean: .6, fx: .4, fy: .4, bx: -.1, by: .4, bz: .2, head: -.3, twist: .9 },
  /* he has won: feels for the corner that is missing, looks at the empty mitt, shrugs, and does the only lap he has room for */
  win1: { hy: .62, lean: .0, head: .1, yaw: .2, lk: .8, twist: 1.3, fx: .3, fy: .84, fz: .1, bx: -.14, by: 1.66, bz: .2, eye: 1.2, jaw: .1, brow: .6 }, win2: { hy: .6, lean: .04, head: .26, lk: -.9, twist: 1.3, fx: .2, fy: .9, fz: .2, bx: .06, by: 1.14, bz: .36, eye: 1.3, jaw: .3, brow: .8 }, win3: { hy: .6, lean: -.04, head: .06, twist: 1.35, fx: .5, fy: 1.04, fz: .2, bx: -.52, by: 1.02, bz: .24, eye: .6, jaw: .2, brow: .5 }, win4: { hy: .64, lean: .2, head: -.14, twist: 1.0, fx: .5, fy: 1.6, bx: -.5, by: 1.56, bz: .1, eye: 1.1, jaw: 1, rn: 2 },
  win: { hy: .62, lean: -.1, head: .06, yaw: .2, twist: 1.35, fx: .2, fy: .84, fz: .16, bx: -.24, by: .84, bz: .26, eye: .8, jaw: 1, ffx: .26, ffy: .0, fbx: -.22 },
  /* the change of sides: he drops like a letter, goes under, and stands up behind you with a finger out */
  sldip: { hy: .44, lean: .5, head: -.3, twist: .9, fx: .5, fy: .6, bx: .2, by: .5, bz: .2, ffx: .1, fbx: -.34, eye: 1.2, jaw: .6, sq: .92 }, slflat: { rot: -1.44, y: .1, hy: .62, hx: 0, lean: 0, head: 0, twist: .1, fx: .1, fy: 1.5, fz: -.2, bx: .1, by: 1.5, bz: .3, ffx: .02, ffy: .04, fbx: -.06, fby: .04, eye: 1.3, jaw: 1 }, slturn: { hy: .6, lean: -.1, head: .0, yaw: .2, twist: 1.2, fx: .7, fy: 1.3, bx: -.3, by: .86, bz: .2, eye: 1.1, jaw: 1 }
});
/* whatever the two men in long clothes can both be asked to do, he can be asked too, a head shorter and with his front to the house */
const SHORT = q => { const r = Object.assign({}, q); for (const k of ['fy', 'by']) if (r[k] > .5) r[k] *= .83; if (r.hy) r.hy *= .67; for (const k of ['ffx', 'fbx']) if (r[k]) r[k] *= .75; r.twist = cl(.95 + (r.twist || 0) * .4, .3, 1.5); return r; };
for (const k in POSES.count) if (k in POSES.puppet && !(k in POSES.gingerbread) && !/~|^(reel|hit)22?$/.test(k)) POSES.gingerbread[k] = SHORT(POSES.puppet[k]);
SHOW.gingerbread = { me: [[5, 'sldip', 800, .8], [20, 'slflat', 900, .8], [34, 'slturn', 420, .6], [99, 'idle', 200, .7]], foe: [[11, 'Ms', 700, .8], [99, 'slhuh', 260, .6]] };

/* What the jointed body and the clay one share */
const HEAD = { N: .1, U: .27 };
export const Biscuit = B => class extends B {
  update(dt, key, k, z, over) { const f = this.f;
    this.beatT = key === 'cw' ? (this.beatT || 0) + dt : 0; if (key === 'cw') { key = this.beatT < .1 ? 'cw' : this.beatT < .46 ? 'ce' : 'ct'; k = key === 'ce' ? 260 : 620; z = .7; }
    this.calmT = key === 'idle' ? (this.calmT || 0) + dt : 0; if (key === 'idle' && !f.plain && this.calmT % 5.2 > 3.9) { key = 'rude'; k = 240; z = .6; }
    this.jog = (this.jog || 0) + dt * (this.p && this.p.rn > 1.4 ? 30 : 12.5); this.want = key; super.update(dt, key, k, z, over); }
  belly(q) { const C = this.chest(q); return [C[0] + .12, C[1] - .12]; }
  weapon(q, key) { if (key === 'Hs') { const m = this.belly(q); return ['chest', m[0], m[1], .2, [q.hx, q.hy]]; } if (key === 'L3s' || key === 'sweeps') return ['foot', q.ffx + .1, q.ffy, .12, [q.hx, q.hy]]; return super.weapon(q, key); }
  aim(foe, q, key) { return /^s[123]/.test(key) ? null : super.aim(foe, q, key); }
  tips(p, C) { const k = this.held; if (k === 'Hs') { const m = this.belly(p); return [['hx', m[0], [m[1] - .1, m[1] + .1], .2]]; } if (k === 'L3s' || k === 'sweeps') return [['ffx', p.ffx + .14, p.ffy, p.hx + .1]]; return super.tips(p, C); }
};

export const BAKED = 0xb8692f, CRUST = 0x8d4a20, ICING = 0xff5aa6, GINGER = 0xe2913c, CURRANT = 0x2a1410;
class Gingerbread extends Biscuit(Doll) {
  constructor(s, f) {
    super(s, f, { size: 1, coat: BAKED, sleeve: BAKED, leg: BAKED, shoe: BAKED, hand: BAKED, handR: .1, rad: [[.12, .2], [.12, .25], [.12, .27], [.09, .09]], armR: [.085, .085], armL: .34, legL: .29, legR: .11, b: { spine: .4, neck: HEAD.N, shoulder: .25, leg: .29 }, up: HEAD.U, yaw: 0 });
    this.gait = GAIT.gingerbread; this.tall = .42; const sk = this.mat(BAKED), h = this.head, ic = this.mat(ICING), cu = this.mat(CURRANT); this.disc = new THREE.Group(); h.add(this.disc);
    const k = ball(.31, sk); k.scale.set(.34, 1, 1.08); this.disc.add(k); this.lids = [-1, 1].map(q => { const e = ball(.05, cu, .1, .05, q * .12, .01); this.disc.add(e); return e; }); const m = solid(new THREE.TorusGeometry(.13, .022, 6, 14, 2.4), ic, .01); m.rotation.set(0, Math.PI / 2, 0); m.rotation.x = Math.PI + .37 - .0; m.position.set(.1, -.04, 0); this.disc.add(m); this.grin = m;
    this.btn = [0, 1, 2].map(i => { const b = ball(.05, ic); b.scale.set(1, 1, 1); this.body.add(b); return b; }); }
  extras(p, b) { const t = p.twist; this.disc.rotation.y = Math.min(-.75, -t * .8); this.lids.forEach(e => e.scale.y = Math.max(.1, cl(this.lid * p.eye, 0, 1.3))); this.btn.forEach((q, i) => { const u = .15 + i * .32; q.position.set(b.H.x + (b.C.x - b.H.x) * u + Math.cos(t) * .13, b.H.y + (b.C.y - b.H.y) * u, Math.sin(t) * .13); }); }
}
Object.assign(RIGS, { gingerbread: Gingerbread });
Object.assign(HAT, { gingerbread: [0, .36, 0, .95] });
const beat = T => t => { let a = T[0]; for (const q of T) if (t >= q[0]) a = q; return a; };
const WON = beat([[0, 'win1', 180, .7], [34, 'win2', 240, .65], [64, 'win3', 220, .6], [88, 'win4', 300, .55], [140, 'win', 260, .5]]), ACT = beat([[0, 's3w', 190, .7], [28, 's3o', 620, .6], [50, 's3c', 260, .6], [84, 's3n', 260, .6], [96, 's3c', 300, .6], [116, 's3n', 260, .6], [126, 's3c', 300, .6], [138, 'charge', 420, .7], [148, 'Hs', 700, .7], [154, 'Hf', 600, .6], [172, 'Hg', 220, .7]]);
/* hits are counted from the first. Not My Buttons lets go on each; the pin has him on top of it from just before */
BEATS.gingerbread = { win: t => { const a = WON(t); return { key: a[1], k: a[2], z: a[3], own: 1 }; }, s3: t => { const a = ACT(t); return { key: a[1], k: a[2], z: a[3] }; },
  s1: (t, m) => { const q = t - m.su; if (q < -7) return { key: 's1w', k: 260, z: .6 }; if (q < 0) return { key: 's1p', k: 700, z: .7 }; if (q > 24) return null; const u = q % 9; return u < 4 || q >= 18 ? { key: 's1s', k: 1100, z: .7 } : { key: 's1p', k: 900, z: .7 }; },
  s2: (t, m) => { const q = t - m.su; return q < -12 ? { key: 's2w', k: 220, z: .65 } : q < -3 ? { key: 's2j', k: 420, z: .6 } : q < 18 ? { key: 's2s', k: 420, z: .6 } : q < 28 ? { key: 's2f', k: 500, z: .55 } : null; } };
/* being the other one in somebody's ending: the rows every two legged fighter shares */
for (const k of Object.keys(POSES.count)) if (/^f[a-z]/.test(k) && !POSES.gingerbread[k] && ['puppet', 'gorgon', 'rider', 'squatch'].every(r => POSES[r][k])) POSES.gingerbread[k] = SHORT(POSES.count[k]);
