/* How each fighter FEELS in the hands.
     chain   how many hits before the knockdown. 3 is slow and heavy, 7 is a flurry
     L, U    the tap and the up tap. Anything missing comes from BASE in sim.js
     trick   ONE string per fighter with an up in it. Land it and their effect goes off
   Same idea as any fighter's normal combo, with one key changed: tap, tap, UP, tap. The up means nothing to a block.
   seq: L tap, U up. It can follow a dash in, so a seq is always shorter than the chain. No two fighters share one.
   early: { U: 2 } = that blow counts two ticks before su, where the drawn arm meets the body (L3 = the third tap; -1 = one later, and more than that changes nothing: the arm cannot start sooner). It takes as long as before. step + reach is how far away a blow can start:
   a long step with a short reach arrives at the body, a short step with a long reach hits across empty air (tests/contact.mjs). */
import { power } from './sim.js';
import { petrify, build } from './cast.js';
import * as M from './monster.js';
import * as MU from './mummy.js';
import * as K from './monkey.js';
import * as X from './wolf.js';
import * as AL from './alien.js';
import * as HD from './humpty.js';
import * as MI from './minotaur.js';
import * as PP from './piper.js';
import * as CY from './cyclops.js';
import * as KR from './kraken.js';
import * as RP from './rumpel.js';
import * as PH from './phoenix.js';
import * as RB from './robin.js';
import * as BY from './baba.js';
import * as BU from './bunyan.js';
import * as GB from './gingerbread.js';
import * as GH from './ghost.js';
import * as MO from './mothman.js';
import * as HN from './henry.js';
const fx = (k, t, n = 1) => ({ k, t, n });
const t = (seq, name, pose, line, o) => Object.assign({ seq, name, pose, line, knock: 1, stop: 13, dmg: 1.7, push: 1 }, o);

export const COMBOS = {
  monster: M.combo,
  mummy: MU.combo,
  monkey: K.combo,
  wolf: X.combo,
  alien: AL.combo,
  minotaur: MI.combo,
  phoenix: PH.combo,
  robin: RB.combo,
  baba: BY.combo,
  bunyan: BU.combo,
  gingerbread: GB.combo,
  ghost: GH.combo,
  mothman: MO.combo,
  dracula: { chain: 5, style: 'Slow, long hands. Two taps, two ups, and he has your neck.', L: { su: 6, reach: .95, dmg: .82 }, U: { name: 'Allow Me', step: 1, reach: .6, dmg: .9 }, early: { U: 3, L3: 2, L4: 1 },
    trick: t('LLUU', 'Only A Sip', 'bite', 'Two Bleeds, he drinks, they go down', { su: 9, dmg: 1.6, push: .8, stop: 15, fx: [fx('bleed', 420, 2)] }) },
  goose: { chain: 5, style: 'Quick and close. In, bite, gone.', U: { name: 'Wing Slap', step: .9, reach: .6 }, early: { L3: 2 },
    trick: t('LLUL', 'Neck Bite', 'L4', 'Two Bleeds, and they go down', { fx: [fx('bleed', 360, 2)] }) },
  rasputin: { chain: 4, style: 'Slow hands, long reach.', L: { su: 6, dmg: .92 }, U: { name: 'Blessing', step: .9, reach: .6, dmg: 1.05 }, early: { U: 2 },
    trick: t('LUL', 'Bad Toast', 'slam', 'Two Poisons, and they go down', { dmg: 1.8, fx: [fx('poison', 480, 2)] }) },
  tofu: { chain: 4, style: 'Soft hits, hard to hurt.', L: { dmg: .84 }, U: { name: 'Jiggle', dmg: .9 },
    trick: t('ULL', 'Hot Pan', 'slam', 'Two Burns', { fx: [fx('burn', 330, 2)] }) },
  raccoons: { chain: 6, style: 'Lots of little hits.', L: { su: 4, rc: 11, dmg: .66 }, U: { name: 'Top One', su: 6, rc: 14, dmg: .7 },
    trick: t('LLLUL', 'Pass It Up', 'L4', 'Steals a third of a bar', { hit: (w, a, d) => { const p = Math.min(35, d.pw); power(w, d, -p); power(w, a, p); } }) },
  pigeons: { chain: 7, style: 'Tiny pecks from everywhere.', L: { su: 3, rc: 10, dmg: .52, push: .1, reach: 1 }, U: { name: 'Flutter', su: 5, rc: 12, dmg: .55 },
    trick: t('LLLLUL', 'Feeding Frenzy', 's2', 'Three Bleeds', { reach: 1.6, fx: [fx('bleed', 300, 3)] }) },
  medusa: { chain: 5, style: 'Reach, and a stare that slows you to nothing.', U: { name: 'Hair Whip', reach: 1.15 }, early: { L3: -1 },
    trick: t('LLLU', 'Eye Contact', 's1', 'One Stone. Three and they freeze', { knock: 0, hs: 40, dmg: 1.2, hit: (w, a, d) => petrify(w, a, d, 1) }) },
  grandma: { chain: 3, style: 'Three hits and you have been told.', L: { su: 6, rc: 15, dmg: 1.15, hs: 25 }, U: { name: 'Handbag', dmg: 1.3, hs: 30 },
    trick: t('LU', 'Ear Pull', 'slam', 'Locks their power', { fx: [fx('powerlock', 300)] }) },
  horseman: { chain: 4, style: 'Rides in. Long reach, heavy blade.', L: { reach: 1.05 }, U: { name: 'High Cut', step: .9, reach: .9 },
    trick: t('LLU', 'Lantern Swing', 'spin', 'Two Burns, and they go down', { reach: 1.5, fx: [fx('burn', 330, 2)] }) },
  bigfoot: { chain: 3, style: 'Three big ones.', L: { su: 5, rc: 18, reach: 1.1, dmg: 1.3, hs: 27, stop: 7 }, U: { name: 'Overhead', su: 10, rc: 20, dmg: 1.5, hs: 32, stop: 9 },
    trick: t('UL', 'Log Drop', 'slam', 'Breaks their armor twice, and they go down', { dmg: 2.1, fx: [fx('crack', 420, 2)] }) },
  mime: { chain: 5, style: 'Light on his feet and always behind something.', L: { su: 5, dmg: .74 }, U: { name: 'Rung', su: 7, dmg: .8 },
    trick: t('LULL', 'Against The Wind', 'shove', 'Puts up his wall', { push: 1.4, hit: (w, a) => build(w, a) }) },
  vending: { chain: 4, style: 'Slow, heavy, and full of wires.', L: { su: 6, dmg: .9 }, U: { name: 'Top Row' },
    trick: t('LUU', 'Loose Wire', 'thrust', 'Two Shocks', { fx: [fx('shock', 360, 2)] }) },
  flamingo: { chain: 7, style: 'Peck, peck, peck.', L: { su: 3, rc: 10, reach: 1.2, dmg: .56, push: .1 }, U: { name: 'High Peck', su: 5, rc: 12, reach: 1.25, dmg: .6 },
    trick: t('LLLLLU', 'Skewer', 'thrust', 'Breaks their armor and bleeds', { fx: [fx('crack', 300), fx('bleed', 300)] }) }
};
COMBOS.humpty = HD.combo;
COMBOS.piper = PP.combo;
COMBOS.henry = HN.combo;
COMBOS.cyclops = CY.combo;
COMBOS.kraken = KR.combo;
COMBOS.rumpel = RP.combo;

/* What each fighter shrugs off and what gets to them. Every line has to be guessable from who they are.
   fears: that effect hurts double. */
export const NATURE = {
  monster: M.nature,
  mummy: MU.nature,
  monkey: K.nature,
  wolf: X.nature,
  alien: AL.nature,
  minotaur: MI.nature,
  phoenix: PH.nature,
  robin: RB.nature,
  baba: BY.nature,
  bunyan: BU.nature,
  gingerbread: GB.nature,
  ghost: GH.nature,
  mothman: MO.nature,
  dracula: { immune: ['bleed'], fears: ['burn'], why: 'Immune to Bleed, being empty. Burn hurts double and ages him.' },
  rasputin: { immune: ['poison'], why: 'Immune to Poison. They tried that already.' },
  medusa: { immune: ['poison', 'stone'], why: 'Immune to Poison and Stone. Her hair is venomous and she has seen her own face.' },
  horseman: { immune: ['bleed', 'poison'], fears: ['shock'], why: 'Immune to Bleed and Poison. He is already dead. Lose the head and he has no eyes to turn to Stone. Shock hurts double through all that iron.' },
  bigfoot: { immune: ['bleed'], fears: ['burn'], why: 'Immune to Bleed, his hide is too thick. Burn hurts double. It is all fur.' },
  goose: { fears: ['shock'], why: 'Shock hurts double. Wet feathers.' },
  tofu: { immune: ['bleed', 'poison'], fears: ['burn'], why: 'Immune to Bleed and Poison, there is nothing in there. Burn hurts double.' },
  raccoons: { immune: ['poison'], why: 'Immune to Poison. They eat out of bins.' },
  pigeons: { fears: ['burn'], why: 'Burn hurts double. Feathers.' },
  grandma: { immune: ['weak'], why: 'Never Weak. She raised six children.' },
  mime: { immune: ['shock'], why: 'Immune to Shock. Rubber gloves.' },
  vending: { immune: ['bleed', 'poison'], fears: ['shock'], why: 'Immune to Bleed and Poison, it is a machine. Shock hurts double for the same reason.' },
  flamingo: { immune: ['bleed', 'poison', 'shock'], fears: ['burn'], why: 'Immune to Bleed, Poison and Shock. It is plastic, so Burn hurts double.' }
};
NATURE.humpty = HD.nature;
NATURE.piper = PP.nature;
NATURE.henry = HN.nature;
NATURE.cyclops = CY.nature;
NATURE.kraken = KR.nature;
NATURE.rumpel = RP.nature;
