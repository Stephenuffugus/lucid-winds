/* The Pied Piper: tall, thin and all elbows, and every line of him says that he is waiting. Hips forward, shoulders back, chin down over his nose: a question mark with a pipe.
   One number is his: p.pi is the way the far end of the pipe points from his near hand (0 straight down, 1.57 at them, 3.14 straight up). p.pl 1 is the pipe at his mouth, p.pk 1 is the pipe through his belt at the back,
   p.ht is the hat in his far hand and off his head, p.ha the way its point goes, p.bl the bill open in his far hand, p.qu the feather in his near one.
   Piperish is everything he carries, plain body or clay: the pipe, the hat, the bill, and the rats. */
import * as THREE from './vendor/three.module.min.js';
import { RIGS, HAT, GAIT, ball, eyes, solid, toon, vec as V, cl } from './rigs.js';
import { Doll } from './rigs2.js';
import './rigs3.js';
import { BASE_POSE, POSES, up, BEATS } from './poses.js';
import './poses2.js';
import { SHOW } from './poses3.js';
import './finishshow.js';

GAIT.piper = { near: .19, late: .46, high: .15, lift: .5, top: .24, len: .14, slow: .1, lead: .07, toe: .85, land: .26, sink: .02, trip: .05, run: 1 };   // on his toes, knees first, like a wading bird that has been insulted
export const LONG = .84, SHORT = .34, HATL = .36;
const stance = { hx: .03, hy: 1.02, lean: -.2, twist: .3, head: .24, yaw: 0, pi: .78, fx: .52, fy: 1.36, fz: -.04, bx: .3, by: 1.12, bz: .2, ffx: .32, ffy: .06, fbx: -.18, fby: .06, y: 0, rot: 0, sq: 1, eye: 1, wrist: .5, jaw: 0, brow: .25, ht: 0, ha: 0, bl: 0, qu: 0, pk: 0, pl: 0 };
BASE_POSE.piper = stance;
/* both hands on it: the far one s along the pipe from the near one */
const two = (q, s = .3) => Object.assign({ fx: q.bx + Math.sin(q.pi) * s, fy: q.by - Math.cos(q.pi) * s, fz: .02 }, q);
const play = q => Object.assign({ pl: 1, pi: 1.2, bx: .5, by: 1.66, bz: .1, fx: .72, fy: 1.56, fz: -.06, twist: .1 }, q), away = q => Object.assign({ pk: 1 }, q), hatted = q => Object.assign({ ht: 1 }, q);
POSES.piper = {
  idle: {},
  /* three of them behind him, and for once somebody is listening */
  proud: { hy: 1.05, hx: .05, lean: -.26, head: .2, pi: .5, bx: .34, by: 1.2, fx: .36, fy: 1.66, fz: -.16, brow: .7, jaw: .1, ffx: .3, fbx: -.16 },
  sour: { hy: .92, hx: -.1, lean: .16, head: .5, yaw: .3, pi: .2, bx: .16, by: 1.02, bz: .24, fx: .2, fy: 1.84, fz: -.2, eye: .1, brow: -.8, jaw: .5, ffx: .24, fbx: -.3, sq: .97 },
  dash: { lean: .5, hx: .1, hy: .94, head: -.34, pi: -.6, bx: -.3, by: 1.16, bz: .2, fx: .5, fy: 1.5, ffx: .54, ffy: .24, fbx: -.5, twist: .5, brow: .5 }, back: { lean: -.34, hx: -.12, hy: 1.08, pi: .95, fx: .2, fy: 1.84, fz: -.2, bx: .26, by: 1.3, bz: .2, ffx: .5, ffy: .36, fbx: -.1, fby: .14, y: .1, head: .2, eye: 1.3, brow: .8 },
  /* the pipe upright in front of his nose, a hand at either end of the holes */
  block: { pi: 3.0, hx: -.12, hy: .9, lean: .04, head: .26, bx: .42, by: 1.16, bz: .06, fx: .4, fy: 1.66, fz: .0, twist: 0, eye: .6, ffx: .3, fbx: -.36, brow: -.3 }, blocked: { pi: 3.25, hx: -.3, hy: .84, lean: -.1, head: .4, bx: .3, by: 1.12, bz: .06, fx: .26, fy: 1.6, fz: .0, twist: 0, eye: .15, ffx: .34, fbx: -.5, sq: .95, brow: -.5 },

  /* L1, a rap on the knuckles with his cane */
  L1w: { pi: 2.9, twist: .7, lean: -.16, hx: -.06, bx: -.02, by: 1.56, bz: .3, fx: .4, fy: 1.2, head: .2, brow: .7 }, L1s: { pi: 1.52, twist: -.8, lean: .26, hx: .2, hy: .98, bx: .64, by: 1.42, bz: -.02, fx: -.2, fy: 1.3, head: -.14, ffx: .5, fbx: -.3 },
  L1f: { pi: .8, twist: -1.1, lean: .24, hx: .1, bx: .4, by: 1.3, bz: -.1, fx: -.26, fy: 1.34, head: -.1, ffx: .48, fbx: -.28 }, L1g: { pi: 1.2, twist: 0, bx: .3, by: 1.3, fx: .3, fy: 1.36, lean: -.06, head: .16 },
  /* L2, one button of their coat, exactly */
  L2w: { pi: 1.62, twist: .8, lean: -.2, hx: -.1, hy: .98, bx: -.34, by: 1.3, bz: .26, fx: .5, fy: 1.66, fz: -.1, head: .2, eye: .7, brow: .2 }, L2s: { pi: 1.6, twist: -.9, lean: .28, hx: .18, hy: .94, bx: .62, by: 1.34, bz: -.04, fx: -.44, fy: 1.74, fz: -.2, head: -.14, ffx: .58, fbx: -.34, eye: .8 },
  L2f: { pi: 2.0, twist: -.7, lean: .16, hx: .12, hy: .97, bx: .44, by: 1.42, bz: 0, fx: -.3, fy: 1.66, fz: -.2, head: 0, ffx: .5, fbx: -.3, brow: .7 }, L2g: { pi: 1.4, twist: .1, bx: .3, by: 1.24, lean: -.06, fx: .3, fy: 1.4, head: .16 },
  /* L3, eleven inches of shoe and most of it is curl */
  L3w: { pi: -.3, hy: .98, lean: -.2, hx: -.12, bx: -.2, by: 1.2, bz: .3, fx: .3, fy: 1.5, fz: -.2, ffx: .0, ffy: .42, fbx: -.16, head: .24, eye: 1.1, brow: .6, twist: .3 }, L3s: { pi: -.9, hy: .92, lean: -.56, hx: .1, bx: -.36, by: 1.24, bz: .3, fx: -.04, fy: 1.7, fz: -.3, ffx: 1.2, ffy: .96, fbx: -.18, twist: -.3, head: .44, eye: .9, brow: .5, sq: 1.02 },
  L3f: { pi: -.5, hy: .96, lean: -.34, hx: .06, bx: -.2, by: 1.24, bz: .3, fx: .1, fy: 1.6, fz: -.24, ffx: .84, ffy: .6, fbx: -.18, head: .36, twist: -.2 }, L3g: { pi: .4, hy: 1.0, lean: -.18, bx: .1, by: 1.16, fx: .4, fy: 1.4, ffx: .42, ffy: .12, head: .24 },
  /* L4, the hat. He takes it off first. He is not a savage */
  L4w: hatted({ ha: 2.3, pi: -.2, twist: -.9, lean: -.16, hx: -.08, fx: -.14, fy: 1.86, fz: -.3, bx: .04, by: 1.1, bz: .3, head: .16, yaw: .2, eye: 1.2, brow: .9 }), L4s: hatted({ ha: -.1, pi: -.5, twist: 1.2, lean: .3, hx: .16, hy: .95, fx: .86, fy: 1.56, fz: .1, bx: -.24, by: 1.1, bz: .3, head: -.14, ffx: .56, fbx: -.34, brow: -.5, sq: 1.02 }),
  L4f: hatted({ ha: -1.1, pi: -.4, twist: 1.5, lean: .28, hx: .14, hy: .96, fx: .56, fy: 1.24, fz: .24, bx: -.2, by: 1.14, bz: .3, head: -.08, ffx: .54, fbx: -.32 }), L4g: hatted({ ha: 1.5, twist: .5, lean: -.14, fx: .2, fy: 1.9, fz: -.06, bx: .2, by: 1.12, head: .24, brow: .7 }),

  /* U, the crook of the pipe under the chin and up */
  Uw: { pi: .3, hy: .76, lean: .34, hx: -.04, twist: .9, head: -.1, bx: -.2, by: .84, bz: .24, fx: .4, fy: 1.3, ffx: .38, fbx: -.34, eye: 1.2, brow: -.2, sq: .97 }, Us: { pi: 1.78, hy: 1.06, lean: .14, hx: .24, twist: -.9, head: -.1, bx: .7, by: 1.24, bz: -.02, fx: -.3, fy: 1.2, ffx: .38, ffy: .08, fbx: -.2, y: .03, sq: 1.05, brow: .8 },
  Uf: { pi: 2.9, hy: 1.12, lean: -.24, hx: .08, twist: -.6, bx: .36, by: 2.0, bz: .06, fx: -.24, fy: 1.14, ffx: .34, fbx: -.18, head: .0, y: .03 }, Ug: { pi: 1.9, hy: 1.03, lean: -.2, bx: .34, by: 1.5, fx: .24, fy: 1.24, head: .2, twist: .1 },
  /* M, a proper lunge, one hand up behind him, the way it is taught */
  Mw: { pi: 1.6, hy: .84, lean: -.24, hx: -.28, twist: 1.3, bx: -.46, by: 1.46, bz: .26, fx: .62, fy: 1.5, fz: .0, ffx: .2, ffy: .1, fbx: -.56, head: .24, eye: .6, brow: -.4, sq: .97 }, Ms: { pi: 1.56, hy: .78, lean: .44, hx: .34, twist: -1.2, bx: .66, by: 1.36, bz: -.06, fx: -.72, fy: 1.86, fz: -.16, ffx: .84, fbx: -.7, head: -.34, eye: .8, brow: -.3, sq: 1.03 },
  Mf: { pi: 1.3, hy: .8, lean: .36, hx: .28, twist: -1.1, bx: .5, by: 1.3, fx: -.64, fy: 1.7, fz: -.16, ffx: .8, fbx: -.66, head: -.24, brow: .2 }, Mg: { pi: 2.8, hy: .98, lean: -.16, twist: .1, bx: .3, by: 1.4, fx: -.1, fy: 1.2, fz: -.1, ffx: .44, fbx: -.34, head: .2, brow: .7 },
  /* E, both hands, over the top, as if he were putting out a small fire */
  Ew: two({ pi: 3.7, hy: 1.08, lean: -.24, hx: -.12, bx: .0, by: 2.02, bz: .14, twist: .1, head: .2, ffx: .32, fbx: -.34, eye: 1.3, brow: .8, sq: 1.04 }, -.24), Es: two({ pi: 1.5, hy: .84, lean: .5, hx: .22, bx: .5, by: 1.4, bz: .04, twist: -.3, head: -.34, ffx: .6, fbx: -.48, brow: -.6, sq: .98 }, -.24),
  Ef: two({ pi: .86, hy: .76, lean: .68, hx: .22, bx: .46, by: 1.0, bz: .04, twist: -.3, head: -.44, ffx: .6, fbx: -.48, eye: .6, sq: .95 }, -.24), Eg: { pi: 1.0, hy: .97, lean: -.02, bx: .34, by: 1.16, fx: .3, fy: 1.3, head: .2 },
  /* H, the whole pipe, from behind his own back */
  charge: two({ pi: 4.2, hy: .88, lean: -.3, hx: -.18, bx: -.4, by: 1.72, bz: .34, twist: 1.6, head: .2, yaw: -.1, ffx: .42, ffy: .16, fbx: -.5, eye: .7, brow: -.5, sq: .97 }, -.24), Hs: two({ pi: 1.62, hy: .86, lean: .36, hx: .26, bx: .46, by: 1.5, bz: -.12, twist: -1.3, head: -.24, ffx: .66, fbx: -.56, eye: 1.1, brow: -.7, jaw: .4, sq: 1.04 }, -.24),
  Hf: two({ pi: .9, hy: .84, lean: .44, hx: .26, bx: .1, by: 1.3, bz: -.36, twist: -1.9, head: -.3, yaw: .3, ffx: .66, fbx: -.54, eye: .6, sq: .98 }, -.24), Hg: { pi: .1, hy: .96, lean: .08, hx: .04, bx: .44, by: .94, bz: .1, fx: .16, fy: 1.2, head: .1, ffx: .44, fbx: -.34, jaw: .3 },
  /* and the same with three behind him: he plays them in, and that is the warning */
  march: play({ hy: .98, hx: -.06, lean: -.34, head: .1, pi: 1.3, by: 1.76, fy: 1.7, ffx: .3, ffy: .4, fbx: -.24, brow: -.3, eye: .8 }),
  shovew: { pi: 3.0, lean: -.1, hy: .9, hx: -.12, bx: .1, by: 1.2, fx: .16, fy: 1.5, twist: 0, head: .2, ffx: .3, fbx: -.36 }, shoves: { pi: 3.05, lean: .36, hx: .24, hy: .92, bx: .84, by: 1.16, bz: .0, fx: .86, fy: 1.52, fz: 0, twist: 0, head: -.2, ffx: .56, fbx: -.5, sq: 1.03 },
  sweepw: { pi: -.5, hy: .74, lean: .3, twist: 1.2, bx: -.2, by: .8, bz: .26, fx: .5, fy: 1.2, head: -.1, ffx: .3, fbx: -.42 }, sweeps: { pi: 1.16, hy: .68, lean: .5, hx: .14, twist: -1, bx: .46, by: .58, bz: -.02, fx: -.3, fy: 1.2, head: -.3, ffx: .5, fbx: -.5 },
  spinw: { pi: 1.9, hy: .9, twist: 1.7, lean: .0, bx: -.34, by: 1.34, bz: .3, fx: .3, fy: 1.5 }, spins: { pi: 1.56, hy: .96, twist: -1.5, lean: .26, hx: .2, bx: .54, by: 1.44, fx: -.4, fy: 1.6, head: -.16, ffx: .5, fbx: -.48 },
  thrustw: two({ pi: 1.5, lean: -.1, hy: .9, hx: -.16, bx: -.36, by: 1.24, bz: .2, twist: .9, head: .2 }), thrusts: two({ pi: 1.54, lean: .4, hx: .26, hy: .88, bx: .5, by: 1.36, twist: -.8, head: -.26, ffx: .6, fbx: -.54 }, -.24),
  lurew: { pi: .1, bx: .06, by: .96, bz: .3, hy: 1.04, lean: -.24, head: .2, fx: .74, fy: 1.36, twist: .3, brow: 1, jaw: .2, eye: 1.1 },

  /* Pay The Piper: round the ankle, a pull, and the other hand is already out */
  hookw: { pi: .9, hy: .72, lean: .36, hx: .02, twist: .6, bx: .02, by: .74, bz: .2, fx: .36, fy: 1.3, head: -.1, ffx: .36, fbx: -.4, eye: .9, brow: .3 }, hooks: { pi: 1.24, hy: .68, lean: .52, hx: .18, twist: -.8, bx: .44, by: .5, bz: -.02, fx: -.3, fy: 1.24, head: -.3, ffx: .54, fbx: -.5, brow: -.4 },
  hookf: { pi: .5, hy: .9, lean: -.34, hx: -.24, twist: .9, bx: -.3, by: 1.0, bz: .3, fx: .3, fy: 1.24, head: .24, ffx: .34, fbx: -.5, brow: .4, jaw: .3, sq: 1.02 }, hookg: { pi: .1, hy: 1.03, lean: -.1, bx: -.06, by: .96, bz: .3, fx: .8, fy: 1.28, fz: .04, twist: .7, head: .2, brow: .9, eye: .8 },

  /* Hat Trick: into the hat, a good look for a coin, and then the hat */
  cw: hatted({ ha: 3.3, pi: -.2, hx: -.12, hy: .96, lean: -.2, head: .1, fx: .66, fy: 1.5, fz: .06, bx: -.1, by: 1.1, bz: .3, twist: .5, ffx: .34, fbx: -.36, eye: 1.3, brow: 1 }), ct: hatted({ ha: -1.3, pi: -.2, hx: -.06, hy: 1.0, lean: .06, head: .62, fx: .42, fy: 1.5, fz: .1, bx: -.06, by: 1.1, bz: .3, twist: .2, eye: 1.1, brow: 1.1 }), cs: hatted({ ha: -.1, pi: -.6, hx: .2, hy: .94, lean: .36, twist: 1.3, fx: .9, fy: 1.58, fz: .1, bx: -.34, by: 1.16, bz: .3, head: -.2, ffx: .58, fbx: -.4, brow: -.7, jaw: .5, sq: 1.03 }),

  /* The Wrong Note. One enormous breath, and it all goes into the wrong hole */
  s1w: { pi: 1.5, hy: 1.06, hx: -.1, lean: -.44, head: -.04, bx: .5, by: 1.5, bz: .12, fx: .74, fy: 1.46, fz: -.06, twist: .1, eye: .2, brow: .9, jaw: .9, ffx: .34, fbx: -.34, sq: 1.05 }, s1s: play({ hy: .92, hx: .06, lean: .1, head: -.02, pi: 1.5, bx: .46, by: 1.74, fx: .74, fy: 1.7, ffx: .46, fbx: -.44, eye: 0, brow: -1, sq: .97 }),
  s1f: { pi: 2.6, hy: 1.0, lean: -.1, head: .14, bx: .44, by: 1.5, bz: .1, fx: .3, fy: 1.3, twist: .1, eye: 1.3, brow: 1, jaw: .2 }, s1g: { pi: .9, hy: 1.0, lean: -.16, head: .24, bx: .36, by: 1.24, fx: .4, fy: 1.5 },
  /* The Bill. He has been waiting to do this */
  s2w: away({ hy: 1.0, lean: -.1, hx: 0, head: .4, twist: .5, fx: .3, fy: 1.5, fz: .1, bx: .2, by: 1.16, bz: .16, eye: .8, brow: .2 }), s2s: away({ hy: 1.08, lean: -.26, hx: .02, head: .0, twist: 0, fx: .5, fy: 2.16, fz: -.3, bx: .5, by: 2.12, bz: .32, eye: .9, brow: -.4, jaw: .5, sq: 1.04, ffx: .34, fbx: -.26 }),
  s2b: away({ hy: 1.0, lean: -.02, head: .16, twist: .5, fx: .46, fy: 2.02, fz: -.3, bx: .8, by: 1.5, bz: .1, eye: .6, brow: -.6, jaw: .7, ffx: .36, fbx: -.28 }), s2f: away({ hy: 1.02, lean: -.2, head: .2, fx: .44, fy: 1.5, fz: -.2, bx: .24, by: 1.3, bz: .3, brow: .5 }), s2g: { pi: .6, hy: 1.0, lean: -.16, head: .24 },
  /* Once Round The Town */
  s3w: play({ hy: 1.06, lean: -.3, hx: .04, head: .0, by: 1.8, fy: 1.74, pi: 1.4, ffx: .24, ffy: .1, brow: .6, eye: .5 }), s3i: play({ hy: 1.06, lean: -.1, hx: .04, head: .14, ffx: .3, ffy: .46, fbx: -.14, brow: .9, eye: .4 }), s3s: play({ hy: 1.04, lean: -.2, hx: .02, head: .1, ffx: .26, ffy: .06, fbx: .06, fby: .46, brow: .9, eye: .4 }),
  s3b: hatted({ ha: -.9, pi: -.9, hy: .9, lean: .9, hx: -.14, head: .3, fx: .5, fy: .96, fz: .0, bx: -.44, by: 1.1, bz: .3, ffx: .44, fbx: -.24, twist: .1, eye: .1, brow: .9 }), s3h: { pi: .02, bx: -.04, by: .94, bz: .3, hy: 1.05, lean: -.14, head: .16, fx: .8, fy: 1.34, fz: .04, twist: .5, eye: 1, brow: .9 }, s3o: { pi: .02, bx: -.04, by: .94, bz: .3, hy: 1.0, lean: .04, head: .5, fx: .52, fy: 1.46, fz: .04, twist: .4, eye: 1.3, brow: -.6, jaw: .4 },

  snap: { lean: .0, head: -.66, yaw: .4, hx: -.08, hy: .96, eye: .1, jaw: .8, twist: .2, pi: 1.1, fx: .5, fy: 1.5, bx: .2, by: 1.24, brow: -.6 }, reel: { lean: -.4, head: .36, yaw: .5, hx: -.2, hy: .9, twist: -.6, pi: 1.9, fx: .84, fy: 1.84, bx: .4, by: 1.5, bz: .4, eye: .15, jaw: .8, ffx: .5, ffy: .34, fbx: -.48, brow: -.4 }, reel2: { lean: -.3, head: -.3, yaw: -.5, hx: -.22, hy: .9, twist: .7, pi: -.3, fx: .5, fy: 1.3, bx: .6, by: 1.76, bz: .3, eye: .2, jaw: .7, ffx: .42, fbx: -.5 },
  hit: { lean: -.54, head: -.26, hx: -.12, hy: .96, pi: 2.2, fx: .8, fy: 1.86, bx: .5, by: 1.66, bz: .3, eye: .1, jaw: .9, ffx: .5, ffy: .4, fbx: -.48, brow: -.6 }, hit2: { lean: .7, head: .4, hx: -.28, hy: .86, twist: -.5, pi: .3, fx: .6, fy: .9, bx: .5, by: .94, ffx: .24, fbx: -.5, eye: .1, jaw: .7 },
  fell: { lean: .64, head: .36, hx: -.5, hy: .94, y: .2, pi: 1.9, fx: .96, fy: 1.5, bx: .86, by: 1.36, bz: .1, ffx: .56, ffy: .48, fbx: .24, fby: .3, twist: .2, eye: .1, jaw: .9, sq: .97 }, air: { rot: 1.0, lean: .5, hy: .8, pi: 2.4, fx: .7, fy: 1.66, bx: .5, by: 1.76, ffx: .7, ffy: .76, fbx: .4, fby: .5, head: .2, eye: .15, jaw: .8 }, splat: { rot: .12, lean: -.1, hx: -.2, hy: .96, pi: 3, fx: .46, fy: 2.1, fz: -.4, bx: .3, by: 2.06, bz: .5, head: -.4, sq: .88, ffx: .5, ffy: .3, fbx: -.05, fby: .2, eye: .1 },
  stun: { lean: .3, hy: .86, head: .56, pi: .12, bx: .3, by: .92, bz: .1, fx: .26, fy: .86, fz: -.24, twist: 0, eye: .3, jaw: .6, ffx: .2, fbx: -.3 },
  down: { rot: 1.5, y: .24, hx: 0, hy: 1.0, lean: .04, pi: 2.9, fx: .1, fy: 1.84, fz: -.3, bx: .1, by: 1.3, bz: .36, ffx: .36, ffy: .34, fbx: .06, fby: .06, head: .06, eye: .08, twist: 0, brow: -.5 },
  rise: { rot: .1, y: .03, hx: -.5, hy: .4, lean: .3, head: .1, pi: .2, fx: .3, fy: .7, bx: -.5, by: .5, ffx: .36, fbx: -.1, eye: .8 }, up: { pi: .1, hy: .72, lean: .7, bx: .4, by: .9, bz: .1, fx: .4, fy: .6, head: -.3 },

  /* he bows, and then he adds it to the bill */
  win1: hatted({ ha: -.9, pi: -.9, hy: .92, lean: .84, hx: -.12, head: .3, fx: .5, fy: 1.0, bx: -.44, by: 1.1, bz: .3, ffx: .44, fbx: -.24, eye: .1, brow: .9 }), win2: away({ bl: 1, qu: 1, hy: 1.03, lean: .0, hx: .04, head: .44, fx: .5, fy: 1.5, fz: .0, bx: .42, by: 1.78, bz: .24, twist: .1, eye: .7, brow: .1 }),
  win3: away({ bl: 1, qu: 1, hy: 1.02, lean: .02, hx: .04, head: .5, fx: .5, fy: 1.5, fz: .0, bx: .62, by: 1.6, bz: .2, twist: -.1, eye: .7, brow: .3 }), win4: away({ bl: 1, qu: 1, hy: 1.02, lean: .0, hx: .04, head: .46, fx: .5, fy: 1.5, fz: .0, bx: .46, by: 1.58, bz: .2, twist: .1, eye: .7, brow: .3 }),
  win: away({ bl: 1, hy: 1.06, lean: -.2, hx: .06, head: .12, yaw: -.5, fx: .78, fy: 1.72, fz: -.04, bx: -.02, by: 1.04, bz: .34, twist: .3, eye: .9, brow: -.7, ffx: .3, fbx: -.16 }),

  slskip: play({ hy: 1.08, lean: -.2, hx: .04, head: .1, ffx: .34, ffy: .5, fbx: -.1, fby: .14, y: .1, brow: 1, eye: .5 }), slskip2: play({ hy: 1.08, lean: -.1, hx: .06, head: .16, ffx: .2, ffy: .14, fbx: .1, fby: .52, y: .12, brow: 1, eye: .5 }), slland: { pi: .2, hy: .9, lean: .2, bx: .34, by: 1.06, fx: -.2, fy: 1.5, fz: -.2, head: .0, ffx: .4, fbx: -.34, brow: .7 }, slbeck: { pi: .1, hy: 1.03, lean: -.2, bx: .02, by: .96, bz: .3, fx: .7, fy: 1.4, head: .2, brow: 1, twist: .4 }
};
for (const k in POSES.count) if (k in POSES.puppet && !(k in POSES.piper) && !/~|^(reel|hit)22?$/.test(k)) POSES.piper[k] = Object.assign({}, POSES.puppet[k]);
SHOW.piper = { me: [[8, 'slskip', 620, .75], [15, 'slskip2', 620, .75], [21, 'slskip', 620, .75], [28, 'slland', 600, .7], [46, 'slbeck', 280, .7], [99, 'idle', 200, .7]], foe: [[11, 'Ms', 700, .8], [99, 'slhuh', 260, .6]] };

/* ---- what he carries */
const turned = (P, c, n = 14) => solid(new THREE.LatheGeometry(P.map(p => new THREE.Vector2(p[0], p[1])), n), toon(c), .012);
export const WOOD = 0x9a5a2c, PALE = 0xe2b06a, LIME = 0x9cc62a, VIOLET = 0x6b3fa6, PAPER = 0xf6ead0, INK = 0x5a4636, PLUME = 0xe8432e;
/* the hand is at the middle of it, the mouthpiece up, the bell down */
export const makePipe = () => { const g = new THREE.Group(); g.add(turned([[0, -LONG], [.05, -LONG], [.088, -LONG + .01], [.085, -LONG + .035], [.052, -LONG + .1], [.036, -LONG + .2], [.032, -.1], [.03, .2], [.026, SHORT - .06], [.018, SHORT], [0, SHORT]], WOOD, 14)); for (const y of [-LONG + .2, -.12, .17]) { const r = solid(new THREE.TorusGeometry(y < -.5 ? .038 : .034, .014, 7, 16), toon(PALE), .008); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); } for (let i = 0; i < 6; i++) { const h = ball(.013, toon(0x2f1a12), .029, -.2 - i * .066, 0, 0); h.scale.set(.5, 1.2, 1); g.add(h); } return g; };
/* the hat by itself, for when it is in his hand: opening at the hand, the point away along +y */
export const makeHat = () => { const g = new THREE.Group(); g.add(turned([[.0, .03], [.2, .0], [.3, -.01], [.31, .015], [.2, .05], [.17, .1], [.12, .26], [.07, .42], [.02, .55], [0, .56]], LIME, 16)); const b = solid(new THREE.TorusGeometry(.18, .026, 8, 20), toon(VIOLET), .008); b.rotation.x = Math.PI / 2; b.position.y = .075; g.add(b); g.add(makePlume(.9)); const p = g.children[2]; p.position.set(-.05, .1, .17); p.rotation.set(.25, 0, .5); return g; };
export const makePlume = (k = 1) => { const g = new THREE.Group(), a = ball(.1, toon(PLUME), 0, .2, 0, .01); a.scale.set(.55, 2.1, .16); const s = solid(new THREE.CylinderGeometry(.008, .011, .42, 6), toon(0xfbe6c4), 0); s.position.y = .17; s.position.z = .012; g.add(a, s); g.scale.setScalar(k); return g; };
/* the bill, one page of it: lines, and one total that has been underlined twice */
export const makePage = () => { const g = new THREE.Group(), p = solid(new THREE.BoxGeometry(.34, .5, .014, 3, 6, 1), toon(PAPER), .008), A = p.geometry.attributes.position; for (let i = 0; i < A.count; i++) { const y = A.getY(i); A.setZ(i, A.getZ(i) + .05 * Math.cos(y * 6)); } p.geometry.computeVertexNormals(); g.add(p); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const y = .18 - i * .065, l = solid(new THREE.BoxGeometry(i === 5 ? .24 : .13 + .05 * (i * 7 % 3), i === 5 ? .02 : .013, .006), toon(i === 5 ? 0xc2342c : INK), 0); l.position.set(i === 5 ? 0 : -.04 * s, y, .05 * Math.cos(y * 6) + .012 * s); g.add(l); } return g; };
/* a rat is a potato with opinions: round, clean, and very pleased with itself. Facing +x, standing on its own feet */
const COAT = [0x9b8474, 0xc98f55, 0x7f8494, 0xe7d2b4], PINK = 0xf0a394;
export const makeRat = (n = 0, s = 1) => { const g = new THREE.Group(), q = new THREE.Group(), m = toon(COAT[n % 4]), pk = toon(PINK), dk = toon(0x221a20), b = ball(.13, m, -.02, .13, 0, .012), h = ball(.088, m, .12, .19, 0, .01), nose = ball(.02, pk, .212, .18, 0, 0), belly = ball(.1, toon(0xfbecd6), .015, .115, 0, 0); b.scale.set(1.16, 1, 1); h.scale.set(1.16, 1, .98); belly.scale.set(1.1, .9, .9); q.add(b, h, nose, belly);
  for (const z of [-1, 1]) { const e = ball(.052, m, .085, .275, z * .066, .008), i = ball(.038, pk, .097, .275, z * .066, 0); e.scale.x = .42; i.scale.x = .42; q.add(e, i); const w = ball(.023, toon(0xffffff), .176, .215, z * .042, 0), y = ball(.0135, dk, .194, .213, z * .043, 0), lid = ball(.026, m, .172, .226, z * .042, 0); lid.scale.set(1, .62, 1); q.add(w, y, lid); }
  for (const z of [-1, 1]) { const t = ball(.014, toon(0xffffff), .2, .148, z * .009, 0); t.scale.set(.5, 1, .55); q.add(t); } g.feet = [[.07, 1], [.07, -1], [-.08, 1], [-.08, -1]].map(([x, z]) => { const f = ball(.034, pk, x, .025, z * .075, 0); f.scale.set(1.35, .7, .9); f.hx = x; g.add(f); return f; });
  const tail = solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.13, .1, 0), V(-.24, .07, .02), V(-.32, .12, -.02), V(-.37, .22, .01), V(-.33, .28, 0)]), 14, .015, 6), pk, 0); q.add(tail); g.tail = tail; g.q = q; g.add(q); g.scale.setScalar(s); g.h = h; return g; };

const WV = new THREE.Vector3(), WQ = new THREE.Quaternion(), DOWNY = new THREE.Vector3(0, -1, 0);
export const Piperish = B => class extends B {
  gear() { const K = this.kit = { pipe: makePipe(), hat: makeHat(), page: makePage(), quill: makePlume(.62) }; this.rats = [0, 1, 2].map(i => makeRat(i, 1.3)); this.rats.forEach(r => { const c = r.card = new THREE.Group(), y = toon(0x3c8a3a); c.add(solid(new THREE.CylinderGeometry(.009, .009, .22, 6), toon(WOOD), .004)); const p = solid(new THREE.BoxGeometry(.2, .16, .02), toon(PAPER), .006); p.position.y = .17; c.add(p); for (const z of [-.013, .013]) for (const [x, v, a, l] of [[-.034, .158, .8, .07], [.022, .176, -.62, .12]]) { const k = new THREE.Mesh(new THREE.BoxGeometry(.022, l, .006), y); k.position.set(x, v, z); k.rotation.z = a; c.add(k); } c.position.set(.1, .2, .1); c.visible = false; r.add(c); }); this.lodger = makeRat(3, .8); for (const g of [...Object.values(K), ...this.rats]) { this.body.add(g); g.traverse(o => { if (o.material && !o.material.isMeshBasicMaterial) this.mats.push(o.material); }); } this.extra.push(...this.rats); this.hh = this.bb = this.qq = 0; this.parked = 0; this.pw = 0; this.at = []; this.n = [0, 0, 0]; }
  update(dt, key, k, z, over) { const f = this.f, m = f.mem || {};
    if (!f.plain && !this.mirror) { if (m.wince > 0 && (key === 'idle' || /^[LMUEH]\d?g$/.test(key))) { key = 'sour'; k = 420; z = .7; } else if (key === 'idle' && m.rats >= 3) { key = 'proud'; k = 110; z = .7; } else if (key === 'charge' && m.rats >= 3) { key = 'march'; k = 260; z = .75; } }
    if (key === 'cw') { this.cT = (this.cT || 0) + dt; if (this.cT > .3) { key = 'ct'; k = 240; z = .75; } } else this.cT = 0; this.want = key; super.update(dt, key, k, z, over); }
  end(q, far) { const a = q.pi || 0, L = far ? LONG : -SHORT, C = this.chest(q); return [C[0] + q.bx + Math.sin(a) * L, q.by - Math.cos(a) * L]; }
  brim(q) { const C = this.chest(q); return [C[0] + q.fx + Math.cos(q.ha || 0) * HATL, q.fy + Math.sin(q.ha || 0) * HATL]; }
  weapon(q, key) { const C = this.chest(q); if (/^(L1|L2|U|M|E|H|sweep|spin|thrust|hook)s$/.test(key)) { const e = this.end(q, 1); return ['b', e[0], e[1], .08, C]; } if (key === 'L4s' || key === 'cs') { const e = this.brim(q); return ['f', e[0], e[1], .13, C]; } if (key === 'L3s') return ['foot', q.ffx + .16, q.ffy, .12, [q.hx, q.hy]]; return super.weapon(q, key); }
  aim(foe, q, key) { return /^(s[123]|c[wste])/.test(key) ? null : super.aim(foe, q, key); }
  tips(p, C) { const k = this.held; if (/^(L1|L2|U|M|E|H|sweep|spin|thrust|hook)s$/.test(k)) { const e = this.end(p, 1); return [['bx', e[0] + .05, e[1], .2]]; } if (k === 'L4s' || k === 'cs') { const e = this.brim(p); return [['fx', e[0] + .12, e[1], .2]]; } if (k === 'L3s') return [['ffx', p.ffx + .24, p.ffy, .2]]; return super.tips(p, C); }
  /* F and N are his hands, H his hips, A his mouth, all in his own measure */
  carry(p, dt, F, N, H, A, C) { this.ck = (this.ck || 0) + dt; const K = this.kit, f = this.f, t = this.ck, h = Math.min(dt, .05), go = (v, to, r) => v + (to - v) * (1 - Math.exp(-r * h)), P = K.pipe;
    this.parked = go(this.parked, p.pk > .5 ? 1 : 0, 20); this.pw = go(this.pw, p.pl > .5 ? 1 : 0, 26); const s = this.parked, w = this.pw * (1 - s);
    P.position.copy(N); P.quaternion.setFromAxisAngle(WV.set(0, 0, 1), p.pi || 0);
    if (w > .01) { const d = WV.copy(N).sub(A).normalize(); WQ.setFromUnitVectors(DOWNY, d); P.quaternion.slerp(WQ, w); P.position.lerp(V(A.x + d.x * SHORT, A.y + d.y * SHORT, A.z + d.z * SHORT), w); }
    if (s > .01) { P.position.lerp(V(H.x - .17, H.y + .2, .05), s); P.quaternion.slerp(WQ.setFromAxisAngle(WV.set(.18, 0, 1).normalize(), .5 - p.lean * .6), s); }
    this.hh = go(this.hh, p.ht > .5 ? 1 : 0, 34); const hh = this.hh; K.hat.visible = hh > .05; K.hat.scale.setScalar(Math.max(.01, hh) * .92); K.hat.position.set(F.x + Math.cos(p.ha) * .02, F.y + Math.sin(p.ha) * .02, F.z); K.hat.rotation.set(0, 0, (p.ha || 0) - Math.PI / 2); this.bare && this.bare(hh);
    this.bb = go(this.bb, p.bl > .5 ? 1 : 0, 16); K.page.visible = this.bb > .04; K.page.scale.set(.9 + .25 * this.bb, Math.max(.02, this.bb) * 1.2, 1); K.page.position.set(F.x + .07, F.y + .1, F.z + .02); K.page.rotation.set(-.1, .75, .06 * Math.sin(t * 3));
    this.qq = go(this.qq, p.qu > .5 ? 1 : 0, 24); K.quill.visible = this.qq > .05; K.quill.scale.setScalar(.72 * Math.max(.01, this.qq)); K.quill.position.copy(N); K.quill.rotation.set(0, 0, .5 + .2 * Math.sin(t * 17) * this.qq);
    this.pack(p, h); }
  /* a heavy that brings them: first they run past his feet, then they are all over the other one, at the knee, in the middle and on top of the head */
  over(m, d, t) { const o = this.foe; if (!o || !o.body || !(m.pile > 0 || m.out)) return []; const X = (o.f.vx === undefined ? o.f.x : o.f.vx), me = this.f.vx === undefined ? this.f.x : this.f.vx; if (!(m.pile > 0)) return [0, 1, 2].map(i => [me + d * (.5 - i * .34), 0, [.5, .42, .56][i]]); const top = o.head ? o.head.getWorldPosition(V()).y : 1.5;
    return [0, 1, 2].map(i => [X - d * [.34, .3, .05][i] + Math.sin(t * 19 + i * 2) * .05, [.3, .52, .98][i] * top + Math.abs(Math.sin(t * 16 + i)) * .06, [.34, .42, .3][i], Math.sin(t * 21 + i * 2) * .3]); }
  /* he has lost: the three of them come round to look at him, hold a vote, every card says yes, and off they go */
  vote(t, d) { const b = this.f.vx === undefined ? this.f.x || 0 : this.f.vx; if (t < .2) return []; if (t > 2.05) return [0, 1, 2].map(i => t > 3 + i * .12 ? null : [b - d * (4.5 + i * .3), 0, .8 + i * .14]); return [0, 1, 2].map(i => [b + d * (.72 - i * .4), 0, [.5, .62, .5][i]]); }
  yes(t, i) { return cl((t - .95 - i * .2) * 9, 0, 1) * (1 - cl((t - 1.95) * 9, 0, 1)); }
  /* they keep their own place on the sawdust and run to keep up. this.chase, set by his shows, is somewhere else for one of them to be: [x, y, z, turn] in the ring */
  pack(p, h) { const f = this.f, m = f.mem || {}, t = this.ck, d = f.dir || 1, on3 = m.pile > 0 || m.out, n = this.still || f.plain ? 0 : Math.max(m.rats || 0, on3 ? 3 : 0), O = this.body, vt = this.vt = f.st === 'ko' && !this.still && !f.plain && !this.mirror && !this.chase ? (this.vt || 0) + h : 0, off = this.chase || (vt ? this.vote(vt, d) : this.mirror ? [] : this.over(m, d, t)); O.updateWorldMatrix(true, false); const bx = f.vx === undefined ? f.x || 0 : f.vx; O.getWorldQuaternion(WQ).invert();
    this.rats.forEach((r, i) => { const W = off[i], on = !vt && i < n || !!W; this.n[i] = this.n[i] + ((on ? 1 : 0) - this.n[i]) * (1 - Math.exp(-(on ? 9 : 5) * h)); const a = this.at[i], home = [bx - d * (.52 + i * .3), 0, [.34, -.2, .2][i]], to = W || home;
      if (!a || Math.abs(a.x - to[0]) > 6) this.at[i] = { x: to[0] - d * 1.6, y: to[1], z: to[2], v: 0, d }; const q = this.at[i], gone = !on ? -d * 2.2 : 0, gx = (on ? to[0] : q.x + gone) - q.x, step = W && W[4] ? gx : Math.sign(gx) * Math.min(Math.abs(gx), (m.pile > 0 ? 11 : m.out ? 8 : on ? 5.2 + i * .5 : 3.6) * h); q.x += step; const sp = Math.abs(step) / Math.max(h, .001); q.v += (sp - q.v) * .3; q.y += (to[1] - q.y) * (W && W[4] ? 1 : Math.min(1, h * 14)); q.z += (to[2] - q.z) * (W && W[4] ? 1 : Math.min(1, h * 9)); q.d = Math.abs(step) > .004 ? Math.sign(step) : W ? q.d : d;
      const run = Math.min(1, q.v / 3), hop = Math.abs(Math.sin(t * 15 + i * 1.3)) * .1 * run; r.visible = this.n[i] > .06; if (!r.visible) { if (!on) this.at[i] = null; return; } r.scale.setScalar(1.3 * this.n[i]); const in_ = vt ? this.scene : O; if (r.parent !== in_) in_.add(r); /* he is laid on the floor after this, so while he lies there they stand in the ring and not on him */ r.position.set(q.x, q.y + hop, q.z); if (!vt) O.worldToLocal(r.position); (vt ? r.quaternion.identity() : r.quaternion.copy(WQ)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, (q.d > 0 ? 0 : Math.PI) - .35 * q.d * (1 - run), (W && W[3] || 0) + Math.sin(t * 15 + i * 1.3) * .16 * run)));
      const up = vt ? this.yes(vt, i) : 0; r.card.visible = up > .03; r.card.scale.setScalar(Math.max(.01, up)); r.card.position.y = .2 + .12 * up; r.card.rotation.set(0, q.d > 0 ? .5 : Math.PI - .5, .1 * Math.sin(t * 5 + i * 2));
      const sit = (1 - run) * (i === 1 ? .4 : .2); r.q.rotation.z = sit * (.7 + .3 * Math.sin(t * 2.3 + i * 2)); r.feet.forEach((e, j) => { e.position.x = e.hx + .05 * run * Math.sin(t * 30 + j * 1.57 * (j & 1 ? 1 : 3)); e.position.y = .025 + .03 * run * Math.max(0, Math.cos(t * 30 + j * 1.57 * (j & 1 ? 1 : 3))); }); r.h.rotation.y = .4 * Math.sin(t * 1.1 + i * 2.1) * (1 - run); }); }
};

/* ---- the plain body */
const SKIN = 0xf0c49a, HAIR = 0xb5532a;
class Piper extends Piperish(Doll) {
  constructor(s, f) {
    super(s, f, { size: 1.05, coat: VIOLET, sleeve: VIOLET, leg: LIME, shoe: VIOLET, hand: SKIN, handR: .092, skirt: [.2, .18], hem: .5, rad: [[.15, .15], [.15, .15], [.19, .19], [.09, .09]], armR: [.066, .07], armL: .43, legL: .53, legR: .06, b: { spine: .52, neck: .2, shoulder: .22, leg: .54 }, up: .22 });
    this.gait = GAIT.piper; this.torso.paint(u => u > .9 ? LIME : VIOLET); this.arms[0].paint(u => u > .88 ? VIOLET : LIME); this.arms[1].paint(u => u > .88 ? LIME : VIOLET); this.legs[0].paint(() => VIOLET); this.legs[1].paint(() => LIME);
    const h = this.head, sk = this.mat(SKIN), k = ball(.18, sk); k.scale.set(.92, 1.34, .88); h.add(k); const ch = ball(.07, sk, .1, -.24, 0); h.add(ch); const n = solid(new THREE.ConeGeometry(.05, .27, 9), sk, .012); n.rotation.z = -1.85; n.position.set(.27, -.03, 0); h.add(n); for (const [x, y, z, r] of [[-.12, -.04, .1, .09], [-.12, -.04, -.1, .09], [-.15, -.14, .05, .08], [-.15, -.14, -.05, .08]]) h.add(ball(r, this.mat(HAIR), x, y, z, .008));
    this.eye = eyes(h, .145, .05, 0, .046, .07, { pupil: .5 }); this.brow = [-1, 1].map(q => { const b = solid(new THREE.CapsuleGeometry(.016, .08, 2, 6), this.mat(HAIR), .008); b.position.set(.18, .12, q * .07); b.rotation.set(1.57, 0, 0); b.q = q; h.add(b); return b; }); this.mo = ball(.04, this.mat(0x8a2e2a), .165, -.16, 0, 0); this.mo.scale.set(.5, .3, 1.1); h.add(this.mo);
    this.cap = new THREE.Group(); this.cap.position.set(-.03, .16, 0); this.cap.rotation.z = .16; h.add(this.cap); this.cap.add(turned([[0, .05], [.2, .02], [.32, .0], [.33, .03], [.2, .06], [.17, .12], [.13, .28], [0, .3]], LIME, 16)); this.tipH = new THREE.Group(); this.tipH.position.y = .24; this.tipH.add(turned([[.14, 0], [.1, .16], [.05, .33], [.015, .46], [0, .47]], LIME, 12)); this.cap.add(this.tipH); this.fe = makePlume(1); this.fe.position.set(-.06, .1, .17); this.cap.add(this.fe); this.cap.traverse(o => { if (o.material && !o.material.isMeshBasicMaterial) this.mats.push(o.material); }); this.sw = this.sv = 0;
    this.gear(); this.lodger.position.set(-.02, .2, 0); h.add(this.lodger); this.bare = k => { this.cap.visible = k < .5; this.lodger.visible = k >= .5; };
  }
  extras(p, b, dt) { const h = Math.min(dt, .04), to = cl((this.v.hx || 0) * .25 - (this.v.lean || 0) * .06 + (this.v.hy || 0) * .1, -1, 1); this.sv += ((to - this.sw) * 110 - this.sv * 6) * h; this.sw += this.sv * h; this.tipH.rotation.z = .9 + this.sw; this.fe.rotation.set(.2, 0, .7 + this.sw * .8);
    this.mo.scale.y = .3 + (p.jaw || 0) * .9; this.brow.forEach(q => { q.rotation.x = 1.57 + q.q * (-.15 - (p.brow || 0) * .35); q.position.y = .12 + Math.max(0, p.brow || 0) * .03; }); this.body.updateMatrixWorld(true); this.carry(p, dt, b.HF, b.HB, b.H, this.body.worldToLocal(h_(this.head)), b.C); }
}
const h_ = o => { o.updateWorldMatrix(true, false); return o.localToWorld(V(.19, -.16, 0)); };
Object.assign(RIGS, { piper: Piper });
Object.assign(HAT, { piper: [-.06, .34, 0, .9] });
const beat = T => t => { let a = T[0]; for (const q of T) if (t >= q[0]) a = q; return a; };
const WON = beat([[0, 'win1', 130, .7], [34, 'win2', 180, .7], [52, 'win3', 200, .7], [62, 'win4', 200, .7], [74, 'win3', 200, .7], [86, 'win4', 200, .7], [98, 'win3', 200, .7], [114, 'win', 130, .7]]);
/* he plays and skips on the spot while they go round, then the bow, the hand, and the hand with nothing in it */
const ACT = t => t < 20 ? { key: 's3w', k: 150, z: .7 } : t < 100 ? { key: (t / 9 | 0) % 2 ? 's3i' : 's3s', k: 380, z: .7 } : t < 138 ? { key: 's3w', k: 200, z: .7 } : t < 166 ? { key: 's3b', k: 170, z: .75 } : t < 194 ? { key: 's3h', k: 170, z: .7 } : { key: 's3o', k: 190, z: .7 };
BEATS.piper = { win: t => { const a = WON(t); return { key: a[1], k: a[2], z: a[3], own: 1 }; }, s3: ACT,
  s1: (t, m) => { const q = t - m.su; return q < -5 ? { key: 's1w', k: 130, z: .7 } : q < 14 ? { key: 's1s', k: 900, z: .6 } : q < 24 ? { key: 's1f', k: 260, z: .6 } : null; },
  s2: (t, m) => { const q = t - m.su; return q < -12 ? { key: 's2w', k: 170, z: .75 } : q < 4 ? { key: 's2s', k: 420, z: .65 } : q < 40 ? { key: (q / 5 | 0) % 2 ? 's2b' : 's2s', k: 300, z: .75 } : q < 58 ? { key: 's2f', k: 300, z: .7 } : null; } };
for (const k of Object.keys(POSES.count)) if (/^f[a-z]/.test(k) && !POSES.piper[k] && ['puppet', 'gorgon', 'rider', 'squatch'].every(r => POSES[r][k])) POSES.piper[k] = POSES.count[k];
