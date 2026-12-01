/* SUNSTRAY engine: AGE AND WEATHER. Pure functions of (cat, age in days, temperature). Needs genome.js, pheno.js.
   appearance(cat, ageDays, tempC) -> what to show at that age in that weather. tempC is the caller's average of the
   local temperature over the last 4 to 8 weeks (a coat grows slowly; the report's advice), or undefined for "mild". */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./genome.js'), require('./pheno.js'));
  else root.SUNSTRAY = Object.assign(root.SUNSTRAY || {}, factory(root.SUNSTRAY, root.SUNSTRAY));
})(typeof self !== 'undefined' ? self : this, function (G, P) {
  'use strict';
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ramp = (x, a, b) => clamp((x - a) / (b - a), 0, 1);
  const smooth = t => t * t * (3 - 2 * t);
  /* stages: newborn (eyes closed in real kittens for about the first 10 days), kitten, youngster, adult, senior */
  const STAGES = [['newborn', 0], ['kitten', 14], ['youngster', 120], ['adult', 365], ['senior', 365 * 11]];
  function stageOf(ageDays) { let s = STAGES[0][0]; for (const [n, d] of STAGES) if (ageDays >= d) s = n; return s; }
  function appearance(cat, ageDays, tempC, pIn) {
    const p = pIn || P.pheno(cat), age = Math.max(0, ageDays || 0), seed = cat.seed || cat.id || '', u = w => G.seedU(seed, w);
    const out = { stage: stageOf(age), ageDays: age };
    // size: a kitten is small; full size around a year (simplified growth curve)
    out.size = .25 + .75 * smooth(ramp(age, 0, 365));
    // EYES: every kitten is born with blue eyes; the adult colour comes in between about 6 and 12 weeks.
    // This cat's own timing comes from its seed: the change starts at 35 to 56 days and takes 28 days.
    const start = 35 + Math.round(21 * u('eyechange')), adult = p.eyes;
    const mix = adult === 'blue' ? 1 : smooth(ramp(age, start, start + 28));
    out.eyes = { adult: p.odd ? 'odd' : adult, shown: mix >= 1 ? (p.odd ? 'odd' : adult) : mix <= 0 ? 'blue' : 'changing', adultShare: mix, open: age >= 10 };
    // GHOST STRIPES: many solid kittens show faint tabby markings that fade (widely reported, no primary paper:
    // the seed decides whether this kitten shows them, about 3 in 5, and they fade by about 8 months).
    const solidShown = !p.lucid && !p.white && !p.showTabby;
    out.ghost = solidShown && u('ghostshow') < .6 ? +(.35 * (.5 + .5 * u('ghost')) * (1 - smooth(ramp(age, 0, 240)))).toFixed(3) : 0;
    // COLOURPOINT: a heat-sensitive enzyme. Born nearly white (the womb is warm), points come in over the first weeks
    // and darken with age; cold darkens the body too. extremities and body are 0 (no pigment) to 1 (full colour).
    out.points = null;
    if (p.showCp) {
      const base = { point: [.05, .30], mink: [.30, .55], sepia: [.60, .82] }[p.showCp];   // body at birth+points-in, body by age 4
      const cold = tempC === undefined || tempC === null ? 0 : clamp((18 - tempC) / 28, 0, 1);   // 18 C or warmer: no extra; -10 C: full extra
      const ext = smooth(ramp(age, 3, 60)) * (.85 + .15 * smooth(ramp(age, 60, 730)));
      const bodyAge = base[0] + (base[1] - base[0]) * smooth(ramp(age, 90, 365 * 4));
      out.points = { extremities: +ext.toFixed(3), body: +clamp(bodyAge * smooth(ramp(age, 0, 60)) + .25 * cold * smooth(ramp(age, 30, 120)), 0, 1).toFixed(3), cold: +cold.toFixed(3) };
    }
    // AMBER: amber kittens are born dark and turn warm apricot over their first year or so.
    out.amber = p.showAmber ? +smooth(ramp(age, 42, 540)).toFixed(3) : null;
    // coat: a kitten coat is short and soft; longhair comes in over the first year; cold weather thickens the coat a little
    out.coatLength = p.long ? +(.35 + .65 * smooth(ramp(age, 30, 365))).toFixed(3) : +(.6 + .4 * smooth(ramp(age, 30, 180))).toFixed(3);
    out.winterCoat = tempC === undefined || tempC === null ? 0 : +clamp((12 - tempC) / 20, 0, 1).toFixed(3);
    return out;
  }
  return { STAGES, stageOf, appearance };
});
