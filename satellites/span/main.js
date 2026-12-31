/* SPAN, the page (plans/span/HANDOFF-SPAN.md P1 and P2): the canyon, the modes, the pier reveal and the viaduct.
 *
 * The rules are engine.js's; this file only draws them and takes a child's hands. Mode 2 THE BLANK: a tap on
 * the supply sends a stone to the blank's pier by itself, a tap on that pier or in the air over it puts one
 * there, a drag still carries one and a long press still sends five; a tap on the pile takes one off; by keyboard, arrow up and down add and take away and Enter lays the span. Mode 1 TRUE OR NOT:
 * two choices, the same or not the same, and the span is laid on either. Mode 3 RELATIONAL: a stone 1, a slab
 * 10 and a block 100, each with its numeral; the one tapped last is the one in the hand. There is no number pad
 * and no digit key (S5). Each pier carries the numbers of its own side of the sum, never what they come to.
 *
 * The reveal contract's order: while a child builds, both piers stand at one neutral height and the stones put
 * on sit in a labelled stack on the blank's pier, so nothing drawn tells the sides apart; the span goes down
 * when the child lays it (the seat: it drops the last inch and dust lifts), and only then do the piers move to
 * their true heights, the shortfall shaded between them, the caption a fact. The same animation on every path;
 * the seat is one sound per event (A1).
 *
 * A run is `count` items. The last item's next ends the run: one arch goes on the viaduct (thirty at most), and
 * start plays the next mode on the next seed, unless a teacher's link named the mode.
 */
import { settings, store, tokens, audio, SETTINGS_DEFAULTS, parseConfig, rng, collectOnce } from '../math/core/core.js?v=20261231a';
import { generateSet, evaluate, valueOf } from './engine.js?v=20261231a';
import { COPY, PALETTE } from './content.js?v=20261231a';
import { SPAN_SCHEMA } from './config.js?v=20261231a';
import { mountTally, showHand } from './tally.js?v=20261231a';
import { createScene, stonesOf } from './scene.js?v=20261231a';
import { SOUNDS } from './sounds.js?v=20261231a';

const SCHEMA = { v: 1, fresh: () => ({ v: 1, collect: [], adapt: {}, settings: Object.assign({}, SETTINGS_DEFAULTS) }) };
const MODES = SPAN_SCHEMA.mode.values;
/* the one schema the teacher's link builder registers too (config.js; test/config.mjs holds them equal) */
const CONFIG = parseConfig(location.search, SPAN_SCHEMA);
/* a link that names a mode is a teacher's choice and holds run after run */
const FIXED = MODES.some(m => new RegExp('(^|[?&])mode=' + m + '(&|$)').test(location.search));
/* a run is whole blocks of five (S1), which is all the schema offers */
const SIZE = Number(CONFIG.count);
const ARCHES = 30;
let MODE = CONFIG.mode, JUDGED = MODE === 'judge', SET = [], run = 0;

tokens.inject({ paper: PALETTE.paper, ink: PALETTE.ink, accent: PALETTE.span });
const panel = settings.mount({ gameId: 'span', schema: SCHEMA, onChange: s => audio.setMuted(s.muted) });
audio.setMuted(panel.get().muted);
/* every sound the canyon makes, one per event (A1: never one per stone counted) */
audio.define(SOUNDS);
const el = id => document.getElementById(id);
const equationEl = el('equation'), canyon = el('canyon'), pierL = el('pier-left'), pierR = el('pier-right');
const spanEl = el('span'), shortfall = el('shortfall'), caption = el('caption'), stack = el('stack');
const sources = Array.from(document.querySelectorAll('#supply .stone-source')), layBtn = el('lay'), nextBtn = el('next');
const sameBtn = el('same'), apartBtn = el('apart'), viaduct = el('viaduct'), archesEl = el('arches'), againBtn = el('again');
sources.forEach(src => {
  const value = Number(src.dataset.value);
  src.setAttribute('aria-label', value === 100 ? COPY.block : value === 10 ? COPY.slab : COPY.stone);
});
layBtn.setAttribute('aria-label', COPY.lay);
nextBtn.setAttribute('aria-label', COPY.next);
sameBtn.setAttribute('aria-label', COPY.same);
apartBtn.setAttribute('aria-label', COPY.apart);
againBtn.setAttribute('aria-label', COPY.again);
el('start').setAttribute('aria-label', COPY.start);
canyon.setAttribute('aria-label', COPY.canyon);

/* BASE: a pier's footing; TOP_ROOM: the least sky left over the taller pier; SEAT and LIFT: the last inch, in ms and
   px; DUST: how long a puff lives; TILT: the most a span dips, in degrees, when its far end cannot reach the lower pier */
const BASE = 24, TOP_ROOM = 84, REVEAL = 600, HOLD = 400, SEAT = 200, LIFT = 14, DUST = 550, TILT = 4, SPAN_H = 10;
/* how high over the canyon's top edge the lifted deck hangs, and the sky a donkey needs under the caption */
const HOIST = () => window.innerWidth > window.innerHeight ? 44 : 62, DONKEY = 66;
/* the settings panel's switch and the device's own wish both count */
const reduced = () => document.documentElement.classList.contains('lw-reduced-motion')
  || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const results = [];
let index = 0, count = 0, laid = false, reveal = null, selected = 'left';
/* the pile can be mended: once a crooked deck has been laid on this item, a change to the pile lifts it again. `first` is
   the only laying the run records; every later one goes in `mends`. `crooked` counts decks in a row that did not lie flat */
let first = null, crooked = 0;
const mends = [];
/* what the canyon looks like at this moment, for scene.js to draw */
const pose = { mode: 'play', rect: null, px: 0.17, pw: 0.22, base: BASE, room: TOP_ROOM, hoist: HOIST(), neutral: 100, hL: 100, hR: 100, spanTop: 0,
  tilt: 0, angle: 0, laid: false, layAt: 0, settledAt: 0, flat: false, liftAt: 0, liftFrom: 0, glowAt: 0, walkIn: true,
  stones: { left: [], right: [] }, pile: { side: 'left', count: 0, unit: 1, at: 0, fresh: 0 }, road: null };
const scene = createScene({ sky: el('sky'), canvas: el('scene'), pose, still: () => reduced() });
pose.onDonkey = what => { if (!demo) audio.play(what === 'cross' ? 'clops' : 'hoof'); };
let demo = true;
/* the wordless nine (3 Dec): the count of this run, kept under its own key; a run is known by its link and its number */
const scopeOf = n => [CONFIG.seed, SIZE, FIXED ? MODE : '', n].join('|');
const tally = mountTally({ gameId: 'span', store, copy: { of: COPY.of, arcade: COPY.arcade }, total: SIZE, scope: scopeOf(0) });
let hand = null;

const eq = () => SET[index];
const blankSide = () => eq().left.some(t => t.blank) ? 'left' : 'right';
const blankPier = () => blankSide() === 'left' ? pierL : pierR;
const sides = fill => ({ left: valueOf(eq().left, fill), right: valueOf(eq().right, fill) });
const termText = (terms, fill) => terms.map(t => t.op ? (t.op === '-' ? '−' : '+') : String(t.blank ? fill : t.n)).join(' ');
/* a side that is one number is named once: "One side is 9", "the other side is 9"; a value never starts a line alone,
   so the space before it does not break */
const tie = words => words.replace(/ $/, ' ');
const sideText = (terms, fill, value, first) => terms.length === 1
  ? tie(first ? COPY.oneSide : COPY.otherSide) + value
  : termText(terms, fill) + tie(COPY.is) + value;
/* the sky kept over the piers: enough for two lines of caption and the donkey under them */
const roomOver = () => Math.max(TOP_ROOM, Math.min(canyon.clientHeight * (window.innerWidth > window.innerHeight ? 0.30 : 0.235), 150));
/* two thirds of the way up, so the child's own pile has the air over it */
const neutral = () => BASE + (canyon.clientHeight - BASE - roomOver()) * 0.62;
const takesAway = terms => terms.some(t => t.op === '-');
/* one pier as the stones it is made of, from the bottom up: each number of the sum on its own, the child's stones marked.
   A side that takes away is shown as what is left */
const pileOf = (terms, fill) => {
  if (takesAway(terms)) return stonesOf(valueOf(terms, fill)).map(size => ({ size, pale: false }));
  /* the first number of the sum stands on top, as the numbers on the pier are read */
  return terms.filter(t => !t.op).reverse().flatMap(t => stonesOf(t.blank ? fill || 0 : t.n).map((size, i) => ({ size, pale: !!t.blank, first: i === 0 })));
};
/* ---- the numbers under the bridge ---- */
const WIDE = () => window.innerWidth > window.innerHeight;
/* the slab they stand on while a child builds: one height for both piers and for every sum of a shape */
const slabHeight = n => { const pw = pierL.clientWidth, room = n - BASE - pw * 0.27 - 12; return Math.max(0, Math.min(room, WIDE() ? 62 : pw * 1.42)); };
/* what a side is made of, in the order of the sum: its signs and numbers, and the child's own number in the blank's place.
   What a side comes to is never written here (S5). Laid, each number moves onto the stones that are that number */
function renderUnder() {
  const widest = Math.max(...['left', 'right'].map(side => eq()[side].filter(t => !t.op).length));
  [['left', pierL], ['right', pierR]].forEach(([side, pier]) => {
    let under = pier.firstElementChild;
    if (!under) { under = document.createElement('div'); under.className = 'under'; under.setAttribute('aria-hidden', 'true'); pier.append(under); }
    const terms = eq()[side], grown = laid && !takesAway(terms), wide = pier.clientWidth;
    under.textContent = '';
    under.dataset.laid = laid ? (grown ? 'stones' : 'whole') : '';
    under.style.top = laid ? '0' : wide * 0.27 + 'px';
    under.style.height = laid ? '' : pose.slab + 'px';
    under.style.bottom = laid ? BASE + 'px' : '';
    const values = terms.filter(t => !t.op).map(t => t.blank ? count : t.n), digits = String(Math.max(...values, 1)).length;
    /* a number is as big as its place allows and never under 13 px: the slab while building, its own stones when laid */
    const tall = laid ? Math.max(0, pose.unit * valueOf(terms, count)) : 0;
    const row = WIDE() ? (wide - 44) / (widest * (MODE === 'relational' ? 3 : 2) * 0.66 + 1.1) : Math.min((pose.slab - 14) / 3, (wide - 28) / ((MODE === 'relational' ? 3 : 2) * 0.66));
    terms.forEach(t => {
      if (t.op && grown) return;
      const span = document.createElement('span'), n = t.blank ? count : t.n;
      span.dataset.under = t.op ? 'sign' : t.blank ? 'blank' : 'number';
      span.textContent = t.op ? (t.op === '-' ? '−' : '+') : t.blank && !count ? '' : String(n);
      let size = Math.min(34, row);
      if (grown) { span.style.flexGrow = String(Math.max(n, 0.001)); size = Math.min(40, pose.unit * n * 0.8, (wide - 14) / (digits * 0.66)); }
      else if (laid) size = Math.min(size, tall * 0.8 / (WIDE() ? 1 : 3));
      span.style.fontSize = Math.max(13, Math.floor(size)) + 'px';
      if (laid && !n && !t.op) span.style.visibility = 'hidden';
      under.append(span);
    });
  });
}
/* where the canyon stands on the page; measured when it can have changed, never in a frame */
function measure() {
  const r = canyon.getBoundingClientRect(), css = getComputedStyle(canyon);
  pose.rect = { left: r.left, top: r.top, width: r.width, height: r.height };
  pose.px = parseFloat(css.getPropertyValue('--px')) / 100; pose.pw = parseFloat(css.getPropertyValue('--pw')) / 100;
  pose.hoist = HOIST();
  if (!laid) pose.room = roomOver();
}
/* each side is one group that never breaks across lines, so the equation can only wrap at the sign */
function renderEquation() {
  equationEl.textContent = '';
  const add = (parent, t, side) => {
    const span = document.createElement('span');
    span.className = 'term';
    if (t.op) { span.dataset.op = t.op; span.textContent = t.op === '-' ? '−' : t.op; }
    else if (t.blank) { span.dataset.blank = ''; span.dataset.side = side; span.dataset.count = String(count); span.textContent = count ? String(count) : ''; }
    else { span.dataset.n = String(t.n); span.dataset.side = side; span.textContent = String(t.n); }
    parent.append(span);
  };
  const group = side => { const g = document.createElement('span'); g.className = 'side'; g.dataset.group = side; return g; };
  const left = group('left'), right = group('right');
  eq().left.forEach(t => add(left, t, 'left'));
  eq().right.forEach(t => add(right, t, 'right'));
  equationEl.append(left);
  add(equationEl, { op: '=' });
  equationEl.append(right);
}

/* while building: one neutral height for both piers, whatever the stones; the child's stones as a numbered pile on the
   blank's pier; the deck lifted until it is laid. A side below zero cannot be laid. */
function drawBuild() {
  measure();
  const v = sides(count), n = neutral(), side = blankSide(), H = canyon.clientHeight;
  pierL.style.height = n + 'px';
  pierR.style.height = n + 'px';
  /* a one is as tall as the air over the pier allows */
  const unit = Math.min(24, (H - n - HOIST() - 62) / Math.max(count, 1));
  stack.hidden = count === 0;
  if (!stack.firstChild) stack.append(document.createElement('b'));
  stack.firstChild.textContent = String(count);
  stack.style.left = side === 'left' ? 'var(--px)' : '';
  stack.style.right = side === 'right' ? 'var(--px)' : '';
  stack.style.bottom = n + 'px';
  stack.style.height = Math.max(12, count * unit) + 'px';
  Object.assign(pose, { neutral: n, hL: n, hR: n, laid: false, short: null, slab: slabHeight(n) });
  Object.assign(pose.pile, { side, count, unit, air: Math.min(pose.pile.air || 0, count), named: MODE === 'relational' });
  renderUnder();
  pierL.classList.toggle('selected', selected === 'left' && !laid && !JUDGED);
  pierR.classList.toggle('selected', selected === 'right' && !laid && !JUDGED);
  layBtn.setAttribute('aria-disabled', v.left >= 0 && v.right >= 0 && !laid ? 'false' : 'true');
}
/* dust at canyon point (x, y): a few puffs rise and fade after delay ms, and are gone after DUST more */
function dust(x, y, delay) {
  if (reduced()) return;
  [-16, -7, 7, 16].forEach(dx => {
    const d = document.createElement('div');
    d.className = 'dust';
    d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.opacity = '0';
    canyon.append(d);
    d.animate([{ opacity: 0, transform: 'translate(0, 0)' }, { opacity: 0.9, transform: 'translate(0, 0)', offset: delay / (delay + DUST) },
      { opacity: 0, transform: 'translate(' + dx + 'px, -16px)' }], { duration: delay + DUST, easing: 'linear' });
    setTimeout(() => d.remove(), delay + DUST);
  });
}

/* a stone drops the last inch onto the stack, and dust lifts where it lands */
function seatStone() {
  if (reduced() || stack.hidden) return;
  stack.animate([{ transform: 'translateY(-' + LIFT + 'px)' }, { transform: 'translateY(0)' }], { duration: SEAT, easing: 'cubic-bezier(0.55, 0, 1, 0.45)' });
  const y = stack.offsetTop + stack.offsetHeight;
  dust(stack.offsetLeft, y, SEAT);
  dust(stack.offsetLeft + stack.offsetWidth, y, SEAT);
}

/* a crooked deck is never the end: a hand on the pile lifts it, the piers go back to one height, the stones stay where they
   are, and the same item can be laid again. A deck that lies flat stays laid */
const canMend = () => laid && !JUDGED && !!reveal && !reveal.flat;
function liftDeck() {
  laid = false; reveal = null;
  pose.liftFrom = pose.spanTop + SPAN_H; pose.liftAt = performance.now();
  selected = blankSide();
  shortfall.style.opacity = '0'; shortfall.style.height = '0px';
  caption.style.opacity = '0'; caption.textContent = '';
  spanEl.hidden = true; spanEl.dataset.tilt = '0'; spanEl.style.transform = ''; spanEl.style.transformOrigin = '';
}
function setCount(n) {
  if (JUDGED || (laid && !canMend())) return;
  if (laid) liftDeck();
  count = Math.max(0, Math.min(999, n));
  renderEquation();
  drawBuild();
}
function addStones(n) {
  if (JUDGED || (laid && !canMend())) return;
  const had = count;
  setCount(count + n);
  seat(count - had);
}
/* the stones that have just come down on the pile: they drop the last inch, with one knock */
function seat(n) {
  Object.assign(pose.pile, { at: performance.now(), fresh: n });
  audio.play('seat');
  seatStone();
}
/* a stone sent by a tap flies to the pile by itself. It counts from the tap, so the next tap never waits for it: only the
   picture of it is in the air */
const FLY = 230;
function send(n, ghost) {
  const had = count, was = ghost.getBoundingClientRect();
  if (JUDGED || (laid && !canMend())) { ghost.remove(); return; }
  setCount(count + n);
  const got = count - had;
  if (reduced() || !got) { ghost.remove(); if (got) seat(got); return; }
  pose.pile.air = (pose.pile.air || 0) + got;
  const pier = blankPier().getBoundingClientRect(), down = count - pose.pile.air, mine = index;
  const dx = pier.left + pier.width / 2 - was.left - was.width / 2, dy = pier.top - down * pose.pile.unit - 14 - was.top - was.height / 2, up = Math.min(60, 24 + Math.abs(dx) * 0.12);
  const at = (u, lift, turn) => 'translate(-50%, -62%) translate(' + dx * u + 'px, ' + (dy * u - lift) + 'px) rotate(' + turn + 'deg)';
  const land = () => {
    ghost.remove();
    if (!pose.pile.air || mine !== index) return;
    pose.pile.air = Math.max(0, pose.pile.air - got);
    if (!laid) seat(got);
  };
  ghost.animate([{ transform: at(0, 0, -3) }, { transform: at(0.5, up, 4) }, { transform: at(1, 0, 0) }], { duration: FLY, easing: 'cubic-bezier(0.3, 0.1, 0.6, 1)' });
  setTimeout(land, FLY);
}

/* lay the span: THE BLANK with the stones on the pier, TRUE OR NOT with the child's choice ('same' or 'apart') */
function lay(choice) {
  if (laid) return;
  if (JUDGED && choice !== 'same' && choice !== 'apart') return;
  const fill = JUDGED ? null : count;
  const v = sides(fill);
  if (v.left < 0 || v.right < 0) return;
  laid = true;
  layBtn.setAttribute('aria-disabled', 'true');
  if (JUDGED) {
    (choice === 'same' ? sameBtn : apartBtn).setAttribute('aria-pressed', 'true');
    sameBtn.setAttribute('aria-disabled', 'true');
    apartBtn.setAttribute('aria-disabled', 'true');
  }
  pierL.classList.remove('selected');
  pierR.classList.remove('selected');
  caption.textContent = v.left === v.right
    ? termText(eq().left, fill) + COPY.sameAs + termText(eq().right, fill)
    : sideText(eq().left, fill, v.left, true) + COPY.and + sideText(eq().right, fill, v.right, false);
  /* the taller pier leaves room for the caption over it, however many lines the caption takes */
  let H, room, unit, from, toL, toR;
  const fit = () => {
    H = canyon.clientHeight; room = Math.max(roomOver(), caption.offsetTop + caption.offsetHeight + DONKEY);
    unit = (H - BASE - room) / Math.max(v.left, v.right, 1);
    canyon.dataset.base = String(BASE);
    canyon.dataset.unit = String(unit);
    from = neutral(); toL = BASE + v.left * unit; toR = BASE + v.right * unit;
    pose.unit = unit; renderUnder();
  };
  fit();
  const tilt = Math.sign(v.left - v.right);
  spanEl.dataset.tilt = String(tilt);
  /* the span turns about its end on the taller pier, so that end stays put and the other dips toward the lower one */
  spanEl.style.transformOrigin = tilt > 0 ? 'left center' : tilt < 0 ? 'right center' : 'center';
  const lower = v.left < v.right ? 'left' : 'right';
  shortfall.style.left = lower === 'left' ? 'var(--px)' : '';
  shortfall.style.right = lower === 'right' ? 'var(--px)' : '';
  stack.hidden = true;
  spanEl.hidden = false;
  const result = { item: index, fill, same: evaluate(eq(), fill), revealAt: performance.now() };
  if (JUDGED) result.choice = choice;
  /* the first laying of an item is the one the run records; a mended one is kept beside it */
  if (first === null) { first = result; results.push(result); tally.solve(); note(result.same, false); }
  else { mends.push(result); if (result.same) note(true, true); }
  crooked = result.same ? 0 : crooked + 1;
  audio.play('seat');
  const lift = reduced() ? 0 : LIFT;
  const state = { done: false, flat: result.same, settled: false };
  pose.pile.air = 0;
  Object.assign(pose, { laid: true, layAt: result.revealAt, settledAt: 0, flat: result.same, room, tilt, liftAt: 0, glowAt: 0,
    stones: { left: pileOf(eq().left, fill), right: pileOf(eq().right, fill) } });
  reveal = state;
  /* the page turned round: the same two sides measured for the new shape, at whatever moment the laying had reached */
  state.again = () => { fit(); pose.room = room; draw(state.done ? result.revealAt + REVEAL + HOLD : performance.now()); };
  const draw = now => {
    const dt = now - result.revealAt, p = Math.min(1, Math.max(0, dt / REVEAL)), s = Math.min(1, Math.max(0, dt / SEAT));
    const hL = from + (toL - from) * p, hR = from + (toR - from) * p, tall = Math.max(hL, hR), low = Math.min(hL, hR);
    pierL.style.height = hL + 'px';
    pierR.style.height = hR + 'px';
    shortfall.style.bottom = low + 'px';
    shortfall.style.height = (tall - low) + 'px';
    shortfall.style.opacity = String(p);
    pose.short = { side: lower, px: tall - low, low, unit, show: p };
    caption.style.opacity = String(p);
    const w = spanEl.offsetWidth || 1, angle = Math.min(TILT, Math.asin(Math.min(1, (tall - low) / w)) * 180 / Math.PI);
    Object.assign(pose, { hL, hR, spanTop: H - tall - SPAN_H, angle });
    spanEl.style.top = (H - tall - SPAN_H) + 'px';
    spanEl.style.transform = 'translateY(' + (-lift * (1 - s * s)) + 'px) rotate(' + (tilt * angle) + 'deg)';
    return dt;
  };
  draw(result.revealAt);
  const span = spanEl.offsetWidth, foot = H - from;
  dust(spanEl.offsetLeft, foot, SEAT);
  dust(spanEl.offsetLeft + span, foot, SEAT);
  const step = now => {
    if (reveal !== state) return;
    /* the deck has come to rest: a clean knock when it lies flat, a creak and gravel when it does not */
    if (!state.settled && now - result.revealAt >= REVEAL) {
      state.settled = true; pose.settledAt = now;
      audio.play(result.same ? 'knock' : 'creak');
      /* two crooked decks in a row: the ropes hum and the stones that make the difference glow, and nothing is said */
      if (!JUDGED && crooked >= 2) { pose.glowAt = now + 250; audio.play('hum'); }
    }
    if (draw(now) >= REVEAL + HOLD) { draw(result.revealAt + REVEAL + HOLD); state.done = true; nextBtn.hidden = false; return; }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* the canyon back to an empty item: no span, no shortfall, no caption, no choice made */
function clearItem() {
  count = 0; laid = false; reveal = null; first = null; crooked = 0; pose.pile.air = 0; hold(1);
  Object.assign(pose, { settledAt: 0, glowAt: 0, liftAt: pose.laid ? performance.now() : 0, liftFrom: pose.spanTop + SPAN_H, walkIn: pose.walkIn || scene.act() === 'cross' || scene.act() === 'look' });
  Object.assign(pose.pile, { at: 0, fresh: 0 });
  selected = blankSide();
  shortfall.style.opacity = '0'; shortfall.style.height = '0px';
  caption.style.opacity = '0'; caption.textContent = '';
  spanEl.hidden = true; spanEl.dataset.tilt = '0'; spanEl.style.transform = ''; spanEl.style.transformOrigin = '';
  [sameBtn, apartBtn].forEach(b => { b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-disabled', 'false'); });
  nextBtn.hidden = true;
  renderEquation();
  drawBuild();
}

function next(byKey) {
  if (first === null) return;
  if (index >= SET.length - 1) { finishRun(byKey); return; }
  index++;
  clearItem();
}

/* ---- runs and the viaduct ---- */
/* what this run's hands did, for the one line at the end of the road */
let did = { laid: 0, mended: 0, flat: 0 };
function note(same, again) { if (again) { did.mended++; did.flat++; } else { did.laid++; if (same) did.flat++; } }
const didLine = () => JUDGED ? COPY.didJudge + did.laid + COPY.didJudgeEnd
  : did.mended === 1 ? COPY.didMendOne : did.mended > 1 ? COPY.didMend + did.mended + COPY.didMendEnd
    : did.flat === did.laid ? COPY.didFlat + did.laid + COPY.didFlatEnd : COPY.didLay + did.laid + COPY.didLayEnd;
/* run n plays the mode n after the link's (or the link's own, when a teacher named it) on the seed n after the link's;
   S6 asks for three digit numbers from stage 2, which is where RELATIONAL always plays */
function startRun(n) {
  run = n;
  MODE = FIXED ? CONFIG.mode : MODES[(MODES.indexOf(CONFIG.mode) + n) % MODES.length];
  JUDGED = MODE === 'judge';
  SET = generateSet(rng(CONFIG.seed + n), { mode: MODE, size: SIZE, stage: MODE === 'relational' ? 2 : 1, first: MODE !== 'relational' });
  document.body.dataset.mode = MODE;
  /* in RELATIONAL each source carries its numeral, the quantity on the object */
  sources.forEach(src => { src.querySelector('b').textContent = MODE === 'relational' ? src.dataset.value : ''; });
  did = { laid: 0, mended: 0, flat: 0 };
  index = 0;
  tally.reset(SET.length, scopeOf(n));
  clearItem();
}

/* the road so far, seen from its camp: every span of every run played through, the newest nearest, on one straight line to
   the horizon, so each is as much smaller as it is further off. One .arch box is one run; scene.js stands the stone on it */
let roadTotal = 0;
const NEARNESS = 3.4;
function drawViaduct(total) {
  archesEl.textContent = '';
  roadTotal = total;
  const W = window.innerWidth, H = window.innerHeight, turned = W > H, each = Math.max(1, SET.length);
  const camp = turned ? W * 0.25 : Math.max(120, W * 0.33), end = W - camp, away = turned ? W * 0.10 : W * 0.02;
  const hor = H * (turned ? 0.40 : 0.355), ground = H * (turned ? 0.63 : 0.60);
  /* how near a point n spans down the road stands: 1 at the camp, half as large at twice the way */
  const k = n => NEARNESS / (NEARNESS + n), x = n => away + (end - away) * k(n), y = n => hor + (ground - hor) * k(n);
  pose.road = [];
  for (let i = 0; i < total; i++) {
    const a = document.createElement('div'), from = i * each, to = from + each;
    a.className = 'arch';
    a.style.left = x(to) + 'px';
    a.style.width = (x(from) - x(to)) + 'px';
    a.style.top = y(to) + 'px';
    a.style.height = Math.max(1, (H - hor) * k(from) - (y(to) - hor)) + 'px';
    a.style.opacity = String(Math.max(0.3, 1 - i * 0.024));
    archesEl.append(a);
    for (let n = from; n < to && pose.road.length < 90; n++) pose.road.push({ x: x(n + 1), w: x(n) - x(n + 1), top: y(n), far: y(n + 1), k: k(n + 0.5), kFar: k(n + 1), hor });
  }
  pose.mode = 'camp'; pose.roadAt = performance.now();
  document.body.dataset.at = 'road';
}
/* a run played through: one arch through collectOnce, never past thirty, then the viaduct */
function finishRun(byKey) {
  const rec = store.update('span', SCHEMA, r => {
    const shelf = Array.isArray(r.collect) ? r.collect : [];
    r.collect = shelf.length < ARCHES ? collectOnce(shelf, 'arch-' + (shelf.length + 1)) : shelf;
  });
  drawViaduct(Math.min(ARCHES, rec.collect.length));
  tally.finish(viaduct, { why: rec.collect.length < ARCHES ? COPY.whyArch : COPY.whyMore, before: againBtn });
  el('did').textContent = didLine();
  viaduct.hidden = false;
  audio.play('seat');
  /* focus follows a keyboard; a thumb gets no ring it did not ask for */
  if (byKey) againBtn.focus();
}

/* ---- hands ---- */
/* a pier is a wide thing to a thumb: its whole column from the lifted deck down, and a little to each side */
const pierAt = (x, y) => {
  const c = canyon.getBoundingClientRect();
  if (y < c.top || y > c.bottom + 12) return null;
  return [pierL, pierR].find(p => { const r = p.getBoundingClientRect(); return x >= r.left - 16 && x <= r.right + 16; }) || null;
};
/* the stone a hand lifts or takes: the pale one, under the thumb or beside it */
function makeGhost(x, y, value) {
  /* painted from the picture the page already holds, so a hand on a stone never asks the network for one */
  const ghost = document.createElement('div'), face = document.createElement('canvas'), from = document.querySelector('#supply .stone-source[data-value="' + value + '"] .plain');
  ghost.className = 'ghost';
  face.width = from.naturalWidth || 1; face.height = from.naturalHeight || 1;
  if (from.naturalWidth) face.getContext('2d').drawImage(from, 0, 0);
  ghost.append(face);
  ghost.style.left = x + 'px'; ghost.style.top = y + 'px';
  document.body.append(ghost);
  return ghost;
}
/* a tap on the supply sends that piece over by itself; a drag carries it; a long press sends five of it. Every finger has a
   hand of its own here, so two thumbs tapping in turn lose nothing */
const hands = new Map();
let held = 1, sentAt = -1e9;
const hold = v => { held = v; sources.forEach(s => s.toggleAttribute('data-held', MODE === 'relational' && Number(s.dataset.value) === v)); };
sources.forEach(src => src.addEventListener('pointerdown', e => {
  if (grab || hands.has(e.pointerId) || JUDGED || (laid && !canMend())) return;
  e.preventDefault();
  const press = { x: e.clientX, y: e.clientY, ghost: makeGhost(e.clientX, e.clientY, src.dataset.value), moved: false, spent: false, value: Number(src.dataset.value) };
  hands.set(e.pointerId, press);
  hold(press.value);
  press.timer = setTimeout(() => { if (!press.moved) { press.spent = true; addStones(5 * press.value); } }, 500);
}));
window.addEventListener('pointermove', e => {
  const press = hands.get(e.pointerId);
  if (!press) return;
  if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 12) press.moved = true;
  press.ghost.style.left = e.clientX + 'px'; press.ghost.style.top = e.clientY + 'px';
});
/* a drag the phone took away puts nothing down */
window.addEventListener('pointercancel', e => {
  const press = hands.get(e.pointerId);
  if (press) { clearTimeout(press.timer); press.ghost.remove(); hands.delete(e.pointerId); }
  if (grab && grab.id === e.pointerId) { clearTimeout(grab.timer); if (grab.ghost) grab.ghost.remove(); grab = null; }
});
window.addEventListener('pointerup', e => {
  const press = hands.get(e.pointerId);
  if (!press) return;
  hands.delete(e.pointerId);
  clearTimeout(press.timer);
  if (press.spent) { press.ghost.remove(); return; }
  if (!press.moved) { sentAt = performance.now(); send(press.value, press.ghost); return; }
  press.ghost.remove();
  if (pierAt(e.clientX, e.clientY) === blankPier()) addStones(press.value);
});
/* a tap says where: on the blank's pier, or in the air over it, the piece in the hand goes there. The pile is not that
   place: a tap on the pile takes a stone off, and so does a tap on a pier already laid. A child who taps a stone and then
   the pier has asked for one stone, not two: the stone is on its way, and that tap only shows where */
const isPile = node => node === stack || stack.contains(node);
canyon.addEventListener('pointerdown', e => {
  if (grab || JUDGED || (laid && !canMend()) || isPile(e.target)) return;
  const pier = pierAt(e.clientX, e.clientY);
  if (!pier || pier !== blankPier() || (laid && e.target === pier)) return;
  e.preventDefault();
  if (performance.now() - sentAt < 700) { sentAt = -1e9; return; }
  addStones(held);
});
/* taking off is the same hand turned round: a tap on the pile, or on the stones of a pier already laid, takes one, a drag
   carries one away, a long press takes five.
   In RELATIONAL a thumb on a slab or a block takes that stone whole */
let grab = null;
const grabbed = y => {
  if (MODE !== 'relational') return 1;
  const unit = laid ? Number(canyon.dataset.unit) : pose.pile.unit, side = blankSide(), list = laid ? pose.stones[side] : stonesOf(count).map(size => ({ size, pale: true }));
  let edge = canyon.getBoundingClientRect().bottom - (laid ? BASE : pose.neutral);
  for (const s of list) { edge -= s.size * unit; if (y >= edge) return s.pale ? s.size : 1; }
  return 1;
};
const take = n => { if (count > 0) { setCount(count - Math.min(n, count)); audio.play('lift'); } };
[pierL, pierR, stack].forEach(node => node.addEventListener('pointerdown', e => {
  if (hands.size || grab || JUDGED || count === 0 || (laid && !canMend())) return;
  if (node !== stack && !(laid && node === blankPier())) return;
  grab = { id: e.pointerId, x: e.clientX, y: e.clientY, size: grabbed(e.clientY), ghost: null, spent: false };
  grab.timer = setTimeout(() => { if (grab && !grab.ghost) { grab.spent = true; take(5 * grab.size); } }, 500);
}));
window.addEventListener('pointermove', e => {
  if (!grab || e.pointerId !== grab.id || grab.spent) return;
  if (!grab.ghost && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) > 12) { clearTimeout(grab.timer); grab.ghost = makeGhost(e.clientX, e.clientY, grab.size === 5 ? 1 : grab.size); }
  if (grab.ghost) { grab.ghost.style.left = e.clientX + 'px'; grab.ghost.style.top = e.clientY + 'px'; }
});
window.addEventListener('pointerup', e => {
  if (!grab || e.pointerId !== grab.id) return;
  clearTimeout(grab.timer);
  if (grab.ghost) grab.ghost.remove();
  const away = grab.ghost && pierAt(e.clientX, e.clientY) !== blankPier();
  if (!grab.spent && (!grab.ghost || away)) take(grab.size);
  grab = null;
});
canyon.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') { selected = 'left'; drawBuild(); }
  else if (e.key === 'ArrowRight') { selected = 'right'; drawBuild(); }
  /* a stone by the arrows, a slab with Shift, a block by Page Up and Page Down */
  else if (e.key === 'ArrowUp' || e.key === 'PageUp') { if (selected === blankSide()) addStones(e.key === 'PageUp' ? 100 : e.shiftKey ? 10 : 1); }
  else if (e.key === 'ArrowDown' || e.key === 'PageDown') { if (selected === blankSide() && count > 0) setCount(count - (e.key === 'PageDown' ? 100 : e.shiftKey ? 10 : 1)); }
  else if (e.key === 'Enter') { if (laid) next(true); else lay(); }
  else return;
  e.preventDefault();
});
/* a finger lifted inside a button is a press, at once: a browser can keep back the click of a tap that follows a drag
   closely, and a child lays the deck the moment the last stone is down. The click that may still come is then ignored */
let lifted = -1e9;
const onTap = (btn, act) => {
  btn.addEventListener('pointerup', e => {
    const r = btn.getBoundingClientRect();
    if (e.pointerType !== 'touch' || e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    lifted = performance.now(); act();
  });
  btn.addEventListener('touchend', e => { if (performance.now() - lifted < 60 && e.cancelable) e.preventDefault(); });
  btn.addEventListener('click', () => { if (performance.now() - lifted > 700) act(); });
};
onTap(layBtn, () => lay());
onTap(sameBtn, () => lay('same'));
onTap(apartBtn, () => lay('apart'));
onTap(nextBtn, () => next(false));
againBtn.addEventListener('click', () => { viaduct.hidden = true; pose.mode = 'play'; pose.walkIn = true; document.body.dataset.at = 'play'; startRun(run + 1); });
el('start').addEventListener('click', () => {
  el('first').hidden = true;
  document.body.dataset.at = 'play';
  demo = false; pose.tick = null; pose.walkIn = true;
  Object.assign(pose, { laid: false, settledAt: 0, tilt: 0, liftAt: 0 });
  Object.assign(pose.pile, { at: 0, fresh: 0 });
  drawBuild();
  /* puzzle one teaches its one move to a hand that never played here: a tap on the stones, which go over by themselves, or
     in TRUE OR NOT the choice the canyon will show */
  if (tally.fresh && index === 0 && !laid && !hand) {
    hand = JUDGED ? showHand({ at: evaluate(eq(), null) ? sameBtn : apartBtn })
      : showHand({ at: sources[0] });
  }
});

/* a run this device was part way through opens where it was: its mode, its item, its count */
const kept = (() => {
  const rec = store.get('span', 'tally', null);
  if (!rec || rec.v !== 1 || typeof rec.scope !== 'string') return null;
  const parts = rec.scope.split('|'), n = Number(parts[3]);
  return parts.length === 4 && parts.slice(0, 3).join('|') === scopeOf(0).split('|').slice(0, 3).join('|') && n >= 0 && n < 1000
    && rec.done > 0 && rec.done < SIZE ? { run: n, done: rec.done } : null;
})();
startRun(kept ? kept.run : 0);
if (kept) { index = kept.done; tally.set(kept.done); clearItem(); }
requestAnimationFrame(() => { if (demo) startDemo(); else drawBuild(); });
/* the title is the game itself with nobody's hands on it: three stones and five, two set down, the deck laid, the donkey over */
function startDemo() {
  measure();
  /* the donkey walks under the sign, never behind it */
  const sign = document.querySelector('#first h1').getBoundingClientRect(), high = Math.min(110, Math.max(46, pose.pw * pose.rect.width * 0.88));
  pose.room = Math.max(pose.room, sign.bottom - pose.rect.top + (window.innerWidth > window.innerHeight ? high * 0.86 : 0));
  const H = canyon.clientHeight, n = neutral(), unit = (H - BASE - pose.room) / 5, list = (a, pale) => stonesOf(a).map(size => ({ size, pale }));
  Object.assign(pose, { neutral: n, hL: n, hR: n, laid: false });
  let from = null, was = 0;
  pose.tick = now => {
    if (from === null || now - from > 11500) { from = now; was = 0; pose.laid = false; pose.settledAt = 0; pose.walkIn = true; }
    const t = now - from, c = reduced() ? 2 : t < 2600 ? 0 : t < 3500 ? 1 : 2;
    if (!pose.laid) { Object.assign(pose, { hL: n, hR: n }); Object.assign(pose.pile, { side: 'left', count: c, unit: 24 }); if (c !== was) { Object.assign(pose.pile, { at: now, fresh: 1 }); was = c; } }
    if (t > 4800 || reduced()) {
      if (!pose.laid) Object.assign(pose, { laid: true, layAt: now, flat: true, tilt: 0, angle: 0, glowAt: 0, stones: { left: list(3, false).concat(list(2, true)), right: list(5, false) } });
      const p = Math.min(1, (now - pose.layAt) / REVEAL), h = n + (BASE + 5 * unit - n) * p;
      Object.assign(pose, { hL: h, hR: h, spanTop: H - h - SPAN_H });
      if (p >= 1 && !pose.settledAt) pose.settledAt = now;
    }
  };
}
/* a page turned round keeps its item: the piers are measured again, a laid deck is laid out again where it stands */
let turning = 0;
window.addEventListener('resize', () => {
  clearTimeout(turning);
  turning = setTimeout(() => {
    if (!viaduct.hidden) { drawViaduct(roadTotal); return; }
    if (demo) { startDemo(); return; }
    if (!laid) { drawBuild(); return; }
    measure(); if (reveal && reveal.again) reveal.again();
  }, 120);
});

/* the offline shell: one worker for the game and its screener (sw.js), its address carrying the stamp */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js?v=20261231a').catch(() => {});

/* the loudest a child can make: a stone put on every quarter second, and each second a span laid 40 ms after one that comes
   to rest while the last is still sounding: the knock, the creak and the hum in turn, with the donkey's hooves over them */
const loudest = seconds => {
  const pattern = [];
  for (let t = 0; t < seconds; t += 0.25) pattern.push([t, 'seat']);
  for (let t = 0.04, i = 0; t < seconds; t += 1, i++) pattern.push([t, 'seat'], [t + 0.55, ['knock', 'creak', 'hum'][i % 3]], [t + 0.7, i % 4 ? 'hoof' : 'clops']);
  return pattern;
};

/* two benches for the people who build this, never offered to a player: ?sounds=1 is a wall of every sound by its name,
   ?frames=1 a small line that shows how long the last frames took, middle and worst */
const bench = new URLSearchParams(location.search);
if (bench.has('sounds')) {
  const wall = document.createElement('div');
  wall.id = 'reel';
  Object.keys(SOUNDS).forEach(name => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = name;
    b.addEventListener('click', () => { audio.setMuted(false); audio.play(name); });
    wall.append(b);
  });
  document.body.append(wall);
}
if (bench.has('frames')) {
  const line = document.createElement('div');
  line.id = 'frames';
  document.body.append(line);
  let shown = 0;
  pose.count = times => {
    if (performance.now() - shown < 500) return;
    shown = performance.now();
    const gaps = times.map(t => t[0]).sort((a, b) => a - b), draws = times.map(t => t[1]).sort((a, b) => a - b), at = (a, u) => a[Math.min(a.length - 1, Math.floor(a.length * u))].toFixed(1);
    line.textContent = at(gaps, 0.5) + ' / ' + at(gaps, 0.95) + ' ms · ' + at(draws, 0.5) + ' / ' + at(draws, 0.95);
  };
}
window.SPAN = {
  ready: true,
  results,
  /* every laying of an item after its first, in order: the run's record above never sees them */
  mends,
  pose,
  revealDone: () => !!(reveal && reveal.done),
  item: () => index,
  run: () => run,
  /* what this page is playing, for the link gate: the mode and the length of the run */
  config: () => ({ mode: MODE, count: SET.length }),
  /* what the speaker was asked to play, and the ear gate's offline render through the same builders */
  audio: {
    sounded: () => audio.log.slice(),
    clear: () => { audio.log.length = 0; },
    renderLoud: (seconds, master) => audio.renderLoud(loudest(seconds), seconds, master)
  }
};
