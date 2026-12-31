/* CREASE, the page (plans/crease/HANDOFF-CREASE.md P1): the three rooms and the reveal, in a kite maker's loft above the sea.
 *
 * The rules are engine.js's; this file draws them and takes a child's hands. A round: the fraction at the top, numerator
 * over denominator; the ribbon from 0 to its whole, its width and offset new every round (C1); the clip, CORE's number
 * line stone, dragged by a thumb (with CORE's loupe) or moved by arrow keys, and put down by letting go or by Enter.
 * Nothing on the strip but its ends and its pins (C2, C5).
 *
 * The reveal (the reveal contract): the peg stays where the child put it; the ribbon creases itself into whole times
 * denominator equal parts, one soft snap a part; then the truth's peg lands at the true place, plain light fills the gap
 * between the two, and only now does a crease carry a fraction, the true place's (C8). The same reveal on every path, near or far, in one colour. Next is
 * unavailable until it is done.
 *
 * The tier ladder is CORE's adaptTier on this page's own results; the tier only sets how close counts as close, and nothing
 * on the screen shows it.
 */
import { settings, tokens, audio, store, SETTINGS_DEFAULTS, parseConfig, rng, numberline, adaptTier, fromNormalized } from '../math/core/core.js?v=20261229a';
import { spriteCanvas } from './draw.js?v=20261229a';
import { loadArt } from './art.js?v=20261229a';
import { measure, apply } from './layout.js?v=20261229a';
import { createRibbon, FEEL } from './ribbon.js?v=20261229a';
import { createAir } from './air.js?v=20261229a';
import { VOICES, HEAR } from './sound.js?v=20261229a';
import { reel, frames } from './extras.js?v=20261229a';
import { mountShelf, SHELF_SIZE, kiteAt } from './shelf.js?v=20261229a';
import { mountTally, showHand } from './tally.js?v=20261229a';
import { freshRun, generateTask, scoreAttempt, TIER_CONFIG, judgeHalf } from './engine.js?v=20261229a';
import { COPY, PALETTE } from './content.js?v=20261229a';
import { CREASE_SCHEMA } from './config.js?v=20261229a';
import { placePins, clearReveal, buildReveal, setReveal, foldTo, clearFolds, markMiddle, rescale, BEATS } from './render.js?v=20261229a';

const SCHEMA = { v: 1, fresh: () => ({ v: 1, collect: [], adapt: {}, settings: Object.assign({}, SETTINGS_DEFAULTS) }) };
const CONFIG = parseConfig(location.search, CREASE_SCHEMA);
/* the reveal, in ms: the creases, then the truth and the gap; with less motion it is shorter and still happens in order */
const REVEAL = 900, REVEAL_REDUCED = 320, HOLD = 350;
/* the mode: a link that names one keeps it (one door); otherwise the first screen's three doors choose */
const NAMED_MODE = /[?&]mode=/.test(location.search);
let MODE = CONFIG.mode;
/* CREASE mode: folds per whole, from one (no fold) to twelve */
let CREASING = MODE === 'crease';
const MAX_PARTS = 12;
/* HALFWAY: six seconds a round, never shown (G5); five right in a row bring exactly half */
let HALFWAY = MODE === 'halfway';
const HALF_MS = 6000, STREAK_FOR_HALF = 5;
/* a run is `count` rounds, and its end earns a specimen (3.9) */
const RUN = Number(CONFIG.count);

audio.define(VOICES);
/* ⛔ YONDER's scar: a sound is played from inside the reveal's frame, and a device whose audio throws must not end a round */
function sound(name) {
  try { audio.play(name); } catch (e) { /* no sound on this device; the round goes on */ }
}
/* the lightest touch in the hand, only once a thumb has touched the page and never when the game is silent */
function touch(ms) {
  try { if (!panel.get().muted && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(ms); } catch (e) { /* none here */ }
}

tokens.inject({ paper: PALETTE.paper, ink: PALETTE.ink, accent: PALETTE.truth });
const panel = settings.mount({ gameId: 'crease', schema: SCHEMA, onChange: s => audio.setMuted(s.muted) });
audio.setMuted(panel.get().muted);

const el = id => document.getElementById(id);
/* the place: its measures, its pictures, the ribbon on its canvas and the kite at the window */
let place = measure();
apply(place);
await loadArt();
const ribbon = createRibbon(el('ribbon')), air = createAir(el('air'));
const strip = el('strip'), nextBtn = el('next'), numEl = document.querySelector('#target .num'), denEl = document.querySelector('#target .den');
strip.setAttribute('aria-label', COPY.strip);
nextBtn.setAttribute('aria-label', COPY.next);
el('fold-more').setAttribute('aria-label', COPY.foldMore);
el('fold-less').setAttribute('aria-label', COPY.foldLess);
el('less').setAttribute('aria-label', COPY.less);
el('more').setAttribute('aria-label', COPY.more);
el('half').setAttribute('aria-label', COPY.half);
document.body.dataset.mode = MODE;
if (NAMED_MODE) document.body.dataset.fixed = MODE;
/* the doors: #start is the link's mode, or FREEHAND when the link names none, beside the other two */
const DOOR = { freehand: ['doorFreehand', COPY.startFreehand], crease: ['doorCrease', COPY.startCrease], halfway: ['doorHalfway', COPY.startHalfway] };
const firstMode = NAMED_MODE ? MODE : 'freehand';
el('start').dataset.mode = firstMode;
for (const [id, m] of [['start', firstMode], ['start-crease', 'crease'], ['start-halfway', 'halfway']]) {
  el(id).setAttribute('aria-label', DOOR[m][1]);
  const word = document.createElement('span');
  word.className = 'word'; word.textContent = COPY.doors[m];
  el(id).append(spriteCanvas(DOOR[m][0], 1), word);
}
el('name').textContent = COPY.title;
el('fold-less').append(spriteCanvas('foldLess', 1));
el('fold-more').append(spriteCanvas('foldMore', 1));
nextBtn.append(spriteCanvas('next', 1));
for (const id of ['less', 'half', 'more']) el(id).append(spriteCanvas(id, 1));

const reduced = () => document.documentElement.classList.contains('lw-reduced-motion')
  || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

/* one seeded run: the tasks from the seed, each task's tier from the results before it */
let r = rng(CONFIG.seed >>> 0);
let state = freshRun({ grade: Number(CONFIG.grade), mode: MODE });
const results = [], tasks = [];
let task = null, round = -1, line = null, reveal = null, byKey = false, parts = 1, streak = 0, halfOpen = false, roundStart = 0;
/* rounds finished in this run; kept in memory only, so a reload in the middle of a run earns nothing */
let runRounds = 0;
/* the wordless nine (3 Dec): the count of this run, kept under its own key; a reload in the middle of a run earns nothing
   (this game's law), so the count starts again with the run */
const scopeOf = mode => [CONFIG.seed, RUN, CONFIG.grade, mode].join('|');
const tally = mountTally({ gameId: 'crease', store, copy: { of: COPY.of, arcade: COPY.arcade }, total: RUN, scope: scopeOf(MODE) });
let hand = null;
/* the kite this run ties its bows to: the next place in the sky, or past twenty four one of the old ones again */
let flown = 0, kitePlace = 0;
const heldNow = () => { const c = store.load('crease', SCHEMA).collect; return Array.isArray(c) ? Math.min(SHELF_SIZE, c.length) : 0; };
function freshKite() {
  const held = heldNow(), k = kiteAt(kitePlace = held < SHELF_SIZE ? held : flown++ % SHELF_SIZE), far = [];
  for (let i = Math.max(0, held - 3); i < held; i++) far.push(Object.assign({ x: 0.13 + 0.17 * far.length, y: far.length % 2 ? -0.7 : 0 }, kiteAt(i)));
  air.fresh(k.shape, k.paper, far, performance.now());
}
/* how many equal parts lie on the whole ribbon, and how many of them make one */
const folds = () => (CREASING ? { n: task.whole * parts, unit: parts } : { n: 1, unit: 1 });
/* the ribbon laid exactly under the strip's own line, at this round's geometry */
function layRibbon() {
  /* the first screen has no lane to measure: its ribbon goes from slat to slat */
  if (title) return ribbon.layout({ x0: place.t0, x1: place.t1, top: place.top, h: place.h, vw: place.vw, d: place.d, slats: true });
  const geom = task.strip, W = strip.getBoundingClientRect().width;
  const x0 = place.left + W * geom.offsetPct;
  ribbon.layout({ x0, x1: x0 + W * geom.widthPct, top: place.top, h: place.h, vw: place.vw, d: place.d });
}
/* a round left alone is no mark: it is not in the history the tier reads */
const tierNow = () => adaptTier(results.filter(x => !x.timedOut).map(x => x.correct), TIER_CONFIG);

function startRound() {
  round++;
  state.tier = tierNow();
  state.halfOpen = halfOpen;
  const step = generateTask(r, state);
  task = step.task;
  state = step.state;
  tasks.push(task);
  reveal = null;
  if (line) line.destroy();
  clearReveal(strip);
  const geom = task.strip;
  strip.dataset.offset = String(geom.offsetPct);
  strip.dataset.width = String(geom.widthPct);
  strip.dataset.whole = String(task.whole);
  parts = 1;
  strip.dataset.parts = '1';
  line = numberline.create({ container: strip, geom, onCommit: plant, ends: ['0', String(task.whole)], snap: CREASING ? task.whole * parts : 0 });
  line.stone.setAttribute('aria-label', COPY.clip);
  line.stone.append(spriteCanvas('clip', place.u));
  placePins(strip, geom, (place.h + 30) / 122);
  HEAR.parts = 1;
  layRibbon();
  ribbon.fresh(round % 3, folds().n, folds().unit);
  if (CREASING) foldTo(strip, geom, task.whole * parts, parts);
  setFoldControls();
  if (HALFWAY) {
    markMiddle(strip, geom);
    for (const id of ['less', 'half', 'more']) { el(id).setAttribute('aria-pressed', 'false'); el(id).setAttribute('aria-disabled', 'false'); }
    el('half').hidden = !halfOpen;
    roundStart = performance.now();
    watchClock(round);
  }
  numEl.textContent = String(task.numerator);
  denEl.textContent = String(task.denominator);
  document.getElementById('target').setAttribute('aria-label', task.numerator + ' ' + COPY.over + ' ' + task.denominator);
  nextBtn.hidden = true;
}

/* the clip goes down: scored in the strip's own numbers at this round's tier; then the reveal */
function plant(value) {
  const placement = value * task.whole;
  const scored = scoreAttempt(task, placement, task.tier);
  /* the folds made are the child's; the reveal's creases are the truth's, drawn fresh */
  clearFolds(strip);
  const result = Object.assign({ round, placement, value, byKey, revealAt: performance.now() }, scored);
  results.push(result);
  /* A1: one sound for the clip put down; the true creases snap in the same breath */
  HEAR.snaps = task.whole * task.denominator; HEAR.over = BEATS.snaps * (reduced() ? REVEAL_REDUCED : REVEAL) / 1000;
  sound('set');
  touch(12);
  /* C4: a chain's third round stacks the chain's three equal fractions over their one point */
  const stack = task.stackReveal ? tasks.slice(-3).map(t => t.numerator + '/' + t.denominator) : [];
  runReveal(result, value, stack);
}

/* the reveal, the same on every path and in every mode: the child's mark (the clip, or HALFWAY's middle) stays, the truth
   comes second, the strip creases itself */
function runReveal(result, clipNorm, stack = []) {
  buildReveal(strip, { geom: task.strip, parts: task.whole * task.denominator, perUnit: task.denominator, trueK: task.numerator,
    label: task.numerator + '/' + task.denominator, clipNorm, truthNorm: task.numerator / task.denominator / task.whole, stack, scale: place.u });
  const sr = strip.getBoundingClientRect(), truthNorm = task.numerator / task.denominator / task.whole;
  const ms = reduced() ? REVEAL_REDUCED : REVEAL;
  tally.solve();
  const state0 = { done: false };
  reveal = state0;
  setFoldControls();
  let heard = 0;
  const frame = now => {
    /* ⛔ YONDER's scar: a frame's time can come a hair before the reveal began; clamp it before it drives anything */
    const dt = Math.max(0, now - result.revealAt), p = Math.min(1, dt / ms);
    ribbon.reveal(task.whole * task.denominator, task.denominator, setReveal(strip, p));
    /* A1: one knock as the truth's peg lands and one settle as the light fills the gap, however many creases there are */
    if (heard < 1 && p >= BEATS.snaps + BEATS.land) { heard = 1; sound('knock'); touch(8); }
    if (heard < 2 && p >= 1) { heard = 2; sound('settle'); }
    if (dt >= ms + HOLD) {
      state0.done = true;
      /* the round's bow goes from the true place to its own place on the tail, near or far alike */
      air.tie({ x: sr.left + fromNormalized(truthNorm, task.strip, sr.width), y: place.top + place.h * 0.4 }, truthNorm, round % 3, performance.now());
      nextBtn.hidden = false;
      if (result.byKey) nextBtn.focus();
      return;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/* a fold more or a fold less: the strip creases itself into whole times parts equal parts and the clip snaps to them */
function fold(delta) {
  if (!CREASING || reveal) return;
  const to = Math.max(1, Math.min(MAX_PARTS, parts + delta));
  if (to === parts) return;
  ribbon.fold(CREASING ? task.whole * to : 1, to, performance.now());
  strip.classList.toggle('folding', ribbon.folding);
  setParts(to);
  /* A1: one crease sound for the press, never one per crease made; inside it the ribbon ticks once a part */
  HEAR.parts = folds().n;
  sound('crease');
  touch(10);
}
/* the strip creased into `to` parts to the whole and the clip snapping to them, whoever asked: a button, a key or a pull */
function setParts(to) {
  parts = to;
  strip.dataset.parts = String(parts);
  foldTo(strip, task.strip, task.whole * parts, parts);
  line.setSnap(task.whole * parts);
  setFoldControls();
}
/* THE PULL: a thumb on the ribbon gathers it. Every step to the left is one part more, every step back one part less, a soft
   click at each, so a number of parts is tried and undone in one stroke; let go and it springs open, creased. When the truth
   is in, the same thumb held on the ribbon lays the child's own folds beside the true ones for as long as it holds. */
let grab = null;
const STEP = 26;
function onGrab(e) {
  if (grab || !CREASING || !e.target.closest || !e.target.closest('.lw-line') || e.button > 0) return;
  if (reveal) { if (reveal.done) { grab = { id: e.pointerId, look: true }; ribbon.beside(true); } return; }
  grab = { id: e.pointerId, x: e.clientX, from: parts, step: 0 };
  try { strip.setPointerCapture(e.pointerId); } catch (err) { /* a finger already gone */ }
}
function onPull(e) {
  if (!grab || e.pointerId !== grab.id || grab.look) return;
  const dx = grab.x - e.clientX, step = Math.trunc(dx / STEP);
  if (reveal) { letGo(e); return; }
  const to = Math.max(1, Math.min(MAX_PARTS, grab.from + step));
  if (to !== parts) { setParts(to); HEAR.parts = folds().n; sound('tick'); touch(6); }
  if (Math.abs(dx) > 5) { grab.moved = true; ribbon.pull(folds().n, folds().unit, 0.2 + 0.95 * Math.min(1, Math.abs(dx) / 130)); }
}
function letGo(e) {
  if (!grab || (e && e.pointerId !== grab.id)) return;
  if (grab.look) ribbon.beside(false); else if (grab.moved) ribbon.letGo(performance.now());
  grab = null;
}
strip.addEventListener('pointerdown', onGrab);
window.addEventListener('pointermove', onPull);
for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, letGo);
function setFoldControls() {
  el('fold-less').setAttribute('aria-disabled', parts <= 1 || !!reveal ? 'true' : 'false');
  el('fold-more').setAttribute('aria-disabled', parts >= MAX_PARTS || !!reveal ? 'true' : 'false');
}

/* HALFWAY's six seconds, read on animation frames and shown nowhere; when they pass with no choice, the reveal runs */
function watchClock(forRound) {
  const frame = now => {
    if (round !== forRound || reveal) return;
    /* the seconds count only while the round is on the screen, never under the first screen or the shelf */
    if (!el('first').hidden || shelf.shown()) roundStart = now;
    else if (Math.max(0, now - roundStart) >= HALF_MS) { choose(null); return; }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/* a side chosen (or none, when the seconds pass): the truth from judgeHalf, the streak, and the reveal */
function choose(choice) {
  if (!HALFWAY || reveal) return;
  const truth = judgeHalf(task), value = task.numerator / task.denominator;
  const result = { round, choice, truth, correct: choice === null ? null : choice === truth, timedOut: choice === null,
    placement: value, value, byKey, revealAt: performance.now() };
  results.push(result);
  if (choice !== null) {
    /* A1: one sound for the side put down; a round left alone says nothing */
    HEAR.snaps = task.whole * task.denominator; HEAR.over = BEATS.snaps * (reduced() ? REVEAL_REDUCED : REVEAL) / 1000;
    sound('set');
    touch(12);
    el(choice).setAttribute('aria-pressed', 'true');
    streak = result.correct ? streak + 1 : 0;
    if (streak >= STREAK_FOR_HALF) halfOpen = true;
  }
  for (const id of ['less', 'half', 'more']) el(id).setAttribute('aria-disabled', 'true');
  runReveal(result, 0.5);
}

function next() {
  if (!reveal || !reveal.done) return;
  runRounds++;
  const ended = runRounds >= RUN;
  if (ended) runRounds = 0;
  if (grab) { ribbon.beside(false); grab = null; }
  /* the tail as it stands when the kite is let go */
  const bows = air.bows(), from = kitePlace;
  startRound();
  /* ⛔ plant sp5 showed a keyboard could still reach the round under the shelf and play it unseen; the round is inert while
     the shelf covers it */
  if (ended) {
    shelf.earn(byKey, { place: from, bows });
    freshKite();
    el('play').inert = true;
    tally.finish(el('shelf'), { why: store.load('crease', SCHEMA).collect.length < SHELF_SIZE ? COPY.whyShelf : COPY.whyMore, before: el('shelf-go') });
  }
  else if (byKey) (HALFWAY ? el('less') : line.stone).focus();
}

window.addEventListener('keydown', () => { byKey = true; }, true);
window.addEventListener('pointerdown', () => { byKey = false; }, true);
nextBtn.addEventListener('click', next);
for (const id of ['less', 'half', 'more']) el(id).addEventListener('click', () => choose(id));
el('fold-more').addEventListener('click', () => fold(1));
el('fold-less').addEventListener('click', () => fold(-1));
/* the first screen: the ribbon folds and opens by itself behind the doors, until one is chosen */
let title = true, titleAt = 0, titleStep = -1;
const SHOW = [[900, 2], [2300, 4], [3700, 8], [5400, 1]], SHOW_LOOP = 6900;
function leaveTitle() {
  if (!title) return;
  title = false;
  document.body.classList.remove('titled');
  layRibbon(); air.layout(place);
  ribbon.fresh(round % 3, folds().n, folds().unit);
}
/* behind the first screen the kite hangs lower, clear of the name */
function layAir() { air.layout(title ? Object.assign({}, place, { k: { x: place.home[0], y: place.home[1], size: place.home[2] },
  tail: place.side ? f => { const p = place.tail(f), x = 330 * place.u; return [p[0], p[1], [Math.max(p[2][0], x + 60), p[2][1]], [Math.max(p[3][0], x), p[3][1]]]; } : place.tail }) : place); }
function titleRibbon(now) {
  if (!titleAt) titleAt = now;
  const t = (now - titleAt) % SHOW_LOOP, step = SHOW.filter(s => t >= s[0]).length - 1;
  if (reduced()) { if (titleStep !== 9) { titleStep = 9; ribbon.fresh(0, 4, 4); } return; }
  if (step === titleStep) return;
  titleStep = step;
  if (step >= 0) ribbon.fold(SHOW[step][1], SHOW[step][1], now);
}
/* a door: its mode, dealt fresh from the seed when it is not the mode already dealt, so Node replays it the same */
function begin(mode) {
  if (mode !== MODE) {
    MODE = mode;
    CREASING = mode === 'crease';
    HALFWAY = mode === 'halfway';
    document.body.dataset.mode = mode;
    r = rng(CONFIG.seed >>> 0);
    state = freshRun({ grade: Number(CONFIG.grade), mode });
    results.length = 0; tasks.length = 0;
    round = -1; streak = 0; halfOpen = false; runRounds = 0;
    tally.reset(RUN, scopeOf(mode));
    freshKite();
    startRound();
  }
  leaveTitle();
  el('first').hidden = true;
  if (byKey) (HALFWAY ? el('less') : line.stone).focus();
  /* puzzle one teaches its one move to a hand that never played here: the clip carried along the strip to its place, or
     in HALFWAY the side the strip will show */
  if (tally.fresh && round === 0 && !reveal && !hand) {
    const truth = task.numerator / task.denominator / task.whole;
    hand = HALFWAY ? showHand({ at: el(judgeHalf(task)) })
      : showHand({ at: line.stone, to: () => { const sr = strip.getBoundingClientRect(), s = line.stone.getBoundingClientRect();
        return { x: sr.left + fromNormalized(truth, task.strip, sr.width), y: s.top + s.height / 2 }; } });
  }
}
el('start').addEventListener('click', () => begin(el('start').dataset.mode));
el('start-crease').addEventListener('click', () => begin('crease'));
el('start-halfway').addEventListener('click', () => begin('halfway'));

/* the shelf, over the round that follows a run's end; go returns to it */
const shelf = mountShelf({ host: document.body, copy: { again: COPY.again }, store, gameId: 'crease', schema: SCHEMA, still: reduced, onLift: () => { sound('lift'); touch(18); },
  onGo: () => { tally.clear(el('shelf')); tally.reset(RUN); el('play').inert = false; if (byKey) (HALFWAY ? el('less') : line.stone).focus(); } });

const wantsReel = /[?&]reel=1/.test(location.search), tellFrames = /[?&]frames=1/.test(location.search) ? frames() : null;
if (wantsReel) reel(Object.keys(VOICES), n => { HEAR.parts = 8; HEAR.snaps = 8; HEAR.over = 0.54; sound(n); }, COPY);
document.body.classList.add('titled');
freshKite();
startRound();
if (title) ribbon.fresh(0, 1, 1);

/* the window turned or resized: the place is measured again and everything that stands at a pixel is put back in its place */
function replace() {
  const next = measure();
  if (Math.abs(next.vw - place.vw) < 1 && Math.abs(next.vh - place.vh) < 1 && Math.abs(strip.getBoundingClientRect().width - place0) < 0.5) return;
  place = next; apply(place); layAir(); shelf.place();
  const W = strip.getBoundingClientRect().width, w0 = place0, stone = line && line.stone, geom = task.strip;
  place0 = W;
  rescale(strip, W / w0);
  for (const c of strip.querySelectorAll('.lw-stone canvas, #truth-clip canvas')) { const fresh = spriteCanvas(c.dataset.sprite, place.u); c.replaceWith(fresh); }
  placePins(strip, geom, (place.h + 30) / 122);
  layRibbon();
}
let place0 = strip.getBoundingClientRect().width;
if (window.ResizeObserver) new ResizeObserver(replace).observe(strip);
window.addEventListener('resize', replace);
if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (visualViewport.scale === 1) replace(); });

/* one clock for everything that moves; when nothing but the wind does, every other frame is enough */
layAir();
let odd = false, beats = 0, pace = 16, was = 0, settled = false;
const beat = now => {
  requestAnimationFrame(beat);
  if (tellFrames) tellFrames(now);
  const calm = reduced(); ribbon.still(calm); air.still(calm);
  if (title) titleRibbon(now);
  strip.classList.toggle('folding', ribbon.folding);
  odd = !odd; beats++;
  if (shelf.shown()) { shelf.draw(now); return; }
  /* how far apart the frames come: where they come late, the ribbon is drawn on every second one and the fades stay smooth */
  pace += (Math.min(120, now - was) - pace) * 0.2; was = now;
  const sure = reveal && !reveal.done, late = pace > (sure ? 18.5 : 21);
  if (sure && !ribbon.busy && settled) return;
  if (!ribbon.busy && !air.busy && odd) return;
  if (late && ribbon.busy && odd) return;
  ribbon.draw(now);
  settled = sure && !ribbon.busy;
  /* while the ribbon moves the slow wind can wait a few frames; a bow on its way cannot */
  if (air.busy || (!sure && (!ribbon.busy || beats % 5 === 0))) air.draw(now);
};
requestAnimationFrame(beat);

/* the loudest a child can make, a second at a time: four folds, the clip put down, the truth's knock and the settle */
const loudest = seconds => {
  const pattern = [];
  for (let t = 0; t < seconds; t += 1) pattern.push([t, 'crease'], [t + 0.15, 'crease'], [t + 0.3, 'crease'], [t + 0.45, 'crease'], [t + 0.6, 'set'], [t + 0.72, 'knock'], [t + 0.9, 'settle']);
  return pattern;
};

window.CREASE = {
  ready: true,
  results,
  task: () => JSON.parse(JSON.stringify(task)),
  tasks: () => JSON.parse(JSON.stringify(tasks)),
  round: () => round,
  revealDone: () => !!(reveal && reveal.done),
  tier: tierNow,
  streak: () => streak,
  config: () => ({ mode: MODE, grade: String(CONFIG.grade), count: String(CONFIG.count) }),
  runLength: () => RUN,
  shelf: { shown: () => shelf.shown(), cells: () => shelf.cells(), held: () => shelf.held() },
  audio: {
    sounded: () => audio.log.slice(),
    clear: () => { audio.log.length = 0; },
    renderLoud: (seconds, master) => audio.renderLoud(loudest(seconds), seconds, master)
  }
};

/* the offline shell: one worker for the game, its address carrying the stamp */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js?v=20261229a').catch(() => {});
