/* How each fighter FEELS in the hands. This file is why two fighters never play the same.
     chain   how many links before the ender. 3 is slow and heavy, 7 is a flurry
     style   one line for the player
     L U D   the tap, the up attack and the down attack. Anything missing comes from BASE in sim.js
     routes  six combos. The first two are open, the skill tree opens the rest in pairs
   seq: L tap, U up and tap, D down and tap, M swipe in, H hold, B swipe back.
   THE GRAMMAR. The last key says what the combo does, on every fighter, so a new one can be guessed:
     U lifts them. D drops them or breaks their footing. M carries: pulls in, shoves along or goes through.
     H finishes. B gets you out. L is the fighter's own trick. run.mjs checks every line of this file against it.
   If one seq starts with another, the short one flows into the long one. That is how a combo branches.
   on: they are still open after it. Keep every seq as this fighter's own: run.mjs fails if it is shared too widely. */
import { addFx, heal, power, stacks, wipe, emit, stun } from './sim.js';
import { petrify, build, vend, both } from './cast.js';
const c = (seq, name, pose, o) => Object.assign({ seq, name, pose }, o), fx = (k, t, n = 1, self = 0) => ({ k, t, n, self });
const K = { knock: 1, stop: 13 }, GO = { on: 1 };

export const COMBOS = {
  goose: { chain: 5, style: 'In, bite, gone. Drags you around by whatever she can reach.',
    U: { name: 'Wing Slap', su: 7 }, D: { name: 'Ankle Bite', dmg: .8, push: -.15, fx: [Object.assign(fx('bleed', 200), { p: .35 })] },
    routes: [
      c('LLM', 'Neck Hook', 'hook', { push: -.95, hs: 40, dmg: 1, reach: 1.7, ...GO }),
      c('DU', 'Rude Awakening', 'L4', { launch: .235, push: .3, su: 8, dmg: 1.1, ...GO }),
      c('DDB', 'Bite And Run', 'flap', { selfPush: 2.3, hs: 34, push: .5, dmg: 1.2, fx: [fx('bleed', 330, 2)] }),
      c('DUU', 'Takeoff', 'flap', { lift: .165, dmg: 1.4, push: .3, ...GO }),
      c('LLMU', 'Upsy Daisy', 'L4', { launch: .22, push: .25, dmg: 1.2, ...GO }),
      c('MDH', 'Dive Bomb', 'slam', { dmg: 2.3, su: 10, push: .8, ...K, fx: [fx('bleed', 330)] })] },

  rasputin: { chain: 4, style: 'Slow hands, long stares. Every combo wants to end with you on the floor and him feeling better.',
    L: { su: 6, dmg: .92 }, U: { name: 'Blessing', dmg: 1.05, hs: 30 }, D: { name: 'Boot', dmg: 1.1, su: 10, push: .1 },
    routes: [
      c('LU', 'Arise', 'rise', { launch: .215, push: .3, su: 9, dmg: 1.1, ...GO }),
      c('LUD', 'Coffin Nail', 'slam', { dmg: 2, push: .4, ...K, fx: [fx('crack', 360)] }),
      c('DB', 'Long Goodbye', 'shove', { hs: 46, push: .5, selfPush: 1.9, dmg: 1.1, fx: [fx('weak', 360)] }),
      c('UUM', 'Look Into My Eyes', 'thrust', { push: -1, hs: 52, dmg: 1.2, reach: 2, fx: [fx('weak', 300)] }),
      c('MLH', 'The Toast', 'H', { su: 10, dmg: 2.3, push: 1.2, ...K, hit: (w, a) => heal(w, a, a.max * .03) }),
      c('DDU', 'Old Grudge', 'L4', { launch: .2, dmg: 1.5, su: 9, push: .5, ...GO, hit: (w, a) => { if (a.mem.lives < 2) { power(w, a, 25); addFx(w, a, 'sharp', 240); } } })] },

  tofu: { chain: 4, style: 'Bounces. Get one bounce going and see how many you can stack before the squash.',
    L: { dmg: .84 }, U: { name: 'Jiggle', hs: 28, dmg: .9 }, D: { name: 'Flatten', dmg: .95, reach: 1.25, fx: [Object.assign(fx('armor', 240, 1, 1), { p: .4 })] },
    routes: [
      c('MU', 'Bounce House', 'pop', { launch: .22, push: .25, su: 8, dmg: 1, ...GO }),
      c('DH', 'Paperweight', 's1', { su: 11, dmg: 2.1, push: .6, ...K, fx: [fx('crack', 360), fx('armor', 360, 1, 1)] }),
      c('MUU', 'Second Bounce', 'pop', { lift: .15, push: .2, su: 7, dmg: 1, ...GO }),
      c('LDB', 'Rebound', 'shove', { selfPush: 2.2, hs: 46, push: .7, dmg: 1, rc: 12, after: 'dash' }),
      c('MUUD', 'Press And Drain', 's1', { su: 9, dmg: 2.4, push: .5, ...K, fx: [fx('armor', 420, 2, 1)] }),
      c('UUD', 'Hot Pan', 'slam', { su: 9, dmg: 1.8, push: .8, ...K, fx: [fx('burn', 300, 2)] })] },

  raccoons: { chain: 6, style: 'Three of them, three heights. Quick little hits from the top, the middle and the bottom.',
    L: { su: 4, rc: 11, dmg: .66 }, U: { name: 'Top One', su: 6, rc: 14, dmg: .8 }, D: { name: 'Bottom One', su: 6, rc: 14, dmg: .75, reach: 1.1 },
    routes: [
      c('ULD', 'Top Middle Bottom', 'sweep', { dmg: 1.8, push: .4, su: 6, ...K }),
      c('MLM', 'Switcheroo', 'spin', { swap: 1, hs: 42, push: .1, dmg: 1.1, ...GO, hit: (w, a, d) => { power(w, d, -12); power(w, a, 12); } }),
      c('DL', 'Ankle Business', 'sweep', { hs: 36, push: -.3, dmg: .8, su: 5, ...GO }),
      c('DLU', 'Totem Pole', 'rise', { launch: .22, push: .3, dmg: 1.2, ...GO }),
      c('LDLU', 'Pass It Up', 'L4', { launch: .2, push: .1, dmg: 1, ...GO, hit: (w, a, d) => { if (wipe(w, d, 1).length) power(w, a, 20); power(w, d, -15); power(w, a, 15); } }),
      c('UUH', 'Group Effort', 's2', { su: 9, dmg: 2, push: 3.4, ...K })] },

  pigeons: { chain: 7, style: 'Tiny pecks from everywhere. Up and down in turn, like a head bobbing.',
    L: { su: 3, rc: 10, dmg: .52, push: .1, reach: 1 }, U: { name: 'Flutter', su: 5, rc: 12, dmg: .64 }, D: { name: 'Swoop', su: 6, rc: 12, dmg: .64, reach: 1.5 },
    routes: [
      c('UDU', 'Murmuration', 'rise', { launch: .22, push: .3, su: 6, dmg: 1, ...GO }),
      c('LM', 'Scatter', 'spin', { swap: 1, hs: 40, dmg: .9, ...GO }),
      c('DUM', 'Bread Crumbs', 'hook', { push: -1.1, hs: 44, dmg: 1.1, reach: 2, ...GO, fx: [fx('weak', 300)] }),
      c('LUDL', 'Head Bob', 'thrust', { hs: 38, dmg: 1, ...GO, hit: (w, a, d) => both(w, a, d, 18) }),
      c('DUMH', 'Feeding Frenzy', 's2', { dmg: 2.1, push: .8, reach: 1.6, ...K, fx: [fx('bleed', 300, 3)] }),
      c('UDUDH', 'Every Bird At Once', 'slam', { dmg: 2.8, su: 9, push: 2.6, ...K })] },

  medusa: { chain: 5, style: 'Tail for distance, eyes for the win. She is always one look from freezing you.',
    U: { name: 'Hair Whip', reach: 1.15 }, D: { name: 'Tail Swipe', reach: 1.7, su: 10, dmg: .95 },
    routes: [
      c('DU', 'Tail Crack', 'sweep', { launch: .2, push: .3, dmg: 1.1, reach: 1.6, ...GO }),
      c('UL', 'Eye Contact', 's1', { hs: 44, push: .5, dmg: .9, su: 8, hit: (w, a, d) => petrify(w, a, d, 1) }),
      c('DM', 'Slither By', 'spin', { swap: 1, hs: 44, dmg: 1, ...GO, fx: [fx('bleed', 240)] }),
      c('DUD', 'Split Ends', 's2', { dmg: 1.6, push: .8, ...K, fx: [fx('bleed', 330, 2)] }),
      c('DMH', 'Constrictor', 'H', { su: 9, dmg: 1.9, push: -.5, hs: 54, hit: (w, a, d) => both(w, a, d, 22) }),
      c('UUB', 'Over The Shoulder', 's1', { hs: 40, selfPush: 2.1, dmg: 1, hit: (w, a, d) => petrify(w, a, d, 1) })] },

  grandma: { chain: 3, style: 'Three hits and you have been told. Slow, exact, and she decides where you stand.',
    L: { su: 6, rc: 15, dmg: 1.15, hs: 25 }, U: { name: 'Handbag', dmg: 1.5, su: 10, hs: 30 }, D: { name: 'Slipper', dmg: 1.2, su: 8, reach: 1.1 },
    routes: [
      c('UD', 'What Is In That Bag', 'slam', { dmg: 2.3, su: 9, push: .6, ...K, fx: [fx('crack', 300)] }),
      c('UB', 'Go To Your Room', 'shove', { push: 3, dmg: 1.4, ...K }),
      c('LDU', 'Elbows Off The Table', 'rise', { launch: .21, push: .3, dmg: 1.3, ...GO }),
      c('DDM', 'Ear Pull', 'hook', { push: -.9, hs: 52, dmg: 1.4, fx: [fx('powerlock', 240)] }),
      c('LDUD', 'And Another Thing', 'slam', { dmg: 2.2, push: .5, ...K, hit: (w, a) => heal(w, a, a.max * .02) }),
      c('MH', 'Because I Said So', 'thrust', { su: 11, dmg: 1.6, hs: 58, hit: (w, a) => { a.mem.guilt += 18; } })] },

  horseman: { chain: 4, style: 'Rides. Everything good starts with a charge, and he would like another.',
    L: { reach: 1.05 }, U: { name: 'High Cut', reach: 1.3, dmg: 1.05 }, D: { name: 'Low Cut', reach: 1.45, su: 10, dmg: 1.05 },
    routes: [
      c('MM', 'Ride Through', 'spin', { swap: 1, hs: 44, dmg: 1.2, reach: 1.6, ...GO }),
      c('LU', 'Off The Top', 'L4', { launch: .2, push: .4, dmg: 1.1, ...GO }),
      c('MMU', 'Rear Up', 'rise', { launch: .235, push: .3, dmg: 1.2, ...GO }),
      c('DLB', 'Ride On', 'sweep', { selfPush: 2.2, hs: 40, push: .8, dmg: 1.1, after: 'dash' }),
      c('MMUH', 'Long Swing', 'spin', { su: 9, dmg: 2.6, push: 2.6, reach: 1.7, ...K }),
      c('UDH', 'Chop Chop', 'slam', { su: 11, dmg: 2.4, push: .5, ...K, fx: [fx('crack', 360, 2)] })] },

  bigfoot: { chain: 3, style: 'Three big ones. Then he steps back and you are not sure he was there.',
    L: { su: 5, rc: 18, reach: 1.1, dmg: 1.3, hs: 27, stop: 7 }, U: { name: 'Overhead', su: 12, rc: 20, dmg: 1.8, hs: 32, stop: 9 }, D: { name: 'Stomp', su: 11, rc: 19, dmg: 1.5, reach: 1.35, hs: 30, stop: 9 },
    routes: [
      c('LH', 'Tree Trunk', 'spin', { su: 12, dmg: 2.5, push: 3.4, reach: 1.4, ...K }),
      c('UU', 'Timber', 'L4', { launch: .24, push: .4, dmg: 1.4, su: 9, ...GO }),
      c('LB', 'Did You See That', 'shove', { selfPush: 2, hs: 40, dmg: 1.2, hit: (w, a) => { a.blur = 200; emit(w, 'blur', a); } }),
      c('DDH', 'Size Twenty', 's1', { su: 12, dmg: 2.7, push: .3, ...K, fx: [fx('crack', 420, 2)] }),
      c('UUD', 'Log Drop', 'slam', { su: 9, dmg: 2.4, push: .4, ...K }),
      c('MUB', 'Back Into The Trees', 'shove', { selfPush: 2.6, push: 1.2, dmg: 1.8, ...K, hit: (w, a) => { a.blur = 260; power(w, a, 15); emit(w, 'blur', a); } })] },

  mime: { chain: 5, style: 'Acts things out. Climb, pull, walk down the stairs. If you see the joke coming you can dodge it.',
    L: { su: 5, dmg: .74 }, U: { name: 'Rung', su: 7, dmg: .82 }, D: { name: 'Haul', su: 8, dmg: .82, push: -.25 },
    routes: [
      c('UUU', 'Invisible Ladder', 'rise', { launch: .25, push: .15, dmg: 1.2, ...GO }),
      c('DDM', 'Tug Of War', 'hook', { push: -1, hs: 42, dmg: 1, reach: 1.9, ...GO }),
      c('LMB', 'Against The Wind', 'shove', { selfPush: 2, hs: 36, dmg: 1.1, hit: (w, a) => build(w, a) }),
      c('UUUD', 'Mind The Step', 'slam', { dmg: 2.1, push: .5, ...K }),
      c('DDMU', 'Balloon', 'rise', { launch: .27, push: .1, dmg: 1, ...GO }),
      c('MLDH', 'Down The Stairs', 'sweep', { su: 9, dmg: 2.3, push: 1.4, ...K, fx: [fx('weak', 360)] })] },

  vending: { chain: 4, style: 'You are pressing buttons on a machine. The right code gets the right snack.',
    L: { su: 6, dmg: .9 }, U: { name: 'Top Row', dmg: 1.05, su: 9 }, D: { name: 'Bottom Row', dmg: 1.1, su: 9, reach: 1.25 },
    routes: [
      c('MUL', 'A1, Soda', 'U', { hs: 42, dmg: 1.1, ...GO, hit: (w, a) => vend(w, a, a.x + a.dir * .3, 'soda') }),
      c('LDL', 'C3, Crisps', 'thrust', { hs: 42, dmg: 1.1, ...GO, hit: (w, a) => vend(w, a, a.x + a.dir * .3, 'crisps') }),
      c('LLU', 'Tilt', 'pop', { launch: .21, push: .3, dmg: 1.5, su: 9, ...GO }),
      c('LUB', 'Out Of Order', 'shove', { selfPush: 1.3, hs: 36, dmg: 1.2, fx: [fx('armor', 420, 2, 1)] }),
      c('DDL', 'D4, Candy', 'D', { hs: 42, dmg: 1.1, ...GO, hit: (w, a) => vend(w, a, a.x + a.dir * .3, 'candy') }),
      c('UUDH', 'Coin Return', 'H', { su: 10, dmg: 2.4, push: 3, ...K, hit: (w, a) => power(w, a, 20) })] },

  flamingo: { chain: 7, style: 'Peck, peck, peck. Long fast strings, and it never moves its foot.',
    L: { su: 3, rc: 10, reach: 1.2, dmg: .56, push: .1 }, U: { name: 'High Peck', su: 5, rc: 12, reach: 1.25, dmg: .7 }, D: { name: 'Weeding', su: 5, rc: 12, reach: 1.25, dmg: .7 },
    routes: [
      c('LULU', 'Pecking Order', 'L4', { launch: .22, push: .25, dmg: 1.2, su: 6, ...GO }),
      c('LLDB', 'Limbo', 'flap', { selfPush: 1.9, hs: 38, dmg: 1.2, fx: [fx('sharp', 240, 1, 1)] }),
      c('DDD', 'Mow The Lawn', 'sweep', { hs: 38, dmg: 1.2, push: .1, ...GO, fx: [fx('crack', 300)] }),
      c('LULUU', 'Skewer', 'thrust', { lift: .15, dmg: 1.4, push: .2, ...GO }),
      c('DDDUH', 'Mulch', 'slam', { su: 8, dmg: 2.7, push: .5, ...K, fx: [fx('bleed', 300, 2)] }),
      c('MUM', 'Croquet', 'hook', { push: 2.8, hs: 32, dmg: 1.7, ...K })] }
};
