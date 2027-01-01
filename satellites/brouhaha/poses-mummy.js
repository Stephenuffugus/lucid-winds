/* The Mummy: how he stands and moves, and the plain body he wears until the clay one is here.
   Everything starts with two folded arms, a hand on each shoulder, and comes back to them. One arm opens, the other one stays where it was put:
   he does nothing with two hands that can be done with one. Head above 0 looks down. He never walks with both arms held out. */
import * as THREE from './vendor/three.module.min.js';
import { RIGS, HAT, GAIT, ball, eyes, vec as V } from './rigs.js';
import { Doll } from './rigs2.js';
import './rigs3.js';
import { BASE_POSE, POSES, up, upright, BEATS } from './poses.js';
import './poses2.js';
import { SHOW } from './poses3.js';
import './finishshow.js';

GAIT.wrap = { near: .14, late: .5, high: .035, lift: .17, top: .05, len: .11, slow: .1, lead: .03, toe: .15, land: .3, sink: .012, trip: .05, run: 1 };   // small, quick and level: he was wrapped at the knees for a long time

/* the two folded arms, by themselves: F is the far one, N the near one */
const F = { fx: .2, fy: 1.56, fz: .25 }, N = { bx: .25, by: 1.44, bz: -.22 }, BOTH = { ...F, ...N };
BASE_POSE.wrap = Object.assign({}, upright, { hy: 1.0, lean: .02, head: .06, twist: .16, ...BOTH, ffx: .17, fbx: -.19, wrist: .1, jaw: 0, brow: 0 });
POSES.wrap = Object.assign({}, up, {
  idle: {},
  /* leaning like a post that is being carried. Back: one neat step, and a hand up for a moment, please */
  dash: { lean: .44, hx: .1, hy: .95, head: -.3, twist: .1, ...BOTH, ffx: .38, fbx: -.42 }, back: { lean: -.16, hx: -.1, hy: 1.02, ...N, fx: .62, fy: 1.72, fz: 0, ffx: .3, ffy: .12, fbx: -.2, fby: .05, y: .03, head: .2, eye: 1.2, twist: .3 },
  /* both forearms up in front, upright and side by side, like a closed door with a sign on it */
  block: { hx: -.08, hy: .95, lean: -.06, fx: .42, fy: 1.88, fz: .16, bx: .46, by: 1.76, bz: -.06, head: .26, twist: 0, ffx: .28, fbx: -.36, eye: .8, wrist: .1 },
  blocked: { hx: -.24, hy: .88, lean: -.3, fx: .22, fy: 1.9, fz: .16, bx: .26, by: 1.76, bz: -.04, head: .44, twist: .1, ffx: .3, fbx: -.5, eye: .35, sq: .95 },
  /* one: the far arm opens like a drawer and the loose end at the wrist snaps. The other arm has not moved */
  L1w: { ...N, fx: -.02, fy: 1.66, fz: .42, twist: -.55, lean: -.08, head: .1 }, L1s: { ...N, fx: 1.16, fy: 1.74, fz: .06, twist: .95, lean: .2, hx: .1, head: -.04, ffx: .36, fbx: -.3 },
  /* two: the near arm, from the hip and upward, palm last */
  L2w: { ...F, bx: -.5, by: 1.02, bz: .1, twist: .9, lean: .02, head: .06 }, L2s: { ...F, bx: 1.16, by: 1.5, bz: -.08, twist: -1, lean: .24, hx: .12, head: .02, ffx: .38, fbx: -.34 },
  /* three: the far arm straight up, then straight down. A stamp */
  L3w: { ...N, fx: .18, fy: 2.34, fz: 0, twist: .1, lean: -.1, head: -.22, hy: 1.03 }, L3s: { ...N, fx: 1.0, fy: 1.2, fz: .05, twist: .6, lean: .36, hx: .14, hy: .92, head: -.12, ffx: .42, fbx: -.36, sq: .97 },
  /* four: both of them at once, outward from the chest, as one opens a pair of curtains on somebody */
  L4w: { fx: .06, fy: 1.5, fz: .46, bx: .1, by: 1.4, bz: -.44, twist: 0, lean: .16, head: .3, hy: .94 }, L4s: { fx: 1.1, fy: 1.62, fz: -.2, bx: 1.08, by: 1.42, bz: .2, twist: 0, lean: .2, hx: .16, hy: 1, head: -.14, ffx: .44, fbx: -.38, sq: 1.03 },
  /* carry the one: one finger, low, and then up it goes into the next column */
  Uw: { ...F, hy: .82, lean: .42, bx: .34, by: .66, bz: 0, twist: .4, head: -.1, ffx: .32, fbx: -.32 }, Us: { ...F, hy: 1.06, lean: -.06, hx: .1, bx: .84, by: 2.26, bz: -.04, twist: -.7, head: -.3, ffx: .32, fbx: -.24, sq: 1.05 },
  /* the gate: the near arm is folded flat, and the elbow goes first, and then the whole of it swings open */
  Mw: { ...F, hy: .96, bx: -.06, by: 1.6, bz: -.5, twist: 1.25, lean: .04, hx: -.06, head: .12, ffx: .26, fbx: -.34 }, Ms: { ...F, bx: 1.1, by: 1.56, bz: .02, twist: -1.2, lean: .3, hx: .24, hy: .95, head: 0, ffx: .54, fbx: -.48 },
  /* the last of the combo: stamped twice and filed, the whole man bending at the hips */
  Ew: { fx: .1, fy: 2.28, fz: .1, bx: .02, by: 2.2, bz: -.1, lean: -.26, hx: -.1, hy: 1.04, twist: 0, head: -.1, ffx: .26, fbx: -.3 }, Es: { fx: 1.06, fy: 1.34, fz: .1, bx: 1.1, by: 1.26, bz: -.1, lean: .6, hx: .26, hy: .86, twist: 0, head: -.34, ffx: .58, fbx: -.5, sq: 1.03 },
  /* the big one: he winds himself up like a wet towel, slowly, chin over his shoulder, and then all of it comes undone at once */
  charge: { hx: -.12, hy: .86, lean: .08, twist: 1.75, fx: .14, fy: 1.3, fz: .36, bx: -.34, by: 1.24, bz: -.34, yaw: -.55, head: .24, ffx: .24, fbx: -.3, eye: .7, sq: .95 }, Hs: { hx: .3, hy: .98, lean: .28, twist: -1.5, bx: 1.24, by: 1.4, bz: 0, fx: -.72, fy: 1.66, fz: -.3, head: -.08, ffx: .58, fbx: -.5, sq: 1.05 },
  /* stamped. Out comes the pen from behind his ear, and down it goes at the bottom of the page */
  signw: { hy: .98, lean: -.08, hx: -.06, fx: -.1, fy: 2.06, fz: 0, bx: .6, by: 1.44, bz: -.1, twist: -.5, head: .36, eye: .7, ffx: .26, fbx: -.3 }, signs: { hy: .88, lean: .48, hx: .24, fx: 1.12, fy: 1.24, fz: .08, bx: .3, by: 1.3, bz: -.04, twist: .8, head: .1, ffx: .56, fbx: -.46, sq: .97 },
  shovew: { lean: -.1, hy: .94, hx: -.08, ...BOTH, twist: 0, ffx: .28, fbx: -.3 }, shoves: { lean: .42, hx: .24, hy: .95, fx: 1.1, fy: 1.6, fz: .06, bx: 1.08, by: 1.42, bz: -.04, twist: 0, head: -.04, ffx: .54, fbx: -.48, sq: 1.03 },
  sweepw: { ...F, hy: .84, lean: .3, twist: .8, bx: -.5, by: .8, ffx: .28, fbx: -.36 }, sweeps: { ...F, hy: .8, lean: .58, twist: -1, bx: 1.04, by: .5, bz: -.05, hx: .1, head: -.2, ffx: .48, fbx: -.48 },
  spinw: { hy: .92, twist: 1.6, lean: .06, ...BOTH }, spins: { hy: 1, twist: -1.6, lean: .22, hx: .24, bx: 1.06, by: 1.44, fx: -.6, fy: 1.5, head: .04, ffx: .46, fbx: -.46 },
  thrustw: { ...N, fx: -.3, fy: 1.5, lean: -.14, twist: -.9 }, thrusts: { ...N, fx: 1.3, fy: 1.54, lean: .36, hx: .28, twist: 1.1, ffx: .6, fbx: -.5 },
  lurew: { ...N, lean: -.1, hy: 1.02, head: .26, fx: .66, fy: 1.5, twist: .3, eye: 1.4, brow: 1 },
  /* the counter. He has the fist by the wrist and looks into it. Then the band goes round, and round, and he pulls the knot tight with both hands */
  cw: { ...N, hy: .99, lean: -.12, hx: -.4, fx: .5, fy: 1.5, fz: .2, bx: .42, by: 1.04, bz: .3, twist: .25, head: .42, eye: 1.2, brow: 1, ffx: 0, fbx: -.64 }, cs: { hy: .97, lean: -.16, hx: -.34, fx: .8, fy: 1.74, fz: -.14, bx: .78, by: 1.18, bz: .14, twist: 0, head: .4, eye: .8, brow: 1, ffx: .08, fbx: -.62 },
  /* the three big ones */
  s1w: { hy: .97, lean: -.06, hx: -.08, fx: .4, fy: 1.7, fz: .14, bx: .42, by: 1.34, bz: -.12, twist: 0, head: .3, ffx: .26, fbx: -.34, eye: .8 }, s1s: { hy: .95, lean: .34, hx: .18, fx: 1.12, fy: 1.66, fz: .04, bx: 1.08, by: 1.44, bz: -.04, twist: 0, head: -.1, ffx: .52, fbx: -.46, sq: 1.03 }, s1b: { hy: .92, lean: -.34, hx: -.14, fx: .44, fy: 1.5, fz: .2, bx: .18, by: 1.3, bz: -.1, twist: .5, head: .28, ffx: .44, fbx: -.5, eye: .7 },
  s2w: { hy: .98, lean: .04, hx: -.06, fx: .44, fy: 1.84, fz: .3, bx: .5, by: 1.52, bz: -.06, twist: -.2, head: .46, eye: 1.3, ffx: .24, fbx: -.3 }, s2s: { hy: .97, lean: -.1, hx: .02, bx: 1.14, by: 1.58, bz: -.06, fx: .48, fy: 1.68, fz: .2, twist: -.7, head: .02, eye: .5, ffx: .44, fbx: -.44, sq: 1.02 }, s2b: { hy: .95, lean: .02, hx: .08, bx: 1.08, by: 1.72, bz: -.06, fx: .6, fy: 1.58, fz: .2, twist: -.8, head: .16, eye: .9, ffx: .48, fbx: -.42, sq: .98 },
  /* the account: the two hands are the two pans. Up, down, a long look, and the sum */
  s3w: { hy: 1.03, lean: -.06, hx: 0, fx: .62, fy: 1.5, fz: -.34, bx: .58, by: 1.5, bz: .34, twist: 0, head: .2, ffx: .18, fbx: -.18 }, s3s: { hy: 1.0, lean: -.02, hx: 0, fx: .62, fy: 1.94, fz: -.3, bx: .6, by: 1.06, bz: .32, twist: 0, head: .3, yaw: .35, eye: 1.3, ffx: .18, fbx: -.18 }, s3b: { hy: 1.0, lean: -.02, hx: 0, fx: .62, fy: 1.1, fz: -.3, bx: .6, by: 1.9, bz: .32, twist: 0, head: .1, yaw: -.35, eye: 1.3, ffx: .18, fbx: -.18 },
  s3c: { hy: 1.0, lean: .06, hx: 0, fx: .5, fy: 1.5, fz: .1, bx: .46, by: 1.34, bz: -.1, twist: .2, head: .48, eye: .6, ffx: .18, fbx: -.18 }, s3d: { hy: .9, lean: .5, hx: .2, ...N, fx: 1.1, fy: 1.3, fz: .04, twist: .7, head: -.1, ffx: .5, fbx: -.44, sq: .97 },
  /* struck, he takes it all in one piece, like a plank, and his arms come unfolded, which annoys him more */
  snap: { ...BOTH, lean: -.04, head: -.66, yaw: .3, hx: -.06, hy: 1.0, eye: 1.5, jaw: .5, twist: .1 }, reel: { lean: -.42, head: .16, yaw: .3, hx: -.2, hy: .95, twist: -.5, fx: .7, fy: 1.8, fz: -.1, bx: .6, by: 1.5, bz: .2, eye: .25, jaw: .5, ffx: .32, ffy: .1, fbx: -.44 }, reel2: { lean: -.38, head: -.26, yaw: -.45, hx: -.2, hy: .94, twist: .6, fx: .6, fy: 1.36, fz: .1, bx: .66, by: 1.84, bz: .1, eye: .25, jaw: .5, ffx: .32, ffy: .1, fbx: -.44 },
  hit: { lean: -.5, head: -.36, hx: -.14, hy: .97, fx: .78, fy: 1.9, fz: -.14, bx: .7, by: 1.74, bz: .2, eye: .15, jaw: .6, fbx: -.42, ffx: .32, ffy: .14 }, hit2: { lean: .3, head: .34, hx: -.24, hy: .88, twist: -.3, fx: .42, fy: 1.16, fz: .2, bx: .36, by: 1.06, bz: -.14, ffx: .2, fbx: -.48, eye: .15, jaw: .5 },
  fell: { lean: .44, head: .3, hx: -.42, hy: .9, y: .14, fx: .9, fy: 1.5, bx: .8, by: 1.36, bz: .1, ffx: .36, ffy: .22, fbx: .14, fby: .14, twist: .1, eye: .1, jaw: .7, sq: .97 },
  air: { rot: 1.05, lean: -.16, fx: .8, fy: 1.96, bx: .5, by: 2.06, bz: .1, ffx: .44, ffy: .32, fbx: .12, fby: .24, head: -.24, eye: .15, jaw: .6 }, splat: { rot: .12, lean: -.1, hx: -.18, fx: .36, fy: 2.1, fz: -.2, bx: .24, by: 2.02, bz: .3, head: -.4, sq: .9, ffx: .3, ffy: .16, fbx: -.05, fby: .16, eye: .1 },
  stun: { lean: .2, hy: .97, hx: 0, head: .5, fx: .2, fy: .86, fz: 0, bx: .14, by: .8, twist: .2, eye: .45, jaw: .3 },
  /* felled he lies exactly as he lay for three thousand years, and he comes up the same way, in one piece, like a lid */
  down: { rot: 1.52, y: .22, hx: 0, hy: 1.02, lean: 0, ...BOTH, ffx: .05, ffy: .05, fbx: -.05, fby: .03, head: 0, eye: .08, twist: 0 },
  rise: { rot: .86, y: .14, hx: 0, hy: 1.02, lean: 0, ...BOTH, ffx: .05, ffy: .05, fbx: -.05, fby: .03, head: .1, eye: 1.3, twist: 0 }, up: { hy: 1, lean: -.1, rot: .12, ...BOTH, head: .2, eye: .8 },
  /* after each blow the band goes on past the place (f), and then the arm is folded away again and the cuff is put straight (g) */
  L1f: { ...N, fx: .96, fy: 1.36, fz: -.16, twist: 1.2, lean: .2, hx: .08, head: .1, ffx: .36 }, L1g: { fx: .36, fy: 1.5, fz: .16, bx: .4, by: 1.34, bz: -.16, twist: .3, lean: .04, head: .36, eye: .7 },
  L2f: { ...F, bx: .86, by: 1.96, bz: -.14, twist: -1.2, lean: .1, hx: .08, head: -.08, ffx: .38, fbx: -.34 }, L2g: { ...F, bx: .42, by: 1.56, bz: -.12, twist: -.2, lean: .02, head: .3, eye: .7 },
  L3f: { ...N, fx: .7, fy: .76, fz: 0, twist: .7, lean: .44, hx: .1, hy: .88, head: -.1, ffx: .42, fbx: -.36, sq: .96 }, L3g: { ...N, fx: .5, fy: 1.3, fz: .1, twist: .3, lean: .12, head: .4, eye: .8 },
  L4f: { fx: .78, fy: 1.74, fz: -.52, bx: .74, by: 1.5, bz: .52, twist: 0, lean: .08, hx: .12, head: -.1, ffx: .42, fbx: -.36 }, L4g: { fx: .34, fy: 1.56, fz: .06, bx: .36, by: 1.42, bz: -.06, twist: 0, lean: .04, head: .26, eye: .8 },
  Uf: { ...F, hy: 1.08, lean: -.14, hx: .04, bx: .48, by: 2.5, bz: -.02, twist: -.5, head: -.44, ffx: .3, fbx: -.22 }, Ug: { ...F, hy: 1.02, lean: -.02, bx: .46, by: 1.9, bz: -.1, twist: 0, head: -.1, eye: 1.2 },
  Mf: { ...F, bx: .72, by: 1.6, bz: .34, twist: -1.5, lean: .2, hx: .18, hy: .95, head: .12, ffx: .5, fbx: -.44 }, Mg: { ...F, bx: .4, by: 1.52, bz: -.02, twist: -.3, lean: .04, head: .28, eye: .8 },
  Ef: { fx: .72, fy: .74, fz: .1, bx: .7, by: .66, bz: -.1, lean: .76, hx: .18, hy: .8, twist: 0, head: -.34, ffx: .56, fbx: -.48, sq: .95 }, Eg: { fx: .5, fy: 1.24, fz: .1, bx: .5, by: 1.18, bz: -.1, lean: .22, twist: 0, head: .34, eye: .7 },
  Hf: { hx: .22, hy: .94, lean: .14, twist: -1.9, bx: .8, by: 1.2, bz: .5, fx: -.86, fy: 1.36, fz: -.1, head: .14, ffx: .54, fbx: -.48 }, Hg: { hy: .98, lean: -.06, twist: -.5, bx: .5, by: 1.3, bz: .1, fx: .1, fy: 1.5, fz: .1, head: .46, eye: .5, ffx: .3, fbx: -.3 },
  signf: { hy: .86, lean: .5, hx: .2, fx: .94, fy: 1.1, fz: .3, bx: .3, by: 1.3, bz: -.04, twist: .5, head: .16, ffx: .54, fbx: -.46 }, signg: { hy: 1, lean: -.04, fx: .2, fy: 2.0, fz: -.06, bx: .5, by: 1.4, bz: -.1, twist: 0, head: .3, eye: .8 },
  s1f: { hy: .93, lean: -.24, hx: -.1, fx: .5, fy: 1.66, fz: -.1, bx: .5, by: 1.3, bz: .1, twist: 0, head: .34, ffx: .4, fbx: -.46, eye: .7 }, s1g: { hy: 1, lean: 0, fx: .34, fy: 1.56, fz: .14, bx: .34, by: 1.4, bz: -.14, twist: .1, head: .3, eye: .8 },
  s2f: { hy: .98, lean: -.04, bx: .7, by: 1.86, bz: -.08, fx: .5, fy: 1.5, fz: .2, twist: -.4, head: .2, eye: 1.1, ffx: .4, fbx: -.38 }, s2g: { ...F, hy: 1, lean: .04, bx: .5, by: 1.56, bz: -.06, twist: -.1, head: .5, eye: .8 },
  /* he has won. He takes the pen from behind his ear, writes it down on his own forearm, reads it back, puts the pen away and folds his arms. He did not enjoy it, but it balances */
  win1: { hy: 1.01, lean: -.02, fx: .06, fy: 2.04, fz: -.04, bx: .5, by: 1.5, bz: -.16, twist: -.1, head: .24, eye: .8 }, win2: { hy: 1.0, lean: .06, fx: .46, fy: 1.66, fz: .18, bx: .46, by: 1.46, bz: -.12, twist: .1, head: .5, eye: .7 },
  win3: { hy: 1.0, lean: .06, fx: .6, fy: 1.6, fz: .2, bx: .46, by: 1.44, bz: -.12, twist: .1, head: .5, eye: .7 }, win4: { ...F, hy: 1.02, lean: -.1, bx: .6, by: 1.72, bz: -.1, twist: .2, head: .2, eye: 1.3 },
  win: { hy: 1.03, lean: -.03, ...BOTH, twist: .3, head: .16, eye: .8 },
  /* the change of sides: he winds himself up, he is gone, and he is over there with his back to them doing up the knot */
  slwind: { hy: .9, twist: 1.7, lean: .08, ...BOTH, yaw: -.4, head: .2, eye: .8, sq: .95 }, slspin: { hy: 1.06, twist: 0, lean: 0, fx: .02, fy: 2.3, fz: .16, bx: .04, by: 2.2, bz: -.16, head: -.1, ffx: .06, fbx: -.06, sq: 1.05 }, slout: { hy: .96, lean: -.12, fx: .7, fy: 1.5, fz: -.3, bx: .66, by: 1.4, bz: .3, twist: 0, ffx: .24, fbx: -.24 },
  slknot: { hy: .98, lean: .06, fx: .3, fy: 1.24, fz: .02, bx: .3, by: 1.16, bz: -.02, twist: 0, head: .56, eye: .7, ffx: .18, fbx: -.18 }, sltug: { hy: 1, lean: -.02, fx: .46, fy: 1.36, fz: -.16, bx: .46, by: 1.28, bz: .16, twist: 0, head: .44, eye: .8, ffx: .18, fbx: -.18 }
});
/* whatever the two men in long clothes can both be asked to do, he can be asked too */
for (const k in POSES.count) if (k in POSES.puppet && !(k in POSES.wrap) && !/~|^(reel|hit)22?$/.test(k)) POSES.wrap[k] = Object.assign({}, POSES.puppet[k]);
SHOW.mummy = { me: [[8, 'slwind', 620, .75], [17, 'slspin', 900, .7], [25, 'slout', 600, .7], [34, 'slknot', 420, .75], [39, 'sltug', 900, .5], [47, 'slknot', 380, .7], [99, 'idle', 200, .7]], foe: [[4, 'Ms', 700, .8], [99, 'slhuh', 260, .6]] };

const BONE = 0xe9dcbb, TEA = 0xcdb184, DARK = 0x8a6d47, TEAL = 0x1f9a94, RUST = 0xb04a2a;
class Wound extends Doll {
  constructor(s, f) {
    super(s, f, { size: 1.14, coat: BONE, sleeve: BONE, leg: BONE, shoe: TEA, hand: TEA, handR: .085, rad: [[.16, .18], [.15, .17], [.18, .23], [.08, .08]], armR: [.075, .07], armL: .43, legL: .5, legR: .085, b: { spine: .54, neck: .17, shoulder: .24, leg: .5 }, up: .27 });
    this.gait = GAIT.wrap; this.tall = .7; const bands = (n, a, b) => u => (u * n % 1) > .78 ? DARK : (u * n | 0) % 2 ? a : b, h = this.head, m = this.mat(BONE), t = this.mat(TEA);
    this.torso.paint(u => u > .2 && u < .34 ? RUST : u > .84 ? TEAL : bands(9, BONE, TEA)(u)); this.arms.forEach(a => a.paint(bands(6, TEA, BONE))); this.legs.forEach(a => a.paint(bands(7, BONE, TEA)));
    const k = ball(.2, m); k.scale.set(.96, 1.34, .9); h.add(k); for (const [y, r, q] of [[.14, .2, .2], [.02, .208, -.24], [-.12, .19, .12]]) { const b = ball(r, t, 0, y, 0, .006); b.scale.set(1, .26, .95); b.rotation.x = q; h.add(b); }
    this.eye = eyes(h, .165, .03, 0, .075, .085, { white: 0xffe2a0, pupil: .5, dark: 0xd98a1e }); const over = ball(.1, m, .13, .04, -.1, .008); over.scale.set(.9, 1, 1.1); h.add(over);
    const pen = ball(.018, this.mat(0x6a8a3a), 0, .1, .2, .008); pen.scale.set(11, 1, 1); pen.rotation.z = .5; h.add(pen);
    this.ends = [0, 1, 2, 3].map(i => this.rope(6, [.6, .6, .5, .74][i], [[.02, .05], [.016, .05], [.012, .04]], i === 3 ? this.mat(RUST) : m, { stiff: .05, grav: 9 })); }
  dangle(dt) { const d = this.f.dir, b = this.b, w = q => this.body.localToWorld(q.clone()), down = V(-.3 * d, -1, 0).normalize(); this.ends[0].update(dt, w(b.HF), down); this.ends[1].update(dt, w(b.HB), down); this.ends[2].update(dt, this.head.localToWorld(V(-.18, .1, .02)), V(-.7 * d, -.6, 0).normalize()); this.ends[3].update(dt, w(V(b.H.x, b.H.y + .1, .2)), down); }
}
Object.assign(RIGS, { wrap: Wound });
Object.assign(HAT, { wrap: [-.05, .28, 0, .85] });
const ACT = [[0, 's3w', 120], [40, 's3c', 120], [64, 's3s', 260], [90, 's3b', 260], [116, 's3c', 180], [130, 's3d', 700], [152, 'idle', 120]];
const WON = [[0, 'win1', 130, .8], [34, 'win2', 160, .7], [44, 'win3', 260, .6], [54, 'win2', 260, .6], [64, 'win3', 260, .6], [74, 'win2', 260, .6], [88, 'win4', 120, .8], [128, 'win1', 150, .8], [152, 'win', 110, .8]];
BEATS.mummy = { win: t => { let a = WON[0]; for (const q of WON) if (t >= q[0]) a = q; return { key: a[1], k: a[2], z: a[3], own: 1 }; }, s3: t => { let a = ACT[0]; for (const q of ACT) if (t >= q[0]) a = q; return { key: a[1], k: a[2], z: a[2] > 400 ? .6 : .72 }; } };
/* being the other one in somebody's ending: the rows every two legged fighter shares */
for (const k of Object.keys(POSES.count)) if (/^f[a-z]/.test(k) && !POSES.wrap[k] && ['puppet', 'gorgon', 'rider', 'squatch'].every(r => POSES[r][k])) POSES.wrap[k] = POSES.count[k];
if (!POSES.wrap.aloft) POSES.wrap.aloft = { hy: 1.0, lean: 0, head: .3, ...BOTH, twist: 0, eye: 1.8, jaw: .4, ffx: .08, ffy: .1, fbx: -.1, fby: .05 };
