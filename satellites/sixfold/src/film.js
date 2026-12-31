/* SIXFOLD — film.js  (the duel told in ink)
 *
 * Jointed ink fighters on one rig, a short film after both picks are shown.
 * Pure drawing: it reads the round's outcome and never works one out, sends
 * nothing, and ends or is skipped on each phone alone.
 *
 *   Film.Scene(assets)      one duel's two fighters, clip and loose things (no DOM)
 *     .setFighter(side, id) .stance(side, n|null) .hold(side, name)
 *     .play(pPick, aPick, outcome, {short}) -> {len, impact}
 *     .step(ms) .draw(ctx, layout, opts) .finish()
 *   Film.build(...)         the clip for a round, as data (tools walk all 36)
 *   Film.fit(W,H,px,ax,gy,k) the layout: where the hall picture and both fighters sit
 *
 * The browser half (canvas, clock, loading) is at the foot; Node tools use Scene alone.
 */
(function (root) {
  "use strict";
  const D = Math.PI / 180, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const EASE = {
    lin: (t) => t, out: (t) => 1 - Math.pow(1 - t, 3), in: (t) => t * t * t,
    io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    snap: (t) => 1 - Math.pow(1 - t, 5), back: (t) => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    fall: (t) => t * t,
  };

  /* ---------------- poses. Units: a blade fighter stands 100 tall; x forward, y up is negative.
     Blade body: at (step forward), hip, lean, head, feet fF fB, hand (the grip), blade (deg, -90 is up). */
  const B0 = { at: 0, hip: [0, -45], lean: 5, head: -2, fF: [10, 0], fB: [-11, 0], fFr: 0, fBr: 0, hand: [17, -51], blade: -30, tail: 0, bs: 1, ink: 0, fl: 0 };
  const BLADE = {
    idle: B0,
    r0: { hip: [0, -46.5], lean: -1, head: -4, hand: [5, -86], blade: -104, fF: [9, 0], fB: [-9, 0] },           // Heaven: the blade stands over the hat
    r1: { hip: [1, -44], lean: 9, head: -6, hand: [15, -63], blade: -48, fF: [13, 0], fB: [-12, 0] },             // Tiger: point high toward them
    r2: { hip: [2, -42], lean: 12, head: 2, hand: [15, -37], blade: 24, fF: [14, 0], fB: [-13, 0] },              // River: point low, ready to draw across
    r3: { hip: [0, -37], lean: 8, head: 6, hand: [12, -34], blade: 72, fF: [15, 0], fB: [-15, 0] },               // Earth: sunk, point to the boards
    r4: { hip: [-4, -47], lean: -6, head: -2, hand: [2, -58], blade: -8, fF: [6, -9], fB: [-8, 0], fFr: 18 },     // Crane: one foot lifted, blade level and far back
    r5: { hip: [-3, -44], lean: -8, head: 8, hand: [-9, -66], blade: -152, fF: [8, 0], fB: [-12, 0] },            // Shadow: blade hidden behind the shoulder
    guard: { at: 15, hip: [2, -44], lean: 12, head: -3, hand: [19, -58], blade: -62, fF: [14, 0], fB: [-12, 0] },
    wind: { hip: [-3, -45], lean: -6, head: -3, hand: [3, -60], blade: -80, fF: [9, 0], fB: [-12, 0] },
    thrust: { at: 20, hip: [7, -40], lean: 24, head: 4, hand: [30, -46], blade: -6, fF: [20, 0], fB: [-14, 0] },
    // Heaven's falling cut
    h_rise: { hip: [-2, -49.5], lean: -9, head: -9, hand: [1, -93], blade: -124, fF: [9, 0], fB: [-9, 0], fBr: 12 },
    h_peak: { at: 2, hip: [0, -50], lean: -4, head: -6, hand: [4, -95], blade: -98, fF: [12, 0], fB: [-9, 0], fBr: 16 },
    h_cut: { at: 50, hip: [8, -41], lean: 22, head: 8, hand: [26, -60], blade: 26, fF: [21, 0], fB: [-14, 0], fBr: 20 },
    h_held: { at: 53, hip: [10, -35], lean: 34, head: 15, hand: [29, -29], blade: 27, fF: [22, 0], fB: [-15, 0], fBr: 26 },
    // Tiger: a rising cut, from the boards to the sky
    ti_wind: { hip: [-3, -39], lean: 16, head: 6, hand: [6, -44], blade: 42, fF: [14, 0], fB: [-13, 0] },
    ti_peak: { at: 3, hip: [-1, -37.5], lean: 19, head: 8, hand: [10, -42], blade: 40, fF: [15, 0], fB: [-13, 0] },
    ti_cut: { at: 54, hip: [7, -46], lean: 4, head: -8, hand: [25, -64], blade: -34, fF: [20, 0], fB: [-13, 0], fBr: 18 },
    ti_held: { at: 56, hip: [8, -47.5], lean: -1, head: -12, hand: [23, -77], blade: -68, fF: [20, 0], fB: [-12, 0], fBr: 22 },
    // River: a long low draw; the blade turns edge on to us as it sweeps from behind to far in front
    rv_wind: { hip: [-4, -38], lean: 18, head: 4, hand: [0, -40], blade: 6, bs: -1, fF: [13, 0], fB: [-14, 0] },
    rv_peak: { at: 8, hip: [0, -36], lean: 24, head: 6, hand: [6, -38], blade: 4, bs: -0.92, fF: [16, 0], fB: [-14, 0] },
    rv_cut: { at: 41, hip: [9, -33], lean: 30, head: 6, hand: [30, -36], blade: 2, bs: 1, fF: [22, 0], fB: [-16, 0], fBr: 30 },
    rv_held: { at: 47, hip: [10, -32], lean: 32, head: 8, hand: [31, -35], blade: -4, bs: 1, fF: [22, 0], fB: [-17, 0], fBr: 34 },
    // Earth: planted, one heavy thrust; the boards take the weight
    ea_wind: { hip: [-3, -36], lean: 6, head: 4, hand: [-4, -50], blade: 20, fF: [15, 0], fB: [-15, 0] },
    ea_peak: { hip: [-5, -34], lean: 3, head: 4, hand: [-9, -48], blade: 18, fF: [13, -5], fB: [-15, 0], fFr: 14 },
    ea_cut: { at: 43, hip: [6, -32], lean: 22, head: 8, hand: [30, -40], blade: 16, fF: [25, 0], fB: [-15, 0] },
    ea_held: { at: 44, hip: [7, -31], lean: 24, head: 10, hand: [31, -38], blade: 18, fF: [25, 0], fB: [-15, 0] },
    // Crane: a step back, then one thin high thrust
    cr_wind: { at: -12, hip: [-4, -48], lean: -8, head: -4, hand: [0, -66], blade: -4, fF: [6, -12], fB: [-8, 0], fFr: 20 },
    cr_peak: { at: -14, hip: [-5, -49], lean: -10, head: -4, hand: [-4, -68], blade: -6, fF: [5, -15], fB: [-8, 0], fFr: 24 },
    cr_cut: { at: 39, hip: [8, -44], lean: 16, head: 2, hand: [32, -70], blade: -6, fF: [22, 0], fB: [-14, 0], fBr: 20 },
    cr_held: { at: 40, hip: [9, -44], lean: 17, head: 2, hand: [33, -70], blade: -8, fF: [22, 0], fB: [-14, 0], fBr: 22 },
    // Shadow: sinks into ink, and cuts from behind them
    sh_wind: { hip: [-3, -34], lean: 14, head: 16, hand: [-9, -50], blade: -160, ink: 0.55 },
    sh_peak: { hip: [-3, -26], lean: 20, head: 20, hand: [-6, -40], blade: -170, ink: 1 },
    sh_in: { at: 1000, fl: 1, ink: 1, hip: [2, -28], lean: 22, head: 18, hand: [4, -44], blade: -60 },
    sh_cut: { at: 1000, fl: 1, ink: 0.12, hip: [4, -44], lean: 12, head: 4, hand: [12, -62], blade: 20, fF: [18, 0], fB: [-12, 0] },
    sh_held: { at: 1000, fl: 1, ink: 0, hip: [6, -38], lean: 24, head: 12, hand: [14, -36], blade: 36, fF: [20, 0], fB: [-14, 0], fBr: 24 },
    sh_out: { at: 1000, fl: 1, ink: 1, hip: [6, -30], lean: 26, head: 12, hand: [14, -30], blade: 40, fF: [20, 0], fB: [-14, 0] },
    sh_home: { at: 0, ink: 1, hip: [0, -34], lean: 10 },
    sh_miss: { at: 26, ink: 0.1, hip: [6, -40], lean: 20, head: 4, hand: [28, -50], blade: -10, fF: [19, 0], fB: [-13, 0] },   // rises where they are not
    // the lock on a clash, and its answers
    lock: { at: 448, hip: [4, -38], lean: 19, head: 2, hand: [28, -66], blade: -50, fF: [19, 0], fB: [-18, 0], fBr: 22 },
    dr_push: { at: 468, hip: [8, -40], lean: 28, head: 6, hand: [30, -56], blade: -30, fF: [22, 0], fB: [-15, 0], fBr: 26 },
    sl_turn: { at: 442, hip: [-2, -45], lean: 0, head: -4, hand: [10, -50], blade: 30, fF: [8, 0], fB: [-12, 0] },
    tr_catch: { at: 450, hip: [-3, -42], lean: -8, head: -6, hand: [12, -78], blade: -100, fF: [10, 0], fB: [-13, 0] },
    tr_throw: { at: 452, hip: [2, -40], lean: 22, head: 8, hand: [-6, -40], blade: 150, fF: [14, 0], fB: [-12, 0] },
    thrown: { at: 456, hip: [0, -78], lean: -100, head: -20, hand: [10, -92], blade: -140, fF: [-14, -96], fB: [-22, -84], fFr: -60, fBr: -80 },
    shoved: { at: 408, hip: [-8, -43], lean: -22, head: -14, hand: [8, -62], blade: -96, fF: [6, -4], fB: [-16, 0], fFr: -14 },
    // taking it
    cut: { at: -9, hip: [-7, -44], lean: -24, head: -22, hand: [6, -40], blade: 60, fF: [8, 0], fB: [-15, 0] },
    cutb: { at: 14, hip: [6, -43], lean: 26, head: 20, hand: [24, -44], blade: 40, fF: [18, 0], fB: [-10, 0], fBr: 20 },   // struck from behind
    kneeb: { at: 10, hip: [-4, -27], lean: 20, head: 26, hand: [15, -12], blade: 78, fF: [12, 0], fB: [-17, -1], fBr: 60 },
    back: { at: 22, hip: [-2, -50], lean: -6, head: -4, hand: [14, -56], blade: -40, fF: [7, -7], fB: [-10, -5], fFr: 14, fBr: 10 },   // the hop home
    knee: { at: -13, hip: [-4, -27], lean: 20, head: 26, hand: [15, -12], blade: 78, fF: [12, 0], fB: [-17, -1], fBr: 60 },
    sag: { at: -12, hip: [-7, -35], lean: -8, head: -20, hand: [9, -28], blade: 72, fF: [10, 0], fB: [-16, 0], fBr: 34 },   // the knees give while the head is still thrown back
    graze: { at: -7, hip: [-6, -45], lean: -14, head: -10, hand: [8, -58], blade: -70, fF: [7, 0], fB: [-13, 0] },
    past: { at: 30, hip: [8, -41], lean: 20, head: 6, hand: [28, -40], blade: 14, fF: [20, 0], fB: [-12, 0] },
    win: { hip: [0, -47], lean: -2, head: -8, hand: [16, -40], blade: 62, fF: [8, 0], fB: [-8, 0] },
    ko: { at: -6, hip: [-3, -26], lean: 30, head: 34, hand: [16, -10], blade: 84, fF: [12, 0], fB: [-16, -1], fBr: 60 },
  };
  /* Beast body: chest (the pivot), tilt (+ lifts the rump, - rears), head, jaw, tail, four paws. */
  const Q0 = { at: 0, chest: [0, -33], tilt: 0, head: -6, jaw: 2, tail: 0, pF: [8, 0], pF2: [14, 0], pH: [-27, 0], pH2: [-20, 0], pr: 0, ink: 0, fl: 0 };
  const BEAST = {
    idle: Q0,
    r0: { chest: [1, -40], tilt: -22, head: -26, jaw: 8, tail: 12, pF: [10, 0], pF2: [15, 0] },                   // Heaven: sits tall, muzzle to the moon
    r1: { chest: [-3, -27], tilt: 15, head: -16, jaw: 12, tail: 22, pF: [10, 0], pF2: [17, 0], pH: [-25, 0] },    // Tiger: coiled to spring up
    r2: { chest: [5, -31], tilt: 3, head: 10, jaw: 4, tail: -14, pF: [15, 0], pF2: [22, 0], pH: [-22, 0] },       // River: low and long
    r3: { chest: [0, -33], tilt: 9, head: 24, jaw: 0, tail: -6, pF: [9, 0], pF2: [16, 0], pH: [-28, 0], pH2: [-19, 0] }, // Earth: head down like a temple guard
    r4: { chest: [-7, -37], tilt: -12, head: -4, jaw: 4, tail: 16, pF: [12, -13], pF2: [10, 0], pr: 30 },         // Crane: weight back, a paw lifted
    r5: { chest: [-6, -34], tilt: -3, head: 26, jaw: 0, tail: -24, pF: [6, 0], pF2: [12, 0] },                    // Shadow: muzzle tucked under the mane
    guard: { at: 13, chest: [3, -32], tilt: 6, head: -10, jaw: 14, tail: 14 },
    wind: { chest: [-6, -30], tilt: 12, head: -8, jaw: 6, tail: 10 },
    thrust: { at: 26, chest: [8, -36], tilt: -8, head: -4, jaw: 22, tail: 20, pF: [26, -22], pF2: [20, 0], pr: -30 },
    // Tiger's rising spring
    t_coil: { chest: [-7, -23], tilt: 21, head: -22, jaw: 16, tail: 30, pF: [9, 0], pF2: [16, 0], pH: [-24, 0], pH2: [-17, 0] },
    t_leap: { at: 79, chest: [2, -74], tilt: -40, head: -6, jaw: 26, tail: 34, pF: [33, -92], pF2: [27, -70], pH: [-27, -34], pH2: [-17, -30], pr: -70 },
    t_land: { at: 77, chest: [4, -30], tilt: 8, head: -2, jaw: 14, tail: 10 },
    // Heaven: rears to the moon and brings both paws down
    bh_wind: { chest: [-4, -40], tilt: -30, head: -20, jaw: 14, tail: 20, pF: [10, -36], pF2: [16, -30], pr: -40 },
    bh_peak: { at: 4, chest: [-2, -48], tilt: -48, head: -10, jaw: 24, tail: 26, pF: [14, -64], pF2: [20, -56], pr: -60, pH: [-24, 0], pH2: [-17, 0] },
    bh_cut: { at: 82, chest: [6, -47], tilt: -18, head: 8, jaw: 32, tail: 30, pF: [30, -54], pF2: [26, -40], pr: 30, pH: [-25, 0], pH2: [-17, 0] },
    bh_held: { at: 78, chest: [8, -25], tilt: 14, head: 18, jaw: 20, tail: 8, pF: [28, 0], pF2: [22, 0] },
    // River: low and long, a sweep along the boards
    br_wind: { chest: [-6, -24], tilt: 6, head: 8, jaw: 6, tail: -20, pF: [6, 0], pF2: [13, 0] },
    br_peak: { at: 6, chest: [-2, -22], tilt: 4, head: 6, jaw: 10, tail: -24, pF: [8, -4], pF2: [15, 0], pr: -10 },
    br_cut: { at: 72, chest: [10, -24], tilt: 0, head: 2, jaw: 28, tail: -30, pF: [40, -15], pF2: [22, 0], pr: -10, pH: [-30, 0], pH2: [-20, 0] },
    br_held: { at: 72, chest: [10, -26], tilt: 2, head: 0, jaw: 14, tail: -10, pF: [26, 0], pF2: [18, 0] },
    // Earth: lifts one heavy paw and stamps the boards
    be_wind: { chest: [-2, -37], tilt: -14, head: 10, jaw: 4, pF: [10, -22], pF2: [15, 0], pr: -20 },
    be_peak: { chest: [-2, -39], tilt: -18, head: 8, jaw: 8, pF: [12, -30], pF2: [15, 0], pr: -30 },
    be_cut: { at: 82, chest: [6, -27], tilt: 12, head: 22, jaw: 26, pF: [30, 0], pF2: [18, 0] },
    be_held: { at: 79, chest: [7, -26], tilt: 13, head: 24, jaw: 18, pF: [30, 0], pF2: [18, 0] },
    // Crane: hops back, then one long high reach
    bc_wind: { at: -12, chest: [-6, -37], tilt: -16, head: -8, jaw: 4, tail: 16, pF: [10, -18], pF2: [8, 0], pr: 30 },
    bc_peak: { at: -14, chest: [-7, -39], tilt: -20, head: -8, jaw: 8, tail: 20, pF: [8, -24], pF2: [8, 0], pr: 30 },
    bc_cut: { at: 72, chest: [8, -44], tilt: -22, head: -12, jaw: 26, tail: 24, pF: [40, -62], pF2: [20, 0], pr: -40 },
    bc_held: { at: 70, chest: [9, -43], tilt: -20, head: -10, jaw: 18, tail: 20, pF: [41, -60], pF2: [20, 0], pr: -40 },
    // Shadow: sinks into ink, and pounces from behind them
    bs_wind: { chest: [-4, -24], tilt: 2, head: 26, jaw: 0, tail: -30, ink: 0.55 },
    bs_peak: { chest: [-4, -18], tilt: 0, head: 30, jaw: 0, tail: -34, ink: 1 },
    sh_in: { at: 994, fl: 1, ink: 1, chest: [2, -20], tilt: 2, head: 24 },
    bs_cut: { at: 994, fl: 1, ink: 0.12, chest: [4, -50], tilt: -30, head: -6, jaw: 30, tail: 26, pF: [28, -56], pF2: [24, -40], pr: -50, pH: [-24, -10], pH2: [-16, -6] },
    bs_held: { at: 994, fl: 1, ink: 0, chest: [6, -29], tilt: 8, head: 10, jaw: 16, pF: [24, 0], pF2: [18, 0] },
    sh_out: { at: 994, fl: 1, ink: 1, chest: [6, -22], tilt: 8, head: 20 },
    sh_home: { at: 0, ink: 1, chest: [0, -24] },
    sh_miss: { at: 30, ink: 0.1, chest: [6, -37], tilt: -8, head: -4, jaw: 24, tail: 20, pF: [26, -22], pF2: [20, 0], pr: -30 },
    // the lock on a clash, and its answers
    lock: { at: 452, chest: [4, -50], tilt: -42, head: -2, jaw: 30, tail: 26, pF: [40, -88], pF2: [33, -66], pr: -60, pH: [-24, 0], pH2: [-15, 0] },
    dr_push: { at: 478, chest: [8, -36], tilt: -8, head: 4, jaw: 30, tail: 26, pF: [42, -40], pF2: [24, 0], pr: -20 },
    sl_turn: { at: 438, chest: [-4, -30], tilt: 8, head: 10, jaw: 6, tail: -10 },
    tr_catch: { at: 446, chest: [0, -46], tilt: -34, head: -14, jaw: 34, tail: 28, pF: [22, -66], pF2: [18, -50], pr: -60 },
    tr_throw: { at: 450, chest: [4, -28], tilt: 14, head: 22, jaw: 10, tail: 0, pF: [22, 0], pF2: [16, 0] },
    thrown: { at: 452, chest: [0, -70], tilt: -110, head: -30, jaw: 30, tail: -30, pF: [20, -96], pF2: [26, -84], pH: [-30, -80], pH2: [-22, -72], pr: -90 },
    shoved: { at: 410, chest: [-8, -38], tilt: -24, head: -30, jaw: 26, tail: -20, pF: [12, -16], pF2: [16, -6], pr: -40 },
    // taking it: stopped in the air, then down on one knee
    cutg: { at: -10, chest: [-8, -39], tilt: -26, head: -34, jaw: 32, tail: -20, pF: [12, -20], pF2: [16, -8], pr: -40 },   // thrown back on its haunches
    cutb: { at: 12, chest: [6, -30], tilt: 14, head: 22, jaw: 30, tail: 30, pF: [20, -6], pF2: [26, 0], pr: 20 },
    kneeb: { at: 12, chest: [-2, -22], tilt: -9, head: 34, jaw: 2, tail: -30, pF: [2, 0], pF2: [15, 0], pH: [-27, 0], pH2: [-19, 0], pr: 0 },
    back: { at: 40, chest: [-2, -46], tilt: -8, head: -10, jaw: 6, tail: 20, pF: [8, -12], pF2: [14, -9], pH: [-27, -9], pH2: [-20, -7], pr: 10 },
    cut: { at: -3, chest: [-4, -54], tilt: -46, head: -38, jaw: 32, tail: -24, pF: [22, -84], pF2: [30, -70], pH: [-36, -40], pH2: [-28, -30], pr: -80 },
    knee: { at: -14, chest: [-2, -22], tilt: -9, head: 34, jaw: 2, tail: -30, pF: [2, 0], pF2: [15, 0], pH: [-27, 0], pH2: [-19, 0], pr: 0 },
    sag: { at: -11, chest: [-5, -29], tilt: 13, head: -22, jaw: 22, tail: 12, pF: [5, 0], pF2: [17, -3], pH: [-30, 0], pH2: [-21, 0], pr: 12 },   // the forelegs fold first, the rump and the head come down after
    graze: { at: -6, chest: [-6, -36], tilt: -14, head: -30, jaw: 16, tail: -10, pF: [8, -8], pr: 20 },
    past: { at: 32, chest: [6, -32], tilt: 2, head: 4, jaw: 10, tail: 8 },
    win: { chest: [1, -41], tilt: -24, head: -34, jaw: 30, tail: 30 },
    ko: { at: 0, chest: [-2, -17], tilt: -4, head: 30, jaw: 0, tail: -40, pF: [14, 0], pF2: [20, 0], pH: [-30, 0], pH2: [-22, 0] },
  };
  /* The painted puppet stands on the blade body's poses; where its longer arms and its own cloth ask for it, a pose is its own. */
  const PUPPET = Object.assign({}, BLADE, {
    r0: { hip: [0, -46.5], lean: -2, head: -3, hand: [4, -103], blade: -128, fF: [10, 0], fB: [-10, 0] },          // Heaven: the blade held over the head, point to the sky behind
    h_rise: { hip: [-3, -49.5], lean: -11, head: -10, hand: [-3, -106], blade: -164, fF: [9, 0], fB: [-10, 0], fBr: 10 },   // up on the toes, the point dips behind the back
    h_coil: { at: -7, hip: [-4, -36.5], lean: 12, head: 5, hand: [7, -90], blade: -140, fF: [11, 0], fB: [-11, 0] },                      // sinks first: the knees load
    h_step: { at: 21, hip: [6, -45], lean: 10, head: 0, hand: [25, -95], blade: -62, fF: [27, -8], fFr: -16, fB: [-17, 0], fBr: 34 },   // the front foot is in the air: the lunge
    h_rec: { at: 30, hip: [2, -45], lean: 3, head: -5, hand: [20, -57], blade: -26, fF: [14, 0], fB: [-12, 0], fBr: 8 },             // rises out of the cut, the point comes up between them
    h_peak: { at: 2, hip: [0, -50.5], lean: -5, head: -6, hand: [5, -109], blade: -112, fF: [12, -3], fB: [-9, 0], fBr: 16, fFr: -10 },
    h_cut: { at: 42, hip: [8, -41], lean: 22, head: 8, hand: [37, -57], blade: 22, fF: [22, 0], fB: [-15, 0], fBr: 22 },
    h_held: { at: 46, hip: [10, -34], lean: 34, head: 14, hand: [30, -27], blade: 27, fF: [23, 0], fB: [-17, 0], fBr: 30 },
    lock: { at: 444, hip: [3, -35.5], lean: 21, head: 1, hand: [33, -66], blade: -53, fF: [21, 0], fB: [-21, 0], fBr: 26 },
  });
  /* ---------------- schools: each kind of fighter has moves of its own, on the body it wears.
     nimble (cat, rabbit, fox, tanuki, kappa, the one legged umbrella): pounces and vaults, low to the boards
     heavy (helm, mask, skull): slow, wide, the boards shake; wing (beak, crane, phoenix, moth): leaves the ground
     serpent (the long dragons): rears and strikes; skitter (the many legged): flat and fast */
  Object.assign(BLADE, {
    nb_coil: { hip: [-5, -30], lean: 26, head: -10, hand: [2, -34], blade: -150, fF: [12, 0], fB: [-12, 0] },
    nb_load: { at: -3, hip: [-7, -27], lean: 30, head: -12, hand: [-4, -32], blade: -160, fF: [11, 0], fB: [-13, 0] },
    nb_air: { at: 34, hip: [6, -64], lean: 38, head: -4, hand: [14, -84], blade: -120, fF: [0, -34], fB: [-18, -30], fFr: 40, fBr: 60 },
    nb_cut: { at: 60, hip: [8, -40], lean: 30, head: 8, hand: [28, -44], blade: 30, fF: [20, 0], fB: [-10, -8], fBr: 40 },
    nb_held: { at: 62, hip: [9, -30], lean: 36, head: 12, hand: [30, -24], blade: 32, fF: [21, 0], fB: [-14, 0], fBr: 28 },
    nb_rec: { at: 40, hip: [0, -52], lean: 4, head: -4, hand: [14, -56], blade: -40, fF: [8, -14], fB: [-10, -10], fFr: 16, fBr: 24 },
    nv_rise: { hip: [-2, -36], lean: 10, head: -12, hand: [0, -70], blade: -110, fF: [10, 0], fB: [-10, 0] },
    nv_peak: { at: 14, hip: [0, -74], lean: -8, head: -8, hand: [4, -116], blade: -100, fF: [6, -30], fB: [-10, -26], fFr: 30, fBr: 50 },
    nv_cut: { at: 52, hip: [8, -42], lean: 26, head: 10, hand: [26, -52], blade: 30, fF: [20, 0], fB: [-12, -6], fBr: 30 },
    nv_held: { at: 54, hip: [10, -31], lean: 36, head: 14, hand: [29, -26], blade: 30, fF: [22, 0], fB: [-15, 0], fBr: 26 },
    nd_back: { at: -16, hip: [-4, -50], lean: -4, head: -6, hand: [4, -50], blade: -10, fF: [4, -12], fB: [-8, -8], fFr: 20 },
    nd_set: { at: -20, hip: [-6, -30], lean: 22, head: -8, hand: [-2, -36], blade: -4, fF: [10, 0], fB: [-12, 0] },
    nd_cut: { at: 46, hip: [10, -30], lean: 40, head: -4, hand: [36, -38], blade: -4, fF: [24, 0], fB: [-18, 0], fBr: 40 },
    nd_held: { at: 48, hip: [11, -29], lean: 42, head: -2, hand: [37, -37], blade: -6, fF: [24, 0], fB: [-19, 0], fBr: 44 },
    hv_rise: { hip: [-3, -44], lean: -12, head: -8, hand: [-6, -88], blade: -150, fF: [12, 0], fB: [-13, 0] },
    hv_peak: { at: 4, hip: [-2, -46], lean: -14, head: -8, hand: [-4, -92], blade: -140, fF: [16, -12], fB: [-13, 0], fFr: -16 },
    hv_cut: { at: 40, hip: [8, -36], lean: 28, head: 10, hand: [27, -48], blade: 38, fF: [24, 0], fB: [-15, 0] },
    hv_held: { at: 42, hip: [9, -31], lean: 36, head: 14, hand: [28, -22], blade: 44, fF: [25, 0], fB: [-16, 0] },
    hm_wind: { hip: [-4, -42], lean: -4, head: 2, hand: [-6, -56], blade: -8, bs: -1, fF: [14, 0], fB: [-15, 0] },
    hm_peak: { at: 2, hip: [-5, -41], lean: -7, head: 2, hand: [-9, -57], blade: -10, bs: -0.95, fF: [15, 0], fB: [-16, 0] },
    hm_cut: { at: 38, hip: [8, -39], lean: 18, head: 4, hand: [30, -54], blade: -4, bs: 1, fF: [24, 0], fB: [-16, 0], fBr: 16 },
    hm_held: { at: 40, hip: [9, -38], lean: 22, head: 6, hand: [27, -50], blade: 34, bs: 1, fF: [24, 0], fB: [-16, 0], fBr: 20 },
    wg_lift: { at: -8, hip: [-3, -64], lean: -10, head: -8, hand: [-4, -78], blade: -30, fF: [6, -20], fB: [-6, -10], fFr: 30, fBr: 20 },
    wg_peak: { at: -10, hip: [-4, -82], lean: -14, head: -4, hand: [-8, -104], blade: -20, fF: [8, -48], fB: [-6, -34], fFr: 40, fBr: 30 },
    wg_cut: { at: 44, hip: [8, -46], lean: 30, head: 6, hand: [34, -58], blade: 14, fF: [16, -8], fB: [-16, -14], fBr: 50 },
    wg_held: { at: 46, hip: [9, -40], lean: 26, head: 6, hand: [33, -52], blade: 12, fF: [22, 0], fB: [-14, 0], fBr: 24 },
    wg_top: { at: 10, hip: [0, -84], lean: -10, head: -6, hand: [2, -126], blade: -96, fF: [4, -40], fB: [-8, -36], fFr: 30, fBr: 40 },
  });
  Object.assign(BEAST, {
    lh_over: { at: 30, chest: [4, -62], tilt: 30, head: 18, jaw: 34, tail: 30, pF: [27, -42], pF2: [20, -36], pH: [-22, -26], pH2: [-14, -20], pr: 40 },
    lh_cut: { at: 50, chest: [10, -35], tilt: 25, head: 12, jaw: 36, tail: 26, pF: [30, -8], pF2: [23, 0], pH: [-24, -12], pH2: [-16, 0], pr: 20 },
    lp_crouch: { at: -5, chest: [-9, -22], tilt: 15, head: -18, jaw: 3, tail: 34, pF: [11, 0], pF2: [18, 0], pH: [-22, 0], pH2: [-15, 0] },
    lp_load: { at: -8, chest: [-12, -19], tilt: 20, head: -25, jaw: 9, tail: 42, pF: [11, 0], pF2: [18, 0], pH: [-21, 0], pH2: [-14, 0] },
    lp_leap: { at: 79, chest: [2, -72], tilt: -38, head: -6, jaw: 36, tail: 16, pF: [33, -90], pF2: [27, -68], pH: [-27, -34], pH2: [-17, -30], pr: -70 },
    lp_land: { at: 77, chest: [6, -25], tilt: 13, head: 6, jaw: 12, tail: -8, pF: [12, 0], pF2: [19, 0], pH: [-25, 0], pH2: [-18, 0] },
    sp_rise: { chest: [-4, -47], tilt: -36, head: 4, jaw: 6, tail: 24, pF: [12, -26], pF2: [15, -18], pr: 30 },
    sp_peak: { at: 2, chest: [-7, -52], tilt: -44, head: 20, jaw: 28, tail: 32, pF: [12, -32], pF2: [16, -24], pr: 44 },
    sp_cut: { at: 48, chest: [10, -30], tilt: 10, head: 14, jaw: 30, tail: -10, pF: [30, -6], pF2: [22, 0], pr: 10 },
    sp_held: { at: 50, chest: [11, -28], tilt: 12, head: 10, jaw: 12, tail: -14, pF: [30, 0], pF2: [22, 0] },
    sw_wind: { chest: [-6, -24], tilt: 8, head: 16, jaw: 2, tail: -30 },
    sw_peak: { at: 4, chest: [-8, -22], tilt: 10, head: 20, jaw: 2, tail: -36 },
    sw_cut: { at: 46, chest: [12, -24], tilt: 4, head: -6, jaw: 28, tail: 30, pF: [30, -10], pF2: [24, 0], pr: -10 },
    sw_held: { at: 48, chest: [13, -24], tilt: 5, head: -2, jaw: 14, tail: 34, pF: [31, 0], pF2: [24, 0] },
    sk_coil: { chest: [-8, -22], tilt: 6, head: -4, jaw: 10, tail: 10 },
    sk_cut: { at: 74, chest: [6, -24], tilt: -4, head: -8, jaw: 28, tail: 6, pF: [30, -20], pF2: [22, 0], pr: -40 },
    sk_held: { at: 76, chest: [6, -24], tilt: 2, head: -2, jaw: 12, tail: 4 },
  });
  const SCHOOL_OF = { Cat: "nimble", Rabbit: "nimble", Fox: "nimble", Tanuki: "nimble", Kappa: "nimble", Brolly: "nimble", Lantern: "nimble", Helm: "heavy", Mask: "heavy", Skull: "heavy", Beak: "wing", Crane: "wing", Phoenix: "wing", Moth: "wing", Dragon: "serpent", Bug: "skitter" };
  // tempo stretches the wind-up of the moves a school shares; carry is how it stands (added to every pose it takes)
  const SCHOOLS = {
    nimble: { body: "blade", tempo: 0.88, carry: { hip: 5, lean: 7, head: -5, hand: 4, feet: 2 }, moves: {
      0: { wind: 200, hold: 160, fall: 120, k: ["nv_rise", "nv_peak", "nv_cut", "nv_held"], rec: "nb_rec", snd: "spring", w: 10 },
      1: { wind: 220, hold: 50, fall: 170, k: ["nb_coil", "nb_load", "nb_cut", "nb_held"], mid: "nb_air", rec: "nb_rec", snd: "spring", w: 9 },
      4: { wind: 230, hold: 80, fall: 80, k: ["nd_back", "nd_set", "nd_cut", "nd_held"], snd: "spring", w: 5 } } },
    heavy: { body: "blade", tempo: 1.1, carry: { hip: 2.5, lean: -3, head: 2, hand: 1, feet: 4 }, moves: {
      0: { wind: 320, hold: 100, fall: 90, k: ["hv_rise", "hv_peak", "hv_cut", "hv_held"], snd: "rise", w: 14, shake: 1 },
      2: { wind: 290, hold: 90, fall: 120, k: ["hm_wind", "hm_peak", "hm_cut", "hm_held"], snd: "rise", w: 12, shake: 1 } } },
    wing: { body: "blade", tempo: 1, carry: { hip: -2, lean: -4, head: -3, hand: -2, feet: -2 }, moves: {
      0: { wind: 200, hold: 190, fall: 110, k: ["nv_rise", "wg_top", "nv_cut", "nv_held"], rec: "nb_rec", snd: "rise", w: 10 },
      4: { wind: 250, hold: 150, fall: 100, k: ["wg_lift", "wg_peak", "wg_cut", "wg_held"], snd: "rise", w: 6 } } },
    serpent: { body: "beast", tempo: 1, carry: { chest: -3, tilt: -6, head: -6 }, moves: {
      0: { wind: 300, hold: 90, fall: 90, k: ["sp_rise", "sp_peak", "sp_cut", "sp_held"], snd: "rise", w: 9 },
      2: { wind: 240, hold: 60, fall: 110, k: ["sw_wind", "sw_peak", "sw_cut", "sw_held"], snd: "spring", w: 8 } } },
    // the lion dog of painted pieces: its pounce is its own (a deep crouch, the leap with the jaw wide, a landing that shakes the stones)
    lion: { body: "beast", tempo: 1, carry: { chest: 0, tilt: 0, head: 0 }, moves: {
      0: { wind: 300, hold: 90, fall: 140, k: ["sp_rise", "sp_peak", "lh_cut", "sp_held"], mid: "lh_over", snd: "rise", w: 10, shake: 1, dust: 1 },      // Heaven: rears to its full height and comes down from above
      1: { wind: 300, hold: 80, fall: 150, k: ["lp_crouch", "lp_load", "lp_leap", "lp_land"], snd: "spring", w: 7, claws: 1, shake: 1, dust: 1 } } },
    skitter: { body: "beast", tempo: 0.84, carry: { chest: 5, tilt: 3, head: 0 }, moves: {
      1: { wind: 200, hold: 40, fall: 90, k: ["sk_coil", "sk_coil", "sk_cut", "sk_held"], snd: "spring", w: 5, claws: 3 } } },
  };
  function carry(F, p, k) {
    const sc = F.school && SCHOOLS[F.school], c = sc && sc.carry; if (!c || !(k > 0) || p.ink > 0.3 || p.fl) return p;
    const o = Object.assign({}, p);
    if (p.hip) { o.hip = [p.hip[0], Math.max(-56, p.hip[1] + c.hip * k)]; o.lean = p.lean + c.lean * k; o.head = p.head + c.head * k; o.hand = [p.hand[0], p.hand[1] + c.hand * k]; o.fF = [p.fF[0] + c.feet * k, p.fF[1]]; o.fB = [p.fB[0] - c.feet * k, p.fB[1]]; }
    else if (p.chest) { o.chest = [p.chest[0], p.chest[1] + c.chest * k]; o.tilt = p.tilt + c.tilt * k; o.head = p.head + c.head * k; }
    return o;
  }
  /* A fighter from the painter's own sheet of six poses: STAND, STRIKE, STRUCK, DOWN, GUARD, FLOURISH.
     The film cuts from pose to pose; between the cuts the held pose is leaned, squashed, slid and lifted.
     spr: which pose. cut: how far into the move toward a key the pose changes (0 at once, 0.9 on arrival).
     reach: 1 puts the strike's leading edge on the other fighter; mid: 1 puts the guard's edge at the middle (the lock). */
  const SPR = ["stand", "strike", "struck", "down", "guard", "flourish"];
  const S0 = { at: 0, y: 0, rot: 0, sx: 1, sy: 1, spr: 0, cut: 0.45, reach: 0, mid: 0, ink: 0, fl: 0, pv: 0, pa: 0 };
  const SHEET = {
    idle: S0,
    r0: { rot: -4, sy: 1.035, sx: 0.98 }, r1: { rot: 5, sy: 0.955, sx: 1.03 }, r2: { at: 2, rot: 6, sy: 0.965 },
    r3: { sy: 0.95, sx: 1.04 }, r4: { at: -5, rot: -3, sy: 1.02 }, r5: { at: -3, rot: -5, ink: 0.2 },
    guard: { spr: 4, at: 10, rot: 2, cut: 0.82 }, back: { reach: 0.32, y: -7, rot: -5, sy: 1.03, cut: 0 }, past: { spr: 1, reach: 0.5, rot: 2, sy: 0.97, cut: 0 },
    win: { spr: 5, cut: 0.3 }, ko: { spr: 3, cut: 0.5 },
    // taking it: reeling, the knees going, down on the boards; a graze is caught on the guard and shoved back
    cut: { spr: 2, at: -6, rot: -6, sx: 0.97, sy: 1.05, cut: 0.9 }, cutg: { spr: 2, at: -6, rot: -6, sx: 0.97, sy: 1.05, cut: 0.9 },
    cutb: { spr: 2, at: 12, rot: 15, sy: 1.03, cut: 0.9 }, sag: { spr: 2, at: -17, rot: -15, sy: 0.96, cut: 0 },
    knee: { spr: 3, at: -22, cut: 0.6 }, kneeb: { spr: 3, at: 16, cut: 0.6 }, graze: { spr: 4, at: -10, rot: -5, sy: 0.97, cut: 0.9 },
    // the lock and its three answers
    lock: { spr: 4, mid: 1, rot: 3, cut: 0.5 }, dr_push: { spr: 1, mid: 1.22, rot: 5, sy: 0.96, cut: 0.5 }, shoved: { spr: 2, mid: 0.45, rot: -10, cut: 0.9 },
    sl_turn: { mid: 0.74, rot: -6, sy: 0.93, sx: 1.05, cut: 0.2 }, rv_cut: { spr: 1, mid: 1.42, sy: 0.9, sx: 1.12, cut: 0 }, rv_held: { spr: 1, mid: 1.5, sy: 0.93, sx: 1.06, cut: 0 },
    tr_catch: { spr: 4, mid: 1, rot: -5, sy: 1.03, cut: 0 }, tr_throw: { spr: 5, mid: 1.04, rot: 9, cut: 0.25 }, thrown: { spr: 2, mid: 0.9, y: -44, rot: -64, cut: 0.2 },
    // every attack loads on the standing pose first
    s_clash: { spr: 1, reach: 0.4, y: -4, rot: -5, sx: 1.04, cut: 0 },
    s_coil: { at: -10, rot: 7, sy: 0.86, sx: 1.08 }, s_rec: { reach: 0.56, rot: -3, sy: 1.02, cut: 0.3 }, rise: { spr: 4, at: -18, rot: 5, sy: 0.9, sx: 1.04, cut: 0.5 },
    // Heaven: it rears, hangs, and comes down on them
    s0_rise: { spr: 5, at: -2, y: -3, rot: -4, sy: 1.07, sx: 0.96, cut: 0.15 }, s0_top: { spr: 5, reach: 0.12, y: -19, rot: -9, sy: 1.04, cut: 0 },
    s0_fall: { spr: 1, reach: 0.62, y: -25, rot: 26, sx: 1.05, cut: 0 }, s0_cut: { spr: 1, reach: 1, y: -2, rot: 15, sx: 1.07, sy: 0.95, cut: 0 }, s0_held: { spr: 1, reach: 1.0, rot: 7, sx: 1.03, sy: 0.94, cut: 0 },
    // Tiger: coiled to the boards, then a spring that rises into them
    s1_load: { at: -5, rot: 8, sy: 0.86, sx: 1.08 }, s1_air: { spr: 1, reach: 0.5, y: -9, rot: -17, sx: 1.12, sy: 0.94, cut: 0 },
    s1_cut: { spr: 1, reach: 1, y: -19, rot: -21, sx: 1.08, cut: 0 }, s1_held: { spr: 1, reach: 1.0, y: -6, rot: -9, cut: 0 },
    // River: low and long, and it runs on past them
    s2_wind: { at: -7, rot: 10, sy: 0.9, sx: 1.06 }, s2_step: { spr: 1, reach: 0.55, rot: 4, sy: 0.9, sx: 1.1, cut: 0 },
    s2_cut: { spr: 1, reach: 1.1, rot: 3, sy: 0.9, sx: 1.1, cut: 0 }, s2_held: { spr: 1, reach: 1.3, rot: 1, sy: 0.95, sx: 1.03, cut: 0 },
    // Earth: it stands up to its whole height and drops its weight on the boards
    s3_wind: { spr: 5, rot: -3, sy: 1.05, cut: 0.2 }, s3_peak: { spr: 5, y: -5, rot: -8, sy: 1.1, sx: 0.95, cut: 0 },
    s3_cut: { spr: 1, reach: 0.94, rot: 11, sy: 0.88, sx: 1.1, cut: 0 }, s3_held: { spr: 1, reach: 0.96, rot: 6, sy: 0.92, sx: 1.05, cut: 0 },
    // Crane: a step away, a held breath, one quick high thrust
    s4_wind: { at: -12, rot: -6, sy: 1.04, sx: 0.97 }, s4_peak: { at: -15, y: -3, rot: -9, sy: 1.05, sx: 0.96 },
    s4_cut: { spr: 1, reach: 1, y: -11, rot: -7, sx: 1.16, sy: 0.9, cut: 0 }, s4_held: { spr: 1, reach: 1, y: -3, rot: -3, sx: 1.04, cut: 0 },
    // Shadow: it sinks into its own shadow and rises behind them
    s5_wind: { rot: 4, sy: 0.84, sx: 1.06, ink: 0.55 }, s5_peak: { sy: 0.5, sx: 1.2, ink: 1 },
    sh_in: { at: 984, fl: 1, ink: 1, sy: 0.5, sx: 1.2 }, sh_cut: { spr: 1, at: 984, fl: 1, ink: 0.12, rot: 5, cut: 0 }, sh_held: { spr: 1, at: 984, fl: 1, rot: 8, sy: 0.93, sx: 1.06, cut: 0 },
    sh_out: { spr: 1, at: 984, fl: 1, ink: 1, sy: 0.6, cut: 0 }, sh_home: { ink: 1, sy: 0.6, cut: 0.5 }, sh_miss: { spr: 1, reach: 0.34, ink: 0.1, rot: -4, cut: 0 },
  };
  const POSES = { blade: BLADE, beast: BEAST, puppet: PUPPET, sheet: SHEET }, BASE = { blade: B0, beast: Q0, puppet: B0, sheet: S0 };
  function full(body, name) { const b = BASE[body], p = POSES[body][name] || b, o = {}; for (const k in b) o[k] = p[k] == null ? b[k] : p[k]; if (o.at >= 900) o.at = Math.max(GAP + 3, GAP + 26 + (o.at - 1000) - (133 - GAP) * 0.7); else if (o.at >= 300) o.at = GAP / 2 + (o.at - 500) + (133 - GAP) * 0.5; else if (body !== "sheet" && o.at > 10) o.at -= (133 - GAP) * clamp((o.at - 10) / 25, 0, 1);   // a step in was drawn for two who stand 133 apart: nearer or farther, it still ends at the same distance from the other
    if (o.at < 0 && GAP < 133) o.at *= clamp(1 - (133 - GAP) / 50, 0.38, 1);      // where the two stand close each has its back near the screen's edge: a step back, a recoil or a fall is shorter there, so nobody leaves the picture
    if (body !== "sheet" && GAP < 133 && (name === "cut" || name === "cutg" || name === "sag" || name === "graze" || name === "knee")) o.at += (133 - GAP) * 0.42;      // a jointed body is thrown back from the hips: where its back is to the screen's edge it takes the blow standing farther in
    if (name === "cutb" || name === "kneeb") o.at += (133 - GAP) * 0.6;      // where the two stand close there is no room behind: the one struck from behind stumbles farther forward and the other rises where it stood
    return o; }
  function mixPose(a, b, t) {
    const o = {};
    for (const k in a) { const x = a[k], y = b[k]; o[k] = Array.isArray(x) ? [lerp(x[0], y[0], t), lerp(x[1], y[1], t)] : lerp(x, y, t); }
    if (a.spr != null) { o.spr = t >= b.cut ? b.spr : a.spr; o.pv = a.spr; o.pa = 0; }
    return o;
  }
  // a track is keys [{t, p:<pose name>, e:<ease into this key>}]
  let GAP = 133;      // poses that say at:1000 stand just behind the other fighter; at:500 is the middle between the two (the lock is set from there)
  function trackAt(body, keys, t) { const p = trackRaw(body, keys, t); return p; }
  // struck from behind: it has driven forward at the place where the other stood, so the one who rises at its back stands clear of it. c.drive is set by the scene, which knows how broad the two are
  function driven(c, s, t, p) {
    const d = c && c.drive; if (!d || d.side !== s || t <= d.t0) return p;
    const w = EASE.io(clamp((t - d.t0) / (d.t1 - d.t0), 0, 1)) * (1 - EASE.io(clamp((t - d.t2) / (d.t3 - d.t2), 0, 1))), need = d.at + 5 * EASE.out(clamp((t - c.impact) / 90, 0, 1));
    if (w <= 0 || p.at >= need) return p;
    const o = Object.assign({}, p); o.at = lerp(p.at, need, w); if (t < d.t1) o.y = (p.y || 0) - 4 * Math.sin(Math.PI * clamp((t - d.t0) / (d.t1 - d.t0), 0, 1)); return o;
  }
  function trackRaw(body, keys, t) {
    const P = (k) => { const o = full(body, k.p); if (k.s != null) { o.at *= k.s; if (o.reach) o.reach *= k.s; if (o.mid) o.mid *= k.s; } return o; };
    if (t <= keys[0].t) return P(keys[0]);
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i].t) {
        const a = keys[i - 1], b = keys[i], u = (t - a.t) / Math.max(1, b.t - a.t), pa = P(a), pb = P(b), o = mixPose(pa, pb, (EASE[b.e] || EASE.io)(u));
        if (pa.spr != null) { o.spr = u >= pb.cut ? pb.spr : pa.spr; if (pa.spr !== pb.spr && u >= pb.cut) { o.pv = pa.spr; o.pa = clamp(1 - (u - pb.cut) * (b.t - a.t) / 50, 0, 1); } }   // the pose before lingers three frames, thinning
        return o;
      }
    }
    return P(keys[keys.length - 1]);
  }

  /* ---------------- the rig: a pose becomes a list of parts to draw */
  function ik(ax, ay, tx, ty, l1, l2, bend) {
    const dx = tx - ax, dy = ty - ay, d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.01), base = Math.atan2(dy, dx);
    const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), a1 = base + bend * A;
    const jx = ax + Math.cos(a1) * l1, jy = ay + Math.sin(a1) * l1;
    return [a1, jx, jy, Math.atan2(ty - jy, tx - jx)];
  }
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  function spring(s, key, target, dt, K, Dm) { // a loose thing lags and overshoots
    if (s[key] == null) { s[key] = target; s[key + "v"] = 0; }
    s[key + "v"] += ((target - s[key]) * K - s[key + "v"] * Dm) * dt; s[key] += s[key + "v"] * dt; return s[key];
  }
  function solveBlade(F, p, dt, time) {
    const R = F.rig, out = [], S = F.loose, br = Math.sin(time * TAU / 3600 + F.phase);
    const hx = p.at + p.hip[0], hy = p.hip[1] - br * 0.5 * F.calm, la = p.lean * D;
    const at = (v) => { const q = rot(v[0], v[1], la); return [hx + q[0], hy + q[1]]; };
    const sh = at(R.shoulder), shB = at([R.shoulder[0] - 3.5, R.shoulder[1] + 0.5]), nk = at(R.neck);
    const gx = p.at + p.hand[0], gy = p.hand[1] - br * 0.7 * F.calm, ba = p.blade * D;
    const a1 = ik(sh[0], sh[1], gx, gy, R.arm[0], R.hand, 1);
    const g2 = [gx - Math.cos(ba) * 6.5, gy - Math.sin(ba) * 6.5], a2 = ik(shB[0], shB[1], g2[0], g2[1], R.arm[0], R.hand, 1);
    const hip1 = [hx + 1.5, hy], hip2 = [hx - 2, hy];
    const fF = [p.at + p.fF[0], p.fF[1]], fB = [p.at + p.fB[0], p.fB[1]];
    const l1 = ik(hip1[0], hip1[1], fF[0] - 1.5, fF[1] - 3.4, R.leg[0], R.leg[1], -1), l2 = ik(hip2[0], hip2[1], fB[0] - 1.5, fB[1] - 3.4, R.leg[0], R.leg[1], -1);
    const down = Math.PI / 2;
    const sl1 = spring(S, "sl1", lerp(a1[3], down, 0.5), dt, 150, 11), sl2 = spring(S, "sl2", lerp(a2[3], down, 0.5), dt, 150, 11);
    const tl = spring(S, "tl", -la * 0.35 + p.tail * D, dt, 90, 8);
    const sy = at(R.saya), ty = at(R.tail);
    out.push(["saya", sy[0], sy[1], la * 0.6 - 0.36], [F.tp || "tail", ty[0], ty[1], tl],
      ["thighB", hip2[0], hip2[1], l2[0]], ["shinB", l2[1], l2[2], l2[3]], ["footB", fB[0] - 1.5, fB[1] - 3.2, p.fBr * D],
      ["thigh", hip1[0], hip1[1], l1[0]], ["shin", l1[1], l1[2], l1[3]], ["foot", fF[0] - 1.5, fF[1] - 3.2, p.fFr * D],
      ["hips", hx, hy, la * 0.55], [F.bd || "torso", hx, hy, la],
      ["upperB", shB[0], shB[1], a2[0]], ["sleeveB", a2[1], a2[2], sl2], ["foreB", a2[1], a2[2], a2[3]],
      ["@ribbon", 0, 0, 0], [F.hd || "head", nk[0], nk[1], la + p.head * D], [F.sw || "sword", gx, gy, ba, p.bs],
      ["upper", sh[0], sh[1], a1[0]], ["sleeve", a1[1], a1[2], sl1], ["fore", a1[1], a1[2], a1[3]]);
    const hb = rot(R.band[0], R.band[1], la + p.head * D);
    F.anchor = [nk[0] + hb[0], nk[1] + hb[1]]; F.core = [hx, hy - 8, la]; F.grip = [gx, gy];
    F.tip = [gx + Math.cos(ba) * 61 * p.bs, gy + Math.sin(ba) * 61 * p.bs]; F.low = Math.max(fF[1], fB[1]);
    if (p.fl >= 0.5) F.tip[0] = 2 * p.at - F.tip[0];
    return out;
  }
  function solveBeast(F, p, dt, time) {
    const R = F.rig, out = [], S = F.loose, br = Math.sin(time * TAU / 3300 + F.phase);
    const cx = p.at + p.chest[0], cy = p.chest[1] - br * 0.6 * F.calm, ta = p.tilt * D;
    const at = (v) => { const q = rot(v[0], v[1], ta); return [cx + q[0], cy + q[1]]; };
    const s1 = at(R.fore), s2 = at(R.foreB), h1 = at(R.hind), h2 = at(R.hindB), nk = at(R.neck), tb = at(R.tail);
    const leg = (s, paw, L, bend) => ik(s[0], s[1], p.at + paw[0] - 2, paw[1] - 3.6, L[0], L[1], bend);
    const f1 = leg(s1, p.pF, R.fl, 1), f2 = leg(s2, p.pF2, R.fl, 1), g1 = leg(h1, p.pH, R.hl, -1), g2 = leg(h2, p.pH2, R.hl, -1);
    const ha = ta * 0.55 + p.head * D, jw = at(R.neck), jo = rot(R.jaw[0], R.jaw[1], ha);
    const tl = spring(S, "tl", ta * 0.5 - p.tail * D, dt, 80, 7);
    const air = (paw) => (paw[1] < -2 ? p.pr * D : 0);
    out.push([F.tp || "tail", tb[0], tb[1], tl],
      ["hUpB", h2[0], h2[1], g2[0]], ["hLoB", g2[1], g2[2], g2[3]], ["pawB", p.at + p.pH2[0] - 2, p.pH2[1] - 3.4, air(p.pH2) * 0.4],
      ["fUpB", s2[0], s2[1], f2[0]], ["fLoB", f2[1], f2[2], f2[3]], ["pawB", p.at + p.pF2[0] - 2, p.pF2[1] - 3.4, air(p.pF2)],
      [F.bd || "body", cx, cy, ta],
      ["hUp", h1[0], h1[1], g1[0]], ["hLo", g1[1], g1[2], g1[3]], ["paw", p.at + p.pH[0] - 2, p.pH[1] - 3.4, air(p.pH) * 0.4],
      [F.jw || "jaw", jw[0] + jo[0], jw[1] + jo[1], ha + p.jaw * D], [F.hd || "head", nk[0], nk[1], ha],
      ["fUp", s1[0], s1[1], f1[0]], ["fLo", f1[1], f1[2], f1[3]], ["paw", p.at + p.pF[0] - 2, p.pF[1] - 3.4, air(p.pF)]);
    F.anchor = null; F.core = [cx - 8, cy - 2, ta]; F.grip = null;
    F.tip = [p.at + p.pF[0] + 10, p.pF[1] - 4]; F.low = Math.max(p.pF[1], p.pF2[1], p.pH[1], p.pH2[1]);
    if (p.fl >= 0.5) F.tip[0] = 2 * p.at - F.tip[0];
    return out;
  }
  /* A puppet of painted pieces (the Crimson Ronin): the blade body's poses on the painter's own proportions.
     The far arm and far leg are the same pieces sunk into shade; three loose strips follow the body late. */
  function solvePuppet(F, p, dt, time) {
    const R = F.rig, out = [], br = Math.sin(time * TAU / 3600 + F.phase);
    const hx = p.at + p.hip[0], hy = p.hip[1] - br * 0.5 * F.calm, la = p.lean * D;
    const wr = rot(0, -R.waist, la * 0.5), wx = hx + wr[0], wy = hy + wr[1];
    const at = (v) => { const q = rot(v[0], v[1], la); return [wx + q[0], wy + q[1]]; };
    const sh = at(R.shoulder), shB = at([R.shoulder[0] + 6, R.shoulder[1] - 0.4]), nk = at(R.neck), ha = la * 0.8 + p.head * D;
    const gx = p.at + p.hand[0], gy = p.hand[1] - br * 0.7 * F.calm, ba = p.blade * D;
    const a1 = ik(sh[0], sh[1], gx, gy, R.arm[0], R.arm[1], 1);
    const g2 = [gx - Math.cos(ba) * 6.5 * p.bs, gy - Math.sin(ba) * 6.5], a2 = ik(shB[0], shB[1], g2[0], g2[1], R.arm[0], R.arm[1], 1);
    const hip1 = [hx + 1.5, hy], hip2 = [hx - 2.5, hy];
    const aF = [p.at + p.fF[0] - 2, p.fF[1] - R.ankle], aB = [p.at + p.fB[0] - 2, p.fB[1] - R.ankle];
    const l1 = ik(hip1[0], hip1[1], aF[0], aF[1], R.leg[0], R.leg[1], -1), l2 = ik(hip2[0], hip2[1], aB[0], aB[1], R.leg[0], R.leg[1], -1);
    const up = (a) => (Math.cos(a) < 0 ? -1 : 1);     // a fist never hangs upside down
    out.push(["upper", shB[0], shB[1], a2[0]], ["fore", a2[1], a2[2], a2[3]], ["hand", g2[0], g2[1], a2[3], 1, up(a2[3])],
      ["thigh", hip2[0], hip2[1], l2[0]], ["shin", l2[1], l2[2], l2[3]], ["foot", aB[0], aB[1], p.fBr * D],
      ["@shade", 0, 0, 0], ["@cloth", 0, 0, 0],
      ["thigh", hip1[0], hip1[1], l1[0]], ["shin", l1[1], l1[2], l1[3]], ["foot", aF[0], aF[1], p.fFr * D],
      ["hips", hx, hy, la * 0.5], ["@sash", 0, 0, 0], ["torso", wx, wy, la],
      ["@tails", 0, 0, 0], ["head", nk[0], nk[1], ha], ["sword", gx, gy, ba, p.bs],
      ["upper", sh[0], sh[1], a1[0]], ["fore", a1[1], a1[2], a1[3]], ["hand", gx, gy, a1[3], 1, up(a1[3])]);
    const kn = rot(R.knot[0], R.knot[1], ha);
    F.anch = { tails: [nk[0] + kn[0], nk[1] + kn[1]], sash: at(R.sashAt), cloth: at(R.clothAt) };
    const hc = rot(0, -6, ha); F.skull = { x: nk[0] + hc[0], y: nk[1] + hc[1], r: 10.4, a: ha };      // the headband's ends go round this, never through it
    F.anchor = null; F.core = [hx, hy - 8, la]; F.grip = [gx, gy];
    F.tip = [gx + Math.cos(ba) * R.reach * p.bs, gy + Math.sin(ba) * R.reach * p.bs]; F.low = Math.max(p.fF[1], p.fB[1]);
    if (p.fl >= 0.5) F.tip[0] = 2 * p.at - F.tip[0];
    return out;
  }
  /* The lion dog of painted pieces: the four legged body's poses on the painter's own proportions. A neck carries the maned head,
     the tail is three pieces that each follow the one before a beat late, a bell swings under the collar, ribbons stream from a knot.
     Every joint is found by NAME in the rig (fore, hind, neck, tail, bell, knot): another four legged fighter takes the same motions. */
  function solveLion(F, p, dt, time) {
    const R = F.rig, out = [], S = F.loose, br = Math.sin(time * TAU / 3300 + F.phase);
    const cx = p.at + p.chest[0], cy = p.chest[1] - br * 0.7 * F.calm, ta = p.tilt * D;
    const vx = S.lx == null || !(dt > 0) ? 0 : clamp((cx - S.lx) / dt, -700, 700), vy = S.ly == null || !(dt > 0) ? 0 : clamp((cy - S.ly) / dt, -700, 700); S.lx = cx; S.ly = cy;
    const at = (v) => { const q = rot(v[0], v[1], ta); return [cx + q[0], cy + q[1]]; };
    const s1 = at(R.fore), s2 = at(R.foreB), h1 = at(R.hind), h2 = at(R.hindB), nb = at(R.neck), tb = at(R.tail), ank = R.ankle;
    const leg = (s, paw, L, bend) => ik(s[0], s[1], p.at + paw[0] - 2, paw[1] - ank, L[0], L[1], bend);
    const f1 = leg(s1, p.pF, R.fl, 1), f2 = leg(s2, p.pF2, R.fl, 1), g1 = leg(h1, p.pH, R.hl, -1), g2 = leg(h2, p.pH2, R.hl, -1);
    const na = ta * 0.7 + R.ndir * D + p.head * D * 0.4, nk = [nb[0] + Math.cos(na) * R.nlen, nb[1] + Math.sin(na) * R.nlen];
    const ha = spring(S, "hd", ta * 0.45 + p.head * D, dt, 260, 19), jo = rot(R.jaw[0], R.jaw[1], ha);      // the heavy maned head arrives a breath after the neck
    const drag = -vx * 0.0011 + vy * 0.0006;
    const t1 = spring(S, "t1", ta * 0.6 + (-128 - p.tail * 0.5) * D + drag * 0.6, dt, 150, 13), t2 = spring(S, "t2", t1 + (52 - p.tail * 0.35) * D + drag, dt, 95, 9);
    const t3 = spring(S, "t3", t2 + (20 - p.tail * 0.5) * D + drag * 1.5 + Math.sin(time / 520 + F.phase) * 0.05 * F.calm, dt, 60, 6.5);
    const j2 = [tb[0] + Math.cos(t1) * R.tl[0], tb[1] + Math.sin(t1) * R.tl[0]], j3 = [j2[0] + Math.cos(t2) * R.tl[1], j2[1] + Math.sin(t2) * R.tl[1]];
    const ax = [Math.cos(na), Math.sin(na)], pr = [-ax[1], ax[0]], on = (v) => [nb[0] + ax[0] * v[0] + pr[0] * v[1], nb[1] + ax[1] * v[0] + pr[1] * v[1]];
    const bl = on(R.bell), ba = spring(S, "bl", 90 * D + clamp(vx * 0.0045, -1.2, 1.2), dt, 70, 2.6);      // the bell swings on after the body has stopped
    const air = (paw) => (paw[1] < -2 ? p.pr * D : 0);
    const end = (q, L) => [q[1] + Math.cos(q[3]) * L[1], q[2] + Math.sin(q[3]) * L[1]];      // a paw sits on the end of its own leg: a reach farther than the leg never pulls it off
    const e1 = end(f1, R.fl), e2 = end(f2, R.fl), e3 = end(g1, R.hl), e4 = end(g2, R.hl);
    out.push(["hUpB", h2[0], h2[1], g2[0]], ["hLoB", g2[1], g2[2], g2[3]], ["pawHB", e4[0], e4[1], air(p.pH2) * 0.4],
      ["fUpB", s2[0], s2[1], f2[0]], ["fLoB", f2[1], f2[2], f2[3]], ["pawB", e2[0], e2[1], air(p.pF2)],
      ["@shade", 0, 0, 0],
      ["tail3", j3[0], j3[1], t3], ["tail2", j2[0], j2[1], t2], ["tail1", tb[0], tb[1], t1],
      ["body", cx, cy, ta],
      ["hUp", h1[0], h1[1], g1[0]], ["hLo", g1[1], g1[2], g1[3]], ["pawH", e3[0], e3[1], air(p.pH) * 0.4],
      ["@ribbons", 0, 0, 0], ["chest", nb[0], nb[1], na], ["bell", bl[0], bl[1], ba],
      ["jaw", nk[0] + jo[0], nk[1] + jo[1], ha + p.jaw * D * 0.9], ["head", nk[0], nk[1], ha],
      ["fUp", s1[0], s1[1], f1[0]], ["fLo", f1[1], f1[2], f1[3]], ["paw", e1[0], e1[1], air(p.pF)]);
    F.anch = { ribbons: on(R.knot) };
    F.anchor = null; F.core = [cx - 8, cy - 2, ta]; F.grip = null;
    F.tip = [e1[0] + 11, e1[1] + ank - 4]; F.low = Math.max(p.pF[1], p.pF2[1], p.pH[1], p.pH2[1]);
    if (p.fl >= 0.5) F.tip[0] = 2 * p.at - F.tip[0];
    return out;
  }
  // a sheet fighter: where the one held pose stands, how it is leaned and squashed, and the points the film needs of it
  function place(F, p) {
    if (F.body !== "sheet" || !(p.reach || p.mid)) return p;
    const o = Object.assign({}, p);
    o.at = p.at + p.reach * Math.max(20, GAP - F.front - 3) + p.mid * Math.max(10, GAP / 2 - F.gfront + 4) + 0;
    return o;
  }
  function solveSheet(F, p, dt, time) {
    const m = F.meta, u = 1 / m.px, br = Math.sin(time * TAU / 3400 + F.phase) * F.calm, S = F.loose;
    const q = m.poses[SPR[p.spr]] || m.poses.stand, a = (p.rot + br * 0.35) * D, sx = p.sx * (1 - br * 0.006), sy = p.sy * (1 + br * 0.013);
    const vx = S.lx == null || !(dt > 0) ? 0 : (p.at - S.lx) / dt, vy = S.ly == null || !(dt > 0) ? 0 : (p.y - S.ly) / dt; S.lx = p.at; S.ly = p.y;
    F.spr = { q, a, sx, sy, x: p.at, y: p.y, pv: p.pa > 0.02 ? (m.poses[SPR[p.pv]] || null) : null, pa: p.pa, vx: clamp(vx, -900, 900), vy: clamp(vy, -900, 900) };
    const c = rot(q[9] * u * sx, q[10] * u * sy, a), t = rot(q[7] * u * sx * 0.93, q[10] * u * sy * 0.92, a);
    F.anchor = null; F.grip = null; F.core = [p.at + c[0], p.y + c[1], a * 0.5]; F.tip = [p.at + t[0], p.y + t[1]]; F.low = p.y;
    if (p.spr === 4) { const g = rot(q[7] * u * sx * 0.9, -q[6] * u * sy * 0.6, a); F.tip = [p.at + g[0], p.y + g[1]]; }   // braced: the crossed arms take the blade
    if (p.fl >= 0.5) F.tip[0] = 2 * p.at - F.tip[0];
    return SHEETLIST;
  }
  const SHEETLIST = [["#sheet"]];
  const SOLVE = { blade: solveBlade, beast: solveBeast, puppet: solvePuppet, sheet: solveSheet };
  const solver = (F) => (F.rig && F.rig.lion ? solveLion : SOLVE[F.body]);
  // the loose strips: nodes, rest angle (90 hangs straight down, 180 streams straight back), pull toward it (units/s2),
  // drag of the air (1/s), idle sway (deg), the most one joint may bend (deg), the angles a link may take, and how far
  // the painted width turns with the curve
  const CHAIN = {
    tails: { n: 6, rest: 153, pull: 900, drag: 8, sway: 9, bend: 23, lo: 96, hi: 218, turn: 1 },
    sash: { n: 5, rest: 122, pull: 900, drag: 8, sway: 4, bend: 26, lo: 48, hi: 236, turn: 0.7 },
    cloth: { n: 5, rest: 108, pull: 1000, drag: 9, sway: 3, bend: 17, lo: 56, hi: 214, turn: 0.45 },
    ribbons: { n: 5, rest: 142, pull: 700, drag: 7, sway: 7, bend: 26, lo: 80, hi: 226, turn: 1 },
    band: { n: 6, rest: 159, pull: 700, drag: 8, sway: 8, bend: 28, lo: 96, hi: 218, turn: 1 },
  };
  /* Cloth. A strip is a row of points a fixed distance apart, pinned at its root. It always moves in steps of the same
     small size however often the screen is drawn, so it takes one shape at 60 frames a second and at 20. It keeps its own
     speed, the air holds it back, no link is ever longer or shorter than it was cut, no joint folds, and where the wearer
     has a head (a circle) it goes round it. c.q is the strip at its last whole step, c.p is what is drawn. */
  const HS = 1 / 240, near = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  function strand(c, C, seg, A, dt, rest, wear) {
    const n = C.n, lo = C.lo * D, hi = C.hi * D, mid = (lo + hi) / 2, half = (hi - lo) / 2, bend = C.bend * D;
    const lay = () => { const q = [A.slice()]; for (let i = 1; i < n; i++) { const a = rest(i, 0); q.push([q[i - 1][0] + Math.cos(a) * seg, Math.min(-0.6, q[i - 1][1] + Math.sin(a) * seg)]); } return q; };
    if (!c.q || !(dt > 0)) { c.q = lay(); c.o = c.q.map((v) => v.slice()); c.p = c.q; c.a = A.slice(); c.acc = 0; return c; }      // a still picture: at rest where the body stands
    const jx = A[0] - c.a[0], jy = A[1] - c.a[1];
    if (Math.hypot(jx, jy) > 24) { for (let i = 0; i < n; i++) { c.q[i][0] += jx; c.q[i][1] += jy; c.o[i][0] += jx; c.o[i][1] += jy; } c.a = A.slice(); }   // it rose somewhere else: carried, not dragged
    const from = c.a, was = c.acc, N = Math.floor((was + dt) / HS + 1e-6), keep = Math.exp(-C.drag * HS); c.acc = Math.max(0, was + dt - N * HS);
    for (let st = 1; st <= N; st++) {
      const f = clamp((st * HS - was) / dt, 0, 1), Q = c.q, O = c.o; Q[0][0] = lerp(from[0], A[0], f); Q[0][1] = lerp(from[1], A[1], f);
      let pa = wear ? Math.PI + wear.a : null;
      for (let i = 1; i < n; i++) {
        const P = Q[i], o = O[i], B = Q[i - 1], r = rest(i, (1 - f) * dt), vx = (P[0] - o[0]) * keep + Math.cos(r) * C.pull * HS * HS, vy = (P[1] - o[1]) * keep + Math.sin(r) * C.pull * HS * HS;
        o[0] = P[0]; o[1] = P[1]; let x = P[0] + vx, y = P[1] + vy;
        if (wear) { const hx = x - wear.x, hy = y - wear.y, hd = Math.hypot(hx, hy) || 1; if (hd < wear.r) { x = wear.x + hx / hd * wear.r; y = wear.y + hy / hd * wear.r; } }
        let a = Math.atan2(y - B[1], x - B[0]);
        if (pa != null) a = pa + clamp(near(a, pa), i === 1 ? -72 * D : -bend, i === 1 ? 72 * D : bend);
        a = mid + clamp(near(a, mid), -half, half); pa = a;
        P[0] = B[0] + Math.cos(a) * seg; P[1] = B[1] + Math.sin(a) * seg;
        if (P[1] > -0.6) { P[1] = -0.6; const dy = clamp(P[1] - B[1], -seg, seg); P[0] = B[0] + (P[0] < B[0] ? -1 : 1) * Math.sqrt(seg * seg - dy * dy); pa = Math.atan2(dy, P[0] - B[0]); }      // it lies on the boards, never through them
      }
    }
    c.a = A.slice(); const ox = A[0] - c.q[0][0], oy = A[1] - c.q[0][1];
    c.p = c.q.map((v) => [v[0] + ox, Math.min(-0.4, v[1] + oy)]); return c;
  }

  /* ---------------- the clip for one round, as data */
  const KIND = { clean: "cut", glance: "graze", whiff: "miss", clash: "tie" };
  // every stance's own attack, per body, as keys before and at the contact (t counted back from it)
  const ATTACK = {
    blade: {
      0: { wind: 300, hold: 80, fall: 90, k: ["h_rise", "h_peak", "h_cut", "h_held"], snd: "rise", w: 10 },
      1: { wind: 240, hold: 50, fall: 110, k: ["ti_wind", "ti_peak", "ti_cut", "ti_held"], snd: "spring", w: 9 },
      2: { wind: 230, hold: 60, fall: 130, k: ["rv_wind", "rv_peak", "rv_cut", "rv_held"], snd: "rise", w: 8 },
      3: { wind: 300, hold: 90, fall: 80, k: ["ea_wind", "ea_peak", "ea_cut", "ea_held"], snd: "spring", w: 14, shake: 1 },
      4: { wind: 240, hold: 90, fall: 80, k: ["cr_wind", "cr_peak", "cr_cut", "cr_held"], snd: "rise", w: 5 },
      5: { wind: 260, hold: 70, fall: 120, k: ["sh_wind", "sh_peak", "sh_cut", "sh_held"], snd: "rise", w: 9, ret: ["sh_out", "sh_home"], behind: 1 },
    },
    beast: {
      0: { wind: 300, hold: 70, fall: 100, k: ["bh_wind", "bh_peak", "bh_cut", "bh_held"], snd: "rise", w: 11 },
      1: { wind: 250, hold: 40, fall: 150, k: ["t_coil", "t_coil", "t_leap", "t_land"], snd: "spring", w: 5, claws: 3 },
      2: { wind: 230, hold: 60, fall: 130, k: ["br_wind", "br_peak", "br_cut", "br_held"], snd: "spring", w: 8 },
      3: { wind: 300, hold: 90, fall: 80, k: ["be_wind", "be_peak", "be_cut", "be_held"], snd: "spring", w: 14, shake: 1 },
      4: { wind: 240, hold: 90, fall: 80, k: ["bc_wind", "bc_peak", "bc_cut", "bc_held"], snd: "rise", w: 5 },
      5: { wind: 260, hold: 70, fall: 120, k: ["bs_wind", "bs_peak", "bs_cut", "bs_held"], snd: "rise", w: 9, ret: ["sh_out", "sh_home"], behind: 1 },
    },
  };
  // the painted swordsman's other cuts get what Heaven has: the body loads, the front foot leaves the boards, he rises out of it
  Object.assign(PUPPET, {
    ti_coil: { hip: [-4, -34], lean: 22, head: 10, hand: [2, -36], blade: 60, fF: [13, 0], fB: [-13, 0] },
    ti_step: { at: 34, hip: [5, -40], lean: 14, head: 0, hand: [20, -48], blade: 10, fF: [22, -7], fB: [-12, 0], fFr: -14, fBr: 22 },
    ti_rec: { at: 44, hip: [5, -47], lean: 2, head: -4, hand: [18, -60], blade: -50, fF: [17, 0], fB: [-11, 0], fBr: 10 },
    rv_coil: { hip: [-6, -40], lean: 12, head: 2, hand: [-4, -42], blade: 8, bs: -1, fF: [12, 0], fB: [-14, 0] },
    rv_step: { at: 26, hip: [5, -34], lean: 28, head: 6, hand: [18, -37], blade: 3, bs: 0.1, fF: [21, -6], fB: [-15, 0], fFr: -12, fBr: 28 },
    rv_rec: { at: 36, hip: [6, -42], lean: 12, head: 2, hand: [22, -46], blade: -20, fF: [18, 0], fB: [-12, 0], fBr: 12 },
    // Earth: the blade is dragged back low behind the heel, then torn up out of the boards through the foe and held high
    ea_coil: { at: -2, hip: [-3, -40], lean: 10, head: 4, hand: [2, -40], blade: 118, bs: 0.5, fF: [14, 0], fB: [-15, 0] },
    ea_wind: { at: -5, hip: [-6, -34], lean: 18, head: -4, hand: [-13, -42], blade: 160, fF: [14, 0], fB: [-20, 0], fBr: 10 },
    ea_peak: { at: -7, hip: [-8, -30], lean: 23, head: -9, hand: [-18, -41], blade: 170, fF: [15, 0], fB: [-22, 0], fBr: 14 },
    ea_step: { at: 27, hip: [4, -33], lean: 17, head: -2, hand: [13, -30], blade: 54, bs: 0.72, fF: [27, -7], fFr: -16, fB: [-17, 0], fBr: 26 },
    ea_cut: { at: 40, hip: [8, -40], lean: 9, head: -2, hand: [35, -50], blade: -10, fF: [23, 0], fB: [-17, 0], fBr: 26 },
    ea_held: { at: 44, hip: [10, -47], lean: -5, head: -12, hand: [27, -96], blade: -62, fF: [22, 0], fB: [-15, 0], fBr: 32 },
    ea_rec: { at: 34, hip: [3, -45], lean: 2, head: -4, hand: [20, -62], blade: -36, fF: [16, 0], fB: [-12, 0], fBr: 8 },
    // Crane: sinks, rises on one leg with the point let down over the brow, then one long thrust out of it
    cr_coil: { at: -5, hip: [-4, -40], lean: 8, head: 2, hand: [4, -66], blade: -64, fF: [9, 0], fB: [-10, 0] },
    cr_wind: { at: -10, hip: [-6, -49], lean: -8, head: -2, hand: [-3, -103], blade: -24, fF: [9, -20], fFr: 26, fB: [-7, 0], fBr: 6 },
    cr_peak: { at: -13, hip: [-7, -50.5], lean: -12, head: 2, hand: [-9, -107], blade: 12, fF: [8, -27], fFr: 34, fB: [-7, 0], fBr: 12 },
    cr_step: { at: 12, hip: [6, -42], lean: 14, head: 0, hand: [22, -82], blade: 9, fF: [31, -9], fFr: -16, fB: [-17, 0], fBr: 32 },
    cr_cut: { at: 21, hip: [12, -33], lean: 28, head: -10, hand: [55, -60], blade: 2, fF: [36, 0], fB: [-22, 0], fBr: 36 },
    cr_held: { at: 24, hip: [14, -31], lean: 31, head: -10, hand: [57, -56], blade: 3, fF: [37, 0], fB: [-22, 0], fBr: 40 },
    cr_rec: { at: 20, hip: [4, -45], lean: 4, head: -2, hand: [19, -63], blade: -34, fF: [17, 0], fB: [-12, 0], fBr: 10 },
    // Shadow: melts into the boards, stands up whole behind them with the blade cocked over the shoulder, and cuts down across the back
    sh_in: { at: 1000, fl: 1, ink: 1, hip: [-2, -26], lean: 26, head: 16, hand: [-6, -52], blade: -186, fF: [12, 0], fB: [-14, 0] },
    sh_over: { at: 1000, fl: 1, ink: 0, hip: [-5, -47], lean: -8, head: 4, hand: [-9, -98], blade: -156, fF: [11, 0], fB: [-13, 0], fBr: 8 },
    sh_cut: { at: 1000, fl: 1, ink: 0, hip: [7, -40], lean: 22, head: 8, hand: [35, -56], blade: 14, fF: [21, 0], fB: [-16, 0], fBr: 24 },
    sh_held: { at: 1000, fl: 1, ink: 0, hip: [9, -32], lean: 35, head: 14, hand: [27, -27], blade: 38, fF: [23, 0], fB: [-19, 0], fBr: 32 },
  });
  ATTACK.puppet = Object.assign({}, ATTACK.blade, {
    1: Object.assign({}, ATTACK.blade[1], { wind: 260, pre: "ti_coil", mid: "ti_step", rec: "ti_rec" }),
    2: Object.assign({}, ATTACK.blade[2], { wind: 250, pre: "rv_coil", mid: "rv_step", rec: "rv_rec" }),
    3: Object.assign({}, ATTACK.blade[3], { fall: 125, w: 12, pre: "ea_coil", mid: "ea_step", rec: "ea_rec" }),
    4: Object.assign({}, ATTACK.blade[4], { wind: 280, fall: 115, pre: "cr_coil", mid: "cr_step", rec: "cr_rec" }),
    5: Object.assign({}, ATTACK.blade[5], { wind: 220, hold: 30, fall: 330, over: "sh_over" }),
  }, { 0: { wind: 310, hold: 60, fall: 150, k: ["h_rise", "h_peak", "h_cut", "h_held"], pre: "h_coil", mid: "h_step", rec: "h_rec", snd: "rise", w: 10 } });
  ATTACK.sheet = {
    0: { wind: 300, hold: 90, fall: 155, k: ["s0_rise", "s0_top", "s0_cut", "s0_held"], pre: "s_coil", mid: "s0_fall", rec: "s_rec", rel: 300, snd: "rise", w: 11, shake: 1 },
    1: { wind: 250, hold: 50, fall: 175, k: ["s1_load", "s1_load", "s1_cut", "s1_held"], pre: "s_coil", mid: "s1_air", rec: "s_rec", rel: 300, snd: "spring", w: 5, claws: 3 },
    2: { wind: 230, hold: 60, fall: 165, k: ["s2_wind", "s2_wind", "s2_cut", "s2_held"], mid: "s2_step", rec: "s_rec", rel: 300, snd: "spring", w: 8 },
    3: { wind: 300, hold: 100, fall: 115, k: ["s3_wind", "s3_peak", "s3_cut", "s3_held"], pre: "s_coil", rec: "s_rec", rel: 300, snd: "rise", w: 14, shake: 1 },
    4: { wind: 240, hold: 100, fall: 105, k: ["s4_wind", "s4_peak", "s4_cut", "s4_held"], rec: "s_rec", rel: 300, snd: "rise", w: 5 },
    5: { wind: 260, hold: 70, fall: 145, k: ["s5_wind", "s5_peak", "sh_cut", "sh_held"], snd: "rise", w: 9, ret: ["sh_out", "sh_home"], behind: 1 },
  };
  const GEN = { wind: 240, hold: 40, fall: 110, k: ["wind", "wind", "thrust", "thrust"], snd: "rise", w: 9 };
  // the answer to a lock, played on the moor under the moon: Drive pushes through, Slip turns the blade
  // and cuts, Trap catches and throws; the same answer springs them apart
  const END = (o, s) => (o && o.last ? (o.last === s ? "win" : "ko") : "idle");      // the match's last film leaves the winner in its flourish and the beaten on the boards
  function buildBind(pPick, aPick, outcome, bodies, o) {
    const win = outcome.winner || null, b = outcome.bind || {}, impact = 300, after = 470, settle = 240, len = impact + after + settle;
    const keys = {}, fx = [], snd = [], mv = win ? (win === "P" ? b.p : b.a) : -1;
    ["P", "A"].forEach((s) => {
      const k = [{ t: 0, p: "lock" }], beast = bodies[s] === "beast";
      if (!win) k.push({ t: impact - 90, p: "lock", e: "lin" }, { t: impact + 130, p: "back", e: "out" }, { t: impact + after, p: "guard", e: "io", s: 0.3 });
      else if (win === s) {
        if (mv === 0) k.push({ t: impact - 120, p: "lock", e: "lin" }, { t: impact, p: "dr_push", e: "in" }, { t: impact + after, p: "dr_push", e: "lin" });
        else if (mv === 1) k.push({ t: impact - 130, p: "sl_turn", e: "out" }, { t: impact, p: beast ? "br_cut" : "rv_cut", e: "in", s: 0.5 }, { t: impact + 120, p: beast ? "br_held" : "rv_held", e: "out", s: 0.5 }, { t: impact + after, p: beast ? "br_held" : "rv_held", e: "lin", s: 0.5 });
        else k.push({ t: impact - 150, p: "tr_catch", e: "out" }, { t: impact, p: "tr_throw", e: "in" }, { t: impact + after, p: "tr_throw", e: "lin" });
      } else if (mv === 0) k.push({ t: impact - 120, p: "lock", e: "lin" }, { t: impact, p: "shoved", e: "in" }, { t: impact + 220, p: "graze", e: "out" }, { t: impact + after, p: "graze", e: "lin" });
      else if (mv === 1) k.push({ t: impact - 130, p: "lock", e: "lin" }, { t: impact, p: "cutb", e: "in" }, { t: impact + after, p: "cutb", e: "lin" });
      else { k.push({ t: impact - 150, p: "lock", e: "lin" }, { t: impact, p: "thrown", e: "out" }, { t: impact + 250, p: "knee", e: "fall", s: 0 }, { t: impact + after, p: "knee", e: "lin", s: 0 }); fx.push({ k: "dust", t0: impact + 250, side: s }); snd.push({ t: impact + 240, c: "land" }); }
      k.push({ t: len, p: END(o, s), e: "io" });
      keys[s] = k;
      if (win === s && mv < 2) fx.push({ k: "stroke", side: s, t0: impact - 110, t1: impact + 110, tex: "strokeInk", w: mv ? 7 : 10, claws: 1, until: impact + 400 });
      if (win && win !== s) { const t0 = impact + (mv === 2 ? 250 : 0); fx.push({ k: "mark", side: s, t0, t1: t0 + 230, big: false }); fx.push({ k: "burst", side: s, t0, n: 7, seed: pPick * 5 + 2 }); }
    });
    if (!win) fx.push({ k: "spark", t0: impact - 20, big: 1 });
    snd.push({ t: impact - 90, c: mv === 2 ? "spring" : "swish" });
    return { kind: "bind", win, len, impact, hold: 0, last: o.last || null, keys, fx, snd, cam: 0, picks: { P: pPick, A: aPick }, short: false, shake: mv === 0 ? impact : 0, behind: {}, gap: o.gap || 133, shadow: 1, openAt: impact + after - 60, atT: impact + (mv === 2 ? 250 : 0), bind: { p: b.p, a: b.a } };
  }
  function build(pPick, aPick, outcome, o) {
    o = o || {};
    const bodies = o.bodies || { P: "blade", A: "blade" }, kind = (outcome && outcome.bind) ? "bind" : (KIND[outcome && outcome.kind] || "miss");
    if (kind === "bind") return buildBind(pPick, aPick, outcome, bodies, o);
    const win = outcome && outcome.winner, short = !!o.short, picks = { P: pPick, A: aPick };
    const schools = o.schools || {}, defs = {};
    ["P", "A"].forEach((s) => {
      const sc = SCHOOLS[schools[s]], own = sc && sc.body === bodies[s] && sc.moves[picks[s]];
      let d = own || (ATTACK[bodies[s]] && ATTACK[bodies[s]][picks[s]]) || GEN;
      if (!own && sc && sc.body === bodies[s] && sc.tempo !== 1) d = Object.assign({}, d, { wind: Math.round(d.wind * sc.tempo) });
      if (bodies[s] === "sheet" && o.tempo && o.tempo[s] && o.tempo[s] !== 1) d = Object.assign({}, d, { wind: Math.round(d.wind * o.tempo[s]), hold: Math.round(d.hold * o.tempo[s]) });   // a small fighter is quick to load, a great one slow
      defs[s] = d;
    });
    const def = (s) => defs[s];
    // the contact is one instant for both: each side counts its wind-up back from it
    const lead = (s) => { const d = def(s); return (short ? 0 : d.wind) + d.hold + d.fall; };
    const impact = Math.max(lead("P"), lead("A")) + (short ? 60 : 0);
    const after = short ? (kind === "cut" ? 400 : kind === "miss" ? 300 : 340) : (kind === "cut" ? 640 : kind === "miss" ? 430 : 500), settle = short ? 150 : 230, len = impact + after + settle;
    const wdef = win ? def(win) : null, frombehind = !!(wdef && wdef.behind);
    const keys = {}, fx = [], snd = [], behind = {}, rises = {}; let shake = 0;
    ["P", "A"].forEach((s) => {
      const d = def(s), r = "r" + picks[s], k = [{ t: 0, p: r }], t0 = impact - lead(s), other = s === "P" ? "A" : "P";
      const loser = win && win !== s, attacks = !(kind === "tie");
      if (!short) { if (d.pre) k.push({ t: t0 + d.wind * 0.42, p: d.pre, e: "out" }); k.push({ t: t0 + d.wind, p: d.k[0], e: d.pre ? "io" : "out" }); }
      k.push({ t: impact - d.fall, p: loser && d.behind && (kind === "cut" || kind === "graze") ? d.k[0] : d.k[1], e: "io" });      // one who is about to be struck never melts whole into its shadow: it is caught half sunk, in plain sight
      if (kind === "cut" && loser) {
        // its own attack is stopped part way: four frames held, then down
        const air = bodies[s] === "beast" && picks[s] > 1 ? "cutg" : "cut", hit = frombehind ? "cutb" : air, dn = frombehind ? "kneeb" : "knee", tk = impact + Math.min(400, after - 40);
        if (bodies[s] === "sheet" && d.mid && !frombehind) k.push({ t: impact - 78, p: d.k[1], e: "lin" }, { t: impact - 62, p: d.mid, e: "in", s: 0.5 });   // its own attack has left the boards when it is stopped
        k.push({ t: impact, p: hit, e: "in" }, { t: impact + 90, p: hit, e: "lin" });
        if (!frombehind) k.push({ t: impact + 90 + (tk - impact - 90) * 0.56, p: "sag", e: "in" });
        k.push({ t: tk, p: dn, e: frombehind ? "fall" : "out" });
        k.push({ t: impact + after, p: dn, e: "lin" });      // it stays down to the film's end and gathers itself afterwards
        fx.push({ k: "dust", t0: tk, side: s });
        snd.push({ t: tk - 10, c: "land" });
      } else if (kind === "graze" && loser) {
        const gp = frombehind ? "cutb" : "graze";   // struck from behind it stumbles forward
        k.push({ t: impact, p: gp, e: "in" }, { t: impact + 260, p: gp, e: "out" }, { t: impact + after, p: r, e: "io" });
      } else if (kind === "miss") {
        if (d.over) k.push({ t: impact - 120, p: d.k[1], e: "lin" });
        k.push({ t: impact, p: d.behind ? "sh_miss" : d.k[2], e: "in", s: d.behind ? 1 : 0.2 }, { t: impact + 200, p: "past", e: "out", s: 0.3 }, { t: impact + after, p: r, e: "io" });   // both stop short: the strokes cross in the air
      } else if (kind === "tie") {
        const cl = bodies[s] === "sheet" ? "s_clash" : "lock";
        k.push({ t: impact, p: cl, e: "in", s: 0.25 }, { t: impact + 70, p: cl, e: "lin" }, { t: impact + 250, p: "guard", e: "out" }, { t: impact + after, p: "guard", e: "lin" });      // both drive in and the blades crash in the middle, then the shock throws each back onto its guard
      } else {
        if (d.over) k.push({ t: impact - d.fall * 0.7, p: "sh_in", e: "io" }, { t: impact - d.fall * 0.38, p: d.over, e: "out" }, { t: impact - 74, p: d.over, e: "lin" });   // it stands up behind them and the blow is seen coming
        else if (d.behind) k.push({ t: impact - 50, p: "sh_in", e: "io" });   // the blot slides under them and rises
        if (d.mid) k.push({ t: impact - d.fall * 0.4, p: d.mid, e: "in" });
        k.push({ t: impact, p: d.k[2], e: d.mid ? "lin" : "in" }, { t: impact + 130, p: d.k[3], e: "out" });
        if (d.rel) k.push({ t: impact + d.rel, p: d.k[3], e: "lin" }, { t: impact + d.rel + 150, p: d.rec, e: "out" }, { t: impact + after - 30, p: d.rec, e: "lin" });   // a painted pose: the strike is let go early and it stands clear of the fallen
        else { k.push({ t: impact + after - (d.rec ? 250 : 150), p: d.k[3], e: "lin" }); if (d.rec) k.push({ t: impact + after - 30, p: d.rec, e: "io" }); }
        if (d.ret) k.push({ t: impact + after - 20, p: d.ret[0], e: "in" }, { t: len - 110, p: d.ret[1], e: "lin" });   // back the way it came, unseen
        else if (d.rec) k.push({ t: impact + after + settle * 0.5, p: "back", e: "out", s: 0.5 });
        else k.push({ t: impact + after, p: d.k[3], e: "lin" }, { t: impact + after + settle * 0.5, p: "back", e: "out" });
        if (d.shake) { shake = impact; if (bodies[s] === "sheet") fx.push({ k: "dust", t0: impact, side: s }); }
        if (d.dust) { fx.push({ k: "dust", t0: impact + 40, side: s }); snd.push({ t: impact + 30, c: "land" }); }      // a pounce comes down with its whole weight
        if (d.behind) behind[s] = 1;
      }
      const fallen = kind === "cut" && loser && bodies[s] === "sheet" && !o.last;
      k.push({ t: len, p: fallen ? (frombehind ? "kneeb" : "knee") : END(o, s), e: fallen ? "lin" : "io" });
      if (fallen) rises[s] = 1;
      keys[s] = k;
      if (attacks && !loser) {
        fx.push({ k: "stroke", side: s, t0: impact - (d.over && kind !== "miss" ? 14 : d.behind && kind !== "miss" ? 45 : bodies[s] === "beast" ? 14 : bodies[s] === "sheet" ? 34 : d.k[2] === "cr_cut" ? 40 : Math.min(d.fall, 72)), t1: impact + (kind === "miss" ? 60 : 45), tex: kind === "miss" ? "strokeInk" : "strokePale", w: (kind === "miss" ? 1 : kind === "graze" ? 0.5 : 0.66) * d.w, claws: bodies[s] === "sheet" ? 1 : d.claws || 1, until: impact + (kind === "miss" ? 300 : 250), dry: true, steel: kind !== "miss" && (bodies[s] === "puppet" || bodies[s] === "blade") });
        if (bodies[s] === "sheet" && picks[s] >= 2 && picks[s] <= 4 && kind !== "tie") fx.push({ k: "smear", side: s, t0: impact - d.fall, t1: impact });   // a strike that slides over the boards raises their dust
        if (!short) snd.push({ t: t0 + 20, c: d.snd });
        snd.push({ t: impact - 70, c: "swish" });
      }
      if (loser && (kind === "cut" || kind === "graze")) {
        if (kind === "cut") fx.push({ k: "mark", side: s, t0: impact - 10, t1: impact + 190, big: true });      // a cut flashes across the body and is gone; the count of cuts is kept at the side of the page
        if (kind === "graze") fx.push({ k: "mark", side: s, t0: impact - 10, t1: impact + 170, nick: true });      // a graze: one short pale nick, gone as fast
        fx.push({ k: "burst", side: s, t0: impact, n: kind === "cut" ? 13 : 9, seed: pPick * 7 + aPick * 3 + 1 });
        fx.push({ k: "ink", side: s, t0: impact, n: kind === "cut" ? 7 : 4, sc: kind === "cut" ? 0.62 : 0.4, seed: pPick * 11 + aPick * 5 + 3, stay: kind === "cut" ? 520 : 320 });
      }
    });
    if (kind === "tie") { fx.push({ k: "spark", t0: impact - 10 }); snd.push({ t: impact - 60, c: "swish" }); }
    const hold = kind === "cut" ? (o.last ? 170 : 70) : 0;       // four frames held on a clean cut, ten on the cut that ends the match
    return { kind, win, len: len + hold, impact, hold, last: o.last || null, keys, fx, snd, cam: kind === "cut" ? 0.04 : kind === "graze" ? 0.015 : 0, picks, short, shake, behind, from: frombehind && (kind === "cut" || kind === "graze") ? { side: win === "P" ? "A" : "P", fall: wdef.fall, over: !!wdef.over, end: impact + after, len } : null, rises, gap: o.gap || 133 };
  }
  // real time -> film time (the hold freezes the picture at the contact)
  function warp(clip, t) { return t < clip.impact ? t : t < clip.impact + clip.hold ? clip.impact : t - clip.hold; }

  /* ---------------- where things sit */
  function fit(W, H, px, ax, gy, k, hall) {
    const L = { W, H, px, ax, gy, k };
    if (hall) {
      const mid = (px + ax) / 2, fig = (hall.stand - hall.hz) / 0.54;
      const s = Math.max((k * 100) / fig, mid / hall.cx, (W - mid) / (hall.w - hall.cx), gy / hall.stand, (H - gy) / (hall.h - hall.stand));
      L.hall = { s, x: mid - hall.cx * s, y: gy - hall.stand * s, w: hall.w * s, h: hall.h * s, def: hall };
      const th = hall.hz + 0.62 * (hall.stand - hall.hz); L.hall.lint = L.hall.y + (th - (hall.wall || (hall.w > hall.h ? 190 : 178))) * s;
      if (hall.half) L.hall.open = [L.hall.x + (hall.cx - hall.half) * s, L.hall.lint, 2 * hall.half * s, (L.hall.y + th * s) - L.hall.lint];   // the opening between the posts: the night's weather shows only there
    }
    return L;
  }
  // a place with a picture of its own shape (the courtyard) brings its own measures; the hall's nights share the hall's
  function hallOf(halls, place, side) { const pl = halls && halls.places && halls.places[place]; return (pl && (side ? pl.side : pl.up)) || (halls && (side ? halls.side : halls.up)) || null; }
  function defaultLayout(W, H, halls, place) {
    const side = W > H;
    return side ? fit(W, H, W * 0.155, W * 0.505, H * 0.79, H * 0.0049, hallOf(halls, place, true)) : fit(W, H, W * 0.21, W * 0.79, H * 0.555, W / 176, hallOf(halls, place, false));
  }

  /* ---------------- the scene */
  function Scene(assets) {
    this.A = assets; this.time = 0; this.clip = null; this.ct = 0; this.shake = 0; this.shade = 0; this.shadeTo = 0;
    this.F = { P: this._new("P"), A: this._new("A") };
  }
  Scene.prototype._new = function (side) { return { side, id: null, body: "blade", meta: null, rig: null, st: null, held: null, from: null, to: null, tw: 1, loose: {}, rib: null, phase: side === "P" ? 0 : 2.1, calm: 1, pose: null, list: null }; };
  Scene.prototype.setFighter = function (side, id) {
    const F = this.F[side], B0 = this.A.bodies || {}, c = this.A.cast && this.A.cast[id]; let m = null;
    const sh = this.A.poses && this.A.poses[id];
    let worn = null; for (const k in B0) if (B0[k].wears && B0[k].wears.indexOf(id) >= 0 && this.A.img[B0[k].file]) worn = B0[k];   // the painter's puppet pieces come before the same fighter's six pose sheet
    if (!worn && sh && sh.poses && sh.poses.stand && this.A.img[sh.file]) {      // the painter's own six poses, where they have landed
      const u = 1 / sh.px, q = sh.poses, ext = (i) => Math.max.apply(null, SPR.map((n) => (q[n] ? q[n][i] * u : 0)));
      F.id = id; F.meta = sh; F.body = "sheet"; F.rig = null; F.school = null; F.st = null; F.held = null; F.loose = {}; F.rib = null; F.ch = null; F.anch = null; F.anchor = null; F.gust = 0; F.gustTo = 0; F.cv = null;
      F.front = (q.strike || q.stand)[7] * u; F.gfront = (q.guard || q.stand)[7] * u; F.backx = q.stand[8] * u * 0.92; F.standx = q.stand[8] * u + 5; F.tempo = sh.tall <= 66 ? 0.82 : sh.tall <= 78 ? 0.9 : sh.tall >= 96 && q.stand[2] * u > 62 ? 1.12 : 1;
      const f = ext(7) * 1.25 + 26, b = ext(8) * 1.25 + 26, t = ext(6) * 1.12 + 58; F.box = [f + b, t + 20, Math.max(f, b), t];
      F.box[0] = 2 * F.box[2];
      if (!this.A.img[sh.file + "|lit"] && this.A.canvas) { try {      // the hall's night laid over the painting once: cool moonlight, and a soft light just inside the edges that face the moon
        const im = this.A.img[sh.file], w = im.width, h = im.height, c = this.A.canvas(w, h), g = c.getContext("2d");
        g.drawImage(im, 0, 0); g.globalCompositeOperation = "multiply"; g.fillStyle = "#D0D7EC"; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "destination-in"; g.drawImage(im, 0, 0);
        const r = this.A.canvas(w, h), rg = r.getContext("2d"); g.globalCompositeOperation = "source-atop";
        for (const d of [0.55, 1.1, 1.8, 2.7]) {      // the painting less itself moved away from the moon leaves a thin crescent; four of them, each wider, fade inward. Nothing is drawn outside the painting
          rg.globalCompositeOperation = "copy"; rg.drawImage(im, 0, 0); rg.globalCompositeOperation = "destination-out"; rg.drawImage(im, -d * 0.62 * sh.px, d * 0.78 * sh.px);
          rg.globalCompositeOperation = "source-in"; rg.fillStyle = "#C3D0EC"; rg.fillRect(0, 0, w, h); g.globalAlpha = 0.17; g.drawImage(r, 0, 0);
        }
        r.width = r.height = 1; this.A.img[sh.file + "|lit"] = c;
      } catch (e) {} }
      F.to = full("sheet", "idle"); F.from = F.to; F.tw = 1; F.pose = F.to; return true;
    }
    F.box = null; F.cv = null; F.tempo = 1; F.backx = 0; F.standx = 0;
    for (const k in B0) if (B0[k].wears && B0[k].wears.indexOf(id) >= 0 && this.A.img[B0[k].file]) m = B0[k];   // the painter's own pieces, where they have landed
    m = m || B0[id] || B0[c ? c[0] : fallback(id)] || null;
    if (!m) return false;
    if (!m.wears && !B0[id] && c && c[1]) { const file = tinted(this.A, m, c[1]); if (file) { m = Object.assign({}, m, { file, own: c[1] }, m.body === "blade" ? { ribbon: c[1] } : null); } }
    F.hd = c && c[2] && m.parts[c[2]] ? c[2] : "head"; F.sw = c && c[3] && m.parts[c[3]] ? c[3] : "sword"; F.jw = m.parts[F.hd.replace("head", "jaw")] ? F.hd.replace("head", "jaw") : "jaw";
    const kind = F.hd.replace("head", ""), own = (base) => (kind && m.parts[base + kind] ? base + kind : base);
    F.bd = own(m.body === "beast" ? "body" : "torso"); F.tp = own("tail");   // the trunk and tail that go with a head, where they were painted
    F.id = id; F.meta = m; F.body = m.body; F.rig = m.rig; F.st = null; F.held = null; F.loose = {}; F.rib = null; F.ch = null; F.anch = null; F.gust = 0; F.gustTo = 0;
    F.school = m.body === "puppet" ? null : (SCHOOL_OF[kind] || null); if (F.school && SCHOOLS[F.school].body !== m.body) F.school = null;
    if (m.rig && m.rig.lion) { F.school = "lion"; F.backx = m.rig.back || 56; F.standx = F.backx + 9; }      // its long back and tail count when it is kept inside the picture
    F.to = full(F.body, "idle"); F.from = F.to; F.tw = 1; F.pose = F.to; return true;
  };
  // a duel's first breath: each rises out of a blot of ink on the boards and takes its colour as it stands
  Scene.prototype.enter = function (side, lag) {
    const F = this.F[side]; if (!F.meta || this.clip || this.shadeTo > 0) return;
    const to = full(F.body, F.st == null ? "idle" : "r" + F.st);
    F.from = Object.assign({}, to, F.body === "sheet" ? { ink: 1, sy: 0.5, sx: 1.16 } : { ink: 1 }); F.to = to; F.twd = 620; F.tw = -(lag || 0) / F.twd; F.pose = F.from; F.wake = 0;
  };
  Scene.prototype._aim = function (F, name) { if (!F.meta) return; F.wake = 0; F.twd = 0; F.from = F.pose || full(F.body, "idle"); F.to = full(F.body, name); F.tw = 0; };
  Scene.prototype.stance = function (side, n) { const F = this.F[side]; F.st = n; F.held = null; this._aim(F, n == null ? "idle" : "r" + n); };
  // the clash: the hall opens from its own moon onto a moor at night; both step in and the blades cross in front of the moon
  Scene.prototype.shadow = function (on) {
    if (on && !this.shadeTo) { this.lockAt = null; this.lockSeed = (Math.floor(this.time * 7) % 99991) + 17; }
    this.shadeTo = on ? 1 : 0;
    for (const s of ["P", "A"]) { const F = this.F[s]; if (!F.meta) continue; if (on) F.gust = 1; F.held = on ? "lock" : null; this._aim(F, on ? "lock" : (F.st == null ? "idle" : "r" + F.st)); }
  };
  Scene.prototype.hold = function (side, name) { const F = this.F[side]; if (!name && this.shadeTo > 0) return; F.held = name; this._aim(F, name || (F.st == null ? "idle" : "r" + F.st)); };
  Scene.prototype.play = function (pPick, aPick, outcome, o) {
    o = o || {}; o.bodies = { P: this.F.P.body, A: this.F.A.body }; o.schools = { P: this.F.P.school, A: this.F.A.school }; o.tempo = { P: this.F.P.tempo || 1, A: this.F.A.tempo || 1 }; o.gap = this.gap || 133; GAP = o.gap;
    this.clip = build(pPick, aPick, outcome, o); this.ct = 0; this.clip.salt = Math.floor(this.time) % 9973; this._paths();   // the ink never falls the same way twice
    if (this.clip.shadow) { this.shadeTo = 1; } else this.shadeTo = 0;
    return this.clip;
  };
  // the stroke is the path the blade tip or claw really takes: walk the attack once and keep it
  Scene.prototype._paths = function () {
    const c = this.clip, fb = c.from;
    if (fb) {
      const w = fb.side === "P" ? "A" : "P", W = this.F[w], room = this.room ? this.room[fb.side] : 60, bk = W.backx ? clamp(W.backx, 31, 60) : 31;
      const stand = Math.min(trackAt(W.body, c.keys[w], c.impact).at, GAP + room - bk) - GAP, apart = W.body === "sheet" ? clamp(W.front + 6, 48, 66) : clamp(this.F[fb.side].backx + 22, 62, 74);
      const t1 = c.impact - (fb.over ? fb.fall * 0.62 : 40);
      c.drive = { side: fb.side, at: apart - stand, t0: t1 - 130, t1, t2: fb.end - 40, t3: fb.len };
    }
    c.fx.forEach((f) => {
      if (f.k === "smear" && this.F[f.side].meta) { const F = this.F[f.side], at = (t) => place(F, driven(c, f.side, t, trackAt(F.body, c.keys[f.side], t))).at; f.x0 = at(f.t0); f.x1 = at(f.t1); f.fr = F.front || 30; return; }
      if (f.k !== "stroke" || !this.F[f.side].meta) return;
      const F = this.F[f.side], tmp = { rig: F.rig, body: F.body, meta: F.meta, front: F.front, gfront: F.gfront, loose: {}, phase: 0, calm: 0 }, pts = [];
      for (let i = 0; i <= 28; i++) { const t = lerp(f.t0, f.t1, i / 28); solver(tmp)(tmp, place(F, carry(F, trackAt(F.body, c.keys[f.side], t), 1)), 0.016, 0); pts.push(tmp.tip.slice()); }
      f.pts = pts; let tot = 0; const cum = [0];
      for (let i = 1; i < pts.length; i++) { tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); cum.push(tot); }
      f.cum = cum.map((v) => v / (tot || 1));
    });
    const lose = c.win ? (c.win === "P" ? "A" : "P") : null;
    c.at = null;
    if (lose && this.F[lose].meta) { const F = this.F[lose], tmp = { rig: F.rig, body: F.body, meta: F.meta, front: F.front, gfront: F.gfront, loose: {}, phase: 0, calm: 0 }; solver(tmp)(tmp, place(F, carry(F, driven(c, lose, c.atT || c.impact, trackAt(F.body, c.keys[lose], c.atT || c.impact)), 1)), 0.016, 0); c.at = { side: lose, x: tmp.core[0], y: tmp.core[1] }; }
    if (c.at && fb) c.fx.forEach((f) => {      // the pale stroke of a cut from behind lies on the cut itself: over the shoulder and down the back, never round the head
      if (f.k !== "stroke" || f.side === lose || !f.steel) return; const x = GAP - c.at.x, y = c.at.y, pts = [], cum = [0]; let tot = 0;
      for (let i = 0; i <= 28; i++) { const v = i / 28, a = (1 - v) * (1 - v), b = 2 * v * (1 - v), e = v * v; pts.push([x + a * 34 - b * 6 - e * 15, y - a * 36 - b * 34 + e * 15]); if (i) { tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); cum.push(tot); } }
      f.pts = pts; f.cum = cum.map((q) => q / tot);
    });
  };
  Scene.prototype.finish = function () {      // skip: the last frame at once
    if (!this.clip) return; const c = this.clip; this.clip = null; if (c.shadow) { this.shadeTo = 0; this.F.P.held = null; this.F.A.held = null; }
    ["P", "A"].forEach((s) => { const F = this.F[s], up = c.rises && c.rises[s], end = up ? "rise" : END(c, s); F.st = null; F.held = c.last ? end : F.held; F.to = full(F.body, end); F.from = F.to; F.tw = 1; F.wake = up ? this.time + 620 : 0; if (up && c.from && this.ct >= c.len && F.pose) { F.from = F.pose; F.tw = 0; F.twd = 360; } });      // one cut down crouches a moment after the film, then stands
    return c;
  };
  // the night's weather, beyond the screens only: snow drifting down, or sparks rising from the far fire
  Scene.prototype._weather = function (ctx, L) {
    const pl = this.A.place, o = L.hall && L.hall.open; if (!o || (pl !== "snow" && pl !== "ember")) return;
    const snow = pl === "snow", t = this.time / 1000, u = L.hall.s, fr = (v) => v - Math.floor(v), n = snow ? 28 : 14;
    ctx.save(); ctx.beginPath(); ctx.rect(o[0], o[1], o[2], o[3]); ctx.clip();
    for (let i = 0; i < n; i++) {
      const a = fr(i * 0.618034 + 0.13), b = fr(i * 0.754878 + 0.31), c = fr(i * 0.37 + 0.2);
      const y = snow ? fr(b + t * (0.045 + 0.05 * c)) : 0.86 - fr(b + t * (0.03 + 0.035 * c)) * 0.8;
      const x = fr(a + 0.025 * Math.sin(t * (0.5 + c) + i * 1.7) + (snow ? t * 0.006 : -t * 0.004 * c) + 8) * (snow ? 1 : 0.62);
      const r = (snow ? 0.7 + 1.3 * c : 0.5 + 0.8 * c) * u;
      ctx.globalAlpha = snow ? 0.45 + 0.45 * c : (0.35 + 0.5 * c) * (0.6 + 0.4 * Math.sin(t * 5 + i * 2.3)) * Math.min(1, (0.9 - (0.86 - y)) * 2.2);
      ctx.fillStyle = snow ? "#F1F3F6" : (i % 3 ? "#E9A24C" : "#C8322B");
      ctx.beginPath(); ctx.arc(o[0] + x * o[2], o[1] + y * o[3], r, 0, TAU); ctx.fill();
    }
    ctx.restore();
  };
  // reduced motion: no blend between poses, each new pose simply stands there
  // the courtyard is a painting brought alive by code alone: cloud crosses the moon, mist lies along the wall, the two lanterns breathe
  Scene.prototype._court = function (ctx, L) {
    const h = L.hall, d = h && h.def; if (!d || !d.moon) return;
    const t = this.time / 1000, X = (x) => h.x + x * h.s, Y = (y) => h.y + y * h.s, R = d.moon[2];
    const blob = (x, y, rx, ry, col, a) => { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "rgba(" + col + "," + a + ")"); g.addColorStop(0.55, "rgba(" + col + "," + a * 0.5 + ")"); g.addColorStop(1, "rgba(" + col + ",0)"); ctx.save(); ctx.translate(X(x), Y(y)); ctx.scale(rx * h.s, ry * h.s); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore(); };
    ctx.save();
    ctx.save(); ctx.beginPath(); ctx.arc(X(d.moon[0]), Y(d.moon[1]), R * h.s * 1.04, 0, TAU); ctx.clip();
    for (let i = 0; i < 3; i++) { const span = R * 5, u = ((t * (4.2 + i * 1.9) + i * span * 0.41) % span) - span / 2; blob(d.moon[0] + u, d.moon[1] + (i - 1) * R * 0.45 + 10, R * (0.8 + 0.22 * i), R * 0.14, "40,42,48", 0.55); }
    ctx.restore();
    for (let i = 0; i < 5; i++) { const span = d.w + 400, u = ((t * (6 + i * 2.3) + i * span * 0.23) % span) - 200; blob(u, d.mist + (i % 3) * 9 - 6, 150 + 30 * (i % 2), 15 + 4 * (i % 3), "176,178,184", 0.085 + 0.02 * Math.sin(t * 0.4 + i)); }
    if (d.lamps) { ctx.globalCompositeOperation = "lighter"; d.lamps.forEach((q, i) => { const b = 0.5 + 0.5 * Math.sin(t * 1.25 + i * 2.3) * Math.sin(t * 0.37 + i); blob(q[0], q[1], 52 + 7 * b, 52 + 7 * b, "255,176,96", 0.13 + 0.09 * b); blob(q[0], q[1] + 150, 70, 16, "255,176,96", 0.05 + 0.04 * b); }); }
    ctx.restore();
  };
  Scene.prototype.snap = function () { for (const s of ["P", "A"]) this.F[s].tw = 1; this.shade = this.shadeTo; };
  // time goes by in pieces no longer than about a hundred and twentieth of a second, so a pose, a spring and the cloth
  // see the same body whether the screen draws often or seldom
  Scene.prototype.step = function (ms) {
    if (!(ms > 0)) return this._tick(0);
    const n = clamp(Math.ceil(ms / 8.5), 1, 12); for (let i = 0; i < n; i++) this._tick(ms / n);
  };
  Scene.prototype._tick = function (ms) {
    const dt = Math.min(0.05, ms / 1000); this.time += ms;
    let ft = null;
    if (this.clip) { this.ct += ms; if (this.ct >= this.clip.len) this.finish(); else { ft = warp(this.clip, this.ct); if (this.clip.shadow && this.ct >= this.clip.openAt) this.shadeTo = 0; } }
    if (this.shade !== this.shadeTo) { const d = ms / 340; this.shade += clamp(this.shadeTo - this.shade, -d, d); }
    if (this.shadeTo > 0 && this.lockAt == null && this.shade >= 0.5) this.lockAt = this.time;      // the blades meet: the ink bursts from here
    if (this.shade <= 0) this.lockAt = null;
    for (const s of ["P", "A"]) this.F[s].gustTo = this.shadeTo > 0 ? 0.32 : (this.wind || 0);
    for (const s of ["P", "A"]) {
      const F = this.F[s]; if (!F.meta) continue;
      let p;
      if (this.clip) { p = driven(this.clip, s, ft, trackAt(F.body, this.clip.keys[s], ft)); F.calm = 0.25; F.to = p; F.tw = 1; }
      else { if (F.wake && this.time >= F.wake) this._aim(F, F.st == null ? "idle" : "r" + F.st);
        if (F.tw < 1) F.tw = Math.min(1, F.tw + ms / (F.twd || 230)); p = F.tw < 1 ? mixPose(F.from, F.to, F.twd ? EASE.out(Math.max(0, F.tw)) : EASE.back(F.tw)) : F.to; F.calm = 1; }
      if (F.held === "lock" && !this.clip && this.shade >= 1 && F.tw >= 1) { const w = Math.sin(this.time / 330) * 1.5 + Math.sin(this.time / 127) * 0.4; p = Object.assign({}, p); p.at += s === "P" ? w : -w; if (F.body === "sheet") p.sy *= 1 - Math.abs(w) * 0.006; else { const hk = p.hip ? "hip" : "chest"; p[hk] = [p[hk][0], p[hk][1] + Math.abs(w) * 0.35]; } }
      p = place(F, p);
      if (this.room) { const bk = F.backx ? clamp(F.backx, 31, 60) : 31, c = this.clip, q = c ? Math.max(1 - clamp(this.ct / 220, 0, 1), 1 - clamp((c.len - this.ct) / 200, 0, 1)) : 1,
        lo = lerp(Math.min(14, bk - this.room[s]), Math.min(27, (F.standx || 31) - this.room[s]), q), hi = Math.max(lo, (this.gap || 133) + this.room[s === "P" ? "A" : "P"] - bk); if (p.at < lo || p.at > hi) { p = Object.assign({}, p); p.at = clamp(p.at, lo, hi); } }      // nobody is thrown, shoved or sunk out of the picture; at rest a long tail stands whole inside it
      F.pose = p; F.list = solver(F)(F, carry(F, p, 1 - this.shade), dt, this.time);
      if (F.anchor) this._ribbon(F, dt);
      if (F.anch && F.rig.puppet) this._chains(F, dt);
    }
  };
  // cloth, sash ends and headband tails trail a lunge, swing on when the body stops, and settle. The sway runs from the
  // root to the tip. A gust (the clash) blows them back.
  Scene.prototype._chains = function (F, dt) {
    const m = F.meta; F.gust = (F.gust || 0) + ((F.gustTo || 0) - (F.gust || 0)) * (1 - Math.exp(-Math.max(0, dt) * 7));
    if (!F.ch) F.ch = {}; const g = F.gust;
    for (const name in CHAIN) {
      const q = m.parts[name], C = CHAIN[name], A = F.anch[name]; if (!q || !A) continue;
      const rest = (i, ago) => (lerp(C.rest, 196, g * (0.75 + 0.25 * i / C.n)) + C.sway * (1 + 1.6 * g) * (0.35 + 0.65 * i / (C.n - 1)) * Math.sin((this.time / 1000 - ago) * (2.1 + 5 * g) - i * 0.85 + F.phase + name.length)) * D;
      strand(F.ch[name] || (F.ch[name] = {}), C, ((q[2] - q[4]) / m.px) / (C.n - 1), A, dt, rest, name === "tails" ? F.skull : null);
    }
  };
  Scene.prototype.gust = function (side, v) { const F = this.F[side]; if (F) { F.gustTo = v; if (v > (F.gust || 0)) F.gust = v; } };
  Scene.prototype._ribbon = function (F, dt) {
    const C = CHAIN.band; if (!F.rib) F.rib = [{}, {}];
    for (let r = 0; r < 2; r++) {
      const rest = (i, ago) => (C.rest - 7 * r + C.sway * (0.35 + 0.65 * i / (C.n - 1)) * Math.sin((this.time / 1000 - ago) * 2.4 - i * 0.85 + r * 1.7 + F.phase)) * D;
      strand(F.rib[r], C, 5.2, [F.anchor[0], F.anchor[1] + r * 1.2], dt, rest, null);
    }
  };

  /* ---------------- drawing */
  function part(ctx, img, m, name, x, y, a, sx, sy) {
    const q = m.parts[name]; if (!q) return; const u = 1 / m.px;
    if (q[6]) a = (a || 0) - q[6];      // a painted piece keeps the direction it was painted in
    ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); ctx.scale(u * (sx == null ? 1 : sx), u * (sy || 1));
    ctx.drawImage(img, q[0], q[1], q[2], q[3], -q[4], -q[5], q[2], q[3]); ctx.restore();
  }
  Scene.prototype._fighter = function (ctx, F) {     // in body units, facing right
    let img = this.A.img[F.meta.file]; if (!img || !F.list) return;
    if (F.body === "sheet") {
      img = this.A.img[F.meta.file + "|lit"] || img;
      const z = F.spr, u = 1 / F.meta.px; if (!z) return;
      const one = (q, x, y, al) => { ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(z.a); ctx.scale(u * z.sx, u * z.sy); ctx.drawImage(img, q[0], q[1], q[2], q[3], -q[4], -q[5], q[2], q[3]); ctx.restore(); };
      one(z.q, z.x, z.y, 1);
      return;
    }
    for (const d of F.list) {
      if (d[0] === "@ribbon") { this._drawRibbon(ctx, F); continue; }
      if (d[0] === "@shade") { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "source-atop"; ctx.fillStyle = "rgba(9,12,24,0.36)"; ctx.fillRect(0, 0, F.cv.width, F.cv.height); ctx.restore(); continue; }
      if (d[0][0] === "@") { const nm = d[0].slice(1); if (F.ch && F.ch[nm]) drape(ctx, img, F.meta, nm, F.ch[nm].p); continue; }
      part(ctx, img, F.meta, d[0], d[1], d[2], d[3], d[4], d[5]);
    }
  };
  Scene.prototype._drawRibbon = function (ctx, F) {
    if (!F.rib) return;
    for (let r = 1; r >= 0; r--) {
      const P = F.rib[r].p, n = P.length, L = [], Rr = [];
      for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; const w = (1.5 - r * 0.3) * (1 - 0.55 * i / (n - 1)); L.push([P[i][0] - dy / d * w, P[i][1] + dx / d * w]); Rr.push([P[i][0] + dy / d * w, P[i][1] - dx / d * w]); }
      ctx.beginPath(); L.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); for (let i = n - 1; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]); ctx.closePath();
      const rc = F.meta.ribbon || "#C8322B"; ctx.fillStyle = r ? (rc === "#C8322B" ? "#8E2420" : "#" + [1, 3, 5].map((q) => Math.round(parseInt(rc.slice(q, q + 2), 16) * 0.68).toString(16).padStart(2, "0")).join("")) : rc; ctx.fill(); ctx.lineWidth = 0.42; ctx.strokeStyle = "#090C15"; ctx.lineJoin = "round"; ctx.stroke();
    }
  };
  // a painted strip bent along a chain: thin slices whose width turns with the curve; on the outside of a bend each
  // slice runs on under the next, so no gap opens
  function drape(ctx, img, m, name, pts) {
    const q = m.parts[name]; if (!q || !pts) return; const u = 1 / m.px, n = pts.length, M = 24, P = [], T = [], turn = (CHAIN[name] || {}).turn;
    const cr = (a, b, c, d, t) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
    for (let j = 0; j <= M; j++) { const f = j / M * (n - 1), i = Math.min(n - 2, Math.floor(f)), t = f - i, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n - 1, i + 2)]; P.push([cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t)]); }
    const all = Math.atan2(P[M][1] - P[0][1], P[M][0] - P[0][0]), sw = (q[2] - q[4]) / M, tall = Math.max(q[5], q[3] - q[5]);
    for (let j = 0; j < M; j++) { const a = P[Math.max(0, j - 1)], b = P[Math.min(M, j + 2)]; T.push(all + near(Math.atan2(b[1] - a[1], b[0] - a[0]), all) * (turn == null ? 1 : turn)); }
    for (let j = 0; j < M; j++) {
      let dx = P[j + 1][0] - P[j][0], dy = P[j + 1][1] - P[j][1]; const ex = Math.cos(T[j]), ey = Math.sin(T[j]), along = dx * ex + dy * ey, min = sw * u * 0.35; if (along < min) { dx += ex * (min - along); dy += ey * (min - along); }
      const more = j < M - 1 ? 1 + Math.abs(near(T[j + 1], T[j])) * tall : 0, x0 = j ? q[4] + j * sw : 0, w = Math.min(q[2] - x0, (j ? sw : q[4] + sw) + more);
      ctx.save(); ctx.transform(dx / sw, dy / sw, -ey * u, ex * u, P[j][0], P[j][1]);
      ctx.drawImage(img, q[0] + x0, q[1], w, q[3], j ? 0 : -q[4], -q[5], w, q[3]); ctx.restore();
    }
  }
  function texStrip(ctx, img, q, pts, upto, w, alpha) {   // a baked brush stroke laid along a path
    const n = pts.length - 1, lens = []; let tot = 0;
    for (let i = 0; i < n; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); lens.push(l); tot += l; }
    if (tot < 0.5) return; let acc = 0; ctx.globalAlpha = alpha;
    for (let i = 0; i < n; i++) {
      const u0 = acc / tot, u1 = (acc + lens[i]) / tot; acc += lens[i]; if (u0 >= upto) break;
      const f = Math.min(1, (upto - u0) / Math.max(1e-6, u1 - u0)), a = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]);
      ctx.save(); ctx.translate(pts[i][0], pts[i][1]); ctx.rotate(a);
      ctx.drawImage(img, q[0] + u0 * q[2], q[1], Math.max(1, (u1 - u0) * f * q[2]), q[3], -0.3, -w / 2, lens[i] * f + 0.6, w); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  // the light a blade leaves: one whole tapered ribbon along the way the point went, fat behind the point; its tail runs up after it
  function swoosh(ctx, pts, cum, head, tail, w, alpha) {
    const at = (v) => { let i = 1; while (i < cum.length - 1 && cum[i] < v) i++; const u = clamp((v - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]), 0, 1); return [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]; };
    if (head - tail < 0.03) return; const N = 26, q = [], up = [], dn = [];
    for (let i = 0; i <= N; i++) q.push(at(lerp(tail, head, i / N)));
    for (let r = 0; r < 2; r++) for (let i = 1; i < N; i++) { q[i][0] = (q[i - 1][0] + 2 * q[i][0] + q[i + 1][0]) / 4; q[i][1] = (q[i - 1][1] + 2 * q[i][1] + q[i + 1][1]) / 4; }
    for (let i = 0; i <= N; i++) { const a = q[Math.max(0, i - 1)], b = q[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, v = i / N, h = w * 0.5 * Math.pow(v, 1.3) * Math.min(1, (1 - v) * 7), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; up.push([q[i][0] + nx * h * 0.5, q[i][1] + ny * h * 0.5]); dn.push([q[i][0] - nx * h * 1.5, q[i][1] - ny * h * 1.5]); }
    ctx.globalAlpha = alpha; ctx.fillStyle = "#F3EAD6"; ctx.beginPath(); up.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); for (let i = N; i >= 0; i--) ctx.lineTo(dn[i][0], dn[i][1]); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  }
  // the flash of a cut: one tapered slash from shoulder to hip, a red edge under a pale one. It runs down the body, then its tail runs after it and it is gone
  function gash(ctx, r, w, head, tail, red) {
    const at = (v) => [lerp(-0.62, 0.62, v) * r, lerp(-1, 0.86, v) * r - Math.sin(v * Math.PI) * r * 0.16];
    const blade = (v0, v1, w, col) => {
      if (v1 - v0 < 0.02) return; const N = 12, up = [], dn = [];
      for (let i = 0; i <= N; i++) { const v = lerp(v0, v1, i / N), q = at(v), e = at(Math.min(1, v + 0.02)), b = at(Math.max(0, v - 0.02)), a = Math.atan2(e[1] - b[1], e[0] - b[0]), h = w * Math.pow(Math.sin(i / N * Math.PI), 0.8) * (0.55 + 0.45 * i / N); up.push([q[0] + Math.sin(a) * h, q[1] - Math.cos(a) * h]); dn.push([q[0] - Math.sin(a) * h, q[1] + Math.cos(a) * h]); }
      ctx.fillStyle = col; ctx.beginPath(); up.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); for (let i = N; i >= 0; i--) ctx.lineTo(dn[i][0], dn[i][1]); ctx.closePath(); ctx.fill();
    };
    if (red) blade(tail, head, w, "#C8322B");
    blade(tail, head, w * (red ? 0.5 : 1), "#FFF6E4");
  }
  // black brush strokes and spatter thrown outward from one point (a cut, and far larger, the clash)
  function inkBurst(ctx, fimg, fxm, seed, u, n, sc, fade, dirs) {
    const R = rnd(seed), g = EASE.out(clamp(u * 1.5, 0, 1)), q = fxm.parts.strokeInk; if (!q || fade <= 0) return;
    const way = (i) => (dirs ? dirs[i % dirs.length] + (R() - 0.5) * 0.62 : (i + R() * 0.8) / n * TAU + seed);
    for (let i = 0; i < n; i++) {      // strokes thrown from the point: higher than they fall, thick at the root, dry at the end
      const a = way(i), up = Math.sin(a) < 0 ? 1 : 0.5, r0 = sc * (2 + R() * 9), l = sc * (20 + R() * (dirs ? 44 : 30)) * up * g, bend = (R() - 0.5) * 0.8, w = sc * (2 + R() * (dirs ? 3.4 : 5)), pts = [];
      for (let j = 0; j <= 5; j++) { const t = j / 5, aa = a + bend * t * t, rr = r0 + l * t; pts.push([Math.cos(aa) * rr, Math.sin(aa) * rr]); }
      texStrip(ctx, fimg, q, pts, 1, w, fade);
    }
    if (dirs) for (let i = 0; i < 4; i++) {      // ink that left the brush: long arcs flying clear of the middle
      const a = way(i), r0 = sc * (30 + R() * 16) * (0.4 + 0.6 * g), l = sc * (16 + R() * 20) * g, turn = (R() < 0.5 ? -1 : 1) * (0.5 + R() * 0.5), w = sc * (1.6 + R() * 2.6), pts = [];
      for (let j = 0; j <= 5; j++) { const t = j / 5, aa = a + turn * t * 0.5, rr = r0 + l * t; pts.push([Math.cos(aa) * rr, Math.sin(aa) * rr * (Math.sin(a) < 0 ? 1 : 0.5)]); }
      texStrip(ctx, fimg, q, pts, 1, w, fade * 0.92);
    }
    ctx.fillStyle = "#0A0D18"; ctx.globalAlpha = fade;
    for (let i = 0; i < n * (dirs ? 7 : 4); i++) {      // spatter: many fine drops, a few fat ones
      const a = way(i) + (R() - 0.5) * 0.5, up = Math.sin(a) < 0 ? 1 : 0.55, r = sc * (7 + R() * (dirs ? 46 : 60)) * g * up, z = sc * (0.14 + R() * R() * R() * (dirs ? 0.9 : 1.7));
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, z * (1 + R() * 1.6), z, a, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function rnd(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // opts: {place:true draws the hall picture (tools); black:true fills the fighters flat (the readability check)}
  Scene.prototype.draw = function (ctx, L, opts) {
    opts = opts || {}; const A = this.A, c = this.clip, ft = c ? warp(c, this.ct) : 0, fxm = A.bodies && A.bodies.fx, fimg = fxm && A.img[fxm.file];
    const X = (s, x) => (s === "P" ? L.px + x * L.k : L.ax - x * L.k), Y = (y) => L.gy + y * L.k;
    const shE = EASE.io(clamp(this.shade, 0, 1));
    ctx.save();
    // the camera leans in on a clean cut and lets go slowly
    let zoom = 0; this.cam = null;
    if (c && c.cam && c.at && this.ct >= c.impact) { const u = (this.ct - c.impact - c.hold) / 420; zoom = c.cam * (u < 0 ? 1 : Math.max(0, 1 - EASE.io(Math.min(1, u)))); }
    const fr = opts.black || opts.still ? null : this._frame(L, c, shE, zoom);      // the camera closes in as the two close
    let dy = 0; if (c && c.shake && this.ct >= c.shake) { const u = (this.ct - c.shake) / 260; if (u < 1) dy = Math.sin(u * 22) * 3.2 * (1 - u) * L.k / 1.9; }   // the boards take the weight: one short shudder
    this.gap = Math.abs(L.ax - L.px) / L.k;
    this.room = { P: L.px / L.k, A: (L.W - L.ax) / L.k };      // how far each can be driven back before its body leaves the picture
    const cz = opts.black ? 0 : shE * (L.W > L.H ? 0.24 : 0.3);
    if (cz > 0 && !(zoom > 0) && !fr) { const zx = (L.px + L.ax) / 2; ctx.translate(zx, L.gy + dy); ctx.scale(1 + cz, 1 + cz); ctx.translate(-zx, -L.gy); this.cam = { x: zx, y: L.gy, s: 1 + cz, dy }; dy = 0; }
    if (fr && fr.drop) dy += fr.drop;
    if (fr) { if (fr.z > 1.0005 || dy) { ctx.translate(fr.x, fr.y + dy); ctx.scale(fr.z, fr.z); ctx.translate(-fr.x, -fr.y); this.cam = { x: fr.x, y: fr.y, s: fr.z, dy }; } }
    else if (zoom > 0 || dy) { const zx = c.at ? X(c.at.side, c.at.x) : L.W / 2, zy = c.at ? Y(c.at.y) : L.gy; ctx.translate(zx, zy + dy); ctx.scale(1 + zoom, 1 + zoom); ctx.translate(-zx, -zy); this.cam = { x: zx, y: zy, s: 1 + zoom, dy }; }
    if (opts.place && L.hall && A.hallImg) ctx.drawImage(A.hallImg, L.hall.x, L.hall.y, L.hall.w, L.hall.h);
    if (!opts.black) { this._weather(ctx, L); if (A.place === "court") this._court(ctx, L); }
    const moor = shE > 0 && !opts.black && this._moor(ctx, L, shE), cross = this._cross(L);
    if (moor && this.lockAt != null && fimg) {      // black brush strokes and spatter thrown out from where the blades meet, behind the two
      const u = (this.time - this.lockAt) / 560, gone = c && c.shadow ? clamp(1 - (ft - c.impact + 120) / 260, 0, 1) : 1;
      ctx.save(); ctx.translate(cross[0], cross[1]); ctx.scale(L.k, L.k); inkBurst(ctx, fimg, fxm, this.lockSeed, u, 17, 2.15, shE * gone * (0.86 + 0.14 * clamp(1.6 - u, 0, 1)), [-0.55, -2.6, -0.85, -2.3, 0.5, 2.64, -0.28, -2.86, -1.15, -1.99, -0.7, -2.44]); ctx.restore();
    }
    const lay = (s, fn) => { ctx.save(); ctx.translate(s === "P" ? L.px : L.ax, L.gy); ctx.scale(s === "P" ? L.k : -L.k, L.k); fn(); ctx.restore(); };
    if (c && fimg && !opts.black) for (const f of c.fx) {      // the boards' dust behind a strike that slides over them, under both fighters
      if (f.k !== "smear" || f.x1 == null || ft < f.t0) continue;
      lay(f.side, () => {
        for (let i = 0; i < 4; i++) {
          const born = lerp(f.t0, f.t1, i / 3.4), age = (ft - born) / 460; if (age <= 0 || age >= 1) continue;
          ctx.save(); ctx.globalAlpha = 0.5 * (1 - age) * (1 - age); ctx.translate(lerp(f.x0, f.x1, i / 3.4) - 4 - 9 * age, -2 - 5 * age); ctx.scale((i % 2 ? -1 : 1) * (0.6 + age * 1.3), 0.6 + age * 0.9); part(ctx, fimg, fxm, "dust", 0, 0, 0); ctx.restore();
        }
        ctx.globalAlpha = 1;
      });
    }
    // each fighter: mirror on the lacquer, a soft foot shadow, then the body
    for (const s of ["A", "P"]) {
      const F = this.F[s]; if (!F.meta || !F.list) continue;
      const layer = this._layer(F, L, opts), ink = F.pose.ink || 0, vis = clamp((1 - ink) * 4, 0, 1);
      const ox = X(s, F.pose.at) - layer.cx / layer.r, oy = L.gy - layer.cy / layer.r, w = layer.cv.width / layer.r, h = layer.cv.height / layer.r;
      if (!opts.black) {
        ctx.save(); ctx.globalAlpha = 0.2 * vis * (1 - shE); ctx.translate(0, L.gy * 2 + 1.5 * L.k); ctx.scale(1, -1); ctx.drawImage(layer.cv, ox, oy, w, h); ctx.restore();
        if (fimg) { const up = Math.min(1, Math.max(0, -F.low / 40)), back = (F.body === "beast" ? -9 : F.body === "sheet" ? F.core[0] - F.pose.at : 0) * (F.pose.fl >= 0.5 ? -1 : 1); lay(s, () => { ctx.globalAlpha = (0.85 - up * 0.5) * Math.max(vis, Math.min(1, ink * 1.4)); ctx.translate(F.pose.at + back, 0.6); if (F.body === "sheet") { ctx.globalAlpha *= 0.62; ctx.scale(Math.max(1, (F.spr.q[2] / F.meta.px) / 46), 0.9); } if (ink > 0.05) ctx.scale(1 + ink * 0.5, 1 + ink * 1.4); part(ctx, fimg, fxm, "shadow", 0, 0, 0); ctx.globalAlpha = 1; }); }
      }
      const drain = shE > 0 && !opts.black && s === "A" && !(F.rig && F.rig.puppet);
      if (drain) ctx.filter = "saturate(" + (1 - 0.82 * shE).toFixed(2) + ") brightness(" + (1 - (F.body === "sheet" ? 0.46 : 0.14) * shE).toFixed(2) + ")";
      if (vis > 0) { ctx.globalAlpha = vis; ctx.drawImage(layer.cv, ox, oy, w, h); ctx.globalAlpha = 1; }
      if (drain) ctx.filter = "none";
    }
    if (moor && this.lockAt != null) {      // a small star of light where they meet, while they are locked
      const u = (this.time - this.lockAt) / 1000, on = c && c.shadow ? clamp(1 - (ft - c.impact + 150) / 120, 0, 1) : 1, a = shE * on * clamp(u * 9, 0, 1), z = L.k * (1 + 1.4 * Math.exp(-u * 9)) * (1 + 0.08 * Math.sin(u * 23));
      if (a > 0) {
        ctx.save(); ctx.translate(cross[0], cross[1]); ctx.globalAlpha = a;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 10 * z); g.addColorStop(0, "rgba(255,251,238,0.95)"); g.addColorStop(0.22, "rgba(255,238,196,0.5)"); g.addColorStop(1, "rgba(255,238,196,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 10 * z, 0, TAU); ctx.fill(); ctx.fillStyle = "#FFFDF4"; ctx.rotate(0.42);
        for (let i = 0; i < 4; i++) { const l = (i % 2 ? 6 : 12) * z, w = 0.8 * z; ctx.beginPath(); ctx.moveTo(-l, 0); ctx.lineTo(0, -w); ctx.lineTo(l, 0); ctx.lineTo(0, w); ctx.closePath(); ctx.fill(); ctx.rotate(Math.PI / 4); }
        ctx.restore();
      }
    }
    // loose things of the clip
    if (c && fimg && !opts.black) {
      for (const f of c.fx) {
        if (ft < f.t0) continue;
        if (f.k === "stroke" && f.pts) {
          const tf = clamp((ft - f.t0) / Math.max(1, f.t1 - f.t0), 0, 1) * (f.cum.length - 1), ti = Math.min(f.cum.length - 2, Math.floor(tf));
          const upto = lerp(f.cum[ti], f.cum[ti + 1], tf - ti), fade = clamp((f.until - ft) / 200, 0, 1); if (fade <= 0) continue;
          if (f.steel) { const go = clamp((ft - c.impact) / 125, 0, 1); if (go < 1) lay(f.side, () => swoosh(ctx, f.pts, f.cum, upto, go * go * upto, f.w * 0.62, 0.92 * (1 - go * 0.5))); continue; }
          lay(f.side, () => {
            if (f.claws > 1) { for (let j = 0; j < f.claws; j++) { ctx.save(); ctx.translate((j - 1) * -5.5, (j - 1) * 4.5); texStrip(ctx, fimg, fxm.parts[f.tex], f.pts, upto, f.w, f.dry ? fade * 0.8 : fade); ctx.restore(); } }
            else texStrip(ctx, fimg, fxm.parts[f.tex], f.pts, upto, f.w, f.dry ? fade * 0.8 : fade);
          });
        } else if (f.k === "mark") {
          const F = this.F[f.side], u = clamp((ft - f.t0) / 14, 0, 1), out = clamp((f.t1 - ft) / 130, 0, 1); if (!F.core || out <= 0) continue;
          lay(f.side, () => { ctx.translate(F.core[0], F.core[1]); ctx.rotate(F.core[2] * 0.6 - 0.1); gash(ctx, f.nick ? 14 : f.big ? 27 : 23, f.nick ? 1.4 : f.big ? 3.7 : 3.2, EASE.out(u), 1 - out, f.nick ? 0 : 1); });
        } else if (f.k === "ink" && c.at) {
          const u = (ft - f.t0) / f.stay; if (u > 1.5 || ft - f.t0 < 24) continue;      // on the held instant of the blow the seal stands alone: ink and scraps fly a moment after
          lay(f.side, () => { ctx.translate(c.at.x, c.at.y); inkBurst(ctx, fimg, fxm, f.seed + (c.salt || 0), u, f.n, f.sc, clamp((1.5 - u) * 2, 0, 1)); });
        } else if (f.k === "burst" && c.at) {
          const R = rnd(f.seed), age = (ft - f.t0) / 1000, names = ["scrap1", "petal1", "scrap2", "petal2", "petal1"];
          lay(f.side, () => {
            for (let i = 0; i < f.n; i++) {
              const nm = names[i % 5], pet = nm[0] === "p", a = -Math.PI * (0.1 + 0.8 * R()), sp = (pet ? 62 : 105) * (0.5 + R()), life = 0.26 + R() * 0.3, ph = R() * TAU, rate = 4 + R() * 6;
              if (age > life + 0.25 || age < 0.024) continue;
              const g = pet ? 60 : 150; let x = c.at.x + Math.cos(a) * (7 + sp * age * (1 - age * 0.4)) + (pet ? Math.sin(age * 7 + ph) * 3 : 0), y = c.at.y + Math.sin(a) * (7 + sp * age) + 0.5 * g * age * age;      // the scraps start round the seal, never heaped on it
              if (y > -1) y = -1;
              ctx.globalAlpha = 0.72 * clamp((life + 0.25 - age) / 0.25, 0, 1); part(ctx, fimg, fxm, nm, x, y, ph + age * rate);      // torn paper under the moon, never the brightest thing in the picture ctx.globalAlpha = 1;
            }
          });
        } else if (f.k === "spark") {
          const u = (ft - f.t0) / (f.big ? 340 : 240), z = f.big ? 1.7 : 1; if (u > 1) continue;
          ctx.save(); ctx.globalAlpha = 1 - u * u; ctx.translate(moor ? cross[0] : (L.px + L.ax) / 2, moor ? cross[1] : L.gy - 56 * L.k); ctx.scale(L.k * z * (0.7 + 1.1 * EASE.out(u)), L.k * z * (0.7 + 1.1 * EASE.out(u))); ctx.rotate(u * 0.5); part(ctx, fimg, fxm, "spark", 0, 0, 0); ctx.restore(); ctx.globalAlpha = 1;
        } else if (f.k === "dust") {
          const F = this.F[f.side], u = (ft - f.t0) / 380; if (u > 1) continue;
          lay(f.side, () => { for (let i = -1; i <= 1; i += 2) { ctx.globalAlpha = 0.7 * (1 - u); ctx.save(); ctx.translate(F.pose.at + i * (14 + 22 * EASE.out(u)) - 6, -2 - 3 * u); ctx.scale(1 + u * 1.4, 1 + u * 0.8); part(ctx, fimg, fxm, "dust", 0, 0, 0); ctx.restore(); } ctx.globalAlpha = 1; });
        }
      }
    }
    ctx.restore();
  };
  // The framing camera. While a film plays it keeps both fighters whole and as large as the hall allows: wide while
  // they stand apart, close when one has crossed the boards. The feet stay on one line, so nothing under them moves.
  // At a match's end it holds a little nearer on the two. Returns the scale and the pivot on the ground line.
  Scene.prototype._frame = function (L, c, shE, lean) {
    const P = this.F.P, A = this.F.A, mid = (L.px + L.ax) / 2, room = 2 * Math.min(mid, L.W - mid);
    const dt = clamp(this.time - (this._ft == null ? this.time : this._ft), 0, 120); this._ft = this.time;
    const done = (F) => F.held === "win" || F.held === "ko";
    const bx = (F) => F.backx ? clamp(F.backx, 31, 60) : 31, wide = (bx(A) - bx(P)) / 2 * L.k;      // a broad painted fighter is framed whole: its back counts
    let tz = 1, tm = mid, td = 0;
    if (P.meta && A.meta && P.pose && A.pose && shE > 0) {      // on the moor the two fill the picture, and the camera goes with one who is driven back
      const xp = L.px + P.pose.at * L.k, xa = L.ax - A.pose.at * L.k, span = Math.abs(xa - xp) + (bx(P) + bx(A)) * L.k;
      tz = 1 + (clamp(room / span, 1, L.W > L.H ? 1.24 : 1.3) - 1) * shE; tm = mid + ((xp + xa) / 2 + wide - mid) * shE;
    } else if (P.meta && A.meta && P.pose && A.pose) {
      const live = c && !c.shadow, end = !c && done(P) && done(A);
      if (live || end) {
        const xp = L.px + P.pose.at * L.k, xa = L.ax - A.pose.at * L.k, span = Math.abs(xa - xp) + (L.W > L.H ? 116 : 104) * L.k;
        const top = Math.max(1, (L.gy - 6) / (104 * L.k));      // never so near that a raised blade leaves the top
        tz = clamp(room / span, 1, Math.min(end ? Math.min(1.16, Math.max(1, (L.gy - (L.top || 0)) / (98 * L.k))) : 1.4, top));      // the held end never lifts a head behind the names above the stage
        if (live && c.impact) tz = Math.max(tz, Math.min(top, Math.max(1, room / (Math.abs(xa - xp) + (bx(P) + bx(A) + 10) * L.k)), 1 + (L.W > L.H ? 0.12 : 0.34) * clamp(this.ct / Math.max(1, c.impact - 90), 0, 1) * clamp((c.len - this.ct) / 260, 0, 1)));      // upright the stage takes the screen for the beat of the blow: the two grow as they close
        if (live && L.W <= L.H && !(c.last && this.ct > c.impact)) td = L.H * 0.085 * clamp(this.ct / 140, 0, 1) * clamp((c.len - 360 - this.ct) / 200, 0, 1);      // and it comes down over the wheel, which sinks away under it
        if (live && c.kind === "tie") tz = Math.max(tz, Math.min(top, Math.max(1.05, room / (Math.abs(xa - xp) + (bx(P) + bx(A) + 4) * L.k)), 1 + 0.2 * clamp((this.ct - c.impact + 150) / 150, 0, 1)));      // the crash of two equal blades is seen close
        tz += lean || 0;
        if (live && !c.last && this.ct > c.len - 360) tz = 1;      // the camera is home again as the film ends, so both stand whole for the next pick
        tm = mid + ((xp + xa) / 2 + wide - mid) * clamp((tz - 1) / 0.1, 0, 1);
      }
    }
    if (this._fz == null) { this._fz = 1; this._fm = mid; }
    if (Math.abs(this._fmid - mid) > 0.5) { this._fm += mid - (this._fmid || mid); } this._fmid = mid;      // a turned phone: the pan follows the new middle
    const a = 1 - Math.exp(-dt / (tz > this._fz ? 125 : shE > 0 ? 130 : 230));
    this._fz += (tz - this._fz) * a; this._fm += (tm - this._fm) * a; this._fd = (this._fd || 0) + (td - (this._fd || 0)) * (1 - Math.exp(-dt / 150)); if (td === 0 && this._fd < 0.4) this._fd = 0;
    if (Math.abs(this._fz - 1) < 0.0006 && tz === 1) { this._fz = 1; this._fm = mid; }
    const z = this._fz, m = this._fm;
    let y = L.gy;
    if (L.W > L.H && L.top != null && z > 1.0005) {      // sideways the names lie over the hall's top: the picture grows downward from the heads, as far as the feet allow
      const T = L.top + 2, hy = L.gy - 100 * L.k;
      y = clamp((hy * z - T) / (z - 1), Math.min(T, L.gy), L.gy); y = Math.max(y, Math.min(L.gy, (L.gy * z - (L.H - 4 - 9 * L.k)) / (z - 1)));
    }
    return { z, y, x: z > 1.0005 ? clamp((mid - m * z) / (1 - z), 0, L.W) : mid, drop: this._fd || 0 };      // the pivot stays on the screen, so the hall's edge never shows
  };
  // where the two blades cross (screen px); with a beast in the lock, where blade meets paw; else the moon's middle
  Scene.prototype._cross = function (L) {
    const M = this.A.moor && this.A.moor[L.W > L.H ? "side" : "up"], mid = (L.px + L.ax) / 2, dflt = [mid, L.gy + (M ? M.moonY : -100) * L.k];
    const P = this.F.P, A = this.F.A; if (!P.tip || !A.tip || !P.pose || !A.pose) return dflt;
    const w = (F, v) => [F.side === "P" ? L.px + v[0] * L.k : L.ax - v[0] * L.k, L.gy + v[1] * L.k];
    if (!P.grip || !A.grip) {
      const Bl = P.grip ? P : A.grip ? A : null, Ot = Bl === P ? A : P, q = w(Ot, Ot.tip); if (!Bl) { const a = w(P, P.tip); return [(a[0] + q[0]) / 2, (a[1] + q[1]) / 2]; }
      const a = w(Bl, Bl.grip), b = w(Bl, Bl.tip), dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy), 0.25, 0.95);
      return [a[0] + dx * t, a[1] + dy * t];
    }
    const a = w(P, P.grip), b = w(P, P.tip), c = w(A, A.grip), d = w(A, A.tip), den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
    if (Math.abs(den) < 1e-3) return dflt;
    const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den; if (t < 0.05 || t > 1.2) return dflt;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  // the moor: it opens from the hall's own moon outward, the way a held breath lets go
  Scene.prototype._moor = function (ctx, L, e) {
    const M = this.A.moor && this.A.moor[L.W > L.H ? "side" : "up"], im = M && this.A.img[M.file]; if (!im) return false;
    const k = L.k, mid = (L.px + L.ax) / 2, cy = L.gy + M.moonY * k, s = k / M.ppu;
    const far = Math.hypot(Math.max(mid, L.W - mid), Math.max(cy, L.H - cy)) + 6, rr = far * EASE.in(e);
    ctx.save(); if (e < 1) { ctx.beginPath(); ctx.arc(mid, cy, rr, 0, TAU); ctx.clip(); }
    ctx.globalAlpha = clamp(e * 4, 0, 1); ctx.fillStyle = "#0C0E13"; ctx.fillRect(0, 0, L.W, L.H);
    ctx.drawImage(im, mid - M.cx * s, cy - M.cy * s, M.w * s, M.h * s); ctx.restore();
    if (e < 1) { ctx.save(); ctx.globalAlpha = (1 - e) * 0.5; ctx.strokeStyle = "#EEE8D6"; ctx.lineWidth = (0.6 + 2.4 * (1 - e)) * k; ctx.beginPath(); ctx.arc(mid, cy, rr, 0, TAU); ctx.stroke(); ctx.restore(); }
    return true;
  };
  // one off-screen picture of a fighter per frame: the body, its mirror and the shadow play all copy it
  Scene.prototype._layer = function (F, L, opts) {
    const r = L.dpr || 1, k = L.k * r, bx = F.box, wU = bx ? bx[0] : 196, hU = bx ? bx[1] : 150, cxU = bx ? bx[2] : 78, cyU = bx ? bx[3] : 132;
    if (!F.cv || F.cvk !== k) { F.cv = this.A.canvas(Math.ceil(wU * k), Math.ceil(hU * k)); F.cvk = k; }
    const g = F.cv.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, F.cv.width, F.cv.height);
    const dir = (F.side === "P" ? 1 : -1) * (F.pose.fl >= 0.5 ? -1 : 1), cx = (dir > 0 ? cxU : wU - cxU) * k;
    g.translate(cx, cyU * k); g.scale(dir * k, k); g.translate(-F.pose.at, 0);
    this._fighter(g, F);
    if (F.body === "sheet" && !opts.black) {      // the hall's own night on a painted pose: moonlit above, sunk in the dark of the boards below
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop";
      const gr = g.createLinearGradient(0, (cyU - (F.meta.tall || 62) * 1.05) * k, 0, cyU * k); gr.addColorStop(0, "rgba(16,24,56,0.0)"); gr.addColorStop(0.5, "rgba(14,20,48,0.16)"); gr.addColorStop(1, "rgba(9,12,30,0.44)");
      g.fillStyle = gr; g.fillRect(0, 0, F.cv.width, F.cv.height); g.globalCompositeOperation = "source-over";
    }
    if (F.pose.ink > 0.01 && !opts.black) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(9,12,21," + clamp(F.pose.ink * 1.9, 0, 1) + ")"; g.fillRect(0, 0, F.cv.width, F.cv.height); g.globalCompositeOperation = "source-over"; }
    if (opts.black) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#0A0D16"; g.fillRect(0, 0, F.cv.width, F.cv.height); g.globalCompositeOperation = "source-over"; }
    return { cv: F.cv, r, cx, cy: cyU * k };
  };

  // the cast's own colour: the shared body's own-coloured cloth (or stone) takes the fighter's hue, its light and line stay
  function tinted(A, base, own) {
    const key = base.file + "|" + own; if (A.img[key]) return key;
    const im = A.img[base.file]; if (!im || !A.canvas) return null;
    try {
      const w = im.width, h = im.height, cv = A.canvas(w, h), g = cv.getContext("2d"); g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, w, h), px = d.data, m = A.canvas(w, h), mg = m.getContext("2d"), md = mg.createImageData(w, h), o = md.data;
      const R = parseInt(own.slice(1, 3), 16), G = parseInt(own.slice(3, 5), 16), Bl = parseInt(own.slice(5, 7), 16), blade = base.body === "blade";
      for (let i = 0; i < px.length; i += 4) {
        const r = px[i], gg = px[i + 1], b = px[i + 2], a = px[i + 3]; if (!a) continue;
        const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
        const sc = blade ? (r - Math.max(gg, b) * 1.45) / 40 : Math.min((50 - (mx - mn)) / 16, (mx - 80) / 30);
        if (sc <= 0) continue; o[i] = R; o[i + 1] = G; o[i + 2] = Bl; o[i + 3] = a * Math.min(1, sc) * (blade ? 1 : 0.5);   // stone keeps half its stone
      }
      mg.putImageData(md, 0, 0);
      g.globalCompositeOperation = "color"; g.drawImage(m, 0, 0); g.globalCompositeOperation = "source-over";
      A.img[key] = cv; return key;
    } catch (e) { return null; }
  }
  // a fighter not yet redrawn wears the nearest finished body (four legs, or upright with a blade)
  const FOUR = "komainu komainucub shisa kirin baku bakucalf nue spectraldog tidelion toranokami moondeer shachihoko tsuchinoko mizuchi seaserpent mukade tsuchigumo jorogumo";
  function fallback(id) { return (" " + FOUR + " ").indexOf(" " + id + " ") >= 0 ? "komainu" : "ronin"; }
  const api = { Scene, build, warp, fit, defaultLayout, hallOf, POSES, full, trackAt, KIND, fallback, SCHOOLS, SCHOOL_OF, SPR };

  /* ---------------- the browser half: one canvas over the hall, a clock, the loading */
  if (typeof document !== "undefined" && typeof window !== "undefined") {
    const B = { scene: null, cv: null, ctx: null, ready: false, on: false, L: null, last: 0, raf: 0, timers: [], done: null, rects: null, reduced: false, placeEl: null, sfx: null };
    const V = "1";   // bump when a baked file changes: every address carries it
    function img(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
    api.load = function (base) {
      if (B.loading) return B.loading;
      base = base || "art/ink/";
      B.loading = Promise.all([fetch(base + "bodies.json?v=" + V).then((r) => r.json()), fetch(base + "hall.json?v=" + V).then((r) => r.json()), fetch(base + "cast.json?v=" + V).then((r) => r.json()).catch(() => null), fetch(base + "poses.json?v=" + V).then((r) => r.json()).catch(() => null)]).then(([bodies, halls, cast, poses]) => {
        const files = Object.keys(bodies).map((k) => bodies[k].file);
        return Promise.all(files.map((f) => img(base + f + "?v=" + V))).then((ims) => {
          const im = {}; files.forEach((f, i) => (im[f] = ims[i]));
          if (halls && halls.moor) for (const w of ["up", "side"]) { const mf = halls.moor[w] && halls.moor[w].file; if (mf) img(base + mf + "?v=" + V).then((i) => { im[mf] = i; }).catch(() => {}); }
          B.assets = { bodies, halls, cast, poses, moor: halls && halls.moor, img: im, base, v: V, canvas: (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; } };
          B.scene = new Scene(B.assets); B.ready = true;
          if (B.pending) { B.pending.forEach((fn) => fn()); B.pending = null; }
          return true;
        });
      }).catch(() => { B.failed = true; return false; });
      return B.loading;
    };
    const whenReady = (fn) => { if (B.ready) fn(); else (B.pending = B.pending || []).push(fn); };
    api.active = () => !!(B.on && B.cv && B.ctx && !B.failed);
    api.attach = function (canvas, o) {
      o = o || {}; if (!canvas || !canvas.getContext) return false;
      const ctx = canvas.getContext("2d"); if (!ctx || typeof requestAnimationFrame !== "function") return false;
      B.cv = canvas; B.ctx = ctx; B.on = true; B.rects = o.rects || null; B.placeEl = o.place || null; B.sfx = o.sfx || null;
      api.load(o.base); api.resize();
      if (!B.listening) { B.listening = true; window.addEventListener("resize", api.resize); window.addEventListener("orientationchange", () => setTimeout(api.resize, 250)); }
      if (!B.raf) B.raf = requestAnimationFrame(tick);
      return true;
    };
    api.resize = function () {
      if (!B.cv) return;
      const W = window.innerWidth, H = window.innerHeight, dpr = Math.min(2.5, window.devicePixelRatio || 1);
      if (B.cv.width !== Math.round(W * dpr) || B.cv.height !== Math.round(H * dpr)) { B.cv.width = Math.round(W * dpr); B.cv.height = Math.round(H * dpr); }
      B.W = W; B.H = H; B.dpr = dpr; B.L = null;
    };
    function layout() {
      const halls = B.assets && B.assets.halls, side = B.W > B.H, hall = hallOf(halls, B.place, side);
      let L = null; const r = B.rects && B.rects();
      if (r && r.p && r.a && r.p.width > 0) {
        const fh = r.p.height * (r.grow || 1.0), k = side ? fh / 100 : Math.min(fh / 100, B.W / 176);      // upright the hall may rise well above the two: their size is set by the width they must share
        let sh = r.shift || (side ? B.W * 0.028 : 0); if (!side) sh = clamp(((r.a.left + r.a.width * 0.5) - (r.p.left + r.p.width * 0.5) - 102 * k) / 2, -30, 60);   // upright the two stand as far apart as the screen lets them stay whole: a lunge needs boards to cross
        L = fit(B.W, B.H, r.p.left + r.p.width * 0.5 + sh, r.a.left + r.a.width * 0.5 - sh, r.p.bottom, k, hall); L.top = r.p.top;
      } else L = defaultLayout(B.W, B.H, halls, B.place);
      L.dpr = B.dpr; L.side = side;
      const top = Math.round(L.gy + 13 * L.k); if (B.sealTop !== top) { B.sealTop = top; document.documentElement.style.setProperty("--sealtop", top + "px"); }
      if (B.placeEl && L.hall && hall) {
        const st = B.placeEl.style, url = "url('" + B.assets.base + ((hall.files && hall.files[B.place]) || hall.file) + "?v=" + B.assets.v + "')";
        if (B.placeUrl !== url) { st.backgroundImage = url; B.placeUrl = url; skyAbove(B.placeEl, url.slice(5, -2)); }
        st.backgroundSize = L.hall.w.toFixed(1) + "px " + L.hall.h.toFixed(1) + "px"; st.backgroundPosition = L.hall.x.toFixed(1) + "px " + L.hall.y.toFixed(1) + "px";
      }
      return L;
    }
    // the camera lowers the painting while a blow plays: a few broad tones of its own top edge carry the sky on above it
    function skyAbove(el, src) {
      const im = new Image(); im.onload = () => { try {
        const n = 7, c = document.createElement("canvas"); c.width = n; c.height = 1; const g = c.getContext("2d"); g.drawImage(im, 0, 0, im.width, Math.max(2, im.height * 0.01), 0, 0, n, 1);
        const d = g.getImageData(0, 0, n, 1).data, t = []; for (let i = 0; i < n; i++) t.push("rgb(" + d[i * 4] + "," + d[i * 4 + 1] + "," + d[i * 4 + 2] + ")");
        el.style.setProperty("--above", "linear-gradient(90deg," + t.join(",") + ")");
      } catch (e) {} }; im.src = src;
    }
    api.relayout = () => { B.L = null; };
    // the night beyond the open screens: "" (clear), "snow", "ember" or "mist". The hall itself is the same picture's twin.
    api.setPlace = (name) => { name = name || ""; if (B.place !== name) { B.place = name; B.L = null; } whenReady(() => { B.assets.place = name; }); };
    api.place = () => B.place || "";
    api.shadow = (on) => whenReady(() => { if (B.reduced && on) return; B.scene.shadow(!!on); });
    function tick(now) {
      B.raf = requestAnimationFrame(tick);
      if (!B.ready || !B.on || document.hidden) { B.last = now; return; }
      if (B.live) { const T = B.live, dtl = Math.min(100, now - (T.last || now)); T.last = now; T.acc += dtl;
        if (!T.cv.isConnected || B.reduced) B.live = null;
        else if (T.cv.offsetParent && (T.n++ & 1)) { T.S.step(Math.min(100, T.acc)); T.acc = 0; const x = T.ctx; x.setTransform(T.dpr, 0, 0, T.dpr, 0, 0); x.clearRect(0, 0, T.w, T.h); T.S.draw(x, T.L, { still: true }); } }
      const ms = Math.min(B.scene.clip || B.scene.shade !== B.scene.shadeTo ? 250 : 50, now - (B.last || now)); B.last = now;   // a film keeps to the clock even when frames drop
      if (!B.L || (B.tickN = (B.tickN || 0) + 1) % 30 === 0) B.L = layout();
      if (B.swap && !B.scene.clip) {      // a painting that arrived: it steps in between films, never in the middle of one
        for (const sd in B.swap) { const F = B.scene.F[sd], st = F.st, held = F.held; if (B.want[sd] !== B.swap[sd] || !B.scene.setFighter(sd, B.swap[sd])) continue; if (held) B.scene.hold(sd, held); else if (st != null) B.scene.stance(sd, st); B.scene.F[sd].tw = 1; }
        B.swap = null;
      }
      const t0 = B.meter ? performance.now() : 0, gap = now - (B.prev || now); B.prev = now;
      if (B.reduced) B.scene.snap();
      B.scene.step(B.reduced ? 0 : ms);
      const c = B.ctx; c.setTransform(B.dpr, 0, 0, B.dpr, 0, 0); c.clearRect(0, 0, B.W, B.H);
      B.scene.draw(c, B.L, {});
      if (B.meter) {      // the frame time readout (the page opened with ?ft=1): what the film's own drawing costs and the longest wait between two frames, over the last sixty frames
        const M = B.meter, d = performance.now() - t0; M.n++; M.sum += d; if (d > M.max) M.max = d; if (gap > M.gap) M.gap = gap; if (B.scene.clip) { M.fn++; if (gap > M.fgap) M.fgap = gap; }
        if (M.n >= 60) { M.el.textContent = "draw " + (M.sum / M.n).toFixed(1) + " worst " + M.max.toFixed(0) + " | frame " + M.gap.toFixed(0) + (M.fn ? " | film " + M.fgap.toFixed(0) : "") + " ms"; M.n = 0; M.sum = 0; M.max = 0; M.gap = 0; M.fn = 0; M.fgap = 0; }
      }
      { const c = B.scene.clip, f = !!(c && !c.shadow && c.kind !== "bind" && B.scene.ct < c.len - 330 && !B.reduced); if (B.filmOn !== f) { B.filmOn = f; if (document.body) document.body.classList.toggle("film", f); } }      // while a blow is played the wheel and the page's words sink and dim: the stage owns the screen
      { const m = B.scene.shade > 0.02; if (B.moorOn !== m) { B.moorOn = m; if (document.body) document.body.classList.toggle("moor", m); } }      // the page's words stand back for as long as the moor is in view
      if (B.placeEl) { const cam = B.scene.cam, t = cam ? "translate(" + cam.x + "px," + (cam.y + (cam.dy || 0)) + "px) scale(" + cam.s + ") translate(" + -cam.x + "px," + -cam.y + "px)" : ""; if (B.camT !== t) { B.placeEl.style.transform = t; B.camT = t; } }
    }
    api.setReduced = (v) => { B.reduced = !!v; };
    // ?ft=1 puts a small line of numbers in the corner, for judging the film on a real phone; it is never on otherwise
    api.meter = function () {
      if (B.meter || typeof document === "undefined") return; const el = document.createElement("div");
      el.style.cssText = "position:fixed;left:50%;top:1px;transform:translateX(-50%);z-index:99;padding:1px 6px;border-radius:4px;background:#000c;color:#E8E0CC;font:10.5px/1.3 monospace;white-space:nowrap;pointer-events:none"; el.textContent = "measuring";
      document.body.appendChild(el); B.meter = { el, n: 0, sum: 0, max: 0, gap: 0, fn: 0, fgap: 0 };
    };
    // a fighter's six painted poses are fetched when it is first needed: the two of a duel, never the whole cast
    function need(id) {
      const P = B.assets.poses && B.assets.poses[id]; if (!P || B.assets.img[P.file]) return Promise.resolve(!!P);
      if (!P.wait) P.wait = img(B.assets.base + P.file + "?v=" + V).then((i) => { B.assets.img[P.file] = i; return true; }).catch(() => { P.wait = null; return false; });
      return P.wait;
    }
    api.setFighter = (side, id) => whenReady(() => {
      B.want = B.want || {}; B.want[side] = id;
      const P = B.assets.poses && B.assets.poses[id], F = B.scene.F[side];
      if (!P || B.assets.img[P.file]) { B.scene.setFighter(side, id); if (!B.reduced) B.scene.enter(side, side === "A" ? 180 : 0); return; }
      F.meta = null; F.list = null; F.id = id; F.body = "blade"; F.core = null; F.tip = null; F.grip = null;      // not on the boards until its painting is here; the stand-in only if that takes long
      const late = setTimeout(() => { if (B.want[side] === id && !B.scene.F[side].meta) B.scene.setFighter(side, id); }, 1500);
      need(id).then((ok) => { clearTimeout(late); if (B.want[side] !== id) return; if (!ok) { if (!B.scene.F[side].meta) B.scene.setFighter(side, id); return; } (B.swap = B.swap || {})[side] = id; });
    });
    api.stance = (side, n) => whenReady(() => B.scene.stance(side, n));
    api.hold = (side, name) => whenReady(() => B.scene.hold(side, name));
    function clear() { B.timers.forEach(clearTimeout); B.timers = []; }
    // play the round's film. Resolves by the clock, never by frames: a hidden tab still ends on time.
    api.play = function (pPick, aPick, outcome, o) {
      o = o || {};
      if (!B.ready || B.reduced) {     // not loaded, or reduced motion: a still reveal
        if (B.ready) { B.scene.finish(); }
        if (o.onImpact) o.onImpact();
        return Promise.resolve();
      }
      clear(); if (B.done) { const d = B.done; B.done = null; d(); }
      const clip = B.scene.play(pPick, aPick, outcome, o);
      return new Promise((resolve) => {
        let hit = false; const impact = () => { if (hit) return; hit = true; if (o.onImpact) o.onImpact(); };
        const end = () => { if (!B.done) return; B.done = null; clear(); impact(); B.scene.finish(); resolve(); };
        B.done = end;
        B.timers.push(setTimeout(impact, clip.impact), setTimeout(end, clip.len));
        clip.snd.forEach((s) => B.timers.push(setTimeout(() => { if (B.sfx) B.sfx(s.c); }, s.t)));
      });
    };
    // one still of a fighter in a pose, for the title and the result (its own small canvas, no clock)
    api.still = function (cv, id, pose, o) {
      o = o || {};
      whenReady(() => need(id).then(() => { try {
        const S = new Scene(B.assets); if (!cv || !cv.getContext || !S.setFighter("P", id)) return;
        const F = S.F.P; F.to = full(F.body, pose || "idle"); F.from = F.to; F.tw = 1; F.pose = F.to; S.step(16); S.step(16);
        const dpr = Math.min(2.5, window.devicePixelRatio || 1), w = cv.clientWidth || 220, h = cv.clientHeight || 230;
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
        const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
        const k = (h * (o.tall || 0.8)) / (F.body === "sheet" ? Math.max(96, F.meta.tall * 1.2) : F.body === "beast" ? 78 : 122);
        const L = { W: w, H: h, px: w * (o.x || 0.45), ax: w * 4, gy: h * (o.ground || 0.86), k, dpr };
        S.draw(ctx, L, { still: true });
        B.live = o.live && !B.reduced ? { cv, S, ctx, L, w, h, dpr, acc: 0, n: 0 } : (B.live && B.live.cv === cv ? null : B.live);      // the title's fighter breathes and his cloth moves for as long as the title shows
        if (B.live && B.live.cv === cv) S.wind = 0.2;
      } catch (e) {} }));
    };
    api.skip = function () { if (B.done) { B.done(); return true; } return false; };
    api.playing = () => !!B.done;
    api._B = B;
  }

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Film = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
