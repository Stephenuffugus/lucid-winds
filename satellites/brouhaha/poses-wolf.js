/* The Big Bad Wolf: how he stands and moves, and the plain body he wears until the clay one is here.
   He has lovely manners and very little patience. Everything he does begins as a courtesy: a bow, a paw held out, a word in your ear. Then the long part of him arrives.
   ch: how full his chest is (the rules add his own breath to it). ear: 1 up, 0 to the sides, -1 flat back. tl: how high the tail is. oo: lips round, for blowing. jaw: teeth. brow: 1 is an honest face. */
import * as THREE from './vendor/three.module.min.js';
import { RIGS, HAT, GAIT, ball, eyes, solid, vec as V, cl } from './rigs.js';
import { Doll } from './rigs2.js';
import './rigs3.js';
import { BASE_POSE, POSES, up, upright, BEATS } from './poses.js';
import './poses2.js';
import { SHOW } from './poses3.js';
import './finishshow.js';
import { HUFF, full } from './wolf.js';

GAIT.wolf = { near: .19, late: .46, high: .08, lift: .34, top: .15, len: .14, slow: .11, lead: .05, toe: .9, land: .35, sink: .03, trip: .04, run: 1 };   // a long quiet lope, toes first

BASE_POSE.wolf = Object.assign({}, upright, { hy: .98, lean: .34, head: -.3, twist: .36, fx: .36, fy: 1.24, bx: .3, by: 1.16, bz: .1, ffx: .3, fbx: -.3, wrist: .5, jaw: 0, brow: 0, ch: 0, ear: .4, tl: 0, oo: 0 });
POSES.wolf = Object.assign({}, up, {
  /* paws together in front of him, as if you had just opened the door */
  idle: {},
  /* something smells good: up go the ears. Then lower, and the tail stops dead */
  nose: { lean: .46, hy: .94, head: -.62, ear: 1, tl: .35, fx: .44, fy: 1.2, bx: .1, by: 1.06, eye: 1.15 },
  hunt: { lean: .78, hy: .8, head: -.84, ear: 1, tl: -.5, fx: .5, fy: .86, fz: -.06, bx: .22, by: .74, bz: .14, ffx: .42, fbx: -.44, eye: 1.3, twist: .5, jaw: .12 },
  /* a huff: shoulders up, nose up, elbows back. And when there is no room for any more he stands there holding it */
  gasp: { lean: -.02, hx: -.06, hy: 1.02, head: -.34, fx: .12, fy: 1.2, fz: -.16, bx: -.1, by: 1.12, bz: .24, twist: .1, ch: .24, jaw: .5, eye: .7, ear: .1, brow: .6, tl: .3 },
  brim: { lean: -.04, hx: -.04, hy: 1.02, head: .0, fx: .34, fy: 1.0, fz: -.26, bx: .16, by: .96, bz: .36, twist: .1, ch: .1, eye: 1.35, ear: .9, brow: .5, tl: .6, ffx: .26, fbx: -.26 },
  /* it all comes out again, and he would like a glass of water */
  cough: { lean: .86, hy: .8, hx: -.06, head: .1, fx: .16, fy: 1.3, bx: .3, by: .74, bz: .2, twist: -.1, ch: -.2, jaw: .7, eye: .15, ear: -.8, tl: -.6, ffx: .3, fbx: -.34, sq: .96 },
  /* a long way goes quicker on all fours; and back again on tiptoe with his paws up, begging your pardon */
  dash: { lean: 1.22, hx: .02, hy: .74, fx: .6, fy: .2, bx: .3, by: .16, head: -1.1, twist: .1, ffx: .56, fbx: -.62, ear: -.6, tl: .5 }, back: { lean: -.12, hx: -.12, hy: 1.02, fx: .46, fy: 1.6, fz: -.2, bx: .36, by: 1.56, bz: .3, ffx: .44, ffy: .26, fbx: -.14, fby: .14, y: .1, head: -.02, eye: 1.2, brow: 1, ear: -.3, twist: .1 },
  /* he pulls the nightcap down over his eyes with both paws: he is an old lady and you would not dare */
  block: { hx: -.16, hy: .84, lean: .44, head: .1, fx: .32, fy: 1.66, fz: -.06, bx: .3, by: 1.5, bz: .1, twist: 0, ear: -.9, eye: .5, ffx: .28, fbx: -.4, tl: -.3, ch: -.05 }, blocked: { hx: -.32, hy: .78, lean: .24, head: .24, fx: .24, fy: 1.62, fz: -.06, bx: .2, by: 1.46, bz: .1, twist: 0, ear: -1, eye: .2, ffx: .32, fbx: -.5, sq: .95 },
  /* one: a crumb off your collar, with the backs of his claws */
  L1w: { twist: -.5, fx: -.02, fy: 1.5, lean: .2, hx: -.06, bx: .26, by: 1.1, head: -.1, brow: .7 }, L1s: { twist: 1.1, fx: 1.18, fy: 1.5, lean: .46, hx: .12, hy: .96, bx: -.22, by: 1.16, head: -.4, ffx: .46, fbx: -.34 },
  /* two: the near paw straight after it, flat, across and down */
  L2w: { twist: 1.2, bx: -.46, by: 1.62, lean: .24, hy: .96, fx: .4, fy: 1.24, head: -.2 }, L2s: { twist: -1.1, bx: 1.2, by: 1.34, bz: -.06, lean: .5, hx: .16, hy: .92, fx: -.24, fy: 1.2, head: -.34, ffx: .5, fbx: -.42 },
  /* three: both paws behind his back, like a gentleman, and he bends down and nips the tail of your coat */
  L3w: { lean: .2, hx: -.16, hy: .84, head: -.3, twist: 0, fx: -.34, fy: 1.0, fz: .1, bx: -.36, by: .96, bz: -.1, jaw: 1, eye: 1.2, ear: .8, ffx: .3, fbx: -.36 }, L3s: { lean: 1.2, hx: .2, hy: .74, head: -1.06, twist: 0, fx: -.5, fy: 1.22, fz: .1, bx: -.52, by: 1.16, bz: -.1, jaw: .16, eye: .5, ear: -.7, ffx: .56, fbx: -.5, tl: .9 },
  /* four: up, and both paws round from the sides, as if to hug somebody he had not seen for years */
  L4w: { hy: 1.02, lean: 0, hx: -.06, fx: .24, fy: 1.5, fz: -.76, bx: .22, by: 1.5, bz: .84, twist: 0, head: -.06, brow: 1, jaw: .5, ear: .6, ffx: .3, fbx: -.3 }, L4s: { hy: .92, lean: .56, hx: .2, fx: 1.04, fy: 1.5, fz: .04, bx: 1.06, by: 1.34, bz: -.04, twist: 0, head: -.4, ffx: .52, fbx: -.44, jaw: .2, eye: .6, ear: -.3, sq: 1.03 },
  /* After You: a deep bow, one paw on his waistcoat, and the other comes up from his shoes to under your chin */
  Uw: { hy: .8, lean: .96, hx: -.1, twist: .8, head: -.6, fx: .14, fy: 1.1, bx: -.36, by: .4, bz: .1, ffx: .36, fbx: -.34, brow: 1, ear: .2, tl: .6 }, Us: { hy: 1.06, lean: .02, hx: .08, twist: -.8, bx: .76, by: 2.04, bz: -.04, fx: .02, fy: 1.16, head: -.3, ffx: .36, fbx: -.26, sq: 1.05, jaw: .2, ear: .8, tl: -.4 },
  /* the shoulder: he lopes at you with his eyes shut, looking the other way, and is so sorry */
  Mw: { lean: .1, hy: .86, hx: -.2, twist: 1.0, fx: .1, fy: 1.1, bx: -.3, by: .9, head: -.4, yaw: .3, ffx: .2, fbx: -.5, ear: .9, eye: 1.2, sq: .97 }, Ms: { lean: .92, hx: .32, hy: .82, twist: -1.35, fx: -.4, fy: 1.1, bx: -.16, by: .82, bz: .22, head: -.5, yaw: -.5, ffx: .66, fbx: -.62, ear: -1, eye: .35, tl: .8, sq: 1.02 },
  /* the last of a run: round he goes, and the whole long arm with him */
  Ew: { lean: .2, hy: .88, twist: 1.6, bx: -.7, by: 1.24, hx: -.12, fx: .44, fy: 1.36, head: -.3, ffx: .32, fbx: -.4, ear: .8, jaw: .4 }, Es: { lean: .54, hx: .26, hy: .9, twist: -1.3, bx: 1.22, by: 1.5, bz: -.1, fx: -.44, fy: 1.3, head: -.4, ffx: .6, fbx: -.54, jaw: .5, ear: -.7, sq: 1.04 },
  /* the big one: both paws right up over his cap, as tall as he goes, and the whole lot comes down */
  charge: { hx: -.14, hy: 1.04, lean: -.14, twist: 0, fx: .06, fy: 2.26, fz: -.14, bx: -.02, by: 2.22, bz: .18, head: .02, ffx: .3, fbx: -.34, jaw: .8, eye: 1.25, ear: 1, tl: .7, sq: 1.03 }, Hs: { hx: .26, hy: .78, lean: .84, twist: 0, fx: .98, fy: 1.2, fz: -.04, bx: .94, by: 1.06, bz: .04, head: -.6, ffx: .62, fbx: -.5, jaw: .6, eye: .6, ear: -1, tl: .9, sq: .97 },
  /* and the breath: he leans back until there is a great deal of him in front, holds his cap on, and lets you have it */
  brace: { hx: -.2, hy: .96, lean: -.34, twist: 0, fx: .16, fy: 1.06, fz: -.3, bx: -.1, by: 2.06, bz: .16, head: .16, ffx: .32, fbx: -.42, ch: .34, eye: 1.4, ear: 1, tl: .9, brow: .3, sq: 1.02 }, blows: { hx: .26, hy: .84, lean: .7, twist: 0, fx: -.12, fy: .96, fz: -.3, bx: .0, by: 1.96, bz: .2, head: -.62, ffx: .6, fbx: -.56, ch: .1, oo: 1, eye: .2, ear: -1, tl: 1, sq: 1.02 },
  blowf: { hx: .3, hy: .76, lean: .86, twist: 0, fx: -.2, fy: .84, fz: -.34, bx: .02, by: 1.8, bz: .2, head: -.7, ffx: .62, fbx: -.58, ch: -.3, oo: 1, eye: .1, ear: -1, tl: .8, sq: .97 }, blowg: { hy: .92, lean: .44, fx: .3, fy: 1.1, bx: .3, by: 1.86, bz: .1, head: -.2, twist: .2, ch: -.2, jaw: .3, eye: .7, ear: -.2, brow: 1 },
  shovew: { lean: .06, hy: .86, hx: -.12, fx: .16, fy: 1.36, bx: .12, by: 1.22, twist: 0, head: -.1, ffx: .34, fbx: -.38, brow: 1 }, shoves: { lean: .66, hx: .26, hy: .9, fx: 1.1, fy: 1.44, bx: 1.06, by: 1.26, bz: -.02, twist: 0, head: -.5, ffx: .56, fbx: -.56, ear: -.6, jaw: .4, sq: 1.04 },
  sweepw: { hy: .68, lean: .6, twist: 1.2, bx: -.5, by: .6, fx: .4, fy: .9, head: -.6, ffx: .32, fbx: -.44 }, sweeps: { hy: .62, lean: .94, twist: -1, bx: 1.16, by: .44, bz: -.05, hx: .1, fx: -.3, fy: 1, head: -.8, ffx: .5, fbx: -.54, ear: -.7 },
  spinw: { hy: .84, twist: 1.7, lean: .3, bx: -.44, by: 1.3, fx: .36, fy: 1.4 }, spins: { hy: .94, twist: -1.5, lean: .44, hx: .22, bx: 1.18, by: 1.42, fx: -.5, fy: 1.4, head: -.4, ffx: .5, fbx: -.5, ear: -.7 },
  thrustw: { lean: .14, hy: .86, hx: -.12, bx: -.44, by: 1.3, twist: 1.1, fx: .44, fy: 1.3, ear: .8 }, thrusts: { lean: .62, hx: .28, hy: .88, bx: 1.24, by: 1.44, twist: -1.1, fx: .1, fy: 1.2, head: -.5, ffx: .62, fbx: -.58, ear: -.7 },
  lurew: { lean: .2, hy: .98, head: .1, fx: .7, fy: 1.5, bx: .16, by: 1.24, bz: .14, twist: .3, eye: 1.1, brow: 1.3, ear: -.3, tl: .8 },
  /* All The Better: he counts it on his claws first, and both paws close like a door */
  betterw: { hy: .92, lean: .02, hx: -.14, fx: .18, fy: 1.84, fz: -.5, bx: .1, by: .82, bz: .56, twist: .1, head: -.1, jaw: 1, eye: 1.45, ear: 1, tl: 1, ffx: .3, fbx: -.4 }, betters: { hy: .82, lean: .76, hx: .26, fx: 1.0, fy: 1.5, fz: 0, bx: 1.04, by: 1.12, bz: 0, twist: 0, head: -.62, jaw: .3, eye: .5, ear: -1, ffx: .62, fbx: -.54, sq: 1.03 }, betterf: { hy: .76, lean: .8, hx: .2, fx: .7, fy: 1.1, bx: .74, by: .9, twist: -.2, head: -.6, jaw: 0, eye: .5, ffx: .6, fbx: -.5, sq: .96 }, betterg: { hy: .98, lean: .2, fx: .34, fy: 1.3, bx: .42, by: 1.3, bz: .04, head: -.1, twist: .1, brow: 1, eye: .8, jaw: .2, ear: .4 },
  /* the counter: what big eyes, what big ears, what big teeth. He shows them one at a time, just to one side of where you hit, and snaps them shut */
  cw: { hy: .9, lean: .1, hx: -.44, fx: .2, fy: 1.84, fz: -.2, bx: .06, by: 1.16, bz: .2, twist: .2, head: -.06, eye: 1.7, ear: .2, brow: .8, ffx: -.14, fbx: -.7 }, ce: { hy: 1.0, lean: 0, hx: -.44, fx: .0, fy: 2.16, fz: -.3, bx: -.06, by: 2.12, bz: .34, twist: 0, head: -.1, eye: 1.2, ear: 1.5, brow: .8, ffx: -.14, fbx: -.7 }, ct: { hy: .9, lean: .16, hx: -.46, fx: -.02, fy: 1.1, fz: -.3, bx: -.14, by: 1.06, bz: .34, twist: 0, head: -.34, jaw: 1.5, eye: 1.1, ear: 1, ffx: -.14, fbx: -.72 }, cs: { hy: .82, lean: .8, hx: -.06, fx: -.44, fy: 1.1, bx: -.46, by: 1.06, twist: 0, head: -.66, jaw: 0, eye: .4, ear: -1, ffx: .26, fbx: -.6, tl: 1, sq: 1.03 },
  /* the three big ones. A small one, politely, behind his paw */
  s1w: { hx: -.12, hy: 1.02, lean: -.18, fx: .1, fy: 1.14, fz: -.24, bx: .14, by: 1.2, bz: .2, twist: .1, head: .0, ch: .5, eye: 1.2, ear: .8, brow: .6, tl: .5 }, s1s: { hx: .2, hy: .9, lean: .56, fx: .5, fy: 1.2, fz: -.16, bx: .06, by: 1.0, bz: .42, twist: 0, head: -.44, oo: 1, ch: .0, eye: .25, ear: -.8, ffx: .5, fbx: -.48, tl: .8, sq: 1.02 }, s1f: { hx: .2, hy: .84, lean: .7, fx: .34, fy: 1.5, fz: -.3, bx: .3, by: 1.42, bz: .34, twist: 0, head: -.5, oo: .8, ch: -.25, eye: .2, ear: -.8, ffx: .5, fbx: -.48 }, s1g: { hy: .98, lean: .24, bx: .34, by: 1.56, bz: .1, fx: .2, fy: 1.1, twist: .1, head: -.1, brow: 1, eye: .9, jaw: .1 },
  /* huff and puff. Both paws on his hips and in it comes (w), up on his toes with all of it (h), then a paw on each knee and out (s, a sip between: b), and the same again for the one he was saving (c, p). Bent double when it has gone (f), and up again by his own knees (g).
     His arms only ever have two places to be, hips or knees, so nothing crosses his face */
  s2w: { hx: -.06, hy: .98, lean: -.14, fx: .2, fy: .92, fz: -.24, bx: .0, by: 1.0, bz: .24, wrist: -.7, twist: 0, head: -.04, ch: .8, eye: 1.2, ear: .7, jaw: .35, tl: .5, ffx: .34, fbx: -.34 }, s2h: { hx: -.12, hy: 1.06, lean: -.3, fx: .24, fy: .98, fz: -.26, bx: .04, by: 1.06, bz: .26, wrist: -.7, twist: 0, head: .16, ch: 1.25, eye: 1.5, ear: 1, jaw: 0, tl: .9, ffx: .34, fbx: -.34, sq: 1.03 },
  s2s: { hx: -.16, hy: .84, lean: .5, fx: .2, fy: .6, fz: -.14, bx: -.08, by: .62, bz: .2, wrist: -.3, twist: 0, head: -.44, oo: 1, ch: .1, eye: .25, ear: -.9, tl: .7, ffx: .34, fbx: -.34 }, s2b: { hx: -.18, hy: .87, lean: .34, fx: .24, fy: .62, fz: -.14, bx: 0, by: .64, bz: .2, wrist: -.3, twist: 0, head: -.3, oo: .3, ch: .45, eye: .8, ear: -.3, tl: .5, ffx: .34, fbx: -.34 },
  s2c: { hx: -.16, hy: 1.08, lean: -.36, fx: .24, fy: 1.0, fz: -.26, bx: .04, by: 1.08, bz: .26, wrist: -.7, twist: 0, head: .2, ch: 1.5, eye: 1.6, ear: 1, jaw: .1, tl: 1, ffx: .34, fbx: -.34, sq: 1.05 }, s2p: { hx: -.1, hy: .78, lean: .62, fx: .12, fy: .54, fz: -.14, bx: -.18, by: .58, bz: .2, wrist: -.3, twist: 0, head: -.54, oo: 1.2, ch: .0, eye: .1, ear: -1, tl: 1, ffx: .36, fbx: -.36, sq: 1.02 },
  s2f: { hx: -.06, hy: .74, lean: .96, fx: 0, fy: .5, fz: -.14, bx: -.28, by: .54, bz: .2, wrist: -.3, twist: 0, head: -.36, oo: .5, ch: -.4, eye: .1, ear: -1, tl: -.2, ffx: .36, fbx: -.36, sq: .96 }, s2g: { hx: -.06, hy: .88, lean: .44, fx: .24, fy: .64, fz: -.14, bx: .02, by: .66, bz: .2, wrist: -.3, twist: 0, head: -.2, ch: .1, jaw: .6, eye: .6, ear: -.3, brow: .6, ffx: .34, fbx: -.34 },
  /* three houses: he asks nicely, he blows, he blows harder, and then there is the brick one */
  s3w: { hy: 1.0, lean: .16, hx: 0, fx: .74, fy: 1.5, bx: .16, by: 1.3, bz: .14, twist: .3, head: .0, brow: 1.2, eye: 1, ear: .3, jaw: .3, tl: .6 }, s3i: { hx: -.16, hy: 1.04, lean: -.26, fx: .1, fy: 1.24, fz: -.4, bx: -.04, by: 1.2, bz: .5, twist: 0, head: .06, ch: .8, eye: 1.3, ear: .9, tl: .6 }, s3s: { hx: .2, hy: .86, lean: .62, fx: .0, fy: .98, fz: -.34, bx: .0, by: 1.96, bz: .2, twist: 0, head: -.52, oo: 1, ch: .1, eye: .2, ear: -.9, ffx: .54, fbx: -.5, tl: .9 }, s3h: { hx: -.26, hy: 1.1, lean: -.44, fx: .1, fy: 1.5, fz: -.6, bx: -.06, by: 1.46, bz: .7, twist: 0, head: .24, ch: 1.2, eye: 1.6, ear: 1, tl: 1, ffx: .36, fbx: -.46, sq: 1.05 }, s3p: { hx: .1, hy: .72, lean: .84, fx: -.1, fy: .7, fz: -.4, bx: -.2, by: .66, bz: .46, twist: 0, head: -.6, oo: 1, ch: .3, eye: .05, ear: -1, ffx: .6, fbx: -.7, tl: 1, sq: .98 }, s3t: { hy: .84, lean: .62, hx: 0, fx: .24, fy: .8, bx: .1, by: .76, bz: .2, twist: 0, head: -.2, ch: -.4, jaw: .9, eye: .3, ear: -.9, tl: -.6 }, s3k: { hy: .94, lean: .5, hx: .22, fx: .96, fy: 1.5, bx: .1, by: 1.1, twist: .9, head: -.3, eye: .9, brow: 1, ear: .6, ffx: .46, fbx: -.4 }, s3o: { hy: .7, lean: .3, hx: 0, head: .5, fx: .3, fy: 1.5, fz: -.2, bx: .24, by: 1.46, bz: .26, twist: 0, eye: .1, jaw: .6, ear: -1, sq: .84 },
  /* struck: he is all neck and ribs, so a good deal of him goes on a little longer. He looks hurt in both ways */
  snap: { lean: .12, head: -.9, yaw: .3, hx: -.06, hy: .96, eye: .15, jaw: .8, twist: .2, fx: .5, fy: 1.3, bx: .2, by: 1.06, ear: -1 }, reel: { lean: -.34, head: .3, yaw: .35, hx: -.2, hy: .9, twist: -.6, fx: .8, fy: 1.66, bx: .56, by: 1.4, bz: .3, eye: .2, jaw: .8, ffx: .4, ffy: .18, fbx: -.5, ear: -1 }, reel2: { lean: -.26, head: -.36, yaw: -.5, hx: -.2, hy: .88, twist: .7, fx: .5, fy: 1.1, bx: .7, by: 1.66, bz: .2, eye: .2, jaw: .8, ffx: .4, ffy: .16, fbx: -.5, ear: -1 },
  hit: { lean: -.5, head: -.4, hx: -.14, hy: .96, fx: .76, fy: 1.74, bx: .56, by: 1.6, eye: .15, jaw: .9, fbx: -.5, ffx: .4, ffy: .24, ear: -1 }, hit2: { lean: .66, head: .2, hx: -.24, hy: .88, twist: -.5, fx: .6, fy: .96, bx: .5, by: 1.0, ffx: .24, fbx: -.5, eye: .15, jaw: .6, ear: -1 },
  fell: { lean: .66, head: .3, hx: -.5, hy: .94, y: .2, fx: .94, fy: 1.4, bx: .84, by: 1.3, bz: .1, ffx: .48, ffy: .34, fbx: .22, fby: .24, twist: .2, eye: .1, jaw: .9, sq: .97, ear: -1, tl: -.6 },
  air: { rot: 1.0, lean: .5, hy: .8, fx: .7, fy: 1.6, bx: .5, by: 1.7, ffx: .66, ffy: .66, fbx: .46, fby: .5, head: .2, eye: .15, jaw: .8, ear: -1, tl: -1 }, splat: { rot: .12, lean: -.1, hx: -.2, hy: .96, fx: .46, fy: 2.1, fz: -.4, bx: .3, by: 2.06, bz: .5, head: -.4, sq: .88, ffx: .44, ffy: .26, fbx: -.05, fby: .2, eye: .1, ear: -1 },
  stun: { lean: .46, hy: .84, hx: 0, head: .44, fx: .2, fy: .8, fz: -.2, bx: .1, by: .76, bz: .26, twist: 0, eye: .3, jaw: .6, ear: -.8, tl: -.8 },
  /* down, flat on his back with his toes together and his paws on the blanket, exactly as somebody will find him in the morning */
  down: { rot: 1.5, y: .24, hx: 0, hy: .96, lean: .04, fx: .3, fy: 1.24, fz: -.06, bx: .3, by: 1.2, bz: .1, ffx: .2, ffy: .16, fbx: .06, fby: .07, head: .04, eye: .08, twist: 0, ear: -.6 },
  rise: { rot: .1, y: .03, hx: -.56, hy: .36, lean: .3, head: -.1, fx: .2, fy: .7, bx: -.76, by: .14, ffx: .26, fbx: -.08, eye: .8, ear: -.4 }, up: { hy: .68, lean: 1.0, fx: .5, fy: .36, bx: .24, by: .3, head: -.7, ear: .2 },
  /* after each blow: where it goes when it has done enough (f), and the face he puts on afterwards (g) */
  L1f: { twist: 1.35, fx: .96, fy: 1.86, lean: .36, hx: .1, bx: -.3, by: 1.2, head: -.26, ffx: .44 }, L1g: { twist: .6, fx: .4, fy: 1.5, hy: 1, lean: .24, bx: .2, by: 1.1, head: -.1, brow: .8 },
  L2f: { twist: -1.4, bx: .76, by: .9, bz: -.2, lean: .56, hx: .14, hy: .88, fx: -.34, fy: 1.3, head: -.4, ffx: .5, fbx: -.4 }, L2g: { twist: -.2, bx: .36, by: 1.16, lean: .3, fx: .36, fy: 1.24, head: -.24, hy: .98 },
  L3f: { lean: .96, hx: .06, hy: .86, head: -.5, twist: -.3, fx: -.46, fy: 1.2, bx: -.48, by: 1.14, jaw: .1, ear: -.4, tl: 1, ffx: .5, fbx: -.44 }, L3g: { lean: .46, hy: .96, head: .0, twist: .1, fx: .1, fy: 1.1, bx: .3, by: 1.5, bz: .1, eye: .9, brow: 1, ear: .3 },
  L4f: { hy: .88, lean: .62, hx: .18, fx: .7, fy: 1.24, fz: .2, bx: .72, by: 1.1, bz: -.2, twist: 0, head: -.44, ffx: .5, fbx: -.42, sq: .97 }, L4g: { hy: .96, lean: .2, fx: .4, fy: 1.34, fz: -.1, bx: .36, by: 1.24, bz: .14, twist: .1, head: -.1, brow: .8 },
  Uf: { hy: 1.1, lean: -.1, hx: .04, bx: .46, by: 2.36, bz: .04, twist: -.7, fx: .06, fy: 1.16, head: -.24, ffx: .34, fbx: -.24, ear: 1 }, Ug: { hy: 1.0, lean: .1, bx: .4, by: 1.7, bz: .08, twist: -.1, fx: .2, fy: 1.2, head: -.04, brow: 1 },
  Mf: { lean: 1.02, hx: .36, hy: .76, twist: -1.6, fx: -.5, fy: 1.1, bx: -.2, by: .7, bz: .24, head: -.56, yaw: -.6, ffx: .68, fbx: -.6, ear: -1, eye: .3, tl: .9 }, Mg: { lean: .2, hy: .98, twist: -.3, yaw: .2, fx: .5, fy: 1.4, bx: .2, by: 1.3, bz: .14, head: .06, brow: 1.2, eye: 1.1, ear: -.2 },
  Ef: { lean: .6, hx: .2, hy: .86, twist: -1.7, bx: .7, by: 1.2, bz: -.3, fx: -.5, fy: 1.36, head: -.4, ffx: .6, fbx: -.5 }, Eg: { lean: .2, hy: .98, twist: -.1, bx: .34, by: 1.4, bz: .12, fx: .3, fy: 1.2, head: -.1, brow: .8 },
  Hf: { hx: .28, hy: .64, lean: 1.0, twist: 0, fx: .7, fy: .5, fz: -.06, bx: .66, by: .42, bz: .06, head: -.7, ffx: .64, fbx: -.5, ear: -1, eye: .5, sq: .93 }, Hg: { hy: .94, lean: .3, twist: .1, fx: .34, fy: 1.14, bx: .36, by: 1.12, bz: .06, head: -.1, brow: 1, eye: .9, ear: .2 },
  /* he has won, which was all a misunderstanding. A bow, the cap put straight, one claw up while he explains, and a grin he cannot quite keep in */
  win1: { hy: .92, lean: .9, hx: -.06, fx: .1, fy: 1.1, bx: -.5, by: 1.24, bz: .3, twist: .2, head: -.3, eye: .3, brow: 1, ear: 0, tl: .5 }, win2: { hy: 1.02, lean: .1, fx: .18, fy: 2.02, fz: -.24, bx: .12, by: 1.98, bz: .28, twist: 0, head: .1, eye: 1, brow: .6, ear: .3, tl: .3 }, win3: { hy: 1.0, lean: .2, fx: .18, fy: 1.2, bx: .5, by: 1.8, bz: .16, twist: -.3, head: -.02, eye: 1.1, brow: 1.3, jaw: .4, ear: .6, tl: .6 }, win4: { hy: 1.02, lean: .0, fx: .6, fy: 1.24, fz: -.4, bx: .5, by: 1.2, bz: .5, twist: 0, head: .0, eye: .9, brow: 1.4, jaw: .2, ear: -.2, tl: .2 },
  win: { hy: 1.0, lean: .2, fx: .34, fy: 1.3, bx: .34, by: 1.24, bz: .06, twist: .3, head: -.1, eye: .8, brow: 1, jaw: .9, ear: .9, tl: 1 },
  /* the change of sides: he goes round you low with his tail out straight, comes up behind, puts his cap straight, and bows */
  sldip: { hy: .7, lean: 1.1, hx: .06, fx: .4, fy: .5, bx: -.3, by: .6, twist: .4, head: -.9, ffx: .4, fbx: -.5, ear: -.8, tl: 1 }, slround: { hy: .78, lean: .9, fx: .5, fy: .7, bx: -.4, by: .8, twist: -.6, head: -.8, ffx: .5, fbx: -.5, ear: -.6, tl: 1 }, slcap: { hy: 1.02, lean: .0, fx: .2, fy: 2.0, fz: -.24, bx: .14, by: 1.96, bz: .28, twist: 0, head: .1, eye: 1.1, brow: 1, ear: .3 }, slbow: { hy: .9, lean: .94, hx: -.1, fx: .12, fy: 1.1, bx: -.5, by: 1.26, bz: .3, twist: .2, head: -.4, eye: .5, brow: 1, ear: 0, tl: .6 }
});
/* whatever the two men in long clothes can both be asked to do, he can be asked too */
for (const k in POSES.count) if (k in POSES.puppet && !(k in POSES.wolf) && !/~|^(reel|hit)22?$/.test(k)) POSES.wolf[k] = Object.assign({}, POSES.puppet[k]);
SHOW.wolf = { me: [[5, 'sldip', 900, .8], [16, 'slround', 420, .8], [24, 'slcap', 460, .7], [42, 'slbow', 300, .7], [99, 'idle', 200, .7]], foe: [[11, 'Ms', 700, .8], [99, 'slhuh', 260, .6]] };

const MAW = .44, BLOW = /^(blow|s1|s2|s3|brace)/;
/* What the jointed body and the clay one share: which of his faces the rules are asking for, and how far out his teeth and his shoulder are */
export const Wolfish = B => class extends B {
  update(dt, key, k, z, over) { const f = this.f, m = f.mem || {}, calm = key === 'idle'; let breath = 0;
    if (f.st === 'charge' && key === 'charge' && full(f)) breath = key = 'brace'; else if (f.mv && f.mv.breath && f.st === 'atk' && /^H[sfg]$/.test(key)) breath = key = { s: 'blows', f: 'blowf', g: 'blowg' }[key[1]];
    if (breath) { over = over && ('y' in over || 'rot' in over) ? { y: over.y || 0, rot: over.rot || 0 } : undefined; if (key === 'blows') { k = 760; z = .7; } }
    this.beatT = key === 'cw' ? (this.beatT || 0) + dt : 0; if (key === 'cw') { key = this.beatT < .2 ? 'cw' : this.beatT < .4 ? 'ce' : 'ct'; z = .55; }
    if (key === 'stun' && m.cough > 0) { key = 'cough'; k = 300; z = .5; }
    if (calm && !f.plain) { if (full(f)) { key = 'brim'; k = 160; z = .5; } else if (m.air > HUFF - 24) { key = 'gasp'; k = 130; z = .6; } else if (m.scent >= 3) { key = 'hunt'; k = 110; z = .7; } else if (m.scent > 0) { key = 'nose'; k = 130; z = .6; } }
    this.want = key; super.update(dt, key, k, z, over); }
  /* what is in his chest: the huffs he has, a part of the next one, and whatever the pose adds */
  lungs(p) { const m = this.f.mem || {}, air = (m.puff || 0) + (m.puff < 3 ? cl(((m.air || 0) - HUFF + 24) / 24, 0, 1) : 0), out = /^(blow|s[123][sfpg]|cough)/.test(this.held) ? 0 : 1; return cl(air / 3 * out + (p.ch || 0), -.4, 1.3); }
  maw(q) { const C = this.chest(q), a = q.lean + q.head; return [C[0] + Math.sin(q.lean * 1.1) * .2 + Math.sin(a * .8) * .14 + MAW * Math.cos(Math.min(1.1, Math.abs(a))), C[1] + Math.cos(q.lean * 1.1) * .2 + Math.cos(a * .8) * .14 - MAW * Math.sin(a) * .8]; }
  weapon(q, key) { const C = this.chest(q); if (key === 'L3s' || key === 'cs') { const m = this.maw(q); return ['head', m[0], m[1], .08, C]; } if (key === 'Ms') return ['head', C[0] + .3, C[1] + .06, .14, [q.hx, q.hy + .2]]; return super.weapon(q, key); }
  aim(foe, q, key) { return BLOW.test(key) ? null : super.aim(foe, q, key); }
  tips(p, C) { const k = this.held; if (k === 'L3s' || k === 'cs') { const m = this.maw(p); return [['hx', m[0], m[1], .25]]; } if (k === 'Ms') return [['hx', C[0] + .3, [C[1] + .06, C[1] - .14], .2]]; return super.tips(p, C); }
};

const FUR = 0x7288a4, PALE = 0xb9c6d2, DARK = 0x35425a, BUTTER = 0xf4cf57, RED = 0xc8322b;
class Wolf extends Wolfish(Doll) {
  constructor(s, f) {
    super(s, f, { size: 1.1, coat: FUR, sleeve: FUR, leg: FUR, shoe: DARK, hand: DARK, handR: .1, rad: [[.15, .16], [.12, .13], [.29, .27], [.12, .12]], armR: [.085, .06], armL: .5, legL: .52, legR: .075, b: { spine: .6, neck: .16, shoulder: .27, leg: .52 }, up: .2 });
    this.gait = GAIT.wolf; this.tall = .6; const fu = this.mat(FUR), pa = this.mat(PALE), dk = this.mat(DARK), bu = this.mat(BUTTER), h = this.head;
    this.torso.paint(u => u > .5 && u < .9 ? PALE : FUR);
    const k = ball(.2, fu); k.scale.set(1.05, .95, 1); h.add(k); this.muz = new THREE.Group(); this.chin = new THREE.Group(); h.add(this.muz, this.chin);
    const a = ball(.1, fu, .25, -.01, 0); a.scale.set(1.9, .7, .8); const n = ball(.05, dk, .44, .03, 0); this.muz.add(a, n); const j = ball(.08, pa, .21, -.1, 0); j.scale.set(1.9, .45, .75); const t = ball(.06, this.mat(RED), .2, -.065, 0, 0); t.scale.set(1.9, .4, .8); this.chin.add(j, t);
    this.eye = eyes(h, .14, .1, 0, .055, .085, { white: 0xfff3c4, pupil: .5 });
    const cap = ball(.215, bu, -.06, .1, 0); cap.scale.set(.95, .9, 1.06); h.add(cap); for (let i = 0; i < 9; i++) { const q = -2.4 + i * .6; h.add(ball(.05, bu, .03 + Math.cos(q) * .1, .1 + Math.sin(q + 1.57) * .0 + (i % 2) * .02, Math.sin(q) * .22, .01)); } h.add(ball(.05, this.mat(RED), .1, .2, 0, .01));
    this.ears = [-1, 1].map(z => { const e = solid(new THREE.ConeGeometry(.075, .24, 8), fu, .014); e.position.set(-.05, .3, z * .13); h.add(e); e.z0 = z; return e; });
    this.tail = this.tube(FUR, 14, 8); this.tv = 0; this.ta = 0;
  }
  extras(p, b, dt) { const q = this.lungs(p), e = p.ear; this.torso.m.scale.set(1, 1, 1 + q * .3); this.muz.rotation.z = (p.jaw || 0) * .2; this.chin.rotation.z = -(p.jaw || 0) * .5 - (p.oo || 0) * .14; this.muz.scale.set(1 + (p.oo || 0) * .1, 1, 1 - (p.oo || 0) * .3); this.ears.forEach(r => { r.rotation.set(r.z0 * (.3 + .5 * (1 - cl(e, -1, 1))), 0, .25 + (1 - cl(e, -1, 1)) * .55); });
    this.tv += ((p.tl * .5 - this.ta) * 60 - this.tv * 6) * Math.min(dt, .04); this.ta += this.tv * Math.min(dt, .04); const H = b.H, a = this.ta, w = Math.sin(this.t * 3) * .05 * (p.tl > -.3 ? 1 : 0); this.tail.set([V(H.x - .1, H.y, 0), V(H.x - .34, H.y - .04 + a * .2, .03 + w), V(H.x - .56, H.y - .2 + a * .6, .05 + w * 2), V(H.x - .66, H.y - .46 + a * 1.1, .05 + w * 3)], [[.05, .05], [.11, .11], [.13, .13], [.03, .03]]); }
}
Object.assign(RIGS, { wolf: Wolf });
Object.assign(HAT, { wolf: [-.06, .34, 0, .9] });
const beat = T => t => { let a = T[0]; for (const q of T) if (t >= q[0]) a = q; return a; };
const WON = beat([[0, 'win1', 120, .7], [44, 'win2', 200, .6], [80, 'win3', 170, .55], [122, 'win4', 220, .6], [160, 'win', 110, .55]]), ACT = beat([[0, 's3w', 130, .7], [30, 's3i', 170, .7], [56, 's3s', 700, .65], [72, 's3i', 200, .7], [92, 's3s', 760, .6], [106, 's3h', 120, .7], [122, 's3p', 600, .5], [133, 's3t', 200, .6], [141, 's3k', 500, .6], [158, 'win4', 200, .6], [168, 's3o', 800, .45], [182, 'stun', 160, .6]]);
/* hits are counted from the first. Huff and puff: in, out, in, out, in, out, and a long one in */
BEATS.wolf = { win: t => { const a = WON(t); return { key: a[1], k: a[2], z: a[3], own: 1 }; }, s3: t => { const a = ACT(t); return { key: a[1], k: a[2], z: a[3] }; },
  s1: (t, m) => { const q = t - m.su; return q < -3 ? { key: 's1w', k: 190, z: .7 } : q < 9 ? { key: 's1s', k: 800, z: .65 } : null; },
  s2: (t, m) => { const q = t - m.su; if (q < -12) return { key: 's2w', k: 150, z: .8 }; if (q < -3) return { key: 's2h', k: 200, z: .7 }; if (q < 27) { const r = (q + 3) % 12; return r < 8 ? { key: 's2s', k: 800, z: .7 } : { key: 's2b', k: 460, z: .8 }; } return q < 39 ? { key: 's2c', k: 260, z: .7 } : q < 53 ? { key: 's2p', k: 800, z: .65 } : null; } };
/* being the other one in somebody's ending: the rows every two legged fighter shares */
for (const k of Object.keys(POSES.count)) if (/^f[a-z]/.test(k) && !POSES.wolf[k] && ['puppet', 'gorgon', 'rider', 'squatch'].every(r => POSES[r][k])) POSES.wolf[k] = POSES.count[k];
