/* The Monkey King: how he stands and moves, and the plain body he wears until the clay one is here.
   He is never still and never square: one foot light, hips first, hands late, and the tail last of all. Everything he does goes a little further than it needs to, because somebody may be looking.
   His staff lives behind his ear. rod: how far it reaches past the near hand, rb: how far out behind it, ra: which way it points (0 ahead, 1.57 straight up), rt: how thick.
   His tail is a hand as well. tw: how much of it goes where it is sent, tx ty: where that is. */
import * as THREE from './vendor/three.module.min.js';
import { RIGS, HAT, GAIT, solid, ball, eyes, vec as V, cl } from './rigs.js';
import { Doll } from './rigs2.js';
import './rigs3.js';
import { BASE_POSE, POSES, up, upright, BEATS } from './poses.js';
import './poses2.js';
import { SHOW } from './poses3.js';
import './finishshow.js';

GAIT.king = { near: .11, late: .34, high: .07, lift: .3, top: .13, len: .075, slow: .08, lead: .03, toe: .8, land: .4, sink: .02, trip: .045, run: 1 };   // short, quick and high, on his toes

BASE_POSE.king = Object.assign({}, upright, { hy: .8, lean: .26, head: -.24, twist: .5, fx: .52, fy: 1.3, bx: .3, by: .98, bz: .12, ffx: .24, fbx: -.22, wrist: .3, jaw: 0, brow: 0, rod: 0, rb: 0, ra: 0, rt: 1, tx: -.5, ty: .8, tw: 0 });
POSES.king = Object.assign({}, up, {
  idle: {},
  /* he runs on his knuckles when it is a long way, and hops back sideways like a bird */
  dash: { lean: .98, hx: .06, hy: .74, fx: .62, fy: .62, bx: .1, by: .44, head: -.86, twist: .5, ffx: .5, fbx: -.5 }, back: { lean: -.06, hx: -.1, hy: .8, fx: .5, fy: 1.5, bx: .36, by: 1.36, ffx: .42, ffy: .3, fbx: -.1, fby: .16, y: .1, head: -.1, eye: 1.25 },
  /* the staff stood up between them, and a face round the side of it */
  block: { hx: -.14, hy: .72, lean: .1, bx: .48, by: 1.3, bz: -.04, fx: .46, fy: .86, head: -.2, twist: .05, ffx: .3, fbx: -.4, rod: .52, rb: .86, ra: 1.5, rt: 1.15, eye: .9 },
  blocked: { hx: -.3, hy: .64, lean: -.06, bx: .3, by: 1.24, bz: -.04, fx: .28, fy: .82, head: .02, twist: .05, ffx: .32, fbx: -.5, rod: .52, rb: .8, ra: 1.82, rt: 1.15, eye: .35, sq: .94 },
  /* one: the back of the far fingers, like flicking water at them */
  L1w: { twist: -.4, fx: .06, fy: 1.52, lean: .12, hx: -.06, bx: .34, by: 1.0, head: -.1 }, L1s: { twist: 1.1, fx: 1.12, fy: 1.5, lean: .42, hx: .12, hy: .84, bx: -.2, by: 1.06, head: -.3, ffx: .4, fbx: -.28 },
  /* two: an open near hand from low down and behind, a smack */
  L2w: { twist: 1.15, bx: -.56, by: .98, lean: .22, hy: .76, fx: .46, fy: 1.36, head: -.2 }, L2s: { twist: -1.05, bx: 1.12, by: 1.46, bz: -.06, lean: .4, hx: .16, hy: .86, fx: -.16, fy: 1.2, head: -.22, ffx: .44, fbx: -.36 },
  /* three: right down under their elbows, and two knuckles up into the belt */
  L3w: { hy: .56, lean: .5, twist: -.7, fx: -.14, fy: .74, bx: .36, by: .96, head: -.5, ffx: .34, fbx: -.34 }, L3s: { hy: .62, lean: .62, hx: .18, twist: 1.1, fx: 1.12, fy: 1.02, bx: -.34, by: .9, head: -.62, ffx: .52, fbx: -.44 },
  /* four: both hands at once, on both ears, like cymbals */
  L4w: { hy: .9, lean: -.12, y: .05, fx: .3, fy: 1.6, fz: -.62, bx: .3, by: 1.6, bz: .7, twist: 0, head: -.06, eye: 1.3, jaw: .4, ffx: .3, fbx: -.26 }, L4s: { hy: .9, lean: .42, hx: .18, y: .04, fx: 1.02, fy: 1.66, fz: .08, bx: 1.0, by: 1.64, bz: -.06, twist: 0, head: -.24, ffx: .46, fbx: -.34, sq: 1.04, eye: .5 },
  /* chin up: he turns his back on them, which is rude, and the tail does it */
  Uw: { hy: .58, lean: .5, twist: 1.7, yaw: .5, head: -.2, fx: .36, fy: .7, bx: -.34, by: .8, tw: 1, tx: -.3, ty: .34, ffx: .3, fbx: -.3 }, Us: { hy: .92, lean: .1, hx: -.04, twist: 2.2, yaw: 1.1, head: -.1, fx: -.1, fy: 1.2, bx: -.5, by: 1.24, bz: .2, tw: 1, tx: .98, ty: 1.74, ffx: .2, fbx: -.24, sq: 1.05, eye: 1.2 },
  /* the staff, from his fist to wherever you are standing */
  Mw: { lean: .08, hy: .74, hx: -.1, bx: -.4, by: 1.16, twist: 1.1, fx: .52, fy: 1.3, head: -.12, ffx: .3, fbx: -.36, rod: .14, rb: .1, ra: .04, rt: 1, eye: 1.15 }, Ms: { lean: .44, hx: .22, hy: .74, bx: .74, by: 1.12, bz: .1, twist: -1, fx: .3, fy: 1.24, fz: .1, head: -.34, ffx: .56, fbx: -.5, rod: .84, rb: .62, ra: .03, rt: 1.2 },
  /* the end of a run of blows: once round his back, and out flat like a gate */
  Ew: { lean: .1, hy: .7, twist: 1.5, bx: -.66, by: 1.3, hx: -.1, fx: .5, fy: 1.4, head: -.16, ffx: .32, fbx: -.34, rod: .5, rb: .4, ra: 2.7, rt: 1.2 }, Es: { lean: .36, hx: .24, hy: .8, twist: -1.3, bx: .8, by: 1.46, bz: -.1, fx: -.4, fy: 1.36, head: -.3, ffx: .56, fbx: -.5, rod: .66, rb: .3, ra: .06, rt: 1.6, sq: 1.04 },
  /* the big one: he goes up after it, and by the time it comes down it is a post */
  charge: { hx: -.14, hy: .56, lean: -.06, twist: -.1, bx: -.14, by: 1.66, bz: .04, fx: .04, fy: 1.74, fz: .06, head: -.16, ffx: .32, fbx: -.34, rod: .96, rb: .24, ra: 2.5, rt: 1.9, eye: 1.2, sq: .94 }, Hs: { hx: .2, hy: .92, y: .24, lean: .62, twist: -.1, bx: .72, by: 1.36, bz: -.02, fx: .6, fy: 1.24, fz: .06, head: -.44, ffx: .34, ffy: .3, fbx: -.22, fby: .24, rod: .8, rb: .62, ra: .06, rt: 3.4, sq: 1.04 },
  shovew: { lean: 0, hy: .68, hx: -.1, fx: .2, fy: 1.3, bx: .16, by: 1.16, twist: 0, ffx: .32, fbx: -.34 }, shoves: { lean: .56, hx: .24, hy: .78, fx: 1.06, fy: 1.36, bx: 1.02, by: 1.2, bz: -.02, twist: 0, head: -.36, ffx: .5, fbx: -.52, sq: 1.04 },
  sweepw: { hy: .54, lean: .3, twist: 1.2, bx: -.5, by: .6, fx: .4, fy: 1, head: -.3, ffx: .3, fbx: -.4, rod: .3, rb: .2, ra: 3, rt: 1.1 }, sweeps: { hy: .5, lean: .6, twist: -1, bx: .74, by: .5, bz: -.05, hx: .1, fx: -.3, fy: 1, head: -.6, ffx: .46, fbx: -.5, rod: .62, rb: .3, ra: -.16, rt: 1.3 },
  spinw: { hy: .7, twist: 1.7, lean: .2, bx: -.4, by: 1.2, fx: .4, fy: 1.5, rod: .4, rb: .4, ra: 2.6 }, spins: { hy: .84, twist: -1.5, lean: .3, hx: .2, bx: .8, by: 1.4, fx: -.5, fy: 1.5, head: -.3, ffx: .44, fbx: -.44, rod: .6, rb: .5, ra: .04, rt: 1.3 },
  thrustw: { lean: .04, hy: .7, hx: -.1, bx: -.44, by: 1.2, twist: 1.1, fx: .5, fy: 1.3, rod: .14, rb: .1, rt: 1 }, thrusts: { lean: .5, hx: .26, hy: .74, bx: .78, by: 1.4, twist: -1.1, fx: .2, fy: 1.2, head: -.4, ffx: .58, fbx: -.52, rod: .8, rb: .6, ra: .03, rt: 1.3 },
  lurew: { lean: -.1, hy: .86, head: -.1, fx: .74, fy: 1.5, bx: -.1, by: .96, twist: .5, eye: 1.2, jaw: .3, brow: 1, tw: 1, tx: -.4, ty: 1.9 },
  /* two of me: a hair from behind the ear, and then the pair of them either side of you */
  twow: { hy: .66, lean: .12, hx: -.08, bx: .2, by: 1.7, bz: .1, fx: .5, fy: 1.1, twist: -.3, head: .02, eye: 1.3, jaw: .2 }, twos: { hy: .72, lean: .6, hx: .2, fx: 1.08, fy: 1.24, bx: -.5, by: 1.5, twist: 1.2, head: -.5, ffx: .54, fbx: -.5, jaw: .6, sq: 1.03 }, twof: { hy: .6, lean: .6, hx: .14, fx: .84, fy: .56, bx: -.56, by: 1.36, twist: 1.3, head: -.56, ffx: .5, fbx: -.46 }, twog: { hy: .84, lean: .04, fx: .3, fy: 1.2, bx: .9, by: 1.5, bz: .2, twist: .1, head: -.1, eye: 1.2, jaw: .7 },
  /* the counter: they have hit a copy. He has been sitting on his heels beside it, chin in his hand, and now he taps them on the head */
  cw: { hy: .5, lean: .3, hx: -.46, fx: .1, fy: 1.14, bx: .0, by: 1.16, bz: .1, twist: .1, head: -.3, eye: 1.2, jaw: .2, brow: 1, ffx: -.2, fbx: -.66 }, cs: { hy: .86, lean: .36, hx: -.18, bx: .58, by: 1.56, bz: -.04, fx: -.3, fy: 1.1, twist: -.6, head: -.26, jaw: .8, brow: 1, ffx: .1, fbx: -.56, rod: .6, rb: .24, ra: .16, rt: 1.5 },
  /* the three big ones. First: up, and down again as somebody. s1j is the jump, s1d the way down */
  s1w: { hy: .5, lean: .34, hx: -.04, fx: .5, fy: .9, bx: .26, by: .8, twist: .2, head: -.5, eye: .5, jaw: .3, ffx: .26, fbx: -.28, sq: .92 }, s1j: { hy: .96, y: 2.7, lean: -.1, hx: .1, fx: .2, fy: 2.1, bx: .1, by: 2.06, twist: 0, head: -.4, ffx: .1, ffy: .14, fbx: -.1, fby: .04, sq: 1.16 }, s1d: { hy: .7, y: 2.1, lean: .2, hx: .1, bx: -.1, by: 1.78, fx: .06, fy: 1.84, twist: 0, head: -.1, ffx: .3, ffy: .3, fbx: -.1, fby: .24, rod: 1.0, rb: .24, ra: 2.3, rt: 2.4, jaw: 1, eye: 1.3 },
  s1s: { hx: .2, hy: .86, y: .3, lean: .7, twist: -.1, bx: .7, by: 1.34, bz: -.02, fx: .58, fy: 1.22, fz: .06, head: -.5, ffx: .3, ffy: .34, fbx: -.24, fby: .26, rod: .86, rb: .62, ra: .02, rt: 4.2, jaw: 1, sq: 1.05 }, s1b: { hx: .2, hy: .86, lean: .6, bx: .7, by: 1.3, fx: .58, fy: 1.2, rod: .8, ra: .02, rt: 4, ffx: .5, fbx: -.4 },
  /* second: a handful of hairs from the back of his head, a look at them, and a breath */
  s2w: { hy: .74, lean: .02, hx: -.04, bx: -.06, by: 1.78, bz: .14, fx: .44, fy: 1.1, twist: -.2, head: .06, eye: .4, jaw: .1, ffx: .24, fbx: -.26 }, s2l: { hy: .82, lean: .06, bx: .44, by: 1.46, bz: .02, fx: .2, fy: 1.0, twist: -.2, head: .1, eye: 1.3, jaw: .2, brow: 1 }, s2s: { hy: .74, lean: .5, hx: .1, bx: .62, by: 1.42, bz: .02, fx: .1, fy: 1.0, twist: -.2, head: -.3, eye: .3, jaw: 1.2, ffx: .42, fbx: -.4, sq: 1.03 },
  s2b: { hy: .86, lean: -.08, fx: .36, fy: 1.28, bx: .36, by: 1.24, bz: .04, twist: 0, head: -.1, eye: 1.3, jaw: .9, brow: 1, ffx: .22, fbx: -.22 }, s2c: { hy: .8, lean: -.04, y: .06, fx: .62, fy: 1.86, fz: -.3, bx: .56, by: 1.8, bz: .36, twist: 0, head: -.2, eye: 1.3, jaw: 1.2, ffx: .2, fbx: -.22 },
  /* third: a whistle, a cloud, the end of the world, and a signature */
  s3w: { hy: .84, lean: -.1, hx: 0, fx: .28, fy: 1.5, bx: .1, by: 1.0, twist: .3, head: -.24, eye: .8, jaw: .9, ffx: .22, fbx: -.24 }, s3j: { hy: .6, lean: .44, fx: .7, fy: .9, bx: .5, by: .8, twist: 0, head: -.5, ffx: .2, fbx: -.24, sq: .92 }, s3l: { hy: .74, lean: .5, y: .3, hx: 0, fx: .7, fy: 1.36, fz: -.2, bx: -.5, by: 1.3, bz: .3, twist: .4, head: -.4, jaw: 1, ffx: .36, ffy: .06, fbx: -.34, fby: .06 },
  s3s: { hx: .2, hy: .86, y: .2, lean: .66, twist: -.1, bx: .72, by: 1.3, fx: .58, fy: 1.2, fz: .06, head: -.5, ffx: .3, ffy: .3, fbx: -.22, fby: .22, rod: .84, rb: .62, ra: .02, rt: 4.4, jaw: 1, sq: 1.05 }, s3b: { hx: -.06, hy: .8, lean: -.1, bx: -.1, by: 1.9, fx: .06, fy: 1.96, twist: 0, head: -.2, rod: 1, rb: .24, ra: 2.2, rt: 2.6, ffx: .3, fbx: -.3 }, s3c: { hy: .84, lean: .1, fx: .2, fy: 1.1, bx: .8, by: 1.6, bz: .1, twist: -.3, head: -.14, eye: .8, jaw: .2, brow: 1, rod: .3, rb: .3, ra: .5, rt: .7 },
  /* struck: he folds up like washing, tail and all, and is offended */
  snap: { lean: .1, head: -.86, yaw: .3, hx: -.06, hy: .8, eye: .15, jaw: .7, twist: .2, fx: .5, fy: 1.2, bx: .2, by: .96 }, reel: { lean: -.44, head: .4, yaw: .35, hx: -.2, hy: .74, twist: -.6, fx: .8, fy: 1.5, bx: .56, by: 1.24, bz: .3, eye: .2, jaw: .7, ffx: .36, ffy: .2, fbx: -.44 }, reel2: { lean: -.34, head: -.3, yaw: -.5, hx: -.2, hy: .72, twist: .7, fx: .5, fy: 1.0, bx: .7, by: 1.56, bz: .2, eye: .2, jaw: .7, ffx: .36, ffy: .18, fbx: -.44 },
  hit: { lean: -.62, head: -.4, hx: -.14, hy: .8, fx: .76, fy: 1.6, bx: .56, by: 1.5, eye: .15, jaw: .8, fbx: -.42, ffx: .36, ffy: .26 }, hit2: { lean: .5, head: .2, hx: -.24, hy: .74, twist: -.5, fx: .6, fy: .9, bx: .5, by: .94, ffx: .2, fbx: -.44, eye: .15, jaw: .5 },
  fell: { lean: .6, head: .3, hx: -.5, hy: .8, y: .2, fx: .94, fy: 1.3, bx: .84, by: 1.2, bz: .1, ffx: .42, ffy: .34, fbx: .2, fby: .24, twist: .2, eye: .1, jaw: .9, sq: .97 },
  air: { rot: 1.0, lean: .5, hy: .7, fx: .7, fy: 1.5, bx: .5, by: 1.6, ffx: .6, ffy: .6, fbx: .4, fby: .44, head: .2, eye: .15, jaw: .7 }, splat: { rot: .12, lean: -.1, hx: -.18, hy: .84, fx: .46, fy: 1.9, fz: -.3, bx: .3, by: 1.86, bz: .4, head: -.4, sq: .88, ffx: .4, ffy: .26, fbx: -.05, fby: .2, eye: .1 },
  /* the band: both hands on his head, elbows out */
  stun: { lean: .3, hy: .66, hx: 0, head: .36, fx: .4, fy: 1.46, fz: -.14, bx: .34, by: 1.44, bz: .2, twist: 0, eye: .3, jaw: .6 }, ache: { lean: .4, hy: .6, hx: -.02, head: .2, fx: .46, fy: 1.5, fz: -.14, bx: .4, by: 1.48, bz: .2, twist: 0, eye: .12, jaw: .9, brow: 1, sq: .96 },
  /* felled, he lies with his hands behind his head and one knee up, as if that had been the plan */
  down: { rot: 1.5, y: .2, hx: 0, hy: .82, lean: .04, fx: -.1, fy: 1.66, fz: -.2, bx: -.1, by: 1.62, bz: .24, ffx: .3, ffy: .34, fbx: -.05, fby: .03, head: .06, eye: .1, twist: 0 },
  rise: { rot: .1, y: .03, hx: -.5, hy: .3, lean: .2, head: -.1, fx: .1, fy: .6, bx: -.72, by: .14, ffx: .24, fbx: -.06, eye: .8 }, up: { hy: .5, lean: .9, fx: .5, fy: .36, bx: .2, by: .3, head: -.6 },
  /* after each blow: where the hand goes when it has done enough (f), and what he does with it while you look (g) */
  L1f: { twist: 1.35, fx: .9, fy: 1.84, lean: .3, hx: .1, bx: -.3, by: 1.1, head: -.16, ffx: .4 }, L1g: { twist: .6, fx: .4, fy: 1.5, hy: .84, lean: .1, bx: .2, by: 1.0, head: -.2, eye: 1.1 },
  L2f: { twist: -1.4, bx: .7, by: 1.16, bz: -.2, lean: .42, hx: .14, hy: .76, fx: -.3, fy: 1.3, head: -.3, ffx: .44, fbx: -.34 }, L2g: { twist: -.2, bx: .36, by: 1.1, lean: .2, fx: .4, fy: 1.24, head: -.3, hy: .84 },
  L3f: { hy: .84, lean: .3, hx: .16, twist: 1.3, fx: .9, fy: 1.5, bx: -.4, by: 1.1, head: -.3, ffx: .48, fbx: -.34 }, L3g: { hy: .74, lean: .34, twist: .5, fx: .5, fy: 1.2, bx: .1, by: .96, head: -.4 },
  L4f: { hy: .86, lean: .02, fx: .5, fy: 1.84, fz: -.56, bx: .46, by: 1.8, bz: .62, twist: 0, head: -.1, eye: 1.3, jaw: .7, ffx: .36, fbx: -.3 }, L4g: { hy: .76, lean: .2, fx: .44, fy: 1.36, fz: -.2, bx: .4, by: 1.3, bz: .24, twist: .1, head: -.24, eye: 1.1, jaw: .3 },
  Uf: { hy: .9, lean: .1, hx: -.06, twist: 2.4, yaw: 1.2, head: -.1, fx: -.2, fy: 1.24, bx: -.5, by: 1.3, bz: .2, tw: 1, tx: .5, ty: 2.16, eye: 1.1, jaw: .3 }, Ug: { hy: .78, lean: .24, twist: 1.2, yaw: .6, head: -.2, fx: .3, fy: 1.1, bx: -.1, by: 1.0, tw: .5, tx: -.3, ty: 1.5, eye: 1.1, jaw: .4 },
  Mf: { lean: .34, hx: .2, hy: .76, bx: .6, by: 1.3, bz: -.1, twist: -1.1, fx: .2, fy: 1.2, head: -.3, ffx: .54, fbx: -.44, rod: .6, rb: .5, ra: .12, rt: 1.1 }, Mg: { lean: .12, hy: .84, bx: .24, by: 1.62, bz: .12, twist: -.2, fx: .42, fy: 1.2, head: -.14, rod: .1, rb: .08, ra: 1.1, rt: .6, eye: 1.1 },
  Ef: { lean: .3, hx: .18, hy: .78, twist: -1.7, bx: .5, by: 1.3, bz: -.2, fx: -.5, fy: 1.4, head: -.3, ffx: .54, fbx: -.46, rod: .6, rb: .4, ra: -.3, rt: 1.3 }, Eg: { lean: .02, hy: .86, twist: -.1, bx: .1, by: 1.5, bz: .16, fx: .5, fy: 1.3, head: -.14, rod: .5, rb: .7, ra: 1.9, rt: 1, jaw: .4, eye: 1.1 },
  Hf: { hx: .22, hy: .5, lean: .7, twist: -.1, bx: .62, by: .66, bz: -.02, fx: .48, fy: .6, fz: .06, head: -.7, ffx: .48, fbx: -.34, rod: .8, rb: .3, ra: -.34, rt: 3.2, sq: .93, eye: .6 }, Hg: { hy: .84, lean: .06, twist: .1, bx: .3, by: 1.16, bz: .1, fx: -.06, fy: .96, head: -.14, rod: .5, rb: .9, ra: 1.5, rt: 1.3, eye: 1.1, jaw: .5, brow: 1 },
  s1f: { hx: .22, hy: .5, lean: .7, bx: .62, by: .66, fx: .48, fy: .6, fz: .06, head: -.7, ffx: .48, fbx: -.34, rod: .84, rb: .3, ra: -.34, rt: 3.8, sq: .92, jaw: .8 }, s1g: { hy: .88, lean: -.06, twist: .2, fx: .3, fy: 1.46, bx: .3, by: 1.1, bz: .1, head: -.16, rod: .5, rb: .9, ra: 1.5, rt: 1.2, eye: 1.1, jaw: .8, brow: 1 },
  s2f: { hy: .84, lean: -.06, fx: .4, fy: 1.3, bx: .4, by: 1.26, bz: .04, twist: 0, head: -.1, eye: 1.2, jaw: 1 }, s2g: { hy: .82, lean: .1, fx: .3, fy: 1.1, bx: .2, by: 1.6, bz: .1, twist: 0, head: -.1, eye: 1, jaw: .4 },
  /* he has won. The staff stands up by itself, he leans on it, he shows them the plumes, he remembers the band, and then he does not care about that either */
  win1: { hy: .88, lean: -.06, hx: -.04, bx: .42, by: 1.2, bz: .1, fx: -.1, fy: .94, twist: .2, head: -.2, rod: .6, rb: 1.1, ra: 1.57, rt: 1.2, jaw: .6, eye: 1.1 }, win2: { hy: .88, lean: -.1, hx: -.02, bx: .42, by: 1.2, bz: .1, fx: .16, fy: 1.96, fz: -.2, twist: -.3, head: -.1, yaw: .3, rod: .6, rb: 1.1, ra: 1.57, rt: 1.2, eye: .5, jaw: .2, brow: 1 },
  win3: { hy: .92, lean: -.16, bx: .42, by: 1.24, bz: .1, fx: .2, fy: 1.24, fz: .02, twist: .1, head: -.24, rod: .6, rb: 1.1, ra: 1.57, rt: 1.2, jaw: 1.2, eye: .8, brow: 1 }, win4: { hy: .8, lean: .1, bx: .42, by: 1.16, bz: .1, fx: .28, fy: 1.66, fz: -.1, twist: 0, head: -.02, rod: .6, rb: 1.1, ra: 1.57, rt: 1.2, jaw: 0, eye: .7, brow: -1 },
  win: { hy: .92, lean: -.12, bx: .42, by: 1.24, bz: .1, fx: -.14, fy: .98, fz: -.1, twist: .4, head: -.22, rod: .6, rb: 1.1, ra: 1.57, rt: 1.2, jaw: 1, eye: 1, brow: 1 },
  /* the change of sides: down, over on a cloud, and sitting on it behind you with his chin in his hand */
  sldip: { hy: .5, lean: .5, hx: 0, fx: .5, fy: .6, bx: -.4, by: .7, twist: 0, head: -.5, ffx: .24, fbx: -.26, sq: .9 }, sltuck: { rot: -3.14, y: .5, hy: .66, lean: .9, fx: .5, fy: .7, bx: .46, by: .66, twist: 0, head: .5, ffx: .3, ffy: .3, fbx: .1, fby: .28, eye: .4 },
  slsit: { rot: -6.283, y: .62, hy: .36, lean: .3, hx: -.06, fx: .3, fy: .98, bx: .34, by: .44, bz: .16, twist: .1, head: -.16, ffx: .4, ffy: .1, fbx: .22, fby: .06, eye: 1.2, jaw: .6, brow: 1 }, slgo: { y: 0, hy: .8, lean: .3, fx: .6, fy: 1.4, bx: .5, by: 1.2, head: -.3, eye: 1.1, jaw: .5 }
});
/* whatever the two men in long clothes can both be asked to do, he can be asked too */
for (const k in POSES.count) if (k in POSES.puppet && !(k in POSES.king) && !/~|^(reel|hit)22?$/.test(k)) POSES.king[k] = Object.assign({}, POSES.puppet[k]);
SHOW.monkey = { me: [[5, 'sldip', 900, .8], [12, 'sltuck', 300, .85], [34, 'slsit', 260, .8], [42, 'slgo', 320, .7], [99, 'idle', 200, .7]], foe: [[11, 'Ms', 700, .8], [99, 'slhuh', 260, .6]] };

/* his cloud: a fat one with a curl at the front and a tail behind, always the same one. A k of 0 is no cloud */
export const puffy = () => { const g = new THREE.Group(), cream = new THREE.MeshStandardMaterial({ color: 0xfff3dc, roughness: .9 }), gold = new THREE.MeshStandardMaterial({ color: 0xf2c35a, roughness: .7 }); for (const [x, y, z, r] of [[0, 0, 0, .3], [.3, .02, .1, .24], [-.3, .0, .06, .25], [.1, .04, -.18, .26], [-.14, .02, .22, .22], [-.56, .05, 0, .17], [-.76, .11, 0, .1], [.52, .05, 0, .17]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), cream); m.position.set(x, y, z); m.scale.y = .72; m.castShadow = true; g.add(m); } for (const [x, y, z, r, a] of [[.56, .12, .14, .12, .4], [-.2, .03, .42, .1, 2.6], [.16, .02, .36, .08, .4]]) { const m = new THREE.Mesh(new THREE.TorusGeometry(r, .022, 6, 18, 4.6), gold); m.position.set(x, y, z); m.rotation.z = a; g.add(m); } return g; };
/* What the jointed body and the clay one share: the staff and the tail are measured for a blow as a fist is */
export const Kingly = B => class extends B {
  /* the way home from a somersault is not back through it */
  drive(dt, key, k, z, over) { const to = (POSES.king[key] || {}).rot || 0; if (to - this.p.rot > 4) this.p.rot += 6.28319; if (this.p.rot > 5.6 && to < 1) this.p.rot -= 6.28319; super.drive(dt, key, k, z, over); }
  update(dt, key, ...a) { const m = this.f.mem; if (key === 'idle' && m && m.tight > 0) { key = 'ache'; a[0] = 420; a[1] = .6; } super.update(dt, key, ...a); }
  cloudy(dt) { const on = /^sl(tuck|sit)|^s3l/.test(this.held), k = this.cloudK = cl((this.cloudK || 0) + (on ? 7 : -5) * dt, 0, 1); if (!k && !this.nimbus) return; if (!this.nimbus) this.body.add(this.nimbus = puffy()); const p = this.p, g = this.nimbus; g.visible = k > .01; g.scale.setScalar(.82 * k * (2 - k)); g.position.set(p.hx - .02, (this.held === 's3l' ? 0 : p.hy - .28) + Math.sin(this.t * 5) * .02, 0); }
  weapon(q, key) { const C = this.chest(q); if (q.tw > .5 && /s$/.test(key)) return ['t', q.tx, q.ty, .07, [q.hx, q.hy + .2]]; if (q.rod > .2) return ['b', C[0] + q.bx + q.rod * Math.cos(q.ra), q.by + q.rod * Math.sin(q.ra), .05 * q.rt, [C[0], C[1] + (q.y ? .5 : .1)]]; return super.weapon(q, key); }
  stretch(name, dx, dy, q) { if (name !== 't') return super.stretch(name, dx, dy, q); const far = this.foe && this.foe.bill ? .24 : 0 /* a bird's head is thrown back faster than the tail arrives: it is sent a hand further */; return { hx: dx * .3, tx: dx + far, ty: dy }; }
  tips(p, C) { const T = super.tips(p, C), on = /^(Ms|Es|Hs|s1s|s1b|s3s|cs|sweeps|spins|thrusts)$/.test(this.held); if (this.held === 'Us') return [['tx', p.tx + (this.foe && this.foe.bill && !/^block/.test(this.foe.held) ? -.09 : .03), p.ty, .2]]; if (!on) return T; const c = Math.cos(p.ra), s = Math.sin(p.ra), r = .05 * p.rt; return [['rod', C[0] + p.bx + p.rod * c, [p.by + p.rod * s, p.by + p.rod * s - r], C[0] + p.bx + .04, .2]]; }
};

const FUR = 0xc08a3a, PEACH = 0xf3b995, RED = 0xc8322b, GOLD = 0xe9b13a, BOOT = 0x26222c, TIGER = 0xe08a34;
class King extends Kingly(Doll) {
  constructor(s, f) {
    super(s, f, { size: .98, coat: GOLD, sleeve: FUR, leg: FUR, shoe: BOOT, hand: PEACH, handR: .085, skirt: [.22, .19], hem: .5, rad: [[.16, .17], [.16, .24], [.08, .09]], armR: [.065, .05], armL: .44, legL: .43, legR: .062, b: { spine: .44, neck: .12, shoulder: .24, leg: .43 }, up: .2 });
    this.gait = GAIT.king; this.tall = .5; const sk = this.mat(PEACH), fu = this.mat(FUR), rd = this.mat(RED), go = this.mat(GOLD), h = this.head;
    this.torso.paint(u => u < .24 ? ((u * 60 | 0) % 2 ? TIGER : 0x2a211e) : u < .3 ? RED : u > .93 ? FUR : GOLD); this.legs.forEach(l => l.paint(u => u > .6 ? BOOT : FUR));
    const k = ball(.225, fu); k.scale.set(1, 1.02, 1.02); h.add(k); const face = ball(.18, sk, .075, -.02, 0, 0); face.scale.set(.94, 1, 1); h.add(face); const muz = ball(.1, sk, .2, -.09, 0, .01); muz.scale.set(.9, .8, 1.1); h.add(muz); for (const q of [-1, 1]) { const e = ball(.085, sk, -.02, .0, q * .23, .012); e.scale.set(.5, 1, .8); h.add(e); }
    this.eye = eyes(h, .2, .05, 0, .06, .085, { white: 0xfff6dd, pupil: .5, dark: 0xb9801e }); this.mouth = ball(.05, 0x5a1f22, .275, -.11, 0, 0); this.mouth.scale.set(.4, .3, 1.3); h.add(this.mouth);
    const cap = ball(.22, rd, -.03, .12, 0); cap.scale.set(1, .72, 1.02); h.add(cap); const band = solid(new THREE.TorusGeometry(.215, .022, 6, 20), go, 0); band.rotation.x = 1.57; band.rotation.y = -.14; band.position.set(-.005, .1, 0); h.add(band); h.add(ball(.045, go, .2, .16, 0, 0));
    this.plumes = [-1, 1].map(z => { const r = this.rope(9, 1.15, [[.03, .03], [.045, .045], [.035, .035], [.008, .008]], rd, { stiff: .2, grav: 3 }); r.z0 = z; return r; }); this.tail = this.tube(FUR, 20, 8); this.tailEnd = this.ends = null;
    this.rodM = solid(new THREE.CylinderGeometry(1, 1, 1, 10), this.mat(0x8c2420), 0); this.capA = solid(new THREE.CylinderGeometry(1, 1, 1, 10), go, 0); this.capB = solid(new THREE.CylinderGeometry(1, 1, 1, 10), go, 0); this.body.add(this.rodM, this.capA, this.capB); this.end = V(-.6, 1, 0); this.ev = V();
  }
  extras(p, b, dt) { this.mouth.scale.y = .3 + (p.jaw || 0) * .8; const on = p.rod + p.rb > .05, c = Math.cos(p.ra), s = Math.sin(p.ra), r = .03 * p.rt, L = p.rod + p.rb, h = b.HB; for (const m of [this.rodM, this.capA, this.capB]) { m.visible = on; m.rotation.z = p.ra - 1.5708; } if (on) { const at = (m, d, l, k) => { m.position.set(h.x + c * d, h.y + s * d, h.z); m.scale.set(r * k, l, r * k); }; at(this.rodM, (p.rod - p.rb) / 2, L, 1); at(this.capA, p.rod - .07, .14, 1.25); at(this.capB, -p.rb + .07, .14, 1.25); }
    const H = b.H, w = cl(p.tw, 0, 1), t = this.t, rest = V(H.x - .56 + Math.sin(t * 1.7) * .06, H.y + .42 + Math.sin(t * 2.3) * .08, .1), to = V(p.tx, p.ty, .02); rest.lerp(to, w); const k = w > .5 ? 900 : 90, z = w > .5 ? .8 : .35, n = Math.max(1, Math.ceil(dt / .008)), q = dt / n; for (let i = 0; i < n; i++) { this.ev.addScaledVector(rest.clone().sub(this.end), k * q).multiplyScalar(Math.exp(-2 * z * Math.sqrt(k) * q)); this.end.addScaledVector(this.ev, q); } if (w > .6 && /s$/.test(this.held)) this.end.copy(rest); const A = V(H.x - .1, H.y - .06, .04), m = V(H.x - .5 + w * .34, H.y - .34 + w * .1, .16 + w * .3), m2 = V(this.end.x - .1 - w * .1, this.end.y - .44, .1 + w * .2); this.tail.set([A, m, m2, this.end], [[.05, .05], [.05, .05], [.045, .045], [.055, .055]]); }
  dangle(dt) { this.cloudy(dt); const d = this.f.dir, h = this.head; for (const r of this.plumes) r.update(dt, h.localToWorld(V(-.02, .24, r.z0 * .09)), V(-.5 * d, 1, r.z0 * .3).normalize()); }
}
Object.assign(RIGS, { king: King });
Object.assign(HAT, { king: [-.03, .3, 0, .9] });
const beat = T => t => { let a = T[0]; for (const q of T) if (t >= q[0]) a = q; return a; };
const WON = beat([[0, 'win1', 110, .7], [40, 'win2', 130, .6], [78, 'win3', 150, .55], [112, 'win4', 260, .6], [150, 'win', 90, .55]]), ACT = beat([[0, 's3w', 130, .7], [26, 's3j', 380, .7], [40, 's3l', 200, .6], [66, 's3b', 260, .7], [73, 's3s', 700, .6], [88, 's3b', 260, .7], [101, 's3s', 700, .6], [118, 's3b', 200, .7], [134, 's3s', 760, .6], [156, 's3c', 150, .7], [180, 'win3', 150, .6]]);
/* hits are counted from the first: three wrong animals, and then him. He is away in the air between the jump and the way down */
BEATS.monkey = { win: t => { const a = WON(t); return { key: a[1], k: a[2], z: a[3], own: 1 }; }, s3: t => { const a = ACT(t); return { key: a[1], k: a[2], z: a[3] }; },
  s1: (t, m) => { const q = t - m.su; return q < -11 ? { key: 's1w', k: 300, z: .7 } : q < 36 ? { key: 's1j', k: 190, z: .9 } : q < 44 ? { key: 's1d', k: 500, z: .9 } : q < 54 ? { key: 's1s', k: 900, z: .7 } : null; },
  s2: (t, m) => { const q = t - m.su; return q < -18 ? { key: 's2w', k: 300, z: .7 } : q < -11 ? { key: 's2l', k: 320, z: .7 } : q < 9 ? { key: 's2s', k: 520, z: .6 } : q < 34 ? { key: 's2b', k: 180, z: .5 } : q < 52 ? { key: 's2c', k: 260, z: .5 } : null; } };
/* being the other one in somebody's ending: the rows every two legged fighter shares */
for (const k of Object.keys(POSES.count)) if (/^f[a-z]/.test(k) && !POSES.king[k] && ['puppet', 'gorgon', 'rider', 'squatch'].every(r => POSES[r][k])) POSES.king[k] = POSES.count[k];
