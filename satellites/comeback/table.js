// Every number and layout. No logic. Metres; x right, y up, d away from the player. Time is counted in BEATS.
(function (root) {
  const TUNING = {
    step: 1 / 120, beat: 0.40,        // one catch slot per beat; even beats = left hand, odd beats = right hand
    base: 3, max: 6, spares: 3, rescues: 3, rescueEvery: 30,       // never fewer than `base` in play while spares last
    perfect: 0.07, early: 0.20, late: 0.17, // catch window in seconds around the arrival
    open: 0.32,                       // press this early and the hand waits, cupped
    buffer: 0.30,                     // a flick finished before the catch still counts, thrown on contact
    minAir: 0.80, minBounce: 0.72,    // shortest time a throw / a deflection gives you
    reach: [3.4, 12.2],               // how far a throw goes, softest flick to hardest
    launch: [9, 21],                  // how fast it leaves the hand, metres a second, softest to hardest
    maxAngle: 1.2, bend: 0.9,         // widest flick angle; how much a curved swipe bends the flight
    homeSpeed: 11.5,
    outAngle: 0.30,                   // flick wider than this to the outside and it returns to the same hand
    assist: 0.05,                     // aim help: the most it may turn a flick, in radians (0.05 is about 3 degrees)
    rang: 0.36,
    hops: [2, 4], hopSpeed: 12,       // a bumper hit ricochets this many times between bumpers and rubbers before heading home
    crossDist: 0.95,                  // two boomerangs passing this close on their way to opposite hands score a cross
    saveTime: 12,          // drops are free this long after the start
    // rescues: a missed catch pops back up once if you have a rescue left; you earn one every rescueEvery catches
    speed0: 0.85, speedUp: 0.03, speedEvery: 10, speedMax: 2.1, loopSpeed: 0.12, loopGoals: 0.5, // each finale beaten starts the next lap faster and longer
    chainMax: 5, // game rate climbs every 10 catches in a row
  };
  // Juggling patterns, spotted from the beats each throw stayed up. 0 = empty hand.
  const TRICKS = [
    { name: 'Cascade', seq: [3], reps: 9, pts: 1500 }, { name: 'High flash', seq: [5, 5, 5, 0, 0], reps: 2, pts: 6000 },
    { name: 'Hop', seq: [4, 5, 0], reps: 3, pts: 4000 }, { name: 'Fountain', seq: [4], reps: 8, pts: 4000 },
    { name: 'Half shower', seq: [5, 3], reps: 4, pts: 5000 }, { name: 'Five three four', seq: [5, 3, 4], reps: 3, pts: 9000 },
    { name: 'Five up', seq: [5], reps: 10, pts: 15000 }, { name: 'Six four', seq: [6, 4], reps: 4, pts: 20000 },
  ];
  // Device kinds. Pass through: star (rollover light), gate (spinner), target (drops), mover (slides side to side).
  // Take over the flight: bumper (starts a ricochet chain), ramp (rides a rail across to the other hand),
  // vortex (spins it round, flings it out), portal (in here, out at `to`), lock (when lit, swallows until full).
  // rubber: wall pads that only ricochets use.
  const pair = (id, o) => [Object.assign({ id: id + 'L' }, o, { x: -o.x }), Object.assign({ id: id + 'R' }, o)];
  const TESTBED = {
    id: 'testbed', name: 'Grey box', halfWidth: 4.2, length: 13, hands: [{ x: -2.3 }, { x: 2.3 }], reach: 3.8,
    devices: [
      // Low: the crossing zone. Every short throw lights something here.
      ...[-3, -1.5, 0, 1.5, 3].map((x, i) => ({ id: 's' + i, kind: 'star', tag: 'star', x, d: 3.6 + 0.35 * Math.abs(i - 2), r: 0.6, pts: 50 })),
      ...pair('spin', { kind: 'gate', tag: 'spinner', x: 1.45, d: 5.0, w: 1.3, pts: 100 }),
      { id: 'shuttle', kind: 'mover', tag: 'shuttle', x: 0, d: 6.0, w: 1.3, range: 2.6, period: 5.2, pts: 400 },
      ...[-0.8, 0, 0.8].map((x, i) => ({ id: 'c' + i, kind: 'target', tag: 'target', bank: 'C', x, d: 7.0, w: 0.75, pts: 300 })),
      ...[-3.4, -2.6].map((x, i) => ({ id: 'l' + i, kind: 'target', tag: 'target', bank: 'L', x, d: 6.9, w: 0.75, pts: 300 })),
      ...[2.6, 3.4].map((x, i) => ({ id: 'r' + i, kind: 'target', tag: 'target', bank: 'R', x, d: 6.9, w: 0.75, pts: 300 })),
      { id: 'lock', kind: 'lock', tag: 'lock', x: 0, d: 8.2, r: 0.45, need: 2, pts: 1000 },
      // High: the pinball zone.
      ...pair('ramp', { kind: 'ramp', tag: 'ramp', x: 3.35, d: 8.3, w: 1.0, beats: 5, pts: 750 }),
      ...pair('portal', { kind: 'portal', tag: 'portal', x: 2.35, d: 9.6, r: 0.42, pts: 500 }),
      { id: 'vortex', kind: 'vortex', tag: 'vortex', x: 0, d: 9.9, r: 0.6, pts: 600 },
      { id: 'b0', kind: 'bumper', tag: 'bumper', x: 0, d: 11.9, r: 0.45, pts: 100 },
      ...pair('b1', { kind: 'bumper', tag: 'bumper', x: 1.3, d: 8.9, r: 0.42, pts: 100 }),
      ...pair('b2', { kind: 'bumper', tag: 'bumper', x: 2.3, d: 11.5, r: 0.4, pts: 100 }),
      ...pair('w1', { kind: 'rubber', tag: 'rubber', x: 4.0, d: 9.6, r: 0.3, pts: 50 }),
      ...pair('w2', { kind: 'rubber', tag: 'rubber', x: 4.0, d: 11.6, r: 0.3, pts: 50 }),
      ...pair('w3', { kind: 'rubber', tag: 'rubber', x: 1.1, d: 12.8, r: 0.3, pts: 50 }),
    ],
    // One mission runs at a time. Goals count device tags, or 'cross', 'row', 'bank', 'release', 'catch', 'perfect', 'trick'.
    missions: [
      { id: 'warm', name: 'Find the rhythm', goals: { catch: 12 }, pts: 2000, add: 1 },
      { id: 'cross', name: 'Cross them in the air', goals: { cross: 12 }, pts: 4000 },
      { id: 'bump', name: 'Rattle the bumpers', goals: { bumper: 25 }, pts: 6000, add: 1 },
      { id: 'ramps', name: 'Ride the rails', goals: { ramp: 4 }, pts: 8000 },
      { id: 'warp', name: 'Bend space', goals: { vortex: 3, portal: 3 }, pts: 10000 },
      { id: 'lock', name: 'Fill the lock', goals: { bank: 2, release: 1 }, pts: 15000 },
    ],
    finale: { id: 'finale', name: 'Finale: everything counts', goals: { bumper: 25, ramp: 3, vortex: 2, portal: 2, release: 1 }, pts: 100000, add: 2 },
  };
  const D = id => TESTBED.devices.find(o => o.id === id);
  // Rails cross over the top of the table: left ramp feeds the right hand, right ramp feeds the left.
  Object.assign(D('rampL'), { via: [[-3.3, 12.6], [2.6, 13.4], [3.8, 8.6]], hand: 1 }); Object.assign(D('rampR'), { via: [[3.3, 12.6], [-2.6, 13.4], [-3.8, 8.6]], hand: 0 });
  D('portalL').to = 'portalR'; D('portalR').to = 'portalL';
  const api = { TUNING, TRICKS, TABLES: { testbed: TESTBED } };
  if (typeof module !== 'undefined') module.exports = api; else root.CB = Object.assign(root.CB || {}, api);
})(this);
