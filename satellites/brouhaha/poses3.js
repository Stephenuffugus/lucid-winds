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
  sldraw: { hy: .94, lean: .02, head: .12, fx: .3, fy: 1.2, bx: -.14, by: 1.05, twist: -.3, sq: .97, eye: .75 }
});
Object.assign(POSES.puppet, {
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
/* what each of them wears when: [until T, pose, spring, damping] */
export const SHOW = {
  bigfoot: { me: [[4, 'sldip', 640, .7], [10, 'slgrab', 900, .7], [21, 'sltop', 620, .7], [28, 'sldrop', 620, .6], [33, 'slthud', 1500, .5], [99, 'idle', 240, .55]], foe: [[9, 'Ms', 700, .8], [24, 'slflat', 1300, .5], [29, 'dkyelp', 800, .45], [99, 'slrub', 240, .6]] },
  horseman: { me: [[5, 'sldip', 640, .7], [12, 'slthrow', 1100, .5], [27, 'slstroll', 300, .7], [33, 'slcatch', 800, .5], [38, 'slon', 620, .6], [99, 'idle', 260, .6]], foe: [[10, 'Ms', 700, .8], [30, 'slgape', 330, .65], [99, 'slhuh', 260, .6]] },
  medusa: { me: [[5, 'sldip', 640, .7], [14, 'slpour', 620, .7], [23, 'slround', 420, .7], [31, 'slrear', 420, .5], [38, 'sldraw', 380, .6], [99, 'idle', 260, .6]], foe: [[9, 'Ms', 700, .8], [31, 'slspin', 420, .5], [99, 'slhuh', 260, .6]] },
  rasputin: { me: [[5, 'slstand', 640, .8], [10, 'sltake', 1300, .45], [28, 'slwalk', 320, .8], [31, 'slbrush', 900, .7], [34, 'slflick', 1500, .5], [36.5, 'slbrush', 1200, .7], [40, 'slflick', 1500, .5], [99, 'idle', 240, .6]], foe: [[9, 'Ms', 700, .8], [32, 'slfist', 460, .62], [99, 'slhuh', 260, .6]] },
  dracula: { me: [[4, 'slwide', 900, .7], [8, 'slwrap', 620, .7], [27, 'slveil', 520, .7], [31, 'slup', 900, .7], [35, 'slflare', 560, .5], [39, 'slbow', 420, .6], [99, 'idle', 260, .6]], foe: [[10, 'Ms', 700, .8], [30, 'slpeer', 420, .6], [99, 'slhuh', 260, .6]] }
};
