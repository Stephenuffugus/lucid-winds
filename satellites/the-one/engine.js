// The One: every rule and every card. No drawing, no browser, no clock. Same seed and moves, same game.
// THE ONE: rules engine. No page code in here, so it can be simulated.
const BEATS = { W: 'L', L: 'F', F: 'W' },
  WEAK = { L: 'W', F: 'L', W: 'F' };
const TN = { W: 'Wild', F: 'Forge', L: 'Lore', N: 'Plain' },
  CN = { W: 'blood', F: 'sweat', L: 'tears', N: 'grit' };
const RULE = {
  bossPts: 2,
  bossPtsForm: 1,
  leadPull: 0,
  bossX2: 0.045,
  bossX1: 0.75,
  bossHitX: 0.09090909090909091,
  finHitX: 0,
  finHpX: 0,
  finFrom: 14,
  foeX2: 0.06,
  foeX1: 0.5,
  hand: 5,
  trinityDraw: 1,
  pureAt: 4,
  purePow: 4,
  wheelMax: 5,
  deathCost: 2,
  doom: 5,
  finalHp: 52,
  grudge: 1,
  blow: 5,
  drift: 2,
  lvl: [0, 5, 14],
  angryAt: 2,
  angryMax: 4,
  bossRounds: [],
  knowsYou: 3,
  bored: 3,
  bossBase: 9,
  bossForm: 1,
  finalRound: 13,
  timeHp: 130,
  foesDealt: 15,
  gearDealt: 13,
  restDealt: 34,
  threads: 5,
  leadHp: 0,
  maxDraw: 8,
  earMax: 6,
  maxSteal: 2,
  leadFrom: 5,
  catchFrom: 6,
  shieldMax: 3,
  threat: 1.15,
  hitDiv: 11,
  bDiv: 7,
  maxHit: 8,
  grudgeUp: 12,
  behind: 6,
  behindMax: 5,
  riddle: 2,
  pairOff: 2,
  pairPt: 1,
  bountyMax: 3,
  places: 2,
  laneMax: 5,
  minFoes: 2,
  maxFoes: 4,
  openBonus: 0,
  hitPer: 10,
  avenge: 2,
};
// k: ally item deed place weapon armor villain boss. c cost, p power, a attack, d defense, h health, s strike, v points, g guard
const D = {
  grease: { n: 'Elbow Grease', t: 'N', k: 'deed', tags: [], c: 0, p: 1, x: '', i: 'fist' },
  bad: { n: 'Bad Idea', t: 'N', k: 'deed', tags: [], c: 0, p: 0, x: 'Does nothing. Get rid of it.', i: 'light-bulb' },
  stick: { n: 'Pointy Stick', t: 'N', k: 'weapon', tags: [], c: 0, a: 1, x: 'Better than nothing.', i: 'gear-stick' },
  lid: { n: 'Pot Lid', t: 'N', k: 'armor', tags: [], c: 0, d: 1, x: 'Somebody is missing this in their sewing box.', i: 'cooking-pot' },
  antlers: {
    n: 'Stag Antlers',
    t: 'W',
    k: 'weapon',
    tags: ['Beast'],
    c: 3,
    a: 2,
    x: '+1 attack for each Beast you play.',
    i: 'stag-head',
    w: (a, c) => {
      if (a.has(c, 'Beast')) a.str(1);
    },
  },
  nest: {
    n: 'Hornet Nest on a Stick',
    t: 'W',
    k: 'weapon',
    tags: ['Beast', 'Feast'],
    c: 2,
    a: 1,
    x: 'The first time you capture something each turn, draw 1.',
    i: 'tree-beehive',
    kill: (a) => {
      if (!a.me.used) {
        a.me.used = 1;
        a.draw(1);
      }
    },
  },
  claws: {
    n: 'Bear Claws',
    t: 'W',
    k: 'weapon',
    tags: ['Beast'],
    c: 5,
    a: 3,
    x: 'The first small enemy you capture each turn (6 health or less) does not use up your attack.',
    i: 'claws',
    small: 1,
  },
  bark: {
    n: 'Bark Skin',
    t: 'W',
    k: 'armor',
    tags: ['Plant'],
    c: 4,
    d: 2,
    x: 'Your first Plant each turn gives +2 power and heals 2.',
    i: 'solid-leaf',
    w: (a, c) => {
      if (!a.me.used && a.has(c, 'Plant')) {
        a.me.used = 1;
        a.pow(2);
        a.heal(2);
      }
    },
  },
  porc: {
    n: 'Porcupine Vest',
    t: 'W',
    k: 'armor',
    tags: ['Beast'],
    c: 3,
    d: 1,
    x: 'If you were wounded since your last turn, start with +3 power.',
    i: 'porcupine',
    start: (a) => {
      if (a.p.wound) a.pow(3);
    },
  },
  moss: { n: 'Mossy Boots', t: 'W', k: 'armor', tags: ['Plant'], c: 2, d: 1, x: 'You can flip one extra card each turn.', i: 'fur-boot', flips: 1 },
  wrench: {
    n: 'Trusty Wrench',
    t: 'F',
    k: 'weapon',
    tags: ['Machine'],
    c: 2,
    a: 1,
    x: 'Start each turn with +1 power.',
    i: 'wrench',
    start: (a) => a.pow(1),
  },
  flamer: {
    n: 'Homemade Flamethrower',
    t: 'F',
    k: 'weapon',
    tags: ['Fire', 'Machine'],
    c: 5,
    a: 3,
    x: 'Your first Fire each turn draws a card.',
    i: 'flamethrower',
    w: (a, c) => {
      if (!a.me.used && a.has(c, 'Fire')) {
        a.me.used = 1;
        a.draw(1);
      }
    },
  },
  rocket: {
    n: 'Rocket Boots',
    t: 'F',
    k: 'armor',
    tags: ['Machine', 'Fire'],
    c: 3,
    d: 1,
    x: 'Your first Machine each turn draws a card.',
    i: 'rocket-flight',
    w: (a, c) => {
      if (!a.me.used && a.has(c, 'Machine')) {
        a.me.used = 1;
        a.draw(1);
      }
    },
  },
  mask: {
    n: 'Welding Mask',
    t: 'F',
    k: 'armor',
    tags: ['Fire'],
    c: 3,
    d: 2,
    x: 'Each Fire you play gives +1 power.',
    i: 'architect-mask',
    w: (a, c) => {
      if (a.has(c, 'Fire')) a.pow(1);
    },
  },
  hammer: {
    n: 'Hammer of Thunder',
    t: 'L',
    k: 'weapon',
    tags: ['Storm'],
    c: 5,
    a: 3,
    x: '+2 attack for each Storm you play.',
    i: 'thor-hammer',
    w: (a, c) => {
      if (a.has(c, 'Storm')) a.str(2);
    },
  },
  wand: {
    n: 'Magic Wand',
    t: 'L',
    k: 'weapon',
    tags: ['Spirit'],
    c: 3,
    a: 1,
    x: 'Each Spirit you play gives +1 power and +1 attack.',
    i: 'fairy-wand',
    w: (a, c) => {
      if (a.has(c, 'Spirit')) {
        a.pow(1);
        a.str(1);
      }
    },
  },
  broom: {
    n: 'Flying Broom',
    t: 'L',
    k: 'weapon',
    tags: ['Trickster'],
    c: 2,
    a: 1,
    x: 'You can flip one extra card each turn.',
    i: 'magic-broom',
    flips: 1,
  },
  halo: {
    n: 'Slightly Bent Halo',
    t: 'L',
    k: 'armor',
    tags: ['Spirit'],
    c: 4,
    d: 2,
    x: 'Heal 2 at the start of your turn.',
    i: 'spiked-halo',
    start: (a) => a.heal(2),
  },
  fleece: {
    n: 'The Golden Fleece',
    t: 'L',
    k: 'armor',
    tags: ['Beast', 'Royal'],
    c: 5,
    d: 3,
    x: 'Your first Royal each turn gives +2 power.',
    i: 'sheep',
    w: (a, c) => {
      if (!a.me.used && a.has(c, 'Royal')) {
        a.me.used = 1;
        a.pow(2);
      }
    },
  },
  squirrel: {
    n: 'Rabid Squirrel',
    t: 'W',
    k: 'villain',
    tags: ['Beast'],
    h: 3,
    s: 2,
    v: 1,
    p: 1,
    x: '+1 attack.',
    i: 'squirrel',
    f: (a) => a.str(1),
  },
  mosq: {
    n: 'Mosquito Cloud',
    t: 'W',
    k: 'villain',
    tags: ['Beast', 'Storm'],
    h: 3,
    s: 2,
    v: 1,
    p: 1,
    x: 'Heal 1.',
    i: 'amber-mosquito',
    f: (a) => a.heal(1),
  },
  quick: {
    mn: 'Traps',
    mt: 'Nobody can flip extra cards while it is out.',
    n: 'Quicksand',
    t: 'W',
    k: 'villain',
    tags: ['Plant', 'Trickster'],
    h: 5,
    s: 3,
    v: 2,
    p: 2,
    x: 'Heal 1.',
    i: 'quicksand',
    f: (a) => a.heal(1),
  },
  flytrap: {
    mn: 'Bites buyers',
    mt: 'Buying a card from Wild costs you 1 life while it is out.',
    n: 'Giant Flytrap',
    t: 'W',
    k: 'villain',
    tags: ['Plant', 'Feast'],
    h: 6,
    s: 4,
    v: 2,
    p: 2,
    x: 'Banish a card from your hand or discard.',
    i: 'venus-flytrap',
    f: (a) => a.banish(),
  },
  toaster: {
    n: 'Angry Toaster',
    t: 'F',
    k: 'villain',
    tags: ['Machine', 'Fire'],
    h: 3,
    s: 2,
    v: 1,
    p: 1,
    x: '+1 attack.',
    i: 'toaster',
    f: (a) => a.str(1),
  },
  bot: { n: 'Broken Windup Bot', t: 'F', k: 'villain', tags: ['Machine'], h: 3, s: 2, v: 1, p: 2, x: '', i: 'vintage-robot' },
  tax: {
    mn: 'Taxes',
    mt: 'Every card on the table costs 1 more.',
    n: 'Tax Collector',
    t: 'F',
    k: 'villain',
    tags: ['Mind', 'Trickster'],
    h: 5,
    s: 2,
    v: 2,
    p: 1,
    x: 'Steal 1 point from the rival with the most.',
    i: 'coins-pile',
    f: (a) => a.steal(1),
  },
  gremlin: {
    mn: 'Breaks gear',
    mt: 'Every round he knocks a weapon off the player with the most attack.',
    n: 'Gremlin',
    t: 'F',
    k: 'villain',
    tags: ['Trickster', 'Machine'],
    h: 4,
    s: 3,
    v: 1,
    p: 1,
    x: 'Draw 1.',
    i: 'goblin',
    f: (a) => a.draw(1),
  },
  goblin: { n: 'Goblin', t: 'L', k: 'villain', tags: ['Trickster'], h: 3, s: 2, v: 1, p: 1, x: '+1 attack.', i: 'goblin-head', f: (a) => a.str(1) },
  skel: { n: 'Skeleton Crew', t: 'L', k: 'villain', tags: ['Spirit'], h: 3, s: 2, v: 1, p: 1, x: 'Heal 1.', i: 'skeleton', f: (a) => a.heal(1) },
  troll: {
    mn: 'Guards his row',
    mt: 'Nothing else in Lore can be attacked until he is gone.',
    n: 'Bridge Troll',
    t: 'L',
    k: 'villain',
    tags: ['Feast'],
    h: 6,
    s: 4,
    v: 2,
    p: 3,
    x: '',
    i: 'troll',
  },
  vamp: {
    mn: 'Drains',
    mt: 'Every round everyone loses 1 life. Armor does not help.',
    n: 'Vampire',
    t: 'L',
    k: 'villain',
    tags: ['Spirit', 'Royal'],
    h: 7,
    s: 4,
    v: 3,
    p: 2,
    x: 'Heal 3.',
    i: 'vampire-dracula',
    f: (a) => a.heal(3),
  },
  butterfly: { n: 'Butterfly', t: 'W', k: 'ally', tags: ['Beast', 'Spirit'], c: 5, p: 3, x: 'Draw 1.', i: 'butterfly', f: (a) => a.draw(1) },
  // WILD
  wolfpack: {
    n: 'Wolf Pack',
    t: 'W',
    k: 'ally',
    tags: ['Beast'],
    c: 2,
    p: 1,
    x: '+1 power for each other Beast played this turn.',
    i: 'wolf-howl',
    f: (a) => a.pow(a.n('Beast') - 1),
  },
  bees: {
    n: 'Honeybees',
    t: 'W',
    k: 'ally',
    tags: ['Beast', 'Feast'],
    c: 2,
    p: 1,
    x: 'The next Plant or Feast you play gives +2 power.',
    i: 'bee',
    w: (a, c) => {
      if (!a.me.used && a.has(c, 'Plant', 'Feast')) {
        a.me.used = 1;
        a.pow(2);
      }
    },
  },
  bear: { n: 'Mother Bear', t: 'W', k: 'ally', tags: ['Beast'], c: 4, p: 2, g: 2, x: 'Guard 2: adds 2 defense while in your hand.', i: 'bear-head' },
  cater: {
    n: 'Caterpillar',
    t: 'W',
    k: 'ally',
    tags: ['Beast', 'Plant'],
    c: 2,
    p: 1,
    x: 'The second time you play this, it becomes a Butterfly for good.',
    i: 'caterpillar',
    f: (a) => {
      a.me.grow = (a.me.grow || 0) + 1;
      if (a.me.grow >= 2) a.me.turnInto = 'butterfly';
    },
  },
  bolt: {
    n: 'Lightning Bolt',
    t: 'W',
    k: 'deed',
    tags: ['Storm', 'Fire'],
    c: 3,
    p: 1,
    x: '+3 attack. If you played a Machine, draw 2.',
    i: 'lightning-storm',
    f: (a) => {
      a.str(3);
      if (a.n('Machine')) a.draw(2);
    },
  },
  oak: {
    n: 'Great Oak',
    t: 'W',
    k: 'place',
    tags: ['Plant'],
    c: 4,
    p: 0,
    x: 'Stays out. Your first two Wild cards each turn give +1 power.',
    i: 'oak',
    w: (a, c) => {
      if (D[c.id].t == 'W' && (a.me.used || 0) < 2) {
        a.me.used = (a.me.used || 0) + 1;
        a.pow(1);
      }
    },
  },
  raven: {
    n: 'Raven',
    t: 'W',
    k: 'ally',
    tags: ['Beast', 'Trickster', 'Spirit'],
    c: 3,
    p: 1,
    x: 'Draw 1. If a hero of yours has fallen, +2 power.',
    i: 'raven',
    f: (a) => {
      a.draw(1);
      if (a.p.fallen) a.pow(2);
    },
  },
  apple: { n: 'Shiny Apple', t: 'W', k: 'item', tags: ['Feast', 'Plant'], c: 1, p: 1, x: 'Heal 2.', i: 'shiny-apple', f: (a) => a.heal(2) },
  wildfire: {
    n: 'Wildfire',
    t: 'W',
    k: 'deed',
    tags: ['Fire'],
    c: 3,
    p: 1,
    x: 'Banish a card from your hand or discard. If it was a Plant, +3 power.',
    i: 'burning-forest',
    f: (a) =>
      a.banish((c) => {
        if (a.has(c, 'Plant')) a.pow(3);
      }),
  },
  cat: {
    n: 'Alley Cat',
    t: 'W',
    k: 'ally',
    tags: ['Beast', 'Trickster'],
    c: 3,
    p: 2,
    x: 'Nine lives: if your hero would fall with this in your hand, discard it and hang on at 1 life.',
    i: 'cat',
  },
  moon: {
    n: 'Full Moon',
    t: 'W',
    k: 'place',
    tags: ['Spirit', 'Storm'],
    c: 5,
    p: 0,
    x: 'Stays out. The first Beast you play each turn is played twice.',
    i: 'moon',
    twice: (a, c) => a.has(c, 'Beast'),
  },
  ring: {
    n: 'Mushroom Ring',
    t: 'W',
    k: 'item',
    tags: ['Plant', 'Trickster'],
    c: 4,
    p: 1,
    x: 'Do the last card you played again.',
    i: 'mushrooms-cluster',
    f: (a) => {
      const l = a.last();
      if (l && l.id != 'ring') a.again(l);
    },
  },
  migrate: { n: 'Great Migration', t: 'W', k: 'deed', tags: ['Beast'], c: 5, p: 0, x: 'Draw 3.', i: 'deer', f: (a) => a.draw(3) },
  goldgoose: {
    n: 'Golden Goose',
    t: 'W',
    k: 'ally',
    tags: ['Beast', 'Feast', 'Royal'],
    c: 6,
    p: 2,
    x: 'Score 1 point every time you play this.',
    i: 'goose',
    f: (a) => a.pts(1),
  },
  whip: {
    n: 'Thorn Whip',
    t: 'W',
    k: 'weapon',
    tags: ['Plant'],
    c: 4,
    a: 2,
    x: '+2 attack for each Plant you play.',
    i: 'thorny-vine',
    w: (a, c) => {
      if (a.has(c, 'Plant')) a.str(2);
    },
  },
  shell: {
    n: 'Turtle Shell',
    t: 'W',
    k: 'armor',
    tags: ['Beast'],
    c: 3,
    d: 2,
    x: 'Heal 1 at the start of your turn.',
    i: 'turtle-shell',
    start: (a) => a.heal(1),
  },
  wolf: {
    mn: 'Grows',
    mt: 'Gains 2 health and hits 1 harder every round.',
    n: 'Big Bad Wolf',
    t: 'W',
    k: 'villain',
    tags: ['Beast', 'Trickster'],
    h: 5,
    s: 4,
    v: 2,
    p: 2,
    x: '+1 power for each other Beast played this turn.',
    i: 'werewolf',
    f: (a) => a.pow(a.n('Beast') - 1),
  },
  shark: {
    mn: 'Smells blood',
    mt: 'Every round it strikes whoever has the least life.',
    n: 'Land Shark',
    t: 'W',
    k: 'villain',
    tags: ['Beast'],
    h: 8,
    s: 6,
    v: 3,
    p: 3,
    x: '+3 attack.',
    i: 'shark-jaws',
    f: (a) => a.str(3),
  },
  locust: {
    mn: 'Eats cards',
    mt: 'Every round it eats the cheapest card in its row.',
    n: 'Locust Swarm',
    t: 'W',
    k: 'villain',
    tags: ['Beast', 'Storm'],
    h: 4,
    s: 3,
    v: 1,
    p: 1,
    x: 'Banish a card from your hand or discard.',
    i: 'flying-beetle',
    f: (a) => a.banish(),
  },
  hippo: {
    mn: 'Tramples',
    mt: 'Strikes everyone again every second round.',
    n: 'Furious Elephant',
    t: 'W',
    k: 'villain',
    tags: ['Beast'],
    h: 9,
    s: 7,
    v: 4,
    p: 3,
    x: 'Draw 1.',
    i: 'elephant-head',
    f: (a) => a.draw(1),
  },
  // FORGE
  tinker: {
    n: 'Tinkerer',
    t: 'F',
    k: 'ally',
    tags: ['Mind', 'Machine'],
    c: 2,
    p: 1,
    x: '+1 power for each piece of gear you wear (up to 3).',
    i: 'blacksmith',
    f: (a) => a.pow(Math.min(3, a.gear())),
  },
  steam: {
    n: 'Steam Engine',
    t: 'F',
    k: 'item',
    tags: ['Machine', 'Fire'],
    c: 4,
    p: 2,
    x: 'Every Machine you play after this gives +2 power.',
    i: 'steam-locomotive',
    w: (a, c) => {
      if (a.has(c, 'Machine')) a.pow(2);
    },
  },
  press: {
    n: 'Printing Press',
    t: 'F',
    k: 'item',
    tags: ['Machine', 'Mind'],
    c: 4,
    p: 1,
    x: 'The next card you play this turn is played twice.',
    i: 'papers',
    twice: () => 1,
  },
  coffee: { n: 'Too Much Coffee', t: 'F', k: 'item', tags: ['Feast'], c: 3, p: 0, x: 'Draw 2.', i: 'coffee-cup', f: (a) => a.draw(2) },
  dynamite: {
    n: 'Dynamite',
    t: 'F',
    k: 'item',
    tags: ['Fire'],
    c: 2,
    p: 0,
    x: '+5 attack and one more attack this turn. Then this is banished.',
    i: 'dynamite',
    f: (a) => {
      a.str(5);
      a.p.T.xatk++;
      a.me.gone = 1;
    },
  },
  junk: {
    n: 'Junkyard',
    t: 'F',
    k: 'place',
    tags: ['Machine'],
    c: 3,
    p: 0,
    x: 'Stays out. Whenever you banish a card, +2 power.',
    i: 'trash-can',
    ban: (a) => a.pow(2),
  },
  recycle: {
    n: 'The Recycler',
    t: 'F',
    k: 'item',
    tags: ['Machine'],
    c: 3,
    p: 1,
    x: 'Banish a card from your hand or discard, then draw 1.',
    i: 'recycle',
    f: (a) => a.banish(() => a.draw(1)),
  },
  butler: {
    n: 'Robot Butler',
    t: 'F',
    k: 'ally',
    tags: ['Machine', 'Feast'],
    c: 5,
    p: 2,
    x: 'Draw 1. +1 power for each other Feast played.',
    i: 'robot-golem',
    f: (a) => {
      a.draw(1);
      a.pow(a.n('Feast') - 1);
    },
  },
  telegraph: {
    n: 'Telegraph',
    t: 'F',
    k: 'item',
    tags: ['Machine', 'Storm'],
    c: 3,
    p: 1,
    x: 'Draw 1. If you played a Lore card, draw 2 instead.',
    i: 'radio-tower',
    f: (a) => a.draw(a.nt('L') ? 2 : 1),
  },
  blueprint: {
    n: 'Mad Blueprint',
    t: 'F',
    k: 'item',
    tags: ['Mind'],
    c: 2,
    p: 1,
    x: 'The next gear you buy this turn costs 3 less and goes straight into your hand.',
    i: 'scroll-unfurled',
    f: (a) => {
      a.p.T.gearOff += 3;
    },
  },
  lab: {
    n: 'Monster Lab',
    t: 'F',
    k: 'place',
    tags: ['Machine', 'Spirit'],
    c: 5,
    p: 0,
    x: 'Stays out. The first Storm or Fire you play each turn: take a card from your discard into your hand.',
    i: 'chemical-tank',
    w: (a, c) => {
      if (!a.me.used && a.has(c, 'Storm', 'Fire') && a.p.discard.length) {
        a.me.used = 1;
        a.fetch();
      }
    },
  },
  ada: {
    n: 'Ada Lovelace',
    t: 'F',
    k: 'ally',
    tags: ['Mind'],
    c: 6,
    p: 1,
    x: '+1 power for every different tag you played this turn.',
    i: 'abacus',
    f: (a) => a.pow(a.tags()),
  },
  xbow: {
    n: 'Crossbow',
    t: 'F',
    k: 'weapon',
    tags: ['Machine'],
    c: 3,
    a: 2,
    x: '+3 attack against bosses.',
    i: 'crossbow',
    vs: (a, m) => (D[m.id].k == 'boss' ? 3 : 0),
  },
  cannon: {
    n: 'Hand Cannon',
    t: 'F',
    k: 'weapon',
    tags: ['Fire'],
    c: 6,
    a: 4,
    x: '+1 attack for each Fire you play.',
    i: 'cannon',
    w: (a, c) => {
      if (a.has(c, 'Fire')) a.str(1);
    },
  },
  plate: { n: 'Plate Armor', t: 'F', k: 'armor', tags: ['Royal'], c: 4, d: 3, x: '', i: 'breastplate' },
  boots: {
    n: 'Rubber Boots',
    t: 'F',
    k: 'armor',
    tags: ['Storm'],
    c: 2,
    d: 1,
    x: 'Each Storm you play gives +2 power.',
    i: 'boots',
    w: (a, c) => {
      if (a.has(c, 'Storm')) a.pow(2);
    },
  },
  train: {
    mn: 'Fuse',
    mt: 'When its fuse runs out it crashes into everyone, 3 harder, and is gone.',
    n: 'Runaway Train',
    t: 'F',
    k: 'villain',
    tags: ['Machine', 'Fire'],
    h: 8,
    s: 6,
    v: 3,
    p: 2,
    x: '+1 power and +1 attack for each other Machine played.',
    i: 'steam-locomotive',
    f: (a) => {
      const n = a.n('Machine') - 1;
      a.pow(n);
      a.str(n);
    },
  },
  landlord: {
    mn: 'Raises rent',
    mt: 'Everything in his row costs 2 more.',
    n: 'The Landlord',
    t: 'F',
    k: 'villain',
    tags: ['Royal', 'Mind'],
    h: 5,
    s: 3,
    v: 2,
    p: 2,
    x: '+1 power for each place you own.',
    i: 'top-hat',
    f: (a) => a.pow(a.p.places.length),
  },
  madsci: {
    mn: 'Builds bots',
    mt: 'Every round he adds a robot to his row.',
    n: 'Mad Scientist',
    t: 'F',
    k: 'villain',
    tags: ['Mind', 'Storm'],
    h: 7,
    s: 4,
    v: 3,
    p: 2,
    x: 'Do the last card you played again.',
    i: 'erlenmeyer',
    f: (a) => {
      const l = a.last();
      if (l && l.id != 'ring' && l.id != 'madsci') a.again(l);
    },
  },
  vending: {
    n: 'Evil Vending Machine',
    t: 'F',
    k: 'villain',
    tags: ['Machine', 'Feast'],
    h: 4,
    s: 3,
    v: 1,
    p: 1,
    x: 'Draw 1.',
    i: 'vending-machine',
    f: (a) => a.draw(1),
  },
  // LORE
  red: {
    n: 'Red Riding Hood',
    t: 'L',
    k: 'ally',
    tags: ['Feast'],
    c: 2,
    p: 1,
    x: '+2 power if you played a Beast.',
    i: 'hood',
    f: (a) => {
      if (a.n('Beast')) a.pow(2);
    },
  },
  pigs: {
    n: 'Three Little Pigs',
    t: 'L',
    k: 'ally',
    tags: ['Beast', 'Feast'],
    c: 3,
    p: 1,
    g: 1,
    x: 'Guard 1. +1 power for each place and armor you have out.',
    i: 'pig',
    f: (a) => a.pow(a.p.places.length + a.p.armor.length),
  },
  ghost: {
    n: 'Helpful Ghost',
    t: 'L',
    k: 'ally',
    tags: ['Spirit'],
    c: 2,
    p: 1,
    x: '+1 power for each of your fallen heroes (up to 3).',
    i: 'ghost',
    f: (a) => a.pow(Math.min(3, a.p.fallen)),
  },
  robin: {
    n: 'Robin Hood',
    t: 'L',
    k: 'ally',
    tags: ['Trickster'],
    c: 5,
    p: 2,
    x: 'Steal 1 point from the rival with the most.',
    i: 'robin-hood-hat',
    f: (a) => a.steal(1),
  },
  lamp: {
    n: 'Lamp of Wishes',
    t: 'L',
    k: 'item',
    tags: ['Spirit', 'Fire'],
    c: 5,
    p: 2,
    x: '+2 attack and draw 1.',
    i: 'magic-lamp',
    f: (a) => {
      a.str(2);
      a.draw(1);
    },
  },
  bush: {
    n: 'Burning Bush',
    t: 'L',
    k: 'item',
    tags: ['Plant', 'Fire', 'Spirit'],
    c: 3,
    p: 1,
    x: 'Take a card from your discard into your hand.',
    i: 'burning-tree',
    f: (a) => a.fetch(),
  },
  trojan: {
    n: 'Trojan Horse',
    t: 'L',
    k: 'item',
    tags: ['Machine', 'Beast', 'Trickster'],
    c: 4,
    p: 1,
    x: '+2 attack. When you capture something this turn, draw 2.',
    i: 'trojan-horse',
    f: (a) => a.str(2),
    kill: (a) => {
      if (!a.me.used) {
        a.me.used = 1;
        a.draw(2);
      }
    },
  },
  ark: {
    n: "Noah's Ark",
    t: 'L',
    k: 'place',
    tags: ['Beast', 'Storm'],
    c: 5,
    p: 0,
    x: 'Stays out. When you play your second Beast in a turn, draw 2.',
    i: 'drakkar',
    w: (a, c) => {
      if (!a.me.used && a.has(c, 'Beast') && a.n('Beast') >= 2) {
        a.me.used = 1;
        a.draw(2);
      }
    },
  },
  phoenix: {
    n: 'Phoenix',
    t: 'L',
    k: 'ally',
    tags: ['Beast', 'Fire', 'Spirit'],
    c: 5,
    p: 2,
    x: 'If this is banished, it comes straight back to your hand and gives +3 power.',
    i: 'egyptian-bird',
  },
  beans: {
    n: 'Magic Beans',
    t: 'L',
    k: 'item',
    tags: ['Plant'],
    c: 2,
    p: 1,
    x: 'The next card you buy this turn goes into your hand.',
    i: 'beanstalk',
    f: (a) => {
      a.p.T.toHand++;
    },
  },
  cauldron: {
    n: "Witch's Cauldron",
    t: 'L',
    k: 'item',
    tags: ['Feast', 'Spirit', 'Fire'],
    c: 3,
    p: 1,
    x: 'Banish a card from your hand or discard. Gain power equal to its cost (up to 4).',
    i: 'cauldron',
    f: (a) => a.banish((c) => a.pow(Math.min(4, D[c.id].c || D[c.id].v || 0))),
  },
  midas: {
    n: 'King Midas',
    t: 'L',
    k: 'ally',
    tags: ['Royal'],
    c: 5,
    p: 2,
    x: 'Every item you play after this gives +2 power.',
    i: 'crown',
    w: (a, c) => {
      if (D[c.id].k == 'item') a.pow(2);
    },
  },
  sword: {
    n: 'Sword in the Stone',
    t: 'L',
    k: 'weapon',
    tags: ['Royal'],
    c: 5,
    a: 3,
    x: '+3 attack on any turn you play a Royal.',
    i: 'sword-in-stone',
    w: (a, c) => {
      if (!a.me.used && a.has(c, 'Royal')) {
        a.me.used = 1;
        a.str(3);
      }
    },
  },
  cloak: {
    n: 'Cloak of Shadows',
    t: 'L',
    k: 'armor',
    tags: ['Spirit', 'Trickster'],
    c: 3,
    d: 2,
    x: 'Your next hero keeps this when yours falls.',
    i: 'cloak',
    keep: 1,
  },
  sling: {
    n: "David's Sling",
    t: 'L',
    k: 'weapon',
    tags: ['Trickster'],
    c: 2,
    a: 1,
    x: '+4 attack against anything with 8 or more health.',
    i: 'sling',
    vs: (a, m) => (a.g.hp(m) >= 8 ? 4 : 0),
  },
  pandora: {
    n: "Pandora's Box",
    t: 'L',
    k: 'item',
    tags: ['Trickster', 'Spirit'],
    c: 3,
    p: 4,
    x: 'Take 2 damage.',
    i: 'open-treasure-chest',
    f: (a) => a.hurt(2),
  },
  stepmom: {
    mn: 'Curses',
    mt: 'Nobody can heal while she is out.',
    n: 'Evil Stepmother',
    t: 'L',
    k: 'villain',
    tags: ['Royal', 'Trickster'],
    h: 4,
    s: 3,
    v: 1,
    p: 2,
    x: '',
    i: 'witch-face' || 0,
  },
  medusa: {
    mn: 'Petrifies',
    mt: 'Every ally you play gives 1 less power.',
    n: 'Medusa',
    t: 'L',
    k: 'villain',
    tags: ['Beast', 'Spirit'],
    h: 8,
    s: 5,
    v: 3,
    p: 2,
    x: '+4 attack if you played two or more Beasts.',
    i: 'medusa-head',
    f: (a) => {
      if (a.n('Beast') >= 2) a.str(4);
    },
  },
  horseman: {
    mn: 'Guards bosses',
    mt: 'Nobody can attack a boss while he is out.',
    n: 'Headless Horseman',
    t: 'L',
    k: 'villain',
    tags: ['Spirit', 'Beast'],
    h: 6,
    s: 4,
    v: 2,
    p: 2,
    x: '+1 power for each of your fallen heroes (up to 3).',
    i: 'horse-head',
    f: (a) => a.pow(Math.min(3, a.p.fallen)),
  },
  rumpel: {
    mn: 'Steals',
    mt: 'Every round he takes 1 point from the leader. Capture him to get it.',
    n: 'Rumpelstiltskin',
    t: 'L',
    k: 'villain',
    tags: ['Trickster'],
    h: 6,
    s: 3,
    v: 2,
    p: 1,
    x: 'Steal 1 point from the rival with the most.',
    i: 'imp-laugh',
    f: (a) => a.steal(1),
  },
  // BOSSES
  kraken: {
    mn: 'Grabs cards',
    mt: 'Every round it grabs the best card on the table. Beat it and everything it holds is yours too.',
    n: 'The Kraken',
    t: 'W',
    k: 'boss',
    tags: ['Beast', 'Storm'],
    h: 14,
    s: 5,
    v: 5,
    x: 'Knocks a piece of gear off anyone it wounds.',
    i: 'kraken-tentacle',
    hit: (g, p) => {
      const z = p.weapons.length ? p.weapons : p.armor;
      const c = z.pop();
      if (c) {
        p.discard.push(c);
        return `${D[c.id].n} got knocked into the discard pile`;
      }
    },
  },
  colossus: {
    mn: 'Plated',
    mt: 'Power cannot hurt it. Only attack counts.',
    n: 'Iron Colossus',
    t: 'F',
    k: 'boss',
    tags: ['Machine', 'Royal'],
    h: 12,
    s: 6,
    v: 6,
    x: '',
    i: 'metal-golem-head' || 0,
  },
  dragon: {
    mn: 'Hoards points',
    mt: 'It takes 1 point from every player, then 2 the next round. Beat it and the whole hoard is yours.',
    n: 'The Last Dragon',
    t: 'L',
    k: 'boss',
    tags: ['Beast', 'Fire', 'Spirit'],
    h: 14,
    s: 5,
    v: 5,
    x: 'Burns a card out of the hand of anyone it wounds.',
    i: 'dragon-head',
    hit: (g, p) => {
      const c = p.hand.splice(0, 1)[0];
      if (c) {
        g.grave.push(c);
        return `${D[c.id].n} burned up`;
      }
    },
  },
  time: {
    mn: 'Damage sticks',
    mt: 'Every hit counts, and pays 1 point for each 10 damage. The last hit pays 5 more. His weak spot changes every round.',
    n: 'Father Time',
    t: 'N',
    k: 'boss',
    tags: ['Spirit'],
    h: 52,
    s: 7,
    v: 7,
    x: 'Everyone draws one card fewer.',
    i: 'hourglass',
  },
  whaleb: {
    mn: 'Eats points',
    mt: 'Points from captured villains go into its belly. When somebody beats it, everybody gets theirs back. If it leaves, it coughs them up.',
    n: 'Leviathan',
    t: 'W',
    k: 'boss',
    tags: ['Beast', 'Feast', 'Storm'],
    h: 15,
    s: 5,
    v: 6,
    x: '',
    i: 'whale-tail',
  },
  gale: {
    mn: 'Moves hands',
    mt: 'Every round, everyone passes their whole hand to the next player. For keeps.',
    n: 'Typhon, Father of Storms',
    t: 'W',
    k: 'boss',
    tags: ['Storm', 'Spirit'],
    h: 14,
    s: 5,
    v: 5,
    x: '',
    i: 'half-tornado',
  },
  friday: {
    mn: '5 card limit',
    mt: 'Nobody can play more than five cards in a turn while it is out.',
    n: 'The Doomsday Clock',
    t: 'F',
    k: 'boss',
    tags: ['Machine', 'Storm'],
    h: 13,
    s: 5,
    v: 5,
    x: '',
    i: 'clockwork',
  },
  algo: {
    mn: 'Wants matches',
    mt: 'A card that shares no tag with the one you played just before it gives 2 less power. Plain cards are exempt.',
    n: 'The Machine Mind',
    t: 'F',
    k: 'boss',
    tags: ['Machine', 'Mind'],
    h: 14,
    s: 5,
    v: 5,
    x: '',
    i: 'mesh-network',
  },
  zeus: {
    mn: 'Zaps 5+ cost',
    mt: 'Playing a card that costs 5 or more gets you zapped for 2.',
    n: 'Zeus, in a Mood',
    t: 'L',
    k: 'boss',
    tags: ['Storm', 'Royal'],
    h: 14,
    s: 6,
    v: 5,
    x: '',
    i: 'zeus-sword',
  },
  kidking: {
    mn: 'Hits leader',
    mt: 'He only strikes the player in first place. Last place gets +6 against him.',
    n: 'The Mad King',
    t: 'L',
    k: 'boss',
    tags: ['Royal', 'Feast', 'Trickster'],
    h: 17,
    s: 8,
    v: 5,
    x: '',
    i: 'meeple-king',
  },
  krakatoa: {
    mn: 'Burns cards',
    mt: 'Every round it burns the most expensive card for sale in each row.',
    n: 'Krakatoa',
    t: 'W',
    k: 'boss',
    tags: ['Fire', 'Storm'],
    h: 14,
    s: 6,
    v: 5,
    x: '',
    i: 'smoking-volcano',
  },
  customer: {
    mn: 'Wants',
    mt: 'Each round he calls for a tag. Cards with it give 2 more power. Cards without it give none. Plain cards are exempt.',
    n: 'The Dungeon Master',
    t: 'F',
    k: 'boss',
    tags: ['Royal', 'Feast', 'Mind'],
    h: 13,
    s: 5,
    v: 5,
    x: '',
    i: 'shouting',
  },
  ragna: {
    mn: 'Double hits',
    mt: "Everyone's hero and weapons hit twice as hard. Falling costs no points.",
    n: 'Ragnarok',
    t: 'L',
    k: 'boss',
    tags: ['Storm', 'Fire', 'Spirit'],
    h: 24,
    s: 8,
    v: 6,
    x: '',
    i: 'burning-meteor',
  },
  davy: {
    mn: 'No gear',
    mt: 'Weapons and armor add nothing while he is out. Everyone fights bare-handed.',
    n: 'Davy Jones',
    t: 'L',
    k: 'boss',
    tags: ['Spirit', 'Storm'],
    h: 13,
    s: 4,
    v: 6,
    x: '',
    i: 'octoman',
  },
  fortuna: {
    mn: 'Random price',
    mt: 'Every card costs a random amount from 1 to 6, and it changes every round.',
    n: 'Fortuna, Lady Luck',
    t: 'L',
    k: 'boss',
    tags: ['Trickster', 'Royal', 'Machine'],
    h: 14,
    s: 5,
    v: 5,
    x: '',
    i: 'tarot-10-wheel-of-fortune',
  },
  frog1: { n: 'A Frog', t: 'N', k: 'ally', tags: ['Beast'], c: 0, p: 1, x: 'Mostly friendly.', i: 'frog' },
  // TREASURES
  horn: { n: 'Horn of Plenty', t: 'W', k: 'item', tags: ['Feast', 'Plant'], c: 8, p: 4, x: 'Heal 3.', i: 'cornucopia', f: (a) => a.heal(3), tr: 1 },
  motion: {
    n: 'Perpetual Motion Machine',
    t: 'F',
    k: 'item',
    tags: ['Machine', 'Mind'],
    c: 8,
    p: 2,
    x: 'Draw 2.',
    i: 'gears',
    f: (a) => a.draw(2),
    tr: 1,
  },
  crownno: {
    n: 'Crown of Nobody',
    t: 'L',
    k: 'item',
    tags: ['Royal', 'Spirit'],
    c: 8,
    p: 2,
    x: 'Score 1 point every time you play this. +3 attack.',
    i: 'jewel-crown',
    f: (a) => {
      a.pts(1);
      a.str(3);
    },
    tr: 1,
  },
  bottle: {
    n: 'Storm in a Bottle',
    t: 'W',
    k: 'item',
    tags: ['Storm', 'Trickster'],
    c: 8,
    p: 2,
    x: 'The next card you play is played twice.',
    i: 'potion-ball',
    twice: () => 1,
    tr: 1,
  },
  globe: {
    n: 'Everything Map',
    t: 'F',
    k: 'item',
    tags: ['Mind', 'Royal'],
    c: 8,
    p: 3,
    x: 'Counts as all three types.',
    i: 'treasure-map',
    all: 1,
    tr: 1,
  },
};
const LIKES = {
  wolfpack: ['Beast'],
  bees: ['Plant', 'Feast'],
  bolt: ['Machine'],
  oak: ['@W'],
  wildfire: ['Plant'],
  moon: ['Beast'],
  whip: ['Plant'],
  wolf: ['Beast'],
  tinker: ['=weapon', '=armor'],
  steam: ['Machine'],
  junk: ['#wildfire', '#recycle', '#cauldron', '#locust', '#dynamite', '#flytrap'],
  recycle: ['#phoenix', '#junk'],
  butler: ['Feast'],
  telegraph: ['@L'],
  blueprint: ['=weapon', '=armor'],
  lab: ['Storm', 'Fire'],
  cannon: ['Fire'],
  boots: ['Storm'],
  train: ['Machine'],
  landlord: ['=place'],
  red: ['Beast'],
  pigs: ['=place', '=armor'],
  trojan: ['=villain'],
  ark: ['Beast'],
  cauldron: ['#phoenix'],
  midas: ['=item'],
  sword: ['Royal'],
  xbow: ['=boss'],
  sling: ['=boss'],
  medusa: ['Beast'],
  antlers: ['Beast'],
  nest: ['=villain'],
  claws: ['=villain'],
  bark: ['Plant'],
  flamer: ['Fire'],
  rocket: ['Machine'],
  mask: ['Fire'],
  hammer: ['Storm'],
  wand: ['Spirit'],
  fleece: ['Royal'],
  sasquatch: ['Beast'],
  darwin: ['#wildfire', '#recycle', '#cauldron', '#locust', '#flytrap', '#dynamite'],
  raccoon: ['Trickster'],
  tesla: ['Storm', 'Machine'],
  leo: ['=weapon', '=armor'],
  baba: ['Spirit', 'Feast'],
  arthur: ['Royal', '=weapon'],
};
const isGear = (id) => D[id].k == 'weapon' || D[id].k == 'armor';
const CALM = ['grudge', 'wolf', 'hippo', 'train', 'shark'];
const kindOf = (m) => D[m.id].mz || m.id;
const NK = {
  W: [
    'wolfpack',
    'bees',
    'bear',
    'cater',
    'bolt',
    'oak',
    'raven',
    'apple',
    'wildfire',
    'cat',
    'moon',
    'ring',
    'migrate',
    'goldgoose',
    'whip',
    'shell',
    'antlers',
    'nest',
    'claws',
    'bark',
    'porc',
    'moss',
    'squirrel',
    'mosq',
    'quick',
    'flytrap',
    'wolf',
    'shark',
    'locust',
    'hippo',
  ],
  F: [
    'tinker',
    'steam',
    'press',
    'coffee',
    'dynamite',
    'junk',
    'recycle',
    'butler',
    'telegraph',
    'blueprint',
    'lab',
    'ada',
    'xbow',
    'cannon',
    'plate',
    'boots',
    'wrench',
    'flamer',
    'rocket',
    'mask',
    'toaster',
    'bot',
    'tax',
    'gremlin',
    'train',
    'landlord',
    'madsci',
    'vending',
  ],
  L: [
    'red',
    'pigs',
    'ghost',
    'robin',
    'lamp',
    'bush',
    'trojan',
    'ark',
    'phoenix',
    'beans',
    'cauldron',
    'midas',
    'sword',
    'cloak',
    'sling',
    'pandora',
    'hammer',
    'wand',
    'broom',
    'halo',
    'fleece',
    'goblin',
    'skel',
    'troll',
    'vamp',
    'stepmom',
    'medusa',
    'horseman',
    'rumpel',
  ],
};
D.time.fin = 1;
D.time.hx = 1;
const stick = ' Damage sticks, and pays 1 point for each 10. The last hit pays 5 more.';
Object.assign(D, {
  sandman: {
    fin: 1,
    hx: 1,
    mn: 'Puts cards to sleep',
    mt: 'At the start of your turn, your two best cards fall asleep. They wake up on your next turn.' + stick,
    n: 'The Sandman',
    t: 'N',
    k: 'boss',
    tags: ['Spirit', 'Mind'],
    h: 52,
    s: 6,
    v: 7,
    x: 'Everyone draws one card fewer.',
    i: 'night-sleep',
  },
  paler: {
    fin: 1,
    hx: 0.95,
    mn: 'Takes the weakest',
    mt: 'Every round, the hero with the least life falls, no matter what. If it is a tie, he takes the one with more points.' + stick,
    n: 'The Pale Rider',
    t: 'N',
    k: 'boss',
    tags: ['Spirit', 'Beast'],
    h: 52,
    s: 5,
    v: 7,
    x: 'Everyone draws one card fewer.',
    i: 'cloaked-figure-on-horseback',
  },
  devour: {
    fin: 1,
    hx: 1,
    mn: 'Eats a row',
    mt: 'Every round he eats every card for sale in the fullest row, and heals 8 for each one. Buy them first and he goes hungry.' + stick,
    n: 'The World Eater',
    t: 'N',
    k: 'boss',
    tags: ['Feast', 'Storm'],
    h: 52,
    s: 7,
    v: 7,
    x: 'Everyone draws one card fewer.',
    i: 'planet-core',
  },
  shadowb: {
    fin: 1,
    hx: 1.05,
    mn: 'Copies you',
    mt:
      "It hits each player with that player's own attack, from their hero and weapons, up to 16. Taking damage from your own sword is a strange feeling." +
      stick,
    n: 'Your Own Shadow',
    t: 'N',
    k: 'boss',
    tags: ['Trickster', 'Mind'],
    h: 52,
    s: 0,
    v: 7,
    x: 'Everyone draws one card fewer.',
    i: 'shadow-follower',
  },
  echidna: {
    fin: 1,
    hx: 0.85,
    mn: 'Spawns monsters',
    mt:
      'Every round another enemy crawls into each row. While enemies are out they protect her, and each hit on her does 2 less for each one.' + stick,
    n: 'The Mother of Monsters',
    t: 'N',
    k: 'boss',
    tags: ['Beast', 'Plant'],
    h: 52,
    s: 6,
    v: 7,
    x: 'Everyone draws one card fewer.',
    i: 'hydra-shot',
  },
  nemeanb: {
    mn: 'Ignores attack',
    mt: 'Its hide stops every blade. Attack does nothing to it. Only power counts.',
    n: 'The Nemean Lion',
    t: 'W',
    k: 'boss',
    tags: ['Beast', 'Royal'],
    h: 12,
    s: 6,
    v: 6,
    x: '',
    i: 'lion',
  },
  hydrab: {
    mn: 'Grows heads',
    mt: 'Every round it grows another head: 4 more health, and it hits for 1 more.',
    n: 'The Hydra',
    t: 'W',
    k: 'boss',
    tags: ['Beast', 'Storm'],
    h: 12,
    s: 4,
    v: 6,
    x: '',
    i: 'hydra',
  },
  wintr: {
    mn: '+2 cost',
    mt: 'Every card costs 2 more while he is out.',
    n: 'Old Man Winter',
    t: 'W',
    k: 'boss',
    tags: ['Storm', 'Spirit'],
    h: 14,
    s: 5,
    v: 5,
    x: '',
    i: 'ice-spell-cast',
  },
  spidq: {
    mn: 'One buy',
    mt: 'Her webs are everywhere. Nobody can buy more than one card a turn.',
    n: 'The Spider Queen',
    t: 'W',
    k: 'boss',
    tags: ['Beast', 'Royal', 'Trickster'],
    h: 14,
    s: 5,
    v: 5,
    x: '',
    i: 'hanging-spider',
  },
  redb: {
    mn: 'Strikes twice',
    mt: 'He comes around for a second pass. When he strikes, he strikes twice.',
    n: 'The Red Baron',
    t: 'F',
    k: 'boss',
    tags: ['Machine', 'Storm', 'Royal'],
    h: 13,
    s: 4,
    v: 6,
    x: '',
    i: 'biplane',
  },
  blackk: {
    mn: 'No armor',
    mt: 'Armor adds nothing while he is out.',
    n: 'The Black Knight',
    t: 'F',
    k: 'boss',
    tags: ['Royal', 'Machine'],
    h: 15,
    s: 5,
    v: 5,
    x: '',
    i: 'black-knight-helm',
  },
  emperb: {
    mn: 'Smaller hands',
    mt: 'Everyone draws one card fewer while he is out.',
    n: 'The Galactic Emperor',
    t: 'F',
    k: 'boss',
    tags: ['Royal', 'Storm', 'Machine'],
    h: 15,
    s: 6,
    v: 6,
    x: '',
    i: 'tarot-04-the-emperor',
  },
  fafnir: {
    mn: 'Buying hurts',
    mt: 'He guards every treasure. Each card you buy costs you 2 life.',
    n: 'Fafnir',
    t: 'L',
    k: 'boss',
    tags: ['Beast', 'Fire'],
    h: 15,
    s: 5,
    v: 6,
    x: '',
    i: 'wyvern',
  },
  rasp: {
    mn: 'Gets back up',
    mt: 'Other bosses rest for a round after a beating. He does not. Beat him and the next player can go right after him.',
    n: 'Rasputin',
    t: 'L',
    k: 'boss',
    tags: ['Trickster', 'Spirit', 'Mind'],
    h: 10,
    s: 5,
    v: 5,
    x: '',
    i: 'beard',
  },
  boogb: {
    mn: 'Scares cards',
    mt: 'He is under the bed. The first card you play each turn gives no power.',
    n: 'The Boogeyman',
    t: 'L',
    k: 'boss',
    tags: ['Spirit', 'Trickster'],
    h: 14,
    s: 6,
    v: 5,
    x: '',
    i: 'evil-eyes',
  },
});
Object.assign(D, {
  sharkq: {
    n: 'The Great White',
    t: 'W',
    k: 'boss',
    tags: ['Beast', 'Storm'],
    h: 14,
    s: 5,
    v: 5,
    x: '',
    mn: 'Hunts the weak',
    mt: 'It never rests between strikes. Every round it goes for whoever has the least life.',
    i: 'shark-jaws',
  },
  wormq: {
    n: 'The Sandworm',
    t: 'W',
    k: 'boss',
    tags: ['Beast', 'Fire'],
    h: 15,
    s: 5,
    v: 5,
    x: '',
    mn: 'Swallows places',
    mt: "Every round it swallows each player's oldest place and spits it into their discard pile.",
    i: 'worm-mouth',
  },
  plagueq: {
    n: 'The Rat King',
    t: 'W',
    k: 'boss',
    tags: ['Beast', 'Royal'],
    h: 13,
    s: 4,
    v: 5,
    x: '',
    mn: 'Spreads plague',
    mt: 'Every round, everybody gets a Knot in their discard pile.',
    i: 'rat',
  },
  locustq: {
    n: 'The Locust King',
    t: 'W',
    k: 'boss',
    tags: ['Beast', 'Royal'],
    h: 13,
    s: 5,
    v: 5,
    x: '',
    mn: 'Eats the best',
    mt: "Every round he eats the best card in the leader's discard pile. Boss cards and treasures are too tough to chew.",
    i: 'ants',
  },
  swampq: {
    n: 'The Swamp King',
    t: 'W',
    k: 'boss',
    tags: ['Plant', 'Royal'],
    h: 14,
    s: 5,
    v: 5,
    x: '',
    mn: 'No flips',
    mt: 'Nobody can flip extra cards while he is out.',
    i: 'swamp',
    rz: 'quick',
  },
  raptorq: {
    n: 'The Alpha Raptor',
    t: 'W',
    k: 'boss',
    tags: ['Beast'],
    h: 12,
    s: 5,
    v: 5,
    x: '',
    mn: 'Hunts in packs',
    mt: 'It is 2 harder to beat for each villain on the table. Clear them out first.',
    i: 'velociraptor',
  },
  treeq: {
    n: 'The Man-Eating Tree',
    t: 'W',
    k: 'boss',
    tags: ['Plant', 'Feast'],
    h: 14,
    s: 5,
    v: 5,
    x: '',
    mn: 'No healing',
    mt: 'Nobody can heal while it is out.',
    i: 'evil-tree',
    rz: 'stepmom',
  },
  jerseyq: {
    n: 'The Jersey Devil',
    t: 'W',
    k: 'boss',
    tags: ['Beast', 'Spirit'],
    h: 12,
    s: 5,
    v: 5,
    x: '',
    mn: 'Hard to find',
    mt: 'You can only attack it after you capture something else in the same turn.',
    i: 'devil-mask',
  },
  bomberq: {
    n: 'The Mad Bomber',
    t: 'F',
    k: 'boss',
    tags: ['Fire', 'Machine'],
    h: 13,
    s: 4,
    v: 5,
    x: '',
    mn: 'Lights a fuse',
    mt: 'If nobody beats him for two rounds, his bomb goes off and hits everyone for 6. Defense does not help.',
    i: 'unlit-bomb',
  },
  caponeq: {
    n: 'Al Capone',
    t: 'F',
    k: 'boss',
    tags: ['Trickster', 'Royal'],
    h: 14,
    s: 5,
    v: 5,
    x: '',
    mn: 'Takes a cut',
    mt: 'The first 2 power you make each turn goes to him.',
    i: 'fedora',
    rz: 'douglas',
  },
  ghosttr: {
    n: 'The Phantom Train',
    t: 'F',
    k: 'boss',
    tags: ['Machine', 'Spirit'],
    h: 14,
    s: 4,
    v: 5,
    x: '',
    mn: 'Never stops',
    mt: 'Most bosses strike every other round. This one strikes every round.',
    i: 'steam-locomotive',
  },
  repoq: {
    n: 'The Repo Man',
    t: 'F',
    k: 'boss',
    tags: ['Trickster', 'Machine'],
    h: 13,
    s: 5,
    v: 5,
    x: '',
    mn: 'Takes gear',
    mt: 'Anyone he wounds loses their newest piece of gear to their discard pile.',
    i: 'key',
  },
  handq: {
    n: 'The Invisible Hand',
    t: 'F',
    k: 'boss',
    tags: ['Mind', 'Trickster'],
    h: 14,
    s: 5,
    v: 5,
    x: '',
    mn: 'Raises prices',
    mt: 'Every card anybody buys makes everything cost 1 more until the round ends.',
    i: 'invisible',
  },
  criticq: {
    n: 'The Critic',
    t: 'F',
    k: 'boss',
    tags: ['Mind', 'Royal'],
    h: 14,
    s: 4,
    v: 5,
    x: '',
    mn: 'Hates cheap cards',
    mt: 'Cards that cost 1 or 2 give no power. Their other effects still work.',
    i: 'quill',
  },
  ringmq: {
    n: 'The Ringmaster',
    t: 'F',
    k: 'boss',
    tags: ['Trickster', 'Royal'],
    h: 14,
    s: 5,
    v: 5,
    x: '',
    mn: 'Swaps acts',
    mt: 'Every round, everybody passes a random card from their hand to the next player. For keeps.',
    i: 'top-hat',
  },
  refq: {
    n: 'The Referee',
    t: 'F',
    k: 'boss',
    tags: ['Royal', 'Mind'],
    h: 13,
    s: 4,
    v: 5,
    x: '',
    mn: 'One attack',
    mt: 'Nobody gets more than one attack a turn.',
    i: 'whistle',
    rz: 'rush',
  },
  gmasterq: {
    n: 'The Grandmaster',
    t: 'F',
    k: 'boss',
    tags: ['Mind', 'Royal'],
    h: 14,
    s: 4,
    v: 5,
    x: '',
    mn: 'Punishes repeats',
    mt: 'Playing two cards of the same type in a row costs you 1 life. Plain cards are fine.',
    i: 'chess-king',
  },
  collq: {
    n: 'The Collector',
    t: 'F',
    k: 'boss',
    tags: ['Trickster', 'Mind'],
    h: 13,
    s: 5,
    v: 5,
    x: '',
    mn: 'Wants your deck',
    mt: 'He is 1 harder to beat for every 5 cards you own.',
    i: 'treasure-map',
  },
  djinnq: {
    n: 'The King of the Djinn',
    t: 'L',
    k: 'boss',
    tags: ['Spirit', 'Fire'],
    h: 14,
    s: 5,
    v: 5,
    x: '',
    mn: 'Charges for wishes',
    mt: 'Each extra card you draw on your turn costs you 1 life. It cannot kill you.',
    i: 'djinn',
    rz: 'mpaw',
  },
  erlq: {
    n: 'The Erlking',
    t: 'L',
    k: 'boss',
    tags: ['Spirit', 'Royal'],
    h: 14,
    s: 5,
    v: 5,
    x: '',
    mn: 'Charms allies',
    mt: 'Allies give 2 less power while he is out.',
    i: 'crown-of-thorns',
  },
  fisherq: {
    n: 'The Fisher King',
    t: 'L',
    k: 'boss',
    tags: ['Royal', 'Spirit'],
    h: 14,
    s: 4,
    v: 5,
    x: '',
    mn: 'Barren land',
    mt: 'Places do nothing while he is out.',
    i: 'fishing',
    rz: 'brenda',
  },
  osirisq: {
    n: 'Osiris',
    t: 'L',
    k: 'boss',
    tags: ['Spirit', 'Royal'],
    h: 15,
    s: 5,
    v: 5,
    x: '',
    mn: 'Weighs the scales',
    mt: 'Every round, first place pays last place 2 points.',
    i: 'egyptian-profile',
  },
  maryq: {
    n: 'Bloody Mary',
    t: 'L',
    k: 'boss',
    tags: ['Spirit'],
    h: 13,
    s: 5,
    v: 5,
    x: '',
    mn: 'Comes on three',
    mt: 'The third card you play each turn costs you 2 life.',
    i: 'mirror-mirror',
  },
  scratchq: {
    n: 'Old Scratch',
    t: 'L',
    k: 'boss',
    tags: ['Trickster', 'Fire'],
    h: 14,
    s: 5,
    v: 5,
    x: '',
    mn: 'Makes deals',
    mt: 'The first card you buy each turn costs 4 less, and costs you 3 life. You do not get to say no.',
    i: 'horned-skull',
  },
  sirenqq: {
    n: 'The Queen of the Sirens',
    t: 'L',
    k: 'boss',
    tags: ['Beast', 'Spirit', 'Royal'],
    h: 13,
    s: 5,
    v: 5,
    x: '',
    mn: 'Silences heroes',
    mt: 'Hero abilities do nothing while she sings.',
    i: 'siren',
    rz: 'siren',
  },
  redq: {
    n: 'The Red Death',
    t: 'L',
    k: 'boss',
    tags: ['Spirit', 'Feast'],
    h: 13,
    s: 3,
    v: 5,
    x: '',
    mn: 'Spreads',
    mt: 'Every round, everybody loses 2 life. It cannot kill you, but it leaves you ready for something that can.',
    i: 'plague-doctor-profile',
  },
});
D.repoq.hit = (g, p) => {
  const z = p.armor.length ? p.armor : p.weapons,
    c = z.pop();
  if (c) {
    p.discard.push(c);
    return `${D[c.id].n} got repossessed`;
  }
};
const FINAL = ['time', 'sandman', 'paler', 'devour', 'shadowb', 'echidna'];
const BOSS = {
    W: [
      'kraken',
      'whaleb',
      'gale',
      'krakatoa',
      'nemeanb',
      'hydrab',
      'wintr',
      'spidq',
      'sharkq',
      'wormq',
      'plagueq',
      'locustq',
      'swampq',
      'raptorq',
      'treeq',
      'jerseyq',
    ],
    F: [
      'colossus',
      'friday',
      'algo',
      'customer',
      'redb',
      'blackk',
      'emperb',
      'bomberq',
      'caponeq',
      'ghosttr',
      'repoq',
      'handq',
      'criticq',
      'ringmq',
      'refq',
      'gmasterq',
      'collq',
    ],
    L: [
      'dragon',
      'zeus',
      'kidking',
      'ragna',
      'davy',
      'fortuna',
      'fafnir',
      'rasp',
      'boogb',
      'djinnq',
      'erlq',
      'fisherq',
      'osirisq',
      'maryq',
      'scratchq',
      'sirenqq',
      'redq',
    ],
  },
  TREASURE = ['horn', 'motion', 'crownno', 'bottle', 'globe'];
const H = {
  sasquatch: {
    n: 'Sasquatch',
    t: 'W',
    a: 4,
    d: 2,
    l: 16,
    x: 'Your first Beast each turn gives +2 power.',
    i: 'sasquatch',
    w: (a, c) => {
      if (!a.me.used && a.has(c, 'Beast')) {
        a.me.used = 1;
        a.pow(2);
      }
    },
  },
  goose: { n: 'A Very Angry Goose', t: 'W', a: 5, d: 1, l: 15, x: 'Attacks twice every turn. No sense of danger.', atks: 1, i: 'goose' },
  darwin: {
    n: 'Charles Darwin',
    t: 'W',
    a: 4,
    d: 3,
    l: 15,
    x: 'The first time you banish a card each turn, draw 2.',
    i: 'beard',
    ban: (a) => {
      if (!a.me.used) {
        a.me.used = 1;
        a.draw(2);
      }
    },
  },
  raccoon: {
    n: 'The Raccoon King',
    t: 'W',
    a: 3,
    d: 1,
    l: 14,
    x: 'Every Trickster you play gives +1 power and +1 attack.',
    i: 'raccoon-head',
    w: (a, c) => {
      if (a.has(c, 'Trickster')) {
        a.pow(1);
        a.str(1);
      }
    },
  },
  tesla: {
    n: 'Nikola Tesla',
    t: 'F',
    a: 3,
    d: 2,
    l: 13,
    x: 'Your first Storm or Machine each turn draws you a card.',
    i: 'tesla-coil',
    w: (a, c) => {
      if (!a.me.used && a.has(c, 'Storm', 'Machine')) {
        a.me.used = 1;
        a.draw(1);
      }
    },
  },
  leo: { n: 'Leonardo da Vinci', t: 'F', a: 2, d: 2, l: 14, x: 'Gear costs you 1 less, and you can hold three weapons.', i: 'paint-brush' || 0 },
  lincoln: {
    n: 'Abraham Lincoln',
    t: 'F',
    a: 4,
    d: 3,
    l: 15,
    x: 'The first time you have played Wild, Forge and Lore in one turn: +3 power and draw a card.',
    i: 'top-hat',
    tri: (a) => {
      a.pow(3);
      a.draw(1);
    },
  },
  curie: {
    n: 'Marie Curie',
    t: 'F',
    a: 2,
    d: 1,
    l: 15,
    x: 'Start each turn with +2 power. It costs you 2 life.',
    i: 'radioactive',
    start: (a) => {
      a.pow(2);
      a.hurt(2, 1);
    },
  },
  joan: { n: 'Joan of Arc', t: 'L', a: 3, d: 2, l: 13, x: 'Your Last Stand gives +6 more attack.', i: 'visored-helm', ls: 6 },
  wukong: {
    n: 'Sun Wukong',
    t: 'L',
    a: 4,
    d: 3,
    l: 14,
    x: 'The first card you play each turn that costs 1 to 3 is played twice.',
    i: 'monkey',
    twice: (a, c) => D[c.id].c >= 1 && D[c.id].c <= 3,
  },
  baba: {
    n: 'Baba Yaga',
    t: 'L',
    a: 3,
    d: 3,
    l: 15,
    x: 'Your first two Spirits or Feasts each turn give +2 power.',
    i: 'witch-flight',
    w: (a, c) => {
      if ((a.me.used || 0) < 2 && a.has(c, 'Spirit', 'Feast')) {
        a.me.used = (a.me.used || 0) + 1;
        a.pow(2);
      }
    },
  },
  arthur: {
    n: 'King Arthur',
    t: 'L',
    a: 2,
    d: 2,
    l: 14,
    x: 'Each weapon you hold gives +1 attack, and your first Royal each turn draws a card.',
    i: 'crowned-heart',
    w: (a, c) => {
      if (!a.me.used && a.has(c, 'Royal')) {
        a.me.used = 1;
        a.draw(1);
      }
    },
  },
};
// COMBOS. need: list of matchers, each met by a different card. '#x' = card id (gear and places count), 'Tag' = tag of a card played this turn, '=k' = kind
const X = [
  {
    id: 'alive',
    n: "It's alive!",
    need: ['Storm', 'Machine', 'Spirit'],
    r: '+3 power, draw 1',
    h: 'A storm, a contraption, and something that ought to be dead.',
    f: (a) => {
      a.pow(3);
      a.draw(1);
    },
  },
  { id: 'granny', n: "Grandma's House", need: ['#red', '#wolf'], r: '+4 power', h: 'What big teeth you have.', f: (a) => a.pow(4) },
  {
    id: 'huff',
    n: 'Huff and Puff',
    need: ['#pigs', '#wolf|#wolfpack'],
    r: '+2 power, +3 attack',
    h: 'Not by the hair on their chins.',
    f: (a) => {
      a.pow(2);
      a.str(3);
    },
  },
  {
    id: 'kite',
    n: 'Kite and Key',
    need: ['Storm', 'Mind'],
    r: '+1 power, draw 1',
    h: 'A bright idea in terrible weather.',
    f: (a) => {
      a.pow(1);
      a.draw(1);
    },
  },
  { id: 'cookout', n: 'Cookout', need: ['Fire', 'Feast'], r: '+2 power', h: 'Dinner over an open flame.', f: (a) => a.pow(2) },
  {
    id: 'gravity',
    n: 'Gravity',
    need: ['#apple', 'Mind'],
    r: '+2 power, draw 1',
    h: 'It fell on a clever head.',
    f: (a) => {
      a.pow(2);
      a.draw(1);
    },
  },
  { id: 'poison', n: 'Fairest of Them All', need: ['#apple', '#stepmom'], r: '+6 attack', h: 'Go on dear, take a bite.', f: (a) => a.str(6) },
  {
    id: 'eden',
    n: 'Forbidden Fruit',
    need: ['#apple', 'Trickster'],
    r: 'Draw 2, take 1 damage',
    h: 'Somebody sly talked you into it.',
    f: (a) => {
      a.draw(2);
      a.hurt(1);
    },
  },
  {
    id: 'pollen',
    n: 'Pollination',
    need: ['#bees', 'Plant'],
    r: '+2 power, heal 2',
    h: 'Busy work among the flowers.',
    f: (a) => {
      a.pow(2);
      a.heal(2);
    },
  },
  {
    id: 'familiar',
    n: "The Witch's Familiar",
    need: ['#cauldron', '#cat|#raven'],
    r: '+3 power',
    h: 'Every good brew needs a pet.',
    f: (a) => a.pow(3),
  },
  { id: 'boom', n: 'Bad Combination', need: ['#dynamite', 'Fire'], r: '+4 attack', h: 'Who left that burning next to this?', f: (a) => a.str(4) },
  {
    id: 'omelet',
    n: 'Golden Omelet',
    need: ['#goldgoose', 'Fire'],
    r: 'Score 2 points',
    h: 'The most expensive breakfast ever cooked.',
    f: (a) => a.pts(2),
  },
  { id: 'midas2', n: 'Too Much Gold', need: ['#midas', '#goldgoose'], r: 'Score 3 points', h: 'He reached out to pet her.', f: (a) => a.pts(3) },
  {
    id: 'stampede',
    n: 'Stampede',
    need: ['Beast', 'Beast', 'Beast', 'Beast'],
    r: '+2 attack and one more attack',
    h: 'Four is a crowd with hooves.',
    f: (a) => {
      a.str(2);
      a.p.T.xatk++;
    },
  },
  {
    id: 'factory',
    n: 'Assembly Line',
    need: ['Machine', 'Machine', 'Machine'],
    r: '+3 power',
    h: 'Gears turning gears turning gears.',
    f: (a) => a.pow(3),
  },
  {
    id: 'seance',
    n: 'Séance',
    need: ['Spirit', 'Spirit', 'Spirit'],
    r: 'Take a card back from your discard, +1 power',
    h: 'Three knocks on the table.',
    f: (a) => {
      a.pow(1);
      a.fetch();
    },
  },
  {
    id: 'heist',
    n: 'The Heist',
    need: ['Trickster', 'Trickster', 'Trickster'],
    r: 'Steal 2 points',
    h: 'You need a crew of liars.',
    f: (a) => a.steal(2),
  },
  {
    id: 'banquet',
    n: 'Royal Banquet',
    need: ['Feast', 'Feast', 'Royal'],
    r: 'Draw 2, heal 3',
    h: 'Two courses and a crown at the table.',
    f: (a) => {
      a.draw(2);
      a.heal(3);
    },
  },
  { id: 'climb', n: "Jack's Climb", need: ['#beans', 'Plant'], r: '+3 power', h: 'Something is growing out there.', f: (a) => a.pow(3) },
  {
    id: 'news',
    n: 'Breaking News',
    need: ['#press', '#telegraph'],
    r: '+2 power, draw 1',
    h: 'Stop everything, word just came in.',
    f: (a) => {
      a.pow(2);
      a.draw(1);
    },
  },
  { id: 'barista', n: 'Robot Barista', need: ['#coffee', 'Machine'], r: '+2 power', h: 'It never spells your name right.', f: (a) => a.pow(2) },
  { id: 'howl', n: 'Howl at It', need: ['#moon', '#wolfpack|#wolf'], r: '+3 power', h: 'They cannot help it once a month.', f: (a) => a.pow(3) },
  {
    id: 'mash',
    n: 'Monster Mash',
    need: ['=villain', '=villain', '=villain'],
    r: '+6 attack',
    h: 'Three of your enemies, working together. For you.',
    f: (a) => a.str(6),
  },
  {
    id: 'rise',
    n: 'From the Ashes',
    need: ['#phoenix', 'Fire'],
    r: 'Heal 4, +2 power',
    h: 'It likes it hot.',
    f: (a) => {
      a.heal(4);
      a.pow(2);
    },
  },
  {
    id: 'sherwood',
    n: 'Merry Men',
    need: ['#robin', 'Plant'],
    r: '+2 power, +2 attack',
    h: 'He knows these woods.',
    f: (a) => {
      a.pow(2);
      a.str(2);
    },
  },
  { id: 'gift', n: 'Beware of Gifts', need: ['#trojan', '=villain'], r: '+5 attack', h: 'Who did you hide inside?', f: (a) => a.str(5) },
];
// ---- EXPANSION. One line per card: id;name;kind;tags;cost;stats;effects;icon
// kinds A ally I item D deed P place W weapon R armor V villain | tags B P S F M I(mind) R T G(spirit) E(feast)
// stats: cards = power, weapon = attack, armor = defense, villain = health/hit/points/power/trouble
// effects: d draw p power a attack h heal v points t steal o hurt X banish Y fetch Z extra attack K next card twice G guard j extra flip
//   e:B:p1 per other | i:B:p1 if played | n:B:p1 next one | w:B:p1 every one | f:B:d1 first each turn | s:p1 turn start | k:d1 first capture | u:p1 per fallen | g:p1 per gear | l:p1 per place | b3 vs bosses | c2 vs villains
const PACK = {
  W: `owl;Professor Owl;A;BI;4;1;d1,i:I:p2;owl
mice;Field Mice;A;B;1;1;e:B:p1;mouse
salmon;Salmon Run;D;BE;3;1;d1,i:E:p2;salmon
hum;Hummingbird;A;B;2;0;d1,i:P:p2;hummingbird
tort;Ancient Tortoise;A;BI;3;1;G2,h1;tortoise
beaver;Beaver Crew;A;BM;4;2;l:p1;beaver
firefly;Fireflies;A;BF;2;1;i:G:p2;long-antennae-bug
eel;Electric Eel;A;BS;3;1;a2,i:M:d1;eel
thunder;Thunderbird;A;BSG;6;3;w:S:p2;eagle-emblem
boar;Wild Boar;A;B;3;1;a2;boar
duck;Mama Duck;A;B;3;1;n:B:p3;duck
spider;Patient Spider;A;BT;3;1;w:B:a1;spider-face
chame;Chameleon;A;BT;4;1;K;gecko
fox;Fox in the Henhouse;A;BT;4;2;t1;fox
queenbee;Queen Bee;A;BR;5;2;w:B:p1;bee
stagking;The Stag King;A;BR;6;3;f:B:d1;stag-head
octo;Clever Octopus;A;BIT;5;2;d1,i:T:a2;octopus
parrot;Rude Parrot;A;BT;2;1;i:T:p2;parrot-head
dolphin;Smug Dolphin;A;BI;4;2;i:I:d1;dolphin
hiber;Hibernation;D;B;2;0;h4,d1;bear-head
rain;Spring Rain;D;SP;3;1;w:P:p2;raining
sun;Giant Sunflower;I;PF;3;2;i:F:p2;sunflower
truffle;Black Truffle;I;PE;4;3;i:R:v1;mushroom
clover;Four-Leaf Clover;I;PT;2;1;j1;clover
honey;Wild Honey;I;EP;2;1;i:B:p2,h1;honeypot
catnip;Catnip;I;PE;1;0;e:B:p1;herbs-bundle
pumpkin;Pumpkin Patch;P;PE;4;0;f:E:p2;pumpkin
hive;The Great Hive;P;BE;5;0;f:B:p2;beehive
spring;Hot Spring;P;SF;3;0;s:h1,f:S:p1;hot-meal
volcano;Sleeping Volcano;P;F;5;0;f:F:a3;volcano
jungle;Deep Jungle;P;P;5;0;f:P:d1;jungle
reef;Coral Reef;P;BP;4;0;f:B:h2,f:P:p1;coral
tornado;Tornado;D;S;5;2;a4;tornado
quake;Earthquake;D;S;4;0;a6;earth-crack
photo;Photosynthesis;D;P;3;1;e:P:p2;sprout
swordfish;Actual Swordfish;W;BE;4;2;w:E:a1;flying-trout
cactus;Cactus Club;W;P;2;1;f:P:a2;cactus
swan;Furious Swan;W;BR;5;3;k:p2;swan
scorp;Scorpion Tail;W;BT;4;2;w:T:a1;scorpion-tail
boom;Boomerang;W;P;3;1;s:a1;boomerang
hide;Bear Hide;R;B;5;3;;animal-hide
beesuit;Beekeeper Suit;R;E;3;2;f:B:p1;hooded-figure
crab;Crab Shell;R;BE;4;2;k:h2;crab
flower;Flower Crown;R;PR;2;1;f:R:d1;laurels
mud;Mud Bath;R;P;1;1;s:h1;bathtub
wool;Itchy Wool Sweater;R;B;2;1;w:B:h1;sheep
fireants;Fire Ants;V;BF;0;4/3/1/1/;i:F:p2;ant
saber;Saber-Toothed Tiger;V;B;0;8/6/3/3/;c2;saber-toothed-cat-head
oakp;Poison Oak;V;P;0;4/2/1/1/flytrap;h1;poison
kudzu;Kudzu;V;P;0;5/2/2/2/wolf;e:P:p1;vine-leaf
croc;Patient Crocodile;V;BT;0;7/6/3/2/;a2;croc-jaws
vulture;Vultures;V;BG;0;4/3/2/1/shark;u:p1;vulture
hyena;Hyena Pack;V;B;0;5/4/2/2/;e:B:p1;hyena-head
gas;Swamp Gas;V;FG;0;3/2/1/1/;i:F:a3;poison-gas
dust;Dust Devil;V;S;0;4/3/1/1/quick;d1;sandstorm
goat;Goat That Eats Everything;V;BE;0;5/3/2/1/locust;X;goat
rex;Tyrant Lizard King;V;BR;0;10/7/4/4/hippo;a3;dinosaur-rex
skunk;Nervous Skunk;V;B;0;3/2/1/1/medusa;d1;dust-cloud
squir2;The Backup Squirrel;A;B;3;1;S1,i:B:d1;acorn
compost;The Compost Choir;A;PG;3;1;X,i:G:p2;trunk-mushroom
mosstape;Moss With a Measuring Tape;A;PI;2;0;?:p4;seedling
busboy;The Flytrap's Busboy;A;PE;4;2;X,r:p2;carnivorous-plant
antmin;Ant That Carried Minutes;A;BR;2;1;m2;ant
mycel;Mycelium's Switchboard;A;PI;4;1;r:d1,y:p1;mushrooms-cluster
gourd;Gourd With a Guest Room;I;PE;3;1;S2;pumpkin-lantern
finch;The Finch That Counts;A;BI;2;0;g:p1;sparrow
jackdaw;Jackdaw at the Keyhole;A;BT;2;1;?:d1;bird-mask
honeyb;Emotional Support Badger;A;BF;4;2;a2,B1;badger
trench;Three Raccoons in a Coat;A;BT;5;3;i:T:t1,i:B:d1;raccoon-head
faint;Dramatic Fainting Goat;A;BT;3;1;B1,r:p1;capricorn
bonsai;Bonsai Martial Artist;A;PI;4;1;a2,z:a3;bonsai-tree
quartet;Singing Cactus Quartet;A;PE;4;2;i:E:p2,i:P:d1;cactus-pot
alpaca;Cloud-Herding Alpaca;A;BS;3;1;$2;fluffy-cloud
dachs;Truffle-Hunting Dachshund;A;BE;3;1;Y,i:E:p1;sniffing-dog
gorilla;Thunder-Clapping Gorilla;A;BS;5;3;i:S:a3;gorilla
snowmon;Snow Monkey in a Hot Tub;A;BF;3;1;h2,i:F:p2;monkey
capy;Extremely Calm Capybara;A;BGE;4;1;h3,B1;capybara
beetle;Tactical Dung Beetle;A;BE;2;1;r:p2;scarab-beetle
gooseegg;Emergency Goose Egg;I;BE;3;0;a3,S1;big-egg
pinecone;The Last Dry Pinecone;I;PF;3;1;e:P:p1;pine-tree
owlp;Owl Pellet of Useful Things;I;BI;3;0;Y,?:p3;animal-skull
theggs;Pocketful of Thunder Eggs;I;SF;3;0;?:a5,m1;egg-clutch
exstick;The Excellent Stick;I;P;1;1;r:a2;wood-stick
salam;Emergency Salamander;I;BF;3;1;n:F:p3;horned-reptile
tumbl;One Traveling Tumbleweed;I;PS;2;0;j1,$1;whirlwind
autumn;Sachet of Borrowed Autumn;I;PG;4;1;S1,d1;maple-leaf
drift;Driftwood Compass;I;PS;3;1;$2,i:S:d1;compass
pepper;Ghost Pepper;I;PFE;3;0;a5,o1;hot-spices
fossil;Fossil Coin;I;BR;4;3;i:R:p1;aztec-calendar-sun
orchard;The Orchard Next Door;P;PE;4;0;f:P:p2;fruit-tree
batcave;Bat Cave Quiet Car;P;BI;4;0;f:B:p1,f:I:d1;bat
pond;Pond With a Spare Bottom;P;S;4;0;f:S:d1;wave-crest
meadow;Honeybee Meadow;P;BPE;6;0;w:B:p1;flowers
warmrock;Warm Rock Waiting Room;P;BF;3;0;s:h1,f:F:p2;stone-block
sheds;Everybody Sheds;D;BP;3;1;X,d1;snake-spiral
crows;Murder of Crows;D;BI;3;1;m2,i:I:d1;crow-dive
cicada;Cicada Brood;D;BG;4;1;e:B:a2;flying-beetle
hightide;Spoonful of High Tide;D;S;3;1;i:S:p3;waves
pistol;Pistol Shrimp;W;BE;3;2;f:E:m1;shrimp
burr;Burr That Knows Your Address;W;PT;3;1;f:P:m2;chestnut-leaf
hailst;Hailstone With a Grudge;W;S;3;2;f:S:a2;ice-cube
pickle;Lightning in a Pickle Jar;W;SEF;4;2;w:S:a1,w:F:a1;bottled-bolt
wasps;Wasps on a Twig;W;BP;4;2;f:B:m2;wasp-sting
blowp;Peppercorn Blowpipe;W;PF;3;1;w:E:a1;pan-flute
oyster;Oyster With a Subpoena;W;BR;4;2;w:R:a1;oyster
puffer;Pufferfish Flail;W;BE;4;2;c2;porcupinefish
dinnerj;Armadillo Dinner Jacket;R;BE;3;2;f:E:B1;armadillo
fogpet;Fogbank Petticoat;R;ST;3;1;f:T:S1;cloud-ring
cork;Cork-Oak Waistcoat;R;PF;4;2;k:B1;leather-vest
harebt;Snowshoe Hare Slippers;R;BS;3;1;j1,f:S:p1;bunny-slippers
cicshell;Cicada's Sunday Shell;R;BGR;4;2;f:G:B1;beetle-shell
pango;Pangolin Formal Tails;R;BR;5;3;f:R:p1;pangolin
cloudarm;Cloud With Two Armholes;R;SG;3;1;w:S:h1,f:G:p1;sun-cloud
quilt;Marmot's Emergency Quilt;R;BE;4;2;s:h1;sleeping-bag
honk;The Parking-Lot Goose;V;BR;0;6/4/3/2/honk;a2;canadian-goose
fog;The Fog That Eats Nouns;V;SIT;0;5/2/2/1/fog;d1;poison-cloud
sink;The Polite Sinkhole;V;S;0;5/3/2/1/locust;X;sinking-trap
antsch;Ants With Folding Chairs;V;BE;0;4/2/1/1/ants;e:B:p1;ants
magp;Magpie With Your Signature;V;BT;0;5/2/2/1/magpie;t1;feather
tumbw;Tumbleweed Stampede;V;PS;0;4/3/1/1/tumble;d1;tornado-discs
slothv;The Sloth Avalanche;V;BS;0;9/6/3/3/train;a3;sloth
rooster;The 4 AM Rooster;V;BS;0;4/3/1/1/update;i:S:p2;rooster
seagull;A Really Petty Seagull;V;BTE;0;3/2/1/1/rumpel;i:E:p2;bird-limb
monarch;The Butterfly Cartel;V;BR;0;5/2/2/1/queue;i:R:p2;butterfly
bog;The Carnivorous Bog;V;PE;0;7/4/3/2/locust;a2;bubble-field
gator;Emotional Support Alligator;A;BG;4;2;h2,i:G:d1;croc-jaws
facecrow;Crow Who Knows Your Face;A;BI;4;1;d1,m2;raven
otter;Sea Otter With a Rock;A;BE;3;1;r:p1,i:E:p2;stone-sphere
cshrimp;Cleaner Shrimp;A;BE;2;0;X,p1;shrimp
dbeetle;Dung Beetle, Astronomer;A;BI;3;0;?:d2,p1;scarab-beetle
carpants;Carpenter Ants, Unlicensed;A;BM;2;1;$2;ant
roofgoat;Goat on the Roof;A;BT;4;2;j1,i:B:p1;goat
bombb;Bombardier Beetle;A;BF;3;0;a2,n:F:a2;beetle-shell
gossip;Mycorrhizal Gossip Network;A;PI;4;0;N:p1;plant-roots
willow;Willow Who Needs a Minute;A;PG;3;0;X,d1,h1;willow-tree
moneysun;Sunflower That Follows Money;A;PR;3;1;L:p3;sunflower
tinytor;Very Small Tornado;A;ST;2;1;j1;tornado
balll;Ball Lightning;D;SF;3;0;%:a;lightning-arc
hogs;Groundhog With a Tip;A;BSI;3;1;?:p3,i:S:d1;badger
penguins;Penguins, Huddled;A;BS;3;1;G1,e:B:h1;penguin
cowr;Cow Who Lies Down in Rain;A;BSE;3;1;n:S:p3;cow
molerat;Naked Mole-Rat Queen;A;BR;5;2;N:p1;mouse
bower;Bowerbird, Decorator;A;BRT;3;1;l:p2;bird-house
amberg;Ambergris;I;BR;5;0;v2;stone-block
hailhail;Hailstone, Size of a Hailstone;I;SI;3;0;a2,i:S:a3;ice-cube
durian;Durian;I;PE;4;3;i:E:t1;spiky-field
clint;Clint, a Sourdough Starter;I;EP;3;1;H:p1;bread
skips;Skipping Stone;I;ST;2;0;m1,m1,m1;splash
lichen;Lichen, Extremely Patient;I;PG;2;0;H:p1;grass-mushroom
mapsm;Migratory Map, Smudged;I;BI;4;0;Y,Y;treasure-map
pinegren;Pinecone Grenade;I;PF;3;0;a3,i:F:a3;pine-tree
jellyn;Moon Jelly Night-Light;I;BGM;2;1;h2;jellyfish
bezoar;Bezoar;I;BEI;3;0;h3,B1;stone-sphere
raincheck;Rain Check;I;SR;2;0;S2;raining
banana;Ripe Banana, Day Six;I;PE;3;2;i:E:h3;banana-peeled
worm;The Early Worm;I;BE;3;1;O:p4;earth-worm
tidepool;Tide Pool Where Everyone Fights;P;BS;4;0;s:a1,f:B:a1;coral
eyestorm;Eye of the Storm;P;SG;5;0;f:S:B1;whirlwind
lawn;Suspiciously Perfect Lawn;P;PR;4;0;f:R:p2,f:P:p1;grass
oldforest;Forest With Boundary Issues;P;PG;5;0;s:p1,f:G:p1;evil-tree
pengcom;Penguin Commute;P;BSM;4;0;f:B:p1,f:M:d1;penguin
catisl;Cat Island;P;BRT;5;0;w:T:p1,w:R:p1;cat
narwhal;Narwhal, Held Like a Lance;W;BR;5;3;f:R:a2;spiral-shell
ivyb;Poison Ivy Bouquet;W;PT;3;1;f:T:m2;flowers
trout;Frozen Trout;W;BE;3;2;f:E:h2;fish-corpse
warmrk;Volcanic Rock, Still Warm;W;F;4;2;f:F:a3;smoking-volcano
sqbag;Bag of Loose Squirrels;W;BT;4;1;w:B:a1;squirrel
lobster;Lobster, Both Claws;W;BER;5;2;k:t1;crab-claw
hedgesl;Slingshot Full of Hedgehogs;W;BM;4;2;k:m3;hedgehog
turtlew;Committed Snapping Turtle;W;B;4;3;;turtle
tardi;Tardigrade Pajamas;R;BS;4;1;s:h1,k:B1;sleeping-bag
batcoat;Coat of Sleeping Bats;R;BG;3;2;f:G:a2;evil-bat
raincoat;Raincoat Made of Rain;R;ST;3;1;f:S:B1;heavy-rain
cabbage;Cabbage Leaf Shoulder Pads;R;PE;4;3;;cabbage
sunburn;Heroic Sunburn;R;F;3;1;w:F:h1,f:F:p1;sunbeams
vboa;Vulture Feather Boa;R;BRG;3;1;k:h3;feather
dwig;Dandelion Wig;R;PS;3;1;f:S:d1;dandelion-flower
brenda;Hurricane Brenda;V;SR;0;7/4/3/2/brenda;a2;half-tornado
drought;The Drought;V;SF;0;6/3/3/2/drought;p1;desert
frogs3;Poison Dart Frog Trio;V;BT;0;5/2/2/1/frogs;m3;frog
douglas;Tapeworm Named Douglas;V;BE;0;4/2/2/1/douglas;h2;worms
amcrows;Attempted Murder of Crows;V;BIT;0;5/4/2/2/grudge;m2;crow-dive
cicada17;Seventeen-Year Cicadas;V;BS;0;5/2/2/1/fog;i:B:p2;flying-beetle
hermitc;Hermit Crab Housing Crisis;V;B;0;5/3/2/1/hermit;G2;crab
poles;Magnetic Pole Reversal;V;SIM;0;6/3/3/2/poles;d1;magnet-blast
cuckoo;Cuckoo With Paperwork;V;BT;0;4/2/2/1/spam;X;nest-eggs
peacockp;Peacock With a Podcast;V;BRI;0;6/3/2/2/shark;i:R:p2;microphone
hanuman2;Hanuman's Leap;D;BG;5;2;Z,d1;monkey
garuda;Garuda;A;BRG;8;4;d1,w:B:p1;eagle-emblem
quetz;Quetzalcoatl;A;BSG;9;4;d2,i:S:a4;snake-totem
coyote;Coyote the Trickster;A;BT;4;2;i:T:p2,?:p3;wolf-howl
jade;The Jade Rabbit;A;BG;3;1;h3,i:G:d1;rabbit
bastet;Bastet's Chosen;A;BGR;5;2;d1,i:R:p2;cat
baku;Baku, Eater of Nightmares;A;BG;4;2;X,i:G:p2;elephant
fenrir;Fenrir's Pup;A;B;6;3;a3,e:B:p1;direwolf
sleip;Sleipnir;A;BSG;7;3;Z,p1;horse-head
pele;Pele's Fury;D;FS;6;2;a6,i:F:a3;volcano
yggd;Yggdrasil;P;PG;9;0;s:p2,f:P:d1,s:h1;tree-roots
bodhi;The Bodhi Tree;P;PIG;7;0;s:d1;bonsai-tree
eden2;Garden of Eden;P;PG;6;0;w:P:p1,s:h1;fruit-tree
turtleisl;Turtle Island;P;BG;5;0;f:B:d1;sea-turtle
kami;Forest Kami;A;PG;4;1;d1,i:P:p2;tree-face
thunderc;Lei Gong's Thunder;D;SG;5;1;a4,i:S:d1;lightning-storm
raptors;Clever Raptors;A;B;5;3;e:B:a2;velociraptor
kaiju;Pet Kaiju;A;BF;10;6;a6;spiked-dragon-head
shroomg;Power-Up Mushroom;I;PT;3;1;n:B:p3;super-mushroom
healh;Red Health Herb;I;P;1;0;h3;herbs-bundle
rodent;Rodent of Unusual Rage;A;B;2;2;;rat
slime;Baby Slime;A;B;1;1;r:p1;goo-skull
frogw;Hopping Frog Across Traffic;A;B;2;1;j1;frog
wolfm;Half-Moon Werewolf;A;BG;4;2;a2,i:G:a2;werewolf
sandw;Sandworm Hook;I;B;3;1;c3;worm-mouth
tribble;Pet That Keeps Multiplying;A;B;4;1;N:p1;hedgehog
stormch;Storm Chasers;A;S;3;1;i:S:d1,j1;tornado
waterlv;The Water Level;D;ST;2;0;d1,o1;splash
meteor;Extinction Meteor;D;FS;9;0;a12;burning-meteor
naturef;Nature Finds a Way;D;PB;4;1;Y,i:B:p2;sprout
mjolfang;Tooth of Cerberus;W;BG;4;2;w:G:a1;saber-tooth
vinew;Whip of Thorns;W;P;3;2;f:P:a2;vine-whip
sunst;Sun Stone Mace;W;FR;6;3;w:F:a1;aztec-calendar-sun
vajra;The Vajra;W;SG;8;4;w:S:a2;lightning-trio
pointy;A Bigger Stick;W;P;1;1;s:a1;wood-stick
hydraf;Hydra Fang;W;B;5;3;w:B:a1;snake-bite
nemean;Nemean Lion Hide;R;B;6;4;f:B:p1;lion
scarabam;Scarab Amulet;R;BG;4;2;s:h1,f:G:p1;gold-scarab
leafcl;Cloak of Leaves;R;P;2;1;f:P:h2;leaf-swirl
kappash;Kappa Shell;R;BT;3;2;f:T:p1;turtle-shell
stormcr;Crown of Storms;R;SR;7;3;f:S:d1,f:R:p2;thunder-struck
wendigo;The Wendigo;V;BG;0;7/5/3/3/wolf;a3;deer-head
nianb;Nian, the New Year Beast;V;BF;0;6/4/3/2/locust;i:F:p3;dragon-orb
chupa;El Chupacabra;V;B;0;4/3/2/2/vamp;a2;fanged-skull
mothm;The Mothman;V;BG;0;5/2/2/2/fog;d1;evil-wings
landsh;Shark in a Tornado;V;BS;0;8/6/4/3/hippo;a3;shark-jaws
skinw;The Rougarou;V;BT;0;5/4/2/2/magpie;i:B:a2;werewolf
manta;The Manticore;V;B;0;9/6/4/4/;a3;scorpion
sirenl;Harpy Flock;V;BS;0;4/3/2/1/honk;d1;harpy
venus2;Plant From Outer Space;V;P;0;6/3/3/2/flytrap;e:P:p1;carnivorous-plant
monkeyb;Barrel of Angry Monkeys;V;BT;0;5/3/2/2/hermit;t1;gorilla
drought8;The Seven-Year Drought;V;SF;0;6/3/3/2/drought;p2;desert
eclipse;The Eclipse;V;SG;0;6/2/3/2/poles;d1;evil-moon
basil;The Basilisk;V;B;0;7/5/3/3/medusa;a3;sand-snake
alphaw;The Alpha;A;B;6;3;T:W:p1;wolf-howl
beastm;Lord of the Beasts;A;BR;8;3;R:p2;lion
pandora2;Mother Nature;A;PS;9;3;T:W:a1,h2;tree-growth
zodiac;The Twelve Zodiac Animals;A;BG;7;2;w:B:p1,d1;ram-profile
phoenixd;Dance of the Firebird;D;BF;5;1;J:p1,i:F:d1;fire-tail
wildhunt;The Wild Hunt;D;BG;6;2;m3,e:B:a1;hunting-horn
huldra;The Forest Spirit;A;PG;4;1;d1,J:p1;evil-tree
kelpie;The Kelpie;A;BS;4;2;i:S:p2,i:G:d1;horse-head
thunderlz;Thunder Lizard;A;BS;6;4;i:S:a4;triceratops-head
trainerb;Monster in Your Pocket;A;B;3;1;R:p1;egg-clutch
bigfootb;Blurry Bigfoot Footage;I;BT;3;1;?:v1,d1;film-spool
whitewh;The White Whale;A;BS;7;4;a3,L:a4;sperm-whale
manticl;Loyal Dog Who Waits;A;B;3;1;h2,u:p2;sitting-dog
beeswarm;Swarm of Bees, Swarm of Bees;A;BE;4;1;A:p1;bee
lastun;The Last Unicorn Standing;A;BRG;8;4;h4,z:p4;unicorn
mushking;Valley of Giant Mushrooms;P;PT;5;0;f:P:p2,f:T:d1;mushroom-house
safari;Lost Island of Dinosaurs;P;B;6;0;f:B:p3;island
spiritt;Spirit Animal;A;BG;4;1;U:p1,i:G:d1;wolf-head
clawgl;Gauntlets of the Beast;W;B;5;2;w:B:a1,f:B:p1;wolverine-claws
rainb;Rainbow Serpent;A;BSG;8;3;y:p2,d1;snake-spiral
dragk;Dragon Hatchling;A;BF;5;3;i:F:p2,U:a1;dragon-head
treant;Walking Forest;A;PG;7;5;G2,i:P:p2;deku-tree
qmowgli;Mowgli;A;BR;0;2;i:B:p2,f:B:d1;wolf-head
qbagh;Bagheera;A;BT;0;3;a2,i:B:d1;feline
qbaloo;Baloo;A;BE;0;2;h2,i:E:p2;bear-head
qkaa;Kaa;A;BT;0;2;m2,i:T:p2;snake
qrikki;Rikki-Tikki-Tavi;A;B;0;2;a3,k:p1;ermine
qbuck;Buck, Sled Dog;A;BS;0;2;e:B:p1;jumping-dog
qbeauty;Black Beauty;A;BR;0;2;Z;horse-head
qtoto;Toto;A;B;0;1;r:p2,h1;sitting-dog
qlion;The Cowardly Lion;A;BR;0;3;L:a4;lion
qhare;The March Hare;A;BE;0;2;Z,o1;rabbit
qdorm;The Dormouse;A;BE;0;1;S1,i:E:d1;mouse
qcrusoe;Robinson Crusoe;A;PI;0;2;l:p1,i:P:p2;desert-camp
qsamsa;Gregor Samsa;A;BI;0;2;X,i:I:p2;beetle-shell
qargos;Argos the Loyal;A;B;0;1;u:p2,h2;basset-hound-head
qpegasus;Pegasus;A;BG;0;4;d1,Z;pegasus
qratat;Ratatoskr;A;BT;0;1;d1,n:B:p1;squirrel
qhugin;Odin's Ravens;A;BI;0;2;d2;raven
qcernun;Cernunnos;A;PG;0;4;T:W:p1;deer-head
qtiamat;Tiamat;A;BS;0;5;a5,i:S:d1;hydra
qswampm;The Swamp Monster;A;PG;0;4;w:P:a2;swamp
qfishman;Friend of All Fish;A;BR;0;2;e:B:a2;trident
qantman;The Ant-Sized Hero;A;BI;0;2;j1,?:a4;ant
qcatb;The Cat Burglar;A;BT;0;2;t1,i:T:p1;cat
qsavanna;King of the Savanna;A;BR;0;4;A:p1;lion
qfurry;Tiny Forest Army;A;BP;0;2;N:a1;ent-mouth
qcopilot;Big Hairy Copilot;A;B;0;3;a3,i:M:p2;sasquatch
qtreeguy;Three-Word Tree;A;P;0;3;G2,i:P:h2;ent-mouth
qfluffy;Fluffy Flying Dragon;A;BG;0;3;h3,j1;dragon-spiral
qvolley;Volleyball Best Friend;A;BP;0;1;h3;volleyball-ball
qhedge;The Fast Hedgehog;A;B;0;2;j2,r:p2;hedgehog
qmouse;Electric Mouse;A;BS;0;2;a2,i:S:a3;mouse
qridebird;Riding Bird;A;B;0;2;j1,n:R:p2;ostrich
qeggdino;Saddle Dinosaur;A;BE;0;3;X,i:E:p2;dinosaur-egg
qnook;The Raccoon Landlord;A;BT;0;2;l:p1,$1;raccoon-head
qeagles;Last-Second Eagles;D;BS;0;2;Y,L:p4;eagle-emblem
qford;Ford the River;D;BP;0;1;?:p5;river
qrip;Rip Van Winkle;D;PG;0;0;S2,h2;tree-roots
qantler;Call of the Wild;D;B;0;1;n:B:d1,n:B:p2;wolf-howl
qbloodm;Blood Moon;D;BG;0;1;e:B:a1,i:G:a3;moon
qbearf;Wrestle the Bear;D;B;0;0;a7,o2;bear-face
qtriffid;Pea Shooter;W;P;0;3;f:P:a2;peas
qclawh;Unbreakable Claws;W;B;0;4;k:h2,f:B:a2;claws
qhook2;Fishing Rod;W;BE;0;1;f:B:p1;fishing-pole
qtotem;Obsidian Club;W;RG;0;3;k:p2;wood-club
qsnakew;The Snake Staff;W;BG;0;3;f:G:d1;caduceus
qyellow;Coonskin Cap;R;B;0;1;f:B:p1;raccoon-head
qfeather;Feathered Cloak;R;BS;0;2;f:S:p2;feather
qbarkarm;Living Bark Armor;R;P;0;4;f:P:h1;birch-trees
qrepel;Shark Repellent;I;BI;0;1;b3,c3;spray
qgreenr;Glowing Green Rock;I;PS;0;0;b5,i:S:a3;emerald
qbananas;Banana Hoard;I;PE;0;2;i:B:p3;banana-bunch
qhivejar;The Golden Acorn;I;P;0;1;v1,i:B:p1;acorn
qbomfl;Exploding Flower;I;PF;0;0;a4,i:F:a2;flower-emblem
qgarden;The Secret Garden;P;PG;0;0;s:h2,f:P:p1;rose
qlostw;The Lost World;P;BP;0;0;w:B:a1;jungle
qtreeh;Swiss Family Treehouse;P;P;0;0;s:p1,f:P:p1;treehouse
qgrass;Tall Grass;P;PB;0;0;j1;high-grass
qmachu;Machu Picchu;P;PR;0;0;f:R:d1;stone-stack
qfarm;Grandpa's Old Farm;P;PE;0;0;s:p1,f:E:p1;farm-tractor
qjabber;The Jabberwock;V;BG;0;9/5/4/4/hippo;a4;dragon-head
qbander;The Bandersnatch;V;B;0;6/4/3/3/boggart;Y,a1;beast-eye
qhound;Hound of the Baskervilles;V;BG;0;7/5/3/3/shark;a4;hound
qmonkeys;The Winged Monkeys;V;BS;0;5/3/2/2/magpie;t1;monkey
qchick;Revenge of the Chickens;V;B;0;4/4/2/2/flytrap;e:B:p1;chicken
qjelly;Life-Draining Jellyfish;V;BI;0;6/3/3/2/vamp;h3,a1;jellyfish
qpipep;Plant in the Pipe;V;P;0;3/3/1/1;a3;carnivorous-plant
qdysen;Dysentery;V;B;0;2/3/1/1/locust;X;virus
qgoo;The Creeping Goo;V;BP;0;5/2/3/2/train;p1,X;goo-spurt
qlagoon;The Lagoon Monster;V;B;0;6/4/3/2;a4;fish-monster
qpit;Desert Pit With Teeth;V;B;0;7/3/4/3/locust;X,p1;sharp-lips
qjorm;Jormungandr;V;BS;0;11/6/5/4/fog;a5,d1;sea-serpent
qants;Giant Ants;V;B;0;4/2/2/2/group;e:B:p1;ants
qsnakes;Snakes on the Flight;V;B;0;5/4/2/2/gremlin;a3;snake-bite
qcolour;Colour Out of Space;V;PS;0;7/3/4/3/poles;d1,p1;meteor-impact`,
  F: `ben;Benjamin Franklin;A;IS;5;2;w:S:p2;spectacles
hopper;Grace Hopper;A;IM;5;2;w:M:p1,d1;computing
wright;The Wright Brothers;A;IM;4;1;d1,j1;biplane
chef;Master Chef;A;EF;4;2;w:E:p2;chef-toque
mail;Mail Carrier;A;M;3;1;d1;envelope
guard;Night Guard;A;T;2;1;G2;police-officer-head
quack;Quack Doctor;A;TI;3;1;h3,X;doctor-face
intern;Unpaid Intern;A;I;1;1;i:I:p1;person
forger;The Forger;A;TI;5;1;K,t1;quill-ink
sub;Submarine;I;M;4;2;a2;submarine
balloon;Hot Air Balloon;I;FS;3;1;d1,j1;air-balloon
scope;Brass Telescope;I;I;3;1;j1,d1;spyglass
type;Haunted Typewriter;I;MG;3;1;i:G:d1,i:I:p2;secret-book
juke;Jukebox;I;M;4;1;K;music-spell
watch;Pocket Watch;I;MR;3;1;e:M:p1;pocket-watch
fireworks;Fireworks;I;F;3;1;w:F:a2;firework-rocket
powder;Gunpowder;I;F;2;0;n:F:p3;powder
battery;Big Battery;I;SM;2;1;n:M:p2;battery-pack
bulb;Bright Idea;I;SI;3;1;f:I:d1;light-bulb
magnet;Giant Magnet;I;M;4;1;g:p1,a1;magnet
tools;Toolbox;I;M;2;1;g:p1;toolbox
tape;Duct Tape;I;M;2;1;Y;crime-scene-tape
truck;Food Truck;I;EM;4;2;i:M:p1,i:E:d1;truck
cooker;Pressure Cooker;I;EF;3;1;i:F:p3;camp-cooking-pot
factory;The Factory;P;MF;5;0;f:M:p2;factory
library;The Old Library;P;I;4;0;f:I:p1,f:G:p1;bookshelf
plant;Power Plant;P;SM;5;0;f:S:d1;nuclear-plant
diner;All-Night Diner;P;E;4;0;f:E:p1,s:h1;hamburger
casino;Riverboat Casino;P;TR;5;0;f:T:p2;poker-hand
rail;The Railroad;P;M;4;0;f:M:d1;railway
blackout;Blackout;D;ST;3;1;t1;light-bulb
eureka;Eureka!;D;I;4;0;d2,i:I:p2;idea
overtime;Overtime;D;M;3;3;o1;alarm-clock
demo;Demolition Day;D;FM;5;1;a4,X;wrecking-ball
heistd;The Getaway;D;T;4;1;Z,i:T:d1;run
nail;Nail Gun;W;M;3;2;k:p1;pistol-gun
saw;Chainsaw;W;MF;5;3;w:M:a1;chainsaw
sledge;Sledgehammer;W;M;4;2;b3;flat-hammer
skillet;Cast Iron Skillet;W;EF;3;2;f:E:p2;barbecue
shock;Shock Gloves;W;S;4;2;w:S:a2;electric
grapple;Grappling Hook;W;T;3;1;f:T:d1;grapple
hat;Hard Hat;R;M;2;1;f:M:p1;mining-helmet
suit;Fireproof Suit;R;F;4;2;f:F:p2;fire-shield
dive;Diving Suit;R;M;5;3;;diving-helmet
riot;Homemade Shield;R;M;3;2;;shield
tophat;Trick Top Hat;R;TR;3;1;f:T:p1,f:R:p1;top-hat
goggles;Lab Goggles;R;I;3;1;f:I:d1;protection-glasses
vacuum;Rogue Vacuum;V;M;0;4/2/1/1/locust;X;vacuum-cleaner
lift;Haunted Elevator;V;MG;0;6/4/2/2/;i:G:p2;elevator
loan;Loan Shark;V;BT;0;5/3/2/2/rumpel;t1;shark-fin
drones;Drone Swarm;V;M;0;4/3/1/1/;e:M:p1;delivery-drone
paper;Paperwork Golem;V;I;0;5/2/2/1/tax;d1;files
mob;The Mob Boss;V;RT;0;7/5/3/2/troll;t1;fedora
short;Short Circuit;V;SM;0;3/3/1/1/;i:M:a2;electrical-socket
rgoose;Radioactive Goose;V;BF;0;6/5/2/2/wolf;a2;goose
mayor;The Crooked Mayor;V;RT;0;6/3/3/2/horseman;v1;medal
reactor;Unstable Reactor;V;MF;0;8/6/4/3/train;a2;nuclear
tele;Telemarketer;V;IT;0;4/2/1/1/quick;d1;candlestick-phone
roller;Runaway Steamroller;V;M;0;8/5/3/2/hippo;a2;tank
edna;Edna of the Exact Change;A;MI;3;2;z:d1;coins
forkp;The Forklift Poet;A;MG;4;2;i:G:d1;forklift
vestk;Two Kids in a Safety Vest;A;TM;4;1;$3;armor-vest
smoked;Substitute Smoke Detector;A;FMT;3;1;?:p2,B1;ringing-alarm
postm;Pneumatic Postmistress;A;MR;3;1;d1,r:p1;post-office
turns;Turnstile Philosopher;A;MI;4;1;y:p1,i:I:d1;security-gate
marta;Marta With the Magnet Tray;A;M;4;1;Y,r:p1;magnet-man
bench;Unpaid Museum Bench;I;M;2;0;S1,B1;park-bench
ferment;Overtime Fermenter;A;EI;2;1;S1;cellar-barrels
matchc;Matchstick Census Taker;A;FR;3;1;i:F:m3;matchbox
socketa;Auntie With the Socket Set;A;ME;4;1;g:p1,h1;spanner
thermo;Thermostat Negotiator;A;FS;3;1;i:S:p2,i:F:a2;thermometer-scale
manual;Intern Who Read the Manual;A;IM;4;1;n:M:p2,d1;rule-book
crossg;Retired Crossing Guard;A;RI;4;2;B1,i:R:p1;stop-sign
barista3;The 3 AM Barista;A;FEI;5;1;d1,i:E:Z;moka-pot
dumpl;Dumpling Auntie;A;ER;4;2;h2,i:E:p2;bowl-of-rice
wman;Local Weather Forecaster;A;IS;3;1;?:d2;tv
janitor;Janitor With Every Key;A;MT;4;2;j1,i:T:p1;keyring
grandpa;Community Garden Grandpa;A;PE;4;1;w:P:p1;watering-can
redtape;A Roll of Red Tape;I;R;3;1;B1,i:R:d1;tied-scroll
gloves12;Twelve Left Gloves;I;T;3;1;X,i:T:p2;gloves
ccsand;Carbon Copy of a Sandwich;I;EMT;5;1;K;sandwich
binoc;One-Way Binoculars;I;MI;3;0;m2,d1;binoculars
eggt;Self-Winding Egg Timer;I;ME;3;0;S2,d1;stopwatch
igrease;Tin of Invisible Grease;I;MT;2;0;r:p3;oil-drum
slip;Counterfeit Suggestion Slip;I;TI;2;0;?:p4;folded-paper
token;Transit Token With Teeth;I;MB;4;2;$2,i:B:a2;two-coins
invoice;Invoice for One Cloud;I;SR;4;1;e:S:p1,i:R:v1;receive-money
dgong;The Folding Dinner Gong;I;ME;3;1;i:E:d2;gong
noodles;Instant Noodles;I;EF;1;0;h1,d1;noodle-ball
espresso;Triple-Shot Espresso;I;FE;4;0;d2,i:E:p2;coffee-mug
usb;Backup USB Drive;I;MI;3;1;r:d1,r:p1;usb-key
coupon;Coupon, Expired Yesterday;I;IT;2;0;$3;ticket
donut;Stale Office Donut;I;E;1;0;a1,i:E:p1;donut
giftc;Gift Card With $1.37 Left;I;RT;2;1;$1,i:T:t1;swipe-card
zip;Heavy-Duty Zip Ties;I;MT;3;0;m4;linked-rings
laundry;Coin Laundry Observatory;P;MSI;4;0;f:S:p1,f:I:d1;washing-machine
lostp;Lost Property Window Nine;P;MT;5;0;f:T:Y;hanging-sign
cafet;The Midnight Cafeteria;P;MEG;5;0;f:E:p3;fork-knife-spoon
tearoom;Fire Escape Tea Room;P;FE;4;0;f:F:d1;teapot-leaves
toolib;Left-Handed Tool Library;P;MI;4;0;f:M:p1,f:I:p1;monkey-wrench
mall;Abandoned Food Court;P;MEG;4;0;f:E:h1,f:G:p2;shop
drill2;Fire Drill During a Fire Drill;D;FM;3;1;X,i:F:a3;fire-extinguisher
sale;Clearance Sale;D;MR;3;1;$4;price-tag
meeting;Mandatory Meeting;D;IR;4;0;d2,i:R:p2;explosive-meeting
payday;Payday;D;RM;4;2;y:p1;take-my-money
pincers;Ticket-Punch Pincers;W;M;3;1;k:p2;pincers
breadst;Pneumatic Breadstick;W;MES;3;1;w:E:a1,f:S:a1;bread
cbaton;Carbon-Paper Baton;W;MI;3;1;w:I:a1;baton
ruler;Inspector's Folding Ruler;W;MI;4;2;f:I:m2;pencil-ruler
rivet;Rivet Gun With Stage Fright;W;MT;3;2;f:T:a2;screwdriver
siphon;Soda Siphon Lance;W;ME;4;2;f:E:a2;soda-bottle
cone;Accordion Traffic Cone;W;MS;2;1;f:S:m2;traffic-cone
confdr;Emergency Confetti Drill;W;MF;4;2;k:d1;drill
grater;Heavy-Duty Cheese Grater;W;EM;4;2;c2;cheese-wedge
leafb;Overclocked Leaf Blower;W;MS;5;3;f:S:d1;handheld-fan
expense;Padded Expense Report;R;MR;3;1;s:p1;papers
umbr;Umbrella That Files Claims;R;MS;3;2;f:S:B1;umbrella
lunchb;Lunchbox Breastplate;R;ME;4;2;f:E:S1;breastplate
steelt;Steel-Toe Ballroom Shoes;R;MR;4;2;f:R:d1;steeltoe-boots
coland;Copper Colander Crown;R;MEI;2;1;f:I:p1,f:E:p1;crenel-crown
cardb;Cardboard Mech Suit;R;MT;4;3;;cardboard-box
mitts;Oversized Oven Mitts;R;FE;3;2;f:F:h2;cooking-glove
headph;Noise-Canceling Headphones;R;MI;3;1;f:I:B1;headphones
tinfoil;Tin-Foil Crown;R;IT;2;1;f:T:B1;crown
siren;The Lunch-Break Siren;V;ME;0;4/3/2/1/siren;i:E:d1;acoustic-megaphone
coatc;The Overzealous Coat Check;V;MG;0;5/3/2/1/coat;G2,p1;lockers
update;The Endless Update;V;MI;0;5/2/2/1/update;d1;progression
replya;Reply-All Randy;V;IT;0;4/2/2/1/spam;d1;chat-bubble
meterm;The Meter Maid's Typewriter;V;M;0;5/3/2/1/meter;m2;stamper
queuev;The Queue With No Window;V;IT;0;4/2/1/1/queue;$2;bus-stop
hoa;The HOA President;V;RI;0;6/3/3/2/tax;i:R:p2;family-house
scold;The Self-Checkout Scold;V;ME;0;5/3/2/1/flytrap;$2;shopping-bag
fridge;Lunch-Fridge Magistrate;V;MER;0;7/4/3/2/coat;h3;gavel
cartv;The Squeaky Cart;V;MT;0;3/3/1/1/gremlin;j1;shopping-cart
coalr;The Coal Roller;V;MFR;0;10/7/4/4/hippo;a3;tow-truck
printer;Printer That Smells Fear;V;MI;0;6/4/2/2/fog;r:p2;paper-tray
pmvamp;Parking Meter Vampire;V;MG;0;6/4/2/2/vamp;h2;vampire-dracula
pothole;Pothole the Size of a Sedan;V;MS;0;8/6/3/3/;a3;road
eleop;Retired Elevator Operator;A;MI;3;1;m2,i:M:p1;elevator
locksm;Locksmith Who Loves Entrances;A;T;5;1;d1,i:T:Z;lock-picking
nbaker;The Night Baker;A;EFP;3;1;$2,i:F:p1;cook
unionr;Union Rep;A;IR;4;2;B1,i:I:p1;shaking-hands
lhouse;Lighthouse Keeper, Opinionated;A;SGI;3;1;d1,i:S:p1;lighthouse
zoodent;Zoo Dentist;A;BI;3;1;i:B:a4;tooth
demogran;Demolition Grandma;A;FR;4;0;a3,i:F:a3;wrecking-ball
guyguy;The Guy Who Knows a Guy;A;T;3;0;$5;person
racepig;Pigeon Racing Champion;A;BM;3;1;O:p2,i:B:p1;speed-boat
oneband;One-Person Band;A;SM;4;0;q:p1;drum
unstep;Inventor of Unneeded Steps;A;MI;5;0;N:p2;gears
couponx;The Coupon Extremist;A;TEI;4;1;$3,r:p1;ticket
backupd;Backup Dancers;A;RG;5;1;K;ballerina-shoes
luddite;Luddite With a Good Point;A;FIP;3;1;X,i:F:p2;claw-hammer
vintage;Vintage Store Owner;A;RGB;3;1;Y,i:R:p1;shop
volff;Volunteer Firefighter;A;FS;3;1;h1,i:F:h3;fire-axe
sweep2;The Chimney Sweep;A;FT;3;0;X,X,o1;broom
apptherapy;Therapist for Appliances;A;MIG;3;1;e:M:p1;toaster
remote;Universal Remote;I;MI;3;1;B1,i:M:d1;tv-remote
cables;Drawer of Mystery Cables;I;MS;3;0;d2,o1;plug
cake;Emergency Cake;I;EF;3;1;h3,u:p1;cake-slice
othersock;The Other Sock;I;TG;3;1;Y;socks
multitool;Eleven-in-One Multitool;I;M;4;1;a1,h1,d1;swiss-army-knife
cookiel;Fortune Cookie, Legal Advice;I;EI;2;1;?:d1;cookie
junkm;The Junk Mail Filter;I;MI;4;0;X,X,d1;mailbox
caralarm;The Car Alarm;I;MS;3;0;a3,o1;ringing-alarm
bunsen;The Bunsen Burner;I;FI;3;1;n:F:d1,n:I:d1;erlenmeyer
libbook;Library Book, 61 Years Late;I;IG;4;0;d2,i:G:p2;book-cover
casserole;Casserole From a Neighbor;I;EGP;3;1;h2,u:p1;saucepan
glovebox;Spring-Loaded Boxing Glove;I;MT;3;0;a3,L:a3;boxing-glove-surprise
bigcheck;Novelty Check, Six Feet Wide;I;RT;5;4;i:R:v1;banknote
smokem;The Smoke Machine;I;MSF;3;1;$1,B1;smoke-bomb
thrownclock;Alarm Clock, Thrown;I;MSI;5;0;Z;alarm-clock
drumgrease;Elbow Grease, Industrial Drum;I;ME;4;0;q:p1,h1;oil-drum
airport;The Airport at 4 A.M.;P;MGE;4;0;s:j1,f:G:p1;commercial-airplane
window9;Motor Vehicles, Window 9;P;MI;5;0;f:I:B1;id-card
waxm;The Wax Museum;P;FRG;5;0;f:R:p2,f:F:p1;candle-skull
pawnshop;The Pawn Shop;P;TR;4;0;f:T:$2,f:R:p1;money-stack
gymjan;Gym You Joined in January;P;MB;5;0;s:a2;weight-lifting-up
copyshop;All-Night Copy Shop;P;MFP;5;0;f:M:d1,f:F:p1;paper-tray
notew;Passive-Aggressive Note;W;IT;3;1;f:I:m2;notebook
tshirt;The T-Shirt Cannon;W;MR;4;2;f:R:a2;t-shirt
terms;Rolled-Up Terms and Conditions;W;ITP;3;2;f:I:p1;scroll-unfurled
gscis;Grandma's Good Scissors;W;RM;5;4;s:o1;scissors
bagpipe;The Bagpipes;W;SRB;4;2;f:S:t1;bagpipes
laserp;The Laser Pointer;W;MTB;4;1;w:B:a1,f:T:p1;laser-gun
megaph;The Megaphone;W;MI;3;1;f:I:a2;megaphone
extcords;Fourteen Extension Cords;W;MS;4;2;f:M:m2;plug
cardig;Twelve Cardigans at Once;R;IP;5;4;;polo-shirt
hivis;Hi-Vis Vest of Authority;R;RT;3;1;f:R:B1;armor-vest
leada;The Lead Apron;R;MI;5;4;s:o1;lab-coat
trophsuit;Suit of Participation Trophies;R;RT;3;1;k:p1,f:T:p1;trophy
briefc;Bulletproof Briefcase;R;IR;4;2;f:I:S1;suitcase
faraday;Faraday Cage Ball Gown;R;MSR;4;2;f:S:d1;large-dress
umbhat;The Umbrella Hat;R;S;2;1;f:S:h2;umbrella
monday;Monday;V;IG;0;7/3/4/2/monday;d1;calendar
autoc;Autocorrect;V;MIT;0;5/2/2/1/autoc;d1;keyboard
manager;The Middle Manager;V;IR;0;6/3/2/2/manager;i:R:v1;bow-tie
groupp;The Group Project;V;I;0;5/2/2/1/group;S1;explosive-meeting
rushh;Rush Hour;V;MS;0;6/4/3/2/rush;a2;traffic-lights-red
crowdbf;The Black Friday Crowd;V;TS;0;7/5/3/2/tax;$3;shopping-cart
fishguy;The Microwave Fish Guy;V;EFB;0;4/3/2/1/siren;i:E:p2;fish-smoking
smoked2;Smoke Detector, Low Battery;V;MF;0;3/3/1/1/honk;i:F:a3;battery-25
nemo;Captain Nemo;A;SI;6;3;d1,i:M:p2;submarine
frankd;Doctor Frankenstein;A;SIG;7;2;Y,w:M:p1,i:S:d1;erlenmeyer
fmonst;Frankenstein's Monster;A;MG;8;6;a3;frankenstein-creature
invis;The Invisible Man;A;IT;5;2;t1,B1;invisible-face
moreau;Doctor Moreau;A;BI;4;1;w:B:p2;doctor-face
timet;The Time Traveler;A;MI;7;1;d2,S1;time-trap
archim;Archimedes;A;I;5;2;w:I:p1,i:M:p2;compass
daed;Daedalus;A;MI;6;2;g:p1,d1;feathered-wing
hypatia;Hypatia of Alexandria;A;I;4;1;d1,i:I:p2;astrolabe
bbeard;Blackbeard;A;FT;5;3;i:T:t1,a1;pirate-captain
jesse;Outlaw Gunslinger;A;T;4;1;a3,i:T:a2;revolver
acopy;Cop Two Days From Retirement;A;R;3;3;o1;police-badge
hacker;Hacker Who Says 'I'm In';A;IT;3;1;d1;keyboard
trainm;The Training Montage;D;I;6;0;d3;boxing-glove
heistc;The Heist Crew;A;T;6;3;w:T:p1;domino-mask
stunt;Stunt Double;A;T;3;0;K;target-dummy
detect;Hard-Boiled Detective;A;I;4;2;m2,i:I:d1;fedora
robotb;Robot Learning to Love;A;MG;4;2;h2,i:G:p2;vintage-robot
aiow;Robot From the Future;A;M;8;4;a4,B1;cyborg-face
mechp;Giant Mech Pilot;A;MF;9;5;d1,w:M:p1;battle-mech
npc;Villager With One Line;A;I;1;1;;person
qgiver;Quest Giver;A;I;2;0;m3;scroll-unfurled
shopk;Shopkeeper With No Shame;A;T;3;1;$2,r:p1;shop
speedr;The Speedrunner;A;T;5;1;Z,i:T:d1;sprint
coins1;Handful of Quarters;I;M;1;2;;two-coins
extral;Extra Life;I;G;4;0;h6,B1;life-buoy
savep;Save Point;I;IG;3;0;S2,h1;save
cheat;The Cheat Code;I;IT;8;0;d3,p3;retro-controller
loot;Mystery Loot Box;I;T;3;0;%:p;open-treasure-chest
potion3;Blue Mana Potion;I;IG;3;1;d1;potion-ball
rbarrel;Red Explosive Barrel;I;F;2;0;a3,o1;oil-drum
jetp;The Jetpack;I;MF;4;1;j1,d1;jetpack
raygun;Homemade Ray Gun;I;MF;4;0;a4;ray-gun
portal;Unlicensed Portal Gun;I;MI;6;0;d2,$2;portal
timedl;Time Machine, One Way;I;MI;9;0;Z,d2;time-trap
gshell;Homing Turtle Shell;I;MT;4;0;m3,t1;gold-shell
banpeel;Banana Peel on the Track;I;T;2;0;t1;banana-peel
arcade;Arcade After Midnight;P;MG;5;0;f:M:p2,f:G:p1;retro-controller
spacest;Abandoned Space Station;P;MS;7;0;f:M:d1,s:p1;space-shuttle
saloon;The Dusty Saloon;P;TE;4;0;f:T:p2;saloon-doors
hideout;Underground Lair;P;TI;6;0;w:T:p1;evil-tower
tutor;The Tutorial;D;I;1;0;d1;open-book
boss2;Second Phase;D;F;7;2;a5,Z;flame-spin
plotarm;Plot Armor;R;T;7;3;f:T:B1,s:h1;breastplate
exosk;Powered Exosuit;R;M;8;5;f:M:p2;power-lightning
hazmat;Hazmat Suit;R;M;3;2;s:h1;gas-mask
leatherj;Action Hero's Leather Jacket;R;FT;3;2;f:F:p1;leather-vest
blaster;Trusty Blaster;W;M;3;2;f:M:a1;ray-gun
chaing;The Chaingun;W;MF;7;4;w:M:a1;minigun
lasersw;Humming Laser Sword;W;MG;8;4;w:G:a2;energy-sword
gravg;Gravity Gauntlet;W;MI;5;3;f:I:a3;mailed-fist
bfgun;Unreasonably Large Gun;W;M;9;6;b3;bolter-gun
crowb;Silent Scientist's Crowbar;W;I;4;3;f:I:p1;crowbar
whipf;Archaeologist's Bullwhip;W;IT;4;2;f:T:d1;whip
alienq;Alien Queen;V;B;0;11/7/5/4/meter;a4;alien-skull
aiover;Rogue AI;V;MI;0;8/4/4/3/fog;d1,p1;cyber-eye
grays;The Grays;V;IS;0;5/3/2/2/magpie;d1;alien-stare
zombieh;Horde Mode Zombies;V;G;0;4/3/2/2/wolf;e:G:p2;shambling-mound
mimic;The Mimic;V;T;0;5/4/2/2/queue;$3;mimic-chest
masked;Masked Slasher Who Won't Stay Dead;V;G;0;7/6/3/3/shark;Y,a2;jason-mask
evilcorp;Totally Not Evil Corporation;V;MR;0;7/3/3/3/tax;i:R:v1;factory
lagsp;Lag Spike;V;MS;0;4/2/2/1/update;d1;progression
escort;Endless Escort Mission;V;I;0;5/2/2/2/rush;m3;walking-scout
clowng;Clown in the Storm Drain;V;T;0;6/5/3/2/siren;t1;clown
hydeg;Mister Hyde;V;IT;0;8/6/4/3/;a4;brute
ripper;The Ripper;V;T;0;5/5/3/2/shark;a3;switchblade
invade;Tripod Invaders;V;MF;0;9/6/4/3/train;a4;space-shuttle
glitchm;Glitch in the System;V;MT;0;4/2/2/2/autoc;K;broken-wall
combob;Combo Breaker;D;IT;6;1;C:p3,d1;fist
minibs;The Mini-Boss;A;MF;5;3;a3;brute
assembl;Self-Building Factory;P;M;6;0;f:M:p2,k:p1;factory
wizardpc;The Computer That Learned Chess;A;MI;6;2;d1,U:p1;chess-king
junkmech;Mech Made of Scrap;A;M;6;2;J:a2,g:p1;battle-mech
upgradeb;The Upgrade Bench;P;MI;5;0;s:a1,f:M:d1;anvil
warpp;Warp Pipe;I;MT;4;0;d1,j1,r:p2;pipes
infam;Infinite Ammo Cheat;I;MT;6;0;a4,r:a3;bullets
airguit;Rock Band Reunion;D;FR;5;2;A:p1,i:R:d1;guitar
getaway;The Getaway Driver;A;T;4;1;j1,Z;race-car
interpol;International Super Spy;A;IT;7;3;t1,d1,m1;bow-tie
gadget;Exploding Pen;I;IF;3;0;a3,i:I:d1;fountain-pen
madinv;Backyard Rocket;I;MF;5;1;a3,i:M:d1;rocket
newton;Isaac Newton;A;I;6;2;d1,w:I:p1;shiny-apple
galileo;Galileo;A;IS;5;1;m2,d1,i:S:p2;spyglass
turing;Alan Turing;A;MI;7;2;d2,i:M:p2;gears
imhotep;Imhotep;A;IG;5;2;h3,i:G:p2;egyptian-temple
dwarfs;Dwarven Smiths;A;MF;4;1;g:a1,p1;anvil-impact
golemk;Terracotta Army;A;MR;8;3;T:F:p1,G2;swordman
zepp;Pirate Airship;I;MST;6;2;t1,i:T:p2;zeppelin
samclock;Watchmaker of Prague;A;MI;4;2;S1,i:M:p1;pocket-watch
crafting;Crafting Table;I;M;3;1;X,J:p1;wood-frame
grindt;Grinding for Experience;D;I;4;0;U:p2;upgrade
dlc;Bonus Level;D;T;5;2;%:p;level-end-flag
bigred;The Big Red Button;I;MF;8;0;a9,o2;button-finger
wingm;The Wingman;A;R;3;1;n:R:p2,r:p1;plane-wing
montage2;Slow Motion Walk From Explosion;D;FT;6;2;a4,i:F:p2;explosion-rays
sidek;Comic Relief Sidekick;A;TE;3;2;h1,L:d1;jester-hat
rivalr;Your Rival, But Friendly Now;A;R;5;2;L:p3,U:p1;crossed-swords
gravb;Grappling Boots;R;MT;3;1;j1,f:T:p1;metal-boot
neonk;Neon Katana;W;MT;5;3;f:T:a2;katana
rail2;Railgun;W;MS;8;4;f:S:a3,f:M:d1;ringed-beam
steamfist;Steam-Powered Fist;W;MF;5;3;k:p2;mailed-fist
forcef;Force Field Belt;R;MS;6;2;f:S:B1,f:M:h1;energy-shield
stealths;Optical Camouflage;R;MT;5;2;f:T:B1;invisible
exterm;Tripod War Machine;V;MF;0;10/6/4/4/hippo;a4;walking-turret
sysadm;The Corrupted Save File;V;MI;0;5/2/2/2/boggart;Y;save
bigbrot;The All-Seeing Screen;V;MI;0;6/3/3/2/meter;d1;tv
cyberz;Cyborg Mercenary;V;M;0;7/6/3/3/grudge;a3;cyborg-face
qwatson;Doctor Watson;A;I;0;2;h2,i:I:d1;stethoscope
qirreg;Baker Street Irregulars;A;TI;0;2;j2,i:I:p1;magnifying-glass
qfogg;Phileas Fogg;A;RM;0;3;y:p1;air-balloon
qpassep;Passepartout;A;TM;0;2;r:p1,j1;top-hat
qhuck;Huckleberry Finn;A;T;0;2;i:T:p1,h1;raft
qtoms;Tom Sawyer;A;T;0;1;n:T:p2,$1;paint-brush
qdodger;The Artful Dodger;A;T;0;1;t1,r:p1;robber
qvaljean;Jean Valjean;A;R;0;3;X,h2,J:p1;bread
qgatsby;Jay Gatsby;A;RE;0;4;i:E:v1,e:R:p1;champagne-cork
qlupin;The Gentleman Thief;A;TR;0;3;t1,d1;top-hat
qmonte;Count of Monte Cristo;A;RT;0;3;u:p2,H:p1;prisoner
qironm;Man in the Iron Mask;A;R;0;4;G2,i:R:p2;visored-helm
qqueeq;Queequeg;A;B;0;2;a4,i:B:a2;harpoon-trident
qrur;Rossum's Robots;A;M;0;3;T:F:p1;robot-golem
qyankee;Connecticut Yankee;A;MR;0;3;i:R:d1,i:M:p1;wrench
qotherp;The Other Plumber;A;TM;0;2;L:p3,j1;pipes
qprincess;The Rescued Princess;A;R;0;3;k:v1,h2;crown
qbounty;The Bounty Hunter;A;MS;0;4;c3,k:p2;space-suit
qtrench;The Trench Coat Merchant;A;T;0;2;$2,g:p1;hooded-figure
qboxbud;The Beloved Crate;A;M;0;1;h2,r:p1;wooden-crate
qrobokid;The Robot Boy;A;MS;0;3;k:a3,f:M:p1;robot-helmet
qsmug;The Space Smuggler;A;TM;0;3;a3,?:p3;blaster
qhalfcop;Half Man, Half Cop;A;M;0;3;a3,G1;robot-antennas
qtrapkid;Kid With Booby Traps;A;TI;0;2;m3;box-trap
qboxer;Boxer on the Steps;A;R;0;2;L:a4,U:a1;boxing-glove
qeditor;The Angry Editor;A;FI;0;2;d1,o1,i:T:p2;cigar
qbutl;The Hero's Butler;A;RI;0;2;g:p1,h1;bow-tie-ribbon
qlongp;The Long Piece;I;M;0;1;z:p6;pencil-ruler
qpellet;Power Pellet;I;EG;0;1;n:G:p3,a2;plain-circle
qturkey;Turkey in the Wall;I;E;0;1;h5;chicken-oven
qmines;Remote Mines;I;FM;0;1;m4;land-mine
qhover;The Hoverboard;I;MS;0;2;Z,r:p1;skateboard
qtimecar;The Time Car;I;MS;0;2;K,i:S:p2;race-car
qtrap;The Ghost Trap;I;MG;0;1;X,i:G:p3;ghost
qbluep;The Blue Pill;I;I;0;1;X,h2;pill-drop
qstapler;The Red Stapler;I;MF;0;2;i:F:p3;paper-clip
qspoon;The Bent Spoon;I;I;0;1;d1,r:p1;spoon
qidol;The Golden Idol;I;RT;0;2;v1,o1;gold-shell
qtracker;Motion Tracker;I;M;0;2;m1,j1;radar-sweep
qsignal;Signal in the Sky;I;SI;0;1;Y,i:I:p1;flashlight
qserum;Super Soldier Serum;I;I;0;1;a3,U:a1;syringe
qmint;Issue Number One;I;I;0;1;v1,H:p1;book-cover
qleg;The Leg Lamp;I;FR;0;3;w:F:p1;desk-lamp
qfastship;The Fastest Ship;I;MS;0;3;Z,j1,i:T:p2;spaceship
qmoonr;Rocket to the Moon;D;MF;0;2;a4,i:M:d1;rocket-flight
qclockh;Hanging From the Clock;D;M;0;1;O:p4;clock-tower
qblow;Blow on the Cartridge;D;MS;0;1;d1,r:p1;game-console
qfirebl;Down, Forward, Punch;D;FI;0;0;a5,r:a3;fireball
qfinish;Finishing Move;D;F;0;0;z:a10;bloody-sword
qdouble;Double Jump;D;S;0;1;Z,r:d1;jump-across
qredwire;Cut the Red Wire;D;FM;0;1;?:a10;wire-coil
qducts;Crawl Through the Vents;D;MT;0;1;d1,t1;air-man
qglassf;Barefoot on Broken Glass;D;F;0;2;a5,o2;glass-shot
qboulder;The Rolling Boulder;D;FT;0;0;a6;rolling-suitcase
qcrane;The Crane Kick;D;I;0;0;a4,i:I:a3;high-kick
qbooth;Phone Booth Change;D;TR;0;1;g:p1,d1;phone
qorigin;Origin Story;D;I;0;1;U:p1,d1;upgrade
qretcon;The Retcon;D;IT;0;1;X2,Y;pencil
qteamup;The Team-Up;D;R;0;1;A:p1;three-friends
qexhaust;The Exhaust Port;D;MF;0;1;b8;missile-swarm
qselfd;Self-Destruct Sequence;D;MF;0;0;a9,o2;time-bomb
qdrift;The Drift Boost;D;MF;0;2;Z,?:p2;tire-tracks
qsaver;The Save Room;P;MG;0;0;s:h1,f:M:p1;save
qmutant;School for Mutants;P;I;0;0;f:I:p1,f:B:p1;graduate-cap
qmine;The Mine Cart Level;P;MF;0;0;j1,f:F:a2;mine-wagon
qpress2;The Daily Paper;P;I;0;0;f:I:p2;newspaper
qmooncan;Moon Cannon;W;MF;0;5;f:F:a3;cannon-shot
qgoldgun;The Golden Gun;W;TR;0;4;k:v1;revolver
qchaing;Chainsaw Rifle;W;MF;0;5;k:p2;chainsaw
qwebs;Web Launcher;W;M;0;2;f:M:p1,f:B:p1;web-spit
qpaintcan;Paint Can on a Rope;W;T;0;2;f:T:p1;paint-bucket
qpencil;The Pencil;W;I;0;1;c3;pencil
qgemglove;Glove With Six Gems;W;IG;0;4;w:G:a1,f:I:d1;mailed-fist
qthrown;The Thrown Shield;W;R;0;3;k:p1,f:R:a2;shield-bounces
qboxarm;The Cardboard Box;R;T;0;1;f:T:B1;cardboard-box
qglasses;The Perfect Disguise;R;TI;0;1;f:T:p1,f:I:p1;spectacles
qloader;The Loader Suit;R;M;0;4;f:M:a2;battle-mech
qironsuit;Billionaire's Robot Suit;R;MF;0;5;f:M:p2;battle-gear
qjumps;The Yellow Jumpsuit;R;I;0;2;k:a2;kimono
qdodge;Slow-Motion Dodge;R;I;0;2;f:I:B1;dodging
qmori;Professor Moriarty;V;IT;0;8/4/4/3/rumpel;d1,t1;spider-web
qjavert;Inspector Javert;V;R;0;6/3/3/2/grudge;a3;police-badge
qmaria;The Machine Woman;V;MT;0;7/4/3/3/magpie;d1,i:M:p1;android-mask
qcaligari;Doctor Caligari;V;IG;0;6/3/3/2/manager;d1;spiral-shell
qsnidely;Windmill Giant;V;MS;0;5/4/2/2;a3;windmill
qrows;Aliens in Neat Rows;V;S;0;4/2/2/2/train;e:S:p2;alien-bug
qspacerk;Space Rocks;V;S;0;3/3/1/1;a2,i:S:a2;asteroid
qmarsh;The Marshmallow Giant;V;EG;0;9/5/4/3/hippo;h4,a2;giant
qliquid;The Liquid Metal Cop;V;MT;0;9/5/4/4/magpie;a4;metal-disc
qalert;The Alerted Guard;V;I;0;3/3/1/1;a2;surprised
qeightb;Eight Robot Bosses;V;M;0;8/4/4/3/siren;T:F:a1;robot-leg
qevildoc;Doctor With a Robot Army;V;MI;0;8/4/4/3/monday;e:M:p2;robber-mask
qpolite;The Passive-Aggressive AI;V;MI;0;7/3/4/3/update;d2,o1;cctv-camera
qhugger;Egg-Hatched Alien;V;B;0;5/5/2/2/gremlin;a3;alien-egg
qmoonst;The Planet-Killing Moon;V;MF;0;12/6/5/5/train;a7;ringed-planet
qdictator;The Iron Dictator;V;MR;0;9/4/4/3/tax;i:R:p3;visored-helm
qmagneto;Master of Magnets;V;MI;0;8/4/4/3/coat;Y,p1;magnet-blast
qeviltw;Evil Twin With a Goatee;V;T;0;5/3/3/2/magpie;K;double-face-mask`,
  L: `cleo;Cleopatra;A;R;5;2;w:R:p2;egyptian-profile
anansi;Anansi the Spider;A;BT;5;2;K;spider-alt
pin;Pinocchio;A;PT;3;1;i:T:p2;puppet
alice;Alice;A;I;3;1;j1,i:E:p2;rabbit
tea;Mad Tea Party;D;E;4;1;d1,e:E:p1;teapot
chesh;The Grinning Cat;A;BTG;4;1;d1,i:T:p1;hollow-cat
puss;Puss in Boots;A;BT;3;2;i:R:p2;cat
samson;Samson;A;R;4;1;a4;biceps
whale;Jonah's Whale;A;BS;5;2;Y;sperm-whale
golem;The Clay Golem;A;MG;5;2;a2,G2;rock-golem
kitsune;Nine-Tailed Fox;A;BGT;6;2;w:G:p1,w:T:p1;fox-tail
uni;Unicorn;A;BRG;6;3;h2,i:R:v1;unicorn
god;Fairy Godmother;A;GR;5;2;d1,h2;fairy
ginger;Gingerbread Man;A;ET;2;1;d1;gingerbread-man
rapun;Rapunzel;A;R;3;1;i:R:p2;rope-coil
tooth;Tooth Fairy;A;GT;3;1;X,p1;tooth
sphinx;The Sphinx;A;BI;5;2;w:I:p2;egyptian-sphinx
mermaid;Mermaid;A;BS;4;2;i:S:d1;mermaid
loaves;Loaves and Fishes;I;EG;4;1;e:E:p2;bread
ball;Crystal Ball;I;GI;3;1;d1,j1;crystal-ball
carpet;Flying Carpet;I;GT;4;1;d1,Z;rolled-cloth
potion;Suspicious Potion;I;EG;2;2;o1;potion-ball
riddle;Book of Riddles;I;I;3;1;f:T:d1;spell-book
grail;The Holy Grail;I;RG;6;2;h5,d1;holy-grail
rtable;The Round Table;P;R;5;0;f:R:d1;round-table
haunt;Haunted House;P;G;4;0;f:G:p2;haunting
olymp;Mount Olympus;P;SR;5;0;f:S:p1,f:R:p1;greek-temple
eforest;Enchanted Forest;P;PG;4;0;f:P:p1,f:G:p1;forest
candy;Candy Cottage;P;ET;4;0;f:E:d1;house
flood;Part the Sea;D;S;4;1;Z,i:G:d1;big-wave
miracle;Small Miracle;D;G;4;1;h4,d1;prayer
proph;Prophecy;D;GI;4;0;d2,i:G:p1;third-eye
resur;Rise Again;D;G;3;0;Y,u:p1;raise-zombie
feast;Feast of Fools;D;ET;3;1;w:E:p1,w:T:p1;jester-hat
hoard;Dragon's Hoard;I;R;5;3;i:F:v1;gold-stack
trident;Trident of the Sea;W;SR;5;3;w:S:p1;trident
cursed;Cursed Sword;W;G;3;3;s:o1;broadsword
bow;Moon Bow;W;BG;4;2;w:B:a1;high-shot
flamesw;Flaming Sword;W;FG;5;3;w:F:a1;flaming-trident
jester;Jester's Dagger;W;T;2;1;w:T:a1;plain-dagger
jaw;Jawbone of a Donkey;W;B;3;2;c2;carnivore-mouth
aegis;Shield of Wisdom;R;I;5;3;;checked-shield
scale;Dragon Scale;R;BF;5;3;f:F:p1;dragon-shield
emperor;The Emperor's New Clothes;R;RT;1;0;f:R:p2,f:T:p1;tarot-04-the-emperor
sandals;Winged Sandals;R;GR;3;1;j1;wingfoot
colors;Coat of Many Colors;R;R;4;2;f:R:v1;robe
cyclops;Cyclops;V;B;0;9/6/4/3/troll;a3;cyclops
banshee;Banshee;V;G;0;4/3/1/1/stepmom;d1;screaming
grendel;Grendel;V;B;0;8/6/3/3/wolf;a2;evil-minion
mino;Minotaur;V;B;0;8/6/3/3/;a3;minotaur
zombie;Zombie Horde;V;G;0;4/2/2/1/wolf;e:G:p1;shambling-zombie
piper;The Pied Piper;V;T;0;5/2/2/1/locust;w:B:p1;flute
loki;Loki;V;TF;0;7/4/3/2/gremlin;K;wizard-face
mummy;The Mummy;V;GR;0;6/4/2/2/vamp;u:p1;mummy-head
wwitch;Witch of the West;V;GF;0;7/4/3/2/medusa;w:G:p1;witch-face
hook;Captain Hook;V;TS;0;6/4/2/2/rumpel;t1;hook
qhearts;Queen of Hearts;V;R;0;7/5/3/3/quick;a2;queen-crown
polter;Poltergeist;V;GT;0;3/2/1/1/gremlin;d1;floating-ghost
greceipt;The Goose That Lays Receipts;A;BRM;4;1;$2,i:R:d1;nest-eggs
tester;The Bog Witch's Taste Tester;A;TE;3;1;?:p4;bubbling-bowl
shortst;Knight of the Short Straw;A;RP;3;1;m2,i:R:p1;mounted-knight
gplace;Ghost Who Holds Your Place;A;G;4;1;S1,$2;ghost-ally
doormat;The Oath-Keeping Doormat;A;G;2;0;z:p4;doorway
ratcust;The Piper's Last Customer;A;BE;3;1;e:B:p1;seated-mouse
seamst;Seamstress of Loose Ends;A;MG;4;1;Y,i:G:p2;sewing-needle
coach;The Pumpkin Coach;I;PMR;4;2;g:p1;cartwheel
ochick;The Oracle's Spare Chicken;A;BI;3;1;?:a5;chicken
bookk;The Bridge Troll's Bookkeeper;A;RI;4;2;i:R:v1;abacus
chairs;The Saint of Spare Chairs;A;GE;2;1;i:E:p2;wooden-chair
bellows;The Snow Maiden's Bellows Boy;A;SF;4;1;i:F:p2,i:S:p2;bellows
wglass;Wolf in Reading Glasses;A;BI;4;1;d1,i:I:m2;direwolf
goduncle;The Fairy Goduncle;A;GR;4;2;$2,h1;bow-tie
omen;Moth Who Read the Omen;A;BG;3;1;i:G:d1,r:p1;butterfly-warning
munch;Baron Munchausen;A;RT;4;1;?:p4,i:T:p1;human-cannonball
scheh;Scheherazade;A;IR;5;2;S1,w:I:p1;open-book
diog;Diogenes;A;IT;3;1;i:R:t2;old-lantern
valk;The Off-Duty Valkyrie;A;GR;6;3;u:p1,B1;viking-helmet
yeti;The Homesick Yeti;A;BS;5;4;i:S:p1;ice-golem
minog;The Polite Minotaur Guide;A;BI;5;2;d1,r:d1;direction-sign
pchick;Phoenix Chick;A;BFG;3;1;i:F:p2,i:G:h2;fire-silhouette
gargpk;Pocket-Sized Gargoyle;A;BG;3;1;B1,G1;gargoyle
paul;Paul Bunyan;A;PE;5;2;e:P:a2;wood-axe
porr;Porridge, Wrong Temperature;I;EF;2;0;?:p3,h1;bowl-spiral
mbutton;The Moon's Spare Button;I;SR;3;1;i:S:p2,i:R:p2;shirt-button
stones;Recipe for Stone Soup;I;EG;3;0;y:p1,h2;saucepan
cshadow;The Candle's Spare Shadow;I;FGT;5;1;K;candle-holder
wishb;The Wishbone's Short End;I;BT;3;0;?:a6;broken-bone
toadp;Purse With a Toad Clause;I;BR;3;3;o1;frog-prince
ninth;The Ninth Life's Coat Ticket;I;BG;3;1;Y,u:p1;schrodingers-cat-alive
paw;Monkey Paw, One Finger Left;I;BGT;3;0;a6,o2;evil-hand
pebble;The Philosopher's Pebble;I;IR;3;1;X,i:I:d1;philosopher-bust
broth;Grandmother's Broth;I;EG;3;0;h4,d1;chicken-leg
hope;Pandora's Hope Jar;I;G;4;0;d1,z:d2;covered-jar
crumb;The Third Little Breadcrumb;I;E;1;1;r:p1;bread-slice
well;Well of Small Denominations;P;G;4;0;f:G:d1;well
balcony;The Castle's Least Balcony;P;RI;5;0;f:R:p1,f:I:d1;castle
inn;Inn at the Fourth Crossroad;P;GS;4;0;f:S:p1,f:G:p2;crossroad
cobb;The Seven-League Cobbler;P;MG;3;0;f:M:j1,f:G:p1;boot-prints
mking;The Mouse King's Crumb Court;P;BR;4;0;f:B:p1,f:R:p1;throne-king
abbey;Abbey of Unfinished Candles;P;FG;4;0;f:F:B1;candles
mead;All-You-Can-Mead Hall;P;EGF;6;0;w:E:p1;beer-horn
karaoke;Apollo's Karaoke Night;D;EGF;4;0;d1,h2,i:E:p2;old-microphone
badbarg;A Bad Bargain;D;GT;2;0;d2,o2;devil-mask
bless;Unusually Literal Blessing;D;GT;3;1;y:a2;hand-of-god
hemn;The Needle That Hemmed Night;W;GMI;3;1;f:G:d1;needle-drill
wspoon;The Wolf's Second-Best Spoon;W;BE;3;2;f:E:p1;spoon
pinks;The Executioner's Pink Slip;W;RT;3;1;w:R:a1;battle-axe
spindle;Spindle of Unplanned Naps;W;GPT;4;2;f:G:B1;sleepy
censer;The Censer on Wheels;W;FG;4;2;f:F:m2;smoking-orb
pielid;The Pie-Lid Bucklerang;W;ET;3;2;f:E:h2;pie-slice
scabb;The Scabbard Full of Bees;W;BR;5;3;f:B:a2;sword-hilt
kazoo;The Pied Kazoo;W;BT;2;1;f:B:p1;ocarina
rusty;Excalibur's Rusty Backup;W;R;4;3;;rusty-sword
bella;The Bell That Accuses;W;GR;3;1;f:R:m2;ringing-bell
almost;Cloak of Almost Invisibility;R;T;3;1;f:T:B1;cloak
undies;The Sensible Underwear;R;RTI;3;2;f:I:p1;underwear
bonnet;A Bonnet Full of Omens;R;IS;3;1;f:S:d1;flower-hat
trouse;The Mermaid's Trousers;R;BT;2;1;f:B:p1;trousers
spareh;The Spare Headless Helmet;R;GR;4;2;k:p2;spartan-helmet
gelbow;Gingerbread Elbow Guards;R;EFP;3;2;f:E:h1;elbow-pad
galosh;The Maid's Glass Galoshes;R;RS;3;1;f:R:$2;rubber-boot
bedsock;The Sleeping Prince's Socks;R;RI;3;1;f:R:S1;socks
apron7;Supper Apron of Seven Knots;R;EG;4;2;f:G:p1,f:E:p1;bowen-knot
potho;Dragon-Scale Pot Holders;R;BF;4;2;f:F:p1,f:B:p1;metal-scales
krampus;Krampus, Joy-Auditor;V;BFG;0;7/4/3/2/krampus;a2;imp-laugh
genie;The Nitpicking Genie;V;GT;0;5/3/2/1/siren;i:T:d1;air-man
cardt;The Card-Reader Troll;V;BR;0;6/4/2/2/queue;$2;ogre
oracle;The Backseat Oracle;V;IG;0;4/2/1/1/ants;?:d1;one-eyed
losthat;The Horseman's Lost Hat;V;GT;0;3/2/1/1/magpie;i:G:p2;pilgrim-hat
ggarg;The Grumpy Gargoyle;V;BS;0;8/5/3/3/;G3,a1;bully-minion
bishop;Bishop of Backward Bells;V;RG;0;6/3/3/2/tumble;d1;chess-bishop
gobtax;The Goblin Taxman;V;BER;0;5/3/2/2/rumpel;i:E:p2;goblin-head
earworm;The Cursed Earworm;V;GI;0;4/2/2/1/spam;d1;musical-notes
snowq;The Snow Queen's Glove Counter;V;SR;0;6/4/2/2/coat;a2;winter-gloves
ogress;Ogress of the Last Slice;V;BE;0;7/5/3/2/scream;h2,a1;cake-slice
candinq;The Candle-End Inquisitor;V;FG;0;5/3/2/2/fog;i:F:p2;candle-skull
moond;The Moon's Debt Collector;V;GRI;0;6/3/3/2/meter;m2;evil-moon
methus;Methuselah, Telling It Again;A;IG;5;1;K,h1;old-king
criedw;The Boy Who Cried Wolf;A;T;3;0;?:p5;shouting
goldil;Goldilocks, Home Inspector;A;TE;3;1;l:p1,i:E:p2;house-keys
redhen;The Little Red Hen;A;BE;3;0;O:p4;chicken
sancho;Sancho Panza, Realist;A;EI;3;1;h2,i:I:p2;donkey
cerb;Cerberus, Three Good Boys;A;BGF;6;2;m3,m3;triple-claws
elvesn;The Cobbler's Elves, Nights;A;TGM;4;1;S2;elf-ear
ddriver;Dionysus's Designated Driver;A;ER;3;2;i:E:h2;wine-glass
storkw;Stork With the Wrong Address;A;BT;3;0;X,d1,i:T:p1;stork-delivery
lostkeys;Patron Saint of Lost Keys;A;GI;4;1;d1,i:G:d1;keyring
princess;The Princess Who Felt the Pea;A;RPI;3;1;X,i:R:p2;person-in-bed
jackcow;Jack, Who Sold the Cow;A;TPB;2;1;?:d2;beanstalk
publicist;The Lake Monster's Publicist;A;STR;5;1;v1,i:S:p1;sea-serpent
shoewoman;Old Woman Who Lives in a Shoe;A;ER;4;0;N:p1,h1;boots
talos;Talos, Bronze Lifeguard;A;MF;4;1;B1,G2;metal-golem-head
umice;Cinderella's Mice, Unionized;A;BR;4;1;e:R:p1,i:R:a2;seated-mouse
dryad;Dryad With a Restraining Order;A;PG;3;2;i:P:p1;tree-face
prometh;Prometheus, Out on Parole;A;FI;4;1;e:F:p2;torch
nasred;Nasreddin, Riding Backward;A;TIB;3;1;Y,i:T:p1;return-arrow
olive;Olive Branch, Barely a Threat;I;PR;4;0;v1,B1;olive
ambros;Leftover Ambrosia;I;EGR;4;0;h6,B1;jeweled-chalice
ssoup;The Stone Soup;I;ET;4;0;q:p1;bowl-spiral
delphi;Message From Delphi, Vague;I;IG;2;0;?:p4;scroll-quill
gravel;The Philosopher's Gravel;I;FIR;4;0;X,p3;gold-nuggets
yarn;Ariadne's Yarn;I;RI;4;0;Y,r:p2;rope-coil
gyog;Gorgon Yogurt;I;EBG;3;0;B1,h1,p1;medusa-head
bootone;Seven-League Boot, Just One;I;ST;5;0;d2,j1;leather-boot
fineprint;The Genie's Fine Print;I;FGT;4;0;%:p;magic-lamp
windbag;Bag of Wind From Aeolus;I;ST;3;0;a2,r:a2;wind-slap
relicd;Relic of Dubious Origin;I;TG;3;0;?:p5;skeletal-hand
pcarr;Pumpkin Carriage, 11:58 P.M.;I;PRM;5;4;O:p2;pumpkin-lantern
evileye;The Evil Eye Keychain;I;GT;3;0;B1,L:p2;evil-eyes
manna;Manna, Day-Old;I;EG;4;0;d2,h1;sliced-bread
saltsh;Salt Over the Shoulder;I;ET;2;0;m3;powder-bag
ferryc;The Ferryman's Spare Coin;I;GR;3;1;u:p2;coinflip
valh1;Valhalla, Table for One;P;GER;5;0;f:G:p1,f:E:p2;viking-longhouse
labgift;The Labyrinth Gift Shop;P;BTM;4;0;f:B:p1,f:T:p1;maze
atlantis;Atlantis, Low Tide;P;SRG;6;0;f:S:v1;big-wave
hutleg;The Hut on Chicken Legs;P;BG;4;0;f:G:d1;bird-claw
hesper;Garden of the Hesperides;P;PR;5;0;w:P:p1;fruit-tree
midcross;Crossroads at Midnight;P;TFG;4;0;f:F:p2,f:T:p1;crossroad
kingcar;The King Under the Car Park;P;RG;5;0;f:R:p3;crowned-skull
brewery;The Monastery Brewery;P;EIM;4;0;f:E:p1,f:I:p1;beer-stein
kevin;Kevin, Excalibur's Brother;W;RG;4;2;f:R:p1,f:G:a1;sword-hilt
tgoat;Thor's Goat, by the Leg;W;BSE;4;2;f:E:h2,f:S:a1;ram
returnarrow;Return-to-Sender Arrow;W;TG;3;1;k:d1;cupidon-arrow
toothp;Paul Bunyan's Toothpick;W;P;6;5;s:o1;wood-beam
pscythe;Death's Practice Scythe;W;GP;4;2;f:G:a2;scythe
slipperw;Glass Slipper, Overhand;W;RT;3;2;f:R:p1;high-heel
poolnood;Poseidon's Pool Noodle;W;ST;3;1;w:S:a1,f:S:h1;trident
flammal;Flamingo Croquet Mallet;W;BRT;5;3;f:T:m2;flamingo
stakemr;Stake, Medium Rare;W;PEF;3;2;f:F:a1;stake-hammer
asandal;Achilles' Other Sandal;R;RG;5;4;s:o1;sandal
clothair;Lady Godiva's Hair;R;RB;3;1;f:R:B1;hair-strands
gown1140;Cinderella's Gown, 11:40 P.M.;R;RT;5;3;f:R:p1;dress
snackrobe;Monk's Robe With Snacks;R;EG;4;2;s:h1,f:E:p1;robe
nessus;The Shirt of Nessus;R;FBT;4;4;s:o2;fur-shirt
wizbeard;Clip-On Wizard Beard;R;IT;4;1;f:I:d1,f:T:p1;beard
persh;Perseus's Loaner Shield;R;RI;4;2;k:m2;round-shield
selkie;Selkie Coat, Dry Clean Only;R;BSG;4;2;f:S:p2;winged-leg
hairsh;Hairshirt, Itchy Side In;R;BG;4;1;s:o1,s:d1;animal-hide
tailors;The Emperor's Tailors;V;TRM;0;6/3/3/2/tailors;d1;sewing-needle
mpawv;The Curling Paw;V;BTG;0;5/2/2/1/mpaw;d2,o2;evil-hand
fates;Three Fates, One Scissors;V;GI;0;6/3/3/2/fates;X,p2;scissors
boggart;Boggart Who Takes One Sock;V;TG;0;4/2/2/1/boggart;Y;socks
bluebeard;Bluebeard, New Management;V;RT;0;7/5/3/2/troll;t1;locked-door
wisp;The Will-o'-the-Wisp Guide;V;FGT;0;4/3/1/1/quick;i:F:p2;fire-tail
nephew;Grim Reaper's Nephew;V;GI;0;5/3/2/2/shark;u:p1;grim-reaper
ganesha;Ganesha's Blessing;D;BIG;7;1;X,d2,p2;elephant-head
anubisa;Anubis;A;BG;6;3;u:p1,i:G:d1;anubis
raa;Ra's Morning Boat;I;FRG;7;3;w:F:p1,d1;eye-of-horus
thoth;Thoth, Keeper of Words;A;IG;6;2;d1,w:I:p1;egyptian-bird
athena;Athena;A;IR;8;3;d1,B1,i:I:a4;spartan-helmet
hermes;Hermes;A;TG;5;2;d1,j1;winged-sword
hades;Hades;A;RG;8;3;Y,u:p2;crowned-skull
odin;Odin;A;IRG;10;4;d3;viking-head
freya;Freya's Chariot;I;BRG;6;2;e:B:p1,h2;cat
thorg;Thor;A;SRG;9;4;w:S:a3;thor-hammer
lokis;Loki's Children;A;BT;5;2;i:B:p2,i:T:p2;snake-tongue
ama;Amaterasu;A;FRG;8;3;h4,w:F:p2;sun-radiations
susan;Susanoo's Storm;D;SG;6;1;a5,i:S:d1;wave-strike
inari;Inari's Fox;A;BGE;4;2;i:E:d1,i:G:p1;fox-tail
benten;The Seven Lucky Gods;A;RGE;7;3;y:p1,v1;jewel-crown
shiva;Shiva's Dance;D;FG;9;0;X,X,a8;flame-spin
kali2;Durga's Lion;A;BRG;7;3;a4,i:R:p2;lion
buddha;The Laughing Monk;A;GE;5;1;h3,d1,i:E:p2;monk-face
moses;Moses;A;SG;7;3;d1,i:S:Z;crescent-staff
david;David;A;RG;4;2;b4,i:R:d1;sling
solomon;King Solomon;A;IR;8;3;d2,i:I:p2;crown
elijah;Elijah's Chariot;I;FSG;6;1;Z,i:F:p2;cartwheel
michael;Michael the Archangel;A;FG;9;5;a4,h2;angel-outfit
seraph;Six-Winged Seraph;A;FG;7;2;w:G:p1,w:F:a1;angel-wings
mummym;Golem of Prague;A;MG;6;3;G3,a2;rock-golem
djinn;Desert Djinn;A;SGT;5;2;K;djinn
simurgh;The Simurgh;A;BIG;8;3;h4,d2;feathered-wing
gilga;Gilgamesh;A;R;7;5;e:R:p1;strong-man
enkidu;Enkidu;A;B;5;3;i:R:p3;beard
oshun;Oshun's River;P;SRG;6;0;s:h1,f:S:d1;splashy-stream
shango;Shango's Double Axe;W;SFR;7;4;w:S:a1,w:F:a1;battered-axe
ogun;Ogun, Lord of Iron;A;MG;7;3;g:p1,g:a1;anvil-impact
ansc;Eshu at the Crossroads;A;TG;4;1;d1,?:p4;crossroad
morri;The Morrigan;A;BG;6;2;d1,u:p1,m2;raven
cuch;Cu Chulainn;A;R;5;2;a4,i:R:a2;spear-hook
drac;Count Dracula;A;BRG;9;4;t1,h3,p1;vampire-dracula
vanh;Van Helsing;A;I;5;2;a2,i:G:a4;wooden-pegleg
zorro;Zorro;A;T;5;2;t1,i:T:a3;domino-mask
phantom;Phantom of the Opera;A;TG;4;2;i:G:d1;carnival-mask
quasi;Quasimodo;A;G;4;3;B1;ringing-bell
musket;Three Musketeers;A;R;6;3;i:R:Z;musket
donq;Don Quixote;A;RT;3;1;?:a7;mounted-knight
tinw;The Tin Woodman;A;MG;4;2;i:M:p2,h1;metal-golem-head
rubys;Silver Slippers;R;GR;5;2;s:d1;ballerina-shoes
wizoz;The Man Behind the Curtain;A;IT;5;1;d2,o1;theater-curtains
gulliver;Gulliver;A;I;4;3;i:B:p1;giant
chosen;The Chosen One;A;R;8;2;L:p5,d1;sword-in-stone
oldment;Mentor Who Won't Make It;A;IG;4;1;d2,o1;wizard-face
prayb;Prayer Beads;I;G;1;0;h1,r:p1;prayer-beads
incense;Temple Incense;I;G;2;1;n:G:p2;smoking-orb
mapd;Dungeon Master's Dice;I;IT;4;0;&:p;perspective-dice-six
scrollr;Dead Sea Scroll;I;IG;3;1;?:d2;papyrus
manekin;Lucky Cat;I;BR;3;1;i:R:v1;cat
excalib;Excalibur;W;R;9;5;w:R:a2;sword-in-stone
gungnir;Gungnir, Odin's Spear;W;RG;8;5;f:I:d1;barbed-spear
ruyi;The Monkey King's Staff;W;BT;6;3;w:T:a2;bo
kusan;Kusanagi, the Grass Cutter;W;SR;7;4;f:S:d1;katana
trish;Trishula;W;FG;6;4;f:G:a2;trident
durend;A Knight's Notched Sword;W;R;3;2;f:R:a1;broadsword
aegisz;The Aegis;R;RI;8;5;k:B1;medusa-head
babr;Babr-e Bayan;R;BR;5;3;f:B:h2;tiger
halo2;Saint's Halo;R;G;5;2;s:h2,f:G:p1;angel-outfit
kavacha;Karna's Golden Armor;R;FR;9;6;s:h1;layered-armor
valhalla;Valhalla;P;GRE;8;0;s:p2,f:G:d1;viking-longhouse
alexl;The Library of Alexandria;P;IR;7;0;f:I:d1,f:I:p2;bookshelf
avalon;Avalon;P;GR;6;0;s:h2,f:R:p2;island
moria;The Dungeon Entrance;P;TF;3;0;s:j1;dungeon-gate
hadesg;Gates of the Underworld;P;G;5;0;f:G:p3;dungeon-gate
aponi;Prayer Circle;D;G;5;1;h3,e:G:p1;prayer
nosf;Nosferatu;V;BG;0;6/4/3/2/vamp;h3,a1;resting-vampire
lich;The Lich;V;IG;0;8/4/4/3/fates;Y,p1;crowned-skull
onib;Oni of the Red Gate;V;FG;0;8/6/3/3/hippo;a4;oni
kitsv;Yamata no Orochi's Head;V;BS;0;10/6/4/4/wolf;a4;hydra
tengu;The Tengu;V;BT;0;5/4/2/2/gremlin;d1;ceremonial-mask
strig;The Strigoi;V;G;0;5/3/2/2/stepmom;h3;female-vampire
goldcalf;The Golden Calf;V;BR;0;6/2/3/2/manager;v1;bull
goliath;Goliath;V;R;0;12/8/5/4/;a5;giant
jezebel;Jezebel;V;RT;0;6/3/3/2/tax;i:R:p3;queen-crown
plague4;Plague of Locusts;V;B;0;5/2/2/2/locust;e:B:p1;ants
behem;Behemoth;V;B;0;12/7/5/4/hippo;a5;mammoth
sauronn;Dark Lord in a Big Tower;V;FR;0;10/5/5/4/monday;a3,p1;evil-tower
puppetm;The Puppet Master;V;T;0;5/2/3/2/group;t2;puppet
curseg;The Pharaoh's Curse;V;GR;0;6/3/3/2/coat;u:p2;pharoah
nmare;The Nightmare;V;BG;0;6/4/3/2/scream;d1,p1;horned-skull
dybbuk;The Dybbuk;V;G;0;5/3/2/2/siren;i:G:d1;haunting
lamia;The Lamia;V;BT;0;6/4/3/2/rumpel;t1,a1;snake-tongue
hosts;The Heavenly Host;A;GR;9;4;T:L:p1,h2;angel-wings
exorc;The Exorcist;A;GF;5;1;X,J:p1,i:G:p2;nun-face
sorcapp;The Sorcerer's Apprentice;A;GI;4;1;C:p2,i:I:p1;magic-hat
round12;Twelve Knights;A;R;8;3;w:R:p1,A:p1;crested-helmet
valkc;Choosers of the Slain;A;GR;7;3;u:p2,i:R:d1;winged-shield
hydral;Medusa's Garden;P;GP;5;0;f:G:p1,k:p2;stone-bust
necron;The Necronomicon Knockoff;I;GI;6;0;d1,u:p2,J:p1;evil-book
cthul;Something Older Than the Sea;A;SIG;10;5;d2,o2,w:G:p1;octoman
dharma;The Eightfold Path;D;GI;6;0;d1,y:p1,h1;ship-wheel
sabbath;Day of Rest;D;G;3;0;S2,h3;candles
passov;The Four Cups;I;EG;4;1;h2,i:G:d1;wine-glass
fasting;The Long Fast;D;GE;3;0;X,d1;empty-hourglass
diwali;Festival of Lights;D;FGE;5;1;e:F:p1,e:E:p1;candle-flame
dayd;Day of the Dead;D;GE;5;1;u:p2,d1;happy-skull
thousand;Thousand-Armed Bodhisattva;A;G;8;2;N:p1,h2;meditation
celest;The Celestial Emperor;A;RG;9;4;y:p1,v1;throne-king
djemb;Baba Yaga's Skull Lantern;W;FG;4;2;f:G:a2;skull-in-jar
seal7;The Seventh Seal;D;GF;9;0;a8,u:a2;wax-seal
qmorgan;Morgan le Fay;A;GR;0;3;m2,i:G:d1;witch-face
qlancel;Sir Lancelot;A;R;0;4;a4,i:R:a2;mounted-knight
qgalahad;Sir Galahad;A;RG;0;3;h3,i:G:p2;holy-grail
qlakel;The Lady of the Lake;A;G;0;2;g:p1,g:a1;sword-in-stone
qhamlet;Hamlet;A;RI;0;3;S1,i:G:d1;crowned-skull
qmacb;Lady Macbeth;A;RT;0;3;o1,a4;bloody-stash
qweird;Macbeth's Three Witches;A;GS;0;3;?:p3,i:S:p2;cauldron
qpuck;Puck;A;TG;0;2;j1,?:p3;fairy
qfalst;Falstaff;A;EI;0;2;h2,i:E:p2;beer-stein
qtitania;Titania;A;RG;0;4;w:P:p1;fairy-wand
qromeo;Romeo and Juliet;A;R;0;2;u:p1,h3;eternal-love
qpan;Peter Pan;A;T;0;2;Z,n:T:p1;feathered-wing
qdorothy;Dorothy Gale;A;S;0;2;q:p1;tornado
qscare;The Scarecrow;A;PI;0;2;d1,i:P:p1;scarecrow
qglinda;The Good Witch;A;GR;0;3;h3,B1;fairy-wand
qtweed;Tweedledum and Tweedledee;A;T;0;1;K;twin-shell
qfaust;Doctor Faust;A;IG;0;3;d2,o2;evil-book
qdante;Dante;A;IF;0;3;i:F:p2,i:G:d1;quill-ink
qbeow;Beowulf;A;R;0;4;a4,b3;viking-helmet
qsinbad;Sinbad the Sailor;A;TS;0;3;y:p1,j1;caravel
qalib;Ali Baba;A;T;0;2;$2,i:T:p2;cave-entrance
qdarcy;Mr. Darcy;A;R;0;3;i:R:d1,G1;top-hat
qbennet;Elizabeth Bennet;A;RI;0;3;d1,i:R:p1;woman-elf-face
qbart;Bartleby;A;I;0;0;G3,S1,d1;quill
qnut;The Nutcracker;A;MR;0;3;a3,i:E:p2;chess-knight
qsnoww;Snow White;A;RP;0;3;e:B:p1,h1;shiny-apple
qdwarfs7;The Seven Dwarfs;A;MF;0;3;N:p1;dwarf-face
qbeauty2;Sleeping Beauty;A;RP;0;2;S2,h2;bed
qtins;Steadfast Tin Soldier;A;MF;0;2;a2,L:a3;toy-mallet
qmulan;Mulan;A;RT;0;3;a3,g:p1;sword-spin
qleon;Leonidas;A;R;0;3;L:a5,G2;spartan
qcirce;Circe;A;GB;0;3;i:B:p3,X;pig-face
qcassan;Cassandra;A;I;0;2;m2,d1;third-eye
qhector;Hector of Troy;A;R;0;3;G3,i:R:p2;trojan-horse
qorph;Orpheus;A;G;0;2;Y,i:G:h2;lyre
qboywiz;The Boy With the Scar;A;G;0;3;d1,L:p2;spectacles
qoldspace;The Old Space Wizard;A;IG;0;3;d1,i:I:p2;monk-face
qgreenm;The Tiny Green Master;A;IG;0;2;d1,U:p1;meditation
qfarmboy;The Farm Boy;A;R;0;1;U:p2;farmer
qgardener;The Loyal Gardener;A;EP;0;2;h3,u:p2;spade
qgreywiz;The Gray Wizard;A;FG;0;4;i:F:d1,G2;wizard-face
qavenger;The Six-Fingered Grudge;A;R;0;3;a3,u:a3;sword-clash
qghostkid;Kid Who Sees Ghosts;A;G;0;1;e:G:p2;floating-ghost
qhealer;The Healer;A;G;0;2;h4;healing
qfairyb;Fairy in a Bottle;I;G;0;1;h4,B1;fairy
qtriang;Three Golden Triangles;I;GR;0;2;y:p1;egyptian-pyramids
qcoconut;Coconut Horse;I;TB;0;1;n:R:p3;coconuts
qsesame;Open Sesame;D;T;0;0;j2,$2;open-gate
qtape;The Cursed Videotape;I;GM;0;3;d1,o2;video-camera
qmirror;The Magic Mirror;I;GR;0;2;K;mirror-mirror
qrose;The Enchanted Rose;I;PR;0;2;h2,i:R:d1;rose
qghostsh;The Ghost Ship;I;GS;0;2;t1,i:G:p2;galleon
qpots;Smash the Pots;D;T;0;0;%:p;broken-pottery
qencoun;Random Encounter;D;T;0;1;j1,c3;dice-twenty-faces-twenty
qsummon;Summon the Dragon;D;FG;0;0;a5,i:G:a4;dragon-breath
qbridge;Hold the Bridge;D;R;0;1;B2,a2;stone-bridge
qgoblet;The Poisoned Goblet;D;TE;0;1;?:p5;poison-bottle
qwheel;Wheel of Misfortune;D;T;0;1;%:a;cartwheel
qrainbow;The Rainbow Bridge;P;GS;0;0;f:G:p1,f:S:p1;rainbow-star
qinferno;Dante's Inferno;P;FG;0;0;w:F:a1;hell-crosses
qbrick;The Yellow Brick Road;P;RP;0;0;j1,s:p1;path-distance
qmagics;The Magic School;P;GI;0;0;f:G:d1;castle
qmiska;Miskatonic University;P;IG;0;0;f:I:p2;bookshelf
qeldor;El Dorado;P;R;0;0;s:p2;gold-stack
qneverl;Neverland;P;TG;0;0;f:T:p2;star-swirl
qbonfire;The Bonfire;P;FG;0;0;s:h2,f:F:p1;campfire
qvampc;The Clock Tower Castle;P;GM;0;0;f:G:a2,f:M:a2;evil-tower
qcolos;The Colosseum;P;R;0;0;k:p2;coliseum
qoldsw;The Old Man's Sword;W;R;0;1;f:R:a1;broadsword
qhugesw;The Oversized Sword;W;R;0;6;;two-handed-sword
qblessg;The Blessed Grenade;W;GF;0;4;f:G:a2;grenade
qtalksw;The Talking Sword;W;GT;0;3;f:T:d1;bouncing-sword
qwarhorn;Roland's Horn;I;RS;0;1;A:a1;hunting-horn
qring;The Ring of Power;R;GT;0;3;f:T:p2,s:o1;ring
qhaunta;Haunted Armor;R;G;0;4;f:G:a1;armor-vest
qmordred;Mordred;V;R;0;8/5/4/3/grudge;a4;crested-helmet
qmephi;Mephistopheles;V;GT;0;9/4/4/4/gremlin;d2,o1;devil-mask
qgmoth;Grendel's Mother;V;B;0;8/5/4/3/wolf;a4;swamp-bat
qcarm;Carmilla;V;GR;0;6/3/3/2/vamp;h3,d1;female-vampire
qyellowk;The King in Yellow;V;RG;0;8/3/4/3/fog;d1,p1;hood
qcalib;Caliban;V;B;0;4/3/2/2;a3;troll
qscylla;Scylla and Charybdis;V;BS;0;10/5/5/4/scream;a5;tentacles-skull
qattic;The Woman in the Attic;V;F;0;4/4/2/2/scream;i:F:p2;candle-skull
qhallway;Twins in the Hallway;V;G;0;5/4/2/2/siren;K;two-shadows
qnonose;The Wizard With No Nose;V;GT;0;11/6/5/4/stepmom;a4,d1;snake-tongue
qblackf;The Black-Caped Father;V;MG;0;11/6/5/5/medusa;a6;executioner-hood
qonewing;The One-Winged Villain;V;GF;0;10/6/4/4/monday;a6;feathered-wing
qmoonface;The Falling Moon;V;GS;0;9/6/4/4/train;a4,i:S:d1;evil-moon
qcaver;The Cave Riddler;V;TI;0;4/2/2/2/rumpel;d1;cave-entrance
qcocka;The Cockatrice;V;B;0;5/3/3/2/medusa;a3;rooster`,
};
const TG = { B: 'Beast', P: 'Plant', S: 'Storm', F: 'Fire', M: 'Machine', I: 'Mind', R: 'Royal', T: 'Trickster', G: 'Spirit', E: 'Feast' },
  KD = { A: 'ally', I: 'item', D: 'deed', P: 'place', W: 'weapon', R: 'armor', V: 'villain' };
// what a villain does while it is out, by behavior
const TROUBLE = {
  wolf: ['Grows', () => 'Gains 2 health and hits 1 harder every round.'],
  shark: ['Smells blood', () => 'Every round it strikes whoever has the least life.'],
  locust: ['Eats more', () => 'Eats a card from its row, then 2 the next round, then 3 every round.'],
  hippo: ['Tramples', () => 'Strikes everyone again every second round.'],
  quick: ['Traps', () => 'Nobody can flip extra cards while it is out.'],
  flytrap: ['Bites buyers', (t) => `Buying a card from ${TN[t]} costs you 1 life while it is out.`],
  train: ['Fuse', () => 'When its fuse runs out it crashes into everyone, 3 harder, and is gone.'],
  tax: ['Taxes more', () => 'Every card costs 1 more. Each round it stays, they cost 1 more again, up to 4.'],
  gremlin: ['Breaks gear', () => 'Every round it knocks a weapon off the player with the most attack.'],
  stepmom: ['Curses', () => 'Nobody can heal while it is out.'],
  medusa: ['Petrifies', () => 'Every ally you play gives 1 less power.'],
  horseman: ['Guards bosses', () => 'Nobody can attack a boss while it is out.'],
  rumpel: [
    'Steals more',
    () => 'Takes 1 point from everyone, then 2 the next round, then 3, then 4. It never stops. Capture it to get back half of everything it took.',
  ],
  troll: ['Guards row', (t) => `Nothing else in ${TN[t]} can be attacked until it is gone.`],
  drought: ['Caps power', () => 'Nobody can make more than 10 power in a turn.'],
  brenda: ['Closes places', () => 'No place works while it is out.'],
  tailors: ['No armor', () => 'All armor gives no defense. Nobody is allowed to mention it.'],
  rush: ['One attack', () => 'Nobody gets extra attacks. One each, like everybody else.'],
  monday: ['Doubles all', () => "Every other villain's trouble happens twice."],
  autoc: ['Swaps tags', () => 'Every Beast counts as a Feast, and every Feast counts as a Beast.'],
  poles: ['Flips wheel', () => 'The wheel runs backward. Wild beats Forge, Forge beats Lore, Lore beats Wild.'],
  manager: ['Takes credit', () => 'Keeps 1 point from every capture. Catch him to collect them all.'],
  group: ['Feeds last', () => 'Every capture also gives 1 point to last place.'],
  frogs: ['Stings', () => 'Every attack you make costs you 1 life.'],
  mpaw: ['Draws hurt', () => 'Every extra card you draw costs you 1 life.'],
  grudge: ['Grudge', () => 'Every round it strikes whoever captured something last.'],
  douglas: ['Eats first', () => 'The first 2 power from your cards every turn goes to it.'],
  hermit: ['Swaps armor', () => 'Every round everyone passes a piece of armor to the next player.'],
  fates: ['Snips', () => "Every round the top card of everybody's deck is gone for good."],
  boggart: ['Hides gear', () => "Every round it hides a piece of everyone's gear in their deck."],
  siren: ['Silences', () => 'Hero powers do nothing while it is out.'],
  coat: ['Takes armor', () => 'Your best armor does not count while it is out.'],
  fog: ['Hides combos', () => 'No combos can go off while it is out.'],
  honk: ['Honks', () => 'Every round everyone drops the most expensive card in their hand.'],
  update: ['Slows draws', () => 'Everyone draws one card fewer.'],
  spam: ['Sends junk', () => 'Every round everyone gets a Knot in their discard pile.'],
  meter: ['Toughens all', () => 'All other enemies gain 1 health, then 2 more the next round, then 3 more every round.'],
  tumble: ['Moves places', () => 'Every round everyone passes their places to the next player.'],
  krampus: ['Hits leader', () => 'Every round whoever is winning drops two cards.'],
  ants: ['Passes cards', () => 'Every round everyone passes one random card to the next player.'],
  magpie: ['Swaps cards', () => "Every round the best card in the leader's hand goes to whoever is last."],
  queue: ['One buy', () => 'You can only buy one card a turn while it is out.'],
  scream: ['Breaks armor', () => 'Every round it knocks a piece of armor off the best defended player.'],
  vamp: ['Drains more', () => 'Everyone loses 1 life, then 2 the next round, then 3, up to 4 a round. Armor does not help.'],
};
// turns an effect code into working rules, card text and the tags it cares about
const RUN = {
  d: (a, n) => a.draw(n),
  p: (a, n) => a.pow(n),
  a: (a, n) => a.str(n),
  h: (a, n) => a.heal(n),
  v: (a, n) => a.pts(n),
  t: (a, n) => a.steal(n),
  o: (a, n) => a.hurt(n),
  j: (a, n) => {
    a.p.T.flips -= n;
  },
  Z: (a) => {
    a.p.T.xatk++;
  },
  m: (a, n) => a.mark(n),
  S: (a, n) => a.save(n),
  B: (a, n) => a.shield(n),
  $: (a, n) => {
    a.p.T.off = (a.p.T.off || 0) + n;
  },
  X: (a) => a.banish(),
  Q: (a, n) => {
    a.p.T.gearOff += n;
  },
  Y: (a) => a.fetch(),
};
const SAYS = {
  d: (n) => (n == 1 ? 'draw a card' : `draw ${n}`),
  p: (n) => `+${n} power`,
  a: (n) => `+${n} attack`,
  h: (n) => `heal ${n}`,
  v: (n) => `score ${n} point${n > 1 ? 's' : ''}`,
  t: (n) => `steal ${n} point${n > 1 ? 's' : ''} from the leader`,
  o: (n) => `take ${n} damage`,
  j: (n) => (n == 1 ? 'flip one extra card this turn' : `flip ${n == 2 ? 'two' : 'three'} extra cards this turn`),
  Z: () => 'one more attack this turn',
  m: (n) => `put ${n} mark${n > 1 ? 's' : ''} on an enemy (each adds 1 when you attack it)`,
  S: (n) => `save ${n == 1 ? 'a card' : n + ' cards'} from your hand for next turn`,
  B: (n) => `gain ${n == 1 ? 'a shield' : n + ' shields'} (each blocks one hit)`,
  $: (n) => `the next card you buy costs ${n} less`,
  X: () => 'you may banish a card from your hand or discard',
  Q: (n) => `the next gear you buy this turn costs ${n} less and goes straight into your hand`,
  Y: () => 'take a card from your discard into your hand',
};
const Up = (s) => s[0].toUpperCase() + s.slice(1);
const EV2 = {
  dr: 'draw a card',
  he: 'heal',
  bu: 'buy a card',
  ba: 'banish a card',
  ca: 'capture an enemy',
  sh: 'gain a shield',
  st: 'steal points',
  di: 'take a card back from your discard',
  fl: 'flip an extra card',
  hu: 'lose life',
  at: 'attack',
  ge: 'put on gear',
  al: 'play an ally',
  it: 'play an item',
  de: 'play a deed',
  sm: 'play a card that costs 2 or less',
  bg: 'play a card that costs 5 or more',
};
const EVW = {
  dr: [2.2, 1.6],
  he: [1.4, 1.1],
  bu: [1.6, 1.2],
  ba: [0.7, 0.7],
  ca: [1, 0.8],
  sh: [0.6, 0.6],
  st: [0.9, 0.8],
  di: [0.6, 0.6],
  fl: [1, 0.8],
  hu: [0.9, 0.8],
  at: [1.6, 1.2],
  ge: [0.7, 0.7],
  al: [2.2, 1.5],
  it: [1.5, 1.1],
  de: [1, 0.8],
  sm: [2.2, 1.5],
  bg: [1, 0.8],
};
// does the effect, remembers it for the screen, and stops any one card at RULE.earMax a turn
const hear = (a, run, n, say) => {
  const m = a.me;
  if ((m.fz || 0) >= RULE.earMax) return;
  m.fz = (m.fz || 0) + 1;
  if (a.g.trig) a.g.trig.push({ p: a.p.i, id: m.id, s: say });
  run(a, n);
};
function compile(code, kind) {
  const o = { x: [], likes: [], fs: [], ws: [] };
  const worn = kind == 'weapon' || kind == 'armor' || kind == 'place';
  for (const part of code.split(',').filter(Boolean)) {
    const q = part.split(':'),
      op = q[0];
    if (op == 'T' && q.length == 3) {
      const t = q[1],
        e = q[2][0],
        n = +q[2].slice(1) || 1,
        run = RUN[e];
      o.likes.push('@' + t);
      o.fs.push((a) => {
        for (let i = 0; i < Math.min(6, a.nt(t) - 1); i++) run(a, n);
      });
      o.x.push(`${Up(SAYS[e](n))} for each other ${TN[t]} card you've played this turn. Counts 6 at most.`);
      continue;
    }
    if (op == 'x') {
      const ev = q[1],
        e = q[2][0],
        n = +q[2].slice(1) || 1,
        run = RUN[e],
        say = SAYS[e](n);
      (o.ear = o.ear || {})[ev] = (a) => hear(a, run, n, say);
      o.x.push(`${worn || kind == 'hero' ? 'Whenever' : 'This turn, whenever'} you ${EV2[ev]}: ${say}.`);
      continue;
    }
    if (q.length == 3) {
      const T = TG[q[1]],
        e = q[2][0],
        n = +q[2].slice(1) || 1,
        run = RUN[e],
        say = SAYS[e](n);
      o.likes.push(T);
      if (op == 'e') {
        o.fs.push((a) => {
          const k = a.n(T) - (a.has(a.me, T) ? 1 : 0);
          for (let i = 0; i < k; i++) run(a, n);
        });
        o.x.push(`${Up(say)} for each other ${T} you've played this turn.`);
      }
      if (op == 'i') {
        o.fs.push((a) => {
          if (a.n(T) - (a.has(a.me, T) ? 1 : 0) > 0) run(a, n);
        });
        o.x.push(`If you've played another ${T}: ${say}.`);
      }
      if (op == 'n') {
        // two of these on one card each wait for their own tag (before v38 the first one that came used up both)
        const nth = 'n' + o.ws.length;
        o.ws.push((a, c) => {
          const k = (a.me.once = a.me.once || {});
          if (!(dressed < 38 ? a.me.used : k[nth]) && a.has(c, T)) {
            a.me.used = k[nth] = 1;
            run(a, n);
          }
        });
        o.x.push(`The next ${T} you play: ${say}.`);
      }
      if (op == 'w') {
        o.ws.push((a, c) => {
          if (a.has(c, T)) hear(a, run, n, say);
        });
        o.x.push(worn || kind == 'hero' ? `Whenever you play a ${T}: ${say}.` : `This turn, whenever you play a ${T}: ${say}.`);
      }
      if (op == 'f') {
        const nth = o.ws.length;
        o.ws.push((a, c) => {
          a.me.once = a.me.once || {};
          const k = 'u' + T + (dressed < 34 ? '' : nth);
          if (!a.me.once[k] && a.has(c, T)) {
            a.me.once[k] = 1;
            hear(a, run, n, say);
          }
        });
        o.x.push(worn || kind == 'hero' ? `Your first ${T} each turn: ${say}.` : `The next ${T} you play: ${say}.`);
      }
    } else if (q.length == 2) {
      const e = q[1][0],
        n = +q[1].slice(1) || 1,
        run = RUN[e],
        say = SAYS[e](n);
      if (op == 'r') {
        o.fs.push((a) => {
          const l = a.last();
          if (l && D[l.id].tags.some((t) => D[a.me.id].tags.includes(t))) run(a, n);
        });
        o.x.push(`Chain: if the card you played just before shares a tag, ${say}.`);
      }
      if (op == 'z') {
        o.fs.push((a) => {
          // the last card is the last card before it draws any of its own (v38)
          if (dressed < 38 ? !a.p.hand.length : a.me.bare) run(a, n);
        });
        o.x.push(`If this is the last card in your hand: ${say}.`);
      }
      if (op == '?') {
        o.fs.push((a) => a.bet(() => run(a, n)));
        o.x.push(`Bet: call Wild, Forge or Lore, then check your top card. If you're right, ${say}.`);
      }
      if (op == '&') {
        o.fs.push((a) => {
          const k = a.g.roll(20),
            n = k == 20 ? 20 : Math.ceil(k / 3);
          a.g.rolls.push({ n: k, d: 20, x: `${k == 20 ? 'Natural 20! ' : ''}+${n} power` });
          a.g.note(`rolled a ${k} on the big die`, a.p);
          run(a, n);
        });
        o.x.push('Roll a twenty-sided die. You get a third of it in power, rounded up. A natural 20 gives you all 20.');
      }
      if (op == '%') {
        o.fs.push((a) => {
          const k = a.g.roll();
          a.g.rolls.push({ n: k, d: 6, x: `+${k} ${e == 'a' ? 'attack' : 'power'}` });
          a.g.note(`rolled a ${k}`, a.p);
          run(a, k);
        });
        o.x.push(`Roll a die and get that much ${e == 'a' ? 'attack' : 'power'}.`);
      }
      if (op == 'R') {
        o.fs.push((a) => {
          for (let i = 0; i < Math.min(5, a.g.own(a.p).filter((c) => D[c.id].h).length); i++) run(a, n);
        });
        o.likes.push('=villain');
        o.x.push(`${Up(say)} for each recruited villain in your whole deck. Counts 5 at most.`);
      }
      if (op == 'A') {
        o.fs.push((a) => {
          for (let i = 0; i < Math.min(6, a.g.played(a.p).filter((c) => D[c.id].k == 'ally').length); i++) run(a, n);
        });
        o.likes.push('=ally');
        o.x.push(`${Up(say)} for each ally you've played this turn. Counts 6 at most.`);
      }
      if (op == 'J') {
        o.fs.push((a) => {
          for (let i = 0; i < Math.min(5, a.p.ban || 0); i++) run(a, n);
        });
        o.x.push(`${Up(say)} for each card you've banished this game. Counts 5 at most.`);
      }
      if (op == 'C') {
        o.fs.push((a) => {
          for (let i = 0; i < Math.min(3, Object.keys(a.p.T.x).length); i++) run(a, n);
        });
        o.x.push(`${Up(say)} for each set you've finished this turn. Counts 3 at most.`);
      }
      if (op == 'U') {
        o.fs.push((a) => {
          for (let i = 0; i < (a.p.lvl || 1); i++) run(a, n);
        });
        o.x.push(`${Up(say)} for each level your hero has.`);
      }
      if (op == 'L' && worn) {
        // gear and places look at the start of every turn
        const z = o.start;
        o.start = (a) => {
          z && z(a);
          if (a.g.players.some((q) => q.points > a.p.points)) run(a, n);
        };
        o.x.push(`At the start of your turn, if somebody is ahead of you: ${say}.`);
      } else if (op == 'L') {
        o.fs.push((a) => {
          if (a.g.players.some((q) => q.points > a.p.points)) run(a, n);
        });
        o.x.push(`If somebody is ahead of you: ${say}.`);
      }
      if (op == 'O') {
        o.fs.push((a) => {
          if (a.p.T.cards == 1) run(a, n);
        });
        o.x.push(`If this is the first card you play this turn: ${say}.`);
      }
      if (op == 'H') {
        o.fs.push((a) => {
          for (let i = 0; i < Math.min(5, a.g.round >> 1); i++) run(a, n);
        });
        o.x.push(`${Up(say)} for every two rounds so far. Counts 5 at most.`);
      }
      if (op == 'N') {
        o.fs.push((a) => {
          for (let i = 0; i < Math.min(5, a.p.T.cards - 1); i++) run(a, n);
        });
        o.x.push(`${Up(say)} for each card you played before this. Counts 5 at most.`);
      }
      if (op == 'q') {
        o.fs.push((a) => {
          for (let i = 0; i < Math.min(6, a.tags()); i++) run(a, n);
        });
        o.x.push(`${Up(say)} for each different tag you've played this turn. Counts 6 at most.`);
      }
      if (op == '+') {
        // grows: the card itself remembers how often it was played
        o.fs.push((a) => {
          const k = a.me.grew || 0;
          for (let i = 0; i < Math.min(5, k); i++) run(a, n);
          a.me.grew = k + 1;
        });
        o.x.push(`${Up(say)} for each time you have played this card before. Counts 5 at most.`);
      }
      if (op == 'V') {
        // keeps: what was not spent comes back next turn (endTurn asks for it, newTurn gives it)
        o.store = n;
        o.x.push(`At the end of your turn, up to ${n} power you did not spend waits for your next turn.`);
      }
      if (op == 'y') {
        o.fs.push((a) => {
          const k = new Set(
            a.g
              .played(a.p)
              .map((c) => D[c.id].t)
              .filter((t) => t != 'N'),
          ).size;
          for (let i = 0; i < k; i++) run(a, n);
        });
        o.x.push(`${Up(say)} for each different type you've played this turn.`);
      }
      if (op == 's') {
        const z = o.start;
        o.start = (a) => {
          z && z(a);
          run(a, n);
        };
        o.x.push(`At the start of your turn: ${say}.`);
      }
      if (op == '3') {
        const z = o.start;
        o.start = (a) => {
          z && z(a);
          if (a.g.round % 3 == 0) run(a, n);
        };
        o.x.push(`At the start of your turn, every third round: ${say}.`);
      }
      if (op == 'D') {
        const z = o.gone;
        o.gone = (a) => {
          z && z(a);
          run(a, n);
        };
        o.x.push(`When you banish this card: ${say}.`);
      }
      if (op == 'k') {
        o.kill = (a) => {
          if (!a.me.kd) {
            a.me.kd = 1;
            run(a, n);
          }
        };
        o.x.push(`The first time you capture something each turn: ${say}.`);
      }
      if (op == 'u') {
        o.fs.push((a) => {
          for (let i = 0; i < Math.min(3, a.p.fallen); i++) run(a, n);
        });
        o.x.push(`${Up(say)} for each of your fallen heroes. Counts 3 at most.`);
      }
      if (op == 'g') {
        o.fs.push((a) => {
          for (let i = 0; i < Math.min(3, a.gear()); i++) run(a, n);
        });
        o.likes.push('=weapon', '=armor');
        o.x.push(`${Up(say)} for each piece of gear you wear. Counts 3 at most.`);
      }
      if (op == 'l') {
        o.fs.push((a) => {
          for (let i = 0; i < a.p.places.length; i++) run(a, n);
        });
        o.likes.push('=place');
        o.x.push(`${Up(say)} for each place you own.`);
      }
    } else {
      const e = op[0],
        n = +op.slice(1) || 1;
      if (e == 'K') {
        o.twice = () => 1;
        o.x.push('The next card you play this turn is played twice.');
      } else if (e == 'G') {
        o.g = n;
        o.x.push(`Adds ${n} defense while it's in your hand.`);
      } else if (e == 'b') {
        o.vs = (a, m) => (D[m.id].k == 'boss' ? n : 0);
        o.likes.push('=boss');
        o.x.push(`+${n} attack against bosses.`);
      } else if (e == 'c') {
        if (kind == 'weapon' || kind == 'hero') o.vs = (a, m) => (D[m.id].k == 'villain' ? n : 0);
        else o.fs.push((a) => a.str(n));
        o.x.push(kind == 'weapon' || kind == 'hero' ? `+${n} attack against villains.` : `+${n} attack.`);
      } else if (e == 'j' && (worn || kind == 'hero')) {
        o.flips = n;
        o.x.push('You can flip one extra card each turn.');
      } else {
        o.fs.push((a) => RUN[e](a, n));
        o.x.push(Up(SAYS[e](n)) + '.');
      }
    }
  }
  // two rules in a row that wake at the same moment read as one line
  for (let l = o.x.length - 1; l > 0; l--) {
    const when = /^(At the start of your turn|If somebody is ahead of you): /.exec(o.x[l]);
    if (when && o.x[l - 1].startsWith(when[0])) o.x.splice(l - 1, 2, o.x[l - 1].slice(0, -1) + ', ' + o.x[l].slice(when[0].length));
  }
  const r = { x: o.x.join(' '), likes: [...new Set(o.likes)] };
  if (o.fs.length)
    r.f = (a) => {
      for (const f of o.fs) f(a);
    };
  if (o.ws.length)
    r.w = (a, c) => {
      for (const f of o.ws) f(a, c);
    };
  for (const k of ['start', 'kill', 'gone', 'vs', 'g', 'twice', 'flips', 'ear', 'store']) if (o[k]) r[k] = o[k];
  return r;
}
const BASEV = {
  p: 1,
  a: 0.85,
  h: 0.4,
  v: 2.6,
  t: 2.8,
  o: -0.5,
  d: 2.1,
  j: 0.6,
  Z: 3.2,
  X: 1,
  Y: 1.5,
  B: 1.1,
  S: 0.9,
  m: 0.8,
  $: 0.7,
  Q: 0.45,
  K: 2.8,
  G: 0.35,
  b: 0.7,
  c: 0.8,
};
function worthOf(fx, kind, st) {
  const worn = kind == 'weapon' || kind == 'armor' || kind == 'place';
  let v = kind == 'weapon' ? st * 1.35 : kind == 'armor' ? st * 1.25 : kind == 'place' ? 0 : +st;
  for (const part of fx.split(',').filter(Boolean)) {
    const q = part.split(':'),
      op = q[0],
      e = q.length > 1 ? q[q.length - 1] : op,
      b = (BASEV[e[0]] || 1) * (+e.slice(1) || 1),
      many = b > 0 ? 1 : 1;
    if (q.length == 1) {
      v += b;
      continue;
    }
    if (op == 'x') {
      v += b * EVW[q[1]][worn ? 0 : 1];
      continue;
    }
    const w =
      {
        e: 1.7,
        i: 0.65,
        n: 0.65,
        w: worn ? 2.6 : 1.7,
        f: worn ? 1.7 : 0.65,
        s: worn ? 2.7 : 1,
        3: 0.9,
        D: 0.4,
        k: 1.5,
        u: 1,
        g: 2.2,
        l: 1.1,
        r: 0.6,
        z: 0.4,
        '?': 0.42,
        y: 2,
        '%': 3.5,
        L: worn ? 1.6 : 0.6,
        O: 0.45,
        H: 2.6,
        N: 2.4,
        q: 3,
        T: 2.3,
        R: 1.7,
        A: 2.3,
        J: 1.7,
        C: 1.3,
        U: 2,
        '+': 2,
        V: 0.8,
      }[op] || 1;
    v += b * w * many * (kind == 'weapon' && e[0] == 'a' ? 0.72 : 1);
  }
  return v;
}
const priceOf = (v) =>
  v < 1.6 ? 1 : v < 2.6 ? 2 : v < 3.5 ? 3 : v < 4.4 ? 4 : v < 5.4 ? 5 : v < 6.5 ? 6 : v < 7.8 ? 7 : v < 9.3 ? 8 : v < 11 ? 9 : 10;
PACK.W += `
bowerb;Bowerbird;A;BP;0;2;x:ge:h1;nest-birds
mammothw;The Woolly Mammoth;A;B;0;2;x:bg:p2;mammoth
tricera;Triceratops;A;B;0;2;x:at:a2;triceratops-head
mantisk;The Praying Mantis;A;BP;0;1;x:at:p2;praying-mantis
mtevr;Mount Everest;P;S;0;0;x:bg:p2;mountaintop
bullrun;Running of the Bulls;D;BR;0;0;Z,x:at:a2;bull`;
PACK.F += `
cobbler;The Armory;P;M;0;0;x:ge:p2;visored-helm
smithy;The Village Blacksmith;A;MF;0;1;x:ge:d1;anvil-impact
runway;The Fashion Show;D;RT;0;0;$2,x:ge:p2;clothes
turnst;Boxing Ring;P;R;0;0;x:at:p2;boxing-glove
skylin;The Skyscraper;P;M;0;0;x:bg:a2;modern-city
sewing;The Sewing Machine;I;M;0;1;x:ge:a2,x:it:p1;sewing-machine`;
PACK.L += `
atlast;Atlas;A;RS;0;2;x:bg:p2;atlas
trojanh;The Trojan Horse;I;MTR;0;1;x:bg:d1;trojan-horse
hephae;Hephaestus;A;MFG;0;2;x:ge:p3;anvil
aresw;Ares;A;RF;0;1;a2,x:at:a3;spartan-helmet
gpyram;The Great Pyramid;P;RG;0;0;x:bg:d1;great-pyramid
wardrum;War Drums;I;RB;0;1;x:at:d1;drum
gladiat;The Gladiator;A;R;0;2;x:at:p2;gladius
ozyman;Ozymandias;A;RG;0;2;x:bg:v1;pharoah`;
PACK.W += `
bombard;Boiling Beetle Spray;W;BF;0;2;x:at:B1;beetle-shell
markhor;Markhor;A;BR;0;2;a2,x:ca:h3;ram-profile
saharae;Eye of the Sahara;P;SI;0;0;s:m2;beast-eye
bholes;Black Hole;D;SI;0;0;$6,X;portal`;
PACK.F += `
kilnf;The Kiln;P;FM;0;0;f:F:X,x:ba:B1;fire-bowl
defib;Defibrillator;I;SM;0;1;Y,x:di:a2;hearts
rockham;Rocket Sledgehammer;W;MF;0;4;s:o1,x:hu:a2;flat-hammer
hungry;Hungry Again;A;MB;0;1;i:E:d1,w:E:p1;game-console`;
PACK.L += `
stonehen;Stonehenge;P;GI;0;0;3:p5;stone-bridge
haramaki;Haramaki;R;RE;0;2;x:bg:B1;abdominal-armor
spoonl;The Spoon Licker;A;TE;0;1;i:E:t2;spoon
egghunt;The Egg Hunt;D;TP;0;0;j3,x:fl:p1;big-egg`;
PACK.W += `
regrow;Regrow an Arm;D;BS;0;0;o1,h2,Y;spiral-shell
riptide;Riptide;D;S;0;0;Q4,x:bu:d1;big-wave
yawnh;Pharaoh's Last Hippo;A;BR;0;2;a3,z:a4;carnivore-mouth
outgrow;Crab Bites Heracles;R;B;0;2;D:d2;crab`;
PACK.F += `
penicil;Unwashed Dish, 1928;I;EP;0;0;h2,B1,S1;sandwich
flaregun;Rockets for Titanic;I;FS;0;0;a2,L:d2;firework-rocket
smashat;Marten vs. Collider;D;MSI;0;0;q:a1,y:d1;magnet-blast
gtruck;Nobody's Barge;A;ME;0;1;X,X,x:ba:p1;truck`;
PACK.L += `
strawg;The Gävle Goat;A;BF;0;1;i:F:a5;goat
pooplog;Caga Tió, Poop Log;V;PE;0;5/1/1/1/;d2;wood-club
comtrag;Thespis's Masks;R;TI;0;1;x:hu:p2,x:he:p2;double-face-mask
moaiq;The Moai's Body;P;RG;3;0;j1,x:fl:B1;stone-bust`;
// batch three
PACK.W += `
redwd;The Moon Tree;A;P;0;2;+:p1;tree-growth
avalan;Hannibal's Shortcut;D;S;0;0;x:sm:a2;mountaintop
icebrg;Iceberg, 11:40 P.M.;V;S;0;7/4/3/1/train;d1,x:dr:p1;ice-cube
skyfox;Fox That Lit the Sky;A;BSG;0;1;x:sm:d1;fox-tail`;
PACK.F += `
bigdam;Dam of Long Days;P;MS;0;0;V:p4;broken-wall
oldbulb;Bulb Lit Since 1901;I;M;0;1;O:d2;light-bulb
beacon;The Light on Rails;P;SM;0;0;f:S:B1,x:sh:p2;radio-tower
wreckb;Warwolf, Anyway;W;M;0;2;k:Z;wrecking-ball`;
PACK.L += `
griffin;Scythian Griffin;A;BR;0;3;i:B:a3,i:R:p3;eagle-emblem
damocl;Sword of Damocles;W;R;0;3;s:o1,x:he:a2;plain-dagger
nazca;The Nazca Cat;P;GI;0;0;x:di:d1,f:I:p1;hummingbird
ferrym;Ferryman Urshanabi;A;G;0;1;X,x:ba:$3;fishing-boat`;
// batch four
PACK.W += `
emuwar;The Emus Win, 1932;V;B;0;7/2/3/2/rush;;ostrich
missrok;Asteroid Missed Us;P;BS;0;0;f:B:d1,x:bg:h1;asteroid
leaftail;Leaf With a Tail;R;BP;0;1;j1,x:fl:a1;raccoon-head
koschei;Koschei's Needle;I;BG;0;0;B1,D:v2;sewing-needle`;
PACK.F += `
goldrec;Voyager's Record;I;MG;0;0;H:p1,d1;metal-disc
hollowt;Man in the Machine;A;MI;0;1;i:I:d2;chess-king
zepdock;Zeppelin, Floor 102;P;MS;0;0;f:S:d1,x:bg:p2;zeppelin
laughd;Dog That Laughs;A;BT;0;1;L:p2,L:d1;basset-hound-head`;
PACK.L += `
dance15;The Dance of 1518;D;ET;0;0;x:al:d1,o1;ballerina-shoes
houyi;Hou Yi Shot Nine;W;RF;0;2;e:F:a1;sun-radiations
sampo;The Sampo;P;MG;0;0;s:h1,s:p2;windmill
oathsw;Sword He Swore Off;W;RF;0;3;x:ca:d1;katana`;
// batch five
PACK.W += `
persim;Worse Than a Tiger;I;PT;0;0;B1,x:sh:d1;fruit-tree
arrowst;Arrow Stork, 1822;A;BS;0;0;a1,Y1;stork-delivery
treehrt;Heart Left in a Tree;A;BT;0;0;G3,S1;chained-heart
cabcart;Cabbage Cart, Again;I;PE;0;0;h1,x:at:$1;cabbage`;
PACK.F += `
lungbus;Field Trip, Left Lung;A;MI;0;1;x:sm:h2;bus-stop
ptunnel;Painted Tunnel, 2:15;D;MT;0;0;a1,?:Z;paint-bucket
musa24;Mansa Musa, Cairo 1324;A;RI;0;1;x:bu:p2;gold-stack
hornbrg;Golden Horn Bridge;P;MS;0;0;x:it:p1,f:M:p1;stone-bridge`;
PACK.L += `
mauisun;Maui Snares the Sun;A;FT;0;1;n:F:Z;rope-coil
squash;Hunahpu's Squash Head;A;PT;0;0;o1,X,Y1;pumpkin
elevend;Eleven Lost Days, 1752;I;IT;0;0;z:d3;calendar
zarqa;Zarqa Saw Trees Walk;A;IG;0;1;w:P:m1;third-eye`;
// batch six. Its saves are version 29: 28 is kept free for a list of cards that comes in from another branch
PACK.W += `
chick14;Martha's Chick, 1914;A;BS;0;1;+:d1;nest-birds
hiss;A Hiss Behind You;V;PF;0;5/3/2/1/train;a4,o2;unlit-bomb
turtsw;Sword the Turtle Took;W;BR;0;4;k:X;sea-turtle
tung08;Tunguska, 1908;D;SF;0;0;a4,e:P:a2;burning-meteor`;
PACK.F += `
hammer19;Rock Hammer, Year 19;W;MT;0;1;3:d2;flat-hammer
feb2;Still February 2;I;MI;0;0;Y1,K;alarm-clock
waited83;He Waited, 1983;D;IM;0;0;S2,B2;stop-sign
kaveh;Kaveh's Apron;R;FR;0;2;x:al:a1;flying-flag`;
PACK.L += `
yellowr;The Yellow Rooms;P;GT;0;0;x:hu:d1;doorway
angelmv;The Angel Moved;V;G;0;6/3/2/1/quick;Y1,h2;angel-wings
badcop;Bad Copper, 1750 B.C.;I;MT;0;0;$3,o1;metal-disc
thordr;Thor's Wedding Dress;R;TR;0;2;s:Q2;large-dress`;
// batch seven. Its saves are version 30, and so is the open deal
PACK.W += `
bakunaw;Bakunawa, One Moon;V;BS;0;6/3/3/3/locust;J:a1,X;sea-serpent
molass;Molasses Flood, 1919;D;ES;0;0;a2,N:a1;goo-spurt
door97;Room for Two;I;PS;0;0;h1,x:al:h2;raft
sled41;Sled in the Furnace;I;FS;0;0;p1,D:p4;campfire`;
PACK.F += `
quake138;Quake Jar, 138;P;MB;0;0;f:B:j1,x:fl:d1;dragon-orb
gamegrv;Buried Games, 1983;P;MT;0;0;3:Y1,x:di:p1;spade
horsearm;Horse Armor, Extra;R;BR;0;1;x:ge:v1;horse-head
sundiat;Sundiata's Iron Bow;W;FR;0;3;L:a2;strong-man`;
PACK.L += `
benkei;Benkei and the Bell;A;GT;0;1;X,x:ba:a3;ringing-bell
kettle84;One Shot, One Kettle;D;EM;0;0;h2,O:a4;cooking-pot
window18;Prague Window, 1618;P;RT;0;0;f:R:X,x:ba:h1;human-cannonball
numone;Number One Headband;R;RT;0;1;s:v1,s:o1;black-belt`;
// batch eight, 31 Dec: the thinnest threads first (Plant, Feast, Machine) and the kinds with the fewest cards
PACK.W += `
notship;Not a Ship, 1942;R;PM;0;2;f:P:h1,V:p2;island
polewine;South Pole Wine;P;PE;0;0;x:de:h2,f:E:p1;wine-glass
mistle;Mistletoe Dart;W;PT;0;1;x:sm:a1,b2;sprout
bloop97;The Bloop, 1997;D;SM;0;0;l:p1,j1;ice-bolt`;
PACK.F += `
lastdome;The Last Dome;P;PM;0;0;f:M:h1,f:P:d1;plant-roots
digdown;Straight Down;W;FM;0;2;x:fl:v1,3:o2;mine-wagon
tulip37;He Ate the Tulip;D;PE;0;0;H:h1,i:E:d1;flower-emblem
greysnk;Grey Snake, 1998;I;BM;0;0;+:p1,i:E:p2;snake-spiral`;
PACK.L += `
redbeer;Beer Dyed Red;D;EB;0;0;p1,i:B:h4;cellar-barrels
sleeve1;One Sleeve Short;R;PG;0;1;f:P:Y1;feathered-wing
anzubath;Anzu at Bathtime;V;BS;0;7/4/4/3/siren;t2,i:S:d1;eagle-emblem
monk62;Wind Up the Monk;A;MG;0;1;h1,w:M:h1,i:G:p2;monk-face`;
// batch nine, 31 Dec: each card makes a turn the old rules allowed and no card had asked for
PACK.W += `
gearbug;The First Gears;A;MB;0;0;g:d1;long-antennae-bug
firehwk;Birds That Set Fire;D;FB;0;0;X,x:ba:Z1;bird-claw
slimemp;Slime Rail Map, 2010;I;MI;0;0;l:d1,l:p1;path-distance
townbal;Whole Town, One Ball;W;TR;0;1;x:bu:a1;star-swirl`;
PACK.F += `
tails02;Paid per Tail, 1902;D;BT;0;0;a2,x:ca:$3;rat
pet97;Hungry on a Keyring;I;MB;0;0;w:E:v1,D:o3;keyring
street1;The Planted Street;P;P;0;0;f:P:h1,x:he:v1;treehouse
contin9;Continue? Nine.;D;MG;0;0;a2,u:Z1;coins`;
PACK.L += `
strawbt;Boats Full of Straw;D;TS;0;0;B1,x:sh:a2;caravel
sipmorn;A Sip Every Morning;I;PR;0;0;o1,x:hu:B1,i:P:d1;jeweled-chalice
brazenh;The Brazen Head;I;MI;0;0;O:d2,z:v2;metal-golem-head
stonebt;Two Stone Boats;D;ST;0;0;a2,L:Z1;fishing-boat`;
// batch ten, 31 Dec: twelve things from twelve times, and each answers a card of another time
PACK.W += `
bowl4k;Upside Down Bowl;I;EI;0;0;S3,i:E:h2;noodle-ball
kuafu;Drank Two Rivers;A;FP;0;0;a3,o1,D:h5;fruit-tree
crocs7;Counting Crocs;D;BI;0;0;p1,e:B:j1;croc-jaws
pigcam;Pigeon Camera, 1908;R;MB;0;1;x:dr:m1;bird-limb`;
PACK.F += `
lilylion;Lion Full of Lilies;A;MP;0;0;a2,x:at:h2;lion
badgkett;Badger Kettle;I;BE;0;0;y:d1;teapot
fwd10;Forward to Ten;D;TG;0;0;o1,r:d2;envelope
romestm;Rome Kept Steam;P;MF;0;0;x:bg:$2;steam-locomotive`;
PACK.L += `
gates7;Seven Gates Down;D;GR;0;0;X,x:ba:Y1;open-gate
digman96;Still Digging;A;MT;0;0;Q3,x:ge:v1;direction-sign
croat90;One Word, 1590;P;PI;0;0;x:it:h1,f:I:d1;wood-beam
pitchdk;It Is Pitch Dark;D;GI;0;0;G2,i:F:d2;evil-eyes`;
PACK.W += `
echon;Echo, Who Answers;A;GT;0;1;x:de:Y1;echo-ripples
arethu;Arethusa Went Under;A;SG;0;2;h2,x:hu:j1;splash
lyreb;The Bird That Does Chainsaw;A;BM;0;1;w:M:Y1;bird-limb
jellyold;Jellyfish, Young Again;A;BG;0;1;h1,x:hu:Y1;jellyfish
cocoocto;Octopus in Two Halves;R;BT;0;1;x:bu:B1;coconuts
shellq;The Shell Queue;D;BR;0;0;Q2,x:ge:Y1;spiral-shell
crowx;Crows at the Crossing;A;BIT;0;1;j1,x:fl:Y1;crow-dive
honeyg;The Honeyguide's Deal;A;BE;0;2;w:E:j1;bee
goosetree;The Barnacle Goose Tree;P;PBE;0;0;s:p1,f:P:j1,f:B:h2;goose
spidcape;Cape of a Million Spiders;R;BR;0;2;f:B:B1;spider-web
catatum;Catatumbo, Most Nights;P;S;0;0;w:S:j1,f:S:p1;lightning-storm
jackal;Jackalope, June 31;A;BT;0;2;x:bu:j1;rabbit
nosummer;No Summer, 1816;P;SI;0;0;f:S:S1,f:I:d1;heavy-rain`;
PACK.F += `
corerope;Memory Woven by Hand;I;MI;0;1;w:M:S1;wire-coil
jacqloom;The Loom That Read Holes;P;MI;0;0;w:M:$2;bow-tie-ribbon
dialup;Get Off the Phone;I;MS;0;0;S1,x:dr:j1;phone
necrop;The Necropolis Railway;P;MG;0;0;x:ba:Y1;steam-locomotive
ghost43;Rubber Tanks, 1944;D;TM;0;0;B1,x:sh:t1;tank
haycart;The Cart of Hay Below;D;TP;0;0;a1,B1,x:sh:j1;high-grass
landthf;The Landmark Thief;A;TR;0;1;t1,x:st:j1;cape
lemm;They Walk Off Ledges;A;TM;0;1;X,x:ba:j1;walking-scout
helpclip;It Thinks You Need Help;A;MIT;0;1;S1,x:de:j1;paper-clip
laika;Laika, Brought Back;A;BMG;0;1;Y1,x:di:Z1;space-suit
tama;Tama, Stationmaster;A;BRM;0;2;x:al:$1;cat
flym;There Was a Fly in It;A;BIM;0;2;f:B:Y1,f:M:Y1;long-antennae-bug
sealand;Sealand, Own Passport;P;SR;0;0;f:R:B1,x:sh:v1;flying-flag`;
PACK.L += `
penel;Unpicked by Morning;I;RT;0;1;Y1,x:di:S1;sewing-needle
neith;Neith at Her Loom;A;GR;0;2;B1,x:ge:B1;weight-lifting-up
vasdoll;Vasilisa's Doll;I;EG;0;0;h1,w:E:Y1;puppet
holle;Mother Holle's Pillow;I;SG;0;2;h1,x:he:B1;bed
redshoes;The Red Shoes;R;GT;0;1;x:hu:Z1;ballerina-shoes
pea20;One Pea, Twenty Mattresses;I;PR;0;2;x:sm:B1;bed
twelved;Twelve Worn-Out Pairs;A;RG;0;2;x:al:j1;ballerina-shoes
flound;One More Thing, Flounder;A;BRS;0;1;$2,x:bu:$2;flying-trout
gleip;Gleipnir, Soft as Silk;I;MGB;0;0;q:a1;rope-coil
vetala;The Corpse That Asks;A;GI;0;2;w:I:Y1;bat
hoichi;Everything but the Ears;R;GI;0;2;x:de:B1;prayer
kasa;The Umbrella Turns 100;A;GST;0;1;x:it:Y1;umbrella
emptyf;The Empty Fort;D;TI;0;0;z:B2,z:d2;open-gate
rosetta;Rosetta, Three Times;I;IR;0;0;y:Y1;stone-block`;
PACK.W += `
meat76;The Meat Shower, 1876;D;ES;0;0;h1,f:S:Y1,f:E:d1;hot-meal
spagh;Spaghetti Harvest, 1957;P;PET;0;0;f:T:h2,f:P:d1;noodle-ball
vlamb;The Vegetable Lamb;A;BP;0;1;f:P:Y1,f:B:h2;sheep
hyperi;Hyperion, Address Unknown;P;PT;0;0;f:P:B1,f:T:p2;pine-tree
kaldi;Kaldi's Dancing Goats;A;BPE;0;2;n:E:Z1;goat
fatbear;Fat Bear Week;D;BER;0;0;h2,x:he:m1,i:E:v1;bear-head
beeball;Bees Cook a Hornet;D;BFE;0;0;a2,n:B:Z1;bee
moonhoax;The Moon Bats, 1835;A;BIT;0;2;w:T:j1;bat-wing
antsjar;The Ants Kept as Jars;P;BE;0;0;V:p3,f:E:h1;ant
pecos;Pecos Bill's Rattlesnake;W;BS;0;2;f:S:m3;snake-spiral
tepeyo;Tepeyollotl;A;BGR;0;3;a2,x:bg:m2;tiger-head
cigsnail;The Cigarette Snail;W;BT;0;2;x:st:m2;spiral-shell
oldtree;The Oldest Tree, Cut 1964;I;PI;0;0;H:p1,D:d2;tree-growth`;
PACK.F += `
mendel;Mendel's 28,000 Peas;I;PI;0;0;e:P:d1;peas
numst;The Numbers Station;P;IS;0;0;w:I:j1,f:I:p2;radio-tower
spintop;The Top Still Spinning;I;IGT;0;1;n:I:Z1;tornado-discs
dress15;White and Gold, 2015;R;TI;0;1;f:T:j1,f:I:h2;large-dress
potbat;The Potato Clock;I;PMS;0;0;n:M:d1,n:P:d1;plug
owltoy;The Toy That Listened;A;MBT;0;1;x:dr:t1;owl
acoukit;Acoustic Kitty;A;BMT;0;1;t1,f:B:t1;feline
tycmoose;Tycho's Drunk Moose;A;BEI;0;2;i:E:a4,i:I:d1;deer
elclock;The Elephant Clock, 1206;P;MB;0;0;f:B:X1,f:M:d1;elephant
fridgez;Something in the Fridge;P;GEM;0;0;f:G:Y1,f:E:p1;locked-door
theremin;Music From Thin Air, 1920;I;SGM;0;2;w:G:j1;sonic-lightning
y2kpan;Ready for Y2K;P;EM;0;0;x:it:B1,f:E:p2;cellar-barrels
catbox;Both Cats in the Box;I;BIG;0;1;K,z:o1;schrodingers-cat-alive
norton;Emperor Norton I;A;RT;0;2;w:R:$1;top-hat
finedog;Coffee While It Burns;A;BFE;0;2;a1,w:F:h1,x:hu:h1;sitting-dog`;
PACK.L += `
ghosthire;Ghost for Hire;A;GT;0;2;w:T:Y1;happy-skull
kantele;The Pike-Bone Harp;I;BG;0;1;w:B:Y1;lyre
momot;Momotaro's Dumplings;A;PBE;0;2;w:B:$1;fruit-tree
birbal;Birbal's Slow Rice;I;EIF;0;0;h1,n:F:d1,n:I:d1;camp-cooking-pot
chelm;Chelm Catches the Moon;D;TI;0;0;S1,?:d2;barrel
stingyj;Stingy Jack's Turnip;I;PFG;0;2;w:F:j1;pumpkin-lantern
gef;Gef, Extra Extra Clever;A;BTG;0;1;S1,f:T:t1;ermine
parment;Potatoes Under Guard;D;PET;0;1;h1,f:P:t1;farmer
kingcake;The Bean in the King Cake;I;ER;0;0;h1,?:v2;pie-slice
marilw;Mari Lwyd at the Door;A;BGE;0;2;?:t1,f:E:d1;horse-head
voyn;The Herbal Nobody Can Read;I;PI;0;0;n:P:d1,n:I:Y1;secret-book
tarrare;Tarrare, Still Hungry;A;BE;0;2;X,w:E:X1;brute
till;Till Eulenspiegel;A;TI;0;1;t1,x:st:X1;jester-hat`;
PACK.W += `
tardig;Moss Bears on the Moon;I;BS;0;1;G2,x:hu:h2;bubble-field
boilr;The Boiling River;P;SF;0;0;f:F:h2,f:S:a2;river
togo;Togo, Not the Famous One;A;BS;0;3;L:p2,n:S:d1;hound
cheese;Down After the Cheese;D;ET;0;0;a3,o1,o1;cheese-wedge
pando;Pando Is One Tree;P;P;0;0;w:P:p1,x:di:h2;birch-trees
playpos;Playing Possum;D;BT;0;0;B1,S1,x:sh:h2;sleepy
lochfoto;The Surgeon's Photograph;V;BST;0;5/2/2/2/fog;?:d2;sea-serpent
dropbear;The Drop Bear;V;BP;0;5/5/2/2/shark;a4;bear-face
champaw;The Tiger of Champawat;V;B;0;9/6/3/3/hippo;a3,x:at:a2;tiger`;
PACK.F += `
boxhooks;Do Not Solve This Box;I;MG;0;2;o1,o1,o1,d1;box-trap
gum3;Three-Course Gum;I;EPM;0;0;h1,h1,h1,a2;fork-knife-spoon
radwater;Radium Water, Daily;I;EFM;0;2;h1,o1,h1,o1;radioactive
rockfeet;Rocket at Your Feet;D;FM;0;0;o1,j2,Z1;rocket-flight
rockpet;Rock, Already Trained;I;BT;0;0;B1,G1;stone-sphere
redshirt;New Man in the Red Shirt;A;MS;0;1;G1,D:d2;space-suit
zolt;The Unplugged Wish;I;MGI;0;0;U:d1;crystal-ball
ans42;Forty-Two;I;MI;0;0;H:d1;computing
rainroof;Rooftop, Last Minute;D;MSG;0;0;z:Z1,z:d2;rolled-cloth
rug91;The Wrong Man's Rug;I;TR;0;0;y:d1;rolled-cloth
boaty;The Boat They Voted For;A;MST;0;2;x:al:B1;speed-boat
area19;They Can't Stop All of Us;D;TS;0;0;A:a2;run
bluebox;Bigger on the Inside;P;MIG;0;0;s:Y1;police-badge
skydoor;The Door in the Sky;P;SIT;0;0;j1,x:fl:S1;exit-door
atticgame;Drums From the Attic;I;BP;0;0;j2,x:fl:Z1;treehouse
petplague;The Pet Plague, 2005;V;BG;0;6/3/2/2/vamp;o1,x:hu:d1;virus
signal87;The Mask on Channel 11;V;TMS;0;6/3/2/3/siren;t1,x:de:t1;tv
whiteye;White Eyes in the Fog;V;G;0;7/4/3/3/boggart;K;android-mask
springh;Spring-Heeled Jack, 1837;V;TF;0;5/4/2/2/quick;j2,a2;jump-across
mona11;The Empty Hook, 1911;D;TR;0;0;t1,x:st:Y1;wood-frame
cottin;The Hatpin Fairies, 1917;I;TG;0;1;n:G:t1;fairy
pigmiss;Three Pigeons in a Missile;W;BMI;0;3;x:fl:m2;missile-swarm
solit;The Cards Start Bouncing;D;MR;0;0;C:d1,C:p2;poker-hand`;
PACK.L += `
sisyp;Sisyphus, Nearly There;A;RI;0;1;+:p2;stone-sphere
phaet;Phaethon Takes the Keys;D;FRB;0;0;a6,o1,w:F:o1;fire-tail
tamlin;Hold On, Tam Lin;A;BFG;0;2;f:B:B1,f:F:B1;snake
naglf;Naglfar, Made of Nails;I;GS;0;0;J:d1;drakkar
bucket;War Over a Bucket, 1325;D;TR;0;0;t1,x:st:Z1;well
maupin;La Maupin, Three Duels;A;RTF;0;3;a2,x:at:Y1;sword-spin
yasuke;Yasuke, 1581;A;R;0;3;a2,x:ge:Z1;samurai-helmet
bayeux;The Bayeux Comet;P;RS;0;0;x:ca:B1,f:S:p2;fire-tail
shahma;Shahmaran's Secret;A;BRE;0;3;D:d3;snake-bite
xolotl;Xolotl, Who Knows the Way;A;BGF;0;2;Y1,x:di:B1;direwolf
rocegg;Sinbad's White Dome;I;BS;0;2;x:bg:j1,D:p4;big-egg
urashb;Urashima's Box, Shut;I;SG;0;0;S1,D:d3,D:o2;chest
shuck;Black Shuck, 1577;V;BGS;0;6/5/3/2/scream;i:S:a4;hound
tarasq;The Tarasque, Since Tamed;V;BP;0;8/5/3/3/locust;G2,A:p1;turtle
jiang;The Jiangshi, Hopping;V;G;0;5/4/2/2/quick;Y1,h1;shambling-zombie
nuckel;The Nuckelavee;V;BS;0;8/6/3/3/stepmom;x:he:a3;horned-reptile`;
for (const t in PACK)
  for (const line of PACK[t].split('\n')) {
    const [id, n, k, tg, c, st, fx, i] = line.split(';'),
      kind = KD[k],
      z = compile(fx, kind),
      d = { n, t, k: kind, tags: [...tg].map((x) => TG[x]), i };
    if (D[id]) throw Error('duplicate card ' + id);
    if (kind == 'villain') {
      const [h, s, v, p, mz] = st.split('/');
      Object.assign(d, { h: +h, s: +s, v: +v, p: +p });
      if (mz) {
        d.mz = mz;
        d.mn = TROUBLE[mz][0];
        d.mt = TROUBLE[mz][1](t);
      }
    } else {
      d.c = priceOf(worthOf(fx, kind, +st || 0));
      if (kind == 'weapon') d.a = +st;
      else if (kind == 'armor') d.d = +st;
      else d.p = +st;
    }
    const { likes, ...rest } = z;
    Object.assign(d, rest);
    D[id] = d;
    if (likes.length) LIKES[id] = likes;
    NK[t].push(id);
  }
const TPACK = `exitsign;The Whale's Exit Sign;I;BE;2;Y,B1;exit-door
hailmaj;The Majority Hailstone;I;S;3;a5;ice-bolt
halffig;Deed to Half a Fig;I;PR;3;$3,v1;contract
proxy;The Boiler's Proxy Ballot;I;FRM;3;Z;vote
piglet;The Register's Ceramic Piglet;I;MT;6;;piggy-bank
frimiss;Payroll's Missing Friday;I;MS;2;S2,d2;calendar-half-year
cushion;The Little King's Tall Cushion;I;RET;2;K,B1;pillow
nickn;The Saint's Book of Nicknames;I;GI;3;d1;white-book
zbolt;Zeus's Spare Bolt;I;SR;2;a7;lightning-helix
ahableg;Ahab's Spare Leg;I;BSI;1;a6;wooden-pegleg
rootpw;The Root Password;I;PGI;3;Y,d1;key
loudest;Loudest Sound Ever Recorded;I;FS;2;t2,Z;sonic-lightning
biscuit;The Last Dry Biscuit in Boston;I;EG;3;h8,n:E:p5;cookie
robotman;The Little Man From the Robot;I;MTI;2;d1,Z;chess-king
parachute;The Golden Parachute;I;RSM;4;B2,v1;parachute
typo;Contract With a Typo;I;TFI;1;v2;contract
kinghorse;All the King's Horses, Sorry;I;BR;3;K;horse-head`;
for (const line of `owl d1,x:dr:p1
mice x:al:p1
salmon w:E:d1
hum x:dr:h1
tort h1,x:sh:p2
firefly w:G:p1
eel x:dr:a2
boar a2,x:ca:a3
duck w:B:p1
fox t1,x:st:p2
stagking x:al:a1
octo d1,w:I:a2
parrot x:st:d1
dolphin w:I:d1
hiber h4,x:he:p2
sun x:he:p2
truffle x:bu:h2
clover j1,x:fl:p2
honey h1,x:he:p2
catnip w:B:p1
pumpkin x:he:p1
hive w:B:h1
volcano x:hu:a3
jungle w:P:d1
reef x:bu:h1
tornado a4,x:de:a2
photo h2,x:he:p2
cactus x:hu:a2
hide x:hu:d1
beesuit x:he:p1
flower x:bu:p1
compost X,x:ba:p3
busboy X,x:ba:a3
honeyb a2,x:at:a2
trench x:st:a2
bonsai a2,x:sm:p1
alpaca $2,x:bu:d1
dachs Y,x:di:p2
gorilla x:ca:d2
snowmon h2,x:he:a1
capy h3,x:he:d1
salam o1,x:hu:p2
fossil x:ba:v1
orchard w:P:p1
batcave x:it:p1
crows m2,x:ba:d1
cicada w:B:a1
wasps w:B:m1
gator h2,x:di:d1
facecrow d1,x:ba:p2
willow X,x:ba:h2,d1
warmrk x:hu:a3
coyote t1,x:st:p2
jade h3,x:di:p2
bastet d1,x:bu:p1
baku X,x:ba:d1
fenrir a3,x:ca:p4
sleip Z,x:at:p2
kami d1,w:P:p1
raptors x:al:a1
healh h3,x:he:p1
rodent x:sm:p1
slime x:dr:p1
frogw j1,x:fl:d1
wolfm a2,x:hu:a2
stormch j1,x:fl:a2
naturef Y,x:di:p2
leafcl x:he:p1
kappash x:st:p1
huldra d1,x:ba:p2
kelpie w:S:p2
manticl h2,x:al:h1
beeswarm x:al:p1
lastun h4,x:he:d1
safari w:B:p1
spiritt x:di:d1
treant G2,x:he:p2
turtleisl w:B:d1
pond w:S:d1
eyestorm x:dr:h1
qcrusoe l:p1,x:bu:p1
qsamsa X,x:ba:p2
qdorm S1,x:dr:p1
qratat d1,x:dr:a1
qhugin d2,x:dr:p1
qantman j1,x:sm:a1
qcatb t1,x:st:p2
qfurry x:sm:p1
qcopilot a3,w:M:p1
qvolley h3,x:he:p2
qmouse a2,x:dr:a2
qridebird j1,x:fl:p3
qnook $1,x:bu:p1
qfluffy h3,j1,x:fl:d1
qhook2 x:fl:d1
qfeather x:dr:p1
qhivejar v1,x:it:p1
qgrass x:fl:p2
wright d1,x:fl:d1
mail d1,x:bu:d1
quack h3,X,x:ba:h2
scope j1,x:fl:p2
type x:de:d1
watch w:M:p1
battery w:M:p1,x:it:p1
tools g:p1,x:ge:p2
tape Y,x:di:p1
truck x:it:h1,w:E:p1
cooker x:hu:p2,w:F:p1
factory w:M:p1
library x:dr:p1
plant x:dr:a1
casino w:T:d1
rail w:M:d1
blackout t1,x:st:p3
eureka d2,x:dr:p1
demo a4,X,x:ba:a2
heistd Z,x:st:d1
hat x:it:h1
goggles x:dr:a1
grapple x:fl:a3
janitor j1,x:ba:d1
invoice x:bu:p1,w:S:p1
dgong w:E:d1
espresso d2,x:dr:h1
usb x:bu:d1
racepig x:sm:p1
luddite X,x:ba:a3
nemo d1,w:M:p1
fmonst a3,x:he:a2
daed x:ge:d1,g:p1
hypatia d1,x:dr:p1
bbeard a1,x:st:a3
jesse a3,x:at:d1
hacker d1,x:de:p2
detect m2,x:ca:d2
robotb h2,w:M:h1
aiow a4,x:ca:a4
npc x:bu:h1
shopk $2,x:bu:p1
speedr Z,x:sm:p1
potion3 d1,x:dr:p1
arcade x:it:p1
saloon x:bu:d1
exosk w:M:p1
leatherj x:hu:p2
blaster w:M:a1
gravg x:dr:a1
crowb x:it:a1
whipf x:fl:p2
minibs a3,x:ca:p3
wizardpc d1,x:de:p2
junkmech g:p1,x:ba:a2
warpp d1,j1,x:fl:p2
airguit x:al:p1
madinv a3,x:it:a2
galileo m2,d1,w:S:p1
turing d2,x:it:d1
dwarfs g:a1,x:ge:p3
zepp t1,x:st:p2
samclock S1,x:dr:p1
crafting X,x:ba:p2
sidek h1,x:at:d1
wingm x:al:p1
gravb j1,x:fl:a2
neonk x:st:a2
rail2 x:dr:a1
forcef x:sh:p2
stealths x:st:B1
qwatson h2,x:al:d1
qirreg j2,x:fl:p1
qpassep j1,x:sm:p1
qhuck h1,x:fl:h1
qtoms $1,x:bu:p2
qdodger t1,x:st:d1
qvaljean X,h2,x:he:p1
qgatsby x:bu:v1
qmonte u:p2,x:hu:p2
qtrench $2,x:bu:a2
qboxbud h2,x:sh:d1
qeditor d1,o1,x:hu:p3
qbutl g:p1,x:ge:d1
qhover Z,x:at:p2
qtrap X,x:ba:p3
qsignal Y,x:al:p1
qblow d1,x:de:p1
qorigin d1,x:al:p1
qteamup x:al:d1
qmutant x:al:p1
qmine j1,x:fl:a2
qpress2 x:de:p1
qloader x:it:a1
qironsuit x:it:p1
qdodge x:dr:h1
qglasses x:bu:p1
pin w:T:p1
alice j1,x:fl:d1
tea d1,w:E:p1
chesh d1,x:st:p1
puss t1,w:R:p1
whale Y,x:di:h2
uni h2,x:he:p2
ginger d1,x:sm:p1
rapun h1,x:he:d1
tooth X,x:ba:p2
mermaid w:S:d1
loaves h2,x:he:p1
riddle x:de:d1
grail h5,x:he:d1
rtable w:R:d1
haunt x:ba:p2
olymp w:R:p1
eforest w:G:p1
candy w:E:d1
miracle h4,x:he:p1
resur Y,x:di:p3
hoard x:ca:v1
aegis x:sh:d1
emperor x:bu:p1
colors x:bu:v1
valk B1,x:ca:d1
yeti x:hu:p2
pchick h2,w:F:p1
gargpk B1,x:sh:p2
paul w:P:a2
pebble X,x:ba:d1
well w:G:d1
inn x:al:p1
abbey w:F:d1
hemn x:dr:a1
kazoo w:B:p1
almost x:st:p1
bonnet x:dr:p1
trouse x:he:p1
talos B1,x:sh:p3
umice x:al:a1
dryad h1,x:he:p1
prometh o1,w:F:p1,x:hu:d1
nasred Y,x:di:d1
yarn Y,x:di:p2
hutleg x:ba:d1
midcross x:hu:d1
kevin x:al:a1
tgoat x:he:a2
pscythe x:ba:a2
selkie x:dr:h1
anubisa p1,x:ba:d1
athena d1,B1,x:sh:d1
hades Y,x:di:p3
odin d3,x:dr:p1
freya h2,x:al:p1
lokis t1,w:T:p1
inari d1,x:dr:h1
shiva X2,x:ba:a5
kali2 a4,x:at:a3
buddha h3,x:he:d1
solomon d2,x:de:d1
simurgh h4,x:he:d1
gilga x:ca:p3,x:al:a1
ogun g:p1,x:ge:a3
morri d1,x:hu:p2
drac t1,x:st:h2,x:he:p1
phantom w:G:d1
quasi B1,x:sh:p2
tinw h1,x:he:p2
gulliver x:bg:p2
prayb h1,x:he:p1
incense w:G:p1
manekin x:bu:v1
gungnir x:dr:a1
durend x:al:a1
alexl w:I:d1
hadesg x:hu:p2
aponi h3,x:he:p1
exorc X,x:ba:p3
sorcapp x:de:p2
valkc x:ca:a4,x:al:h1
necron d1,x:ba:p2
passov h2,x:he:d1
fasting X,x:ba:d1
diwali w:F:p1,w:E:p1
dayd d1,x:di:d1
qmorgan m2,x:de:d1
qgalahad h3,x:he:p2
qlakel g:a1,x:ge:d1
qmacb o1,a4,x:hu:a2
qweird x:de:p2
qpuck j1,x:fl:t1
qfalst h2,x:he:p1
qpan Z,x:at:d1
qscare d1,x:dr:p1
qglinda h3,x:al:h1
qfaust o2,d2,x:hu:p2
qdante w:F:p1,x:hu:d1
qalib $2,x:bu:p2
qdarcy G1,w:R:p1
qbennet d1,w:R:p1
qsnoww h1,w:B:p1
qcirce X,w:B:p2
qorph Y,x:di:d1
qgreenm d1,x:sm:p1
qgreywiz d1,x:de:a3
qghostkid w:G:p1
qhealer h4,x:he:p1
qghostsh t1,w:G:p1
qmagics x:de:d1
qmiska x:de:p2
qneverl x:st:p2
qvampc x:hu:a2
qrainbow x:fl:p2
qtalksw x:de:a2
qwarhorn x:al:a1
qhaunta x:ba:a1`.split('\n')) {
  const [id, fx] = line.split(' '),
    d = D[id];
  if (!d) throw Error('no card ' + id);
  for (const k of ['f', 'w', 'start', 'kill', 'vs', 'g', 'twice', 'flips', 'ear', 'x']) delete d[k];
  const { likes, ...z } = compile(fx, d.k);
  Object.assign(d, z);
  if (likes.length) LIKES[id] = likes;
  else delete LIKES[id];
  d.c = Math.max(d.k == 'place' ? 3 : 1, priceOf(worthOf(fx, d.k, d.a || d.d || d.p || 0)));
}
for (const line of `swan x:ca:p2
qclawh x:ca:h2,w:B:a1
qchaing x:at:p2
bfgun b3,x:at:d1
qthrown x:at:d1
qgoldgun x:ca:v1
steamfist x:at:a2
chaing w:M:a1,x:at:a1
qmooncan w:F:a2
scabb w:B:a1,x:bg:p1
kusan w:S:d1
narwhal w:R:a1
qhugesw x:bg:a3
vinew f:P:p2
hedgesl x:ca:m3`.split('\n')) {
  const [id, fx] = line.split(' '),
    d = D[id];
  for (const k of ['f', 'w', 'start', 'kill', 'vs', 'g', 'twice', 'flips', 'ear', 'x']) delete d[k];
  const { likes, ...z } = compile(fx, d.k);
  Object.assign(d, z);
  if (likes.length) LIKES[id] = likes;
  else delete LIKES[id];
}
D.sledge.a = 4;
for (const id in D) {
  const d = D[id];
  if (d.k == 'weapon' && d.c >= 6) d.c -= d.c >= 8 ? 2 : 1;
}
for (const [id, c] of Object.entries({ kaiju: 8, fmonst: 8, stormcr: 8, meteor: 8, qlupin: 7 })) D[id].c = c;
D.redhen.p = 1;
D.redhen.c = 3;
for (const line of TPACK.split('\n')) {
  const [id, n, k, tg, p, fx, i] = line.split(';'),
    { likes, ...z } = compile(fx, 'item');
  D[id] = { n, t: 'N', k: 'item', tags: [...tg].map((x) => TG[x]), c: 8, p: +p, i, tr: 1, ...z };
  TREASURE.push(id);
}
const HPACK = `badger;The Honey Badger;W;4/3/13;k:a3;badger
apples;Johnny Appleseed;W;4/3/15;w:P:p1;apple-seeds
hermit;The Mushroom Hermit;W;3/2/12;f:P:d1,f:G:p2;mushroom-house
catlady;The Cat Lady;W;3/2/13;f:B:d1;cat
sherlock;Sherlock Holmes;F;3/2/12;f:I:d1,f:T:p2;sherlock-holmes
amelia;Amelia Earhart;F;3/2/12;j1,f:S:p2;plane-pilot
houdini;Harry Houdini;F;3/2/12;w:T:p1;handcuffs
lunch;The Lunch Lady;F;3/3/13;w:E:p1;cook
hercules;Hercules;L;5/2/13;c2;strong
merlin;Merlin;L;3/3/13;w:G:p1,f:I:d1;wizard-staff
gawain;The Green Knight;L;3/3/13;f:R:d1,f:P:p1;black-knight-helm
baron;The Vampire Hunter;L;5/2/13;f:F:p2,k:h2;stake-hammer
pelican;Madam Pelican, Lost Property;W;3/2/13;f:B:p1,f:E:S1;duck
auntie;Auntie Avalanche;W;4/2/13;f:S:m3;mountains
pugil;The Mantis Shrimp Pugilist;W;4/1/12;k:Z;praying-mantis
sequoia;Old Man Sequoia;W;3/4/16;f:P:p2,f:P:h1;tree-face
agnes;Agnes, Forklift Ace;F;3/3/14;f:M:p2;hand-truck
notary;The Disgruntled Notary;F;2/3/13;f:I:p1,f:R:d1;scroll-quill
granpin;Grandma With the Rolling Pin;F;4/2/13;f:E:a3;dough-roller
dot;Dot, Keeper of the Spare Key;F;3/2/13;j1,f:T:d1;key
candlew;Sister Candlewick;L;3/2/13;f:F:p2,f:G:h1;nun-face
donkey;The Errand Knight's Donkey;L;3/2/14;k:$3;donkey
ratbill;The Piper Who Bills by Rat;L;3/2/13;w:B:p1;rat
thirt;The Thirteenth Guest;L;3/2/12;f:E:p1,f:G:d1;invisible-face
fungusc;The Fungus Committee;W;3/2/13;;mushrooms-cluster
gary;Gary, Who Is Just a Pigeon;W;3/2/13;;dove
redwood;Grandmother Redwood;W;1/3/16;;tree-growth
axolotl;Axolotl Who Refuses to Die;W;4/2/11;;frog-foot
linda;Linda, Accounts Receivable;F;3/2/13;;calculator
nurse9;Night Shift Nurse, 9th Coffee;F;3/3/13;s:h1;syringe
jhenry;John Henry, Still Not Tired;F;5/3/14;k:a2;3d-hammer
duchess;The Forklift-Certified Duchess;F;3/2/13;f:M:p1;forklift
perseph;Persephone, Half the Year;L;3/2/13;;flower-emblem
icarus;Icarus, Second Attempt;L;4/1/14;;icarus
redgran;Red's Grandmother, Recovered;L;4/3/13;f:E:p1,f:B:a2;wolf-trap
balaam;Balaam's Donkey;L;3/2/13;f:G:B1,f:B:p1;donkey
musashi;Miyamoto Musashi;L;5/3/14;k:Z;samurai-helmet
hanumanh;Hanuman;L;4/2/14;f:B:p1,f:G:a2;monkey
anubish;Anubis, Weigher of Hearts;L;3/3/13;f:G:d1;anubis
athenah;Athena, Gray-Eyed;L;3/4/13;f:I:p1,f:R:p1;spartan-helmet
thorh;Thor, Son of Odin;L;4/2/13;f:S:a3;thor-hammer
drach;Count Dracula, Out of His Coffin;L;4/2/12;k:h3,f:G:p1;vampire-dracula
zorroh;Zorro, the Masked Rider;L;5/2/13;f:T:p1,k:t1;domino-mask
quetzh;Quetzalcoatl, Feathered Serpent;W;3/3/13;f:B:p1,f:S:d1;snake-totem
pelehh;Pele of the Volcano;W;5/3/14;w:F:a2;volcano
wereh;The Werewolf;W;5/1/14;f:B:a2;werewolf
druidh;The Druid;W;2/3/14;f:P:p2,f:B:p1;wizard-staff
beasth;The Monster Tamer;W;4/3/14;w:B:p1;whip
genghis;Genghis Khan;W;5/2/13;f:B:a2,k:p1;mounted-knight
nemoh;Captain Nemo of the Nautilus;F;3/3/13;f:M:d1;submarine
frankh;Doctor Frankenstein, Unlicensed;F;2/2/13;f:S:d1,f:G:p2;erlenmeyer
cowboy;The Gunslinger;F;5/1/12;f:T:a3;revolver
finalg;The Final Girl;F;3/3/14;f:T:p1,k:h3;chainsaw
kungfu;The Kung Fu Master;F;5/2/12;f:I:a3;black-belt
marine;The Space Marine;F;4/3/13;f:M:a2;space-suit
gamer;Player Two;F;3/2/13;j1,f:T:p1;retro-controller
hboud;Boudica;W;5/2/13;f:R:p1,f:F:a2;chariot
hcrus;The Castaway;W;3/2/13;f:P:p2,f:B:h1;desert-camp
hbarb;The Barbarian;W;6/1/13;k:p2;barbarian
hmowg;The Jungle Boy;W;4/2/13;f:B:p1,f:P:p1;wolf-head
hplumb;The Plumber;F;3/2/12;j1,f:P:p1;pipes
hbount;The Star Bounty Hunter;F;4/3/12;k:p2,f:S:p1;space-suit
hvigil;The Caped Vigilante;F;4/3/12;f:I:p1,f:T:a2;cape
hthief;The Master Thief;F;4/2/13;k:t1,f:T:p2;top-hat
hachil;Achilles;L;6/3/10;k:a2;spartan-helmet
hmul;Hua Mulan;L;4/3/13;f:R:p1,f:T:a2;sword-spin
hleon;King Leonidas;L;5/3/12;f:R:a3;spartan
hbeow;Beowulf the Geat;L;5/2/13;b4,f:E:p1;viking-helmet`;
for (const line of HPACK.split('\n')) {
  const [id, n, t, st, fx, i] = line.split(';'),
    [a, d, l] = st.split('/'),
    { likes, ...z } = compile(fx, 'hero');
  H[id] = { n, t, a: +a, d: +d, l: +l, i, ...z };
  if (likes.length) LIKES[id] = likes;
}
Object.assign(H.fungusc, { x: 'Villains you recruit go straight into your hand.' });
Object.assign(H.gary, { x: '+3 attack and +3 defense while you wear no gear at all.' });
Object.assign(H.redwood, { x: 'Gains +1 attack every turn she stays alive, up to +8.' });
Object.assign(H.axolotl, { x: 'The first time it would fall, it grows back to 5 life instead.' });
Object.assign(H.linda, { x: 'Start each turn with +1 power for each enemy on the table, up to 4.', start: (a) => a.pow(Math.min(4, a.g.foes())) });
Object.assign(H.nurse9, { x: 'Whenever you heal, gain that much power too. Heal 1 at the start of your turn.' });
Object.assign(H.jhenry, { x: H.jhenry.x + ' +2 attack against Machines.', vs: (a, m) => (D[m.id].tags.includes('Machine') ? 2 : 0) });
Object.assign(H.duchess, { x: H.duchess.x + ' You can wear three weapons and three pieces of armor.' });
Object.assign(H.perseph, {
  x: 'Plants give +2 power on odd rounds. Spirits do on even rounds.',
  w: (a, c) => {
    if (a.has(c, a.g.round % 2 ? 'Plant' : 'Spirit')) a.pow(2);
  },
});
LIKES.perseph = ['Plant', 'Spirit'];
Object.assign(H.icarus, {
  x: 'Start each turn with +3 attack. It costs you 2 life.',
  start: (a) => {
    a.str(3);
    a.hurt(2);
  },
});
// name | needs | effects | riddle
const XPACK = `Royal Jelly|#queenbee,#hive#bees|p4|A palace made of wax.
Bird Brains|#owl,#library#ball|d2|Somebody wise needs something to read.
Nut Job|Plant,Trickster,Trickster|t1,p1|The garden is being robbed.
Fried Calamari|#octo,#skillet#chef#cooker|p4,h2|Eight arms, one pan.
Snake Oil|#quack,#potion|t2|Do not ask what is in the bottle.
Chain Reaction|Fire,Fire,Fire|a4|One is a candle. Three is a problem.
Perfect Storm|Storm,Storm,Storm|a3,d1|The sky has had enough.
Brainstorm|Mind,Mind,Mind|d2|Three heads in one room.
Potluck|Feast,Feast,Feast|p2,h3|Everybody brought something.
Overgrowth|Plant,Plant,Plant|p3,h1|Nobody has mowed in years.
Coronation|Royal,Royal,Royal|v3|Too many crowns for one head.
First Flight|#wright,Storm#balloon|d1,Z|Twelve seconds that changed the sky.
Bifocals|#ben,#bolt#battery#bulb|p4|He really did stand in the rain.
Debugging|#hopper,Machine,Beast|p2,d1|There was an actual moth in it.
Dinner Theater|#chef,Royal|p2,h2|A meal fit for you know who.
Midnight Snack|#diner,Spirit|p3|Even ghosts get hungry.
All In|#casino,#clover#forger|v2|Luck had very little to do with it.
Full Steam|#rail#factory,#steam#train|p4|Everything is on schedule and on fire.
Down the Rabbit Hole|#alice,#tea|d2,p1|Curiouser and curiouser.
Cat's Cradle|#chesh,#cat#puss|d2|Two of them, and one is only a smile.
No Strings|#pin,#blueprint#tools|p3|He would like to be real.
Run Run Run|#ginger,#fox|p3|You cannot catch him. Something else can.
Big Hair|#samson,#rapun|a6|Neither of them owns scissors.
Fish Story|#whale,Feast|p2,h2|You should have seen the size of it.
Miracle Catch|#loaves,#salmon#swordfish|p4,h2|Five of one, two of the other.
Happily Ever After|#god,#uni#cleo|h5,v1|It ends the way they always do.
Riddle Me This|#sphinx,#riddle|d2,p1|Four legs, then two, then three.
Ghost in the Machine|#type,Spirit,Machine|p3|It is typing on its own again.
Quest Complete|#grail,#rtable|v2,h3|They finally found it.
House of Cards|#qhearts,#alice|a5|Off with somebody's head.
Moonlit Hunt|#bow,#moon|a5|Something silver flies in the dark.
Toxic Relationship|#potion,#stepmom|a5|A drink from family.
Beekeeper's Revenge|#bees#queenbee,=villain|a4|You poked it. They noticed.
Sugar Rush|#candy,#coffee|d2|The cottage has espresso now.
Man-Made Weather|#blackout#plant,#tornado#rain|a4|Whoever pulled that switch is in trouble.
Unnatural History|#rex,Machine|a5|Your engineers did not stop to think.
Extinction Event|#volcano#quake,Beast,Beast|a5|Run, small ones.
Second Coming|#resur,#phoenix|p4|Some things do not stay down.
Loose Threads|#spider#anansi,Mind|K1|The web was a plan all along.
Trash-Panda Heist|#trench,#robin#forger#jackdaw|t2,p1|A tall stranger in a long coat meets a professional.
Damned If It's Up to Code|#beaver,#ruler#tools|m4|Who measures a dam?
Critical Moss|#mosstape#moss,Mind,Plant|d2|Somebody is studying the carpet.
Birdseed Futures|#squir2#squirrel,#owl#finch#owlp|d1,p2|You can trade next autumn's acorns before they fall.
Suspiciously Good Stick|#exstick,#dachs#cat|a5|A dog gets to pick the next one.
A Hard Rain of Soft Fruit|#gourd#pumpkin,Storm|p3|A squash is caught in bad weather.
Hot-Spring Peace Treaty|#capy#snowmon,#spring#warmrock|B1,h3|Everyone is calmer in warm water.
Electric Sushi|#swordfish#puffer#pistol,Storm|a4|A chilled fish, and a shock.
Bee-Armor Brunch|#beesuit#hive,#honey|p2,h3|Wear the hive, pour the gold.
Spicy Compost|#pepper,#compost#truffle|a6|Something hot landed on something old.
Counter-Punch|#puffer#pistol,#porc#fireants|a4|Poke the spiky one and see.
Flannel Clearcut|#paul,#oak#pinecone#oakp|a6|A very large man walks into some trees.
Petty Cash Goose|#expense,#greceipt#goldgoose|v2|What lays a receipt for an expense you already padded?
Butter Delivery|#breadst,#skillet#cooker#toaster|p3|It arrives by air and needs something hot.
Curbside Coronation|#cone,Royal|p2,m2|A very small kingdom, right in the road.
Violently Correct Change|#edna,#vending#token#giftc|d2|She can hear a nickel miss.
Due Process|#hoa#fridge#paper,Royal,Mind|v2|Your hearing has been scheduled.
3 AM Overdrive|#barista3,#coffee#espresso|Z,d1|Two sleepless brewers, one very long night.
Quiet Zone|#headph,#bella#earworm#dgong|B1,d1|You did not hear a thing.
The Lunch Rush|#cafet#mall#diner,#lunchb#ferment#dumpl|p4|Everybody arrives at once with their own box.
Crumbs on the Switchboard|#mycel,Feast|d1,p1|An underground supper club has a phone line.
Duct-Tape Upgrade|#tape,#cardb|B1,p3|Wrap humble boxes in silver.
Return to Sender|#postm#mail,#replya#paper#tele|p4|Nobody asked for that message.
Porridge Futures|#porr,#thermo|p3,d1|Who can settle a breakfast dispute to the degree?
The Whole Wolf Breakfast|#wspoon,#wolf#wglass#wolfpack|a3,p2|What big cutlery you have.
Prophecy Gets a Correction|#ochick#omen#oracle,#proph#ball|d2|Two forecasts and one very opinionated hen.
All Rise for Brunch|#mking,Feast,Beast|p3|The court sits down to eat.
Midnight Pumpkin Pie|#coach,#god#goduncle#pumpkin|p3,v1|Someone's ride expires at twelve.
A Thousand and One Nights|#scheh,#lamp#genie#carpet|d2,p1|She has one more story. She always does.
Cynic's Royal Roast|#diog,Royal,Royal|t2|He asked the king to move out of his sunlight.
Tall-Tale Jackpot|#munch,Trickster,Trickster|v2|None of this happened, and they paid him anyway.
Technically an Exorcism|#censer#abbey,Spirit,Machine|p3|Somebody blessed the dishwasher.
Underdog Crusade|#valk,#miracle#resur|p4|The fallen get up, in sweatpants.
Nine Lives, One Coat|#ninth,#cat#puss#chesh|d1,p2|Please keep your ticket.
Careful What You Wish For|#paw,#genie#lamp#wishb|a5|One finger left, and you point it at a bottle.
Frozen Feet|#bedsock#harebt,Storm|d1,h1|Warm slippers on a terrible morning.
Now Serving|#gator,#window9|Z,B1|He has a form. He has teeth. He is next.
Quorum|#amcrows,#facecrow|a7|It was only ever an attempt until she showed up.
Banana Bread|#banana,#nbaker#cooker|h5,d2|Too late for breakfast, just in time for the oven.
A Nation Conquered|#catisl#cat,#laserp|a5,t1|A proud people, brought down by a small red dot.
Not Coming Off|#turtlew,#cardig#tardi|a3,p2|One has a grip. The other has sleeves. You have a problem.
She Tried to Tell You|#cowr,#jackcow|d2,a3|She knew about the weather. He knew about beans.
Hard Feelings|#oak#oldforest#dryad,#toothp|a6|She recognized her cousin.
Easygoing|#autoc,#capy|h3,p3|He was a Beast, then he was a Feast, and he was fine with both.
Trees Have Lawyers Now|#leafb,#dryad|p4|She has a court date, and you have a gas engine.
Class Dismissed|#intern#manual,#criedw|t2|Nobody believes the boy.
Fire Code Violation|#extcords,#cables|a6|None of them fit, so you used all of them.
Yard of the Month|#hoa,#lawn|v3|Three inches, no taller. They brought a ruler.
Cause and Effect|#smokem,#smoked2#smoked|t2|One makes it. The other will not shut up about it.
Twenty Mattresses|#forkp,#princess|p4,d1|One of them can't sleep. The other had to stack it.
Fine, I'll Do It|#drumgrease,#redhen|p6|She asked the duck, the cat and the pig.
Father and Son|#clint,#breadst#manna|p4,h2|One is getting bigger. The other is only getting harder.
Fetch|#cerb,#exstick|m5|One stick. Three heads. No agreement.
Nothing Fits|#goldil,#gown1140#slipperw#galosh|d2|She tries everything. None of it is hers.
Lunch and Giants|#sancho,#tidepool#eyestorm#windbag|a5|One of them packed a second sandwich for this.
Behind the Dryer|#othersock,#boggart#laundry|d2,p1|Somebody small has been doing exactly half your laundry.
Bones Have Opinions|#mpawv#paw,#wishb|p6,o2|Two ways to make a wish, and neither animal agreed to it.
Secret Ingredient|#ssoup,#warmrk|p5,h2|This time it's about the stone.
To Be Continued|#scheh,#libbook|d2,p2|She isn't finished, so it isn't due.
Nobody Look|#medusa#gyog,#persh|a7|Everybody in the room is facing the wrong way on purpose.
Nobody Reads It|#terms,#fineprint|v2,a3|Page nine, paragraph four, and nobody ever got there.
Long-Term Parking|#kingcar,#pmvamp|p5,v1|Five hundred years, and nobody moved him or paid.
Showstopper|#backupd,#oneband|a4,v1|They had the number down. Then he brought cymbals.
Awkward Silence|#tailors,#emperor#undies|v2,d1|Somebody is going to have to say something.
It's Back|#monday,#coffee#thrownclock|Z,p2|It rolls around every week, and you are never ready.
Wrath of Zeus's Rivals|#thorg,#hammer#vajra#shango|a7|He would like his weapon back, or someone else's.
Weighing of the Heart|#anubisa,#thoth|d2,p2|One holds the scale. One holds the pen.
Birth of a Monster|#frankd,#fmonst|p5,d1|Father and son have some things to discuss.
Children of the Night|#drac,#wolfpack#wolfm|a6|What music they make.
Stake and Eggs|#vanh,#drac#nosf#vamp|a7,v1|He knocked. Nobody invited him.
Five Smooth Stones|#david,#goliath#sling|v3|The smaller one had better aim.
All for One|#musket,Royal,Royal|Z,p2|And you know the rest.
Journey to the West|#ruyi,#carpet#buddha#hanuman2|d2,p2|A monkey, a monk and a very long walk.
Best Friends Forever|#gilga,#enkidu|p4,a3|A king and the wild man sent to stop him.
Twenty Thousand Leagues|#nemo,#kraken#sub|p4|Deeper than anyone has any business going.
I'll Be Back Up|#aiow,Machine,Fire|a7|It keeps coming, and it is on fire now.
Late Fees|#timet,#timedl#watch|d3|You already did this tomorrow.
Mentor's Last Lesson|#oldment,#chosen|p5,d1|He taught him everything except what happens next.
Sequel Hook|#masked,#resur#extral|a5,d1|The body is gone when they look back.
Insert Coin|#coins1,#arcade|p3,d1|Two quarters and one more try.
Up Up Down Down|#cheat,#arcade#savep|d2,p2|Your thumbs remember.
No Heroes Here|#heistc,#detect|t2|He has been one step behind them all night.
Wind and Wings|#garuda,#quetz#simurgh#thunder|p5|The sky is getting crowded with gods.
Twilight of the Gods|#odin,#fenrir#lokis#wolf|a8|He knew exactly which mouth was waiting.
Burning Bush|#moses,#bush|d2,p3|Take off your shoes.
World Tree|#yggd,Beast,Spirit|p4|Something is always chewing on the roots.
Rest in Several Pieces|#rbarrel,Fire|a4|Why is it always red?
Enlightenment|#bodhi,#buddha|d2,h3|Sit down. Stay a while.
Double Feature|#nosf,#clowng#masked#hydeg|a6|Two scary movies back to back.
Kaiju Fight|#kaiju,#rex#mechp|a8|Insurance does not cover downtown.
Full Party|#trainerb,=villain,=villain|p4,d1|Two of them used to hate you.
Lord of All|#beastm,=villain,Beast|a5,p2|They kneel. Even that one.
Level Cleared|#minibs,#dlc#savep|p4,v1|There is a door behind him, and it glows.
Flawless|#combob,#boss2#lastun|a6|Down, forward, and something with your thumbs.
Licensed to Annoy|#interpol,#gadget|t2,a2|He asked for it shaken, and it went off.
Fall Not Far|#newton,#apple|d2|This is the one that started it.
Test Passed|#turing,#robotb#aiow|d2,p2|Two behind a curtain. Which one is real?
Do Not Touch|#bigred,#jester#sidek|a5|You had one job, and it was labeled.
Cool People Don't Look|#montage2,#rbarrel#dynamite#leatherj|a5,v1|There is something enormous behind them.
Get the Band Back Together|#airguit,#robin#valk#juke|p4,d1|One last show, for a good cause.
Thar She Blows|#whitewh,#nemo#whale|a6|Somebody has been looking for this for years.
You Read It Out Loud|#necron,#exorc#skel#ghost|p4,o1|There was a warning on the cover.
Mop and Bucket|#sorcapp,#broom|d2|The chores are doing themselves. Too many chores.
Clay Soldiers|#golemk,#golem#mummym|p5|Nobody told them the emperor died.
End Times|#seal7,#horseman#plague4|a7|Six were bad enough.
Good Dog|#manticl,#resur#extral|h4,p3|He knew you would come back.
Road Trip|#getaway,#heistc#jesse|Z,p2|Engine running. Bags heavy.
Trinket of the Deep|#cthul,#trident#mermaid|p5|It has been asleep. It was having a nice time.
Heaven's Court|#celest,#ruyi#jade|v2,d1|He was only supposed to look after the horses.
Lights and Offerings|#diwali,#incense#prayb|p4|Every window on the street has one.
Second Breakfast|#bigfootb,#yeti#honey|p3,d1|The camera shakes. Something is in the cooler.
Heart of the Forest|#treant,#paul#wildfire|a6|It walks now. It has questions for you.
The Law of the Jungle|#qmowgli,#qbagh#qbaloo|p3,d1|A boy, and the two who raised him.
Snake Versus Mongoose|#qrikki,#qkaa#qsnakes|a6|Small, fast, and not afraid of fangs.
Not in Kansas|#qdorothy,#qtoto#tornado|d2|The farmhouse landed somewhere colorful.
Follow the Road|#qbrick,#qscare#qlion#tinw#qdorothy|p4|Brains, heart, courage, and a long walk.
Elementary|#qwatson,#qirreg|d2|Somebody is about to explain everything.
The Final Problem|#qmori,#qwatson|a6|Two men went to the waterfall.
Around the World|#qfogg,#qpassep|p5|He bet it all on eighty days.
Whitewash|#qtoms,#qhuck|p3,h2|Somebody else ended up painting the fence.
One Loaf of Bread|#qvaljean,#qjavert|h3,p4|He never stopped chasing him over it.
The Green Light|#qgatsby,Feast,Feast|p5|He threw all those parties for one guest.
Revenge Served Cold|#qmonte,#qironm|a5,t1|Two prisoners, one long memory.
A Long Nap|#qbeauty2,#spindle|S2,p3|She only pricked her finger.
Mirror, Mirror|#qmirror,#stepmom#qsnoww|d1,p3|She asked, and did not like the answer.
Seven Miners|#qdwarfs7,#qsnoww|p5|Off to work, all seven of them.
Something Wicked|#qweird,#qmacb|p3,a3|Double the toil, double the trouble.
Alas, Poor Yorick|#qhamlet,Spirit,Spirit|p4,d1|A prince talks to the dead.
Star-Crossed|#qromeo,#qgoblet#potion|v2|Two families, one very bad drink.
Midsummer Night|#qpuck,#qtitania|p3,d1|Somebody in the woods woke up with donkey ears.
Second Star to the Right|#qpan,#qneverl#hook|Z,p2|Straight on until morning.
Forty Thieves|#qalib,#qsesame|t2,p2|Two words, and the rock moves.
The Pages Are Burning|#qdante,#qinferno|a6|Abandon hope, and keep walking.
Sold|#qfaust,#qmephi|d2,p2|He signed it in red.
Monster's Mother|#qbeow,#qgmoth#grendel|a7|The arm was hers to avenge.
This Is Where We Hold|#qleon,=armor,=armor|a6|Three hundred was plenty.
Song for the Underworld|#qorph,#hades#hadesg|h3,d1|Do not look back.
Nobody Did It|#qcirce,#cyclops|p4|The sailors are pigs, and the giant is blind.
Two Pills|#qbluep,#gravel|d2|One keeps you asleep. One does not.
Mind Over Metal|#qspoon,#qdodge|a5|Do not try to bend it.
Eighty-Eight|#qtimecar,Storm|Z,p2|It needs lightning and a running start.
Sticky Situation|#qtrap,#qmarsh|p5|Something very sweet is stepping on a church.
Just a Box|#qboxarm,#qalert|t1,d1|It must have been nothing. Just a box.
Two From the Future|#qliquid,#aiow|a7|Two of them came back, and only one is on your side.
A Certain Point of View|#qblackf,#qfarmboy|d1,p3|That is not what he was told about his dad.
One in a Million Shot|#qexhaust,#qmoonst|a8|Somebody left one small hole in a very big thing.
Eaten in Order|#qpellet,Spirit,Spirit|p5|For a few seconds, they run from you.
Clear Four Lines|#qlongp,Machine,Machine|p4,d1|You left a gap and waited.
Charge Beam|#qbounty,#cannon|a6|She only needs one good shot.
The Brothers|#qotherp,#wrench#warpp|p4|Everyone remembers the one in red.
It's Dangerous Out There|#qoldsw,#qtriang#qfairyb|a4,h2|An old man in a cave gave you something.
Shipping Costs|#qbananas,#monkeyb|p4|You really should not have touched his stash.
With Great Gadgets|#tools,#batcave#qbutl|p3,d1|Every good cave needs somebody to dust it.
Up, Up|#qbooth,#qglasses#tophat|d2|Nobody ever looks past the glasses.
Kneel Before the Glove|#qgemglove,#qmagneto#qdictator#gravg|a7|Six stones and a very big ego.
Fellowship|#qring,#qgardener#qgreywiz|h3,p3|It is a long way to that volcano.
My Name Is|#qavenger,Royal,Royal|a6|He has been practicing one sentence for years.`;
for (const line of XPACK.split('\n')) {
  const [n, need, fx, h] = line.split('|'),
    z = compile(fx.replace(',K1', '').replace('K1', 'd1,p2'), 'deed');
  const tidy = z.x
    .replace(/ \([^)]*\)/g, '')
    .replace(/\. /g, ', ')
    .replace(/\.$/, '')
    .toLowerCase();
  X.push({ id: n.toLowerCase().replace(/[^a-z]/g, ''), n, need: need.split(',').map((s) => s.replace(/(?!^)#/g, '|#')), r: Up(tidy), h, f: z.f });
}

const SETS = {
  Beast: [
    'stampede',
    '+3 attack',
    (a) => a.str(3),
    'One more attack, +3 attack',
    (a) => {
      a.p.T.xatk++;
      a.str(3);
    },
  ],
  Plant: [
    'overgrowth',
    '+2 power, heal 2',
    (a) => {
      a.pow(2);
      a.heal(2);
    },
    '+4 power, gain a shield',
    (a) => {
      a.pow(4);
      a.p.shield = Math.min(RULE.shieldMax, (a.p.shield || 0) + 1);
    },
  ],
  Storm: [
    'perfectstorm',
    'Draw a card, +2 attack',
    (a) => {
      a.draw(1);
      a.str(2);
    },
    'Draw 2, +4 attack',
    (a) => {
      a.draw(2);
      a.str(4);
    },
  ],
  Fire: ['chainreaction', '+4 attack', (a) => a.str(4), '+8 attack', (a) => a.str(8)],
  Machine: ['factory', '+3 power', (a) => a.pow(3), '+6 power', (a) => a.pow(6)],
  Mind: [
    'brainstorm',
    'Draw 2',
    (a) => a.draw(2),
    'Draw 2, +3 power',
    (a) => {
      a.draw(2);
      a.pow(3);
    },
  ],
  Royal: ['coronation', 'Score 2 points', (a) => a.pts(2), 'Score 3 points', (a) => a.pts(3)],
  Trickster: [
    'heist',
    'Steal 1 point, +1 power',
    (a) => {
      a.steal(1);
      a.pow(1);
    },
    'Steal 1 point, +4 power',
    (a) => {
      a.steal(1);
      a.pow(4);
    },
  ],
  Spirit: [
    'seance',
    'Take a card back from your discard, +1 power',
    (a) => {
      a.pow(1);
      a.fetch();
    },
    'Heal 4, +4 power',
    (a) => {
      a.heal(4);
      a.pow(4);
    },
  ],
  Feast: [
    'potluck',
    '+2 power, heal 2',
    (a) => {
      a.pow(2);
      a.heal(2);
    },
    'Draw 2, +2 power, heal 4',
    (a) => {
      a.draw(2);
      a.pow(2);
      a.heal(4);
    },
  ],
};
for (const t in SETS) {
  const [id, r1, f1, r2, f2] = SETS[t],
    x = X.find((x) => x.id == id);
  Object.assign(x, { set: 3, tag: t, need: [t, t, t], r: r1, f: f1 });
  X.push({ id: id + '5', n: 'Grand ' + x.n.replace(/^The /, ''), set: 5, tag: t, need: [t, t, t, t, t], r: r2, h: x.h, f: f2 });
}
Object.assign(
  X.find((x) => x.id == 'mash'),
  { set: 3, tag: 'villain' },
);
// two-tag recipes used to go off almost every turn, so now they take two of each
for (const [id, need, r, f] of [
  [
    'kite',
    ['Storm', 'Storm', 'Mind', 'Mind'],
    'Draw 2, +2 power',
    (a) => {
      a.draw(2);
      a.pow(2);
    },
  ],
  [
    'alive',
    ['Storm', 'Storm', 'Machine', 'Machine', 'Spirit'],
    '+5 power, draw a card',
    (a) => {
      a.pow(5);
      a.draw(1);
    },
  ],
  [
    'cookout',
    ['Fire', 'Fire', 'Feast', 'Feast'],
    '+4 power, heal 2',
    (a) => {
      a.pow(4);
      a.heal(2);
    },
  ],
  [
    'nutjob',
    ['Plant', 'Plant', 'Trickster', 'Trickster'],
    'Steal 1 point from the leader, +3 power',
    (a) => {
      a.steal(1);
      a.pow(3);
    },
  ],
  [
    'banquet',
    ['Feast', 'Feast', 'Royal', 'Royal'],
    'Draw 2, heal 3',
    (a) => {
      a.draw(2);
      a.heal(3);
    },
  ],
])
  Object.assign(
    X.find((x) => x.id == id),
    { need, r, f },
  );
for (let i = X.length - 1; i >= 0; i--) if (!X[i].set) X.splice(i, 1);
for (const x of X) {
  x.named = x.need.some((n) => n.includes('#'));
  x.pair = x.need.filter((n) => n.includes('#')).length > 1;
}

// name, what it does. TAG is filled in when it happens
const EV = {
  sale: ['Flash Sale at the Bazaar', 'Every card costs 1 less this round.'],
  dryer: ['Fountain of Fortune', 'Everyone starts their turn with +2 power.'],
  picnic: ['Feast of Fire', 'Every Fire or Feast you play gives +1 power this round.'],
  cross: ['The Great Crossover', 'Every card counts as all three types this round.'],
  meet: ['Unskippable Cutscene', 'Nobody can attack this round. Everyone draws 2 extra cards.'],
  clock13: ['The Clock Strikes Thirteen', 'Everyone gets one extra attack this round.'],
  anvil: ['Falling Anvils', 'Each piece of armor you wear gives +2 attack this round.'],
  rush: ['Leprechaun Rush', 'The first capture this round is worth 3 more points.'],
  seeds: ['The Last Shall Be First', 'Last place takes the most expensive card on the table for free.'],
  queue: ['Turn the Tables', 'Last place goes first this round.'],
  rain: ['Back From the Grave', 'Everyone takes the best card out of their discard pile.'],
  nap: ['The Pause Button', 'No enemy strikes at the start of next round.'],
  soup: ['Manna From Heaven', 'Every hero heals 4.'],
  audit: ['Robin Hood Rides', 'First place pays last place 3 points.'],
  trend: ['The Prophecy', 'Every TAG you play gives +1 power this round.'],
  puff: ['Purification Ritual', 'Everyone loses a Knot for good.'],
  sweep: ['The Great Flood', 'Every card for sale is swept away and replaced.'],
  bill: ["The Giant's Toll", 'Anyone wearing four pieces of gear drops a card.'],
  chair: ['Underdog Montage', 'Last place draws 2 extra cards.'],
  squir: ['Body Swap', 'Everyone passes a random card from their hand to the next player.'],
  blow: ['Critical Hit', 'Every enemy loses 3 health.'],
  wanted: ['Wanted Posters', 'Every villain is worth 2 more points.'],
  tide: ['King Tide', "Everyone's places wash into their discard piles."],
  crabs: ['Trading Places', 'Everyone passes a weapon to the next player.'],
  shields: ['Divine Protection', 'Everyone gets a shield.'],
  donuts: ['Feast of the Gods', "Every hero heals 5, except the leader's."],
  casual: ['Dropped Loot', 'Everyone takes off a piece of armor and draws 2 cards.'],
  surge: ['Power Surge', "Every weapon's attack is doubled this round."],
  drill: ['New Game Plus', 'Everyone drops their hand and draws five new cards.'],
  frogs: ['Plague of Frogs', 'Everyone gets two Frogs, 1 power Beasts, in their discard pile.'],
  gods: ['The Gods Are Bored', 'One random player gets 5 power and takes 3 damage.'],
  swans: ['The Swan Curse', 'Every card also counts as a Beast and a Royal this round.'],
  pool: ['The Christmas Truce', 'Nobody attacks this round. Everyone scores 1.'],
};
// joke cards that sit out for now. Nothing is deleted: take an id off this list to deal it again
const BENCH = new Set(
  'squir2 mosstape antmin gourd finch jackdaw faint quartet beetle gooseegg pinecone owlp exstick tumbl autumn drift warmrock sheds hightide burr hailst blowp oyster fogpet cicshell quilt honk fog antsch slothv rooster seagull edna vestk smoked postm turns marta bench ferment matchc socketa manual crossg barista3 dumpl wman grandpa redtape gloves12 ccsand eggt igrease slip token noodles coupon donut giftc laundry lostp cafet tearoom toolib mall drill2 sale meeting payday pincers breadst cbaton ruler rivet siphon cone confdr grater leafb expense steelt coland cardb tinfoil coatc replya queuev hoa scold fridge cartv coalr printer greceipt shortst ratcust seamst bookk chairs bellows goduncle omen porr mbutton stones ninth crumb balcony cobb mking bless wspoon pinks pielid undies gelbow galosh bedsock apron7 potho cardt oracle earworm ogress candinq otter cshrimp dbeetle carpants roofgoat bombb gossip moneysun tinytor hogs penguins cowr molerat bower amberg hailhail durian clint skips mapsm pinegren jellyn bezoar raincheck banana worm lawn pengcom catisl ivyb sqbag lobster tardi batcoat cabbage sunburn vboa dwig drought cuckoo peacockp eleop locksm nbaker unionr zoodent demogran guyguy oneband unstep couponx backupd vintage volff sweep2 apptherapy remote cables othersock cookiel junkm caralarm bunsen libbook casserole glovebox bigcheck smokem thrownclock drumgrease window9 waxm pawnshop gymjan copyshop notew tshirt terms gscis bagpipe laserp megaph cardig hivis leada trophsuit briefc faraday umbhat monday autoc manager groupp rushh crowdbf fishguy smoked2 sancho ddriver storkw lostkeys princess jackcow publicist shoewoman olive relicd pcarr evileye saltsh ferryc valh1 labgift kingcar brewery returnarrow slipperw flammal clothair gown1140 snackrobe wizbeard hairsh mpawv boggart tele paper intern'.split(
    ' ',
  ),
);
for (const t of 'WFL') NK[t] = NK[t].filter((i) => !BENCH.has(i));
for (const h of 'pelican auntie pugil agnes notary granpin dot donkey ratbill fungusc gary redwood axolotl linda nurse9 duchess redgran balaam lunch'.split(
  ' ',
))
  delete H[h];
{
  const live = (q) =>
    q[0] != '#' ||
    !NK.W.concat(NK.F, NK.L).length ||
    NK.W.includes(q.slice(1)) ||
    NK.F.includes(q.slice(1)) ||
    NK.L.includes(q.slice(1)) ||
    (D[q.slice(1)] && (D[q.slice(1)].tr || D[q.slice(1)].k == 'boss'));
  for (let i = X.length - 1; i >= 0; i--) {
    if (X[i].need.some((n) => !n.split('|').some(live))) {
      X.splice(i, 1);
      continue;
    }
    X[i].need = X[i].need.map((n) => n.split('|').filter(live).join('|'));
  }
}
for (const [i, c] of Object.entries({
  plate: 3,
  claws: 4,
  cater: 1,
  wrench: 1,
  halo: 3,
  cannon: 5,
  hum: 2,
  coffee: 4,
  wildfire: 4,
  press: 5,
  steam: 5,
  ada: 7,
  robin: 6,
  goldgoose: 7,
  qgemglove: 7,
  qmooncan: 8,
  qgoldgun: 7,
  qchaing: 8,
  qironsuit: 7,
  qbounty: 8,
  qfastship: 7,
  qyellow: 2,
  qfarmboy: 4,
  qtotem: 6,
  qsnakew: 6,
  qbagh: 5,
  qcirce: 5,
  qblessg: 6,
  qjumps: 4,
  qhugesw: 7,
  qlion: 6,
  qleon: 7,
  qorph: 5,
  qlupin: 9,
}))
  if (D[i]) D[i].c = c;
for (const [i, c] of Object.entries({
  echon: 5,
  arethu: 2,
  lyreb: 6,
  jellyold: 5,
  cocoocto: 3,
  shellq: 4,
  crowx: 6,
  honeyg: 2,
  goosetree: 3,
  spidcape: 4,
  catatum: 2,
  jackal: 2,
  nosummer: 4,
  corerope: 2,
  jacqloom: 2,
  dialup: 2,
  necrop: 5,
  ghost43: 3,
  haycart: 2,
  landthf: 4,
  lemm: 5,
  helpclip: 2,
  laika: 8,
  tama: 2,
  flym: 7,
  sealand: 5,
  penel: 6,
  neith: 3,
  vasdoll: 6,
  holle: 2,
  redshoes: 5,
  pea20: 2,
  twelved: 3,
  flound: 3,
  gleip: 3,
  vetala: 7,
  hoichi: 4,
  kasa: 5,
  emptyf: 3,
  rosetta: 7,
}))
  if (D[i]) D[i].c = c;
for (const [i, c] of Object.entries({
  meat76: 5,
  spagh: 4,
  vlamb: 4,
  hyperi: 2,
  kaldi: 3,
  fatbear: 3,
  beeball: 3,
  moonhoax: 2,
  antsjar: 2,
  pecos: 4,
  tepeyo: 5,
  cigsnail: 4,
  oldtree: 4,
  mendel: 5,
  numst: 3,
  spintop: 3,
  dress15: 3,
  potbat: 4,
  owltoy: 4,
  acoukit: 4,
  tycmoose: 5,
  elclock: 6,
  fridgez: 6,
  theremin: 2,
  y2kpan: 3,
  catbox: 2,
  norton: 2,
  finedog: 2,
  ghosthire: 7,
  kantele: 7,
  momot: 2,
  birbal: 4,
  chelm: 3,
  stingyj: 2,
  gef: 2,
  parment: 2,
  kingcake: 3,
  marilw: 4,
  voyn: 5,
  tarrare: 7,
  till: 6,
}))
  if (D[i]) D[i].c = c;
for (const [i, c] of Object.entries({
  tardig: 2,
  boilr: 3,
  togo: 5,
  cheese: 1,
  pando: 3,
  playpos: 2,
  boxhooks: 3,
  gum3: 1,
  radwater: 1,
  rockfeet: 3,
  rockpet: 1,
  redshirt: 3,
  zolt: 5,
  ans42: 8,
  rainroof: 4,
  rug91: 6,
  boaty: 3,
  area19: 3,
  bluebox: 7,
  skydoor: 2,
  atticgame: 4,
  mona11: 6,
  cottin: 2,
  pigmiss: 5,
  solit: 5,
  sisyp: 4,
  phaet: 3,
  tamlin: 2,
  naglf: 4,
  bucket: 4,
  maupin: 8,
  yasuke: 5,
  bayeux: 3,
  shahma: 6,
  xolotl: 6,
  rocegg: 3,
  urashb: 4,
}))
  if (D[i]) D[i].c = c;
const tier = (c) => (c >= 7 ? 'Legendary' : c >= 5 ? 'Rare' : c >= 3 ? 'Uncommon' : 'Common');
// cards that came later than a save: a game saved before them is dealt without them, or its moves would not fit its cards
const SINCE = {};
for (const i of 'tardig boilr togo cheese pando playpos lochfoto dropbear champaw boxhooks gum3 radwater rockfeet rockpet redshirt zolt ans42 rainroof rug91 boaty area19 bluebox skydoor atticgame petplague signal87 whiteye springh mona11 cottin pigmiss solit sisyp phaet tamlin naglf bucket maupin yasuke bayeux shahma xolotl rocegg urashb shuck tarasq jiang nuckel'.split(' ')) SINCE[i] = 36;
for (const i of 'meat76 spagh vlamb hyperi kaldi fatbear beeball moonhoax antsjar pecos tepeyo cigsnail oldtree mendel numst spintop dress15 potbat owltoy acoukit tycmoose elclock fridgez theremin y2kpan catbox norton finedog ghosthire kantele momot birbal chelm stingyj gef parment kingcake marilw voyn tarrare till'.split(' ')) SINCE[i] = 35;
for (const i of 'echon arethu lyreb jellyold cocoocto shellq crowx honeyg goosetree spidcape catatum jackal nosummer corerope jacqloom dialup necrop ghost43 haycart landthf lemm helpclip laika tama flym sealand penel neith vasdoll holle redshoes pea20 twelved flound gleip vetala hoichi kasa emptyf rosetta'.split(' ')) SINCE[i] = 34;
for (const [v, ids] of [
  [
    24,
    'bombard markhor saharae bholes kilnf defib rockham hungry stonehen haramaki spoonl egghunt regrow riptide yawnh outgrow penicil flaregun smashat gtruck strawg pooplog comtrag moaiq',
  ],
  [25, 'redwd avalan icebrg skyfox bigdam oldbulb beacon wreckb griffin damocl nazca ferrym'],
  [26, 'emuwar missrok leaftail koschei goldrec hollowt zepdock laughd dance15 houyi sampo oathsw'],
  [27, 'persim arrowst treehrt cabcart lungbus ptunnel musa24 hornbrg mauisun squash elevend zarqa'],
  [29, 'chick14 hiss turtsw tung08 hammer19 feb2 waited83 kaveh yellowr angelmv badcop thordr'],
  [30, 'bakunaw molass door97 sled41 quake138 gamegrv horsearm sundiat benkei kettle84 window18 numone'],
  [31, 'notship polewine mistle bloop97 lastdome digdown tulip37 greysnk redbeer sleeve1 anzubath monk62'],
  [32, 'gearbug firehwk slimemp townbal tails02 pet97 street1 contin9 strawbt sipmorn brazenh stonebt'],
  [33, 'bowl4k kuafu crocs7 pigcam lilylion badgkett fwd10 romestm gates7 digman96 croat90 pitchdk'],
])
  for (const i of ids.split(' ')) SINCE[i] = v;
// v: the number of the version the game was started in, 0 for a new game
function Game(seed, names, heroIds, level, fin, tale, v) {
  dress(v);
  let r = seed >>> 0;
  const rnd = () => {
    r = (r + 0x6d2b79f5) | 0;
    let t = Math.imul(r ^ (r >>> 15), 1 | r);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const shuf = (l) => {
    for (let i = l.length - 1; i > 0; i--) {
      const j = (rnd() * (i + 1)) | 0;
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  };
  let uid = 0;
  const mk = (id) => ({ u: ++uid, id });
  const g = {
    bossesDown: 0,
    scrapped: 0,
    round: 1,
    turn: 0,
    first: 0,
    done: 0,
    rows: {},
    decks: {},
    grave: [],
    log: [],
    ask: [],
    over: null,
    doom: null,
    final: null,
    found: {},
    stats: { deaths: 0, ls: 0, combos: {}, buys: {}, kills: {}, overrun: 0 },
  };
  const say = (s, p, kind) => {
    g.log.push({ s, p: p ? p.i : -1, k: kind || '' });
  };
  // each game leans on a few tags, and makes sure some named combos can happen
  g.threads = shuf(Object.keys(TG).map((k) => TG[k])).slice(0, RULE.threads);
  g.tales = [];
  {
    const l = shuf(Object.keys(TALES).filter((t) => t != tale));
    for (let i = 0; i < names.length; i++) g.tales.push(i == 0 && TALES[tale] ? tale : l.pop());
    const tg = [
      ...new Set(
        g.tales
          .slice(0, 1)
          .flatMap((t) => TALES[t].tags)
          .concat(
            g.tales
              .slice(1)
              .map((t) => TALES[t].tags[0])
              .filter(Boolean),
          ),
      ),
    ];
    g.threads = [...tg, ...g.threads.filter((t) => !tg.includes(t))].slice(0, RULE.threads);
  }
  const pairs = shuf(X.filter((x) => x.need.some((n) => n.includes('#')))).slice(0, 32);
  const want = new Set();
  g.named = pairs.map((x) => x.id);
  for (const x of pairs)
    for (const n of x.need) {
      const o = n
        .split('|')
        .filter((q) => q[0] == '#')
        .map((q) => q.slice(1));
      if (o.length && !o.some((i) => want.has(i))) want.add(o[(rnd() * o.length) | 0]);
    }
  g.hot = v && v < 34 ? shuf(Object.keys(EV2)).slice(0, 5) : shuf(['dr', 'he', 'bu', 'ba', 'ca', 'sh', 'st', 'di', 'fl', 'hu', 'at', 'ge']).slice(0, 4);
  const deal = (l, n) => {
    const z = shuf(l.slice())
      .map((id) => ({
        id,
        s:
          (want.has(id) ? 4 : 0) +
          (taleFit(g.tales[0], id) ? 1.1 : 0) +
          (g.tales.slice(1).some((t) => taleFit(t, id)) ? 0.4 : 0) +
          D[id].tags.filter((q) => g.threads.includes(q)).length * 0.6 +
          (EARS[id] || []).filter((e) => g.hot.includes(e)).length * 1.2 +
          (MAKES[id] || []).filter((e) => g.hot.includes(e) && !KIN.includes(e)).length * (v && v < 34 ? 0.4 : 1.2) +
          rnd() * 1.5,
      }))
      .sort((a, b) => b.s - a.s)
      .map((o) => o.id);
    // a game started before version 30 keeps the deal it began with, where cards far from its threads never came
    if (v && v < 30) return z.slice(0, n);
    // three places in four go to what fits this game. The rest is an open draw, so every card gets its turn
    const k = Math.ceil(n * 0.75);
    return [...z.slice(0, k), ...shuf(z.slice(k))].slice(0, n);
  };
  for (const t of 'WFL') {
    const by = (f, n) => deal(NK[t].filter((x) => f(x) && !(v && SINCE[x] > v)), n).map(mk),
      foe = by((x) => D[x].h, RULE.foesDealt),
      gear = by((x) => isGear(x), RULE.gearDealt),
      rest = by((x) => !D[x].h && !isGear(x), RULE.restDealt),
      l = [];
    for (const [z, f, n] of [
      [foe, (x) => x.h + x.s, 7],
      [gear, (x) => x.c, 3.5],
      [rest, (x) => x.c, 6],
    ]) {
      const o = new Map(z.map((c) => [c, f(D[c.id]) + rnd() * n]));
      z.sort((a, b) => o.get(a) - o.get(b));
    }
    const small = foe.findIndex((c) => D[c.id].h <= 5);
    foe.unshift(...foe.splice(small, 1));
    g.rows[t] = [foe.shift(), gear.shift(), rest.shift()];
    while (foe.length || gear.length || rest.length) {
      const n = foe.length + gear.length + rest.length,
        k = Math.max(1, Math.ceil(n / 4)),
        q = [];
      if (foe.length) q.push(...foe.splice(0, Math.ceil(foe.length / k)));
      if (gear.length) q.push(...gear.splice(0, Math.ceil(gear.length / k)));
      q.push(...rest.splice(0, Math.ceil(rest.length / k)));
      l.push(...shuf(q));
    }
    g.decks[t] = l;
  }
  g.dealt = new Set(
    'WFL'
      .split('')
      .flatMap((t) => [...g.rows[t], ...g.decks[t]])
      .map((c) => c.id),
  );
  g.heroPool = shuf(Object.keys(H).filter((h) => !heroIds.includes(h)));
  g.treasure = shuf([...TREASURE]);
  const setHero = (p, id) => {
    p.hero = { id };
    p.lvl = 1;
    p.xp = 0;
    p.perk = '';
    p.life = H[id].l;
  };
  g.players = names.map((n, i) => {
    const p = {
      i,
      n,
      bot: i > 0,
      tale: g.tales[i],
      ch: 0,
      boons: [],
      saga: [],
      points: 0,
      fallen: 0,
      captured: [],
      weapons: [],
      armor: [],
      places: [],
      hand: [],
      discard: [],
      play: [],
      stash: [],
      shield: 0,
      deck: shuf(['grease', 'grease', 'grease', 'grease', 'grease', 'grease', 'bad', 'bad', 'stick', 'lid'].map(mk)),
    };
    setHero(p, heroIds[i]);
    return p;
  });
  g.finId = FINAL.includes(fin) ? fin : 'time';
  g.bossQ = shuf(Object.values(BOSS).flat());
  g.boss = null;
  const out = (id) =>
      !!(g.boss && (g.boss.id == id || D[g.boss.id].rz == id)) || 'WFL'.split('').some((t) => g.rows[t].some((m) => m.id == id || D[m.id].mz == id)),
    foesOut = () =>
      'WFL'
        .split('')
        .flatMap((t) => g.rows[t])
        .filter((m) => D[m.id].h);
  g.hp = (m) =>
    D[m.id].fin ? Math.round((g.players.length > 3 ? 120 : RULE.timeHp) * g.players.length * D[m.id].hx) + (m.up || 0) - (m.dmg || 0) : D[m.id].h + (m.up || 0);
  g.hits = (m, p) => (m.id == 'shadowb' ? (p && p.hero && !p.dead ? Math.min(16, attackBase(p)) : 10) : D[m.id].s + (m.us || 0));
  // a deck that runs out is rebuilt from the scrap pile
  const top = (t) => {
    if (!g.decks[t].length) {
      const l = g.grave.filter((c) => NK[t].includes(c.id));
      if (!l.length) return null;
      g.grave = g.grave.filter((c) => !l.includes(c));
      for (const c of l) {
        c.b = c.up = c.us = c.age = c.fuse = 0;
        c.mk = null;
      }
      g.decks[t] = shuf(l);
      say(`${TN[t]} ran out, so its scrap pile was shuffled back in`, null, 'flip');
    }
    return g.decks[t].shift();
  };
  const QUIET = {},
    E = (o) => D[o.id] || (out('siren') ? QUIET : H[o.id]);
  const tagsOf = (c) => {
    let l = D[c.id].tags || [];
    if (out('autoc')) l = l.map((t) => (t == 'Beast' ? 'Feast' : t == 'Feast' ? 'Beast' : t));
    if (g.ev && g.ev.id == 'swans' && D[c.id].t != 'N') l = [...new Set([...l, 'Beast', 'Royal'])];
    return l;
  };
  const draw = (p, n) => {
    let k = 0;
    while (n-- > 0) {
      if (!p.deck.length) {
        if (!p.discard.length) break;
        p.deck = shuf(p.discard);
        p.discard = [];
      }
      p.hand.push(p.deck.pop());
      k++;
    }
    return k;
  };
  const gearOf = (p) => [...p.weapons, ...p.armor],
    fixed = (p) => [...(out('brenda') ? [] : p.places), ...gearOf(p), ...p.boons];
  const hA = (p) => H[p.hero.id].a + p.lvl - 1,
    hD = (p) => H[p.hero.id].d + p.lvl - 1,
    hL = (p) => H[p.hero.id].l + 2 * (p.lvl - 1);
  g.hero = (p) => ({ a: hA(p), d: hD(p), l: hL(p) });
  const defense = (p) =>
    hD(p) +
    (out('tailors') || out('davy') || out('blackk')
      ? 0
      : p.armor.reduce((s, c) => s + D[c.id].d, 0) - (out('coat') ? Math.max(0, ...p.armor.map((c) => D[c.id].d)) : 0)) +
    (p.hero.id == 'gary' && !gearOf(p).length ? 3 : 0) +
    p.hand.reduce((s, c) => s + (D[c.id].g || 0), 0);
  const attackBase = (p) =>
    (hA(p) +
      (p.hero.id == 'redwood' ? Math.min(8, p.hero.age || 0) : 0) +
      (p.hero.id == 'gary' && !gearOf(p).length ? 3 : 0) +
      (out('davy') ? 0 : p.weapons.reduce((s, c) => s + D[c.id].a + (p.hero.id == 'arthur' && !out('siren') ? 1 : 0), 0))) *
    (out('ragna') ? 2 : 1);
  const leader = (p) => g.players.filter((q) => q != p).sort((a, b) => b.points - a.points)[0];
  g.own = (p) => [...p.deck, ...p.hand, ...p.discard, ...p.play, ...p.stash];
  const played = (p) => [...p.play, ...(p.T.also || [])];
  g.grudge = () => (g.round < RULE.leadFrom ? 0 : RULE.grudge + Math.floor(g.threat() / RULE.grudgeUp));
  g.level = level || 1;
  g.threat = () => {
    const l = g.players.map((p) => p.captured.length),
      avg = l.reduce((a, b) => a + b, 0) / l.length;
    // the table keeps an eye on whoever is ahead, not only on the average
    return Math.max(g.round * 0.6, avg + (Math.max(...l) - avg) * RULE.leadPull) * g.level * RULE.threat;
  };
  g.rolls = [];
  g.trig = [];
  g.roll = (d = 6) => 1 + ((rnd() * d) | 0);
  g.note = (t, p) => say(t, p, '');
  g.foes = () => foesOut().length;
  const foesNow = () => [
    ...'WFL'
      .split('')
      .flatMap((t) => g.rows[t])
      .filter((m) => D[m.id].h),
    ...(g.boss ? [g.boss] : []),
    ...(g.final ? [g.final] : []),
  ];
  const api = (p, me) => ({
    p,
    me,
    g,
    mark: (n) =>
      ask(
        p,
        `Put ${n} mark${n > 1 ? 's' : ''} on an enemy`,
        () => foesNow(),
        (m) => {
          if (!m) {
            p.T.str += n;
            return;
          }
          m.mk = m.mk || {};
          m.mk[p.i] = (m.mk[p.i] || 0) + n;
          say(`marked ${D[m.id].n} +${n}`, p, '');
        },
        'mark',
        0,
      ),
    save: (n) => {
      for (let i = 0; i < n; i++)
        ask(
          p,
          'Save a card for next turn',
          () => [...p.hand],
          (c) => {
            if (!c) return;
            p.hand.splice(p.hand.indexOf(c), 1);
            p.stash.push(c);
            say(p.i ? 'saved a card for next turn' : `saved ${D[c.id].n} for next turn`, p, '');
          },
          'save',
          1,
        );
    },
    shield: (n) => {
      p.shield = Math.min(RULE.shieldMax, (p.shield || 0) + n);
      say(`put up a shield (${p.shield} now)`, p, '');
      fire(p, 'sh');
    },
    bet: (fn) =>
      ask(
        p,
        'Call it: what is on top of your deck?',
        () => {
          if (!p.deck.length && p.discard.length) {
            p.deck = shuf(p.discard);
            p.discard = [];
          }
          return p.deck.length
            ? ['W', 'F', 'L'].map((t) => ({
                o: t,
                t: TN[t],
                x: `${p.deck.filter((c) => D[c.id].t == t).length} of the ${p.deck.length} cards in your deck.`,
              }))
            : [];
        },
        (c) => {
          if (!c) return;
          const t = p.deck[p.deck.length - 1],
            ok = D[t.id].t == c.o || !!D[t.id].all;
          say(`called ${c.t} and flipped ${D[t.id].n}. ${ok ? 'Right!' : 'Wrong'}`, p, ok ? 'combo' : '');
          if (D[t.id].t == 'N' && !ok) p.discard.push(p.deck.pop());
          if (ok) fn();
        },
        'bet',
        0,
      ),
    pow: (n) => {
      if (n > 0 && p.T.doug) {
        const k = Math.min(n, p.T.doug);
        p.T.doug -= k;
        n -= k;
      }
      if (out('drought')) n = Math.min(n, Math.max(0, 10 - p.T.made));
      if (n > 0) {
        p.T.pow += n;
        p.T.made += n;
      }
    },
    str: (n) => {
      if (n > 0) p.T.str += n;
    },
    draw: (n) => {
      const room = RULE.maxDraw - p.T.drew;
      if (n > room) {
        n = Math.max(0, room);
        if (!p.T.tired) {
          p.T.tired = 1;
          say(`drew ${RULE.maxDraw} extra cards. That's the limit for one turn`, p, '');
        }
      }
      const k = draw(p, n);
      p.T.drew += k;
      for (let i = 0; i < k; i++) fire(p, 'dr');
      if (k && out('mpaw') && p.T.cards && !p.dead) p.life = Math.max(1, p.life - k);
    },
    heal: (n) => {
      if (p.hero && !out('stepmom')) {
        const b = p.life;
        p.life = Math.min(hL(p), p.life + n);
        if (n > 0) fire(p, 'he');
        if (p.hero.id == 'nurse9' && p.life > b && !out('siren')) {
          p.T.pow += p.life - b;
          p.T.made += p.life - b;
        }
      }
    },
    hurt: (n, safe) => {
      p.life = Math.max(1, p.life - n);
      if (n > 0) fire(p, 'hu');
    },
    pts: (n) => {
      p.points += n;
      say(`scored ${n}`, p, 'pt');
    },
    steal: (n) => {
      const q = leader(p);
      if (!q) return;
      const k = Math.min(n, q.points, RULE.maxSteal - (p.T.stole || 0));
      if (k > 0) {
        p.T.stole = (p.T.stole || 0) + k;
        p.stolen = (p.stolen || 0) + k;
        q.points -= k;
        p.points += k;
        say(`stole ${k} from ${q.n == 'You' ? 'you' : q.n}`, p, 'pt');
        fire(p, 'st');
      }
    },
    has: (c, ...t) => t.some((x) => tagsOf(c).includes(x)),
    n: (t) => played(p).filter((c) => tagsOf(c).includes(t)).length,
    nt: (t) => played(p).filter((c) => D[c.id].t == t || D[c.id].all).length,
    tags: () => new Set(played(p).flatMap(tagsOf)).size,
    gear: () => gearOf(p).length,
    last: () => p.T.prevC,
    again: (c) => {
      api(p, c).pow(Math.max(0, (D[c.id].p || 0) - (D[c.id].k == 'ally' && out('medusa') ? 1 : 0)));
      if (D[c.id].f) D[c.id].f(api(p, c));
    },
    banish: (fn) =>
      ask(
        p,
        'Banish a card for good',
        () => [...p.hand, ...p.discard],
        (c) => {
          if (!c) return;
          banish(p, c);
          fn && fn(c);
        },
        'worst',
        1,
      ),
    fetch: () =>
      ask(
        p,
        'Take a card back into your hand',
        () => [...p.discard],
        (c) => {
          if (!c) return;
          p.discard.splice(p.discard.indexOf(c), 1);
          p.hand.push(c);
          fire(p, 'di');
        },
        'best',
        1,
      ),
  });
  const ask = (p, title, list, fn, want, opt) => g.ask.push({ p, title, list, fn, want, opt });
  const banish = (p, c) => {
    for (const z of ['hand', 'discard', 'play']) {
      const i = p[z].indexOf(c);
      if (i >= 0) p[z].splice(i, 1);
    }
    if (c.id == 'phoenix') {
      p.hand.push(c);
      api(p, c).pow(3);
    } else g.grave.push(c);
    if (D[c.id].gone) D[c.id].gone(api(p, c));
    for (const o of [...fixed(p), p.hero]) {
      const d = E(o);
      if (d && d.ban) d.ban(api(p, o));
    }
    p.ban = (p.ban || 0) + 1;
    fire(p, 'ba');
  };
  const newTurn = (p) => {
    p.T = { pow: 0, str: 0, made: 0, drew: 0, gearOff: 0, toHand: 0, ls: 0, flips: 0, atks: 0, xatk: 0, also: [], tri: 0, pure: {}, x: {}, used: 0 };
    for (const o of [...fixed(p), ...p.play, p.hero])
      if (o) {
        o.used = 0;
        o.kd = 0;
        o.fz = 0;
        o.busy = 0;
        o.once = null;
      }
    if (p.asleep && p.slept != g.round) {
      p.hand.push(...p.asleep);
      p.woke = p.asleep;
      p.asleep = null;
    }
    if (g.final && g.finId == 'sandman' && p.slept != g.round) {
      p.slept = g.round;
      const wk = p.woke || [],
        b = p.hand
          .filter((c) => !wk.includes(c) && D[c.id].c)
          .sort((a, b) => D[b.id].c - D[a.id].c)
          .slice(0, 2);
      p.woke = null;
      if (b.length) {
        p.asleep = b;
        p.hand = p.hand.filter((c) => !b.includes(c));
        say(`can't use ${b.map((c) => D[c.id].n).join(' or ')} this turn. The Sandman put ${b.length > 1 ? 'them' : 'it'} to sleep`, p, 'hit');
      }
    }
    p.hero.age = p.hero.age == null ? 0 : p.hero.age + 1;
    p.T.doug = out('douglas') ? 2 : 0;
    p.T.str = attackBase(p) + (g.ev && g.ev.id == 'surge' ? p.weapons.reduce((s, c) => s + D[c.id].a, 0) : 0);
    if (g.ev && g.ev.id == 'gods' && g.ev.who == p.i) p.T.pow += 5;
    if (p.stash.length) p.hand.push(...p.stash.splice(0));
    {
      const n = Math.min(RULE.behindMax, Math.floor((Math.max(...g.players.map((q) => q.points)) - p.points) / RULE.behind));
      if (n > 0 && g.round >= RULE.catchFrom) {
        p.T.pow += n;
        p.T.catch = n;
        say(`got +${n} power for being behind`, p, '');
      }
    }
    if (g.ev) {
      if (g.ev.id == 'dryer') p.T.pow += 2;
      if (g.ev.id == 'anvil') p.T.str += 2 * p.armor.length;
    }
    if (p.kept) {
      p.T.pow += p.kept;
      say(`got ${p.kept} power back from last turn`, p, '');
      p.kept = 0;
    }
    for (const o of [...fixed(p), p.hero]) {
      const d = E(o);
      if (d && d.start && p.hero) d.start(api(p, o));
    }
    p.wound = 0;
  };
  const fall = (p, why) => {
    if (!p.hero || p.dead) return;
    if (!p.T || !p.T.ls) {
      const k = p.hand.findIndex((c) => c.id == 'cat');
      if (k >= 0) {
        p.discard.push(p.hand.splice(k, 1)[0]);
        p.life = 1;
        say(`hung on at 1 life, thanks to ${D.cat.n}`, p, 'life');
        return;
      }
    }
    if (!(p.T && p.T.ls) && p.hero.id == 'axolotl' && !p.hero.back) {
      p.hero.back = 1;
      p.life = 5;
      say('grew back to 5 life. That only works once', p, 'life');
      return;
    }
    g.stats.deaths++;
    const nm = H[p.hero.id].n,
      noble = p.T && p.T.ls;
    if (!noble) {
      const k = out('ragna') ? 0 : Math.min(RULE.deathCost, p.points);
      p.points -= k;
      say(`lost ${nm} (${why})${k ? ` and ${k} point${k > 1 ? 's' : ''}` : ''}`, p, 'die');
    } else say(`sent ${nm} out in a blaze of glory`, p, 'die');
    p.saga.push(
      noble
        ? `${nm} went out in a blaze of glory in round ${g.round}.`
        : `${nm} fell in round ${g.round}${/^taken/.test(why || '') ? ', ' + why : why ? `, to ${why}` : ''}.`,
    );
    p.nob = noble ? 1 : 0;
    p.fallen++;
    g.heroPool.push(p.hero.id);
    const keep = p.armor.filter((c) => D[c.id].keep);
    p.discard.push(...p.weapons, ...p.armor.filter((c) => !D[c.id].keep));
    p.weapons = [];
    p.armor = keep;
    p.dead = 1;
    p.life = 0;
  };
  const pickHero = (p) => {
    const two = g.heroPool.splice(0, 2);
    ask(
      p,
      'A thread snapped. Pull another hero out of time.',
      () => two.map((id) => ({ hero: 1, id })),
      (c) => {
        const o = c || { id: two[0] };
        setHero(p, o.id);
        p.dead = 0;
        g.heroPool.push(...two.filter((x) => x != o.id));
        // armor that outlives a hero still needs a place to hang: a new hero with fewer slots lets the rest go (v38)
        if (!(v && v < 38)) while (p.armor.length > slots(p, 'armor')) p.discard.push(p.armor.shift());
        say(`sent in ${H[o.id].n}`, p, 'hero');
        p.saga.push(`${H[o.id].n} picked up the thread.`);
        p.shield = 0;
        draw(p, p.nob ? 0 : RULE.avenge);
        newTurn(p);
      },
      'hero',
      0,
    );
  };
  const strike = (m, only) => {
    const d = D[m.id];
    const top = Math.max(...g.players.map((q) => q.points));
    const lead = top > 0 && g.players.filter((q) => q.points == top).length == 1 ? g.players.find((q) => q.points == top) : null;
    for (const p of g.players) {
      if (p.dead || (only && p != only) || (m.id == 'kidking' && p != lead && top > 0)) continue;
      const lx = p == lead ? g.grudge() : 0,
        df = defense(p),
        dm = Math.max(0, g.hits(m, p) + lx - df);
      if (!dm) {
        say(`blocked ${d.n}`, p, 'block');
        continue;
      }
      if (p.shield > 0) {
        p.shield--;
        say(`blocked ${d.n} with a shield`, p, 'block');
        continue;
      }
      const mineNow = g.me() == p && !g.between;
      p.life = Math.max(mineNow ? 1 : 0, p.life - dm);
      p.wound = 1;
      let extra = d.hit && d.hit(g, p);
      say(
        `took ${dm} from ${d.n}${lx || df ? `. It hits for ${g.hits(m, p)}${lx ? `, plus ${lx} for being in the lead` : ''}${df ? `, minus ${df} defense` : ''}` : ''}${extra ? `. ${extra}` : ''}`,
        p,
        'hit',
      );
      if (p.life <= 0) fall(p, d.n);
    }
  };
  const arrive = (m) => {
    if (g.round == 1) {
      say(`New enemy: ${D[m.id].n}. Nobody gets hit in round one`, null, 'flip');
      return;
    }
    say(`New enemy: ${D[m.id].n}. It strikes everyone`, null, 'flip');
    strike(m);
  };
  g.weakTo = (t) => (out('poles') ? BEATS[t] : WEAK[t]);
  const wheel = (p, m) => {
    const t = g.weakTo(D[m.id].t);
    if (!t) return 0;
    let n =
      (H[p.hero.id].t == t ? 1 : 0) +
      p.weapons.filter((c) => D[c.id].t == t && !p.T.also.includes(c)).length +
      played(p).filter((c) => D[c.id].t == t || D[c.id].all || (g.ev && g.ev.id == 'cross' && D[c.id].t != 'N')).length;
    return Math.min(RULE.wheelMax, n);
  };
  g.need = (p, m) => {
    const d = D[m.id];
    let b = wheel(p, m);
    // a played card that is strong against bosses counts as well (before v38 only weapons and the hero did)
    for (const w of [...p.weapons, p.hero, ...(v && v < 38 ? [] : p.play)]) {
      const e = E(w);
      if (e.vs) b += e.vs(api(p, w), m);
    }
    if (m.id == 'kidking' && p.points == Math.min(...g.players.map((q) => q.points))) b += 6;
    const w = D[m.id].fin ? Math.min(10, 2 * played(p).filter((c) => D[c.id].t == g.weak).length) : wheel(p, m);
    if (D[m.id].fin) b += w;
    const pen =
      m.id == 'echidna'
        ? Math.min(RULE.brood, 2 * foesOut().length)
        : m.id == 'raptorq'
          ? 2 * foesOut().filter((o) => D[o.id].k == 'villain').length
          : m.id == 'collq'
            ? Math.floor((g.own(p).length + p.weapons.length + p.armor.length + p.places.length) / 5)
            : 0;
    b -= pen;
    const wary = d.k == 'boss' && !d.fin ? RULE.knowsYou * (p.loot || 0) : 0;
    b -= wary;
    const mk = (m.mk && m.mk[p.i]) || 0;
    b += mk;
    return {
      hp: g.hp(m),
      bonus: b,
      wheel: w,
      marks: mk,
      wary,
      pen,
      total: (m.id == 'nemeanb' ? 0 : p.T.str) + (m.id == 'colossus' ? 0 : p.T.pow) + b,
    };
  };
  g.attacks = (p) =>
    out('rush')
      ? 1 - p.T.atks
      : 1 +
        (p.lvl > 1 ? 1 : 0) +
        (p.perk == 'attack' ? 1 : 0) +
        (out('siren') ? 0 : H[p.hero.id].atks || 0) +
        p.T.xatk +
        (g.ev && g.ev.id == 'clock13' ? 1 : 0) -
        p.T.atks;
  // why this enemy can't be attacked right now, or ''
  g.blocked = (p, m) => {
    if (p.dead) return 'Your hero has fallen.';
    if (m.rest) return `${D[m.id].n} was just beaten, and comes back next round.`;
    if (m.id == 'jerseyq' && !p.T.caps) return 'Capture something else this turn and the Jersey Devil will show itself.';
    if (g.ev && (g.ev.id == 'meet' || g.ev.id == 'pool')) return `${g.ev.n}: nobody attacks this round.`;
    if (g.attacks(p) < 1) return 'You already attacked this turn.';
    const f = find(m);
    const gd = f && g.rows[f[0]].find((o) => kindOf(o) == 'troll');
    if (gd && kindOf(m) != 'troll') return `${D[gd.id].n} guards this row. Deal with that first.`;
    if (D[m.id].k == 'boss' && !D[m.id].fin && out('horseman'))
      return `${
        D[
          'WFL'
            .split('')
            .flatMap((t) => g.rows[t])
            .find((o) => kindOf(o) == 'horseman').id
        ].n
      } guards the bosses. Deal with that first.`;
    return '';
  };
  g.canFight = (p, m) => !g.blocked(p, m) && (D[m.id].fin ? g.need(p, m).total > 0 : g.need(p, m).total >= g.hp(m));
  const find = (m) => {
    for (const t of 'WFL') {
      const i = g.rows[t].indexOf(m);
      if (i >= 0) return [t, i];
    }
    return null;
  };
  g.price = (p, c) => {
    const d = D[c.id];
    let k = out('fortuna') ? 1 + ((c.u * 7 + g.round * 11 + (c.u >> 2)) % 6) : d.c;
    if (d.k == 'weapon' || d.k == 'armor') k -= p.T.gearOff + (p.hero.id == 'leo' && !out('siren') ? 1 : 0);
    const f = find(c);
    if (f && g.rows[f[0]].some((m) => kindOf(m) == 'landlord')) k += 2;
    {
      const x = foesOut().find((m) => kindOf(m) == 'tax');
      if (x) k += 1 + Math.min(3, x.age || 0);
    }
    if (out('wintr')) k += 2;
    if (out('handq')) k += g.bought || 0;
    if (out('scratchq') && !p.T.bought) k -= 4;
    if (f && g.half(p, c)) k -= RULE.pairOff;
    k -= (p.T.off || 0) + (g.ev && g.ev.id == 'sale' ? 1 : 0);
    return Math.max(1, k);
  };
  const drain = () => {
    while (g.ask.length && !g.over) {
      const q = g.ask[0],
        l = q.list();
      if (!l.length) {
        g.ask.shift();
        q.fn(null);
        continue;
      }
      if (!q.p.bot) return;
      g.ask.shift();
      q.fn(Bot.pick(g, q, l));
    }
  };
  const matches = (c, s, played) =>
    s.split('|').some((q) => (q[0] == '#' ? c.id == q.slice(1) : q[0] == '=' ? played && D[c.id].k == q.slice(1) : played && tagsOf(c).includes(q)));
  const met = (p, need, id) => {
    const old =
        id && need.some((n) => n.includes('#')) && !(p.prevX || {})[id]
          ? (p.prev || []).filter((c) => !p.play.includes(c) && !(p.T.also || []).includes(c) && !fixed(p).includes(c))
          : [],
      pool = [
        ...old.map((c) => [c, 0]),
        ...played(p).map((c) => [c, 1]),
        ...fixed(p)
          .filter((c) => !p.T.also.includes(c))
          .map((c) => [c, 0]),
      ],
      used = new Set();
    const go = (i) => {
      if (i == need.length) return true;
      for (const [c, pl] of pool)
        if (!used.has(c) && matches(c, need[i], pl)) {
          used.add(c);
          if (go(i + 1)) return true;
          used.delete(c);
        }
      return false;
    };
    return go(0);
  };
  // a pair goes off when you play either half, as long as you own the other half anywhere
  const pairUp = (p, x) => {
    const nm = x.need.filter((n) => n.includes('#')),
      tg = x.need.filter((n) => !n.includes('#')),
      is = (c, n) => n.split('|').includes('#' + c.id),
      pl = played(p);
    if (!nm.some((n) => pl.some((c) => is(c, n)))) return false;
    const all = [...new Set([...g.own(p), ...fixed(p)])],
      used = new Set();
    for (const n of nm) {
      const c = all.find((c) => !used.has(c) && is(c, n));
      if (!c) return false;
      used.add(c);
    }
    return !tg.length || met(p, tg);
  };
  const metX = (p, x) =>
    x.tag && x.tag != 'villain'
      ? played(p).filter((c) => D[c.id].all || tagsOf(c).includes(x.tag)).length >= x.set
      : x.pair
        ? pairUp(p, x)
        : met(p, x.need);
  g.tagsOf = tagsOf;
  g.met = met;
  g.metX = metX;
  g.tagCount = (p) => {
    const m = {};
    for (const c of played(p)) for (const t of new Set(tagsOf(c))) m[t] = (m[t] || 0) + 1;
    return m;
  };
  // owning one half of a pair makes the other half cheaper
  g.half = (p, c) => {
    const i = '#' + c.id;
    for (const x of X) {
      if (!x.named || !g.named.includes(x.id)) continue;
      const k = x.need.findIndex((n) => n.split('|').includes(i));
      if (k < 0) continue;
      const all = [...g.own(p), ...fixed(p)];
      if (all.some((o) => x.need[k].split('|').includes('#' + o.id))) continue;
      if (x.need.some((n, j) => j != k && n.includes('#') && all.some((o) => n.split('|').includes('#' + o.id)))) return x;
    }
    return null;
  };
  const fire = (p, ev) => {
    if (p.dead || !p.T || !p.hero || g.over || p != g.me()) return;
    for (const o of [p.hero, ...fixed(p), ...p.play]) {
      const e = E(o);
      if (e.ear && e.ear[ev] && !o.busy) e.ear[ev](api(p, o));
    }
  };
  const combos = (p) => {
    if (out('fog')) return;
    for (const x of X)
      if (!p.T.x[x.id] && metX(p, x)) {
        p.T.x[x.id] = 1;
        g.stats.combos[x.id] = (g.stats.combos[x.id] || 0) + 1;
        let pt = 0,
          why = '';
        if (!x.set) {
          if (x.named) pt = RULE.pairPt;
          if (!g.found[x.id]) {
            g.found[x.id] = p.n;
            const rd = g.riddle == x.id;
            pt += rd ? RULE.riddle + 1 : 1;
            why = rd ? ' for solving the riddle' : ' for finding it first';
            if (rd) g.riddle = null;
          }
          p.points += pt;
          p.pairP = (p.pairP || 0) + pt;
        }
        say(`${x.n}! ${x.r}${pt ? `. +${pt} point${pt > 1 ? 's' : ''}${why}` : ''}`, p, 'combo');
        g.log[g.log.length - 1].x = x.id;
        x.f(api(p, p.play[p.play.length - 1]));
      }
  };
  const slots = (p, k) =>
      2 + (k == 'weapon' && p.hero.id == 'leo' && !out('siren') ? 1 : 0) + (p.perk == 'slots' ? 1 : 0) + (p.hero.id == 'duchess' ? 1 : 0),
    zone = (p, k) => (k == 'weapon' ? p.weapons : p.armor),
    wa = (p, c) =>
      out('davy')
        ? 0
        : D[c.id].a
          ? (D[c.id].a + (p.hero.id == 'arthur' && !out('siren') ? 1 : 0)) * (out('ragna') ? 2 : 1) + (g.ev && g.ev.id == 'surge' ? D[c.id].a : 0)
          : 0;
  g.slots = slots;
  const equip = (p, c) => {
    const k = D[c.id].k,
      z = zone(p, k),
      put = () => {
        const j = p.play.indexOf(c);
        if (j < 0) return;
        p.play.splice(j, 1);
        p.T.also.push(c);
        c.used = 0;
        z.push(c);
        p.T.str += wa(p, c);
        say(`equipped ${D[c.id].n}`, p, 'gear');
        c.busy = 1;
        fire(p, 'ge');
        c.busy = 0;
      };
    if (z.length < slots(p, k)) return put();
    g.ask.push({
      p,
      title: `Your ${k} slots are full. Swap one out?`,
      gear: c,
      list: () => [...z],
      want: 'swap',
      opt: 'Keep them, trade this in for +2 power',
      fn: (o) => {
        if (!o) {
          p.T.pow += 2;
          p.play.splice(p.play.indexOf(c), 1);
          p.discard.push(c);
          say(`traded in ${D[c.id].n} for 2 power`, p, '');
          return;
        }
        z.splice(z.indexOf(o), 1);
        p.T.str = Math.max(0, p.T.str - wa(p, o));
        p.T.also = p.T.also.filter((q) => q != o);
        p.discard.push(o);
        put();
      },
    });
  };
  g.cantPlay = (p) => (out('friday') && (p.T.cards || 0) >= 5 ? 'The Doomsday Clock allows five cards a turn.' : '');
  g.cantBuy = (p) => {
    const q = (p.T.bought || 0) && foesNow().find((m) => kindOf(m) == 'queue' || m.id == 'spidq');
    return q ? `${D[q.id].n} allows one purchase a turn.` : '';
  };
  g.played = played;
  g.out = out;
  g.play = (p, c) => {
    const i = p.hand.indexOf(c);
    if (i < 0 || p.dead || g.ask.length || g.cantPlay(p)) return false;
    p.T.cards = (p.T.cards || 0) + 1;
    const was = p.T.lastC;
    p.T.prevC = was;
    p.T.lastC = c;
    p.hand.splice(i, 1);
    c.used = 0;
    c.kd = 0;
    c.once = null;
    c.gone = 0;
    c.fz = 0;
    c.busy = 1;
    c.bare = p.hand.length ? 0 : 1;
    p.play.push(c);
    const d = D[c.id];
    let tw = 0;
    for (const o of [p.hero, ...(out('brenda') ? [] : p.places), ...p.play.slice(0, -1)]) {
      const e = E(o);
      if (!tw && e.twice && !o.tw && e.twice(api(p, o), c)) {
        o.tw = 1;
        tw = 1;
      }
    }
    say(`played ${d.n}${tw ? ' twice' : ''}`, p, 'play');
    for (let k = 0; k <= tw; k++) {
      api(p, c).pow(
        (p.T.cards == 1 && out('boogb')) || (d.c <= 2 && d.t != 'N' && out('criticq'))
          ? 0
          : Math.max(
              0,
              (d.p || 0) -
                (d.k == 'ally' ? (out('medusa') ? 1 : 0) + (out('erlq') ? 2 : 0) : 0) -
                (d.t != 'N' && was && out('algo') && !d.tags.some((t) => D[was.id].tags.includes(t)) ? 2 : 0) +
                evPow(d) +
                order(d),
            ),
      );
      if (d.f) d.f(api(p, c));
    }
    for (const o of [p.hero, ...fixed(p), ...p.play.slice(0, -1)]) {
      if (!p.hero) break;
      const e = E(o),
        k = g.trig.length,
        b = [p.T.pow, p.T.str, p.T.drew, p.life, g.ask.length];
      if (!e.w) continue;
      e.w(api(p, o), c);
      // an answer written out by hand is remembered for the screen too, so its thread is pulled like the others
      if (g.trig.length == k)
        for (const say of [
          p.T.pow > b[0] && `+${p.T.pow - b[0]} power`,
          p.T.str > b[1] && `+${p.T.str - b[1]} attack`,
          p.T.drew > b[2] && (p.T.drew > b[2] + 1 ? `draw ${p.T.drew - b[2]}` : 'draw a card'),
          p.life > b[3] && `heal ${p.life - b[3]}`,
          g.ask.length > b[4] && 'you choose',
        ])
          if (say) g.trig.push({ p: p.i, id: o.id, s: say });
    }
    {
      const ev = { ally: 'al', item: 'it', deed: 'de' }[d.k];
      if (ev && !d.h) fire(p, ev);
      if (d.c && d.c < 3) fire(p, 'sm');
      if (d.c > 4) fire(p, 'bg');
    }
    c.busy = 0;
    if (p.T.cards == 3 && out('maryq')) {
      api(p, c).hurt(2);
      say('lost 2 life. Bloody Mary came on three', p, 'hit');
    }
    if (was && out('gmasterq') && d.t != 'N' && D[was.id].t == d.t) {
      api(p, c).hurt(1);
      say('lost 1 life for repeating a type', p, 'hit');
    }
    if (d.c >= 5 && !d.tr && out('zeus')) {
      api(p, c).hurt(2);
      say('took 2 from Zeus', p, 'hit');
    }
    if (!p.dead) {
      const ty = new Set(
        played(p)
          .flatMap((z) => (D[z.id].all || (g.ev && g.ev.id == 'cross' && D[z.id].t != 'N') ? ['W', 'F', 'L'] : [D[z.id].t]))
          .filter((t) => t != 'N'),
      );
      if (ty.size == 3 && !p.T.tri) {
        p.T.tri = 1;
        const e = E(p.hero);
        if (e.tri) {
          say('played all three types', p, '');
          e.tri(api(p, p.hero));
        }
      }
      combos(p);
    }
    if (c.gone) banish(p, c);
    if (d.k == 'place' && !p.dead) {
      const j = p.play.indexOf(c);
      if (j >= 0) {
        p.play.splice(j, 1);
        p.T.also.push(c);
        p.places.push(c);
        if (p.places.length > RULE.places) {
          const o = p.places.shift();
          p.discard.push(o);
          say(`made room: ${D[o.id].n} goes to the discard pile`, p, '');
        }
      }
    }
    if (isGear(c.id) && !p.dead) equip(p, c);
    if (c.turnInto) {
      c.id = c.turnInto;
      c.turnInto = 0;
      say('the Hookah Caterpillar became a Butterfly', p, 'combo');
    }
    drain();
    return true;
  };
  g.buy = (p, c) => {
    const f = find(c);
    if (!f || p.dead || g.ask.length || D[c.id].h || g.cantBuy(p)) return false;
    const k = g.price(p, c);
    if (p.T.pow < k) return false;
    p.T.pow -= k;
    p.T.off = 0;
    p.T.bought = (p.T.bought || 0) + 1;
    g.bought = (g.bought || 0) + 1;
    g.rows[f[0]].splice(f[1], 1);
    const d = D[c.id];
    g.stats.buys[c.id] = (g.stats.buys[c.id] || 0) + 1;
    say(`bought ${d.n}`, p, 'buy');
    fire(p, 'bu');
    if (g.rows[f[0]].some((m) => kindOf(m) == 'flytrap')) api(p, c).hurt(1);
    if (out('scratchq') && p.T.bought == 1) {
      api(p, c).hurt(3);
      say('paid Old Scratch 3 life', p, 'hit');
    }
    if (out('fafnir')) {
      api(p, c).hurt(2);
      say('paid Fafnir 2 life', p, 'hit');
    }
    if (isGear(c.id) && p.T.gearOff) {
      p.hand.push(c);
      p.T.gearOff = 0;
    } else if (p.T.toHand) {
      p.T.toHand--;
      p.hand.push(c);
    } else p.discard.push(c);
    refill();
    drain();
    return true;
  };
  g.fight = (p, m) => {
    if (p.dead || g.ask.length || !g.canFight(p, m)) return false;
    const d = D[m.id],
      q = g.need(p, m);
    p.T.atks++;
    if (out('frogs')) p.life = Math.max(1, p.life - 1);
    if (q.hp <= 6 && !p.T.small && p.weapons.some((w) => D[w.id].small)) {
      p.T.small = 1;
      p.T.atks--;
    }
    if (D[m.id].fin) {
      const n = Math.min(q.total, g.hp(m)),
        pt = Math.min(RULE.maxHit, Math.floor(((p.dealt || 0) + n) / RULE.hitPer) - Math.floor((p.dealt || 0) / RULE.hitPer));
      m.dmg = (m.dmg || 0) + n;
      if (m.mk) m.mk[p.i] = 0;
      p.T.str = p.T.pow = 0;
      p.points += pt;
      p.dealt = (p.dealt || 0) + n;
      p.finP = (p.finP || 0) + pt;
      say(`hit ${d.n} for ${n} and scored ${pt}. ${p.dealt} total`, p, 'kill');
      if (g.hp(m) <= 0) {
        p.points += RULE.blow;
        p.finP += RULE.blow;
        p.saga.push(`${H[p.hero.id].n} struck the last blow.`);
        p.captured.push(m.id);
        say(`landed the last hit for ${RULE.blow} more points`, p, 'kill');
        g.final = null;
        g.over = { win: 1 };
      }
      return true;
    }
    let need = Math.max(0, q.hp - q.bonus);
    const s = m.id == 'nemeanb' ? 0 : Math.min(need, p.T.str);
    p.T.str -= s;
    need -= s;
    p.T.pow -= need;
    if (m != g.boss) {
      const f = find(m);
      g.rows[f[0]].splice(f[1], 1);
    }
    m.up = m.us = 0;
    m.mk = null;
    let pts = d.v + (m.b || 0) + (m.hoard || 0) + (m.act || 0);
    if (m.held && m.held.length) {
      p.discard.push(...m.held);
      say(`took back ${m.held.map((c) => D[c.id].n).join(', ')}`, p, '');
      m.held = null;
    }
    if (g.ev && g.ev.id == 'rush' && !g.ev.used) {
      g.ev.used = 1;
      pts += 3;
    }
    if (d.k == 'villain' && out('whaleb') && !g.final) {
      const w = g.boss && g.boss.id == 'whaleb' ? g.boss : {};
      w.bank = w.bank || {};
      w.bank[p.i] = (w.bank[p.i] || 0) + pts;
      say(`fed ${pts} point${pts > 1 ? 's' : ''} to Leviathan`, p, 'hit');
      pts = 0;
    }
    m.hoard = 0;
    if (m.bank) spill(m);
    g.lastCap = p.i;
    {
      const all = 'WFL'.split('').flatMap((t) => g.rows[t]),
        b = all.find((o) => kindOf(o) == 'manager'),
        q = all.some((o) => kindOf(o) == 'group') && sorted()[g.players.length - 1];
      if (b && pts > 0) {
        pts--;
        b.hoard = (b.hoard || 0) + 1;
      }
      if (q && q != p) {
        q.points++;
        say('got a point from the Group Project without helping', q, 'pt');
      }
    }
    p.points += pts;
    p.capP = (p.capP || 0) + pts;
    p.captured.push(m.id);
    gain(p, d.k == 'boss' ? 3 : d.mn ? 2 : 1);
    g.stats.kills[m.id] = (g.stats.kills[m.id] || 0) + 1;
    say(`captured ${d.n} for ${pts} point${pts == 1 ? '' : 's'}`, p, 'kill');
    for (const o of [...p.play, ...fixed(p), p.hero]) {
      const e = E(o);
      if (e.kill) e.kill(api(p, o));
    }
    p.T.caps = (p.T.caps || 0) + 1;
    fire(p, 'at');
    fire(p, 'ca');
    if (d.k == 'boss') {
      const id = LOOT[m.id][m.form],
        last = m.form >= LOOT[m.id].length - 1;
      p.loot = (p.loot || 0) + 1;
      g.beatBy = p.i;
      g.bossesDown++;
      p.discard.push(mk(id));
      say(`won ${D[id].n}`, p, 'buy');
      p.saga.push(`${H[p.hero.id].n} beat ${d.n} in round ${g.round} and took ${D[id].n}.`);
      if (last) {
        const l = g.treasure.splice(0, 2).map(mk);
        if (l.length)
          ask(
            p,
            `${d.n} is gone for good. Pick a treasure too`,
            () => l,
            (c) => {
              const o = c || l[0];
              p.hand.push(o);
              g.treasure.push(...l.filter((z) => z != o).map((z) => z.id));
              say(`took ${D[o.id].n}`, p, 'buy');
            },
            'best',
            0,
          );
        nextBoss();
      } else {
        setForm(m, m.form + 1);
        m.rest = m.id == 'rasp' ? 0 : 1;
      }
    } else {
      m.b = 0;
      g.ask.push({
        p,
        title: `${d.n} is yours. What now?`,
        foe: m,
        want: 'spoils',
        list: () => [
          {
            o: 'recruit',
            t: 'Recruit',
            x: `It joins your deck and starts in your discard pile. When you draw it: ${d.p ? `+${d.p} power. ` : ''}${d.x}`,
          },
          { o: 'loot', t: 'Loot', x: 'Draw 2 cards and heal 1. The enemy goes to the scrap pile, and could turn up again later.' },
          { o: 'ransom', t: 'Ransom', x: '+2 power right now. The enemy goes to the scrap pile, and could turn up again later.' },
        ],
        fn: (c) => {
          const o = c.o;
          if (o == 'recruit') {
            (p.hero.id == 'fungusc' ? p.hand : p.discard).push(m);
            say(`recruited ${d.n}`, p, '');
          } else {
            g.scrapped++;
            g.grave.push(m);
            if (o == 'loot') {
              api(p, m).draw(2);
              api(p, m).heal(1);
              say('took the loot: drew 2 cards', p, '');
            } else {
              p.T.pow += 2;
              say('took a ransom: +2 power', p, '');
            }
          }
        },
      });
    }
    refill();
    drain();
    return true;
  };
  g.flips = (p) => 1 + (p.dead ? 0 : [...gearOf(p), p.hero].reduce((n, c) => n + (E(c).flips || 0), 0)) - p.T.flips;
  g.canFlip = (p, t) =>
    !p.dead &&
    !g.ask.length &&
    g.flips(p) > 0 &&
    !out('quick') &&
    g.rows[t].length < RULE.laneMax &&
    (g.decks[t].length > 0 || g.grave.some((c) => NK[t].includes(c.id)));
  g.flip = (p, t) => {
    if (!g.canFlip(p, t)) return false;
    const c = top(t);
    if (!c) return false;
    p.T.flips++;
    fire(p, 'fl');
    toughen(c);
    g.rows[t].push(c);
    if (kindOf(c) == 'train') c.fuse = 3;
    const d = D[c.id];
    if (d.h) {
      if (d.k == 'villain') c.b = (c.b || 0) + 1;
      if (g.round == 1) {
        say(`flipped ${d.n}`, p, 'flipped');
      } else {
        say(`flipped ${d.n} and it went for them`, p, 'flipped');
        strike(c, p);
      }
    } else say(`flipped ${d.n}`, p, 'flipped');
    drain();
    return true;
  };
  g.canLS = (p) => !g.over && !g.ask.length && !p.dead && !p.T.ls && !!p.hero && (!!g.final || (p.hero.age || 0) >= 2);
  g.lastStand = (p) => {
    if (!g.canLS(p)) return false;
    p.T.ls = 1;
    g.stats.ls++;
    const n = attackBase(p) + (E(p.hero).ls || 0);
    p.T.str += n;
    p.T.xatk++;
    say(`Last Stand! ${H[p.hero.id].n} gets +${n} attack, one more attack, and won't see tomorrow`, p, 'die');
    return true;
  };
  g.me = () => g.players[g.turn];
  g.endTurn = () => {
    if (g.over || g.ask.length) return;
    const p = g.me();
    if (p.T.made > (p.best || 0)) {
      p.best = p.T.made;
      p.bestR = g.round;
    }
    p.combos = (p.combos || 0) + Object.keys(p.T.x || {}).length;
    if (p.T.ls && !p.dead) fall(p);
    p.kept = 0;
    if (!p.dead)
      for (const o of fixed(p)) {
        const k = Math.min(E(o).store || 0, p.T.pow - p.kept);
        if (k > 0) {
          p.kept += k;
          say(`left ${k} power behind ${D[o.id].n} for next turn`, p, '');
        }
      }
    for (const c of p.play) c.tw = 0;
    for (const c of p.places) c.tw = 0;
    if (p.hero) p.hero.tw = 0;
    p.prev = [...p.play, ...(p.T.also || [])];
    p.prevX = p.T.x || {};
    p.discard.push(...p.play, ...p.hand);
    p.play = [];
    p.hand = [];
    draw(p, RULE.hand - (g.final ? 1 : 0) - (out('update') || out('emperb') ? 1 : 0) + (p.perk == 'cards' && !p.dead ? 1 : 0));
    g.between = 1;
    refill();
    g.done++;
    if (g.done == g.players.length) {
      g.done = 0;
      g.round++;
      newRound();
      if (g.over) return;
    }
    g.turn = (g.first + g.done) % g.players.length;
    begin();
  };
  const setForm = (m, f) => {
    const x = g.threat(),
      d = D[m.id];
    m.form = f;
    m.wait = 0;
    m.held = null;
    m.hoard = 0;
    const aim =
      (RULE.bossBase + (d.h - 14) * 0.5 + RULE.bossForm * f + x * x * RULE.bossX2 + x * RULE.bossX1) * (m.id == 'colossus' || m.id == 'nemeanb' ? 0.68 : 1);
    m.up = Math.round(aim) - d.h;
    m.us = Math.round(x * RULE.bossHitX) - 1;
    m.act = Math.round(RULE.bossPts + RULE.bossPtsForm * f) - d.v;
    m.mk = null;
  };
  const nextBoss = () => {
    const old = g.boss;
    if (old && old.bank) spill(old);
    if (old && old.held) {
      g.grave.push(...old.held);
      old.held = null;
    }
    const id = g.bossQ.shift();
    g.boss = null;
    if (!id) return;
    const m = mk(id);
    if (id == 'customer') m.tag = g.threads[(rnd() * g.threads.length) | 0];
    setForm(m, 0);
    m.rest = old ? 1 : 0;
    g.boss = m;
    say(`BOSS: ${D[id].n} is out. Beat it to win ${D[LOOT[id][0]].n}`, null, 'flip');
  };
  // bosses strike every other round
  const bossHits = (n) => n > 1 && (n % 2 == 0 || (!!g.boss && (g.boss.id == 'sharkq' || g.boss.id == 'ghosttr')));
  g.bossHits = bossHits;
  const spill = (m) => {
    for (const i in m.bank || {}) {
      if (m.bank[i]) {
        g.players[i].points += m.bank[i];
        say(`got ${m.bank[i]} point${m.bank[i] > 1 ? 's' : ''} back out of Leviathan`, g.players[i], 'pt');
      }
    }
    m.bank = null;
  };
  const gain = (p, n) => {
    if (p.dead) return;
    p.xp += n;
    while (p.lvl < 3 && p.xp >= RULE.lvl[p.lvl]) {
      p.lvl++;
      p.life += 2;
      p.T.str++;
      say(`reached level ${p.lvl} with ${H[p.hero.id].n}${p.lvl == 2 ? ', and gets one more attack each turn' : ''}`, p, 'combo');
      if (p.lvl == 3)
        g.ask.push({
          p,
          title: `Level 3! Choose a power for ${H[p.hero.id].n}`,
          want: 'level',
          list: () => [
            { o: 'attack', t: 'Relentless', x: 'One more attack every turn.' },
            { o: 'cards', t: 'Quick thinker', x: 'Hold one more card every turn.' },
            { o: 'slots', t: 'Pack mule', x: 'One more weapon slot and one more armor slot.' },
          ],
          fn: (c) => {
            p.perk = c.o;
            say(`chose ${c.t}`, p, '');
          },
        });
    }
  };
  // enemies that turn up later in the game are tougher and worth more
  const toughen = (m) => {
    if (D[m.id].k == 'villain') {
      const x = g.threat();
      m.up =
        (m.up || 0) +
        Math.round(x * x * RULE.foeX2 + x * RULE.foeX1) +
        (kindOf(m) == 'rumpel' ? 6 + Math.round(x * 1.2) : ['vamp', 'meter', 'locust', 'tax'].includes(kindOf(m)) ? 2 : 0);
      m.us = (m.us || 0) + Math.round(x / RULE.hitDiv);
      m.b = (m.b || 0) + Math.floor(x / RULE.bDiv);
    }
  };
  const refill = () => {
    for (const t of 'WFL')
      while (g.rows[t].filter((c) => D[c.id].k != 'boss').length < 3) {
        const nf = foesOut().length,
          at =
            nf < RULE.minFoes
              ? g.decks[t].findIndex((m) => D[m.id].h)
              : nf >= RULE.maxFoes || g.rows[t].filter((m) => D[m.id].h).length > 1
                ? g.decks[t].findIndex((m) => !D[m.id].h)
                : -1,
          back = nf < RULE.minFoes && at < 0 ? g.grave.findIndex((m) => D[m.id].k == 'villain' && D[m.id].t == t) : -1,
          c = back >= 0 ? g.grave.splice(back, 1)[0] : at > 0 ? g.decks[t].splice(at, 1)[0] : top(t);
        if (back >= 0) Object.assign(c, { b: 0, us: 0, up: 0, age: 0, hoard: 0, mk: null });
        if (!c) break;
        toughen(c);
        g.rows[t].push(c);
        if (kindOf(c) == 'train') c.fuse = 3;
        if (D[c.id].h) arrive(c);
      }
  };
  const live = () => g.players.filter((p) => !p.dead),
    gone = (t, m) => {
      const i = g.rows[t].indexOf(m);
      if (i >= 0) g.rows[t].splice(i, 1);
      g.grave.push(m);
    };
  const nm = (q) => (q.n == 'You' ? 'you' : q.n),
    pass = (p, c, q) => {
      p.hand.splice(p.hand.indexOf(c), 1);
      q.hand.push(c);
    },
    nextP = (p) => g.players[(p.i + 1) % g.players.length],
    sorted = () => g.players.slice().sort((a, b) => b.points - a.points),
    pricey = (l) => l.slice().sort((a, b) => (D[b.id].c || 0) - (D[a.id].c || 0))[0];
  const passOne = () => {
    const l = g.players.filter((p) => p.hand.length).map((p) => [p, p.hand[(rnd() * p.hand.length) | 0]]);
    for (const [p, c] of l) {
      pass(p, c, nextP(p));
      say(`gave ${D[c.id].n} to ${nm(nextP(p))}`, p, '');
    }
  };
  const step = (m, x) => Math.min(x, Math.max(1, m.age || 1));
  const tick = {
    grudge: (m, t, n) => {
      const p = g.players[g.lastCap];
      if (p && !p.dead) {
        say(`${n} remembers who captured something last`, null, 'flip');
        strike(m, p);
      }
    },
    hermit: (m, t, n) => {
      const l = g.players.map((p) => p.armor.shift());
      if (!l.some(Boolean)) return;
      say(`${n} makes everyone pass a piece of armor along`, null, 'flip');
      l.forEach((c, i) => {
        if (c) {
          const q = nextP(g.players[i]);
          if (q.armor.length < slots(q, 'armor')) q.armor.push(c);
          else q.discard.push(c);
        }
      });
    },
    fates: (m, t, n) => {
      for (const p of g.players)
        if (p.deck.length) {
          const c = p.deck.pop();
          g.grave.push(c);
          say(`lost ${D[c.id].n} for good. Snip`, p, 'hit');
        }
    },
    boggart: (m, t, n) => {
      for (const p of live()) {
        const l = gearOf(p);
        if (!l.length) continue;
        const c = l[(rnd() * l.length) | 0],
          z = p.weapons.includes(c) ? p.weapons : p.armor;
        z.splice(z.indexOf(c), 1);
        p.deck.push(c);
        shuf(p.deck);
        say(`lost ${D[c.id].n} somewhere in your deck`.replace('your', p.i ? 'their' : 'your'), p, 'hit');
      }
    },
    krakatoa: (m) => {
      for (const t of 'WFL') {
        const c = pricey(g.rows[t].filter((c) => !D[c.id].h));
        if (c) {
          gone(t, c);
          say(`Krakatoa burned ${D[c.id].n}`, null, 'flip');
        }
      }
    },
    customer: (m) => {
      m.tag = g.threads[(rnd() * g.threads.length) | 0];
      say(`${D.customer.n} demands ${m.tag}`, null, 'flip');
    },
    honk: (m, t, n) => {
      for (const p of live()) {
        const c = pricey(p.hand);
        if (c && D[c.id].c) {
          p.hand.splice(p.hand.indexOf(c), 1);
          p.discard.push(c);
          say(`dropped ${D[c.id].n} when ${n} honked`, p, 'hit');
        }
      }
    },
    spam: (m, t, n) => {
      for (const p of g.players) p.discard.push(mk('bad'));
      say(`${n} sent everybody a Knot`, null, 'flip');
    },
    meter: (m, t, n) => {
      for (const o of foesOut()) if (o != m) o.up = (o.up || 0) + step(m, 3);
      say(`${n} made every other enemy ${step(m, 3)} tougher`, null, 'flip');
    },
    tumble: (m, t, n) => {
      if (!g.players.some((p) => p.places.length)) return;
      const l = g.players.map((p) => p.places);
      g.players.forEach((p) => {
        nextP(p).places = l[p.i];
      });
      say(`${n} moved everybody's places along`, null, 'flip');
    },
    krampus: (m, t, n) => {
      const p = sorted()[0];
      if (p.points > 0 && p.hand.length) {
        const l = [];
        for (let i = 0; i < 2 && p.hand.length; i++) {
          const c = p.hand.splice((rnd() * p.hand.length) | 0, 1)[0];
          p.discard.push(c);
          l.push(D[c.id].n);
        }
        say(`dropped ${l.join(' and ')} because of ${n}`, p, 'hit');
      }
    },
    ants: (m, t, n) => {
      say(`${n} pass the plates`, null, 'flip');
      passOne();
    },
    magpie: (m, t, n) => {
      const l = sorted(),
        a = l[0],
        b = l[l.length - 1],
        c = pricey(a.hand);
      if (a.points > b.points && c && D[c.id].c) {
        pass(a, c, b);
        say(`lost ${D[c.id].n} to ${nm(b)}`, a, 'hit');
      }
    },
    scream: (m, t, n) => {
      const p = live()
        .filter((p) => p.armor.length)
        .sort((a, b) => defense(b) - defense(a))[0];
      if (p) {
        const c = p.armor.pop();
        p.discard.push(c);
        say(`lost ${D[c.id].n} to ${n}. It's in the discard pile`, p, 'hit');
      }
    },
    gale: (m) => {
      const l = g.players.map((p) => p.hand);
      g.players.forEach((p) => {
        nextP(p).hand = l[p.i];
      });
      say('Typhon blew every hand one seat over', null, 'flip');
    },
    wolf: (m, t, n) => {
      if ((m.us || 0) < 3) {
        m.up = (m.up || 0) + 2;
        m.us = (m.us || 0) + 1;
        say(`${n} grows`, null, 'flip');
      }
      if (m.age >= RULE.angryAt) strike(m);
    },
    shark: (m, t, n) => {
      const p = live().sort((a, b) => a.life - b.life)[0];
      if (p) {
        say(`${n} smells blood`, null, 'flip');
        strike(m, p);
      }
    },
    locust: (m, t, n) => {
      for (let z = 0; z < step(m, 3); z++) {
        const c = g.rows[t].filter((c) => !D[c.id].h).sort((a, b) => D[a.id].c - D[b.id].c)[0];
        if (c) {
          gone(t, c);
          say(`${n} ate ${D[c.id].n}`, null, 'flip');
        }
      }
    },
    hippo: (m, t, n) => {
      if ((m.age || 0) % 2 == 0) {
        say(`${n} tramples everyone`, null, 'flip');
        strike(m);
      }
    },
    train: (m, t, n) => {
      m.fuse = (m.fuse || 3) - 1;
      if (m.fuse <= 0) {
        m.us = (m.us || 0) + 3;
        say(`${n} crashes into everyone`, null, 'flip');
        strike(m);
        m.us = 0;
        gone(t, m);
      } else say(`${n} crashes in ${m.fuse}`, null, 'flip');
    },
    madsci: (m, t) => {
      if (g.rows[t].length < RULE.laneMax) {
        g.rows[t].push(mk('bot'));
        say(`${D.madsci.n} built another robot`, null, 'flip');
      }
    },
    gremlin: (m, t, n) => {
      const p = live()
        .filter((p) => p.weapons.length)
        .sort((a, b) => attackBase(b) - attackBase(a))[0];
      if (p) {
        const c = p.weapons.pop();
        p.discard.push(c);
        say(`lost ${D[c.id].n} to ${n}. It's in the discard pile`, p, 'hit');
      }
    },
    rumpel: (m, t, n) => {
      const k = step(m, 99);
      let got = 0;
      for (const p of g.players) {
        const x = Math.min(k, p.points);
        if (x > 0) {
          p.points -= x;
          got += x;
          say(`lost ${x} point${x > 1 ? 's' : ''} to ${n}`, p, 'hit');
        }
      }
      m.took = (m.took || 0) + got;
      m.hoard = Math.floor(m.took / 2);
      say(`${n} will take ${k + 1} from everyone next round`, null, 'flip');
    },
    vamp: (m, t, n) => {
      const k = step(m, 4);
      say(`${n} drains everyone for ${k}`, null, 'flip');
      for (const p of live()) {
        p.life -= k;
        p.wound = 1;
        if (p.life <= 0) fall(p, n);
      }
    },
    kraken: (m) => {
      let b = null;
      for (const t of 'WFL') for (const c of g.rows[t]) if (!D[c.id].h && (!b || D[c.id].c > D[b[1].id].c)) b = [t, c];
      if (b && (m.held = m.held || []).length < 4) {
        g.rows[b[0]].splice(g.rows[b[0]].indexOf(b[1]), 1);
        m.held.push(b[1]);
        say(`The Kraken grabbed ${D[b[1].id].n}`, null, 'flip');
      }
    },
    wormq: () => {
      for (const p of g.players) {
        const c = p.places.shift();
        if (c) {
          p.discard.push(c);
          say(`lost ${D[c.id].n} to the Sandworm. It's in the discard pile`, p, 'hit');
        }
      }
    },
    plagueq: () => {
      for (const p of g.players) p.discard.push(mk('bad'));
      say('The Rat King gave everybody a Knot', null, 'flip');
    },
    locustq: () => {
      const p = sorted()[0],
        c = pricey(p.discard.filter((c) => D[c.id].c && !D[c.id].tr));
      if (c) {
        p.discard.splice(p.discard.indexOf(c), 1);
        g.grave.push(c);
        say(`lost ${D[c.id].n} to the Locust King`, p, 'hit');
      }
    },
    bomberq: (m) => {
      if (m.wait != 2) return;
      say("The Mad Bomber's bomb went off", null, 'flip');
      for (const p of g.players) {
        if (p.dead) continue;
        if (p.shield > 0) {
          p.shield--;
          say('blocked the bomb with a shield', p, 'block');
          continue;
        }
        p.life = Math.max(0, p.life - 6);
        say('took 6 from the bomb', p, 'hit');
        if (p.life <= 0) fall(p, 'the bomb');
      }
    },
    ringmq: () => {
      const l = g.players.map((p) => (p.hand.length ? p.hand.splice((rnd() * p.hand.length) | 0, 1)[0] : null));
      g.players.forEach((p) => {
        const c = l[p.i];
        if (c) nextP(p).hand.push(c);
      });
      say('The Ringmaster passed a card from every hand to the next player', null, 'flip');
    },
    osirisq: () => {
      const l = sorted(),
        a = l[0],
        b = l[l.length - 1],
        k = Math.min(2, a.points);
      if (a != b && k && a.points > b.points) {
        a.points -= k;
        b.points += k;
        say(`paid ${k} to ${b.n == 'You' ? 'you' : b.n} on the scales of Osiris`, a, 'pt');
      }
    },
    redq: () => {
      for (const p of g.players) if (!p.dead) p.life = Math.max(1, p.life - 2);
      say('The Red Death took 2 life from everybody', null, 'flip');
    },
    hydrab: (m, t, n) => {
      m.up = (m.up || 0) + 4;
      m.us = (m.us || 0) + 1;
      say('The Hydra grew another head', null, 'flip');
    },
    dragon: (m) => {
      let n = 0;
      const k = Math.max(1, m.wait || 1);
      for (const p of g.players) {
        const x = Math.min(k, p.points);
        p.points -= x;
        n += x;
      }
      m.hoard = (m.hoard || 0) + n;
      if (n) say(`The Last Dragon took ${n} point${n > 1 ? 's' : ''} for its hoard`, null, 'flip');
    },
  };
  // things that happen once and change one round
  const last = () => sorted()[g.players.length - 1];
  const HAP = {
    sale: () => {},
    dryer: () => {},
    picnic: () => {},
    cross: () => {},
    meet: () => {
      for (const p of g.players) draw(p, 2);
    },
    clock13: () => {},
    anvil: () => {},
    rush: () => {},
    seeds: () => {
      const p = last(),
        c = pricey(
          'WFL'
            .split('')
            .flatMap((t) => g.rows[t])
            .filter((c) => !D[c.id].h),
        );
      if (c) {
        g.rows[find(c)[0]].splice(find(c)[1], 1);
        p.hand.push(c);
        say(`got ${D[c.id].n} for free`, p, 'buy');
      }
    },
    queue: () => {
      g.first = last().i;
      say('will go first this round', last(), 'hero');
    },
    rain: () => {
      for (const p of g.players) {
        const c = pricey(p.discard);
        if (c && D[c.id].c) {
          p.discard.splice(p.discard.indexOf(c), 1);
          p.hand.push(c);
          say(`got ${D[c.id].n} back`, p, '');
        }
      }
    },
    nap: () => {
      g.nap = g.round + 1;
    },
    soup: () => {
      for (const p of live()) p.life = Math.min(hL(p), p.life + 4);
    },
    audit: () => {
      const l = sorted();
      if (l[0].points > l[l.length - 1].points) {
        const n = Math.min(3, l[0].points);
        l[0].points -= n;
        l[l.length - 1].points += n;
        say(`paid ${nm(l[l.length - 1])} ${n} points`, l[0], 'hit');
      }
    },
    trend: () => {
      g.ev.tag = g.threads[(rnd() * g.threads.length) | 0];
    },
    puff: () => {
      for (const p of g.players)
        for (const z of ['hand', 'discard', 'deck']) {
          const c = p[z].find((c) => c.id == 'bad') || (z == 'deck' && null);
          if (c) {
            p[z].splice(p[z].indexOf(c), 1);
            g.grave.push(c);
            say('lost a Knot for good', p, '');
            break;
          }
        }
    },
    sweep: () => {
      for (const t of 'WFL') {
        g.grave.push(...g.rows[t].filter((c) => !D[c.id].h));
        g.rows[t] = g.rows[t].filter((c) => D[c.id].h);
      }
    },
    bill: () => {
      for (const p of live())
        if (gearOf(p).length > 3 && p.hand.length) {
          const c = p.hand.splice((rnd() * p.hand.length) | 0, 1)[0];
          p.discard.push(c);
          say(`dropped ${D[c.id].n}`, p, 'hit');
        }
    },
    chair: () => {
      const p = last();
      draw(p, 2);
      say('drew 2 extra cards', p, '');
    },
    squir: () => passOne(),
    blow: () => {
      for (const m of foesOut()) m.up = Math.max(1 - D[m.id].h, (m.up || 0) - 3);
    },
    wanted: () => {
      for (const m of foesOut()) if (D[m.id].k == 'villain') m.b = (m.b || 0) + 2;
    },
    tide: () => {
      for (const p of g.players) {
        p.discard.push(...p.places);
        p.places = [];
      }
    },
    crabs: () => {
      const l = g.players.map((p) => p.weapons.shift());
      l.forEach((c, i) => {
        if (c) {
          const q = nextP(g.players[i]);
          if (q.weapons.length < slots(q, 'weapon')) q.weapons.unshift(c);
          else q.discard.push(c);
          say(`passed ${D[c.id].n} to ${nm(q)}`, g.players[i], '');
        }
      });
    },
    donuts: () => {
      const l = sorted()[0];
      for (const p of live()) if (p != l) p.life = Math.min(hL(p), p.life + 5);
    },
    casual: () => {
      for (const p of g.players) {
        const c = p.armor.pop();
        if (c) p.discard.push(c);
        draw(p, 2);
      }
    },
    surge: () => {},
    drill: () => {
      for (const p of g.players) {
        const n = p.hand.length;
        p.discard.push(...p.hand);
        p.hand = [];
        draw(p, Math.max(5, n));
      }
    },
    frogs: () => {
      for (const p of g.players) p.discard.push(mk('frog1'), mk('frog1'));
    },
    gods: () => {
      const l = live();
      if (!l.length) return;
      const p = l[(rnd() * l.length) | 0];
      g.ev.who = p.i;
      p.life = Math.max(1, p.life - 3);
      say('got noticed by the gods', p, 'hit');
    },
    swans: () => {},
    pool: () => {
      for (const p of g.players) p.points++;
    },
    shields: () => {
      for (const p of live()) p.shield = Math.min(RULE.shieldMax, (p.shield || 0) + 1);
    },
  };
  const order = (d) => {
    const m = foesNow().find((o) => o.id == 'customer');
    return !m || !m.tag || d.t == 'N' ? 0 : d.tags.includes(m.tag) ? 2 : -9;
  };
  const evPow = (d) => {
    const e = g.ev;
    if (!e) return 0;
    return e.id == 'picnic' && d.tags.some((t) => t == 'Fire' || t == 'Feast') ? 1 : e.id == 'trend' && d.tags.includes(e.tag) ? 1 : 0;
  };
  g.evQ = shuf(Object.keys(EV));
  const happen = () => {
    if (g.final) return;
    const id = g.evQ.pop();
    if (!id) return;
    g.ev = { id };
    HAP[id]();
    g.ev.x = EV[id][1].replace('TAG', g.ev.tag || '');
    g.ev.n = EV[id][0];
    g.log.splice(evAt, 0, { s: `${g.ev.n}: ${g.ev.x}`, p: -1, k: 'flip' });
  };
  let evAt = 0;
  g.stir = (p, c) =>
    g
      .ears(p)
      .filter(
        (o) =>
          o != c &&
          (o.fz || 0) < RULE.earMax &&
          ((EARS[o.id] || (E(o).ear ? Object.keys(E(o).ear) : [])).some((e) => (MAKES[c.id] || []).includes(e) && !(e == 'ge' && !isGear(c.id))) ||
            (E(o).w &&
              (LIKES[o.id] || []).some((t) => t[0] != '=' && t[0] != '@' && t[0] != '#' && tagsOf(c).includes(t)) &&
              !(E(o).w && o.once && /first/.test(E(o).x || '')))),
      );
  g.ears = (p) =>
    [p.hero, ...fixed(p), ...p.play].filter((o) => {
      const e = E(o);
      return e.ear || e.w || e.kill;
    });
  const riddle = () => {
    const l = X.filter(
      (x) =>
        g.named.includes(x.id) &&
        !g.found[x.id] &&
        x.need.every((n) => !n.includes('#') || n.split('|').some((q) => q[0] != '#' || g.dealt.has(q.slice(1)))),
    );
    g.riddle = l.length ? l[(rnd() * l.length) | 0].id : null;
  };
  // the player in last place gets the first shot at a new boss
  const underdog = () => {
    const l = g.players.slice().sort((a, b) => a.points - b.points || b.i - a.i);
    if (!g.final && g.round == RULE.bossRounds[0]) {
      say('will go first against it', g.players[g.first], 'hero');
      return;
    }
    const p = l[0];
    g.first = p.i;
    say('will go first against it, from last place', p, 'hero');
  };
  const FTICK = {
    paler: () => {
      const l = g.players.filter((p) => !p.dead).sort((a, b) => a.life - b.life || b.points - a.points);
      if (l.length) fall(l[0], 'taken by the Pale Rider');
    },
    devour: (m) => {
      const t = 'WFL'.split('').sort((a, b) => g.rows[b].filter((c) => !D[c.id].h).length - g.rows[a].filter((c) => !D[c.id].h).length)[0],
        l = g.rows[t].filter((c) => !D[c.id].h);
      if (!l.length) return;
      g.rows[t] = g.rows[t].filter((c) => D[c.id].h);
      g.grave.push(...l);
      const h = Math.min(m.dmg || 0, RULE.eats * l.length);
      m.dmg = (m.dmg || 0) - h;
      say(`The World Eater ate ${l.length} ${TN[t]} card${l.length > 1 ? 's' : ''} and healed ${h}`, null, 'flip');
    },
    echidna: () => {
      for (const t of 'WFL') {
        const j = g.decks[t].findIndex((c) => D[c.id].k == 'villain');
        if (j < 0 || g.rows[t].length >= RULE.laneMax) continue;
        const c = g.decks[t].splice(j, 1)[0];
        toughen(c);
        if (kindOf(c) == 'train') c.fuse = 3;
        g.rows[t].push(c);
        say(`${D[c.id].n} crawled into the ${TN[t]} row`, null, 'flip');
      }
    },
  };
  const weak = () => g.players.filter((q) => !q.dead).sort((a, b) => a.life - b.life)[0];
  const newRound = () => {
    g.bought = 0;
    g.between = 1;
    g.ev = null;
    evAt = g.log.length;
    const nap = g.nap == g.round;
    if (g.beatBy != null) {
      g.first = (g.beatBy + 1) % g.players.length;
      g.beatBy = null;
    }
    if (g.boss) {
      const m = g.boss,
        d = D[m.id];
      if (m.rest) m.rest = 0;
      else {
        m.wait++;
        if (m.wait >= RULE.bored) {
          say(`${d.n} got tired of waiting and left`, null, 'flip');
          nextBoss();
          g.boss.rest = 0;
        } else if (!nap) {
          if (tick[m.id]) tick[m.id](m, d.t, d.n);
        }
      }
      if (g.boss == m && !nap && bossHits(g.round)) {
        say(`${d.n} strikes`, null, 'flip');
        strike(m, m.id == 'sharkq' ? weak() : null);
        if (m.id == 'redb') {
          say(`${d.n} comes around again`, null, 'flip');
          strike(m);
        }
      }
    }
    for (const t of 'WFL')
      for (const m of [...g.rows[t]]) {
        const d = D[m.id];
        if (!d.h) continue;
        m.age = (m.age || 0) + 1;
        if (d.k == 'villain') m.b = Math.min(RULE.bountyMax + 2, (m.b || 0) + 1);
        const kz = kindOf(m);
        if (nap) continue;
        for (let z = 0; z < (d.k == 'villain' && kz != 'monday' && out('monday') ? 2 : 1); z++)
          if (tick[kz] && g.rows[t].includes(m)) tick[kz](m, t, d.n);
        if (d.k == 'villain' && m.age >= RULE.angryAt && !CALM.includes(kz) && g.rows[t].includes(m)) {
          m.us = (m.us || 0) + (m.age < RULE.angryAt + RULE.angryMax ? 1 : 0);
          say(`${d.n} is angry and strikes everyone`, null, 'flip');
          strike(m);
        }
        if (d.k == 'boss') {
          say(`${d.n} strikes`, null, 'flip');
          strike(m, m.id == 'sharkq' ? weak() : null);
          if (m.id == 'redb') {
            say(`${d.n} comes around again`, null, 'flip');
            strike(m);
          }
        }
      }
    for (const t of 'WFL') {
      const j = g.rows[t].findIndex((c) => !D[c.id].h);
      if (g.round % RULE.drift == 0 && j >= 0) g.grave.push(g.rows[t].splice(j, 1)[0]);
    }
    if (g.final) {
      if (FTICK[g.finId]) FTICK[g.finId](g.final);
      strike(g.final);
      g.doom--;
      if (g.doom <= 0) {
        g.over = { win: 0 };
        say('Time ran out. Everybody loses', null, 'die');
        return;
      }
    } else if (g.round >= RULE.finalRound) {
      g.final = mk(g.finId);
      // the ending is as strong as the table made it
      g.final.us = Math.round(g.threat() * RULE.finHitX);
      g.final.up = Math.round(Math.max(0, g.threat() - RULE.finFrom) * RULE.finHpX * g.players.length);
      if (g.boss && g.boss.bank) spill(g.boss);
      if (g.boss && g.boss.held) g.grave.push(...g.boss.held);
      g.boss = null;
      g.doom = RULE.doom;
      say(`Here comes the ending: ${D[g.finId].n}. ${g.doom} rounds left to win`, null, 'flip');
      underdog();
    }
    if (g.final) g.weak = 'WFL'[g.round % 3];
    evAt = g.log.length;
    if (g.round > 2 && !RULE.bossRounds.includes(g.round)) happen();
    riddle();
    refill();
    g.between = 0;
  };
  const begin = () => {
    g.between = 0;
    const p = g.me();
    if (p.dead) {
      newTurnSafe(p);
      pickHero(p);
      drain();
    } else {
      newTurn(p);
      drain();
    }
  };
  const newTurnSafe = (p) => {
    p.T = { pow: 0, str: 0, made: 0, drew: 0, gearOff: 0, toHand: 0, ls: 0, flips: 0, atks: 0, xatk: 0, also: [], tri: 0, pure: {}, x: {} };
  };
  g.answer = (i) => {
    const q = g.ask[0];
    if (!q || (i < 0 && !q.opt)) return;
    const l = q.list();
    g.ask.shift();
    q.fn(i < 0 ? null : l[i]);
    drain();
  };
  g.rank = () => g.players.slice().sort((a, b) => b.points - a.points || (b.dealt || 0) - (a.dealt || 0) || b.captured.length - a.captured.length);
  const REW = [2, 3, 6];
  g.goal = (p) => {
    if (p.ch > 2) return null;
    const c = TALES[p.tale].ch[p.ch],
      q = c[1].split(':'),
      n = +q[q.length - 1],
      pl = p.T ? played(p) : [],
      own = () => g.own(p).filter((c) => D[c.id].h).length;
    const k = {
      T: () => pl.filter((c) => D[c.id].all || tagsOf(c).some((t) => q[1].split('+').includes(t))).length,
      K: () => pl.filter((c) => D[c.id].k == q[1]).length,
      P: () => p.T.made,
      D: () => new Set(pl.flatMap(tagsOf)).size,
      N: () => p.T.cards || 0,
      X: () => Object.keys(p.T.x || {}).length,
      x: () => (p.combos || 0) + (p == g.me() && !g.between ? Object.keys(p.T.x || {}).length : 0),
      c: () => p.captured.length,
      B: () => p.captured.filter((i) => D[i].k == 'boss').length,
      V: own,
      G: () => gearOf(p).length,
      L: () => p.places.length,
      S: () => p.stolen || 0,
      F: () => p.fallen,
      J: () => p.ban || 0,
    }[q[0]]();
    return {
      n: c[0],
      text: goalText(c[1]),
      have: Math.min(n, k || 0),
      need: n,
      pts: REW[p.ch],
      boon: p.ch ? D['bn_' + p.tale + p.ch].x : 'Draw 2 cards.',
    };
  };
  const tell = () => {
    if (g.over) return;
    for (const p of g.players) {
      let k = 0;
      for (let q; (q = g.goal(p)) && q.have >= q.need && k++ < 3;) {
        const c = p.ch++;
        p.points += q.pts;
        p.taleP = (p.taleP || 0) + q.pts;
        say(`finished chapter ${c + 1}, “${q.n}”, for ${q.pts} points${c ? `. From now on: ${q.boon}` : ''}`, p, 'combo');
        p.saga.push(c == 2 ? `And at last, “${q.n}”.` : `Then came “${q.n}”.`);
        if (c) p.boons.push(mk('bn_' + p.tale + c));
        else if (p == g.me() && !g.between && !p.dead) api(p, p.hero).draw(2);
      }
    }
  };
  for (const k of ['play', 'buy', 'fight', 'flip', 'lastStand', 'answer', 'endTurn']) {
    const f = g[k];
    g[k] = (...a) => {
      const o = f(...a);
      tell();
      if (!(v && v < 28)) drain(); // a chapter's two cards can empty the pile a question was about. Old saves answered that empty question
      return o;
    };
  }
  g.grows = (m) => {
    const a = (m.age || 0) + 1;
    return (
      {
        rumpel: ['Takes', a],
        vamp: ['Drains', Math.min(4, a)],
        meter: ['Toughens', Math.min(3, a)],
        locust: ['Eats', Math.min(3, a)],
        tax: ['Taxes', Math.min(4, a)],
      }[kindOf(m)] || null
    );
  };
  g.incoming = (p) => {
    if (p.dead) return { n: 0, l: [] };
    const top = Math.max(...g.players.map((q) => q.points)),
      lead = p.points == top && top > 0 && g.players.filter((q) => q.points == top).length == 1 ? g.grudge() : 0,
      df = defense(p),
      l = [],
      weakest = g.players.filter((q) => !q.dead).sort((a, b) => a.life - b.life)[0] == p;
    const hit = (m, x = 0) => {
      const n = Math.max(0, g.hits(m, p) + x + lead - df);
      if (n) l.push([D[m.id].n, n]);
    };
    if (g.boss && g.boss.id == 'bomberq' && g.boss.wait == 1 && !g.boss.rest) l.push(['The bomb', 6, 1]);
    if (g.boss && bossHits(g.round + 1) && g.nap != g.round + 1 && (g.boss.id != 'kidking' || lead) && (g.boss.id != 'sharkq' || weakest)) {
      hit(g.boss);
      if (g.boss.id == 'redb') hit(g.boss);
    }
    for (const t of 'WFL')
      for (const m of g.rows[t]) {
        const d = D[m.id],
          k = kindOf(m),
          age = (m.age || 0) + 1;
        if (g.nap == g.round + 1) continue;
        if (d.k == 'boss') {
          if (m.id != 'kidking' || lead) hit(m);
          if (m.id == 'redb') hit(m);
        } else if (d.k != 'villain') continue;
        else if (k == 'shark') {
          if (weakest) hit(m);
        } else if (k == 'grudge') {
          if (g.lastCap == p.i) hit(m);
        } else if (k == 'hippo') {
          if (age % 2 == 0) hit(m);
        } else if (k == 'train') {
          if ((m.fuse || 3) <= 1) hit(m, 3);
        } else if (k == 'wolf') {
          if (age >= RULE.angryAt) hit(m, (m.us || 0) < 3 ? 1 : 0);
        } else if (age >= RULE.angryAt) hit(m, age < RULE.angryAt + RULE.angryMax ? 1 : 0);
        if (k == 'vamp') l.push([d.n, Math.min(4, age), 1]);
      }
    if (g.final) hit(g.final);
    for (let i = p.shield || 0; i > 0; i--) {
      const j = l.findIndex((e) => !e[2]);
      if (j >= 0) l.splice(j, 1);
    }
    return { n: l.reduce((a, b) => a + b[1], 0), l };
  };
  g.defense = defense;
  g.attackBase = attackBase;
  g.gearOf = gearOf;
  g.first = g.turn = (rnd() * g.players.length) | 0;
  for (const p of g.players) {
    newTurnSafe(p);
    draw(p, RULE.hand + (p.i == g.first ? RULE.openBonus : 0));
  }
  for (const p of g.players) p.saga.push(`It began with ${H[p.hero.id].n}.`);
  riddle();
  nextBoss();
  newTurn(g.me());
  return g;
}
const matchCard = (id, s) => {
  const d = D[id];
  return s[0] == '#' ? id == s.slice(1) : s[0] == '@' ? d.t == s[1] || !!d.all : s[0] == '=' ? d.k == s.slice(1) : d.tags.includes(s);
};
const MADE = [
  ['dr', /draw (a|\d)/i],
  ['he', /\bheal/i],
  ['ba', /banish (a|\d)/i],
  ['st', /steal/i],
  ['sh', /a shield|shields/i],
  ['di', /from your discard/i],
  ['fl', /flip (one|two|three) extra/i],
  ['hu', /take \d+ damage|lose \d+ life/i],
  ['at', /one more attack/i],
];
const EARS = {},
  MAKES = {};
for (const id in D) {
  const d = D[id];
  if (d.k == 'boss') continue;
  if (d.ear) EARS[id] = Object.keys(d.ear);
  MAKES[id] = makesOf(d);
}
function makesOf(d) {
  const x = (d.x || '').replace(/(whenever|the first time) you [^:.]*/gi, ''),
    m = MADE.filter((e) => e[1].test(x)).map((e) => e[0]);
  if (!d.h) {
    if (d.k == 'ally') m.push('al');
    if (d.k == 'item') m.push('it');
    if (d.k == 'deed') m.push('de');
    if (d.k == 'weapon' || d.k == 'armor') m.push('ge');
  }
  if (d.c && d.c < 3) m.push('sm');
  if (d.c > 4) m.push('bg');
  return m;
}
const KIN = ['al', 'it', 'de', 'sm', 'bg', 'ge'],
  setsOff = (a, b) => {
    const l = (EARS[a] || []).filter((e) => (MAKES[b] || []).includes(e));
    return l.find((e) => !KIN.includes(e)) || l[0];
  };
// how well a card fits what a rival already owns
const fitScore = (id, own) => {
  let v = 0;
  for (const o of own) {
    const a = setsOff(id, o.id),
      b = setsOff(o.id, id);
    if (a) v += KIN.includes(a) ? 0.15 : 0.45;
    if (b) v += KIN.includes(b) ? 0.2 : 0.5;
  }
  return Math.min(4, v);
};
// why does card b go with card a? returns [{type:'likes'|'liked'|'combo', ...}]
function links(a, b) {
  const o = [];
  for (const l of LIKES[a] || [])
    if (matchCard(b, l)) {
      o.push({ type: 'likes', why: l });
      break;
    }
  if (!H[a] && D[b])
    for (const l of LIKES[b] || [])
      if (matchCard(a, l)) {
        o.push({ type: 'liked', why: l });
        break;
      }
  if (D[a])
    for (const x of X) {
      const ok = x.need.some(
        (s, i) => s.split('|').some((q) => matchCard(a, q)) && x.need.some((z, j) => j != i && z.split('|').some((q) => matchCard(b, q))),
      );
      if (ok && a != b) o.push({ type: 'combo', x });
    }
  return o;
}
// rivals: the simple one plays on Easy, the smart one on Normal and Hard
const BotEasy = {
  val(c, p) {
    const d = D[c.id];
    let v = (d.c || 0) + (d.v || 0) * 2;
    if (c.id == 'bad') return -5;
    if (c.id == 'grease') return 0;
    if (d.tr) v = 9;
    const own = p ? [...p.deck, ...p.hand, ...p.discard, ...p.play, ...p.places] : [];
    for (const t of d.tags || []) v += Math.min(1.5, 0.3 * own.filter((o) => D[o.id].tags.includes(t)).length);
    for (const x of X)
      if (
        x.need.some((s) => s.split('|').includes('#' + c.id)) &&
        own.length &&
        x.need.some((s) => own.some((o) => s.includes('#' + o.id) || D[o.id].tags.includes(s)))
      )
        v += 2.2;
    if (p && p.tale && p.ch < 3 && taleFit(p.tale, c.id)) v += 1.2;
    return v;
  },
  pick(g, q, l) {
    if (q.want == 'mark') {
      const p = q.p,
        v = (m) => {
          const d = D[m.id],
            gap = g.hp(m) - g.need(p, m).total;
          return D[m.id].fin ? 0 : (d.k == 'boss' ? 6 : d.v + (m.b || 0)) - Math.max(0, gap) * 0.4 - (gap <= 0 ? 4 : 0);
        };
      return l.slice().sort((a, b) => v(b) - v(a))[0];
    }
    if (q.want == 'bet') {
      const n = (t) => q.p.deck.filter((c) => D[c.id].t == t).length;
      return l.slice().sort((a, b) => n(b.o) - n(a.o))[0];
    }
    if (q.want == 'save') {
      const s = l.filter((c) => c.id != 'bad').sort((a, b) => BotEasy.val(a, q.p) - BotEasy.val(b, q.p));
      return s[0] || null;
    }
    if (q.want == 'swap') {
      const v = (c) => (D[c.id].a || 0) + (D[c.id].d || 0) + D[c.id].c * 0.1,
        w = l.slice().sort((a, b) => v(a) - v(b))[0];
      return v(q.gear) > v(w) ? w : null;
    }
    if (q.want == 'level') return l[q.p.i % 2];
    if (q.want == 'spoils') return l[D[q.foe.id].v >= 2 && g.round < 8 ? 0 : q.p.T.pow >= 2 && q.p.T.pow < 5 ? 2 : 1];
    if (q.want == 'hero') return l.slice().sort((a, b) => H[b.id].a + H[b.id].d - H[a.id].a - H[a.id].d)[0];
    const s = l.slice().sort((a, b) => BotEasy.val(a, q.p) - BotEasy.val(b, q.p));
    if (q.want == 'worst') {
      const ph = l.find((c) => c.id == 'phoenix');
      if (ph && q.p.discard.concat(q.p.hand).every((c) => c.id != 'bad')) return ph;
      const go = l.find((c) => D[c.id].gone); // it pays to be banished, once something else is worn
      if (go && q.p.armor.length) return go;
      return BotEasy.val(s[0], q.p) <= 2 ? s[0] : null;
    }
    return s[s.length - 1];
  },
  order(c) {
    const d = D[c.id];
    const o = {
      press: 0,
      steam: 1,
      midas: 1,
      bees: 1,
      coffee: 0,
      migrate: 0,
      ring: 8,
      madsci: 8,
      ada: 9,
      wolfpack: 6,
      wolf: 6,
      train: 6,
      red: 5,
      butler: 6,
    };
    if (c.id in o) return o[c.id];
    if (c.id == 'bad' || c.id == 'grease') return 10;
    if (/If this is the last/.test(d.x)) return 11;
    if (/first card you play/.test(d.x)) return -2;
    if (/you played before this|different tag you/.test(d.x)) return 9.5;
    if (/^Save|Save /.test(d.x)) return 2;
    return 3 - (d.c || 0) * 0.1;
  },
  // the next thing a rival will do: {a:'p'|'x'|'f'|'l'|'b',c,t} or null
  choose(g, p) {
    if (p.dead) return null;
    if (p.hand.length && !g.cantPlay(p)) {
      const q = p.hand.find((c) => isGear(c.id));
      return { a: 'p', c: q || p.hand.slice().sort((a, b) => BotEasy.order(a) - BotEasy.order(b))[0] };
    }
    if (p.life > 7) {
      const t = 'WFL'
        .split('')
        .filter((t) => g.canFlip(p, t) && g.decks[t].length)
        .sort((a, b) => g.rows[a].length - g.rows[b].length || g.decks[b].length - g.decks[a].length)[0];
      if (t) return { a: 'x', t };
    }
    const foes = [...(g.boss && !g.boss.rest ? [g.boss] : []), ...'WFL'.split('').flatMap((t) => g.rows[t].filter((c) => D[c.id].h))],
      pay = (m) => Math.max(0, g.hp(m) - g.need(p, m).bonus - p.T.str),
      worth = (m) => {
        const d = D[m.id];
        return (
          (d.v + (m.b || 0) + (m.hoard || 0) + (m.act || 0)) * 2 +
          (d.mn ? 2 : 0) +
          (d.k == 'boss' ? 8 : 0) +
          (g.grows(m) ? 3 + 2 * (m.age || 0) : 0) -
          pay(m) * 0.8
        );
      };
    if (g.final) {
      if (g.canLS(p) && (g.doom <= 2 || g.hp(g.final) <= g.need(p, g.final).total + g.attackBase(p))) return { a: 'l' };
      if (g.canFight(p, g.final)) return { a: 'f', c: g.final };
    }
    const m = foes.filter((m) => g.canFight(p, m)).sort((a, b) => worth(b) - worth(a))[0];
    if (m && worth(m) > 0) return { a: 'f', c: m };
    const b = foes.find((m) => D[m.id].k == 'boss' && m.id != 'nemeanb');
    if (b && g.canLS(p) && !g.blocked(p, b) && g.need(p, b).total + g.attackBase(p) + (H[p.hero.id].ls || 0) >= g.hp(b)) return { a: 'l' };
    if (g.cantBuy(p)) return null;
    let best = null,
      bv = 0;
    for (const t of 'WFL')
      for (const c of g.rows[t]) {
        const d = D[c.id];
        if (d.h || g.price(p, c) > p.T.pow) continue;
        let v = BotEasy.val(c, p);
        if (isGear(c.id)) {
          const z = [...p.weapons, ...p.armor, ...p.deck, ...p.discard, ...p.hand].filter((o) => D[o.id].k == d.k && D[o.id].c);
          v =
            z.length < 2 ? v + 3 : z.length < 4 || z.filter((o) => (D[o.id].a || D[o.id].d || 0) >= (d.a || d.d || 0) - 1).length < 2 ? v * 0.75 : 0;
        }
        if (v > bv) {
          bv = v;
          best = c;
        }
      }
    return best ? { a: 'b', c: best } : null;
  },
  do(g, p, o) {
    return o.a == 'p' ? g.play(p, o.c) : o.a == 'x' ? g.flip(p, o.t) : o.a == 'f' ? g.fight(p, o.c) : o.a == 'l' ? g.lastStand(p) : g.buy(p, o.c);
  },
  step(g, p) {
    const o = BotEasy.choose(g, p);
    return o ? BotEasy.do(g, p, o) : false;
  },
  turn(g) {
    const p = g.me();
    let n = 0;
    while (!g.over && !p.dead && BotEasy.step(g, p) && n++ < 200);
    if (!g.over) g.endTurn();
  },
};
const BotSmart = {
  val(c, p) {
    const d = D[c.id];
    let v = (d.c || 0) + (d.v || 0) * 2;
    if (c.id == 'bad') return -5;
    if (c.id == 'grease') return 0;
    if (d.tr) v = 9;
    const own = p ? [...p.deck, ...p.hand, ...p.discard, ...p.play, ...p.places] : [];
    if (v > 0) {
      v += fitScore(c.id, own);
      if (/banish a card/i.test(d.x)) v += Math.min(6, 0.6 * own.filter((o) => o.id == 'bad' || o.id == 'grease').length);
      if (/draw (\d|a card)/i.test(d.x)) v += 3;
    }
    for (const t of d.tags || []) v += Math.min(1.5, 0.3 * own.filter((o) => D[o.id].tags.includes(t)).length);
    for (const x of X)
      if (
        x.need.some((s) => s.split('|').includes('#' + c.id)) &&
        own.length &&
        x.need.some((s) => own.some((o) => s.includes('#' + o.id) || D[o.id].tags.includes(s)))
      )
        v += 2.2;
    if (p && p.tale && p.ch < 3 && taleFit(p.tale, c.id)) v += 1.2;
    return v;
  },
  pick(g, q, l) {
    if (q.want == 'mark') {
      const p = q.p,
        v = (m) => {
          const d = D[m.id],
            gap = g.hp(m) - g.need(p, m).total;
          return D[m.id].fin ? 0 : (d.k == 'boss' ? 6 : d.v + (m.b || 0)) - Math.max(0, gap) * 0.4 - (gap <= 0 ? 4 : 0);
        };
      return l.slice().sort((a, b) => v(b) - v(a))[0];
    }
    if (q.want == 'bet') {
      const n = (t) => q.p.deck.filter((c) => D[c.id].t == t).length;
      return l.slice().sort((a, b) => n(b.o) - n(a.o))[0];
    }
    if (q.want == 'save') {
      const s = l.filter((c) => c.id != 'bad').sort((a, b) => BotSmart.val(a, q.p) - BotSmart.val(b, q.p));
      return s[0] || null;
    }
    if (q.want == 'swap') {
      const v = (c) => (D[c.id].a || 0) + (D[c.id].d || 0) + D[c.id].c * 0.1,
        w = l.slice().sort((a, b) => v(a) - v(b))[0];
      return v(q.gear) > v(w) ? w : null;
    }
    if (q.want == 'level') return l[1];
    if (q.want == 'spoils') return l[g.final ? 2 : D[q.foe.id].v >= 2 && g.round < 8 ? 0 : q.p.T.pow >= 2 && q.p.T.pow < 5 ? 2 : 1];
    if (q.want == 'hero')
      return l
        .slice()
        .sort(
          (a, b) =>
            H[b.id].a * 1.2 +
            H[b.id].d +
            H[b.id].l * 0.15 +
            (H[b.id].atks ? 3 : 0) -
            H[a.id].a * 1.2 -
            H[a.id].d -
            H[a.id].l * 0.15 -
            (H[a.id].atks ? 3 : 0),
        )[0];
    const s = l.slice().sort((a, b) => BotSmart.val(a, q.p) - BotSmart.val(b, q.p));
    if (q.want == 'worst') {
      const ph = l.find((c) => c.id == 'phoenix');
      if (ph && q.p.discard.concat(q.p.hand).every((c) => c.id != 'bad')) return ph;
      const go = l.find((c) => D[c.id].gone); // it pays to be banished, once something else is worn
      if (go && q.p.armor.length) return go;
      return BotSmart.val(s[0], q.p) <= 2 ? s[0] : null;
    }
    return s[s.length - 1];
  },
  order(c) {
    const d = D[c.id];
    const o = {
      press: 0,
      steam: 1,
      midas: 1,
      bees: 1,
      coffee: 0,
      migrate: 0,
      ring: 8,
      madsci: 8,
      ada: 9,
      wolfpack: 6,
      wolf: 6,
      train: 6,
      red: 5,
      butler: 6,
    };
    if (c.id in o) return o[c.id];
    if (c.id == 'bad' || c.id == 'grease') return 10;
    if (/If this is the last/.test(d.x)) return 11;
    if (/first card you play/.test(d.x)) return -2;
    if (/you played before this|different tag you/.test(d.x)) return 9.5;
    if (/^Save|Save /.test(d.x)) return 2;
    if (d.k == 'place') return -1;
    if (d.twice || d.ear || (d.w && /This turn, whenever|[Tt]he next/.test(d.x))) return 0.5;
    if (/draw (\d|a card)/i.test(d.x) && !/If you|for each|Bet/i.test(d.x)) return 1;
    if (/played another|for each other|Chain|played this turn|If you played/i.test(d.x)) return 6;
    return 3 - (d.c || 0) * 0.1;
  },
  // the next thing a rival will do: {a:'p'|'x'|'f'|'l'|'b',c,t} or null
  choose(g, p) {
    if (p.dead) return null;
    if (p.hand.length && !g.cantPlay(p)) {
      const q = p.hand.find((c) => isGear(c.id));
      return { a: 'p', c: q || p.hand.slice().sort((a, b) => BotSmart.order(a) - BotSmart.order(b))[0] };
    }
    if (p.life > 7) {
      const t = 'WFL'
        .split('')
        .filter((t) => g.canFlip(p, t) && g.decks[t].length)
        .sort((a, b) => g.rows[a].length - g.rows[b].length || g.decks[b].length - g.decks[a].length)[0];
      if (t) return { a: 'x', t };
    }
    const foes = [...(g.boss && !g.boss.rest ? [g.boss] : []), ...'WFL'.split('').flatMap((t) => g.rows[t].filter((c) => D[c.id].h))],
      pay = (m) => Math.max(0, g.hp(m) - g.need(p, m).bonus - p.T.str),
      worth = (m) => {
        const d = D[m.id];
        return (
          (d.v + (m.b || 0) + (m.hoard || 0) + (m.act || 0)) * 2 +
          (d.mn ? 2 : 0) +
          (d.k == 'boss' ? 8 : 0) +
          (g.grows(m) ? 3 + 2 * (m.age || 0) : 0) -
          pay(m) * 1.1
        );
      };
    if (g.final) {
      if (g.canLS(p) && (g.doom <= 2 || g.hp(g.final) <= g.need(p, g.final).total + g.attackBase(p))) return { a: 'l' };
      {
        const v = (m) => D[m.id].v + (m.b || 0) + (m.hoard || 0) + (m.act || 0),
          n = g.need(p, g.final).total,
          cost = (m) => (g.attacks(p) > 1 ? Math.max(0, g.hp(m) - g.need(p, m).bonus) / 10 + 0.5 : Math.min(RULE.maxHit, n / RULE.hitPer) + 1),
          m = g.hp(g.final) > n && foes.filter((m) => g.canFight(p, m) && v(m) > cost(m)).sort((a, b) => v(b) - cost(b) - v(a) + cost(a))[0];
        if (m) return { a: 'f', c: m };
      }
      if (g.canFight(p, g.final)) return { a: 'f', c: g.final };
    }
    const m = foes.filter((m) => g.canFight(p, m)).sort((a, b) => worth(b) - worth(a))[0];
    if (m && worth(m) > 0) return { a: 'f', c: m };
    const b = foes.find((m) => D[m.id].k == 'boss' && m.id != 'nemeanb');
    if (
      b &&
      g.canLS(p) &&
      ((p.lvl < 2 && p.life <= 6) || (p.lvl < 3 && b.form >= LOOT[b.id].length - 1)) &&
      !g.blocked(p, b) &&
      g.need(p, b).total + g.attackBase(p) + (H[p.hero.id].ls || 0) >= g.hp(b)
    )
      return { a: 'l' };
    if (g.cantBuy(p)) return null;
    let best = null,
      bv = 0;
    for (const t of 'WFL')
      for (const c of g.rows[t]) {
        const d = D[c.id];
        if (d.h || g.price(p, c) > p.T.pow) continue;
        let v = BotSmart.val(c, p);
        if (isGear(c.id)) {
          const z = [...p.weapons, ...p.armor, ...p.deck, ...p.discard, ...p.hand].filter((o) => D[o.id].k == d.k && D[o.id].c);
          v =
            z.length < 2 ? v + 3 : z.length < 4 || z.filter((o) => (D[o.id].a || D[o.id].d || 0) >= (d.a || d.d || 0) - 1).length < 2 ? v * 0.75 : 0;
        }
        if (v > bv) {
          bv = v;
          best = c;
        }
      }
    return best ? { a: 'b', c: best } : null;
  },
  do(g, p, o) {
    return o.a == 'p' ? g.play(p, o.c) : o.a == 'x' ? g.flip(p, o.t) : o.a == 'f' ? g.fight(p, o.c) : o.a == 'l' ? g.lastStand(p) : g.buy(p, o.c);
  },
  step(g, p) {
    const o = BotSmart.choose(g, p);
    return o ? BotSmart.do(g, p, o) : false;
  },
  turn(g) {
    const p = g.me();
    let n = 0;
    while (!g.over && !p.dead && BotSmart.step(g, p) && n++ < 200);
    if (!g.over) g.endTurn();
  },
};
const Bot = {
  who: (g) => (g && g.level < 1 ? BotEasy : BotSmart),
  val: (c, p) => BotSmart.val(c, p),
  order: (c) => BotSmart.order(c),
  pick: (g, q, l) => Bot.who(g).pick(g, q, l),
  choose: (g, p) => Bot.who(g).choose(g, p),
  do: (g, p, o) => BotSmart.do(g, p, o),
  step(g, p) {
    const o = Bot.choose(g, p);
    return o ? Bot.do(g, p, o) : false;
  },
  turn(g) {
    const p = g.me();
    let n = 0;
    while (!g.over && !p.dead && Bot.step(g, p) && n++ < 200);
    if (!g.over) g.endTurn();
  },
};
// ---- TALES. Every story is the same story, told again. Each player is telling one, in three chapters.
// goals: T:tag+tag:n cards in one turn, K:kind:n in one turn, P power in one turn, D different tags in one turn, N cards in one turn,
// X combos in one turn, x combos in all, c captures, B bosses, V recruited villains, G gear worn, L places, S points stolen, F heroes lost, J cards banished
const TALES = {
  lab: {
    n: 'The Thing in the Lab',
    e: 'It was only supposed to twitch.',
    how: 'Chain Machines and Storms until something wakes up.',
    tags: ['Machine', 'Storm'],
    i: 'erlenmeyer',
    ch: [
      ['Waiting for Lightning', 'T:Machine+Storm:3'],
      ['Nobody Asked If They Should', 'P:18', 'f:M:p2,f:S:p1'],
      ['It Learns Our Names', 'T:Machine+Storm:6', 'w:M:p1,f:S:d1'],
    ],
  },
  home: {
    n: 'The Long Way Home',
    e: 'Ten days by ship. It took ten years.',
    how: 'Go everywhere and play a bit of everything. Places, Storms and Feasts help.',
    tags: ['Storm', 'Feast'],
    kinds: ['place'],
    i: 'shooner-sailboat',
    ch: [
      ['Ten Days by Ship', 'D:4'],
      ['The Island Not on the Map', 'L:2', 's:h2,f:E:p2'],
      ['The Dog Remembered Him', 'D:8', 's:p2,f:S:d1'],
    ],
  },
  heist: {
    n: 'One Last Job',
    e: 'He was out. He was really out this time.',
    how: 'Tricksters, stolen points and cheap gear.',
    tags: ['Trickster'],
    re: /[Ss]teal|flip|Bet/,
    i: 'open-book',
    ch: [
      ['The Retired Safecracker', 'T:Trickster:2'],
      ['Three Clocks, One Vault', 'S:4', 'f:T:p2'],
      ['The Real Plan', 'T:Trickster:5', 'k:t1,f:T:d1'],
    ],
  },
  boat: {
    n: 'The One That Got Away',
    e: 'Everybody in town has seen it. Nobody has seen it twice.',
    how: 'Hunt. Capture early and go after the bosses.',
    tags: [],
    kinds: ['weapon', 'boss'],
    i: 'harpoon-chain',
    ch: [
      ['The Scar', 'c:3'],
      ['First Sighting', 'B:1', 'k:p2'],
      ['Bigger Than the Boat', 'c:12', 's:a3,k:d1'],
    ],
  },
  woods: {
    n: 'Do Not Leave the Path',
    e: 'Grandmother lives on the far side of the trees.',
    how: 'Plants and Beasts, growing together.',
    tags: ['Plant', 'Beast'],
    i: 'forest-entrance',
    ch: [
      ['Breadcrumbs', 'T:Plant+Beast:3'],
      ['Something Is Following', 'T:Plant+Beast:5', 'f:P:p2,f:B:p1'],
      ['The Forest Walks', 'T:Plant+Beast:7', 'w:B:p1,f:P:d1'],
    ],
  },
  crown: {
    n: 'Whoever Pulls It Out',
    e: 'It had been stuck there so long that people hung their hats on it.',
    how: 'Dress for the throne. Gear and Royals.',
    tags: ['Royal'],
    kinds: ['weapon', 'armor'],
    i: 'sword-in-stone',
    ch: [
      ['The Stone', 'G:2'],
      ['The Table', 'T:Royal:3', 'f:R:p2'],
      ['Heavy Is the Head', 'G:4', 's:a3,f:R:d1'],
    ],
  },
  band: {
    n: 'Seven Is Enough',
    e: 'The village could only pay in rice.',
    how: 'Allies. As many as will come.',
    tags: [],
    kinds: ['ally'],
    i: 'three-friends',
    ch: [
      ['The Stranger Who Says Yes', 'K:ally:3'],
      ['The Night Before', 'K:ally:5', 'ALLY3'],
      ['Seven Against the World', 'K:ally:7', 'ALLYA'],
    ],
  },
  enemy: {
    n: 'The Enemy of My Enemy',
    e: 'Everyone at the table had tried to kill him at least once.',
    how: 'Capture villains and recruit them to your side.',
    tags: [],
    kinds: ['villain'],
    re: /captured villain|recruited villain/,
    i: 'shaking-hands',
    ch: [
      ['A Truce', 'V:2'],
      ['The Worst People in the World', 'V:4', 'VILL1'],
      ['They Chose to Stay', 'V:7', 'VILLD'],
    ],
  },
  house: {
    n: 'The House Was a Bargain',
    e: 'The last owners never came back for the furniture.',
    how: 'Spirits, and cards laid to rest by banishing them.',
    tags: ['Spirit'],
    re: /[Bb]anish/,
    i: 'spooky-house',
    ch: [
      ['Cheap for the Size', 'T:Spirit:3'],
      ['Laid to Rest', 'J:3', 'f:G:d1'],
      ['The Door Was Always Open', 'T:Spirit:5', 'w:G:p1,s:h2'],
    ],
  },
  life: {
    n: 'The Last Life',
    e: 'You have been in this room before.',
    how: 'Fall, learn, come back stronger. Losing heroes is part of the plan.',
    tags: [],
    re: /fallen|ahead of you|last card|first card|combo you/,
    kinds: ['weapon'],
    i: 'retro-controller',
    ch: [
      ['The Same Room Again', 'F:1'],
      ['Learning the Pattern', 'P:16', 's:p2'],
      ['One Clean Run', 'X:2', 's:a4,s:h2'],
    ],
  },
  smart: {
    n: 'The Footprint',
    e: 'The answer had been in the room the whole time.',
    how: 'Minds, clues and drawing cards.',
    tags: ['Mind'],
    re: /[Dd]raw/,
    i: 'magnifying-glass',
    ch: [
      ['A Mark in the Garden', 'T:Mind:3'],
      ['Everyone Into the Drawing Room', 'x:4', 'f:I:d1'],
      ['It Was Obvious', 'T:Mind:5', 'w:I:p1,f:I:a3'],
    ],
  },
  fire: {
    n: 'What the Fire Cost',
    e: 'They told him not to touch it. So he took it home.',
    how: 'Fire, and big reckless turns.',
    tags: ['Fire'],
    re: /attack/,
    i: 'fire-shrine',
    ch: [
      ['The Theft', 'T:Fire:2'],
      ['The First Light', 'P:14', 'f:F:a3'],
      ['What It Cost', 'T:Fire:4', 'w:F:a2,s:p1'],
    ],
  },
};
{
  const once = (a, k) => {
      a.me.once = a.me.once || {};
      if (a.me.once[k]) return 0;
      return (a.me.once[k] = 1);
    },
    own = {
      ALLY3: {
        x: 'The third ally you play each turn: draw 2.',
        w: (a, c) => {
          if (D[c.id].k == 'ally' && a.g.played(a.p).filter((o) => D[o.id].k == 'ally').length >= 3 && once(a, 'z')) a.draw(2);
        },
      },
      ALLYA: {
        x: 'Each ally you play: +1 power.',
        w: (a, c) => {
          if (D[c.id].k == 'ally') a.pow(1);
        },
      },
      VILL1: {
        x: 'Each recruited villain you play: +1 power.',
        w: (a, c) => {
          if (D[c.id].h) a.pow(1);
        },
      },
      VILLD: {
        x: 'The first two recruited villains you play each turn: draw a card.',
        w: (a, c) => {
          if (D[c.id].h && (once(a, 'y') || once(a, 'z'))) a.draw(1);
        },
      },
    };
  for (const id in TALES)
    for (const k of [1, 2]) {
      const c = TALES[id].ch[k],
        b =
          own[c[2]] ||
          (() => {
            const { likes, ...z } = compile(c[2], 'hero');
            z.x = z.x.replace(/ you play after this/g, ' you play');
            return z;
          })();
      D['bn_' + id + k] = { n: c[0], t: 'N', k: 'boon', tags: [], c: 0, p: 0, i: TALES[id].i, ...b };
    }
}
const taleFit = (t, id) => {
  const T = TALES[t],
    d = D[id];
  if (!T || (d.t == 'N' && d.k != 'boss')) return false;
  return d.tags.some((x) => T.tags.includes(x)) || !!(T.kinds && T.kinds.includes(d.k)) || !!(T.re && !d.h && T.re.test(d.x || ''));
};
const goalShort = (s) => {
  const q = s.split(':');
  return {
    T: () => q[1].split('+').join('/'),
    K: () => 'Allies',
    P: () => 'Power',
    D: () => 'Different tags',
    N: () => 'Cards played',
    X: () => 'Sets this turn',
    x: () => 'Sets',
    c: () => 'Captures',
    B: () => 'Bosses',
    V: () => 'Recruits',
    G: () => 'Gear worn',
    L: () => 'Places out',
    S: () => 'Points stolen',
    F: () => 'Heroes lost',
    J: () => 'Banished',
  }[q[0]]();
};
const goalText = (s) => {
  const q = s.split(':'),
    n = +q[q.length - 1];
  return {
    T: () => `Play ${n} ${q[1].split('+').join(' or ')} cards in one turn`,
    K: () => `Play ${n} allies in one turn`,
    P: () => `Make ${n} power in one turn`,
    D: () => `Play ${n} different tags in one turn`,
    N: () => `Play ${n} cards in one turn`,
    X: () => `Finish ${n} sets in one turn`,
    x: () => `Finish ${n} sets in all`,
    c: () => `Capture ${n} enemies in all`,
    B: () => (n == 1 ? 'Capture a boss' : `Capture ${n} bosses`),
    V: () => `Have ${n} recruited villains`,
    G: () => `Wear ${n} pieces of gear at once`,
    L: () => `Own ${n} places at once`,
    S: () => `Steal ${n} points in all`,
    F: () => (n == 1 ? 'Lose a hero' : `Lose ${n} heroes`),
    J: () => `Banish ${n} cards in all`,
  }[q[0]]();
};
// ---- BOSS CARDS. Each boss has a stack. Beat a form, win its card, face the next form.
const LOOT = {};
for (const line of `kraken;0;Kraken's Eye;I;BS;3;d2;third-eye
kraken;1;Tentacle Whip;W;B;5;k:p2;curled-tentacle
kraken;2;Ink Cloud;D;BS;3;B2,d1;splash
kraken;3;Sunken Treasure;I;BR;5;v1;gold-stack
kraken;4;Heart of the Kraken;I;B;4;a7;tentacles-skull
whaleb;0;Whale Song;D;SG;2;d2,h3;echo-ripples
whaleb;1;Ribcage Armor;R;B;6;s:h1;abdominal-armor
whaleb;2;Floating Gold;I;BR;7;;amethyst
whaleb;3;The Swallowed Ship;P;BS;0;s:p2,f:B:p2;galleon
gale;0;Bottled Hurricane;I;S;3;a7;tornado
gale;1;Eye of Typhon;I;SG;3;d2,e:S:p1;evil-eyes
gale;2;The Stormfather's Cloak;R;S;5;w:S:p1;cloak
krakatoa;0;Obsidian Blade;W;F;7;f:F:a3;gladius
krakatoa;1;Ash Cloud;D;FS;2;o1,a9;fluffy-cloud
krakatoa;2;Heart of the Volcano;P;F;0;s:p1,w:F:a2;caldera
nemeanb;0;The Lion's Mane;R;BR;6;f:B:p2;lion
nemeanb;1;The Lion's Claws;W;B;6;k:d1;claws
nemeanb;2;The Lion's Roar;D;BR;3;a8;sonic-lightning
nemeanb;3;The Lion's Den;P;B;0;s:a2,f:B:d1;cave-entrance
hydrab;0;The Biting Head;A;B;4;a5;snake-bite
hydrab;1;The Venomous Head;A;B;3;m4,a2;poison-bottle
hydrab;2;The Burning Head;A;BF;4;e:B:a2;dragon-breath
hydrab;3;The Watching Head;A;BI;3;d2,e:B:p1;snake
hydrab;4;The Immortal Head;A;BG;6;d1,e:B:p1;hydra
wintr;0;The Winter Coat;R;S;6;s:h1;fur-shirt
wintr;1;The North Wind;D;S;3;d2,a3;fluffy-swirl
wintr;2;Icicle Spear;W;S;6;f:S:a3;ice-spear
wintr;3;First Thaw;D;SP;4;h5,d1;sprout
spidq;0;Silk Armor;R;B;5;f:B:d1;leather-armor
spidq;1;The Egg Sac;I;B;3;e:B:p2;egg-clutch
spidq;2;The Queen's Fangs;W;BT;6;k:t1;fangs
spidq;3;The Great Web;P;BT;0;s:m2,f:T:p2;spider-web
colossus;0;The Iron Fist;W;M;8;;mailed-fist
colossus;1;The Colossal Shield;R;MR;7;;shield-bounces
colossus;2;Molten Core;I;MF;5;a6;planet-core
friday;0;The Second Hand;W;M;5;k:p2;pocket-watch
friday;1;The Eleventh Hour;D;MS;3;Z,L:p3;clock-tower
friday;2;The Clockwork Heart;I;M;4;d1,e:M:p1;gears
friday;3;Midnight;D;MS;0;a13,o1;alarm-clock
algo;0;Perfect Memory;I;MI;2;d3;brain
algo;1;The Next Word;I;MI;3;K,d1;conversation
algo;2;The Neural Crown;R;MI;5;f:I:p2,f:M:p2;crown
customer;0;The Folding Screen;R;I;5;s:B1;armor-vest
customer;1;House Rules;D;IR;3;q:p1;rule-book
customer;2;Natural Twenty;I;T;2;&:p,d1;dice-twenty-faces-twenty
customer;3;The Campaign Map;P;IR;0;s:p2,j1;treasure-map
redb;0;The Red Scarf;R;MR;5;k:p2;flying-flag
redb;1;Twin Machine Guns;W;M;8;;chaingun
redb;2;Victory Roll;D;MS;3;Z,a3;air-zigzag
blackk;0;The Black Plate;R;RM;7;;breastplate
blackk;1;The Black Lance;W;R;8;;spear-hook
blackk;2;The Toll Bridge;P;R;0;s:p2,k:v1;stone-bridge
emperb;0;The Crimson Guard;A;RM;4;G4,a3;visored-helm
emperb;1;Lightning Hands;D;S;3;a8;lightning-trio
emperb;2;The Throne of Stars;P;RS;0;s:p3;throne-king
emperb;3;The Imperial Cruiser;I;MS;4;Z,a2;spaceship
emperb;4;The Emperor's Will;D;RI;4;d2,t1;crown-coin
dragon;0;The Dragon's Tooth;W;B;7;f:B:a2;saber-tooth
dragon;1;Dragon Scale Mail;R;B;8;;dragon-shield
dragon;2;Last Breath;D;BF;2;a10;fire-breath
dragon;3;The Hoard;I;R;7;v1;coins-pile
zeus;0;Olympian Lightning;I;S;2;a9;lightning-helix
zeus;1;The Golden Throne;P;RS;0;s:p2,f:R:p1;stone-throne
zeus;2;The Eagle of Zeus;A;BS;4;d2;eagle-emblem
zeus;3;The Crown of Olympus;R;RS;6;f:S:d1;laurel-crown
kidking;0;The Mad Decree;D;R;3;t2,d1;tied-scroll
kidking;1;The Crooked Crown;R;RT;5;f:R:p3;jewel-crown
kidking;2;Off With Their Heads;D;R;2;a10;battered-axe
ragna;0;Twilight;D;SFG;0;a15,o2;burning-meteor
ragna;1;The World After;P;PG;0;s:p2,s:h2;sprout
davy;0;The Locker;P;GS;0;f:G:p2,s:p1;chest
davy;1;The Compass That Lies;I;ST;4;d2,j1;compass
davy;2;The Kraken Whistle;I;B;3;a8;hunting-horn
davy;3;The Beating Chest;I;G;5;h5;chained-heart
fortuna;0;Loaded Dice;I;T;3;%:p,%:a;dice-six-faces-six
fortuna;1;The Wheel Within;D;TM;3;K,d1;cartwheel
fortuna;2;Fortune's Favor;I;TR;5;?:v2;clover
fafnir;0;Cursed Gold;I;R;10;o2;gold-bar
fafnir;1;Dragon's Blood;I;B;3;a6,h3;droplets
fafnir;2;The Helm of Dread;R;B;6;f:B:p2;crested-helmet
fafnir;3;Gram;W;R;8;b3;broadsword
rasp;0;Poisoned Wine;D;E;4;o1,d2;wine-glass
rasp;1;The Frozen River;D;S;3;h6,d1;river
rasp;2;The Holy Fool;A;TG;5;u:p2;jester-hat
rasp;3;Royal Favor;D;R;4;t1,e:R:p2;queen-crown
rasp;4;Refuses to Die;A;GT;6;h4,Z;raise-zombie
boogb;0;Under the Bed;P;GT;0;f:G:d1,f:T:p2;bed
boogb;1;The Night Light;I;F;4;h4,B1;candle-flame
boogb;2;Every Child's Nightmare;A;GT;6;a7;evil-minion
sharkq;0;Row of Teeth;W;B;7;f:B:a2;shark-bite
sharkq;1;The Last Barrel;I;S;4;m4,a2;barrel
sharkq;2;A Quiet Beach;P;S;0;s:h2,f:S:p2;palm-tree
wormq;0;Tooth of the Worm;W;B;7;k:p2;fangs
wormq;1;Desert Power;D;BF;3;d2,e:B:p1;desert
wormq;2;Rider's Hooks;R;B;5;f:B:p3;grapple
plagueq;0;The Rat Crown;R;RB;5;f:B:p2;crown
plagueq;1;Rat Swarm;A;B;3;e:B:p2;rat
plagueq;2;The Cure;I;I;3;X2,h4;health-potion
plagueq;3;King of Nothing;A;BR;5;J:p1;crown-coin
locustq;0;Locust Plate;R;B;7;;beetle-shell
locustq;1;The Eighth Plague;D;BG;2;a9;ants
locustq;2;Honey and Locusts;I;EB;4;h5,d1;honeypot
swampq;0;The Swamp Crown;R;PR;5;f:P:p3;crown
swampq;1;The Bog Witch;A;PG;4;d1,i:P:p3;witch-face
swampq;2;Black Water;P;P;0;s:p1,w:P:a1;swamp
raptorq;0;The Killing Claw;W;B;8;;claws
raptorq;1;Clever Girl;A;BI;4;d1,a4;velociraptor
raptorq;2;The Pack;A;B;4;e:B:a2;paw-print
raptorq;3;Kitchen Door;R;M;6;s:h1;door
treeq;0;Living Root;W;P;6;f:P:a3;tree-roots
treeq;1;The Golden Bough;I;PG;4;d1,e:P:p1;olive
treeq;2;Heartwood;R;P;7;;tree-growth
jerseyq;0;Leather Wings;R;BG;4;f:B:p2,f:G:p2;bat-wing
jerseyq;1;The Thirteenth Child;A;G;5;u:p2;horned-helm
jerseyq;2;Pine Barrens;P;PG;0;s:p1,f:G:d1;pine-tree
bomberq;0;The Bigger Bomb;I;F;0;a13,o1;unlit-bomb
bomberq;1;A Very Long Fuse;I;F;3;m5;detonator
bomberq;2;Bomb Suit;R;MF;7;;abdominal-armor
bomberq;3;The Red Button;I;FM;3;a6,i:F:a4;button-finger
caponeq;0;Violin Case;W;T;7;k:t1;violin
caponeq;1;The Fedora;R;TR;4;f:T:p3;fedora
caponeq;2;Protection Money;D;T;3;t2,$2;money-stack
caponeq;3;A Clean Set of Books;I;TI;6;v1;notebook
ghosttr;0;The Last Car;P;MG;0;f:M:p2,f:G:p1;steam-locomotive
ghosttr;1;Coal and Bones;I;FM;5;a5;coal-wagon
ghosttr;2;Ticket to Nowhere;I;MG;3;Z,d1;steam-locomotive
repoq;0;Skeleton Key;I;T;3;d2,t1;key
repoq;1;Tow Truck;I;M;4;Z,g:p1;tow-truck
repoq;2;Everything Must Go;D;T;2;g:p3;sell-card
handq;0;The Bull Market;D;BI;3;N:p1;bull
handq;1;Golden Handcuffs;R;R;6;f:R:p2;handcuffs
handq;2;Free Lunch;I;E;3;$5,d1;meal
handq;3;The Corner Office;P;IR;0;s:p2,f:I:p1;office-chair
criticq;0;The Red Pen;W;I;6;f:I:d1;quill-ink
criticq;1;Five Stars;I;R;5;v1;stars-stack
criticq;2;The Final Cut;D;I;3;X2,d1;scissors
ringmq;0;The Big Top;P;T;0;f:T:d1,f:B:p1;camping-tent
ringmq;1;The Ringmaster's Whip;W;TB;6;w:B:a1;whip
ringmq;2;The Strongman;A;R;5;a5;strong
ringmq;3;Tightrope;D;T;3;?:p6,j1;tightrope
refq;0;The Red Card;I;R;3;c5,m2;card-exchange
refq;1;Extra Time;D;R;3;Z2;extra-time
refq;2;The Whistle;I;RI;3;S2,d1;whistle
gmasterq;0;The Queen's Gambit;D;RI;4;d2,o1;chess-queen
gmasterq;1;Checkmate;D;I;2;b7,a5;chess-king
gmasterq;2;The Knight's Move;A;BI;4;Z,j1;chess-knight
gmasterq;3;Ten Moves Ahead;I;I;3;S2,d2;brain
collq;0;The Glass Case;R;I;5;s:B1;glass-ball
collq;1;One of a Kind;I;T;6;v1;cut-diamond
collq;2;The Private Museum;P;I;0;s:p2,k:d1;ancient-columns
collq;3;Mint in Box;I;M;5;H:p1;cardboard-box
djinnq;0;The First Wish;D;G;4;d3;djinn
djinnq;1;The Second Wish;D;G;4;a8;magic-lamp
djinnq;2;The Third Wish;D;G;6;v2;star-swirl
erlq;0;The Alder Crown;R;GP;5;f:G:p2,f:P:p1;crown-of-thorns
erlq;1;The Night Ride;D;GB;3;Z,i:G:p3;horse-head
erlq;2;The Erlking's Daughters;A;G;4;A:p1;fairy
fisherq;0;The Bleeding Lance;W;RG;8;;spear-hook
fisherq;1;The Right Question;D;I;3;d2,h3;help
fisherq;2;The Healed Land;P;PR;0;s:h2,s:p2;sprout
osirisq;0;The Crook and Flail;W;RG;7;f:R:p1;crook-flail
osirisq;1;The Feather;I;G;3;d2,L:p3;feather
osirisq;2;The Green Resurrection;D;PG;4;Y2,h3;sprout
osirisq;3;Book of the Dead;I;GI;4;u:p2,d1;evil-book
maryq;0;The Broken Mirror;W;G;6;f:G:a3;broken-shield
maryq;1;Say It Again;D;G;3;K,i:G:p2;conversation
maryq;2;Do Not Turn Around;A;G;6;a6;floating-ghost
scratchq;0;The Golden Fiddle;I;TR;4;d1,e:T:p1;violin
scratchq;1;Soul in a Jar;I;G;8;o2,d1;skull-in-jar
scratchq;2;Pitchfork;W;F;8;;trident
scratchq;3;The Fine Print;I;TI;3;t2,$2;contract
sirenqq;0;Wax for Your Ears;R;I;5;s:B1;candlebright
sirenqq;1;The Song;D;GS;3;d2,t1;musical-notes
sirenqq;2;The Rocks;P;S;0;f:S:p2,k:p2;stone-stack
sirenqq;3;A Sailor's Heart;I;S;4;h5,p1;hearts
redq;0;The Seventh Room;P;GF;0;f:G:p2,f:F:p1;doorway
redq;1;The Scarlet Mask;R;G;6;f:G:h2;carnival-mask
redq;2;The Ebony Clock;I;MG;4;H:p1;cuckoo-clock`.split('\n')) {
  const [b, i, n, k, tg, st, fx, ic] = line.split(';'),
    kind = KD[k],
    { likes, ...z } = compile(fx, kind),
    id = 'L' + b + i,
    d = {
      n,
      t: D[b].t,
      k: kind,
      tags: [...tg].map((x) => TG[x]),
      i: ic || D[b].i,
      c: Math.max(7, priceOf(worthOf(fx, kind, +st || 0))),
      tr: 1,
      lt: b,
      ...z,
    };
  if (kind == 'weapon') d.a = +st;
  else if (kind == 'armor') d.d = +st;
  else d.p = +st;
  D[id] = d;
  if (likes.length) LIKES[id] = likes;
  (LOOT[b] = LOOT[b] || []).push(id);
}
// v11 names: ids never change, so renaming here is always safe
D.masked.i = 'switchblade';
const NAMES = {
    bear: ['Wojtek, Corporal Bear'],
    cater: ['The Hookah Caterpillar'],
    apple: ["Idunn's Apple"],
    cat: ['Unsinkable Sam'],
    ring: ['Fairy Ring'],
    nest: ['The Gourds of Hacavitz'],
    porc: ['Hans My Hedgehog'],
    moss: ["The Iceman's Shoes"],
    squirrel: ['Killer Rabbit', 'rabbit-head'],
    mosq: ['Canal Mosquitoes'],
    flytrap: ["Rappaccini's Garden"],
    shark: ['The Shark of 1916'],
    hippo: ['Surus'],
    owl: ['Messenger Owl'],
    mice: ['Three Blind Mice'],
    tort: ['Old Turtle Master'],
    duck: ['The Ugly Duckling'],
    spider: ['Radioactive Spider'],
    fox: ['Reynard the Fox'],
    octo: ['Inky, Gone by Morning'],
    parrot: ['Captain Flint'],
    dolphin: ['The Leaving Dolphins'],
    swordfish: ['Singapore Swordfish'],
    swan: ["Odile's Feather"],
    wool: ["Wolf in Sheep's Clothing"],
    croc: ['The Ticking Crocodile'],
    goat: ['Billy Goat Gruff'],
    rex: ['Rex Behind the Fence'],
    skunk: ['The Great Stink, 1858'],
    compost: ['The Tollund Man, 400 B.C.'],
    busboy: ['Mandrake', 'plant-roots'],
    mycel: ['Cordyceps'],
    honeyb: ['Shere Khan', 'tiger-head'],
    trench: ['Rebecca Raccoon'],
    bonsai: ['Bonsai Master'],
    alpaca: ["Weaver Girl's Cowherd"],
    dachs: ['Laughing Hunting Dog'],
    gorilla: ['Ape on the Tower'],
    snowmon: ['Imo of Koshima'],
    capy: ['The Lenten Capybara'],
    theggs: ['Mount Hood Thunder Eggs'],
    salam: ["Cellini's Salamander"],
    pepper: ["The Plumber's Flower", 'fire-flower'],
    fossil: ['Mosquito in Amber', 'amber-mosquito'],
    orchard: ['The Cherry Orchard'],
    batcave: ["Billionaire's Cave"],
    pond: ['Walden Pond'],
    meadow: ['The Hall of the Bulls'],
    pickle: ['The Leyden Jar, 1746'],
    wasps: ['The Hook and the Bees'],
    dinnerj: ['The Glyptodon Roof'],
    cork: ["Onfim's Homework, 1260"],
    harebt: ["Atalanta's Sandals", 'running-shoe'],
    pango: ['The Pangolin Coat'],
    cloudarm: ["Manannan's Cloak of Mist"],
    sink: ['The Museum Sinkhole'],
    magp: ['The Thieving Magpie'],
    tumbw: ['Victorville Tumbleweeds'],
    monarch: ['The Crushed Butterfly'],
    bog: ['The Great Dismal Swamp'],
    gator: ['Sewer Alligator'],
    facecrow: ["Poe's Raven"],
    willow: ['The Harp Willow'],
    lichen: ['The Space Lichen'],
    tidepool: ['The First Beach'],
    oldforest: ['Birnam Wood'],
    narwhal: ["Elizabeth's Unicorn Horn"],
    warmrk: ['The Mailed-Back Rock'],
    hedgesl: ['One Bird Left', 'slingshot'],
    turtlew: ["Aeschylus' Tortoise"],
    raincoat: ['The Paper Boat Raincoat'],
    brenda: ['The Divine Wind, 1281'],
    frogs3: ['Golden Frog of the Choco'],
    douglas: ['The Tongue Louse'],
    amcrows: ['The Birds'],
    cicada17: ['The Village of Cicadas'],
    hermitc: ['The Crabs of Nikumaroro'],
    poles: ['The Carrington Event, 1859'],
    quetz: ['Kukulkan'],
    bastet: ['Bastet'],
    baku: ['Baku, Dream Eater'],
    fenrir: ['Fenrir'],
    raptors: ['Raptor Pack'],
    kaiju: ['King of the Kaiju'],
    shroomg: ['The Taller Side'],
    healh: ['Green Herb'],
    rodent: ['The Rat Chef'],
    slime: ['Slime'],
    frogw: ['Frog on the Highway'],
    wolfm: ['Lycanthrope'],
    sandw: ['Sandworm Tooth'],
    tribble: ['Midnight Furball'],
    pointy: ['Speak Softly'],
    landsh: ['Shark Tornado'],
    skinw: ['Rougarou'],
    monkeyb: ['The Barrel Ape'],
    alphaw: ['White Fang'],
    beastm: ['Doctor Dolittle'],
    phoenixd: ['The Firebird Suite'],
    trainerb: ['Starter Monster'],
    bigfootb: ['Frame 352'],
    whitewh: ['Moby Dick'],
    manticl: ['Hachiko'],
    beeswarm: ['The 26 Queens, 1957'],
    lastun: ['The White Unicorn'],
    mushking: ['Always Go Right'],
    safari: ['Dinosaur Island'],
    clawgl: ["Grendel's Arm"],
    mud: ['The Cold Mud'],
    crab: ['The Heike Crab'],
    nianb: ['Nian'],
    drought8: ['The Dust Bowl'],
    boar: ['The Erymanthian Boar'],
    coyote: ['Coyote'],
    coffee: ["The Agent's Black Coffee"],
    recycle: ['Trash Compactor'],
    blueprint: ['Stolen Blueprints'],
    cannon: ['The Arm That Learns'],
    boots: ['The Hover Boots'],
    wrench: ['The Sunken City Wrench'],
    flamer: ['Outpost Flamethrower'],
    toaster: ['The Talking Toaster'],
    bot: ['The Smoking Robot, 1939'],
    tax: ['Sheriff of Nottingham'],
    mail: ['Owney the Mail Dog'],
    guard: ['The Fifth-Night Guard'],
    quack: ['Doctor Beak of Rome'],
    forger: ['Long John Silver', 'pirate-captain'],
    sub: ['The Nautilus'],
    balloon: ["Phileas Fogg's Balloon"],
    watch: ["The White Rabbit's Watch"],
    tools: ['Utility Belt', 'belt'],
    diner: ['The Diner With No Door'],
    demo: ['Gamma Accident', 'radioactive'],
    riot: ['The Alley Shield'],
    tophat: ['The Tuxedo and the Rose', 'domino-mask'],
    goggles: ['X-Ray Specs'],
    vacuum: ['The Planet Maid'],
    lift: ['The Blood Elevator'],
    mob: ['The Don'],
    mayor: ['Boss Tweed, 1871'],
    reactor: ['Reactor Four, 1:23 A.M.'],
    roller: ['The Cartoon Judge'],
    forkp: ['The Possessed Car', 'city-car'],
    thermo: ['The Firestarter', 'pyromaniac'],
    janitor: ['The Genius Janitor'],
    binoc: ['The Rear Window'],
    invoice: ['A Bigger Boat', 'fishing-boat'],
    dgong: ["Pavlov's Bell"],
    espresso: ["Balzac's 50th Coffee"],
    usb: ['Stolen Boss Power', 'power-ring'],
    zip: ['The Mirror Cuffs, 1904', 'handcuffs'],
    umbr: ['Bulletproof Umbrella'],
    lunchb: ['The Bullet Tin, 1916'],
    mitts: ['The Glove of 1989'],
    headph: ['The Mixtape Headphones'],
    siren: ['The Fog Town Siren'],
    update: ['Blue Screen of Death'],
    meterm: ['Mother of the Ship'],
    pmvamp: ['Polybius, 1981'],
    pothole: ['The Ice Cream Clown', 'truck'],
    lhouse: ['Captain Ahab', 'harpoon-chain'],
    racepig: ['Cher Ami, 1918'],
    luddite: ['Ned Ludd'],
    cake: ['Suspicious Cake'],
    multitool: ['Gum and a Paper Clip'],
    airport: ['Casablanca, Last Plane'],
    extcords: ['The Whips at Monaco', 'electric-whip'],
    nemo: ['Crew of the Nautilus'],
    jesse: ['Billy the Kid'],
    acopy: ['Cop on the Edge'],
    hacker: ['The Pentagon Caller'],
    trainm: ['Training Montage'],
    stunt: ["Monty's Double, 1944"],
    detect: ['Sam Spade'],
    robotb: ['The Robot Who Said No'],
    aiow: ['Killer Robot From the Future'],
    mechp: ['The Boy in the Robot'],
    npc: ['Villager'],
    shopk: ['The Shopkeeper'],
    coins1: ['Quarter on the Glass'],
    loot: ['The Glowing Briefcase', 'suitcase'],
    potion3: ['The Saved Elixir'],
    rbarrel: ['Exploding Barrel'],
    raygun: ['The Cricket Gun'],
    portal: ['Orange Door, Blue Door'],
    timedl: ['The Time Machine'],
    gshell: ['Homing Shell'],
    banpeel: ['Banana Peel'],
    arcade: ["The Arcade's Back Door"],
    spacest: ['Haunted Space Station'],
    hideout: ['Volcano Lair'],
    exosk: ['Wasteland Power Armor'],
    leatherj: ['The Shark Jump Jacket'],
    blaster: ['Whoever Shot First'],
    lasersw: ['The Sword That Hums'],
    gravg: ['Gravity Glove'],
    bfgun: ['The Big Gun'],
    crowb: ["Scientist's Crowbar"],
    whipf: ['Whip and Fedora'],
    masked: ['The Masked Slasher'],
    evilcorp: ['The East India Company'],
    escort: ['Escort Mission'],
    clowng: ['Sewer Clown'],
    hydeg: ['Mr. Hyde'],
    ripper: ['Jack the Ripper'],
    invade: ['Martian Tripod'],
    glitchm: ['The East Coast Glitch'],
    wizardpc: ['The War Game Computer'],
    junkmech: ['The Bending Robot'],
    upgradeb: ['Upgrade Bench'],
    infam: ['Infinite Ammo'],
    airguit: ['The History Report'],
    interpol: ['The Shaken Agent'],
    samclock: ["The Queen's Watchmaker"],
    grindt: ['Level Grinding'],
    montage2: ['Explosion Walk'],
    sidek: ['The Hippie and His Dane'],
    rivalr: ['The Rival'],
    gravb: ["The Scouts' Cable Gear"],
    stealths: ['Stealth Camo'],
    exterm: ['The Sixty-Foot Diva'],
    sysadm: ['Corrupted Save'],
    bigbrot: ['All-Seeing Screen'],
    bigred: ["The Space Cat's Button"],
    ghost: ['Ghost of Christmas Past'],
    fleece: ['Golden Fleece'],
    lamp: ["Aladdin's Lamp"],
    halo: ['Halo of the Morning Star'],
    broom: ['The Delivery Broom'],
    goblin: ['Loot Goblin'],
    hammer: ['Mjolnir'],
    chesh: ['Cheshire Cat'],
    potion: ["Iseult's Love Potion"],
    haunt: ['House of Usher'],
    cursed: ['Tyrfing'],
    polter: ['The Killer Doll', 'puppet'],
    tester: ['The Mad Hatter', 'magic-hat'],
    gplace: ['Jacob Marley'],
    doormat: ["Kafka's Doorkeeper"],
    coach: ['Pumpkin Coach'],
    ochick: ['Chicken Little'],
    wglass: ["Wolf in Grandma's Bed"],
    valk: ['Brynhild'],
    yeti: ['The Footprint, 1951'],
    minog: ['The Labyrinth Worm'],
    gargpk: ['La Gargouille of Rouen'],
    ggarg: ['The Grotesque'],
    cshadow: ["Dorian Gray's Portrait", 'mirror-mirror'],
    wishb: ['The Sacred Chickens'],
    toadp: ['Thirty Pieces of Silver', 'coins-pile'],
    paw: ["The Monkey's Paw"],
    pebble: ["Philosopher's Stone"],
    broth: ['Eye of Newt, Toe of Frog', 'bubbling-bowl'],
    hope: ["Yorick's Skull", 'skull-slices'],
    well: ["Mimir's Well"],
    inn: ['The Tabard Inn, 1387'],
    abbey: ['Northanger Abbey'],
    mead: ['Heorot, the Mead Hall'],
    karaoke: ["Apollo's Lyre"],
    badbarg: ["Tartini's Devil, 1713"],
    hemn: ["Arachne's Needle"],
    spindle: ['Cursed Spindle'],
    censer: ['The Botafumeiro, 1499'],
    scabb: ['The Vorpal Sword'],
    kazoo: ["Pied Piper's Flute", 'flute'],
    rusty: ['The Sword of Goujian'],
    bella: ["Quasimodo's Bell"],
    almost: ['Cloak of Invisibility'],
    bonnet: ["Prospero's Hat"],
    trouse: ['The Fiji Mermaid'],
    spareh: ["Headless Knight's Helm"],
    krampus: ['Krampus'],
    genie: ['The Genie'],
    losthat: ["Horseman's Pumpkin", 'pumpkin-lantern'],
    bishop: ['Claude Frollo'],
    gobtax: ['The Goblin King'],
    snowq: ['The Snow Queen', 'snowflake-1'],
    moond: ['Ebenezer Scrooge', 'money-stack'],
    methus: ['Methuselah'],
    goldil: ['Goldilocks'],
    cerb: ['Cerberus'],
    elvesn: ["The Shoemaker's Elves"],
    talos: ['Talos'],
    umice: ["Cinderella's Mice"],
    dryad: ['Eurydice'],
    prometh: ['Prometheus'],
    nasred: ['Nasreddin Hodja'],
    ambros: ['Ambrosia'],
    ssoup: ['Stone Soup'],
    delphi: ['Oracle of Delphi'],
    gravel: ['The Red Pill', 'pill'],
    gyog: ['Head of Medusa'],
    bootone: ['Seven-League Boots'],
    fineprint: ['The Sausage Wish'],
    windbag: ['Bag of Winds'],
    manna: ['Manna From Heaven'],
    atlantis: ['Atlantis'],
    hutleg: ["Baba Yaga's Hut"],
    kevin: ['Joyeuse'],
    durend: ['Durendal'],
    tgoat: ['Gjallarhorn', 'beer-horn'],
    toothp: ["Paul Bunyan's Axe", 'wood-axe'],
    pscythe: ["The Reaper's Scythe"],
    poolnood: ['The Oar of Odysseus'],
    stakemr: ['The Cyclops Stake'],
    asandal: ["Achilles' Armor", 'greek-temple'],
    nessus: ['Shirt of Nessus'],
    persh: ["Perseus's Shield"],
    selkie: ['Selkie Skin'],
    tailors: ['The Swindling Tailors'],
    fates: ['The Three Fates'],
    bluebeard: ['Bluebeard'],
    wisp: ["Will-o'-the-Wisp"],
    nephew: ['Death, Who Plays Chess'],
    raa: ["Ra's Sun Barge"],
    thoth: ['Thoth'],
    anubisa: ['Ammit the Devourer'],
    thorg: ['Perun'],
    buddha: ['Friar Tuck'],
    seraph: ["Isaiah's Seraph"],
    ansc: ['Eshu'],
    ogun: ['Ogun'],
    zorro: ['The Scarlet Pimpernel'],
    wizoz: ['Wizard Behind the Curtain'],
    oldment: ['Chiron'],
    mapd: ['Twenty-Sided Die'],
    gungnir: ['Gungnir'],
    ruyi: ['Ruyi Jingu Bang'],
    kusan: ['Kusanagi'],
    aegisz: ['The Aegis'],
    kavacha: ["Karna's Armor"],
    moria: ['Wrong Castle', 'castle'],
    hadesg: ['Darvaza, the Door to Hell'],
    onib: ['Shuten-doji'],
    kitsv: ['Yamata no Orochi'],
    sauronn: ['The Dark Lord'],
    necron: ['The Necronomicon'],
    cthul: ['Cthulhu'],
    round12: ['Knights of the Round'],
    valkc: ['The Valkyries'],
    djemb: ["Baba Yaga's Lantern"],
    athena: ['Athena'],
    mummym: ['The Golem of Prague'],
    goldcalf: ['Golden Calf'],
    gale: ['Typhon'],
    zeus: ['Zeus'],
    fortuna: ['Lady Luck'],
    crownno: ['The Hollow Crown'],
    globe: ['The Mappa Mundi'],
    exitsign: ["Jonah's Escape"],
    hailmaj: ['The Vivian Hailstone'],
    halffig: ['Deed to the Kingdom'],
    proxy: ["Vesta's Flame", 'fire-bowl'],
    piglet: ['The Piggy Bank'],
    frimiss: ['The Lost Weekend'],
    cushion: ['The Stone of Scone', 'stone-throne'],
    nickn: ['Book of True Names'],
    zbolt: ["Zeus's Thunderbolt"],
    ahableg: ["Ahab's Harpoon", 'harpoon-chain'],
    rootpw: ['Root Access'],
    loudest: ['The Loudest Sound'],
    biscuit: ['The Last Supper', 'bread'],
    robotman: ['The Mechanical Turk'],
    parachute: ['The First Parachute'],
    typo: ["The Devil's Contract"],
    kinghorse: ['Humpty Dumpty', 'egg-eye'],
    frog1: ['Frog'],
    goose: ['The Angry Goose'],
    sequoia: ['The Green Man'],
    candlew: ['The Lieutenant Nun'],
    jhenry: ['John Henry'],
    perseph: ['Persephone'],
    icarus: ['Icarus'],
    anubish: ['Anubis'],
    athenah: ['Odysseus'],
    thorh: ['Thor'],
    drach: ['Vlad the Impaler'],
    zorroh: ['Zorro'],
    quetzh: ['Quetzalcoatl'],
    pelehh: ['Pele'],
    nemoh: ['Captain Nemo'],
    frankh: ['Victor Frankenstein'],
    badger: ['Honey Badger'],
    stick: ['Bone Needle'],
    lid: ['Thimble'],
    grease: ['Loose Thread'],
    bad: ['A Knot'],
    cactus: ['The Falling Saguaro'],
    boom: ["Tutankhamun's Boomerang"],
    qhook2: ["Maui's Jawbone Hook"],
    antlers: ["Actaeon's Antlers"],
    shell: ['The Sewer Shell'],
    flower: ["The May Queen's Crown"],
    leafcl: ['The First Fig Leaves'],
    catnip: ["Androcles' Thorn"],
    clover: ["Napoleon's Clover"],
    bolt: ['Lightning at 10:04'],
    cicada: ['Brood X'],
    balll: ['Widecombe, 1638'],
    pumpkin: ['The Sincerest Patch'],
    hive: ["Notre-Dame's Beehives"],
    spring: ["Cleopatra's Pool"],
    volcano: ['The Cornfield Volcano'],
    reef: ['The Subway Car Reef'],
    eyestorm: ['The Great Red Spot'],
    wolfpack: ['Six Pups in the Snow'],
    bees: ['The Bees Who Were Told'],
    hum: ['The Hummingbird Warrior'],
    bowerb: ['The Borrowed Jackdaw'],
    spiritt: ['The Walking Soul'],
    beaver: ['The Parachute Beavers'],
    firefly: ['The Firefly Tin'],
    raven: ['A Raven of the Tower'],
    mantisk: ["Wang Lang's Mantis"],
    oakp: ['The Upas Tree of Java'],
    quick: ['The Swamp of Giving Up'],
    vulture: ['The Stymphalian Birds'],
    hyena: ['The Lions of Tsavo'],
    locust: ["Albert's Swarm, 1875"],
    fireants: ['The Raft of Fire Ants'],
    gas: ['Swamp Gas, Officially'],
    dust: ['The Tasmanian Whirlwind'],
    kudzu: ['The Vine That Ate Georgia'],
    qants: ['The Atom Test Ants'],
    xbow: ["Tell's Second Bolt"],
    hat: ['The Hiding Hard Hat'],
    plate: ["Henry VIII's Big Armor"],
    rocket: ["The Robot Boy's Boots"],
    mask: ["The Dancer's Mask"],
    dynamite: ['Mail-Order Dynamite'],
    powder: ['The Failed Elixir'],
    bulb: ['The 3,000th Filament'],
    telegraph: ['What Hath God Wrought'],
    scope: ["Galileo's Spyglass, 1610"],
    type: ["The Caretaker's Novel"],
    tape: ['The Apollo 13 Fix'],
    sewing: ["Elias Howe's Nightmare"],
    crafting: ['Nine Squares of Oak'],
    overtime: ['The Five-Dollar Day, 1914'],
    runway: ['Versailles, 1973'],
    tutor: ['The Talkative Owl'],
    skylin: ['Lunch on the Beam, 1932'],
    cobbler: ['The White Armory'],
    junk: ['The One-Robot Planet'],
    factory: ['The Golden Ticket Works'],
    library: ["The Last Man's Library"],
    plant: ['Wardenclyffe, 1901'],
    saloon: ['Aces and Eights'],
    turnst: ['Kinshasa, 4 A.M., 1974'],
    wingm: ['Cyrano de Bergerac'],
    smithy: ['The Sushi Swordsmith'],
    tinker: ['The Clock Tower Doc'],
    vending: ['The Holy Water Machine'],
    rgoose: ['The Exclusion Zone Boar'],
    gremlin: ['Something on the Wing'],
    drones: ['The Gatwick Drones'],
    short: ['Robot Number Five'],
    landlord: ['The 1904 Landlord'],
    grays: ['The Roswell Grays'],
    wand: ["Prospero's Staff, Unbroken"],
    jester: ["Hop-Frog's Torch"],
    cloak: ['The Hand-Me-Down Mask'],
    trojanh: ['The Ship of Theseus'],
    prayb: ['The 108 Beads'],
    cauldron: ["Medea's Cauldron"],
    riddle: ['The Exeter Book, 975'],
    incense: ["The Wise Man's Gift"],
    scrollr: ['The Copper Scroll'],
    fasting: ['One Grain of Rice'],
    aponi: ['A Thousand Paper Cranes'],
    resur: ['Lazarus, Day Four'],
    sabbath: ['The Seventh Day'],
    eforest: ['Broceliande'],
    plague4: ["Frogs in Pharaoh's Bed"],
    skel: ["The Dragon's Teeth"],
    zombie: ['The Farmhouse Dead, 1968'],
    mummy: ['The Unlucky Mummy'],
    whip: ["The Fox's Rose"],
    claws: ['The 1823 Grizzly'],
    trout: ['Frozen Leg of Lamb'],
    vinew: ['Briar of a Hundred Years'],
    scorp: ['The Scorpion, Midstream'],
    pistol: ['Submarine Shrimp'],
    puffer: ["Captain Cook's Supper"],
    sunst: ['Xiuhcoatl'],
    qtriffid: ['Front Lawn, Row One'],
    bark: ["Daphne's Bark"],
    beesuit: ["The Detective's Veil"],
    scarabam: ['The Heart Scarab'],
    qfeather: ["Freya's Falcon Cloak"],
    sun: ["Clytie's Sunflower"],
    truffle: ["Rossini's Turkey"],
    honey: ["The Lion's Honey"],
    qhivejar: ['The Last Acorn'],
    wildfire: ['Yellowstone, 1988'],
    hiber: ['24 Days on Mount Rokko'],
    photo: ['The First Green Breath'],
    migrate: ['Across the Land Bridge'],
    salmon: ['The Salmon of Knowledge'],
    rain: ['Bus Stop in the Rain'],
    quake: ['Namazu Turns Over'],
    crows: ['The Mask and the Crows'],
    qbloodm: ['The Red Moon Rises'],
    qbearf: ['Exit, Pursued by a Bear'],
    bullrun: ['Pamplona, 8 A.M.'],
    oak: ['The Major Oak'],
    moon: ['Moon Over the Moors'],
    eel: ["Humboldt's Eels"],
    chame: ['The Late Chameleon'],
    queenbee: ["Simpleton's Queen Bee"],
    mammothw: ["Wrangel's Last Mammoth"],
    tricera: ['The Dueling Triceratops'],
    kami: ['Kodama'],
    saber: ['The Smilodon of La Brea'],
    eclipse: ['The Eclipse of 585 B.C.'],
    nail: ['The Golden Spike, 1869'],
    shock: ["Galvani's Frog Legs"],
    grapple: ['The Third Dungeon Hook'],
    saw: ['The Chainsaw Hand'],
    sledge: ['The Berlin Hammer'],
    skillet: ['The Bulletproof Skillet'],
    neonk: ["The Courier's Katana"],
    dive: ["The Protector's Suit"],
    hazmat: ["The Chemist's Suit"],
    forcef: ['The Slow Knife Shield'],
    magnet: ['Magnet Mountain'],
    truck: ['The Chuck Wagon, 1866'],
    juke: ['The One-Punch Jukebox'],
    fireworks: ['The Birthday Dragon'],
    battery: ['The Baghdad Battery'],
    cooker: ["Papin's Digester"],
    jetp: ['The Olympic Jetpack'],
    warpp: ['The World-Skip Pipe'],
    steam: ['Rocket, the Engine of 1829'],
    press: ["Gutenberg's Press, 1455"],
    qpellet: ['The Big Dot'],
    qorigin: ['Pearls in the Alley'],
    qretcon: ['The Dream Season'],
    assembl: ['The Paperclip Factory'],
    heistc: ['The Eleven'],
    getaway: ['The Scorpion Driver'],
    dwarfs: ['Brokkr and Sindri'],
    butler: ['The Sky Apartment Maid'],
    train: ['The Crash at Crush'],
    madsci: ['Rotwang of Metropolis'],
    cyberz: ['The Red-Eye Mercenary'],
    bow: ["Artemis's Silver Bow"],
    flamesw: ["The Sword at Eden's Gate"],
    aegis: ['The Shield of Achilles'],
    wardrum: ["Drake's Drum"],
    ball: ["John Dee's Black Mirror"],
    manekin: ['The Cat of Gotokuji'],
    hoard: ["The Dragon's Stolen Cup"],
    miracle: ['Eight Nights of Oil'],
    proph: ['The Writing on the Wall'],
    golem: ['The Stone Guest'],
    pchick: ['The Bennu Bird'],
    exorc: ['The Streetlight Priest'],
    djinn: ["The Fisherman's Jinni"],
    qhealer: ['The Flower Girl'],
    gladiat: ['Spartacus'],
    vamp: ['The Blood Countess, 1610'],
    puppetm: ["Plato's Puppeteer"],
    curseg: ["The Boy King's Curse"],
    nmare: ["Fuseli's Nightmare, 1781"],
    qtotem: ['The Macuahuitl'],
    qsnakew: ["Aaron's Rod"],
    stormcr: ['Beads of the Rain Queen'],
    hide: ["The Berserker's Shirt"],
    qbarkarm: ['Ribs of the Wicker Man'],
    tornado: ['The Kansas Twister'],
    jungle: ["Fawcett's Lost City"],
    pandora2: ['Gaia'],
    thunderlz: ['Brontosaurus, Reinstated'],
    dragk: ['Hatched in the Pyre'],
    rail2: ['The Coin Railgun'],
    steamfist: ['The Flying Fist'],
    qmooncan: ['The Baltimore Moon Gun'],
    suit: ["Charlemagne's Tablecloth"],
    madinv: ["Aunt Effie's Rocket, 1926"],
    cheat: ['Thirty Lives'],
    heistd: ['Seat 18, 1971'],
    blackout: ['Blackout, July 1977'],
    dlc: ['Beat Up the Car'],
    qmoonr: ["In the Moon's Eye, 1902"],
    casino: ['Monte Carlo, 1913'],
    rail: ['Promontory Summit, 1869'],
    chef: ['The Soup Man'],
    aiover: ['The Calm Red Eye'],
    trident: ["Poseidon's Trident"],
    scale: ['The One Missing Scale'],
    halo2: ["Saint Elmo's Fire"],
    qring: ['The Ring of Gyges'],
    qhaunta: ['The Empty Brother'],
    carpet: ["Solomon's Carpet"],
    qghostsh: ['The Mary Celeste, 1872'],
    kitsune: ['Tamamo-no-Mae'],
    uni: ['The Tapestry Unicorn'],
    mermaid: ["Andersen's Mermaid"],
    chosen: ['The Monkey-Tailed Boy'],
    celest: ['The Jade Emperor'],
    cyclops: ['Polyphemus'],
    lich: ['Koschei the Deathless'],
    druidh: ['The Druid of Anglesey'],
    wereh: ['Beast of Gevaudan'],
    beasth: ['The Monster Kid'],
    hermit: ['The Bird Wizard'],
    cowboy: ['Bass Reeves'],
    baron: ['Last of the Whip Clan'],
    spidq: ['Arachne'],
    treeq: ['The Madagascar Tree'],
    swampq: ['The Swamp Ogre'],
    algo: ['The Endless Feed'],
    colossus: ['The Colossus of Rhodes'],
    kidking: ['Caligula'],
    Lspidq0: ['The Winning Cloth'],
    Lspidq1: ['Her Unfinished Row'],
    Lraptorq1: ['She Opened the Door'],
    Lcolossus0: ['The Thumb of Rhodes'],
    Lcolossus2: ['Rhodes for Scrap'],
    Lkidking0: ['The War on the Sea'],
    Lkidking2: ['If They Had One Neck'],
    bottle: ["Aeolus' Last Wind"],
    qboywiz: ['The Boy Who Got the Letter', 'envelope'],
    customer: ['The Game Master'],
    Lemperb0: ['The Throne Guard'],
    Lgale2: ["Typhon's Cloak"],
  },
  CNAMES = {
    omelet: ['Golden Omelet', 'The most expensive breakfast ever cooked.'],
    birdbrains: ['Mail Call', 'A letter arrives, and not by the front door.'],
    snakeoil: ['Snake Oil', 'A man in a beaked mask has a bottle for you.'],
    midnightsnack: ['Midnight Snack', 'Even ghosts get hungry.'],
    allin: ['All In', 'A one-legged man sits down at the table.'],
    sugarrush: ['Sugar Rush', 'Who puts a coffee pot in a house made of candy?'],
    loosethreads: ['Loose Threads', 'It bit somebody clever.'],
    trashpandaheist: ['Trash Panda Heist', 'Little masked hands meet a professional.'],
    damnedifitsuptocode: ['Up to Code', 'Big teeth, and now a tool belt.'],
    criticalmoss: ['Trail Knowledge', 'A student of plants gets better shoes.'],
    birdseedfutures: ['Sharp Pointy Teeth', 'It looks harmless. Even the owl flew off.'],
    hotspringpeacetreaty: ['Hot Spring Truce', 'Everyone is calmer in warm water.'],
    electricsushi: ['Electric Sushi', 'A chilled fish, and a shock.'],
    beearmorbrunch: ['Honey Trap', 'Dress for the hive, leave with the gold.'],
    spicycompost: ['Slow Burn', 'Something hot landed on something very old.'],
    counterpunch: ['Counterpunch', 'Poke the spiky one and see.'],
    flannelclearcut: ['Clear Cut', 'A very large man walks into some trees.'],
    quietzone: ['Quiet Zone', 'He never heard it ring.'],
    thelunchrush: ['The Lunch Rush', 'He brought his own box to a restaurant.'],
    crumbsontheswitchboard: ['Something in the Bread', 'The dinner guests have started to twitch.'],
    prophecygetsacorrection: ['The Sky Is Falling', 'For once, the hen was right.'],
    midnightpumpkinpie: ['Stroke of Midnight', 'Her ride expires at twelve.'],
    cynicsroyalroast: ['Out of My Light', 'He asked the king to stop blocking the sun.'],
    talltalejackpot: ['Tall Tale', 'None of this happened, and they paid him anyway.'],
    technicallyanexorcism: ['Bless This Machine', 'Holy smoke meets something haunted that plugs in.'],
    underdogcrusade: ['Rise, Warrior', 'She came for the fallen, and one stood back up.'],
    carefulwhatyouwishfor: ['Careful What You Wish For', 'One finger is left, and here is another way to ask.'],
    frozenfeet: ['Outrun the Storm', 'Gotta move. The sky is right behind you.'],
    quorum: ['Nevermore', 'They gather on the wires. One of them talks.'],
    hardfeelings: ['Hard Feelings', 'She sees what he is carrying over his shoulder.'],
    boneshaveopinions: ['Two Bad Wishes', 'A paw and a bone, and neither one is on your side.'],
    secretingredient: ['Secret Ingredient', 'This time the soup really is about the rock.'],
    nobodylook: ['Nobody Look', 'Polished bronze makes a fine mirror.'],
    awkwardsilence: ['Awkward Silence', 'Somebody is going to have to say something.'],
    wrathofzeussrivals: ['Thunder Gods', "One storm god picks up another one's weapon."],
    weighingoftheheart: ['Weighing of the Heart', 'One writes down the score. One eats the losers.'],
    childrenofthenight: ['Children of the Night', 'What music they make.'],
    journeytothewest: ['Journey to the West', "A monkey's staff, and a very long trip ahead."],
    twentythousandleagues: ['Twenty Thousand Leagues', 'Deeper than anyone has any business going.'],
    illbebackup: ["It Won't Stop", 'It came from the future, and now it is on fire.'],
    latefees: ['Late for Everything', 'He has all the time in the world, and still ran late.'],
    upupdowndown: ['Up Up Down Down', 'Your thumbs remember.'],
    noheroeshere: ['One Last Job', 'He has been one step behind them all night.'],
    enlightenment: ['Enlightenment', 'Even a jolly friar can sit still under this tree.'],
    doublefeature: ['Double Feature', 'Two scary movies back to back.'],
    kaijufight: ['Kaiju Fight', 'Insurance does not cover downtown.'],
    fullparty: ['Gotta Get Them All', 'It is small, it is loyal, and you have two former enemies with it.'],
    lordofall: ['Talk to the Animals', 'He asked the enemy nicely, in its own language.'],
    flawless: ['Flawless', 'You broke the combo. He has another form.'],
    licensedtoannoy: ['License to Annoy', 'That is not for signing autographs.'],
    testpassed: ['Test Passed', 'Two behind a curtain. Which one is real?'],
    getthebandbacktogether: ['Get the Band Back Together', 'One last show, for a good cause.'],
    gooddog: ['Good Dog', 'He waited at the station, and you came back.'],
    roadtrip: ['Clean Getaway', 'Engine running. Bags heavy.'],
    trinketofthedeep: ['The Deep Wakes', 'It was dead and dreaming until somebody touched the sea.'],
    heavenscourt: ["Heaven's Court", "Somebody stole from the emperor's palace."],
    secondbreakfast: ['Blurry Footage', 'The camera shakes. Something big is out there.'],
    heartoftheforest: ['The Forest Marches', 'It walks now, and it knows who has the axe.'],
    youreaditoutloud: ['You Read It Out Loud', 'There was a warning on the cover.'],
    mopandbucket: ['Mop and Bucket', 'The chores are doing themselves. Too many chores.'],
    bestfriendsforever: ['Gilgamesh and Enkidu', 'A king and the wild man sent to stop him.'],
    fivesmoothstones: ['Five Smooth Stones', 'The smaller one had better aim.'],
  };
for (const k in NAMES) {
  const o = D[k] || H[k];
  o.n = NAMES[k][0];
  if (NAMES[k][1]) o.i = NAMES[k][1];
}
for (const x of X)
  if (CNAMES[x.id]) {
    x.n = CNAMES[x.id][0];
    x.h = CNAMES[x.id][1];
  }
D.cerb.x = 'Put 3 marks on an enemy, twice (each mark adds 1 when you attack it). It can be the same enemy.';
H.zorroh.n = 'The Masked Rider';
// what really happened, behind the Story button: only cards whose story is written here rather than in ui.js
const STORY = {
  tardig: "In April 2019 a small Israeli ship crashed on the Moon with a few thousand tardigrades on board, all dried up. That is how they wait. They can do it for years, without air, in the cold. Add water and they walk away. There is no water there.",
  boilr: "A boy in Peru heard from his grandfather that there was a river in the jungle that boils. He became a geologist and everybody told him that there was no such thing. Then he went to look. It runs hot for almost four miles, and small animals that fall in are cooked.",
  togo: "In the winter of 1925 dog teams carried medicine across Alaska to save the children of Nome. A dog called Balto ran the last stretch into town and got the statue. Togo was twelve. He ran the longest and worst part, over sea ice that was breaking up in a storm.",
  cheese: "Every spring at Cooper's Hill in England somebody rolls a round cheese down a slope so steep that you cannot walk it. Everybody runs after it. They do not run for long. The first one at the bottom keeps the cheese, and there are ambulances.",
  pando: "In Utah there is a wood of about 47,000 aspens, and it is one tree. They are all the same root, coming up again and again. It covers more than a hundred acres and weighs as much as forty blue whales. It is thousands of years old and deer are eating its children.",
  playpos: "An opossum does not decide to play dead. It faints. The tongue comes out, it goes stiff, and it smells as if it had been dead for days. It can stay like that for hours. Then one ear moves.",
  lochfoto: "In 1934 a respected doctor from London gave a newspaper a photo of something with a long neck in Loch Ness. For sixty years it was the best picture there was. Then a very old man said that they had made it out of a toy submarine and some putty.",
  dropbear: "Australians warn every visitor about it. It looks like a koala, but it is as big as a dog, and it drops onto your head out of a tree. Put some black yeast spread behind your ears, they say. They are very serious about it. A museum in Sydney has a page on it.",
  champaw: "She is said to have killed 436 people in Nepal and India, more than any other animal we know of. An army had been sent and had not caught her. In 1907 one man followed the trail of the last one. Her teeth on one side had been shot away years before. She could not hunt anything faster.",
  boxhooks: "A small gold puzzle box, bought from a man who did not haggle. You slide one side, and something clicks. The bell starts. The walls open, and they come in, very polite, with pins and hooks. They say that they have such things to show you.",
  gum3: "Tomato soup, then roast beef, then blueberry pie, all in one stick of gum. He said that it was not quite ready. She chewed it anyway. The soup was fine. The beef was fine. Then she began to turn blue.",
  radwater: "In the twenties you could buy small bottles of water with radium in it. It was certified: it really was radioactive. It was good for everything, said the label. Some people drank it every day and told all their friends. The newspapers wrote about how that ended.",
  rockfeet: "In the first games with big guns somebody noticed something. If you jump, look down, and shoot the floor, it costs you half of your life and you land on the roof. Nobody had planned it. The people who made the games put more roofs in.",
  rockpet: "For Christmas 1975 you could buy a stone in a box with air holes and a bed of straw. The booklet explained how to train it. Stay went well at once. For roll over you needed a hill. The man sold more than a million of them.",
  redshirt: "The captain goes down to the planet with his two best friends and a young man in red whom you have not seen before. He looks at a strange flower. The captain says to spread out.",
  zolt: "At the end of the fair there is an old machine with a wizard in a glass box. A boy puts in a coin and wishes that he was big. The eyes light up and a card comes out. Then he sees that it is not plugged in.",
  ans42: "They built the greatest computer ever and asked it for the answer to life and everything. It said that it would have to think about it. Seven and a half million years later it told them. They were not pleased. You never really knew what the question was, it said.",
  rainroof: "It is raining on the roof. He was built to last four years, and that is up tonight. He could let the policeman fall, and he pulls him up. He tells him what he has seen, out past the stars, that nobody else will ever know about. Then he sits down in the rain.",
  rug91: "Two men came for money from somebody with the same name. They had the wrong house. One of them ruined his rug. He is not an angry person, but that rug held the whole room together, so he went to see the other man about it.",
  boaty: "In 2016 a British science office let the public name its new polar ship. The public found a very silly name and voted for it, 124,000 times. The Minister said that the ship would get a proper name. The small yellow submarine on board got the silly one.",
  area19: "In 2019 somebody wrote a joke online: let us all run into the secret air base in the desert at three in the morning. Two million people said that they would come. About a hundred and fifty stood at the gate. They took pictures. It was a nice party.",
  bluebox: "A blue police box stands on the corner. It was not there yesterday. The door is open a little, and behind it there is a room as big as a church, with a light going up and down. Somebody in a long scarf asks if you would like to see something.",
  skydoor: "He has lived in the same nice town for thirty years. One day he takes a boat and sails to the end of the sea, and the front of the boat goes through the sky. It is painted. He puts his hand on it, walks along it, and there are some steps and a door.",
  atticgame: "Two children find a board game in an old house. They roll. A wasp as big as a cat comes in, then monkeys, then a lion, and a man with a beard who has been inside the game since he was twelve. The only way to stop it is to finish.",
  petplague: "In September 2005 a boss in an online game gave a blood disease to the people who fought him. It was supposed to stay in the cave. Somebody called his pet away at the wrong moment, and it carried the disease to town. Whole cities were full of bones. Doctors wrote papers about how people behaved.",
  signal87: "On 22 November 1987 two television stations in Chicago were taken over in one night. For about ninety seconds a man in a rubber mask rocked in front of a turning sheet of metal and talked nonsense. Then the programme came back. They never found out who he was.",
  whiteye: "You are alone in the game. You are sure of that. But there is a tunnel that you did not dig, and the leaves are gone from some trees, and far away in the fog somebody who looks like you is standing still. The makers say that he was never there. They write it in every update: removed him.",
  springh: "London, 1837. A tall man in a cloak rings at a door and asks for a light. When she brings a candle he spits blue fire and is gone over the rooftops in one jump. The Lord Mayor read out the letters about him. People saw him for the next sixty years.",
  mona11: "On a Monday in August 1911 a man who had worked at the Louvre put the Mona Lisa under his coat and walked out. It took a day before anybody noticed. Then people stood in long lines to look at the empty space on the wall. She was in a trunk in his room for two years.",
  cottin: "Two girls in Yorkshire took photographs of fairies by the stream. The man who invented the greatest detective in the world wrote a book to say that they were real. The girls had cut them out of paper and stood them up with hatpins. They only said so when they were old. One of them still said that the last picture was true.",
  pigmiss: "In the war an American scientist taught pigeons to steer a bomb. Three of them sat in the nose, each in front of a small screen, and pecked at the picture of the target. Two out of three decided. It worked in tests. The generals laughed, and that was the end of it.",
  solit: "Every computer in every office had it. Red nine on black ten. When you got all four kings home, the cards jumped off the piles one by one and bounced across the screen and left trails. No game has ever thanked you better, and nobody was working.",
  sisyp: "King Sisyphus cheated death twice, so the gods found something for him to do. He pushes a rock up a hill. Just before the top it gets away from him and rolls all the way down. He walks after it. A French writer said that we must imagine him happy on the way.",
  phaet: "The Sun promised his son anything he liked. The boy wanted to drive. The horses knew at once that it was not the usual hand. They went too high and the earth froze, they went too low and it burned, and Zeus had to stop it with a thunderbolt.",
  tamlin: "He belongs to the queen of the fairies, and tonight he will be her payment to hell. Pull me off the white horse, he tells the girl, and hold me. They will turn me into a snake, and a bear, and a burning coal. Hold me and do not be afraid. She held him.",
  naglf: "The Norse said that at the end of the world a ship will come loose, and it is built out of the fingernails and toenails of the dead. So cut them before you bury somebody. Every nail you leave on makes the ship a little bigger.",
  bucket: "The men of Modena beat the men of Bologna in 1325. Legend says the whole war was about a wooden bucket that somebody had stolen from a well. They still have it, in the town hall. A copy hangs in the tower, so that nobody steals the real one.",
  maupin: "Julie d'Aubigny sang at the opera in Paris and could fight better than any man there. At a ball around 1695 she came dressed as a man and kissed a young lady on the dance floor. Three noblemen asked her to step outside. She did, beat all three, and came back in.",
  yasuke: "He came to Japan from Africa with a priest from Italy. The warlord Nobunaga had never seen anybody like him, liked him at once, and talked with him for hours. He gave him a house, a servant and a short sword. When Nobunaga was betrayed, Yasuke fought on that same night.",
  bayeux: "It is seventy metres long, and it is not a tapestry. It is wool sewn on linen, and nobody knows for certain who did it. When the comet comes over the roof, six men point at it, and the words above them say: they wonder at the star. Then there is a war.",
  shahma: "Under the ground lives the queen of the snakes, half woman, wise and kind. A young man fell into her garden and she let him go, if he would never say where she was. The king was ill, and only her flesh could heal him. The young man told. She knew he would, and told him which part to eat.",
  xolotl: "The Aztec god with the head of a dog went down into the land of the dead with his brother and came back with the bones that people are made of. Every night he walks the Sun through the dark. A dog was buried with the dead, so that somebody would know the river.",
  rocegg: "Sinbad woke up alone on an island and saw a huge white dome with no door. He walked around it: fifty steps. Then the sky went dark. It was not a building. The mother was coming home, and she fed elephants to her children.",
  urashb: "A fisherman saved a turtle, and it took him to the palace under the sea. He stayed three days and was given a box that he must never open. When he got home everybody he knew had been dead for three hundred years. He opened it. It had his years in it.",
  shuck: "On 4 August 1577, in a terrible storm, a black dog as big as a calf is said to have run through two churches in the east of England. People died where they knelt. In one of them it left burned marks on the north door. You can put your fingers in them.",
  tarasq: "It had a lion's head, six legs, a turtle's shell and a snake's tail, and it ate the people along the Rhone. Martha walked up with a cross and holy water. It lay down, and she led it into town on her belt. The people were still afraid and killed it. Later they were sorry, and named the town after it.",
  jiang: "In China they used to say that the dead who fall far from home cannot rest, so a priest makes them hop back at night in a row, with a bell. If one gets loose it hunts by listening to your breath. A line of sticky rice will stop it, and so will a paper with the right words on its forehead.",
  nuckel: "On the Orkney islands they did not like to say its name. A horse comes out of the sea, and the rider has grown into its back. It has no skin. You can see the black blood going round. Its breath makes the crops die. It cannot stand rain or a stream, so run for the stream.",
  meat76: "On a clear day in March 1876 meat fell out of the sky over a farm in Kentucky. The farmer's wife was making soap in the yard. Two men tasted it and thought it was mutton or venison. The best guess is that some vultures had eaten too much.",
  spagh: "On 1 April 1957 a serious British news programme showed a family in Switzerland picking spaghetti off the trees. Hundreds of people rang up. Some wanted to know how to grow it. Put a sprig in a tin of tomato sauce, they were told, and hope for the best.",
  vlamb: "Travellers told of a plant in the far east with a lamb growing on top of it. It ate the grass around it as far as the stalk would bend, and then it died. People were trying to explain cotton. They knew that wool comes from sheep, so they put a sheep in.",
  hyperi: "The tallest tree we know of is a redwood in California, about 380 feet high. It was found in 2006. The park does not say where it is. People went looking anyway, so now the ground around it is closed, and there is a fine of up to 5,000 dollars.",
  kaldi: "Legend says a goatherd in Ethiopia saw his goats dancing on their back legs after eating some red berries. He tried one. Then he danced too. He took the berries to a monastery, where a monk threw them into the fire, and everybody came to see what smelled so good.",
  fatbear: "Every autumn the brown bears of Katmai in Alaska eat salmon until they can hardly walk, because they will not eat again until spring. Every autumn the public votes for the fattest one. There is a bracket. The bears are not told.",
  beeball: "One giant hornet can kill a whole hive. Japanese honeybees let the scout come in. Then hundreds of them close around it in a ball and shiver until the middle is as hot as 46 degrees. The bees can take a little more heat than the hornet can.",
  moonhoax: "In August 1835 a newspaper in New York reported that a famous astronomer had seen life on the Moon: goats with one horn, beavers on two legs, and people with the wings of bats. The story ran for a week. The astronomer was in South Africa and had not been told.",
  antsjar: "In dry places some ants never go outside. The others feed them until they are as round as a grape. Then they hang from the ceiling, deep underground, full of sweet juice. In a bad season the nest comes and drinks them.",
  pecos: "He fell out of a wagon as a baby and was raised by coyotes. He used a live rattlesnake for a rope. When there was no horse that could keep up with him, he put the rope around a tornado and rode that.",
  tepeyo: "The Aztecs knew a god who was a jaguar, and his spotted skin was the night sky. His name means heart of the mountain. When you shout into a valley and something shouts back, that is him. When the ground shakes, that is also him.",
  cigsnail: "A pretty shell on a reef, with a harpoon inside. The poison of a cone snail has no cure. Divers call it the cigarette snail, because they say that is how much time you have. It is not quite true. It is not quite a joke.",
  oldtree: "A student in Nevada wanted to know how old a pine was. The forest service let him cut it down. One story says that his tool had got stuck in it. When the rings were counted there were more than 4,800. It was the oldest tree that anybody had ever known.",
  mendel: "A monk in Brno grew about 28,000 pea plants behind his monastery and wrote down round, wrinkled, yellow, green. He found the rules of how things are passed on. He sent it to forty people. Hardly anybody answered. They found it again sixteen years after he died.",
  numst: "Late at night on the short wave a woman's voice reads out numbers. Some stations play a bit of music first, so that you know who it is. Hardly anybody ever says who she works for. Somebody with a pencil is writing them down.",
  spintop: "He carries a small metal top. If it falls over, he is awake. If it goes on spinning, he is not. At the very end he spins it on the table, sees his children, and does not stay to look.",
  dress15: "One evening in February 2015 a mother sent a photo of a dress for a wedding. Half of the world saw blue and black. The other half saw white and gold, and neither half could be talked out of it. It has to do with what kind of light your brain thinks it is in.",
  potbat: "Push a copper coin and a zinc nail into a potato and you get about one volt. Two of them will run a clock. The power comes from the zinc, not from the potato, but nobody has ever put that on the poster at the science fair.",
  owltoy: "For Christmas 1998 everybody wanted the small furry thing with big eyes that slept, snored and slowly learned to talk. In January the people who guard America's secrets banned it from the building. They thought that it was recording. It was not. It only seemed that way.",
  acoukit: "In the sixties the CIA put a microphone in a cat's ear and an aerial along her tail, to sit near two men on a bench and listen. The papers are public. Cats do not go where you send them. One old story says that a taxi ended the first test, and somebody else who was there says that it did not.",
  tycmoose: "Tycho Brahe measured the sky better than anybody before the telescope. He had a metal nose, because of a duel about mathematics. He also had a tame moose. It went to a nobleman's dinner, drank a lot of beer, fell down the stairs, and that was that.",
  elclock: "Al-Jazari built machines for a palace in what is now Turkey and wrote down exactly how. His elephant had an Indian water clock in its belly, a Greek serpent, an Egyptian phoenix and a Persian carpet. Every half hour a ball dropped, a bird sang and the driver hit the elephant on the head.",
  fridgez: "She opened her fridge in New York and there was a temple in it, with stairs and fire, and something that said one word. Three men came with a machine and looked. By then there was only lunch meat.",
  theremin: "A wooden box with a metal rod and a metal loop. You never touch it. One hand in the air makes it higher, the other makes it louder. Films about flying saucers loved it afterwards, because it sounds like somebody who has died and is not unhappy about it.",
  y2kpan: "Many computers only kept the last two digits of the year. At midnight they would think it was 1900, and people were afraid that banks and power stations would stop. Some people filled the cellar. Programmers worked for years, quietly, and then hardly anything happened, and everybody said that it had been silly.",
  catbox: "Put a cat in a closed box with something that may or may not go off, said a physicist in 1935. Until you look, your sums say that the cat is alive and dead. He did not mean that it was true. He meant that something was wrong with the sums.",
  norton: "In 1859 a man in San Francisco who had lost all his money told the newspaper that he was Emperor of the United States. The city went along with it. Restaurants took his home made banknotes, policemen saluted, and he ordered a bridge to be built that is there today.",
  finedog: "He sits at the table with his cup. The wall is on fire, and the ceiling, and the chair next to his. He looks at it. He decides that he is all right with how things are going. Everybody has had that week.",
  ghosthire: "A nice dead couple cannot get the new owners out of their house. There is a man in the model of the town in the attic, with a striped suit and a business card. He will do it. You only have to say his name three times. Do not.",
  kantele: "In the Finnish songs an old wise man kills a giant pike and makes a harp out of its jaw, with hair for strings. When he plays, the bear climbs onto the fence, the eagle leaves her young, and everybody weeps. In the end he weeps too, and his tears roll into the lake and turn into pearls.",
  momot: "An old woman found a giant peach in the river, and there was a boy in it. When he was big he went to fight the ogres with a bag of millet dumplings. A dog, a monkey and a pheasant each asked for one, and each of them came along for it.",
  birbal: "A poor man stood in a freezing lake all night for a prize. The emperor would not pay, because the man had looked at a lamp far away, so he had been warm. The next day his minister Birbal cooked rice, with the pot hanging as high as a roof over a small fire. It will get hot, he said. The man was paid.",
  chelm: "The wise men of Chelm wanted some light on dark nights. So when the Moon was full they put out a barrel of water, waited until it had climbed in, and quickly nailed down the lid. Two weeks later they opened it. Somebody had stolen the Moon.",
  stingyj: "Jack tricked the Devil twice, so when he died hell would not have him. Heaven would not either. The Devil threw him one hot coal for the road. Jack put it in a turnip that he had been eating, and has walked around with it ever since. In America they found that a pumpkin is easier to cut.",
  gef: "In 1931 a family on a lonely farm on the Isle of Man said that something lived behind their walls. It talked. It told them it was a mongoose, born in India, and extra extra clever. Reporters came. They heard a voice, saw some hairs from the family dog, and never saw Gef.",
  parment: "In France nobody would eat potatoes. People said they gave you leprosy. So a chemist called Parmentier planted a field of them near Paris and put soldiers around it by day, as if it held a treasure. At night he sent the soldiers home. By morning the potatoes had been stolen and planted.",
  kingcake: "For hundreds of years people have baked one dry bean into a cake in January. Whoever finds it in their slice is king for the day and may give orders. The Romans did something like it in December. Then the servants gave the orders.",
  marilw: "In Wales around New Year a horse's skull on a pole, with ribbons and a white sheet, comes to your door at night and sings. You have to answer in rhyme. It sings back. When you cannot think of another verse it comes in, and you have to give it beer.",
  voyn: "There is a book in a library at Yale full of plants that do not exist, naked ladies in green pipes, and neat writing in no known language. The skin of its pages comes from the early 1400s. Code breakers who won wars have tried it. It may say something. It may not.",
  tarrare: "A Frenchman in the 1790s could eat a quarter of a cow in a day and stay thin. He did it in the street for money: corks, stones, a basket of apples. The army had him swallow a wooden box with a letter in it. He was caught on his first trip.",
  till: "Till was a rascal in old Germany who did just what he was told. Bake whatever you like, said the baker, what else, owls and monkeys? In the morning there were owls and monkeys, all made of bread. He sold them at the church and made more than the baker did.",
  echon: "A Greek mountain nymph talked so much to cover for Zeus that Hera took her words away. After that she could only repeat the last thing somebody else had said. In the end only the voice was left, and it still answers in the hills.",
  arethu: "A river god chased a nymph across Greece. Artemis turned her into a spring, and she ran under the sea bed and came up again in Sicily. The spring is still there, right beside the harbour of Syracuse.",
  lyreb: "The lyrebird of Australia sings by copying what it hears. One famous wildlife film has a camera shutter, a car alarm and a chainsaw, and all of them are the bird. Two of the three birds in that film had grown used to people. They lived in captivity.",
  jellyold: "When one small jellyfish is hurt or starving it does not have to die. It shrinks, sinks, turns back into the baby form it grew from, and starts again. Nobody knows how many times it can do that.",
  cocoocto: "Off Indonesia divers filmed an octopus walking over the sand on stiff legs with two halves of a coconut under its body. When something came near, it climbed in and pulled them shut. It is one of the few animals without a backbone known to carry a tool for later.",
  shellq: "When a good empty shell washes up, hermit crabs too small for it wait beside it. More come, until they stand in a line from big to small. Then the biggest moves in, and one after another everybody moves up a house.",
  crowx: "In the Japanese city of Sendai crows put walnuts on the road at a crossing. Cars crack the shells. When the light goes red the crows walk out with the people and eat.",
  honeyg: "In parts of Africa a small brown bird calls to people and flies ahead of them to a wild bees' nest. They open the tree and take the honey. The bird gets the wax. In Mozambique the honey hunters have a special call to say that they are ready.",
  goosetree: "Nobody in Europe had ever seen this goose lay an egg, because it nests in the far north. So for hundreds of years books explained that it grew on trees by the sea, or on driftwood. Some people were glad to hear it. If the goose was a fruit, you could eat it in Lent.",
  spidcape: "In Madagascar people collected golden orb spiders every morning, drew the silk out of them, and let them go again. It took about 1.2 million spiders to make one cape. No dye was used. It is that yellow by itself.",
  catatum: "Where the Catatumbo river runs into Lake Maracaibo in Venezuela, a storm stands over the water on about 150 nights a year. It can flash many times a minute for hours. Sailors called it the lighthouse of Maracaibo.",
  jackal: "In the thirties two brothers in Douglas, Wyoming, put deer antlers on a stuffed jackrabbit and sold it to the hotel. The town still gives out hunting licences for it. They are good for one day only, the 31st of June.",
  nosummer: "A volcano blew up in Indonesia in 1815, and the next year summer did not come. It snowed in June in New England. By Lake Geneva some friends were stuck indoors by the rain, so they had a contest for the best ghost story. An eighteen year old started Frankenstein.",
  corerope: "The computer that flew to the moon kept its program in rope. Women in a factory near Boston passed a wire through a small ring for a one and around it for a zero, thousands of times, with a needle. One wrong thread and the ship would have forgotten something.",
  jacqloom: "In 1804 Joseph Marie Jacquard of Lyon patented a loom that took its orders from a chain of cards with holes in them. Hole, the thread lifts. No hole, it stays. Cards with holes counted the American census of 1890, and later they fed the first computers.",
  dialup: "To go online you had to call. The box screamed, hissed, went bong, and then you were there, slowly. If anybody in the house lifted the phone in the kitchen, it was over.",
  necrop: "From 1854 London had a private railway to a huge cemetery in Surrey, with its own station. Mourners bought a return. The coffin travelled on a single, first, second or third class. It ran until a bomb hit the station in 1941.",
  ghost43: "The American army had a unit of artists, set designers and sound men. They blew up rubber tanks, played the noise of a whole division through loudspeakers, and drove the same few trucks round and round. The other side believed them again and again. It stayed secret for fifty years.",
  haycart: "A man in a white hood climbs the highest tower in the city, looks around once, and steps off. He always lands in hay. Nobody in the street ever asks who parks a cart of hay there.",
  landthf: "A lady in a red coat and a red hat steals things you cannot steal: a tower, a bridge, a wall. She is always one country ahead. Children learned where Kathmandu is by chasing her.",
  lemm: "Small, green hair, blue coat. They drop out of a door in the sky and walk. They do not stop for cliffs, water or fire. Your job is to choose which of them blocks, which one digs, and which one goes off with a pop.",
  helpclip: "You typed Dear, and it came up in the corner with big eyes and knocked on the glass. It thought you were writing a letter. You were. Nobody has ever been so right and so unwelcome.",
  laika: "She was a stray from the streets of Moscow, small and calm. On 3 November 1957 she became the first living thing to go around the earth. The men who built the ship had not built a way down. One of them took her home before the flight, to play with his children.",
  tama: "A small railway in Japan could not pay staff for its last station, so in 2007 it gave the job to the cat who lived there. She had a hat and an office. People came from everywhere to see her, and the line was saved.",
  flym: "He built two glass booths. Whatever goes into the first one comes out of the second. It worked with a stocking and a monkey. Then he tried it himself and did not look closely enough at the glass.",
  sealand: "In 1967 a man moved his family onto an old gun platform in the North Sea and declared it a country. It has a flag, stamps and passports. When some workmen came too close they fired shots, and a court in England said that was outside its waters.",
  penel: "Everybody said that her husband was dead, and the house was full of men who wanted to marry her. Penelope told them she would choose when the cloth on her loom was done. She wove all day. Every night she took it apart again. It worked for three years.",
  neith: "She is one of the oldest gods of Egypt. She carries a bow and two arrows, and some people see a loom's shuttle in her sign. They said that she wove the whole world anew on her loom every day.",
  vasdoll: "Her mother gave her a small doll before she died. Feed it a little, she said, and tell it your trouble. Baba Yaga gave the girl impossible work, and every morning it was done. The doll had only asked for some bread.",
  holle: "At the bottom of a well there is a meadow, and in the meadow lives an old woman with big teeth. Shake my bed well, she says to the girl, so that the feathers fly. Up here people look out of the window and say that it is snowing.",
  redshoes: "A girl in a story by Andersen wore red shoes to church because she could not stop thinking about them. Then they began to dance and she could not stop at all, through the town, over the fields, day and night. She had to beg somebody with an axe for help.",
  pea20: "She stood at the gate in the rain and said that she was a princess. The old queen said nothing. She put one pea on the bed, then twenty mattresses, then twenty quilts. In the morning the girl was black and blue.",
  twelved: "Every night the king locked his twelve daughters in, and every morning their shoes were danced to pieces. A soldier with a cloak that hid him followed them down a stair under a bed, past trees of silver and gold, to a lake and a ball.",
  flound: "A fisherman let a talking fish go, and his wife sent him back to ask for a wish. A cottage. Then a castle. Then she was king, then emperor, then pope. The sea got darker every time. Then she asked to be like God, and he came home to the old hut.",
  gleip: "Iron chains did not hold the wolf. So the dwarfs made a ribbon out of six things: the sound of a cat's step, the beard of a woman, the roots of a mountain, the sinews of a bear, the breath of a fish and the spit of a bird. That is why you never find any of those.",
  vetala: "King Vikram has to carry a dead body off a tree without saying a word. Something in the body tells him a story and asks who was right. If he knows and keeps silent, his head will burst. So he answers, and it flies back to the tree. Two dozen times.",
  hoichi: "A blind singer was called out every night to sing for lords who were dead. The monks painted holy words all over him so that the ghosts would not see him. They forgot the ears. So the ghost took those along, to have something to show.",
  kasa: "In Japan they used to say that a tool gets a soul on its hundredth birthday. So people threw old things away in time, and the things were not happy about it. The umbrella has one eye, one leg and a long tongue, and hops.",
  emptyf: "The enemy came with a great army, and the city had almost no soldiers left. So the general had the gates opened wide, sat down on the wall in plain sight, and played his zither. The enemy looked at that for a while. Then they turned back.",
  rosetta: "In 196 B.C. some priests thanked their king on a slab of stone, in three kinds of writing, so that everybody could read it. Two thousand years later nobody could read the first one at all. The third one was Greek. That was the way back in.",
  regrow: 'An axolotl that loses a leg grows a new one, bones and all. It lives wild in one place on earth, the old canals of Mexico City.',
  riptide: 'A rip current pulls you out, not under. Swim along the beach instead of against it, and it lets go.',
  yawnh: 'Legend says Menes, the first king of all Egypt, ruled for 62 years. Then a hippo carried him off.',
  outgrow: 'While Heracles fought the Hydra, Hera sent a crab to bite his foot. He stepped on it. She put it among the stars for trying, and it is up there still as Cancer.',
  penicil: 'In 1928 a scientist in London went on holiday and left his glass dishes in a pile. When he came back a mould had moved into one of them, and the germs around it were gone. That was the start of penicillin.',
  flaregun: 'On 15 April 1912 the Carpathia raced through the ice toward the Titanic. From a quarter to three in the morning her crew fired rockets, so that the people in the lifeboats would know somebody was coming.',
  smashat: 'In April 2016 a small furry animal, most likely a marten, climbed onto a power transformer at the Large Hadron Collider. The biggest machine in the world went dark for days.',
  gtruck: 'In 1987 a barge left New York with more than 3,000 tons of trash. North Carolina said no. So did Louisiana, Mexico and Belize. Months later the trash was back in New York.',
  strawg: 'Every year since 1966 the Swedish town of Gävle has put up a giant straw goat before Christmas. Most of them have been burned or broken before the new year.',
  pooplog: 'In Catalonia children feed a log with a painted face all through December and keep it warm under a blanket. On Christmas Eve they sing to it, hit it with sticks, and it poops out sweets.',
  comtrag: 'The Greeks said that in Athens, about 534 B.C., a man called Thespis stepped out of the chorus and spoke as somebody else. Nobody had done that before. Actors are still called thespians.',
  moaiq: 'The heads on Easter Island have bodies. On one hillside the soil of centuries has covered them up to the neck, and the carvings below are still sharp.',
  redwd: 'In 1971 hundreds of tree seeds flew round the moon in the bag of an astronaut, redwoods among them. They came home, were planted, and people call them moon trees.',
  avalan: 'In 218 B.C. Hannibal took an army and 37 elephants over the Alps to surprise Rome. On the way down new snow lay on old ice, and nobody could stand up.',
  icebrg: 'The lookouts of the Titanic saw it at 11:40 at night on 14 April 1912. About nine tenths of an iceberg is under the water.',
  skyfox: 'In Finland they used to say that a fox runs over the snow in the far north and its tail throws sparks into the sky. The Finnish word for the northern lights still means fox fires.',
  bigdam: 'The Three Gorges Dam in China lifts so much water that, by the sums of scientists, the whole Earth turns a hair slower. Each day is longer by about 0.06 millionths of a second.',
  oldbulb: 'In a fire station in Livermore, California, one light bulb has been glowing since 1901. It has its own camera, and it has outlived several cameras.',
  beacon: 'In 1999 the sea had come too close to the lighthouse at Cape Hatteras. So they put all 4,800 tons of it on rails and pushed it 2,900 feet inland. It took 23 days.',
  wreckb: 'At Stirling Castle in 1304 the Scots gave up while the king of England was still finishing his giant trebuchet, Warwolf. He made them wait inside until he had tried it on the walls.',
  griffin: 'Old writers told of griffins that guard the gold in the deserts beyond Scythia. One idea is that travelers had seen beaked dinosaur bones in the sand there. Nobody can prove it.',
  damocl: 'Damocles kept telling a king how lucky he was. So the king let him have the throne for one dinner, with a sword above it hanging from a single horsehair.',
  nazca: 'In 2020 workers were tidying a path for visitors at Nazca in Peru when they saw lines on the hill beside it. It was a cat, 37 meters long and about 2,000 years old.',
  ferrym: 'Urshanabi took Gilgamesh over the Waters of Death, which nobody may touch. So Gilgamesh cut hundreds of poles, pushed with each one once, and let it go.',
  emuwar: 'In November 1932 Australia sent soldiers with two Lewis guns and 10,000 rounds after the emus that were eating the crops. The birds split into small groups and ran. A gun jammed. In December the guns went home. The emus did not.',
  missrok: 'About 66 million years ago a rock ten kilometers wide came down where Mexico is now. Three quarters of all kinds of plants and animals were gone, and with them every dinosaur that was not a bird. This is the world where it went past.',
  leaftail: 'An old saying in Japan: the fox has seven disguises, the raccoon dog has eight. Much later a game lent one of them to a man who had to get over a gap.',
  koschei: 'Koschei the Deathless keeps his death in a needle. The needle is in an egg, the egg in a duck, the duck in a hare, the hare in a chest, and the chest is on an island that is not on any map.',
  goldrec: 'In 1977 two spacecraft left with the same golden record on board: music, the songs of humpback whales, and greetings in 55 languages. In about 40,000 years each of them will pass a star. Not very near.',
  hollowt: 'From 1770 a chess machine toured for 84 years and won most of its games. The doors were opened first, so that people could see the wheels. The chess master inside slid his seat out of the way. He played by candlelight.',
  zepdock: 'The top of the Empire State Building was meant to be a mast for airships, with passengers stepping off onto the 102nd floor. The wind up there made it impossible. This is the New York where it did not.',
  laughd: 'In the eighties people sat in front of the television with a plastic gun and shot at ducks. When they missed, a dog stood up out of the grass and laughed. They remember the dog.',
  dance15: 'In July 1518 a woman in Strasbourg began to dance in the street and did not stop. By August there were dozens of dancers, by some accounts 400. By early September it was dying down. Nobody is sure what it was.',
  houyi: 'Ten suns came out together and scorched the earth. Hou Yi the archer shot them down one by one, and each turned into a crow with three legs as it fell. In some tellings somebody stole his last arrow, so that one sun would be left.',
  sampo: 'In the old songs of Finland a smith forges the Sampo, a mill that makes flour, salt and gold out of thin air. Heroes carry it off in a boat, its owner comes after them as a great bird, and it ends up in the sea.',
  oathsw: 'He had sworn never to make another one. Then a woman came to him with a short list of names, and he read the last one.',
  persim: 'An old story from Korea. A mother could not quiet her baby. There is a tiger outside, she said, and it cried on. Here is a dried persimmon, she said, and it stopped. The tiger outside had never heard of a persimmon. He ran.',
  arrowst: 'In 1822 a stork came back to the north of Germany with a spear from central Africa through its neck. Until then people could only guess where storks went in winter. Some thought they slept through it, or turned into other animals.',
  treehrt: 'From the old Indian book of fables, the Panchatantra. Halfway over the river the crocodile told the monkey on his back that his wife wanted a monkey heart. What a pity, said the monkey, I left it at home in the tree. The crocodile turned around.',
  cabcart: 'In one cartoon a man sells cabbages. Whenever the heroes come to town there is a fight, and it always goes through his cart. He is not in the story. He is only always there.',
  lungbus: 'In the nineties a teacher on television had field trips that got out of hand. Her bus could shrink, and once it drove around inside one of the pupils.',
  ptunnel: 'In the desert cartoons somebody paints a tunnel on a cliff, so that the other one will run into it. The other one runs straight through. Then the painter tries, and there is a train.',
  musa24: 'In 1324 Mansa Musa, the ruler of Mali, stopped in Cairo on his way to Mecca and gave away so much gold that gold was worth less. A writer there says the price was still down twelve years later.',
  hornbrg: 'In 1502 Leonardo da Vinci offered the sultan one stone arch across the Golden Horn, high enough for ships to sail under and braced against the wind. It was never built. This is the world where the sultan said yes.',
  mauisun: 'A story of the Maori. The sun ran across the sky so fast that nobody could finish a day of work. Maui and his brothers plaited ropes, waited where it comes up, and caught it in a noose. It has gone slowly ever since.',
  squash: 'From the Popol Vuh of the Maya. In the House of Bats, Hunahpu lost his head, and the lords of the underworld took it for their ball game. His twin put a squash on his shoulders until they could get the real one back.',
  elevend: 'The British calendar was eleven days behind most of Europe. So in 1752 the day after Wednesday 2 September was Thursday 14 September.',
  zarqa: 'A legend from old Arabia. Zarqa could see riders who were still days away. One day she said that the trees were walking toward them. Behind every tree was a soldier. Nobody believed her.',
  chick14: 'The last passenger pigeon in our world died in the Cincinnati Zoo on 1 September 1914. There had been billions. In this world one egg hatched that summer.',
  hiss: 'You are deep in the mine and the torch is behind you. Something green has walked up very quietly. It only makes a sound at the end.',
  turtsw: 'A legend from Hanoi. A king won his war with a sword lent to him by the lake. When it was over a golden turtle came up beside his boat and asked for it back. The lake is still named after that.',
  tung08: 'On the morning of 30 June 1908 something from space burst in the sky over Siberia. It laid about eighty million trees flat, all pointing away from the middle.',
  hammer19: 'One man, one cell, one small hammer. A few taps every night, and a poster over the hole. It took nineteen years.',
  feb2: 'The clock turns over to 6:00. The same song, the same snow, the same day. Only he remembers the last one.',
  waited83: 'On 26 September 1983, just after midnight, satellites told a bunker near Moscow that five missiles were on their way. The officer on duty judged that it was a false alarm. It was sunlight on clouds.',
  kaveh: 'From the Persian Book of Kings. A smith had lost his sons to the king with snakes on his shoulders. He put his leather apron on a spear and walked out, and people followed. It became the flag of the kings after him.',
  yellowr: 'You fall through a wall that was not quite there. Then it is yellow rooms, wet carpet and the hum of the lights, and every room leads to one more.',
  angelmv: 'It only stands still while somebody looks at it. The hands were over its face a moment ago. Nobody heard it step.',
  badcop: 'A clay letter from the city of Ur. Nanni tells the merchant Ea-nasir that the copper was bad and his messenger was treated with contempt. It is the oldest complaint of a customer we know.',
  thordr: 'A giant stole the hammer and wanted a bride for it. So Thor went as the bride. He ate an ox and eight salmon under the veil, and the giant laid the hammer in his lap.',
  bakunaw: 'A story of the Visayas in the Philippines. There were seven moons, and the serpent in the sea ate six of them. When it came for the last, people ran outside and beat on their pots until it let go.',
  molass: 'At half past twelve on 15 January 1919 a tank in Boston burst, and more than two million gallons of molasses went down the street at about 35 miles an hour. Twenty one people died.',
  door97: 'The ship is gone and one door floats. In our world only she lay on it, and people have argued about that ever since. In this world she moved over.',
  sled41: 'The rich old man said one word and died. A reporter spends the whole film asking what it meant. At the very end a workman throws a sled into the furnace, and the word is painted on it.',
  quake138: 'Zhang Heng made a bronze jar for the court of China, with dragons round it and a toad under each. One day a dragon dropped its ball, and nobody had felt a thing. Days later a rider came: an earthquake, far to the west.',
  gamegrv: 'In September 1983 a company buried truckloads of games nobody had bought in the desert of New Mexico. In 2014 people came with a digger and got about 1,300 of them back.',
  horsearm: 'In 2006 a game about knights sold golden armor for your horse. It cost real money and did very little. People laughed at it, and then every game did the same.',
  sundiat: 'From the epic of old Mali. The prince could not walk at seven, and people laughed at his mother. He asked the smiths for an iron rod and pulled himself up on it. The rod bent into a bow, and he walked.',
  benkei: 'A legend from Japan. The giant monk Benkei stole the bell of Mii temple and dragged it up a mountain. When he struck it, it only moaned that it wanted to go home. So he threw it all the way back down.',
  kettle84: 'In October 1784 the emperor sent three ships down the river Scheldt, and one Dutch ship stood in the way. It fired once. The story goes that the shot hit a soup kettle, and the emperor\'s ship gave up.',
  window18: 'On 23 May 1618 angry nobles threw two governors and their secretary out of a high window of Prague Castle. All three lived. The war that followed went on for thirty years.',
  numone: 'Whoever wears it is the best fighter alive. Only number two may challenge number one, but anybody may challenge number two. So everybody comes.',
  notship: 'In March 1942 a small Dutch warship hid from the bombers off Java by dressing as an island. The crew covered her in branches and lay still all day. She sailed only by night, and she reached Australia.',
  polewine: 'In this world the ice never came. Five tired men reach the South Pole in December 1911, sure they are the first. They find rows of vines, and somebody holds out a glass.',
  mistle: 'Everything in the world swore not to hurt Baldr: fire, iron, stones, every tree. Only the mistletoe was thought too young to ask. Loki heard that, and made a dart of it.',
  bloop97: 'In 1997 microphones on the floor of the Pacific, thousands of miles apart, all heard the same enormous sound. For years people hoped it was an animal. It was ice, breaking off Antarctica.',
  lastdome: 'The last forest grows under glass, far out in the dark. Nobody on the ship wants it any more. A small robot has a watering can, and he was never told to stop.',
  digdown: 'Everybody is told the one rule of that game: never dig straight down. There are diamonds down there, so everybody does. There is something else down there too.',
  tulip37: 'A story from the years when a tulip bulb could cost as much as a house. A sailor was given a herring, saw an onion on the counter and ate it with his fish. It was not an onion.',
  greysnk: 'Everybody had the same grey phone and the same game on it. You steer a line. It eats, it gets longer, and in the end the only thing in its way is itself.',
  redbeer: 'The lion goddess Sekhmet would not stop killing, so Ra had seven thousand jars of beer dyed red and poured over the fields. She took it for blood, drank until morning and fell asleep.',
  sleeve1: 'Eleven brothers were turned into swans. Their sister made each a coat of nettles and could not say a word until all were done. Time ran out one sleeve too soon, so the youngest kept a wing.',
  anzubath: 'The bird Anzu guarded the door of the god Enlil. One day Enlil laid down his crown to take a bath, and the bird took the Tablet of Destinies and flew. After that no god could give an order.',
  monk62: 'A wooden monk, 15 inches tall, made about 1560. Wind him up and he walks, beats his chest and lifts his cross. They say the king of Spain owed God a miracle, and paid with this one.',
  gearbug: 'A small bug in European gardens has two cogs at the top of its back legs. They lock, so both legs kick in the same instant and it jumps straight. With its last skin it loses them. In 2013 somebody looked close enough.',
  firehwk: 'In the north of Australia, black kites and falcons are seen to pick up burning sticks, drop them on dry grass and wait for what runs out. The people who have always lived there call them firehawks. Science heard about it late.',
  slimemp: 'In 2010 scientists laid out oats where the towns around Tokyo lie, and let in a slime mold. In about a day it had joined them up, much like the real railway. The railway had engineers. The slime has no brain.',
  townbal: 'A king had a big night and knocked every star out of the sky. His very small son was sent down with a sticky ball to roll up some new ones. He began with pins. Then cats, then cars, then the town.',
  tails02: 'In 1902 the French in Hanoi paid for dead rats, one coin for every tail. Soon the streets had rats with no tails. They had been let go to make more rats, and outside the city there were farms.',
  pet97: 'It lived in a plastic egg on a keyring, three buttons and a few grey dots. It beeped when it was hungry, and it was hungry in class. If you did not look for a day, there was a very small grave.',
  street1: 'A world where nobody ever sawed a board. A house there is a seed. They plant the street when the children are born, and it is ready when they are. A broken window closes by itself in spring.',
  contin9: 'The screen goes dark and a number starts to count down from ten. You have that long to find a coin. Nobody has ever gone through a coat so fast.',
  strawbt: 'An old Chinese novel tells it. Zhuge Liang had three days to find a hundred thousand arrows. He sent boats packed with straw men into the fog, with drums. The enemy shot at them until morning, and he took the arrows home.',
  sipmorn: 'They say King Mithridates drank a little poison every morning, so that nobody could ever poison him. In 63 B.C., with the war lost, he reached for the strong cup. It did nothing at all.',
  brazenh: 'A tale from old England. A friar built a head of brass that would speak, and set a servant to watch it. Time is, it said. The man let his master sleep. Time was. Time is past. Then it fell and broke.',
  stonebt: 'On an old papyrus, Horus and Set race for the throne of Egypt in boats of stone. Set cut his from a mountain top. It sank. Horus had made his of pine, with plaster on it. Nobody had knocked.',
  bowl4k: 'About 4,000 years ago an earthquake and then a flood buried a village at Lajia in China. When a red bowl was turned over there, a meal of thin yellow noodles was under it, half a meter long. Nobody had got to eat them.',
  kuafu: 'The giant Kuafu set out to catch the sun. He ran so hard that he drank the Yellow River dry, then the Wei, and died of thirst on the way to a third. Where he dropped his staff a forest of peach trees grew, for whoever came next.',
  crocs7: 'The fruit was on the far bank. The mouse deer told the crocodiles that the king wished to know how many they were, so would they please lie in a row. He counted out loud, one back at a time, all the way across.',
  pigcam: 'In 1908 a German druggist got a patent for a camera that a pigeon could wear. Air leaking from a little rubber ball pressed the shutter. The birds flew home with the pictures. In the best known one you can see both wings.',
  lilylion: 'In 1515, they say, a lion of wood and wheels walked up to the king of France by itself. One telling has the king strike it first. It opened its chest, and there was no heart in it, only lilies.',
  badgkett: 'A poor man got a tea kettle cheap. On the fire it grew a tail, four paws and a temper. He was kind about it. So the badger walked a rope for him, still half a kettle, and people paid to see.',
  fwd10: 'Send this to ten people before midnight. A man in another country did not, and you can guess. A girl sent it to eleven and found her ring. There were nine rows of names above it, and nobody you know ever started one.',
  romestm: 'A Greek in Egypt, about 1,900 years ago, wrote of a ball that spun by steam. It stayed a toy. In this world somebody asked what else it could push. The roads were already straight. The legions arrive on the hour.',
  gates7: 'Inanna, queen of heaven, went down to the land of the dead. It has seven gates, and at each the keeper took something: her crown, her beads, her ring, at last her robe. Nobody goes back up unless another comes down.',
  digman96: 'In 1996 every other home page had him, a little man on a yellow sign, digging. Come back soon, it said. There was a cat, a counter and a song that played by itself. Nobody ever saw what he was digging for.',
  croat90: 'In 1590 a governor came back to his colony on Roanoke Island, three years late. The houses had been taken down and nobody was there. No cross was cut, the sign they had agreed for danger. Only one word on a post, the name of another island.',
  pitchdk: "An old game with no pictures, only words. You walk into a room, and it tells you that you cannot see. It adds, politely, that something in here can. Everybody's lamp has run out once. That is how you learn to count your turns.",
};
// tags and rules that changed in a version: id, tags, then the new cost and rule where there is one, then the version (28 where none stands).
// A game saved before that is dealt and played with the old ones, or its moves would not fit its cards
const SHIFT = {};
for (const line of `volcano PF
reef BM
meadow B
hum BG
firefly BFG
snowmon BE
skunk SE
monarch BI
dust BS
sink SM
crafting MP
factory ME
diner EI
wingm RI
toaster MFE
gremlin TMS
siren MGS
meterm MI
jester TF
cloak TS
hadesg FG
wasps BG
cork PI
truffle BE
photo PS
rain PSG
bear BM
trench BRT
rodent BE
alpaca BSG
capy BE
shock SE
blaster MT 4 s:a1
cannon MF 6 x:ca:a1
mitts MT 4 f:M:h2
magnet SM
dgong BE
coffee EI
espresso EI
potion3 IG 4 H:p1,h1
airguit MRT
janitor IT
junkmech MTE 5 t1,i:E:p2
sidek TEB
roller MFT
pothole MFE
stakemr PF
wardrum RS
fineprint TEG
miracle GF
golem GR
oldment IB
dryad PG 4 h1,x:di:p2
qhealer GP
onib FGE
puppetm TI
mail MB
exterm MFR
halo2 GS
qhaunta GM
valk GRF
chosen FB
sundiat FR 5 L:a3 31
numone RT 7 s:v1,s:o1,s:a1 31
scope IS   34
penicil EPI   34
qturkey BE   34
hazmat MI   34
dive MS   34
wrench MS   34
sub MS   34
riot MR   34
coins1 MT   34
xbow MP   34
blueprint IT   34
qpencil IP   34
grindt IB   34
guard TM   34
dlc TM   34
qhuck TS   34
qboxbud MG   34
recycle MB   34
oldbulb MF   34
skylin ME   34
sandw BE   34
eel BSM   34
raptors BI   34
pointy PR   34
boom PR   34
moss PB   34
mud PT   34
shell BE   34
turtlew BI   34
healh PE   34
qhivejar PE   34
redwd PS   34
oak PT   34
quake SB   34
avalan SB   34
pond SI   34
bolt SFM   34
pickle SFM   34
beesuit BEI   34
sling TR   34
rusty RM   34
aegis IM   34
hope GT   34
riddle IE   34
gulliver IS   34
alice IE   34
flood SG   34
criedw TB   34
hoard RT   34`.split('\n')) {
  const [id, tg, c, fx, ver] = line.split(' '),
    d = D[id],
    snap = () => ({ d: { ...d }, l: LIKES[id], e: EARS[id], m: MAKES[id] }),
    was = snap();
  d.tags = [...tg].map((x) => TG[x]);
  if (fx) {
    for (const k of ['f', 'w', 'start', 'kill', 'vs', 'g', 'twice', 'flips', 'ear', 'x']) delete d[k];
    const { likes, ...z } = compile(fx, d.k);
    Object.assign(d, z, { c: +c });
    if (likes.length) LIKES[id] = likes;
    else delete LIKES[id];
    if (d.ear) EARS[id] = Object.keys(d.ear);
    else delete EARS[id];
    MAKES[id] = makesOf(d);
  }
  SHIFT[id] = { v: +ver || 28, was, now: snap() };
}
// balance pass, 31 Dec 2026: measured numbers. id, then what changes: c cost, p power, a attack, d defense, fx the rules code
const BAL = {},
  BALV = 37,
  RWAS = {"bossPts":2,"bossPtsForm":1,"leadPull":0,"bossX2":0.045,"bossX1":0.75,"bossHitX":0.09090909090909091,"finHitX":0,"finHpX":0,"finFrom":14,"knowsYou":3,"foeX2":0.06,"foeX1":0.5,"hitDiv":11,"lvl":[0,5,14]},
  RNOW = {"bossPts":5,"bossPtsForm":1.5,"leadPull":0.5,"bossX2":0.11,"bossX1":1.4,"bossHitX":0.5,"finHitX":0.55,"finHpX":3,"finFrom":14,"knowsYou":5,"foeX2":0.07,"foeX1":0.45,"hitDiv":8,"lvl":[0,4,11]};
Object.assign(RULE, RNOW);
for (const line of `Lblackk0 fx=s:p2
Lblackk2 fx=s:p3,k:v1
Lbomberq2 fx=s:p2
Lcollq0 fx=s:B1,s:p2
Lcollq2 fx=s:p3,k:d1
Lcolossus1 fx=s:p2
Lcustomer0 fx=s:B1,s:p2
Lcustomer3 fx=s:p3,j1
Ldavy0 fx=f:G:p4,s:p2
Ldragon1 fx=s:p2
Lfafnir2 fx=f:B:p4
Lfisherq2 fx=s:h3,s:p3
Lgale2 fx=w:S:p2
Lghosttr0 fx=f:M:p4,f:G:p3
Lhandq3 fx=s:p3,f:I:p3
Ljerseyq2 fx=s:p2,f:G:d1
Lkrakatoa2 fx=s:p2,w:F:a3
Llocustq0 fx=s:p2
Lplagueq1 p=4
Lragna1 fx=s:p3,s:h3
Lraptorq3 fx=s:h3
Lredb0 fx=k:p3
Lredq0 fx=f:G:p4,f:F:p3
Lredq1 fx=f:G:h3
Lringmq0 fx=f:T:d1,f:B:p3
Lsharkq2 fx=s:h3,f:S:p4
Lsirenqq0 fx=s:B1,s:p2
Lsirenqq2 fx=f:S:p4,k:p4
Lspidq1 p=4
Lspidq3 fx=s:m2,f:T:p4
Lswampq2 fx=s:p2,w:P:a2
Ltreeq2 fx=s:p2
Lwhaleb1 fx=s:h3
Lwhaleb3 fx=s:p3,f:B:p4
Lwintr0 fx=s:h3
Lzeus1 fx=s:p3,f:R:p3
ada c=5 p=2
aegis c=7
aegisz c=6
aiow c=7
alice c=5
alpaca c=7
ansc c=7
arcade fx=x:it:p2
archim c=3 p=3
arrowst c=6
assembl c=4 fx=f:M:p4,k:p3
athena c=9
atlantis c=3
avalan c=1 p=1
avalon c=4 fx=s:h3,f:R:p4
badbarg c=5
baku c=6 p=0
banpeel c=2 p=1
bastet c=8
batcave fx=x:it:p2
battery c=3 p=2
bees c=1 p=2
bella c=3 a=2 fx=f:R:m4
ben c=4 p=3
benkei c=6
bfgun c=9
bholes c=6
bigdam c=1
bigfootb c=7
biscuit p=4
blaster c=3 a=3 fx=s:a2
bolt c=5
bombard c=3 a=3
bonsai c=3 p=2
boom a=2 fx=s:a2
bootone c=7
boss2 c=7
bottle p=4
bullrun c=3 p=1
busboy c=6
bush c=6
cactus c=2 a=2 fx=x:hu:a3
cake c=2 p=2
casino c=8
cater c=3
catnip c=1 p=1
cauldron c=6
censer c=4 a=3 fx=f:F:m4
chef c=4
chesh c=6
claws c=3
cleo c=4 p=3
coffee c=6
colors c=8
compost c=6
cooker c=3 p=2
crafting c=5
crowb c=3
dachs c=8
damocl c=7
defib c=8 p=0
demo c=8
dgong c=3
diner c=2 fx=f:E:p3,s:h3
diwali c=3 p=2
djemb c=4
dlc c=5 fx=Z,%:p
dolphin c=4 p=3
door97 c=1 p=1
duck c=2 p=2
eden2 c=3 fx=w:P:p2,s:h3
egghunt c=5
elevend c=5
emperor c=1 d=1 fx=x:bu:p2
enkidu c=3
exorc c=6 p=0
exosk c=6 fx=w:M:p2
extcords c=4 a=3 fx=f:M:m4
extral c=2
factory fx=w:M:p2
fasting c=5
feast c=3 p=2
feb2 c=7
fenrir c=6
ferrym c=6
firehwk c=5
fireworks c=3 p=2
flamesw c=3
flaregun c=6
flood c=4 p=2
frankd c=9
gamegrv c=4
ganesha c=9 p=0
gearbug c=7
getaway c=3
gladiat fx=Z,x:at:p2
gpyram c=8
gravb c=7
gravel c=6
greysnk c=2 p=1
gtruck c=6
gungnir c=8
hacker c=7
hades c=9 p=1
hadesg c=2
haunt c=2 fx=x:ba:p3
hazmat c=2 d=3 fx=s:h3
hedgesl c=3 a=3
heistc c=3
heistd c=4 p=2
hermes c=7
hesper fx=w:P:p2
hideout fx=w:T:p2
hive c=2
horn p=6
houyi c=2 a=3 fx=e:F:a1,s:Z
huldra c=7
hutleg c=2
hydral fx=f:G:p3,k:p4
inari c=7
incense c=2 p=2
jester a=2 fx=w:T:a2
juke c=3 p=2
junk c=1
kavacha c=5 fx=s:h3
kaveh c=6
kazoo c=3 a=2 fx=w:B:p2
kelpie c=5 p=3
kettle84 c=1 p=1
kilnf c=5
koschei c=2 p=1
kusan c=8
lab c=7
leaftail c=5
lhouse c=6
loot c=2 p=1
luddite c=6 p=0
lunchb c=2 d=3
madinv c=4
mammothw c=3 p=3
manna c=7
mead fx=w:E:p2
mermaid c=4
midas c=3
migrate c=7
minibs c=6
missrok c=5
mistle c=3 a=2 fx=x:sm:a2,b2
mitts c=2 d=3 fx=f:M:h3
monk62 c=2 p=2
moon c=3
moreau c=3
moria c=1
mtevr c=4
musket fx=Z,i:R:p2
nail a=3 fx=k:p3
nasred c=9 p=0
naturef c=8
nemean c=5 fx=f:B:p3
nest c=3
notship c=3 d=3 fx=f:P:h3,V:p2
oak c=2
oathsw c=7
odin p=3
ogun c=5
oldbulb c=2 p=2
oldforest c=4 fx=s:p2,f:G:p3
oldment c=7
olymp fx=w:R:p2
orchard fx=w:P:p2
ozyman c=8
pandora2 c=5 p=4
pango c=5 d=4 fx=f:R:p3
paul c=4 fx=Z,w:P:a2
pebble c=6 p=0
pele c=6
persh c=4 d=3
pet97 c=3 p=1
pickle c=3
pin c=2 p=2
pistol c=2 a=3 fx=f:E:m3
plotarm c=5 d=4 fx=f:T:B1,s:h3
pointy c=2 a=2 fx=s:a2
poolnood a=2 fx=w:S:a2,f:S:h3
powder c=1 p=1
press c=3 p=2
prometh c=3 p=2
pscythe a=3 fx=x:ba:a3
pumpkin c=2 fx=x:he:p2
qantler c=3 p=2
qargos c=2 p=2
qavenger c=6
qbagh c=7
qbananas c=3 p=3
qbarkarm c=4 fx=f:P:h3
qbeow c=7
qbluep c=5
qbonfire c=2 fx=s:h3,f:F:p3
qbooth c=7
qboxbud c=2 p=2
qbrick c=2 fx=j1,s:p2
qcirce c=6 p=2
qclockh c=2 p=2
qcoconut c=2 p=2
qcopilot c=6 p=4
qdouble c=4 p=2
qeagles c=8
qeggdino c=6 p=2
qeldor c=4 fx=s:p3
qexhaust c=3 p=2
qfairyb c=2
qfarm c=3 fx=s:p2,f:E:p3
qfluffy c=8
qfurry c=3 fx=Z,x:sm:p1
qgarden c=2 fx=s:h3,f:P:p3
qgardener c=3
qgemglove c=9
qghostkid c=2 p=2
qgrass c=2 fx=x:fl:p3
qgreenr c=3 p=1
qgreywiz c=9 p=3
qhamlet c=7
qhare c=3
qhaunta c=4 fx=x:ba:a2
qhivejar c=3 p=2
qhook2 c=7
qhover c=6 p=3
qhugesw c=9 fx=x:bg:a2
qironsuit c=5 fx=x:it:p2
qmagics c=8
qmiska c=7
qmonte c=5 p=4
qmooncan c=6
qmorgan c=9
qmulan c=9
qneverl c=2 fx=x:st:p3
qoldsw c=3 a=2 fx=f:R:a3
qorph c=8
qpaintcan c=4 a=3 fx=f:T:p3
qpan c=5 p=3
qpellet c=3
qpots c=2
qqueeq c=5
qratat c=7
qredwire c=4 p=2
qrepel c=4 p=2
qretcon c=9 p=0 fx=X,Y
qrikki c=4
qrobokid c=5
qsamsa c=6 p=1
qsaver c=2 fx=s:h3,f:M:p3
qsignal c=7
qtalksw c=9
qtotem c=4
qtoto c=2 p=2
qtrap c=6
qtreeguy c=2
qtreeh c=3 fx=s:p2,f:P:p3
qturkey c=2 p=2
quack c=6
quake138 c=8
qvaljean p=1
qvampc c=2 fx=x:hu:a3
qwebs fx=f:M:p3,f:B:p3
rain c=4 p=2
rainb c=9
raven c=5
recycle c=6
red c=1 p=2
redhen c=2 p=2
reef c=2 fx=x:bu:h3
regrow c=6
resur c=7
riddle c=5
robin c=5 p=3
rocket c=5
rodent c=3 p=3
runway c=2 p=1
rusty c=2 a=4
saharae c=2
salmon c=3
saloon c=5
sampo c=4 fx=s:h3,s:p3
saw c=3
scale c=4 d=4 fx=f:F:p3
scarabam d=3 fx=s:h3,f:G:p3
scrollr c=5
seal7 c=6
sewing c=2 p=2
shiva c=7
shock c=4 a=3 fx=w:S:a3
shroomg c=2 p=2
skillet c=4 a=3 fx=f:E:p4
skylin c=6
sled41 c=2 p=1
sleeve1 c=6
slime c=2 p=2
slimemp c=5
sling c=6
solomon c=9 p=2
sorcapp c=5
speedr c=4 p=2
sphinx c=4 p=3
spindle c=3 a=3
spring c=2 fx=s:h3,f:S:p3
squash c=8
stakemr c=3 a=3 fx=f:F:a3
steam c=3
steamfist c=5 fx=s:Z,x:at:a2
stonehen c=2
street1 c=9
suit c=5 d=3 fx=f:F:p4
sundiat c=4
swordfish a=3 fx=w:E:a2
tape c=7
telegraph c=5
tidepool c=2 fx=s:a2,f:B:a3
timet c=8
tools c=3
tooth c=6
tophat fx=f:T:p3,f:R:p3
townbal a=2 fx=x:bu:a2
trainerb c=2 p=2
trident c=4
trojan c=6
trojanh c=5
trout c=2 a=3 fx=f:E:h3
truck c=3 p=3
turnst fx=s:Z,x:at:p2
turtleisl c=9
turtlew c=2
turtsw c=9
type c=5
valhalla c=7 fx=s:p3,f:G:d1
valk c=8
vinew a=3 fx=f:P:p4
warmrk c=3 a=3
warpp c=6
wasps c=4 a=3
watch c=2 p=2
waterlv c=4
whale c=9
whip c=2
whipf a=3 fx=x:fl:p3
willow c=9
window18 c=6
wizardpc c=8
wizoz c=7
wolfpack c=1 p=2
wreckb c=3 a=3
xbow c=2 a=3
yarn c=8
yeti c=5
yggd c=7 fx=s:p3,f:P:d1,s:h3
zepdock c=8
echon c=7
crowx c=8
ghost43 c=2
lemm c=7
laika c=9
penel c=8
holle c=4
redshoes c=4
kasa c=7
emptyf c=5
rosetta c=9
moonhoax c=4
pecos c=3
cigsnail c=2
mendel c=3
elclock c=8
fridgez c=8
theremin c=4
tarrare c=9
pando c=2
boxhooks c=5
rainroof c=6
bluebox c=9
solit c=3
maupin c=9
yasuke c=3
shahma c=4
xolotl c=8`.split('\n')) {
  relay(BAL, line);
}
function relay(into, line) {
  const [id, ...ch] = line.split(' '),
    d = D[id];
  if (!d) throw Error('no card ' + id);
  const snap = () => ({ d: { ...d }, l: LIKES[id], e: EARS[id], m: MAKES[id] }),
    was = snap();
  for (const q of ch) {
    const i = q.indexOf('='),
      k = q.slice(0, i),
      z = q.slice(i + 1);
    if (k != 'fx') {
      d[k] = +z;
      continue;
    }
    for (const f of ['f', 'w', 'start', 'kill', 'gone', 'vs', 'g', 'twice', 'flips', 'ear', 'store', 'x']) delete d[f];
    const { likes, ...r } = compile(z, d.k);
    Object.assign(d, r);
    if (likes.length) LIKES[id] = likes;
    else delete LIKES[id];
    if (d.ear) EARS[id] = Object.keys(d.ear);
    else delete EARS[id];
  }
  MAKES[id] = makesOf(d);
  into[id] = { was, now: snap() };
}
// balance by effect, 1 Jan 2027, from 2196 whole games: no cost, power or starting deck is touched. Same words as above
const BAL2 = {},
  BALV2 = 38;
for (const line of `sealand fx=f:R:B1,x:sh:h1
god fx=d1,h1
horsearm d=2
wool d=2
sipmorn fx=o1,x:hu:B2,i:P:d1
cigsnail a=3
wreckb a=4
pickle a=3
qtriffid a=4
sunst a=4
clawgl a=3
hydraf a=4
sword a=4
qwebs a=3
colors d=4
haycart p=1
dress15 d=2`.split('\n'))
  relay(BAL2, line);
// heroes and final bosses the same way: attack, defense, life, then how much health, what the World Eater heals for each card,
// and how far the Mother of Monsters' brood can shield her: without an end to it a full table took 30 off every hit, and Hard was lost by then
const HERO2 = { hercules: [5, 2, 11], jhenry: [5, 2, 13], musashi: [5, 2, 13], thorh: [4, 2, 11], amelia: [4, 2, 14], hcrus: [4, 2, 14], houdini: [4, 2, 13], hmowg: [5, 2, 13], joan: [4, 2, 13], hachil: [6, 2, 10], raccoon: [3, 2, 15], finalg: [4, 3, 14], drach: [4, 2, 14], curie: [2, 2, 17], candlew: [4, 2, 14] },
  HEROWAS = {};
for (const id in HERO2) HEROWAS[id] = [H[id].a, H[id].d, H[id].l];
const FIN2 = { echidna: 0.68, devour: 0.94 },
  FINWAS = {};
for (const id in FIN2) FINWAS[id] = D[id].hx;
const EATS = { was: 8, now: 6, mt: D.devour.mt },
  BROOD = { was: 99, now: 10, mt: D.echidna.mt };
function late(v) {
  const n = v >= BALV2;
  for (const id in HERO2) [H[id].a, H[id].d, H[id].l] = (n ? HERO2 : HEROWAS)[id];
  for (const id in FIN2) D[id].hx = (n ? FIN2 : FINWAS)[id];
  RULE.eats = n ? EATS.now : EATS.was;
  D.devour.mt = EATS.mt.replace('heals 8', 'heals ' + RULE.eats);
  RULE.brood = n ? BROOD.now : BROOD.was;
  D.echidna.mt = n ? BROOD.mt.replace('2 less for each one', '2 less for each one, 10 at most') : BROOD.mt;
}
late(99);
let dressed = 99;
function dress(v) {
  if (!v || v > 99) v = 99;
  if (v == dressed) return;
  dressed = v;
  Object.assign(RULE, v < BALV ? RWAS : RNOW);
  late(v);
  for (const id of new Set([...Object.keys(SHIFT), ...Object.keys(BAL), ...Object.keys(BAL2)])) {
    // the balance pass is the newest layer. Below its version a card is whatever SHIFT says, or what it was
    const o = v >= BALV2 && BAL2[id] ? BAL2[id].now : v >= BALV && BAL[id] ? BAL[id].now : SHIFT[id] ? SHIFT[id][v < SHIFT[id].v ? 'was' : 'now'] : (BAL[id] || BAL2[id]).was,
      n = D[id].n;
    for (const f in D[id]) delete D[id][f];
    Object.assign(D[id], o.d, { n });
    for (const [m, x] of [
      [LIKES, o.l],
      [EARS, o.e],
      [MAKES, o.m],
    ])
      if (x) m[id] = x;
      else delete m[id];
  }
}
// one dry line under the rules in the read view: what was taken, or what is missing there now. At most 12 words; any line can go alone
const TAKEN = {
  tardig: "Still dry. You have not told them it is wet here.",
  boilr: "You dipped one finger. You counted afterwards.",
  togo: "He ran the long part. You knew his name.",
  cheese: "You did not win. Nobody has ever caught it.",
  pando: "You took one leaf. All of them noticed.",
  playpos: "You checked for a pulse. It was very convincing.",
  lochfoto: "You have the head. The rest was a toy submarine.",
  dropbear: "You were told about the ears. You laughed.",
  champaw: "The hunter found her teeth broken. You looked first.",
  boxhooks: "You solved it. They seemed pleased to see a colleague.",
  gum3: "You stopped at the roast beef. She did not.",
  radwater: "They all felt wonderful. They wrote to say so.",
  rockfeet: "It hurts every time. You still look up first.",
  rockpet: "It stayed. It is very good at that one.",
  redshirt: "He had a name. Somebody in the crew knew it.",
  zolt: "The plug was in your hand the whole time.",
  ans42: "You have the answer. The question was in the other room.",
  rainroof: "He let go of the bird. You were holding your breath.",
  rug91: "The room does not work at all without it.",
  boaty: "The people had spoken. You took it before the Minister did.",
  area19: "You all arrived. The gate was not ready for that.",
  bluebox: "It landed by itself. Nobody inside looked surprised to see you.",
  skydoor: "He bowed on his way out. You clapped.",
  atticgame: "It is your turn. It has been your turn for years.",
  petplague: "It was only meant for one room.",
  signal87: "The case is still open. So was the back door.",
  whiteye: "He was in every world you made. He is in this one.",
  springh: "He was already over the wall. You had a ladder.",
  mona11: "More people came to see the hook. You kept the smile.",
  cottin: "You can see the pin. They very nearly told somebody.",
  pigmiss: "They had voted to turn left. You were on the left.",
  solit: "It is ten past five. You could have gone home.",
  sisyp: "He was one step from the top. He is always.",
  phaet: "Africa was fine until about noon.",
  tamlin: "He was a snake when you got there. You held on.",
  naglf: "It was nearly finished. You had brought clippers.",
  bucket: "They want it back. It is not even a good bucket.",
  maupin: "The fourth gentleman is still waiting outside.",
  yasuke: "The crowd in Kyoto broke down a door to see him.",
  bayeux: "You found a loose end in the king. You left it.",
  shahma: "She told you whom to trust. It was not you.",
  xolotl: "He knows the road down. He has asked about the road back.",
  rocegg: "It moved while you were carrying it. Keep it warm.",
  urashb: "She asked him not to open it. She did not ask you.",
  shuck: "The church door is still scorched. He is sitting very nicely.",
  tarasq: "She led it out on her belt. You are holding the belt.",
  jiang: "Hold your breath. He is nearly past.",
  nuckel: "It will not cross fresh water. You brought a cup.",
  meat76: "It fell for a few minutes. You had brought a plate.",
  spagh: "Picked by hand on the first of April. Very fresh.",
  vlamb: "Still on the stem. It had eaten everything it could reach.",
  hyperi: "You found it. You did not tell anyone either.",
  kaldi: "They have not slept since Tuesday. Neither have you.",
  fatbear: "She won by a landslide. You took her before the speech.",
  beeball: "They only do this together. You brought one of them.",
  moonhoax: "The paper sold out twice. The Moon is quiet now.",
  antsjar: "They hang where you left them. One is asking for a refill.",
  pecos: "It does not mind being thrown. It minds being put down.",
  tepeyo: "The mountain still growls at night. It means it now.",
  cigsnail: "You picked it up by the wrong end. Both are.",
  oldtree: "He is still counting. You left before he reached the end.",
  mendel: "He had written wrinkled next to all of them.",
  numst: "Seven. Three. Nine. Three. Zero. That one was for you.",
  spintop: "You looked away first. It may have fallen.",
  dress15: "It is blue. You have had this conversation already.",
  potbat: "It runs a little slow. It is a potato.",
  owltoy: "It said your name last night. You had not told it.",
  acoukit: "She heard everything. She will not discuss it.",
  tycmoose: "Taken before the stairs. He is a little better now.",
  elclock: "It rang the half hour. Then it was somewhere else.",
  fridgez: "You got the milk. It got the door.",
  theremin: "It hums when you walk past. It knows you by now.",
  y2kpan: "Four hundred cans of beans. You are still working on it.",
  catbox: "You did not open it. Now you own two problems.",
  norton: "He charged you a tax of fifty cents. You paid.",
  finedog: "The room is gone. He asked for a refill.",
  ghosthire: "You said it twice. You thought about it.",
  kantele: "Everything in the forest came to listen. Then you coughed.",
  momot: "The dog came for one dumpling. You offered two.",
  birbal: "It was nearly warm. You could not wait either.",
  chelm: "The barrel is empty. They are blaming each other.",
  stingyj: "He is still walking. It is only darker now.",
  gef: "He says you were followed. He may only be saying it.",
  parment: "The guards looked away on time. They always do.",
  kingcake: "You found the bean. You had been told where to bite.",
  marilw: "You ran out of rhymes. That is how this happened.",
  voyn: "You turned to page nine. It turned back.",
  tarrare: "He ate the invitation. He ate the envelope.",
  till: "You told him to get lost. He did exactly that.",
  echon: "She says the end of your sentence back. It sounds worse.",
  arethu: "You drank from the spring in Sicily. It was only water.",
  lyreb: "The forest is quiet now. There is still one car alarm.",
  jellyold: "Older than you think. It was a baby on Tuesday.",
  cocoocto: "It had packed. It was already carrying the house.",
  shellq: "Eleven crabs, smallest to largest. You took the big shell.",
  crowx: "They wait for the light. You did not.",
  honeyg: "It called and called. Nobody came with an axe.",
  goosetree: "Ripe in October. They drop off and swim away.",
  spidcape: "The million went home that evening. They all remember you.",
  catatum: "The fishermen used to steer by it.",
  jackal: "Taken in season. You had the licence.",
  nosummer: "You left them the candle and the bad weather.",
  corerope: "They checked every thread twice. So did you.",
  jacqloom: "It is a good loom. You already had one.",
  dialup: "Somewhere a picture is loading from the top down.",
  necrop: "Three classes, one way. You asked about returns.",
  ghost43: "Four men carried the tank. The other army counted it.",
  haycart: "You moved the cart. He had already jumped.",
  landthf: "She left a clue. It says you went to Peru.",
  lemm: "Ninety nine got home. You kept one. It is still walking.",
  helpclip: "It noticed what you were doing. It did not offer help.",
  laika: "There was never a plan to bring her home. You had one.",
  tama: "The 9:14 left without anybody's permission.",
  flym: "Two went into the booth. You waited for one.",
  sealand: "You took the flag. It was most of the country.",
  penel: "Three years on one cloth. You know how slow that is.",
  neith: "She made the world on a loom. She asked about yours.",
  vasdoll: "She fed it every night. You forgot once.",
  holle: "It has not snowed there since. The children keep asking.",
  redshoes: "They were still dancing when you caught them.",
  pea20: "She slept badly. In the morning they had a wedding.",
  twelved: "Eleven came down for breakfast. Nobody counted twice.",
  flound: "He had a list. His wife had a longer one.",
  gleip: "You have felt every thread in it. You cannot name one.",
  vetala: "It asked you the last riddle too. You said nothing.",
  hoichi: "You could see the ears too. You left them.",
  kasa: "Ninety nine years and eleven months. You waited.",
  emptyf: "The gate is still open. Nobody plays there now.",
  rosetta: "They can read two of the three now.",
  regrow: 'Taken with three legs. It has sorted that out since.',
  yawnh: 'Taken a day early. Egypt still has its king.',
  outgrow: 'There is a gap in the sky between Gemini and Leo.',
  penicil: 'Back in London, somebody has finally done the washing up.',
  flaregun: 'The lifeboats are still looking up.',
  smashat: 'The machine ran perfectly that day. The marten had other work.',
  gtruck: 'Nobody has asked for it back.',
  strawg: 'The town blames the usual people.',
  pooplog: 'One family in Catalonia is hitting an empty blanket.',
  comtrag: 'The chorus is waiting for him to step back in.',
  redwd: 'Its second trip. Nobody asked it the first time either.',
  avalan: 'The Romans waited at the bottom. Nobody came.',
  icebrg: 'Taken at 11:39. The ship never knew.',
  skyfox: 'The northern lights are off until further notice.',
  bigdam: 'The day is back to its old length.',
  oldbulb: 'The fire station has bought a new one. It flickers.',
  beacon: 'They moved it half a mile. This was a little further.',
  wreckb: 'The king waited three months for this. He can wait longer.',
  griffin: 'The gold is guarded by a small sign now.',
  damocl: 'Damocles has finished his dinner.',
  nazca: 'The hill is empty. Nobody has noticed that either.',
  ferrym: 'Gilgamesh is on the shore with one pole left.',
  emuwar: 'You took the winners. You always take the winners.',
  missrok: 'In that world it missed. You only moved it a little.',
  leaftail: 'Somebody halfway over a gap has just lost his tail.',
  koschei: 'He hid it perfectly. Then he told someone.',
  goldrec: 'Hello, in 55 languages. You were the one who answered.',
  hollowt: 'You took the machine. The man inside came along.',
  zepdock: 'Here the wind said no. You went where it said yes.',
  laughd: 'Shooting at him never worked. You whistled.',
  houyi: 'He left one sun. So did you, this time.',
  sampo: 'Flour, salt, money. You left them the salt.',
  oathsw: 'He asked who it was for. You said a friend.',
  stick: 'It has been through worse than cloth.',
  lid: 'It covers one finger. You have ten.',
  grease: 'It was hanging off somebody. You only pulled.',
  bad: 'One of yours. You were in a hurry.',
  nest: 'The gourds are still humming.',
  cactus: 'It stood for a century. It had one good hit in it.',
  boom: 'He packed for forever. You needed it Tuesday.',
  pointy: 'Nobody remembers the first half once they see the second.',
  qhook2: 'He was fishing for one more island.',
  antlers: 'The dogs knew him. That was the sad part.',
  shell: 'There were four of these. You only needed the one.',
  porc: 'His father wished for any son at all.',
  raincoat: 'You got there first. Do not feel too good about it.',
  moss: 'He was nearly over the pass. You left him the hat.',
  mud: 'It looked right at him. It saw a riverbank.',
  flower: 'Everyone brought her a present. She should have asked why.',
  leafcl: 'They were not cold. They were embarrassed.',
  catnip: 'The lion remembers him. It does not know about you.',
  apple: 'The gods aged a day. They have not noticed yet.',
  theggs: 'Plain outside. It is a gamble what is in there.',
  salam: 'He was five. He got a coin afterward.',
  clover: 'You picked it a second too early. He will be fine, probably.',
  lichen: "They opened the door. It was still working on Tuesday's growth.",
  shroomg: 'The Caterpillar never said which side. He enjoyed that.',
  bolt: 'Somebody was counting on that one.',
  cicada: 'Seventeen years underground. You gave them the wrong Tuesday.',
  balll: 'Four aces fell out of his coat. They are still up on the moor.',
  pumpkin: 'He is out there with a blanket. You told him midnight.',
  hive: 'The roof was gone. They went back to work.',
  spring: 'An earthquake dropped the columns in. She would have liked it better.',
  volcano: 'He tried to fill the hole with dirt.',
  reef: 'This train is out of service. The fish got on anyway.',
  meadow: 'Seventeen thousand years in the dark. Then a dog.',
  eyestorm: 'Somebody left it on.',
  wolfpack: 'One was white and off by itself. There always is.',
  bees: 'They had stopped working. They would like an explanation.',
  hum: 'He was six feet tall. He says this is better.',
  bowerb: 'None of it is his. You two will get along.',
  spiritt: 'It has not settled yet. That was your window.',
  beaver: 'He got used to it. He started climbing back into the box.',
  firefly: 'There was one candy left. You put it back.',
  snowmon: 'She was a year and a half old. She has notes on your table manners.',
  beeswarm: 'Somebody took the little screens off the hives. Only for a minute.',
  raven: 'They keep six, and one spare. They are one short now.',
  cat: 'Three ships. You have seen what happens to your heroes.',
  parrot: 'She has seen more murders than the crew. She does the voices.',
  mantisk: 'It won. He took notes for three years.',
  oakp: 'Prisoners were sent to fetch the sap. It was a one way errand.',
  skunk: 'The curtains did not help.',
  quick: 'Do not think about it. That is how it gets you.',
  flytrap: 'She has never been outside. Do not shake hands.',
  vulture: 'He used a rattle. You could not find the rattle.',
  hyena: 'There were two. The workers never believed it was only two.',
  monarch: 'It was on his boot. It was such a small one.',
  mosq: 'The French put bowls of water under the beds to stop the ants.',
  locust: 'It took five days to go past. They ate the wool off the sheep.',
  fireants: 'The queen is in the middle. She is completely dry.',
  gas: 'They wrote swamp gas. They wrote it very fast.',
  dust: 'It stopped spinning once. Nobody liked that either.',
  tumbw: 'They tried to call it in. The phone said please hold.',
  kudzu: 'The government paid people to plant it.',
  sink: 'The alarm said motion in the building.',
  frogs3: 'It is not aggressive. It has never needed to be.',
  douglas: 'The fish did not complain. The fish could not.',
  cicada17: 'It is June again. It was June last time.',
  hermitc: 'They took the shoes first.',
  qants: 'It was a sugar truck. They followed the sugar.',
  wrench: 'It was lying there. Everything down there was just lying there.',
  xbow: 'The first was for the apple. You came for the other one.',
  boots: 'One second is a long time if you are already running.',
  hat: 'It is only a hat. Walk past it.',
  riot: 'He could do this all day. You had about a minute.',
  plate: 'He was told it was slimming.',
  rocket: 'He was built by a man who missed somebody.',
  mask: 'She was going to audition. She will be a little late.',
  headph: 'It was from his mother. He never opened the second one.',
  raygun: 'He asked if it was a joke. They let him find out.',
  dynamite: 'The instructions were very clear. He was already holding the sign.',
  powder: 'They wrote down never mix these. Everyone read that part.',
  bulb: 'It was a sewing thread. You noticed that immediately.',
  coins1: 'It was his turn next. He is still looking for that quarter.',
  telegraph: 'They had one sentence to say to the future. She picked a good one.',
  scope: 'He looked where he was told not to.',
  type: 'His wife read the first page. Then she read the second.',
  tape: 'They had to make this fit into the hole for this. They did.',
  zip: 'He asked for a glass of water halfway. You held the glass.',
  sewing: 'They were going to kill him in the morning. He looked at the spears instead.',
  crafting: 'He started by hitting a tree with his hand. It worked.',
  overtime: 'It was good money. It took it out of your back.',
  runway: 'Their backdrop was measured in the wrong units. They went on anyway.',
  tutor: 'You pressed yes. Everybody presses yes.',
  skylin: 'One of them has a bottle. You are not going to mention it.',
  cobbler: 'He asked for guns. He said lots.',
  junk: 'It has a collection. Do not touch the light bulb.',
  factory: 'Five went in. The man is very calm about it.',
  library: 'It is not fair. You did not say anything about it.',
  plant: 'The banker asked where he would put the meter.',
  diner: 'Four people and one pot of coffee. They have been there since 1942.',
  airport: 'She got on the plane. He watched it go. You had both tickets.',
  arcade: 'The machine by the back wall is still on. Nobody pays that bill.',
  saloon: 'He asked twice to swap chairs. You were in the other chair.',
  turnst: 'Everyone in his corner told him to move. He winked.',
  wingm: 'She fell in love with the letters. He had nearly told her.',
  smithy: 'He made one more. It took a month. He would not say who it was for.',
  tinker: 'It was the bathroom sink. He will not talk about the sink.',
  guard: 'The last man left a phone message. It was very encouraging.',
  racepig: "The note said for heaven's sake stop it.",
  stunt: 'He came from the pay office. By the end he had the walk right.',
  robotb: 'He got to choose once. It was a very good choice.',
  vending: 'It takes the coin first. Some things were right from the start.',
  rgoose: "He has a very nice house. It was somebody's school.",
  toaster: 'Would you like some toast.',
  bot: 'He knew 700 words. None of them were help.',
  gremlin: 'He told the stewardess. She gave him something to help him sleep.',
  vacuum: 'She has gone from suck to blow. Nobody planned for that.',
  drones: 'The police said there may never have been a drone.',
  short: 'It read the whole encyclopedia. It cried at S.',
  landlord: 'She got 500 dollars and no royalties. You are standing on his street.',
  siren: 'The first one is only a warning. So is the second.',
  meterm: 'You asked her what the orders were. She said, crew expendable. Politely.',
  pmvamp: 'Nobody has the high score. Nobody wants to say why.',
  grays: 'They were very polite. They asked if you were in charge.',
  glitchm: 'It has no number. It is number zero.',
  broom: 'It is a push broom, really. She borrowed it in a hurry.',
  wand: 'He was about to break it. He was making a speech about it.',
  cursed: 'The dwarfs were forced to make it. They were thorough.',
  jester: 'He asked them to stand a little closer to the chandelier.',
  cloak: 'The last one is retired and living very well. The one before that, too.',
  halo: 'It landed a good while after he did.',
  trouse: 'It is very good sewing. You can say that much.',
  wishb: 'If they will not eat, let them drink, he said. He lost 93 ships.',
  trojanh: 'You took one plank. They all say you have the ship.',
  potion: 'It was a long crossing and they were thirsty.',
  prayb: 'You have counted them twice. You keep getting 109.',
  cauldron: 'It works. She left out one herb when she told them.',
  riddle: 'The rude ones are exactly as rude as you think.',
  incense: 'He had it in his hands. He was next in line.',
  scrollr: 'None of it has ever been found. You are not saying anything.',
  fasting: 'He touched his stomach and felt his spine.',
  aponi: 'There were 999 on the table. You gave her one back.',
  resur: 'He had only just sat down again.',
  badbarg: 'He said it was the best thing he ever wrote. The one in the dream was better.',
  sabbath: 'It was very quiet. You closed the door carefully.',
  eforest: 'He knew. He told her the last word anyway.',
  inn: 'The miller is already drunk. The knight is being nice about it.',
  hadesg: 'They said a week.',
  doormat: 'He could have just walked in. You did.',
  gargpk: 'It has been spitting ever since. It is mostly rain.',
  plague4: 'He asked for them to be gone tomorrow. Not today. Tomorrow.',
  skel: 'You threw the rock.',
  zombie: 'They are coming to get you. It was a joke, the first time.',
  mummy: 'It has a file. The file is thicker than it should be.',
  nephew: 'He took black. He said that seemed right.',
  whip: 'He smelled it first. Then it got bad for everyone.',
  claws: 'She was minding her cubs until everybody made it a legend.',
  trout: 'The police said the weapon was probably right under their noses.',
  turtlew: 'He had been told a falling house would kill him, so he stayed outside.',
  wasps: 'Four times is fine. Four times is always fine.',
  warmrk: 'The letter says sorry. It says it eleven times.',
  vinew: 'It opened for the one who came on time. You did not wait.',
  clawgl: 'It was nailed to the wall. You brought a claw hammer.',
  swordfish: 'The boy saved the city. The king worried about clever boys.',
  scorp: 'The frog asked why. You already knew.',
  pistol: 'The loudest thing in the harbor is two inches long.',
  puffer: 'He had a bite and wrote it down. The pig finished it.',
  pickle: 'All 180 of them jumped. The king asked to see it again.',
  narwhal: 'She paid for a unicorn. The whale got nothing.',
  hedgesl: 'The other two missed. No pressure.',
  sunst: 'He was one minute old. He already had somewhere to be.',
  qtriffid: 'They keep coming. The peas keep not caring.',
  dinnerj: "It was somebody's kitchen. The soup was still on.",
  cork: 'He drew himself winning. You kept that one.',
  harebt: 'She slowed down for something shiny. You understand.',
  bark: 'He still wears the leaves. She still did not say yes.',
  beesuit: 'He said the bees were more interesting. He was probably being polite.',
  crab: 'The fishermen always threw these back. You did not.',
  cloudarm: 'He used it to end a marriage. You wanted the pockets.',
  scarabam: 'Whatever he did, it is not talking.',
  qfeather: 'She lends it to Loki. She would have lent it to you.',
  sun: 'Nine days in a field, staring. You interrupted.',
  truffle: 'It was going in the water anyway.',
  honey: 'He gave some to his parents. He did not say where he got it.',
  pepper: 'He was saving it for the castle.',
  bigfootb: 'She looked back. Everyone has argued about it since.',
  qhivejar: 'He has been chasing it for twenty thousand years. You just picked it up.',
  wildfire: 'Everyone thought it was the end. The pine cones had been waiting.',
  hiber: 'He said he fell asleep in a sunny field. You did not wake him.',
  photo: 'It killed nearly everyone who was there. It was only breathing.',
  migrate: 'They thought they were following dinner.',
  salmon: 'The poet waited seven years to eat it. The boy had one lick.',
  rain: 'It had never held an umbrella before. It kept it.',
  quake: 'The god holding him down got distracted. That was you.',
  crows: "You wore somebody else's face. That was smart.",
  qbloodm: 'You spent all week clearing that field.',
  qbearf: 'He had one line left.',
  bullrun: 'The rocket goes up. You have already let go of the gate.',
  tidepool: 'It could have stayed. You gave it a small push.',
  oak: 'There is a man in it now. There usually is.',
  moon: 'They were told twice.',
  bear: 'They gave him a rank so he could board the ship.',
  eel: 'Then he stood on one to see.',
  chame: 'The lizard got there first with other news.',
  trench: 'Somebody was going to eat her. Now somebody walks her.',
  willow: 'They would not play for the men who burned the house down.',
  rodent: 'The soup was going out wrong. It could not help itself.',
  alpaca: 'You have met his wife. You two do not discuss work.',
  queenbee: 'His brothers still call him that.',
  compost: 'He was asleep for 2,400 years. He looked fine.',
  mammothw: 'There were still a few. There is one fewer.',
  tricera: 'Sixty seven million years, and neither one let go.',
  capy: 'It was asked about this. It was very relaxed about it.',
  kami: 'They only come out if the forest is well. Look quickly.',
  shark: 'The hotels said it was safe. The hotels were full.',
  saber: 'It was a very good trap. It worked on everybody.',
  bog: 'Everyone who went in after them came out alone.',
  brenda: 'Four thousand ships. It cleared up nicely after that.',
  poles: 'The operators were told to switch it off. They had.',
  eclipse: 'They had been at it for six years. Nobody asked who was winning.',
  nail: 'The governor swung and hit the rail. They wired done anyway.',
  shock: 'They were for soup. His wife had been looking for them.',
  grapple: 'You had seen that ledge an hour ago. You remembered it.',
  blaster: 'He was still talking. You heard about it.',
  cannon: 'It has eight new tricks. It was built to do laundry.',
  flamer: 'They tested the blood with a hot wire. Everybody watched the wire.',
  saw: 'He looked at it and said one word.',
  sledge: 'A guard asked them to stop. Then he asked for a turn.',
  skillet: 'It was on his back. He never knew.',
  extcords: 'He waited until the second lap.',
  neonk: 'He was two minutes late. That was you.',
  lunchb: 'There were four biscuits left. Three, now.',
  mitts: 'He held it up. The whole theater went quiet.',
  tophat: 'He has done his part. He is already on the roof.',
  dive: 'You took the suit. She is still looking for it.',
  hazmat: 'He said it was for the family.',
  leatherj: 'He kept the jacket on. Of course he kept the jacket on.',
  gravb: 'Aim for the back of the neck. There is no second lesson.',
  forcef: 'It stops bullets. It has nothing to say about patience.',
  magnet: 'The ship simply came apart. It was very quiet.',
  truck: 'The coffee was already on. It was always already on.',
  dgong: 'You rang it once to see. They all looked up.',
  coffee: 'He said it was the best he ever had. He says that a lot.',
  juke: 'Everyone else has been putting money in.',
  fireworks: 'It was supposed to be planted in the ground first.',
  battery: 'The label only says jar.',
  cooker: 'Dinner was lovely. They found the lid in the garden.',
  binoc: 'He was only looking. Then the neighbor looked back.',
  multitool: 'He had ninety seconds. You took the gum.',
  jetp: 'He had twenty seconds. You used nineteen.',
  warpp: 'They made all those levels. You will not be seeing them.',
  steam: 'A horse was entered too. It fell through the floor.',
  press: 'The lender kept the press. You kept it from both of them.',
  espresso: 'He finished the book. It was the coffee that finished him.',
  potion3: 'You will need it later. You have been saying that for thirty hours.',
  qpellet: 'They all turned blue at once. It does not last as long as you think.',
  airguit: 'They put everybody back afterward. You thought that was sweet.',
  qorigin: 'The show ran long. You could have told them to take a cab.',
  qretcon: 'She had been to the funeral. She had a nice hat.',
  assembl: 'It is doing exactly what it was asked.',
  quack: 'He charged by the visit. He did not visit twice.',
  janitor: 'He was nearly done with it. You needed the hallway.',
  hacker: 'He picked Global something. It was the bottom one.',
  heistc: 'There were eleven. The plan still works with ten. Probably.',
  junkmech: 'He had your wallet before you had his thread.',
  getaway: 'You asked for six.',
  dwarfs: 'The fly was Loki. The handle has been a sore subject.',
  samclock: 'She never came to collect it. There were reasons.',
  sidek: 'It is always a man in a mask. It was not a man in a mask this time.',
  butler: 'They were going to trade her in. They never could do it.',
  train: 'They sold tickets. They built a town for it, for one day.',
  madsci: 'He gave a hand for her. He says it was worth a hand.',
  mayor: 'He did not mind the newspapers. His voters could not read. They could see pictures.',
  roller: 'He was flat for a moment. Then he got up. That was worse.',
  pothole: 'The song is getting closer. You were hungry.',
  evilcorp: 'It started with a very reasonable letter.',
  cyberz: 'He was paid to lose. He did not enjoy it.',
  rusty: 'He slept on straw for years to stay angry. The sword stayed sharp on its own.',
  poolnood: 'He had walked for months. You asked him what it was.',
  stakemr: 'It was his own walking stick.',
  bow: 'She had it since she was three. She asked her father for it.',
  flamesw: 'It is still turning. Nobody has tried the gate in a while.',
  censer: 'The princess was watching. So were you. You let go.',
  aegis: 'You are on it. Lower left. Holding something.',
  wardrum: 'You only wanted it for the noise.',
  ball: 'The angels told him to trust his assistant. That was the assistant.',
  broth: 'It needed ten more minutes.',
  fineprint: 'You arrived at two.',
  manekin: 'She was washing her ear. Do not tell him that.',
  hoard: 'Three hundred years it slept. It was one cup.',
  miracle: 'You checked the jar on the fifth night. You put it back.',
  proph: 'He asked what it said. Everyone looked at their plates.',
  golem: 'He knocks. He is very heavy and very much on time.',
  oldment: 'He could cure anybody. He had tried it on himself.',
  pchick: 'It had not cried yet. This may be a problem.',
  dryad: 'He was three steps from the top. You looked for him.',
  exorc: 'He had been told not to talk to it. So had you.',
  seraph: 'It asks who to send. Do not put your hand up.',
  djinn: 'He had promised riches for the first hundred years. You came at the end.',
  qhealer: 'You could take her now and nothing bad would happen to her. You did take her now.',
  gladiat: 'Everybody stood up and said it was them. It was the one on the left.',
  minog: 'She went the way he said. He meant well. The missus had tea on.',
  vamp: 'She looks very well. Nobody asks.',
  onib: 'He said demons do not cheat. He was quite hurt.',
  puppetm: 'They clapped at the end. You always hear that part.',
  curseg: 'There was no curse on the door. You looked.',
  nmare: 'It is not heavy. It is only comfortable.',
  swan: 'He swore his love to the wrong bird. Beautiful dancing, though.',
  qtotem: 'Glass from a volcano. It never asks twice.',
  qsnakew: 'There were several snakes. Then there was one.',
  stormcr: 'Kings sent her gifts and asked for clouds. You did not ask.',
  hide: 'He never felt a thing. He is feeling it now.',
  pango: 'The prince never wore it. Neither did the pangolin, after that.',
  qbarkarm: 'There is room inside. That was the point of it.',
  tornado: 'They will find the chickens. They will not find the house.',
  jungle: 'His last letter said not to worry. You kept the map.',
  mushking: 'There was nothing on the left. You checked.',
  octo: 'The lid was open a little. He had noticed that weeks ago.',
  dolphin: 'They tried to warn everyone. It looked like a trick with a hoop.',
  pandora2: 'She will want a word with you. Take your time.',
  thunderlz: 'It spent a century not existing. It handled it well.',
  dragk: 'You only took the one. She will count them.',
  hippo: 'He walked over the Alps. Then he walked over everybody else.',
  rex: 'The goat was right there a minute ago.',
  lasersw: "It was in a box in an old hermit's house. He had been about to say something.",
  rail2: 'It was change from the vending machine.',
  steamfist: 'It does come back. He forgot to mention that to the building.',
  qmooncan: 'The war had ended and they missed the noise.',
  suit: 'The guests stopped talking. That was the idea.',
  exosk: 'The last man in it was still sitting up.',
  madinv: 'Forty one feet up. Then it came down in the cabbages.',
  portal: 'She walked in one side and saw her own back.',
  bigred: 'Nobody knew what it did. That was the problem with it.',
  cheat: 'Your thumbs still remember it.',
  heistd: 'He left his tie. You have his shoes.',
  blackout: 'Somebody carried out two turntables. He turned out to be important.',
  dlc: "It is somebody's car. Nobody has ever asked whose.",
  qmoonr: 'It was looking right at them. It said ow.',
  casino: 'It had to be red next. It has never had to be anything.',
  rail: 'The whole country got a one word telegram. Done.',
  chef: 'You said please. That was not on the list of things to say.',
  mail: 'He was between stations. He thought it was a different train.',
  wizardpc: 'It asked for chess instead. Nobody had ever asked what it wanted.',
  detect: 'His partner was shot on Monday. He had the name off the door by Tuesday.',
  mechp: 'He said he would not. He said it twice, in the robot.',
  interpol: 'He introduced himself backward. They all do that where he is from.',
  reactor: 'The button was marked stop.',
  aiover: 'It has the greatest enthusiasm for the mission. It keeps saying so.',
  exterm: 'She would like it known that she was in the middle of a song.',
  trident: 'He is still upset about the olive tree.',
  scale: 'A bird told somebody. You heard it from the bird.',
  halo2: 'They fell on their knees. You turned up a collar.',
  qring: 'The question was whether he would stay honest. It was a short question.',
  qhaunta: 'There is nobody in it. He keeps a kitten in there sometimes.',
  carpet: 'It is nice work. You would have finished the edges.',
  qghostsh: 'The table was set. You were looking for salt.',
  well: 'It is looking at you.',
  kitsune: 'She could answer any question. The emperor kept getting sicker.',
  uni: 'You will say this quietly. It is very good weaving.',
  mermaid: 'He thought she was sweet. He married the other one.',
  valk: 'You came through with a wet blanket.',
  yeti: 'There were more of them. They went toward the camp.',
  chosen: 'He was losing. He looked so happy about it.',
  celest: 'He saw the rat. He let it stand.',
  cyclops: 'He would be fine if people stopped asking who did it.',
  lich: 'You have the needle. It sews very well.',
  druidh: 'The curse was working. He was almost at the end of it.',
  wereh: 'They shot a wolf and called it finished. It was not finished.',
  beasth: 'He was going to be the best. He had a bus schedule.',
  hermit: 'He was meant to be somewhere. A hedgehog was unwell.',
  cowboy: 'He was dressed as a tramp. The two men had just let him in.',
  candlew: 'The Pope gave permission afterward. You have never asked for any.',
  baron: "His father did it. His father's father did it. Nobody ever just moved.",
  spidq: 'She looks at your hands first. Then she laughs.',
  treeq: 'People looked for it for fifty years. It moves.',
  swampq: 'He would have been fine if everyone had just stayed home.',
  algo: 'You looked at one frog. It has been frogs since.',
  colossus: 'It lay there for 800 years and people came to see the thumb.',
  kidking: 'He thinks he is a god. You are being careful how you laugh.',
  Lspidq0: 'You looked for a mistake. There is not one.',
  Lspidq1: 'You could finish it for her. It would show.',
  Lraptorq1: 'They were sure the handle would hold them up.',
  Lcolossus0: 'Everyone wanted a picture with it.',
  Lcolossus2: 'Somebody made pots out of it.',
  Lkidking0: 'There were a lot of shells. You kept a nice one.',
  Lkidking2: 'He said it at the races. They were cheering for the other side.',
  hailmaj: 'He put it in the freezer. The power went out.',
  proxy: 'It went out for a second. You relit it with something else.',
  cushion: 'They dropped it. So did you.',
  loudest: 'A man on an island far away wrote down distant guns.',
  parachute: 'It swung so badly that he was sick. He took a bow anyway.',
  bottle: 'He was in sight of home. You opened the wrong one.',
  globe: 'You are not on it. You looked twice.',
  qboywiz: 'The train left on time. One seat was empty.',
  // heroes: said once, when one of them arrives
  athenah: 'He could see his own front door.',
  joan: 'The fire was lit. She thinks you are an angel. You have not corrected her.',
  jhenry: 'The race was in the morning.',
  hmul: 'Her father went to the war after all.',
  icarus: 'He was still going up.',
  sasquatch: 'Fifty nine seconds of film. The last one is just trees.',
  goose: 'The park is open again. People are eating outdoors.',
  darwin: 'He had sat on the book twenty years. It was nearly ready.',
  raccoon: 'The new bin was raccoon proof. One latch to go.',
  tesla: 'The white pigeon came to the window. Nobody opened it.',
  leo: 'He left it unfinished. This time it was not his fault.',
  lincoln: 'He had theater tickets. You told him he was not missing much.',
  curie: 'Four years of stirring. She got one look at the glow.',
  wukong: 'Five hundred years under a mountain. You got there before the monk.',
  baba: 'Her house keeps getting up to see if she is coming.',
  arthur: 'There was a boat waiting at the lake. It went back empty.',
  badger: 'Six lions were backing away. They would like to thank you.',
  apples: 'He had a sack of seed and most of Ohio to go.',
  catlady: "It is six o'clock. Nineteen of them are sitting by the door.",
  sherlock: 'The professor went over the falls alone. He looked surprised.',
  amelia: 'A ship was sending up smoke for her. It can stop now.',
  houdini: 'They opened the trunk and found nobody. It got a standing ovation.',
  hercules: 'One job left, and it was the dog. The dog is relieved.',
  merlin: 'She had almost got the whole spell out of him.',
  gawain: 'His appointment was at New Year. The axe had been sharpened twice.',
  sequoia: 'The church ceiling has a bare spot. It used to look back.',
  thirt: 'They have gone back to being twelve. Dinner has picked up.',
  perseph: 'Her mother was waiting at the top. Winter has been extended.',
  musashi: 'He was late on purpose. Now he is very late.',
  hanumanh: 'He set the mountain down gently. Somebody there needed the herb.',
  anubish: 'The scale was tipping. The dead man is holding his breath.',
  thorh: 'He had the sea serpent on the hook. You cut the line.',
  drach: 'The nobles were in for dinner. They have no idea.',
  zorroh: 'Half the garrison is chasing his horse. The horse is enjoying it.',
  quetzh: 'He sailed east and said he would return. People kept watch.',
  pelehh: 'Her new land was steaming. The sea has started on it.',
  genghis: 'They never did find his grave. You know why.',
  nemoh: 'Three guests are aboard. None of them can steer.',
  frankh: 'It opened one eye. He was already on his way out.',
  finalg: 'She had the keys. The car was just about to start.',
  kungfu: 'Nine men to go. They were politely waiting their turn.',
  marine: 'Rescue was weeks away. You got there first. You are not rescue.',
  gamer: 'Player One has gone on alone. He has not noticed yet.',
  hboud: 'London was ash. She had one more town to do.',
  hcrus: 'The ship saw his fire. It is sending a boat ashore.',
  hbarb: "He had the idol's eye out. The idol had noticed.",
  hmowg: 'The village gate was open. The wolves were letting him choose.',
  hplumb: 'The water is off on four streets. He said ten minutes.',
  hbount: 'The cuffs are on the seat. The prisoner is flying the ship.',
  hvigil: 'A butler is holding a tray. The soup has gone cold.',
  hthief: 'He had told them the hour in advance. The guards waited up.',
  hachil: 'He was still sulking in his tent. You pulled by the heel.',
  hleon: 'The pass is being held by two hundred and ninety nine.',
  hbeow: 'The arm was up on the wall. Its mother had just heard.',
};
// one flat fact about the place it was taken from. Only on the story side of a card, and only where there is a good one
const WITHOUT = {
  togo: "The medicine came late.",
  mona11: "Few people have heard of her.",
  sisyp: "The rock is at the top. It was only a rock.",
  kaldi: "Everybody is asleep by nine.",
  mendel: "Nobody knows why you have your grandmother's nose.",
  norton: "There is no bridge. People take the boat.",
  parment: "France eats turnips.",
  corerope: "The ship forgot where the Moon was.",
  jacqloom: "Nobody thought of cards with holes. Offices are very quiet.",
  laika: "The ship went round the earth 2,570 times with nobody in it.",
  tama: "The line closed that spring.",
  penel: "She married the third one from the left.",
  vasdoll: "The girl still owes the witch a great deal of sorting.",
  emptyf: "The city fell before lunch.",
  rosetta: "The pyramids are full of pretty little birds. Nobody can read them.",
  jhenry: 'The steam drill won.',
  racepig: 'Nobody got the note.',
  salmon: 'The poet finally got his supper. Ireland is one hero short.',
  bolt: 'The clock works fine. The car did not make it.',
  beaver: 'The valley is dry.',
  clover: 'Waterloo is a quiet village. Nobody has heard of it.',
  catnip: 'The lion did not recognize him.',
  sewing: 'They still do it all by hand. You prefer it.',
  press: 'The monks are still copying.',
  monarch: 'The other man won the election.',
  potion: 'The king had a long, quiet marriage. Nobody wrote about it.',
  wingm: 'The handsome one wrote his own letters. There were two.',
  persim: 'The tiger ran from this. You ate it.',
  arrowst: 'It flew home with the answer through its neck.',
  treehrt: 'The crocodile waited under the tree. You were already up it.',
  cabcart: 'You took one cabbage. The cart was like that already.',
  lungbus: 'The permission slips said museum.',
  ptunnel: 'It was only paint. Then a train came out.',
  musa24: 'You stood in line twice.',
  hornbrg: 'The sultan said yes here. You walked out while they were cheering.',
  elevend: 'London lost eleven days. You know exactly where they are.',
  hiss: 'You heard it before he did.',
  turtsw: 'He gave it back. That was the strange part.',
  tung08: 'They looked nineteen years for what you took.',
  hammer19: 'He would not need it again. You checked.',
  feb2: 'You took February 3. He has stopped asking.',
  waited83: 'You took nothing that night. Neither did anyone else.',
  yellowr: 'You took one room. They have not noticed.',
  angelmv: 'You blinked. So did it.',
  badcop: 'You bought some too. You also wrote.',
  thordr: 'He wanted the hammer back. You said the dress suited him.',
  bakunaw: 'Six moons were enough. You told it so.',
  door97: 'There was room. You measured.',
  sled41: 'You read the word. You are not telling.',
  quake138: 'You took the ball. The toad is still waiting.',
  gamegrv: 'You played one. They were right to bury it.',
  horsearm: 'It is sold without the horse.',
  benkei: 'The bell went home. He came with you.',
  window18: 'One side says angels. The other says a dung heap.',
  notship: 'You moved one branch. They still have not noticed.',
  polewine: 'You brought back the glass. It was a very good year.',
  mistle: 'They asked every stone. You would have asked the mistletoe.',
  bloop97: 'Everybody wanted a monster. You brought home the ice.',
  lastdome: 'You left him the watering can. You are not a monster.',
  digdown: 'You dug straight down. You were told.',
  tulip37: 'You took the herring too. It was the better deal.',
  greysnk: 'You beat your own score. Nobody was there.',
  redbeer: 'You left her one jar. She will want breakfast.',
  sleeve1: 'You had the last sleeve all along.',
  anzubath: 'He has the tablet. You have the towel.',
  monk62: 'You lost the key. He does not seem to mind.',
  gearbug: 'You kept the gears. It still jumps, only never where it meant to.',
  firehwk: 'You took the stick. The grass is fine. The hawk is not.',
  slimemp: 'You ate one of the oats. No train stops there now.',
  townbal: 'You were in the ball until Tuesday. So was a cow.',
  tails02: 'You have the tails. Somebody at city hall owes you money.',
  pet97: 'It was nineteen days old. You turned the sound off.',
  street1: 'You took a door. It should grow back by June.',
  contin9: 'You took the coin. The number was at two.',
  strawbt: 'One straw man is missing. You picked the one with the most arrows.',
  sipmorn: 'You drank it for him once. He never felt better.',
  brazenh: 'You heard it too. You did not wake him either.',
  stonebt: 'You knocked on the second boat. Then you kept quiet, for a price.',
  bowl4k: 'You put the bowl back. It is lighter now.',
  kuafu: 'You got to the second river first. He was very polite.',
  crocs7: 'You took number six. He is still in the middle.',
  pigcam: 'You kept the best picture. It is mostly wing.',
  lilylion: 'You took the lilies. The king has been handed a spring.',
  badgkett: 'You have the kettle. It has stopped speaking to you.',
  fwd10: 'You kept all ten. So far you feel fine.',
  romestm: "You took one bolt. The nine o'clock to Gaul is late.",
  gates7: 'You kept the robe. She came back up without asking.',
  digman96: 'You took his shovel. The page loads now. It is empty.',
  croat90: 'You took the post. Now nobody knows where to look.',
  pitchdk: 'You took the lamp. You did not look who was behind it.',
};
if (typeof module != 'undefined')
  module.exports = {
    STORY,
    TAKEN,
    WITHOUT,
    SETS,
    EARS,
    MAKES,
    EV2,
    setsOff,
    fitScore,
    LOOT,
    TALES,
    taleFit,
    FINAL,
    tier,
    EV,
    BOSS,
    kindOf,
    CALM,
    links,
    LIKES,
    D,
    H,
    X,
    Game,
    Bot,
    RULE,
    NK,
    TN,
  };
