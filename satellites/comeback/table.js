// Every number and layout. No logic. Metres; x right, y up, d away from the player. Time is counted in BEATS.
(function (root) {
  const TUNING = {
    step: 1 / 120,
    base: 3, max: 7,                  // boomerangs: start with base, +1 for every floor cleared and every 3 heat, drops take one away
    // Power is your life. It never drains by itself. Only mistakes and hits take it, and bringing things home refills it. Empty = game over.
    power: 100,
    gainLoot: 0.18, gainJob: 4, gainFloor: 9, costFumble: 0, costDrop: 20, costShot: 10,
    costBlock: 4, costBug: 7, costVault: 25, // a block or a bug that reaches your hands; an alarm in the vault
    riseTime: 2.6, doorsNeeded: 2,    // seconds to climb a floor; doors to finish out of three
    climbRows: 20, climbGap: 2.4, climbSpeed: 1.2, blockLoot: 0.3, smash: 2, // rows of blocks coming at you; blocks one throw breaks before it bounces home
    waves: 3, waveSize: 8, bugSpeed: 2.1, bugLoot: 0.4, birdEvery: 15,
    vaultNeed: 48, vaultTime: 34,
    // Heat: the game watches how well you are doing and turns itself up until you struggle.
    heatUp: 10, heatSlow: 26, heatAt: 0.5, heatEase: 0.3, // seconds for one more heat above half power, and below it; a drop or bomb below 30% takes one away
    heatSpeed: 0.07, heatGain: 0.94,  // each point: faster, sparks refill a little less
    hold: 1.15,                       // hold a boomerang longer than this and it burns out of your hand
    bombEvery: 11, bombMin: 1.6, costBomb: 14, // a bomb joins the pattern: do NOT have a thumb on that pad when it lands
    bag: 3, grab: 0.8, lootLife: 11, bumperLoot: 0.2, chargeMax: 3, // loot one boomerang carries; pick up distance; caught loot charges the next throw against the core
    bossHp: 42, stageGoals: 0.25, stageSpeed: 0.07,
    late: 0.12,                       // a thumb arriving this late still saves it
    follow: 0.17,                     // a pad keeps catching this long after the thumb lifts, so a throw flows into the next catch
    buffer: 0.18,                     // a flick finished just before it lands still counts, thrown on contact
    quick: 0.25,                      // caught and gone this fast counts as a quick throw
    padGap: 0.30, hopTime: 0.45,      // landings on one pad are split by this when possible; the one low hop a missed catch gets
    reach: [2, 29],                 // how far a throw goes, softest flick to hardest
    launch: [13, 42],                  // how fast it leaves the hand, metres a second, softest to hardest
    maxAngle: 1.2, bend: 0.9,         // widest flick angle; how much a curved swipe bends the flight
    homeSpeed: 21, railSpeed: 30,     // metres a second. Nothing in the air is ever slower than this on the way home for the sake of timing
    assist: 0.05,                     // aim help: the most it may turn a flick, in radians (0.05 is about 3 degrees)
    rang: 0.4,
    // Real bounces. In the air it flies straight, then curls home in a tight arc. Anything solid reflects it on the way.
    cruise: 22, ease: 1.3,            // it settles to this speed; nothing in the air ever crawls
    turn: 2.4,                        // radius of the curl home, metres
    line: 10,                         // below this and falling, it picks a pad and drops
    kick: { bumper: 30, sling: 29, mill: 31, boss: 28, block: 24 }, // speed it leaves with
    carry: { bumper: 8, sling: 8, mill: 9, boss: 5, block: 3, mover: 5, target: 4, post: 3, wall: 3, side: 0 }, // metres it runs free after each bounce, before it curls home again
    maxBounce: 16, maxAir: 4.2, longest: 6, fastest: 42, rattleMax: 30,      // after this many bounces or seconds it stops hitting things and comes straight home
    comboAt: 6,                       // bounces in one throw that count as a rattle
    lockNeed: 3, multiTime: 16,       // boomerangs locked to start multiball; how long it pays double and drops are free
    pinsNeed: 240,                    // bounces to clear the Pinfield
    crossDist: 1.0,                   // two boomerangs passing this close on their way to opposite hands score a cross
    speed0: 0.80, speedMax: 4, chainMax: 5,
  };
  // One job sits behind each door. The first is always on stage one because it teaches fetching.
  const JOBS = [
    { id: 'haul', name: 'Bring home sparks', tag: 'loot', need: 28 },
    { id: 'courier', name: 'Carry the key to the door', tag: 'courier', need: 2 },
    { id: 'smash', name: 'Knock down targets', tag: 'target', need: 18 },
    { id: 'rattle', name: 'Rattle the bumpers', tag: 'bumper', need: 45 },
    { id: 'rails', name: 'Ride the rails', tag: 'ramp', need: 5 },
    { id: 'lights', name: 'Light a whole row', tag: 'row', need: 3 },
    { id: 'combo', name: 'Get 6 bounces in one throw', tag: 'combo', need: 9 },
    { id: 'slings', name: 'Bounce off the slingshots', tag: 'sling', need: 30 },
    { id: 'mills', name: 'Get batted by the windmills', tag: 'mill', need: 24 },
    { id: 'multi', name: 'Lock three for multiball', tag: 'multi', need: 1 },
    { id: 'cross', name: 'Cross them in the air', tag: 'cross', need: 18 },
  ];
  // Pick one of three after every core.
  const PERKS = [
    { id: 'magnet', name: 'Magnet', text: 'Pick up sparks from farther away', mul: { magnet: 1.4 } },
    { id: 'gloves', name: 'Soft gloves', text: 'Your pads stay ready longer after you let go', mul: { window: 1.2 } },
    { id: 'heavy', name: 'Heavy edge', text: 'Every hit on the core does 1 more', add: { damage: 1 } },
    { id: 'bag', name: 'Deep pockets', text: 'Each boomerang carries 2 more sparks', add: { bag: 2 } },
    { id: 'arm', name: 'Extra boomerang', text: 'Never fall below one more in the air', add: { arms: 1 } },
    { id: 'battery', name: 'Battery', text: '25 more power', battery: 25 },
    { id: 'tough', name: 'Second skin', text: 'Every mistake costs 15% less', mul: { tough: 0.85 } },
    { id: 'pierce', name: 'Sharp edge', text: 'Each throw smashes one more block', add: { pierce: 1 } },
    { id: 'guard', name: 'Thick skin', text: 'Blocks, bugs and shots hurt a third less', mul: { guard: 0.67 } },
    { id: 'spring', name: 'Tight springs', text: 'Bumpers, slingshots and windmills throw farther', mul: { spring: 1.4 } },
    { id: 'spill', name: 'Loose bolts', text: 'Hits knock out more sparks', add: { spill: 1 } },
  ];
  // Device kinds.
  // Pass through: star (light), gate (spinner), door (starts its job, takes the key).
  // Solid, real bounces: bumper, sling, mill (turning bat), mover (sliding bat), target (drops when hit), post, wall.
  // Take over the flight for a moment: ramp (rail), vortex, portal, lock.
  const R = 6.2, LEN = 32;
  const both = o => [Object.assign({}, o, { x: -o.x, side: -1 }, o.a ? { a: [-o.a[0], o.a[1]], b: [-o.b[0], o.b[1]] } : {}, o.via ? { via: o.via.map(v => [-v[0], v[1]]) } : {}, o.w0 ? { w0: -o.w0 } : {}), Object.assign({ side: 1 }, o)];
  const seg = (kind, x1, d1, x2, d2, o) => Object.assign({ kind, tag: kind, x: (x1 + x2) / 2, d: (d1 + d2) / 2, a: [x1, d1], b: [x2, d2], pts: 10 }, o);
  const star = (x, d, grp) => ({ kind: 'star', tag: 'star', grp, x, d, r: 0.7, pts: 50 }), stars = (grp, xs, ds) => xs.map((x, i) => star(x, ds[i] || ds[0], grp));
  const gate = (x, d, w) => ({ kind: 'gate', tag: 'spinner', x, d, w: w || 1.7, pts: 100 });
  const bump = (x, d, r) => ({ kind: 'bumper', tag: 'bumper', x, d, r: r || 0.6, pts: 100 }), post = (x, d) => ({ kind: 'post', tag: 'post', x, d, r: 0.2, pts: 10 });
  const sling = (x1, d1, x2, d2) => seg('sling', x1, d1, x2, d2, { pts: 150 }), wall = (x1, d1, x2, d2) => seg('wall', x1, d1, x2, d2);
  const mill = (x, d, len, w0) => ({ kind: 'mill', tag: 'mill', x, d, len: len || 1.1, w0: w0 || 3, pts: 200 });
  const mover = (d, range, period, w) => ({ kind: 'mover', tag: 'shuttle', x: 0, d, w: w || 1.7, range, period, pts: 400 });
  const bank = (name, xs, d) => xs.map(x => ({ kind: 'target', tag: 'target', bank: name, x, d, w: 0.95, pts: 300 }));
  const stand = (x, ds) => [-1, 1].flatMap(s => ds.map(d => ({ kind: 'target', tag: 'target', bank: 'stand' + s, x: s * x, d, h: 1.1, pts: 300 }))); // targets standing along the side walls
  const doors = q => q.map((p, n) => ({ kind: 'door', tag: 'door', n, x: p[0], d: p[1], r: 0.7, pts: 0 }));
  const portal = (x, d) => ({ kind: 'portal', tag: 'portal', x, d, r: 0.55, pts: 500 }), vortex = (x, d) => ({ kind: 'vortex', tag: 'vortex', x, d, r: 0.7, pts: 600 }), lock = (x, d) => ({ kind: 'lock', tag: 'lock', x, d, r: 0.6, pts: 1000 });
  // Rails: `via` is the curve after the entrance. Where the curve ends it is let go, still moving.
  const orbit = both({ kind: 'ramp', tag: 'ramp', x: 5.45, d: 15, w: 1.4, pts: 750, via: [[6.2, 33.5], [-6.2, 33.5], [-5.4, 17]] });
  const cross = (x, d) => both({ kind: 'ramp', tag: 'ramp', x, d, w: 1.3, pts: 750, via: [[x, d + 9], [-5.4, d + 10], [-4.4, d]] });
  // On every table: slingshots with a lane outside them, and four lanes under the arch.
  const base = [...both(sling(4.8, 10.8, 3.6, 13)), ...both(post(1.7, 11)), ...both(post(5.7, 9.2)), ...[-3, -1, 1, 3].map(x => wall(x, 28.4, x, 29.6)), ...stars('top', [-4, -2, 0, 2, 4], [29.1])];
  function table(id, name, parts, o) {
    const T = Object.assign({ id, name, halfWidth: 6.6, length: LEN, arch: 4, hands: [{ x: -3.9 }, { x: 0 }, { x: 3.9 }], reach: R, boss: { d: 25, r: 1.3, sway: 2.4 } }, o), n = {};
    T.devices = parts.map(p => { n[p.kind] = (n[p.kind] || 0) + 1; return Object.assign({ id: p.kind + n[p.kind] }, p); });
    const P = T.devices.filter(D => D.kind === 'portal'); P.forEach((D, i) => { D.to = P[i ^ 1].id; }); return T;
  }
  const TABLES = [
    table('workshop', 'Workshop', [...base, ...orbit, ...stars('low', [-4.6, -2.3, 0, 2.3, 4.6], [6.6, 6.2, 6, 6.2, 6.6]), ...both(gate(2, 9)), mover(13.6, 2.6, 5.6),
      ...bank('mid', [-1, 0, 1], 17), ...bank('left', [-3.7, -2.75], 17.6), ...bank('right', [2.75, 3.7], 17.6), ...stand(6.1, [19.4, 20.8, 22.2]), ...doors([[-2.8, 20], [0, 19.6], [2.8, 20]]),
      ...both(bump(1.7, 23)), bump(0, 25.4), ...both(bump(4.1, 22.4)), ...both(bump(3.3, 25.8, 0.5)), vortex(0, 22), lock(0, 27.4), ...both(portal(4.7, 25)), ...both(mill(4.4, 15, 0.9)), ...both(post(1.5, 20.8)), ...both(post(2.6, 24.3)), ...both(post(5.2, 26.9))]),
    table('crossroads', 'Crossroads', [...base, ...cross(2.6, 16.4), ...stars('low', [-4.6, -2.3, 0, 2.3, 4.6], [6, 6.8, 7.6, 6.8, 6]), ...both(gate(4, 9)), mill(0, 14.6, 1.6, 2.4),
      ...bank('left', [-5.4, -4.45], 16), ...bank('right', [4.45, 5.4], 16), ...bank('top', [-0.95, 0, 0.95], 23.6), ...doors([[-4.5, 18.4], [0, 11.6], [4.5, 18.4]]), ...stand(6.1, [20.6, 22, 23.4]),
      ...both(bump(1.5, 21)), ...both(bump(3.4, 22.4)), ...both(bump(2.4, 25.4)), ...both(bump(4.6, 26.4, 0.5)), bump(0, 26, 0.5), vortex(0, 19), lock(0, 27.6), ...both(portal(4.9, 24.4)), ...both(wall(1.3, 17.6, 0.7, 16.8)), ...both(post(2.4, 19.4)), ...both(post(5.4, 20.2))]),
    table('gauntlet', 'Gauntlet', [...base, ...orbit, ...stars('low', [-4.6, -2.3, 0, 2.3, 4.6], [7.4, 6, 7.4, 6, 7.4]), ...both(gate(1.1, 9)), mover(12.2, 1.8, 4.4, 1.4), mover(21.6, 3.8, 6.4),
      ...both(sling(3.9, 16.4, 2.7, 18.4)), ...both(wall(1.7, 14.4, 1.7, 16.6)), ...bank('mid', [-0.5, 0.5], 18.2), ...bank('left', [-4.3, -3.35], 20), ...bank('right', [3.35, 4.3], 20), ...stand(6.1, [22.4, 23.8]), ...doors([[-3.2, 14.6], [0, 16.2], [3.2, 14.6]]),
      ...both(bump(1.2, 24)), ...both(bump(3, 23.8)), bump(0, 26, 0.7), ...both(bump(4.6, 25.2)), ...both(bump(2.2, 26.6, 0.5)), vortex(0, 20), lock(0, 27.9), ...both(portal(4.8, 21.6)), ...both(mill(5, 18, 0.8)), ...both(post(1.8, 19.8))]),
    table('pinwheel', 'Pinwheel', [...base, ...cross(3.2, 18), ...stars('low', [-4.6, -2.3, 0, 2.3, 4.6], [6, 7.2, 6, 7.2, 6]), ...both(gate(3, 9.2)), gate(0, 9.2), ...both(mill(2.4, 13.4, 1.2, 3.4)), mill(0, 18, 1.2, -3), ...both(mill(4.6, 21.6, 1, -4)), mill(0, 25, 1.5, 2.2),
      ...bank('mid', [-0.95, 0, 0.95], 15.6), ...bank('left', [-5.5, -4.55], 17), ...bank('right', [4.55, 5.5], 17), ...doors([[-2.6, 16.4], [0, 21.4], [2.6, 16.4]]), ...stand(6.1, [24.2, 25.6]),
      ...both(bump(2.5, 21)), ...both(bump(2.9, 24.4)), ...both(bump(4.4, 26.6, 0.5)), ...both(bump(1.3, 23, 0.45)), vortex(0, 12.4), lock(0, 27.6), ...both(portal(5, 19.2)), ...both(post(1.4, 19.6)), ...both(post(3.8, 23))]),
  ];
  // The other floors. Each brings its own trouble, so they carry fewer jobs and more bounce.
  const pins = []; for (let r = 0; r < 6; r++) for (let i = 0; i < 5 + (r % 2); i++) { const x = (i - (4 + (r % 2)) / 2) * 2.2, d = 13.6 + r * 2.5; if (Math.abs(x) < 5.9) pins.push((r * 3 + i) % 4 === 1 ? bump(x, d, 0.55) : post(x, d)); }
  const ROOMS = {
    climb: table('shaft', 'The Shaft', [...both(sling(4.8, 7.4, 4, 9.4)), ...both(gate(2, 8.6)), ...stars('low', [-2.3, 0, 2.3], [5.6])]),
    swarm: table('nest', 'The Nest', [...base, ...stars('low', [-2.3, 0, 2.3], [6.2]), ...both(bump(2.2, 15)), bump(0, 18.6), ...both(bump(4.2, 20)), ...both(mill(2.4, 23, 1.2)), ...both(portal(4.8, 16)), ...both(post(1.2, 21)), bump(0, 25)]),
    pins: table('pinfield', 'The Pinfield', [...base, ...pins, ...both(mill(3.3, 11.6, 0.9, 4)), ...both(gate(1.1, 9))]),
    vault: table('vault', 'The Vault', [...base, ...orbit, mover(12.6, 3, 5.6), vortex(0, 20.6), ...bank('a', [-4.1, -3.1], 14.4), ...bank('b', [3.1, 4.1], 14.4), ...bank('c', [-1.9, -0.9], 17.4), ...bank('d', [0.9, 1.9], 17.4), ...bank('e', [-0.5, 0.5], 24.4), ...bank('f', [-4, -3], 20.4), ...bank('g', [3, 4], 20.4), ...stand(6.1, [20, 21.4, 22.8]), ...both(bump(2.4, 22.8)), ...both(bump(4.4, 25)), bump(0, 26.4)]),
    core: table('crown', 'The Crown', [...base, ...orbit, ...stars('low', [-2.3, 0, 2.3], [6.2]), ...both(gate(2, 9)), ...both(mill(2.6, 20.4, 1.3, 2.6)), ...both(bump(4.6, 22.6)), ...both(bump(1.4, 16.6)), ...bank('left', [-4.3, -3.3], 15), ...bank('right', [3.3, 4.3], 15), ...both(portal(4.6, 18.4)), ...both(post(5.2, 25.4))]),
  };
  // One machine, bottom to top. Number = which door layout. Beat the core and the next machine starts, harder.
  const MACHINES = [
    ['doors', 'climb', 'doors', 'pins', 'swarm', 'vault', 'core'],
    ['doors', 'pins', 'climb', 'doors', 'vault', 'swarm', 'doors', 'core'],
    ['climb', 'doors', 'vault', 'pins', 'doors', 'swarm', 'climb', 'doors', 'core'],
  ];
  const api = { TUNING, JOBS, PERKS, TABLES, ROOMS, MACHINES };
  if (typeof module !== 'undefined') module.exports = api; else root.CB = Object.assign(root.CB || {}, api);
})(this);
