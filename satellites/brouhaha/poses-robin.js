/* Robin Hood: how he stands and moves, and the plain body he wears until the clay one is here.
   Long legs, and always leaning on something that is not there. His blows are all small liberties: a hand under your chin, a hand in your pocket, a foot where you were about to step. Then the bow comes off his back.
   bw: the bow in his near hand, as a stave, at the angle ba. bf: the bow in his far hand, for shooting. gl: there is an arrow on the string, and gx, gy is where its glove is. ht: his spare hat is on the top of the bow. rp: how much rope there is over him. */
import * as THREE from './vendor/three.module.min.js';
import { RIGS, HAT, GAIT, ball, eyes, solid, vec as V, cl } from './rigs.js';
import { Doll } from './rigs2.js';
import './rigs3.js';
import { BASE_POSE, POSES, up, upright, BEATS } from './poses.js';
import './poses2.js';
import { SHOW } from './poses3.js';
import './finishshow.js';
import { full } from './robin.js';

GAIT.hood = { near: .2, late: .44, high: .13, lift: .4, top: .2, len: .15, slow: .1, lead: .05, toe: .7, land: .3, sink: .02, trip: .05, run: 1 };   // long light steps, knees up

BASE_POSE.hood = Object.assign({}, upright, { hx: -.06, hy: 1.02, lean: -.1, head: .1, twist: .26, fx: .5, fy: 1.3, fz: -.06, bx: .04, by: 1.08, bz: .3, ffx: .34, fbx: -.16, wrist: .5, jaw: 0, brow: .3, bw: 0, ba: 1.5, bf: 0, gl: 0, gx: .5, gy: 1.5, ht: 0, rp: 0 });
const draw = { bf: 1, gl: 1 }, stave = { bw: 1 };
POSES.hood = Object.assign({}, up, {
  /* an elbow on a fence that is not there, a hand on his hip, and nowhere to be */
  idle: {},
  /* a full purse: he weighs it in his hand and cannot help looking pleased */
  rich: { hy: 1.0, lean: -.02, fx: .34, fy: 1.16, fz: .06, bx: .16, by: 1.1, bz: .22, head: .22, brow: .8, jaw: .25, ffx: .3, fbx: -.2 },
  dash: { lean: .7, hx: .06, hy: .9, fx: .46, fy: 1.2, bx: -.5, by: 1.24, bz: .1, head: -.5, ffx: .54, ffy: .2, fbx: -.56, twist: .5, brow: .8 }, back: { lean: -.3, hx: -.14, hy: 1.06, fx: .62, fy: 1.7, bx: -.5, by: 1.5, bz: .3, ffx: .5, ffy: .34, fbx: -.1, fby: .12, y: .12, head: .12, eye: 1.3, brow: .7 },
  /* the bow held upright in both hands with the rest of him folded up small behind it */
  block: { hx: -.16, hy: .84, lean: .06, head: .16, fx: .42, fy: 1.62, fz: .02, bx: .4, by: 1.0, bz: .06, twist: 0, bw: 1, ba: 1.5, eye: .6, ffx: .32, fbx: -.4, brow: -.2 }, blocked: { hx: -.32, hy: .78, lean: -.1, head: .3, fx: .3, fy: 1.56, fz: .02, bx: .28, by: .96, bz: .06, twist: 0, bw: 1, ba: 1.72, eye: .15, ffx: .36, fbx: -.52, sq: .95 },
  /* one: an open hand, flat, on the cheek */
  L1w: { twist: -.6, fx: -.1, fy: 1.66, fz: -.3, lean: -.04, hx: -.08, bx: .1, by: 1.1, head: .1, brow: .7 }, L1s: { twist: 1.1, fx: 1.16, fy: 1.56, lean: .3, hx: .12, hy: .98, bx: -.26, by: 1.14, head: -.26, ffx: .5, fbx: -.3 },
  L1f: { twist: 1.5, fx: .9, fy: 1.2, fz: .2, lean: .3, hx: .1, bx: -.3, by: 1.2, head: -.2, ffx: .5 }, L1g: { twist: .6, fx: .46, fy: 1.4, hy: 1, lean: .04, bx: .06, by: 1.1, head: .04 },
  /* two: the back of the other one on the way home */
  L2w: { twist: 1.2, bx: -.3, by: 1.36, bz: .4, lean: .04, hy: .96, fx: .36, fy: 1.2, head: -.1 }, L2s: { twist: -1.05, bx: 1.18, by: 1.4, bz: -.06, lean: .36, hx: .16, hy: .94, fx: -.3, fy: 1.3, head: -.26, ffx: .5, fbx: -.4 },
  L2f: { twist: -1.4, bx: .8, by: 1.76, bz: -.16, lean: .3, hx: .14, hy: .94, fx: -.36, fy: 1.36, head: -.16, ffx: .5, fbx: -.4 }, L2g: { twist: -.3, bx: .4, by: 1.3, lean: .08, fx: .3, fy: 1.24, head: 0 },
  /* three: he looks at something over your shoulder, and there is a hand in your pocket. It comes back with a coin, which he shows you */
  L3w: { lean: .1, hx: -.14, hy: .88, twist: -.4, fx: -.16, fy: .94, fz: -.1, bx: .3, by: 1.86, bz: .2, head: -.16, yaw: .3, eye: 1.3, brow: 1, ffx: .3, fbx: -.34 }, L3s: { lean: .66, hx: .2, hy: .82, twist: 1.0, fx: 1.16, fy: 1.02, bx: -.24, by: 1.66, bz: .2, head: -.66, yaw: .4, eye: 1.1, brow: 1, ffx: .56, fbx: -.48 },
  L3f: { lean: -.04, hx: .0, hy: 1.0, twist: .2, fx: .3, fy: 1.16, bx: -.2, by: 1.3, bz: .2, head: .1, brow: 1, ffx: .44, fbx: -.36 }, L3g: { lean: -.14, hy: 1.02, twist: .1, fx: .44, fy: 1.84, head: -.1, brow: 1, jaw: .3, bx: .04, by: 1.08, bz: .3 },
  /* four: both hands behind his back, whistling, and a long foot out where yours was going */
  L4w: { hy: .96, lean: -.24, hx: -.16, fx: -.2, fy: 1.1, fz: .2, bx: -.28, by: 1.06, bz: .06, ffx: .06, ffy: .34, fbx: -.24, head: -.12, yaw: .4, brow: 1.2, jaw: .2, eye: 1.1 }, L4s: { hy: .8, lean: -.5, hx: .06, fx: -.3, fy: 1.24, fz: .2, bx: -.46, by: 1.1, bz: .1, ffx: 1.2, ffy: .36, fbx: -.24, twist: -.3, head: .26, brow: .6, eye: .8, sq: 1.02 },
  L4f: { hy: .84, lean: -.36, hx: .04, fx: -.2, fy: 1.3, bx: -.4, by: 1.2, bz: .2, ffx: .84, ffy: .6, fbx: -.24, twist: -.5, head: .2 }, L4g: { hy: .98, lean: -.16, fx: .4, fy: 1.3, bx: .0, by: 1.1, bz: .3, ffx: .4, ffy: .12, head: .1, brow: 1 },
  /* Hat Brim: two fingers from his knee to the front of your hat */
  Uw: { hy: .74, lean: .5, hx: -.06, twist: .8, head: -.4, fx: .34, fy: 1.1, bx: -.24, by: .46, bz: .16, ffx: .36, fbx: -.36, eye: 1.2 }, Us: { hy: 1.1, lean: -.06, hx: .1, twist: -.8, bx: .84, by: 1.96, bz: -.04, fx: -.2, fy: 1.1, head: -.2, ffx: .36, ffy: .08, fbx: -.22, sq: 1.05, brow: 1, y: .03 },
  Uf: { hy: 1.12, lean: -.2, hx: .04, bx: .4, by: 2.36, bz: .06, twist: -.6, fx: -.2, fy: 1.2, head: -.1, ffx: .34, fbx: -.2, y: .03 }, Ug: { hy: 1.02, lean: -.12, bx: .1, by: 1.8, bz: .2, twist: 0, fx: .3, fy: 1.14, head: .1, brow: 1 },
  /* the medium: the bow comes off his back and round, two handed, like a gate */
  Mw: { ...stave, ba: 2.5, lean: -.1, hx: -.24, hy: .88, twist: 1.5, bx: -.34, by: 1.5, bz: .2, fx: -.24, fy: 1.36, fz: .26, head: -.06, ffx: .2, fbx: -.56, eye: 1.2, brow: -.2, sq: .97 }, Ms: { ...stave, ba: -.1, lean: .4, hx: .2, hy: .9, twist: -1.1, bx: .46, by: 1.3, bz: -.1, fx: .5, fy: 1.28, fz: .1, head: -.36, ffx: .6, fbx: -.52, brow: -.6, eye: .7, sq: 1.03 },
  Mf: { ...stave, ba: -.7, lean: .5, hx: .22, hy: .84, twist: -1.6, bx: .24, by: 1.1, bz: -.3, fx: .1, fy: 1.16, fz: -.1, head: -.36, ffx: .62, fbx: -.5, sq: .98 }, Mg: { ...stave, ba: 1.5, lean: -.14, hy: 1.0, twist: 0, bx: .4, by: 1.1, bz: .2, fx: .44, fy: 1.5, head: .1, brow: 1 },
  /* the last of a run: straight down the middle with it */
  Ew: { ...stave, ba: 2.3, lean: -.2, hx: -.1, hy: 1.06, twist: 0, bx: -.06, by: 2.06, bz: .12, fx: .1, fy: 2.1, head: .06, ffx: .3, fbx: -.34, eye: 1.3, sq: 1.03 }, Es: { ...stave, ba: -.12, lean: .6, hx: .24, hy: .8, twist: -.3, bx: .5, by: 1.42, bz: .04, fx: .36, fy: 1.36, head: -.5, ffx: .62, fbx: -.5, brow: -.6, sq: .98 },
  Ef: { ...stave, ba: -.66, lean: .8, hx: .24, hy: .74, twist: -.4, bx: .5, by: .9, fx: .34, fy: .96, head: -.6, ffx: .62, fbx: -.5, sq: .95 }, Eg: { ...stave, ba: 1.3, lean: .0, hy: .98, twist: 0, bx: .4, by: 1.1, bz: .2, fx: .2, fy: 1.3, head: .06, brow: 1 },
  /* the big one: a glove on the end of an arrow, drawn back to his ear and let go from as near as is polite */
  charge: { ...draw, gx: .62, gy: 1.52, hx: -.16, hy: .94, lean: -.16, twist: 1.0, fx: .6, fy: 1.52, bx: -.42, by: 1.58, bz: .2, head: .06, ffx: .46, fbx: -.5, eye: .7, brow: -.5, sq: .98 }, Hs: { ...draw, gx: 1.34, gy: 1.46, hx: .16, hy: .94, lean: .2, twist: .7, fx: .7, fy: 1.5, bx: -.56, by: 1.76, bz: .36, head: -.1, ffx: .56, fbx: -.5, eye: 1.1, brow: .2, sq: 1.02 },
  Hf: { bf: 1, gx: 1.2, gy: 1.2, hx: -.02, hy: .98, lean: -.24, twist: .7, fx: .5, fy: 1.84, bx: -.6, by: 1.5, bz: .4, head: .1, ffx: .5, fbx: -.5, jaw: .4, brow: 1 }, Hg: { bf: 1, hy: 1.02, lean: -.14, twist: .3, fx: .5, fy: 1.3, bx: .2, by: 1.96, bz: .24, head: .1, brow: 1, jaw: .2 },
  /* and the one with the purse in it: down on one knee, taking his time, because this one has been paid for */
  paidw: { ...draw, gx: .6, gy: 1.3, hx: -.2, hy: .74, lean: -.24, twist: 1.1, fx: .66, fy: 1.34, bx: -.56, by: 1.34, bz: .2, head: .14, ffx: .54, fbx: -.62, eye: .5, brow: -.8, sq: .97 }, paids: { ...draw, gx: 1.5, gy: 1.5, hx: .22, hy: .9, lean: .36, twist: .8, fx: .74, fy: 1.5, bx: -.7, by: 1.7, bz: .5, head: -.26, ffx: .64, fbx: -.62, eye: 1.3, jaw: .6, sq: 1.04 },
  shovew: { lean: -.06, hy: .88, hx: -.12, fx: .14, fy: 1.36, bx: .1, by: 1.24, twist: 0, head: 0, ffx: .34, fbx: -.38 }, shoves: { lean: .5, hx: .26, hy: .92, fx: 1.1, fy: 1.44, bx: 1.06, by: 1.28, bz: -.02, twist: 0, head: -.4, ffx: .56, fbx: -.56, sq: 1.03 },
  sweepw: { ...stave, ba: 3.0, hy: .7, lean: .3, twist: 1.2, bx: -.34, by: .76, fx: .0, fy: .9, head: -.3, ffx: .32, fbx: -.44 }, sweeps: { ...stave, ba: -.12, hy: .64, lean: .6, twist: -1, bx: .5, by: .5, bz: -.05, hx: .1, fx: .2, fy: .8, head: -.5, ffx: .5, fbx: -.54 },
  spinw: { ...stave, ba: 2.6, hy: .86, twist: 1.7, lean: .1, bx: -.3, by: 1.3, fx: .1, fy: 1.4 }, spins: { ...stave, ba: .1, hy: .96, twist: -1.4, lean: .34, hx: .2, bx: .5, by: 1.38, fx: .2, fy: 1.36, head: -.3, ffx: .5, fbx: -.5 },
  thrustw: { ...stave, ba: .1, lean: -.06, hy: .88, hx: -.14, bx: -.4, by: 1.3, twist: 1.1, fx: .1, fy: 1.3 }, thrusts: { ...stave, ba: .04, lean: .46, hx: .26, hy: .9, bx: .54, by: 1.42, twist: -1, fx: .16, fy: 1.32, head: -.4, ffx: .6, fbx: -.56 },
  lurew: { lean: -.16, hy: 1.0, head: .1, fx: .74, fy: 1.5, bx: .04, by: 1.08, bz: .3, twist: .3, brow: 1.2, jaw: .2, eye: 1.1 },
  /* Stand And Deliver: the bow planted like a toll gate, a palm out, and then the gate goes the other way */
  deliverw: { ...stave, ba: 1.56, lean: -.16, hx: -.16, hy: 1.02, twist: .9, bx: -.16, by: 1.24, bz: .24, fx: .74, fy: 1.5, head: .0, ffx: .44, fbx: -.34, eye: 1.3, brow: -.4, jaw: .5 }, delivers: { ...stave, ba: .24, lean: .44, hx: .22, hy: .82, twist: -1.2, bx: .46, by: .9, bz: -.1, fx: .44, fy: .86, fz: .1, head: -.3, ffx: .6, fbx: -.56, brow: -.5, sq: 1.03 }, deliverf: { ...stave, ba: 1.2, lean: .0, hx: .16, hy: .96, twist: -1.3, bx: .5, by: 1.66, bz: -.1, fx: .4, fy: 1.5, head: -.1, ffx: .56, fbx: -.5 }, deliverg: { ...stave, ba: 1.5, lean: -.16, hy: 1.02, twist: 0, bx: .36, by: 1.1, bz: .2, fx: .56, fy: 1.26, head: .1, brow: 1.1, jaw: .2 },
  /* the counter: a hat held out on the end of the bow, and him a good yard behind it. Then the bow comes down */
  cw: { ...stave, ba: 1.1, ht: 1, hx: -.52, hy: .9, lean: -.3, head: .1, twist: .2, bx: .24, by: 1.16, bz: .1, fx: .1, fy: 1.0, ffx: -.2, fbx: -.78, eye: 1.3, brow: 1, jaw: .3 }, ce: { ...stave, ba: 1.3, ht: 1, hx: -.56, hy: .98, lean: -.24, head: .2, twist: .1, bx: .2, by: 1.3, bz: .1, fx: .3, fy: 1.9, fz: -.3, ffx: -.2, fbx: -.78, eye: 1.1, brow: 1.2, jaw: .6 }, ct: { ...stave, ba: 2.4, ht: .4, hx: -.56, hy: 1.0, lean: -.3, head: .1, twist: .3, bx: -.1, by: 2.0, bz: .1, fx: -.04, fy: 1.96, ffx: -.1, fbx: -.8, eye: .9, brow: -.3 }, cs: { ...stave, ba: -.1, hx: .0, hy: .8, lean: .6, twist: -.3, bx: .5, by: 1.4, fx: .34, fy: 1.34, head: -.5, ffx: .4, fbx: -.66, brow: -.6 },
  /* three of them, one after the other, and he does not even stop talking */
  s1w: { ...draw, gx: .58, gy: 1.6, hx: -.14, hy: .98, lean: -.14, twist: 1.0, fx: .62, fy: 1.58, bx: -.5, by: 1.64, bz: .2, head: .06, ffx: .42, fbx: -.46, eye: .7, brow: -.3 }, s1s: { bf: 1, gx: .9, gy: 1.58, hx: -.06, hy: .98, lean: -.04, twist: .8, fx: .72, fy: 1.56, bx: -.66, by: 1.8, bz: .4, head: .02, ffx: .44, fbx: -.46, eye: 1.2, sq: 1.01 }, s1r: { ...draw, gx: .56, gy: 1.6, hx: -.08, hy: .96, lean: -.1, twist: .9, fx: .6, fy: 1.56, bx: -.3, by: 1.66, bz: .2, head: .06, ffx: .42, fbx: -.46, eye: .9, jaw: .3 }, s1f: { bf: 1, hy: 1.02, lean: -.2, twist: .5, fx: .56, fy: 1.76, bx: -.3, by: 1.4, bz: .3, head: .06, brow: 1, jaw: .3 }, s1g: { bf: 1, hy: 1.02, lean: -.14, fx: .46, fy: 1.3, bx: .14, by: 1.9, bz: .3, head: .1, brow: 1 },
  /* the good one: up on his toes, one eye shut. Then a hand over his eyes to see how it did, and another straight after it */
  s2w: { ...draw, gx: .6, gy: 1.78, hx: -.2, hy: 1.06, lean: -.3, twist: 1.1, fx: .6, fy: 1.76, bx: -.56, by: 1.6, bz: .2, head: .2, ffx: .36, fbx: -.5, eye: .5, brow: -.8, sq: 1.02 }, s2s: { bf: 1, gx: .9, gy: 1.7, hx: .0, hy: .96, lean: .04, twist: .8, fx: .76, fy: 1.62, bx: -.7, by: 1.76, bz: .4, head: -.06, ffx: .5, fbx: -.5, eye: 1.3, sq: 1.02 }, s2b: { bf: 1, hx: .06, hy: 1.06, lean: .2, twist: .1, fx: .5, fy: 1.1, bx: .2, by: 1.96, bz: .16, head: -.24, ffx: .34, fbx: -.24, eye: 1.3, brow: .8 }, s2p: { ...draw, gx: .58, gy: 1.5, hx: -.24, hy: .78, lean: -.24, twist: 1.1, fx: .64, fy: 1.5, bx: -.6, by: 1.46, bz: .2, head: .14, ffx: .5, fbx: -.64, eye: .4, brow: -1 }, s2f: { bf: 1, hy: 1.08, lean: -.24, twist: .2, fx: .4, fy: 2.1, fz: -.3, bx: -.1, by: 1.9, bz: .5, head: -.06, jaw: .8, brow: 1.2, eye: 1.2 }, s2g: { bf: 1, hy: 1.0, lean: -.1, fx: .5, fy: 1.3, bx: .04, by: 1.1, bz: .3, brow: 1, head: .1 },
  /* the contest: he welcomes everybody, shoots twice while he is waving at them, and once as if he meant it. The prize is yours already: it is your belt */
  s3w: { hy: .96, lean: .7, hx: -.06, fx: .1, fy: 1.1, bx: -.56, by: 1.5, bz: .4, twist: .2, head: -.3, eye: .6, brow: 1, jaw: .3 }, s3p: { bf: 1, hy: 1.04, lean: -.2, fx: .5, fy: 1.2, bx: .7, by: 1.86, bz: .1, twist: -.5, head: -.04, eye: 1.1, brow: 1.1, jaw: .7 }, s3d: { ...draw, gx: .58, gy: 1.6, hx: -.14, hy: .98, lean: -.14, twist: 1.0, fx: .62, fy: 1.58, bx: -.5, by: 1.64, bz: .2, head: .06, yaw: -.5, ffx: .42, fbx: -.46, jaw: .5, brow: .8 }, s3s: { bf: 1, hx: .0, hy: .98, lean: .0, twist: .8, fx: .74, fy: 1.58, bx: -.68, by: 1.8, bz: .4, head: .0, ffx: .46, fbx: -.46, eye: 1.2, sq: 1.02 }, s3g: { ...draw, gx: .6, gy: 1.36, hx: -.26, hy: .74, lean: -.3, twist: 1.1, fx: .66, fy: 1.4, bx: -.64, by: 1.36, bz: .2, head: .2, ffx: .54, fbx: -.68, eye: .35, brow: -1, sq: .97 }, s3b: { hy: 1.04, lean: -.2, fx: .5, fy: 2.1, bx: .04, by: 1.08, bz: .3, twist: .1, head: -.1, brow: 1.2, jaw: .8, eye: 1.1 },
  /* struck: legs everywhere. He is used to this */
  snap: { lean: -.1, head: -.7, yaw: .3, hx: -.06, hy: .98, eye: .15, jaw: .8, twist: .2, fx: .5, fy: 1.4, bx: .1, by: 1.2, brow: -.6 }, reel: { lean: -.4, head: .3, yaw: .35, hx: -.2, hy: .92, twist: -.6, fx: .8, fy: 1.76, bx: .4, by: 1.5, bz: .4, eye: .2, jaw: .8, ffx: .5, ffy: .3, fbx: -.5 }, reel2: { lean: -.34, head: -.3, yaw: -.5, hx: -.2, hy: .9, twist: .7, fx: .4, fy: 1.2, bx: .7, by: 1.74, bz: .3, eye: .2, jaw: .8, ffx: .46, ffy: .22, fbx: -.5 },
  hit: { lean: -.56, head: -.3, hx: -.14, hy: .98, fx: .76, fy: 1.8, bx: .5, by: 1.66, bz: .3, eye: .15, jaw: .9, fbx: -.5, ffx: .5, ffy: .36 }, hit2: { lean: .6, head: .3, hx: -.24, hy: .88, twist: -.5, fx: .6, fy: .96, bx: .5, by: 1.0, ffx: .24, fbx: -.5, eye: .15, jaw: .7 },
  fell: { lean: .6, head: .3, hx: -.5, hy: .96, y: .2, fx: .96, fy: 1.5, bx: .86, by: 1.36, bz: .1, ffx: .56, ffy: .44, fbx: .24, fby: .28, twist: .2, eye: .1, jaw: .9, sq: .97 },
  air: { rot: 1.0, lean: .5, hy: .8, fx: .7, fy: 1.66, bx: .5, by: 1.76, ffx: .7, ffy: .76, fbx: .4, fby: .5, head: .2, eye: .15, jaw: .8 }, splat: { rot: .12, lean: -.1, hx: -.2, hy: .96, fx: .46, fy: 2.1, fz: -.4, bx: .3, by: 2.06, bz: .5, head: -.4, sq: .88, ffx: .5, ffy: .3, fbx: -.05, fby: .2, eye: .1 },
  stun: { lean: .2, hy: .86, head: .46, fx: .3, fy: .96, fz: -.24, bx: .1, by: .9, bz: .34, twist: 0, eye: .3, jaw: .6, ffx: .2, fbx: -.3 },
  /* down: his hands behind his head and one knee up, as if he had meant to */
  down: { rot: 1.5, y: .22, hx: 0, hy: .98, lean: .04, fx: -.02, fy: 1.86, fz: -.24, bx: -.02, by: 1.84, bz: .26, ffx: .34, ffy: .3, fbx: .04, fby: .06, head: .1, eye: .08, twist: 0, brow: .8 },
  rise: { rot: .1, y: .03, hx: -.56, hy: .38, lean: .2, head: 0, fx: .2, fy: .7, bx: -.76, by: .16, ffx: .34, fbx: -.08, eye: .8 }, up: { hy: .74, lean: .8, fx: .5, fy: .5, bx: .1, by: .5, head: -.6 },
  /* he has won, for once. A bow, then he offers you a job, then he looks in the purse */
  win1: { hy: .94, lean: .84, hx: -.06, fx: .1, fy: 1.1, bx: -.56, by: 1.5, bz: .4, twist: .2, head: -.3, eye: .4, brow: 1 }, win2: { hy: 1.04, lean: -.2, fx: .5, fy: 2.14, fz: -.2, bx: .04, by: 1.08, bz: .3, twist: .1, head: -.1, jaw: .8, brow: 1.2 }, win3: { hy: 1.0, lean: .1, fx: .84, fy: 1.34, bx: .04, by: 1.08, bz: .3, twist: .6, head: -.04, brow: 1.2, jaw: .4 }, win4: { hy: .98, lean: .1, fx: .3, fy: 1.24, fz: .06, bx: .2, by: 1.1, bz: .2, twist: 0, head: .34, eye: 1.3, brow: 1, jaw: .5 }, win: { hy: 1.02, lean: -.16, fx: .36, fy: 1.6, bx: .04, by: 1.08, bz: .3, twist: .2, head: .08, brow: 1, jaw: .7 },
  /* the change of sides: there is a rope. He has both hands on it and both knees up, and then he is behind you, bowing */
  slgrab: { rp: 1, hy: 1.06, lean: -.16, hx: 0, fx: .2, fy: 2.36, fz: -.05, bx: .14, by: 2.16, bz: .06, twist: 0, head: -.3, ffx: .2, ffy: .2, fbx: -.2, fby: .14, eye: 1.2, brow: 1 }, slswing: { rp: 1, hy: 1.0, lean: -.34, hx: .1, fx: .0, fy: 2.3, fz: -.05, bx: -.06, by: 2.1, bz: .06, twist: 0, head: -.2, ffx: .8, ffy: .76, fbx: .62, fby: .62, jaw: .8, brow: 1.2, eye: 1.2 }, slland: { hy: .74, lean: .3, fx: .6, fy: 1.2, bx: -.5, by: 1.4, bz: .3, twist: .2, head: -.3, ffx: .36, fbx: -.4, sq: .94 }, slbow: { hy: .94, lean: .86, hx: -.08, fx: .1, fy: 1.1, bx: -.56, by: 1.5, bz: .4, twist: .2, head: -.3, eye: .6, brow: 1 }
});
/* whatever the two men in long clothes can both be asked to do, he can be asked too */
for (const k in POSES.count) if (k in POSES.puppet && !(k in POSES.hood) && !/~|^(reel|hit)22?$/.test(k)) POSES.hood[k] = Object.assign({}, POSES.puppet[k]);
SHOW.robin = { me: [[6, 'slgrab', 900, .8], [20, 'slswing', 420, .7], [26, 'slland', 700, .7], [44, 'slbow', 300, .7], [99, 'idle', 200, .7]], foe: [[11, 'Ms', 700, .8], [99, 'slhuh', 260, .6]] };

export const HALF = .74;   // half a long bow
/* What the jointed body and the clay one share: which pose the purse is asking for, and where the end of the bow and the glove are */
export const Hooded = B => class extends B {
  update(dt, key, k, z, over) { const f = this.f, m = f.mem || {};
    if (key === 'idle' && !f.plain && full(f) && m.held !== undefined) { key = 'rich'; k = 120; z = .6; } else if (f.st === 'charge' && key === 'charge' && full(f)) { key = 'paidw'; k = 260; z = .8; } else if (f.st === 'atk' && f.mv && f.mv.glove && key === 'Hs') { key = 'paids'; k = 900; z = .75; }
    this.beatT = key === 'cw' ? (this.beatT || 0) + dt : 0; if (key === 'cw') { key = this.beatT < .2 ? 'cw' : this.beatT < .46 ? 'ce' : 'ct'; z = .6; }
    super.update(dt, key, k, z, over); }
  tipOf(q, C) { return [C[0] + q.bx + HALF * Math.cos(q.ba), q.by + HALF * Math.sin(q.ba)]; }
  weapon(q, key) { const C = this.chest(q); if (/^(Hs|paids)$/.test(key)) return ['g', C[0] + q.gx, q.gy, .15, [C[0], C[1] + .1]]; if (key === 'L4s') return ['foot', q.ffx + .1, q.ffy, .12, [q.hx, q.hy]]; if (q.bw > .5 && /s$/.test(key)) { const T = this.tipOf(q, C); return ['b', T[0], T[1], .05, [C[0], C[1]]]; } return super.weapon(q, key); }
  stretch(name, dx, dy, q) { return name === 'g' ? { hx: dx * .15, gx: dx * .85, gy: dy } : super.stretch(name, dx, dy, q); }
  aim(foe, q, key) { return /^(s[123][a-z]|charge|paidw)$/.test(key) ? null : super.aim(foe, q, key); }
  tips(p, C) { const k = this.held; if (/^(Hs|paids)$/.test(k)) return [['gx', C[0] + p.gx, p.gy, .2]]; if (p.bw > .5 && /s$/.test(k) && !/^s\d/.test(k)) { const T = this.tipOf(p, C); return [['bx', T[0], T[1], C[0] + .2, .2]]; /* the near hand carries the staff, so the hand is what stops */ } return super.tips(p, C); }
};

/* the bow, the arrow with the glove on it, the spare hat and the rope: the same four things on either body. make(geometry, colour) gives a mesh */
export const YEW = 0x9a5a2c, GLOVE = 0xd8352e, PLUM = 0x8a3f86, GREEN = 0x3f8f3a, TAN = 0xc98f4e;
export class Kit {
  constructor(body, mat) { const g = this.bow = new THREE.Group(), T = THREE.TubeGeometry, q = new THREE.CatmullRomCurve3([[-.09, -HALF], [-.02, -HALF * .8], [.06, -.3], [.085, 0], [.06, .3], [-.02, HALF * .8], [-.09, HALF]].map(a => V(a[0], a[1], 0))); g.add(solid(new T(q, 20, .026, 7), mat(YEW), .012)); g.add(solid(new THREE.CylinderGeometry(.036, .036, .2, 8), mat(PLUM), 0)); g.children[1].position.x = .085;
    for (const s of [-1, 1]) { const h = ball(.034, mat(0xf0e0b8), -.09, s * HALF, 0, .008); g.add(h); } const sm = new THREE.MeshBasicMaterial({ color: 0xf5ecd6 }); this.str = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, 1, 4), sm); g.add(m); return m; }); body.add(g);
    const a = this.arrow = new THREE.Group(), sh = solid(new THREE.CylinderGeometry(.02, .02, .8, 6), mat(0xe2c48c), .01); sh.rotation.z = 1.5708; sh.position.x = -.5; a.add(sh); const gl = ball(.15, mat(GLOVE), 0, 0, 0); gl.scale.set(1.1, .96, .9); a.add(gl); const th = ball(.06, mat(GLOVE), -.02, .1, .09); a.add(th); const cf = solid(new THREE.CylinderGeometry(.085, .1, .08, 12), mat(0xf6efe0), .01); cf.rotation.z = 1.5708; cf.position.x = -.16; a.add(cf); for (const s of [-1, 1]) { const v = solid(new THREE.BoxGeometry(.16, .09, .012), mat(PLUM), 0); v.position.set(-.84, s * .05, 0); a.add(v); } body.add(a);
    const h = this.hat = new THREE.Group(), c = solid(new THREE.ConeGeometry(.17, .3, 12), mat(GREEN), .014); c.position.y = .1; c.rotation.z = .5; const br = solid(new THREE.CylinderGeometry(.24, .2, .05, 14), mat(0x2f6f2e), .012); const fe = solid(new THREE.ConeGeometry(.03, .34, 6), mat(GLOVE), 0); fe.position.set(-.16, .14, .1); fe.rotation.z = 1.0; h.add(c, br, fe); body.add(h);
    this.rope = solid(new THREE.CylinderGeometry(.03, .03, 4, 6), mat(0xd9b779), .008); body.add(this.rope); this.a = 1.2; this.av = 0; this.wa = 0; this.pu = 0; this.pv = 0; this.pa = 0; this.pav = 0; }
  /* C chest, n near hand, f far hand, H hips, all in the body. vx: how fast the body is going, for what hangs off it */
  set(p, b, dt, vx) { const C = b.C, rest = 1.95 - p.lean, g = this.bow, w = cl(Math.max(p.bw, p.bf), 0, 1), q = Math.min(dt, .04); this.av += ((rest - this.a) * 90 - this.av * 7 - vx * 9) * q; this.a += this.av * q;
    const home = V(C.x - .24 + Math.sin(p.lean) * .1, C.y - .02, .1), hand = p.bf > p.bw ? b.HF.clone() : b.HB.clone(), s = w * w * (3 - 2 * w); g.position.copy(home.lerp(hand, s)); const ga = p.bf > p.bw ? 1.5708 : p.ba; g.rotation.set(0, 0, (this.a * (1 - s) + ga * s) - 1.5708); if (w > .5) { g.translateX(-.085); } 
    const d = p.bf > .5 && p.gl > .5 ? cl(b.HF.x - b.HB.x - .1, .1, .95) : .09; this.str.forEach((m, i) => { const y = (i ? 1 : -1) * HALF, x = -d, L = Math.hypot(x + .09, y); m.scale.y = L; m.position.set((x - .09) / 2, y / 2, 0); m.rotation.z = Math.atan2(y, -.09 - x) - 1.5708; });
    this.arrow.visible = p.gl > .5 && !(this.away-- > 0); this.arrow.position.set(C.x + p.gx, p.gy, b.HF.z * .5); const ay = p.gy - b.HB.y, ax = C.x + p.gx - b.HB.x; this.arrow.rotation.z = p.gx < .8 ? Math.atan2(ay, ax) * .8 : 0;
    this.hat.visible = p.ht > .3; if (p.ht > .3) { const k = [Math.cos(p.ba), Math.sin(p.ba)]; this.hat.position.set(b.HB.x + k[0] * (HALF + .02), b.HB.y + k[1] * (HALF + .02), b.HB.z); this.hat.rotation.z = p.ba - 1.5708; }
    this.rope.visible = p.rp > .5; if (p.rp > .5) this.rope.position.set(b.HF.x, b.HF.y + 1.8, (b.HF.z + b.HB.z) / 2); }
  /* the purse: how fat, and how it swings. Gives [size, swing] */
  purse(dt, n, vx) { const q = Math.min(dt, .04), to = .55 + n * .68; this.pv += ((to - this.pu) * 220 - this.pv * 11) * q; this.pu += this.pv * q; this.pav += (-this.pa * 70 - this.pav * 4 - vx * (14 + n * 5)) * q; this.pa = cl(this.pa + this.pav * q, -1.2, 1.2); return [Math.max(.3, this.pu), this.pa]; }
}

const SKIN = 0xe8b489, DKG = 0x2f6f2e;
class Hood extends Hooded(Doll) {
  constructor(s, f) {
    super(s, f, { size: 1.04, coat: GREEN, sleeve: PLUM, leg: TAN, shoe: 0x6b4226, hand: SKIN, handR: .095, skirt: [.25, .17], hem: .72, rad: [[.17, .18], [.21, .24], [.1, .1]], armR: [.075, .06], armL: .42, legL: .54, legR: .066, b: { spine: .5, neck: .16, shoulder: .25, leg: .54 }, up: .22 });
    this.gait = GAIT.hood; this.tall = .55; const sk = this.mat(SKIN), gr = this.mat(GREEN), h = this.head; this.torso.paint(u => u < .06 ? DKG : u > .36 && u < .42 ? 0x6b4226 : GREEN); this.legs.forEach(l => l.paint(u => u > .55 ? 0x6b4226 : TAN));
    const k = ball(.2, sk, .03, 0, 0); k.scale.set(.96, 1.1, .94); h.add(k, ball(.045, sk, .24, -.01, 0, .01)); const ho = ball(.245, gr, -.06, .05, 0); ho.scale.set(1, 1.1, 1.06); h.add(ho); const rim = solid(new THREE.TorusGeometry(.2, .035, 8, 20), this.mat(DKG), .01); rim.rotation.y = 1.5708; rim.position.set(.06, .05, 0); rim.scale.set(1, 1.2, 1); h.add(rim);
    this.eye = eyes(h, .17, .05, 0, .05, .08, { pupil: .55 }); this.br = [-1, 1].map(z => { const b = solid(new THREE.CapsuleGeometry(.016, .07, 2, 6), this.mat(0x8a4a22), 0); b.position.set(.215, .14, z * .08); b.rotation.x = 1.57; h.add(b); b.z0 = z; return b; }); this.mouth = ball(.05, 0x7a2b2b, .2, -.11, .02, 0); h.add(this.mouth); const go = ball(.06, this.mat(0xa8602c), .17, -.2, 0, .01); go.scale.set(.8, 1.1, .8); h.add(go);
    this.kit = new Kit(this.body, c => this.mat(c)); this.tailR = this.rope(8, .72, [[.1, .1], [.075, .075], [.05, .05], [.02, .02]], gr, { stiff: .12, grav: 6 }); const pl = this.mat(PLUM); this.cape = [-1, 0, 1].map(() => this.rope(5, .62, [[.05, .1], [.05, .15], [.04, .17]], pl, { stiff: .05, grav: 7 }));
    const bg = this.bag = new THREE.Group(), le = this.mat(0xb5762f); const sac = ball(.11, le, 0, -.12, 0); sac.scale.set(1, 1.06, .95); bg.add(sac, ball(.045, le, 0, .0, 0, .01), ball(.035, 0xf0c040, .05, .02, .02, 0)); this.body.add(bg);
  }
  extras(p, b, dt) { const x = this.f.vx ?? this.f.x, v = cl((x - (this.lx ?? x)) * this.f.dir * 60, -3, 3); this.lx = x; this.kit.set(p, b, dt, v * .3 + (this.headV || 0)); const m = this.f.mem || {}, [z, a] = this.kit.purse(dt, m.purse || 0, v * .3); this.bag.position.set(b.H.x - .02, b.H.y + .02, .2); this.bag.scale.setScalar(z); this.bag.rotation.z = a; this.mouth.scale.set(.5, .35 + p.jaw * .9, 1.3); this.mouth.rotation.x = -.25; this.br.forEach(q => { q.position.y = .135 + p.brow * .02; q.rotation.x = 1.57 + q.z0 * p.brow * .22; }); }
  dangle(dt) { const d = this.f.dir, c = this.b.C; this.tailR.update(dt, this.head.localToWorld(V(-.2, .22, 0)), V(-1 * d, .1, .1).normalize()); this.cape.forEach((r, i) => r.update(dt, this.body.localToWorld(V(c.x - .16, c.y + .1, (i - 1) * .15)), V(-.5 * d, -1, 0).normalize())); }
}
Object.assign(RIGS, { hood: Hood });
Object.assign(HAT, { hood: [-.06, .34, 0, .9] });
const beat = T => t => { let a = T[0]; for (const q of T) if (t >= q[0]) a = q; return a; };
const WON = beat([[0, 'win1', 130, .7], [44, 'win2', 240, .6], [84, 'win3', 200, .6], [126, 'win4', 200, .6], [164, 'win', 130, .55]]), ACT = beat([[0, 's3w', 140, .7], [30, 's3p', 200, .6], [50, 's3d', 240, .75], [64, 's3s', 800, .65], [72, 's3p', 200, .6], [86, 's3d', 260, .75], [98, 's3s', 800, .65], [108, 's3g', 150, .8], [139, 's3s', 900, .65], [156, 's3b', 260, .55]]);
/* hits are counted from the first. Every arrow leaves the string six ticks before it lands */
BEATS.robin = { win: t => { const a = WON(t); return { key: a[1], k: a[2], z: a[3], own: 1 }; }, s3: t => { const a = ACT(t); return { key: a[1], k: a[2], z: a[3] }; },
  s1: (t, m) => { const q = t - m.su; if (q < -6) return { key: 's1w', k: 190, z: .75 }; if (q >= 36) return null; const r = q < 2 || (q >= 8 && q < 16) || q >= 24; return r ? { key: 's1s', k: 900, z: .7 } : { key: 's1r', k: 420, z: .8 }; },
  s2: (t, m) => { const q = t - m.su; if (q < -6) return { key: 's2w', k: 150, z: .75 }; if (q < 3) return { key: 's2s', k: 900, z: .7 }; if (q < 14) return { key: 's2b', k: 300, z: .65 }; if (q < 28) return { key: 's2p', k: 300, z: .8 }; return q < 41 ? { key: 's2s', k: 900, z: .7 } : null; } };
/* being the other one in somebody's ending: the rows every two legged fighter shares */
for (const k of Object.keys(POSES.count)) if (/^f[a-z]/.test(k) && !POSES.hood[k] && ['puppet', 'gorgon', 'rider', 'squatch'].every(r => POSES[r][k])) POSES.hood[k] = POSES.count[k];
