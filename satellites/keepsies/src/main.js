/**
 * Boot and the screen router.
 *
 * Screens: title, rules, match, results, pause. Each is a DOM veil over one
 * canvas; the match is the only one that steps physics. From K2 the screens move
 * into `meta/` and `game/` as modules with `enter(params)` and `exit()`, and this
 * file becomes the router alone.
 *
 * DIRECTIONS BEFORE PLAY. The rules card is shown before the first match of the
 * mode, which is a studio standard and not a preference.
 */
import { detectQuality, forceQuality } from './render/quality.js?v=20261231a';
import { createStage, createOrbitRig, resize, draw, drawScene, drawInset, THREE, createLens, drawLens } from './render/scene.js?v=20261231a';
import { spyglassFor, scopePxPerM } from './core/spyglass.js?v=20261231a';
import { lookFit } from './core/framing.js?v=20261231a';
import { POUCH_MOUTH, POUCH, HEIRLOOM, HORIZON } from './render/plates.js?v=20261231a';
import { buildRingerGround } from './render/arenaEnv.js?v=20261231a';
import { makeMarbleMesh, makeContactShadow, placeContactShadow } from './render/marbleMesh.js?v=20261231a';
import { attachCameraControls } from './input/cameraCtl.js?v=20261231a';
import { createFx } from './render/fx.js?v=20261231a';
import { initPaper } from './render/paper.js?v=20261231a';
import { createKnuckle } from './input/knuckle.js?v=20261231a';
import { createPullback } from './input/pullback.js?v=20261231a';
import { attachPlacement } from './input/placement.js?v=20261231a';
import { createHand } from './render/hand.js?v=20261231a';
import * as AUDIO from './audio/synth.js?v=20261231a';
import { initPhysics, positionOf, specOf, velocityOf, place, removeMarble } from './core/physics.js?v=20261231a';
import { createRinger } from './game/ringer.js?v=20261231a';
import { RINGER_TECHNIQUES } from './core/techniques.js?v=20261231a';
import { launchSpeed } from './core/snap.js?v=20261231a';
import { clamp, len2, DEG, wrapPi } from './core/dmath.js?v=20261231a';
import * as SAVE from './meta/save.js?v=20261231a';
import { createCalibration, calibrationFrom } from './meta/onboarding.js?v=20261231a';
import { playPotCeremony } from './render/ceremony.js?v=20261231a';
import { createTurntable, createThumbnailer, useMaterialFactory, groupForGrid, starterGrant, provenance, hardnessWord, weightWord, TIER_ORDER, TIER_LABEL }
  from './meta/collection.js?v=20261231a';
import * as MARBLEMESH from './render/marbleMesh.js?v=20261231a';
import { bodySpec } from './core/marbleBody.js?v=20261231a';
import { createEconomy } from './meta/economy.js?v=20261231a';
import { createDrops } from './meta/drops.js?v=20261231a';
import * as RANSOM from './meta/ransom.js?v=20261231a';
import * as PROG from './meta/progression.js?v=20261231a';
import { createOnboarding, dustyLine } from './meta/beats.js?v=20261231a';
import { tierMatchOk, matchTheirStake, escrow, settle, recoverOnBoot, potUp, currentPot }
  from './game/match.js?v=20261231a';
import { makeRng } from './core/rng.js?v=20261231a';
import { makeMarbleMaterial } from './render/marbleMesh.js?v=20261231a';
import { art, loadIcons, ic } from './render/art.js?v=20261231a';
import { face } from './render/portraits.js?v=20261231a';
import * as PROV from './meta/provenance.js?v=20261231a';
import { marbleCard, matchCard, shareCanvas } from './render/share.js?v=20261231a';
import { makeStatueMesh, makeMoveMarks, markGhost, disposeStatueMesh } from './render/statues.js?v=20261231a';
import { figureFor, nextFigureFor, tileUrl, dressStatue } from './render/figures.js?v=20261231a';
import { SHAPES, SHAPE_ORDER, PER_PLAYER, MOVE_MAX, scaleFor, snap as snapGrid, legal as statueLegal, legalSpots } from './core/statues.js?v=20261231a';

const $ = (id) => document.getElementById(id);
const TEST = /[?&]keepsiestest=1/.test(location.search);

const G = {
  tuning: null, tier: null, stage: null, rig: null, ground: null, cam: null,
  knuckle: null, pullback: null, usePullback: false,
  R: null, meshes: new Map(), shadows: new Map(), prev: new Map(),
  acc: 0, last: 0, raf: 0, screen: 'title', frames: 0, booted: false,
  topDown: false, paused: false, freeCam: false,
  matchesPlayed: 0, seenRules: false, calib: { max: null },
  placeDrag: null, lastToast: 0, sunbeams: 0, said: '', lastFramedTurn: -1,
  save: null, calibrator: null, lastRollAudio: 0, warming: false,
  assist: true, lastAssist: 0, lastShooter: 0,
  scopeHold: false, nudgeTimer: 0, snapShown: false, aimUiOn: false,
  houseRules: { keepsies: true, slips: true, bombing: false, poison: false, ringSizeFt: 5, formation: 'cross', statues: false },
  catalog: null, turntable: null, thumbs: null, filter: 'all', inspecting: null, econ: null,
  drops: null, dropRng: null, stake: [], theirStake: [], anteOk: false
};

/* The house rules of DESIGN 8.3, as the player meets them: what each one DOES,
   not what it is called. Quickplay defaults are the design's. */
const HOUSE_RULES = [
  { key: 'keepsies', label: 'Keeps', sub: 'winner keeps the marbles' },
  { key: 'slips', label: 'Slips', sub: 'one redo for a fumble' },
  { key: 'bombing', label: 'Bombing', sub: 'drop shots allowed' },
  { key: 'poison', label: 'Poison', sub: 'knock out the enemy shooter' },
  /* Stephen's idea (step 9): two stone statues each, placed by drag before the lag */
  { key: 'statues', label: 'Statues', sub: 'two each' },
  { key: 'ringSizeFt', label: 'Ring', sub: 'five, seven, ten or thirteen foot', cycle: [5, 7, 10, 13],
    show: (v) => RING_WORD[v] || RING_WORD[10] },
  /* the lay of the thirteen: see FORMATIONS in game/ringer.js for what each one is */
  { key: 'formation', label: 'Lay', sub: 'cross, x, ring or bunch', cycle: ['cross', 'x', 'ring', 'bunch'],
    show: (v) => LAY_WORD[v] || LAY_WORD.cross }
];
/* ⛔ EVERY VALUE A CHIP CAN HOLD HAS ITS WORD (Astra, 4 Nov: k1-setup printed THE UNDEFINED, the lay chip
   reading a house rule that had no value until its first tap). A value with no word shows the game's
   own default, which is also what the rules play (core/rules-ringer.js DEFAULT_HOUSE_RULES). */
const RING_WORD = { 5: 'Five foot', 7: 'Seven foot', 10: 'Ten foot', 13: 'Thirteen foot' };
/* Astra's HUD and tier plates (step 5), as style sheet variables set once at boot through art() */
const ART_VARS = {
  '--pip-empty': 'ui/pip_ring.png', '--pip-lit': 'ui/pip_glass.png', '--chip': 'ui/plate_slate.png',
  '--level-strip': 'ui/level_up_strip.png', '--pot-cloth': 'ui/pot_cloth_r2.png', '--shadow-dark': 'env/shadow_dark.png', '--contact-lift': 'ui/contact_lift.png',
  '--hr-on': 'ui/house_rule_on.svg', '--hr-off': 'ui/house_rule_off.svg', '--voice': 'ui/note_slate.png',
  '--toast': 'ui/lid_called.png', '--result': 'ui/result_card.svg', '--scope': 'ui/frame_chalk.png',
  '--tray': 'ui/tray.png', '--tile-idle': 'ui/tile_idle.png', '--tile-pressed': 'ui/tile_pressed.png', '--tile-drag': 'ui/tile_dragging.png', '--not-here': 'ui/not_here_chip.png',
  '--ret-a': 'ui/reticle_settling.svg', '--ret-b': 'ui/reticle_settled.svg', '--aim-dash': 'ui/aim_dash.svg', '--aim-cap': 'ui/aim_cap.svg',
  '--hold-a': 'ui/hold_circle.svg', '--hold-b': 'ui/hold_circle_braced.svg', '--spin-marks': 'ui/spin_marks.svg', '--dial-cue': 'ui/dial_cue.svg',   /* m4, Astra round 3 */
  '--tier-common': 'ui/tier_common_tile.png', '--tier-uncommon': 'ui/tier_uncommon_tile.png', '--tier-rare': 'ui/tier_rare_tile.png',
  '--tier-epic': 'ui/tier_epic_tile.png', '--tier-grail': 'ui/tier_grail_tile.png',
  '--pill-common': 'ui/tier_common_pill.png', '--pill-uncommon': 'ui/tier_uncommon_pill.png', '--pill-rare': 'ui/tier_rare_pill.png',
  '--pill-epic': 'ui/tier_epic_pill.png', '--pill-grail': 'ui/tier_grail_pill.png'
};
/* the house rules' icons (Astra's sprite); the lay has none of its own and carries none */
const RULE_ICON = { keepsies: 'keeps', slips: 'slips', bombing: 'bombing', poison: 'poison', ringSizeFt: 'ring_size' };

/** A button's label with its icon beside the words (the words stay; the 48 px target is the button). */
function label(id, icon, text) {
  const b = $(id);
  if (!b) return;
  b.innerHTML = ic(icon) + '<span class="lbl"></span>';
  b.lastChild.textContent = text;
}
const LAY_WORD = { cross: 'The cross', x: 'The X', ring: 'The ring', bunch: 'The bunch' };

/* ------------------------------------------------------------------- boot */

/** ?ft=1 puts a frame-time line in the corner; ?reel=1 opens a screen that plays every sound once, in order, each named. Neither is on unless asked for. */
function testDoors() {
  const q = new URLSearchParams(location.search);
  if (q.get('ft') === '1') {
    const el = document.createElement('div');
    el.id = 'ftLine';
    el.style.cssText = 'position:fixed;left:8px;bottom:calc(6px + env(safe-area-inset-bottom,0px));z-index:99;font-size:.72rem;color:#e8dcc8;background:rgba(20,22,43,.8);padding:3px 8px;border-radius:5px;pointer-events:none';
    document.body.appendChild(el);
    G.ft = { el, sum: 0, max: 0, n: 0 };
  }
  if (q.get('reel') === '1') {
    const hit = (relSpeed, material, mm, other, surface) => () => AUDIO.impact({ relSpeed, material, diameterMm: mm, otherMm: other, surface: surface || null, seed: 0.5 });
    const REEL = [
      ['A soft click, glass on glass', hit(0.5, 'glass', 16, 16)], ['A firm click', hit(1.6, 'glass', 16, 16)], ['A hard click', hit(3.6, 'glass', 19, 16)],
      ['A big shooter on a small marble', hit(2.2, 'glass', 25, 14)], ['Clay on clay', hit(1.8, 'clay', 16, 16)], ['Steel on glass', hit(2.2, 'steel', 16, 16)],
      ['A marble landing on the dirt', hit(1.6, 'glass', 16, 0, 'dirt')],
      ['One marble rolling, slow then fast', () => { AUDIO.updateRolling([{ id: 901, speed: 0.4, surface: 'dirt', diameterMm: 16 }]); setTimeout(() => AUDIO.updateRolling([{ id: 901, speed: 2.6, surface: 'dirt', diameterMm: 16 }]), 600); setTimeout(() => AUDIO.updateRolling([]), 1300); }],
      ['The thumb warming up', () => { AUDIO.startWarming(); setTimeout(() => AUDIO.stopWarming(), 1200); }],
      ['A marble knocked out of the ring', hit(1.4, 'glass', 16, 0)]
    ];
    const box = document.createElement('div');
    box.id = 'reel';
    box.style.cssText = 'position:fixed;inset:0;z-index:98;background:#14162b;color:#e8dcc8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:20px;text-align:center';
    box.innerHTML = '<p style="margin:0;letter-spacing:.14em;text-transform:uppercase">Every sound, once</p><p id="reelNow" style="margin:0;min-height:3em;font-size:1.1rem"></p><button id="reelGo">Play the reel</button><button id="reelShut" class="quiet">Close</button>';
    document.body.appendChild(box);
    box.querySelector('#reelShut').addEventListener('click', () => box.remove());
    box.querySelector('#reelGo').addEventListener('click', () => {
      AUDIO.unlock();
      REEL.forEach((r, i) => setTimeout(() => { box.querySelector('#reelNow').textContent = (i + 1) + ' of ' + REEL.length + ': ' + r[0]; try { r[1](); } catch (e) { } }, 300 + i * 1700));
      setTimeout(() => { const n = box.querySelector('#reelNow'); if (n) n.textContent = 'That was all of them.'; }, 300 + REEL.length * 1700);
    });
  }
}

async function boot() {
  try { initPaper(document); } catch (e) { }   // the chalk hand and the lot behind the title and the result (render/paper.js)
  loadIcons();   // Astra's one sprite, fetched once and injected (render/art.js); a miss leaves the labels
  // every plate in the page names its art in data-art; this is the one place its URL is made
  for (const el of document.querySelectorAll('[data-art]')) el.style.backgroundImage = 'url(' + art(el.dataset.art) + ')';
  // and every plate the style sheet draws (step 5, the HUD and the tiers) is a variable made here
  for (const k in ART_VARS) document.documentElement.style.setProperty(k, 'url(' + art(ART_VARS[k]) + ')');
  const res = await fetch('src/data/tuning.json?v=20261231a');
  if (!res.ok) throw new Error('tuning.json did not load: ' + res.status);
  G.tuning = await res.json();
  G.save = SAVE.load();
  SAVE.watchOtherTabs();
  G.calib = calibrationFrom(G.save, G.tuning);
  G.seenRules = !!G.save.seen.rules;
  AUDIO.configure(G.tuning);
  AUDIO.setEnabled(G.save.settings.sound !== false);

  const cat = await fetch('src/data/marbles.json?v=20261231a');
  if (!cat.ok) throw new Error('marbles.json did not load: ' + cat.status);
  G.catalog = await cat.json();
  const dt = await fetch('src/data/droptables.json?v=20261231a');
  if (!dt.ok) throw new Error('droptables.json did not load: ' + dt.status);
  G.dropTables = await dt.json();

  /* a tester's tier (?quality=low|medium|high): this box has two cores and detection gives it low, while a
     Pixel 9 gets high, so the shot tools can ask for what the phone draws (KP_QUALITY) */
  const qWant = new URLSearchParams(location.search).get('quality');
  if (qWant === 'low' || qWant === 'medium' || qWant === 'high') forceQuality(qWant);
  G.tier = detectQuality(G.tuning);
  const canvas = $('stage');
  G.stage = createStage(canvas, G.tuning, G.tier);
  G.rig = createOrbitRig(G.stage, { target: { x: 0, y: 0.012, z: 0 }, distance: 2.2, elevationDeg: 33,
    fov: G.tuning.render.ringerCam.fov });
  G.ground = buildRingerGround(G.stage, G.tuning, { discRadius: 30 });

  /* the hit, seen close: a second lens at marble height on the same scene, and what a shot leaves in the air */
  G.fx = createFx(G.stage);
  G.hit = { lens: createLens(G.tier), cam: new THREE.PerspectiveCamera(13, 1, 0.006, 80), on: false, rect: null, sim: false, first: null, target: null, wall: 0, since: 0, stop: 0, slow: 0, lost: 0, n: 0, last: null };
  await initPhysics();
  G.turntable = createTurntable(G.stage, G.tuning);
  // the zoom aim: one narrow lens, square, on the same scene (core/spyglass.js)
  G.spy = { cam: new THREE.PerspectiveCamera((G.tuning.render.spyglass || {}).fovDeg || 5, 1, 0.02, 80), on: false, rect: null, info: null };
  useMaterialFactory(MARBLEMESH);
  try { testDoors(); } catch (e) { }
  G.thumbs = createThumbnailer(G.tuning);
  G.econ = createEconomy(G.tuning);
  G.drops = createDrops(G.dropTables, G.catalog, G.tuning);
  G.dropRng = makeRng((Date.now() ^ 0x9e3779b9) | 0);
  G.econ.clayPool();          // roll the day over before anything reads it
  G.econ.touchStreak();
  G.econ.onChange(() => { G.save = SAVE.load(); paintWallet(); });
  /* ⛔ FIRST, before anything else can read the inventory: if a pot was up when
     the tab last closed, everything in it comes home and the match never was. */
  const rec = recoverOnBoot();
  if (rec.recovered) G.save = SAVE.load();
  /* and then the windows that ran out while the game was closed, which is where
     most of them will run out: a 24 hour offer opened at midnight is almost never
     lapsed by a tab that is still open */
  const swept = RANSOM.sweepOnBoot(Date.now());
  if (swept.lapsed) G.save = SAVE.load();
  G.onboard = createOnboarding(G.tuning);
  grantStartersOnce();

  G.knuckle = createKnuckle(canvas, G.tuning, {
    taw: () => (G.R && (G.screen === 'match' || G.screen === 'calib') && canAim() ? G.R.tawOnScreen(G.rig) : null),
    aimAzimuth: () => wrapPi(G.rig.state.azimuth + Math.PI),
    // where a screen point lands on the dirt, so a flick's angle is the angle
    // between the two places the thumb was OVER, not an angle on glass
    groundPoint: (x, y) => groundPoint(x, y),
    groundFactor: () => Math.sin(G.rig.state.elevationDeg * DEG),
    calib: () => G.calib,
    bombingAllowed: () => !!G.R && G.screen === 'match' && G.R.canBomb(),
    onBrace: onBrace,
    onAim: onAim,
    onCancel: onSnapCancel,
    learning: () => learning(),
    /* m3 step 7: the dial turns the aim by the orbit's own gain, written where the orbit writes it */
    onDial: (dx) => { const k = dx * G.tuning.render.orbitRadPerPx; G.rig.state.userAz = (G.rig.state.userAz || 0) - k; G.rig.state.wantAzimuth -= k; },
    haptic: (k) => { if (navigator.vibrate) { try { navigator.vibrate(k === 'settle' ? 8 : 14); } catch (e) { } } },
    enabled: () => !G.usePullback && (G.screen === 'match' || G.screen === 'calib') && !G.paused && !G.moving && !G.statuesPlacing
  });
  G.knuckle.attach();
  G.hand = createHand($('hand'), G.tuning.snap.learn.hand);

  G.pullback = createPullback(canvas, G.tuning, {
    taw: () => (G.R && G.screen === 'match' && canAim() ? G.R.tawOnScreen(G.rig) : null),
    aimAzimuth: () => wrapPi(G.rig.state.azimuth + Math.PI),
    groundFactor: () => Math.sin(G.rig.state.elevationDeg * DEG),
    onDrag: (r) => { showPower(r.power01); },
    onAim: onAim,
    onCancel: () => hideAim(),
    enabled: () => G.usePullback && G.screen === 'match' && !G.paused
  });
  G.pullback.attach();

  attachStatues(canvas);   // before the camera: a statue move's finger is claimed first (step 10)
  /* ⛔ ONE OWNER PER FINGER (m3 law 14): the place drag registers before the camera, and while the thumb is
     braced the brace owns every finger, so a second finger can neither orbit nor turn the aim */
  G.place = attachPlacement(canvas, G, { canAim: () => canAim() });
  canvas.addEventListener('pointerdown', () => { if (G.R && G.R.state.simulating) { G.rig.state.watchSkip = true; G.rig.state.glide = null; G.rig.state.wantDistance = G.rig.state.distance; } });
  G.cam = attachCameraControls(canvas, G.rig, {
    orbitRadPerPx: G.tuning.render.orbitRadPerPx,
    isClaimed: (id) => G.knuckle.owns(id) || G.pullback.owns(id) || (G.placeDrag === id) || (G.moveDrag === id)
      || G.knuckle.state().bracing
  });

  addEventListener('resize', () => { if (resize(G.stage)) drawNow(); });
  if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (resize(G.stage)) drawNow(); });

  wireButtons();
  for (const [id, icon, text] of [['play', 'play', 'Play'], ['collect', 'your_marbles', 'Your marbles'],
    ['exitTitle', 'arcade', 'Sky Wolf Studio Arcade'], ['setupGo', 'play', 'Play'], ['setupBack', 'back', 'Back'],
    ['scopeBtn', 'zoom', 'Zoom'], ['snapHelp', 'the_snap', 'The snap'], ['topDown', 'top_down', 'Look'],
    ['pause', 'pause', 'Pause'], ['collBack', 'back', 'Back'], ['inspectBack', 'back', 'Back'],
    ['again', 'rematch', 'Rematch'], ['toTitle', 'home', 'Home'], ['resume', 'resume', 'Resume'],
    ['calibSkip', 'lag', 'I have played marbles before'],
    ['stUndo', 'undo', 'Undo'], ['stConfirm', 'confirm', 'Confirm'], ['moveStatue', 'move_statue', 'Move']]) label(id, icon, text);
  $('boot').hidden = true;
  paintWallet();
  showScreen('title');
  G.booted = true;
  G.last = performance.now();
  G.raf = requestAnimationFrame(frame);
  if (TEST) installDevHook();
}

function wireButtons() {
  $('play').addEventListener('click', () => {
    AUDIO.unlock();
    beginLesson();
    if (firstMatch()) { showScreen('rules'); return; }
    // calibration first, ONCE, because a player shooting against a stranger's
    // thumb can neither reach full power nor find the top of their own range
    if (!G.calib.own) { startCalibration(); return; }
    nextScreenForOnboarding();
  });
  $('calibSkip').addEventListener('click', () => { finishCalibration(null); });
  $('rulesGo').addEventListener('click', () => {
    const first = firstMatch();
    G.seenRules = true;
    SAVE.merge({ seen: { rules: true } });
    if (first) startFirstMatch(); else nextScreenForOnboarding();
  });
  $('rulesMore').addEventListener('click', () => { shortRules(false); });
  $('setupGo').addEventListener('click', () => { beginMatch(); });
  $('tinTake').addEventListener('click', () => { takeTheTin(); });
  $('poKeep').addEventListener('click', () => { $('pouchOpen').hidden = true; });
  /* the share cards (step 7): composed from live renders on the tap that asks, then the share sheet */
  $('inspectShare').addEventListener('click', async () => {
    if (!G.inspecting) return;
    const b = $('inspectShare'); b.disabled = true;
    try { const c = await buildMarbleCard(G.inspecting.entry, G.inspecting.item); await shareCanvas(c, G.inspecting.entry.id + '.png', G.inspecting.entry.name); }
    finally { b.disabled = false; }
  });
  $('shareMatch').addEventListener('click', async () => {
    const b = $('shareMatch'); b.disabled = true;
    try { const c = await buildMatchCard(); if (c) await shareCanvas(c, 'keepsies-match.png', $('resultTitle').textContent); }
    finally { b.disabled = false; }
  });
  $('setupBack').addEventListener('click', () => { showScreen('title'); });
  $('rsPay').addEventListener('click', () => {
    if (!G.ransomOffer) return;
    const r = RANSOM.pay(G.ransomOffer.uid, Date.now());
    if (!r.ok) { $('rsSay').textContent = r.reason; return; }
    PROV.record([PROV.event('reclaimed', G.ransomOffer.uid, { opp: G.ransomOffer.from || null, why: 'bought back' })]);
    G.save = SAVE.load();
    paintWallet();
    // it comes home the way anything else does, with its name said out loud
    $('rsSay').textContent = r.marble.name + ' is yours again.';
    $('rsPay').disabled = true;
    $('rsLater').textContent = 'Good';
    G.ransomOffer = null;
  });
  $('rsLater').addEventListener('click', () => {
    const after = G.ransomAfter;
    G.ransomOffer = null; G.ransomAfter = null;
    if (after) after(); else showScreen('title');
  });
  $('collect').addEventListener('click', () => openCollection());
  $('collBack').addEventListener('click', () => {
    const b = G.onboard && G.onboard.beat();
    if (b && b.id === 'firstKeepsies') { nextScreenForOnboarding(); return; }
    showScreen('title');
  });
  $('inspectBack').addEventListener('click', () => openCollection());
  // one finger drag spins the marble on the table
  $('stage').addEventListener('pointermove', (e) => {
    if (G.screen !== 'inspect' || !e.buttons) return;
    G.turntable.nudge(e.movementX || 0);
  });
  $('again').addEventListener('click', () => {
    G.stake = [];
    // during the first four minutes this button is not a rematch, it is the
    // next beat: after the game with Dusty it opens his tin
    if (G.onboard && G.onboard.active()) { nextScreenForOnboarding(); return; }
    showScreen('setup'); buildHouseRules(); buildAnte();
  });
  $('toTitle').addEventListener('click', () => { endMatch(); showScreen('title'); });
  /* the fine aim, the Zoom and the snap card (Sep 05, Stephen's phone) */
  for (const [id, dir] of [['nudgeL', -1], ['nudgeR', 1]]) {
    const b = $(id);
    const stop = () => { if (G.nudgeTimer) { clearTimeout(G.nudgeTimer); clearInterval(G.nudgeTimer); G.nudgeTimer = 0; } };
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault(); stop();
      if (!nudgeAim(dir)) return;
      const C = G.tuning.render.spyglass || {};
      /* a tap is one step. The repeat waits the way a keyboard does, so a slow frame between
         a thumb's down and up (measured: most of a second on the test rig) is still one step */
      G.nudgeTimer = setTimeout(() => {
        G.nudgeTimer = setInterval(() => { if (!nudgeAim(dir)) stop(); }, C.nudgeRepeatMs == null ? 140 : C.nudgeRepeatMs);
      }, C.nudgeRepeatDelayMs == null ? 350 : C.nudgeRepeatDelayMs);
    });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, stop);
  }
  $('scopeBtn').addEventListener('click', () => { setScopeHold(!G.scopeHold); });
  $('snapHelp').addEventListener('click', () => { openSnapCard(); });
  $('snapGo').addEventListener('click', () => {
    $('snapCard').hidden = true;
    SAVE.merge({ seen: { snapHelp: true } });
    G.save = SAVE.load();
  });
  /* m3 step 8: LOOK is held: straight down on the whole ring for as long as a finger stays on it */
  { const b = $('topDown'), on = (v) => (e) => { e.preventDefault(); G.topDown = v; };
    b.addEventListener('pointerdown', (e) => { on(true)(e); try { b.setPointerCapture(e.pointerId); } catch (err) { } });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, on(false)); }
  $('pause').addEventListener('click', () => { G.paused = true; $('pauseCard').hidden = false; });
  $('resume').addEventListener('click', () => { G.paused = false; $('pauseCard').hidden = true; });
  $('abandon').addEventListener('click', () => {
    G.paused = false; $('pauseCard').hidden = true; endMatch(); showScreen('title');
  });
}

/* ---------------------------------------------------------------- screens */

/**
 * Inspect's history (step 6): the latest event as a line ("Won off Dusty Coyle"; a reclaimed marble reads
 * Returned), and the whole list under it, oldest first. A marble from before provenance has its one line.
 */
/** A live render of a catalog entry at px, the same material the grid and the turntable draw. */
function renderOf(entry, px) {
  const c = document.createElement('canvas');
  c.width = c.height = px;
  if (!entry) return c;
  G.thumbs.open(px); G.thumbs.paint(c, entry, 0); G.thumbs.close();
  return c;
}

/** The marble card for an entry and, when you hold one, its history line (never a player id). */
function buildMarbleCard(entry, item) {
  const hist = item ? PROV.historyOf(G.save, item.uid) : [];
  const line = hist.length ? PROV.lineFor(hist[hist.length - 1]) : (item ? provenance(item).replace(/\.$/, '') : 'Not in your collection yet');
  return marbleCard({ render: renderOf(entry, 640), name: entry.name, lore: entry.lore || '', tier: entry.tier,
    tierWord: TIER_LABEL[entry.tier] || entry.tier, line });
}

/** The match card from the last result: the two sides of the pot (or the two shooters, for fair). */
function buildMatchCard() {
  const L = G.lastCard;
  if (!L) return null;
  const byId = (id) => G.catalog.marbles.find(m => m.id === id);
  /* m3 step 11, B11: her card has one window and three places on the pot cloth: the shooter in the window, the pot on the cloth (the two shooters when it was for fair) */
  const hero = byId(L.myTaw) || byId(L.mine[0]);
  const potIds = (L.mine.length || L.theirs.length) ? L.mine.concat(L.theirs) : [L.myTaw, L.theirTaw];
  const pots = potIds.map(byId).filter(Boolean).slice(0, 3).map(e => renderOf(e, 264));
  const tech = $('rTech').textContent;
  return matchCard({ title: $('resultTitle').textContent, hero: hero ? { render: renderOf(hero, 840), name: hero.name, label: 'Your shooter' } : null, pots, pot: $('rPot').textContent,
    score: 'Pocketed ' + $('rPocket').textContent, shots: 'Shots ' + $('rShots').textContent, techniques: tech && tech !== 'none yet' ? tech : '' });
}

function paintProvenance(item) {
  const el = $('iProv');
  el.textContent = '';
  const hist = item ? PROV.historyOf(G.save, item.uid) : [];
  if (!hist.length) { el.textContent = provenance(item); return; }
  const last = document.createElement('span');
  last.className = 'last';
  last.textContent = PROV.lineFor(hist[hist.length - 1]);
  el.appendChild(last);
  if (hist.length > 1) {
    const ul = document.createElement('ul');
    ul.className = 'hist';
    for (const e of hist) {
      const li = document.createElement('li');
      li.textContent = PROV.lineFor(e) + ', ' + new Date(e.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
      ul.appendChild(li);
    }
    el.appendChild(ul);
  }
}

/* the faces (render/portraits.js): Dusty across the ring at setup, kept it on his card, the 96 px chip in the
   HUD; anyone without a face shows none, never a placeholder */
function paintFaces() {
  const name = ($('oppName') && $('oppName').textContent) || 'Dusty Coyle';
  const set = (id, url) => { const el = $(id); if (!el) return; if (url) { if (el.dataset.src !== url) { el.src = url; el.dataset.src = url; } el.hidden = false; } else el.hidden = true; };
  set('oppFace', face(name, 'ring', 160));
  set('themFace', face(G.R ? (G.R.match.players[1] || {}).name : name, 'ring', 96));
  const head = ($('rsHead') && $('rsHead').textContent) || '';
  set('rsFace', face(head.replace(/ kept it$/, ''), 'kept_it', 160));
}

function showScreen(name) {
  G.screen = name;
  // the pouch reveal belongs to the moment of the buy: any screen change closes it (it is not a screen)
  if ($('pouchOpen')) $('pouchOpen').hidden = true;
  if (name === 'setup' || name === 'match' || name === 'ransom') paintFaces();
  if (name === 'rules') shortRules(learning());
  // a tester's under the floor camera (KEEPSIES_DEV.camera allowUnder) never outlives the screen it was asked on
  if (G.rig) G.rig.state.allowUnder = false;
  $('title').hidden = name !== 'title';
  $('calib').hidden = name !== 'calib';
  $('setup').hidden = name !== 'setup';
  $('rulesCard').hidden = name !== 'rules';
  $('hud').hidden = name !== 'match';
  $('collection').hidden = name !== 'collection';
  $('inspect').hidden = name !== 'inspect';
  $('results').hidden = name !== 'results';
  $('ransom').hidden = name !== 'ransom';
  $('tin').hidden = name !== 'tin';
  // the circle and the line are drawn by the frame loop of these two screens only: left alone they stood over the rules card's words
  if (name !== 'match' && name !== 'calib') { $('grabRing').hidden = true; $('dialCue').hidden = true; $('aimline').hidden = true; $('aimcap').hidden = true; if (G.hand) G.hand.hide(); }
  if (name !== 'inspect' && G.turntable) { G.turntable.clear(); G.inspecting = null; }
  if (name !== 'match') { $('pauseCard').hidden = true; G.paused = false; hideAim(); }
}

/** 8 Dec: the rules card is three short lines for a new player, the whole of it behind More; a player with a save gets the whole card. */
function shortRules(on) { $('rulesShort').hidden = $('rulesMore').hidden = !on; $('rulesAll').hidden = on; }

/* --------------------------------------------------------- calibration */

function startCalibration() {
  G.calibrator = createCalibration({
    tuning: G.tuning,
    save: G.save,
    onSay: (t) => { $('calibSay').textContent = t; },
    onProgress: (n) => calibDots(n),
    onDone: (r) => finishCalibration(r)
  });
  calibDots(0);
  $('calibSay').textContent = 'Thumb on the marble, and flick through it.';
  // no ring during calibration: the chalk ran straight through the middle of the
  // marble and read as a shelf edge it was balanced on
  if (G.ground) G.ground.chalk.visible = false;
  showScreen('calib');
  // a marble on dirt to snap, and nothing else on the screen
  startMatch({ seed: 20260904, forceFirst: 0, calibrating: true });
  showScreen('calib');
}

/* ----------------------------------------------------------- the lesson */

/* 8 Dec: a NEW player's first shots. seen.hand is 1 from their first Play to their first clean snap in a match (or that match's end), then 2.
   A save an older build made has had its practice or its rules card and never gets a 1: that player's rules and screens are as they were. */
function beginLesson() {
  const s = G.save, n = s.seen;
  if (n.hand || n.rules || n.onboarded || (n.beats || []).length || (s.profile.calib && s.profile.calib.max) || s.inventory.length || s.stats.matches) return;
  SAVE.merge({ seen: { hand: 1 } });
  G.save = SAVE.load();
}
function endLesson() {
  if (!learning()) return;
  SAVE.merge({ seen: { hand: 2 } });
  G.save = SAVE.load();
  G.hand.hide();
}
function learning() { return !!G.save && G.save.seen.hand === 1; }
/* 9 Dec: A NEW PLAYER'S FIRST MATCH STARTS AT ONCE: the title, the three line card, the ring. The practice is passed over the way its own skip
   passes it (the default power curve, and the next Play from the title asks for the three snaps), and the setup screen's choices are the ones it
   would have opened with: for fair, slips, five foot, the cross. Only the card's first gold tap does this, so a match left half way, a second
   match and a save that has been past the practice meet the screens they always met. No new save field. */
function firstMatch() { const b = learning() && !G.seenRules && G.onboard.beat(); return !!b && b.id === 'calibrate'; }
function startFirstMatch() {
  G.onboard.fire('calibrated');
  buildHouseRules(); buildAnte();
  beginMatch();
}
/** Was that a snap, or a push that still needs the picture? */
function clumsy(aim) { const L = G.tuning.snap.learn; return !!aim.pushed || aim.thumbSpeed < L.cleanSpeed || Math.abs(aim.fineDeg || 0) > L.cleanDeg; }
function stillHands() { try { return !!G.save.settings.reduceMotion || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
function updateHand(now) {
  const t = !G.handClean && mayBrace() && !G.knuckle.state().bracing && $('snapCard').hidden && $('toast').hidden ? G.R.tawOnScreen(G.rig) : null;
  if (t) G.hand.draw(now, t.x, t.y, t.r, stillHands()); else G.hand.hide();
}

function calibDots(n) {
  // Astra's four states: none, one, two and three snaps taken (calibration_0 to 3)
  const el = $('calibDots'), k = Math.max(0, Math.min(3, n | 0));
  el.textContent = '';
  el.style.backgroundImage = 'url(' + art('ui/calibration_' + k + '.svg') + ')';
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', k + ' of 3 snaps');
}

function finishCalibration(result) {
  G.calibrator = null;
  if (G.ground) G.ground.chalk.visible = true;
  if (result) {
    G.calib = { max: result.max, own: true, handedness: result.handedness };
    SAVE.merge({ profile: { calib: { v: 2, max: result.max, samples: result.samples }, handedness: result.handedness } });
    G.save = SAVE.load();
  }
  endMatch();
  /* ⛔ SKIPPING STILL FINISHES THE BEAT. Firing it only on a real result put a
     player who tapped Skip straight back into calibration, forever, because
     `nextScreenForOnboarding` asks the beat where to go and the beat had not
     moved. The beat is "the game has asked for your snap", not "the game got
     one": the default power curve is the cost of skipping, not a locked door. */
  G.onboard.fire('calibrated');
  nextScreenForOnboarding();
}

/**
 * Where the player goes next, asked of the onboarding rather than of a flag.
 *
 * ⛔ ONE PLACE DECIDES. Before this there were three: the play button, the end of
 * calibration and the rules card each had their own `if (G.seenRules)`, which is
 * how an onboarding grows a hole. Every one of them asks here now.
 */
/**
 * Fire an onboarding event and, if it moved a beat, say the new one out loud.
 *
 * ⛔ IT IS SAFE TO CALL FROM ANYWHERE. The beat decides whether it cares; a hook
 * that fires on every shot must not need to know which beat it is.
 */
function fireBeat(event) {
  if (!G.onboard || !G.onboard.active()) return false;
  const moved = G.onboard.fire(event);
  if (!moved.advanced) return false;
  const b = G.onboard.beat();
  // the stick is a second lesson: it is heard on the rival's next turn (rivalChat), a new player's after their first clean snap
  if (b && b.id === 'sticking') G.stickOwed = true;
  if (b && b.id === 'break') say(b.lines[0]);
  return true;
}

/* 9 Dec: DUSTY IS HEARD (DESIGN 16.3: one line a turn, spare and funny). His line was written as the turn passed and written over by "is
   shooting" in the same frame, and only a player who had already made a stick could have had one. Now he says it, waits CHAT_WAIT, and shoots:
   his marbles roll at least 1.95 s (322 rookie shots at five foot, median 3.9), so a line stands two and a half seconds or more and still ends
   with his turn. The stick lesson goes first and once. A turn with no room has no line: a technique's card is up, or statues are out (he may
   spend the turn moving one, and then nothing rolls). */
const CHAT_WAIT = 0.6;
function rivalChat(name) {
  const b = G.lastShooter === 0 && G.onboard ? G.onboard.beat() : null;
  if (!b || (b.id !== 'sticking' && b.id !== 'dusty') || G.R.match.statues.length || !$('toast').hidden) return '';
  const stick = b.id === 'sticking' && G.stickOwed && !learning();
  if (stick) G.stickOwed = false;
  // the first two of his ten are for before YOUR shot ("You go first") and would say the wrong thing here
  return name + ': "' + (stick ? b.lines[0] : dustyLine(2 + (G.chatTurn = (G.chatTurn || 0) + 1) % 8)) + '"';
}

function nextScreenForOnboarding() {
  const b = G.onboard && G.onboard.beat();
  if (!b) {
    if (G.seenRules) { showScreen('setup'); buildHouseRules(); buildAnte(); }
    else showScreen('rules');
    return;
  }
  if (b.id === 'calibrate') { startCalibration(); return; }
  if (b.id === 'tin') { openTin(); return; }
  // the break, the sticking beat and Dusty are all played on a real board, so
  // they go through the rules card once and then into a match
  if (!G.seenRules) { showScreen('rules'); return; }
  showScreen('setup'); buildHouseRules(); buildAnte();
}

/* ------------------------------------------------------------ the wallet */

/** What the player has, on the title and above the collection. */
function paintWallet() {
  const w = $('wallet');
  if (!w || !G.econ) return;
  const s = G.econ.snapshot();
  w.textContent = s.sunbeams + ' sunbeams, ' + s.clay.count + ' of ' + s.clay.max + ' clay';
}

/* -------------------------------------------------------- the collection */

/**
 * DESIGN 16.4: Dusty rattles the tin. The clay pool, all six cat's eyes and two
 * uncommons, once, on the first boot. The heirloom choice of three rares is a
 * screen of its own and lands with the pouches; the three candidates stay out of
 * the grant until then rather than being handed over silently.
 */
/**
 * ⛔ NOTHING IS GRANTED AT BOOT ANY MORE. The starters arrive in beat 4, out of
 * Dusty's tin, with the heirloom chosen rather than assigned. This is only the
 * safety net for a save that finished onboarding in an older build and would
 * otherwise open an empty collection.
 */
function grantStartersOnce() {
  if (G.save.inventory.length) return;
  if (!G.save.seen.onboarded) return;           // beat 4 has not happened yet
  const { give } = starterGrant(G.catalog, makeRng(20260904));
  SAVE.merge({ inventory: give });
  G.save = SAVE.load();
}

/**
 * Beat 4 of DESIGN 16: the tin, and the heirloom laid on a cloth.
 *
 * ⛔ THE STARTERS ARE GRANTED HERE, NOT AT BOOT. They used to arrive silently the
 * first time the page loaded, so a player met their whole collection before the
 * game had said a word about it, and the heirloom choice the design asks for did
 * not exist at all: `starterGrant` returned three candidates and nobody ever read
 * them. The two not picked go back into the pouch pool, which is what they are for.
 */
function openTin() {
  G.heirloomPick = null;
  const wrap = $('heirlooms');
  wrap.textContent = '';
  const three = G.onboard.heirlooms(G.catalog);
  /* ⛔ THE THREE ROLL IN INSIDE THE TIN, THEN LIE ON THE CLOTH (step 4). Each render is drawn once and the
     same canvas moves from the tin's mouth (clipped to its ellipse, Astra's anchor) to its resting place, so
     what you pick is the marble you watched arrive. Reduced motion: straight to the cloth. */
  const mouth = $('tinMouth');
  mouth.textContent = '';
  const still = (G.save.settings && G.save.settings.reducedMotion) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const canv = [];
  G.thumbs.open(HEIRLOOM.canvasPx);
  let i = 0;
  for (const e of three) {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'heir-' + e.id;
    const c = document.createElement('canvas');
    c.width = c.height = HEIRLOOM.canvasPx;
    const rest = document.createElement('span');
    rest.className = 'rest';
    b.appendChild(rest);
    b.appendChild(c);
    canv.push({ c, b });
    const nm = document.createElement('span');
    nm.className = 'nm';
    nm.textContent = e.name;
    b.appendChild(nm);
    const kit = document.createElement('span');
    kit.className = 'kit';
    kit.textContent = (e.passive || {}).name || '';
    b.appendChild(kit);
    b.addEventListener('click', () => pickHeirloom(e));
    wrap.appendChild(b);
    G.thumbs.paint(c, e, i++);
  }
  G.thumbs.close();
  /* ⛔ NOTHING WAITS ON THE ROLL. The places on the cloth are named and pressable from the first frame (the
     playthrough gate presses one at once, and so may a thumb); a press during the roll ends it there */
  G.tinFinish = null;
  if (!still) {
    canv.forEach(({ c }, k) => {
      c.className = 'roll';
      c.style.left = (20 + 30 * k) + '%';
      c.style.animationDelay = (k * 0.14) + 's';
      mouth.appendChild(c);
    });
    clearTimeout(G.tinRoll);
    G.tinFinish = () => {
      clearTimeout(G.tinRoll); G.tinFinish = null;
      for (const { c, b } of canv) { c.className = ''; c.style.left = ''; c.style.animationDelay = ''; b.insertBefore(c, b.children[1] || null); }
    };
    G.tinRoll = setTimeout(() => { if (G.tinFinish) G.tinFinish(); }, 1500);
  }
  // before the first tap there is nothing to read but a name and a two word kit,
  // so the cloth says what it is asking
  $('heirSay').textContent = 'Pick one up. It is yours for good.';
  $('tinTake').disabled = true;
  $('tinTake').textContent = 'Pick one first';
  showScreen('tin');
}

function pickHeirloom(entry) {
  if (G.tinFinish) G.tinFinish();   // a pick during the roll lays them on the cloth at once
  G.heirloomPick = entry;
  for (const b of $('heirlooms').querySelectorAll('button')) {
    b.className = b.id === 'heir-' + entry.id ? 'on' : '';
  }
  // the lore, because the choice should be made on the marble rather than on the stat
  $('heirSay').textContent = entry.lore || '';
  $('tinTake').disabled = false;
  $('tinTake').textContent = 'Take ' + entry.name;
}

function takeTheTin() {
  if (!G.heirloomPick) return;
  const { give } = starterGrant(G.catalog, makeRng(20260904));
  const pick = G.heirloomPick;
  give.push({
    id: pick.id, uid: pick.id + '-heirloom', acquired: Date.now(),
    source: 'starter', cosmeticSeed: 0.5
  });
  /* each marble's first event is written with it; the heirloom, the player's first rare, goes into the case
     (DESIGN 16.4 and 17: the first rare auto showcases, and a showcased marble is never staked), which is what
     the tin's line promises */
  const now = Date.now();
  SAVE.merge({ inventory: give, provenance: give.map(i => PROV.event('owned', i.uid, { at: i.acquired || now, why: i.source })) });
  const heir = pick.id + '-heirloom';
  let cased = false;
  SAVE.update((s) => {
    s.showcase = s.showcase || [];
    if (s.showcase.indexOf(heir) < 0 && s.inventory.some(i => i.uid === heir)) { s.showcase.push(heir); cased = true; }
  });
  if (cased) PROV.record([PROV.event('showcased', heir, { at: now + 1, why: 'first rare' })]);
  G.save = SAVE.load();
  G.onboard.fire('tookTheTin');
  openCollection();
}

function openCollection() {
  showScreen('collection');
  buildFilters();
  buildGrid();
  buildOffers();
  buildPouches();
  buildCase();
  $('pouchSay').textContent = '';
  /* ⛔ THE TIN HAS TO LEAD SOMEWHERE. Beat 4 ends on this screen with a shelf full
     of marbles and, before this, no way forward except BACK to a title screen: the
     one moment the game has just given the player everything, and it left them to
     guess. During the onboarding the way out IS the next beat. */
  const b = G.onboard && G.onboard.beat();
  if (b && b.id === 'firstKeepsies') label('collBack', 'play', 'Play him for real ones');
  else label('collBack', 'back', 'Back');
}

/**
 * Any open buy back offer, for as long as it is open.
 *
 * ⛔ THE ONLY PLACE A LAPSED WINDOW IS ANNOUNCED. "Let it go for now" on the card
 * after a match is not a decline, so if this row did not exist the offer would
 * quietly time out and the player would never learn there had been one.
 */
function buildOffers() {
  const wrap = $('offers');
  wrap.textContent = '';
  const open = RANSOM.openOffers(Date.now());
  const entryOf = (id) => G.catalog.marbles.find(m => m.id === id);
  for (const o2 of open) {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'offer-' + o2.uid;
    // every other place in the game that talks about a marble shows it, and this
    // is the one with a deadline on it
    const e = entryOf(o2.id);
    if (e) {
      try {
        const c = document.createElement('canvas');
        c.width = c.height = 88;
        G.thumbs.open(88);
        G.thumbs.paint(c, e, 0);
        G.thumbs.close();
        b.appendChild(c);
      } catch (err) { }
    }
    // Astra's envelope: the offer is a letter from whoever holds it
    const env = document.createElement('img');
    env.className = 'env'; env.alt = ''; env.src = art('ui/ransom_envelope.svg');
    b.appendChild(env);
    const words = document.createElement('span');
    words.className = 'words';
    const line = document.createElement('span');
    line.className = 'lead';
    line.textContent = 'Buy back ' + o2.name + ', ' + o2.price + ' sunbeams';
    const small = document.createElement('span');
    small.className = 'small';
    small.textContent = o2.from + ' has it. ' + RANSOM.timeLeftWords(o2.msLeft) + '.';
    words.appendChild(line);
    words.appendChild(small);
    b.appendChild(words);
    b.addEventListener('click', () => showRansomCard(o2, () => openCollection()));
    wrap.appendChild(b);
  }
}

/**
 * The pouches. Price and odds IN WORDS, per the plan's screen table, and the
 * pity counter shown as "next rare in N": a promise a player can watch is worth
 * more than one they have to take on faith.
 */
function buildPouches() {
  const row = $('pouches');
  row.textContent = '';
  const bal = G.econ.balance();
  const lv = PROG.snapshot(G.tuning);
  $('collWallet').textContent = bal + ' sunbeams, level ' + lv.level;
  /* ⛔ THE GATE IS A QUESTION, NOT A NUMBER. DESIGN 20 opens pouches at level 2,
     and the level lives in tuning.json only: the moment a screen writes
     `level >= 2` the unlock table has two homes and one of them will drift. */
  if (!PROG.unlocked('pouches', G.tuning)) {
    const p = document.createElement('p');
    p.className = 'why';
    p.textContent = 'Pouches open at level ' + PROG.unlockLevel('pouches', G.tuning)
      + '. Play a match, win or lose, and you are most of the way there.';
    row.appendChild(p);
    return;
  }
  for (const kind of Object.keys(G.dropTables).filter(k => k[0] !== '_')) {
    const t = G.dropTables[kind];
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'pouch-' + kind;
    b.disabled = bal < t.price;
    /* ⛔ A POUCH IS AN OBJECT WITH ITS TERMS ON IT (step 6): Astra's closed pouch, its price, its odds and
       the pity progress, all printed before the buy, never after */
    const img = document.createElement('img');
    img.className = 'pouchImg'; img.alt = ''; img.src = art('ui/pouch_' + kind + '_closed.webp');
    b.appendChild(img);
    const name = document.createElement('span');
    name.className = 'pname';
    name.textContent = t.name + ', ' + t.price + ' sunbeams';
    const odds = document.createElement('span');
    odds.className = 'sub';
    odds.textContent = t.odds;
    const sub = document.createElement('span');
    sub.className = 'sub pity';
    const guard = G.drops.nextGuarantee(kind);
    const promises = [];
    if (guard.rare != null) promises.push('a rare within ' + guard.rare);
    if (guard.epic != null) promises.push('an epic within ' + guard.epic);
    sub.textContent = promises.length ? 'Owed: ' + promises.join(', ') : '';
    b.appendChild(name); b.appendChild(odds); if (sub.textContent) b.appendChild(sub);
    b.addEventListener('click', () => openPouch(kind));
    row.appendChild(b);
  }
}

function openPouch(kind) {
  const res = G.drops.open(kind, G.dropRng, G.econ);
  G.save = SAVE.load();
  if (!res.ok) { $('pouchSay').textContent = 'Not enough sunbeams for that one.'; return; }
  // an uncommon has no lore line in the design, and "Blue Onion. " is a
  // sentence that stops; say where it came from instead
  let line = res.entry.name + (res.entry.lore ? '. ' + res.entry.lore : ', out of the pouch.');
  if (res.dust) line = res.entry.name + ' again, so it went to dust for ' + res.dust + '.';
  else if (res.rerolled) line = res.entry.name + '. You already hold every grail, so it came up an epic.';
  else if (res.pitied) line = res.entry.name + ', which the pouch owed you.';
  $('pouchSay').textContent = line;
  paintWallet();
  buildGrid();
  buildPouches();
  buildCase();
  showPouchOpen(kind, res, line);
}

/* Astra's open pouches: the mouth of each (anchors.json, in her 640 px master) as fractions of the plate */

/**
 * The reveal (step 6). The buy is already written; this only shows it: the open pouch with the live render of
 * what came out clipped inside its mouth, at once (no wait before Keep it; reduced motion changes nothing,
 * because nothing here moves).
 */
function showPouchOpen(kind, res, line) {
  const v = $('pouchOpen');
  $('poHead').textContent = (G.dropTables[kind] || {}).name || 'A pouch';
  $('poImg').src = art('ui/pouch_' + kind + '_open_r2.webp');
  /* m3 step 11, B10: her mouth ellipse at her 320 display, the render r 60 at its centre; B7: her lift and dark shadow under it, on the contact patch */
  const m = POUCH_MOUTH[kind] || POUCH_MOUTH.standard, mouth = $('poMouth'), pc = 100 / POUCH.display;
  mouth.style.left = (m[0] - m[2]) * pc + '%'; mouth.style.top = (m[1] - m[3]) * pc + '%';
  mouth.style.width = m[2] * 2 * pc + '%'; mouth.style.height = m[3] * 2 * pc + '%';
  $('poRest').style.left = m[0] * pc + '%'; $('poRest').style.top = (m[1] + POUCH.renderR * 0.6) * pc + '%';
  mouth.textContent = '';
  const c = document.createElement('canvas');
  c.width = c.height = POUCH.canvasPx;
  c.style.width = (POUCH.renderR / m[2] * 100) + '%';
  mouth.appendChild(c);
  G.thumbs.open(POUCH.canvasPx); G.thumbs.paint(c, res.entry, 0); G.thumbs.close();
  $('poName').textContent = res.entry.name;
  $('poTier').innerHTML = ic(res.entry.tier) + '<span></span>';
  $('poTier').lastChild.textContent = TIER_LABEL[res.entry.tier] || res.entry.tier;
  $('poTier').className = 'ribbon t-' + res.entry.tier;
  $('poSay').textContent = line;
  v.hidden = false;
}

/**
 * The case (step 6): Astra's shelf plate, six wells (twelve once the case is upgraded, DESIGN 17), with the
 * live render of each showcased marble at its well's centre. Hidden while the case is empty.
 */
const CASE_6 = [[150, 160], [450, 160], [750, 160], [150, 480], [450, 480], [750, 480]];
const CASE_12 = [[120, 160], [340, 160], [560, 160], [780, 160], [120, 330], [340, 330], [560, 330], [780, 330], [120, 500], [340, 500], [560, 500], [780, 500]];
function buildCase() {
  const wrap = $('caseWrap'), shelf = $('case');
  if (!wrap || !shelf) return;
  const uids = (G.save.showcase || []).filter(u => G.save.inventory.some(i => i.uid === u));
  wrap.hidden = !uids.length;
  shelf.textContent = '';
  if (!uids.length) return;
  const big = uids.length > 6, wells = big ? CASE_12 : CASE_6;
  shelf.style.backgroundImage = 'url(' + art(big ? 'ui/showcase_12.svg' : 'ui/showcase_6.svg') + ')';
  G.thumbs.open(96);
  uids.slice(0, wells.length).forEach((u, k) => {
    const item = G.save.inventory.find(i => i.uid === u);
    const e = item && G.catalog.marbles.find(mm => mm.id === item.id);
    if (!e) return;
    const c = document.createElement('canvas');
    c.width = c.height = 96;
    c.style.left = (wells[k][0] / 9) + '%'; c.style.top = (wells[k][1] / 6) + '%';
    c.title = e.name;
    const well = document.createElement('span');   // B7: her lift and dark shadow, under the render
    well.className = 'wellRest'; well.style.left = (wells[k][0] / 9) + '%'; well.style.top = (wells[k][1] / 6 + 3) + '%';
    shelf.appendChild(well);
    shelf.appendChild(c);
    G.thumbs.paint(c, e, k);
  });
  G.thumbs.close();
}

const FILTERS = [['all', 'All'], ['stakeable', 'Stakeable']].concat(
  TIER_ORDER.map(t => [t, TIER_LABEL[t]]));

function buildFilters() {
  const row = $('filters');
  row.textContent = '';
  for (const [key, label] of FILTERS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'flt-' + key;
    b.textContent = label;
    b.className = G.filter === key ? 'on' : '';
    b.addEventListener('click', () => { G.filter = key; buildFilters(); buildGrid(); });
    row.appendChild(b);
  }
  /* ⛔ THE ACTIVE FILTER IS ALWAYS IN VIEW (Astra, 4 Nov, k2-collection: the strip ran past the edge). The
     strip scrolls sideways, and rebuilding it on a tap threw the scroll back to All, so a tap on Grail
     left the lit chip off the right edge. Centre the lit one in the strip, never the page. */
  const lit = row.querySelector('button.on');
  if (lit) {
    const rr = row.getBoundingClientRect(), br = lit.getBoundingClientRect();
    row.scrollLeft += (br.left + br.width / 2) - (rr.left + rr.width / 2);
  }
}

/**
 * One tile per catalog entry with a count, because ten identical clay marbles
 * are ten marbles and one tile. Each tile is a tiny still of the real material,
 * drawn once into its own 2D canvas rather than kept as a live 3D view: a grid
 * of ninety six live marbles is ninety six draw calls for a menu.
 */
function buildGrid() {
  const grid = $('grid');
  grid.textContent = '';
  const groups = groupForGrid(G.save.inventory, G.catalog, G.filter, new Set(G.save.showcase || []));
  G.thumbs.open(128);
  let idx = 0;
  for (const g of groups) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tile t-' + g.entry.tier;   // the tier's frame and mark (step 5)
    b.id = 'tile-' + g.entry.id;
    const rib = document.createElement('span');
    rib.className = 'rib ' + g.entry.tier;
    b.appendChild(rib);
    const c = document.createElement('canvas');
    c.width = c.height = 96;
    b.appendChild(c);
    if (g.count > 1) {
      const n = document.createElement('span');
      n.className = 'cnt';
      n.textContent = String(g.count);
      b.appendChild(n);
    }
    const mk = document.createElement('span');
    mk.className = 'tmark'; mk.innerHTML = ic(g.entry.tier);
    b.appendChild(mk);
    const nm = document.createElement('span');
    nm.className = 'nm';
    nm.textContent = g.entry.name;
    // the tier in words too: never by colour alone (the style guide)
    const tw = document.createElement('span');
    tw.className = 'tw';
    tw.textContent = TIER_LABEL[g.entry.tier] || g.entry.tier;
    nm.appendChild(tw);
    b.appendChild(nm);
    b.addEventListener('click', () => openInspect(g.entry, g.items[0]));
    grid.appendChild(b);
    G.thumbs.paint(c, g.entry, idx++);
  }
  G.thumbs.close();
  if (!groups.length) {
    const p = document.createElement('p');
    p.style.color = 'var(--muted)';
    p.textContent = 'Nothing here yet.';
    grid.appendChild(p);
  }
}

function openInspect(entry, item) {
  G.inspecting = { entry, item };
  showScreen('inspect');
  const spec = G.turntable.show(entry);
  $('iTier').innerHTML = ic(entry.tier) + '<span></span>';
  $('iTier').lastChild.textContent = TIER_LABEL[entry.tier] || entry.tier;
  $('iTier').className = 'ribbon t-' + entry.tier;
  $('iName').textContent = entry.name;
  $('iLore').textContent = entry.lore || '';
  const dl = $('iTraits');
  dl.textContent = '';
  const rows = [
    ['Class', entry.class],
    ['Size', entry.diameterMm + ' mm'],
    ['Weight', weightWord(spec)],
    ['Under fire', hardnessWord(spec.hardness)]
  ];
  if (entry.passive) rows.push([entry.passive.name, entry.passive.text]);
  if (entry.active) rows.push([entry.active.name, entry.active.text]);
  for (const [k, v] of rows) {
    const dt = document.createElement('dt'); dt.textContent = k;
    const dd = document.createElement('dd'); dd.textContent = v;
    dl.appendChild(dt); dl.appendChild(dd);
  }
  paintProvenance(item);
  // only a card that overflows its box may take the pointer; otherwise a drag on the text spins the marble
  const card = $('inspectCard');
  card.scrollTop = 0;
  card.style.pointerEvents = card.scrollHeight > card.clientHeight + 1 ? 'auto' : '';
}

/* ------------------------------------------------------------ match setup */

/**
 * The ante (DESIGN 12.1). Tap up to three of your own, the opponent matches you
 * tier for tier, and the tier matched rule refuses with a reason rather than
 * with a disabled button nobody can explain.
 */
function buildAnte() {
  const wrap = $('ante');
  /* beat 5 is "ante 1 clay each": the game puts it up so the player can see what
     a stake looks like before they are asked to choose one */
  const beat5 = G.onboard && G.onboard.beat() && G.onboard.beat().id === 'firstKeepsies';
  if (beat5 && !G.stake.length && G.houseRules.keepsies) {
    const clay = G.save.inventory.find(i => i.id === 'dirt_plain');
    if (clay) {
      const e = G.catalog.marbles.find(m => m.id === 'dirt_plain');
      G.stake.push({ uid: clay.uid, id: 'dirt_plain', tier: e.tier, name: e.name });
    }
  }
  wrap.hidden = !G.houseRules.keepsies;
  if (wrap.hidden) { G.stake = []; G.theirStake = []; G.anteOk = true; return; }
  const strip = $('stakeStrip');
  strip.textContent = '';
  const groups = groupForGrid(G.save.inventory, G.catalog, 'stakeable', new Set(G.save.showcase || []));
  G.thumbs.open(96);
  let i = 0;
  for (const g of groups) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'stake' + (G.stake.some(s2 => s2.id === g.entry.id) ? ' on' : '');
    b.id = 'stake-' + g.entry.id;
    b.title = g.entry.name;
    const rib = document.createElement('span'); rib.className = 'rib ' + g.entry.tier; b.appendChild(rib);
    const c = document.createElement('canvas'); c.width = c.height = 96; b.appendChild(c);
    if (g.count > 1) { const n2 = document.createElement('span'); n2.className = 'cnt'; n2.textContent = String(g.count); b.appendChild(n2); }
    b.addEventListener('click', () => toggleStake(g));
    strip.appendChild(b);
    G.thumbs.paint(c, g.entry, i++);
  }
  G.thumbs.close();
  refreshAnte();
  /* ⛔ THE STRIP SCROLLS, AND A STAKE YOU CANNOT SEE IS A STAKE YOU DID NOT MAKE.
     The setup screenshot showed six marbles, none of them marked, over a sentence
     saying two were up: the staked one was simply off the right hand edge. */
  const first = G.stake.length ? $('stake-' + G.stake[0].id) : null;
  if (first && first.scrollIntoView) {
    try { first.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { }
  }
}

function toggleStake(group) {
  const at = G.stake.findIndex(s2 => s2.uid === group.items[0].uid || s2.id === group.entry.id);
  if (at >= 0) G.stake.splice(at, 1);
  else {
    if (G.stake.length >= 3) { $('anteSay').textContent = 'Three marbles each is the most anyone stakes.'; return; }
    const free = group.items.find(it => !G.stake.some(s2 => s2.uid === it.uid));
    if (!free) return;
    G.stake.push({ uid: free.uid, id: group.entry.id, tier: group.entry.tier, name: group.entry.name });
  }
  buildAnte();
}

function refreshAnte() {
  const say2 = $('anteSay');
  if (!G.stake.length) {
    G.theirStake = []; G.anteOk = false;
    $('theirsLabel').hidden = true;
    $('theirStrip').textContent = '';
    say2.textContent = 'Put something up. Clay is free and it still counts.';
    $('setupGo').disabled = true;
    return;
  }
  G.theirStake = matchTheirStake(G.stake, G.catalog, G.dropRng, ['common', 'uncommon', 'rare']);
  const verdict = tierMatchOk(G.stake, G.theirStake);
  G.anteOk = verdict.ok;
  // "Winner keeps all 2." read like a bug on the setup screenshot. Say what is
  // actually at risk, in words, and name the player's own marble.
  const mine2 = G.stake.map(m2 => m2.name || m2.id).join(' and ');
  // ⛔ name THEIRS too. The setup screenshot showed two near black clay marbles
  // side by side, indistinguishable at 56 px, over a sentence whose second half
  // was the word "theirs": the one screen meant to make a stake feel real told
  // you nothing about what you were playing for.
  const yours2 = G.theirStake.map(t2 => t2.name || t2.id).join(' and ');
  say2.textContent = verdict.ok
    ? (G.stake.length === 1
      ? 'Your ' + mine2 + ' against their ' + yours2 + '. Winner takes both.'
      : G.stake.length + ' of yours against ' + G.theirStake.length + ' of theirs. Winner takes all '
        + (G.stake.length + G.theirStake.length) + '.')
    : verdict.reason;
  $('setupGo').disabled = !verdict.ok;
  $('theirsLabel').hidden = !verdict.ok;
  const strip = $('theirStrip');
  strip.textContent = '';
  if (!verdict.ok) return;
  G.thumbs.open(96);
  let i = 0;
  for (const t of G.theirStake) {
    const e = G.catalog.marbles.find(m => m.id === t.id);
    const b = document.createElement('span');
    b.className = 'stake on';
    b.title = t.name;
    const rib = document.createElement('span'); rib.className = 'rib ' + t.tier; b.appendChild(rib);
    const c = document.createElement('canvas'); c.width = c.height = 96; b.appendChild(c);
    strip.appendChild(b);
    if (e) G.thumbs.paint(c, e, i++);
  }
  G.thumbs.close();
}

function buildHouseRules() {
  const row = $('hrRow');
  row.textContent = '';
  /* ⛔ THE FIRST TWO GAMES ARE SET UP BY THE GAME, NOT BY THE PLAYER. DESIGN 16
     is exact: beat 3 is a five foot game (m3 step 9, DECISION 1), slips on, FOR FAIR, and beat 5 is the
     same table with one clay each on it. A player handed five chips before they
     have played once is being asked a question they cannot answer yet. */
  const beat = G.onboard && G.onboard.beat();
  if (beat && (beat.id === 'dusty' || beat.id === 'break' || beat.id === 'sticking')) {
    G.houseRules.keepsies = false;
    G.houseRules.slips = true;
    G.houseRules.ringSizeFt = 5;
    G.houseRules.formation = 'cross';     // the beat that teaches you to break the cross
    G.houseRules.statues = false;          // the first games are the plain game
  } else if (beat && beat.id === 'firstKeepsies') {
    G.houseRules.keepsies = true;
    G.houseRules.slips = true;
    G.houseRules.ringSizeFt = 5;
    G.houseRules.formation = 'cross';
    G.houseRules.statues = false;
  }
  for (const r of HOUSE_RULES) {
    const b = document.createElement('button');
    b.className = 'chip';
    b.id = 'hr-' + r.key;
    b.type = 'button';
    const label = document.createElement('span');
    const sub = document.createElement('span');
    sub.className = 'sub';
    if (RULE_ICON[r.key]) { const k = document.createElement('span'); k.className = 'hrIc'; k.innerHTML = ic(RULE_ICON[r.key]); b.appendChild(k); }
    b.appendChild(label); b.appendChild(sub);
    const paint = () => {
      const v = G.houseRules[r.key];
      if (r.cycle) { label.textContent = r.show ? r.show(v) : v + ' foot'; sub.textContent = 'tap to change'; b.className = 'chip on'; }
      else { label.textContent = r.label; sub.textContent = r.sub; b.className = 'chip' + (v ? ' on' : ''); }
    };
    b.addEventListener('click', () => {
      if (r.cycle) {
        const i = r.cycle.indexOf(G.houseRules[r.key]);
        G.houseRules[r.key] = r.cycle[(i + 1) % r.cycle.length];
      } else G.houseRules[r.key] = !G.houseRules[r.key];
      paint();
      if (r.key === 'keepsies') buildAnte();
    });
    paint();
    row.appendChild(b);
  }
}

/* -------------------------------------------------------------- the match */

/**
 * Leave the setup screen for the ring. The pot goes up HERE, before a single
 * shot, and the marbles leave the inventory in the same write.
 *
 * ⛔ The button and the dev API both come through this one door, so a shot taken
 * headless walks the same escrow a player walks. The screenshot run found this:
 * it staked a marble, called start() straight past this function, and the result
 * card said "nothing was up" over a pot that really was selected.
 * @returns {boolean} false when the stake was refused and nothing moved
 */
function beginMatch(opts) {
  /* ⛔ THE PLAYER BREAKS THE CROSS IN BEAT 2. DESIGN 16.2 is "brace, snap the
     cross", and when Dusty won the lag he broke it instead while the message
     still said hold your shooter and flick: the first thing the game teaches was
     being done to the player rather than by them. The lag is real from beat 5. */
  const b0 = G.onboard && G.onboard.beat();
  if (b0 && b0.id === 'break') opts = Object.assign({}, opts || {}, { forceFirst: 0 });
  if (G.houseRules.keepsies && G.stake.length) {
    G.lastStakeNames = G.stake.map(m => m.name || m.id).join(' and ');
    if (!escrow(G.stake, G.theirStake, 'Dusty Coyle')) {
      $('anteSay').textContent = 'That stake could not be put up. Nothing has moved.';
      return false;
    }
    G.save = SAVE.load();
  }
  showScreen('match');
  startMatch(opts);
  return true;
}

function startMatch(opts) {
  endMatch();
  const o = opts || {};
  G.matchSeed = o.seed || (Date.now() & 0x7fffffff);   // m5: the statues' figures are picked from it
  G.R = createRinger({
    tuning: G.tuning,
    seed: G.matchSeed,
    statues: o.statues || undefined,   // m5: a staged setup record (a look, a replay): these stand before the lag
    skipLag: !!o.calibrating,
    bare: !!o.calibrating,
    aiHitRate: firstHitRate(o),
    forceFirst: o.calibrating ? 0 : o.forceFirst,
    houseRules: Object.assign({}, G.houseRules, o.houseRules),
    /* ⛔ CALIBRATION HAS ONE PLAYER. With Dusty in the world the first counted
       snap resolved, the turn passed to him, and the AI never plays on the calib
       screen, so the second and third snaps were refused at pointerdown: the
       camera cut to his marble on the far side and nothing answered the thumb.
       The gates never saw it because their feed skips the "is it your turn" check
       a real thumb goes through. A world of one shoots every time. */
    players: o.calibrating ? [{ name: 'You', ai: null, tawEntry: 'taw_clearie' }] : [
      { name: 'You', ai: null, tawEntry: 'taw_clearie' },
      // ⛔ ONE NAME. The setup screen said Dusty Coyle and the result card said
      // Dusty, which is two people on two adjacent screens. DESIGN 10.7 and the
      // league table both write him as Dusty Coyle.
      { name: 'Dusty Coyle', ai: o.opponent || 'rookie', tawEntry: 'taw_bumblebee' }
    ],
    hooks: {
      onPocket: () => AUDIO.impact({ material: 'glass', diameterMm: 16, relSpeed: 1.4, seed: 0.5 }),
      onTechnique: (id) => {
        showToast(id);
        // beat 2.5 asks for one guided backspin shot, and this is the moment it
        // lands: the technique detector already knows a stick when it sees one.
        // ⛔ THE PLAYER'S stick, not Dusty's: the beats listen to one thumb.
        if (id === 'sticking' && G.lastShooter === 0) fireBeat('stuck');
      },
      // ⛔ "brokeTheCross" is the PLAYER breaking it. Fired on every resolve, it
      // fired on Dusty's opening shot and the sticking lesson was on screen
      // before the player had snapped once.
      onResolve: () => {
        shootAgain();
        if (G.lastShooter === 0) fireBeat('brokeTheCross'); },
      onOver: (s) => finishMatch(s)
    }
  });
  buildMeshes();
  G.matchId = 'm' + Date.now().toString(36);   // the match a provenance event names
  // the chalk for THIS match: the ring at its size, the cross marker under the lay, the lag line
  if (G.ground && G.ground.dress) G.ground.dress(G.R.ringRadius, (G.R.match.houseRules || {}).formation);
  G.over = false;
  G.chatWait = 0;
  G.lastShooter = -1;   // nobody yet: a rival who shot last in the match before would "shoot again" here
  G.handClean = false; if (G.hand) G.hand.tell(null);
  syncStatues();
  // STATUES (step 9): the players place two each BEFORE the lag; the lag waits for the fourth
  if ((G.R.match.houseRules || {}).statues && !o.calibrating && !(o.statues && o.statues.length)) { beginStatues(); updateHud(); return; }
  lagAndFrame();
}

/** A new player's first three matches meet a wilder thumb across the ring (tuning ringer.firstMatches); from the fourth on, and for every save that has played three, it is the ladder as it was. */
function firstHitRate(o) {
  const f = G.tuning.ringer.firstMatches;
  return f && !o.opponent && G.save ? f.aiHitRate[G.save.stats.matches || 0] : undefined;
}

/** The lag, its line, and the cut to the first shooter (after the statues, when there are any). */
function lagAndFrame() {
  G.R.doLag();
  if (learning() && G.R.match.turn === 0) say('');   // the hand is in the circle, and the line of text stood on its flick
  else say(G.R.match.turn === 0 ? 'You won the lag. Hold your shooter, then flick.'
    : (G.R.match.players[1].name + ' won the lag and shoots first.'));
  G.R.frameShot(G.rig, true);
  G.rig.update(1 / 60);
  G.lastFramedTurn = G.R.match.turn;
  if (G.rig.resetUser) G.rig.resetUser();
  G.freeCam = false;
  updateHud();
}

/* ----------------------------------------------------------- the statues */

/**
 * m5, THE FIGURES: the statues wear Meshy's sculpts (render/figures.js) on the medium and high tiers; the low
 * tier keeps the code shapes (sixty frames on a low phone first). ?figures=1 or 0 overrides, for a tester.
 */
function figuresOn() {
  const want = new URLSearchParams(location.search).get('figures');
  if (want === '1') return true;
  if (want === '0') return false;
  return !!G.tier && G.tier.name !== 'low';
}

/** One stone mesh per statue in the match's record (rebuilt after a place or a move). */
function syncStatues() {
  for (const m of G.statueMeshes || []) { G.stage.scene.remove(m); disposeStatueMesh(m); }
  const list = G.R ? G.R.statues() : [];
  G.statueMeshes = list.map((s, i) => {
    const g = makeStatueMesh(s);
    if (figuresOn()) dressStatue(g, s.shape, figureFor(G.matchSeed, list, i));
    G.stage.scene.add(g); return g;
  });
  const box = $('stBadges');
  box.textContent = '';
  (G.R ? G.R.statues() : []).forEach((s, i) => {
    const b = document.createElement('div');
    b.className = 'stBadge'; b.hidden = true; b.dataset.i = i; b.dataset.owner = s.owner;
    b.innerHTML = ic(s.owner === 0 ? 'owner_you' : 'owner_dusty');
    box.appendChild(b);
  });
}

/** m3 step 10: in the whole ring view a surface bar is under a pixel, so a 12 px badge stands over each statue: one bar you, two an opponent */
function updateStatueBadges() {
  const box = $('stBadges');
  if (!box.firstChild) return;
  const whole = !!G.R && G.screen === 'match' && (G.topDown || !!G.statuesPlacing || !!G.moving) && G.rig.state.elevationDeg > 80;
  const list = whole ? G.R.statues() : null;
  for (const b of box.children) {
    const s = list && list[+b.dataset.i];
    const here = s && !(G.moving && G.moving.index === +b.dataset.i && G.moveDrag != null) ? G.rig.project(s.x, SHAPES[s.shape].height, s.z) : null;
    if (!here || !here.visible) { b.hidden = true; continue; }
    b.hidden = false;
    b.style.left = (here.x - 6) + 'px';
    b.style.top = (here.y - 16) + 'px';
  }
}

function dropGhost() {
  if (G.stGhost) { G.stage.scene.remove(G.stGhost); disposeStatueMesh(G.stGhost); G.stGhost = null; }
  $('stNot').hidden = true;
}

/**
 * The statue under a finger: where the finger is on the dirt, snapped to the half foot grid, whole chalk when
 * the spot is allowed and broken chalk with the words Not here when it is not. Returns the spot and its verdict.
 */
function ghostAt(shape, cx, cy) {
  const cr = G.stage.renderer.domElement.getBoundingClientRect();
  const gp = groundPoint(cx - cr.left, cy - cr.top);
  if (!gp) { dropGhost(); $('stNot').hidden = false; placeNot(cx, cy); return null; }
  const at = snapGrid(gp.x, gp.z, G.R.ringRadius);
  let verdict;
  if (G.moving && G.moving.index != null) {
    const s = G.R.statues()[G.moving.index];
    const others = G.R.statues().filter((_, i) => i !== G.moving.index);
    verdict = statueLegal(shape, at.x, at.z, G.R.ringRadius, others, G.R.lay, { from: s, marbles: marblesNow() });
  } else verdict = statueLegal(shape, at.x, at.z, G.R.ringRadius, G.R.statues(), G.R.lay);
  if (!G.stGhost || G.stGhost.userData.shape !== shape) {
    dropGhost();
    G.stGhost = makeStatueMesh({ shape, x: at.x, z: at.z, owner: 0 }, { ghost: true });
    G.stGhost.userData.shape = shape;
    if (figuresOn()) {
      const all = G.R.statues();
      dressStatue(G.stGhost, shape, G.moving && G.moving.index != null ? figureFor(G.matchSeed, all, G.moving.index) : nextFigureFor(G.matchSeed, all, shape), { ghost: true });
    }
    G.stage.scene.add(G.stGhost);
  }
  G.stGhost.position.set(at.x, 0, at.z);
  markGhost(G.stGhost, verdict.ok);
  $('stNot').hidden = verdict.ok;
  if (!verdict.ok) placeNot(cx, cy);
  return { shape, x: at.x, z: at.z, ok: verdict.ok };
}
/* m3 step 10: her 112 by 40 chip above the finger, toward the free side, with a short leader to it; under the finger when the names leave no room above */
function placeNot(cx, cy) {
  const n = $('stNot'), W = G.stage.width, dir = cx < W / 2 ? 1 : -1;
  const x = clamp(cx + dir * 62, 60, W - 60), up = cy - 92 >= 62, y = up ? cy - 72 : cy + 72;
  n.style.left = Math.round(x - 56) + 'px'; n.style.top = Math.round(y - 20) + 'px';
  const fx = cx + dir * 8, fy = up ? cy - 26 : cy + 26, sx = x, sy = up ? y + 20 : y - 20, dx = fx - sx, dy = fy - sy;
  n.style.setProperty('--ll', Math.hypot(dx, dy).toFixed(1) + 'px');
  // the leader leaves the chip's foot (or its head, under the finger)
  n.style.setProperty('--la', (Math.atan2(-dx, dy) * 180 / Math.PI).toFixed(1) + 'deg');
  n.classList.toggle('below', !up);
}
function moveMarks(s) {
  dropMoveMarks();
  if (!s) return;
  G.moveMarks = makeMoveMarks(s, MOVE_MAX * scaleFor(G.R.ringRadius));
  G.stage.scene.add(G.moveMarks);
}
function dropMoveMarks() {
  if (G.moveMarks) { G.stage.scene.remove(G.moveMarks); disposeStatueMesh(G.moveMarks); G.moveMarks = null; }
}

function marblesNow() {
  const out = [];
  for (const m of G.R.world.marbles.values()) { const p = m.body.translation(); out.push({ x: p.x, z: p.z, r: m.spec.radius }); }
  return out;
}

/** The placement phase: the player first, then Dusty by his seeded rule, two each, top down so the whole ring shows. */
function beginStatues() {
  G.statuesPlacing = { placed: 0, total: PER_PLAYER * 2 };
  document.body.classList.add('statuing');
  G.stPending = null;
  G.topDownBefore = G.topDown; G.topDown = true;
  say('');
  $('statueTray').hidden = false;
  paintTray();
}

function paintTray() {
  const P = G.statuesPlacing, mv = G.moving;
  const mine = P ? P.placed % 2 === 0 : !!mv;
  for (const b of $('stTiles').querySelectorAll('button')) b.disabled = !P || !mine;
  // m5: each tile shows the figure its next statue will wear
  if (P && figuresOn() && G.R) {
    for (const b of $('stTiles').querySelectorAll('button')) {
      const img = b.querySelector('img.fig'), id = nextFigureFor(G.matchSeed, G.R.statues(), b.dataset.shape);
      if (img && id) { const u = tileUrl(id); if (img.getAttribute('src') !== u) img.src = u; b.classList.add('hasFig'); }
    }
  }
  $('stTiles').hidden = !P;
  $('stConfirm').disabled = !G.stPending;
  $('stUndo').disabled = !G.stPending && !mv;
  $('statueTray').classList.toggle('moveMode', !P && !!mv);
  if (P) {
    $('stHead').textContent = mine ? 'Your statue, ' + (P.placed / 2 + 1) + ' of 2' : 'Dusty Coyle is placing one';
    $('stLine').textContent = mine ? 'Drag one onto the dirt, clear of the cross.' : '';
  } else if (mv) {
    $('stHead').textContent = 'Move a statue';
    $('stLine').textContent = G.stPending ? 'Confirm the move, or Undo.' : 'Drag one of yours a short way. It costs the turn.';
  }
}

/** Confirm: the pending statue goes down for good (or the move is made), then whoever is next. */
function confirmStatue() {
  if (!G.stPending) return;
  if (G.moving) {
    const r = G.R.moveStatue(G.moving.index, G.stPending.x, G.stPending.z);
    if (!r.ok) { $('stLine').textContent = 'Not there: ' + r.why + '.'; return; }
    endMove();
    syncStatues();
    G.lastShooter = 0;
    say('You moved a statue. ' + G.R.match.players[G.R.match.turn].name + ' to shoot.');
    updateHud();
    return;
  }
  const r = G.R.placeStatue({ shape: G.stPending.shape, x: G.stPending.x, z: G.stPending.z, owner: 0 });
  if (!r.ok) { $('stLine').textContent = 'Not there: ' + r.why + '.'; return; }
  dropGhost(); G.stPending = null;
  syncStatues();
  G.statuesPlacing.placed++;
  nextStatue();
}

function nextStatue() {
  const P = G.statuesPlacing;
  if (!P) return;
  if (P.placed >= P.total) { endStatues(); return; }
  paintTray();
  if (P.placed % 2 === 1) {
    clearTimeout(G.stTimer);
    G.stTimer = setTimeout(() => {
      if (!G.statuesPlacing || !G.R) return;
      G.R.aiPlaceStatue(1);
      syncStatues();
      G.statuesPlacing.placed++;
      nextStatue();
    }, 700);
  }
}

function endStatues() {
  G.statuesPlacing = null; G.stPending = null; dropGhost();
  document.body.classList.remove('statuing');
  $('statueTray').hidden = true;
  G.topDown = !!G.topDownBefore;
  lagAndFrame();
}

/** Undo: the statue under the finger goes back to the tray (or the move is called off). */
function undoStatue() {
  dropGhost(); G.stPending = null;
  if (G.moving) { endMove(); return; }
  paintTray();
}

/* step 10: moving one of your own statues instead of shooting */
function startMove() {
  if (!G.R || !canAim() || G.R.isAiTurn() || G.statuesPlacing) return;
  G.moving = { index: null };
  G.stPending = null;
  document.body.classList.add('statuing');
  $('statueTray').hidden = false;
  paintTray();
}
function endMove() {
  if (G.moving && G.moving.index != null && G.statueMeshes[G.moving.index]) G.statueMeshes[G.moving.index].visible = true;
  G.moving = null; G.moveDrag = null; G.stPending = null; dropGhost(); dropMoveMarks();
  document.body.classList.remove('statuing');
  $('statueTray').hidden = true;
}

/** The tray's tiles and buttons, and the drag onto the dirt (pointer capture, so a finger can leave the tile). */
function attachStatues(canvas) {
  const tiles = $('stTiles');
  for (const shape of SHAPE_ORDER) {
    const b = document.createElement('button');
    b.type = 'button'; b.id = 'st-' + shape; b.className = 'stTile';
    b.innerHTML = ic(shape) + '<img class="fig" alt="" draggable="false"><span class="lbl">' + SHAPES[shape].name + '</span>';
    b.dataset.shape = shape;
    b.querySelector('img.fig').onerror = () => b.classList.remove('hasFig');
    b.addEventListener('pointerdown', (e) => {
      if (!G.statuesPlacing || G.statuesPlacing.placed % 2 !== 0) return;
      e.preventDefault();
      try { b.setPointerCapture(e.pointerId); } catch (err) { }
      dropGhost(); G.stPending = null;
      G.stDrag = { id: e.pointerId, shape, last: null };
      b.classList.add('dragging');
    });
    b.addEventListener('pointermove', (e) => { if (G.stDrag && G.stDrag.id === e.pointerId) G.stDrag.last = ghostAt(G.stDrag.shape, e.clientX, e.clientY); });
    const lift = (e) => {
      if (!G.stDrag || G.stDrag.id !== e.pointerId) return;
      const last = e.type === 'pointercancel' ? null : ghostAt(G.stDrag.shape, e.clientX, e.clientY);
      G.stDrag = null;
      b.classList.remove('dragging');
      // ⛔ NOTHING IS PLACED BY A TAP: only a drag that lifts on an allowed spot leaves a statue, and only Confirm keeps it
      if (last && last.ok) { G.stPending = last; $('stNot').hidden = true; }
      else dropGhost();
      paintTray();
    };
    b.addEventListener('pointerup', lift);
    b.addEventListener('pointercancel', lift);
    tiles.appendChild(b);
  }
  $('stConfirm').addEventListener('click', confirmStatue);
  $('stUndo').addEventListener('click', undoStatue);
  $('moveStatue').addEventListener('click', startMove);
  // a move starts on the statue itself: captured before the camera's orbit and the Knuckle see the finger
  canvas.addEventListener('pointerdown', (e) => {
    if (!G.moving || G.moveDrag != null || !G.R) return;
    const cr = canvas.getBoundingClientRect(), x = e.clientX - cr.left, y = e.clientY - cr.top;
    let best = -1, bd = 46;
    G.R.statues().forEach((s, i) => {
      if (s.owner !== 0) return;
      const p = G.rig.project(s.x, SHAPES[s.shape].height * 0.5, s.z);
      const d = Math.hypot(p.x - x, p.y - y);
      if (p.visible && d < bd) { bd = d; best = i; }
    });
    if (best < 0) return;
    e.stopImmediatePropagation();
    G.moveDrag = e.pointerId; G.moving.index = best;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { }
    if (G.statueMeshes[best]) G.statueMeshes[best].visible = false;
    moveMarks(G.R.statues()[best]);
    G.stPending = null;
    G.moving.last = ghostAt(G.R.statues()[best].shape, e.clientX, e.clientY);
  }, { capture: true });
  canvas.addEventListener('pointermove', (e) => {
    if (G.moveDrag !== e.pointerId || !G.moving) return;
    G.moving.last = ghostAt(G.R.statues()[G.moving.index].shape, e.clientX, e.clientY);
  }, { capture: true });
  const liftMove = (e) => {
    if (G.moveDrag !== e.pointerId || !G.moving) return;
    G.moveDrag = null;
    const last = e.type === 'pointercancel' ? null : ghostAt(G.R.statues()[G.moving.index].shape, e.clientX, e.clientY);
    if (last && last.ok) { G.stPending = last; $('stNot').hidden = true; }
    else { dropGhost(); dropMoveMarks(); if (G.statueMeshes[G.moving.index]) G.statueMeshes[G.moving.index].visible = true; G.moving.index = null; }
    paintTray();
  };
  canvas.addEventListener('pointerup', liftMove, { capture: true });
  canvas.addEventListener('pointercancel', liftMove, { capture: true });
}

function endMatch() {
  if (!G.R) return;
  AUDIO.stopAll();
  if (G.fx) G.fx.clear();
  closeLens(); if (G.hit) { G.hit.sim = false; G.hit.first = null; }
  G.warming = false;
  for (const [, mesh] of G.meshes) { G.stage.scene.remove(mesh); mesh.material.dispose(); }
  for (const [, sh] of G.shadows) { G.stage.scene.remove(sh); sh.material.dispose(); sh.geometry.dispose(); }
  G.meshes.clear(); G.shadows.clear(); G.prev.clear();
  // m5: a match ended during the placement gives back the view it borrowed (LOOK stayed held into the next match)
  if (G.statuesPlacing) G.topDown = !!G.topDownBefore;
  clearTimeout(G.stTimer); G.statuesPlacing = null; if (G.moving) endMove();
  for (const m of G.statueMeshes || []) { G.stage.scene.remove(m); disposeStatueMesh(m); }
  G.statueMeshes = []; dropGhost(); $('statueTray').hidden = true; document.body.classList.remove('statuing');
  G.R.dispose();
  G.R = null;
}

function buildMeshes() {
  for (const m of G.R.mibs.concat(G.R.taws)) {
    const spec = specOf(G.R.world, m.id);
    const mesh = makeMarbleMesh(m.entry, spec, G.tuning, G.tier, m.uid);
    G.stage.scene.add(mesh);
    G.meshes.set(m.id, mesh);
    const sh = makeContactShadow(spec.radius, mesh);
    G.stage.scene.add(sh);
    G.shadows.set(m.id, sh);
    const p = positionOf(G.R.world, m.id);
    const b = G.R.world.marbles.get(m.id).body.rotation(), q = new THREE.Quaternion(b.x, b.y, b.z, b.w);
    G.prev.set(m.id, { p: new THREE.Vector3(p.x, p.y, p.z), q, q1: q.clone() });   // q, q1: how the glass is turned at the start and the end of the step, drawn only
  }
}

const canAim = () => !!G.R && !G.R.state.simulating && !G.R.isAiTurn()
  && (G.R.state.phase === 'aim' || G.R.state.phase === 'place');

/* --------------------------------------------------------------- placing */

/**
 * Placing the taw is a drag along the ring's edge arc, and touching the shooter
 * commits it and begins the brace. There is no PLACE button: pre commitment over
 * buttons, and one gesture flows straight into the next.
 */

/**
 * ⛔ THE SKYLINE IN THE WIDE SHOT (step 3). The brace camera looks 30 degrees down through a 28 degree lens, so
 * the top of its frame is still 16 degrees under the horizon and the far sky (scene.js) is never in it. Astra's
 * composition puts the lot's skyline across the top of the ring, so her panorama is laid there as a backdrop
 * band behind the names: the strip from her lamp to the fence's foot, turned by the camera's bearing so the lamp
 * stays in the world's north west (upper left of the first view), fading into the dirt. Only in the wide shot: when
 * the camera leans in for the last few mibs (core/framing.js, under leanFull live) a target may stand up to 8
 * percent from the top, so the band fades out; it also leaves for top down and low views, and on the low tier.
 */
function lotBand() {
  const el = $('lot');
  if (!el) return;
  const st = G.rig.state;
  const live = G.R ? G.R.liveMibs().length : 0;
  /* m3 step 8, DECISION 6: only where a frame shows the far chalk, and never over a live mib: the aim frame is dirt and the cross */
  const far0 = G.R ? G.rig.project(-Math.sin(st.azimuth) * G.R.ringRadius, 0, -Math.cos(st.azimuth) * G.R.ringRadius) : null;
  let on = G.tier.name !== 'low' && !G.topDown && Math.abs(wrapPi(st.azimuth)) <= HORIZON.windowDeg * DEG && st.elevationDeg >= 18 && st.elevationDeg <= 60 && live >= ((G.tuning.render.ringerCam || {}).leanFull || 5) && !!far0 && far0.visible && far0.y > 44;
  if (on) for (const m of G.R.liveMibs()) { const p = positionOf(G.R.world, m.id), c = G.rig.project(p.x, p.y, p.z); if (c.visible && c.y < far0.y) { on = false; break; } }
  if (el.classList.contains('on') !== on) el.classList.toggle('on', on);
  if (!on) return;
  if (!el.dataset.art) { el.style.backgroundImage = 'url(' + art('env/horizon_strip.webp') + ')'; el.dataset.art = '1'; }
  /* ⛔ AND NEVER OVER THE FAR ARC. The far chalk is how a player sees a mib leave the ring, and in the wide
     shot it runs just under the names: the band ends where the arc's nearest point to the top projects, so the
     skyline stands behind the far chalk and never on it (a floor of 44 px, a ceiling of 19 percent) */
  const vh = G.stage.height || 667;
  const far = G.rig.project(-Math.sin(st.azimuth) * G.R.ringRadius, 0, -Math.cos(st.azimuth) * G.R.ringRadius);
  const want = far.visible && far.y > 0 ? Math.max(44, Math.min(vh * 0.19, far.y - 2)) : vh * 0.19;
  if (Math.abs((el.clientHeight || 0) - want) > 1.5) el.style.height = Math.round(want) + 'px';
  /* m3 step 11, B9: her strip stands on the fence's foot; it does not tile, so it pans in a window of bearings about the first view (camera azimuth 0) and the band steps aside beyond it (above). The true sky behind stays the whole panorama */
  const h = Math.round(want), w = el.clientWidth || 1, s = h / HORIZON.footY, pw = HORIZON.w * s;
  const cs = HORIZON.w / 2 - (wrapPi(st.azimuth) / (HORIZON.windowDeg * DEG)) * Math.max(0, HORIZON.w / 2 - (w / 2) / s);
  const x = Math.round(w / 2 - cs * s), y = 0;
  /* ⛔ never over the spyglass: its picture is in the canvas under every DOM layer, so the band takes a hole
     the size of its frame and the skyline stands either side of the scope */
  let hole = '';
  const sg = G.spy && G.spy.on ? $('spyglass') : null;
  if (sg && !sg.hidden) {
    const a = el.getBoundingClientRect(), b = sg.getBoundingClientRect();
    if (b.top < a.bottom) {
      const L = Math.round(b.left - a.left), T = Math.round(b.top - a.top), Rr = Math.round(b.right - a.left), B = Math.round(b.bottom - a.top);
      hole = 'polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,' + L + 'px ' + T + 'px,' + Rr + 'px ' + T + 'px,' + Rr + 'px ' + B + 'px,' + L + 'px ' + B + 'px,' + L + 'px ' + T + 'px)';
    }
  }
  if (el.dataset.hole !== hole) { el.dataset.hole = hole; el.style.clipPath = hole || 'none'; }
  const key = x + ',' + y + ',' + Math.round(pw);
  if (el.dataset.at !== key) { el.dataset.at = key; el.style.backgroundSize = Math.round(pw) + 'px auto'; el.style.backgroundPosition = x + 'px ' + y + 'px'; }
}

/** The point on the ground plane under a CSS pixel, or null above the horizon. */
function groundPoint(x, y) {
  const vp = G.rig.viewport;
  if (!vp || !vp.w || !vp.h) return null;
  const r = G.rig.getRay({ x: (x / vp.w) * 2 - 1, y: -((y / vp.h) * 2 - 1) });
  if (Math.abs(r.dir.y) < 1e-6) return null;
  const t = -r.origin.y / r.dir.y;
  if (t <= 0) return null;
  return { x: r.origin.x + r.dir.x * t, z: r.origin.z + r.dir.z * t };
}

/* --------------------------------------------------------------- the shot */

/** The zoom aim (core/spyglass.js). While braced, if the mib the shot is pointed at is under
    openBelowPx across on the main screen, a square scope opens at the top: the same dirt through
    a narrow lens from the main camera's own position, down the aim line, with the cone's width
    at that range as a bracket. The main camera and the cone are not touched. */
function updateSpyglass(st, t, force) {
  const C = G.tuning.render.spyglass;
  if (!C || !G.spy || G.screen !== 'match' || G.usePullback) return hideSpyglass();
  const taw = G.R.shooterTaw();
  const tp = positionOf(G.R.world, taw.id);
  const live = G.R.liveMibs().map(m => { const p = positionOf(G.R.world, m.id); return { x: p.x, z: p.z, id: m.id }; });
  const s = spyglassFor({ tawX: tp.x, tawZ: tp.z, azimuth: wrapPi(G.rig.state.azimuth + Math.PI), live, coneDeg: st.coneDeg }, C);
  if (!s) return hideSpyglass();
  // how big that mib is on the MAIN screen decides whether the scope is worth opening
  const r = specOf(G.R.world, s.mib.id).radius;
  const c = G.rig.project(s.mib.x, r, s.mib.z), e = G.rig.project(s.mib.x, r * 2, s.mib.z);
  const mainPx = Math.abs(e.y - c.y) * 2;
  // held open by the Zoom button it stays open whatever size the marble is on the main screen
  if (!(force || G.scopeHold) && !(mainPx < (C.openBelowPx == null ? 14 : C.openBelowPx))) return hideSpyglass();
  /* m3 step 8: the aim frame has the cross at the top of the screen. The scope opens in the dirt under the mibs ahead, clear of the circle */
  const size = C.sizePx || 180, tt = t || G.R.tawOnScreen(G.rig), roof = tt ? tt.y - tt.grabR : G.stage.height;
  let low = 0;
  for (const m of live) { const q = G.rig.project(m.x, r, m.z); if (q.visible && q.y < roof && q.y > low) low = q.y; }
  const top = Math.round(Math.max(C.top == null ? 96 : C.top, Math.min(low + 16, roof - size - 8)));
  const el = $('spyglass');
  el.hidden = false;
  const wideNow = G.stage.width > G.stage.height, sTop = wideNow ? 74 : top, sLeft = wideNow ? 12 : Math.round((G.stage.width - size) / 2);
  el.style.top = sTop + 'px'; el.style.width = el.style.height = size + 'px'; el.style.left = (sLeft + size / 2) + 'px';
  G.spy.rect = { left: sLeft, top: sTop, size };
  const cam = G.spy.cam;
  cam.position.copy(G.rig.camera.position);
  cam.lookAt(s.tx, r, s.tz);
  const camDist = Math.hypot(cam.position.x - s.tx, cam.position.y - r, cam.position.z - s.tz);
  const ppm = scopePxPerM(camDist, C);
  const bracket = Math.max(6, Math.min(size - 10, 2 * s.coneHalfM * ppm));
  const cone = $('spyCone');
  cone.style.width = bracket + 'px';
  cone.style.borderColor = st.settle01 > 0.98 ? 'rgba(200,168,75,.95)' : 'rgba(232,220,200,.6)';
  G.spy.on = true;
  G.spy.info = { range: +s.range.toFixed(3), lateral: +s.lateral.toFixed(3), coneDeg: +st.coneDeg.toFixed(2),
    coneHalfM: +s.coneHalfM.toFixed(3), camDist: +camDist.toFixed(2), mainPx: +mainPx.toFixed(1),
    mibPx: +(r * 2 * ppm).toFixed(1), bracketPx: +bracket.toFixed(1) };
}
function hideSpyglass() {
  if (G.spy) { G.spy.on = false; G.spy.info = null; }
  const el = $('spyglass');
  if (el) el.hidden = true;
}

/* m4 (Astra round 3): the reticle's geometry. Loose: eight 29 degree arcs every 45 degrees from the top at radius r
   (her reticle_settling at 71.65); settled: the full ring at 33.15 and her tick, faded in. Keyline under chalk. */
function reticlePath(r, full) {
  if (full) return 'M' + (77 + r) + ' 77A' + r + ' ' + r + ' 0 1 1 ' + (77 - r) + ' 77A' + r + ' ' + r + ' 0 1 1 ' + (77 + r) + ' 77';
  let d = '';
  for (let k = 0; k < 8; k++) {
    const a0 = (-90 + 45 * k) * Math.PI / 180, a1 = a0 + 29 * Math.PI / 180;
    d += 'M' + (77 + r * Math.cos(a0)).toFixed(3) + ' ' + (77 + r * Math.sin(a0)).toFixed(3) + 'A' + r + ' ' + r + ' 0 0 1 ' + (77 + r * Math.cos(a1)).toFixed(3) + ' ' + (77 + r * Math.sin(a1)).toFixed(3);
  }
  return d;
}
/* the spin mark: three chalk chevrons that run over the face of the marble the way the thumb will spin it, longer and brighter the nearer the
   edge the thumb sits; in the middle of the circle there is none, because a plain roll is the shot most people mean */
function drawSpinMark(el, o, r) {
  const g = el._svg && el._svg.querySelector('.spin');
  if (!g) return;
  const size = o ? len2(o.x, o.y) : 0;
  if (!(size > 0)) { g.setAttribute('opacity', '0'); return; }
  const step = 40 * DEG, at = (G.spinSeen || 0) % step;
  g.setAttribute('opacity', (0.55 + 0.45 * size).toFixed(2));
  g.setAttribute('transform', 'translate(77 77) rotate(' + (Math.atan2(-o.y, o.x) / DEG).toFixed(1) + ')');
  for (let i = 0; i < 3; i++) {
    const a = -60 * DEG + i * step + at, c = Math.cos(a), x = r * 0.84 * Math.sin(a) + r * 0.1, h = r * 0.46 * c, d = r * 0.34 * c;
    const p = 'M' + (x - d).toFixed(1) + ' ' + (-h).toFixed(1) + 'L' + x.toFixed(1) + ' 0L' + (x - d).toFixed(1) + ' ' + h.toFixed(1);
    const fade = clamp((c - 0.55) / 0.3, 0, 1).toFixed(2);
    for (const path of [g.children[i], g.children[i + 3]]) { path.setAttribute('d', p); path.setAttribute('opacity', fade); }
  }
}
function drawReticle(el, r, settled) {
  if (!el._svg) {
    el.innerHTML = '<svg viewBox="0 0 154 154" aria-hidden="true">' +
      '<path class="rk" fill="none" stroke="#121710" stroke-width="3" stroke-linecap="round" opacity="0.72"/>' +
      '<path class="rc" fill="none" stroke="#eadfc9" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>' +
      '<g class="tick" opacity="0"><path d="M72 101l4 4 7-8" fill="none" stroke="#121710" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>' +
      '<path d="M72 101l4 4 7-8" fill="none" stroke="#c6a34b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g>' +
      '<g class="spin" opacity="0" fill="none" stroke-linecap="round" stroke-linejoin="round">' + '<path stroke="#121710" stroke-width="4.5"/>'.repeat(3) + '<path stroke="#eadfc9" stroke-width="2.4"/>'.repeat(3) + '</g></svg>';
    el._svg = el.firstChild; el._k = el._svg.querySelector('.rk'); el._c = el._svg.querySelector('.rc'); el._t = el._svg.querySelector('.tick');
  }
  const rr = Math.round(r * 100) / 100, key = rr + (settled ? 's' : 'l');
  if (el._key !== key) {
    el._key = key;
    const d = reticlePath(rr, settled);
    el._k.setAttribute('d', d); el._c.setAttribute('d', d); el._c.setAttribute('opacity', settled ? '1' : '0.8');
    el._t.setAttribute('opacity', settled ? '1' : '0');
  }
}
/* m4: the dial cue (slide sideways to turn) shows beside the circle for the first three turns of this phone */
function dialCueTurns() { try { return parseInt(localStorage.getItem('kp_dial_cue') || '0', 10) || 0; } catch (e) { return 0; } }
function dialCueCount() { try { localStorage.setItem('kp_dial_cue', String(dialCueTurns() + 1)); } catch (e) {} }

function onBrace(st) {
  if (!G.R || (G.screen !== 'match' && G.screen !== 'calib')) return;
  // m4: her braced circle while the thumb is down; a brace that ends counts a turn for the dial cue
  const gr = $('grabRing');
  if (gr) { if (gr.classList.contains('braced') && !st.bracing && !learning()) dialCueCount(); gr.classList.toggle('braced', !!st.bracing); }
  const dc = $('dialCue'); if (dc && st.bracing) dc.hidden = true;
  if (st.bracing && G.R.state.phase === 'place') G.R.commitPlace();
  const t = G.R.tawOnScreen(G.rig);
  const ret = $('reticle'), line = $('aimline');
  if (!st.bracing || !t) {
    ret.hidden = true; $('power').hidden = true; $('assist').hidden = true;
    $('say').hidden = false;
    hideSpyglass();
    if (G.warming) { G.warming = false; AUDIO.stopWarming(); }
    return;
  }
  /* The reticle breathes with the cone: wide while you are still moving, tight
     when the hold has settled. The first version scaled from the DRAWN radius by
     up to four times, which drew a big gold hoop around a sixteen pixel marble
     and swallowed the thing you are actually looking at. It is scaled from the
     grab radius now, so at a full brace the ring sits just outside your thumb. */
  /* m3 step 3: inside the circle, wide at 0.95 of it, settled at 0.45. m4 (Astra round 3): her rings drawn inline in a
     fixed 154 px box centred on the shooter; the ring's radius moves from 71.65 (loose, her eight broken arcs) to
     33.15 (settled, the full ring and its tick), the chalk 1.5 and the keyline 3 CSS px never scale */
  const kk = clamp((st.coneDeg - G.tuning.snap.coneTightDeg) / (G.tuning.snap.coneWideDeg - G.tuning.snap.coneTightDeg), 0, 1);
  ret.hidden = false;
  ret.style.left = (t.x - 77) + 'px';
  ret.style.top = (t.y - 77) + 'px';
  drawReticle(ret, 33.15 + kk * (71.65 - 33.15), st.settle01 > 0.98);
  drawSpinMark(ret, st.offset, t.r);
  // a brace is the player saying they have read it: the guidance line and any toast go the
  // moment a thumb goes down, and come back when it lifts
  $('toast').hidden = true; $('say').hidden = true;
  // the warming shimmer, while the taw is being rubbed
  if (st.warmed && !G.warming) { G.warming = true; AUDIO.startWarming(); }
  else if (!st.warmed && G.warming) { G.warming = false; AUDIO.stopWarming(); }
  updateSpyglass(st, t);
  // DIRECTION ONLY, never a predicted path. That is DESIGN 7.1 and it is not
  // negotiable in ranked play, so it is not built at all. It starts at the circle's edge (updateAimLine, every frame).
  // the drop shot only exists when the rule is on AND your taw is inside the
  // ring, so the game says so at the moment it becomes possible
  if (G.R.canBomb() && G.said.indexOf('drop shot') < 0 && G.R.state.phase === 'aim') {
    say('Your shooter is inside the ring, so a snap toward yourself is a drop shot.');
  }
  drawAssist(st, t);
}

/**
 * The aim line, on the dirt: from just outside the reticle along the aim azimuth
 * (camera forward through the shooter, DESIGN 7.7) to the range of the marble the
 * scope is looking at, or 1.2 m when nothing is ahead. Projected, so it
 * foreshortens with the camera the way the shot will. Direction only.
 * (Sep 05, Stephen: "deviating makes the ball go off line": this is the line.)
 */
function drawAimLine(t, px) {
  const line = $('aimline'), cap = $('aimcap');
  const off = () => { line.hidden = true; cap.hidden = true; };
  if (!G.R || !t) return off();
  const taw = G.R.shooterTaw();
  if (!G.R.world.marbles.has(taw.id)) return off();
  const tp = positionOf(G.R.world, taw.id), r = specOf(G.R.world, taw.id).radius;
  const az = wrapPi(G.rig.state.azimuth + Math.PI), C = G.tuning.render.spyglass;
  /* to the mib the scope would look at (the shot's real range), half a metre in calibration, else 1.2 m */
  let d = G.screen === 'calib' ? G.tuning.render.calibCam.targetAhead : 1.2;
  if (G.screen === 'match' && C) {
    const live = G.R.liveMibs().map(m => { const p = positionOf(G.R.world, m.id); return { x: p.x, z: p.z, id: m.id }; });
    const s = spyglassFor({ tawX: tp.x, tawZ: tp.z, azimuth: az, live, coneDeg: G.tuning.snap.coneTightDeg }, C);
    if (s && s.range > 0.1) d = s.range;
  }
  const e = G.rig.project(tp.x + Math.sin(az) * d, G.screen === 'calib' ? 0 : r, tp.z + Math.cos(az) * d);
  const dx = e.x - t.x, dy = e.y - t.y, L = Math.hypot(dx, dy);
  if (!e.visible || L < px + 14) return off();
  const ang = Math.atan2(dy, dx), start = px, deg = (ang * 180 / Math.PI).toFixed(2) + 'deg';
  line.hidden = false; cap.hidden = false;
  line.style.left = (t.x + Math.cos(ang) * start) + 'px';
  line.style.top = (t.y + Math.sin(ang) * start) + 'px';
  line.style.width = Math.max(0, L - start) + 'px';
  line.style.transform = 'rotate(' + deg + ')';
  cap.style.left = e.x + 'px'; cap.style.top = e.y + 'px'; cap.style.transform = 'rotate(' + deg + ')';
  G.aimLineInfo = { x: t.x, y: t.y, angleDeg: ang * 180 / Math.PI, length: L - start, endX: e.x, endY: e.y, range: d };
}

/**
 * The fine aim. Turns the player's orbit offset, which is the aim (DESIGN 7.7), by a
 * step: coarse with the scope closed, fine with it open. The frame loop rebuilds the
 * camera from userAz, so writing it is what survives; wantAzimuth is nudged too so the
 * damping starts from the new value at once.
 * Sign: aim RIGHT on screen is a smaller azimuth (proved by test/aimnudge.mjs, which
 * watches the aim line's end move right).
 */
function nudgeAim(dir) {
  if (!G.R || !canAim() || G.usePullback || G.screen !== 'match' || G.paused) return false;
  const C = G.tuning.render.spyglass || {};
  const fine = !!(G.scopeHold || (G.spy && G.spy.on));
  const deg = fine ? (C.nudgeFineDeg == null ? 0.5 : C.nudgeFineDeg) : (C.nudgeCoarseDeg == null ? 2 : C.nudgeCoarseDeg);
  const step = deg * Math.PI / 180 * NUDGE_SIGN * dir;
  G.rig.state.userAz = (G.rig.state.userAz || 0) + step;
  G.rig.state.wantAzimuth += step;
  return true;
}
const NUDGE_SIGN = -1;

function setScopeHold(on) {
  G.scopeHold = !!on;
  $('scopeBtn').classList.toggle('on', G.scopeHold);
  $('scopeBtn').textContent = G.scopeHold ? 'Zoom on' : 'Zoom';
  if (!G.scopeHold && !(G.knuckle && G.knuckle.state().bracing)) hideSpyglass();
}

/** The scope and the line while the thumb is NOT down: the wide cone, the reticle away. */
function holdScope() {
  const t = G.R.tawOnScreen(G.rig);
  if (!t) { hideSpyglass(); return; }
  const T = G.tuning.snap;
  updateSpyglass({ coneDeg: T.coneWideDeg, settle01: 0 }, t, true);
}

function openSnapCard() { $('snapCard').hidden = false; }

/* a phone on its side: index.html stands the buttons in the corners under the same shape */
const LOOK_FOOT = 94;
function sideways() { return G.stage.width > G.stage.height * 1.15 && G.stage.height <= 560; }
/** The aim buttons and the Zoom belong to the human's aim phase and nothing else. */
/* m3 step 8: LOOK and the statues' view: straight down, the whole chalk in the width, between the names and whatever owns the bottom */
function applyLook(botPx) {
  /* on its side the names and the buttons stand in the corners, so the chalk may use the whole height between them */
  const S = G.tuning.render.ringerCam.side, wide = !!S && sideways() && botPx === LOOK_FOOT;
  const L = lookFit({ ringR: G.R.ringRadius, vw: G.stage.width, vh: G.stage.height, topPx: wide ? S.lookTopPx : G.tuning.render.ringerCam.fitTopClearPx - 4, botPx: wide ? S.lookBottomPx : botPx, az: G.rig.state.azimuth }, G.tuning.render.ringerCam);
  G.rig.setTarget(L.tx, 0.012, L.tz);
  G.rig.state.elevationDeg = L.elevation;
  G.rig.state.wantDistance = L.distance;
  if (G.rig.setFov) G.rig.setFov(L.fov);
}

/* m3 step 3: the circle is drawn, a faint chalk ring round the shooter whenever the player may brace, so it is seen before the
   thumb lands; the reticle settles inside it */
function mayBrace() { return !!G.R && (G.screen === 'match' || G.screen === 'calib') && !G.usePullback && !G.paused && !G.moving && !G.statuesPlacing && canAim(); }
/* m3 step 7: the aim line for the whole aim phase, from the circle's edge to where the shot points */
function updateAimLine() {
  const t = mayBrace() ? G.R.tawOnScreen(G.rig) : null;
  if (!t) { $('aimline').hidden = true; $('aimcap').hidden = true; return; }
  drawAimLine(t, t.grabR);
}
/* m3 step 7: Astra's calibration target on the aim ray, half a metre ahead, so the first thing a player learns is that the line points at a place */
function updateCalibTarget() {
  if (!G.ground || !G.ground.target) return;
  if (G.screen !== 'calib' || !G.R) { G.ground.target.visible = false; return; }
  const taw = G.R.shooterTaw();
  if (!G.R.world.marbles.has(taw.id) || G.R.state.simulating) return;
  const tp = positionOf(G.R.world, taw.id), az = G.rig.state.azimuth + Math.PI, D = G.tuning.render.calibCam.targetAhead;
  G.ground.target.position.set(tp.x + Math.sin(az) * D, 0.0016, tp.z + Math.cos(az) * D);
  G.ground.target.visible = G.ground.target.material.opacity > 0;
}
function updateGrabRing() {
  const el = $('grabRing'), dc = $('dialCue');
  const t = mayBrace() ? G.R.tawOnScreen(G.rig) : null;
  if (!t) { el.hidden = true; if (dc) dc.hidden = true; return; }
  el.hidden = false;
  const d = 2 * t.grabR;
  el.style.width = el.style.height = d + 'px';
  el.style.left = (t.x - t.grabR) + 'px';
  el.style.top = (t.y - t.grabR) + 'px';
  el.classList.toggle('spin', !!(G.tuning.snap.spinMarks));   // m4: her spin marks ship off (a third ring competes with the aim)
  if (dc) {   // m4: the dial cue at the circle's right edge, the first three turns, never while braced
    const show = !el.classList.contains('braced') && dialCueTurns() < 3 && G.screen === 'match' && !learning();   // one hand at a time: a new player learns the flick first
    dc.hidden = !show; if (show) { dc.style.left = (t.x + t.grabR + 6) + 'px'; dc.style.top = (t.y - 24) + 'px'; }
  }
}

function updateAimUi() {
  const on = G.screen === 'match' && !!G.R && canAim() && !G.usePullback && !G.paused && G.R.match.players.length > 1;
  if (on !== G.aimUiOn) {
    G.aimUiOn = on;
    $('aimNudge').hidden = !on;
    $('scopeBtn').hidden = !on;
    if (!on && G.nudgeTimer) { clearInterval(G.nudgeTimer); G.nudgeTimer = 0; }
  }
  // the first time a real aim is asked for, the card explains the snap once
  if (on && !G.snapShown && !TEST && !learning() && !(G.save && G.save.seen && G.save.seen.snapHelp)) {
    G.snapShown = true;
    openSnapCard();
  }
}

/**
 * Rookie Assist: the first four tenths of a second of where a medium shot would
 * go, as a short line of dots, redrawn a few times a second because the preview
 * runs the real physics on a snapshot and is not free.
 */
function drawAssist(st, t) {
  const el = $('assist');
  if (!G.assist || !st.bracing || G.R.state.phase !== 'aim') { el.hidden = true; return; }
  const now = performance.now();
  if (now - G.lastAssist < 180 && !el.hidden) return;
  G.lastAssist = now;
  const az = G.rig.state.azimuth + Math.PI;
  const aim = makeAssistAim(az, st);
  const path = G.R.preview(aim, G.tuning.snap.assistSeconds);
  el.textContent = '';
  for (let i = 0; i < path.length; i++) {
    const p = G.rig.project(path[i].x, path[i].y, path[i].z);
    if (!p.visible) continue;
    const d = document.createElement('span');
    d.className = 'dot';
    d.style.left = p.x + 'px';
    d.style.top = p.y + 'px';
    d.style.opacity = String(0.7 - 0.55 * (i / Math.max(1, path.length - 1)));
    el.appendChild(d);
  }
  el.hidden = el.childElementCount === 0;
}

function makeAssistAim(azimuth, st) {
  return {
    origin: { x: 0, y: 0, z: 0 },
    dir: { x: Math.sin(azimuth), y: 0, z: Math.cos(azimuth) },
    power01: 0.55,
    contactOffset: { x: 0, y: 0 },
    pathCurvature: 0, wildness01: 0,
    braced01: clamp(st.settle01, 0, 1), warmed: false,
    coneDegOverride: 0.2
  };
}

/** A touch that was no shot: the hand answers a new player, a line everybody else. */
function onSnapCancel(why) {
  const line = why === 'offLine' ? 'That went sideways, so it does not count. Flick up the line.' : 'That was too soft to count, so it does not. Take it again.';
  if (learning()) { if (why !== 'dial') G.hand.tell(G.knuckle.lastStroke()); G.handClean = false; }
  // ⛔ the practice screen has no HUD: the line went into a hidden panel and a soft snap there was answered by nothing at all
  else if (why !== 'dial') { if (G.screen === 'calib') $('calibSay').textContent = line; else say(line); }
  hideAim();
}

function onAim(aim) {
  const rough = learning() && clumsy(aim);
  if (learning()) { G.handClean = !rough; G.hand.tell(rough ? G.knuckle.lastStroke() : null); G.hand.hide(); }
  // during calibration a snap is a measurement, not a shot
  if (G.calibrator && G.screen === 'calib') {
    G.calibrator.take(aim);
    if (G.R && !G.R.state.simulating && G.R.state.phase === 'place') G.R.commitPlace();
    if (G.R && G.R.state.phase === 'aim') { G.R.shoot(aim); }
    hideAim();
    return;
  }
  if (!G.R || G.screen !== 'match' || G.R.state.simulating) return;
  hideAim();
  if (G.R.state.phase === 'place') G.R.commitPlace();
  $('assist').hidden = true;
  G.lastShooter = 0;
  /* a new player's clumsy first shot goes up the line and reaches the cross; it is in the aim, so a replay plays it the same */
  if (rough && G.R.match.shotNumber === 0) { const L = G.tuning.snap.learn; aim.power01 = Math.max(aim.power01, L.breakPower01); aim.wildness01 = 0; aim.contactOffset = { x: 0, y: 0 }; aim.coneDegOverride = L.breakConeDeg; }
  const imp = G.R.shoot(aim);
  if (!imp) { showSlip(); return; }
  if (rough) { say(''); return; }   // the hand shows it when the turn comes back
  endLesson();
  say(describe(aim, imp));
}

/** One line about what the game just saw, in the voice (DESIGN 16.2). */
function describe(aim, imp) {
  if (aim.bomb) return 'Straight down on top of them.';
  if (aim.wildness01 >= 0.5) return 'That was a wild one.';
  // the snap pulled off the aim line: the line still aimed it, the pull made it wilder (m3 step 7)
  if (Math.abs(aim.fineDeg || 0) >= 5) return 'Your snap pulled ' + Math.round(Math.abs(aim.fineDeg)) + ' degrees off the line, so it ran wilder.';
  if (aim.contactOffset.y <= -0.35) return 'Low across the ball.';
  if (aim.contactOffset.y >= 0.35) return 'Over the top of it.';
  if (Math.abs(aim.contactOffset.x) >= 0.4) return 'A bit of english on that one.';
  if (imp.speed > 5) return 'Clean through the middle, and hard.';
  return 'Clean through the middle.';
}

function hideAim() {
  $('reticle').hidden = true; $('aimline').hidden = true; $('aimcap').hidden = true;
  $('power').hidden = true; $('assist').hidden = true;
}

/** A slip is the game handing your turn back, so it says so plainly and once. */
function showSlip() {
  say('Take it again.');
  $('slipCard').hidden = false;
  setTimeout(() => { $('slipCard').hidden = true; }, 1800);
}
function showPower(p) { $('power').hidden = false; $('powerFill').style.width = (p * 100).toFixed(0) + '%'; }
/* ⛔ THE VOICE BELONGS TO A LIVE MATCH (Astra, 4 Nov, k1-ceremony: "too soft to count" over the end of
   the match). Once the match is over a late line from the field, a Knuckle cancel or the AI, is dropped;
   the clearing call still clears, and an empty line hides its plate (#say:empty). */
function say(s) { if (s && G.over && G.screen !== 'calib') return; G.said = s; G.rivalSaid = false; $('say').textContent = s; }

/* 8 Dec: WHOSE TURN IT IS, SAID TRULY. "Dusty Coyle is lining one up" was first painted with his marble already rolling, and nothing
   took it away when the turn came back. A rival's line is marked, and it ends with the rival's turn. */
function rivalTurn() {
  const M = G.R.match, name = M.players[M.turn].name, chat = G.chatWait ? '' : rivalChat(name);
  if (chat) { say(chat); G.rivalSaid = true; G.chatWait = CHAT_WAIT; return; }   // the frame loop counts it down and comes back for the shot
  if (G.chatWait) G.chatWait = 0;   // he has spoken: his words stay while his marble rolls
  else say(name + (G.lastShooter < 0 ? ' won the lag and shoots first.' : G.lastShooter === 1 ? ' shoots again.' : ' is shooting.'));
  G.lastShooter = 1;
  const r = G.R.aiTurn();
  // the rival spent the turn moving a statue: the stone moves where the player can see it (only its collider did)
  if (r && r.moved != null) { syncStatues(); say(name + ' moved a statue. Your turn.'); return; }
  G.rivalSaid = true;
}
/** The turn is the player's again: the rival's line goes. A new player gets no line, because the ghost flick is drawn where it stands. */
function turnBack() {
  if (G.R.state.simulating || G.R.state.phase === 'over' || G.R.isAiTurn()) return;
  G.chatWait = 0;
  say(learning() ? '' : 'Your turn.');
}
/** One went out and it is still their turn: the line about the last shot makes way. */
function shootAgain() { if (G.lastShooter === 0 && G.R.match.turn === 0) say(learning() ? '' : 'Shoot again.'); }

function showToast(id) {
  const t = RINGER_TECHNIQUES[id];
  if (!t) return;
  $('toastName').textContent = t.name;
  $('toastBlurb').textContent = t.blurb;
  $('toast').hidden = false;
  G.lastToast = performance.now();
}

function updateHud() {
  if (!G.R) return;
  const M = G.R.match;
  if (M.players.length < 2) return;        // calibration is a world of one, and it has no HUD
  // step 10: Move a statue, only on your own turn with nothing in flight and a statue of yours on the dirt
  const ks = !G.usePullback && G.knuckle ? G.knuckle.state() : null;
  const canMove = !!(G.R.statues().some(st => st.owner === 0) && canAim() && !G.R.isAiTurn()
    && !G.moving && !G.statuesPlacing && !(ks && ks.bracing));
  if ($('moveStatue').hidden === canMove) $('moveStatue').hidden = !canMove;
  for (const [el, i] of [[$('sockMe'), 0], [$('sockThem'), 1]]) {
    const have = M.players[i].pocketed.length;
    if (el.childElementCount !== M.toWin) {
      el.textContent = '';
      for (let k = 0; k < M.toWin; k++) { const d = document.createElement('span'); d.className = 'sock'; el.appendChild(d); }
    }
    for (let k = 0; k < M.toWin; k++) el.children[k].className = 'sock' + (k < have ? ' full' : '');
  }
  $('whoMe').className = 'who' + (M.turn === 0 ? ' on' : '');
  const mine = M.turn === 0 && !G.R.state.simulating && !G.over && !G.statuesPlacing ? 'Your turn' : 'You';
  if ($('whoMe').textContent !== mine) $('whoMe').textContent = mine;
  $('whoThem').className = 'who' + (M.turn === 1 ? ' on' : '');
  $('whoThem').textContent = M.players[1].name;
  const hr = M.houseRules;
  $('houseRules').textContent = [
    hr.keepsies ? 'keeps' : 'for fair', hr.slips ? 'slips' : null,
    hr.bombing ? 'bombing' : null, hr.poison ? 'poison' : null, hr.ringSizeFt + ' foot',
    hr.formation && hr.formation !== 'cross' ? 'the ' + hr.formation : null
  ].filter(Boolean).join(', ');
}

/**
 * The offer card, then the result card. DESIGN 18 puts the buy back offer
 * immediately after the loss ceremony, and DESIGN 12 says one offer and no
 * negotiation UI, so it is a card with two buttons and a countdown.
 *
 * ⛔ IT NEVER STANDS BETWEEN THE PLAYER AND THE RESULT. "Let it go for now" is
 * not a decline: the offer stays open for its 24 hours and the collection can
 * reach it again. The only thing this card decides is whether you pay NOW.
 */
/** The unlock keys in the words a player would use. DESIGN 20's table, said out loud. */
const UNLOCK_WORDS = {
  ringer: 'Ringer', aiKeepsies: 'keepsies against the ladder', pouches: 'the pouches',
  arena: 'the Arena', bagEditing: 'bag editing', houseRules: 'the house rules editor',
  practiceRing: 'the Practice Ring', humanKeepsies: 'keepsies against people',
  passAndPlay: 'pass and play', foundry: 'the Foundry', glacier: 'the Glacier',
  leagueII: 'League II', leagueIII: 'League III', leagueIV: 'League IV', leagueV: 'League V'
};

function showRansomOrResults() {
  const open = RANSOM.openOffers(Date.now());
  const mine = open.filter(r => (G.offers || []).some(o2 => o2.uid === r.uid));
  if (!mine.length) { showScreen('results'); return; }
  showRansomCard(mine[0], () => showScreen('results'));
}

/** Paint one offer. `after` runs when the card is finished with, either way. */
function showRansomCard(offer, after) {
  G.ransomOffer = offer;
  G.ransomAfter = after;
  const entry = G.catalog.marbles.find(m => m.id === offer.id);
  const art = $('ransomArt');
  art.textContent = '';
  if (entry) {
    try {
      const c = document.createElement('canvas');
      c.width = c.height = 240;
      G.thumbs.open(240);
      G.thumbs.paint(c, entry, 0);
      G.thumbs.close();
      art.appendChild(c);
    } catch (e) { }
  }
  $('rsHead').textContent = offer.from + ' kept it';
  $('rsTier').textContent = offer.tier;
  $('rsName').textContent = offer.name;
  // say the price AND what you have, because a card that asks for a number you
  // cannot see is asking you to remember one
  // ⛔ his name was on this card three times and the number twice. The header
  // says who has it, the sentence says the price, the clock line says what you
  // have, and the button does one thing.
  const bal = G.econ.balance();
  $('rsSay').textContent = 'Yours again for ' + offer.price + ' sunbeams.';
  paintRansomClock();
  const can = bal >= offer.price;
  $('rsPay').disabled = !can;
  $('rsPay').textContent = can ? 'Buy it back' : 'Not enough yet';
  showScreen('ransom');
}

function paintRansomClock() {
  if (!G.ransomOffer) return;
  const left = Math.max(0, G.ransomOffer.expires - Date.now());
  $('rsClock').textContent = RANSOM.timeLeftWords(left) + '. You have ' + G.econ.balance() + '.';
}

function finishMatch(s) {
  endLesson();
  G.over = true;   // from here no line from the field reaches the voice (say)
  // the share card's two sides, taken before the pot settles and the stakes are cleared (step 7)
  G.lastCard = {
    mine: G.stake.map(m => m.id), theirs: G.theirStake.map(m => m.id),
    myTaw: G.R.taws[0] && G.R.taws[0].entry ? G.R.taws[0].entry.id : null,
    theirTaw: G.R.taws[1] && G.R.taws[1].entry ? G.R.taws[1].entry.id : null,
    opp: (G.R.match.players[1] || {}).name || 'Dusty Coyle'
  };
  const won = s.winner === 0;
  // the opponent's name comes from the match, so league two does not still say Dusty
  const oppName = (G.R.match.players[1] || {}).name || 'Dusty Coyle';
  $('resultTitle').textContent = won ? 'You win' : oppName + ' wins';
  $('rPocket').textContent = s.pocketed[0] + ' of ' + G.R.match.toWin;
  $('rShots').textContent = String(s.shots);
  const names = G.R.state.techniques.map(id => (RINGER_TECHNIQUES[id] || {}).name).filter(Boolean);
  /* the pot settles here, and it is the only place a staked marble changes hands */
  const pot = potUp() ? settle(won ? 0 : 1) : { won: [], lost: [], returned: [] };
  // ⛔ provenance is written only AFTER the result transaction above has moved the marbles
  PROV.record(pot.won.map(m => PROV.event('won', m.uid, { opp: oppName, match: G.matchId, why: 'keepsies' }))
    .concat(pot.lost.map(m => PROV.event('lost', m.uid, { opp: oppName, match: G.matchId, why: 'keepsies' }))));
  G.save = SAVE.load();
  G.stake = [];
  // an inventory item carries an id, not a name: the name lives in the catalog,
  // and "Dusty keeps ." is a worse sentence than any of the ones it replaced
  const nameOf = (m) => m.name || ((G.catalog.marbles.find(c => c.id === m.id) || {}).name) || m.id;
  // the escrow record carries an id and a uid; the tier printed over the
  // ceremony comes from the catalog, or the loss side ran with a blank tier line
  const tierOf = (m) => m.tier || ((G.catalog.marbles.find(c => c.id === m.id) || {}).tier) || '';
  /* ⛔ "keep" is the word for your OWN marble. On a win the sentence has to name
     the one that crossed the ring, because that is the only thing on this card a
     player will remember tomorrow. The screenshot said "You keep Peewee." over a
     marble that had just been taken off Dusty. */
  const list = (a) => a.map(nameOf).join(' and ');
  const opp = oppName;
  let potLine = '';
  if (pot.won.length) {
    potLine = 'You won ' + list(pot.won) + ' off ' + opp + '.';
    if (pot.returned.length || G.lastStakeNames) potLine += ' ' + (G.lastStakeNames || '') + ' came home.';
  } else if (pot.lost.length) {
    potLine = opp + ' keeps your ' + list(pot.lost) + '.';
  } else if (pot.returned.length) {
    potLine = 'Nobody lost anything. ' + list(pot.returned) + ' came home.';
  }
  $('rPot').textContent = potLine || 'nothing was up';
  G.lastStakeNames = '';   // one match, one sentence: it does not carry over
  $('rTech').textContent = names.length ? names.join(', ') : 'none yet';
  /* the GAME's wallet, which is the one the player spends (DESIGN 17) */
  const earned = G.econ.payForMatch({
    won, pocketed: s.pocketed[0], toWin: G.R.match.toWin,
    newTechniques: names.filter(n => (G.save.profile.techniques || []).indexOf(n) < 0)
  });
  $('rSun').textContent = String(earned.total);
  // the reasons are a receipt, not a headline: they belong under the card in the
  // small type, where they do not outshout the marble that changed hands
  $('rWhy').textContent = earned.paid.length ? earned.paid.map(p => p.reason).join(', ') : '';
  /* ⛔ XP FROM ANY MATCH, WON OR LOST, For Fair included: DESIGN 12 says
     progression never requires keepsies, so a player who stakes nothing still
     climbs. The level up bonus is paid through the economy, so it lands in the
     wallet's own change feed like every other earn. */
  /* beat 3 is a whole game For Fair, beat 5 is a whole game for keeps, and the
     difference between them is whether anything was in the pot */
  /* ⛔ THE STICKING BEAT CANNOT DEADLOCK. DESIGN 16.2 teaches sticking with one
     guided backspin shot, and a player who never manages one would otherwise sit
     on beat 2.5 forever. The beat still waits for exactly one event; the GAME
     decides that the guided window has closed and fires it, with a gentler line. */
  const b4 = G.onboard && G.onboard.beat();
  if (b4 && b4.id === 'sticking') fireBeat('stuck');
  if (pot.won.length || pot.lost.length || pot.returned.length) fireBeat('playedForKeeps');
  else fireBeat('playedDusty');
  const lvl = PROG.awardMatch(won, G.tuning, G.econ);
  G.save = SAVE.load();
  const p2 = PROG.snapshot(G.tuning);
  // ⛔ on a card that announces level 5, "560 to level 6" in the row above names a
  // second level and buries the news. When a level was gained the row is the XP
  // and nothing else, and the level up line carries the rest.
  $('rXp').textContent = '+' + lvl.gained + ' XP'
    + ((lvl.levels.length || p2.atCap) ? '' : ', ' + p2.toNext + ' to level ' + (p2.level + 1));
  if (lvl.levels.length) {
    const opened = [];
    for (const lv of lvl.levels) for (const k of PROG.unlocksAt(lv, G.tuning)) opened.push(UNLOCK_WORDS[k] || k);
    $('rLevel').hidden = false;
    $('rLevel').innerHTML = ic('level_up') + '<span class="lv"></span> <span class="rw"></span>';
    $('rLevel').children[1].textContent = 'Level ' + lvl.level + '.';
    $('rLevel').children[2].textContent = lvl.paid + ' sunbeams' + (opened.length ? ', and ' + opened.join(' and ') + ' now open.' : '.');
  } else {
    $('rLevel').hidden = true;
  }
  /* and the FLEET's, which is a different number on a different scale and never
     converts either way (HANDOFF-KEEPSIES 4.6) */
  const pay = won ? G.tuning.economy.fleetSunbeamsPerMatchMax : G.tuning.economy.fleetSunbeamsPerMatchMin;
  try { if (window._sbCapEarn) G.sunbeams += window._sbCapEarn(pay, 'keepsies:match'); } catch (e) { }
  paintWallet();
  G.matchesPlayed++;
  // the wallet is NOT written here any more: economy.payForMatch already earned
  // into it above, and adding the same amount again through the merge would pay
  // the player twice for one match
  SAVE.merge({
    stats: { matches: 1, wins: won ? 1 : 0, shots: s.shots, pocketed: s.pocketed[0] },
    profile: { techniques: G.R.state.techniques.slice() }
  });
  G.save = SAVE.load();
  try { if (window.SWSMusic && SWSMusic.milestone) SWSMusic.milestone(G.matchesPlayed); } catch (e) { }
  /* ⛔ THE CEREMONY RUNS BEFORE THE CARD, NEVER INSTEAD OF IT. DESIGN 18 calls
     the pot resolution the emotional core of the game, and it is, because it is
     the only moment where the thing that changed hands is a THING rather than a
     sentence. `playPotCeremony` calls back exactly once on every path, including
     the skip tap and a marble that will not render, so the card always arrives. */
  /* ⛔ THE OFFER IS WRITTEN AT THE SETTLE, NOT WHEN THE CARD IS SHOWN. A player
     who closes the tab on the loss ceremony still has their 24 hours when they
     come back, because the deadline is a timestamp in the save rather than a
     timer on a screen nobody is looking at. */
  G.offers = pot.lost.length
    ? RANSOM.offerFor(
      pot.lost.map(m => ({ uid: m.uid, id: m.id, tier: tierOf(m), name: nameOf(m) })),
      oppName, G.tuning, Date.now())
    : [];
  // the board's last line and its technique toast belong to the match that just
  // ended, and reading them through the ceremony makes them look like its own
  say('');
  $('toast').hidden = true;
  G.ceremony = playPotCeremony({
    host: document.body,
    thumbs: G.thumbs,
    catalog: G.catalog,
    won: pot.won.map(m => ({ id: m.id, name: nameOf(m), tier: tierOf(m) })),
    lost: pot.lost.map(m => ({ id: m.id, name: nameOf(m), tier: tierOf(m) })),
    opponent: oppName,
    onBeat: (kind, m) => {
      // the clink is the impact synth, fed a plausible hit rather than a new sound
      const e = G.catalog.marbles.find(c => c.id === m.id);
      try {
        AUDIO.impact({
          relSpeed: kind === 'won' ? 1.5 : 1.1,
          material: (e && e.class) || 'glass',
          diameterMm: (e && e.diameterMm) || 16,
          seed: 0.5, surface: false
        });
      } catch (err) { }
      try { if (navigator.vibrate) navigator.vibrate(kind === 'won' ? 14 : 8); } catch (err) { }
    },
    done: () => { G.ceremony = null; showRansomOrResults(); }
  });
}

/* --------------------------------------------------------------- the loop */

function physStep() {
  if (!G.R) return;
  const W = G.R.world;
  for (const [id, pr] of G.prev) {
    if (!W.marbles.has(id)) continue;
    const p = positionOf(W, id);
    pr.p.set(p.x, p.y, p.z);
    pr.q.copy(pr.q1);
  }
  const events = G.R.tick();
  for (const [id, pr] of G.prev) { const m = W.marbles.get(id); if (m) turnGlass(pr.q1, m.spin, G.tuning.physics.fixedStep); }
  if (events && events.length) {
    AUDIO.playContacts(events, (id) => {
      const m = W.marbles.get(id);
      return m ? m.spec : null;
    });
    hitEvents(events, W);
  }
}

/* ------------------------------------------------- the hit, seen close */

const LAMP_H = { x: -0.7071, z: -0.7071 };   // the lamp stands north west of the ring (render/scene.js)

/** Glass met glass in this step: the glint in the same frame, and the first one of a shot holds the lens. */
function hitEvents(events, W) {
  const H = G.hit;
  if (!H || !G.fx) return;
  for (const e of events) {
    if (e.b == null) continue;
    const ma = W.marbles.get(e.a), mb = W.marbles.get(e.b);
    if (!ma || !mb) continue;
    const r = Math.min(ma.spec.radius, mb.spec.radius);
    // the star stands between the two as they stand NOW (the reported point is a step old on a hard hit, and would hang behind the glass)
    const pa = positionOf(W, e.a), pb = positionOf(W, e.b), gk = ma.spec.radius / (ma.spec.radius + mb.spec.radius);
    const gx = pa.x + (pb.x - pa.x) * gk, gz = pa.z + (pb.z - pa.z) * gk, gy = ma.spec.radius + (mb.spec.radius - ma.spec.radius) * gk;
    if (e.relSpeed > 0.12 && H.n < 10) { H.n++; G.fx.glint(gx, gy, gz, e.relSpeed / 2.6, r); }
    if (!H.first && H.sim) {
      H.first = { x: gx, y: gy, z: gz, relSpeed: e.relSpeed, r, step: W.steps, a: e.a, b: e.b, struck: e.a === H.shooter ? e.b : e.a };
      H.gone = 0;
      H.last = { relSpeed: +e.relSpeed.toFixed(3), step: W.steps, hard: e.relSpeed > 1.5 };
      H.since = 0;
      G.fx.puff(e.point.x, e.point.z, 'dust', e.normal.x, e.normal.z, e.relSpeed / 3.5, r);
      aimLens(gx, gz, r, e.normal.x, e.normal.z, true);
      if (e.relSpeed > 1.5 && !stillHands() && G.lastShooter === 0) { try { if (navigator.vibrate) navigator.vibrate(12); } catch (err) { } }
    }
  }
}

/** Where the lens stands: at marble height, side on to the shot and a little behind it, the lamp over its left shoulder. It is set, never turned. */
function aimLens(x, z, r, dx, dz, cut) {
  const H = G.hit, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
  if (!cut && H.look && Math.hypot(H.look.x - x, H.look.z - z) < 0.004) return;
  // two sides to stand on; take the one with the lamp behind the lens and to its left, so the glass shows its window and the shadows fall away
  let best = H.side || null;   // chosen once a shot: the lens may step to a new marble, it never swings round one
  if (!best) for (const s of [1, -1]) {
    const cx = -uz * s * 0.99 - ux * 0.13, cz = ux * s * 0.99 - uz * 0.13, d = cx * LAMP_H.x + cz * LAMP_H.z + (cx * LAMP_H.z - cz * LAMP_H.x) * 0.35;
    if (!best || d > best.d) best = { cx, cz, d };
  }
  H.side = best; H.look = { x, z };
  const span = 0.048, el = 5 * DEG, D = (span / 2) / Math.tan(6.5 * DEG);   // a long lens: the two marbles keep their true sizes side by side
  H.cam.position.set(x + best.cx * D * Math.cos(el), r + D * Math.sin(el), z + best.cz * D * Math.cos(el));
  H.cam.lookAt(x, r * 1.15, z);
  H.pxPerM = 1 / span;
}

/** Every frame of a match: open the lens on the marble the shot is rolling at, hold it on the hit, close it after. ⛔ It never touches the clock of the shot: a marble that slows for the eye and then goes on reads as a marble that speeds up (31 Dec). */
function hitWatch(dt) {
  const H = G.hit;
  if (!H || !G.R) return;
  const R = G.R, W = R.world, sim = !!R.state.simulating;
  if (sim && !H.sim) {   // a shot has just left
    H.first = null; H.target = null; H.look = null; H.side = null; H.n = 0; H.lost = 0; H.since = 0; H.launched = false;
    H.shooter = R.shooterTaw().id;
  }
  H.sim = sim;
  if (sim && W.marbles.has(H.shooter)) {
    const p = positionOf(W, H.shooter), v = velocityOf(W, H.shooter), sp = len2(v.x, v.z), rs = specOf(W, H.shooter).radius;
    if (!H.launched && sp > 0.15) {
      H.launched = true;
      G.fx.puff(p.x, p.z, 'dust', -v.x / sp, -v.z / sp, sp / 3.2, rs);
      G.fx.groove(p.x, p.z, -v.x / sp, -v.z / sp, rs);
    }
    if (!H.first) {
      // the marble this shot will meet first, by its own line: no rule reads this
      let best = null;
      if (sp > 0.2) {
        const ux = v.x / sp, uz = v.z / sp;
        for (const m of R.liveMibs()) {
          const q = positionOf(W, m.id), rx = q.x - p.x, rz = q.z - p.z, along = rx * ux + rz * uz;
          if (along <= 0) continue;
          const lat = Math.abs(rx * uz - rz * ux), reach = rs + specOf(W, m.id).radius;
          if (lat > reach * 1.5) continue;
          const dist = along - Math.sqrt(Math.max(0, reach * reach - Math.min(lat, reach) * Math.min(lat, reach)));
          if (!best || dist < best.dist) best = { dist, ttc: dist / sp, q, r: specOf(W, m.id).radius, ux, uz, sure: lat < reach };
        }
      }
      if (best && best.ttc < 0.45) {
        H.lost = 0;
        // where the two will touch, and the line between their middles then: the lens stands side on to THAT line, so a glancing hit is seen side by side too
        const sx = p.x + best.ux * best.dist, sz = p.z + best.uz * best.dist;
        let nx = best.q.x - sx, nz = best.q.z - sz;
        const nl = Math.hypot(nx, nz) || 1;
        nx /= nl; nz /= nl;
        aimLens(sx + nx * rs, sz + nz * rs, best.r, nx, nz, false);
        if (!underLens()) openLens();   // never over the marble that is rolling: the roll is seen whole, and the lens opens when it is past
      } else if (H.on) { H.lost += dt; if (H.lost > 0.3) closeLens(); }
    } else {
      // after the click the lens rides with the marble that was struck (it slides, it never turns), so its roll and the chalk it raises at the line are seen close
      H.since += dt;
      const sid = H.first.struck;
      if (W.marbles.has(sid) && R.liveMibs().some(m => m.id === sid)) {
        // where it is DRAWN this frame (between two steps), or the lens runs a step ahead of the glass
        const sm = G.meshes.get(sid), q = sm ? sm.position : positionOf(W, sid), sv = velocityOf(W, sid);
        // it starts on the star and eases onto the struck marble over a third of a second, so the click is seen whole
        const ek = Math.max(0, 1 - H.since / 0.33);
        aimLens(q.x + (H.first.x - q.x) * ek, q.z + (H.first.z - q.z) * ek, H.first.r, 0, 0, true);
        if (len2(sv.x, sv.z) < 0.04) H.gone += dt;
      } else H.gone += dt;
      if (H.since > 2.2 || H.gone > 0.45) closeLens(); else openLens();
    }
  } else if (H.on) {
    // at rest the lens goes: at once under a thumb, so it never lies over the circle
    H.since += dt; H.lost += dt;
    if (H.lost > 0.25 || H.since > 2.2 || (G.knuckle && G.knuckle.state().bracing)) closeLens();
  }
  // the thumb is down: the shooter settles a hair into the dirt in the same frame
  if (!sim && G.knuckle && R.state.phase !== 'over') {
    const ks = G.knuckle.state();
    if (ks.bracing) { const t = R.shooterTaw(), mesh = G.meshes.get(t.id); if (mesh) mesh.position.y -= specOf(W, t.id).radius * 0.07; }
  }
  // upright, the words stand across the lane: they wait until the marble has rolled past them
  const lane = sim && !H.first && G.stage.height > G.stage.width ? R.tawOnScreen(G.rig) : null, wait = !!lane && lane.y + lane.r > G.stage.height * 0.62 - 6;
  if (wait !== !!H.wait) { H.wait = wait; document.body.classList.toggle('rolling', wait); }
  // the dust line: the shooter and the marble it struck, each where it is drawn this frame
  const lit = H.first ? H.first.struck : null;
  for (const [i, id] of [H.shooter, lit].entries()) {
    const mesh = id != null && sim && W.marbles.has(id) ? G.meshes.get(id) : null;
    if (mesh && mesh.visible) G.fx.trail(i, mesh.position.x, mesh.position.z, specOf(W, id).radius, dt); else G.fx.trail(i, 0, 0, 0, dt);
  }
  // chalk where a marble crosses the line
  const ringR = R.ringRadius;
  for (const [id, mesh] of G.meshes) {
    if (!mesh.visible) {
      // it went out over the line and was picked up there: the chalk it raised stays
      const was = mesh.userData.fxR;
      if (was != null && sim && was > ringR * 0.85 && was < ringR * 1.1) G.fx.puff(mesh.position.x, mesh.position.z, 'chalk', mesh.position.x / was, mesh.position.z / was, 0.9, 0.008);
      mesh.userData.fxR = null;
      continue;
    }
    const rr = Math.hypot(mesh.position.x, mesh.position.z), was = mesh.userData.fxR;
    mesh.userData.fxR = rr;
    if (was != null && sim && was < ringR && rr >= ringR && rr - was < 0.2) {
      const m = W.marbles.get(id);
      G.fx.puff(mesh.position.x, mesh.position.z, 'chalk', mesh.position.x / rr, mesh.position.z / rr, 0.8, m ? m.spec.radius : 0.008);
    }
  }
  G.fx.update(dt);
}

/** Where the lens stands on the glass, in CSS pixels. */
function lensRect() {
  const W = G.stage.width, Hh = G.stage.height, wide = W > Hh;
  const size = Math.round(wide ? Math.min(206, Hh * 0.5) : Math.min(212, W * 0.56));
  return { left: wide ? 12 : Math.round((W - size) / 2), top: wide ? 74 : Math.round(Math.min(Hh - size - 96, Hh * 0.659)), size };
}
/** Is the rolling marble where the lens would stand? */
function underLens() {
  const t = G.R.tawOnScreen(G.rig), q = lensRect();
  return !!t && t.x + t.r > q.left && t.x - t.r < q.left + q.size && t.y + t.r > q.top - 6 && t.y - t.r < q.top + q.size;
}
function openLens() {
  const H = G.hit;
  if (H.on || G.screen !== 'match') return;
  const el = $('hitLens');
  const { left, top, size } = H.rect = lensRect();
  el.style.left = left + 'px'; el.style.top = top + 'px'; el.style.width = el.style.height = size + 'px';
  el.hidden = false;
  H.on = true;
}
function closeLens() {
  const H = G.hit;
  if (!H) return;
  H.on = false;
  const el = $('hitLens');
  if (el) el.hidden = true;
}

/**
 * The sound of marbles travelling. Read straight off the world's own contact
 * bookkeeping: a marble is rolling when it is touching something and going
 * somewhere, and the surface it is touching decides what that sounds like.
 * Updated a few times a second, not every step, because a filter frequency does
 * not need to be set at 120 Hz to be heard.
 */
function updateRollingAudio() {
  if (!G.R || !AUDIO.isRunning()) return;
  const W = G.R.world;
  const moving = [];
  for (const [id, m] of W.marbles) {
    if (m.surfaces.size === 0) continue;
    const v = velocityOf(W, id);
    const sp = len2(v.x, v.z);
    if (sp < 0.05) continue;
    let kind = 'dirt';
    for (const h of m.surfaces) { const st = W.statics.get(h); if (st) { kind = st.kind; break; } }
    moving.push({ id, speed: sp, surface: kind, diameterMm: m.spec.diameterMm });
  }
  AUDIO.updateRolling(moving);
}

/* THE GLASS TURNS AS IT TRAVELS. The engine holds a body's own turning to a quarter turn a step, so a marble faster than a metre a second was
   drawn sliding, its pattern turning too slowly for the ground under it. The picture turns by the marble's true spin instead (`m.spin`), and
   nothing in the rules, the physics or a replay reads it. ⛔ Past turnTrue it eases to turnMost: a pattern that turns about half way round
   between two frames looks still or runs backwards, and as the marble slowed the eye would see it stop, reverse and start again. */
const _turnAxis = new THREE.Vector3(), _turn = new THREE.Quaternion();
function turnGlass(q, w, dt) {
  const rate = Math.sqrt(w.x * w.x + w.y * w.y + w.z * w.z);
  if (!(rate > 1e-4)) return;
  const F = G.tuning.render.roll, span = F.turnMost - F.turnTrue;
  const seen = rate <= F.turnTrue ? rate : F.turnTrue + span * (1 - Math.exp(-(rate - F.turnTrue) / span));
  q.premultiply(_turn.setFromAxisAngle(_turnAxis.set(w.x / rate, w.y / rate, w.z / rate), seen * dt)).normalize();
}

/** The thumb is down at the edge of the circle: the glass under it already turns the way it will spin, before the shot. Nothing moves the marble itself. */
function braceSpin(dt) {
  const ks = !G.usePullback && G.knuckle && !G.R.state.simulating ? G.knuckle.state() : null, o = ks && ks.bracing ? ks.offset : null;
  const size = o ? len2(o.x, o.y) : 0;
  if (!(size > 0)) { G.spinSeen = 0; return; }
  const F = G.tuning.render.roll, rate = F.braceMin + (F.braceMost - F.braceMin) * size;
  G.spinSeen = (G.spinSeen || 0) + rate * dt;
  const pr = G.prev.get(G.R.shooterTaw().id), az = G.rig.state.azimuth, sx = Math.sin(az), cz = Math.cos(az);
  if (!pr) return;
  /* away from the eye is (-sx, -cz) and the right hand is (cz, -sx). The near face runs from the middle toward the thumb: low is backspin (it turns
     about the right hand), and at the side it turns about the upright */
  const k = rate / size;
  turnGlass(pr.q1, { x: -o.y * k * cz, y: o.x * k, z: o.y * k * sx }, dt);
  pr.q.copy(pr.q1);
  const mesh = G.meshes.get(G.R.shooterTaw().id);
  if (mesh) mesh.quaternion.copy(pr.q1);
}

function syncMeshes(alpha) {
  if (!G.R) return;
  const W = G.R.world;
  for (const [id, mesh] of G.meshes) {
    const m = W.marbles.get(id);
    if (!m) {
      mesh.visible = false;
      const s = G.shadows.get(id);
      if (s) s.visible = false;
      continue;
    }
    const p = m.body.translation();
    const pr = G.prev.get(id);
    mesh.position.set(
      pr.p.x + (p.x - pr.p.x) * alpha,
      pr.p.y + (p.y - pr.p.y) * alpha,
      pr.p.z + (p.z - pr.p.z) * alpha
    );
    mesh.quaternion.slerpQuaternions(pr.q, pr.q1, alpha);
    const sh = G.shadows.get(id);
    if (sh) placeContactShadow(sh, mesh.position.x, mesh.position.y, mesh.position.z, m.spec.radius);
  }
}

function drawNow() { G.rig.update(1 / 60); draw(G.stage, G.rig); }

function frame(now) {
  G.raf = requestAnimationFrame(frame);
  const dt = Math.max(0, Math.min(0.25, (now - G.last) / 1000));   // a frame can carry an earlier stamp than the start did: never run time backwards
  G.last = now;

  if (G.R && (G.screen === 'match' || G.screen === 'calib') && !G.paused) {
    const h = G.tuning.physics.fixedStep;
    const maxSteps = G.tuning.physics.maxSubstepsPerFrame;
    /* ⛔ ONE CLOCK FROM FLICK TO REST. Time waited before a flick is not owed to the shot: it used to pile up here while nothing rolled, and
       the first drawn frame then paid it all at once (a 4.2 m/s flick was drawn at up to 18 m/s for one frame). At rest exactly one step is
       kept, the one the picture trails the sum by, so the first frame of a roll is drawn at the speed it left with. */
    if (G.R.state.simulating) G.acc += dt;
    let n = 0;
    while (G.acc >= h && n < maxSteps && G.R.state.simulating) { G.acc -= h; physStep(); n++; }
    // ⛔ a tab that was in the background returns with a full accumulator and
    // would otherwise simulate the missing minute in one frame. Drop the debt,
    // all of it: a debt paid back over the next frames is a marble that speeds up.
    if (!G.R.state.simulating) G.acc = h; else if (G.acc >= h) G.acc %= h;
    syncMeshes(G.R.state.simulating ? G.acc / h : 1);
    braceSpin(dt);
    if (G.screen === 'match') hitWatch(dt);

    // calibration: the marble flies off into the dark, then comes back to the
    // same spot for the next snap, the way three shots off a practice tee do.
    // Without this the camera is still chasing the last one when the player
    // reaches for the next and there is no marble under their thumb.
    if (G.screen === 'calib' && !G.R.state.simulating) {
      G.R.resetPlacement();
      G.R.frameShot(G.rig, true);
      G.rig.update(1 / 60);
    }
    if (G.screen === 'match' && !G.R.state.simulating && G.R.state.phase !== 'over' && !G.statuesPlacing && !G.moving
      && G.R.isAiTurn() && !G.R.state.aiThinking) {
      if (G.chatWait > dt) G.chatWait -= dt; else rivalTurn();
    }
    if (G.rivalSaid && G.screen === 'match') turnBack();
    // ⛔ CUT, do not swoop. When the turn passes, the camera has to travel about
    // a hundred and forty degrees to get behind the other shooter, and damping
    // across that is both a long dizzy swoop for the player and, for a good
    // twenty frames, a board with no shooter visible on it at all. A turn change
    // is a cut; the drift within a turn stays smooth.
    if (!G.freeCam && !G.chatWait) {   // while he speaks the camera rests on what your shot did; the cut comes with his shot
      const t = G.R.match.turn;
      /* m3 step 4: when a shot comes to rest the frame cuts to the shooter where it lies, as a turn change does, so the look point never jumps under an easing camera */
      const simNow = !!G.R.state.simulating, restCut = !!G.camSim && !simNow;
      G.camSim = simNow;
      const snapIt = t !== G.lastFramedTurn || restCut;
      // the cut also forgets the last shooter's orbit and pinch, BEFORE the frame
      // is computed, or the hard cut would land on the previous player's offsets
      if (snapIt && G.rig.resetUser) G.rig.resetUser();
      // the place drag holds the camera still (m3 step 1); the lift lets the frame ease back behind the shooter
      if (snapIt || !(G.place && G.place.live())) G.R.frameShot(G.rig, snapIt);
      if (snapIt) { G.lastFramedTurn = t; G.rig.update(1 / 60); }
    }
    /* ⛔ TOP DOWN LOOKS AT THE WHOLE PROBLEM. At 1.9 radii over the sports
       framing's biased target the cross sat in the top eighth of the screen,
       under the message bubble: the one view that exists to show where the
       marbles are hid them. Centred between the shooter and the cross, from a
       little higher, both are in the clear middle of the frame. */
    /* STATUES (steps 9 and 10): placing or moving looks straight down on the WHOLE ring from the player's side,
       centred on the cross, far enough that the ring's height fills the frame above the tray */
    if (G.statuesPlacing || G.moving) {
      /* the far chalk at the top of the screen and the near chalk at the tray's edge (the top three quarters):
         at 80 degrees the view spans 0.249 d each side of the look point, so d = 5.35 (R + m), and the look point
         sits toward the player by (R + m) minus an eighth of that span */
      applyLook(G.stage.height - ($('statueTray').hidden ? LOOK_FOOT : $('statueTray').getBoundingClientRect().top));
    }
    else if (G.topDown) {
      applyLook(LOOK_FOOT);
    }
    if (G.screen === 'match') { updateHud(); lotBand(); }
    // a thumb held perfectly still sends no pointermove, and the settle is a
    // clock: read it every frame so the reticle tightens whether or not the
    // browser has anything to say
    updateAimUi();
    updateGrabRing();
    updateAimLine();
    updateCalibTarget();
    updateStatueBadges();
    if (learning()) updateHand(now);
    if (!G.usePullback && G.knuckle) {
      const ks = G.knuckle.state();
      if (ks.bracing) onBrace(ks);
      else if (G.scopeHold && canAim()) holdScope();
      else if (G.spy && G.spy.on) hideSpyglass();
    }
    if (now - G.lastRollAudio > 60) { G.lastRollAudio = now; updateRollingAudio(); }
    if (!$('toast').hidden && now - G.lastToast > 2400) $('toast').hidden = true;
  }

  if (G.screen === 'inspect' && G.turntable) {
    G.turntable.update(dt);
    G.turntable.aspect(G.stage.width, G.stage.height);
    drawScene(G.stage, G.turntable.scene, G.turntable.camera);
    G.frames++;
    return;
  }

  G.rig.update(dt);
  if (G.ft) {   // ?ft=1: the last half second of frames, mean and worst, in milliseconds
    const F = G.ft; F.sum += dt * 1000; F.max = Math.max(F.max, dt * 1000); F.n++;
    if (F.n >= 30) { F.el.textContent = (F.sum / F.n).toFixed(1) + ' ms  worst ' + F.max.toFixed(0); F.sum = 0; F.max = 0; F.n = 0; }
  }
  const pr = G.stage.renderer.getPixelRatio();
  if (G.fx) G.fx.setViewH(G.stage.height * pr);
  if (G.hit && G.hit.wide && G.hit.look) {   // dev door: the lens fills the frame (the card pictures are cut from this)
    const c = G.hit.cam, f0 = c.fov, a0 = c.aspect, y0 = c.position.y, q0 = c.quaternion.clone();
    c.fov = G.hit.wide; c.aspect = G.stage.width / G.stage.height; c.updateProjectionMatrix();
    c.position.y = y0 + (G.hit.lift || 0); c.lookAt(G.hit.look.x, 0.011, G.hit.look.z);
    drawScene(G.stage, G.stage.scene, c);
    c.fov = f0; c.aspect = a0; c.position.y = y0; c.quaternion.copy(q0); c.updateProjectionMatrix();
    G.frames++;
    return;
  }
  draw(G.stage, G.rig);
  if (G.spy && G.spy.on && G.spy.rect) drawInset(G.stage, G.spy.cam, G.spy.rect);
  if (G.hit && G.hit.on && G.hit.rect && G.screen === 'match') { G.fx.setViewH(G.hit.rect.size * pr); drawLens(G.stage, G.hit.cam, G.hit.rect, G.hit.lens); }
  G.frames++;
}

/* -------------------------------------------------------------- dev hook */

function installDevHook() {
  window.KEEPSIES_DEV = {
    state() {
      const R = G.R;
      return {
        screen: G.screen, frames: G.frames, quality: G.tier.name, paused: G.paused,
        matchesPlayed: G.matchesPlayed, said: G.said, sunbeams: G.sunbeams,
        usePullback: G.usePullback, seenRules: G.seenRules,
        calib: { max: G.calib.max, own: G.calib.own },
        calibrating: G.calibrator ? G.calibrator.state() : null,
        save: { backend: SAVE.backendName(), matches: G.save.stats.matches, sunbeams: G.save.wallet.sunbeams },
        match: R ? {
          phase: R.state.phase, simulating: R.state.simulating, turn: R.match.turn,
          pocketed: R.match.players.map(p => p.pocketed.length),
          mibsLeft: R.liveMibs().length, shots: R.match.shotNumber,
          winner: R.match.winner, techniques: R.state.techniques.slice(),
          slipsLeft: R.match.players.map(p => p.slipsLeft),
          taw: R.tawOnScreen(G.rig),
          // the referee's last word on the last shot, so a driver can ask why a
          // stick did not stick without reading the log
          lastResolve: (() => { const l = R.match.log; for (let i = l.length - 1; i >= 0; i--) if (l[i].type === 'resolve') return l[i]; return null; })()
        } : null,
        assist: G.assist,
        knuckle: G.knuckle.state(),
        lastAim: G.knuckle.lastAim(),
        audio: AUDIO.isRunning()
      };
    },
    start: (opts) => { G.seenRules = true; showScreen('match'); startMatch(opts); },
    go: (opts) => { G.seenRules = true; return beginMatch(opts); },
    rules: () => showScreen('rules'),
    setup: () => { showScreen('setup'); buildHouseRules(); buildAnte(); return G.houseRules; },
    stake: (id) => {
      const g = groupForGrid(G.save.inventory, G.catalog, 'stakeable').find(x => x.entry.id === id);
      if (!g) return null;
      toggleStake(g);
      return { staked: G.stake.map(s2 => s2.id), theirs: G.theirStake.map(t => t.id), ok: G.anteOk, say: $('anteSay').textContent };
    },
    pot: () => currentPot(),
    // the ceremony is 1.1 s a marble and a gate should not sit through it
    ceremonySkip: () => { if (G.ceremony) { G.ceremony.skip(); return true; } return false; },
    // end a match on the spot, so a gate can reach the ceremony without playing
    // fifteen shots to get there
    forceEnd: (winner) => {
      if (!G.R) return false;
      finishMatch({ winner: winner, pocketed: [G.R.match.toWin, 0], shots: 1 });
      return true;
    },
    potUp: () => potUp(),
    collection: () => { openCollection(); return { tiles: $('grid').querySelectorAll('.tile').length }; },
    inspect: (id) => {
      const e = G.catalog.marbles.find(m => m.id === id);
      if (!e) return null;
      openInspect(e, G.save.inventory.find(i => i.id === id) || null);
      return { name: $('iName').textContent, tier: $('iTier').textContent, traits: $('iTraits').childElementCount / 2 };
    },
    inventory: () => G.save.inventory.length,
    wallet: () => G.econ.snapshot(),
    pouch: (kind) => openPouch(kind),
    /* STATUES (m2): the record, the placement state, and where a spot on the dirt is on the screen */
    statues: () => (G.R ? G.R.statues().map(s => Object.assign({}, s)) : []),
    placeAngle: (a) => { if (a != null && G.R) G.R.setPlaceAngle(a); return G.R ? G.R.state.placeAngle : null; },
    placeStatueNow: (shape, x, z) => { G.stPending = { shape, x, z, ok: true }; confirmStatue(); },
    placing: () => (G.statuesPlacing ? { placed: G.statuesPlacing.placed, pending: G.stPending ? Object.assign({}, G.stPending) : null } : null),
    moving: () => (G.moving ? { index: G.moving.index, pending: G.stPending ? Object.assign({}, G.stPending) : null } : null),
    spotsFor: (shape) => (G.R ? legalSpots(shape, G.R.ringRadius, G.R.statues(), G.R.lay) : []),
    // the half foot grid point under a screen point, which is where a statue must land when a finger lifts there
    groundAt: (cx, cy) => {
      const r = G.stage.renderer.domElement.getBoundingClientRect(), gp = groundPoint(cx - r.left, cy - r.top);
      return gp ? snapGrid(gp.x, gp.z, G.R.ringRadius) : null;
    },
    projectGround: (x, z, y) => {
      const p = G.rig.project(x, y || 0, z), r = G.stage.renderer.domElement.getBoundingClientRect();
      return { x: r.left + p.x, y: r.top + p.y, visible: p.visible };
    },
    shareCard: async (id) => {
      const e = G.catalog.marbles.find(m => m.id === id);
      if (!e) return null;
      const item = G.save.inventory.find(i => i.id === id) || null;
      return (await buildMarbleCard(e, item)).toDataURL('image/png');
    },
    matchCard: async () => { const c = await buildMatchCard(); return c ? c.toDataURL('image/png') : null; },
    /* where each live render lies on the two cards, for the probe to hold to her windows */
    cardLayouts: async (id) => { const e = G.catalog.marbles.find(m => m.id === id), a = await buildMarbleCard(e, null), b = await buildMatchCard(); return { marble: a.layout, match: b ? b.layout : null }; },
    grantSunbeams: (n) => { G.econ.earn(n, 'a gate said so'); buildPouches(); return G.econ.balance(); },
    // put one named marble in the inventory, so a gate can lose something worth
    // ransoming without playing until the pouches hand it one
    grantMarble: (id) => {
      const e = G.catalog.marbles.find(m => m.id === id);
      if (!e) return null;
      const uid = id + '-gate-' + (G.save.inventory.length + 1);
      SAVE.merge({ inventory: [{ id: id, uid: uid, tier: e.tier, acquired: Date.now(), source: 'gate', cosmeticSeed: 0.5 }] });
      G.save = SAVE.load();
      return { uid: uid, tier: e.tier, name: e.name };
    },
    offers: () => RANSOM.openOffers(Date.now()),
    grantXp: (n) => { const r = PROG.award(n, 'a gate said so', G.tuning, G.econ); buildPouches(); return r; },
    beat: () => { const b = G.onboard && G.onboard.beat(); return b ? b.id : null; },
    beatSkip: () => (G.onboard ? G.onboard.skip() : null),
    tin: () => { openTin(); return G.catalog ? true : false; },
    // the state of a player who has already been through the first four minutes:
    // onboarding done, starters on the shelf, no heirloom chosen for them
    skipOnboarding: () => {
      G.onboard.finish();
      G.save = SAVE.load();
      grantStartersOnce();
      return { inventory: G.save.inventory.length, beat: G.onboard.beat() };
    },
    title: () => { showScreen('title'); return true; },
    hasMarble: (id) => G.save.inventory.some(i => i.id === id),
    stakeNow: () => G.stake.map(m => m.id),
    progress: () => {
      const p = PROG.snapshot(G.tuning);
      const unlocked = {};
      for (const k of Object.keys(G.tuning.progression.unlocks)) unlocked[k] = PROG.unlocked(k, G.tuning);
      return Object.assign({}, p, { unlocked: unlocked });
    },
    pouchSay: () => $('pouchSay').textContent,
    econ: () => G.econ,
    catalogCount: () => G.catalog.marbles.length,
    houseRules: () => Object.assign({}, G.houseRules),
    calibrate: () => startCalibration(),
    wipeSave: () => { G.save = SAVE.wipe(); G.calib = calibrationFrom(G.save, G.tuning); G.seenRules = false; return true; },
    /** Drive the whole Knuckle from a synthesised path. Returns the AimSource. */
    flick(samples) { return G.knuckle._feed(samples, G.R ? G.R.tawOnScreen(G.rig) : null); },
    /* the fine aim and the snap card, for test/aimnudge.mjs */
    nudge(dir) { return nudgeAim(dir); },
    scopeHold(on) { setScopeHold(on); return G.scopeHold; },
    tawScreen() { const t = G.R && G.R.tawOnScreen(G.rig); return t ? { x: +t.x.toFixed(1), y: +t.y.toFixed(1), grabR: t.grabR, spinR: t.spinR, r: t.r } : null; },
    aimNow: () => G.knuckle.lastAim(),
    groundTarget() { const t = G.ground && G.ground.target; if (!t) return null; const c = G.rig.project(t.position.x, 0, t.position.z), R = t.geometry.parameters.width * 178 / 512, e = G.rig.project(t.position.x + R, 0, t.position.z); return { visible: t.visible, x: +c.x.toFixed(1), y: +c.y.toFixed(1), rx: +Math.abs(e.x - c.x).toFixed(1) }; },
    aimUi() { return { nudge: !$('aimNudge').hidden, scope: !$('scopeBtn').hidden, scopeOn: G.scopeHold, spy: !!(G.spy && G.spy.on), line: !$('aimline').hidden, lineInfo: G.aimLineInfo || null }; },
    snapCard() { return { open: !$('snapCard').hidden, seen: !!(G.save && G.save.seen && G.save.seen.snapHelp) }; },
    said() { return G.said; },
    lesson() { return { hand: G.save.seen.hand || 0, showing: !$('hand').hasAttribute('hidden'), stroke: G.knuckle.lastStroke() }; },
    /** the hit lens and the air, for a bench: is it open, where, how big a marble is in it, the last first contact */
    fx() { const H = G.hit; return { on: H.on, rect: H.rect, first: H.first ? { step: H.first.step, relSpeed: +H.first.relSpeed.toFixed(3) } : null, last: H.last, look: H.look, marblePx: H.on && H.rect ? +(0.016 * H.pxPerM * H.rect.size).toFixed(1) : 0, struck: H.first ? H.first.struck : null, air: G.fx.active }; },
    /** the click measured offline through the game's own synth: soft, firm and hard, glass on glass, with the old sound beside each (no tick, one size) */
    async ears() {
      const out = {}, db = (v) => +(20 * Math.log10(Math.max(1e-6, v))).toFixed(1);
      for (const [name, sp] of [['soft', 0.5], ['firm', 1.6], ['hard', 3.6]]) {
        const now = await AUDIO.measureOffline([{ relSpeed: sp, material: 'glass', diameterMm: 16, otherMm: 16, seed: 0.5, t: 0.01 }], 0.6);
        const was = await AUDIO.measureOffline([{ relSpeed: sp, material: 'glass', diameterMm: 16, seed: 0.5, t: 0.01 }], 0.6);
        out[name] = now ? { peakDb: db(now.peak), clipped: now.clipped, oldPeakDb: db(was.peak) } : null;
      }
      return out;
    },
    /** one frame's worth of the lens and the air without the frame loop (a frozen clock) */
    /** Fill the frame with the hit lens at this field of view in degrees (0 turns it off). For pictures only. */
    lensWide(fov, lift) { G.hit.wide = fov || 0; G.hit.lift = lift || 0; return G.hit.wide; },
    fxStep(dt) { G.acc = G.tuning.physics.fixedStep * 0.999; syncMeshes(1); hitWatch(dt == null ? 1 / 60 : dt); return this.fx(); },
    /** Drive the pull back fallback the same way. */
    drag(from, to, offset) { return G.pullback._feed(from, to, G.R ? G.R.tawOnScreen(G.rig) : null, offset); },
    setPullback(on) { G.usePullback = !!on; },
    setAssist(on) { G.assist = !!on; if (!G.assist) $('assist').hidden = true; return G.assist; },
    assistDots() { const el = $('assist'); return el.hidden ? 0 : el.childElementCount; },
    slipShowing() { return !$('slipCard').hidden; },
    /** Step the match forward without waiting for real time. */
    tick(n) { for (let i = 0; i < (n || 60); i++) physStep(); syncMeshes(1); return G.R ? G.R.world.steps : 0; },
    /** Resolve the shot in flight. */
    settle(maxSteps) {
      let k = 0;
      while (G.R && G.R.state.simulating && k++ < (maxSteps || 1400)) physStep();
      syncMeshes(1);
      return k;
    },
    aiTurn() { G.lastShooter = 1; return G.R ? G.R.aiTurn() : null; },
    /**
     * Play the opponent's turns to completion without waiting for real time.
     * A gate that waits for the frame loop to grind an AI shot out at software
     * rasteriser frame rates spends forty seconds on one turn and times out on a
     * game that is working perfectly.
     */
    playAiTurns(maxTurns) {
      let n = 0;
      while (G.R && G.R.state.phase !== 'over' && G.R.isAiTurn() && n++ < (maxTurns || 40)) {
        if (!G.R.state.simulating) { G.lastShooter = 1; G.R.aiTurn(); }
        let k = 0;
        while (G.R.state.simulating && k++ < 1500) physStep();
      }
      syncMeshes(1);
      return n;
    },
    camera(azimuthDeg, elevationDeg, distance, opts) {
      G.freeCam = true;
      const st = G.rig.state;
      st.allowUnder = !!(opts && opts.allowUnder);
      st.azimuth = st.wantAzimuth = azimuthDeg * DEG;
      st.elevationDeg = elevationDeg;
      st.distance = st.wantDistance = distance;
      G.rig.update(1 / 60);
      return { azimuthDeg, elevationDeg: st.elevationDeg, distance, clamped: !st.allowUnder };
    },
    followShot() { G.freeCam = false; },
    /** m5: point the free camera at a spot (a look beside a figure, the worst angle on purpose) */
    camTarget(x, y, z) {
      G.freeCam = true;
      const st = G.rig.state;
      st.pivot = null; st.glide = null;
      st.target.set(x, y, z);
      G.rig.update(1 / 60);
      return true;
    },
    /** m5: which figure each statue wears, once it has loaded (null while the code shape shows) */
    statueFigures: () => (G.statueMeshes || []).map(g => g.userData.figure || null),
    /** The live mibs, in the world and on the screen, so a driver can AIM the way a thumb does. */
    mibs() {
      if (!G.R) return [];
      return G.R.liveMibs().map(m => {
        const p = positionOf(G.R.world, m.id);
        const c = G.rig.project(p.x, p.y, p.z);
        return { uid: m.uid, x: +p.x.toFixed(3), z: +p.z.toFixed(3), sx: +c.x.toFixed(1), sy: +c.y.toFixed(1), visible: c.visible, ring: +len2(p.x, p.z).toFixed(3) };
      });
    },
    /** Retune the match camera live, for a contact sheet of framings. */
    setCam(patch) {
      Object.assign(G.tuning.render.ringerCam, patch || {});
      if (patch && patch.fov) { G.rig.camera.fov = patch.fov; G.rig.camera.updateProjectionMatrix(); }
      return Object.assign({}, G.tuning.render.ringerCam);
    },
    /** Let the camera finish moving without waiting for frames. A fixture. */
    /**
     * Reach an end game for a camera shot WITHOUT a fake state: every live mib past
     * the first `keep` is placed outside the ring and the next physics step pockets
     * it through the real rule (ringer.js: a mib whose centre crosses the ring is
     * pocketed at that moment). Nothing about the game is bypassed; the marbles
     * simply took a very short route out. Dev only, used by the k2 endgame shots.
     */
    pocketAllBut(keep) {
      if (!G.R) return 0;
      const R = G.R, M = R.match, W = R.world;
      const gone = R.liveMibs().slice(Math.max(0, keep | 0));
      /* ⛔ Three versions of this hook. The first placed the mibs outside the ring and left
         them THERE, live, in a tidy line in the dirt, and the camera framed that line as the
         end game (k2-endgame-one.png, first pass). The second raised `simulating` and stepped
         the physics so tick() would run the ring rule, and the ring rule is followed by
         resolveShot(), which threw 'resolve out of phase (turn)' because no shot was in
         flight (the layout re-shoot died there at both widths). Faking the shot phase is no
         better: resolveShot hands every mib to the shooter and the seventh ends the match.
         So this does what tick() does to a mib that crosses the ring, removeMarble and the
         pocket sound, and settles the referee's books BY HAND, dealt alternately so a close
         game is left standing and nobody reaches toWin. */
      gone.forEach((m, i) => {
        removeMarble(W, m.id);
        const k = M.mibs.indexOf(m.uid);
        if (k >= 0) M.mibs.splice(k, 1);
        M.players[i % M.players.length].pocketed.push(m.uid);
        AUDIO.impact({ material: 'glass', diameterMm: 16, relSpeed: 1.4, seed: 0.5 });
      });
      syncMeshes(1);
      return R.liveMibs().length;
    },
    settleCamera(n) {
      for (let i = 0; i < (n || 40); i++) {
        if (G.R && !G.freeCam) G.R.frameShot(G.rig, false);
        G.rig.update(1 / 60);
      }
      return G.R ? G.R.tawOnScreen(G.rig) : null;
    },
    debugCam() {
      if (!G.R) return null;
      const t = G.R.shooterTaw();
      const p = positionOf(G.R.world, t.id);
      const c = G.rig.project(p.x, p.y, p.z);
      return {
        freeCam: G.freeCam, phase: G.R.state.phase,
        tawWorld: { x: +p.x.toFixed(3), z: +p.z.toFixed(3) },
        proj: { x: +c.x.toFixed(1), y: +c.y.toFixed(1), visible: c.visible },
        viewport: G.rig.viewport,
        // the frame the player is actually getting, and their own orbit and pinch on top of it
        azimuth: +G.rig.state.azimuth.toFixed(4), wantAzimuth: +G.rig.state.wantAzimuth.toFixed(4),
        userAz: +(G.rig.state.userAz || 0).toFixed(4), userZoom: +(G.rig.state.userZoom || 1).toFixed(4),
        frameInfo: G.rig.state.frameInfo || null, mibsLeft: G.R.liveMibs().length,
        spy: G.spy && G.spy.on ? G.spy.info : null,
        spyRect: G.spy && G.spy.on ? G.spy.rect : null,
        mibsOnScreen: G.R.liveMibs().map(m => { const q = positionOf(G.R.world, m.id), s = G.rig.project(q.x, q.y, q.z), r = specOf(G.R.world, m.id).radius, e = G.rig.project(q.x, q.y + r, q.z); return { x: +s.x.toFixed(1), y: +s.y.toFixed(1), px: +(Math.abs(e.y - s.y) * 2 / Math.cos(G.rig.state.elevationDeg * Math.PI / 180)).toFixed(1), visible: s.visible }; }),
        shooterPx: (() => { const r = specOf(G.R.world, t.id).radius, e = G.rig.project(p.x, p.y + r, p.z); return +(Math.abs(e.y - c.y) * 2 / Math.cos(G.rig.state.elevationDeg * Math.PI / 180)).toFixed(1); })(),
        ringRect: (() => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const R = G.R.ringRadius; for (let a = 0; a < 6.28; a += 0.06) { const q = G.rig.project(Math.sin(a) * R, 0, Math.cos(a) * R); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); } return { x0: +x0.toFixed(0), x1: +x1.toFixed(0), y0: +y0.toFixed(0), y1: +y1.toFixed(0) }; })(),
        cam: {
          az: +G.rig.state.azimuth.toFixed(3), wantAz: +G.rig.state.wantAzimuth.toFixed(3),
          dist: +G.rig.state.distance.toFixed(2), wantDist: +G.rig.state.wantDistance.toFixed(2),
          el: G.rig.state.elevationDeg
        }
      };
    },
    launchSpeed: (p) => launchSpeed(p, G.tuning),
    tuning: () => G.tuning
  };
}

/* --------------------------------------------------------------------- go */

window.addEventListener('error', (e) => {
  const b = $('boot');
  if (b && !G.booted) { b.hidden = false; b.textContent = 'Keepsies could not start: ' + (e.message || 'unknown'); }
});

boot().catch((e) => {
  const b = $('boot');
  if (b) { b.hidden = false; b.textContent = 'Keepsies could not start: ' + e.message; }
  console.error(e);
});
