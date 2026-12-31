/* What stands in the shed and what hangs on its hooks. A ride is the base the bike parts go on top of; gear is what you wear.
   No ride is best everywhere: tools/ride_table.mjs races every ride on every track and prints the table kept in PLAY.md. */
import { S } from './state.js';

/* top, accel, steer: added to the first bike's 285, 190, 2.55. land: softer landings. slide: how hard the tyres bite (1 = the
   first bike). mud: speed kept in mud, sand and off the track. mass: who moves when two riders touch. body: outline width.
   eng: the engine's voice (hz at rest, rise with speed, wave, putter = chops a beat, tone = brightness). */
export const RIDES = [
  { id: 'pup', name: 'Dust Pup', line: 'The first one. Good at everything.', price: 0, top: 0, accel: 0, steer: 0, land: 0, slide: 1, mud: 0, mass: 1, eng: [48, 118, 'sawtooth', .25, 340] },
  { id: 'peanut', name: 'Peanut', line: 'Tiny wheels, turns on a coin.', price: 1800, top: -27, accel: 60, steer: .55, land: -.05, slide: 1.15, mud: -.06, corner: .28, mass: .7, eng: [92, 190, 'square', .5, 620] },
  { id: 'basket', name: 'Bread Run', line: 'Old, bent, and never gives up.', won: 'races', need: 3, price: 0, top: 20, accel: -10, steer: .15, land: .5, slide: 1.05, mud: .22, corner: -.28, mass: 1.1, eng: [30, 74, 'square', .125, 240] },
  { id: 'doughnut', name: 'Doughnut', line: 'Fat tyres float over the mud.', price: 3200, top: 4, accel: 5, steer: -.05, land: .3, slide: 1.1, mud: .32, corner: -.12, mass: 1.2, eng: [40, 90, 'sawtooth', .25, 300] },
  { id: 'hopper', name: 'Sky Hopper', line: 'Long legs that love a big jump.', price: 4500, top: -5, accel: 5, steer: 0, land: .75, slide: .95, mud: .02, push: 1, air: .4, mass: .95, eng: [60, 150, 'sawtooth', .25, 480] },
  { id: 'trike', wide: 6, name: 'Three Toes', line: 'Slides wide and laughs about it.', price: 5200, top: -27, accel: 25, steer: .35, land: .15, slide: .86, mud: .2, corner: .16, mass: 1.25, eng: [44, 104, 'square', .25, 360] },
  { id: 'rocket', name: 'Low Rocket', line: 'Smooth ground and it is gone.', price: 6800, top: 15, accel: 0, steer: .2, land: -.3, slide: 1.12, mud: -.14, corner: -.02, mass: .85, eng: [80, 210, 'sawtooth', .5, 560] },
  { id: 'moon', name: 'Moon Wheels', line: 'Slow to wake, hard to catch.', price: 7600, top: 12, accel: -60, steer: -.3, land: .3, slide: .95, mud: .12, corner: -.08, mass: 1.05, eng: [34, 84, 'sawtooth', .125, 280] },
  { id: 'buddy', wide: 7, name: 'Buddy Boat', line: 'Your friend leans, you go round.', won: 'wins', need: 8, price: 0, top: -7, accel: -30, steer: .3, land: -.1, slide: 1.25, mud: -.02, corner: .22, mass: 1.7, eng: [36, 80, 'sawtooth', .25, 320] },
  { id: 'quad', wide: 8, name: 'Mud Moose', line: 'Four big feet, no worries.', price: 9000, top: 8, accel: 25, steer: -.1, land: .4, slide: 1.2, mud: .34, corner: -.17, push: .4, mass: 1.6, eng: [42, 96, 'square', .25, 380] },
  { id: 'mower', wide: 8, name: 'Grass Chomper', line: 'It cuts corners. Really.', price: 9900, top: -34, accel: 45, steer: .5, land: .1, slide: 1.3, mud: .32, corner: .22, mass: 1.7, eng: [26, 60, 'square', .125, 220] },
  { id: 'stretch', name: 'Long Weekend', line: 'A mile long and fast in a line.', price: 12000, top: 28, accel: 10, steer: -.45, land: .1, slide: .9, mud: 0, corner: -.2, mass: 1.3, eng: [28, 70, 'sawtooth', .125, 300] },
  { id: 'volt', name: 'Quiet Storm', line: 'No engine, all pull.', price: 15000, top: -9, accel: 160, steer: .1, land: .05, slide: 1.05, mud: -.05, corner: .04, mass: .95, eng: [180, 620, 'triangle', 0, 1500] },
  { id: 'buggy', wide: 9, name: 'Moon Buggy', line: 'Lands flat when others tumble.', price: 21000, top: 4, accel: 30, steer: .1, land: .7, slide: 1.2, mud: .3, corner: -.05, push: .5, sure: .5, mass: 1.6, eng: [52, 130, 'triangle', .25, 700] },
  { id: 'hover', name: 'Hover Bike', line: 'Never quite touches the ground.', price: 28000, top: 18, accel: 38, steer: .05, land: .5, slide: .88, mud: .4, corner: -.1, push: .3, air: .6, sure: .2, mass: .85, eng: [120, 360, 'triangle', .5, 1100] },
];
/* rivals bring something that likes the track: the best three from the ride table, by track. The first track gets easy ones */
export const SUITS = [['peanut', 'basket', 'pup'], ['buddy', 'rocket', 'basket'], ['moon', 'pup', 'volt'], ['stretch', 'trike', 'volt'], ['volt', 'hopper', 'pup'], ['buddy', 'trike', 'doughnut'], ['rocket', 'hopper', 'stretch'], ['mower', 'trike', 'peanut'], ['rocket', 'moon', 'pup'], ['peanut', 'volt', 'pup'], ['basket', 'doughnut', 'moon'], ['buddy', 'hopper', 'peanut'], ['rocket', 'pup', 'doughnut'], ['mower', 'buggy', 'buddy'], ['peanut', 'rocket', 'quad'], ['peanut', 'mower', 'rocket'], ['buddy', 'stretch', 'basket'], ['buddy', 'peanut', 'moon'], ['buddy', 'trike', 'volt'], ['buddy', 'rocket', 'peanut'], ['volt', 'peanut', 'pup'], ['rocket', 'volt', 'stretch'], ['rocket', 'buddy', 'peanut'], ['stretch', 'buddy', 'doughnut'], ['buddy', 'rocket', 'peanut'], ['buddy', 'rocket', 'moon'], ['peanut', 'buggy', 'trike'], ['volt', 'rocket', 'basket'], ['rocket', 'buddy', 'pup'], ['buddy', 'peanut', 'rocket'], ['moon', 'quad', 'pup'], ['buddy', 'volt', 'rocket'], ['doughnut', 'buggy', 'trike'], ['mower', 'moon', 'pup'], ['buddy', 'volt', 'rocket'], ['buddy', 'rocket', 'peanut'], ['hopper', 'pup', 'doughnut'], ['quad', 'volt', 'stretch'], ['volt', 'stretch', 'pup'], ['volt', 'hopper', 'pup'], ['buggy', 'hover', 'moon'], ['buggy', 'volt', 'buddy'], ['buggy', 'hopper', 'stretch'], ['hover', 'buddy', 'buggy'], ['buddy', 'rocket', 'hover'], ['hover', 'moon', 'stretch'], ['hopper', 'rocket', 'buddy'], ['peanut', 'hover', 'volt']];
/* how quick the rivals are on each track, so a clean ride on a fitting machine wins by a second or three (ride_table.mjs pace) */
export const PACE = [.99, 1.08, .97, .95, 1.10, 1.04, .97, .98, 1.04, 1.10, 1.10, 1.12, 1.19, 1.16, 1.25, 1.18, 1.18, 1.23, 1.19, 1.07, 1.13, 1.27, 1.27, 1.09, 1.09, 1.13, 1.19, 1.21, 1.15, 1.20, 1.17, 1.13, 1.17, 1.10, 1.19, 1.17, 1.11, 1.15, 1.10, 1.15, 1.22, 1.14, 1.12, 1.03, 1.18, 1.12, 1.10, 1.15];
export const rivalRide = (ti, j) => { const a = SUITS[ti] || SUITS[ti % 12]; return a[j % a.length]; };
export const rivalGear = (ti, j) => setGear(ti >= 40 && ti < 48 && j % 2 === 0 ? 'space' : ['farm', 'mech', 'rain', 'junk', 'snow', 'robot', 'night'][(ti * 3 + j * 2) % 7]);
export const rideById = id => RIDES.find(r => r.id === id) || RIDES[0];
export const rideOwned = r => S.G.rides.includes(r.id);
export const rideWonBy = r => r.won === 'races' ? 'WON BY RIDING ' + r.need + ' RACES' : r.won === 'wins' ? 'WON BY WINNING ' + r.need + ' RACES' : '';
/* rides given for riding; returns the ones that just arrived */
export function rideGifts() { const G = S.G, out = []; for (const r of RIDES) if (r.won && !rideOwned(r) && (G[r.won] || 0) >= r.need) { G.rides.push(r.id); out.push(r); } return out; }

/* ---------- gear ---------- */
export const SLOTS = [['helmet', 'HELMET'], ['goggles', 'GOGGLES'], ['jersey', 'JERSEY'], ['gloves', 'GLOVES'], ['boots', 'BOOTS'], ['chest', 'CHEST GUARD']];
/* what a piece does: k = the thing it helps, v = how much. t = the same in five words */
const E = {
  land: [.1, 'Lands a little softer.'], wipe: [.5, 'Mud wipes off sooner.'], wob: [.25, 'A wobble ends sooner.'], mud: [.04, 'Keeps going better in mud.'], steer: [.06, 'Turns a little quicker.'],
  brake: [.12, 'Slows down a bit harder.'], tough: [.14, 'Bumps push you less far.'], nitro: [.12, 'Nitro burns a little longer.'], cash: [.1, 'Cogs pay a little more.'], pull: [6, 'Pulls away a bit quicker.'], air: [.2, 'Turns better in the air.'], push: [.12, 'Landings push you for longer.'], sure: [.22, 'Crooked landings still count.'],
};
/* main, second colour, trousers, gloves, boots, goggles, pattern; hat = which drawn helmet; all = the whole set worn together */
export const SETS = [
  { id: 'mech', name: 'Garage Crew', hat: 0, c: ['#4F7FA3', '#F6C928', '#3F6786', '#C9C6BB', '#3A302A', '#2A2622'], all: 'pull', p: { helmet: ['Spanner Cap', 'pull', 600], goggles: ['Shop Goggles', 'wipe', 400], jersey: ['Blue Overalls', 'nitro', 700], gloves: ['Oily Gloves', 'steer', 500], boots: ['Toecap Boots', 'brake', 500] } },
  { id: 'farm', name: 'Barn Day', hat: 1, c: ['#C4512F', '#E3BE62', '#56708F', '#C99A3C', '#8A5A33', '#2A2622'], pat: 1, all: 'mud', p: { helmet: ['Straw Lid', 'air', 700], jersey: ['Check Shirt', 'mud', 900], gloves: ['Hay Gloves', 'steer', 700], boots: ['Barn Boots', 'mud', 900], chest: ['Bib Front', 'tough', 800] } },
  { id: 'rain', name: 'Puddle Jumper', hat: 2, c: ['#F2C230', '#3E6E78', '#3E6E78', '#3E6E78', '#D8392B', '#7FB3BF'], all: 'wipe', p: { helmet: ['Rain Hat', 'wipe', 900], goggles: ['Wiper Goggles', 'wipe', 800], jersey: ['Yellow Slicker', 'mud', 1200], gloves: ['Rubber Gloves', 'brake', 900], boots: ['Red Wellies', 'land', 1100] } },
  { id: 'snow', name: 'Snow Day', hat: 3, c: ['#BFE0EA', '#D8392B', '#5B7FA8', '#D8392B', '#EDF3F2', '#D8392B'], pat: 2, all: 'land', p: { helmet: ['Bobble Hat', 'land', 1200], goggles: ['Snow Goggles', 'wob', 1000], jersey: ['Puffy Jacket', 'tough', 1500], gloves: ['Red Mittens', 'steer', 1100], boots: ['Fluffy Boots', 'land', 1400] } },
  { id: 'night', name: 'Night Shift', hat: 4, c: ['#3A4854', '#E6F25A', '#2F3B46', '#E6F25A', '#2A2622', '#E6F25A'], pat: 3, all: 'nitro', p: { helmet: ['Lamp Lid', 'wob', 1700], goggles: ['Owl Goggles', 'air', 1500], jersey: ['Reflector Jacket', 'nitro', 2100], gloves: ['Glow Gloves', 'steer', 1600], chest: ['Bright Vest', 'tough', 1900] } },
  { id: 'junk', name: 'Scrap Yard', hat: 6, c: ['#8A7A5E', '#B5652F', '#6A5A44', '#A9A79C', '#5A4A3A', '#B5652F'], pat: 2, all: 'tough', p: { helmet: ['Saucepan', 'tough', 500], goggles: ['Bottle Goggles', 'cash', 600], jersey: ['Patch Jacket', 'cash', 900], boots: ['Odd Boots', 'brake', 700], chest: ['Tray Front', 'tough', 900] } },
  { id: 'robot', name: 'Box Bot', hat: 7, c: ['#C08A52', '#D8392B', '#A9A79C', '#A9A79C', '#A9A79C', '#2A2622'], pat: 4, all: 'wob', p: { helmet: ['Box Head', 'wob', 800], jersey: ['Tape Arms', 'air', 1000], gloves: ['Foil Mitts', 'nitro', 900], boots: ['Tin Feet', 'brake', 900], chest: ['Button Panel', 'push', 1200] } },
  { id: 'space', name: 'Space Suit', hat: 8, c: ['#F4F3EC', '#D8392B', '#DCDAD0', '#D8392B', '#8FA6B8', '#E0A92A'], pat: 3, all: 'sure', p: { helmet: ['Bubble Helmet', 'sure', 2800], goggles: ['Gold Visor', 'air', 1900], jersey: ['White Suit', 'land', 3400], gloves: ['Star Gloves', 'steer', 2000], boots: ['Moon Boots', 'sure', 3000], chest: ['Air Pack', 'nitro', 2600] } },
  { id: 'champ', name: 'Gold Cup', hat: 5, c: ['#EFE3C6', '#E0A92A', '#EFE3C6', '#E0A92A', '#E0A92A', '#D8392B'], pat: 3, all: 'push', won: 1, p: { helmet: ['Gold Plume', 'push', 1], jersey: ['Winner Jersey', 'pull', 3], gloves: ['Gold Gloves', 'steer', 5], boots: ['Gold Boots', 'push', 7], chest: ['Cup Plate', 'cash', 10] } },
];
export const GEAR = [];
for (const s of SETS) for (const slot in s.p) { const [name, k, n] = s.p[slot]; GEAR.push({ id: s.id + '.' + slot, set: s, slot, name, k, v: E[k][0], t: E[k][1], price: s.won ? 0 : n, wins: s.won ? n : 0 }); }
export const gearById = id => GEAR.find(g => g.id === id);
export const gearOwned = g => S.G.gearOwned.includes(g.id);
export function gearGifts() { const G = S.G, out = []; for (const g of GEAR) if (g.wins && !gearOwned(g) && G.wins >= g.wins) { G.gearOwned.push(g.id); out.push(g); } return out; }
/* the whole set on, if one is */
export function wholeSet(gear) { for (const s of SETS) if (Object.keys(s.p).every(k => gear[k] === s.id + '.' + k)) return s; return null; }
export const setLine = s => E[s.all][1] + (s.id === 'space' ? ' Bright strips push longer.' : '');
/* everything worn, added up: {land: .2, wipe: .5, ...} */
export function gearSum(gear) { const o = {}; for (const [k] of SLOTS) { const g = gear && gearById(gear[k]); if (g) o[g.k] = (o[g.k] || 0) + g.v; } const s = gear && wholeSet(gear); if (s) o[s.all] = (o[s.all] || 0) + E[s.all][0] * 1.5; return o; }
/* the colours a rider wears: {hat, HA, GO, JS, JA, PT, GL, BT, pat}; anything bare keeps the first bike's look */
export function outfit(gear) {
  const g = k => gear && gearById(gear[k]), o = {}, c = (k, i) => { const x = g(k); return x && x.set.c[i]; };
  o.hat = g('helmet') ? g('helmet').set.hat : -1; o.GO = c('goggles', 5); o.JS = c('jersey', 0); o.PT = c('jersey', 2); o.pat = g('jersey') ? g('jersey').set.pat || 0 : 0; o.PA = c('jersey', 1); o.JA = c('chest', 1) || c('jersey', 1); o.GL = c('gloves', 3); o.BT = c('boots', 4); return o;
}
export const setGear = id => { const s = SETS.find(x => x.id === id), o = {}; for (const k in s.p) o[k] = id + '.' + k; return o; };
/* ride + gear on top of the bike parts */
export function ridden(st, rideId, gear) {
  const r = rideById(rideId), g = gearSum(gear), o = Object.assign({}, st);
  o.top += r.top; o.accel += r.accel + (g.pull || 0); o.steer += r.steer + (g.steer || 0); o.land = Math.max(-.3, o.land + r.land + (g.land || 0)); o.grip += r.mud + (g.mud || 0); o.slide = r.slide; o.corner = r.corner || 0; o.rideMud = r.mud; o.mass = r.mass; o.brake += g.brake || 0; o.tough = Math.min(1.1, o.tough + (g.tough || 0) + Math.max(0, r.mass - 1) * .5);
  o.wipe = g.wipe || 0; o.calm = g.wob || 0; o.burn = g.nitro || 0; o.cash = g.cash || 0; o.air = (g.air || 0) + (r.air || 0); o.push = (g.push || 0) + (r.push || 0); o.sure = (g.sure || 0) + (r.sure || 0); return o;
}
