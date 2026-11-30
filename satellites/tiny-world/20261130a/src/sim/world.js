// World state: tile grids, things, and the tile queries every system shares.
import { makeRng } from './rng.js';
import { hyp } from './math.js';
import { createStore, releaseAll } from './ents.js';
import { createGrid } from './spatial.js';
import { createPerception } from './ai/decide.js';
import { createPaths } from './path.js';
import { createEvents } from './events.js';
import { createStory } from './story.js';
import { createReactions } from './reactions.js';

// Gentle (00 §2): who a need can never hurt. Stored as an index; the names are the setting's values.
export const GENTLE = ['off', 'humans', 'everyone'];
// A world's settings (rules.world), whole: what was given, else the sim's own defaults. An unknown value is the default.
export function worldSettings(C, given) {
  const W = C.rules.world, d = W.sim, g = given || {};
  return {
    daySec: W.dayChoices.includes(g.daySec) ? g.daySec : d.daySec,
    safe: typeof g.safe === 'boolean' ? g.safe : d.safe,
    gentle: GENTLE.includes(g.gentle) ? g.gentle : d.gentle,
    petsSafe: typeof g.petsSafe === 'boolean' ? g.petsSafe : d.petsSafe,
    first: typeof g.first === 'boolean' ? g.first : d.first,
    // Design 19 A8 (Astra M4): the parent's Living Land switch, on unless the world was given it off. No preset carries it: every
    // world starts with its land alive, and every world saved before the switch existed had one (a save's is a boolean: save.js check).
    land: g.land !== false,
    // Design 20 (THE LIVING YEAR): seasons and weather, the parent's two other switches. Only a boolean (or 'auto'/'off') given
    // counts: the sim's own defaults (rules.world.sim) have both off, so the tools' worlds are the worlds they were; the presets
    // turn them on; a save written before them is migrated to OFF (save.js MIGRATIONS[13]: an old world plays on as it did).
    seasons: typeof g.seasons === 'boolean' ? g.seasons : d.seasons,
    weather: g.weather === 'auto' || g.weather === 'off' ? g.weather : d.weather,
    // Design 20 part 2, chapter 9 (flag awayRuns): the parent's While you were away switch (main.js catchUp: the page reads it, the sim
    // never does, so it is neither hashed nor anything a step asks). A world with none saved takes its Seasons switch: a new world's is
    // on, and an old world (its year off) plays on as it did.
    away: typeof g.away === 'boolean' ? g.away : typeof g.seasons === 'boolean' ? g.seasons : d.seasons,
  };
}
// Design 19 A8 (flag `landSwitch`): is the land alive in this world? Off (the parent's switch, w.landOn, saved with the world), the
// land rests: its pass (the ground changing by itself, and the land rows it raises), its arrivals (a row that waits on the ground's
// days) and its migrations (the `migrate` verb) stop, and nothing already changed changes back.
export const landLives = (w) => !w.R.flags.landSwitch || w.landOn;
// Design 20, THE LIVING YEAR (sim/season.js). The season is read from the clock: whole days over rules.season.days, plus the
// Season power's skips (w.seasonShift, in days), mod four, spring first; -1 with the switch (or the flag) off, which every reader takes as
// "no season" (the summer look, every multiplier 1). The sky is one of WEATHER (w.weather), clear with the switch off.
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
export const WEATHER = ['clear', 'rain', 'storm', 'snow', 'fog', 'drought'];
export const W_CLEAR = 0, W_RAIN = 1, W_STORM = 2, W_SNOW = 3, W_FOG = 4, W_DROUGHT = 5;
export const seasonAt = (w, time) => (((((time / w.daySec) | 0) + w.seasonShift) / w.R.season.days) | 0) % 4; // (seasonShift: whole DAYS the Season power added, so a skipped-to season still lasts its eight days)
export const seasonOf = (w) => (w.R.flags.seasons && w.seasonsOn ? seasonAt(w, w.time) : -1);
export const weatherOf = (w) => (w.R.flags.weather && w.weatherOn ? w.weather : W_CLEAR);

// A village's job board and what it remembers, as a world starts it and as a Clear leaves it (one list, so the two
// never drift apart). Every field it will ever carry is here from the start (design 18 A15's law).
export const freshVillage = () => ({ flag: 0, store: 0, next: 0, worker: 0, site: -1, cd: 0, age: 0, told: -1, said: 0, since: 0, founding: 0, quit: 0, lostTo: 0, lostWet: 0, learned: 0, idle: 0, posted: 0, near: 1e9,
  scareT: 0, // design 18 E5: when the village may next count a near miss
  style: '', styleT: 0, // design 18 E1: what the village has taken up, and when it next looks
  birds: 0, scared: 0 }); // design 18 E2: mouthfuls of its field the birds have had, and whether it has a scarecrow up

export function createWorld(C, { cols, rows, seed, settings }) {
  const n = cols * rows, T = C.rules.tile, set = worldSettings(C, settings);
  const w = {
    C, R: C.rules, T, cols, rows, W: cols * T, H: rows * T,
    seed, rng: makeRng(seed),
    terr: new Uint8Array(n),
    eaten: new Float64Array(n), // seconds until eaten grass regrows
    // The tiles whose regrowth timer runs, so a step visits those instead of every tile. eatenIn marks
    // membership: a tile zeroed by Rain or new terrain stays listed until the next step drops it.
    eatenList: new Int32Array(n), eatenIn: new Uint8Array(n), eatenN: 0,
    grid: new Array(n), // thing per tile, or null
    // Design 18 A15 (written by phase E): how worn each tile is by the village walking over it, and how many
    // tiles carry any wear at all, so a world nobody has walked on saves nothing for it.
    wear: new Uint8Array(n), wearN: 0,
    // Design 19 A1, the tile memory (LAND-ENGINE §1): age, game minutes each tile has been its kind (255 at most);
    // hold, game minutes left in which the land leaves a tile she painted alone. landN: changes the land made this
    // minute (the cap). keepWater: the water tiles her brush has made, the baseline the wandering pond keeps (A2b).
    age: new Uint8Array(n), hold: new Uint8Array(n), landN: 0, keepWater: 0,
    land: null, // the land's compiled rules and its scratch (land.js compileLand, on the first step that asks: every field from the start)
    dirty: [], dirtyMark: new Uint8Array(n), epoch: 0, // tiles the renderer must redraw
    time: 0, safe: set.safe, shake: 0, nextId: 1,
    // Per-world settings (rules.world): the day's length in seconds at 1x (14 §9.1: never a constant; anything stated
    // per day scales with it, anything in seconds does not), Gentle as an index into GENTLE, Pets safe, first world.
    daySec: set.daySec, gentle: GENTLE.indexOf(set.gentle), petsSafe: set.petsSafe, first: set.first,
    landOn: set.land, // design 19 A8: the parent's Living Land switch for THIS world (landLives); a Clear keeps it, as it keeps the others
    awayOn: set.away, // (design 20 part 2, chapter 9: the While you were away switch, read by the page only; a Clear keeps it)
    // Design 20 (THE LIVING YEAR, sim/season.js): the two switches; the Season power's skips; the sky and its seconds left; what
    // the season's snow and ice cover (terrain id + 1, 0 = not the season's); the pass's ice (or thaw) and snow counts this pass (its caps); and two
    // scratch readings a step takes once (not saved, not hashed): cold night, and how fast fire spreads.
    seasonsOn: set.seasons, weatherOn: set.weather === 'auto', seasonShift: 0, weather: 0, weatherT: 0, under: new Uint8Array(n), seasonN: 0, snowN: 0,
    coldNight: false, fireM: 1, sightM: 1, cropM: 1, // (part 2: how far anyone sees, how fast a field grows)
    yearNew: false, // (part 2 chapter 1) a world saved before the year, opened for the first time since: the page tells her once (save.js restore sets it; never saved, never hashed)
    snowOn: C.TERR.map((t) => (C.rules.season.snowOn.indexOf(t.id) >= 0 ? 1 : 0)), // the ground snow settles on, by terrain id
    tick: 0, // steps simulated since the world was created; Clear does not reset it
    fx: [], fxN: 0, // effect records; the first fxN are live (fx.js)
    dt: C.rules.tickSec, tgt: new Float64Array(2), // the step length and a step's target point (ai/move.js step())
    pp: new Float64Array(2), // the point passPt() tests
    qp: new Float64Array(3), // the point nearestAt() scans around, and its best distance so far
    onScan: null, // a test hook: called with every nearestAt() answer (tools/nearest-fixture.mjs)
    nTiles: n, thingSerial: 0, // a thing's handle is serial * nTiles + its tile; serials never repeat
    journal: [], // every command with the step it was issued before, for replays
    undo: [], // the player's steps that can be taken back (undo.js); not saved, not hashed
    lastLog: null, logSeq: 0,
    answered: 0, // logSeq as of the last command: lines up to here answer what the player did (ui/status.js)
    fullSaid: false, // "the world is full" has been said (full())
    topo: 0, // counts changes to terrain and things: a cached path from before a change is stale (path.js)
    wp: new Float64Array(2), // the waypoint a creature on a path steers to (ai/move.js)
    sepAcc: new Float64Array(2), // separation's push sums (ai/move.js separate())
    // Path searches: this step's (never over rules.path.perTick), the most in one step, all, cache hits, no
    // path found, the longest queue at the start of a step, steps whose budget ran out with asks still waiting.
    pathStat: { tick: 0, maxTick: 0, total: 0, hits: 0, fails: 0, waitMax: 0, capped: 0 },
    // Basic fire (14 §7 T9): seconds of fire left on each tile, and the list of the ones alight so a step visits
    // those and not the whole map. tmr: terrain that turns back later (ice melting, burnt ground growing back).
    burn: new Float64Array(n), burnList: new Int32Array(n), burnN: 0, tmr: [],
    scarecrows: [], // the scarecrows, so a bird can ask whether one is near without walking every thing (15 C1)
    storms: [], // thunderstorms drifting over the world (15 C2): {x, y, px, py, t, next, vx, vy}
    // Where the bolts went: counted for the tools (fixtures, the scenes), never read by the sim, never hashed
    // and never saved.
    stormHits: { rod: 0, metal: 0, bare: 0, foil: 0, ground: 0 },
    // Scratch for a strike: the tiles under the cloud, their weights, and who made each one heavy.
    stormTiles: new Int32Array(1024), stormW: new Float64Array(1024), stormWho: new Int32Array(1024),
    fireSpent: 0, // tiles this fire has spread to since the world last had none alight (design 15 A5: a fire
                  // leaves a story and then a meadow, it does not brown a world)
    // The village (design 14 §7 item 13): one per world, and only where the player painted permission.
    // claim: a byte per tile, IN = 1 (inside the paint), BUILT = 2 (the village put this here), NOBUILD = 4 (the
    // player took something away here: never build here again). claimList: the claimed tiles in paint order, the
    // order the site scan walks, so two worlds build in the same place.
    claim: new Uint8Array(n), claimList: new Int32Array(n), claimN: 0,
    vg: freshVillage(),
    // The one tag fire asks about, resolved once (two words, content.js).
    rxFlam0: C.tags.of(['flammable'])[0], rxFlam1: C.tags.of(['flammable'])[1],
    rxBird0: C.tags.of(['bird'])[0], rxBird1: C.tags.of(['bird'])[1], // (design 18 E2: who counts as a bird at the field)
    noBones0: C.tags.of(['undead', 'machine', 'slime', 'bug'])[0], noBones1: C.tags.of(['undead', 'machine', 'slime', 'bug'])[1], // (design 19 G3.1: who leaves no bones, combat.js)
    // Design 15 C1: cover. Ground a small creature can hide in (tall grass), resolved once the same way.
    rxCover0: C.tags.of(['cover'])[0], rxCover1: C.tags.of(['cover'])[1],
    flock0: C.tags.of(['livestock'])[0], flock1: C.tags.of(['livestock'])[1],
    water0: C.tags.of(['water'])[0], water1: C.tags.of(['water'])[1], // design 19 A2b: the kept tag (land.js, keepPaint)
    // Design 19 A4: what counts as hot ground and cold ground for climeAt (land.json clime: any one of the tags).
    hot0: C.tags.of(C.rules.land.clime.hot)[0], hot1: C.tags.of(C.rules.land.clime.hot)[1], cold0: C.tags.of(C.rules.land.clime.cold)[0], cold1: C.tags.of(C.rules.land.clime.cold)[1], // design 19 T9: who Safe covers against her powers (harm.js flock)
    spCap: 0, // how many of one kind this world holds (speciesCapOf, worked out on first use)
    layEvery: Math.max(1, Math.round(C.rules.react.layEverySec / C.rules.tickSec)), // steps between a hen's chances to lay
    biteEvery: Math.max(1, Math.round(C.rules.graze.biteSec / C.rules.tickSec)), // design 19 G1.7: steps between a filter feeder's bites of its water plant
  };
  createStore(w); // creatures (ents.js)
  createGrid(w); // the cells creatures are listed in (spatial.js)
  createPerception(w); // a deciding creature's buckets (ai/decide.js)
  createPaths(w); // the pathfinder's arrays and cache (path.js)
  createEvents(w); // what a player could hear (events.js): output only
  createStory(w); // what happened and why (story.js): output only
  createReactions(w); // what happens when two things meet (reactions.js, design 14 §5)
  resetWorld(w);
  return w;
}

// Prototype reset(): wipes land, things and creatures. Safe mode and screen shake survive it.
export function resetWorld(w) {
  if (w.undo) w.undo.length = 0; // (nothing before a Clear can be taken back step by step; the game undoes a Clear whole)
  w.twisters = []; w.storms = []; w.rainT = 0; w.structs = []; w.fires = []; w.lights = []; w.graves = []; w.scarecrows = []; w.fxN = 0; w.time = 0;
  releaseAll(w);
  w.terr.fill(w.C.tid.grass); w.eaten.fill(0); w.grid.fill(null); w.eatenN = 0; w.eatenIn.fill(0);
  w.wear.fill(0); w.wearN = 0; // (a Clear takes the paths with it)
  w.age.fill(0); w.hold.fill(0); w.landN = 0; w.keepWater = 0; if (w.land) w.land.keepLive = -1; // (design 19: and the land's memory, and its water count)
  w.seasonShift = 0; w.weather = 0; w.weatherT = 0; w.under.fill(0); w.seasonN = 0; w.snowN = 0; w.coldNight = false; w.fireM = 1; w.sightM = 1; w.cropM = 1; // (design 20: a cleared world starts in spring under a clear sky; its two switches stay)
  w.burn.fill(0); w.burnN = 0; w.tmr.length = 0; w.fireSpent = 0;
  w.claim.fill(0); w.claimN = 0; w.vg = freshVillage();
  if (w.rx) { w.rx.cool.clear(); w.rx.chain.length = 0; w.rx.depth = 0; w.rx.lastTile = new Int32Array(w.cap).fill(-1); }
  w.dirty.length = 0; w.dirtyMark.fill(0); w.epoch++; w.topo++;
}

// Placement stops at rules.tools.placeCap living creatures (bible 01 §16: 6,000), saying so once until the
// world has room again. Births have their own, lower caps (ents.js).
export function full(w) {
  if (w.count < w.R.tools.placeCap) { w.fullSaid = false; return false; }
  if (!w.fullSaid) { w.fullSaid = true; log(w, 'log.worldFull'); }
  return true;
}

export function markDirty(w, i) {
  if (!w.dirtyMark[i]) { w.dirtyMark[i] = 1; w.dirty.push(i); }
}

export function log(w, key, p) {
  w.lastLog = { key, p: p || null };
  w.logSeq++;
}
// Who a log line is about: a name and a kind (or null for no one, i < 0).
export const ref = (w, i) => (i >= 0 ? { name: w.E.name[i], kind: w.E.kind[i] } : null);
export const daysOf = (w, i) => (w.time - w.E.born[i]) / w.daySec;
// Is it night? The last nightFrac of every day (01 §1).
export const isNight = (w) => (w.time % w.daySec) / w.daySec > w.R.nightFrac;

// ---------- asleep (design 18 A5) ----------
// `sleepT` is the seconds of sleep left, or one of these two while it sleeps until the light changes.
export const SLEEP_DAWN = -1, SLEEP_DUSK = -2, SLEEP_SPRING = -3; // (SLEEP_SPRING, design 20 part 2: the long sleep, woken by the spring turn)
// A creature a bedtime row has SENT somewhere is on its way to bed, not asleep yet: the nap takes hold when the
// errand ends, which is the walk to the barn and then the sleeping in it, in that order, with one field.
export const asleep = (w, e) => w.E.sleepT[e] !== 0 && !(w.E.errT[e] > 0);
// Design 18 A14: where the one she NAMED likes to sleep. Written only when it falls asleep, and only for a
// creature the child has named, because it is her cat's own place and nobody else's. No favourite yet: here.
// Asleep within favNear of it again: it is surer of it (up to favSure). Somewhere else: less sure, and when it
// is sure of nothing the favourite moves to where it is now.
export function favourite(w, e) {
  const E = w.E, V = w.R.react;
  if (!w.R.flags.favourites || !E.named[e] || E.inside[e]) return;
  const tile = Math.floor(E.y[e] / w.T) * w.cols + Math.floor(E.x[e] / w.T);
  if (E.favTile[e] < 0) { E.favTile[e] = tile; E.favN[e] = 1; return; }
  const fx = (E.favTile[e] % w.cols) * w.T + 4, fy = ((E.favTile[e] / w.cols) | 0) * w.T + 4;
  const dx = E.x[e] - fx, dy = E.y[e] - fy;
  if (dx * dx + dy * dy <= V.favNear * V.favNear) { if (E.favN[e] < V.favSure) E.favN[e]++; return; }
  if (E.favN[e] > 0) E.favN[e]--;
  if (E.favN[e] === 0) { E.favTile[e] = tile; E.favN[e] = 1; }
}

// Awake, and deciding again at once. `hop`: the small jump of waking up in the morning, which is the thing she
// sees (never for somebody in a house, in the air or held). Returns whether it was asleep at all.
export function wake(w, e, hop) {
  const E = w.E;
  if (E.sleepT[e] === 0) return false;
  E.sleepT[e] = 0;
  E.think[e] = 0;
  if (hop && !E.inside[e] && !(E.alt[e] > 0) && !E.perch[e]) { E.alt[e] = w.R.react.wakeHop; E.chute[e] = false; }
  return true;
}
// Distance between two creatures' feet.
export const dist = (w, a, b) => hyp(w.E.x[a] - w.E.x[b], w.E.y[a] - w.E.y[b]);

// How many of one kind a world holds (design 17). The species cap was one number, 60, whatever the world's size:
// sixty sheep AND sixty ducks AND sixty chickens on a phone sized world is a carpet, not a meadow (measured in the
// opening world, Sep 21: sheep at 60 inside ten minutes with no help from anybody). It scales with the ground now,
// from rules.breed.capArea tiles upward, and never under rules.breed.capFloor of the full number.
export function speciesCapOf(w) {
  if (w.spCap > 0) return w.spCap; // worked out once: a world's size never changes (and this is asked on every think)
  const B = w.R.breed;
  w.spCap = !w.R.flags.worldCaps || !B.capArea ? B.speciesCap : Math.max(2, Math.round(B.speciesCap * Math.max(B.capFloor, Math.min(1, w.nTiles / B.capArea))));
  return w.spCap;
}
// Design 19 G1.2 (WATER-LIFE E3): a species may have its own ceiling under the world's (`cap` in creatures.json), so
// a pond stays a pond: two koi became thirty nine in ten minutes with nothing but the world's cap to stop them.
export function capOf(w, kind) {
  const c = speciesCapOf(w), sp = w.C.S[kind];
  let own = w.R.flags.speciesCaps ? sp.cap : 0;
  // Design 19 G3.6 (CIRCLE-OF-LIFE L6): a kind with no ceiling of its own has one by its body (rules.breed.sizeCap,
  // scaled with the ground as the world's is): 39 was the same number for a mouse and a hippo, and the kinds nothing
  // eats filled a mixed world to its cap and froze it. People are not capped by size: their ceiling is the beds.
  if (!(own > 0) && w.R.flags.sizeCaps && kind !== 'human') own = sizeCapOf(w, sp.size);
  return own > 0 && own < c ? own : c;
}
// Scaled by the world's own ratio (its cap over rules.breed.speciesCap: 0.65 on her world, 1 from M up, 1 with worldCaps
// off); the validator sees that every size a creature has carries a number.
function sizeCapOf(w, size) {
  const B = w.R.breed;
  return Math.max(2, Math.round((B.sizeCap[size || 'none'] * speciesCapOf(w)) / B.speciesCap));
}
export const inB = (w, tx, ty) => tx >= 0 && ty >= 0 && tx < w.cols && ty < w.rows;
// Design 15 C1 (Tall grass): small creatures and babies standing in cover cannot be seen from further than
// rules.ai.coverSee. It is the first thing in the game that lets prey get away without the player's help.
export function hiddenIn(w, o) {
  const E = w.E, C = w.C;
  if (!(E.baby[o] || C.S[E.kind[o]].size === 'small' || C.S[E.kind[o]].size === 'tiny')) return false;
  const T = w.T, tx = Math.floor(E.x[o] / T), ty = Math.floor(E.y[o] / T);
  if (!inB(w, tx, ty)) return false;
  const t = w.terr[ty * w.cols + tx];
  return (C.tags.terr0[t] & w.rxCover0) === w.rxCover0 && (C.tags.terr1[t] & w.rxCover1) === w.rxCover1;
}

// Standing on ground that flowers (design 15 C1: a meadow).
export function onFlowers(w, e) {
  const T = w.T, tx = Math.floor(w.E.x[e] / T), ty = Math.floor(w.E.y[e] / T);
  return inB(w, tx, ty) && !!w.C.TERR[w.terr[ty * w.cols + tx]].flowers;
}

export function terrAt(w, x, y) {
  const tx = Math.floor(x / w.T), ty = Math.floor(y / w.T);
  return inB(w, tx, ty) ? w.terr[ty * w.cols + tx] : -1;
}
export function structAt(w, x, y) {
  const tx = Math.floor(x / w.T), ty = Math.floor(y / w.T);
  return inB(w, tx, ty) ? w.grid[ty * w.cols + tx] : null;
}
// The thing a handle names, or null once it has been removed (the prototype's grid[ty][tx] !== s check).
// A stale handle still says which tile it was on: h % nTiles.
export function struct(w, h) {
  const s = w.grid[h % w.nTiles];
  return s && s.h === h ? s : null;
}

export const flies = (w, i) => w.C.S[w.E.kind[i]].fly || w.E.gear[i].wings || w.E.alt[i] > 0;
export const swims = (w, i) => w.C.S[w.E.kind[i]].amph || w.E.gear[i].snorkel;
// The tile a creature stands on (an index into the tile grids), or -1 off the map. Returns an integer, so
// callers can look up terrain and things without passing coordinates (a passed number gets boxed).
export function tileOf(w, i) {
  const tx = Math.floor(w.E.x[i] / w.T), ty = Math.floor(w.E.y[i] / w.T);
  return inB(w, tx, ty) ? ty * w.cols + tx : -1;
}
// Design 19 G1.1 (WATER-LIFE E1): what the ground under a creature feeds a filter feeder or an amphibious grazer, a
// second. It replaced "deep water feeds, nothing else does" (update.js), which starved 282 of 299 pond animals in a
// later world on the shallows and the lily pond. (A duck on a bridge is fed by the water under it: harmless.)
export function feedAt(w, k) {
  const f = k < 0 ? 0 : w.C.TERR[w.terr[k]].feed || 0;
  return f > 0 && w.eaten[k] > 0 && w.R.flags.plantsWear ? f * 0.5 : f; // design 19 G1.7: a plant eaten down feeds at half
}
export function inWater(w, i) {
  const k = tileOf(w, i);
  if (k < 0 || w.C.TERR[w.terr[k]].deep !== 1) return false; // off the map is not water (terrAt gives -1)
  const s = w.grid[k];
  return !(s && s.def.bridge);
}
// Design 19 A7 (the veto and the rescue): water swimmer kind `sp` can live in, as pass() lets a swimmer stand: the deep, and the
// shallows only for a tiny one (a piranha or a shark put on the shallows walks off them and dries, 12 seeds of 12; its pass() is
// the line below with design 15's shallows switch on, as it is in every world: no proof turns it off). Never the swamp, which
// carries the `water` tag and dries a fish as the sand does (a koi on it: 2.5 s). swimKind asks a kind of ground (what a rule or
// her brush is about to make), swimTile a tile as it is (a bridge over the deep is dry ground to a fish: inWater).
export const swimKind = (w, sp, t) => { const tt = w.C.TERR[t]; return !!tt && (tt.deep === 1 || (sp.size === 'tiny' && tt.shallow === 1)); };
export function swimTile(w, sp, i) {
  const tt = w.C.TERR[w.terr[i]];
  if (sp.size === 'tiny' && tt.shallow === 1) return true;
  if (tt.deep !== 1) return false;
  const s = w.grid[i];
  return !(s && s.def.bridge);
}
// ... and water of it that LASTS (A7's review round, flag waterLasts): not on a clock that turns the tile into ground sp cannot live on.
// The puddles her rain leaves on the path and the rock are shallows for rules.mud.puddleSec (powers.js), and her paint over a tile on a
// clock keeps the clock (setTerrain): the rescue took the koi she named into a rain puddle, and its bubble's look took it out of its
// bubble into one, and it dried when the puddle went (her first world, seeds 7 and 11, both ways). Where it may GO, what ends its
// bubble and the water NEAR it (the rescue and the veto) ask this; whether a tile is its water NOW asks swimTile. (Whole numbers; the
// list of clocks is short and this runs only for water tiles, when her brush, the land's veto or a bubble asks.)
export function swimStays(w, sp, i) {
  if (!swimTile(w, sp, i)) return false;
  if (!w.R.flags.waterLasts) return true;
  const tmr = w.tmr;
  for (let k = 0; k < tmr.length; k++) if (tmr[k].i === i && !swimKind(w, sp, tmr[k].to)) return false;
  return true;
}
// ... and is there any within r tiles of (tx, ty), the square round it, tile `skip` left out (the one about to change)?
export function swimNear(w, sp, tx, ty, r, skip) {
  const cols = w.cols, rows = w.rows;
  for (let y = ty - r; y <= ty + r; y++) for (let x = tx - r; x <= tx + r; x++) {
    if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
    const i = y * cols + x;
    if (i !== skip && swimStays(w, sp, i)) return true;
  }
  return false;
}
// Reachability (keep exactly): sea attackers only reach open water, land attackers never do,
// amphibious and flying attackers reach anything. A bridge tile counts as land.
export function reach(w, a, b) {
  if (flies(w, a)) return true;
  const bw = inWater(w, b);
  if (w.C.S[w.E.kind[a]].water) return bw;
  if (swims(w, a)) return true;
  return !bw;
}

// Can creature e stand at (x, y)? A pure read. pass() is for occasional callers; step() calls passPt()
// with the point in w.pp, so no number is boxed on its hot path.
export function pass(w, e, x, y) {
  w.pp[0] = x; w.pp[1] = y;
  return passPt(w, e);
}
export function passPt(w, e) {
  const x = w.pp[0], y = w.pp[1], T = w.T, tx = Math.floor(x / T), ty = Math.floor(y / T);
  if (!(tx >= 0 && ty >= 0 && tx < w.cols && ty < w.rows)) return false; // inB(), written out (no Math.floor result passed); NaN is refused
  const kind0 = w.E.kind[e], sp0 = w.C.S[kind0];
  // Design 15 C1: a scarecrow keeps the birds off, and most birds are fliers, so this is asked before the
  // flying shortcut. Only birds ask, and only while there is a scarecrow in the world at all.
  if (w.R.flags.crops && w.scarecrows.length && scared(w, sp0, tx, ty) && nearScarecrow(w)) return false;
  if (flies(w, e)) return true;
  const kind = kind0, sp = sp0, tid = w.C.tid, i = ty * w.cols + tx, t = w.terr[i], s = w.grid[i];
  // Design 15 C1: deep and shallow are properties of the ground now, not the name of one terrain. Sea creatures
  // want the deep and stay out of the shallows unless they are tiny; land creatures wade the shallows and
  // cannot cross the deep.
  const tt = w.C.TERR[t];
  if (sp.water) return tt.deep === 1 || (w.R.flags.shallows && sp.size === 'tiny' && tt.shallow === 1);
  if (!(s && s.def.bridge)) {
    if (t === tid.rock) return false;
    if (t === tid.lava && !sp.lavaProof) return false;
    if (tt.deep === 1 && !swims(w, e)) return false;
  }
  if (s) {
    // Design 19, his calls of 30 Sep evening (flag `digsUnder`, creatures.json `digs`): "Moles can dig under a fence of course." One
    // that digs goes under a fence (buildings.json `fence`, the one thing it digs under: a wall, a house or a tree still stops it), so
    // a mole that came up in her closed pen is not shut in there with nothing to eat. path.js tilePass says the same for PC_DIG.
    if (s.def.block && !(sp.digs > 0 && w.R.flags.digsUnder && s.def === w.C.BLD.fence)) return false;
    if (s.def.home && kind !== 'human') return false;
  }
  // Design 19, his calls of 30 Sep (flag `shoreKeeps`): a creature that keeps to the water and its edge (creatures.json `shore`)
  // stands only in the water or beside it (byWater), as one that fears fire keeps off a campfire's ring below.
  if (sp.shore > 0 && w.R.flags.shoreKeeps && !byWater(w, tx, ty)) return false;
  if (sp.fearsFire) return !nearFire(w);
  return true;
}
// Design 19, his calls of 30 Sep (flag `shoreKeeps`, creatures.json `shore`): is tile (tx, ty) the water's own ground (the `water`
// tag: water, shallows, lily pads, swamp, kelp) or beside it, one of its four sides (a tile touching the water only at a corner is
// not its edge: a step onto the bank)? "crayfish need to live in ponds not in fields": the crayfish was an amphibian that walks
// where it likes, and on her small pond the land is most of what is in reach, so it lived in her village and ate its wheat. A pure
// read (passPt asks it on every step of such a creature, path.js tilePass of every tile its search looks at).
export function byWater(w, tx, ty) {
  const T = w.C.tags, cols = w.cols, rows = w.rows, t0 = w.terr[ty * cols + tx];
  if (((T.terr0[t0] & w.water0) | (T.terr1[t0] & w.water1)) !== 0) return true;
  for (let k = 0; k < 4; k++) {
    const x = tx + SIDE_X[k], y = ty + SIDE_Y[k];
    if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
    const t = w.terr[y * cols + x];
    if (((T.terr0[t] & w.water0) | (T.terr1[t] & w.water1)) !== 0) return true;
  }
  return false;
}
const SIDE_X = [1, -1, 0, 0], SIDE_Y = [0, 0, 1, -1];
const EMPTY = [];
// Who a scarecrow turns away: the birds it has always kept off, and, on a field of crops, the grazers it was
// put there for (design 15 C1). Asked only while a scarecrow stands in the world at all.
function scared(w, sp, tx, ty) {
  if ((sp.tags || EMPTY).indexOf('bird') >= 0) return true;
  if (!w.R.flags.scareGrazers || sp.diet !== 'herb') return false;
  const t = w.C.TERR[w.terr[ty * w.cols + tx]];
  return !!(t && (t.crop !== undefined || t.growsTo !== undefined));
}
// A scarecrow within rules.crops.scarecrow of the point in w.pp? Few of them: each is tested (as nearFire does).
function nearScarecrow(w) {
  const x = w.pp[0], y = w.pp[1], T = w.T, R = w.R.crops.scarecrow, list = w.scarecrows;
  for (let k = 0; k < list.length; k++) {
    const s = list[k], dx = s.tx * T + 4 - x, dy = s.ty * T + 4 - y;
    if (Math.sqrt(dx * dx + dy * dy) < R) return true;
  }
  return false;
}
// Design 19, the G5.5 + G5.6 + G5.7 review round (flag `scareKeepsPrey`, asked by ai/decide.js fPrey): does a scarecrow keep
// creature e off the ground creature o stands on? passPt's own clause, asked at o's feet. A hunter chose its prey with no thought
// of it, so a hungry hen went for a worm the rain brought up on the village's path by its scarecrow, pressed on the ring at
// hunger 100 and never grazed: 25 birds starved in a later world with three rains (S, 30 min, five seeds), none before the worms.
// A pure read; the point is o's own (w.pp is left alone: a filter runs inside a scan).
export function keptOff(w, e, o) {
  const list = w.scarecrows;
  if (!(w.R.flags.crops && list.length)) return false;
  const E = w.E, T = w.T, x = E.x[o], y = E.y[o], tx = Math.floor(x / T), ty = Math.floor(y / T);
  if (!(tx >= 0 && ty >= 0 && tx < w.cols && ty < w.rows)) return false; // inB(), written out
  if (!scared(w, w.C.S[E.kind[e]], tx, ty)) return false;
  const R = w.R.crops.scarecrow;
  for (let k = 0; k < list.length; k++) {
    const s = list[k], dx = s.tx * T + 4 - x, dy = s.ty * T + 4 - y;
    if (Math.sqrt(dx * dx + dy * dy) < R) return true;
  }
  return false;
}
// A campfire within fireFear of the point in w.pp? Few fires: each is tested. Many: only the tiles that could hold
// one that near (a fire's centre is its tile's), the same answer without walking every fire in the world on every
// step of every wolf. (Nothing numeric is passed in: a passed number, even Math.floor's, gets boxed.)
function nearFire(w) {
  const x = w.pp[0], y = w.pp[1], T = w.T, tx = Math.floor(x / T), ty = Math.floor(y / T), F = w.R.ai.fireFear, fires = w.fires, R = Math.ceil((F + T / 2) / T);
  if (fires.length <= (2 * R + 1) * (2 * R + 1)) {
    for (let k = 0; k < fires.length; k++) {
      const f = fires[k], dx = f.tx * T + 4 - x, dy = f.ty * T + 4 - y;
      if (Math.sqrt(dx * dx + dy * dy) < F) return true; // hyp(), written out
    }
    return false;
  }
  for (let j = Math.max(0, ty - R); j <= Math.min(w.rows - 1, ty + R); j++) for (let i = Math.max(0, tx - R); i <= Math.min(w.cols - 1, tx + R); i++) {
    const s = w.grid[j * w.cols + i];
    if (!s || !s.def.fire) continue;
    const dx = i * T + 4 - x, dy = j * T + 4 - y;
    if (Math.sqrt(dx * dx + dy * dy) < F) return true;
  }
  return false;
}

export function placeStruct(w, type, tx, ty) {
  if (!inB(w, tx, ty)) return;
  const i = ty * w.cols + tx;
  if (w.grid[i]) return;
  const def = w.C.BLD[type], t = w.terr[i], tid = w.C.tid;
  if (t === tid.lava || (t === tid.water && !def.bridge)) return;
  // cooked: a campfire's reaction (14 §5) sets it on food. Every thing carries the field from the start, so every
  // thing record has one shape (the engine keeps the step's code optimized) and a save round trip changes nothing.
  const s = { type, def, tx, ty, occ: 0, food: w.R.food.max, cd: 0, h: ++w.thingSerial * w.nTiles + i, manned: undefined, cooked: 0,
    who: 0, name: undefined, day: 0 }; // manned: towers, set when a percher stands on it; who/name/day: a grave's (14 §7 T11)
  w.grid[i] = s;
  // Design 19 G3.1 (flags.perish): bones are flat and walkable and change no path, so they do not age the path cache. A
  // death a step in the 2,000 crowd left every cached path stale (save-check's damaged cache went unnoticed in play-on).
  if (!(def.perish && w.R.flags.perish)) w.topo++;
  w.structs.push(s);
  if (def.fire) w.fires.push(s);
  if (def.grave) w.graves.push(s);
  if (def.village) { w.vg.flag = s.h; w.vg.since = w.time; w.vg.said = 0; w.vg.quit = 0; } // (a flag, whoever planted it, ends the village having quit) // the flag: one village per world, the last one planted
  if (def.light) w.lights.push(s);
  if (def.scare) w.scarecrows.push(s); // design 15 C1: it keeps the birds off the field
}

export function removeStruct(w, tx, ty) {
  const i = ty * w.cols + tx, s = w.grid[i];
  if (!s) return;
  w.grid[i] = null;
  if (!(s.def.perish && w.R.flags.perish)) w.topo++; // (design 19 G3.1: bones change no path, placeStruct)
  w.structs.splice(w.structs.indexOf(s), 1);
  if (s.def.fire) w.fires.splice(w.fires.indexOf(s), 1);
  if (s.def.light) w.lights.splice(w.lights.indexOf(s), 1);
  if (s.def.grave) w.graves.splice(w.graves.indexOf(s), 1);
  if (s.def.scare) w.scarecrows.splice(w.scarecrows.indexOf(s), 1);
  if (s.def.home) for (let k = 0; k < w.count; k++) { const e = w.order[k]; if (w.E.inside[e] === s.h) w.E.inside[e] = 0; }
}

// Several things at once (the quake): the same result as removeStruct() on each in turn, in one pass per list.
export function removeStructs(w, list) {
  if (!list.length) return;
  const gone = new Set(list), homes = new Set();
  for (const s of list) { w.grid[s.ty * w.cols + s.tx] = null; w.topo++; if (s.def.home) homes.add(s.h); }
  const keep = (a) => { let j = 0; for (let i = 0; i < a.length; i++) if (!gone.has(a[i])) a[j++] = a[i]; a.length = j; };
  keep(w.structs); keep(w.fires); keep(w.lights); keep(w.graves); keep(w.scarecrows);
  if (homes.size) for (let k = 0; k < w.count; k++) { const e = w.order[k]; if (homes.has(w.E.inside[e])) w.E.inside[e] = 0; }
}

// Design 19 A4 (LAND-ENGINE §5): heat and cold, DERIVED from the map, never painted and never stored. +1 where hot
// things outnumber cold ones within rules.land.clime.radius tiles (lava, fire, a burning tile, a campfire), -1 where
// cold ones do (snow, ice), 0 where neither or where they cancel (a snowman beside a campfire is neither). Night is
// not folded in: a rule that wants cold at night says `night` too. Asked only after a rule's roll, and by needsOk.
export function climeAt(w, i) {
  const R = w.R.land.clime.radius, T = w.C.tags, cx = i % w.cols, cy = (i / w.cols) | 0;
  let hot = 0, cold = 0;
  for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) {
    if (x < 0 || y < 0 || x >= w.cols || y >= w.rows) continue;
    const j = y * w.cols + x, t = w.terr[j];
    if ((T.terr0[t] & w.hot0) | (T.terr1[t] & w.hot1)) hot++; else if ((T.terr0[t] & w.cold0) | (T.terr1[t] & w.cold1)) cold++;
    if (w.burn[j] > 0) hot++;
    const s = w.grid[j];
    if (s && s.def.fire) hot++;
  }
  return hot > cold ? 1 : cold > hot ? -1 : 0;
}
// Design 19 A2b, the water budget: her brush (and the starter's paint) moves the baseline the wandering pond keeps,
// one tile of the `water` tag at a time; the land's own pass never does. Called with the kind before and after.
export function keepPaint(w, was, now) {
  if (!w.R.flags.land) return;
  const T = w.C.tags, a = ((T.terr0[was] & w.water0) | (T.terr1[was] & w.water1)) !== 0, b = ((T.terr0[now] & w.water0) | (T.terr1[now] & w.water1)) !== 0;
  if (a !== b) w.keepWater += b ? 1 : -1;
}
// Design 19 G3.2 (flags.grazeWear): her brush sets a tile's wear back to nothing, so the grass she paints is green for
// as many mouthfuls and footsteps as new grass (commands.js paint and erase).
export function unwear(w, i) {
  if (w.R.flags.grazeWear && w.wear[i]) { w.wear[i] = 0; w.wearN--; }
}
export function setTerrain(w, tx, ty, t) {
  const i = ty * w.cols + tx;
  w.terr[i] = t; w.topo++;
  w.eaten[i] = 0;
  w.age[i] = 0; // design 19 A1: the one door every ground change goes through, so a tile's age is its age as this kind
  w.under[i] = 0; // design 20: and whatever changes a tile, the season no longer holds it (season.js writes `under` after this)
  markDirty(w, i);
  // Design 15 C1: ground that grows into other ground (crops) sets its own clock going, and any clock the tile
  // was already running is dropped, so a tile is never waiting on two of them.
  const def = w.C.TERR[t], grows = w.R.flags.crops && def.growsTo !== undefined;
  if (grows || def.growsTo !== undefined) for (let k = w.tmr.length - 1; k >= 0; k--) if (w.tmr[k].i === i) w.tmr.splice(k, 1);
  if (grows) w.tmr.push({ i, t: def.growSec, to: w.C.tid[def.growsTo] });
}
