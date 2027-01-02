/* The Ghost: how he stands and how he hits. Nobody is in there, and he is very correct about it.
   Thin, he hangs a hand off the floor and his hem comes after him. Solid, he drops, the hem lands a moment later, and he has an edge.
   Far hand: manners, and the candle. Near hand: a ball and chain, carried like a handbag.
   Extra fields: ca the way the chain points, ch how much he means it (0 it only hangs), cn its length, cd the candle, ru the ruff standing up */
import * as THREE from './vendor/three.module.min.js';
import { RIGS, HAT, GAIT, ball, solid, vec as V, cl } from './rigs.js';
import { Doll } from './rigs2.js';
import './rigs3.js';
import { BASE_POSE, POSES, up, upright, BEATS } from './poses.js';
import './poses2.js';
import { SHOW } from './poses3.js';
import './finishshow.js';

GAIT.ghost = { near: .1, late: .3, high: .02, lift: .05, top: .1, len: .1, slow: .3, lead: .05, toe: 0, land: 0, sink: .0, trip: 0, run: .6 };   // no steps at all: what is under there never touches

BASE_POSE.ghost = Object.assign({}, upright, { hy: 1.0, lean: .04, head: .1, twist: .25, fx: .34, fy: 1.5, fz: -.06, bx: .26, by: 1.12, bz: .2, ffx: .12, ffy: .06, fbx: -.2, fby: .06, wrist: .2, ca: -1.57, ch: 0, cn: .36, cd: 0, ru: 0 });
POSES.ghost = Object.assign({}, up, {
  /* chin up, one hand turned as if about to be kissed, the ball on his forearm */
  idle: {},
  /* forward he leans like a boat; backward he goes upright and is pulled by the waist, hands drawn in from something unpleasant */
  dash: { lean: .5, hx: .1, hy: .98, head: -.42, fx: .2, fy: 1.5, fz: -.3, bx: -.3, by: 1.1, bz: .26, ffx: -.2, fbx: -.5, ffy: .1, fby: .2, twist: .1, eye: 1.1 }, back: { lean: -.2, hx: -.14, hy: 1.02, head: .3, fx: .3, fy: 1.66, fz: -.2, bx: .24, by: 1.4, bz: .24, ffx: .3, fbx: .02, twist: 0, eye: .8 },
  /* guard: both cuffs crossed before the ruff, as if the draught were rude */
  block: { hx: -.1, hy: .92, lean: .14, head: .2, fx: .4, fy: 1.62, fz: .1, bx: .42, by: 1.44, bz: -.02, twist: 0, eye: .6, ru: .6 }, blocked: { hx: -.24, hy: .86, lean: .02, head: .34, fx: .26, fy: 1.58, fz: .1, bx: .3, by: 1.4, bz: 0, twist: 0, eye: .2, sq: .94, ru: 1 },
  /* one: the end of the far cuff, flicked, as at a fly. Two: the back of the other hand. Three: the hem, which arrives late and low. Four: both sleeves, shoo */
  L1w: { twist: -.8, fx: -.1, fy: 1.9, fz: -.24, hx: -.06, lean: -.06, head: .2, eye: .7 }, L1s: { twist: .95, fx: 1.1, fy: 1.52, fz: .0, hx: .12, lean: .2, head: -.16, bx: -.2, by: 1.1, eye: 1.1, ffx: 0, fbx: -.3 },
  L2w: { twist: 1, bx: -.56, by: 1.5, bz: .1, fx: .1, fy: 1.4, hx: -.04, lean: .0, yaw: -.3, head: .24, ca: -1.9, ch: .6 }, L2s: { twist: -1.0, bx: 1.1, by: 1.6, bz: .1, fx: -.2, fy: 1.3, hx: .14, lean: .14, yaw: -.5, head: .1, ca: -.9, ch: .4, eye: .5 },
  L3w: { hy: .9, lean: .3, hx: -.06, head: -.1, fx: .2, fy: 1.14, fz: -.34, bx: .1, by: 1.0, bz: .4, ffx: -.4, ffy: .1, fbx: -.5, fby: .2, twist: 0, eye: 1.2 }, L3s: { hy: 1.0, lean: -.34, hx: .1, head: .44, fx: .0, fy: 1.1, fz: -.44, bx: -.14, by: 1.0, bz: .46, ffx: 1.1, ffy: .7, fbx: .5, fby: .34, twist: .1, eye: .6, sq: 1.02 },
  L4w: { hy: 1.04, lean: -.16, hx: -.1, head: .2, fx: .0, fy: 1.86, fz: -.26, bx: -.04, by: 1.8, bz: .3, twist: 0, eye: 1.2, ca: -2.0, ch: .4 }, L4s: { hy: .9, lean: .42, hx: .18, head: -.2, fx: 1.02, fy: 1.36, fz: -.1, bx: .98, by: 1.2, bz: .14, twist: 0, eye: .9, ca: -.8, ch: .5, sq: 1.02, fbx: -.4 },
  /* Mind The Ruff: he sinks into his own collar, and it comes up first, under the chin */
  Uw: { hy: .56, lean: .5, hx: -.04, head: .3, fx: .1, fy: .82, fz: -.3, bx: -.1, by: .8, bz: .34, twist: 0, eye: .5, ru: -.6, sq: .9, ffx: .24, fbx: -.34 }, Us: { hy: 1.1, lean: .34, hx: .44, head: -.4, fx: -.1, fy: 1.2, fz: -.4, bx: -.2, by: 1.1, bz: .46, twist: 0, eye: 1.3, ru: 1.5, sq: 1.08, ffx: .1, fbx: -.16 },
  /* the candle: drawn back beside the ear with the whole sheet wound round it, then the longest reach in the house */
  Mw: { hy: .94, hx: -.24, lean: -.26, head: .3, twist: -1.1, fx: -.5, fy: 1.66, fz: -.22, bx: .44, by: 1.46, bz: .1, cd: 1, eye: .8, ca: -1.5, sq: .96, fbx: -.34 }, Ms: { hy: .92, hx: .3, lean: .44, head: -.3, twist: 1.1, fx: 1.16, fy: 1.5, fz: .02, bx: -.56, by: 1.24, bz: .3, cd: 1, eye: 1.3, ffx: .1, fbx: -.6, fby: .16, sq: 1.04, ca: -2.3, ch: .5 },
  /* five: the handbag. It goes behind him, all the way round by his hip, and in at the ear */
  Ew: { hy: .96, lean: -.24, hx: -.16, head: .24, twist: .95, bx: -.5, by: 1.24, bz: .26, ca: -3.0, ch: 1, cn: .46, fx: .5, fy: 1.5, fz: -.2, eye: .6, sq: .97 }, Es: { hy: .96, lean: .4, hx: .26, head: -.1, twist: -.9, bx: .76, by: 1.5, bz: .06, ca: -.1, ch: 1, cn: .5, fx: -.3, fy: 1.3, fz: -.3, eye: .8, sq: 1.02, fbx: -.5 },
  /* heavy: the ball is got up over his head with both hands, which he did not think he could do, hangs there, and comes over the top */
  charge: { hy: 1.02, lean: -.3, hx: -.2, head: -.1, twist: .5, bx: -.1, by: 2.1, bz: .16, fx: -.1, fy: 2.04, fz: -.1, ca: 2.2, ch: 1, cn: .44, eye: 1.4, sq: 1.08, ffx: .24, fbx: -.34, ru: .5 }, Hs: { hy: .84, lean: .6, hx: .34, head: -.2, twist: -.4, bx: .72, by: 1.5, bz: .06, fx: .66, fy: 1.5, fz: -.08, ca: -.3, ch: 1, cn: .5, eye: .9, sq: .94, ffx: .0, fbx: -.6, fby: .24, ru: 1.2 },
  /* the door, the low chain, the turn, the long reach, the invitation */
  shovew: { hy: .92, lean: -.14, hx: -.16, head: .2, fx: .12, fy: 1.5, bx: .1, by: 1.44, twist: 0, eye: .7 }, shoves: { hy: .9, lean: .4, hx: .26, head: -.1, fx: .98, fy: 1.5, fz: -.14, bx: .96, by: 1.42, bz: .16, twist: 0, eye: .5, ca: -1.0, ch: .4, fbx: -.5 },
  sweepw: { hy: .78, lean: .3, hx: -.14, head: .0, twist: .8, bx: -.5, by: .84, bz: .3, ca: -2.6, ch: 1, cn: .5, fx: .3, fy: 1.3, eye: .8 }, sweeps: { hy: .66, lean: .6, hx: .16, head: -.2, twist: -.7, bx: .66, by: .5, bz: .1, ca: -.5, ch: 1, cn: .56, fx: -.3, fy: 1.2, fz: -.34, eye: 1.1, fbx: -.4, sq: .95 },
  spinw: { hy: .98, lean: .1, hx: -.06, twist: 1.1, bx: -.6, by: 1.3, bz: .1, fx: .2, fy: 1.4, ca: 3.1, ch: 1, head: .1 }, spins: { hy: 1.0, lean: .14, hx: .14, twist: -1.1, bx: .7, by: 1.44, bz: 0, fx: -.5, fy: 1.5, fz: -.2, ca: .0, ch: 1, cn: .5, ffx: .3, fbx: -.5, fby: .3, ffy: .2, eye: 1 },
  thrustw: { hy: .92, hx: -.2, lean: -.2, head: .26, twist: -1, fx: -.44, fy: 1.5, fz: -.2, bx: .4, by: 1.3, cd: 1 }, thrusts: { hy: .9, hx: .3, lean: .46, head: -.3, twist: 1.1, fx: 1.16, fy: 1.42, fz: 0, bx: -.5, by: 1.2, bz: .3, cd: 1, fbx: -.6, sq: 1.03 }, lurew: { hy: 1.02, lean: -.16, hx: -.1, head: .24, fx: .6, fy: 1.5, fz: -.24, bx: .0, by: 1.2, bz: .3, twist: 0, eye: .4, ru: .4 },
  /* the bell pull: he finds the rope without looking, and then he means it */
  bellw: { hy: 1.08, lean: -.1, hx: .0, head: -.24, fx: .4, fy: 2.26, fz: -.06, bx: .1, by: 1.2, bz: .26, twist: .3, eye: 1.0, sq: 1.06 }, bells: { hy: .66, lean: .24, hx: .08, head: .1, fx: .46, fy: .9, fz: -.04, bx: -.1, by: .9, bz: .34, twist: .5, eye: .4, sq: .9, ffx: .3, fbx: -.4 }, bellf: { hy: .72, lean: .1, head: -.3, fx: .44, fy: 1.1, bx: -.1, by: 1.0, bz: .3, twist: .3, eye: 1.2 }, bellg: { hy: .98, lean: -.06, head: .1, fx: .3, fy: 1.6, fz: -.2, bx: .2, by: 1.16, eye: .8 },
  /* nobody in it: the sheet folds away to nothing where the blow went, ties its bow over their head, and a hand taps a shoulder */
  cw: { hy: .66, lean: -.5, hx: -.1, head: -.3, fx: -.1, fy: 1.5, fz: -.34, bx: -.1, by: 1.4, bz: .4, twist: 0, sq: .8, ru: -.4, eye: 1.3 }, ce: { hy: 1.14, lean: .34, hx: .3, head: .0, fx: .7, fy: 2.06, fz: -.24, bx: .72, by: 2.0, bz: .26, twist: 0, eye: .8, sq: 1.08, ffx: .2, fbx: -.2 }, ct: { hy: 1.02, lean: .0, hx: -.06, head: .2, fx: .76, fy: 1.66, fz: .0, bx: .1, by: 1.16, bz: .26, twist: .6, eye: .7 }, cs: { hy: .96, lean: .2, hx: .12, head: .1, fx: 1.06, fy: 1.56, bx: .0, by: 1.1, twist: .9, eye: 1.0 },
  /* The Good Chains: shown like good silver, swung like a handbag */
  s1w: { hy: 1.04, lean: -.2, hx: -.14, head: .16, twist: .9, bx: -.1, by: 2.04, bz: .2, ca: 1.9, ch: 1, cn: .6, fx: .4, fy: 1.5, eye: .8, ru: .5 }, s1s: { hy: .92, lean: .4, hx: .3, head: -.1, twist: -1, bx: .8, by: 1.5, bz: .0, ca: .1, ch: 1, cn: .7, fx: -.2, fy: 1.4, fz: -.3, eye: 1.2, sq: 1.04, fbx: -.5 }, s1f: { hy: .86, lean: .3, hx: .24, head: .1, twist: -.9, bx: .3, by: .96, bz: .3, ca: -2.2, ch: 1, cn: .6, fx: .0, fy: 1.3, eye: .6 }, s1g: { hy: 1.0, lean: -.04, head: .2, fx: .2, fy: 1.62, fz: .04, bx: .24, by: 1.14, eye: .7 },
  /* I Beg Your Pardon: he draws himself in, goes through, and is standing there in their hat, adjusting it */
  s2w: { hy: .98, lean: -.16, hx: -.16, head: .34, fx: .3, fy: 1.34, fz: .0, bx: .24, by: 1.3, bz: .08, twist: 0, eye: .5, sq: 1.05 }, s2s: { hy: 1.0, lean: .5, hx: .24, head: -.4, fx: .6, fy: 1.5, fz: -.3, bx: .56, by: 1.46, bz: .34, twist: 0, eye: 1.2, ffx: -.3, fbx: -.8, fby: .3 }, s2b: { hy: 1.02, lean: -.06, hx: 0, head: .0, yaw: .5, fx: .2, fy: 2.1, fz: -.2, bx: .1, by: 2.06, bz: .24, twist: 0, eye: .8 }, s2p: { hy: .9, lean: .3, hx: .1, head: .4, fx: .5, fy: 1.3, fz: -.3, bx: -.2, by: 1.2, bz: .3, twist: .5, eye: .3 }, s2f: { hy: 1.0, head: .1, fx: .24, fy: 1.9, bx: .2, by: 1.2, eye: .9 }, s2g: { hy: 1.0, head: .1, fx: .3, fy: 1.6, eye: .8 },
  /* Boo: candle up, a breath across it, the dark, one finger laid along the mouth, the long rise, and then quite quietly, the word */
  s3w: { hy: 1.0, lean: -.04, head: .1, fx: .5, fy: 1.66, fz: -.04, cd: 1, bx: .2, by: 1.14, twist: .4, eye: .8 }, s3i: { hy: .96, lean: .2, head: .2, fx: .46, fy: 1.74, cd: 1, bx: .42, by: 1.7, bz: .12, twist: .2, eye: .3 }, s3s: { hy: .6, lean: .5, hx: -.1, head: .2, fx: .2, fy: 1.1, fz: -.3, bx: .1, by: 1.0, bz: .4, twist: 0, eye: .2, sq: .86, ru: -.5 }, s3h: { hy: 1.3, lean: .16, hx: .1, head: .1, fx: .2, fy: 2.3, fz: -.6, bx: .1, by: 2.26, bz: .66, twist: 0, eye: 1.5, sq: 1.16, ru: 1.4, fbx: -.4 }, s3p: { hy: .9, lean: .56, hx: .3, head: -.3, fx: .5, fy: 1.56, fz: -.2, bx: .1, by: 1.3, bz: .3, twist: .2, eye: 1.3, ru: 1 }, s3k: { hy: 1.0, lean: -.1, head: .3, fx: .18, fy: 1.74, fz: .04, bx: .2, by: 1.1, twist: 0, eye: .2 },
  /* struck */
  snap: { hx: -.2, lean: -.3, head: -.6, hy: .96, fx: .3, fy: 1.5, fz: -.4, bx: .2, by: 1.4, bz: .46, twist: 0, eye: .2, ru: 1, ffx: .2, fbx: 0 }, reel: { hx: -.3, lean: -.46, head: -.4, hy: .9, fx: .5, fy: 1.6, fz: -.3, bx: .4, by: 1.5, bz: .4, twist: 0, eye: .4, ffx: .36, fbx: .0, ru: .8 }, reel2: { hx: -.26, lean: .4, head: .6, hy: .86, fx: .3, fy: 1.1, fz: -.1, bx: .3, by: 1.06, bz: .2, twist: 0, eye: .2, ffx: .1, fbx: -.2 },
  hit: { hx: -.16, lean: -.24, head: -.4, hy: .94, fx: .3, fy: 1.4, fz: -.34, bx: .2, by: 1.3, bz: .4, twist: 0, eye: .2, ru: .8 }, hit2: { hx: -.14, lean: .34, head: .5, hy: .86, fx: .26, fy: 1.2, bx: .2, by: 1.1, twist: 0, eye: .2 },
  stun: { hx: -.04, lean: .1, head: .5, hy: .86, fx: .3, fy: 1.0, fz: -.2, bx: .1, by: .9, bz: .3, twist: 0, eye: .3, ru: -.4 },
  /* afterwards: the cuff settles, the ball swings back, the ruff is put right */
  L1f: { twist: .8, fx: .9, fy: 1.24, lean: .2, hx: .1, eye: .9, bx: -.1, by: 1.1 }, L1g: { twist: .4, fx: .5, fy: 1.36, lean: .1, eye: .8 }, L2f: { twist: -.9, bx: .84, by: 1.3, lean: .12, hx: .08, eye: .6, fx: 0, fy: 1.36 }, L2g: { twist: -.2, bx: .5, by: 1.14, eye: .8 }, L3f: { ffx: .7, ffy: .2, fbx: .1, lean: -.16, head: .3, fx: .2, fy: 1.2, fz: -.34, bx: .1, by: 1.1, bz: .36, twist: 0 }, L3g: { ffx: .3, fbx: -.1, head: .2 }, L4f: { lean: .5, hy: .84, hx: .16, fx: .74, fy: 1.0, bx: .7, by: .94, twist: 0, eye: .6 }, L4g: { lean: .1, fx: .4, fy: 1.3, bx: .36, by: 1.1, eye: .8 },
  Uf: { hy: 1.12, lean: .04, hx: .2, head: -.3, ru: 1.2, fx: .1, fy: 1.3, fz: -.4, bx: 0, by: 1.16, bz: .44, twist: 0 }, Ug: { hy: 1.02, ru: .4, head: .2, fx: .16, fy: 1.66, fz: .02, bx: .2, by: 1.12, eye: .6 }, Mf: { hy: .9, hx: .24, lean: .4, head: -.1, twist: .9, fx: .98, fy: 1.3, cd: 1, bx: -.4, by: 1.16, bz: .3, eye: .8, fbx: -.5 }, Mg: { hy: .98, lean: .06, twist: .4, fx: .5, fy: 1.6, cd: 1, bx: .1, by: 1.14, head: .24, eye: .5 },
  Ef: { hy: .94, lean: .3, hx: .2, bx: .5, by: 1.24, bz: -.1, ca: -.9, ch: .8, cn: .46, twist: -1, fx: -.1, fy: 1.2, eye: .5 }, Eg: { hy: .94, lean: .1, bx: .36, by: 1.0, eye: .8 }, Hf: { hy: .7, lean: .74, hx: .34, head: .1, twist: -.3, bx: .56, by: .8, bz: .1, ca: -1.3, ch: 1, cn: .5, fx: .5, fy: .84, fz: -.1, eye: .3, sq: .9, fbx: -.5 }, Hg: { hy: .96, lean: -.04, hx: .1, head: .3, bx: .3, by: 1.04, fx: .2, fy: 1.66, fz: .04, eye: .4 },
  /* he has won, and they were not frightened. He rises, arms up, waits for a scream; a pause; puts the ruff right; a small bow all the same */
  win1: { hy: 1.24, lean: .1, head: .0, fx: .3, fy: 2.3, fz: -.5, bx: .2, by: 2.24, bz: .56, twist: 0, eye: 1.5, sq: 1.12, ru: 1.4 }, win2: { hy: 1.18, lean: .0, head: -.1, yaw: .5, fx: .3, fy: 2.1, fz: -.5, bx: .2, by: 2.0, bz: .56, twist: 0, eye: .9, ru: .8 }, win3: { hy: .96, lean: -.04, head: .3, yaw: .3, fx: .16, fy: 1.66, fz: .04, bx: .22, by: 1.12, twist: 0, eye: .4 }, win4: { hy: .9, lean: .6, head: .3, yaw: .5, fx: .3, fy: 1.24, fz: .0, bx: -.3, by: 1.2, bz: .34, twist: .3, eye: .2, ffx: .2, fbx: -.4 },
  win: { hy: 1.0, lean: -.02, head: .12, yaw: .5, fx: .3, fy: 1.72, fz: -.1, cd: 1, bx: .24, by: 1.12, bz: .24, twist: .1, eye: .8 },
  /* By The Back Stairs: one hand on a rail that is not there, down, and up the other flight */
  sldip: { hy: .96, lean: -.04, head: .2, fx: .44, fy: 1.24, fz: -.3, bx: .1, by: 1.14, twist: 0, eye: .6 }, slstair: { hy: .94, lean: .12, head: .3, fx: .4, fy: 1.2, fz: -.34, cd: 0, bx: .1, by: 1.2, bz: .24, twist: 0, eye: .4 }, slrise: { hy: 1.02, lean: -.1, head: -.1, fx: .36, fy: 1.6, fz: -.3, bx: .2, by: 1.16, twist: 0, eye: .9 }, slturn: { hy: 1.0, lean: -.06, head: .14, yaw: .6, fx: .5, fy: 1.66, fz: -.1, bx: .2, by: 1.12, twist: .3, eye: .8 }
});
/* whatever the two men in long clothes can be asked to do, he can be asked too */
const TALL = q => { const r = Object.assign({}, q); for (const k of ['fy', 'by']) if (r[k] > .5) r[k] *= 1.05; if (r.hy > .5) r.hy *= 1.06; return r; };
for (const k in POSES.count) if (k in POSES.puppet && !(k in POSES.ghost) && !/~|^(reel|hit)22?$/.test(k)) POSES.ghost[k] = TALL(POSES.puppet[k]);
SHOW.ghost = { me: [[5, 'sldip', 500, .75], [17, 'slstair', 260, .7], [27, 'slrise', 320, .65], [34, 'slturn', 260, .7], [99, 'idle', 200, .7]], foe: [[11, 'Ms', 700, .8], [99, 'slhuh', 260, .6]] };

const NECK = .17, UP = .25, BALLR = .14;
/* What the jointed body and the clay one share: the ball is a weapon, the ruff is a weapon, the hem is a weapon */
export const Spook = B => class extends B {
  update(dt, key, k, z, over) { this.beatT = key === 'cw' ? (this.beatT || 0) + dt : 0; if (key === 'cw') { key = this.beatT < .16 ? 'cw' : this.beatT < .44 ? 'ce' : 'ct'; z = .6; }
    this.want = key; super.update(dt, key, k, z, over); }
  crown(q) { const C = this.chest(q), a = q.lean + q.head; return [C[0] + Math.sin(q.lean * 1.15) * NECK + Math.sin(a) * UP, C[1] + Math.cos(q.lean * 1.15) * NECK + Math.cos(a) * UP]; }
  iron(q) { const C = this.chest(q); return [C[0] + q.bx + Math.cos(q.ca) * q.cn, q.by + Math.sin(q.ca) * q.cn]; }
  swung(k) { return /^(E|H|sweep|spin|s1)s$/.test(k); }
  weapon(q, key) {
    if (this.swung(key)) { const e = this.iron(q); return ['b', e[0], e[1], BALLR, this.chest(q)]; }
    if (key === 'Us') { const m = this.crown(q); return ['head', m[0] + .2, m[1] - .12, .12, this.chest(q)]; }
    if (key === 'L3s') return ['foot', q.ffx + .06, q.ffy, .1, [q.hx, q.hy]];
    if (key === 'Ms' || key === 'thrusts') { const C = this.chest(q); return ['f', C[0] + q.fx + .1, q.fy + .04, .08, C]; }
    return super.weapon(Object.assign({}, q, { ffy: 0 }), key); }
  aim(foe, q, key) { return /^s[123]/.test(key) && key !== 's1s' ? null : super.aim(foe, q, key); }
  tips(p, C) { const k = this.held; if (this.swung(k || '')) { const e = this.iron(p); return [['bx', e[0] + .1, [e[1], e[1] - .08], .2]]; }
    if (k === 'Us') { const m = this.crown(p); return [['hx', m[0] + .3, [m[1], m[1] - .16], .2]]; } if (k === 'L3s') return [['ffx', p.ffx + .08, p.ffy, p.hx + .1]];
    if (k === 'Ms' || k === 'thrusts') return [['fx', C[0] + p.fx + .12, [p.fy, p.fy + .1], C[0] + .2]]; return super.tips(p, C); }
  /* the ball hangs from his hand and comes after it; when he means it, it goes where the pose says. Returns the angle now */
  chain(p, hx, hy, dt) { const d = Math.min(dt, .04), s = this.sg || (this.sg = { a: -1.57, v: 0, x: hx, y: hy, u: 0 }); const vx = (hx - s.x) / Math.max(d, .004); s.x = hx; const acc = cl((vx - s.u) * .9, -60, 60); s.u = vx;
    s.v += (-(s.a + 1.57) * 46 - s.v * 3.4 - acc) * d; s.a = cl(s.a + s.v * d, -3.4, .3); const w = cl(p.ch, 0, 1); if (w > .6) { s.a = cl(p.ca, -3.4, .3); s.v *= .9; } return s.a + (p.ca - s.a) * w; }
  /* how much of him is there: 1 solid, 0 thin. Quick to harden, slower to go */
  here(dt) { const m = this.f.mem || {}, to = this.f.plain ? 1 : m.solid ? 1 : 0; if (this.so === undefined) this.so = to; this.so += (to - this.so) * (1 - Math.exp(-dt * (to ? 34 : 9))); return this.so; }
};

export const SHEET = 0xb4b9bd, FOLD = 0x8d9599, GREEN = 0x9fe0a4, IRON = 0x3a3e46, BRASS = 0xd8a63a, LACE = 0xf1eee2;
class Ghost extends Spook(Doll) {
  constructor(s, f) {
    super(s, f, { size: 1, coat: SHEET, sleeve: FOLD, hand: GREEN, handR: .085, skirt: [.34, .25], hem: .1, rad: [[.2, .2], [.19, .23], [.09, .09]], armR: [.08, .11], armL: .46, b: { spine: .56, neck: NECK, shoulder: .22 }, up: UP });
    this.gait = GAIT.ghost; this.tall = .5; const sh = this.mat(SHEET), la = this.mat(LACE), h = this.head, dk = this.mat(0x23302c), ir = this.mat(IRON);
    const k = ball(.2, sh, 0, .02, 0); k.scale.set(.92, 1.4, .9); h.add(k); const pk = ball(.1, sh, -.1, .28, 0); pk.scale.set(1.3, .9, .8); pk.rotation.z = -.5; h.add(pk); const n = ball(.05, sh, .2, -.02, 0, .01); n.scale.set(1.3, 1.5, .7); h.add(n);
    this.lids = [-1, 1].map(q => { const e = ball(.055, dk, .165, .06, q * .08, 0); e.scale.set(.5, 1.4, .9); h.add(e); return e; }); const mo = ball(.05, dk, .165, -.15, 0, 0); mo.scale.set(.5, .6, 1.2); h.add(mo);
    const mono = solid(new THREE.TorusGeometry(.085, .016, 6, 18), this.mat(BRASS), .006); mono.position.set(.215, .06, .085); mono.rotation.y = 1.57; h.add(mono);
    this.ruff = new THREE.Group(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, b = ball(.075, la, Math.cos(a) * .2, (i % 2) * .03, Math.sin(a) * .2, .012); b.scale.set(1, .6, 1); this.ruff.add(b); } this.body.add(this.ruff);
    this.iron0 = new THREE.Group(); const bl = ball(BALLR, ir); this.iron0.add(bl); this.body.add(this.iron0); this.links = [0, 1, 2, 3].map(() => { const t = solid(new THREE.TorusGeometry(.045, .014, 5, 10), ir, .006); this.body.add(t); return t; });
    this.can = new THREE.Group(); const st = solid(new THREE.CylinderGeometry(.035, .045, .22, 8), la, .01), fl = new THREE.Mesh(new THREE.ConeGeometry(.045, .15, 7), new THREE.MeshBasicMaterial({ color: 0xa6ffb0 })); st.position.y = .1; fl.position.y = .29; this.can.add(st, fl); this.fl = fl; this.body.add(this.can);
    this.hem = null; this.rags = [...Array(9)].map((_, i) => { const t = solid(new THREE.ConeGeometry(.08, .2, 5), sh, .012); t.rotation.x = Math.PI; this.body.add(t); return t; });
  }
  extras(p, b, dt) { const on = this.here(dt), d = Math.min(dt, .04), off = (1 - on) * (.17 + Math.sin(this.t * 2.4) * .03);
    /* the hem: it wants to be under him, it gets there late, and on the floor it spreads */
    const flick = /^L3[sf]$/.test(this.held || ''), tx = flick ? b.FF.x - .04 : (b.FF.x + b.FB.x) / 2 - p.lean * .2, ty = .08 + off + Math.max(0, (flick ? b.FF.y : (b.FF.y + b.FB.y) / 2) - .06), q = this.hem || (this.hem = { x: tx, y: ty, v: 0, w: 0 });
    const snap = flick ? 900 : 90; if (flick) { q.x += (tx - q.x) * .7; q.y += (ty - q.y) * .7; q.v = q.w = 0; } q.v += ((tx - q.x) * snap - q.v * Math.sqrt(snap) * 1.1) * d; q.w += ((ty - q.y) * snap * 1.6 - q.w * Math.sqrt(snap) * 1.3) * d; q.x += q.v * d; q.y += q.w * d;
    const hem = V(q.x, Math.max(.05, q.y), 0), kn = V((hem.x + b.H.x) / 2 + (b.H.x - hem.x) * .12, (hem.y + b.H.y) / 2, 0), w = .3 + on * .07; this.torso.set([hem, kn, b.H, b.C, b.N], [[w, w * .9], [.25, .25], [.2, .2], [.19, .23], [.09, .09]]);
    this.rags.forEach((t, i) => { const a = i / 9 * 6.283 + .3; t.position.set(hem.x + Math.cos(a) * w * .85, hem.y - .03, Math.sin(a) * w * .8); });
    this.ruff.position.set(b.N.x, b.N.y - .01, 0); const r = 1 + cl(p.ru, -.6, 1.6) * .16; this.ruff.scale.set(r, 1 + p.ru * .5, r); this.ruff.rotation.z = -p.lean - p.head * .4;
    const a = this.chain(p, b.HB.x, b.HB.y, dt), L = p.cn; this.iron0.position.set(b.HB.x + Math.cos(a) * L, Math.max(BALLR, b.HB.y + Math.sin(a) * L), b.HB.z); this.links.forEach((t, i) => { const u = (i + .6) / 4.6; t.position.lerpVectors(b.HB, this.iron0.position, u); t.rotation.set(i % 2 ? 1.57 : 0, 0, a); });
    this.can.visible = p.cd > .1; this.can.position.copy(b.HF); this.can.scale.setScalar(cl(p.cd, .01, 1.1)); this.can.rotation.z = -p.lean * .5 - (this.held === 'Ms' ? .9 : 0); this.fl.scale.y = 1 + Math.sin(this.t * 21) * .18;
    this.lids.forEach(e => e.scale.y = Math.max(.1, 1.4 * cl(this.lid * p.eye, 0, 1.4)));
    this.veil(on); }
  veil(on) { if (!this.skins) { this.skins = []; this.body.traverse(o => { if (o.isMesh && o.material && !this.skins.includes(o.material)) this.skins.push(o.material); }); } for (const m of this.skins) { const thin = on < .97; if (m.transparent !== thin && m.userData.v0 === undefined) m.userData.v0 = 1; m.transparent = thin; m.opacity = .42 + .58 * on; } }
}
Object.assign(RIGS, { ghost: Ghost });
Object.assign(HAT, { ghost: [-.02, .36, 0, .95] });
const beat = T => t => { let a = T[0]; for (const q of T) if (t >= q[0]) a = q; return a; };
const WON = beat([[0, 'win3', 140, .75], [20, 'win1', 260, .5], [64, 'win2', 120, .7], [100, 'win3', 200, .65], [136, 'win4', 150, .7], [166, 'win', 120, .65]]), ACT = beat([[0, 's3w', 150, .75], [26, 's3i', 200, .7], [44, 's3s', 300, .7], [84, 's3h', 90, .6], [108, 's3p', 800, .5], [126, 's3h', 200, .6], [146, 's3p', 800, .5], [166, 's3k', 200, .65], [190, 'win3', 180, .7]]);
BEATS.ghost = { win: t => { const a = WON(t); return { key: a[1], k: a[2], z: a[3], own: 1 }; }, s3: t => { const a = ACT(t); return { key: a[1], k: a[2], z: a[3] }; },
  s1: (t, m) => { const q = t - m.su; return q < -4 ? { key: 's1w', k: 190, z: .6 } : q < 6 ? { key: 's1s', k: 800, z: .7 } : q < 15 ? { key: 's1f', k: 420, z: .7 } : q < 26 ? { key: 's1s', k: 820, z: .7 } : q < 36 ? { key: 's1f', k: 300, z: .7 } : null; },
  s2: (t, m) => { const q = t - m.su; return q < -5 ? { key: 's2w', k: 190, z: .7 } : q < 10 ? { key: 's2s', k: 420, z: .7 } : q < 24 ? { key: 's2b', k: 240, z: .65 } : q < 36 ? { key: 's2p', k: 500, z: .6 } : null; } };
for (const k of Object.keys(POSES.count)) if (/^f[a-z]/.test(k) && !POSES.ghost[k] && ['puppet', 'gorgon', 'rider', 'squatch'].every(r => POSES[r][k])) POSES.ghost[k] = TALL(POSES.count[k]);
