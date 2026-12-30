// Every number and layout. No logic. Metres; x right, y up, d away from the player. Time is counted in BEATS.
(function (root) {
  const TUNING = {
    step: 1 / 120, beat: 0.40,        // one catch slot per beat; even beats = left hand, odd beats = right hand
    base: 3, max: 5, spares: 3, rescues: 3, rescueEvery: 20,       // never fewer than `base` in play while spares last
    perfect: 0.07, early: 0.20, late: 0.17, // catch window in seconds around the arrival
    open: 0.32,                       // press this early and the hand waits, cupped
    buffer: 0.30,                     // a flick finished before the catch still counts, thrown on contact
    minAir: 0.80, minBounce: 0.72,    // shortest time a throw / a deflection gives you
    near: [4.6, 7.2], far: [8.2, 11.9], farAt: 0.5, // flick power: below farAt = near throw (3 or 4 beats), above = far (5 or 6)
    outAngle: 0.30,                   // radians outside straight up before a flick returns to the same hand
    assist: 0.85,                     // aim assist reach, metres
    rang: 0.36, bounces: 2,
    saveTime: 12,          // drops are free this long after the start
    // rescues: a missed catch pops back up once if you have a rescue left; you earn one every rescueEvery catches
    speed0: 0.75, speedUp: 0.03, speedEvery: 10, speedMax: 2.1, loopSpeed: 0.12, loopGoals: 0.5, // each finale beaten starts the next lap faster and longer
    chainMax: 5, // game rate climbs every 10 catches in a row
  };
  // Juggling patterns, spotted from the beats each throw stayed up. 0 = empty hand.
  const TRICKS = [
    { name: 'Cascade', seq: [3], reps: 9, pts: 1500 }, { name: 'High flash', seq: [5, 5, 5, 0, 0], reps: 2, pts: 6000 },
    { name: 'Hop', seq: [4, 5, 0], reps: 3, pts: 4000 }, { name: 'Fountain', seq: [4], reps: 8, pts: 4000 },
    { name: 'Half shower', seq: [5, 3], reps: 4, pts: 5000 }, { name: 'Five three four', seq: [5, 3, 4], reps: 3, pts: 9000 },
    { name: 'Five up', seq: [5], reps: 10, pts: 15000 }, { name: 'Six four', seq: [6, 4], reps: 4, pts: 20000 },
  ];
  // Device kinds: bumper (deflects), target (one hit, bank resets when all are down), gate (fly through),
  // ramp (enter going away from you, rides the rail), lock (when lit, swallows one; full = releases all).
  const TESTBED = {
    id: 'testbed', name: 'Grey box', halfWidth: 4.2, length: 13, hands: [{ x: -2 }, { x: 2 }], reach: 3.75,
    devices: [
      { id: 'orbitL', kind: 'gate', tag: 'orbit', x: -3.35, d: 7.0, w: 1.5, pts: 300 },
      { id: 'orbitR', kind: 'gate', tag: 'orbit', x: 3.35, d: 7.0, w: 1.5, pts: 300 },
      { id: 'rampL', kind: 'ramp', tag: 'ramp', x: -1.75, d: 8.2, w: 1.3, via: [[-1.6, 11.5], [-3.9, 13], [-3.7, 8]], hand: 0, beats: 4, pts: 750 },
      { id: 'rampR', kind: 'ramp', tag: 'ramp', x: 1.75, d: 8.2, w: 1.3, via: [[1.6, 11.5], [3.9, 13], [3.7, 8]], hand: 1, beats: 4, pts: 750 },
      { id: 'b1', kind: 'bumper', tag: 'bumper', x: 0, d: 8.9, r: 0.42, pts: 100 },
      { id: 'b2', kind: 'bumper', tag: 'bumper', x: -0.75, d: 10.3, r: 0.42, pts: 100 },
      { id: 'b3', kind: 'bumper', tag: 'bumper', x: 0.75, d: 10.3, r: 0.42, pts: 100 },
      { id: 'lock', kind: 'lock', tag: 'lock', x: 0, d: 7.1, r: 0.55, need: 2, pts: 1000 },
      { id: 't1', kind: 'target', tag: 'target', bank: 'A', x: -1.3, d: 5.4, w: 0.95, pts: 400 },
      { id: 't2', kind: 'target', tag: 'target', bank: 'A', x: 0, d: 5.4, w: 0.95, pts: 400 },
      { id: 't3', kind: 'target', tag: 'target', bank: 'A', x: 1.3, d: 5.4, w: 0.95, pts: 400 },
    ],
    // One mission runs at a time. Goals count device tags, or 'bank', 'release', 'catch', 'perfect', 'trick'.
    missions: [
      { id: 'warm', name: 'Find the rhythm', goals: { catch: 20 }, pts: 2000 },
      { id: 'bank', name: 'Clear the targets', goals: { bank: 2 }, pts: 5000, add: 1 },
      { id: 'ramps', name: 'Ride the ramps', goals: { ramp: 8 }, pts: 8000 },
      { id: 'orbits', name: 'Run the orbits', goals: { orbit: 12 }, pts: 8000, add: 1 },
      { id: 'lock', name: 'Fill the lock', goals: { release: 2 }, pts: 15000 },
    ],
    finale: { id: 'finale', name: 'Finale: everything counts', goals: { ramp: 8, orbit: 8, bank: 3, release: 2 }, pts: 100000, add: 2 },
  };
  const api = { TUNING, TRICKS, TABLES: { testbed: TESTBED } };
  if (typeof module !== 'undefined') module.exports = api; else root.CB = Object.assign(root.CB || {}, api);
})(this);
