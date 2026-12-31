/* localStorage persistence. Versioned schema + migrations + export/import. */
import { S } from './state.js';
import { PHYS_V } from './physics.js';

export const SAVE_KEY = 'skywolf.pitbikerally.save.v1';

function defaults() {
  return {
    v: 4,
    physV: PHYS_V,     // v3: the physics these records were set under (records carry pv; a missing pv reads as 1)
    wallet: S.DATA.economy.startWallet,
    owned: ['eng0', 'exh0', 'crb0', 'tir0', 'sus0', 'grs0', 'frm0', 'brk0', 'nit0', 'arm0'],
    equipped: {
      engine: 'eng0', exhaust: 'exh0', carb: 'crb0', tires: 'tir0', susp: 'sus0',
      gears: 'grs0', frame: 'frm0', brakes: 'brk0', nitro: 'nit0', armor: 'arm0',
    },
    ownedColors: ['red', 'blue', 'green'],
    color: 'green',
    plate: 7,
    skin: 'base',
    best: {},          // configKey -> ms
    bestPv: {},        // configKey -> the physics version of that best (v3; missing reads as 1)
    medals: {},        // configKey -> ['gold','silver','bronze'] earned
    wear: {},          // partId -> 0..100
    ghosts: {},        // configKey -> {ms, hz, pts:[x,y,heading]*n} best-lap stream
    tt: {},            // configKey -> {best: lap ms, medals: ['bronze','silver','gold','platinum']}
    career: null,      // active season: {id, round, pts:[you, rival, a, b], log:[place...]}
    trophies: {},      // seasonId -> best final place (1..4)
    wins: 0, races: 0, earnings: 0,
    trackIndex: 0, variant: 0,
    muted: false,
    sunbeamDay: '', sunbeamEarnedToday: 0,
    dailyLast: '', dailyStreak: 0, title: '',
    ctl: 'classic',    // 'classic' (hold the GAS button) or 'analog' (pull the stick under the right thumb)
    ride: 'pup', rides: ['pup'],     // v4: what you ride, and what stands in the shed
    gear: { helmet: '', goggles: '', jersey: '', gloves: '', boots: '', chest: '' }, gearOwned: [],   // v4: what you wear and what hangs on the hooks
  };
}

function migrate(raw) {
  if (raw.v === 1) {
    // v1 -> v2: 10 slots, wear, medals, variants, ghosts, skins.
    const d = defaults();
    raw.owned = Array.from(new Set([...(raw.owned || []), ...d.owned]));
    raw.equipped = Object.assign({}, d.equipped, raw.equipped || {});
    raw.skin = raw.skin || 'base';
    raw.medals = raw.medals || {};
    raw.wear = raw.wear || {};
    raw.ghosts = raw.ghosts || {};
    raw.variant = raw.variant || 0;
    // v1 bests were keyed by bare trackIndex; v2 keys are "trackIndex:variant"
    const bests = {};
    for (const k in (raw.best || {})) bests[k.includes(':') ? k : k + ':0'] = raw.best[k];
    raw.best = bests;
    raw.v = 2;
  }
  if (raw.v === 2) {
    // v2 -> v3 (v1.8): every record so far was set under physics 1; nothing else changes, byte for byte
    raw.physV = 1;
    raw.bestPv = raw.bestPv || {};
    raw.v = 3;
  }
  if (raw.v === 3) {
    // v3 -> v4: everybody gets the GAS button once (the stick stays a choice in the pause menu); rides and gear begin with the
    // first bike and bare hooks. New things only: nothing owned, won or recorded is touched.
    raw.ctl = 'classic'; delete raw.ctlAsk; raw.helped = 0;
    raw.v = 4;
  }
  return raw;
}

export function loadSave() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { /* corrupt */ }
  const d = defaults();
  const g = raw && raw.v ? Object.assign(d, migrate(raw)) : d;
  if (!Array.isArray(g.rides) || !g.rides.length) g.rides = ['pup'];
  if (!g.rides.includes('pup')) g.rides.unshift('pup');
  if (!g.rides.includes(g.ride)) g.ride = 'pup';
  g.gear = Object.assign({ helmet: '', goggles: '', jersey: '', gloves: '', boots: '', chest: '' }, g.gear || {}); g.gearOwned = Array.isArray(g.gearOwned) ? g.gearOwned : [];
  if (!g.far) {                                      // the far worlds took places 13 to 48: what the Daily kept at 12 moves to 48 with it
    for (const o of ['best', 'bestPv', 'medals', 'ghosts', 'tt']) if (g[o]) for (let v = 0; v < 4; v++) { const a = '12:' + v, z = '48:' + v; if (g[o][a] !== undefined) { if (g[o][z] === undefined) g[o][z] = g[o][a]; delete g[o][a]; } }
    if (g.trackIndex === 12) g.trackIndex = 0;
    g.far = 1;
  }
  g.tt = g.tt || {};
  g.bestPv = g.bestPv || {};
  g.trophies = g.trophies || {};
  if (g.career === undefined) g.career = null;
  // Sets don't survive JSON; keep arrays in storage, Sets in memory
  g.owned = new Set(g.owned);
  g.ownedColors = new Set(g.ownedColors);
  S.G = g;
  return g;
}

export function saveNow() {
  const g = S.G;
  const out = Object.assign({}, g, {
    owned: Array.from(g.owned),
    ownedColors: Array.from(g.ownedColors),
  });
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(out)); } catch (e) { /* quota/private */ }
}

export function exportSave() {
  return localStorage.getItem(SAVE_KEY) || '';
}

export function importSave(text) {
  const parsed = JSON.parse(text);      // throws on bad input — caller handles
  if (!parsed || !parsed.v || parsed.v > 4) throw new Error('unsupported save version');
  localStorage.setItem(SAVE_KEY, JSON.stringify(parsed));
  return loadSave();
}
