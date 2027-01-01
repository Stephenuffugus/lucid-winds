/* Equipment. Three slots: hand, head, pocket. Same hook names as a fighter:
   start, tick, took, taken (me the thief, foe the victim), ender, medium, evade, parry, each (world, me, foe, extra).
   stat keys the rules read: armor, crit, block, parry, heavy, special, tough. */
import { addFx, power } from './sim.js';
export const SLOTS = ['hand', 'head', 'pocket'];
export const GEAR = {
  chicken: { slot: 'hand', name: 'Rubber Chicken', line: 'Enders leave them Weak', on: { ender: (w, f, o) => addFx(w, o, 'weak', 300, f) } },
  pan:     { slot: 'hand', name: 'Frying Pan', line: 'Heavies hit 30% harder, parries stun longer', stat: { heavy: .3, parry: .35 } },
  brolly:  { slot: 'hand', name: 'Umbrella', line: 'Blocked hits do half as much', stat: { block: .5 } },
  colander:{ slot: 'head', name: 'Colander', line: 'Extra armor', stat: { armor: 90 } },
  party:   { slot: 'head', name: 'Party Hat', line: 'Whoever puts it on gets a bar of power', on: { start: (w, f) => { f.pw = 100; }, taken: (w, f, o) => { power(w, o, -100); f.pw = Math.min(300, f.pw + 100); } } },
  cone:    { slot: 'head', name: 'Traffic Cone', line: 'Specials hit 18% harder', stat: { special: .18 } },
  sauce:   { slot: 'pocket', name: 'Hot Sauce', line: 'Enders set them on fire', on: { ender: (w, f, o) => addFx(w, o, 'burn', 260, f) } },
  garlic:  { slot: 'pocket', name: 'Garlic Bread', line: 'Enders block healing', on: { ender: (w, f, o) => addFx(w, o, 'healblock', 420, f) } },
  sock:    { slot: 'pocket', name: 'Lucky Sock', line: 'A clean dodge gives a quarter bar', on: { evade: (w, f) => power(w, f, 25) } }
};
