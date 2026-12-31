/* HUSH, the page (plans/hush/HANDOFF-HUSH.md P1 and P2; docs/DECISIONS.md, the lit wood and the held breath): the two paths, STEP,
 * the approach and the settle, and the door to SIMON.
 *
 * The rules are engine.js's; render.js draws the wood; this file takes a child's feet. A trial: the creature half hidden in tall
 * frosted grass for the gap; a pose (grazing, or its head raised) shown for the duration CORE's schedule times on animation frames
 * (S1); on the hide frame the grass stands before it again (S3). A step is a press anywhere on the ground near the child, or Space,
 * timed from the pose's paint (S2), counted from paint to hide and 150 ms after; a step in the gap is ignored. A counted step is
 * answered under the thumb on the press itself. A hit or Careful's freeze brings the child one step nearer (a soft step); a false
 * alarm is one step back and a dry snap, nothing else (H4); a miss is nothing at all (H9). At eighteen steps the creature lifts its
 * head, looks out, holds two seconds, lies down and stays.
 *
 * The walk itself is in the gap, never in a pose, and the wood is drawn ahead in small slices only while nothing is timed.
 *
 * The fork (3.4): a teacher's link that names one wins; otherwise the child's first choice between the hare and the heron, kept,
 * and switchable in settings. The three staircases read the last twenty runs kept on this device (3.3), and the steps a run ends
 * on carry to the next (3.5).
 */
import { settings, tokens, audio, store, SETTINGS_DEFAULTS, rng, schedule, parseConfig } from '../math/core/core.js?v=20261229a';
import { dealRun, scoreTrial, stepsDelta, approach, tierOf, settled, adaptAxes, GRACE_MS, SETTLE } from './engine.js?v=20261229a';
import { mountTally } from './tally.js?v=20261229a';
import { COPY, PALETTE_TOKENS } from './content.js?v=20261229a';
import { HUSH_SCHEMA } from './config.js?v=20261229a';
import { SPECIES } from './art.js?v=20261229a';
import { artReady, buildCreatures, creaturesBuilt, createWood, createGlade } from './render.js?v=20261229a';
import { mountLiving } from './clearing.js?v=20261229a';
import { VOICES, freshGround, woodAir } from './sounds.js?v=20261229a';
import { mountStudio } from './studio.js?v=20261229a';

const KEEP_RUNS = 20;
const SCHEMA = { v: 1, fresh: () => ({ v: 1, collect: [], adapt: { runs: [], steps: 0, forked: false, settles: 0 }, settings: Object.assign({ quick: false }, SETTINGS_DEFAULTS) }) };
/* a teacher's link (config.js): the seed, a run's trials, and the fork for the whole room or each child's own */
const CONFIG = parseConfig(location.search, HUSH_SCHEMA);
const SEED = CONFIG.seed;
const RUN = Number(CONFIG.count);
const LINK_FORK = CONFIG.fork === 'quick' || CONFIG.fork === 'careful' ? CONFIG.fork : null;
const SETTLE_HOLD = 2000, AFTER_SETTLE = 2600, WALK_MS = 560;
/* a twig for an arrow, the same on every sign */
const ARROW = '<svg class="twig" viewBox="0 0 64 48" aria-hidden="true"><path d="M7 26C18 22 30 27 52 23M52 23C46 20 40 13 37 8M52 23C46 27 42 33 38 41M20 24C17 19 15 17 11 15M29 25C27 30 25 33 21 36"/></svg>';

audio.define(VOICES);
/* ⛔ YONDER's scar: a sound from inside a frame must never end the trial */
function sound(name) {
  try { audio.play(name); } catch (e) { /* no sound on this device; the trial goes on */ }
}

tokens.inject(PALETTE_TOKENS);
const panel = settings.mount({ gameId: 'hush', schema: SCHEMA, extras: [{ key: 'quick', label: COPY.quick }], onChange: s => audio.setMuted(s.muted) });
audio.setMuted(panel.get().muted);

const el = id => document.getElementById(id);
const canvas = el('clearing'), stone = el('stone'), nextBtn = el('next');
const reduced = () => document.documentElement.classList.contains('lw-reduced-motion')
  || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label', COPY.clearing);
stone.setAttribute('aria-label', COPY.step);
nextBtn.setAttribute('aria-label', COPY.go);
nextBtn.innerHTML = ARROW;
el('name').textContent = COPY.title;
el('start').textContent = COPY.startStep;
el('start-simon').setAttribute('aria-label', COPY.startSimon);
el('start-simon').textContent = COPY.simon;
el('fork-quick').setAttribute('aria-label', COPY.forkQuick);
el('fork-careful').setAttribute('aria-label', COPY.forkCareful);
/* every picture in hand and every pose put together before anything can start (the decode stall law) */
await artReady();
for (const s of SPECIES) buildCreatures(s);

/* the fork: the link's, or the child's kept choice */
const saved = () => store.load('hush', SCHEMA);
const fork = () => LINK_FORK || (saved().settings.quick ? 'quick' : 'careful');
const adaptOf = rec => Object.assign({ runs: [], steps: 0, forked: false, settles: 0 }, rec.adapt || {});
const needsFork = !LINK_FORK && !adaptOf(saved()).forked;
el('fork').hidden = !needsFork;
el('doors').hidden = needsFork;
function chooseFork(quick) {
  store.update('hush', SCHEMA, rec => { rec.settings.quick = quick; rec.adapt = Object.assign(adaptOf(rec), { forked: true }); });
  el('fork').hidden = true;
  el('doors').hidden = false;
  drawFirst();
  if (byKey) el('start').focus();
}

/* a wait on animation frames against a measured deadline, never a timer (S1) */
const waitMs = ms => new Promise(resolve => { const t0 = performance.now(); const tick = t => (t - t0 >= ms ? resolve(t) : requestAnimationFrame(tick)); requestAnimationFrame(tick); });
/* the no-go pose for a cue similarity: the nearest of the three drawn (3.3) */
const noGoPose = s => (s < 0.25 ? 'up' : s < 0.75 ? 'half' : 'ear');

const r = rng(SEED >>> 0);
const kept = adaptOf(saved());
const runs = kept.runs.slice(-KEEP_RUNS), trials = [];
let steps = kept.steps, settles = kept.settles || 0, phase = 'idle', run = [], runIndex = -1, trialIndex = -1, live = null, byKey = false;
/* one species an approach, in turn after each settle (docs/DECISIONS.md) */
const species = () => SPECIES[settles % SPECIES.length];

/* the living clearing (3.10), over the round that follows a settle; go returns to it */
const living = mountLiving({ host: document.body, copy: { again: COPY.go }, arrow: ARROW, store, gameId: 'hush', schema: SCHEMA, reduced,
  onGo: () => { tally.clear(el('living')); tally.reset(SETTLE); el('play').inert = false; wood.stand(wood.reachOf(0)); if (byKey) nextBtn.focus(); } });
/* the wordless nine (3 Dec): the count is the approach, steps of eighteen to the settle; the game already keeps the steps, so an
   old save opens with its own count */
const tally = mountTally({ gameId: 'hush', store, copy: { of: COPY.of, arcade: COPY.arcade }, total: SETTLE, scope: 'approach' });
tally.set(steps);

/* the wood that is walked in, and the one on the first screen */
const wood = createWood({ canvas, air: el('air'), reduced });
const glade = createGlade({ canvas: el('first-wood'), reduced });
const studio = mountStudio({ copy: COPY, unmute: () => audio.setMuted(false), play: name => (name === 'air' ? air.one() : sound(name)) });
const air = woodAir(audio);
let gapEnd = 0, turned = false, left = false;
/* where the child stands after so many steps, and the places it may stand next */
const planAt = n => wood.plan([n, Math.min(SETTLE, n + 1), Math.max(0, n - 1)].map(wood.reachOf));
function drawFirst() {
  const tall = innerHeight >= innerWidth, paths = !el('fork').hidden;
  el('first').classList.toggle('paths', paths);
  if (paths) {
    glade.build(20261229, [{ species: 'hare', pose: 'up', u: tall ? -0.42 : -0.36, d: tall ? 2.5 : 2.2 }, { species: 'heron', pose: 'heron', u: tall ? 0.5 : 0.4, d: tall ? 2.7 : 2.4, fit: 2.1 }], 0, { cam: 1.1, scale: 1 });
    for (const [id, b] of [['fork-quick', glade.boxes().find(q => q.species === 'hare')], ['fork-careful', glade.boxes().find(q => q.species === 'heron')]]) {
      const s = el(id).style, w = Math.max(140, Math.min(Math.max(b.w, 180), innerWidth / 2 - 16)), x = Math.max(8, Math.min(innerWidth - w - 8, b.x + b.w / 2 - w / 2)), h = Math.min(b.h + 76, innerHeight - b.y - 12);
      s.left = x + 'px'; s.width = w + 'px'; s.top = b.y + 'px'; s.height = h + 'px';
    }
  } else glade.build(20261229 + settles * 31, [{ species: species(), pose: 'graze', u: tall ? 0.1 : 0.3, d: tall ? 2.75 : 2.5 }], 0, { cam: 1.12, scale: 1 });
}
function paint(pose, hidden) { wood.paint(pose, hidden, performance.now()); }
wood.fit();
wood.meet(species(), settles);
wood.stand(wood.reachOf(steps));
planAt(steps);
paint('graze', true);
drawFirst();
window.addEventListener('resize', () => { turned = true; });
window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => { turned = true; });
/* the wood's one loop. The drawing ahead, the walk and a turned phone all wait while a pose is up */
requestAnimationFrame(function life(now) {
  requestAnimationFrame(life);
  studio.tick(now);
  air.tick(now);
  const timed = phase === 'pose' || phase === 'grace';
  if (turned && !timed) { turned = false; if (wood.fit()) { wood.stand(phase === 'settled' ? wood.reach || wood.reachOf(steps) : wood.reachOf(steps)); planAt(steps); } if (!el('first').hidden) drawFirst(); }
  if (!el('first').hidden) { glade.frame(now); wood.pump(3); return; }
  if (living.shown()) { wood.pump(3); return; }
  if (!timed) {
    const to = wood.reachOf(steps), room = phase === 'gap' ? gapEnd - now - 40 : WALK_MS;
    if (phase !== 'settled' && phase !== 'idle' && !wood.walking && wood.reach !== to && room > 260) wood.go(to, now, Math.min(WALK_MS, room));
    if (!wood.walking) wood.pump(phase === 'gap' && gapEnd - now < 20 ? 0.5 : 6);
  }
  wood.life(now);
});

/* the first trials teach by themselves: a mitten at the picture's lower edge treads while the creature grazes, and at the first
   look up it stops, that once, and is gone. It moves only after a pose is painted, so it never tells one */
const mitten = el('mitten');
let lesson = false;
function teach(pose) {
  if (!lesson) return;
  if (pose === 'graze') mitten.className = 'treads'; else mitten.className = 'waits';
}
function teachEnd(pose) { if (!lesson) return; if (pose === 'graze') { mitten.className = 'rests'; return; } lesson = false; mitten.className = 'gone'; }

/* a step from the stone or Space: only the first inside a live trial's window counts; any other is ignored */
function step(at, x, y) {
  if (!live || live.stepAt !== null) return;
  if (live.paintedAt === null || at < live.paintedAt) return;
  if (live.hiddenAt !== null && at > live.hiddenAt + GRACE_MS) return;
  live.stepAt = at;
  /* the foot is heard and seen on the press itself; the step or the snap is the trial's own one sound */
  left = !left;
  wood.tread(x === undefined ? innerWidth * (left ? 0.44 : 0.56) : x, y === undefined ? innerHeight * 0.86 : y, left, at);
  voiced = true;
  sound(live.type === 'go' ? 'step' : 'snap');
}

/* one trial, one sound: a soft step when the creature came nearer, a dry snap on a false alarm, nothing on a miss (H4, H9) */
let voiced = false;
function voice(outcome, before) {
  if (voiced) { voiced = false; return; }
  if (steps > before) sound('step');
  else if (outcome === 'falseAlarm') sound('snap');
}

async function playRun() {
  runIndex++;
  const F = fork(), axes = adaptAxes(runs, F);
  run = dealRun(r, { n: RUN, level: axes.ratio >= 0.8 ? 'hard' : 'easy', mode: 'step' });
  const outcomes = [];
  nextBtn.hidden = true;
  for (trialIndex = 0; trialIndex < run.length; trialIndex++) {
    const t = run[trialIndex], pose = t.type === 'go' ? 'graze' : noGoPose(axes.cueSimilarity);
    phase = 'gap';
    gapEnd = performance.now() + t.gapMs;
    paint('graze', true);
    await waitMs(t.gapMs);
    live = { run: runIndex, i: trialIndex, type: t.type, pose, fork: F, durationMs: axes.durationMs, gapMs: t.gapMs, paintedAt: null, hiddenAt: null, stepAt: null, tier: tierOf(steps) };
    phase = 'pose';
    const res = await schedule.flash({
      durationMs: axes.durationMs,
      onShow: () => paint(pose, false),
      onPainted: at => { live.paintedAt = at; teach(pose); },
      onHide: () => paint('graze', true),
      onMasked: () => { phase = 'grace'; }
    });
    live.hiddenAt = res.hiddenAt;
    await waitMs(GRACE_MS);
    const s = scoreTrial(live);
    const before = steps;
    steps = approach(steps, stepsDelta(s.outcome, F));
    tally.set(steps);
    planAt(steps);
    teachEnd(pose);
    voice(s.outcome, before);
    const record = Object.assign({}, live, { outcome: s.outcome, rtMs: s.rtMs, stepsAfter: steps, shownMs: res.hiddenAt - res.shownAt, requestedAt: res.requestedAt });
    trials.push(record);
    outcomes.push({ type: t.type, outcome: s.outcome });
    live = null;
    if (settled(steps)) break;
  }
  runs.push(outcomes);
  const done = settled(steps);
  /* kept for the next visit: the last twenty runs, and the steps (a settled creature starts the next approach from the edge) */
  store.update('hush', SCHEMA, rec => { rec.adapt = Object.assign(adaptOf(rec), { runs: runs.slice(-KEEP_RUNS), steps: done ? 0 : steps }); });
  if (done) await settle();
  else { phase = 'rest'; paint('graze', true); }
  nextBtn.hidden = false;
  if (done) {
    /* the settled creature joins the living clearing, and the next approach is the next species; the round waits inert under the
       clearing (CREASE's sp5) */
    settles++;
    store.update('hush', SCHEMA, rec => { rec.adapt = Object.assign(adaptOf(rec), { settles }); });
    living.earn(byKey);
    /* the next wood and its creature are made ready behind this one */
    wood.meet(species(), settles);
    wood.plan([wood.reachOf(0), wood.reachOf(1)]);
    el('play').inert = true;
    tally.finish(el('living'), { why: COPY.whyNext, before: el('living-go') });
    return;
  }
  if (byKey) nextBtn.focus();
}

/* the settle (section 6): the head lifts, the creature looks out and holds two seconds, then lies down and stays */
async function settle() {
  phase = 'settle';
  paint('up', false);
  sound('breath');
  await waitMs(SETTLE_HOLD);
  /* its legs fold and it lies down in the frost */
  wood.lieDown(performance.now(), 1100);
  await waitMs(AFTER_SETTLE);
  phase = 'settled';
}

function next() {
  if ((phase !== 'rest' && phase !== 'settled') || living.shown()) return;
  if (phase === 'settled') steps = 0;
  playRun();
}

function begin() {
  el('first').hidden = true;
  lesson = tally.fresh && !runs.length;
  playRun();
}

window.addEventListener('keydown', e => {
  byKey = true;
  /* Space steps once the first screen is gone, except on go on, where it presses go on */
  if (e.code === 'Space' && el('first').hidden && !living.shown() && document.activeElement !== nextBtn) { e.preventDefault(); step(performance.now()); }
}, true);
window.addEventListener('pointerdown', () => { byKey = false; }, true);
stone.addEventListener('pointerdown', e => { e.preventDefault(); step(performance.now(), e.clientX, e.clientY); });
nextBtn.addEventListener('click', next);
el('start').addEventListener('click', begin);
el('start-simon').addEventListener('click', () => { location.href = './simon/index.html' + location.search; });
el('fork-quick').addEventListener('click', () => chooseFork(true));
el('fork-careful').addEventListener('click', () => chooseFork(false));

window.HUSH = {
  ready: true,
  phase: () => phase,
  steps: () => steps,
  tier: () => tierOf(steps),
  fork,
  species,
  settles: () => settles,
  config: () => ({ fork: CONFIG.fork, count: String(RUN) }),
  living: { shown: () => living.shown(), spots: () => living.spots(), held: () => living.held(), frame: () => living.frame() },
  runLength: () => RUN,
  creaturesBuilt,
  /* the last walk is over and the child stands where the steps say */
  stands: () => !wood.walking && wood.reach === wood.reachOf(steps),
  trials: () => trials.map(t => Object.assign({}, t)),
  run: () => run.map(t => Object.assign({}, t)),
  runs: () => runs.map(x => x.slice()),
  live: () => (live ? Object.assign({}, live) : null),
  axes: () => adaptAxes(runs, fork()),
  kept: () => JSON.parse(JSON.stringify(adaptOf(saved()))),
  audio: {
    sounded: () => audio.log.slice(),
    clear: () => { audio.log.length = 0; },
    /* the loudest a child can make: a step or a snap every 1100 ms, the shortest trial a run allows, and a breath */
    renderLoud: (seconds, master) => {
      freshGround();
      const pattern = [[0, 'breath']];
      for (let t = 0.2, k = 0; t < seconds; t += 1.1, k++) pattern.push([t, k % 4 === 3 ? 'snap' : 'step']);
      return audio.renderLoud(pattern, seconds, master);
    }
  },
  /* the page's own pose path for the timing gate: a pose drawn on the show frame and the grass on the hide frame, timed by CORE's
     schedule, resolving its measured times */
  poseOnce: durationMs => schedule.flash({ durationMs, onShow: () => paint('up', false), onHide: () => paint('graze', true), onMasked: () => {} })
};

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js?v=20261229a').catch(() => {});
