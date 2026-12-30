// Every number and layout. No logic. Metres; x right, y up, d away from the player. Time is counted in BEATS.
(function (root) {
  const TUNING = {
    step: 1 / 120,
    base: 3, max: 7,                  // boomerangs: start with base, +1 for every floor cleared and every 3 heat, drops take one away
    // Power is your life. It drains all the time. Bringing things home refills it. Empty = game over.
    power: 100, drain: 2.6, drainStage: 0.6, grace: 6, // a second; seconds of peace at the start of a stage
    gainLoot: 0.8, gainJob: 14, gainFloor: 15, costFumble: 4, costDrop: 12, costShot: 11,
    costBlock: 4, costBug: 7, costVault: 25, // a block or a bug that reaches your hands; an alarm in the vault
    riseTime: 2.6, doorsNeeded: 2,    // seconds to climb a floor; doors to finish out of three
    climbRows: 15, climbGap: 2.2, climbSpeed: 0.95, blockLoot: 0.3, smash: 2, // rows of blocks coming at you; blocks one throw breaks before it bounces home
    waves: 3, waveSize: 6, bugSpeed: 1.45, bugLoot: 0.4, birdEvery: 15,
    vaultNeed: 36, vaultTime: 32,
    // Heat: the game watches how well you are doing and turns itself up until you struggle.
    heatUp: 11, heatAt: 0.65, heatEase: 0.3, // seconds above 65% power to gain one; a drop or bomb below 30% power loses one
    heatSpeed: 0.05, heatDrain: 0.05, heatGain: 0.96, // each point: faster, drains more, sparks refill a little less
    hold: 1.15,                       // hold a boomerang longer than this and it burns out of your hand
    bombEvery: 11, bombMin: 2.6, costBomb: 12, // a bomb joins the pattern: do NOT have a thumb on that pad when it lands
    bag: 3, grab: 0.8, lootLife: 11, bumperLoot: 0.2, chargeMax: 3, // loot one boomerang carries; pick up distance; caught loot charges the next throw against the core
    bossHp: 22, stageGoals: 0.25, stageSpeed: 0.07,
    late: 0.12,                       // a thumb arriving this late still saves it
    follow: 0.17,                     // a pad keeps catching this long after the thumb lifts, so a throw flows into the next catch
    buffer: 0.18,                     // a flick finished just before it lands still counts, thrown on contact
    quick: 0.25,                      // caught and gone this fast counts as a quick throw
    padGap: 0.30, hopTime: 0.62,      // landings on one pad are split by this when possible; the one low hop a missed catch gets
    reach: [1.8, 18.8],               // how far a throw goes, softest flick to hardest
    launch: [12, 34],                  // how fast it leaves the hand, metres a second, softest to hardest
    maxAngle: 1.2, bend: 0.9,         // widest flick angle; how much a curved swipe bends the flight
    homeSpeed: 19, railSpeed: 26,     // metres a second. Nothing in the air is ever slower than this on the way home for the sake of timing
    assist: 0.05,                     // aim help: the most it may turn a flick, in radians (0.05 is about 3 degrees)
    rang: 0.4,
    hops: [2, 4], hopSpeed: 22,       // a bumper hit ricochets this many times between bumpers and rubbers before heading home
    crossDist: 1.0,                   // two boomerangs passing this close on their way to opposite hands score a cross
    speed0: 0.80, speedMax: 2.4, chainMax: 5,
  };
  // One job sits behind each door. The first is always on stage one because it teaches fetching.
  const JOBS = [
    { id: 'haul', name: 'Bring home sparks', tag: 'loot', need: 22 },
    { id: 'courier', name: 'Carry the key to the door', tag: 'courier', need: 2 },
    { id: 'smash', name: 'Knock down targets', tag: 'target', need: 15 },
    { id: 'rattle', name: 'Rattle the bumpers', tag: 'bumper', need: 28 },
    { id: 'rails', name: 'Ride the rails', tag: 'ramp', need: 5 },
    { id: 'lights', name: 'Light the whole row', tag: 'row', need: 4 },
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
    { id: 'burn', name: 'Slow burn', text: 'Power drains 15% slower', mul: { drain: 0.85 } },
    { id: 'pierce', name: 'Sharp edge', text: 'Each throw smashes one more block', add: { pierce: 1 } },
    { id: 'guard', name: 'Thick skin', text: 'Blocks, bugs and shots hurt a third less', mul: { guard: 0.67 } },
    { id: 'spill', name: 'Loose bolts', text: 'Hits knock out more sparks', add: { spill: 1 } },
  ];
  // Device kinds. Pass through: star (light), gate (spinner), target (drops), mover (slides), door (starts its job, takes the key).
  // Take over the flight: bumper (ricochet chain), ramp (rail to the other hand), vortex, portal.
  // rubber: wall pads that only ricochets use.
  const pair = (id, o) => [Object.assign({ id: id + 'L' }, o, { x: -o.x }), Object.assign({ id: id + 'R' }, o)];
  const row = (id, xs, o) => xs.map((x, i) => Object.assign({ id: id + i }, o, { x }));
  function build(id, name, L) {
    const T = { id, name, halfWidth: 5.2, length: 20, hands: [{ x: -3.1 }, { x: 0 }, { x: 3.1 }], reach: 4.8, boss: { d: 17.6, r: 1.15, sway: L.sway }, devices: [
      ...row('s', [-3.9, -2, 0, 2, 3.9], { kind: 'star', tag: 'star', r: 0.65, pts: 50 }).map((o, i) => Object.assign(o, { d: L.star[i] })),
      ...pair('spin', { kind: 'gate', tag: 'spinner', x: L.spin[0], d: L.spin[1], w: 1.5, pts: 100 }),
      { id: 'shuttle', kind: 'mover', tag: 'shuttle', x: 0, d: L.shuttle, w: 1.5, range: 3.3, period: 5.6, pts: 400 },
      ...L.banks.flatMap((b, k) => row('t' + k, b.x, { kind: 'target', tag: 'target', bank: 'b' + k, d: b.d, w: 0.85, pts: 300 })),
      ...L.doors.map((q, n) => ({ id: 'door' + n, kind: 'door', tag: 'door', n, x: q[0], d: q[1], r: 0.6, pts: 0 })),
      ...pair('ramp', { kind: 'ramp', tag: 'ramp', x: L.ramp[0], d: L.ramp[1], w: 1.2, pts: 750 }),
      ...pair('portal', { kind: 'portal', tag: 'portal', x: L.portal[0], d: L.portal[1], r: 0.5, pts: 500 }),
      { id: 'vortex', kind: 'vortex', tag: 'vortex', x: 0, d: L.vortex, r: 0.65, pts: 600 },
      ...L.bumpers.flatMap((b, i) => b[0] ? pair('b' + i, { kind: 'bumper', tag: 'bumper', x: b[0], d: b[1], r: 0.5, pts: 100 }) : [{ id: 'b' + i, kind: 'bumper', tag: 'bumper', x: 0, d: b[1], r: 0.5, pts: 100 }]),
      ...[[5, 9.5], [5, 13], [5, 16.5], [3.4, 19.6], [1.2, 19.7]].flatMap((b, i) => pair('w' + i, { kind: 'rubber', tag: 'rubber', x: b[0], d: b[1], r: 0.35, pts: 50 })),
    ] };
    const D = k => T.devices.find(o => o.id === k), rx = L.ramp[0], rd = L.ramp[1];
    Object.assign(D('rampL'), { via: [[-rx, rd + 7], [2.6, 21.5], [4.8, 12.5]], hand: 1 }); Object.assign(D('rampR'), { via: [[rx, rd + 7], [-2.6, 21.5], [-4.8, 12.5]], hand: 0 });
    D('portalL').to = 'portalR'; D('portalR').to = 'portalL'; return T;
  }
  const TABLES = [
    build('workshop', 'Workshop', { sway: 1.6, star: [5, 4.7, 4.5, 4.7, 5], spin: [1.6, 6.6], shuttle: 7.9, banks: [{ x: [-4.2, -3.3], d: 9.2 }, { x: [-0.9, 0, 0.9], d: 9.2 }, { x: [3.3, 4.2], d: 9.2 }], doors: [[-2.6, 11], [0, 11.6], [2.6, 11]], ramp: [4.3, 12], portal: [2.9, 14.6], vortex: 14.2, bumpers: [[1.5, 13], [2.9, 16.8], [1.4, 16]] }),
    build('crossroads', 'Crossroads', { sway: 2.4, star: [4.4, 5.2, 6, 5.2, 4.4], spin: [3.2, 7.2], shuttle: 10.4, banks: [{ x: [-1.9, -1], d: 8.2 }, { x: [1, 1.9], d: 8.2 }, { x: [-0.45, 0.45], d: 12.6 }], doors: [[-4, 10], [0, 7.4], [4, 10]], ramp: [2.4, 12.2], portal: [4.2, 14], vortex: 13.9, bumpers: [[1.2, 16.2], [2.7, 15.2], [3.8, 17.4]] }),
    build('gauntlet', 'Gauntlet', { sway: 2.8, star: [6, 4.8, 6, 4.8, 6], spin: [0.9, 7.4], shuttle: 12.2, banks: [{ x: [-3.4, -2.5], d: 8 }, { x: [2.5, 3.4], d: 8 }, { x: [-0.45, 0.45], d: 9.6 }], doors: [[-1.9, 10.6], [0, 13.6], [1.9, 10.6]], ramp: [3.4, 13.4], portal: [2, 12.6], vortex: 15.2, bumpers: [[3.3, 10.4], [4.3, 15.4], [2.6, 17.6]] }),
  ];
  // Emptier floors for the modes that bring their own trouble. Same parts, fewer of them.
  function room(id, name, devices) { const T = build(id, name, { sway: 2, star: [5, 4.7, 4.5, 4.7, 5], spin: [1.6, 6.6], shuttle: 8, banks: [], doors: [], ramp: [4.3, 12], portal: [2.9, 14], vortex: 14, bumpers: [] }); T.devices = T.devices.filter(D => D.kind === 'rubber' || devices.keep.includes(D.kind)).concat(devices.add); return T; }
  const bump = (id, x, d) => ({ id, kind: 'bumper', tag: 'bumper', x, d, r: 0.5, pts: 100 });
  const jars = [[-4.1, 8], [-3.2, 8], [3.2, 8], [4.1, 8], [-1.9, 11.4], [-1, 11.4], [1, 11.4], [1.9, 11.4], [-0.45, 16], [0.45, 16]].map((q, i) => ({ id: 'jar' + i, kind: 'target', tag: 'target', bank: 'j' + (i >> 1), x: q[0], d: q[1], w: 0.85, pts: 300 }));
  const ROOMS = {
    climb: room('shaft', 'The Shaft', { keep: ['star', 'gate'], add: [] }),
    swarm: room('nest', 'The Nest', { keep: ['portal', 'star'], add: [bump('n0', 0, 11), bump('n1', -2.4, 16.5), bump('n2', 2.4, 16.5)] }),
    vault: room('vault', 'The Vault', { keep: ['mover', 'vortex'], add: jars.concat([bump('v0', -3, 14), bump('v1', 3, 14)]) }),
    core: room('crown', 'The Crown', { keep: ['star', 'gate', 'ramp', 'portal'], add: [bump('c0', -1.5, 12.5), bump('c1', 1.5, 12.5)].concat(jars.slice(0, 4)) }),
  };
  // One machine, bottom to top. Number = which door layout. Beat the core and the next machine starts, harder.
  const MACHINES = [
    ['doors', 'climb', 'doors', 'swarm', 'vault', 'core'],
    ['doors', 'swarm', 'climb', 'doors', 'vault', 'climb', 'core'],
    ['climb', 'doors', 'vault', 'swarm', 'doors', 'climb', 'swarm', 'core'],
  ];
  const api = { TUNING, JOBS, PERKS, TABLES, ROOMS, MACHINES };
  if (typeof module !== 'undefined') module.exports = api; else root.CB = Object.assign(root.CB || {}, api);
})(this);
