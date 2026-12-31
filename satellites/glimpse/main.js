/* GLIMPSE, the page (plans/glimpse/HANDOFF-GLIMPSE.md P1 and P2): FLASH, GROUPS, FRAME and SPREAD.
 *
 * The rules are engine.js's; this file draws them and takes a child's hands. A round: the dark meadow; fireflies blink on for
 * the flash CORE's schedule times on animation frames (S1), measured from the frame they were painted (S2); on the frame they
 * go the grass stirs (GL1, S3) and stays 200 ms; then the pads for the round's range, each a numeral and its dots, or SPREAD's
 * three pictures (GL7). A pad chosen: the fireflies fade back where they were, then fly into structure one at a time (a dice
 * face or a ten frame; SPREAD's two swarms each into its own ten frame, the arrangement changed and the number not), and the
 * numeral comes. FRAME shows its tray with the flash, and at the reveal its empty hollows glow. The reveal gathers the lights into
 * fives and twos and draws a loop of light round each; after a miss the groups are lit once more, one after the other and then
 * together; after a right answer the lights rise and stay over the hills as stars, five to a die. Then any stone may be held to
 * see its own number in the grass. Nothing on the screen shows time (GL3).
 */
import { settings, tokens, audio, store, SETTINGS_DEFAULTS, parseConfig, rng, adaptTier, schedule } from '../math/core/core.js?v=20261229a';
import { mountListen } from './listen.js?v=20261229a';
import { mountJournal, JOURNAL_SIZE } from './journal.js?v=20261229a';
import { mountTally, showHand } from './tally.js?v=20261229a';
import { dealSession, scoreAnswer, flashMs, padsFor, padRows, arrange, SESSION_LENGTH, TENFRAME_STEP } from './engine.js?v=20261229a';
import { COPY, PALETTE } from './content.js?v=20261229a';
import { GLIMPSE_SCHEMA } from './config.js?v=20261229a';
import { mountMeadow, artReady } from './meadow.js?v=20261229a';
import { lightOf, fitMeadow, drawNight, drawFireflies, drawFrame, drawLoop, padPattern, padSymbol, doorPicture, drawTitle, TITLE } from './render.js?v=20261229a';

const SCHEMA = { v: 1, fresh: () => ({ v: 1, collect: [], adapt: {}, settings: Object.assign({}, SETTINGS_DEFAULTS) }) };
const CONFIG = parseConfig(location.search, GLIMPSE_SCHEMA);
/* the mode: a link that names one keeps it (one door); otherwise the first screen's four doors choose */
const NAMED_MODE = /[?&]mode=/.test(location.search);
let MODE = CONFIG.mode;
const TIER_CONFIG = Object.freeze({ tiers: 5, up: 3, down: 2, start: 0, floor: 0 });
/* a run is `count` rounds, and its end earns a journal page (3.10) */
const RUN = Number(CONFIG.count);
/* the mask's 200 ms (GL1), the wait before a flash, and the reveal: the fade back, each landing, the hold */
const MASK_MS = 200, BEFORE_MS = 500, FADE = 400, LAND = 160, HOLD = 450;
/* a loop of light closing, one group lit alone after a miss, and the lights of a right answer rising to the sky */
const LOOP = 240, TURN = 460, RISE = 1500;

/* GL2: one voice, played once a flash from the flash's show, never once a firefly. ⛔ the easiest fatal mistake in the
   catalog: a sound per firefly lets a child count by ear */
audio.define({
  blink: {
    build(ac, out, t) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(880, t);
      o.frequency.exponentialRampToValueAtTime(660, t + 0.15);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.08, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g); g.connect(out);
      o.start(t); o.stop(t + 0.22);
    }
  }
});
/* ⛔ YONDER's scar: a sound from inside a frame must never end the round */
function sound(name) {
  try { audio.play(name); } catch (e) { /* no sound on this device; the round goes on */ }
}

tokens.inject({ paper: PALETTE.night, ink: PALETTE.ink, accent: PALETTE.amber });
const panel = settings.mount({ gameId: 'glimpse', schema: SCHEMA, onChange: s => { audio.setMuted(s.muted); lightKinds(s); } });
audio.setMuted(panel.get().muted);

const el = id => document.getElementById(id);
const canvas = el('meadow'), padsEl = el('pads'), truthEl = el('truth'), nextBtn = el('next');
canvas.setAttribute('aria-label', COPY.meadow);
canvas.setAttribute('role', 'img');
nextBtn.setAttribute('aria-label', COPY.next);
document.body.dataset.mode = MODE;
if (NAMED_MODE) document.body.dataset.fixed = MODE;
/* the doors: #start is the link's mode, or FLASH when the link names none, beside the other three */
const DOOR_WORDS = { flash: COPY.startFlash, groups: COPY.startGroups, frame: COPY.startFrame, spread: COPY.startSpread };
const firstMode = NAMED_MODE ? MODE : 'flash';
el('start').dataset.mode = firstMode;
for (const [id, m] of [['start', firstMode], ['start-groups', 'groups'], ['start-frame', 'frame'], ['start-spread', 'spread']]) {
  el(id).dataset.mode = m;
  el(id).setAttribute('aria-label', DOOR_WORDS[m]);
  const name = document.createElement('span');
  name.className = 'door-name';
  name.textContent = DOOR_WORDS[m];
  el(id).append(name);
}
/* the two kinds of light; with more contrast asked for, amber is a long lantern as well as another colour (GL8) */
const lights = {};
function lightKinds(s) { lights.blue = lightOf('blue'); lights.amber = lightOf('amber', !!(s && s.highContrast)); }
lightKinds(panel.get());
/* the place itself, and the pictures once they are in */
const meadow = mountMeadow(el('meadow-wrap'));
function dress() {
  /* SPREAD sends up two swarms a round, the others one */
  meadow.expect(MODE === 'spread' ? 46 : 20);
  meadow.fit();
  if (!el('first').hidden) {
    const wide = innerWidth > innerHeight, px = NAMED_MODE ? 200 : Math.floor(wide ? Math.min(168, (innerWidth - 80) / 4, innerHeight * 0.42) : Math.min(172, (innerWidth - 44) / 2, (innerHeight - 270) / 2 - 30));
    ['start', 'start-groups', 'start-frame', 'start-spread'].forEach((id, i) => { const old = el(id).querySelector('canvas'); if (old) old.remove(); el(id).prepend(doorPicture(el(id).dataset.mode, i, px, lights)); });
    drawTitle(el('title'), Math.round(Math.min(wide ? innerHeight * 0.62 : 316, innerWidth * 0.77)), TITLE, lights.blue, lights.amber);
  }
}

const reduced = () => document.documentElement.classList.contains('lw-reduced-motion')
  || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
/* a wait on animation frames against a measured deadline, never a timer (S1) */
const waitMs = ms => new Promise(resolve => { const t0 = performance.now(); const tick = t => (t - t0 >= ms ? resolve(t) : requestAnimationFrame(tick)); requestAnimationFrame(tick); });

let r = rng(CONFIG.seed >>> 0);
const results = [], flashLog = [];
let session = -1, pairs = [], index = SESSION_LENGTH, round = -1, current = null, phase = 'idle', shownAt = 0, reveal = null, byKey = false;
/* rounds finished in this run; kept in memory only, so a reload in the middle of a run earns nothing */
let runRounds = 0;
/* the wordless nine (3 Dec): the count of this run, kept under its own key; a reload in the middle of a run earns nothing
   (this game's law), so the count starts again with the run */
const scopeOf = mode => [CONFIG.seed, RUN, CONFIG.flash, mode].join('|');
const tally = mountTally({ gameId: 'glimpse', store, copy: { of: COPY.of, arcade: COPY.arcade }, total: RUN, scope: scopeOf(MODE) });
let hand = null;
/* a slow right answer counts and does not climb (GL3): it is left out of what the tier reads */
const tierNow = () => adaptTier(results.filter(x => x.correct === x.climbs || !x.correct).map(x => x.correct), TIER_CONFIG);
const countOf = x => (x.mode === 'spread' ? Math.max(x.a.n, x.b.n) : x.count);
const parse = v => (/^\d+$/.test(v) ? Number(v) : v);

/* where a round's fireflies stand: one field, or SPREAD's two side by side, blue on the left and amber on the right (GL8) */
function fieldsOf(x, W) {
  if (x.mode !== 'spread') return [{ dots: x.dots, S: W, ox: 0, oy: 0, kind: 'blue' }];
  const half = Math.floor(W / 2) - 4, oy = Math.round((W - half) / 2);
  return [{ dots: x.a.dots, S: half, ox: 0, oy, kind: 'blue' }, { dots: x.b.dots, S: half, ox: W - half, oy, kind: 'amber' }];
}

function renderPads(x) {
  padsEl.textContent = '';
  for (const row of padRows(padsFor(x))) {
    const rowEl = document.createElement('div');
    rowEl.className = 'pad-row';
    for (const value of row) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lw-btn pad';
      b.dataset.value = String(value);
      b.setAttribute('aria-disabled', 'true');
      b.setAttribute('aria-pressed', 'false');
      if (typeof value === 'number') {
        b.setAttribute('aria-label', COPY.pad + ' ' + value);
        const num = document.createElement('span');
        num.className = 'pad-num';
        num.textContent = String(value);
        b.append(num, padPattern(value));
      } else {
        b.setAttribute('aria-label', COPY[value]);
        b.append(padSymbol(value));
      }
      b.addEventListener('click', () => choose(parse(b.dataset.value)));
      if (typeof value === 'number') {
        b.addEventListener('pointerdown', () => holdStone(value));
        for (const e of ['pointerup', 'pointercancel', 'pointerleave', 'blur', 'keyup']) b.addEventListener(e, () => holdStone(null));
        b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') holdStone(value); });
        b.addEventListener('contextmenu', e => e.preventDefault());
      }
      rowEl.append(b);
    }
    padsEl.append(rowEl);
  }
}
const setPads = on => padsEl.querySelectorAll('.pad').forEach(b => b.setAttribute('aria-disabled', on ? 'false' : 'true'));

function startRound() {
  round++;
  index++;
  if (index >= SESSION_LENGTH) {
    session++;
    index = 0;
    pairs = dealSession(r, { mode: MODE, tier: tierNow(), session });
  }
  current = pairs[index];
  reveal = null;
  truthEl.hidden = true;
  truthEl.textContent = '';
  nextBtn.hidden = true;
  padsEl.classList.remove('try');
  renderPads(current);
  meadow.settle();
  settleReveal = null;
  readyFlash();
  phase = 'waiting';
  /* a flash never starts under the first screen or the journal: a child would miss it */
  const forRound = round;
  const clear = () => new Promise(resolve => { const tick = () => (el('first').hidden && !journal.shown() ? resolve() : requestAnimationFrame(tick)); requestAnimationFrame(tick); });
  /* and never in the middle of a stutter, which would cost it its length: three even frames first, or 600 ms at most */
  const calm = () => new Promise(resolve => {
    let last = 0, even = 0; const t0 = performance.now();
    const tick = t => { even = last && t - last < 34 ? even + 1 : 0; last = t; if (even >= 3 || t - t0 > 600) resolve(); else requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  clear().then(() => waitMs(BEFORE_MS)).then(calm).then(() => runFlash(forRound));
}

/* everything a flash needs, made while the page waits: the gap empty, the lit grass for where the lights will stand and for where
   they will land, and the gust; the show frame and the hide frame then only turn sheets on and off */
function readyFlash() {
  const { ctx, W } = fitMeadow(canvas), at = canvas.getBoundingClientRect(), place = meadow.box();
  if (place.vw !== innerWidth || place.vh !== innerHeight || Math.abs(place.top - at.top) > 1) meadow.fit();
  drawNight(ctx, W);
  meadow.there(false); meadow.home(false); meadow.wind(false);
  const spots = key => fieldsOf(current, W).flatMap(f => (key ? landingOf(current, f.dots) : f.dots).map(d => ({ x: at.left + f.ox + d.x * f.S, y: at.top + f.oy + d.y * f.S, r: d.r * f.S, kind: f.kind })));
  meadow.litThere(spots(false));
  meadow.litHome(spots(true));
  meadow.readyGust(W);
  meadow.warm();
}

/* the stimulus, drawn on the flash's show frame: FRAME's frame first, then every field's fireflies */
function drawStimulus(ctx, W, x) {
  drawNight(ctx, W);
  if (x.mode === 'frame') drawFrame(ctx, W, x.dots, TENFRAME_STEP);
  for (const f of fieldsOf(x, W)) drawFireflies(ctx, f.S, f.dots, lights[f.kind], 1, f.ox, f.oy);
  meadow.there(true);
}
/* the hide frame: the lights and all they lit are gone together, and the gust stands in their place on that same frame */
function hideStimulus(ctx, W) { drawNight(ctx, W); meadow.there(false); }
function drawMask(ctx, W, p) { meadow.blow(ctx, W, p); meadow.wind(true); }

function runFlash(forRound) {
  if (forRound !== round) return;
  const { ctx, W } = fitMeadow(canvas);
  const durationMs = flashMs(countOf(current), CONFIG.flash === 'auto' ? undefined : CONFIG.flash);
  phase = 'flash';
  schedule.flash({
    durationMs,
    onShow: () => {
      drawStimulus(ctx, W, current);
      /* GL2: one sound for the one flash */
      sound('blink');
    },
    onPainted: t => { shownAt = t; },
    onHide: () => hideStimulus(ctx, W),
    onMasked: () => {
      const still = reduced(), t0 = performance.now();
      drawMask(ctx, W, still ? 1 : 0);
      phase = 'mask';
      if (still) return;
      const run = now => {
        if (phase !== 'mask' || forRound !== round) return;
        const p = Math.min(1, Math.max(0, (now - t0) / (MASK_MS - 30)));
        drawMask(ctx, W, p);
        if (p < 1) requestAnimationFrame(run);
      };
      requestAnimationFrame(run);
    }
  }).then(res => {
    flashLog.push({ round, durationMs, shownAt: res.shownAt, hiddenAt: res.hiddenAt, maskedAt: res.maskedAt, interval: res.interval, count: countOf(current), mode: current.mode });
    return waitMs(MASK_MS);
  }).then(() => {
    if (forRound !== round) return;
    drawNight(ctx, W);
    meadow.wind(false);
    phase = 'answer';
    setPads(true);
    /* round one teaches its one move to a hand that never played here: a tap on the pad that names what was there */
    if (tally.fresh && round === 0 && !hand) {
      const pad = Array.from(padsEl.querySelectorAll('.pad')).find(b => parse(b.dataset.value) === current.answer);
      /* GL3: nothing on the screen changes while a child decides, so this hand stands still */
      if (pad) hand = showHand({ at: pad, still: true });
    }
    if (byKey) { const first = padsEl.querySelector('.pad'); if (first) first.focus(); }
  });
}

function choose(value) {
  if (phase !== 'answer') return;
  const rt = performance.now() - shownAt, s = scoreAnswer(current, value, rt);
  const result = { round, session, index, mode: current.mode, answer: value, truth: current.answer, correct: s.correct, climbs: s.climbs, rt, byKey, revealAt: performance.now() };
  results.push(result);
  tally.solve();
  phase = 'reveal';
  /* the chosen stone keeps its ring and the stone that names what was there is lit, on every path alike */
  padsEl.querySelectorAll('.pad').forEach(b => { if (parse(b.dataset.value) === value) b.setAttribute('aria-pressed', 'true'); if (parse(b.dataset.value) === current.answer) b.dataset.truth = 'true'; });
  setPads(false);
  runReveal(result);
}

/* where a field's fireflies land: a dice face for six or fewer, a ten frame past that (SPREAD always a ten frame, FRAME
   where they already stand), from a fixed generator so the landing never draws from the round's own */
function landingOf(x, dots) {
  if (x.mode === 'frame') return dots;
  const n = dots.length;
  return arrange(rng(1), x.mode !== 'spread' && n <= 6 ? 'dice' : 'tenframe', n, 'size');
}
/* the numeral stands at the foot of the grass, in the middle, or beside a light that lies there: never on one */
function standTruth(text, spots, W) {
  const half = 13 * text.length + 28, free = s => Math.abs(s) + half < W / 2 + 14 && !spots.some(p => p.y > W - 78 && Math.abs(p.x - W / 2 - s) < half);
  const to = [0, -56, 56, -84, 84, -112, 112, -140, 140].find(free) || 0;
  truthEl.textContent = text;
  truthEl.style.transform = to ? 'translateX(' + to + 'px)' : '';
}
const truthText = x => (x.mode === 'spread' ? x.a.n + '   ' + x.b.n : String(x.answer));

/* the groups a child is to see: the threes of a six on a die, the row of five and the rest in a ten frame, else one */
function groupsOf(x, to) {
  const n = to.length, all = to.map((d, i) => i);
  if (n > 6 || x.mode === 'frame' || x.mode === 'spread') return [all.slice(0, 5), all.slice(5)].filter(g => g.length);
  if (n < 6) return n ? [all] : [];
  const mid = to.reduce((t, d) => t + d.x, 0) / n;
  return [all.filter(i => to[i].x < mid), all.filter(i => to[i].x >= mid)];
}
const LOOP_INK = { blue: '#bfe0ff', amber: '#ffe3a0' };
/* a settled picture of the round after its reveal, drawn again when a held stone is let go or the screen turns */
let settleReveal = null, held = null;

function runReveal(result) {
  const { ctx, W } = fitMeadow(canvas);
  const x = current, fields = fieldsOf(x, W).map(f => { const to = landingOf(x, f.dots); return Object.assign({}, f, { to, groups: groupsOf(x, to) }); });
  const most = Math.max(...fields.map(f => f.dots.length)), quick = reduced();
  const fade = quick ? 0 : FADE, land = quick ? 0 : LAND, total = fade + land * most, turns = Math.max(...fields.map(f => f.groups.length));
  /* after a miss each group is lit alone and then all of them at once, before the round can go on */
  const again = quick || result.correct || turns < 2 ? 0 : TURN * turns + TURN;
  const labels = x.mode === 'flash' || x.mode === 'groups';
  const spots = fields.flatMap(f => f.to.map(d => ({ x: f.ox + d.x * f.S, y: f.oy + d.y * f.S })));
  const state = { done: false };
  reveal = state;
  const paint = (dt, rest = 1) => {
    drawNight(ctx, W);
    if (x.mode === 'frame') drawFrame(ctx, W, x.dots, TENFRAME_STEP, x.ask === 'complement' && dt >= fade);
    const turn = again && dt >= total + LOOP && dt < total + LOOP + TURN * turns ? Math.floor((dt - total - LOOP) / TURN) : -1;
    for (const f of fields) {
      const light = lights[f.kind];
      if (dt < fade) { drawFireflies(ctx, f.S, f.dots, light, dt / fade, f.ox, f.oy); continue; }
      const at = land ? i => Math.min(1, Math.max(0, (dt - fade - i * land) / land)) : () => 1;
      const moved = f.dots.map((d, i) => {
        const p = at(i), e = p * p * (3 - 2 * p), g = f.groups.findIndex(q => q.includes(i));
        return { x: d.x + (f.to[i].x - d.x) * e, y: d.y + (f.to[i].y - d.y) * e, r: d.r + (f.to[i].r - d.r) * e, a: (turn < 0 || turn === g ? 1 : 0.22) * rest };
      });
      f.groups.forEach((g, k) => {
        const from = fade + land * (g[g.length - 1] + 1), p = quick ? 1 : Math.min(1, Math.max(0, (dt - from) / LOOP));
        if (turn < 0 || turn === k) drawLoop(ctx, f.S, g.map(i => f.to[i]), p, f.ox, f.oy, LOOP_INK[f.kind], labels && f.groups.length > 1 ? g.length : undefined);
      });
      drawFireflies(ctx, f.S, moved, light, 1, f.ox, f.oy);
    }
    const k = land ? Math.min(1, Math.max(0, (dt - fade) / (land * most))) : 1;
    meadow.there(dt < fade ? dt / fade : 1 - k);
    meadow.home(dt < fade ? 0 : k * (0.45 + 0.55 * rest));
  };
  const frame = now => {
    if (reveal !== state) return;
    const dt = Math.max(0, now - result.revealAt);
    paint(dt);
    if (dt >= total && truthEl.hidden) { standTruth(truthText(x), spots, W); truthEl.hidden = false; }
    if (dt >= total + again + HOLD) {
      state.done = true;
      nextBtn.hidden = false;
      padsEl.classList.add('try');
      if (result.byKey) nextBtn.focus();
      settleReveal = () => { if (!held) { standTruth(truthText(x), spots, W); paint(1e9, result.correct ? 0.6 : 1); } };
      if (result.correct) rise(state, fields, W, p => { if (!held) paint(1e9, 1 - 0.4 * p); });
      return;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/* a right answer: each light sends itself up from its place in the pattern and stays over the hills as a star for this run, set
   in fives; its ember stays below so the pattern can still be read. Going on sets every star in its place at once */
function rise(state, fields, W, dim) {
  const at = canvas.getBoundingClientRect(), from = fields.flatMap(f => f.to.map(d => ({ x: at.left + f.ox + d.x * f.S, y: at.top + f.oy + d.y * f.S, r: d.r * f.S })));
  meadow.keep(fields.flatMap(f => f.to.map(() => f.kind)));
  if (reduced()) { meadow.drawSky(); dim(1); return; }
  const t0 = performance.now();
  const step = now => {
    if (reveal !== state) return;
    const p = Math.min(1, Math.max(0, (now - t0) / RISE));
    meadow.drawSky(p < 1 ? { from, p } : undefined);
    dim(p);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* after the reveal a stone may be held to see its own number stand in the grass; let go, and the round's lights are back */
function holdStone(value) {
  if (phase !== 'reveal' || !reveal || !reveal.done || value === held) return;
  held = value;
  padsEl.querySelectorAll('.pad').forEach(b => { if (value !== null && parse(b.dataset.value) === value) b.dataset.held = 'true'; else delete b.dataset.held; });
  if (value === null) { if (settleReveal) settleReveal(); return; }
  const { ctx, W } = fitMeadow(canvas), frameUp = current.mode === 'frame', kind = value <= 6 && !frameUp ? 'dice' : 'tenframe';
  const dots = value ? arrange(rng(1), kind, value, 'size') : [], tray = arrange(rng(1), 'tenframe', 10, 'size');
  meadow.there(0); meadow.home(0.5);
  drawNight(ctx, W);
  if (frameUp) drawFrame(ctx, W, tray, TENFRAME_STEP);
  for (const g of groupsOf(current, dots)) drawLoop(ctx, W, g.map(i => dots[i]), 1, 0, 0, LOOP_INK.amber);
  drawFireflies(ctx, W, dots, lights.amber);
  standTruth(String(value), dots.map(d => ({ x: d.x * W, y: d.y * W })), W);
}

function next() {
  if (!reveal || !reveal.done) return;
  held = null;
  runRounds++;
  const ended = runRounds >= RUN;
  if (ended) runRounds = 0;
  /* ⛔ CREASE's plant sp5: a keyboard could reach the round under the journal; the round is inert while the journal covers it */
  if (ended) {
    meadow.settle();
    journal.earn(byKey);
    el('play').inert = true;
    tally.finish(el('shelf'), { why: store.load('glimpse', SCHEMA).collect.length < JOURNAL_SIZE ? COPY.whyPage : COPY.whyMore, before: el('shelf-go') });
  }
  startRound();
}

/* a door: its mode, dealt fresh from the seed when it is not the mode the page opened on */
function begin(mode) {
  if (mode !== MODE) {
    MODE = mode;
    document.body.dataset.mode = mode;
    r = rng(CONFIG.seed >>> 0);
    session = -1; index = SESSION_LENGTH; round = -1; runRounds = 0;
    results.length = 0; flashLog.length = 0;
    meadow.clearSky();
    tally.reset(RUN, scopeOf(mode));
  }
  el('first').hidden = true;
  dress();
  startRound();
}

/* the journal, over the round that follows a run's end; go returns to the round, whose flash waits for it */
const journal = mountJournal({ host: document.body, copy: { again: COPY.again, names: COPY.names }, store, gameId: 'glimpse', schema: SCHEMA,
  onGo: () => { meadow.clearSky(); tally.clear(el('shelf')); tally.reset(RUN); el('play').inert = false; } });

window.addEventListener('keydown', () => { byKey = true; }, true);
window.addEventListener('pointerdown', () => { byKey = false; }, true);
nextBtn.addEventListener('click', next);
/* the pictures are in: the place, the title and the doors; and again when the screen turns or changes size */
artReady.then(() => { dress(); document.body.dataset.dressed = 'true'; });
addEventListener('resize', () => {
  dress();
  if (!current || phase === 'idle') return;
  if (phase === 'reveal') { fitMeadow(canvas); if (settleReveal) settleReveal(); } else if (phase === 'waiting') readyFlash();
});
el('start').addEventListener('click', () => begin(el('start').dataset.mode));
for (const m of ['groups', 'frame', 'spread']) el('start-' + m).addEventListener('click', () => begin(m));

mountListen({ search: location.search, sounds: [['blink', () => audio.play('blink')]], muted: () => panel.get().muted });

window.GLIMPSE = {
  ready: true,
  results,
  round: () => round,
  phase: () => phase,
  current: () => (current ? JSON.parse(JSON.stringify(current)) : null),
  flashLog: () => flashLog.slice(),
  revealDone: () => !!(reveal && reveal.done),
  tier: tierNow,
  runLength: () => RUN,
  shelf: { shown: () => journal.shown(), cells: () => journal.cells(), held: () => journal.held() },
  config: () => ({ mode: MODE, flash: CONFIG.flash, count: String(CONFIG.count) }),
  audio: {
    sounded: () => audio.log.slice(),
    clear: () => { audio.log.length = 0; },
    /* the loudest a child can make: a flash every 700 ms, the shortest a round allows, for as long as asked */
    renderLoud: (seconds, master) => {
      const pattern = [];
      for (let t = 0; t < seconds; t += 0.7) pattern.push([t, 'blink']);
      return audio.renderLoud(pattern, seconds, master);
    }
  },
  /* the handoff's "60 fps with 24 glowing dots on screen": n fireflies from the round's glow drawn moving on every frame for ms,
     resolving each frame's time (no v1 mode shows 24 at once; this is the drawing path every mode uses, at that load) */
  paceTest: (n, ms) => new Promise(resolve => {
    const { ctx, W } = fitMeadow(canvas), times = [], t0 = performance.now();
    const frame = t => {
      times.push(t);
      const k = (t - t0) / 1000;
      const dots = Array.from({ length: n }, (_, i) => ({ x: 0.1 + 0.8 * ((i * 0.37 + k * 0.2) % 1), y: 0.1 + 0.8 * ((i * 0.61 + k * 0.13) % 1), r: 0.03 }));
      drawNight(ctx, W);
      drawFireflies(ctx, W, dots, lights.blue);
      if (t - t0 < ms) requestAnimationFrame(frame); else resolve(times);
    };
    requestAnimationFrame(frame);
  }),
  /* the page's own flash path for the timing gate: the round's stimulus drawn on the show frame, the mask on the hide frame,
     timed by CORE's schedule, resolving its measured times */
  flashOnce: durationMs => {
    const { ctx, W } = fitMeadow(canvas);
    return schedule.flash({ durationMs, onShow: () => { if (current) drawStimulus(ctx, W, current); }, onHide: () => hideStimulus(ctx, W), onMasked: () => drawMask(ctx, W, 1) });
  }
};

/* the offline shell: one worker for the game, its address carrying the stamp */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js?v=20261229a').catch(() => {});
