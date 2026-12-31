/* Every number that decides how a jump, a landing and a slide feel, in one place. */
export const FEEL = {
  // camera
  zoom: 1.27, camRate: 5, lead: 0.42, airZoom: 0.05,
  // shake: one trauma number, squared, on slow sines
  shakeMax: 9, shakeFall: 1.6, shakeLand: [0.08, 0.16, 0.28, 0.4], shakeHard: 0.2, shakeHit: 0.25,
  // landing, by seconds in the air
  airSteps: [0.22, 0.38, 0.55], dust: [5, 9, 15, 22],
  squash: 0.3, squashT: 0.15,
  pushBase: 14, pushAir: 62, pushMax: 58, pushT: 0.45,
  crooked: 0.5, crookedLoss: 0.84,
  wobble: 1, wobbleFall: 1.25, wobbleCalm: 1.1, wobbleSwing: 0.95, wobbleRate: 21, airSteer: 0.4,
  // slide: how fast the tyres pull the bike back into line, per second
  grip: 11, gripHeld: 6.5, gripWet: 0.62, gripSand: 0.75, gripOff: 0.7, slideHoldAt: 0.62, slideHoldSpeed: 150,
  slipMark: 34, slipRoost: 26, slipSound: 22,
};
export const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const shake = { t: 0, add(v) { this.t = Math.min(1, this.t + v); } };
export function airStep(air) { const a = FEEL.airSteps; return air < a[0] ? 0 : air < a[1] ? 1 : air < a[2] ? 2 : 3; }
