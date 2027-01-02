/* The Kraken on plain joints: how he moves, for the jointed body and for the clay one alike.
   He is an octopus sitting in a bath, so nothing of him has an elbow. Two thick arms come out under the tub and walk, two are his fists, three thin ones behind him have opinions of their own.
   A blow of his goes out flat and wet and comes home curled. When it hurts he goes down into the tub, hat last.
   Own keys: curl (0 a flat wet paddle, 1 a fist), tub (the tub tips, rim forward), dunk (how far he is down in it), hat (lifted off), thin (what the three behind are up to: 0 hanging about, 1 all up, -1 hiding). */
import * as THREE from './vendor/three.module.min.js';
import { RIGS, HAT, GAIT, ball, solid, vec as V, cl } from './rigs.js';
import { Doll } from './rigs2.js';
import './rigs3.js';
import { BASE_POSE, POSES, up, upright, BEATS } from './poses.js';
import './poses2.js';
import { SHOW } from './poses3.js';
import './finishshow.js';

/* two thick arms, set down one after the other like wet mops: quick off the floor, flat on the landing, and the tub rocks after them */
GAIT.kraken = { near: .2, late: .3, high: .09, lift: .24, top: .12, len: .12, slow: .18, lead: .02, toe: .2, land: .7, sink: .035, trip: .07, run: 1 };
BASE_POSE.kraken = Object.assign({}, upright, { hy: .6, lean: .05, head: 0, twist: .18, fx: .46, fy: 1.02, fz: -.36, bx: .36, by: .96, bz: .44, ffx: .24, fbx: -.22, wrist: 0, eye: .8, jaw: 0, brow: .45, look: 0, curl: .9, tub: 0, dunk: 0, hat: 0, thin: 0, ship: 0, sail: 0 });
POSES.kraken = Object.assign({}, up, {
  idle: {},
  /* he leans out over the front of the tub and the legs have to keep up */
  dash: { lean: .46, hx: .08, hy: .55, head: -.1, fx: .36, fy: 1.1, fz: -.5, bx: .16, by: 1.08, bz: .58, ffx: .4, fbx: -.4, twist: 0, brow: .8, tub: .2, curl: .7, thin: -.6 },
  back: { lean: -.14, hx: -.12, hy: .6, head: .06, fx: .5, fy: 1.24, fz: -.3, bx: .4, by: 1.16, bz: .42, ffx: .2, ffy: .16, fbx: -.16, fby: .05, eye: 1.15, brow: -.4, tub: -.14, curl: .5, thin: .5 },
  /* down in the tub to the eyebrows, both arms wound in front */
  block: { hx: -.06, hy: .54, lean: .14, head: .06, fx: .42, fy: 1.2, fz: -.13, bx: .44, by: 1.0, bz: .15, twist: 0, eye: .55, brow: 1, ffx: .3, fbx: -.34, dunk: .75, curl: 1.1, thin: -.8, tub: .06 },
  blocked: { hx: -.24, hy: .5, lean: .0, head: .2, fx: .32, fy: 1.14, fz: -.12, bx: .34, by: .96, bz: .14, twist: 0, eye: .12, brow: 1.1, ffx: .34, fbx: -.44, dunk: 1, curl: 1.2, thin: -1, tub: -.16, sq: .94 },
  /* one: the far arm, back of the tip, round from behind him and flat across the cheek */
  L1w: { twist: -.95, fx: -.34, fy: 1.3, fz: -.5, lean: -.04, hx: -.06, head: -.02, bx: .5, by: 1.0, bz: .34, eye: 1, brow: .1, tub: -.06, curl: .5 },
  L1s: { twist: .9, fx: 1.06, fy: 1.36, fz: .02, lean: .24, hx: .18, hy: .58, head: .04, bx: -.06, by: .98, bz: .54, ffx: .42, fbx: -.3, eye: .6, brow: .8, tub: .12, curl: 0, thin: .2 },
  L1f: { twist: 1.35, fx: .76, fy: 1.1, fz: .4, lean: .26, hx: .16, hy: .57, bx: -.16, by: .96, bz: .54, ffx: .4, fbx: -.3, curl: .1, tub: .1 }, L1g: { twist: .6, fx: .56, fy: 1.0, fz: .02, lean: .12, hx: .06, bx: .2, by: .96, curl: .7, ffx: .3 },
  /* two: the near one from above, like a wet towel on a table */
  L2w: { twist: .8, bx: -.12, by: 1.86, bz: .5, fx: .46, fy: 1.0, fz: -.3, lean: -.1, hx: -.06, hy: .63, head: -.06, eye: 1.1, brow: 0, tub: -.1, curl: .2, sq: 1.03 },
  L2s: { twist: -.8, bx: 1.02, by: 1.3, bz: -.02, fx: -.06, fy: 1.0, fz: -.52, lean: .36, hx: .18, hy: .53, head: .0, ffx: .42, fbx: -.34, eye: .45, brow: .9, tub: .18, curl: 0, sq: .96 },
  L2f: { twist: -1.05, bx: .84, by: .88, bz: -.14, fx: -.1, fy: 1.0, fz: -.54, lean: .44, hx: .18, hy: .51, ffx: .42, fbx: -.34, curl: -.1, tub: .2, eye: .9 }, L2g: { twist: -.4, bx: .56, by: .92, bz: .16, fx: .2, fy: 1.0, lean: .2, hx: .08, curl: .7, ffx: .32 },
  /* three: curled up tight and then let go straight at the nose, as a cork leaves a bottle */
  L3w: { twist: -.6, fx: .08, fy: 1.16, fz: -.44, bx: .46, by: 1.04, bz: .36, lean: .02, hx: -.14, hy: .52, head: .04, eye: .55, brow: .9, tub: -.04, curl: 1.6, sq: .95, dunk: .25 },
  L3s: { twist: .8, fx: 1.1, fy: 1.24, fz: -.04, bx: .02, by: .98, bz: .54, lean: .22, hx: .22, hy: .62, head: .02, ffx: .44, fbx: -.32, eye: .9, brow: .5, tub: .1, curl: .75, sq: 1.02 },
  L3f: { twist: .95, fx: .9, fy: 1.14, fz: .08, bx: .0, by: .98, bz: .54, lean: .24, hx: .2, hy: .6, ffx: .42, fbx: -.32, curl: .2 }, L3g: { twist: .4, fx: .54, fy: 1.02, fz: -.14, lean: .12, hx: .08, bx: .2, by: .96, curl: .8, ffx: .32 },
  /* four: both together, side by side, down on the head. Splat */
  L4w: { twist: 0, fx: .0, fy: 1.84, fz: -.34, bx: .0, by: 1.84, bz: .36, hx: -.1, hy: .65, lean: -.16, head: -.08, eye: 1.2, brow: -.2, ffx: .24, fbx: -.26, tub: -.16, curl: .3, sq: 1.04, hat: .05, thin: .8 },
  L4s: { twist: 0, fx: .98, fy: 1.36, fz: -.08, bx: .98, by: 1.34, bz: .1, hx: .2, hy: .5, lean: .42, head: .02, eye: .3, brow: 1, ffx: .44, fbx: -.36, tub: .22, curl: .0, sq: .94, thin: 0 },
  L4f: { twist: 0, fx: .82, fy: .9, fz: -.2, bx: .82, by: .88, bz: .24, hx: .2, hy: .48, lean: .5, ffx: .44, fbx: -.36, tub: .24, curl: -.1, eye: .9 }, L4g: { twist: .05, fx: .56, fy: .96, fz: -.26, bx: .5, by: .92, bz: .3, hx: .08, lean: .2, curl: .6, ffx: .32 },
  /* the last of a run: he goes down in the tub, and comes up out of it with one arm swung from the floor behind him */
  Ew: { twist: 1.15, bx: -.66, by: .74, bz: .5, fx: .5, fy: 1.1, fz: -.2, hx: -.2, hy: .5, lean: .1, head: .0, eye: .5, brow: 1, ffx: .2, fbx: -.4, tub: -.1, dunk: .6, curl: 1.3, sq: .94 },
  Es: { twist: -1.0, bx: 1.06, by: 1.42, bz: -.02, fx: -.2, fy: 1.1, fz: -.56, hx: .26, hy: .66, lean: .22, head: -.08, eye: .25, brow: 1.1, ffx: .48, fbx: -.34, tub: .22, dunk: -.2, curl: .5, sq: 1.05, hat: .08, thin: 1 },
  Ef: { twist: -1.5, bx: .7, by: 1.66, bz: -.4, fx: -.3, fy: 1.1, fz: -.56, hx: .26, hy: .64, lean: .2, ffx: .46, fbx: -.34, tub: .2, dunk: -.1, curl: .2, hat: .1, thin: .8, eye: 1 }, Eg: { twist: -.5, bx: .5, by: 1.1, bz: .2, fx: .24, fy: 1.0, hx: .1, lean: .1, ffx: .34, curl: .8, hat: .02 },
  /* The Curl: one arm goes down the outside of the tub, and comes up under the chin rolled tight */
  Uw: { twist: -.5, fx: .36, fy: .66, fz: -.5, bx: .34, by: 1.0, bz: .42, hx: -.02, hy: .47, lean: .28, head: -.04, eye: .8, brow: .5, ffx: .3, fbx: -.3, tub: .14, curl: .2, sq: .94, dunk: .2 },
  Us: { twist: .55, fx: .92, fy: 1.5, fz: .0, bx: -.06, by: .96, bz: .5, hx: .14, hy: .7, lean: .06, head: -.1, eye: 1.1, brow: .2, ffx: .34, fbx: -.26, tub: -.08, curl: 1.5, sq: 1.06, hat: .05 },
  Uf: { twist: .8, fx: .62, fy: 1.92, fz: .06, bx: -.1, by: .96, bz: .5, hx: .12, hy: .7, lean: -.04, head: -.14, eye: 1.15, ffx: .32, fbx: -.26, curl: 1.7, tub: -.12, hat: .07 }, Ug: { twist: .3, fx: .52, fy: 1.3, fz: -.1, hx: .04, lean: .04, curl: 1.1 },
  /* All Hands: round he goes in the tub with everything out */
  spinw: { twist: -1.3, fx: -.3, fy: 1.14, fz: -.5, bx: .42, by: 1.1, bz: .36, hx: -.1, hy: .5, lean: .06, head: .02, eye: .5, brow: 1, curl: 1.4, dunk: .5, sq: .93, thin: -1, ffx: .2, fbx: -.26 },
  spins: { twist: 1.2, fx: 1.04, fy: 1.26, fz: .02, bx: -.72, by: 1.3, bz: .5, hx: .2, hy: .64, lean: .14, head: .0, eye: 1.2, brow: .6, curl: .05, dunk: -.2, sq: 1.03, thin: 1, hat: .1, tub: .1, ffx: .42, fbx: -.34 },
  spinf: { twist: 1.7, fx: .6, fy: 1.2, fz: .6, bx: -.7, by: 1.36, bz: .2, hx: .18, hy: .62, lean: .08, eye: 1.3, brow: -.2, curl: .1, thin: 1, hat: .12, ffx: .4, fbx: -.32 }, sping: { twist: .5, fx: .5, fy: 1.1, fz: .0, bx: .0, by: 1.1, hx: .06, curl: .8, thin: .3, eye: .7 },
  /* the medium. The tub's own rim: he holds it on both sides, sits back, and shunts */
  Mw: { twist: 0, fx: .1, fy: .9, fz: -.52, bx: .06, by: .88, bz: .56, hx: -.28, hy: .54, lean: .02, head: .02, eye: .6, brow: 1, ffx: .06, ffy: .1, fbx: -.42, tub: -.3, curl: 1, dunk: .3, sq: .96 },
  Ms: { twist: 0, fx: -.14, fy: 1.0, fz: -.54, bx: -.18, by: .98, bz: .58, hx: .44, hy: .68, lean: -.2, head: .16, eye: .35, brow: 1, ffx: .56, fbx: -.34, tub: .34, curl: 1, dunk: .15, sq: 1.02 },
  Mf: { twist: 0, fx: -.06, fy: 1.1, fz: -.56, bx: -.1, by: 1.08, bz: .6, hx: .38, hy: .62, lean: .1, head: -.06, eye: 1, brow: .3, ffx: .54, fbx: -.34, tub: .14, curl: .8, dunk: 0 }, Mg: { twist: .05, fx: .3, fy: 1.0, fz: -.44, hx: .16, hy: .59, lean: .08, tub: -.06, ffx: .36, curl: .9 },
  /* the heavy, a clap. He stands up in the bath for it, arms as wide as the songs say */
  charge: { twist: 0, fx: -.18, fy: 1.56, fz: -1.0, bx: -.18, by: 1.56, bz: 1.0, hx: -.12, hy: .64, lean: -.14, head: .04, eye: 1, brow: .9, ffx: .26, fbx: -.32, tub: -.14, curl: -.1, dunk: -.35, sq: 1.03, thin: 1, hat: .03 },
  Hs: { twist: 0, fx: .96, fy: 1.3, fz: -.16, bx: .96, by: 1.3, bz: .16, hx: .28, hy: .54, lean: .4, head: -.04, eye: .1, brow: 1.1, ffx: .5, fbx: -.42, tub: .24, curl: -.05, dunk: -.1, sq: .96, hat: .12, thin: -.4 },
  Hf: { twist: 0, fx: .86, fy: 1.1, fz: -.44, bx: .86, by: 1.1, bz: .44, hx: .26, hy: .5, lean: .46, head: -.14, eye: 1.2, brow: -.2, ffx: .5, fbx: -.42, tub: .24, curl: -.3, sq: .97, hat: .05, thin: .4 }, Hg: { twist: .05, fx: .56, fy: 1.0, fz: -.34, bx: .5, by: .96, bz: .38, hx: .12, hy: .57, lean: .2, ffx: .38, curl: .7 },
  shovew: { hy: .56, hx: -.12, lean: -.02, fx: .2, fy: 1.14, fz: -.26, bx: .18, by: 1.12, bz: .3, twist: 0, eye: .6, brow: .8, curl: .4, tub: -.1 }, shoves: { hy: .58, hx: .22, lean: .34, head: .02, fx: 1.0, fy: 1.2, fz: -.18, bx: 1.0, by: 1.18, bz: .2, twist: 0, ffx: .44, fbx: -.38, eye: .6, brow: .8, curl: -.1, tub: .16 },
  sweepw: { hy: .5, hx: -.08, lean: .3, twist: .9, bx: -.5, by: .6, bz: .6, fx: .44, fy: 1.0, eye: .8, curl: .2, dunk: .2 }, sweeps: { hy: .42, hx: .2, lean: .58, head: -.16, twist: -.8, bx: .98, by: .34, bz: .06, fx: -.08, fy: 1.0, fz: -.54, ffx: .44, fbx: -.36, eye: .6, brow: .8, curl: 0, tub: .2, dunk: -.2 },
  thrustw: { hy: .54, hx: -.14, lean: -.02, bx: -.12, by: 1.14, bz: .5, twist: .8, fx: .44, fy: 1.0, curl: 1.6, dunk: .2 }, thrusts: { hy: .6, hx: .22, lean: .28, bx: 1.08, by: 1.24, bz: 0, twist: -.9, fx: 0, fy: 1.0, fz: -.5, ffx: .44, fbx: -.36, eye: .6, brow: .8, curl: .7, tub: .12 },
  lurew: { hy: .6, lean: -.06, head: .08, yaw: .5, fx: .6, fy: 1.3, fz: -.1, bx: .4, by: .94, bz: .46, twist: 0, eye: .5, brow: -.2, curl: .4, thin: .6 },
  /* I Have Others: a fist caught, a second fist caught, and then the tap on the shoulder from behind */
  cw: { hy: .62, hx: -.1, lean: -.04, head: .04, fx: .6, fy: 1.3, fz: -.12, bx: .56, by: 1.16, bz: .2, twist: 0, eye: .7, brow: .3, ffx: .24, fbx: -.28, curl: 1.3, thin: .3 },
  ct: { hy: .64, hx: -.06, lean: -.1, head: .0, fx: .64, fy: 1.24, fz: -.16, bx: .6, by: 1.12, bz: .24, twist: 0, eye: .35, brow: -.3, ffx: .24, fbx: -.28, curl: 1.3, thin: 2 },
  cs: { hy: .58, hx: .2, lean: .24, head: .0, fx: 1.04, fy: 1.36, fz: .02, bx: .2, by: 1.1, bz: .5, twist: .9, eye: .6, brow: .9, ffx: .44, fbx: -.34, curl: -.1, tub: .14, thin: 1 },
  /* Ink: the hat goes up on one finger of an arm, he fills himself, and then the whole head is a bulb that somebody has squeezed */
  s1w: { hy: .58, hx: -.14, lean: -.16, head: -.1, fx: .24, fy: .98, fz: -.46, bx: .1, by: .96, bz: .54, twist: 0, eye: .3, brow: .9, ffx: .24, fbx: -.34, curl: 1, hat: .22, puff: 1, dunk: .1, tub: -.12, sq: 1.02 },
  s1s: { hy: .56, hx: .24, lean: .44, head: -.1, fx: .1, fy: 1.0, fz: -.54, bx: .04, by: .98, bz: .6, twist: 0, eye: .1, brow: 1.1, jaw: 1, ffx: .46, fbx: -.4, curl: .6, hat: .36, puff: -1, tub: .16, sq: .96, thin: .6 },
  s1f: { hy: .59, hx: .1, lean: .12, head: .04, fx: .36, fy: 1.0, fz: -.4, bx: .28, by: .98, bz: .46, twist: 0, eye: .9, brow: -.2, jaw: .3, ffx: .34, fbx: -.3, hat: .04, puff: -.3, curl: .8 },
  /* The Ship In The Tub: an arm goes down behind him into the water, feels about, and it comes up with a ship on it */
  s2w: { hy: .54, hx: -.08, lean: .0, head: .06, yaw: .3, bx: -.02, by: .84, bz: .34, fx: .5, fy: 1.06, fz: -.34, twist: .3, eye: .6, brow: .4, look: -.5, ffx: .26, fbx: -.3, curl: .6, dunk: .3, tub: -.06 },
  s2u: { ship: 1, sail: .5, hy: .66, hx: -.12, lean: -.14, head: -.06, bx: -.02, by: 1.98, bz: .3, fx: .5, fy: 1.1, fz: -.34, twist: .5, eye: 1.1, brow: .7, ffx: .24, fbx: -.3, curl: .9, dunk: -.2, tub: -.12, sq: 1.04 },
  s2s: { ship: 1, sail: -.5, hy: .5, hx: .2, lean: .42, head: -.02, bx: .96, by: 1.3, bz: .02, fx: -.04, fy: 1.0, fz: -.52, twist: -.6, eye: .4, brow: 1, ffx: .46, fbx: -.4, curl: .9, tub: .2, sq: .95 },
  s2f: { ship: 1, sail: -.2, hy: .55, hx: .1, lean: .24, head: .0, bx: .78, by: 1.26, bz: .06, fx: .3, fy: 1.14, fz: -.3, twist: -.3, eye: .5, brow: .6, ffx: .4, fbx: -.36, curl: .9, tub: .08 },
  s2h: { ship: 1, sail: .05, hy: .58, hx: -.04, lean: -.04, head: .08, bx: .7, by: 1.3, bz: .1, fx: .24, fy: 1.5, fz: -.2, twist: -.1, eye: .15, brow: -.4, ffx: .32, fbx: -.34, curl: .9, tub: -.1, hat: .06 },
  /* The Seven Seas: one arm up, and the water does as it is told */
  s3w: { hy: .6, lean: -.04, head: .0, fx: .3, fy: 1.02, fz: -.4, bx: .26, by: 1.0, bz: .46, twist: 0, eye: .5, brow: .9, curl: 1, dunk: .2, thin: -.4 },
  s3i: { hy: .68, lean: -.12, head: -.08, hx: -.06, fx: .2, fy: 1.9, fz: -.5, bx: .2, by: 1.9, bz: .54, twist: 0, eye: 1.2, brow: .8, curl: .2, dunk: -.3, tub: -.1, hat: .08, sq: 1.05, thin: 1 },
  s3h: { hy: .62, lean: .06, head: -.04, fx: .62, fy: 1.56, fz: -.4, bx: .1, by: 1.3, bz: .56, twist: .3, eye: .8, brow: .2, look: .5, curl: .5, thin: .5 },
  s3s: { hy: .5, hx: .16, lean: .4, head: .0, fx: .86, fy: .9, fz: -.3, bx: .86, by: .9, bz: .34, twist: 0, eye: .5, brow: 1, ffx: .46, fbx: -.4, curl: -.1, tub: .2, sq: .94 },
  s3e: { hy: .56, hx: -.1, lean: -.1, head: .1, yaw: .2, fx: .44, fy: 1.24, fz: -.4, bx: .3, by: 1.3, bz: .5, twist: 0, eye: 1.3, brow: -1, curl: .1, dunk: .1, tub: -.1, hat: .14, thin: 1 },
  /* struck: the tub goes one way, he goes the other, the hat stays where it was for a moment */
  snap: { lean: -.16, head: -.4, yaw: .36, hx: -.08, hy: .59, eye: .15, twist: .2, brow: -.8, jaw: .7, tub: .12, hat: .16, curl: .2, thin: .8, puff: .4 },
  reel: { lean: -.26, head: .16, yaw: .5, hx: -.18, hy: .57, twist: -.4, fx: .6, fy: 1.3, bx: .5, by: 1.2, bz: .54, eye: .2, brow: -1, ffx: .24, ffy: .18, fbx: -.36, jaw: .5, tub: -.2, hat: .1, curl: -.1, thin: 1 },
  reel2: { lean: .14, head: .34, yaw: -.3, hx: -.14, hy: .54, twist: .5, fx: .2, fy: 1.1, bx: .2, by: 1.02, bz: .5, eye: .15, brow: -.8, ffx: .3, fbx: -.4, jaw: .4, tub: .14, hat: .04, curl: .3, dunk: .4 },
  hit: { lean: -.3, head: -.26, hx: -.16, hy: .58, fx: .5, fy: 1.24, bx: .4, by: 1.14, bz: .54, eye: .12, brow: -1, ffx: .26, ffy: .2, fbx: -.34, jaw: .7, tub: -.18, hat: .12, curl: .0, thin: .9 }, hit2: { lean: .2, head: .3, hx: -.14, hy: .52, fx: .24, fy: 1.06, bx: .2, by: 1.0, bz: .5, eye: .1, brow: -.9, ffx: .28, fbx: -.38, jaw: .5, tub: .2, dunk: .5, curl: .3, thin: .4 },
  fell: { lean: -.44, head: -.3, hx: -.2, hy: .58, fx: .5, fy: 1.5, fz: -.6, bx: .36, by: 1.44, bz: .7, eye: 1.3, brow: -1, ffx: .36, ffy: .34, fbx: -.1, fby: .1, jaw: .9, tub: -.24, hat: .24, curl: -.2, thin: 1, rot: .5 },
  air: { rot: 1.0, y: .3, lean: -.1, head: -.2, hy: .6, fx: .5, fy: 1.5, fz: -.66, bx: .4, by: 1.5, bz: .7, ffx: .4, ffy: .3, fbx: .1, fby: .24, eye: 1.4, brow: -1, jaw: 1, hat: .36, curl: -.2, thin: 1 },
  splat: { rot: 1.46, y: .44, hy: .6, lean: .0, head: -.1, fx: .1, fy: 1.5, fz: -.7, bx: .1, by: 1.5, bz: .74, ffx: .3, ffy: .2, fbx: .1, fby: .16, eye: .1, brow: -1, jaw: .8, sq: .88, hat: .3, curl: -.3, thin: .6 },
  stun: { lean: .06, head: .26, hx: -.04, hy: .55, fx: .44, fy: .84, fz: -.44, bx: .36, by: .8, bz: .5, eye: .4, brow: -.7, jaw: .3, twist: 0, dunk: .35, curl: -.1, tub: .06, hat: .03, thin: -.2 },
  down: { rot: 1.42, y: .43, hy: .6, lean: .08, head: .1, fx: .3, fy: 1.3, fz: -.62, bx: .24, by: 1.3, bz: .66, ffx: .24, ffy: .16, fbx: .04, fby: .1, eye: .1, brow: -.5, curl: .1, dunk: .4, hat: .02, thin: -.3 },
  rise: { rot: .5, y: .12, hy: .44, hx: -.1, lean: .3, head: .04, fx: .6, fy: .3, fz: -.4, bx: .5, by: .5, bz: .5, eye: .5, brow: .7, ffx: .3, fbx: -.34, curl: 0, dunk: .5, tub: .1, thin: .3 },
  up: { hy: .64, lean: -.06, head: -.04, fx: .5, fy: 1.1, bx: .4, by: 1.06, eye: .7, brow: .9, curl: 1, hat: .05 },
  /* the winner signs for eight people at once, and does not look at one of them */
  win1: { twist: .1, yaw: .1, hy: .62, lean: -.06, head: -.1, fx: .74, fy: 1.14, fz: -.5, bx: .6, by: 1.3, bz: .5, eye: .35, brow: .2, curl: .6, thin: 1, hat: .02 },
  win2: { twist: -.1, yaw: -.1, hy: .6, lean: .0, head: -.04, fx: .7, fy: 1.34, fz: -.44, bx: .66, by: 1.1, bz: .56, eye: .3, brow: .3, curl: .7, thin: .6, tub: .03 },
  win3: { twist: 0, yaw: .25, hy: .66, lean: -.14, head: -.06, fx: .2, fy: 1.7, fz: -.7, bx: .1, by: 1.74, bz: .74, eye: .9, brow: .8, curl: .1, dunk: -.2, thin: 1, hat: .16, tub: -.06 }, win: { twist: 0, hy: .62, lean: -.06, head: -.08, fx: .6, fy: 1.24, fz: -.5, bx: .5, by: 1.24, bz: .54, eye: .4, brow: .2, curl: .6, thin: 1 },
  /* beaten: the tub goes on over his head, and one thin arm comes out with a small flag */
  lost: { hy: .4, hx: 0, lean: 0, head: .0, fx: .3, fy: .4, fz: -.3, bx: .26, by: .4, bz: .34, twist: 0, eye: .2, brow: -.8, dunk: 1.2, curl: .8, lid: 1, thin: -1, ffx: .2, fbx: -.2 },
  /* Wet Floor */
  sldip: { hy: .5, hx: -.04, lean: .1, twist: 0, fx: .3, fy: 1.1, fz: -.4, bx: .3, by: 1.08, bz: .44, eye: .5, brow: .6, dunk: .5, tub: -.16, curl: 1, ffx: .24, fbx: -.3, sq: .95 },
  slslide: { hy: .46, hx: .04, lean: -.2, head: .1, twist: 0, yaw: .6, fx: -.1, fy: 1.5, fz: -.6, bx: -.1, by: 1.44, bz: .64, eye: .4, brow: -.2, dunk: .1, tub: -.22, curl: .1, ffx: .4, ffy: .1, fbx: .1, fby: .1, thin: 1, hat: .1 },
  slwhere: { hy: .6, hx: -.04, lean: .0, head: .04, twist: 0, yaw: .2, fx: .3, fy: 1.5, fz: -.14, bx: .3, by: .96, bz: .46, eye: .3, brow: -.1, curl: .5, hat: .04, tub: -.05 }, slhuh: { hy: .58, lean: .1, head: -.1, twist: 0, yaw: 1.5, fx: .44, fy: 1.0, bx: .34, by: .96, eye: 1.3, brow: -.8, curl: .3, hat: .1, thin: .7 } });
BASE_POSE.kraken.puff = 0; BASE_POSE.kraken.lid = 0;
for (const k in POSES.count) if (k in POSES.puppet && !(k in POSES.kraken) && !/~|^(reel|hit)22?$/.test(k)) POSES.kraken[k] = Object.assign({}, POSES.puppet[k]);
SHOW.kraken = { me: [[7, 'sldip', 560, .7], [24, 'slslide', 320, .62], [40, 'slwhere', 260, .6], [99, 'idle', 180, .7]], foe: [[12, 'Ms', 680, .8], [99, 'slhuh', 260, .6]] };

export const SPINE = .46, RIM = [.46, .25], SINK = .24, HEADUP = .3;
const TUB = /^M[sf]$/;
/* what both of his bodies know. Mix it over the class that draws: the plain joints below, or the clay */
export const Bather = B => class extends B {
  update(dt, key, k, z, over) { const f = this.f, m = f.mem || {};
    /* how high the water stands, eased, and how much it is thrown about: a blow or a step sets it going */
    const want = m.tide === undefined || f.plain ? 4 : m.tide; this.tide = (this.tide ?? want) + (want - (this.tide ?? want)) * (1 - Math.exp(-dt * (want > (this.tide ?? 4) ? 3 : 9)));
    this.beatT = key === 'cw' ? (this.beatT || 0) + dt : 0; if (this.beatT > .28) key = 'ct';
    /* beaten, he sits up, looks at it, and puts the bath on his head. Nobody is in */
    if (f.st !== 'ko' || this.mirror) this.gone = 0; else if (this.gone || key === 'down' && f.t > 80) { const s = this.gone = (this.gone || 0) + dt; [key, k, z] = s < .35 ? ['guard', 120, .85] : ['lost', 150, .75]; if (!POSES.kraken[key]) key = 'lost'; over = undefined; }
    super.update(dt, key, k, z, over); }
  chest(q) { const l = SPINE - SINK * (q.dunk || 0); return [q.hx + Math.sin(q.lean) * l, q.hy + Math.cos(q.lean) * l]; }
  crown(q) { const C = this.chest(q), a = q.lean + q.head * .5; return [C[0] + Math.sin(a) * HEADUP, C[1] + Math.cos(a) * HEADUP]; }
  /* the front of the rim, where the tub hits people */
  rim(q) { const a = q.tub + q.lean * .2, c = Math.cos(a), s = Math.sin(a); return [q.hx + RIM[0] * c + RIM[1] * s, q.hy - RIM[0] * s + RIM[1] * c]; }
  weapon(q, key) { if (TUB.test(key)) { const e = this.rim(q); return ['head', e[0], e[1], .1, [q.hx, q.hy + .1]]; } return super.weapon(q, key); }
  aim(foe, q, key) { return /^s[13]/.test(key) ? null : super.aim(foe, q, key); }
  tips(p, C) { if (TUB.test(this.held)) { const e = this.rim(p); return [['hx', e[0], [e[1] + .02, e[1] - .12, e[1] - .3], .1]]; } return super.tips(p, C); }
};

export const INKY = 0x24507a, DARK = 0x16324f, CORAL = 0xf0764a, PALE = 0xf6d2b0, WOOD = 0xb98246, WOODD = 0x8a5a30, IRON = 0x5b6170, SEA = 0x3fb3b8, FOAM = 0xd9f5ee, FELT = 0x2a2338, GOLD = 0xe2ad3c, EYE = 0xfbeebb;
class Bath extends Bather(Doll) {
  constructor(s, f) { super(s, f, { size: 1.06, coat: INKY, sleeve: INKY, leg: INKY, shoe: CORAL, hand: CORAL, handR: .13, rad: [[.3, .3], [.3, .3], [.27, .29], [.24, .26]], armR: [.13, .1], armL: .5, legL: .22, legR: .13, b: { spine: SPINE, neck: .1, shoulder: .3, leg: .32 }, up: .2 }); this.gait = GAIT.kraken; this.tall = .5; const h = this.head, m = c => this.mat(c);
    const k = ball(.34, m(INKY)); k.scale.set(1, 1.06, 1); h.add(k); const bu = ball(.25, m(INKY), -.14, .2, 0); h.add(bu); this.lids = [];
    for (const z of [-1, 1]) { h.add(ball(.1, m(EYE), .25, .04, z * .17, .012), ball(.045, m(0x17131c), .335, .035, z * .175, 0)); const l = ball(.112, m(DARK), .25, .04, z * .17, 0); l.scale.set(1, .6, 1.05); h.add(l); this.lids.push(l); }
    const mo = solid(new THREE.CapsuleGeometry(.018, .14, 2, 6), m(DARK), 0); mo.rotation.x = 1.57; mo.position.set(.325, -.13, 0); h.add(mo);
    const hat = this.cap = new THREE.Group(), cr = solid(new THREE.CylinderGeometry(.21, .17, .16, 16), m(FELT), .016), br = solid(new THREE.CylinderGeometry(.25, .25, .03, 16), m(FELT), .012), bd = ball(.05, m(GOLD), .18, .03, 0, .01); cr.position.y = .1; br.position.y = .01; hat.add(cr, br, bd); hat.position.set(.0, .32, 0); h.add(hat);
    const tub = this.tub = new THREE.Group(), wall = solid(new THREE.CylinderGeometry(.46, .36, .54, 20, 1, true), m(WOOD), .02); wall.material.side = THREE.DoubleSide; tub.add(wall); for (const y of [-.14, .13]) { const t = solid(new THREE.TorusGeometry(.41 + y * .18 + .012, .022, 6, 22), m(IRON), .01); t.rotation.x = 1.57; t.position.y = y; tub.add(t); } const fl = solid(new THREE.CylinderGeometry(.36, .36, .03, 20), m(WOODD), 0); fl.position.y = -.25; tub.add(fl); this.body.add(tub);
    const sea = this.sea = solid(new THREE.CylinderGeometry(.43, .42, .02, 20), m(SEA), 0); tub.add(sea);
    this.tail = [0, 1, 2].map(() => this.rope(5, .56, [[.07, .07], [.05, .05], [.02, .02]], m(INKY), { stiff: .4 })); this.shoes.forEach(q => q.scale.set(1.1, .7, 1)); }
  bones(p, o) { return super.bones(p, Object.assign({}, o, { spine: SPINE - SINK * (p.dunk || 0) })); }
  rounds() { const b = this.b, h = this.head.position; return b ? [[h.x, h.y + .04, .34], [b.C.x, b.C.y - .04, .28], [b.H.x, b.H.y + .1, .42], [b.H.x, b.H.y - .1, .36]] : [[h.x, h.y, .3]]; }
  extras(p, b) { const q = this.tub, a = -(p.tub + p.lean * .2), t = (this.tide ?? 4) / 4, v = this.v || {}; q.position.set(b.H.x, b.H.y, 0); q.rotation.z = a; this.sea.position.y = -.12 + .32 * t; this.sea.scale.set(.86 + .14 * t, 1, .86 + .14 * t); this.sea.rotation.z = -a + cl((v.hx || 0) * .05, -.25, .25); this.cap.position.y = .32 + p.hat; this.lids.forEach(l => { l.position.y = .04 + .13 * cl(this.lid * p.eye, 0, 1.2) - .02; l.position.x = .25 - .02 * p.eye; }); }
  dangle(dt) { this.tail.forEach((r, i) => r.update(dt, this.body.localToWorld(V(this.b.H.x - .34, this.b.H.y + .28, (i - 1) * .24)), V(-.8 * this.f.dir, .7 + .5 * this.p.thin, (i - 1) * .5).normalize())); }
}
Object.assign(RIGS, { kraken: Bath }); Object.assign(HAT, { kraken: [0, .46, 0, 1] });

const beat = T => t => { let a = T[0]; for (const q of T) if (t >= q[0]) a = q; return a; };
/* the win: an arm up for silence, then papers from everywhere */
const WON = beat([[0, 'win3', 320, .6], [44, 'win1', 260, .55], [60, 'win2', 300, .5], [74, 'win1', 300, .5], [88, 'win2', 300, .5], [102, 'win1', 300, .5], [116, 'win2', 260, .55], [134, 'win', 160, .7]]);
const SEAS = beat([[0, 's3w', 220, .7], [26, 's3i', 300, .55], [64, 's3h', 200, .6], [100, 's3h', 200, .6], [138, 's3i', 380, .6], [149, 's3s', 560, .6], [172, 's3i', 300, .6], [185, 's3s', 560, .6], [200, 's3e', 280, .5]]);
BEATS.kraken = { win: t => { const a = WON(t); return { key: a[1], k: a[2], z: a[3], own: 1 }; }, s3: t => { const a = SEAS(t); return { key: a[1], k: a[2], z: a[3] }; },
  s1: (t, m) => { const q = t - m.su; return q < -3 ? { key: 's1w', k: 190, z: .62 } : q < 12 ? { key: 's1s', k: 620, z: .55 } : q < 22 ? { key: 's1f', k: 240, z: .6 } : null; },
  s2: (t, m) => { const q = t - m.su; return q < -20 ? { key: 's2w', k: 260, z: .7 } : q < -5 ? { key: 's2u', k: 300, z: .6 } : q < 8 ? { key: 's2s', k: 560, z: .6 } : q < 23 ? { key: 's2f', k: 240, z: .65 } : q < 40 ? { key: 's2h', k: 420, z: .5 } : null; } };
for (const k of Object.keys(POSES.count)) if (/^f[a-z]/.test(k) && !POSES.kraken[k] && ['puppet', 'gorgon', 'rider', 'squatch'].every(r => POSES[r][k])) POSES.kraken[k] = POSES.count[k];
