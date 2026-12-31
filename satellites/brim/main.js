/* BRIM, the page (plans/brim/HANDOFF-BRIM.md P1): MATCHING and the reveal.
 *
 * The rules are engine.js's; this file draws them and takes a child's hands. A round: two glasses the same size, empty, a
 * fraction under each; a tap (or Enter on a focused glass) commits. Then the chosen glass fills, then the other, each rising
 * past its level by a hair and settling onto it exactly, and one line of fact appears under them (B1: nothing fills before
 * the commit; the reveal contract: the same on every path, right or wrong). Next is unavailable until it is done.
 *
 * Rounds come in sessions of twelve from dealSession, which builds B2, B3 and B6 in; the page never picks a pair itself.
 */
import { settings, tokens, audio, store, SETTINGS_DEFAULTS, parseConfig, rng } from '../math/core/core.js?v=20261229a';
import { mountStage, loadArt, doorPicture } from './stage.js?v=20261229a';
import { mountShelf, SHELF_SIZE } from './shelf.js?v=20261229a';
import { mountTally, showHand } from './tally.js?v=20261229a';
import { dealSession, scoreChoice, SESSION_LENGTH } from './engine.js?v=20261229a';
import { COPY, PALETTE, caption, brimCaption } from './content.js?v=20261229a';
import { BRIM_SCHEMA } from './config.js?v=20261229a';
import { mountVessel, setFraction, clearFill, fillTo, pourPlan, levelAt, LEAD, brightenHalf, lightEmpty, holdLevel, etch, fadeEtch, clearEtch } from './render.js?v=20261229a';

const SCHEMA = { v: 1, fresh: () => ({ v: 1, collect: [], adapt: {}, settings: Object.assign({}, SETTINGS_DEFAULTS) }) };
const CONFIG = parseConfig(location.search, BRIM_SCHEMA);
/* the pour's length comes from the pair (render.js pourPlan); after it the picture holds this long before next comes. With
   less motion the fill is instant */
const HOLD = 450;
/* a tap finishes the pour, but not the tap that began it */
const FINISH_AFTER = 220;
/* a glass held this long turns to show its lines, and letting go of it then chooses nothing */
const TURN_AFTER = 420;
/* this many misses of one kind, and the next round of that kind shows both glasses' quarter lines, empty, before the tap */
const MISSES_FOR_LINES = 3;
/* BRIM mode's band lights over this long after the fill (instant with less motion) */
const BAND = 500;
/* LEVEL: the glass re etches over this long, the child's split first and the true split second; the water never moves */
const ETCH = 1200;
/* HALF: five right in a row, and the next session may serve pairs on one side of a half (the handoff's step 5) */
const STREAK_FOR_SAME_SIDE = 5;
/* the mode: a link that names one keeps it (one door); otherwise the first screen's four doors choose */
const NAMED_MODE = /[?&]mode=/.test(location.search);
let MODE = CONFIG.mode;
const GRADE = Number(CONFIG.grade);
/* a run is `count` rounds, and its end earns a bottle (3.9) */
const RUN = Number(CONFIG.count);

/* the voices (plans/brim/HANDOFF-BRIM.md 3.1), every gain set by the voice that makes it: a glass or a split chosen, the
   pour, the settle, and LEVEL's ring, two sines at exactly two to one (an octave is a half, so the sound makes the point the
   picture makes). The same on every path, right or wrong. */
const RING = 523.25;
const knock = (f0, f1, peak, type) => ({
  build(ac, out, t) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + 0.08);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g); g.connect(out);
    o.start(t); o.stop(t + 0.13);
  }
});
const VOICES = {
  tap: knock(300, 150, 0.12, 'triangle'),
  /* juice poured: seeded noise through a band that climbs as the glass fills, with a slow gurgle in it */
  pour: {
    build(ac, out, t, rand) {
      const len = 1.05, n = Math.ceil(ac.sampleRate * len), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (rand() * 2 - 1) * (0.72 + 0.28 * Math.sin(i / ac.sampleRate * 2 * Math.PI * 13));
      const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = buf;
      bp.type = 'bandpass'; bp.Q.value = 1.6;
      bp.frequency.setValueAtTime(420, t);
      bp.frequency.exponentialRampToValueAtTime(1500, t + len);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.0001, t + 0.14);
      g.gain.linearRampToValueAtTime(0.34, t + 0.26);
      g.gain.linearRampToValueAtTime(0.2, t + 0.75);
      g.gain.linearRampToValueAtTime(0.0001, t + len);
      src.connect(bp); bp.connect(g); g.connect(out);
      src.start(t); src.stop(t + len);
    }
  },
  /* the last drop rings the glass: a small clear note with a partial a glass has, and a soft drop under it */
  settle: {
    build(ac, out, t) {
      for (const [f, to, peak, len, type] of [[330, 392, 0.06, 0.12, 'triangle'], [1174.7, 1174.7, 0.045, 0.7, 'sine'], [1174.7 * 2.32, 1174.7 * 2.32, 0.012, 0.36, 'sine']]) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type;
        o.frequency.setValueAtTime(f, t);
        if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + len);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(peak, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        o.connect(g); g.connect(out);
        o.start(t); o.stop(t + len + 0.02);
      }
    }
  },
  /* a run's bottle is corked and set down */
  cork: {
    build(ac, out, t) {
      for (const [at, f0, f1, peak] of [[0, 260, 620, 0.16], [0.16, 180, 90, 0.12]]) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f0, t + at);
        o.frequency.exponentialRampToValueAtTime(f1, t + at + 0.06);
        g.gain.setValueAtTime(0.0001, t + at);
        g.gain.exponentialRampToValueAtTime(peak, t + at + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + at + 0.12);
        o.connect(g); g.connect(out);
        o.start(t + at); o.stop(t + at + 0.14);
      }
    }
  },
  ring: {
    build(ac, out, t) {
      for (const [f, peak] of [[RING, 0.09], [RING * 2, 0.05]]) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(peak, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
        o.connect(g); g.connect(out);
        o.start(t); o.stop(t + 1.15);
      }
    }
  }
};
audio.define(VOICES);
/* ⛔ YONDER's scar: a sound is played from inside a reveal's frame, and a device whose audio throws must not end a round */
function sound(name) {
  try { audio.play(name); } catch (e) { /* no sound on this device; the round goes on */ }
}

tokens.inject({ paper: PALETTE.paper, ink: PALETTE.ink, accent: PALETTE.teal });
const panel = settings.mount({ gameId: 'brim', schema: SCHEMA, onChange: s => audio.setMuted(s.muted) });
audio.setMuted(panel.get().muted);

const el = id => document.getElementById(id);
const nextBtn = el('next'), captionEl = el('caption');
const goalNum = document.querySelector('#goal .num'), goalDen = document.querySelector('#goal .den');
const splitBtns = Array.from(document.querySelectorAll('#splits .split'));
for (const b of splitBtns) b.setAttribute('aria-label', COPY.splitInto + ' ' + b.dataset.k);
const vessels = { left: mountVessel(el('left')), right: mountVessel(el('right')) };
nextBtn.setAttribute('aria-label', COPY.next);
document.body.dataset.mode = MODE;
if (NAMED_MODE) document.body.dataset.fixed = MODE;
/* the doors: #start is the link's mode, or MATCHING when the link names none, beside the other three */
const DOOR = { matching: ['doorMatching', COPY.startMatching], half: ['doorHalf', COPY.startHalf], brim: ['doorBrim', COPY.startBrim], level: ['doorLevel', COPY.startLevel] };
const firstMode = NAMED_MODE ? MODE : 'matching';
el('start').dataset.mode = firstMode;
for (const [id, m] of [['start', firstMode], ['start-half', 'half'], ['start-brim', 'brim'], ['start-level', 'level']]) {
  el(id).setAttribute('aria-label', DOOR[m][1]);
  const p = document.createElement('canvas');
  p.dataset.sprite = DOOR[m][0];
  p.setAttribute('aria-hidden', 'true');
  el(id).append(p);
}

const reduced = () => document.documentElement.classList.contains('lw-reduced-motion')
  || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const value = f => f.n / f.d;

/* the kiosk: every picture, the letters and the chalk are here before the page says it is ready, so nothing is fetched later */
await loadArt();
const stage = mountStage({ ground: el('ground'), canvas: el('stage'), reduced });
const px = (e, o) => { for (const k in o) e.style[k] = Math.round(o[k]) + 'px'; };
/* the page's own boxes stand exactly where the picture's glasses and slates stand */
function arrange() {
  const L = stage.layout(), g = L.g, u = L.u;
  document.body.dataset.way = g.up ? 'up' : 'side';
  for (const [i, side] of [[0, 'left'], [1, 'right']]) {
    const b = L[side], v = vessels[side], sx = L.X(g.slate[i][0]), half = (g.up ? 97 : 55) * u, x0 = g.up ? b.cx - half : Math.min(sx - 54 * u, b.cx - half), x1 = g.up ? b.cx + half : Math.max(sx + 54 * u, b.cx + half);
    const y0 = b.top - 16 * u, y1 = L.Y(g.up ? 750 : 358);
    px(v.button, { left: x0, top: y0, width: x1 - x0, height: y1 - y0 });
    px(v.glass, { left: b.x - Math.round(x0), top: b.top - Math.round(y0), width: b.w, height: b.h });
    px(v.button.querySelector('.label'), { left: sx - g.sw * u / 2 - x0, top: L.Y(g.up ? 614 : 246) - y0, width: g.sw * u, height: 126 * u * (g.up ? 1 : 0.76) });
    if (side === 'right') px(el('goal'), { left: sx - g.sw * u / 2, top: L.Y(g.up ? 614 : 246), width: g.sw * u, height: 126 * u * (g.up ? 1 : 0.76) });
  }
  const s = document.documentElement.style;
  s.setProperty('--u', u + 'px');
  if (g.up) { px(el('caption'), { left: 8, top: L.Y(766), width: L.w - 16, height: Math.max(30, 40 * u) }); px(el('controls'), { left: 0, top: Math.min(L.Y(808), L.h - 64), width: L.w, height: Math.max(58, L.h - L.Y(808) - 6) }); }
  else { px(el('caption'), { left: L.X(457.5) - 196 * u, top: L.Y(337), width: 392 * u, height: 47 * u }); px(el('controls'), { left: Math.min(L.X(768), L.w - 140), top: L.Y(100), width: Math.max(134, Math.min(L.w - 4, L.X(909)) - Math.min(L.X(768), L.w - 140)), height: 268 * u }); }
  /* the doors stand on the planks, or, sideways, along the counter's front */
  if (g.up) px(el('doors'), { left: 0, top: Math.min(L.Y(764), L.h - 98), width: L.w, height: Math.max(94, L.h - L.Y(764) - 4) });
  else { const dh = L.h <= 460 ? 66 : L.h <= 600 ? 78 : 88; px(el('doors'), { left: 0, top: L.h - dh - 9, width: L.w, height: dh + 2 }); }
  if (shelf) shelf.layout();
}

let shelf = null;
/* one seeded run: sessions dealt back to back from one generator, so Node replays the page */
let r = rng(CONFIG.seed >>> 0);
let streak = 0, halfOpen = false;
/* rounds finished in this run; kept in memory only, so a reload in the middle of a run earns nothing */
let runRounds = 0;
/* misses of each kind of pair in this sitting: never shown, never kept */
let misses = {};
/* the wordless nine (3 Dec): the count of this run, kept under its own key; a reload in the middle of a run earns nothing
   (this game's law), so the count starts again with the run */
const scopeOf = mode => [CONFIG.seed, RUN, GRADE, mode].join('|');
const tally = mountTally({ gameId: 'brim', store, copy: { of: COPY.of, arcade: COPY.arcade }, total: RUN, scope: scopeOf(MODE) });
let hand = null;
let session = 0, pairs = dealSession(r, { mode: MODE, grade: GRADE, session, sameSideOpen: halfOpen }), index = -1, round = -1;
let pair = null, reveal = null, byKey = false;
const results = [];

function startRound() {
  round++;
  index++;
  if (index >= SESSION_LENGTH) {
    session++;
    index = 0;
    pairs = dealSession(r, { mode: MODE, grade: GRADE, session, sameSideOpen: halfOpen });
  }
  pair = pairs[index];
  reveal = null;
  if (MODE === 'level') { startLevel(); return; }
  for (const side of ['left', 'right']) {
    const v = vessels[side], f = pair[side];
    setFraction(v, f);
    clearFill(v);
    v.button.setAttribute('aria-pressed', 'false');
    v.button.setAttribute('aria-label', COPY[side] + ', ' + f.n + ' ' + COPY.over + ' ' + f.d);
  }
  const lines = (misses[pair.caseType] || 0) >= MISSES_FOR_LINES;
  if (lines) misses[pair.caseType] = 0;
  stage.round(MODE, pair.left, pair.right, { hint: lines });
  captionEl.textContent = '';
  nextBtn.hidden = true;
}

/* LEVEL (4b): one glass holding the target, etched into its parts; the goal names the same amount in more parts; the child
   picks how many pieces to cut each part into */
function startLevel() {
  const v = vessels.left, t = pair.target;
  setFraction(v, t);
  clearFill(v);
  clearEtch(v);
  if (MODE === 'level') holdLevel(v, value(t));
  etch(v, t.d, 'mark');
  v.button.setAttribute('aria-label', COPY.glass + ', ' + t.n + ' ' + COPY.over + ' ' + t.d);
  goalNum.textContent = String(pair.want.n);
  goalDen.textContent = String(pair.want.d);
  stage.round('level', t, pair.want);
  stage.hold('left', value(t));
  stage.marks('left', lines(t.d, 0.95));
  el('goal').setAttribute('aria-label', COPY.goal + ' ' + pair.want.n + ' ' + COPY.over + ' ' + pair.want.d);
  for (const b of splitBtns) { b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-disabled', 'false'); }
  captionEl.textContent = '';
  nextBtn.hidden = true;
}

/* LEVEL's marks as the stage draws them, the same places as render.js etch: k of d up the glass */
const lines = (d, o, g, wide) => Array.from({ length: d - 1 }, (x, i) => ({ v: (i + 1) / d, o, g: g || 0, wide }));

function chooseSplit(k) {
  if (MODE !== 'level' || reveal || !el('first').hidden || shelf.shown()) return;
  const correct = k === pair.split;
  const result = { round, session, index, split: k, truth: pair.split, correct, target: pair.target, want: pair.want, byKey, revealAt: performance.now() };
  results.push(result);
  tally.solve();
  /* A1: one tap for the split chosen */
  sound('tap');
  splitBtns.forEach(b => { b.setAttribute('aria-disabled', 'true'); if (Number(b.dataset.k) === k) b.setAttribute('aria-pressed', 'true'); });
  const v = vessels.left, t = pair.target, ms = reduced() ? 0 : ETCH;
  /* the reveal contract: the child's split drawn first, the true split second, the same on every path */
  etch(v, t.d * k, 'mark', 0);
  etch(v, t.d * pair.split, 'truth', 0);
  const state = { done: false, captioned: false, rung: false, skip: 0, ms };
  reveal = state;
  const goal = value(pair.want), given = lines(t.d, 0.95), began = result.revealAt;
  let poured = false;
  const frame = now => {
    const dt = Math.max(0, now - began) + state.skip, p = ms ? Math.min(1, dt / ms) : 1;
    const own = Math.min(1, p / 0.5), truth = Math.max(0, Math.min(1, (p - 0.5) / 0.5));
    fadeEtch(v, 'mark', own);
    fadeEtch(v, 'truth', truth);
    /* the child's cuts first, then the true ones over them; and with the true ones the other glass is poured to the goal */
    stage.marks('left', given.concat(lines(t.d * k, own * (1 - 0.75 * (correct ? 0 : truth)), 0), lines(t.d * pair.split, truth, 1 - 0.6 * truth, true)));
    if (p >= 0.5) {
      if (!poured) { poured = true; if (ms) stage.pour(['right'], now, 60); }
      stage.level('right', goal * (1 - Math.pow(1 - truth, 1.9)), now, 0);
    }
    /* A1: one ring as the true split comes, one settle when it has */
    if (p >= 0.5 && !state.rung) { state.rung = true; sound('ring'); }
    if (p >= 1 && !state.captioned) {
      state.captioned = true;
      captionEl.textContent = caption(pair.target, pair.want, true);
      sound('settle');
      stage.stopped('right', now);
      stage.poured();
      stage.marks('right', lines(pair.want.d, 0.95, 0.3, true));
      stage.ruler(now);
      stage.nod(now);
    }
    if (dt >= ms + HOLD) {
      state.done = true;
      nextBtn.hidden = false;
      if (result.byKey) nextBtn.focus();
      return;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/* a glass chosen: scored by engine.js, then the reveal */
function choose(side) {
  if (MODE === 'level' || reveal || !el('first').hidden || shelf.shown()) return;
  const s = scoreChoice(pair, side);
  const result = { round, session, index, side, correct: s.correct, larger: s.larger, left: pair.left, right: pair.right,
    caseType: pair.caseType, byKey, revealAt: performance.now() };
  results.push(result);
  tally.solve();
  streak = s.correct ? streak + 1 : 0;
  if (!s.correct) misses[pair.caseType] = (misses[pair.caseType] || 0) + 1;
  if (MODE === 'half' && streak >= STREAK_FOR_SAME_SIDE) halfOpen = true;
  /* A1: one tap for the glass chosen, one pour for the fill */
  sound('tap');
  sound('pour');
  vessels[side].button.setAttribute('aria-pressed', 'true');
  runReveal(result);
}

function runReveal(result) {
  const plan = pourPlan(value(pair.left), value(pair.right)), ms = reduced() ? 0 : plan.ms;
  const bandMs = MODE === 'brim' && !reduced() ? BAND : 0, total = ms + bandMs;
  const state = { done: false, captioned: false, skip: 0, ms: total };
  reveal = state;
  stage.pick(result.side);
  if (ms) stage.pour(['left', 'right'], result.revealAt, LEAD);
  const frame = now => {
    /* ⛔ YONDER's scar: a frame's time can come a hair before the reveal began; clamp it before it drives anything */
    const dt = Math.max(0, now - result.revealAt) + state.skip, p = ms ? Math.min(1, dt / ms) : 1;
    for (const side of ['left', 'right']) {
      const to = value(pair[side]), v = fillTo(vessels[side], to, p, plan);
      stage.level(side, v, now, MODE === 'matching' ? pair[side].d : 0);
      if (v >= to) {
        stage.stopped(side, now);
        /* the keeper watches the one still rising */
        if (p < 1) stage.look(side === 'left' ? 1 : -1);
      }
    }
    /* BRIM: once both have filled, the empty part above each fills with sun and its juice goes into shade (B10) */
    const q = MODE !== 'brim' || p < 1 ? 0 : bandMs ? Math.min(1, (dt - ms) / bandMs) : 1;
    if (MODE === 'brim' && q > 0) for (const side of ['left', 'right']) { lightEmpty(vessels[side], value(pair[side]), q); stage.lit(side, q); }
    if (MODE === 'half' && p >= 1) for (const side of ['left', 'right']) { brightenHalf(vessels[side], true); stage.half(1); }
    if (p >= 1 && (MODE !== 'brim' || q >= 1) && !state.captioned) {
      state.captioned = true;
      const a = pair.left, b = pair.right, leftBig = value(a) >= value(b), big = leftBig ? a : b, small = leftBig ? b : a, even = value(a) === value(b);
      captionEl.textContent = MODE === 'brim' ? brimCaption(big) + ' ' + COPY.and + ' ' + brimCaption(small) : caption(big, small, even);
      /* A1: one settle when the reveal has landed */
      sound('settle');
      stage.poured();
      stage.look(0);
      stage.nod(now);
      if (even) stage.ruler(now);
      /* the other glass was the fuller: the one picked is slid against it, and the step between the two tops is drawn */
      else if (!result.correct) stage.beside(result.side, now);
    }
    if (dt >= total + HOLD) {
      state.done = true;
      nextBtn.hidden = false;
      if (result.byKey) nextBtn.focus();
      return;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/* a tap anywhere finishes a pour that is still going: it lands where it was going to land, at once */
window.addEventListener('pointerdown', () => {
  if (!reveal || reveal.captioned || reveal.skip || !reveal.ms) return;
  const since = performance.now() - results[results.length - 1].revealAt;
  if (since > FINISH_AFTER && since < reveal.ms) reveal.skip = reveal.ms - since;
}, true);

/* a glass held turns in the hand, and shows the lines it has (HALF's line, LEVEL's parts, the quarter lines after three
   misses); a glass with none shows none. Letting go of a turned glass chooses nothing */
let turned = false;
for (const side of ['left', 'right']) {
  let timer = 0;
  const b = el(side), off = () => { clearTimeout(timer); stage.held(side, false); };
  b.addEventListener('pointerdown', () => { turned = false; clearTimeout(timer); timer = setTimeout(() => { if (!reveal) { turned = true; stage.held(side, true); } }, TURN_AFTER); });
  for (const e of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(e, off);
  b.addEventListener('contextmenu', e => e.preventDefault());
  b.addEventListener('click', e => { if (turned && e.detail) { turned = false; return; } choose(side); });
}

function next() {
  if (!reveal || !reveal.done) return;
  runRounds++;
  const ended = runRounds >= RUN;
  if (ended) runRounds = 0;
  if (ended) misses = {};
  startRound();
  /* ⛔ CREASE's plant sp5: a keyboard could reach the round under the shelf; the round is inert while the shelf covers it */
  if (ended) {
    shelf.earn(byKey);
    sound('cork');
    el('play').inert = true;
    tally.finish(el('shelf'), { why: store.load('brim', SCHEMA).collect.length < SHELF_SIZE ? COPY.whyShelf : COPY.whyMore, before: el('shelf-go') });
  }
  else if (byKey) focusRound();
}
/* focus follows a keyboard onto the round's first control: a glass, or in LEVEL the first split */
function focusRound() {
  (MODE === 'level' ? splitBtns[0] : vessels.left.button).focus();
}

window.addEventListener('keydown', () => { byKey = true; }, true);
window.addEventListener('pointerdown', () => { byKey = false; }, true);
for (const b of splitBtns) b.addEventListener('click', () => chooseSplit(Number(b.dataset.k)));
nextBtn.addEventListener('click', next);
/* the first screen, without a word: the kiosk itself plays one round over and over. A hand taps a glass, both are poured,
   one stops and the other goes on */
const DEMO = [{ n: 3, d: 4 }, { n: 1, d: 2 }];
let demoAt = 0, demoN = -1;
function demo(now) {
  if (!demoAt) demoAt = now;
  const plan = pourPlan(0.75, 0.5), t = reduced() ? 3000 : (now - demoAt) % 6200, n = reduced() ? 0 : Math.floor((now - demoAt) / 6200), at = 1500;
  if (n !== demoN) { demoN = n; stage.round('matching', DEMO[0], DEMO[1]); }
  const hand = el('demo-hand');
  hand.style.opacity = t > 500 && t < 2100 && !reduced() ? '1' : '0';
  hand.style.transform = 'translate(' + stage.L().left.cx + 'px,' + (stage.L().left.top + stage.L().left.h * 0.5 + (t < 1300 ? (1300 - Math.max(500, t)) * 0.07 : 0)) + 'px) scale(' + (t > 1350 && t < 1600 ? 0.88 : 1) + ')';
  if (t < at) return;
  if (!stage.S.left.picked) { stage.pick('left'); if (!reduced()) stage.pour(['left', 'right'], now, LEAD); }
  const p = Math.min(1, (t - at) / plan.ms);
  ['left', 'right'].forEach((side, i) => { const to = DEMO[i].n / DEMO[i].d, v = levelAt(to, p, plan); stage.level(side, v, now, DEMO[i].d); if (v >= to) { stage.stopped(side, now); if (p < 1) stage.look(-1); } });
  if (p >= 1 && stage.S.pouring) { stage.poured(); stage.look(0); stage.nod(now); }
}
function endDemo() {
  if (!stage.S.demo) return;
  stage.S.demo = null;
  stage.title(false);
  el('demo-hand').style.opacity = '0';
  document.body.dataset.at = 'play';
  startRoundPicture();
}
/* the round already dealt, put on the counter in the demo's place */
function startRoundPicture() {
  if (MODE === 'level') { stage.round('level', pair.target, pair.want); stage.hold('left', value(pair.target)); stage.marks('left', lines(pair.target.d, 0.95)); }
  else stage.round(MODE, pair.left, pair.right);
}
/* a door: its mode, dealt fresh from the seed when it is not the mode already dealt, so Node replays it the same */
function begin(mode) {
  if (mode !== MODE) {
    MODE = mode;
    document.body.dataset.mode = mode;
    r = rng(CONFIG.seed >>> 0);
    misses = {};
    session = 0; index = -1; round = -1; streak = 0; halfOpen = false; runRounds = 0;
    results.length = 0;
    pairs = dealSession(r, { mode: MODE, grade: GRADE, session, sameSideOpen: halfOpen });
    tally.reset(RUN, scopeOf(mode));
    startRound();
  }
  el('first').hidden = true;
  endDemo();
  if (byKey) focusRound();
  /* puzzle one teaches its one move to a hand that never played here: a tap on the glass the fill will show, or in LEVEL
     on the true split */
  if (tally.fresh && round === 0 && !reveal && !hand) {
    hand = showHand({ at: MODE === 'level' ? splitBtns.find(b => Number(b.dataset.k) === pair.split) || splitBtns[0]
      : { el: el(scoreChoice(pair, 'left').correct ? 'left' : 'right'), x: 0.5, y: 0.3 } });
  }
}
el('start').addEventListener('click', () => begin(el('start').dataset.mode));
for (const m of ['half', 'brim', 'level']) el('start-' + m).addEventListener('click', () => begin(m));

/* the shelf, over the round that follows a run's end; go returns to it */
shelf = mountShelf({ host: document.body, copy: { again: COPY.again }, store, gameId: 'brim', schema: SCHEMA, reduced,
  onOpen: on => { stage.S.off = on; stage.S.dirty = true; },
  onGo: () => { tally.clear(el('shelf')); tally.reset(RUN); el('play').inert = false; if (byKey) focusRound(); } });

arrange();
window.addEventListener('resize', arrange);
if (window.visualViewport) visualViewport.addEventListener('resize', arrange);
startRound();
for (const id of ['start', 'start-half', 'start-brim', 'start-level']) doorPicture(el(id).querySelector('canvas'), el(id).dataset.mode || id.slice(6), 62, 70);
document.body.dataset.at = 'first';
stage.title(true);
stage.S.demo = demo;
stage.begin();
/* ?reel plays every voice once, named; ?frames shows how long the frames take. Neither is linked from the game */
if (/[?&](reel|frames)\b/.test(location.search)) import('./bench.js?v=20261229a').then(b => b.open({ audio, stage, names: Object.keys(VOICES) }));

window.BRIM = {
  ready: true,
  results,
  pair: () => JSON.parse(JSON.stringify(pair)),
  round: () => round,
  session: () => session,
  revealDone: () => !!(reveal && reveal.done),
  level: side => Number(vessels[side].water.dataset.level || 0),
  streak: () => streak,
  halfOpen: () => halfOpen,
  band: side => ({ lit: Number(vessels[side].band.dataset.lit || 0), h: parseFloat(vessels[side].band.style.height || '0'), dim: vessels[side].water.classList.contains('dim') }),
  halfBright: side => vessels[side].half.classList.contains('bright'),
  /* LEVEL: the water's top and every etch line, as drawn */
  drawn: () => { const L = stage.L(), S = stage.S; return { way: L.g.up ? 'up' : 'side', u: L.u, left: { cx: L.left.cx, top: L.left.top, bot: L.left.bot, level: S.left.level, lit: S.left.lit, slide: S.left.slide, turn: S.left.turn, hint: S.left.hint }, right: { cx: L.right.cx, top: L.right.top, bot: L.right.bot, level: S.right.level, lit: S.right.lit, slide: S.right.slide, turn: S.right.turn, hint: S.right.hint }, y: [0, 0.25, 0.5, 0.75, 1].map(stage.yOf), yOf: stage.yOf, frontOf: stage.frontOf }; },
  glassNow: () => {
    const g = vessels.left.glass, gr = g.getBoundingClientRect(), bottom = gr.top + g.clientTop + g.clientHeight;
    /* each line read at its stroke's centre, where the eye reads it */
    const lines = kind => Array.from(g.querySelectorAll('.etch.' + kind)).map(e => ({ up: bottom - (e.getBoundingClientRect().top + parseFloat(getComputedStyle(e).borderTopWidth) / 2), o: Number(e.style.opacity) }));
    return { waterTop: vessels.left.water.getBoundingClientRect().top, inner: g.clientHeight, mark: lines('mark'), truth: lines('truth') };
  },
  config: () => ({ mode: MODE, grade: String(CONFIG.grade), count: String(CONFIG.count) }),
  runLength: () => RUN,
  shelf: { shown: () => shelf.shown(), cells: () => shelf.cells(), held: () => shelf.held() },
  audio: {
    sounded: () => audio.log.slice(),
    clear: () => { audio.log.length = 0; },
    renderLoud: (seconds, master) => audio.renderLoud(loudest(seconds), seconds, master),
    ringPeaks
  }
};

/* the loudest a child can make, a second at a time: a glass tapped, the pour, a level ring and the settle */
function loudest(seconds) {
  const pattern = [];
  for (let t = 0; t < seconds; t += 1) pattern.push([t, 'tap'], [t + 0.05, 'pour'], [t + 0.4, 'ring'], [t + 0.8, 'settle']);
  return pattern;
}

/* the ring rendered offline, and the two strongest frequencies in it, found by scanning 200 to 2000 Hz a hertz at a time */
function ringPeaks() {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OAC) return Promise.reject(new Error('no OfflineAudioContext'));
  const sr = 22050, ctx = new OAC(1, Math.ceil(sr * 0.6), sr);
  audio.voices.ring.build(ctx, ctx.destination, 0);
  return ctx.startRendering().then(buf => {
    const d = buf.getChannelData(0), n = d.length, power = [];
    for (let f = 200; f <= 2000; f++) {
      const w = 2 * Math.PI * f / sr, c = 2 * Math.cos(w);
      let s1 = 0, s2 = 0;
      for (let i = 0; i < n; i++) { const s0 = d[i] + c * s1 - s2; s2 = s1; s1 = s0; }
      power.push({ f, p: s1 * s1 + s2 * s2 - c * s1 * s2 });
    }
    const sorted = power.slice().sort((a, b) => b.p - a.p);
    const first = sorted[0], second = sorted.find(x => Math.abs(x.f - first.f) > 50);
    return [first.f, second.f].sort((a, b) => a - b);
  });
}

/* the offline shell: one worker for the game, its address carrying the stamp */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js?v=20261229a').catch(() => {});
