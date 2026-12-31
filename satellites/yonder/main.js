/* YONDER, the page (plans/yonder/HANDOFF-YONDER.md P1 and P2): the road, Mode 2 FLAG, the postman's walk, the routing
 * between roads, Mode 5 MILEPOSTS, and the door to Mode 1 THE RACE (race.js).
 *
 * The rules are engine.js's; this file only draws them and takes a child's hands. A round: the number large in the sky,
 * shown and (with sound on and a voice on this device) named; the road from the 0 stone to the far stone, its width and
 * offset new every round (Y3); the flag, CORE's number line stone, dragged by a finger anywhere on the country or moved
 * by arrow keys, and put down by letting go or by Enter. Nothing on the road but its ends (Y4), and in MILEPOSTS the
 * child's own posts.
 *
 * An answer is a walk. The hedgehog postman trots out along the road to the flag and drives it in; then the true place
 * stands up as a signpost with a letter box, and he paces the gap between the two, one step for each twentieth of the
 * road, the tone following his feet (Y9, linear in the number under them). There he posts the letter, the lamp in the
 * house behind comes on and someone waves. The same reveal on every round, near or far, in the same colours and sounds
 * (the reveal contract, rule 6): only the distance differs, because the distance is the answer. On a probe item (handoff
 * section 3) each step is slower. Next is unavailable until the letter is posted.
 *
 * The session (engine.js planStage and recordStage): each stage's road and kind are planned from the record the store
 * keeps, and each finished stage is recorded. Nothing about the reading reaches the page (Y5): the road changes, the
 * rounds go on, and no word, colour or sound says why.
 *
 * MILEPOSTS: the halfway post, then the quarters, each placed by the child like a flag and carried by the postman to its
 * true place, where it stands with its numeral for the rest of the stage, redrawn at its own number on each new road;
 * then estimates on the marked road. The stage's posts are gone when the stage ends.
 *
 * The first screen offers two tickets, the road (FLAG) and a row of squares (THE RACE); a link that names a mode opens
 * that one and the start opens it. ?reel=1 plays every sound once, named; ?fps=1 shows how long each frame took.
 */
import { settings, store, tokens, audio, SETTINGS_DEFAULTS, parseConfig, rng, numberline, lineGeometry, fromNormalized } from '../math/core/core.js?v=20261229a';
import { generateStage, scoreEstimate, pitchFor, PROBE_TABLE, freshSession, planStage, recordStage, milepostRounds } from './engine.js?v=20261229a';
import { COPY, PALETTE } from './content.js?v=20261229a';
import { YONDER_SCHEMA } from './config.js?v=20261229a';
import { mountRace } from './race.js?v=20261229a';
import { mountMap, MAP_PIECES } from './map.js?v=20261229a';
import { mountTally, showHand } from './tally.js?v=20261229a';
import { figure, draw, figures } from './draw.js?v=20261229a';
import { mountWorld } from './scene.js?v=20261229a';
import { FEEL } from './feel.js?v=20261229a';
import { voices, SOUNDS } from './sound.js?v=20261229a';

const SCHEMA = { v: 1, fresh: () => ({ v: 1, collect: [], adapt: {}, settings: Object.assign({}, SETTINGS_DEFAULTS) }) };
const CONFIG = parseConfig(location.search, YONDER_SCHEMA);
/* a link that names a road is a teacher's starting place, and starts a session there on every load */
const NAMED_ROAD = /(^|[?&])road=/.test(location.search);
/* a link that names a mode opens only that mode */
const NAMED_MODE = /(^|[?&])mode=(flag|race)(&|$)/.test(location.search);
/* a FLAG run is this many rounds; a race to square 10 is a run too */
const RUN = Number(CONFIG.count);
tokens.inject({ paper: PALETTE.paper, ink: PALETTE.ink, accent: PALETTE.truth });
const panel = settings.mount({ gameId: 'yonder', schema: SCHEMA, onChange: s => audio.setMuted(s.muted) });
audio.setMuted(panel.get().muted);

/* the tone the traveler carries: its pitch is linear in the number under its feet (Y9), from the flag's to the truth's */
const tone = { from: pitchFor(0, 10), to: pitchFor(0, 10), seconds: 1 };
const tones = [];
/* a short voiced knock: the flag set down, a card turned, a step onto a square */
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
audio.define({
  walk: {
    build(ac, out, t) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(tone.from, t);
      o.frequency.linearRampToValueAtTime(tone.to, t + tone.seconds);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.04);
      g.gain.setValueAtTime(0.09, t + tone.seconds);
      g.gain.linearRampToValueAtTime(0.0001, t + tone.seconds + 0.12);
      o.connect(g); g.connect(out);
      o.start(t); o.stop(t + tone.seconds + 0.14);
    }
  },
  flip: knock(520, 300, 0.1, 'triangle'),
  step: knock(240, 160, 0.14, 'triangle')
});
audio.define(voices());

/* Y7: a numeral named aloud only by a voice on this device (a server voice would send the number away, G2), only with
   sound on; the numeral is on the screen either way.
   ⛔ speech is called from inside the walk's frame; the first page let a throw from it (a voice the utterance refused)
   end the frame loop, so the walk never arrived and next never came: a child locked out by a voice. Nothing speech does
   may stop a round. */
const spoken = [];
function speak(n) {
  try {
    if (audio.isMuted() || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    const voice = speechSynthesis.getVoices().find(v => v.localService && /^en/i.test(v.lang));
    if (!voice) return;
    const u = new SpeechSynthesisUtterance(String(n));
    u.voice = voice;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
    spoken.push({ text: String(n), local: voice.localService });
  } catch (e) { /* the numeral is on the screen either way (Y7) */ }
}

const el = id => document.getElementById(id);
const targetEl = el('target'), road = el('road'), scene = el('scene'), traveler = el('traveler');
const truthEl = el('truth'), truthMark = el('truth-mark'), nextBtn = el('next');
road.setAttribute('aria-label', COPY.road);
nextBtn.setAttribute('aria-label', COPY.next);
el('start').setAttribute('aria-label', COPY.start);
el('start-race').setAttribute('aria-label', COPY.startRace);
el('start').querySelector('.cap').textContent = COPY.start;
el('start-race').querySelector('.cap').textContent = COPY.startRace;
if (NAMED_MODE) document.body.dataset.fixed = CONFIG.mode;

const reduced = () => document.documentElement.classList.contains('lw-reduced-motion')
  || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const T = key => reduced() && key in FEEL.less ? FEEL.less[key] : FEEL[key];

/* the country, the postman who lives in it, and what stands on the road while he walks */
const world = mountWorld({ reduced });
const M = world.M;
const walker = figure('standR', 1), trail = el('trail');
traveler.append(walker);
const postman = world.actor('standR', 1, {}, 'postman').show(false);
const print = world.actor('flag0', 1, { shadow: false }, 'faint').show(false);
/* the house at the true place: a window with somebody in it, dark until the letter is posted */
const house = document.createElement('div'), houseFig = figure('cottage0', 1), whoFig = figure('who00', 1, { shadow: false });
house.className = 'house'; house.hidden = true;
whoFig.classList.add('who'); house.append(houseFig, whoFig);
world.actors.prepend(house);
const flagFig = figure('flag0', 1), postFig = figure('post', 1);
truthMark.append(postFig);
let ends = [];

/* the session: kept in the store across visits, unless a link names the road to start on */
let session = (() => {
  const saved = store.load('yonder', SCHEMA).adapt;
  return !NAMED_ROAD && saved && saved.session && saved.session.home ? saved.session : freshSession(Number(CONFIG.road));
})();
/* each stage's plan and its deal come from the seed and how many stages the session has played */
const planRng = () => rng((CONFIG.seed * 31 + 17 + session.stages) >>> 0);
const dealRng = () => rng((CONFIG.seed + session.stages) >>> 0);
/* the road's geometry from its own stream, a new draw every round */
const roads = rng((CONFIG.seed + 7919) >>> 0);
const results = [];
/* how the last flags fell, for this visit only: a faint print of the last far one on the same road, and close ones running */
let lastFar = null, running = 0, idle = 0, cloth = 'R';
let plan = null, rounds = [], index = 0, round = -1, geom = null, line = null, walk = null, byKey = false, stageEstimates = [];
/* the numbers of the posts standing on the road this stage (MILEPOSTS only) */
let posts = [];
/* rounds finished in this run; kept in memory only, so a reload in the middle of a run earns nothing */
let runRounds = 0;
const runPlaces = [];
/* the wordless nine (3 Dec): the count of this run, kept under its own key; a reload in the middle of a run earns nothing
   (this game's law), so the count starts again with the run */
const tally = mountTally({ gameId: 'yonder', store, copy: { of: COPY.of, arcade: COPY.arcade }, total: RUN,
  scope: [CONFIG.seed, RUN, NAMED_ROAD ? CONFIG.road : ''].join('|') });
let hand = null;

function startStage() {
  plan = planStage(session, planRng());
  const deal = dealRng();
  rounds = plan.kind === 'mileposts' ? milepostRounds(deal, plan.max)
    : generateStage(deal, plan.max, { isNew: plan.isNew }).map(t => ({ kind: 'flag', target: t }));
  index = 0;
  stageEstimates = [];
  posts = [];
}

/* a finished stage goes into the record, the record into the store, and the next stage is planned */
function endStage() {
  session = recordStage(session, { max: plan.max, kind: plan.kind, estimates: stageEstimates }, planRng()).session;
  store.update('yonder', SCHEMA, rec => { rec.adapt = { session }; });
  startStage();
}

/* every standing post drawn at its own number on this round's road: a small stone in the ends' row, its numeral on it */
function drawPosts() {
  road.querySelectorAll('.milepost').forEach(p => p.remove());
  const W = road.getBoundingClientRect().width;
  for (const v of posts) {
    const p = document.createElement('div'), label = document.createElement('span'), c = figure('stone0', M.a * 0.62);
    p.className = 'milepost';
    c.dataset.sprite = 'milepost';
    p.append(c);
    p.dataset.value = String(v);
    p.style.left = fromNormalized(v / plan.max, geom, W) + 'px';
    label.className = 'milepost-label';
    label.textContent = String(v);
    p.append(label);
    road.append(p);
  }
}

/* where things stand: the road's box on the screen, a share of the road in page px, and the 0 stone the postman waits by */
const box = () => road.getBoundingClientRect();
const pageX = v => { const b = box(); return b.left + fromNormalized(v, geom, b.width); };
const homeX = () => Math.max(38 * M.a, pageX(0) - 12 * M.a);

/* the flag in the child's hand: its cloth trails the way it is pulled, and is never cut by the edge of the screen */
function drawFlag(n, sink) {
  const x = line ? pageX(line.value()) : 0, flip = x > M.W - 66 * M.a ? true : x < 66 * M.a ? false : cloth === 'L';
  draw(flagFig, 'flag' + (n || 0), M.a, { flip, sink: sink || 0 });
  flagFig.dataset.sprite = 'flag';
}
/* a milestone on the verge, with a tuft of grass at its foot */
const dressStone = (end, i) => {
  const c = figure(i ? 'stone1' : 'stone0', M.a * 1.12), x = c.getContext('2d'), k = c.width / parseFloat(c.style.width), a = M.a * k, fx = -parseFloat(c.style.marginLeft) * k, fy = +c.dataset.foot * k;
  [[-30, 13, '#4f7f41'], [-23, 19, '#1f3d36'], [-15, 11, '#4f7f41'], [-6, 9, '#1f3d36'], [4, 12, '#4f7f41'], [13, 10, '#1f3d36'], [21, 20, '#4f7f41'], [28, 13, '#1f3d36']].forEach(([gx, gh, col]) => {
    x.fillStyle = col; x.beginPath(); x.moveTo(fx + (gx - 5) * a, fy + 2 * a); x.lineTo(fx + (gx - 2) * a, fy - gh * a); x.lineTo(fx + (gx + 5) * a, fy + 2 * a); x.fill(); });
  c.dataset.sprite = 'milestone'; end.append(c); end.dataset.digits = String(end.textContent.length);
};

/* a new round: the number, a new road, the flag at the road's start, nothing else on the road but the stage's posts */
function startRound() {
  round++;
  walk = null;
  if (line) line.destroy();
  geom = lineGeometry(roads);
  const max = plan.max;
  road.dataset.offset = String(geom.offsetPct);
  road.dataset.width = String(geom.widthPct);
  road.dataset.max = String(max);
  line = numberline.create({ container: road, geom, onCommit: plant, ends: ['0', String(max)] });
  line.stone.setAttribute('aria-label', COPY.flag);
  line.stone.append(flagFig);
  cloth = 'R'; drawFlag(0);
  ends = [...road.querySelectorAll('.lw-end')];
  ends.forEach(dressStone);
  traveler.hidden = true;
  draw(walker, 'standR', M.hog);
  truthEl.hidden = true; truthMark.hidden = true; truthEl.textContent = '';
  house.hidden = true; house.classList.remove('lit');
  trail.hidden = true;
  nextBtn.hidden = true;
  drawPosts();
  const target = rounds[index].target;
  targetEl.textContent = String(target);
  targetEl.dataset.digits = String(target).length;
  /* another stretch of the same country, and the country of a longer road when the road is longer */
  world.show(max, round === 0);
  world.shift([-0.7, 0.35, -0.15, 0.8, -0.45, 0.1, 0.6, -0.9, 0.25, -0.3][round % 10], round === 0);
  world.wake(running >= FEEL.wake);
  /* the last far flag on this same road, kept as a faint print whose cloth points to where that number stood */
  const far = lastFar && lastFar.max === max && rounds[index].kind === 'flag' ? lastFar : null;
  print.show(!!far);
  if (far) { print.pose('flag0', { flip: far.placement > far.target }, M.a); print.at(pageX(far.placement / max), 0); }
  enter(plan.isNew && index === 0 && !document.body.classList.contains('at-title'));
  speak(target);
}

/* the postman comes to the 0 stone with the flag; on a new length of road he looks back at the 0 stone, then out to the far
   one, which stirs as he looks: the two ends are what there is to judge by */
function enter(looks) {
  const at = homeX(), still = reduced() || round === 0;
  const mine = round, my = () => mine === round && !walk && !postman.el.hidden;
  postman.show(true).pose('standR', {}, M.hog).at(at);
  const look = () => { if (!looks || !my()) return;
    postman.pose('backR', {}, M.hog);
    if (!reduced()) { stir(ends[0]); world.shift(-0.95); }
    setTimeout(() => { if (!my()) return; postman.pose('farR', {}, M.hog); if (!reduced()) { stir(ends[1]); world.shift(0.2); }
      setTimeout(() => { if (my()) postman.pose('standR', {}, M.hog); }, FEEL.lookFar); }, FEEL.lookBack); };
  if (still) { postman.at(at); if (looks) setTimeout(look, reduced() ? 0 : 260); return; }
  const from = -50 * M.a;
  world.run(420, p => { if (!my()) return; postman.pose('walk' + Math.floor(p * 9) % 8 + 'R', {}, M.hog).at(from + (at - from) * p); }, () => { if (my()) { postman.pose('standR', {}, M.hog).at(at); look(); } });
}
const stir = e => { if (e && e.animate) e.animate([{ translate: '0 0' }, { translate: '0 -15px' }, { translate: '0 0' }, { translate: '0 -5px' }, { translate: '0 0' }], { duration: 420, easing: 'ease-out' }); };
/* waiting is alive: a blink now and then, and at the title a wave */
setInterval(() => {
  if (document.hidden || walk || postman.el.hidden || reduced()) return;
  idle++;
  const title = document.body.classList.contains('at-title');
  if (title) { postman.pose(idle % 24 < 10 ? 'wave' + (idle % 2) + 'R' : idle % 24 === 15 ? 'blinkR' : 'standR', {}, M.hog); return; }
  if (postman.name === 'standR' && idle % 14 === 0) postman.pose('blinkR', {}, M.hog);
  else if (postman.name === 'blinkR') postman.pose('standR', {}, M.hog);
}, 180);

/* where the house stands: behind the signpost, on the side away from the flag when there is room for it */
function placeHouse(tx, fx) {
  const dir = tx >= fx ? 1 : -1, x = Math.min(M.W - 48 * M.a, Math.max(48 * M.a, tx + dir * 72 * M.a)), flip = dir > 0, m = flip ? -1 : 1;
  draw(houseFig, 'cottage' + (round % 3), M.a, { flip });
  draw(whoFig, 'who' + (round * 3 + 1) % 5 + '0', M.a, { shadow: false });
  whoFig.style.left = (-16 * m * M.a) + 'px'; whoFig.style.top = (-11 * M.a) + 'px';
  house.style.left = x + 'px'; house.style.top = (M.roadY - 9 * M.a) + 'px';
}
/* the signpost: the post itself, the number on the board at its head, kept inside the screen */
function placePost(px, W) {
  truthMark.style.left = px + 'px';
  draw(postFig, 'post', M.a);
  const half = truthEl.getBoundingClientRect().width / 2, b = box();
  truthEl.style.left = Math.min(M.W - b.left - half - 6, Math.max(half + 6 - b.left, px)) + 'px';
}

/* the flag goes down: the child's placement, scored in the road's own numbers; then the walk */
function plant(value) {
  const max = plan.max, { kind, target } = rounds[index], placement = value * max;
  const isProbe = kind === 'flag' && plan.isNew && index === 0 && PROBE_TABLE[max] === target;
  const pae = scoreEstimate(placement, target, { min: 0, max }), gap = Math.abs(value - target / max);
  const near = pae <= FEEL.close, steps = near ? 1 : Math.max(2, Math.ceil(gap / FEEL.pace));
  const each = T(isProbe ? 'probeStep' : 'step');
  const walkMs = near ? T('hop') * (isProbe ? 1.5 : 1) : Math.min(T(isProbe ? 'probeLongest' : 'longest'), steps * each);
  const result = { round, stage: session.stages, item: index, kind, max, dropBack: plan.dropBack, target, placement, value,
    pae, isProbe, walkMs, steps, byKey,
    geom: { offsetPct: geom.offsetPct, widthPct: geom.widthPct }, revealAt: null };
  results.push(result);
  tally.solve();
  if (kind === 'flag') stageEstimates.push({ target, placement });
  deliver(max, target);
  const quick = running >= FEEL.wake ? FEEL.wakeQuick : 1;
  running = near ? running + 1 : 0;
  if (kind === 'flag') lastFar = near ? null : { max, target, placement };
  if (running >= FEEL.wake) world.wake(true);
  const W = box().width, off = box().left;
  const fx = fromNormalized(value, geom, W), tx = fromNormalized(target / max, geom, W), dir = tx >= fx ? 1 : -1, face = dir > 0 ? 'R' : 'L';
  tone.from = pitchFor(placement, max); tone.to = pitchFor(target, max); tone.seconds = walkMs / 1000;
  tones.push({ from: tone.from, to: tone.to, seconds: tone.seconds });
  truthEl.textContent = String(target);
  /* the trip out: near places at once, far ones at a trot with dust behind him */
  const start = postman.x || homeX(), way = off + fx - start, share = Math.min(1, Math.abs(way) / Math.max(1, W));
  const tripMs = reduced() ? T('trip') : (FEEL.tripLeast + FEEL.tripMore * Math.pow(share, FEEL.tripBend)) * quick;
  const strides = Math.max(1, Math.round(share / FEEL.tripStride / 1.2));
  const state = { done: false, arrivedAt: null, from: fx, to: tx, walkMs, tripMs, steps, phase: 'trip' };
  if (steps > 1) clearTrail(); /* made ready now, so no frame of the walk has to wait for it */
  walk = state;
  print.show(false);
  let t0 = null, stage = '', beat = -1, pawAt = 0, posted = false;
  const away = way >= 0 ? 'R' : 'L';
  state.hurry = () => { if (state.phase === 'trip' && t0 !== null) t0 = -1e9; };
  const step = now => {
    if (t0 === null) t0 = now;
    if (t0 < -1e8) t0 = now - tripMs;
    const dt = now - t0;
    if (dt < tripMs) {
      const p = Math.max(0, dt / tripMs), e = p < 0.85 ? p * 1.06 : 0.901 + (1 - Math.pow(1 - (p - 0.85) / 0.15, 2)) * 0.099, k = Math.floor(e * strides);
      if (reduced()) postman.at(start + way * p); else {
        postman.pose('walk' + Math.floor(e * strides * 4) % 8 + away, { lift: Math.abs(Math.sin(e * strides * Math.PI)) * 5 }, M.hog).at(start + way * e);
        if (k !== beat) { beat = k; audio.play('trot'); if (share > FEEL.dustFrom) world.puff(postman.x - (way >= 0 ? 14 : -14) * M.a, way >= 0 ? -1 : 1, 0.7 + share * 0.5); }
      }
      return requestAnimationFrame(step);
    }
    const a = dt - tripMs;
    if (a < T('lift') + T('thump')) {
      /* he takes hold of the pole, lifts it and drives it in */
      state.phase = 'plant';
      const up = a < T('lift');
      if (stage !== (up ? 'lift' : 'thump')) {
        stage = up ? 'lift' : 'thump';
        postman.pose(stage + away, {}, M.hog).at(off + fx - (way >= 0 ? 15 : -15) * M.a * (reduced() ? 0 : 1));
        if (up) line.stone.firstElementChild.style.translate = '0 -7px';
        else { flagFig.style.translate = ''; drawFlag(1, FEEL.sink); audio.play('plant'); world.puff(off + fx + 8 * M.a, 1, 0.8); world.puff(off + fx - 8 * M.a, -1, 0.8); }
      }
      return requestAnimationFrame(step);
    }
    const r = a - T('lift') - T('thump');
    if (r < T('rise')) {
      /* the true place stands up out of the road, and the house behind it */
      if (stage !== 'rise') {
        stage = state.phase = 'rise';
        drawFlag(0, FEEL.sink);
        postman.pose('far' + face, {}, M.hog);
        truthEl.hidden = false; truthMark.hidden = false; house.hidden = false;
        placePost(tx, W); placeHouse(off + tx, off + fx);
        audio.play('rise');
      }
      const q = r / T('rise'), up = reduced() ? 1 : 1 - Math.pow(1 - q, 3) * Math.cos(q * 7);
      road.style.setProperty('--rise', up.toFixed(3)); house.style.setProperty('--rise', up.toFixed(3));
      return requestAnimationFrame(step);
    }
    if (result.revealAt === null) {
      result.revealAt = now;
      state.phase = 'pace'; beat = -1;
      road.style.setProperty('--rise', '1'); house.style.setProperty('--rise', '1');
      postman.show(false);
      traveler.style.left = fx + 'px';
      traveler.hidden = false;
      /* one tone for the one walk (A1) */
      audio.play('walk');
    }
    /* the gap, one step for each twentieth of the road, or one hop when he is all but there */
    const wt = now - result.revealAt, p = Math.min(1, Math.max(0, wt / walkMs)), k = Math.min(steps - 1, Math.floor(p * steps)), f = p * steps - k;
    traveler.style.left = (fx + (tx - fx) * p) + 'px';
    if (p < 1) {
      const lift = reduced() ? 0 : near ? Math.sin(p * Math.PI) * FEEL.hopHigh : Math.sin(Math.min(1, f) * Math.PI) * 5;
      draw(walker, near ? (p < 0.12 ? 'crouch' : 'jump') + face : 'walk' + ((k % 2) * 4 + Math.min(3, Math.floor(f * 4))) + face, M.hog, { lift });
      if (k !== beat) { beat = k; audio.play(near ? 'hop' : 'pace'); if (!near) paw(fx + (tx - fx) * k / steps, k, dir > 0); }
      /* he stops a little short of the post, so that he faces the box */
      walker.style.translate = (-dir * 24 * M.a * Math.max(0, (p - 0.5) * 2)).toFixed(1) + 'px 0';
      return requestAnimationFrame(step);
    }
    if (state.arrivedAt === null) {
      state.arrivedAt = now;
      state.phase = 'post';
      walker.style.translate = (-dir * 24 * M.a) + 'px 0';
      draw(walker, 'post' + face, M.hog);
      /* a milepost stands where the postman carried it */
      if (kind === 'post') { posts.push(target); drawPosts(); }
      fly(off + tx - dir * 20 * M.a, off + tx - dir * 2 * M.a);
      speak(target);
    }
    const since = now - state.arrivedAt;
    if (!posted && since >= Math.min(T('post') * 0.5, FEEL.letterFlight)) { posted = true; audio.play('post'); audio.play('lamp'); house.classList.add('lit'); }
    if (posted && !reduced()) { const w = 'who' + (round * 3 + 1) % 5 + Math.floor(since / 170) % 2; if (whoFig.dataset.sprite !== w) draw(whoFig, w, M.a, { shadow: false }); }
    if (since >= T('post')) {
      if (!state.done) {
        state.done = true; state.phase = 'done';
        draw(walker, 'stand' + face, M.hog);
        nextBtn.hidden = false;
        /* focus follows a keyboard; a thumb gets no ring it did not ask for */
        if (result.byKey) nextBtn.focus();
      }
      if (since < 2600 && walk === state && !reduced()) requestAnimationFrame(step);
      return;
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
/* a footprint for each step, so the gap can be counted after he has walked it */
function paw(x, k, right) {
  if (trail.hidden) clearTrail();
  const c = figure('print', M.a * 1.15, { shadow: false, flip: !right }), g = trail.getContext('2d'), q = trail.width / box().width;
  const w = parseFloat(c.style.width) * q, h = parseFloat(c.style.height) * q;
  g.drawImage(c, x * q + parseFloat(c.style.marginLeft) * q, trail.height * (k % 2 ? 0.68 : 0.34) - h / 2, w, h);
}
function clearTrail() {
  const q = Math.min(2.6, Math.max(1, window.devicePixelRatio || 1));
  trail.hidden = false;
  trail.width = Math.round(trail.clientWidth * q); trail.height = Math.round(trail.clientHeight * q);
}
/* the letter, from his paw to the box */
function fly(x0, x1) {
  if (reduced()) return;
  const y = -50 * M.a, c = world.actor('letter', M.a, { shadow: false }, 'letter');
  world.run(FEEL.letterFlight, p => c.at(x0 + (x1 - x0) * p, y - Math.sin(p * Math.PI) * 9 * M.a), () => c.gone());
}
/* a place the postman has been to, kept for the map: the road's length and the number, each once, the newest last */
function deliver(max, target) {
  store.update('yonder', SCHEMA, rec => {
    const all = rec.places && typeof rec.places === 'object' && !Array.isArray(rec.places) ? rec.places : {};
    const on = (Array.isArray(all[max]) ? all[max] : []).filter(n => n !== target);
    on.push(target);
    all[max] = on.slice(-60);
    rec.places = all;
  });
  runPlaces.push({ max, target });
}

function next() {
  if (!walk || !walk.done) return;
  runRounds++;
  const ended = runRounds >= RUN;
  if (ended) runRounds = 0;
  const done = ended ? runPlaces.splice(0) : null;
  index++;
  if (index >= rounds.length) endStage();
  startRound();
  if (ended) {
    map.earn(byKey, done);
    tally.finish(el('map'), { why: store.load('yonder', SCHEMA).collect.length < MAP_PIECES ? COPY.whyPiece : COPY.whyMore, before: el('map-go') });
  }
  else if (byKey) line.stone.focus();
}

/* THE RACE, mounted now so it is ready behind its door */
const race = mountRace({ host: el('race'), seed: CONFIG.seed, copy: { track: COPY.track, card: COPY.card, again: COPY.again },
  speak, sound: name => audio.play(name), scale: () => M.a, hog: () => M.hog, onEnd: () => { map.earn(byKey, null); return true; } });

/* the map, over whichever screen ended its run; go returns to it */
const map = mountMap({ host: document.body, copy: COPY, store, gameId: 'yonder', schema: SCHEMA, reduced,
  onGo: () => { if (tally.done >= RUN) { tally.clear(el('map')); tally.reset(RUN); } if (!byKey) return; if (!el('race').hidden) el('race-again').focus(); else line.stone.focus(); } });

const leaveTitle = () => { el('first').hidden = true; document.body.classList.remove('at-title'); if (!walk) postman.pose('standR', {}, M.hog); };

function openRace() {
  document.body.classList.add('racing');
  /* THE RACE is one race with its own end; the count is the road's */
  tally.show(false);
  leaveTitle();
  postman.show(false); print.show(false);
  el('play').hidden = true;
  el('race').hidden = false;
  race.refresh();
  if (byKey) el('card').focus();
}

/* how the flag was put down: the last hand to touch the page */
window.addEventListener('keydown', () => { byKey = true; }, true);
window.addEventListener('pointerdown', () => { byKey = false; }, true);
nextBtn.addEventListener('click', next);
el('start').addEventListener('click', () => {
  if (NAMED_MODE && CONFIG.mode === 'race') { openRace(); return; }
  leaveTitle();
  if (plan.isNew && index === 0 && !walk) enter(true);
  if (byKey) line.stone.focus();
  /* puzzle one teaches its one move to a hand that never played here: the flag carried along the road to its place */
  /* after he has looked at both ends of the road, so the eye has one thing to follow at a time */
  const teach = () => {
    if (!(tally.fresh && round === 0 && !walk && !hand && !grip)) return;
    const target = rounds[index].target / plan.max;
    hand = showHand({ at: line.stone, to: () => { const rr = road.getBoundingClientRect(), s = line.stone.getBoundingClientRect();
      return { x: rr.left + fromNormalized(target, geom, rr.width), y: s.top + s.height / 2 }; } });
  };
  if (plan.isNew && index === 0 && !reduced()) setTimeout(teach, FEEL.lookBack + FEEL.lookFar); else teach();
});
el('start-race').addEventListener('click', openRace);

/* a finger anywhere on the country moves the flag: the touch is handed to CORE's stone as if it had begun there, so the
   engine measures the same finger along the same road. A touch that did not drag puts nothing down */
let grip = null;
const hand2 = (type, e, x) => { const s = line.stone.getBoundingClientRect();
  line.stone.dispatchEvent(new PointerEvent(type, { pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary, button: e.button, buttons: e.buttons, bubbles: true, cancelable: true, clientX: x, clientY: s.top + s.height / 2 })); };
scene.addEventListener('pointerdown', e => {
  if (walk && walk.hurry && walk.phase === 'trip') { walk.hurry(); return; }
  if (walk || grip || line.stone.contains(e.target)) { if (!walk && !grip) grip = { id: e.pointerId, own: true, last: e.clientX }; return; }
  grip = { id: e.pointerId, x: e.clientX, last: e.clientX, own: false, moved: false, line };
  try { scene.setPointerCapture(e.pointerId); } catch (err) { /* a finger already gone */ }
});
window.addEventListener('pointermove', e => {
  if (!grip || e.pointerId !== grip.id || !e.isTrusted && !grip.own) return;
  if (!grip.own) {
    if (!grip.moved && Math.abs(e.clientX - grip.x) >= FEEL.slop) { grip.moved = true; hand2('pointerdown', e, e.clientX); }
    if (grip.moved) hand2('pointermove', e, e.clientX);
  }
  if (Math.abs(e.clientX - grip.last) > 6) { const to = e.clientX > grip.last ? 'L' : 'R'; grip.last = e.clientX; cloth = to; }
  drawFlag(1 + Math.floor(performance.now() / FEEL.flutter) % 3);
  watch();
}, true);
const letGo = e => { if (!grip || e.pointerId !== grip.id || !e.isTrusted && !grip.own) return; const g = grip; grip = null; if (!g.own && g.moved && g.line === line) hand2(e.type === 'pointerup' ? 'pointerup' : 'pointercancel', e, e.clientX); if (!walk) drawFlag(0); };
window.addEventListener('pointerup', letGo);
window.addEventListener('pointercancel', letGo);
/* while the flag is out on the road he watches it go */
function watch() { if (!walk && !postman.el.hidden && postman.name !== 'farR') postman.pose('farR', {}, M.hog); }

/* a phone turned or a window drawn out: the country is laid again and everything on the road stands where its number is */
function relay() {
  world.layout();
  if (!line) return;
  line.setSnap(0);
  ends.forEach((e, i) => { const c = e.querySelector('canvas'); if (c) c.remove(); dressStone(e, i); });
  drawPosts();
  drawFlag(0, walk ? FEEL.sink : 0);
  if (!postman.el.hidden) postman.pose(postman.name, {}, M.hog).at(homeX());
  if (lastFar && !print.el.hidden) { print.pose('flag0', { flip: lastFar.placement > lastFar.target }, M.a); print.at(pageX(lastFar.placement / plan.max)); }
  if (walk) {
    const W = box().width, r = results[results.length - 1];
    walk.from = fromNormalized(r.value, geom, W); walk.to = fromNormalized(r.target / r.max, geom, W);
    if (!truthMark.hidden) { placePost(walk.to, W); placeHouse(box().left + walk.to, box().left + walk.from); }
    if (walk.done) { traveler.style.left = walk.to + 'px'; draw(walker, walker.dataset.sprite + (walk.to >= walk.from ? 'R' : 'L'), M.hog); }
    if (!trail.hidden) { clearTrail(); if (walk.steps > 1) for (let i = 0; i < walk.steps; i++) paw(walk.from + (walk.to - walk.from) * i / walk.steps, i, walk.to >= walk.from); }
  }
  race.refresh();
}
let turned = 0;
window.addEventListener('resize', () => { clearTimeout(turned); turned = setTimeout(relay, 60); });

startStage();
startRound();
/* the figures are drawn again the moment their sheets are in, and only then is the page ready to be played */
Promise.all([figures, world.drawn]).then(() => { world.layout(); relay(); drawFlag(0); race.refresh(); window.YONDER.ready = true; document.body.classList.add('ready'); });
/* the road a session started on at this load, for the link gate */
const startRoad = String(session.home);

/* the offline shell: one worker for the game, its address carrying the stamp */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js?v=20261229a').catch(() => {});

/* the loudest a child can make: a flag put down every half second and a slow walk begun each time, and on the squares a
   card and two steps a second */
const loudest = seconds => {
  const pattern = [];
  for (let t = 0; t < seconds; t += 0.5) pattern.push([t, 'plant'], [t + 0.01, 'walk'], [t + 0.05, 'pace'], [t + 0.2, 'flip'], [t + 0.25, 'post'], [t + 0.3, 'step']);
  return pattern;
};
/* the walk voice from 0 to the far end over two seconds, rendered offline, its frequency measured at five evenly spaced
   moments from its zero crossings (the ear gate's Y9) */
function renderWalk() {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OAC) return Promise.reject(new Error('no OfflineAudioContext'));
  const sr = 22050, ctx = new OAC(1, Math.ceil(sr * 2.3), sr), keep = Object.assign({}, tone);
  Object.assign(tone, { from: pitchFor(0, 100), to: pitchFor(100, 100), seconds: 2 });
  audio.voices.walk.build(ctx, ctx.destination, 0);
  Object.assign(tone, keep);
  return ctx.startRendering().then(buf => {
    const d = buf.getChannelData(0);
    return [0.2, 0.6, 1.0, 1.4, 1.8].map(c => {
      const a = Math.floor((c - 0.1) * sr), b = Math.floor((c + 0.1) * sr), ts = [];
      for (let i = a + 1; i < b; i++) if (d[i - 1] < 0 && d[i] >= 0) ts.push((i - 1 + d[i - 1] / (d[i - 1] - d[i])) / sr);
      return ts.length > 1 ? (ts.length - 1) / (ts[ts.length - 1] - ts[0]) : 0;
    });
  });
}

window.YONDER = {
  ready: false,
  results,
  max: () => plan.max,
  plan: () => Object.assign({}, plan),
  rounds: () => rounds.map(r => Object.assign({}, r)),
  session: () => JSON.parse(JSON.stringify(session)),
  round: () => round,
  walkDone: () => !!(walk && walk.done),
  walk: () => walk && Object.assign({}, walk),
  spoken: () => spoken.slice(),
  race: { state: () => race.state(), refresh: () => race.refresh() },
  /* what this page is playing, for the link gate: the mode a link named, the road it started on, the run's length */
  config: () => ({ mode: document.body.dataset.fixed || 'flag', road: startRoad, count: String(RUN) }),
  runLength: () => RUN,
  mapCells: () => map.cells(),
  world: { awake: () => world.isAwake(), running: () => running },
  audio: {
    sounded: () => audio.log.slice(),
    clear: () => { audio.log.length = 0; },
    tones: () => tones.slice(),
    renderWalk,
    renderLoud: (seconds, master) => audio.renderLoud(loudest(seconds), seconds, master)
  }
};


/* two screens for the workshop, by address only: every sound once, in order and named; and how long the last frames took */
if (/[?&]reel=1/.test(location.search)) import('./bench.js?v=20261229a').then(b => b.reel(audio, ['walk', 'flip', 'step'].concat(Object.keys(SOUNDS))));
if (/[?&]fps=1/.test(location.search)) import('./bench.js?v=20261229a').then(b => b.frames());
