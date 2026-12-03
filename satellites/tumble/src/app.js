// App: data, save, audio and UI around the Game (DESIGN 9, 10, 11, 12).

import * as THREE from 'three';
import { Game, silIndex, DEFAULT_SETTINGS } from './game.js';
import { UI, rememberPick } from './ui.js';
import { Audio, BASKET_STYLE_MATERIAL } from './audio.js';
import { TRAILS, trailCount, trailDue } from './trails.js';
import { noteLine, mateIsNext } from './tomorrow.js';

// a Laundry Day Load's seed, in the form Game.startLoad rolls one
const freshLoadSeed = () => `load|${Date.now()}|${Math.random()}`;
import { Store, exportJSON, importJSON, freshSave } from './save.js';
import { applyResults, comfortsOf, sizesUnlocked, tierNow, ownedHeroes, owns, buy, canBuy, recentPacks } from './economy.js';
import { findForLoad, comfortsFrom } from './finds.js';
import { SIZES, SIZE_NAMES, dailyLoad, localDateString, generateLoad, tierParams } from './loadgen.js';
import { decode, sockName, specKey, paint, paintFind, FAMILY_FUSS, decalOver, silhouetteDims } from '../engine/sockgen.js';

export const THUMB = 96;
import { sha256 } from '../engine/sha256.js';
import { renderFlat } from '../engine/flat.js';
import { RUSH } from './session.js';
import { BASKET, TABLE, PHYS, DRYER } from './config.js';
import { rng32, doorSwing, DOOR_SWING_S } from './mathx.js';
import { dryerLoads, dryerLook, dryerArrival } from './dryerlook.js';
import { nextSong, loopOf, retireStations, toggle as radioToggle } from './radio.js';
import { Screens } from './screens.js';
import { basketLid } from './physics.js';
import { runUnlockAll, unlockNow, backupData, hasBackup, isTester, BACKUP_KEY } from './unlockall.js';
import { PiRail } from './pi.js';   // the Pi Network rail: alive on tumble.lucidwinds.com only (plans/pi/PI-GAMES-PLAN-OCT08.md)

const POWERS = [
  { key: 'static', name: 'Static Cling', icon: 'static', peg: 'powerStatic' },
  { key: 'dryerSheet', name: 'Dryer Sheet', icon: 'sheet', peg: 'powerDryerSheet' },
  { key: 'sockPuppet', name: 'Sock Puppet', icon: 'puppet', peg: 'powerSockPuppet' },
  { key: 'spinCycle', name: 'Spin Cycle', icon: 'spin', peg: 'powerSpinCycle' },
];

async function getJSON(url, fallback) {
  try {
    const r = await fetch(url, { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } catch (e) {
    console.warn('TUMBLE: could not load', url, e.message);
    return fallback;
  }
}

export class App {
  constructor(root, params) {
    this.root = root;
    this.params = params;
    this.game = new Game(root, params);
    this.audio = new Audio();
    this.store = new Store();
    this.data = { heroes: [], packs: [], lore: { pages: [] }, unlocks: { items: [] }, clothesline: { pegs: [] } };
    this.fog = [];
    // the rail is decided by the hostname; on the web rail (lucidwinds.com, the Play app) this does nothing at all
    let storage = null;
    try { storage = localStorage; } catch (e) { storage = null; }
    this.pi = new PiRail(this, { hostname: location.hostname, params, storage });
  }

  async boot(progress) {
    const [save] = await Promise.all([this.store.load(), this._loadData(), this.game.boot(progress), this._loadFindArt(), this._loadHeroArt()]);
    this.save = save;
    if (this.game.atlas) this.game.atlas.decorate = (seed, bytes, recipe, size) => this._decorateTile(seed, bytes, recipe, size);
    if (!save.nextSeed) save.nextSeed = freshLoadSeed();   // the next Laundry Day Load, rolled ahead (phase 8)
    // the generated radio stations are gone (23 Sep): a save that owned any gets its Lint back, once
    this._radioRefund = retireStations(save, this.data.unlocks);
    if (this._radioRefund.refunded.length) this.store.save();
    const testerNote = await this._testerSwitch();
    this.ui = new UI(this.root, this);
    this.screens = new Screens(this);
    this.pi.boot();   // Pi sign in and what she owns, on the Pi rail; returns at once on the web rail
    this._applySettings();
    this._wireGame();
    this._refreshComforts();
    this.game.heroDefs = this.data.heroes;
    // audio starts with the first touch. Mobile browsers only count the touch as a user gesture when the finger
    // lifts, so the context also resumes on pointerup; the ambient beds are built after the press is handled.
    const unlock = () => { this.audio.unlock(); clearTimeout(this.bedsTimer); this.bedsTimer = setTimeout(() => this._beds(), 0); };
    for (const t of ['pointerdown', 'pointerup', 'keydown']) this.root.addEventListener(t, unlock, { capture: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.game.state === 'play') this.pause(); });
    // a shared sock link opens its card
    const m = /sock=([^&]+)/.exec(location.hash);
    if (m) this.pendingShare = decodeURIComponent(m[1]);
    window.addEventListener('pagehide', () => { this.store.save(); try { this.game.render.r.forceContextLoss(); } catch (e) { /* gone */ } });
    window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
    // said after the room is up, and it waits for a tap: nothing that matters is on a timer
    if (testerNote) setTimeout(() => this.ui.hint(testerNote, 0, { sticky: true }), 900);
    return this;
  }

  // ?unlockall=1 and ?unlockall=restore, for a device that passed the workbench door (src/unlockall.js).
  // Runs before the UI is built so every screen reads the save it ends with. Returns the line to say, or null.
  async _testerSwitch() {
    if (!this.params.has('unlockall')) return null;
    let r = { did: 'none' };
    try {
      r = runUnlockAll({ params: this.params, storage: localStorage, save: this.save, now: Date.now(), ctx: this._grantCtx() });
    } catch (e) { console.warn('TUMBLE: tester switch failed', e); return null; }
    if (r.did === 'none') return null;
    if (r.did === 'restored') {
      this.save = await this.store.replace(r.data);
      try { localStorage.removeItem(BACKUP_KEY); } catch (e) { /* the save is already back */ }
    } else {
      await this.store.save();
    }
    // a reload is an ordinary launch again
    try {
      const u = new URL(location.href);
      u.searchParams.delete('unlockall'); u.searchParams.delete('tier');
      history.replaceState(null, '', u);
    } catch (e) { /* cosmetic */ }
    return r.did === 'restored' ? 'Your own save is back on this device.' : 'Everything is open on this device. Your own save is backed up.';
  }

  async _loadData() {
    const [heroFile, lore, unlocks, clothesline, finds, levels] = await Promise.all([
      getJSON('data/hero-socks.json', { heroes: [], packs: [] }),
      getJSON('data/lore.json', { pages: [] }),
      getJSON('data/unlocks.json', { items: [] }),
      getJSON('data/clothesline.json', { pegs: [] }),
      getJSON('data/finds.json', { items: [], sets: [], comforts: [] }),
      getJSON('data/levels.json', { levels: [] }),
    ]);
    this.data = { heroes: heroFile.heroes || [], packs: heroFile.packs || [], lore, unlocks, clothesline, finds, levels };
  }

  // ---------- helpers used by the UI ----------
  tileBytes(seed) {
    const sp = decode(seed);
    if (sp.hero) {
      const h = this.heroById(sp.hero);
      if (h) this.game.atlas.recipes.set(seed, { ...h.recipe, silhouette: silIndex(h.silhouette) });
    }
    return this.game.atlas.tileBytes(seed);
  }
  // a small tile for 2D thumbnails (Drawer, clothesline, cards): 96 px paints about 7 times faster
  // A pocket find's tile: the same painter the sheet uses, cached per colour vision mode (DESIGN-T2 2.1).
  findTile(id, size = 96, silhouette = false) {
    if (!this.findCache) this.findCache = new Map();
    const mode = this.game.settings.cvd || 'normal';
    const key = id + '|' + size + '|' + mode + (silhouette ? '|sil' : '');
    if (this.findCache.has(key)) return this.findCache.get(key);
    const f = this.findById(id);
    if (!f) return null;
    const bytes = paintFind(f.recipe, { size, mode, silhouette });
    if (this.findCache.size > 120) this.findCache.clear();
    this.findCache.set(key, bytes);
    return bytes;
  }
  findById(id) { return ((this.data.finds || {}).items || []).find((f) => f.id === id) || null; }
  setById(id) { return ((this.data.finds || {}).sets || []).find((x) => x.id === id) || null; }

  // size: THUMB for the Drawer's grid; a sock's own card asks for twice that, so a fine pattern (tweed, pinstripe)
  // is not a 96 px tile stretched over a 200 px card (DESIGN-T2 5.2, seen in shots-gen2)
  thumbTile(seed, size = THUMB) {
    if (!this.thumbCache) this.thumbCache = new Map();
    const mode = this.game.settings.cvd || 'normal';
    const key = seed + '|' + mode + '|' + size;
    if (this.thumbCache.has(key)) return this.thumbCache.get(key);
    const sp = decode(seed);
    const hero = sp.hero ? this.heroById(sp.hero) : null;
    if (sp.hero) sp.silhouette = hero ? silIndex(hero.silhouette) : 1;
    const bytes = paint(sp, this.game.atlas.masks[sp.silhouette], { size, mode, recipe: hero ? hero.recipe : null });
    if (hero) this._decorateTile(seed, bytes, { ...hero.recipe, silhouette: sp.silhouette }, size);   // painted hero art (24 Sep)
    if (this.thumbCache.size > 400) this.thumbCache.clear();
    this.thumbCache.set(key, bytes);
    return bytes;
  }
  heroById(id) { return this.data.heroes.find((h) => h.id === id) || null; }
  heroOf(seed) { const sp = decode(seed); return sp.hero ? this.heroById(sp.hero) : null; }
  nameOf(seed) { const h = this.heroOf(seed); return h ? h.name : sockName(decode(seed)); }
  powerDefs() { return POWERS.map((p) => ({ ...p, cost: RUSH.powers[p.key] })); }
  powerOwned(key) { const p = POWERS.find((x) => x.key === key); return !!p && this.game.comfort(p.peg); }
  powerReady(key) { return this.powerOwned(key) && this.game.session && this.game.session.canPower(key) && this.game.state === 'play'; }
  item(id) { return (this.data.unlocks.items || []).find((i) => i.id === id) || null; }
  // the pocket finds that have painted art (assets/finds/manifest.json, docs/FINDS-ART-PROMPTS.md); empty until he drops some
  // PAINTED HERO ART (24 Sep, docs/HERO-ART-PROMPTS.md): a PNG per hero at assets/heroes/<id>.png, listed in its manifest,
  // is read into RGBA once at boot and laid over that hero's tile wherever it is painted (the atlas and the thumbnails),
  // at the emblem's own place and size (engine decalOver). A missing file, or an empty manifest, changes nothing.
  async _loadHeroArt() {
    this.heroArt = new Map();
    let ids = [];
    try { const r = await fetch('assets/heroes/manifest.json', { cache: 'no-cache' }); if (r.ok) { const j = await r.json(); if (Array.isArray(j)) ids = j.filter((x) => typeof x === 'string' && /^[a-z0-9_]+$/.test(x)); } } catch (e) { /* none */ }
    await Promise.all(ids.map((id) => new Promise((res) => {
      const img = new Image();
      img.onload = () => { try { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.drawImage(img, 0, 0, 256, 256); this.heroArt.set(id, { rgba: x.getImageData(0, 0, 256, 256).data, w: 256, h: 256 }); } catch (e) { /* tainted or gone */ } res(); };
      img.onerror = () => res();
      img.src = 'assets/heroes/' + id + '.png';
    })));
  }
  _decorateTile(seed, bytes, recipe, size) {
    if (!this.heroArt || !this.heroArt.size || !recipe) return;
    const sp = decode(seed);
    if (!sp.hero || !this.heroArt.has(sp.hero)) return;
    const sil = recipe.silhouette !== undefined ? recipe.silhouette : sp.silhouette;
    decalOver(bytes, size, silhouetteDims(sil), recipe, this.heroArt.get(sp.hero));
  }

  async _loadFindArt() {
    this.findArt = new Set();
    try { const r = await fetch('assets/finds/manifest.json', { cache: 'no-cache' }); if (r.ok) { const ids = await r.json(); if (Array.isArray(ids)) this.findArt = new Set(ids.filter((x) => typeof x === 'string' && /^[a-z0-9-]+$/.test(x))); } } catch (e) { /* none */ }
  }
  itemsOf(cat) { return (this.data.unlocks.items || []).filter((i) => i.cat === cat); }
  equippedItem(cat) { return this.item(this.save.equipped[cat]); }

  // What the Hair Tie remembers (DESIGN-T2 2.5). Nothing here is a rule: a remembered tab cannot point at a
  // twin, touch a clock or change a payout, and no sheet is open in Rush or the Daily.
  rememberUI(patch) {
    if (!this.game.comfort('remembersLook')) return;
    const p = this.save.profile;
    p.ui = { ...(p.ui && typeof p.ui === 'object' ? p.ui : {}), ...patch };
    this.store.save();
  }
  recallUI() {
    if (!this.game.comfort('remembersLook')) return {};
    const p = (this.save.profile || {}).ui;
    return p && typeof p === 'object' ? p : {};
  }

  // THE ROOM'S LIGHT FOLLOWS THE REAL HOUR (DESIGN-T2 7.3). Called when the room comes up and once a minute
  // after that: an hour boundary crossed while she is standing in the room should move the light, and a
  // whole extra clock to do it is not worth it.
  _applyHour() {
    const R = this.game.render;
    if (!R || !R.setHour) return null;
    const d = new Date();
    const h = d.getHours() + d.getMinutes() / 60;
    const r = R.setHour(h);
    // the lights move on their own; the window's view is part of the room, so eight o'clock repaints it
    // (one clock, config.js). Only when the answer changed: a room refresh is not a thing to do every minute.
    if (R.windowNight !== undefined && R.windowNight !== r.evening && this.screens) this.screens.refresh();
    return r;
  }

  _refreshComforts() {
    const set = comfortsOf(this.save, this.data.clothesline);
    // the comforts her pocket finds bring (DESIGN-T2 2.5). Each one can be switched off on the Clothesline
    // page, and game.comfort() refuses every one of them in Rush and in the Daily (the law of a comfort).
    const off = (this.save.profile.settings || {}).comfortsOff || [];
    for (const k of comfortsFrom(this.data.finds || {}, this.save.finds || [], off)) set.add(k);
    this.game.comforts = set;
    const R = this.game.render;
    if (R && R.setTaskLight) R.setTaskLight(set.has('goodLight'));
    // A quiet open (the mint wrapper) is a room comfort, not a Load one, so it reads the set directly: the
    // law's Rush and Daily refusal is about PLAY, and the room is neither.
    if (R) R.quietOpen = set.has('quietOpen');
    // hero packs owned through the unlock catalogue
    // `owns` and not `save.unlocks`: a pack with `start: true` is hers from the first launch and is not in
    // the unlock list. The FREE pack (DESIGN-T2 4.1) is exactly that, and reading the list would have made it
    // the one pack nobody ever gets.
    this.ownedPacks = new Set(this.itemsOf('pack').filter((i) => owns(this.save, i)).map((i) => i.look && i.look.pack));
  }

  ownedHeroDefs() { return this.data.heroes.filter((h) => this.ownedPacks.has(h.pack)); }
  // the heroes already in her Drawer (the deck deals the others first, 24 Sep)
  foundHeroes() { return new Set((this.save.drawer || []).filter((d) => d.heroId).map((d) => d.heroId)); }
  // the heroes a Load dealt go to the back of the deck: the last eight are not dealt again while they are there
  rememberHeroes(load) {
    const s = this.save;
    if (!load || !load.pairs) return;
    const dealt = [...load.pairs, ...(load.odd || [])].filter((p) => p.hero && !p.reunion).map((p) => p.hero);
    if (!dealt.length) return;
    s.recentHeroes = [...(s.recentHeroes || []).filter((id) => !dealt.includes(id)), ...dealt].slice(-8);
  }

  _applySettings() {
    const s = { ...DEFAULT_SETTINGS, ...(this.save.profile.settings || {}) };
    this.game.settings = s;
    document.documentElement.classList.toggle('calm', !!s.reduceMotion);
    this.audio.setEnabledPre = s.sound;
    this.audio.enabled = s.sound;
    this.audio.musicOn = s.music;
    this.game.input.samples = PHYS.releaseSamples;
    this.game.render.reduceMotion = !!s.reduceMotion;
  }

  setSetting(key, v) {
    this.game.settings[key] = v;
    this.save.profile.settings = { ...this.save.profile.settings, [key]: v };
    this.store.save();
    if (key === 'sound') this.audio.setEnabled(v);
    if (key === 'music') { this.audio.setMusic(v); this._beds(); }
    if (key === 'cvd') this.game.atlas.setMode(v);
    if (key === 'warmHands') this.game.table.heldScale = this.game._heldScale();
    if (key === 'rain') this._beds();
    if (key === 'reduceMotion') { this.game.render.reduceMotion = !!v; document.documentElement.classList.toggle('calm', !!v); }
  }

  _beds() {
    const g = this.game, A = this.audio;
    if (!A.ctx) return;
    const inLoad = ['drying', 'dump', 'play', 'sweep'].includes(g.state);
    const rush = inLoad && g.session && g.session.mode === 'rush';
    A.hum(A.musicOn && !rush, g.comfort('theHum'));
    A.pulse(A.musicOn && rush && g.state === 'play', g.session ? g.session.mult - 1 : 0);
    // the radio is a music player (src/radio.js): `equipped.radio` is the song playing now, whole; when it ends
    // _songEnded moves the loop on. A song that is the only one in the loop repeats.
    A.onTrackEnded = () => this._songEnded(false);
    A.onTrackFailed = () => this._songEnded(true);
    const station = this.save.equipped.radio;
    const look = station && this.item(station) && this.item(station).look;
    const want = A.musicOn && look && look.url ? look.station : null;
    // the Steady Rain station and the Rainy day setting share one rain bed; either keeps it running
    const rainSetting = !!(g.settings.rain && g.comfort('rain'));
    A.keepRain = rainSetting;
    A.rain(A.musicOn && (rainSetting || want === 'rain'));
    A.radio(want, want ? look.url : null, loopOf(this.data.unlocks.items, this.save).length <= 1);
    // The One With the Radio (DESIGN-T2 6.1): whatever station is on plays through the dryer, low
    const dryer = this.equippedItem('dryer');
    A.throughDryer(!!want && dryerLook(dryer && dryer.look).radio);
  }

  // a song ended (or could not play): the next in the loop. A file that fails moves on, but a whole turn of failures
  // (offline: every file fails) stops there, until the next _beds, so the radio never spins through the loop for ever.
  _songEnded(failed) {
    const s = this.save, items = this.data.unlocks.items;
    if (failed) {
      this._songFails = (this._songFails || 0) + 1;
      if (this._songFails > Math.max(1, loopOf(items, s).length)) { this._songFails = 0; return; }
    } else this._songFails = 0;
    s.equipped.radio = nextSong(items, s, s.equipped.radio);
    this.store.save();
    this._beds();
    if (this.screens) this.screens.refresh();
  }

  // the Radio sheet's switches (src/radio.js toggle): a song in or out of the loop, then the radio follows
  radioToggle(id, on) {
    this.audio.preview(null);
    radioToggle(this.data.unlocks.items, this.save, id, on);
    this._songFails = 0;
    this.store.save();
    this._beds();
    if (this.screens) this.screens.refresh();
  }

  // ---------- game hooks ----------
  _wireGame() {
    const g = this.game, ui = this.ui, A = this.audio;
    g.hooks.sfx = (n, p) => A.play(n, p);
    g.hooks.hint = (t, ms) => ui.hint(t, ms);
    g.hooks.state = (s, info) => this._onState(s, info);
    g.hooks.frame = (dt) => this._frame(dt);
    g.hooks.step = (dt) => this._step(dt);
    g.hooks.arc = (L) => g.render.setArc(L);
    g.hooks.settle = () => this.settleBasket();
    // THE INSIDE OUT TIP (7 Oct, Stephen: "I've had multiple players who have tested this, not realize that the socks
    // were inside out and they could double tap it"; 9 Oct, a player paired faded socks and thought the game let a
    // mismatch through): the first inside out sock she picks up says so, and what a flip is for; up to three times
    // across Loads, and never again once she has flipped one herself.
    g.hooks.grab = (e) => {
      const s = this.save;
      if (!e.sock || !e.sock.insideOut || s.seen.flipped || (s.seen.insideOutTips || 0) >= 3) return;
      s.seen.insideOutTips = (s.seen.insideOutTips || 0) + 1;
      s.seen.insideOutTip = true;
      this.store.save();
      g.hint('Inside out. Double tap it to turn it right side out. Coins and pocket finds hide inside.', 5200);
    };
    g.hooks.fault = () => { this.ui.hint('The pile got tangled, so this Load was put away. Open the dryer for a fresh one.', 5000); };
    g.hooks.fadeReshuffle = () => this.fadeReshuffle();
    g.hooks.looseSort = (pts) => this.looseSort(pts);
    // a teaching card retires once she has done what it teaches (23 Sep): the first pair, and picking up a missed ball
    g.hooks.picked = (kind) => { if (kind === 'ball') ui.retireHint('miss'); };
    g.hooks.match = (r, be) => {
      ui.retireHint('firstTap');
      // 9 Oct: a pair made with a sock still inside out looked like a mismatch and paired anyway. Say why, and what a
      // flip would have shaken out; twice at most, never once she has flipped one herself.
      if (r.unflipped > 0 && !this.save.seen.flipped && (this.save.seen.unflippedTips || 0) < 2) {
        this.save.seen.unflippedTips = (this.save.seen.unflippedTips || 0) + 1;
        this.store.save();
        g.hint('They matched. The faded one was its twin, inside out. Double tap one first next time and see what falls out.', 5600);
      }
      const wp = be.viewPose || g.physics.pose(be.id) || { x: 0, y: 0, z: 0 };
      const s = g.render.project(wp);
      if (!g.settings.reduceMotion) g.render.puff(wp, { color: 0xfff1d0, count: 16, speed: 0.22, size: 34 });
      if (r.reunion) { A.hush(); A.play('reunion'); ui.popup('Reunion', s.x, s.y - 40); }
      // the multiplier pops only when it goes up (the HUD always shows it)
      if (g.session.mode === 'rush' && g.session.mult > (this.shownMult || 1)) ui.popup('x' + g.session.mult, s.x, s.y - 30);
      this.shownMult = g.session.mult;
      if (g.session.puppet > 0) this._puppetNext();
    };
    // POCKET CHANGE (DESIGN-T2 1.5): a coin appears where the moment happened, hops once, flies to the pill.
    // Never a pop up, never a number bigger than the coin. The jar on the dryer fills as she goes.
    g.hooks.coin = (coin, at) => {
      // The jar she is watching is counted from what it held when this Load STARTED, plus what this Load has
      // found. Never from the live save: the results screen writes the Load's cents into the save, and anything
      // drained after that would be counted twice.
      this.pendingCents = (this.pendingCents || 0) + coin.cents;
      const base = this.jarBase || 0;
      const before = base + this.pendingCents - coin.cents;
      const after = base + this.pendingCents;
      const jarNow = after % 25;
      const rolled = Math.floor(after / 25) - Math.floor(before / 25);
      A.play('coin', { kind: coin.kind });          // heard the moment it is found, wherever that is
      g.render.setJar(jarNow, 0);
      const p = at ? g.render.project(at) : null;
      const calm = !!g.settings.reduceMotion;
      // The roll is heard a beat after the coin that filled the jar, by which time the NEXT coin may already
      // have landed. It must show the jar as it is now, never the number it held when this coin arrived: a
      // captured value here put the pill back to 0 after the following penny had made it 1 (gate-coins found it).
      const roll = () => {
        if (rolled <= 0) return;
        this.rolledThisLoad = (this.rolledThisLoad || 0) + rolled;
        const live = ((this.jarBase || 0) + (this.pendingCents || 0)) % 25;
        A.play('roll');
        ui.setJar(live, { rolled });
        g.render.setJar(live, 1);
      };
      // The dryer door pays before the spill, while the HUD (and so the pill) is still off screen: a coin that
      // flew then would fly to nothing. The sound happens at the door; the coin waits for the pill.
      if (ui.$('hud').classList.contains('off')) {
        this.coinQueue = this.coinQueue || [];
        this.coinQueue.push({ kind: coin.kind, p, cents: jarNow, roll });
        return;
      }
      ui.setJar(jarNow, { rolled: 0 });
      if (p) ui.coinFly(coin.kind, p.x, p.y, { calm });
      if (rolled > 0) setTimeout(roll, 620);
    };
    // POCKET FINDS (DESIGN-T2 2.3): a find turns up where the moment happened, hops once and rises into the
    // middle with its name. Never a pop up, never a pause: play carries on underneath it.
    g.hooks.find = (find, at) => {
      A.play('find');
      const p = at ? g.render.project(at) : null;
      const calm = !!g.settings.reduceMotion;
      // the dryer door pays before the spill, while the HUD is off screen: the find waits for it, like a coin
      if (ui.$('hud').classList.contains('off')) {
        this.findQueue = this.findQueue || [];
        this.findQueue.push({ id: find.id, name: find.name, p });
        return;
      }
      ui.findFly(find.id, find.name, p ? p.x : null, p ? p.y : null, { calm, hold: g.params.has('holdfind') });
    };
    this._flushFinds = () => {
      const q = this.findQueue || [];
      this.findQueue = [];
      q.forEach((f, i) => setTimeout(() => ui.findFly(f.id, f.name, f.p ? f.p.x : null, f.p ? f.p.y : null, { calm: !!g.settings.reduceMotion, hold: g.params.has('holdfind') }), 900 + i * 300));
    };
    // once the HUD is up, whatever the door turned up flies in, one after another
    this._flushCoins = () => {
      const q = this.coinQueue || [];
      this.coinQueue = [];
      q.forEach((c, i) => setTimeout(() => {
        ui.setJar(c.cents, { rolled: 0 });
        if (c.p) ui.coinFly(c.kind, c.p.x, c.p.y, { calm: !!g.settings.reduceMotion });
        c.roll();
      }, 220 + i * 260));
    };
    g.hooks.mismatch = () => { if (g.session.mode === 'laundry' && !this.save.seen.mismatchHint) { this.save.seen.mismatchHint = true; ui.hint('Not quite twins. Look at the cuff, the heel and the pattern.'); } };
    g.hooks.flip = () => { if (!this.save.seen.flipped) { this.save.seen.flipped = true; this.store.save(); } };
    g.hooks.binned = (e, r) => {
      if (g.firstLoad && g.session && g.session.oddLeft() === 0) ui.retireHint('oddEnd');
      const s = g.render.project(g.physics.pose(e.id) || { x: -0.27, y: 0.1, z: -0.74 });
      if (r.reunion) { A.hush(); A.play('reunion'); ui.popup('Reunion', s.x, s.y - 30); }
      else ui.popup('Odd Bin', s.x, s.y - 20);
    };
    // the thud, the bump and the puff come the moment the ball lands in the basket, not when it settles
    g.hooks.basketIn = (p) => {
      A.play('basket', { mat: g.basketMat });
      g.haptic('basket');
      g.render.bumpBasket();
      if (!g.settings.reduceMotion) g.render.puff({ x: p.x, y: p.y + 0.05, z: p.z }, { color: 0xffc85a, count: 18, speed: 0.38, size: 110 });
    };
    g.hooks.shot = (id, made, res, p, felt) => {
      const s = g.render.project(p);
      if (made) {
        if (!felt) g.hooks.basketIn(p);
        const b = g.session.mode === 'rush' ? g.session.ball(id) : null;
        if (b && b.points) ui.popup('+' + b.points + (res && res.long ? ', long shot' : ''), s.x, s.y - 30);
        else if (res && res.long) ui.popup('Long shot', s.x, s.y - 30);
        else if (g.session.mode === 'laundry' && Math.random() < 0.35) ui.popup(['Nice', 'In', 'Swish', 'Tidy'][Math.floor(Math.random() * 4)], s.x, s.y - 30);
        if (g.session.sub === 'balance') this._balanceLanded(id, p);
      } else {
        if (g.session.mode === 'laundry' && !this.save.seen.missHint) { this.save.seen.missHint = true; ui.hint('Missed balls stay on the table. Tap one to pick it up, then flick it again or tap the basket.', 0, { sticky: true, id: 'miss' }); }
      }
      this._beds();
      // the first Load only: every pair is in and odd socks are all that is left, so say where they go
      if (made && g.firstLoad && g.session.pairsLeft() === 0 && g.session.oddLeft() > 0) ui.hint(g.session.oddLeft() === 1 ? 'This one has no twin. Tap it, then tap the Odd Bin.' : 'These have no twin. Tap one, then tap the Odd Bin.', 8000, { exact: true, aside: true, id: 'oddEnd' });
    };
  }

  _onState(s, info) {
    const g = this.game, ui = this.ui;
    if (s === 'drying' || s === 'dump') { ui.showHUD(false); this.screens.showRoom(false); }
    // the deck (24 Sep): the heroes this Load deals go to the back of it once the socks have fallen out and been seen
    if (s === 'dump') this.rememberHeroes(g.load);
    if (s === 'play') {
      ui.showHUD(true, g.session.mode);
      g.render.setView('table');
      if (g.session.mode === 'laundry' && !this.save.seen.firstTapHint) { this.save.seen.firstTapHint = true; ui.hint('Tap a sock to pick it up, then tap its twin.', 0, { sticky: true, id: 'firstTap' }); }
      this._setupFog();
      this._flushCoins && this._flushCoins();
      if (g.session.sub === 'endless') this.feedT = 0;
    }
    if (s === 'sweep') {
      if (info && info.strays) ui.hint(info.strays === 1 ? '1 ball is still on the table. Tap it to pop it in.' : `${info.strays} balls are still on the table. Tap one to pop it in.`, 2800, { exact: true });

    }
    if (s === 'results') { this._clearFog(); g.render.setHandGlow(null); this.ui.clearFinds(); this._results(); }
    if (s === 'room') {
      this._applyHour();
      // and again on the minute, so an hour crossed while she is standing here moves the light
      clearInterval(this._hourTimer);
      this._hourTimer = setInterval(() => { if (this.game.state === 'room') this._applyHour(); }, 60000);
      // leaving a Load (pause menu, or a fault): the table HUD, its effects and any hint go with it
      ui.showHUD(false);
      ui.hideHint();
      ui.hideJar();
      ui.$('handGlow').classList.remove('on');
      g.render.setHandGlow(null);
      this._clearFog();
      this.tipping = false;
    }
    this._beds();
  }

  _clearFog() { this.fog = []; this.game.render.setFog([]); }

  _frame(dt) {
    const g = this.game, S = g.session;
    if (S && (g.state === 'play' || g.state === 'sweep')) this.ui.updateHUD(S, { pocket: g.play.hand && g.play.hand.mode === 'pocket' });
    // the Bobby Pin's clip sits where the table's edge is, and only while she is playing (DESIGN-T2 2.5)
    if (S && g.state === 'play' && g.play.clipOn()) this.ui.setClip(g.play.clipPoint(), g.play.clipped !== null && g.play.clipped !== undefined);
    else this.ui.setClip(null);
    this.ui.sweepBar(S && g.state === 'sweep' ? S : null);
    if (S && S.mode === 'rush' && g.state === 'play') {
      // the Rush pulse follows the streak as it changes (a match raises it, a slip drops it)
      if (S.mult !== this.pulseMult) { this.pulseMult = S.mult; this._beds(); }
      // the last five seconds tick
      if (S.sub === 'endless' && S.timeLeft > 0 && S.timeLeft <= 5) { const sec = Math.ceil(S.timeLeft); if (sec !== this.tickSec) { this.tickSec = sec; this.audio.play('tick'); } } else this.tickSec = 0;
    }
    if (S && S.sub === 'balance') {
      // 24 Sep: the lean reads now (it was 0.35: a tenth of a tilt showed as two degrees, and he could not see why it tipped)
      const t = S.tilt * 0.45;
      this.tiltVis = (this.tiltVis || 0) + (t - (this.tiltVis || 0)) * Math.min(1, dt * 6);
      if (!this.tipping) g.render.setBasketTilt(0, this.tiltVis);
    }
    // fog puffs drift
    if (this.fog.length) {
      for (const f of this.fog) { f.x += f.vx * dt; f.z += f.vz * dt; if (Math.abs(f.x) > 0.32) f.vx *= -1; if (f.z < -0.3 || f.z > 0.45) f.vz *= -1; }
      g.render.setFog(S && S.fogCleared ? [] : this.fog);
    }
    // shot trails follow balls in the air (src/trails.js): a number a frame (Build 1's three leave one and a half),
    // or a number a SHOT on its own schedule, or one that follows the ball a little behind it
    const trailShots = this.trailShots || (this.trailShots = new Map());
    const kind = g.render.trailKind, TR = kind && TRAILS[kind];
    if (TR && g.play.shots.size) {
      for (const [id, sh] of g.play.shots) {
        const p = g.physics.pose(id);
        if (!p) continue;
        const v = g.physics.velocity(id);
        let ts = trailShots.get(id);
        if (!ts) { ts = { t: 0, hist: [], follower: -1 }; trailShots.set(id, ts); }
        const t0 = ts.t;
        ts.t = sh.t;
        if (Math.hypot(v.x, v.y, v.z) > 0.6) for (let n = trailCount(kind, Math.random()); n > 0; n--) g.render.emitTrail(p, v);
        for (let n = trailDue(kind, t0, sh.t); n > 0; n--) g.render.emitTrail(p, v);
        if (TR.follow) {
          ts.hist.push({ t: sh.t, x: p.x, y: p.y, z: p.z });
          while (ts.hist.length > 1 && ts.hist[1].t <= sh.t - TR.follow) ts.hist.shift();
          if (ts.follower < 0) ts.follower = g.render.emitTrail(p, v);
          g.render.holdTrail(ts.follower, ts.hist[0]);
        }
      }
    }
    // a shot that has landed lets its follower go, to fade where it was
    for (const [id, ts] of trailShots) if (!g.play.shots.has(id)) { if (ts.follower >= 0) g.render.releaseTrail(ts.follower); trailShots.delete(id); }
    this.screens.frame(dt);
  }

  _step(dt) {
    const g = this.game, S = g.session;
    if (!S || g.state !== 'play') return;
    if (S.sub === 'endless') {
      this.feedT = (this.feedT || 0) + dt;
      if (this.feedT >= RUSH.feedEvery) { this.feedT = 0; this._feed(); }
    }
    if (S.sub === 'balance' && !this.tipping) g.physics.setBasketTilt(0, this.tiltVis || 0);
  }

  // ---------- starting Loads ----------
  showRoom() {
    this.screens.showRoom(true);
    if (this._radioRefund && this._radioRefund.lint) {
      const n = this._radioRefund.lint, ids = this._radioRefund.refunded; this._radioRefund = null;
      const stations = ids.some((id) => /^radio-/.test(id)), mugs = ids.some((id) => /^decor-mug-/.test(id));
      const what = stations && mugs ? 'The old sound stations and the look alike mugs are gone from the shop' : stations ? 'The radio plays songs now. The old sound stations are gone' : 'The look alike mugs are gone from the shop';
      this.ui.hint(`${what}, and your ${n.toLocaleString()} Lint is back.`, 5200);
    }
  }

  // THE FIRST TEN SECONDS (DESIGN-T2 7.2). The room fades up out of black on the dryer's hum, the dryer door
  // swings open by itself once, and that is all: no sheet, no hint, no question. It runs ONCE per install and
  // never again, and it is skipped entirely under reduceMotion and on every gate (`?turbo`), because a thing
  // that takes ten seconds before a player can touch anything is the wrong thing to make a test wait for.
  //
  // ⛔ Nothing here waits on a timer that the player cannot interrupt: a tap anywhere ends it at once.
  firstTen() {
    const s = this.save, g = this.game;
    if (s.seen.firstTen || g.settings.reduceMotion || g.params.has('turbo') || g.params.has('load')) return false;
    s.seen.firstTen = true;
    this.store.save();
    const fade = document.createElement('div');
    fade.className = 'firstten';
    this.ui.$('pops').appendChild(fade);
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      fade.classList.add('gone');
      setTimeout(() => fade.remove(), 900);
      this.root.removeEventListener('pointerdown', end, true);
      clearTimeout(this._ftT);
    };
    this.root.addEventListener('pointerdown', end, true);
    // the hum first, then the light, then the door
    this.audio.unlock();
    requestAnimationFrame(() => fade.classList.add('lift'));
    this._ftT = setTimeout(() => {
      if (done) return;
      this.audio.play('doorOpen');
      // it SWINGS (doorSwing), driven by the clock rather than by frames, so a slow phone sees a slower picture
      // of the same swing and never a longer one. Then it stays open for a beat: the room's own loop eases any
      // open door shut (game.js), and without the beat the door was shut again before it had finished opening.
      const t0 = performance.now();
      const swing = () => {
        const t = (performance.now() - t0) / 1000;
        if (g.render.setDryerDoor) g.render.setDryerDoor(doorSwing(t));
        if (t < DOOR_SWING_S + 1.2 && g.state === 'room') requestAnimationFrame(swing);
      };
      requestAnimationFrame(swing);
      this._ftT = setTimeout(end, 2600);
    }, 3400);
    return true;
  }

  openDryer() {
    const s = this.save;
    if (!s.profile.seenHowTo) {
      this.ui.howTo(() => { s.profile.seenHowTo = true; this.store.save(); this.start({ mode: 'laundry', size: 'small' }); }, 'Start my first Load', { onCancel: () => this.showRoom(), picture: true });
      return;
    }
    const unlocked = sizesUnlocked(s, this.data.clothesline);
    const next = ['regular', 'heavy', 'mountain'].find((k) => !unlocked.includes(k));
    // the count she has, beside the count she needs (Stephen, 24 Sep: "it doesn't tell me how many loads I've done so far")
    const did = s.stats.loads || 0, so = `You have played ${did} ${did === 1 ? 'Load' : 'Loads'} so far.`;
    const hintFor = { regular: `Regular Loads open after 5 Loads. ${so}`, heavy: `Heavy Loads open after 20 Loads. ${so}`, mountain: `Mountain Loads open after 50 Loads. ${so}` };
    const today = localDateString();
    this.ui.modes({
      sizes: Object.keys(SIZES).map((k) => ({ key: k, name: SIZE_NAMES[k], pairs: SIZES[k] })),
      // on the Pi rail, before the unlock, every size answers a tap with the ask (start() gates it), not a progress
      // line: his rule, 8 Oct ('anything more than a ten pair load asks for 8 pi'). Owned, the normal progression applies.
      unlockedSizes: this.pi.askFirst() ? Object.keys(SIZES) : unlocked,
      sizeHints: this.pi.doorHint() || (next ? hintFor[next] : 'Every Load size is yours.'),
      sizeLocks: hintFor,
      dailyPlayed: s.daily.date === today && s.daily.played,
      rushOpen: this.pi.askFirst() || s.stats.loads >= 1,
      // the door opens where she left it (phase 0.4): her size, and her mood if it was Rush
      lastSize: s.profile.lastSize || 'regular',
      lastMode: s.profile.lastMode || 'laundry',
      lastSub: s.profile.lastSub || 'timed',
      // SAME AGAIN (DESIGN-T2 2.6): one tap from the room to the Load she just played. It goes HERE and not
      // on the results sheet, where "Another Load" already restarts the last pick exactly.
      again: this.game.comfort('sameAgain') && this.lastPick && !this.lastPick.daily ? { pick: this.lastPick, label: this._pickLabel(this.lastPick) } : null,
    }, (pick) => this.start(pick));
  }

  _pickLabel(p) {
    const size = SIZE_NAMES[p.size] || 'Regular';
    if (p.mode !== 'rush') return `${size} Laundry Day`;
    const sub = { timed: 'Timed', endless: 'Endless', balance: 'Basket Balance' }[p.sub || 'timed'];
    return `${size} Rush, ${sub}`;
  }

  start(pick) {
    const s = this.save, g = this.game;
    // the Pi rail's one choke point: every Load begins here (the door, Another Load, the Daily, a dev query),
    // so the ask for the whole dryer meets all of them. Always allowed on the web rail.
    if (!this.pi.allows(pick)) { this.pi.gate(pick); return null; }
    // directions before play (studio standard): each Rush variant explains itself once
    const howKey = pick.mode === 'rush' ? 'rushHow-' + (pick.daily ? 'daily' : pick.sub || 'timed') : null;
    if (howKey && !s.seen[howKey] && !this.params.has('load')) {
      this.ui.rushHow(pick.daily ? 'daily' : pick.sub || 'timed', () => { s.seen[howKey] = true; this.store.save(); this.start(pick); }, () => this.openDryer());
      return null;
    }
    // THE FIRST LOAD (3 Dec 2026, the ten second rule): until a player has finished one Load, the twin of the sock in
    // her hand glows (the Knows the drawer comfort, lent for that Load). Laundry Day only; never Rush or the Daily.
    g.firstLoad = pick.mode === 'laundry' && !pick.daily && !((s.stats || {}).loads > 0);
    this.lastPick = pick;
    rememberPick(s.profile, pick);   // her size and her mood, for the next time the door opens (phase 0.4)
    s.lastLoad = null;               // the folded laundry on the dryer top is put away as the next Load begins (phase 8)
    g.render.setFold(null);          // (the room does not redraw during a Load, so it goes now) and the note has done
    g.render.setOddBinNote(null);    // its job: the Load it spoke of is this one
    this.store.save();
    this.screens.showRoom(false);
    this.ui.closeSheet();
    this.fog = [];
    this.pendingCents = 0;      // cents found in the Load in progress (the save gets them at the results)
    this.jarBase = Math.max(0, Math.floor(s.economy.cents || 0));   // what the jar held when this Load started
    this.rolledThisLoad = 0;
    this.coinQueue = [];
    this.findQueue = [];
    this.ui.hideJar();
    this.tipping = false;
    this.tiltVis = 0;
    this.pulseMult = 1;
    this.shownMult = 1;
    g.render.setFog([]);
    const mode = pick.mode;
    let opts;
    if (pick.daily) {
      const date = localDateString();
      const load = dailyLoad(date, mode, { patternFirst: g.settings.patternFirst });
      opts = { load, mode, sub: pick.sub || null, daily: date };
      // the Daily keeps the generator version it was built at with its date (DESIGN-T2 5.1)
      if (mode === 'rush') { s.daily = { ...s.daily, date, gen: load.gen || 1, played: true, rushScore: null }; this.store.save(); }
    } else if (pick.sub === 'endless') {
      const seed = `endless|${Date.now()}|${Math.random()}`;
      const tier = tierNow(s, this.data.clothesline, 'rush');
      const pool = generateLoad({ seed, mode, sizeCount: 40, tier, heroes: this.ownedHeroDefs(), recentPacks: recentPacks(s), foundHeroes: this.foundHeroes(), recentHeroes: s.recentHeroes, patternFirst: g.settings.patternFirst });
      // start with 12 pairs; the dryer feeds the rest two socks at a time
      const first = new Set(pool.pairs.slice(0, 12).map((p) => p.seed));
      const load = { ...pool, pairs: pool.pairs.slice(0, 12), socks: pool.socks.filter((x) => x.pair === null || x.pair < 12), tiles: [...first, ...pool.odd.map((o) => o.seed)] };
      this.endlessQueue = pool.pairs.slice(12).map((p, i) => ({ ...p, index: 12 + i }));
      opts = { load, mode, sub: 'endless' };
    } else {
      const tier = pick.tier !== undefined ? pick.tier : tierNow(s, this.data.clothesline, mode);
      // a Laundry Day Load plays the seed that was rolled ahead, the one the Odd Bin's note was read from (phase 8)
      const foretold = mode === 'laundry' && !pick.seed;
      const seed = pick.seed || (foretold ? s.nextSeed || freshLoadSeed() : undefined);
      if (foretold) s.nextSeed = freshLoadSeed();
      opts = { mode, sub: pick.sub || null, size: pick.size || 'regular', tier, seed, oddBin: s.oddBin, heroes: this.ownedHeroDefs(), recentPacks: recentPacks(s), foundHeroes: this.foundHeroes(), recentHeroes: s.recentHeroes };
    }
    const basket = this.equippedItem('basket');
    opts.basketScale = basket && basket.look && basket.look.radius ? basket.look.radius : 1;
    opts.basketBonus = basket && basket.look && basket.look.bonus ? basket.look.bonus : 1;   // the doll basket pays more (24 Sep)
    opts.basketLid = basketLid(basket && basket.look);   // the Open Suitcase's lid is solid (23 Sep)
    g.render.setBasketStyle(basket && basket.look);
    // 7.1: the basket lands in its own material for the whole of this Load
    g.basketMat = BASKET_STYLE_MATERIAL[(basket && basket.look && basket.look.style) || 'wicker'] || 'wicker';
    const ball = this.equippedItem('ball'), trail = this.equippedItem('trail');
    g.render.setBallStyle(ball && ball.look ? ball.look.roll : 'tight');
    g.render.setTrail(trail && trail.look ? trail.look.trail : null);
    // what the dryer DOES (DESIGN 9.5), from its data since DESIGN-T2 6.1 (it was keyed by model name): `bigger`
    // Loads (the industrial one), `oneAtATime` from above (the clothesline), `portal` Loads once lore page 8 has
    // been read. Every finish is `regular`: a finish changes how the machine looks, never what it does.
    const dryer = this.equippedItem('dryer');
    const loads = dryerLoads(dryer && dryer.look);
    opts.arrival = dryerArrival(dryer && dryer.look);
    if (!opts.load && !pick.daily) {
      if (loads === 'bigger') opts.sizeCount = (SIZES[opts.size] || 20) + 5;
      // THE FIRST LOAD is a small one (3 Dec 2026): four pairs and one odd sock, so a clumsy first round is won in a
      // minute (measured: about 16 game s to reach the table, then about 7.5 a pair; five pairs ended at 52 to 53 s)
      if (g.firstLoad) { opts.sizeCount = 4; opts.oddMax = 1; }
      if (loads === 'portal' && s.lore.includes(8)) {
        const third = this.data.heroes.find((h) => h.source === 'portal');
        if (third) opts.portalHero = third.id;
      }
    }
    // POCKET FINDS (DESIGN-T2 2.2): at most one a Load, decided from the Load's own seed once it exists,
    // out of the finds she does not have and whose Load count she has reached.
    opts.pickFind = (load) => findForLoad(this.data.finds, {
      loadSeed: load.seed, size: load.size || opts.size || 'regular',
      have: s.finds, loads: s.stats.loads, stats: s.stats,
    });
    this.currentOpts = opts;
    g.render.setView('table');
    return g.startLoad(opts);
  }

  // THE ODD BIN'S NOTE (phase 8): the line to show when the next Laundry Day Load will bring a mate home, else null.
  // The next Load is generated exactly as the door would start it (her size, her tier, today's Bin); the reunion is
  // the seed's own draw, so a size she changes at the door cannot make the note untrue.
  oddBinNote() {
    const s = this.save;
    if (!s || !s.oddBin.length || !s.nextSeed) return null;
    const key = s.nextSeed + '|' + s.oddBin.map((b) => b.sockSeed).join(',');
    if (this._noteKey === key) return this._note;
    const load = generateLoad({ seed: s.nextSeed, mode: 'laundry', size: s.profile.lastSize || 'regular', tier: tierNow(s, this.data.clothesline, 'laundry'), oddBin: s.oddBin, heroes: this.ownedHeroDefs(), recentPacks: recentPacks(s), patternFirst: this.game.settings.patternFirst });
    this._noteKey = key;
    this._note = mateIsNext(load) ? noteLine(s.nextSeed) : null;
    return this._note;
  }

  // ---------- results ----------
  _results() {
    const g = this.game, S = g.session, s = this.save;
    this.ui.showHUD(false);
    this.audio.duck(true);
    this.audio.play('results');
    const daily = this.currentOpts && this.currentOpts.daily;
    const out = applyResults(s, S, { now: Date.now(), clothesline: this.data.clothesline, lore: this.data.lore, heroes: this.data.heroes, unlocks: this.data.unlocks, finds: this.data.finds, levels: this.data.levels, daily: !!daily });
    // the pairs she put in the basket stay folded on the dryer top until her next Load (phase 8, tomorrow)
    const folded = [...S.balls.values()].filter((b) => b.state === 'basket' && b.seed).map((b) => b.seed);
    s.lastLoad = folded.length ? { balls: folded.slice(-5), day: localDateString() } : null;
    if (daily && S.mode === 'rush') {
      s.daily.rushScore = S.stats.rushPoints;
      s.dailyHistory = [{ date: daily, gen: (S.load && S.load.gen) || 1, score: S.stats.rushPoints, rare: rarest(S.load, 3) }, ...s.dailyHistory.filter((d) => d.date !== daily)].slice(0, 30);
    }
    if (daily && S.mode === 'laundry') s.daily.laundryPlays = (s.daily.date === daily ? s.daily.laundryPlays : 0) + 1;
    if (daily) s.dailyDays = [daily, ...(s.dailyDays || []).filter((d) => d !== daily)].slice(0, 400);
    this.store.save();
    this._refreshComforts();
    // one peg chime, after the results jingle has finished (they clashed when played together)
    if (out.pegs.length) setTimeout(() => this.audio.play('peg'), 1000);
    const kind = ({ timed: 'Timed', endless: 'Endless', balance: 'Basket Balance' })[S.sub] || 'Timed';
    const title = daily
      ? (S.mode === 'rush' ? `Daily Rush, ${prettyDate(daily)}.` : `Daily Laundry Day, ${prettyDate(daily)}. All put away.`)
      : (S.mode === 'laundry' ? `A ${SIZE_NAMES[S.load.size] || ''} Load, all put away.` : (SIZE_NAMES[S.load.size] ? `${kind} Rush on a ${SIZE_NAMES[S.load.size]} Load.` : `${kind} Rush.`));
    this.lastResults = { out, title };
    // the Daily Rush board (DESIGN 9.7: client side): this device's best Dailies, today marked
    const board = daily && S.mode === 'rush'
      ? s.dailyHistory.slice().sort((a, b) => b.score - a.score || (a.date < b.date ? 1 : -1)).slice(0, 5).map((d) => ({ date: prettyDate(d.date), score: d.score, today: d.date === daily }))
      : null;
    const best = S.mode === 'rush' && s.stats.rushBest ? s.stats.rushBest[S.load.size || 'regular'] : null;
    this.ui.results({ session: S, out, title, daily: daily && S.mode === 'rush', board, days: s.dailyHistory.length, best }, {
      onAgain: () => { this.audio.duck(false); if (daily && S.mode === 'rush') this.start({ mode: 'laundry', size: 'regular' }); else this.start(this.lastPick || { mode: 'laundry', size: 'regular' }); },
      onRoom: () => { this.audio.duck(false); this.showRoom(); },
      // the first Load's song: to the radio, where the two songs sit with their switches (24 Sep)
      onRadio: () => { this.audio.duck(false); this.showRoom(); this.screens.door('radio'); },
      onShare: () => this.shareDaily(S, daily),
      onLore: (id) => this.screens.lorePage(id, () => this._results2()),
    });
  }

  _results2() {
    // return from a lore page to the room (the results have been applied already)
    this.audio.duck(false);
    this.showRoom();
  }

  // ---------- pause ----------
  pause() {
    const g = this.game;
    if (g.state !== 'play' && g.state !== 'sweep') return;
    g.paused = true;
    this.ui.pauseMenu({
      onResume: () => { g.paused = false; },
      onLeave: () => { g.paused = false; g.abandonLoad(); this.showRoom(); },
      onSettings: () => this.openSettings(() => this.pause()),
      onHow: () => this.ui.howTo(() => { g.paused = false; }, 'Back to the table', { onCancel: () => { g.paused = false; } }),
    });
  }

  openSettings(after) {
    this.ui.settings(this.game.settings, {
      onChange: (k, v) => this.setSetting(k, v),
      onExport: () => exportJSON(this.save),
      onImport: async (text) => {
        const d = importJSON(text);
        this.save = await this.store.replace(d);
        this._afterSaveSwap();
        // the open sheet shows the imported settings (the status line is set by the caller after this returns)
        this.ui.onClose = null;
        this.openSettings(after);
      },
      onReset: async () => {
        const g = this.game;
        // a Load in progress ends without results, and the reset room is where the player lands
        if (g.state === 'play' || g.state === 'sweep' || g.state === 'dump' || g.state === 'drying') { g.paused = false; g.abandonLoad(); }
        const fresh = freshSave();
        // settings are about the player, not the progress: they stay
        fresh.profile.settings = { ...g.settings };
        fresh.profile.seenHowTo = this.save.profile.seenHowTo;
        this.save = await this.store.replace(fresh);
        this._afterSaveSwap();
        this.ui.onClose = null;
        this.ui.closeSheet();
        this.showRoom();
      },
      onClose: () => { if (after) after(); },
      tester: this._testerPanel(after),
    });
  }

  // Settings > Tester, only on a device that passed the workbench door. The same code as ?unlockall=1, without the
  // link: a link lands on whichever of lucidwinds.com and www.lucidwinds.com it names (two origins, two saves), and
  // the first visit after a deploy runs the old cached modules. A button is in the game he is actually playing.
  _testerPanel(after) {
    let ok = false;
    try { ok = isTester(localStorage); } catch (e) { ok = false; }
    if (!ok) return null;
    const reopen = (line) => { this._afterSaveSwap(); this.ui.onClose = null; this.openSettings(after); this.ui.hint(line, 0, { sticky: true }); };
    return {
      hasBackup: hasBackup(localStorage),
      onOpenAll: async () => {
        const did = unlockNow({ storage: localStorage, save: this.save, now: Date.now(), ctx: this._grantCtx() });
        if (!did) { this.ui.hint('Could not back up your save, so nothing was changed.'); return; }
        await this.store.save();
        reopen('Everything is open on this device. Your own save is backed up.');
      },
      onPutBack: async () => {
        const data = backupData(localStorage);
        if (!data) { this.ui.hint('There is no backup on this device.'); return; }
        this.save = await this.store.replace(data);
        try { localStorage.removeItem(BACKUP_KEY); } catch (e) { /* the save is already back */ }
        reopen('Your own save is back on this device.');
      },
    };
  }

  _grantCtx() { return { unlocks: this.data.unlocks, lore: this.data.lore, clothesline: this.data.clothesline, heroes: this.data.heroes, finds: this.data.finds }; }

  _afterSaveSwap() {
    this._applySettings();
    const st = this.game.settings;
    this.audio.setEnabled(st.sound);
    this.audio.setMusic(st.music);
    this.game.atlas.setMode(st.cvd);
    this._refreshComforts();
    this.game.table.heldScale = this.game._heldScale();
    this._beds();
    this.screens.refresh();
  }

  putBackButton() {
    const g = this.game;
    if (g.state !== 'play') return;
    if (g.play.putBack()) g.sfx('grab');
  }

  spreadButton() {
    const g = this.game;
    if (g.state !== 'play') return;
    const pts = [];
    for (let i = 0; i < 9; i++) pts.push({ x: -0.3 + i * 0.075, y: 0, z: -0.1 + Math.sin(i) * 0.25 });
    if (g.settings.reduceMotion) { this.fadeReshuffle(); return; }
    const n = g.physics.shake(pts, { x: 0.3, z: 0.2 }, 0.9);
    this.audio.play('shuffle', { bodies: n });
  }

  // reduce motion: the pile fades and reappears loosened, with no throw
  fadeReshuffle() {
    const g = this.game, P = g.physics;
    const socks = [...g.table.ents.values()].filter((e) => e.kind === 'sock' && e.state === 'table' && !e.inBin);
    const items = socks.map((e) => ({ id: e.id, silId: e.sock.silId, scale: e.sock.scale }));
    const obstacles = [];
    for (const e of g.table.ents.values()) {
      if (e.kind !== 'ball' || e.state !== 'table' || e.packed) continue;
      const p = P.pose(e.id);
      if (p && !P.inBasket(p, 0.02)) obstacles.push({ x: p.x, z: p.z, r: PHYS.ball.radius, h: p.y + PHYS.ball.radius });
    }
    for (const e of socks) { P.remove(e.id); g.play.unwatch(e.id); }
    P.dump(items, { seed: (Math.random() * 1e9) | 0, record: false, obstacles });
    for (const e of socks) { g.table.snapshotOne(e.id); e.fade = 1; }
    this.audio.play('shuffle', { bodies: 6 });
  }

  // Sorting by feel: a shake nudges look alike colours toward each other
  looseSort(pts) {
    const g = this.game, P = g.physics;
    const socks = [...g.table.ents.values()].filter((e) => e.kind === 'sock' && e.state === 'table' && !e.inBin);
    for (const e of socks) {
      const rec = P.get(e.id);
      if (!rec || rec.frozen) continue;
      const hue = decode(e.sock.seed).hue / 64;
      const tx = -0.3 + hue * 0.6;
      const t = rec.rb.translation();
      rec.rb.applyImpulse({ x: (tx - t.x) * rec.rb.mass() * 0.9, y: 0, z: 0 }, true);
    }
    void pts;
  }

  // ---------- Rush powers (DESIGN 4.2) ----------
  usePower(key) {
    const g = this.game, S = g.session, P = g.play;
    if (!this.powerReady(key)) { this.ui.hint('Not enough power dots yet. Every 5 pairs in a row earns one.'); return; }
    if (key === 'static') {
      const h = P.hand;
      if (!h || h.kind !== 'sock') { this.ui.hint('Pick up a sock first, then Static Cling pulls its twin out.'); return; }
      const mate = S.mateOf(h.id);
      if (mate === null) { this.ui.hint('This one has no twin on the table.'); return; }
      S.usePower('static');
      P.bringToHand(g.table.ents.get(mate));
    } else if (key === 'dryerSheet') {
      if (!this.fog.length || S.fogCleared) { this.ui.hint('There is no lint fog to clear.'); return; }
      S.usePower('dryerSheet');
    } else if (key === 'sockPuppet') {
      S.usePower('sockPuppet');
      this._puppetNext();
    } else if (key === 'spinCycle') {
      S.usePower('spinCycle');
      this.spinCycle();
    }
    this.audio.play('power');
  }

  // Sock Puppet: the next three pairs pair themselves and hop into the basket
  _puppetNext() {
    const g = this.game, S = g.session;
    if (S.puppet <= 0 || g.state !== 'play') return;
    const byKey = new Map();
    for (const s of S.socks.values()) if (s.state === 'table' && s.pair !== null) byKey.set(s.key, [...(byKey.get(s.key) || []), s.id]);
    const pair = [...byKey.values()].find((v) => v.length === 2);
    if (!pair) { S.puppet = 0; return; }
    S.puppet--;
    const [a, b] = pair.map((id) => g.table.ents.get(id));
    for (const e of [a, b]) { g.physics.setGhost(e.id, true); g.play.unwatch(e.id); S.setState(e.id, 'hand'); }
    const mid = { x: 0, y: 0.35, z: 0.05, qx: 0, qy: 0, qz: 0, qw: 1, scale: 0.4 };
    let n = 0;
    const done = () => {
      if (++n < 2) return;
      const r = S.match(a.id, b.id, { auto: true });
      if (!r.ok) return;
      g.table.remove(a.id); g.table.remove(b.id);
      const be = g.table.addBallEntity({ id: r.ball, tile: a.sock.tile, key: S.ball(r.ball).key });
      g.physics.addBall(r.ball, { pos: { x: 0, y: 0.35, z: 0.05 } });
      be.state = 'table';
      be.pop = 1;
      this.audio.play('thwip');
      g.play.lob(be);
      g.later(0.5, () => this._puppetNext());
    };
    for (const e of [a, b]) g.play.flyBusy(e, { ...(e.drawn || g.physics.pose(e.id)), scale: 1 }, () => mid, 0.45, () => { e.state = 'held'; e.viewPose = mid; done(); }, { arc: 0.15 });
  }

  // Spin Cycle: the pile lifts and settles sorted by colour
  spinCycle() {
    const g = this.game, P = g.physics;
    const socks = [...g.table.ents.values()].filter((e) => e.kind === 'sock' && e.state === 'table' && !e.inBin);
    socks.sort((a, b) => (decode(a.sock.seed).hue - decode(b.sock.seed).hue) || a.sock.seed.localeCompare(b.sock.seed));
    // two columns of socks lying across the table, rows a sock's width apart, a second layer on top for big piles
    const rows = Math.max(1, Math.floor((TABLE.front - TABLE.playBack - 0.1) / 0.12));
    const perLayer = rows * 2;
    socks.forEach((e, i) => {
      const layer = Math.floor(i / perLayer), k = i % perLayer;
      const c = k % 2, r = Math.floor(k / 2);
      const target = { x: -0.19 + c * 0.38, y: 0.02 + layer * 0.035, z: TABLE.playBack + 0.06 + r * 0.12 + layer * 0.05, qx: 0, qy: 0, qz: 0, qw: 1, scale: 1 };
      // reduce motion: the sorted pile grows in place instead of flying there
      if (g.settings.reduceMotion) { P.place(e.id, target, { x: 0, y: 0, z: 0, w: 1 }); g.table.snapshotOne(e.id); e.fade = 1; return; }
      P.setGhost(e.id, true);
      g.play.flyBusy(e, { ...(e.drawn || P.pose(e.id)), scale: 1 }, () => target, 0.9 + i * 0.01, () => {
        P.place(e.id, target, { x: target.qx, y: target.qy, z: target.qz, w: target.qw });
        P.setGhost(e.id, false);
        e.state = 'table';
        g.table.snapshotOne(e.id);
      }, { arc: 0.25 });
    });
  }

  // ---------- Basket Balance ----------
  _balanceLanded(id, p) {
    const g = this.game, S = g.session;
    if (this.tipping) return;
    const off = (p.x - BASKET.x) / g.physics.basketRadius;
    const tipped = S.addTilt(off);
    if (tipped) this.tipBasket();
    // the first landing of a sitting says WHY the basket leans (24 Sep, Stephen: "it doesn't seem to make any sense why the
    // basket tilts over"); the lean itself was only ever explained on the modes sheet
    else if (!this._balanceTold) { this._balanceTold = true; this.ui.hint(`The basket leans toward the side the ball landed on. Land the next one on the other side, or tap the basket to settle it (a streak point).`, 6500); }
    else if (Math.abs(S.tilt) > 0.6) this.ui.hint('The basket is leaning. Tap it to settle it (costs a streak point).');
  }

  settleBasket() {
    const S = this.game.session;
    if (!S || S.sub !== 'balance') return;
    S.settleBasket();
    this.audio.play('click');
  }

  tipBasket() {
    const g = this.game, S = g.session;
    this.tipping = true;
    this.audio.play('tip');
    this.ui.hint('The basket tipped over. Shoot those again.');
    g.play.unpackAll();
    const inside = [...S.balls.values()].filter((b) => b.state === 'basket').map((b) => b.id);
    const dir = Math.sign(this.tiltVis || 1);
    let t = 0;
    const anim = () => {
      t += 1 / 30;
      // keep the spilled balls awake while the basket turns over, so they fall out instead of riding it
      if (t < 1.4) for (const id of inside) g.physics.thaw(id);
      const a = t < 0.5 ? (t / 0.5) * 1.35 : t < 1.4 ? 1.35 : Math.max(0, 1.35 - (t - 1.4) * 2);
      g.render.setBasketTilt(0, dir * a);
      g.physics.setBasketTilt(0, dir * a);
      if (t < 2.2) g.later(1 / 30, anim);
      else { this.tipping = false; this.tiltVis = 0; }
    };
    anim();
    for (const id of inside) { g.physics.thaw(id); g.play.watchItem(id); }
    S.spill(inside);
  }

  // ---------- lint fog (DESIGN 4.2, 5: Rush tier 6 and up) ----------
  _setupFog() {
    const S = this.game.session;
    this.fog = [];
    if (!S || S.mode !== 'rush' || !S.load.fog) return;
    const r = rng32(7);
    for (let i = 0; i < 6; i++) this.fog.push({ x: (r() - 0.5) * 0.6, y: 0.14, z: -0.3 + r() * 0.75, s: 0.16 + r() * 0.08, vx: (r() - 0.5) * 0.02, vz: (r() - 0.5) * 0.02 });
    if (!this.save.seen.fogHint) { this.save.seen.fogHint = true; this.ui.hint('Lint fog drifts over the pile. A Dryer Sheet clears it.', 0, { sticky: true }); }
  }

  // ---------- Endless feed ----------
  _feed() {
    const g = this.game, S = g.session;
    if (!this.endlessQueue || !this.endlessQueue.length) return;
    if (g.physics.counts().total >= PHYS.bodyBudget) return;
    const p = this.endlessQueue.shift();
    const loadSock = { seed: p.seed, pair: p.index, odd: null, insideOut: false, hero: p.hero };
    // tiles: everything on the table and the balls you can still see in the basket keep theirs. Only when the
    // atlas is full does a packed ball (deep in the basket) give its tile up; it borrows a visible ball's look.
    const live = new Set([...S.socks.values()].filter((x) => x.state !== 'balled').map((x) => x.seed));
    for (const b of S.balls.values()) {
      const e = g.table.ents.get(b.id);
      if (b.state !== 'basket' || (e && !e.packed)) live.add(b.seed);
    }
    // (the atlas holds 64 designs: with that many in view, the dryer waits)
    if (live.size >= 63 && !live.has(p.seed)) { this.endlessQueue.unshift(p); return; }
    const { map } = g.atlas.assign([...live, p.seed]);
    const shown = [...S.balls.values()].map((b) => g.table.ents.get(b.id)).find((e) => e && !e.packed && g.atlas.slots[e.ball.tile] === S.ball(e.id).seed);
    for (const e of g.table.ents.values()) {
      if (e.kind !== 'ball' || !e.packed) continue;
      if (g.atlas.slots[e.ball.tile] !== S.ball(e.id).seed) e.ball.tile = shown ? shown.ball.tile : map.get(p.seed);
    }
    const sp = decode(p.seed);
    const hero = sp.hero && this.heroById(sp.hero);
    for (let k = 0; k < 2; k++) {
      const id = g.table.newId();
      S.addSock(id, loadSock);
      const sock = { id, seed: p.seed, silId: hero ? silIndex(hero.silhouette) : sp.silhouette, scale: sp.size === 1 && !sp.hero ? 0.82 : 1, tile: map.get(p.seed), insideOut: false, spec: sp, hero: hero || null };
      const e = g.table.addSockEntity(sock);
      g.physics.dropSock(id, sock.silId, { scale: sock.scale, rand: Math.random });
      e.state = 'table';
      g.table.snapshotOne(id);
      g.play.watchItem(id);
      // the dryer feeds them: each sock flies out of the door to where it lands
      if (g.settings.reduceMotion) e.fade = 1;
      else {
        const land = g.physics.pose(id);
        g.table.fly(e, { x: DRYER.x + (k - 0.5) * 0.1, y: DRYER.doorY, z: TABLE.back + 0.06, qx: land.qx, qy: land.qy, qz: land.qz, qw: land.qw, scale: 0.6 }, () => ({ ...(g.physics.pose(id) || e.drawn), scale: 1 }), 0.4, null, { arc: 0.12 });
      }
    }
    g.render.dryerGlow.intensity = 1.2;
    S.stats.fed += 2;
    this.audio.play('fly');
  }

  // ---------- Daily share card (DESIGN 9.7) ----------
  async shareDaily(S, date) {
    const c = document.createElement('canvas');
    c.width = 1080; c.height = 1350;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 1350);
    g.addColorStop(0, '#f6eddc'); g.addColorStop(1, '#e9dcc0');
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = '#4a3a2c';
    x.textAlign = 'center';
    x.font = '700 110px Fraunces, Georgia, serif';
    x.fillText('TUMBLE', 540, 190);
    x.font = '700 44px Nunito, sans-serif';
    x.fillText('Daily Rush, ' + prettyDate(date), 540, 270);
    x.font = '700 190px Fraunces, Georgia, serif';
    x.fillText(S.stats.rushPoints.toLocaleString(), 540, 520);
    x.font = '700 42px Nunito, sans-serif';
    x.fillStyle = '#7a6552';
    x.fillText(`${S.stats.matches} ${S.stats.matches === 1 ? 'pair' : 'pairs'}, best streak ${S.bestStreak}`, 540, 600);
    x.fillText("The day's three rarest socks", 540, 760);
    const rare = rarest(S.load, 3);
    rare.forEach((seed, i) => {
      const sp = decode(seed);
      const hero = this.heroOf(seed);
      const sil = hero ? silIndex(hero.silhouette) : sp.silhouette;
      // the sock fills its card, with its name underneath (a polaroid)
      const f = renderFlat(this.tileBytes(seed), 256, sil, { w: 272, h: 250, pad: 0.03 });
      const id = new ImageData(f.rgba, f.w, f.h);
      const tmp = document.createElement('canvas'); tmp.width = f.w; tmp.height = f.h;
      tmp.getContext('2d').putImageData(id, 0, 0);
      x.save();
      x.translate(210 + i * 330, 1010);
      x.rotate((i - 1) * 0.1);
      x.shadowColor = 'rgba(74,58,44,.22)'; x.shadowBlur = 24; x.shadowOffsetY = 8;
      x.fillStyle = '#fbf5e9';
      x.fillRect(-150, -170, 300, 350);
      x.shadowColor = 'transparent';
      x.drawImage(tmp, -136, -156);
      const name = this.nameOf(seed);
      x.fillStyle = '#4a3a2c';
      // the name on one or two lines, at a size that reads in a feed
      x.font = '700 28px Nunito, sans-serif';
      let l1 = '', l2 = '';
      for (const w of name.split(' ')) { const t = l1 ? l1 + ' ' + w : w; if (!l2 && x.measureText(t).width <= 272) l1 = t; else l2 = l2 ? l2 + ' ' + w : w; }
      if (l2) { x.fillText(l1, 0, 126, 276); x.fillText(l2, 0, 160, 276); } else x.fillText(l1, 0, 142, 276);
      x.restore();
    });
    x.font = '700 36px Nunito, sans-serif';
    x.fillStyle = '#7a6552';
    x.fillText('Sky Wolf Studio', 540, 1290);
    const blob = await new Promise((res) => c.toBlob(res, 'image/png'));
    const file = new File([blob], `tumble_daily_${date.replace(/\D/g, '')}.png`, { type: 'image/png' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'TUMBLE Daily Rush', text: `TUMBLE Daily Rush, ${prettyDate(date)}: ${S.stats.rushPoints.toLocaleString()} points` }); return; }
    } catch (e) { /* cancelled */ }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    this.ui.hint('Share card saved.');
  }

  devApi() {
    const api = this.game.devApi();
    const app = this;
    api.app = {
      save: () => JSON.parse(JSON.stringify(app.save)),
      data: () => ({ heroes: app.data.heroes.length, lore: app.data.lore.pages.length, unlocks: app.data.unlocks.items.length, pegs: app.data.clothesline.pegs.length,
        finds: ((app.data.finds || {}).items || []).length, sets: ((app.data.finds || {}).sets || []).length, comforts: ((app.data.finds || {}).comforts || []).length }),
      // the room's hotspot anchors, so a gate can ask where a thing is instead of guessing at pixels
      anchors: () => app.screens.room.anchors,
      openDryer: () => app.openDryer(),
      start: (p) => { app.start(p); return true; },
      grant: (what) => { Object.assign(app.save.economy, what.economy || {}); for (const u of what.unlocks || []) if (!app.save.unlocks.includes(u)) app.save.unlocks.push(u); for (const p of what.pegs || []) if (!app.save.clothesline.includes(p)) app.save.clothesline.push(p); Object.assign(app.save.stats, what.stats || {}); if (what.seenHowTo) app.save.profile.seenHowTo = true; app._refreshComforts(); app.store.save(); app.screens.refresh(); return true; },
      screen: (name, arg) => { app.screens.open(name, arg); return true; },
      ui: () => ({ sheetOpen: !!app.ui.open, title: app.ui.$('sheetTitle').textContent, hint: app.ui.$('hint').textContent }),
      powerReady: (k) => app.powerReady(k),
      usePower: (k) => { app.usePower(k); return true; },
      state: () => app.game.state,
    };
    return api;
  }
}

// '2026-09-17' -> 'September 17, 2026' (the ISO date is a key, never shown)
export function prettyDate(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  if (!y || !m || !d) return String(iso);
  return new Date(y, m - 1, d).toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' });
}

// rarity of a design for share cards: heroes first, then the fussier patterns and shapes
export function rarity(seed) {
  const sp = decode(seed);
  if (sp.hero) return 100;
  const fam = FAMILY_FUSS[sp.family] || 1;
  const sil = { 3: 3, 7: 3, 5: 2, 4: 2, 6: 1 }[sp.silhouette] || 0;
  return fam * 3 + sil + (sp.condition ? 1 : 0) + (sp.cuffStyle >= 4 ? 1 : 0) + (sp.kid ? 1 : 0);
}

// the rarest designs of a Load, never two that share a name (a decoy and its original look alike on a card)
export function rarest(load, n) {
  const seeds = [...new Set(load.pairs.map((p) => p.seed))].sort((a, b) => rarity(b) - rarity(a) || a.localeCompare(b));
  const out = [], seen = new Set();
  for (const sd of seeds) {
    const sp = decode(sd);
    const k = sp.hero ? 'hero:' + sp.hero : sockName(sp);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(sd);
    if (out.length === n) return out;
  }
  for (const sd of seeds) { if (out.length >= n) break; if (!out.includes(sd)) out.push(sd); }
  return out;
}

export { sha256, specKey, owns, buy, canBuy, ownedHeroes, tierParams, THREE };
