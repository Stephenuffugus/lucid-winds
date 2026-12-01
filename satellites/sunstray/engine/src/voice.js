/* SUNSTRAY engine: VOICE. Pure numbers a synthesizer can use for a cat's meow and purr. No audio code. Needs genome.js, pheno.js.
   In this game the voice is inherited (four small additive sets: pitch, call length, trill, rasp) AND individual (the seed
   nudges every number, as real purrs and meows are individual: Russo, Schild and Knornschild 2025). Real voice inheritance is
   unknown: the report says not to claim it as fact, so screens should word it "in this game". Kittens are higher and shorter.
   Hz and ms ranges are design values inside commonly reported ranges (meows roughly 400 to 1,000 Hz, purrs around 25 Hz);
   see NOTES "facts to check". */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./genome.js'), require('./pheno.js'));
  else root.SUNSTRAY = Object.assign(root.SUNSTRAY || {}, factory(root.SUNSTRAY, root.SUNSTRAY));
})(typeof self !== 'undefined' ? self : this, function (G, P) {
  'use strict';
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = t => t * t * (3 - 2 * t);
  function voice(cat, ageDays, pIn) {
    const p = pIn || P.pheno(cat), t = p.traits, s = cat.seed || cat.id || '', j = (w, amt) => 1 + (G.seedU(s, 'voice/' + w) * 2 - 1) * amt;
    const kit = 1 - smooth(clamp((ageDays === undefined ? 400 : ageDays) / 180, 0, 1));   // 1 at birth, 0 from six months
    const big = (t.build - 3) / 3;                                                           // -1 very slim .. +1 very stocky
    const pitchHz = (420 + 90 * t.pitch) * j('pitch', .06) * (1 - .05 * big) * (1 + .55 * kit);
    const lengthMs = (450 + 150 * t.length) * j('length', .1) * (1 - .45 * kit);
    const trillChance = t.trill / 4 * (1 - .5 * kit);
    return {
      meow: {
        pitchHz: Math.round(pitchHz),                                   // the starting fundamental
        glideSemitones: +(2 + 3 * G.seedU(s, 'voice/glide') + .5 * t.pitch + 1.5 * kit).toFixed(2),   // rise, then fall back below the start
        peakAt: +(.25 + .2 * G.seedU(s, 'voice/peak')).toFixed(3),     // share of the call where the pitch peaks
        lengthMs: Math.round(lengthMs),
        trillRateHz: t.trill ? +((18 + 2 * t.trill) * j('trill', .08)).toFixed(1) : 0,   // the rolled "brrrp" of a greeting
        trillChance: +trillChance.toFixed(3),                          // chance a greeting is a trill instead of a meow
        roughness: +clamp((.05 + .17 * t.rasp) * j('rasp', .25), 0, .85).toFixed(3),   // 0 clear .. 1 hoarse (noise and jitter)
        loudness: +clamp(.55 + .1 * (t.chat - 2) + .05 * big - .2 * kit, .2, 1).toFixed(3),
      },
      purr: {
        rateHz: +((25.5 - 1.2 * big) * j('purr', .08) * (1 + .1 * kit)).toFixed(2),   // the purr's pulse rate
        cycleMs: Math.round(2100 * j('breath', .12) * (1 - .3 * kit)),                // one breath in and out
        inhaleShare: +(.42 + .08 * G.seedU(s, 'voice/inhale')).toFixed(3),
        roughness: +clamp(.3 + .08 * t.rasp + (G.seedU(s, 'voice/purrgrit') - .5) * .2, 0, 1).toFixed(3),
        loudness: +clamp(.35 + .08 * (t.cuddle - 2), .1, .8).toFixed(3),
      },
      chatty: +(t.chat / 4).toFixed(3),                                 // how often the cat speaks up at all
      kitten: +kit.toFixed(3),
    };
  }
  return { voice };
});
