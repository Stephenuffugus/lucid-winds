/* The Alien: how he stands and moves, and the plain body he wears until the clay one is here.
   A tired junior scientist with a form to fill in. Everything he does he does for the first time and by the book: a prod, a look, a note. His feet are careful because gravity is new to him, and his head always gets there a moment after he does.
   The far hand has the clipboard, the near one the pen. cb: how far the board is turned up to his eyes. sl: how far the moustache has come off. lk: where the eyes look, up or down. */
import * as THREE from './vendor/three.module.min.js';
import { RIGS, HAT, GAIT, ball, solid, vec as V, cl } from './rigs.js';
import { Doll } from './rigs2.js';
import './rigs3.js';
import { BASE_POSE, POSES, up, upright, BEATS } from './poses.js';
import './poses2.js';
import { SHOW } from './poses3.js';
import './finishshow.js';

GAIT.alien = { near: .11, late: .3, high: .09, lift: .24, top: .13, len: .07, slow: .2, lead: .02, toe: .3, land: .2, sink: .015, trip: .05, run: .8 };   // small high careful steps, flat on the sole, as if the floor might not be there

BASE_POSE.alien = Object.assign({}, upright, { hy: .72, lean: .06, head: .06, twist: .3, fx: .34, fy: 1.08, fz: .0, bx: .34, by: 1.1, bz: .16, ffx: .15, fbx: -.15, wrist: .3, cb: .35, sl: 0, lk: 0, jaw: 0, brow: 0 });
POSES.alien = Object.assign({}, up, {
  /* board against his shirt, pen over it, waiting for you to do something worth writing down */
  idle: {},
  /* a note: board up, pen down on it, and the head goes after the pen. Then one nod, which is all you get */
  write: { fx: .34, fy: 1.3, fz: .02, bx: .42, by: 1.34, bz: .12, cb: 1, head: .34, lean: .1, lk: -.7, eye: .8, twist: .1 }, nod: { fx: .32, fy: 1.22, bx: .2, by: 1.56, bz: .2, cb: .9, head: .62, lean: .12, hy: .69, lk: -.4, eye: .55, twist: .05, sq: .98 }, seen: { fx: .3, fy: 1.14, bx: .24, by: 1.62, bz: .22, cb: .5, head: -.1, lean: -.02, hy: .75, lk: .3, eye: 1.25, twist: .1 },
  /* one kind Understood: he stands quite differently. Board under his arm, pen behind his back, rocking on his heels */
  sure: { lean: -.06, hy: .74, head: .02, fx: .12, fy: .96, fz: -.2, cb: .1, bx: -.3, by: .86, bz: .1, twist: .1, eye: .75, lk: .2, ffx: .1, fbx: -.1 },
  /* forward he trots with his knees up; backward he goes as he was told to with bears, arms out, no sudden movements */
  dash: { lean: .5, hx: .06, hy: .7, head: -.5, fx: -.1, fy: .9, fz: -.26, bx: -.3, by: .8, bz: .26, ffx: .34, ffy: .18, fbx: -.32, cb: .1, eye: 1.2, twist: 0 }, back: { lean: -.18, hx: -.12, hy: .76, head: .1, fx: .5, fy: 1.3, fz: -.22, bx: .46, by: 1.28, bz: .28, ffx: .24, ffy: .2, fbx: -.16, fby: .1, y: .08, cb: .2, eye: 1.3, twist: 0 },
  /* he gets behind the clipboard. All that fits behind it is his chin */
  block: { hx: -.12, hy: .6, lean: .2, head: .22, fx: .4, fy: 1.36, fz: .04, bx: .3, by: 1.2, bz: .16, cb: 1.2, twist: 0, eye: .7, lk: -.3, ffx: .18, fbx: -.24 }, blocked: { hx: -.26, hy: .55, lean: .06, head: .34, fx: .24, fy: 1.34, fz: .04, bx: .2, by: 1.18, bz: .14, cb: 1.3, twist: 0, eye: .25, ffx: .22, fbx: -.34, sq: .94, sl: .3 },
  /* it was in the notes: the board is there first, he is looking somewhere else, and one finger is up */
  noted: { hx: -.06, hy: .74, lean: -.04, head: -.08, yaw: -.4, fx: .5, fy: 1.36, fz: .02, bx: .06, by: 1.8, bz: .26, cb: 1.2, twist: -.1, eye: .6, lk: .3, ffx: .16, fbx: -.18 },
  /* one: a prod with the pen, arm quite straight, face as far from it as the neck allows */
  L1w: { twist: .8, bx: -.2, by: 1.24, hx: -.06, lean: -.06, head: .1, fx: .2, fy: 1.1, cb: .2, eye: 1.2 }, L1s: { twist: -.9, bx: 1.12, by: 1.3, bz: -.04, lean: .2, hx: .1, head: -.34, yaw: -.25, fx: -.1, fy: 1.1, cb: .2, ffx: .3, fbx: -.24, eye: .6 },
  /* two: a tap with the flat of the clipboard, from the side, as one tests a melon */
  L2w: { twist: -.8, fx: .0, fy: 1.6, fz: -.3, lean: -.04, hx: -.04, bx: .2, by: 1.0, head: .16, cb: .1, lk: .3 }, L2s: { twist: 1.0, fx: 1.06, fy: 1.42, fz: .06, lean: .3, hx: .12, hy: .7, bx: -.26, by: .96, head: .0, cb: .1, ffx: .32, fbx: -.24 },
  /* three: his foot goes out by itself. He is as surprised as you are */
  L3w: { hy: .66, hx: -.1, lean: .14, head: .5, lk: -1, fx: .2, fy: 1.3, bx: .1, by: 1.26, bz: .2, ffx: -.1, ffy: .16, fbx: -.2, eye: 1.4, cb: .4, twist: 0 }, L3s: { hy: .68, hx: .22, lean: -.5, head: .74, lk: -.8, fx: .1, fy: 1.5, fz: -.36, bx: -.2, by: 1.46, bz: .4, ffx: .94, ffy: .36, fbx: .02, eye: 1.5, cb: .3, twist: .2 },
  /* four: pen and board together, both arms out, as if he were closing a drawer on you */
  L4w: { hy: .76, lean: -.12, hx: -.08, head: .1, fx: .1, fy: 1.24, fz: -.3, bx: .06, by: 1.22, bz: .36, twist: 0, eye: 1.1, cb: .6 }, L4s: { hy: .68, lean: .4, hx: .18, head: -.1, fx: 1.0, fy: 1.36, fz: .0, bx: 1.02, by: 1.22, bz: .04, twist: 0, eye: .5, cb: 1, ffx: .34, fbx: -.34, sq: 1.02 },
  /* And How Is This: the board comes up flat under the chin, to see what the head does */
  Uw: { hy: .54, lean: .5, hx: -.06, head: -.1, lk: .8, twist: -.6, fx: .2, fy: .6, fz: -.06, bx: -.2, by: .84, bz: .2, cb: 0, ffx: .22, fbx: -.24, eye: 1.2 }, Us: { hy: .84, lean: -.06, hx: .12, head: -.34, lk: 1, twist: .6, fx: .72, fy: 1.84, fz: .02, bx: -.3, by: 1.0, bz: .2, cb: 0, ffx: .24, fbx: -.16, eye: 1.3, sq: 1.06 },
  /* the head butt. The neck was not made for it. He shuts his eyes, it goes, and the rest of him is pulled after it */
  Mw: { hy: .62, hx: -.24, lean: -.5, head: -.56, fx: .3, fy: 1.1, fz: -.3, bx: .1, by: 1.06, bz: .36, twist: 0, eye: 1.5, lk: .6, ffx: .2, ffy: .12, fbx: -.32, cb: .1, sq: .97 }, Ms: { hy: .66, hx: .3, lean: .84, head: .5, fx: -.6, fy: 1.0, fz: -.2, bx: -.66, by: .96, bz: .26, twist: 0, eye: .05, ffx: .36, fbx: -.4, cb: .1, sq: 1.04, sl: .25 },
  /* the last of a run: he goes once round with the board held out, and has to be careful where he stops */
  Ew: { hy: .7, twist: -1.6, lean: .0, hx: -.1, fx: -.5, fy: 1.2, bx: .36, by: 1.2, head: .1, cb: 0, eye: 1.1 }, Es: { hy: .7, twist: 1.3, lean: .36, hx: .2, fx: 1.12, fy: 1.5, fz: .06, bx: -.5, by: 1.1, bz: .2, head: -.1, cb: 0, ffx: .36, fbx: -.36, eye: .4, sq: 1.03 },
  /* the big one: up he floats, a hand from the floor, quite straight, toes together. Then both feet, at you */
  charge: { y: .26, hy: .78, hx: -.1, lean: -.02, head: .16, lk: -.8, fx: .12, fy: 1.0, fz: -.26, bx: .1, by: 1.0, bz: .3, twist: 0, ffx: .05, ffy: .1, fbx: -.03, fby: .08, eye: 1.3, cb: .1, sq: 1.05 }, Hs: { y: .12, hy: .98, hx: .28, lean: -.72, head: .7, lk: -.6, fx: .0, fy: 1.5, fz: -.5, bx: -.16, by: 1.46, bz: .5, twist: 0, ffx: .96, ffy: .86, fbx: .92, fby: .72, eye: .4, cb: .1, sq: 1.03 },
  shovew: { hy: .68, hx: -.1, lean: 0, head: .1, fx: .1, fy: 1.14, bx: .1, by: 1.12, bz: .16, cb: .8, twist: 0 }, shoves: { hy: .68, hx: .22, lean: .46, head: -.16, fx: 1.0, fy: 1.28, bx: 1.0, by: 1.16, bz: .06, cb: 1, twist: 0, ffx: .36, fbx: -.36, eye: .5, sq: 1.03 },
  sweepw: { hy: .54, hx: -.06, lean: .2, head: .4, lk: -.8, ffx: -.1, ffy: .14, fbx: -.2, fx: .2, fy: 1.1, bx: .0, by: 1.0, bz: .24, twist: 0 }, sweeps: { hy: .58, hx: .24, lean: -.5, head: .7, lk: -.8, ffx: .96, ffy: .32, fbx: .0, fx: .1, fy: 1.24, fz: -.3, bx: -.3, by: 1.1, bz: .36, twist: .2, eye: 1.4 },
  spinw: { hy: .68, twist: -1.5, lean: .06, fx: -.4, fy: 1.2, bx: .34, by: 1.2, cb: 0 }, spins: { hy: .7, twist: 1.3, lean: .3, hx: .18, fx: 1.1, fy: 1.36, fz: .04, bx: -.44, by: 1.1, head: -.1, cb: 0, ffx: .34, fbx: -.34 },
  thrustw: { hy: .68, hx: -.1, lean: -.06, bx: -.3, by: 1.24, twist: .9, fx: .3, fy: 1.1, head: .1 }, thrusts: { hy: .68, hx: .24, lean: .4, bx: 1.16, by: 1.34, bz: -.02, twist: -.9, fx: .0, fy: 1.1, head: -.2, ffx: .36, fbx: -.36, eye: .5 },
  lurew: { hy: .74, lean: .04, head: .0, yaw: .3, fx: .2, fy: 1.1, cb: .3, bx: .66, by: 1.5, bz: .1, eye: 1.1, lk: .3 },
  /* Received And Filed: breathes on it, and down it comes, and there are two more copies */
  stampw: { hy: .78, hx: -.08, lean: -.1, head: .1, lk: -.3, bx: .2, by: 1.96, bz: .12, fx: .44, fy: 1.14, cb: 0, twist: .3, eye: 1.2, sq: 1.03 }, stamps: { hy: .62, hx: .2, lean: .5, head: .0, lk: -.4, bx: 1.02, by: 1.36, bz: 0, fx: .9, fy: 1.0, fz: -.04, cb: 0, twist: -.3, ffx: .34, fbx: -.34, eye: .35, sq: .95 }, stampf: { hy: .58, hx: .2, lean: .6, head: .1, bx: .92, by: 1.1, fx: .8, fy: .9, cb: 0, twist: -.3, ffx: .34, fbx: -.34, eye: .4, sq: .95 }, stampg: { hy: .72, lean: .06, head: .2, lk: -.5, fx: .36, fy: 1.24, cb: .9, bx: .3, by: 1.5, bz: .2, twist: .1, eye: 1 },
  /* the counter: you have hit the shirt. He is beside it, bending to look at the place, and then the pen */
  cw: { hy: .56, hx: -.44, lean: .3, head: .2, lk: .2, fx: .12, fy: 1.0, bx: -.2, by: .9, bz: .3, twist: 0, eye: 1.5, cb: .1, ffx: -.24, fbx: -.6 }, ce: { hy: .78, hx: -.34, lean: .34, head: .5, lk: -.3, yaw: -.3, fx: .2, fy: 1.1, bx: .1, by: 1.2, bz: .2, twist: 0, eye: 1.3, cb: .9, ffx: -.2, fbx: -.52 }, ct: { hy: .78, hx: -.36, lean: -.04, head: -.06, fx: .2, fy: 1.2, bx: -.1, by: 1.5, bz: .2, twist: .6, eye: .8, cb: .7, ffx: -.2, fbx: -.52 }, cs: { hy: .72, hx: .1, lean: .24, head: -.14, bx: 1.14, by: 1.56, bz: -.04, fx: .1, fy: 1.14, twist: -.8, eye: .9, cb: .4, ffx: .3, fbx: -.3 },
  /* Open Wide: he shakes the thermometer down, asks with his own mouth, and in it goes */
  s1w: { hy: .78, hx: -.06, lean: .0, head: -.06, lk: .2, bx: .36, by: 1.84, bz: .14, fx: .3, fy: 1.1, cb: .2, twist: .4, eye: 1.2, jaw: 1 }, s1s: { hy: .78, hx: .2, lean: .3, head: -.1, lk: .1, bx: 1.1, by: 1.56, bz: -.02, fx: .1, fy: 1.1, cb: .3, twist: -.6, eye: 1.1, jaw: .6, ffx: .36, fbx: -.34, sq: 1.03 }, s1f: { hy: .74, hx: .1, lean: .1, head: .2, lk: -.2, bx: .62, by: 1.6, bz: .1, fx: .2, fy: 1.1, cb: .4, twist: -.1, eye: 1.3 }, s1g: { hy: .72, lean: .08, head: .34, lk: -.6, fx: .34, fy: 1.28, cb: 1, bx: .42, by: 1.36, bz: .12, twist: .1, eye: .8 },
  /* Up We Go: the near hand points and the light comes out of the palm of it. Up (s), round for a look (b), no, as you were (p) */
  s2w: { hy: .7, hx: -.1, lean: -.06, head: .1, bx: -.06, by: 1.3, bz: .26, fx: .24, fy: 1.1, cb: .3, twist: .5, eye: 1.2, lk: 0 }, s2s: { hy: .76, hx: .04, lean: -.04, head: -.24, lk: .6, bx: .86, by: 1.66, bz: .06, wrist: .5, fx: .2, fy: 1.1, cb: .3, twist: -.5, eye: 1.25, ffx: .24, fbx: -.24 }, s2b: { hy: .74, hx: .0, lean: -.12, head: -.3, yaw: .3, lk: .9, bx: .8, by: 1.84, bz: .1, wrist: .6, fx: .34, fy: 1.28, cb: 1, twist: -.3, eye: 1.0, ffx: .22, fbx: -.22 }, s2p: { hy: .58, hx: .14, lean: .4, head: .1, lk: -.6, bx: .9, by: .72, bz: .0, wrist: -.3, fx: -.1, fy: 1.2, cb: .2, twist: -.6, eye: .3, ffx: .34, fbx: -.34, sq: .95 }, s2f: { hy: .64, hx: .08, lean: .24, head: .3, lk: -.6, bx: .7, by: .84, bz: .06, fx: .1, fy: 1.14, twist: -.3, eye: 1.3 }, s2g: { hy: .72, lean: .08, head: .3, lk: -.6, fx: .34, fy: 1.26, cb: .9, bx: .4, by: 1.34, bz: .12, twist: .1 },
  /* Visitor: he looks at his wrist, he waves it in, he waits, he waves it down, and he pins the badge on */
  s3w: { hy: .72, lean: .06, head: .3, lk: -.6, bx: .28, by: 1.36, bz: .14, fx: .2, fy: 1.0, cb: .1, twist: .2, eye: .8 }, s3i: { hy: .8, lean: -.14, head: -.4, lk: 1, fx: .3, fy: 1.9, fz: -.3, bx: .2, by: 2.0, bz: .4, cb: 0, twist: 0, eye: 1.3, ffx: .2, fbx: -.2, sq: 1.04 }, s3s: { hy: .68, lean: .14, head: -.5, lk: 1, fx: .9, fy: 1.5, fz: -.2, bx: .9, by: 1.56, bz: .2, twist: 0, cb: 0, eye: 1.2, ffx: .32, fbx: -.3 }, s3h: { hy: .74, lean: -.04, head: -.1, yaw: .4, fx: .16, fy: .94, fz: -.2, cb: .1, bx: -.3, by: .86, bz: .1, twist: .1, eye: .7, lk: .3 }, s3p: { hy: .62, lean: .3, head: .0, fx: .8, fy: .8, fz: -.2, bx: .8, by: .76, bz: .2, twist: 0, cb: 0, eye: .5, lk: -.4, ffx: .3, fbx: -.3, sq: .97 }, s3k: { hy: .76, hx: .16, lean: .28, head: -.1, bx: 1.1, by: 1.34, bz: 0, fx: .2, fy: 1.1, cb: .3, twist: -.6, eye: .9, ffx: .32, fbx: -.3 },
  /* struck: the body goes first, the head stays where it was, and then it comes. The moustache has its own opinion */
  snap: { lean: .06, head: -.9, yaw: .3, hx: -.06, hy: .7, eye: .15, twist: .2, fx: .44, fy: 1.1, bx: .2, by: .96, sl: .7, jaw: .8 }, reel: { lean: -.34, head: .5, yaw: .4, hx: -.2, hy: .66, twist: -.6, fx: .7, fy: 1.46, bx: .5, by: 1.2, bz: .3, eye: .2, sl: .8, ffx: .24, ffy: .16, fbx: -.34, jaw: .7 }, reel2: { lean: -.24, head: -.5, yaw: -.5, hx: -.2, hy: .64, twist: .7, fx: .44, fy: .96, bx: .6, by: 1.5, bz: .2, eye: .2, sl: .9, ffx: .24, fbx: -.34, jaw: .7 },
  hit: { lean: -.5, head: -.5, hx: -.14, hy: .7, fx: .66, fy: 1.54, bx: .5, by: 1.44, eye: .15, jaw: .9, fbx: -.34, ffx: .3, ffy: .2, sl: 1 }, hit2: { lean: .6, head: .5, hx: -.22, hy: .64, twist: -.5, fx: .5, fy: .8, bx: .4, by: .8, ffx: .2, fbx: -.34, eye: .15, sl: .9, jaw: .6 },
  fell: { lean: .6, head: .4, hx: -.46, hy: .7, y: .2, fx: .84, fy: 1.2, bx: .74, by: 1.1, bz: .1, ffx: .4, ffy: .3, fbx: .16, fby: .22, twist: .2, eye: .1, sl: 1, jaw: .9, sq: .97 },
  air: { rot: 1.0, lean: .4, hy: .66, fx: .6, fy: 1.4, bx: .4, by: 1.5, ffx: .5, ffy: .5, fbx: .34, fby: .4, head: .3, eye: .15, sl: 1, jaw: .8 }, splat: { rot: .12, lean: -.1, hx: -.2, hy: .74, fx: .4, fy: 1.8, fz: -.4, bx: .3, by: 1.76, bz: .5, head: -.4, sq: .88, ffx: .3, ffy: .2, fbx: -.05, fby: .16, eye: .1, sl: 1 },
  stun: { lean: .2, hy: .64, hx: 0, head: .6, yaw: .2, fx: .14, fy: .7, fz: -.2, bx: .06, by: .66, bz: .26, twist: 0, eye: .4, cb: 0, sl: .8, lk: -.5 },
  /* down: on his back with his hands folded on the board, looking at the lamps with interest */
  down: { rot: 1.5, y: .2, hx: 0, hy: .72, lean: .02, fx: .26, fy: 1.0, fz: -.04, bx: .28, by: .98, bz: .1, ffx: .1, ffy: .08, fbx: -.02, fby: .06, head: -.1, eye: .9, lk: .8, twist: 0, cb: .2, sl: .6 },
  rise: { rot: .1, y: .03, hx: -.4, hy: .3, lean: .3, head: -.1, fx: .2, fy: .6, bx: -.6, by: .14, ffx: .2, fbx: -.06, eye: .8, sl: .4 }, up: { hy: .52, lean: .8, fx: .4, fy: .36, bx: .2, by: .3, head: -.4, sl: .3 },
  /* after each blow: where it goes when it has done enough (f), and then he looks at the result (g) */
  L1f: { twist: -1.0, bx: 1.0, by: 1.24, lean: .24, hx: .1, head: -.1, fx: -.1, fy: 1.1, ffx: .3 }, L1g: { twist: .1, bx: .46, by: 1.3, bz: .16, lean: .1, head: .2, lk: -.3, eye: 1.1 },
  L2f: { twist: 1.3, fx: .8, fy: 1.2, fz: .2, lean: .34, hx: .12, hy: .68, bx: -.3, by: .96, head: .1, ffx: .32, fbx: -.24 }, L2g: { twist: .3, fx: .36, fy: 1.3, cb: 1, lean: .06, head: .26, lk: -.5, bx: .3, by: 1.1 },
  L3f: { hy: .7, hx: .16, lean: -.4, head: .5, lk: -.6, ffx: .66, ffy: .46, fbx: .0, fx: .2, fy: 1.5, fz: -.34, bx: -.1, by: 1.46, bz: .36, eye: 1.5, twist: .1 }, L3g: { hy: .7, lean: .2, head: .54, lk: -1, ffx: .2, ffy: .12, fx: .26, fy: 1.2, bx: .2, by: 1.1, eye: 1.2 },
  L4f: { hy: .66, lean: .44, hx: .16, head: .0, fx: .8, fy: 1.2, bx: .84, by: 1.06, bz: .1, twist: 0, cb: .8, ffx: .34, fbx: -.32, sq: .97 }, L4g: { hy: .74, lean: -.02, head: .1, fx: .36, fy: 1.1, bx: .36, by: 1.14, bz: .16, eye: 1 },
  Uf: { hy: .86, lean: -.16, hx: .06, head: -.4, lk: 1, twist: .5, fx: .46, fy: 2.0, bx: -.3, by: 1.0, bz: .2, cb: 0, eye: 1.4 }, Ug: { hy: .74, lean: 0, head: -.1, lk: .5, fx: .36, fy: 1.5, cb: .6, bx: .3, by: 1.2, bz: .2, twist: .1, eye: 1.1 },
  /* and he regrets it: both hands to the head, board and all */
  Mf: { hy: .6, hx: .26, lean: .8, head: .76, fx: -.3, fy: .9, fz: -.2, bx: -.36, by: .9, bz: .26, twist: 0, eye: .05, ffx: .34, fbx: -.36, sq: .96, sl: .5 }, Mg: { hy: .66, hx: -.04, lean: .2, head: .5, yaw: .2, fx: .3, fy: 1.62, fz: -.16, bx: .2, by: 1.66, bz: .3, twist: 0, cb: .1, eye: .3, sl: .4, lk: -.4 },
  Ef: { hy: .68, twist: 1.7, lean: .3, hx: .16, fx: .7, fy: 1.2, fz: .3, bx: -.5, by: 1.1, head: .1, cb: 0, ffx: .34, fbx: -.34 }, Eg: { hy: .74, lean: -.08, yaw: .3, head: .2, fx: .5, fy: 1.2, fz: -.2, bx: .1, by: 1.3, bz: .36, twist: .2, eye: 1.2 },
  Hf: { y: .0, hy: .52, hx: .22, lean: .3, head: .5, fx: .3, fy: 1.1, fz: -.44, bx: .2, by: 1.06, bz: .46, ffx: .46, ffy: .06, fbx: .2, fby: .06, twist: 0, eye: .2, sq: .9, sl: .3 }, Hg: { hy: .74, hx: .06, lean: -.02, head: .3, lk: -.9, fx: .2, fy: 1.0, fz: -.2, bx: .2, by: .98, bz: .26, twist: 0, eye: 1.2 },
  /* he has won. He looks it up. He finds it. He writes down a small number, turns the board round for the house to see, and tries a wave */
  win1: { hy: .72, lean: .1, head: .4, lk: -.8, fx: .34, fy: 1.3, cb: 1, bx: .44, by: 1.4, bz: .12, twist: .1, eye: .9 }, win2: { hy: .74, lean: -.04, head: -.06, fx: .3, fy: 1.2, cb: .8, bx: .2, by: 1.72, bz: .2, twist: 0, eye: 1.3, lk: .6 }, win3: { hy: .76, lean: .04, head: .02, yaw: .5, fx: .64, fy: 1.66, fz: .1, cb: 1.3, bx: .3, by: 1.5, bz: .3, twist: -.1, eye: 1.0 }, win4: { hy: .78, lean: .0, head: .1, yaw: .5, fx: .1, fy: .98, cb: .2, bx: .4, by: 2.04, bz: .3, wrist: .9, twist: -.2, eye: 1.1 },
  win: { hy: .76, lean: .0, head: .0, yaw: .45, fx: .3, fy: 1.1, cb: .3, bx: .34, by: 1.94, bz: .36, wrist: .3, twist: -.1, eye: 1.05, jaw: .5 },
  /* the change of sides: he looks up, as one does at a bus; stiff as a board he goes over; down he is put, and it takes him a moment */
  sldip: { hy: .7, lean: -.1, head: -.5, lk: 1, fx: .16, fy: 1.0, fz: -.1, bx: .1, by: .8, bz: .2, twist: 0, eye: 1.3, ffx: .08, fbx: -.08 }, slbeam: { hy: .84, lean: -.1, head: -.24, lk: .6, fx: .2, fy: .74, fz: -.3, bx: -.06, by: .7, bz: .34, twist: 0, eye: 1.4, ffx: .06, ffy: .02, fbx: -.1, fby: .1, cb: 0, sq: 1.06 }, slset: { hy: .58, lean: .1, head: .2, fx: .2, fy: .9, fz: -.3, bx: .1, by: .9, bz: .36, twist: 0, eye: .6, sq: .92 }, slturn: { hy: .76, lean: -.06, head: -.1, yaw: .6, fx: .3, fy: 1.1, bx: .1, by: 1.56, bz: .26, twist: .3, eye: 1.3 }
});
/* whatever the two men in long clothes can both be asked to do, he can be asked too, a head shorter */
const SHORT = q => { const r = Object.assign({}, q); for (const k of ['fy', 'by']) if (r[k] > .5) r[k] *= .86; if (r.hy) r.hy *= .78; for (const k of ['ffx', 'fbx']) if (r[k]) r[k] *= .7; return r; };
for (const k in POSES.count) if (k in POSES.puppet && !(k in POSES.alien) && !/~|^(reel|hit)22?$/.test(k)) POSES.alien[k] = SHORT(POSES.puppet[k]);
SHOW.alien = { me: [[6, 'sldip', 700, .75], [19, 'slbeam', 300, .6], [25, 'slset', 760, .5], [34, 'slturn', 260, .7], [99, 'idle', 200, .7]], foe: [[11, 'Ms', 700, .8], [99, 'slhuh', 260, .6]] };

const NECK = .17, UP = .25, BROW = .33;
/* What the jointed body and the clay one share: which of his faces the rules ask for, and the three blows that are not thrown by hand */
export const Visitor = B => class extends B {
  update(dt, key, k, z, over) { const f = this.f, m = f.mem || {}, n = m.nod || 0;
    this.beatT = key === 'cw' ? (this.beatT || 0) + dt : 0; if (key === 'cw') { key = this.beatT < .16 ? 'cw' : this.beatT < .44 ? 'ce' : 'ct'; z = .6; }
    if (!f.plain) { if (key === 'idle') { if (n > 24) { key = 'write'; k = 320; z = .75; } else if (n > 12) { key = 'nod'; k = 420; z = .6; } else if (n > 0) { key = m.known ? 'seen' : 'write'; k = 240; z = .6; } else if (m.known) { key = 'sure'; k = 120; z = .6; } } else if (key === 'block' && n > 0) { key = 'noted'; k = 600; z = .7; } }
    this.want = key; super.update(dt, key, k, z, over); }
  crown(q) { const C = this.chest(q), a = q.lean + q.head; return [C[0] + Math.sin(q.lean * 1.15) * NECK + Math.sin(a) * UP, C[1] + Math.cos(q.lean * 1.15) * NECK + Math.cos(a) * UP]; }
  weapon(q, key) { if (key === 'Ms') { const m = this.crown(q); return ['head', m[0] + BROW, m[1], .12, [q.hx, q.hy + .2]]; } if (key === 'Hs' || key === 'L3s' || key === 'sweeps') return ['foot', q.ffx + .12, q.ffy, .12, [q.hx, q.hy]]; return super.weapon(q, key); }
  aim(foe, q, key) { return /^s[123]/.test(key) && key !== 's1s' ? null : super.aim(foe, q, key); }
  tips(p, C) { const k = this.held; if (k === 'Ms') { const m = this.crown(p); return [['hx', m[0] + BROW, [m[1], m[1] + .14], .2]]; } if (k === 'Hs' || k === 'L3s' || k === 'sweeps') return [['ffx', p.ffx + .14, p.ffy, p.hx + .1]]; return super.tips(p, C); }
};

export const MINT = 0xaee6c8, ORANGE = 0xf0752a, GLOSS = 0x16131f, CREAM = 0xfbeecb, TASH = 0x5a3424, KHAKI = 0xcdb27c;
class Alien extends Visitor(Doll) {
  constructor(s, f) {
    super(s, f, { size: 1, coat: ORANGE, sleeve: MINT, leg: MINT, shoe: KHAKI, hand: MINT, handR: .075, rad: [[.17, .17], [.19, .19], [.15, .17], [.055, .055]], armR: [.045, .04], armL: .5, legL: .37, legR: .055, b: { spine: .4, neck: NECK, shoulder: .17, leg: .37 }, up: UP });
    this.gait = GAIT.alien; this.tall = .5; const sk = this.mat(MINT), bl = this.mat(GLOSS), wh = this.mat(0xffffff), h = this.head, bw = this.mat(TASH), cr = this.mat(CREAM), kh = this.mat(KHAKI), wood = this.mat(0x8a5a34);
    this.torso.paint(u => u < .22 ? KHAKI : u > .88 ? MINT : Math.sin(u * 60) > .6 ? CREAM : ORANGE);
    const k = ball(.33, sk, -.04, .1, 0); k.scale.set(1.08, .95, 1.06); h.add(k); const c = ball(.17, sk, .08, -.14, 0); c.scale.set(1, .9, .9); h.add(c);
    this.lids = [-1, 1].map(q => { const e = new THREE.Group(), b = ball(.12, bl, 0, 0, 0, .01), w = ball(.03, wh, .09, .05, .03 * q, 0); b.scale.set(.6, 1.15, .95); e.add(b, w); e.position.set(.24, .03, q * .17); e.rotation.x = q * .5; h.add(e); return e; });
    this.tash = new THREE.Group(); for (const q of [-1, 1]) { const t = ball(.055, bw, 0, 0, q * .05, .01); t.scale.set(.7, .7, 1.5); t.rotation.x = q * .3; this.tash.add(t); } this.tash.position.set(.27, -.14, 0); h.add(this.tash);
    const B = (x, y, z, m) => solid(new THREE.BoxGeometry(x, y, z), m, .012); this.board = new THREE.Group(); const w = B(.03, .4, .3, wood), pg = B(.012, .33, .25, cr), cp = B(.03, .04, .12, this.mat(0xb9bcc6)); pg.position.x = -.02; cp.position.set(-.02, .18, 0); this.board.add(w, pg, cp); this.body.add(this.board);
    const pen = solid(new THREE.CapsuleGeometry(.018, .22, 2, 6), this.mat(0xe23b6a), .01); pen.rotation.z = -1.2; pen.position.set(.1, .02, 0); this.hand.add(pen); this.wob = [0, 0]; this.hd = null;
  }
  extras(p, b, dt) { const h = this.head, d = Math.min(dt, .04), a = p.lean + p.head, w = this.wob; if (this.hd === null) this.hd = a; w[1] += ((a - this.hd) * 150 - w[1] * 9) * d; this.hd += w[1] * d; h.rotation.z = -(a * .35 + this.hd * .65);   // the head is heavy and the neck is thin: it comes after
    this.lids.forEach(e => e.scale.y = Math.max(.08, cl(this.lid * p.eye, 0, 1.3))); this.tash.rotation.x = -(p.sl || 0) * .9; this.tash.position.y = -.14 - (p.sl || 0) * .05;
    this.board.position.set(b.HF.x + .05, b.HF.y + .08, b.HF.z + .06); this.board.rotation.set(0, 0, -1.35 * (1 - cl(p.cb ?? .3, 0, 1.3)) - .15); }
}
Object.assign(RIGS, { alien: Alien });
Object.assign(HAT, { alien: [-.06, .42, 0, 1.1] });
const beat = T => t => { let a = T[0]; for (const q of T) if (t >= q[0]) a = q; return a; };
const WON = beat([[0, 'win1', 130, .75], [46, 'win2', 260, .6], [66, 'win1', 200, .7], [92, 'win3', 190, .55], [138, 'win4', 200, .5], [152, 'win', 200, .45], [162, 'win4', 200, .45], [172, 'win', 120, .55]]), ACT = beat([[0, 's3w', 140, .75], [26, 's3i', 260, .6], [54, 's3s', 400, .6], [76, 's3h', 120, .7], [104, 's3i', 260, .6], [110, 's3p', 620, .55], [128, 's3h', 160, .7], [143, 's3k', 700, .65], [162, 's1g', 180, .7], [184, 'nod', 320, .6], [194, 'seen', 200, .6]]);
/* hits are counted from the first. Up We Go: up, a look, and down on the last one */
BEATS.alien = { win: t => { const a = WON(t); return { key: a[1], k: a[2], z: a[3], own: 1 }; }, s3: t => { const a = ACT(t); return { key: a[1], k: a[2], z: a[3] }; },
  s1: (t, m) => { const q = t - m.su; return q < -4 ? { key: 's1w', k: (t / 5 | 0) % 2 ? 300 : 200, z: .6 } : q < 11 ? { key: 's1s', k: 800, z: .7 } : null; },
  s2: (t, m) => { const q = t - m.su; return q < -6 ? { key: 's2w', k: 190, z: .7 } : q < 12 ? { key: 's2s', k: 420, z: .6 } : q < 40 ? { key: 's2b', k: 170, z: .65 } : q < 56 ? { key: 's2p', k: 800, z: .6 } : null; } };
/* being the other one in somebody's ending: the rows every two legged fighter shares */
for (const k of Object.keys(POSES.count)) if (/^f[a-z]/.test(k) && !POSES.alien[k] && ['puppet', 'gorgon', 'rider', 'squatch'].every(r => POSES[r][k])) POSES.alien[k] = SHORT(POSES.count[k]);
