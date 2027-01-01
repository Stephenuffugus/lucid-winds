/* The up attack (U), the down attack (D) and the combo hits that only some bodies know. w is the windup, s the strike.
   Keep each one readable as a silhouette: up leaves the head line, down goes under the knee. */
import { POSES } from './poses.js'; import './rigs2.js'; import './rigs3.js';
const add = (k, o) => Object.assign(POSES[k], o);
/* shared by everybody with two arms and two legs. lurew is the breath before a special, puffed is the price of one that hit nothing */
const two = {
  lurew: { lean: -.26, hy: 1.06, sq: 1.08, head: -.22, fx: .34, fy: 1.92, bx: -.42, by: 1.02, twist: -.35, eye: 1.6, ffx: .26, fbx: -.3 },
  puffed: { lean: .72, hy: .78, hx: -.1, head: -.5, fx: .3, fy: .62, bx: .14, by: .6, twist: 0, eye: .5, ffx: .34, fbx: -.3 },
  slamw: { fx: .1, fy: 2.35, bx: -.1, by: 2.4, lean: -.3, hy: 1.02, head: -.3, y: .12, sq: 1.08 }, slams: { fx: 1.05, fy: .42, bx: 1.0, by: .5, lean: .85, hy: .66, hx: .2, head: .2, ffx: .5, fbx: -.45, sq: .94 },
  risew: { hy: .6, lean: .5, fx: .3, fy: .45, bx: .1, by: .5, sq: .88 }, rises: { hy: 1.1, y: .22, lean: -.18, fx: .75, fy: 2.35, bx: .55, by: 2.2, head: -.45, sq: 1.14, ffx: .2, ffy: .3, fbx: -.15, fby: .16 },
  thrustw: { fx: -.15, fy: 1.45, bx: -.3, by: 1.4, lean: -.2, twist: .9 }, thrusts: { fx: 1.42, fy: 1.5, bx: -.45, by: 1.35, lean: .42, hx: .28, twist: 1.1, ffx: .62, fbx: -.52 }
};
for (const k of ['puppet', 'stack', 'granny', 'mime', 'squatch', 'rider', 'gorgon', 'machine', 'flock', 'count']) for (const q in two) if (!POSES[k][q]) POSES[k][q] = two[q];

add('puppet', { lurew: { lean: -.3, hy: 1.05, sq: 1.08, head: .15, fx: .42, fy: 2.2, bx: .24, by: 1.35, twist: 0, eye: 1.7 } });
add('squatch', { lurew: { lean: -.32, hy: 1.04, sq: 1.08, head: -.4, fx: .5, fy: 2.3, bx: -.45, by: 2.3, twist: 0, eye: 1.5 } });
add('rider', { lurew: { lean: -.24, hy: 1.03, sq: 1.06, head: -.1, bx: -.5, by: 2.25, fx: .3, fy: 1.5, twist: .8, eye: 1.5 } });
add('gorgon', { lurew: { lean: -.24, hy: 1.05, sq: 1.08, head: .12, fx: .32, fy: 1.74, bx: -.4, by: 1.05, twist: -.2, eye: 1.5 } });
/* he gathers the cloak up under his eyes, and shoves with both palms */
add('count', { lurew: { hy: 1.05, lean: -.16, head: .1, fx: .48, fy: 1.74, bx: -.34, by: 1.12, twist: .3, fan: .85, eye: 1.5, brow: 1.7, stoop: 0, sq: 1.06, ffx: .26, fbx: -.3 }, puffed: { lean: .74, hy: .8, hx: -.16, head: -.6, fx: .3, fy: .66, bx: .12, by: .64, twist: 0, eye: .45, jaw: .6, brow: .8, stoop: 0, ffx: .3, fbx: -.32 },
  shovew: { lean: -.18, hy: .84, hx: -.1, fx: .16, fy: 1.46, bx: .1, by: 1.38, twist: 0, fan: .4, brow: 1, stoop: .3, ffx: .3, fbx: -.34 }, shoves: { lean: .42, hx: .24, hy: .9, fx: 1.2, fy: 1.5, bx: 1.16, by: 1.36, bz: 0, twist: 0, fan: .95, jaw: .5, stoop: .2, ffx: .56, fbx: -.5, sq: 1.05 } });
add('puppet', { Uw: { fx: .2, fy: 1.1, lean: .1, head: .2 }, Us: { fx: .85, fy: 2.42, bx: -.1, by: 1.1, lean: -.05, head: -.4, twist: .5, eye: 1.6 }, Dw: { ffx: .35, ffy: .85, lean: -.3, bx: -.3, by: 1.6 }, Ds: { ffx: 1.05, ffy: .04, lean: .3, hy: .8, hx: .12, fx: .1, fy: 1.9, bx: -.4, by: 1.7, head: .3 } });
add('stack', { Uw: { bx: -.3, by: 2.4, lean: -.15 }, Us: { fx: 1.0, fy: 2.0, bx: 1.12, by: 1.85, lean: .35, hy: 1.05, head: .2, twist: -.5, sq: 1.1 }, Dw: { ffx: -.2, ffy: .3, hy: .8 }, Ds: { ffx: 1.2, ffy: .22, fbx: -.35, hy: .76, lean: -.3, fx: .1, fy: 1.7, bx: -.3, by: 1.6, sq: .9 } });
add('granny', { Uw: { bx: -.65, by: .8, twist: .9, lean: .1 }, Us: { bx: 1.05, by: 2.3, twist: -1.2, lean: .05, hy: 1, head: -.3, sq: 1.06, fx: .1, fy: 1.1 }, Dw: { ffx: -.25, ffy: .35, lean: .1 }, Ds: { ffx: 1.12, ffy: .3, lean: -.18, fx: .35, fy: 1.4, bx: -.2, by: 1.3, head: .25 } });
add('mime', { Uw: { fx: .6, fy: 1.5, bx: .6, by: 2.2, ffx: .4, ffy: .45, lean: 0 }, Us: { fx: .85, fy: 2.4, bx: .62, by: 1.45, ffx: .1, fbx: .3, fby: .5, y: .16, lean: .05, head: -.4, eye: 1.4, twist: 1 }, Dw: { fx: 1.15, fy: 1.0, bx: 1.05, by: .85, lean: .5 }, Ds: { fx: .35, fy: .7, bx: .1, by: .65, lean: -.35, hx: -.22, hy: .7, ffx: .62, fbx: -.35, head: .2 } });
add('squatch', { Uw: { fx: -.1, fy: 2.5, bx: -.3, by: 2.5, lean: -.35, hy: 1.02, head: -.3 }, Us: { fx: 1.12, fy: 1.2, bx: 1.05, by: 1.1, lean: .6, hx: .2, head: .1, sq: 1.04 }, Dw: { ffx: .5, ffy: 1.05, lean: -.35, fx: .5, fy: 1.7, bx: -.4, by: 1.6 }, Ds: { ffx: .95, ffy: .02, lean: .25, hy: .72, hx: .1, fx: .7, fy: 1.7, bx: -.6, by: 1.5, sq: .9 } });
add('rider', { Uw: { bx: -.3, by: .7, twist: .8, lean: .2 }, Us: { bx: 1.2, by: 2.35, twist: -1, lean: -.08, hx: .12, fx: -.2, fy: 1.1, ffx: .5, fbx: -.45 }, Dw: { bx: -.6, by: 1.5, twist: 1.3, hy: .75 }, Ds: { bx: 1.45, by: .5, twist: -1.3, lean: .6, hy: .62, hx: .15, fx: -.4, fy: 1.2, ffx: .6, fbx: -.55 } });
add('gorgon', { Uw: { lean: -.45, head: -.6, hy: .9 }, Us: { lean: .6, head: .75, hx: .22, hy: 1.02, fx: -.2, fy: 1.2, bx: -.35, by: 1.3, eye: .3, sq: 1.06 }, Dw: { ffx: -.4, twist: .9, lean: .15 }, Ds: { ffx: 1.55, ffy: .12, lean: -.5, hx: -.2, hy: .78, twist: -.7, fx: .5, fy: 1.7, bx: -.3, by: 1.5 } });
add('machine', { Uw: { hy: .72, lean: -.22, sq: .92 }, Us: { fx: 1.0, fy: 2.2, bx: .9, by: 2.1, lean: .12, hy: 1.05, y: .1, sq: 1.06, eye: 1.4 }, Dw: { lean: -.28, fx: .3, fy: .9 }, Ds: { fx: 1.3, fy: .5, bx: 1.25, by: .55, lean: .36, hy: .8, hx: .1, eye: .6 } });
add('flock', { Uw: { hy: .75, fx: .1, fy: .8, bx: -.1, by: .8 }, Us: { fx: 1.0, fy: 2.4, bx: .3, by: 2.5, lean: 0, y: .2, sq: 1.12 }, Dw: { lean: -.1, fx: 0, fy: 2, bx: -.2, by: 2 }, Ds: { lean: .95, hy: .52, hx: .25, fx: 1.4, fy: .45, bx: 1.2, by: .4, fbx: -.6 } });
/* necks and wings. The breath: tall as she goes, chest out, wings on her hips. Out of puff: neck on the floor, wings on her knees */
const bird = {
  lurew: { hy: .9, lean: -.32, nx: .08, ny: 2.1, head: .3, puff: 1.42, wx: -.06, wy: .72, wo: .44, sq: 1.1, eye: .62, ffx: .22, fbx: -.2 },
  puffed: { hy: .62, lean: .36, nx: .82, ny: .8, head: .5, beak: .8, puff: .94, kink: .1, wx: .16, wy: .3, wo: .4, eye: .5, ffx: .22, fbx: -.24 },
  shovew: { hx: -.26, hy: .64, lean: -.32, nx: -.12, ny: 1.52, head: .15, wx: -.3, wy: 1.2, wo: .34, sq: .92, eye: .6 }, shoves: { hx: .2, hy: .8, lean: .32, nx: .16, ny: 1.78, head: -.25, beak: .9, wx: 1.04, wy: 1.2, wo: .1, ffx: .5, fbx: -.45, sq: 1.06, eye: .7 },
  Uw: { wx: -.2, wy: .4, wo: .2, hy: .66, nx: .2, ny: 1.45 }, Us: { wx: .72, wy: 2.05, wo: -.05, nx: .15, ny: 1.85, lean: -.3, y: .1, sq: 1.1, beak: .5 }, Dw: { nx: .1, ny: 1.8, head: -.2 }, Ds: { nx: 1.32, ny: .34, head: .5, beak: 1.1, lean: .42, hy: .66, hx: .1, wx: -.8, wy: 1.3, wo: .4 },
  slamw: { y: .75, nx: .2, ny: 2, head: -.5, wx: -.4, wy: 1.9, wo: .6, lean: -.3, sq: 1.1 }, slams: { y: .05, nx: 1.25, ny: .3, head: .9, wx: .7, wy: .5, wo: .4, lean: .5, hy: .6, beak: 1, sq: .9 },
  sweepw: { nx: -.2, ny: .8, head: .2, hy: .6 }, sweeps: { nx: 1.45, ny: .38, head: .1, beak: .8, lean: .3, hy: .6, hx: .1 }, thrustw: { nx: -.25, ny: 1.6, head: -.2, lean: -.2 }, thrusts: { nx: 1.7, ny: 1.5, head: .05, beak: .4, lean: .3, hx: .2, wx: -.9, wy: 1.2, wo: .3 },
  risew: { hy: .55, nx: .3, ny: 1.1 }, rises: { y: .3, nx: .4, ny: 2.1, wx: .7, wy: 2, lean: -.2, beak: .8, sq: 1.12 }
};
for (const k of ['bird', 'flamingo']) for (const q in bird) POSES[k][q] = bird[q];
add('flamingo', { Uw: { nx: -.2, ny: 1.5, head: -.3 }, Us: { nx: .95, ny: 2.15, head: -.35, beak: .5, lean: .05, wx: -.5, wy: 1.3 }, Dw: { nx: .2, ny: 1.95, head: .1 }, Ds: { nx: 1.25, ny: .28, head: .95, beak: .7, lean: .55, hy: .8, wx: -.8, wy: 1.5, wo: .3 }, flapw: { hy: .6, nx: -.3, ny: 1.2 }, flaps: { hy: .4, hx: -.4, lean: -.6, nx: -.6, ny: .8, wx: .7, wy: .9, beak: .8 } });
/* the block of tofu: all squash */
add('block', { Uw: { sq: .72, fat: .2 }, Us: { sq: 1.42, fat: -.08, y: .12, lean: .18, pup: .8, py: 1.1, poke: .6, mouth: .8, eye: 1.4 }, Dw: { sq: 1.2, y: .25 }, Ds: { sq: .36, fat: .5, hx: .34, eye: .4, mouth: .2 }, slamw: { y: .9, sq: 1.15, rot: -.3, eye: 1.4 }, slams: { sq: .5, fat: .4, hx: .3, lean: .2, mouth: 1 } });
