/* HUSH, the page (plans/hush/HANDOFF-HUSH.md P1 and P2): the fork, STEP, the approach and the settle, and the door to SIMON.
 *
 * The rules are engine.js's; this file draws them and takes a child's hands. A trial: the creature half hidden in the grass for
 * the gap; a pose (grazing, or its head raised) shown for the duration CORE's schedule times on animation frames (S1); on the
 * hide frame the grass settles back over it (S3). A step is a press on the stone or Space, timed from the pose's paint (S2),
 * counted from paint to hide and 150 ms after; a step in the gap is ignored. A hit or Careful's freeze brings the creature a
 * step nearer (a soft step); a false alarm is one step back and a dry snap, nothing else (H4); a miss is nothing at all (H9).
 * At eighteen steps the creature lifts its head, looks out, holds two seconds and settles.
 *
 * The fork (3.4): a teacher's link that names one wins; otherwise the child's first choice between two pictures, kept, and
 * switchable in settings. The three staircases read the last twenty runs kept on this device (3.3), and the steps a run ends on
 * carry to the next (3.5).
 */
import { settings, tokens, audio, store, SETTINGS_DEFAULTS, rng, schedule, parseConfig } from '../math/core/core.js?v=20261204a';
import { dealRun, scoreTrial, stepsDelta, approach, tierOf, settled, adaptAxes, GRACE_MS, SETTLE } from './engine.js?v=20261204a';
import { mountTally, showHand } from './tally.js?v=20261204a';
import { COPY, PALETTE_TOKENS } from './content.js?v=20261204a';
import { HUSH_SCHEMA } from './config.js?v=20261204a';
import { SPECIES } from './sprites.js?v=20261204a';
import { buildCreatures, creaturesBuilt, fitClearing, drawClearing, drawCreature, stonePicture, doorPicture, spritePicture } from './render.js?v=20261204a';
import { mountLiving } from './clearing.js?v=20261204a';

const KEEP_RUNS = 20;
const SCHEMA = { v: 1, fresh: () => ({ v: 1, collect: [], adapt: { runs: [], steps: 0, forked: false, settles: 0 }, settings: Object.assign({ quick: false }, SETTINGS_DEFAULTS) }) };
/* a teacher's link (config.js): the seed, a run's trials, and the fork for the whole room or each child's own */
const CONFIG = parseConfig(location.search, HUSH_SCHEMA);
const SEED = CONFIG.seed;
const RUN = Number(CONFIG.count);
const LINK_FORK = CONFIG.fork === 'quick' || CONFIG.fork === 'careful' ? CONFIG.fork : null;
const SETTLE_HOLD = 2000, AFTER_SETTLE = 600;

audio.define({
  /* a soft step on the grass */
  step: {
    build(ac, out, t) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(190, t);
      o.frequency.exponentialRampToValueAtTime(110, t + 0.12);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.09, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g); g.connect(out);
      o.start(t); o.stop(t + 0.18);
    }
  },
  /* a dry leaf snap on a false alarm: short, soft, not an alarm (H4) */
  snap: {
    /* ⛔ the noise was Math.random: two renders of the same sound differed, and the ear gate caught it on the master law
       (the rms halved exactly, the peak did not). CORE hands every voice a seeded rand; both noises use it now. */
    build(ac, out, t, rand) {
      const len = Math.floor(ac.sampleRate * 0.05), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (rand() * 2 - 1) * (1 - i / len);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = buf; f.type = 'lowpass'; f.frequency.setValueAtTime(1800, t);
      g.gain.setValueAtTime(0.12, t);
      s.connect(f); f.connect(g); g.connect(out);
      s.start(t); s.stop(t + 0.06);
    }
  },
  /* the settle's breath */
  breath: {
    build(ac, out, t, rand) {
      const len = Math.floor(ac.sampleRate * 1.2), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = rand() * 2 - 1;
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = buf; f.type = 'lowpass'; f.frequency.setValueAtTime(600, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.05, t + 0.5);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      s.connect(f); f.connect(g); g.connect(out);
      s.start(t); s.stop(t + 1.2);
    }
  }
});
/* ⛔ YONDER's scar: a sound from inside a frame must never end the trial */
function sound(name) {
  try { audio.play(name); } catch (e) { /* no sound on this device; the trial goes on */ }
}

tokens.inject(PALETTE_TOKENS);
const panel = settings.mount({ gameId: 'hush', schema: SCHEMA, extras: [{ key: 'quick', label: COPY.quick }], onChange: s => audio.setMuted(s.muted) });
audio.setMuted(panel.get().muted);

const el = id => document.getElementById(id);
const canvas = el('clearing'), stone = el('stone'), nextBtn = el('next');
canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label', COPY.clearing);
stone.setAttribute('aria-label', COPY.step);
stone.append(stonePicture());
nextBtn.setAttribute('aria-label', COPY.go);
el('start').setAttribute('aria-label', COPY.startStep);
el('start').append(doorPicture());
el('start-simon').setAttribute('aria-label', COPY.startSimon);
el('start-simon').append(spritePicture('figure', 48));
el('fork-quick').setAttribute('aria-label', COPY.forkQuick);
el('fork-quick').append(spritePicture('hare', 88));
el('fork-careful').setAttribute('aria-label', COPY.forkCareful);
el('fork-careful').append(spritePicture('heron', 88));
/* every tier and pose drawn before anything can start (the decode stall law) */
buildCreatures();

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

const reduced = () => document.documentElement.classList.contains('lw-reduced-motion')
  || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
/* the living clearing (3.10), over the round that follows a settle; go returns to it */
const living = mountLiving({ host: document.body, copy: { again: COPY.go }, store, gameId: 'hush', schema: SCHEMA, reduced,
  onGo: () => { tally.clear(el('living')); tally.reset(SETTLE); el('play').inert = false; if (byKey) nextBtn.focus(); } });
/* the wordless nine (3 Dec): the count is the approach, steps of eighteen to the settle; the game already keeps the steps, so an
   old save opens with its own count */
const tally = mountTally({ gameId: 'hush', store, copy: { of: COPY.of, arcade: COPY.arcade }, total: SETTLE, scope: 'approach' });
tally.set(steps);
let hand = null;

function paint(pose, hidden) {
  const { ctx, W, H } = fitClearing(canvas);
  drawClearing(ctx, W, H);
  drawCreature(ctx, W, H, tierOf(steps), pose, hidden, species());
}

/* a step from the stone or Space: only the first inside a live trial's window counts; any other is ignored */
function step(at) {
  if (!live || live.stepAt !== null) return;
  if (live.paintedAt === null || at < live.paintedAt) return;
  if (live.hiddenAt !== null && at > live.hiddenAt + GRACE_MS) return;
  live.stepAt = at;
}

/* one trial, one sound: a soft step when the creature came nearer, a dry snap on a false alarm, nothing on a miss (H4, H9) */
function voice(outcome, before) {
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
    paint('graze', true);
    await waitMs(t.gapMs);
    live = { run: runIndex, i: trialIndex, type: t.type, pose, fork: F, durationMs: axes.durationMs, gapMs: t.gapMs, paintedAt: null, hiddenAt: null, stepAt: null, tier: tierOf(steps) };
    phase = 'pose';
    const res = await schedule.flash({
      durationMs: axes.durationMs,
      onShow: () => paint(pose, false),
      onPainted: at => { live.paintedAt = at; },
      onHide: () => paint('graze', true),
      onMasked: () => { phase = 'grace'; }
    });
    live.hiddenAt = res.hiddenAt;
    await waitMs(GRACE_MS);
    const s = scoreTrial(live);
    const before = steps;
    steps = approach(steps, stepsDelta(s.outcome, F));
    tally.set(steps);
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
    el('play').inert = true;
    tally.finish(el('living'), { why: COPY.whyNext, before: el('living-go') });
    return;
  }
  if (byKey) nextBtn.focus();
}

/* the settle (section 6): the head lifts, the creature looks out and holds two seconds, then settles and stays */
async function settle() {
  phase = 'settle';
  paint('up', false);
  sound('breath');
  await waitMs(SETTLE_HOLD);
  paint('graze', false);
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
  playRun();
  /* the first trial teaches its one move to a hand that never played here: a press on the stone while the creature grazes */
  if (tally.fresh && !runs.length && !hand) hand = showHand({ at: stone });
}

window.addEventListener('keydown', e => {
  byKey = true;
  /* Space steps once the first screen is gone, except on go on, where it presses go on */
  if (e.code === 'Space' && el('first').hidden && !living.shown() && document.activeElement !== nextBtn) { e.preventDefault(); step(performance.now()); }
}, true);
window.addEventListener('pointerdown', () => { byKey = false; }, true);
stone.addEventListener('pointerdown', e => { e.preventDefault(); step(performance.now()); });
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
      const pattern = [[0, 'breath']];
      for (let t = 0.2, k = 0; t < seconds; t += 1.1, k++) pattern.push([t, k % 4 === 3 ? 'snap' : 'step']);
      return audio.renderLoud(pattern, seconds, master);
    }
  },
  /* the page's own pose path for the timing gate: a pose drawn on the show frame and the grass on the hide frame, timed by CORE's
     schedule, resolving its measured times */
  poseOnce: durationMs => schedule.flash({ durationMs, onShow: () => paint('up', false), onHide: () => paint('graze', true), onMasked: () => {} })
};

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js?v=20261204a').catch(() => {});
