/* The slips (SLIPS in fighters.js), pose by pose. switch.js moves the bodies, this page only says how they stand.
   Every pass has five of its own: wind up, push, extreme, follow through, settle. T counts from the press: 0 to 5 is held breath, the two change places at 24, control is back at 39.
   The one who is passed has looks of his own for each of them. He is any body with two arms, or a bird. */
import { POSES } from './poses.js'; import './poses2.js';
Object.assign(POSES.squatch, {
  sldip: { hy: .62, hx: -.06, lean: .5, head: -.5, fx: .55, fy: 1.2, bx: -.6, by: .75, twist: .3, sq: .86, ffx: .34, fbx: -.4, eye: 1.2 },
  slgrab: { hy: .98, hx: .1, lean: .3, head: -.1, fx: -.35, fy: .95, bx: .8, by: 1.6, twist: -.35, sq: 1.06, ffx: .24, ffy: .04, fbx: -.4, fby: .1, eye: 1.1 },
  sltop: { hy: 1.0, hx: -.16, lean: .62, head: -.35, fx: .55, fy: 1.5, bx: .1, by: .6, twist: -.35, sq: 1, ffx: .36, ffy: .62, fbx: -.62, fby: .72, eye: 1.3, jaw: .4 },
  sldrop: { hy: 1.02, lean: .06, head: .3, fx: .55, fy: 2.0, bx: -.5, by: 2.05, twist: 0, sq: 1.1, ffx: .28, ffy: .06, fbx: -.24, fby: .16, eye: 1.4, jaw: .5 },
  slthud: { hy: .5, lean: .52, head: -.35, fx: .62, fy: .42, bx: -.3, by: .5, twist: 0, sq: .76, ffx: .48, fbx: -.48, eye: .7 }
});
Object.assign(POSES.rider, {
  sldip: { hy: .68, lean: .16, head: .1, fx: .3, fy: 1.42, bx: .22, by: 1.42, twist: 0, sq: .86, ffx: .24, fbx: -.24 },
  slthrow: { hy: 1.02, lean: .2, hx: .12, fx: .66, fy: 2.2, bx: .4, by: 2.24, twist: 0, sq: 1.12, ffx: .14, ffy: .1, fbx: -.16, fby: .1 },
  slstroll: { hy: .94, lean: -.14, fx: -.22, fy: .98, bx: -.28, by: .95, twist: 0, sq: 1.02 },
  slcatch: { hy: .74, lean: .06, fx: .5, fy: 1.5, bx: .46, by: 1.42, twist: 0, sq: .9, ffx: .32, fbx: -.32 },
  slon: { hy: .98, lean: -.05, head: .1, fx: .24, fy: 1.86, bx: .1, by: 1.86, twist: 0, sq: 1.04, ffx: .16, fbx: -.2 }
});
Object.assign(POSES.gorgon, {
  sldip: { hy: .66, hx: -.12, lean: .5, head: -.5, fx: .3, fy: .9, bx: -.35, by: .8, twist: .2, sq: .84, eye: 1.2 },
  slpour: { hy: .44, hx: .12, lean: 1.22, head: -1.15, fx: -.62, fy: .62, bx: -.72, by: .5, twist: .1, sq: .92, eye: 1.3 },
  slround: { hy: .5, hx: .06, lean: 1.0, head: -1.0, fx: .5, fy: .7, bx: -.8, by: .9, twist: -.6, yaw: -.5, sq: .94, eye: 1.1 },
  slrear: { hy: 1.14, hx: .02, lean: -.2, head: .1, fx: .55, fy: 2.0, bx: -.42, by: 1.9, twist: 0, sq: 1.12, eye: 1.4 },
  sldraw: { hy: .94, lean: .02, head: .12, fx: .3, fy: 1.2, bx: -.14, by: 1.05, twist: -.3, sq: .97, eye: .75 },
  /* Medusa throws everything from the coil: the hips slide back, the ribs wind round, the arm goes last and the head stays level over it */
  L1w: { twist: -1, lean: -.3, hx: -.22, hy: .84, head: .2, fx: -.2, fy: 1.5, bx: .5, by: 1.34, eye: .7, sq: .96 }, L1s: { twist: 1.3, lean: .5, hx: .24, hy: .94, head: -.3, fx: 1.15, fy: 1.46, bx: -.4, by: 1.2, sq: 1.04, eye: 1.25 },
  /* she does not hop. She pours herself back over her own tail and leaves her hands for last */
  back: { hx: -.16, hy: .93, lean: -.14, head: .08, fx: .66, fy: 1.46, bx: -.3, by: 1.3, twist: .55, eye: 1.3, sq: 1.02 },
  /* she guards with a shoulder and the crook of an arm, sunk on the coil, one eye over it. Dazed, she goes round like a charmed snake with nobody playing */
  block: { hx: -.16, hy: .8, lean: -.16, twist: .95, head: .26, yaw: -.1, fx: .36, fy: 1.7, bx: -.3, by: 1.02, bz: .1, ffx: .3, fbx: -.4, eye: .7, sq: .97 },
  stun: { lean: .1, head: .42, hx: -.04, hy: .84, fx: .22, fy: .86, bx: -.26, by: .94, twist: .25, eye: .45 },
  /* won: she coils down over folded hands, goes up with both arms, and ends with one hand to a favourite snake */
  win1: { hy: .78, lean: .24, head: .24, hx: -.05, fx: .3, fy: 1.24, bx: .22, by: 1.16, twist: .2, eye: .5, sq: .94 }, win: { hy: 1.04, lean: -.26, head: -.16, hx: -.06, fx: .42, fy: 2.1, bx: -.5, by: 2.02, twist: .1, eye: 1.1, sq: 1.06 }, win3: { hy: .97, lean: -.1, head: .04, hx: -.06, fx: .12, fy: 1.84, bx: -.4, by: 1.04, twist: .5, eye: .7 },
  /* she goes in with the back hand already drawn behind her, so the medium at the end of it has a wind up */
  dash: { lean: .36, hx: .08, hy: .78, head: -.22, fx: .66, fy: 1.5, bx: -.66, by: 1.56, twist: 1.05, eye: 1.15, sq: .98 },
  /* the heavy is a snake rearing. First she turns away and drops, then she winds down into the coil with one hand held out to measure him and the other low behind her. Let go, all of it comes up through the fist, runs on over her head, and sinks back */
  charge: { hy: .8, hx: -.18, lean: -.24, head: .24, twist: .95, fx: .6, fy: 1.5, bx: -.5, by: 1.2, eye: .8, sq: .96 }, charge2: { hy: .6, hx: -.26, lean: -.3, head: .3, twist: 1.5, fx: .78, fy: 1.5, bx: -.78, by: .92, eye: .7, sq: .93 },
  Hs: { hy: 1, hx: .36, lean: .5, head: -.36, twist: -1.45, bx: 1.15, by: 1.28, bz: -.08, fx: -.62, fy: 1.14, sq: 1.1, eye: 1.5 }, Hf: { hy: 1.14, hx: .2, lean: -.04, head: -.16, twist: -1.7, bx: .62, by: 2.24, fx: -.62, fy: .96, sq: 1.1, eye: 1.3 }, Hg: { hy: .84, hx: -.06, lean: .2, head: .06, twist: -.35, bx: .42, by: 1.22, fx: .3, fy: 1.1, sq: .95, eye: .9 },
  /* the medium: the whole back of her goes round after the hand, the hand goes on across and down, and she rolls back up with a shoulder to him */
  Mw: { lean: -.28, hx: -.2, hy: .82, head: .28, bx: -.74, by: 1.7, fx: .62, fy: 1.46, twist: 1.35, eye: .8, sq: .96 }, Ms: { lean: .68, hx: .33, hy: .96, head: -.4, bx: 1.26, by: 1.42, bz: -.05, twist: -1.5, fx: -.64, fy: 1.5, sq: 1.06, eye: 1.35 },
  Mf: { lean: .66, hx: .26, hy: .84, head: -.3, bx: .82, by: .82, bz: -.34, twist: -1.8, fx: -.7, fy: 1.72, eye: 1.1 }, Mg: { lean: -.1, hx: -.06, hy: .94, head: .14, bx: .24, by: .98, twist: -.75, fx: .1, fy: 1.5, eye: .8 },
  /* the up: face to the ceiling and hands back, then the brow comes down with every snake behind it. She bows right through it and throws it all back again */
  Uw: { lean: -.56, head: -.72, hx: -.22, hy: .84, fx: .46, fy: 1.02, bx: .2, by: .96, eye: 1, sq: 1.02 }, Us: { lean: .68, head: .78, hx: .28, hy: 1.04, fx: -.58, fy: 1.5, bx: -.7, by: 1.62, eye: .3, sq: 1.06 },
  Uf: { lean: .92, head: .9, hx: .18, hy: .84, fx: -.5, fy: 1.74, bx: -.66, by: 1.86, eye: .5, sq: .96 }, Ug: { lean: -.3, head: -.34, hx: -.1, hy: 1, fx: .3, fy: 1.36, bx: .02, by: 1.72, twist: .2, eye: .8, sq: 1.03 },
  Ew: { lean: -.36, hx: -.18, hy: .86, head: .34, twist: 1.35, bx: -.74, by: 1.72, fx: .56, fy: 1.5, ffx: .3, eye: .7 }, Es: { lean: .68, hx: .34, hy: 1, head: -.4, twist: -1.4, bx: 1.34, by: 1.32, bz: -.1, fx: -.6, fy: 1.4, ffx: .45, fbx: -.5, sq: 1.08, eye: 1.5 },
  /* Side Eye: her hands come up over her eyes, she winds back behind them, and then they are open */
  s1c: { hy: .84, lean: .2, head: .22, hx: -.04, fx: .3, fy: 1.66, bx: .24, by: 1.62, twist: .1, eye: .1, sq: .95 }, s1w: { hy: .92, lean: -.34, head: .3, hx: -.14, fx: .1, fy: 1.84, bx: 0, by: 1.8, twist: -.3, eye: .08, sq: 1.02 },
  s1s: { hy: 1, lean: .46, hx: .18, head: -.24, eye: 2, fx: .34, fy: 1.02, bx: -.5, by: 1.06, twist: .25, sq: 1.06 }, s1f: { hy: .96, lean: .2, hx: .06, head: -.3, eye: 1.3, fx: .5, fy: 1.24, bx: -.36, by: 1.32, twist: -.3 },
  /* Bad Hair Day: hands down, hair does it. Left, right, left, right, and one from behind her own back */
  s2c: { hy: .78, lean: .34, head: .4, fx: .1, fy: .86, bx: -.25, by: .88, twist: .3, eye: .6, sq: .92 }, s2w: { lean: -.44, head: -.34, hy: .88, hx: -.16, fx: -.2, fy: 1.2, bx: -.55, by: 1.25, twist: -.5, eye: 1.3 },
  s2s: { lean: .58, head: .5, hx: .17, hy: .95, fx: -.3, fy: 1.2, bx: -.5, by: 1.28, twist: .2, eye: .5 }, s2l: { lean: .04, head: .05, yaw: .55, hx: -.02, hy: 1, fx: .1, fy: 1.1, bx: -.45, by: 1.5, twist: .75, eye: 1.1 }, s2k: { lean: .04, head: .05, yaw: -.5, hx: -.02, hy: 1, fx: -.2, fy: 1.5, bx: -.2, by: 1.1, twist: -.75, eye: 1.1 },
  s2r: { lean: -.6, head: -.55, hx: -.24, hy: .84, fx: .1, fy: 1.5, bx: -.7, by: 1.5, twist: -.2, eye: 1.5, sq: 1.02 }, s2f: { lean: -.2, head: -.3, hx: -.04, hy: 1, fx: .3, fy: 1.8, bx: -.35, by: 1.2, twist: .3, eye: .8, sq: 1.03 },
  /* Garden Statue: a long breath behind both hands, one look, a good look at the work, and a finger */
  s3c: { hy: .8, lean: .26, head: .3, fx: .34, fy: 1.6, bx: .26, by: 1.58, eye: .1, sq: .94 }, s3w: { hy: 1.02, lean: -.16, head: .18, hx: -.06, fx: .18, fy: 1.8, bx: .08, by: 1.8, twist: -.15, eye: .08, sq: 1.04 }, s3l: { hy: .9, lean: -.36, head: .34, hx: -.16, fx: .36, fy: 1.5, bx: -.1, by: 1.5, twist: -.4, eye: .2 },
  s3s: { hy: 1.02, lean: .36, head: -.2, hx: .16, fx: .5, fy: 1.05, bx: -.6, by: 1.2, twist: .3, eye: 2, sq: 1.07 }, s3win: { hy: .98, lean: -.2, head: .1, hx: -.12, fx: .32, fy: 1.58, bx: .1, by: 1.12, twist: .35, eye: .9 }, s3f: { hy: .92, lean: -.14, head: .12, hx: -.1, fx: -.02, fy: 1.56, bx: -.2, by: 1.1, twist: -.7, eye: .8 },
  s3b: { hy: 1, lean: .32, head: -.16, hx: .14, fx: 1.25, fy: 1.58, bx: -.45, by: 1.12, twist: .9, eye: 1.2, sq: 1.03 }, s3win2: { hy: 1, lean: -.22, head: -.12, hx: -.1, fx: .1, fy: 1.72, bx: -.42, by: 1.16, twist: -.35, eye: .75 }
});
Object.assign(POSES.puppet, {
  /* Rasputin has one speed and a great deal behind it: a slow shoulder, an open hand, and feet that stay where he put them */
  L1w: { twist: -.65, lean: -.1, hx: -.1, hy: .94, head: .12, fx: -.06, fy: 1.62, bx: .42, by: 1.26, eye: 1.1 }, L1s: { twist: 1.2, lean: .34, hx: .16, hy: .92, head: -.18, fx: 1.14, fy: 1.5, bx: -.32, by: 1.14, ffx: .34, fbx: -.42, eye: 1.45 },
  L2w: { twist: 1.15, lean: -.06, hx: -.12, hy: .94, head: .1, bx: -.5, by: 1.62, fx: .5, fy: 1.34, eye: 1.1 }, L2s: { twist: -1.25, lean: .42, hx: .18, hy: .91, head: -.24, bx: 1.16, by: 1.46, bz: -.1, fx: -.28, fy: 1.16, ffx: .36, fbx: -.46, eye: 1.45 },
  /* he gives ground one long step at a time, a palm up between them, and never leans away */
  back: { hx: -.12, hy: .92, lean: .1, head: -.02, fx: .68, fy: 1.66, bx: -.02, by: 1.2, twist: -.35, ffx: .44, ffy: .16, fbx: -.3, fby: .05, y: .03, eye: 1.35 },
  /* he does not cover up. One open palm, held out like a man stopping a cab, the other hand on his heart, and he looks bored */
  block: { hx: -.06, hy: .96, lean: -.06, twist: .6, head: .04, fx: .62, fy: 1.58, bx: .2, by: 1.2, bz: -.02, ffx: .32, fbx: -.38, eye: .6, wrist: .9 }, blocked: { hx: -.14, hy: .9, lean: -.18, twist: .35, head: .2, fx: .42, fy: 1.56, bx: .18, by: 1.2, ffx: .36, fbx: -.46, eye: 1.35 },
  /* dazed, he goes round like a skittle that will not go over. Thrown, he flies as he falls: a plank with its eyes open */
  stun: { lean: -.1, head: .2, hx: 0, hy: .95, fx: .26, fy: .86, bx: -.12, by: .86, twist: 0, ffx: .2, fbx: -.24, eye: 1.5 }, air: { rot: .95, lean: -.04, head: .14, hy: 1, fx: .24, fy: .84, bx: -.08, by: .84, ffx: .1, ffy: .06, fbx: -.06, fby: .03, eye: 1.4, twist: 0 }, splat: { rot: .08, lean: -.1, hx: -.2, head: -.2, fx: .5, fy: 1.72, bx: -.2, by: 1.66, bz: .3, ffx: .2, ffy: .1, fbx: -.1, fby: .08, sq: .92, eye: 1.5 },
  /* won: he strokes the beard, thinks about it, opens both arms, and then folds his hands as if it had nothing to do with him */
  win1: { hy: .95, lean: .12, head: .2, hx: -.02, fx: .24, fy: 1.5, bx: .12, by: 1.16, twist: .2, eye: .55 }, win: { hy: 1.02, lean: -.2, head: -.04, hx: -.06, fx: .78, fy: 1.78, bx: -.66, by: 1.74, twist: .1, eye: 1.7, sq: 1.03 }, win3: { hy: .98, lean: -.06, head: .08, fx: .3, fy: 1.24, bx: .22, by: 1.16, twist: .1, eye: .8 },
  /* held back, he tips over backward like a plank, chin down, still looking, and does not fall. Let go, the plank comes the other way */
  charge: { hy: .96, hx: -.2, lean: -.46, head: .5, twist: -.6, bx: -.52, by: 1.92, fx: .42, fy: 1.56, ffx: .46, ffy: .1, fbx: -.42, sq: 1.02, eye: 1.4 }, Hs: { hy: .84, hx: .36, lean: .72, head: -.46, twist: 1.1, bx: 1.04, by: .68, fx: .2, fy: 1.5, ffx: .5, fbx: -.55, sq: 1.04, eye: 1.75 },
  Mw: { lean: .1, hx: -.08, hy: .9, head: .06, bx: -.56, by: 1.66, fx: .5, fy: 1.4, twist: 1.1, eye: 1.1 }, Ms: { lean: .6, hx: .26, hy: .88, head: -.34, bx: 1.18, by: 1.4, bz: -.05, twist: -1.2, fx: -.4, fy: 1.2, ffx: .55, fbx: -.55, eye: 1.5 },
  /* The Stare: he bows over folded hands, straightens, and only then looks up */
  s1c: { hy: .92, lean: .3, head: .34, fx: .34, fy: 1.36, bx: .3, by: 1.3, eye: .25, sq: .98 }, s1w: { hy: 1.01, lean: -.16, head: .24, hx: -.08, fx: -.16, fy: 1.84, bx: -.3, by: 1.84, eye: .2, sq: 1.03 }, s1s: { hy: .96, lean: .38, hx: .16, head: -.2, fx: .86, fy: 1.84, bx: .82, by: 1.62, eye: 1.75, sq: 1.03 }, s1f: { hy: .95, lean: .26, hx: .1, head: -.06, fx: .66, fy: 1.46, bx: .5, by: 1.34, eye: 1.5 },
  /* Bad Wine: a long pull at the bottle, the cup after it, the second one off the other hand, and a sleeve across the mouth */
  s2w: { bx: .52, by: 2.12, lean: -.16, head: -.46, fx: .1, fy: 1.1, hy: .98, hx: -.02, eye: .5 }, s2u: { bx: -.66, by: 1.82, lean: -.2, hx: -.14, hy: .93, fx: .55, fy: 1.5, twist: 1.2, head: .18, eye: 1.2 }, s2s: { bx: 1.14, by: 1.52, lean: .44, hx: .2, hy: .92, twist: -1.1, fx: -.3, fy: 1.2, head: -.24, eye: 1.5, ffx: .36, fbx: -.44 },
  s2h: { fx: -.5, fy: 1.8, lean: -.02, hx: -.04, hy: .95, bx: .5, by: 1.3, twist: -.9, head: .1, eye: 1.3 }, s2b: { fx: 1.14, fy: 1.58, lean: .46, hx: .2, hy: .92, twist: 1.15, bx: -.4, by: 1.2, head: -.26, eye: 1.5, ffx: .36, fbx: -.44 }, s2o: { fx: .3, fy: 1.84, lean: -.04, hy: .99, bx: .1, by: 1.1, head: .12, twist: .3, eye: .8 },
  /* Back From The River: the ice goes, and he goes with it, quite calm, one hand up to the last */
  s3w: { hy: .9, lean: .2, head: .4, fx: .6, fy: 1.0, bx: -.55, by: 1.0, eye: 1.2, ffx: .26, fbx: -.3 }, s3d: { hy: 1, lean: -.06, head: .04, fx: .3, fy: 2.16, bx: .2, by: 1.2, eye: 1.1, sq: 1.02 }, s3s: { hy: 1.03, lean: .04, head: -.14, hx: .1, fx: .82, fy: 2.28, bx: .36, by: 2.34, eye: 1.8, sq: 1.1 }, s3h: { hy: .98, lean: -.16, head: .1, fx: .4, fy: 2.3, bx: .1, by: 2.3, eye: 1.6 },
  s3g: { hy: 1, lean: -.34, head: .26, hx: -.2, fx: .1, fy: 2.3, bx: -.25, by: 2.34, eye: 1.5, twist: 0, sq: 1.05 }, s3b: { hy: .84, lean: .7, hx: .3, head: -.36, fx: 1.2, fy: .8, bx: 1.2, by: .95, eye: 1.8, ffx: .44, fbx: -.5, sq: .98 }, s3win: { hy: 1.01, lean: -.1, head: -.08, fx: .2, fy: 1.3, bx: .16, by: 1.24, eye: 1.6 },

  slstand: { hy: .98, hx: .04, lean: -.12, head: .12, fx: -.18, fy: 1.0, bx: -.3, by: 1.0, twist: 0, sq: 1.04, ffx: .16, fbx: -.18, eye: 1.3 },
  sltake: { hy: .97, hx: -.05, lean: -.2, head: .34, fx: -.2, fy: 1.0, bx: -.32, by: 1.0, twist: 0, sq: .96, ffx: .18, fbx: -.24, eye: 1.0 },
  slwalk: { hy: 1.0, lean: .02, head: .1, fx: -.24, fy: 1.02, bx: -.34, by: 1.02, twist: 0, sq: 1.03, yaw: .3, eye: 1.35 },
  slloom: { hy: 1.02, lean: .3, head: .06, fx: -.24, fy: 1.05, bx: -.34, by: 1.05, twist: 0, sq: 1.02, ffx: .2, fbx: -.2, eye: 1.5 },
  slbrush: { hy: 1.0, lean: .02, head: .2, fx: -.24, fy: 1.05, bx: .2, by: 1.66, twist: .35, sq: 1.02, ffx: .2, fbx: -.24, eye: .8 },
  slflick: { hy: 1.0, lean: -.08, head: .16, fx: -.24, fy: 1.05, bx: .56, by: 1.02, twist: -.15, sq: 1.0, ffx: .2, fbx: -.24, eye: 1.2 }
});
Object.assign(POSES.count, {
  slwide: { hy: 1.0, lean: -.1, head: .06, fx: .5, fy: 1.95, bx: -.6, by: 1.8, twist: 0, fan: .3, eye: 1.3, brow: 1.6, stoop: 0, sq: 1.06 },
  slwrap: { hy: .92, lean: .06, head: .12, fx: .3, fy: 1.5, bx: .34, by: 1.62, twist: -.5, fan: 0, eye: 1.2, brow: 1.5, stoop: 0, sq: .97 },
  slveil: { hy: .66, lean: .1, head: .14, fx: .2, fy: 1.3, bx: .2, by: 1.36, twist: -.3, fan: 0, eye: .8, stoop: 0, sq: .9 },
  slup: { hy: .98, lean: .02, head: .06, fx: .42, fy: 1.62, bx: .3, by: 1.7, twist: -.3, fan: .3, eye: 1.3, brow: 1.6, stoop: 0, sq: 1.02 },
  slflare: { hy: 1.04, lean: -.12, head: -.16, fx: .75, fy: 1.75, bx: -.75, by: 1.7, twist: 0, fan: 1.2, jaw: .4, eye: 1.1, brow: 1.7, stoop: 0, sq: 1.03 },
  slbow: { hy: .95, lean: .3, head: .1, fx: .2, fy: 1.35, bx: -.5, by: 1.25, twist: 0, fan: .4, eye: .6, brow: 1, stoop: .2, sq: .97 }
});
for (const k in POSES) if ('fx' in (POSES[k].idle || {}) || POSES[k].slams && !('nx' in POSES[k].slams)) Object.assign(POSES[k], {
  slflat: { hy: .56, hx: .08, lean: .5, head: .5, fx: .72, fy: .95, bx: -.6, by: 1.05, twist: 0, sq: .8, eye: 1.8, jaw: .7, ffx: .3, fbx: -.34 },
  slrub: { hy: .88, lean: .16, hx: .04, head: .3, fx: .26, fy: 1.78, bx: .08, by: 1.74, twist: 0, eye: .8, jaw: .3, ffx: .2, fbx: -.24 },
  slgape: { hy: .96, lean: -.24, hx: .04, head: -.6, fx: .4, fy: 1.95, bx: -.34, by: 1.05, twist: 0, eye: 1.8, jaw: .8, ffx: .22, fbx: -.26 },
  slspin: { hy: .94, lean: .3, hx: -.04, head: .55, fx: .5, fy: 1.72, bx: -.4, by: 1.68, twist: 0, sq: 1.03, eye: 1.6, jaw: .5, ffx: .22, fbx: -.24 },
  slfist: { hy: .62, lean: .86, hx: -.12, head: .3, fx: .34, fy: .78, bx: .2, by: .7, twist: 0, sq: .92, eye: 1.5, jaw: .5, ffx: .2, fbx: -.24 },
  slpeer: { hy: .78, lean: .56, hx: -.1, head: .5, fx: .42, fy: .98, bx: .1, by: .92, twist: 0, sq: .94, eye: 1.5, jaw: .3, ffx: .26, fbx: -.28 },
  slhuh: { hy: .92, lean: -.1, head: -.35, fx: .3, fy: 1.8, bx: -.3, by: .9, twist: 0, eye: 1.4, jaw: .4, ffx: .2, fbx: -.2 }
});
for (const k in POSES) if (POSES[k].slams && 'nx' in POSES[k].slams) Object.assign(POSES[k], {
  slflat: { hy: .46, lean: .1, nx: .5, ny: .62, head: .3, beak: .5, eye: 1.8, wx: -.6, wy: .8, wo: .6, sq: .8 },
  slrub: { hy: .66, lean: .1, nx: .46, ny: 1.2, head: .35, beak: .15, eye: .8, wx: -.5, wy: 1.0, wo: .3 },
  slgape: { hy: .74, lean: -.16, nx: .02, ny: 1.72, head: -.7, beak: .5, eye: 1.8, wx: -.6, wy: 1.1, wo: .4 },
  slspin: { hy: .74, lean: .1, nx: .4, ny: 1.2, head: .8, beak: .4, eye: 1.6, wx: -.4, wy: 1.45, wo: .6, sq: 1.02 },
  slfist: { hy: .58, lean: .12, nx: .5, ny: .82, head: .7, beak: .35, eye: 1.5, wx: .3, wy: .9, wo: .2, sq: .92 },
  slpeer: { hy: .6, lean: .2, nx: .62, ny: .9, head: .6, beak: .15, eye: 1.5, wx: -.55, wy: .95, wo: .3, sq: .94 },
  slhuh: { hy: .72, lean: -.06, nx: .2, ny: 1.6, head: -.4, beak: .25, eye: 1.4, wx: -.6, wy: 1.0, wo: .25 }
});
/* The blows of the two big ones, every one in five poses of its own: w winds up, s is the blow, f is what the swing does after it has landed, g is how he puts himself back together.
   The Horseman fights like a swordsman with no sword: long lines, one arm out in front and the other thrown behind him, and the head always a little late.
   Bigfoot has no hurry in him: the weight goes back first, then all of it arrives, and it takes him a moment to get it back. */
Object.assign(POSES.rider, {
  dash: { lean: .44, hx: .04, hy: .83, head: -.26, twist: .5, fx: .46, fy: 1.28, bx: -.52, by: .98, bz: .12, eye: .7 },
  back: { lean: -.16, hx: -.06, hy: 1, twist: .7, fx: .5, fy: 1.5, bx: -.42, by: 1.42, head: .1, ffx: .4, ffy: .28, fbx: -.08, fby: .18, y: .1, eye: 1.2 },
  block: { hx: -.1, hy: .82, lean: -.16, twist: .75, head: .14, fx: .46, fy: 1.66, bx: .36, by: 1.26, bz: .14, ffx: .36, fbx: -.42, eye: 1 },
  /* hit, the hands let go of what they were doing: up and open, and then one of them holds the pumpkin on */
  snap: { lean: -.05, head: -.2, hx: -.02, hy: .96, twist: .2, eye: .15, fx: .58, fy: 1.72, bx: .08, by: 1.5, bz: .3 },
  reel: { lean: -.16, head: .26, hx: -.2, hy: .84, twist: -.7, fx: .34, fy: 1.66, bx: -.42, by: 1.16, bz: .2, ffx: .2, ffy: .05, fbx: -.5, eye: .15 },
  win: { hx: -.02, hy: .98, lean: -.14, twist: .35, head: -.2, fx: .46, fy: 2.3, bx: .14, by: .98, bz: .34, ffx: .24, fbx: -.24, sq: 1.02 },
  L1w: { hx: -.1, lean: -.14, twist: -.6, head: .16, yaw: .14, fx: .1, fy: 1.58, bx: .02, by: 1.14, eye: .7 },
  L1s: { hx: .13, hy: .88, lean: .32, twist: 1.05, head: -.2, fx: 1.16, fy: 1.5, bx: -.42, by: 1.08, bz: .14, ffx: .46, fbx: -.42 },
  L1f: { hx: .12, hy: .85, lean: .36, twist: 1.35, head: .14, yaw: .1, fx: .74, fy: .98, fz: .16, bx: -.5, by: 1.28, bz: .12, ffx: .46, fbx: -.42, jaw: .3 },
  L1g: { hx: -.05, lean: -.05, twist: .1, head: -.1, fx: .36, fy: 1.08, bx: -.04, by: 1.1 },
  L2w: { hx: -.06, lean: -.08, twist: .95, head: .14, yaw: -.14, fx: .5, fy: 1.24, bx: -.5, by: 1.62, eye: .7 },
  L2s: { hx: .02, hy: .86, lean: .2, twist: -.15, head: -.2, fx: -.36, fy: 1.1, fz: -.1, bx: 1.16, by: 1.46, bz: -.1, ffx: .44, fbx: -.5, yaw: -.75 },
  L2f: { hx: .1, hy: .82, lean: .28, twist: -.3, head: .05, yaw: -.75, fx: -.44, fy: 1.32, bx: .66, by: .84, bz: -.16, ffx: .44, fbx: -.5, jaw: .3 },
  L2g: { hx: -.03, lean: .0, twist: -.05, head: -.14, fx: .3, fy: 1.2, bx: .14, by: .9 },
  L3w: { hx: -.1, hy: .98, lean: -.2, twist: -.1, head: .2, fx: .4, fy: 1.5, bx: -.2, by: 1.4, ffx: .16, ffy: .56, eye: .7 },
  L3s: { hx: .06, hy: 1, lean: -.44, twist: .5, head: .28, fx: -.1, fy: 1.24, bx: -.56, by: 1.5, ffx: 1.22, ffy: 1.05 },
  L3f: { hx: .06, hy: .97, lean: -.2, twist: .3, head: .05, fx: .2, fy: 1.1, bx: -.46, by: 1.3, ffx: .66, ffy: .46, jaw: .3 },
  L3g: { hx: .06, hy: .82, lean: .24, twist: .3, head: -.24, fx: .42, fy: 1.12, bx: -.1, by: 1.02, ffx: .44, ffy: .06, fbx: -.34 },
  Ew: { hx: -.14, hy: .98, lean: -.38, twist: 1.3, head: .26, fx: .58, fy: 1.62, bx: -.5, by: 2.14, ffx: .34, ffy: .2, eye: .6 },
  Es: { hx: 0.12, hy: 0.86, lean: .46, twist: -.35, head: -.4, fx: -.52, fy: 1.32, fz: -.1, bx: 1.26, by: 1.42, bz: -.1, ffx: .6, fbx: -.52, sq: 1.04, yaw: -.62 },
  Ef: { hx: 0.2, hy: 0.78, lean: .64, twist: -.55, head: -.25, yaw: -.7, fx: -.66, fy: 1.66, bx: .66, by: .46, bz: -.2, ffx: .6, fbx: -.52, jaw: .5 },
  Eg: { hx: .02, hy: .86, lean: .1, twist: -.1, head: -.28, fx: .38, fy: 1.02, bx: .16, by: .86, ffx: .34, fbx: -.34, jaw: .2 },
  Mw: { hx: -.12, hy: .84, lean: -.04, twist: -.9, head: .08, fx: -.1, fy: 1.2, bx: -.3, by: 1.5, eye: .7 },
  Ms: { hx: .3, hy: .75, lean: .46, twist: 1.25, head: -.28, fx: 1.3, fy: 1.3, bx: -.8, by: 1.72, bz: .1, ffx: .68, fbx: -.58 },
  Mf: { hx: .2, hy: .8, lean: .28, twist: 1.5, head: .08, yaw: .12, fx: .86, fy: 1.66, fz: .12, bx: -.72, by: 1.3, ffx: .6, fbx: -.5, jaw: .35 },
  Mg: { hx: -.04, hy: .9, lean: -.04, twist: .1, head: -.14, fx: .4, fy: 1.2, bx: -.1, by: 1.08, ffx: .32, fbx: -.3 },
  Uw: { hx: -.04, hy: .74, lean: .3, twist: 1, head: -.1, fx: .5, fy: 1.5, bx: -.42, by: .66, ffx: .34, fbx: -.36, sq: .95, eye: .7 },
  Us: { hx: .08, hy: 1.02, lean: -.06, twist: -.7, head: -.24, fx: -.3, fy: 1.05, bx: 1.2, by: 2.3, ffx: .5, fbx: -.4, fby: .08, sq: 1.05, yaw: -.3 },
  Uf: { hx: .06, hy: 1.0, lean: -.24, twist: -1, head: -.05, yaw: -.32, fx: -.4, fy: 1.2, bx: .34, by: 2.3, bz: -.2, ffx: .42, fbx: -.36, jaw: .35 },
  Ug: { hx: 0, hy: .85, lean: .14, twist: -.2, head: -.2, fx: .36, fy: 1.14, bx: .24, by: 1.2, ffx: .32, fbx: -.32 },
  Dw: { hx: -.08, hy: .76, lean: .1, twist: 1.35, head: .06, fx: .5, fy: 1.4, bx: -.66, by: 1.46, eye: .7 },
  Ds: { hx: .16, hy: .62, lean: .6, twist: -1.3, head: -.3, fx: -.46, fy: 1.3, bx: 1.45, by: .5, ffx: .6, fbx: -.55 },
  Df: { hx: .14, hy: .64, lean: .5, twist: -1.65, head: .1, yaw: -.1, fx: -.55, fy: 1.5, bx: .74, by: .62, bz: -.3, ffx: .58, fbx: -.52, jaw: .3 },
  Dg: { hx: -.02, hy: .8, lean: .14, twist: -.1, head: -.16, fx: .36, fy: 1.06, bx: .06, by: .88, ffx: .36, fbx: -.36 },
  charge: { hx: -.18, hy: .77, lean: -.32, twist: 1.25, head: .26, yaw: .1, fx: .66, fy: 1.34, bx: -.66, by: 1.98, ffx: .4, fbx: -.42, sq: .93, eye: .55 }, charge2: { hx: -.3, hy: .68, lean: -.46, twist: 1.55, head: .36, yaw: .14, fx: .8, fy: 1.5, bx: -.86, by: 1.84, ffx: .48, fbx: -.46, sq: .89, eye: .42 },
  Hs: { hx: .16, hy: .76, lean: .42, twist: -.95, head: -.2, fx: -.6, fy: 1.5, fz: -.1, bx: 1.24, by: 1.2, bz: -.08, ffx: .62, fbx: -.56, sq: 1.05, yaw: -.14 },
  Hf: { hx: .24, hy: .66, lean: .7, twist: -1.35, head: .3, fx: -.74, fy: 1.76, bx: .74, by: .32, bz: -.24, ffx: .62, fbx: -.56, sq: .97, jaw: .6 },
  Hg: { hx: .04, hy: .84, lean: .18, twist: -.2, head: -.34, fx: .34, fy: .98, bx: .18, by: .84, ffx: .36, fbx: -.36, jaw: .3 },
  spinw: { hx: -.04, hy: .74, lean: .16, twist: 1.7, head: .12, fx: .42, fy: 1.46, bx: -.56, by: 1.2, ffx: .34, fbx: -.38, eye: .7 },
  spins: { hx: .28, hy: .9, lean: .36, twist: -1.7, head: -.16, fx: -.66, fy: 1.5, bx: 1.06, by: 1.34, y: .12, ffx: .5, ffy: .14, fbx: -.44, fby: .1 },
  spinf: { hx: .2, hy: .74, lean: .42, twist: -2, head: .2, fx: -.7, fy: 1.2, bx: .7, by: 1.0, bz: -.3, ffx: .54, fbx: -.5, sq: .95, jaw: .5 },
  sping: { hx: .02, hy: .88, lean: .06, twist: -.2, head: -.2, fx: .4, fy: 1.1, bx: .1, by: .92 },
  s1w: { hx: -.12, hy: .84, lean: -.2, twist: 1.3, head: .2, fx: .62, fy: 1.5, bx: -.62, by: 1.5, ffx: .36, ffy: .1, eye: .6 },
  s1s: { hx: .2, hy: .84, lean: .44, twist: -1.2, head: -.1, fx: -.46, fy: 1.15, bx: 1.1, by: 1.72, ffx: .56, fbx: -.5 },
  s1f: { hx: .2, hy: .8, lean: .5, twist: -1.5, head: 0, fx: -.5, fy: 1.36, bx: .8, by: 1.1, bz: -.1, ffx: .56, fbx: -.5 },
  s1g: { hx: -.04, hy: .94, lean: -.06, twist: .2, head: -.1, fx: .3, fy: 1.72, bx: .2, by: 1.7, jaw: .3 },
  s2w: { hx: -.06, hy: 1, lean: -.2, twist: .4, head: -.24, fx: .5, fy: 2.28, bx: -.16, by: 1.0, bz: .2, jaw: .7 },
  s2s: { hx: .1, hy: .9, lean: .22, twist: .9, head: -.14, fx: 1.16, fy: 1.66, bx: -.5, by: 1.2, ffx: .44, fbx: -.4 },
  s2b: { hx: .04, hy: .96, lean: .0, twist: -.5, head: -.2, fx: .36, fy: 2.1, bx: .5, by: 1.24, ffx: .38, fbx: -.36 },
  s2f: { hx: 0, hy: .9, lean: .16, twist: .7, head: .1, fx: .8, fy: 1.1, bx: -.3, by: 1.05, jaw: .4 },
  s2g: { hx: -.04, hy: .96, lean: -.08, twist: .1, head: -.12, fx: .34, fy: 1.12, bx: .06, by: .96, jaw: .2 }
});
Object.assign(POSES.squatch, {
  dash: { hx: .06, hy: .74, lean: .5, head: -.55, twist: .5, fx: .62, fy: .74, bx: -.4, by: .74, eye: .8 },
  back: { hx: -.1, hy: .92, lean: -.1, twist: .2, head: -.1, fx: .5, fy: 1.45, bx: .1, by: 1.3, ffx: .4, ffy: .24, fbx: -.1, fby: .14, y: .08, eye: 1.2 },
  block: { hx: -.1, hy: .78, lean: .02, twist: .2, head: -.05, fx: .5, fy: 1.5, bx: .44, by: 1.34, bz: .1, ffx: .38, fbx: -.42, eye: 1 },
  L1w: { hx: -.12, hy: .84, lean: .06, twist: -.8, head: .1, yaw: .14, fx: -.22, fy: 1.3, bx: .4, by: .95, eye: .8 },
  L1s: { hx: 0.02, hy: .86, lean: 0.28, twist: 1.0, head: -.2, fx: 1.2, fy: 1.35, bx: -.3, by: .9, ffx: .44, fbx: -.4 },
  L1f: { hx: .14, hy: .82, lean: .42, twist: 1.5, head: .06, yaw: .14, fx: .7, fy: 1.06, fz: .26, bx: -.42, by: 1.0, ffx: .44, fbx: -.4, jaw: .2 },
  L1g: { hx: -.04, hy: .9, lean: .18, twist: .2, head: -.1, fx: .36, fy: .88, bx: .2, by: .82 },
  L2w: { hx: -.12, hy: .96, lean: -.08, twist: .8, head: -.12, fx: .44, fy: 1.1, bx: -.24, by: 1.95, ffx: .32, ffy: .1, eye: .8 },
  L2s: { hx: 0, hy: 0.84, lean: 0.3, twist: -.34, head: -0.16, fx: -0.1, fy: .95, bx: 1.15, by: .94, ffx: .46, fbx: -.44, yaw: -.52 },
  L2f: { hx: 0.1, hy: 0.76, lean: 0.52, twist: -0.75, head: -0.16, fx: -.3, fy: 1.05, bx: .66, by: .42, bz: -.1, ffx: .46, fbx: -.44, sq: .94, jaw: .2, yaw: -0.3 },
  L2g: { hx: 0, hy: .86, lean: .3, twist: -.1, head: -.3, fx: .36, fy: .9, bx: .26, by: .72 },
  Ew: { hx: -.2, hy: .82, lean: -.14, twist: 1.5, head: .14, yaw: -.14, fx: .56, fy: 1.2, bx: -.66, by: 1.36, ffx: .36, ffy: .14, fbx: -.44, eye: .6 },
  Es: { hx: 0.06, hy: 0.86, lean: 0.26, twist: -.5, head: -0.1, fx: -.46, fy: 0.9, bx: 1.26, by: 1.22, bz: -.08, ffx: .62, fbx: -.5, sq: 1.04, yaw: -.62 },
  Ef: { hx: 0.14, hy: .84, lean: 0.2, twist: -1.05, head: 0, yaw: -0.34, fx: -.5, fy: 1.05, bx: .6, by: 1.72, bz: -.3, ffx: .6, fbx: -.48, jaw: .6 },
  Eg: { hx: .04, hy: .8, lean: .42, twist: -.3, head: -.42, fx: .36, fy: .84, bx: .34, by: .8, ffx: .36, fbx: -.36, sq: .95, jaw: .3 },
  Mw: { hx: -.12, hy: .76, lean: .3, twist: -1.05, head: -.1, yaw: .1, fx: -.36, fy: 1.0, bx: .36, by: 1.04, eye: .8 },
  Ms: { hx: .14, hy: .78, lean: .44, twist: 1.1, head: -0.18, fx: 1.22, fy: 1.24, bx: -.5, by: .92, ffx: .54, fbx: -.48 },
  Mf: { hx: .2, hy: .86, lean: .22, twist: 1.75, head: 0, yaw: .14, fx: .56, fy: 1.72, fz: .24, bx: -.5, by: 1.0, ffx: .5, fbx: -.44, jaw: .3 },
  Mg: { hx: 0, hy: .82, lean: .36, twist: .3, head: -.34, fx: .42, fy: .84, bx: .22, by: .8, sq: .96 },
  Uw: { hx: -.1, hy: .98, lean: -.3, twist: .1, head: -.24, fx: .02, fy: 2.3, bx: -.18, by: 2.3, ffx: .34, ffy: .12, sq: 1.06, eye: .8 },
  Us: { hx: .02, hy: .92, lean: .34, twist: 0, head: -.24, fx: 1.12, fy: 1.1, bx: 1.05, by: 1, ffx: .46, fbx: -.42, sq: 1.02, yaw: -.42 },
  Uf: { hx: .12, hy: .64, lean: .7, twist: 0, head: -.44, fx: .74, fy: .46, bx: .62, by: .42, ffx: .46, fbx: -.42, sq: .9, jaw: .4, yaw: -.14 },
  Ug: { hx: 0, hy: .82, lean: .44, twist: 0, head: -.44, fx: .46, fy: .72, bx: .34, by: .7, sq: .98 },
  Df: { hx: .12, hy: .66, lean: .5, twist: .2, head: -.3, ffx: .76, ffy: .06, fbx: -.4, fx: .66, fy: 1.2, bx: -.5, by: 1.1, sq: .88, jaw: .4 },
  Dg: { hx: .02, hy: .84, lean: .32, twist: 0, head: -.3, fx: .44, fy: .86, bx: .2, by: .8 },
  /* the near fist goes up and behind, clear of his own brown outline, while the far hand measures the distance */
  charge: { hx: -.12, hy: .8, lean: -.06, twist: .8, head: .02, yaw: -.04, fx: .72, fy: 1.3, bx: -.36, by: 1.86, ffx: .44, ffy: .08, fbx: -.44, sq: .96, eye: .5 },
  charge2: { hx: -.2, hy: .7, lean: -.16, twist: 1.1, head: .1, yaw: -.06, fx: .8, fy: 1.42, bx: -.46, by: 1.8, ffx: .5, fbx: -.48, sq: .9, eye: .42, jaw: .35 },
  Hs: { hx: .12, hy: .84, lean: .36, twist: -.25, head: -.2, fx: 1.12, fy: 1.36, bx: 1.2, by: 1.1, ffx: .62, fbx: -.58, sq: 1.06, yaw: -.44 },
  Hf: { hx: .24, hy: .92, lean: .34, twist: 0, head: -.16, fx: .8, fy: 1.84, bx: .72, by: 1.74, ffx: .6, fbx: -.54, sq: 1.04, jaw: .7 },
  Hg: { hx: .04, hy: .78, lean: .46, twist: .1, head: -.46, fx: .44, fy: .78, bx: .3, by: .72, ffx: .38, fbx: -.38, sq: .94, jaw: .4 },
  slams: { hx: .14, hy: .7, lean: .68, twist: 0, head: -.42, yaw: -.16, fx: 1.05, fy: .42, bx: 1, by: .46, ffx: .5, fbx: -.45, sq: .94 },
  slamf: { hx: .2, hy: .58, lean: .86, twist: 0, head: -.6, yaw: -.14, fx: .84, fy: .16, bx: .72, by: .16, ffx: .5, fbx: -.45, sq: .86, jaw: .5 },
  slamg: { hx: .04, hy: .78, lean: .5, twist: 0, head: -.46, fx: .46, fy: .66, bx: .34, by: .64, jaw: .3 },
  blocked: { hx: -.26, hy: .8, lean: -.28, twist: .4, head: .2, fx: .5, fy: 1.85, bx: -.1, by: 1.75, ffx: .34, ffy: .16, fbx: -.5, eye: 1.3, sq: 1.02 },
  snap: { lean: .1, head: -.85, hx: -.02, hy: .9, sq: 1.05, fx: .62, fy: 1.5, bx: .06, by: 1.34, bz: .3, eye: .15 },
  reel: { lean: -.42, head: .22, hx: -.24, hy: .8, sq: .9, twist: -.6, fx: .5, fy: 1.3, bx: -.4, by: .9, bz: .22, ffx: .3, ffy: .1, fbx: -.5, eye: .15 },
  win: { hx: 0, hy: .94, lean: -.16, twist: 0, head: -.26, yaw: -.22, fx: .5, fy: 1.95, bx: -.62, by: 1.86, bz: .16, ffx: .32, fbx: -.32 },
  s1w: { hx: -.06, hy: .84, lean: -.2, twist: .1, head: -.26, fx: .22, fy: 2.25, bx: -.06, by: 2.28, ffx: .36, fbx: -.36 },
  s1s: { hx: .1, hy: .9, lean: .4, twist: 0, head: -.3, yaw: -.18, fx: 1.1, fy: 1.36, bx: 1.02, by: 1.08, ffx: .5, fbx: -.44, sq: 1.04 },
  s1f: { hx: .2, hy: .7, lean: .76, twist: 0, head: -.5, fx: .66, fy: .62, bx: .56, by: .56, ffx: .5, fbx: -.44, sq: .92, jaw: .3 },
  s1g: { hx: 0, hy: .9, lean: .2, twist: .2, head: -.24, fx: .42, fy: .9, bx: .3, by: .82 },
  s2w: { hx: -.14, hy: .7, lean: .62, head: -.46, twist: .3, fx: -.1, fy: .9, bx: -.4, by: .86, sq: .94, eye: .6 },
  s2s: { hx: .2, hy: .8, lean: .62, head: -.42, twist: 1, fx: .86, fy: 1.2, bx: -.4, by: .95, ffx: .34, fbx: -.16, fby: .36 },
  s2b: { hx: .08, hy: .84, lean: .44, head: -.34, yaw: -.3, twist: -.5, bx: 1.05, by: 1.02, fx: -.34, fy: .95, ffx: .34, ffy: .36, fbx: -.2 },
  s2f: { hx: .12, hy: .66, lean: .6, head: -.5, yaw: -.16, twist: 0, fx: .6, fy: .6, bx: -.1, by: .6, ffx: .48, fbx: -.44, sq: .9, jaw: .5 },
  s2g: { hx: 0, hy: .86, lean: .34, head: -.36, twist: 0, fx: .42, fy: .86, bx: .26, by: .78 }
});
/* what each of them wears when: [until T, pose, spring, damping] */
export const SHOW = {
  bigfoot: { me: [[4, 'sldip', 640, .7], [10, 'slgrab', 900, .7], [21, 'sltop', 620, .7], [28, 'sldrop', 620, .6], [33, 'slthud', 1500, .5], [99, 'idle', 240, .55]], foe: [[9, 'Ms', 700, .8], [24, 'slflat', 1300, .5], [29, 'dkyelp', 800, .45], [99, 'slrub', 240, .6]] },
  horseman: { me: [[5, 'sldip', 640, .7], [12, 'slthrow', 1100, .5], [27, 'slstroll', 300, .7], [33, 'slcatch', 800, .5], [38, 'slon', 620, .6], [99, 'idle', 260, .6]], foe: [[10, 'Ms', 700, .8], [30, 'slgape', 330, .65], [99, 'slhuh', 260, .6]] },
  medusa: { me: [[5, 'sldip', 640, .7], [14, 'slpour', 620, .7], [23, 'slround', 420, .7], [31, 'slrear', 420, .5], [38, 'sldraw', 380, .6], [99, 'idle', 260, .6]], foe: [[9, 'Ms', 700, .8], [31, 'slspin', 420, .5], [99, 'slhuh', 260, .6]] },
  rasputin: { me: [[5, 'slstand', 640, .8], [10, 'sltake', 1300, .45], [28, 'slwalk', 320, .8], [31, 'slbrush', 900, .7], [34, 'slflick', 1500, .5], [36.5, 'slbrush', 1200, .7], [40, 'slflick', 1500, .5], [99, 'idle', 240, .6]], foe: [[9, 'Ms', 700, .8], [32, 'slfist', 460, .62], [99, 'slhuh', 260, .6]] },
  dracula: { me: [[4, 'slwide', 900, .7], [8, 'slwrap', 620, .7], [27, 'slveil', 520, .7], [31, 'slup', 900, .7], [35, 'slflare', 560, .5], [39, 'slbow', 420, .6], [99, 'idle', 260, .6]], foe: [[10, 'Ms', 700, .8], [30, 'slpeer', 420, .6], [99, 'slhuh', 260, .6]] }
};
