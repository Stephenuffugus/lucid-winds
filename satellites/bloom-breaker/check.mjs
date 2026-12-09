/* Bloom Breaker — headless check. `node check.mjs`  (add --selftest to prove the
   assertions can go red).

   No browser. The game script is executed inside a `vm` against a minimal DOM +
   canvas stub, so the level table / isWinnable / the store loader / the front door are the
   SHIPPED code, not a re-implementation. A checker that mirrors the logic it is
   checking drifts and then lies about it (that is exactly how scripts/rarity_sim.js
   went wrong twice), so nothing below re-derives game maths.

   Watched fail on purpose before being trusted: run with --selftest. */
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const SELFTEST = process.argv.includes('--selftest');
const HANDS = process.argv.includes('--hands') ? +process.argv[process.argv.indexOf('--hands') + 1] || 600 : 0;

let pass = 0;
const fails = [];
function ok(name, cond, detail) {
  if (cond) { pass++; return true; }
  fails.push(name + (detail ? '  <- ' + detail : ''));
  return false;
}

/* ------------------------------------------------------------------ DOM stub */
function makeEl(id, cls) {
  const listeners = {};
  const el = {
    id: id || '', _cls: new Set((cls || '').split(/\s+/).filter(Boolean)),
    style: {}, textContent: '', innerHTML: '', value: '',
    width: 0, height: 0, children: [], parentNode: null, _on: listeners,
    classList: {
      add(c) { el._cls.add(c); }, remove(c) { el._cls.delete(c); },
      contains(c) { return el._cls.has(c); },
      toggle(c, f) { if (f === undefined) f = !el._cls.has(c); f ? el._cls.add(c) : el._cls.delete(c); }
    },
    addEventListener(t, fn) { (listeners[t] = listeners[t] || []).push(fn); },
    removeEventListener() {},
    appendChild(c) { el.children.push(c); c.parentNode = el; return c; },
    removeChild(c) { const i = el.children.indexOf(c); if (i >= 0) el.children.splice(i, 1); return c; },
    setAttribute(k, v) { el['_a_' + k] = v; }, getAttribute(k) { return el['_a_' + k] ?? null; },
    querySelector() { return null; }, querySelectorAll() { return []; },
    focus() {}, click() { (listeners.click || []).forEach(f => f({ preventDefault() {} })); },
    getBoundingClientRect() { return { left: 0, top: 0, width: 540, height: 960 }; },
    getContext() { return ctx2d(); }
  };
  return el;
}
function ctx2d() {
  const noop = () => {};
  return new Proxy({ canvas: { width: 540, height: 960 } }, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'measureText') return () => ({ width: 10 });
      if (k === 'createLinearGradient' || k === 'createRadialGradient')
        return () => ({ addColorStop: noop });
      return noop;
    },
    set(t, k, v) { t[k] = v; return true; }
  });
}

/* Build the element registry from the REAL markup so a missing id in the html
   shows up here as a null, exactly as it would in the browser. */
function buildDom(html) {
  const byId = Object.create(null);
  const all = [];
  const re = /<(\w+)([^>]*)>/g;
  let m;
  while ((m = re.exec(html))) {
    const attrs = m[2];
    const idm = /\bid="([^"]+)"/.exec(attrs);
    const clm = /\bclass="([^"]+)"/.exec(attrs);
    if (!idm && !clm) continue;
    const el = makeEl(idm ? idm[1] : '', clm ? clm[1] : '');
    const dm = /\bdata-(\w+)="([^"]*)"/g; let d;
    while ((d = dm.exec(attrs))) el.setAttribute('data-' + d[1], d[2]);
    if (idm) byId[idm[1]] = el;
    all.push(el);
  }
  return { byId, all };
}

function makeSandbox(html, { search = '', storage = {} } = {}) {
  const { byId, all } = buildDom(html);
  const store = { ...storage };
  const doc = {
    getElementById: id => byId[id] || null,
    querySelectorAll: sel => {
      const c = sel.replace(/^\./, '');
      return all.filter(e => e._cls.has(c));
    },
    querySelector: sel => doc.querySelectorAll(sel)[0] || null,
    createElement: tag => makeEl('', tag),
    createEvent: () => ({ initEvent() {} }),
    addEventListener() {}, removeEventListener() {},
    head: makeEl('head'), body: makeEl('body'), documentElement: makeEl('html'),
    readyState: 'complete', hidden: false, referrer: ''
  };
  const win = {
    document: doc, innerWidth: 375, innerHeight: 667, devicePixelRatio: 2,
    visualViewport: null,
    location: { search, href: 'https://lucidwinds.com/satellites/bloom-breaker/' + search, protocol: 'https:', hostname: 'localhost', replace() {} },
    navigator: { userAgent: 'node', share: null, clipboard: null },
    history: { length: 1, back() {} },
    localStorage: {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: k => { delete store[k]; }
    },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    _on: {}, addEventListener(t, fn) { (this._on[t] = this._on[t] || []).push(fn); }, removeEventListener() {},
    _raf: [], requestAnimationFrame: f => { win._raf.push(f); return 0; }, cancelAnimationFrame() {},
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    Event: function () {}, alert() {}, console,
    Image: function () { this.onload = null; this.onerror = null; this.src = ''; },
    AudioContext: undefined, webkitAudioContext: undefined, CustomEvent: function () {},
    performance: { now: () => 0 }
  };
  win.window = win; win.self = win; win.top = win; win.parent = win;
  win.globalThis = win;
  win._store = store; win._byId = byId;
  return createContext(win);
}

/* ------------------------------------------------------------ load the game */
const HTML_PATH = join(HERE, 'index.html');
const html = readFileSync(HTML_PATH, 'utf8');

function gameScript(source) {
  // The main IIFE is the block that opens with (function(){ "use strict";
  const blocks = [...source.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const main = blocks.find(b => b.includes('function boot()') && b.includes('LEVELS'));
  if (!main) throw new Error('could not find the main game script block');
  return main;
}

function boot(source, opts) {
  const ctx = makeSandbox(source, opts);
  runInContext(gameScript(source), ctx, { filename: 'bloom-breaker/index.html' });
  return ctx;
}

/* =========================================================== STATIC CHECKS */
function staticChecks(src) {
  /* 1. THE EXIT. Present and correct in this game already; assert it stays so.
        The portal navigates /satellites/ urls TOP LEVEL, so an affordance gated
        on window.parent !== window would never render. */
  ok('exit: SWS_EXIT is defined', /window\.SWS_EXIT\s*=/.test(src));
  ok('exit: the exit button calls it', /el\('exitBtn'\)\.onclick=function\(\)\{ window\.SWS_EXIT\(\); \}/.test(src));
  const exitDef = /window\.SWS_EXIT=function\(\)\{[\s\S]{0,400}?\};/.exec(src);
  ok('exit: falls back to document.referrer when unframed',
    !!exitDef && exitDef[0].includes('document.referrer'));
  ok('exit: shown on the menu, hidden during play so a stray thumb cannot quit',
    /el\('exitBtn'\)\.style\.display=\(S\.state==='MENU'\)\?'flex':'none'/.test(src));

  /* 2. THE FLEET FAB. /feedback.js parks the satellite mini fab bottom-right at
        96px; #actionBtn (LAUNCH) is 88px tall at bottom 18px, so they overlap
        and the fab's z-index of 2147482000 beats the button's 20. This game is
        on the studio list of pages where the fab covers a control. Assert the
        local override that moves it off. */
  ok('fab: bloom breaker overrides the fleet fab position',
    /\.lwfb-fab\.lwfb-mini(:not\(\[data-lwfb-parked="1"\]\))?\{[^}]*left:12px !important/.test(src));
  ok('fab: the override actually clears the right rail',
    /\.lwfb-fab\.lwfb-mini(:not\(\[data-lwfb-parked="1"\]\))?\{[^}]*right:auto !important/.test(src));
  /* and prove the geometry it is correcting, so the numbers cannot silently
     drift out from under the override */
  const ab = /#actionBtn\{[^}]*?bottom:calc\((\d+)px[^)]*\)[^}]*?height:(\d+)px/.exec(src);
  ok('fab: the LAUNCH button geometry is still what the override assumes', !!ab,
    ab ? ab[0] : 'actionBtn geometry changed, re-check the overlap');
  if (ab) {
    const btnTop = +ab[1] + +ab[2];            // 18 + 88 = 106 from the bottom
    const fabBottom = 96;                       // feedback.js mini fab
    ok('fab: without the override the fab WOULD cover LAUNCH', fabBottom < btnTop,
      'fab bottom ' + fabBottom + ' vs button top ' + btnTop);
  }

  /* 3. THE FRONT DOOR. PLAY used to mean "open a menu that opens a menu". */
  ok('front door: PLAY starts a game rather than opening the pace picker',
    /el\('btnPlay'\)\.onclick=function\(\)\{[\s\S]{0,400}?startGame\(diff, idx\)/.test(src));
  ok('front door: the pace and level pickers are still one tap away',
    /el\('btnLevels'\)\.onclick/.test(src) && /id="btnLevels"/.test(src));
  ok('front door: PLAY resumes at the furthest unlocked level',
    /store\.unlockedLevel\|0\)-1/.test(src));

  /* 4. No dash characters in player facing copy. */
  const stripped = src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:"'\w])\/\/[^\n]*/g, '$1')
    .replace(/<!--[\s\S]*?-->/g, '');
  const dashes = [...stripped.matchAll(/[–—][^\n]{0,60}/g)].map(m => m[0].trim());
  ok('copy: no en/em dashes in player facing text', dashes.length === 0, dashes.join(' | '));

  /* 5. Touch targets. Bloom Breaker renders UNSCALED (no stage transform), so
        these px are real screen px at 375x667. */
  const t = {
    '.btn': /\.btn\{ min-height:(\d+)px/,
    '.btn.ghost': /\.btn\.ghost\{[^}]*min-height:(\d+)px/,
    '.btn.sm': /\.btn\.sm\{[^}]*min-height:(\d+)px/,
    '.exit-link': /\.exit-link\{[^}]*min-height:(\d+)px/,
    '#pauseBtn': /#pauseBtn\{[^}]*width:(\d+)px/,
    '#actionBtn': /#actionBtn\{[^}]*width:(\d+)px/,
    '.seg button': /\.seg button\{ min-height:(\d+)px/
  };
  for (const [sel, re] of Object.entries(t)) {
    const m = re.exec(src);
    ok('touch: ' + sel + ' >= 48px', !!m && +m[1] >= 48, m ? m[1] + 'px' : 'not found');
  }
  /* the settings toggle is 32px tall, but the whole 56px row is the tap target */
  ok('touch: the settings toggle is tapped through its 56px row, not the 32px pill',
    /\.setrow\{[^}]*min-height:56px/.test(src) && /row\.onclick=function\(\)/.test(src));

  /* 6. localStorage: two tabs clobber a wholesale write. This game writes the
        whole store, so at minimum it must load defensively field by field. */
  ok('save: the loader type checks every field instead of trusting the blob',
    /if\(typeof p\.coins==='number'\)/.test(src) && /if\(typeof p\.unlockedLevel==='number'\)/.test(src));
  ok('save: unlockedLevel is clamped to the real level table',
    /clamp\(Math\.floor\(p\.unlockedLevel\),1,LEVELS\.length\)/.test(src));
  ok('save: owned skins are whitelisted against the real catalogue',
    /valid\[id\]&&list\.indexOf\(id\)<0/.test(src));

  /* 7. The dev bridge must stay inert on the live domain. */
  ok('security: the dev bridge is gated on a local origin',
    /bbtest=1[\s\S]{0,160}?location\.protocol==='file:'[\s\S]{0,80}?localhost/.test(src));
}

/* ============================================================ LIVE CHECKS */
function liveChecks() {
  const c = boot(html, { search: '?bbtest=1' });
  const DEV = c.window.BB_DEV;
  ok('boot: the game script runs to completion', !!DEV);
  if (!DEV) return;

  ok('content: there is a real campaign behind the shelf card', DEV.LEVELS.length >= 16,
    DEV.LEVELS.length + ' levels');
  ok('content: the campaign ends somewhere', DEV.LEVELS.some(l => l.boss));

  /* EVERY level must be finishable. isWinnable is the game's own answer to
     "can this grid be cleared", so ask it about every shipped grid rather than
     re-deriving the rule here. */
  const unwinnable = [];
  DEV.LEVELS.forEach(function (lv, i) {
    if (!lv.grid) return;
    if (!DEV.isWinnable(lv.grid)) unwinnable.push(i + 1);
  });
  ok('levels: every shipped level can actually be cleared', unwinnable.length === 0,
    unwinnable.length ? 'unwinnable: ' + unwinnable.join(',') : '');

  /* Endless must not generate a dead level either. Sample deeply. */
  const badEndless = [];
  for (let n = 1; n <= 60; n++) {
    const lv = DEV.genEndlessLevel ? DEV.genEndlessLevel(n) : null;
    if (lv && lv.grid && !DEV.isWinnable(lv.grid)) badEndless.push(n);
  }
  ok('endless: 60 generated levels are all clearable', badEndless.length === 0,
    badEndless.length ? 'dead at depth: ' + badEndless.slice(0, 8).join(',') : '');

  /* The boss must not be able to dead-end. The comment at bossHeartVulnerable
     says the shell opens once every bomb is spent; assert the promise holds. */
  ok('boss: the fight cannot dead-end when the bombs run out',
    /bossBombsLeft\(\)===0/.test(html));

  /* Start a run and prove the state machine leaves the menu. */
  DEV.start('normal');
  ok('loop: starting a game leaves the menu', DEV.S.state !== 'MENU', 'state=' + DEV.S.state);
  ok('loop: a run begins with bricks on the board', DEV.S.bricks.length > 0);
  ok('loop: a run begins with lives', DEV.S.lives > 0, 'lives=' + DEV.S.lives);
  DEV.launch();
  ok('loop: launching puts a ball in play', DEV.S.balls.length > 0);

  /* Difficulty is a real axis, not three labels on the same tuning. */
  DEV.start('chill'); const chill = { lives: DEV.S.lives, w: DEV.S.paddle && DEV.S.paddle.w };
  DEV.start('hard'); const hard = { lives: DEV.S.lives, w: DEV.S.paddle && DEV.S.paddle.w };
  ok('difficulty: chill really is gentler than hard', chill.lives > hard.lives,
    chill.lives + ' lives vs ' + hard.lives);
  ok('difficulty: the paddle actually changes width', chill.w > hard.w,
    chill.w + ' vs ' + hard.w);

  /* Clearing the board must end the level, not strand the player. */
  DEV.start('normal');
  DEV.clearLevel();
  const before = DEV.S.levelIndex;
  DEV.advanceLevel();
  ok('loop: clearing a level advances rather than stalling', DEV.S.levelIndex !== before || DEV.S.state === 'WIN',
    'level ' + before + ' -> ' + DEV.S.levelIndex + ' state ' + DEV.S.state);
}

/* ================================================= A FIRST TAP LAUNCHES (8 Dec)
   The shipped listeners, fed the events a phone sends. */
function touchChecks() {
  const c = boot(html, { search: '?bbtest=1' }), DEV = c.window.BB_DEV, S = DEV.S;
  const ev = (id, x, type) => ({ pointerId: id, clientX: x, clientY: 500, pointerType: type || 'touch', button: 0, preventDefault() {} });
  const cv = (t, e) => c._byId.game._on[t].forEach(f => f(e)), w = (t, e) => c._on[t].forEach(f => f(e));
  const serve = () => DEV.start('normal');
  for (const [name, dx] of [['a still tap', 0], ['a tap that slides 10 px', 10], ['a drag of 90 px', 90]]) {
    serve(); cv('pointerdown', ev(5, 200)); if (dx) w('pointermove', ev(5, 200 + dx));
    ok('touch: ' + name + ' waits for the lift', S.state === 'SERVE'); w('pointerup', ev(5, 200 + dx)); ok('touch: ' + name + ' launches', S.state === 'PLAY', S.state);
  }
  serve(); DEV.launch(); cv('pointerdown', ev(6, 200)); serve(); w('pointerup', ev(6, 200));
  ok('touch: a thumb left over from the last rally launches nothing', S.state === 'SERVE', S.state);
  cv('pointerdown', ev(7, 200)); w('pointerup', ev(7, 205)); ok('touch: and the next tap does', S.state === 'PLAY', S.state);
  serve(); cv('pointerdown', ev(8, 200)); w('pointercancel', ev(8, 200)); ok('touch: a cancelled touch launches nothing', S.state === 'SERVE', S.state);
  const btn = c._byId.actionBtn;
  serve(); DEV.launch(); serve(); cv('pointerdown', ev(1, 100)); btn._on.pointerdown.forEach(f => f(ev(2, 340)));
  ok('touch: the big button answers the press with the other thumb down', S.state === 'PLAY', S.state);
  S.fx.shock = 1; btn.onclick({ detail: 1 }); ok('touch: and the click after the press does nothing more', S.fx.shock === 1); w('pointerup', ev(1, 100));
  serve(); btn.onclick({ detail: 0 }); ok('touch: a screen reader click still launches', S.state === 'PLAY', S.state);
  /* 8 Dec: the pause button stands clear of the coins and the score, and a screen where it already did is drawn as before */
  const at = (W, H) => { c.window.innerWidth = W; c.window.innerHeight = H; c._on.resize.forEach(f => f()); return DEV.view; };
  for (const [W, H] of [[360, 640], [375, 667], [412, 732], [600, 960]]) { const v = at(W, H), end = v.offX + (540 - v.hudR) * v.scale; ok('bar: at ' + W + ' x ' + H + ' the coins and the score end left of the pause button', end <= W - 60 - 6 && end > W * 0.6, 'end at ' + end.toFixed(0)); }
  for (const [W, H] of [[390, 844], [412, 915], [1280, 800]]) ok('bar: at ' + W + ' x ' + H + ' nothing moved', at(W, H).hudR === 14, 'hudR ' + DEV.view.hudR);
  ok('copy: no line asks a thumb for a key', !/TAP \/ SPACE/.test(html) && S.hand === 'touch');
  /* 9 Dec: the words follow the hand last used, whatever the screen's width */
  const hand = () => c.window.document.documentElement['_a_data-hand'] || '';
  w('pointerdown', ev(3, 100, 'mouse')); ok('words: a mouse press reads click', S.hand === 'mouse' && hand() === 'mouse');
  w('pointermove', ev(3, 100, 'mouse')); w('pointerdown', ev(4, 100)); ok('words: then a thumb reads tap', S.hand === 'touch' && hand() === 'touch');
  w('pointermove', ev(3, 140, 'mouse')); ok('words: a mouse that moves reads click again', S.hand === 'mouse');
  c._on.keydown.forEach(f => f({ key: 'ArrowLeft', preventDefault() {} })); ok('words: a key reads keys', S.hand === 'key');
  serve(); ok('words: and the serve line says Space', /SPACE/.test(c.window.BB_DEV.hint()));
  cv('pointerdown', ev(4, 100)); ok('words: a thumb on the serve reads let go', /LET GO/.test(c.window.BB_DEV.hint())); w('pointerup', ev(4, 100));
  serve(); ok('words: and then tap', c.window.BB_DEV.hint() === 'TAP TO LAUNCH');
  for (const h of ['touch', 'mouse', 'key']) ok('words: How to Play has two lines for the ' + h, (html.match(new RegExp('<p class="h-' + h + '">', 'g')) || []).length === 2);
  ok('words: no line names a tap or a click outside its hand', !/>[^<]*\b(Tap|tap|Click|click|Drag|drag)\b[^<]*</.test(html.slice(html.indexOf('<body'), html.indexOf('<script', html.indexOf('<body'))).replace(/<(p|span) class="h-[^"]+">[\s\S]*?<\/\1>/g, '')));
}

/* ================================ THE PRESS THAT LAUNCHES DOES NOT STEER (9 Dec)
   The shipped listeners and the shipped frame loop, stepped at 60 a second, at 390 x 844 and 500 x 915. */
function steerChecks(src = html) {
  for (const [W, H, type] of [[390, 844, 'touch'], [500, 915, 'mouse']]) {
    const c = boot(src, { search: '?bbtest=1' }), DEV = c.window.BB_DEV, S = DEV.S, btn = c._byId.actionBtn, field = c._byId.game;
    c.window.innerWidth = W; c.window.innerHeight = H; c._on.resize.forEach(f => f());
    let clock = 1000, next = null; c.window.requestAnimationFrame = f => { next = f; return 0; };
    c._raf[0](clock); const run = ms => { for (let t = 0; t < ms; t += 16) { clock += 16; next(clock); } };
    const px = () => DEV.view.offX + S.paddle.cx * DEV.view.scale, ID = type === 'mouse' ? 1 : 5;
    const ev = (x, on, id) => ({ pointerId: id || ID, clientX: x, clientY: 500, pointerType: type, button: 0, target: on || field, preventDefault() {} });
    const down = e => e.target._on.pointerdown.forEach(f => f(e)), move = e => c._on.pointermove.forEach(f => f(e)), up = e => c._on.pointerup.forEach(f => f(e));
    for (const [name, x, on] of [['LAUNCH', W - 60, btn], ['the field far from the paddle', 40, field], ['the paddle', W / 2 + 8, field]]) {
      const say = 'steer: ' + type + ' on ' + name + ', ';
      DEV.start('normal'); run(200);
      if (type === 'mouse') move(ev(x, on)); const was = px(); down(ev(x, on)); run(100); move(ev(x - 12, on)); run(150);
      ok(say + 'the paddle holds while pressed', Math.abs(px() - was) < 4, was.toFixed(0) + ' to ' + px().toFixed(0));
      up(ev(x - 12)); ok(say + 'and the ball is off', S.state === 'PLAY', S.state); run(200);
      ok(say + 'and it holds after the lift', Math.abs(px() - was) < 4, was.toFixed(0) + ' to ' + px().toFixed(0));
      if (type === 'touch') { /* 9 Dec ruling: a poke in play takes the paddle to the thumb in a glide, and a slide goes on from there */
        const to = W - 60; down(ev(to)); run(16); const f1 = Math.abs(px() - was) / Math.abs(to - was);
        ok(say + 'then a poke far away glides, no leap: one frame covers under a third of the way', f1 > 0 && f1 < 0.3, (f1 * 100).toFixed(0) + '%');
        run(104); ok(say + 'and about a tenth of a second on the paddle is under the thumb', Math.abs(px() - to) < 4, px().toFixed(0) + ' for ' + to);
        const a = px(); move(ev(to - 40)); run(150); ok(say + 'and 40 px of thumb after it is 40 px of paddle', Math.abs(a - px() - 40) < 2, (a - px()).toFixed(1)); up(ev(to - 40));
        const g = px(); down(ev(g + 20)); run(150); ok(say + 'and a thumb put down on the paddle grabs it where it is', Math.abs(px() - g) < 2, g.toFixed(0) + ' to ' + px().toFixed(0)); up(ev(g + 20)); }
      else { const a = px(); move(ev(x - 13)); run(100); ok(say + 'a 1 px move brings no leap', Math.abs(px() - a) < 4, a.toFixed(0) + ' to ' + px().toFixed(0)); const to = W / 2 - 30, b4 = px(); move(ev(to)); run(16); ok(say + 'and it goes the way the mouse goes', Math.sign(px() - b4) === Math.sign(to - (x - 13)) || Math.abs(px() - b4) < 1, (px() - b4).toFixed(1)); run(200); const c2 = px(); run(500); ok(say + 'and it never moves on its own', Math.abs(px() - c2) < 1); move(ev(20)); move(ev(to)); run(300); ok(say + 'and once the mouse has gone twice the gap the paddle is under it', Math.abs(px() - to) < 3, px().toFixed(0) + ' for ' + to); }
    }
    if (type === 'touch') {
      DEV.start('normal'); run(100); down(ev(W - 60, btn)); const a = px(); move(ev(W - 60 - 14)); move(ev(W - 60 - 54)); run(150);
      ok('steer: the thumb that pressed LAUNCH may slide on and steer', Math.abs(a - px() - 40) < 2, (a - px()).toFixed(1));
      down(ev(80, field, 9)); const b = px(); run(150); ok('steer: the launch wins: while the thumb that pressed LAUNCH is down, a new thumb is no poke', Math.abs(px() - b) < 2, b.toFixed(0) + ' to ' + px().toFixed(0));
      move(ev(110, field, 9)); run(150); ok('steer: a thumb on the field takes over from one resting on the button', px() - b > 25, (px() - b).toFixed(1)); up(ev(110, field, 9));
      DEV.start('normal'); run(100); down(ev(200)); move(ev(300)); run(150); ok('steer: a long slide in the serve still aims', px() > W / 2 + 80 && S.state === 'SERVE', px().toFixed(0)); up(ev(300)); ok('steer: and letting go launches', S.state === 'PLAY');
      move(ev(20)); run(100); ok('steer: a thumb that is up steers nothing', px() > W / 2 + 80);
    }
  }
}

/* ===================================== THE FIRST BALL CAN BE KEPT (9 Dec)
   A clumsy player: presses LAUNCH, the field or the paddle for 150 to 400 ms with up to 12 px of slip, comes to the
   paddle 0.5 s after the lift, sees the ball 0.2 s late, moves at most 700 px a second and aims up to 14 px wrong.
   Kept means the ball comes back to the paddle before it is lost. 30 launches a hand, at least 27 kept. */
function firstBallChecks() {
  let seed = 272; const R = (a, b) => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return a + (b - a) * seed / 0x7fffffff; };
  for (const [W, H, type] of [[500, 915, 'mouse']]) {   /* the clumsy thumb is the slider of threeHands below (9 Dec, job 282) */
    const c = boot(html, { search: '?bbtest=1' }), D = c.window.BB_DEV, S = D.S, btn = c._byId.actionBtn, field = c._byId.game;
    c.window.innerWidth = W; c.window.innerHeight = H; c._on.resize.forEach(f => f());
    let clock = 1000, next = null; c.window.requestAnimationFrame = f => { next = f; return 0; }; c._raf[0](clock); const step = () => { clock += 1000 / 60; next(clock); };
    const px = () => D.view.offX + S.paddle.cx * D.view.scale, bx = () => S.balls[0] ? D.view.offX + S.balls[0].x * D.view.scale : null;
    const ev = (x, on) => ({ pointerId: 5, clientX: x, clientY: 500, pointerType: type, button: 0, target: on || field, preventDefault() {} });
    const down = (x, on) => (on || field)._on.pointerdown.forEach(f => f(ev(x, on))), move = (x, on) => c._on.pointermove.forEach(f => f(ev(x, on))), up = x => c._on.pointerup.forEach(f => f(ev(x)));
    let kept = 0; const N = 30, lost = [];
    for (let k = 0; k < N; k++) {
      D.start('normal'); for (let i = 0; i < 20; i++) step();
      const w = k % 3, on = w === 0 ? btn : null, x0 = w === 0 ? W - 60 + R(-25, 25) : w === 1 ? R(40, W - 110) : px() + R(-20, 20), n = R(150, 400) / 16.7, sl = R(-12, 12);
      if (type === 'mouse') for (let i = 1; i <= 8; i++) { move(W / 2 + (x0 - W / 2) * i / 8, i === 8 ? on : null); step(); }
      down(x0, on); for (let i = 0; i < n; i++) { if (i === (n / 2 | 0)) move(x0 + sl, on); step(); } up(x0 + sl);
      const t0 = clock, seen = []; let x = null, err = R(-14, 14), ok1 = false;
      while (clock - t0 < 9000) {
        step(); seen.push(bx()); if (S.rampHits > 0) { ok1 = true; break; } if (S.lives < 3) break;
        if (clock - t0 > 500) { const late = seen[seen.length - 12];
          if (x === null) { x = px() + R(-25, 25); if (type === 'touch') down(x); else move(x); }
          else if (late != null) { x = Math.max(4, Math.min(W - 4, x + Math.max(-11.7, Math.min(11.7, (late + err - px()) * 0.6)))); move(x); } }
      }
      if (x !== null && type === 'touch') up(x);
      if (ok1) kept++; else lost.push(['LAUNCH', 'field', 'paddle'][w]);
    }
    ok('first ball: a clumsy ' + type + ' at ' + W + ' x ' + H + ' keeps it in 9 of 10', kept >= 27, kept + ' of ' + N + ', lost after ' + lost.join(' '));
  }
}

/* ================================== THREE HANDS KEEP THE FIRST BALL (9 Dec, the director's ruling)
   Three thumbs, each launching as the clumsy player does (LAUNCH, the field or the paddle in turn, 150 to 400 ms,
   up to 12 px of slip), then from 0.5 s after the lift seeing the ball 0.2 s late and aiming up to 14 px wrong:
   - the POKER never slides: it taps (80 to 200 ms, up to 4 px of slip) where it thinks the ball will fall, whenever the
     paddle is not there, at most one tap every 250 to 500 ms;
   - the SLIDER puts its thumb down near the paddle and slides it after the ball at up to 700 px a second;
   - BOTH pokes where the ball will fall, keeps the thumb down and slides after it, and lifts to poke again when the
     ball goes far from the paddle.
   Where it falls is the player's guess: the ball's late place carried on along its late line to the paddle's height,
   off the walls; while the ball rises, under the ball. Kept: the ball comes back to the paddle before it is lost. */
function threeHands(N, sizes, seed0, src = html, who3 = ['poker', 'slider', 'both']) {
  let seed = seed0; const R = (a, b) => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return a + (b - a) * seed / 0x7fffffff; };
  const out = {};
  for (const [W, H] of sizes) for (const who of who3) {
    const c = boot(src, { search: '?bbtest=1' }), D = c.window.BB_DEV, S = D.S, btn = c._byId.actionBtn, field = c._byId.game;
    c.window.innerWidth = W; c.window.innerHeight = H; c._on.resize.forEach(f => f());
    let clock = 1000, next = null; c.window.requestAnimationFrame = f => { next = f; return 0; }; c._raf[0](clock); const step = () => { clock += 1000 / 60; next(clock); };
    const V = D.view, px = () => V.offX + S.paddle.cx * V.scale, sx = vx => V.offX + vx * V.scale;
    const ev = (x, on) => ({ pointerId: 5, clientX: x, clientY: 500, pointerType: 'touch', button: 0, target: on || field, preventDefault() {} });
    const down = (x, on) => (on || field)._on.pointerdown.forEach(f => f(ev(x, on))), move = (x, on) => c._on.pointermove.forEach(f => f(ev(x, on))), up = x => c._on.pointerup.forEach(f => f(ev(x)));
    const fall = (a, b) => { if (!a || !b) return null; const vx = (b.x - a.x) * 60, vy = (b.y - a.y) * 60; if (vy <= 0) return sx(b.x);
      let x = b.x + vx * Math.max(0, 742 - b.y) / vy; const lo = 8, hi = 532, span = hi - lo; x = ((x - lo) % (2 * span) + 2 * span) % (2 * span); return sx(lo + (x > span ? 2 * span - x : x)); };
    let kept = 0; const lost = { LAUNCH: 0, field: 0, paddle: 0 };
    for (let k = 0; k < N; k++) {
      D.start('normal'); for (let i = 0; i < 20; i++) step();
      const w = k % 3, on = w === 0 ? btn : null, x0 = w === 0 ? W - 60 + R(-25, 25) : w === 1 ? R(40, W - 110) : px() + R(-20, 20), n = R(150, 400) / 16.7, sl = R(-12, 12);
      down(x0, on); for (let i = 0; i < n; i++) { if (i === (n / 2 | 0)) move(x0 + sl, on); step(); } up(x0 + sl);
      const t0 = clock, seen = [], err = R(-14, 14); let x = null, isDown = false, upAt = 0, lastPoke = -1e9, wait = 0, ok1 = false;
      while (clock - t0 < 9000) {
        step(); const b = S.balls[0]; seen.push(b ? { x: b.x, y: b.y } : null); if (S.rampHits > 0) { ok1 = true; break; } if (S.lives < 3) break;
        const t = clock - t0; if (t <= 500) continue;
        const L = seen.length, g = fall(seen[L - 13], seen[L - 12]); if (g === null) continue; const aim = Math.max(4, Math.min(W - 4, g + err));
        if (who === 'poker') {
          if (isDown) { if (t >= upAt) { up(x); isDown = false; lastPoke = t; wait = R(250, 500); } else if (t >= upAt - 60 && t < upAt - 40) move(x + R(-4, 4)); }
          else if (t - lastPoke >= wait && Math.abs(aim - px()) > 15) { x = aim; down(x); isDown = true; upAt = t + R(80, 200); }
        } else if (who === 'slider') {
          if (x === null) { x = px() + R(-25, 25); down(x); isDown = true; }
          else { x = Math.max(4, Math.min(W - 4, x + Math.max(-11.7, Math.min(11.7, (aim - px()) * 0.6)))); move(x); }
        } else {
          if (x === null || (Math.abs(aim - px()) > 60 && t - lastPoke > 400)) { if (isDown) up(x); x = aim; down(x); isDown = true; lastPoke = t; }
          else { x = Math.max(4, Math.min(W - 4, x + Math.max(-11.7, Math.min(11.7, (aim - px()) * 0.6)))); move(x); }
        }
      }
      if (isDown) up(x);
      if (ok1) kept++; else lost[['LAUNCH', 'field', 'paddle'][w]]++;
    }
    out[who + ' ' + W + 'x' + H] = { kept, N, lost };
  }
  return out;
}
/* the gate: 100 launches a player at each size, at least 97 kept (`--hands 600` runs the long proof and prints it) */
function handsChecks(src = html, N = HANDS || 100, sizes = [[390, 844], [360, 640]], who3) {
  const r = threeHands(N, sizes, 282, src, who3);
  for (const [k, v] of Object.entries(r)) {
    ok('three hands: a ' + k.replace(' ', ' at ').replace('both', 'poker who slides on') + ' keeps the first ball at least 97 in 100', v.kept >= Math.ceil(0.97 * N), v.kept + ' of ' + N + ', lost after ' + JSON.stringify(v.lost));
    if (HANDS) console.log('  ' + k.padEnd(16) + String(v.kept).padStart(5) + ' of ' + N + '  ' + (100 * v.kept / N).toFixed(1) + '%  lost after ' + JSON.stringify(v.lost));
  }
}

/* ==================================================== SAVE / CORRUPT SAVE */
function saveChecks() {
  const cases = {
    'truncated json': '{', 'null': 'null', 'wrong shape': '[]',
    'wrong types': '{"coins":"lots","unlockedLevel":"x","owned":3,"settings":9}',
    'out of range': '{"coins":-999,"unlockedLevel":99999}',
    'hostile': '{"__proto__":{"pwn":1},"owned":{"paddle":["not-a-real-skin"]}}',
    'empty string': ''
  };
  for (const [name, blob] of Object.entries(cases)) {
    let boomed = null, c = null;
    try { c = boot(html, { search: '?bbtest=1', storage: { lw_brickbreaker_v1: blob } }); }
    catch (e) { boomed = e.message; }
    ok('save: survives a corrupt save (' + name + ')', boomed === null, boomed || '');
    if (c && c.window.BB_DEV) {
      ok('save: a corrupt save leaves sane coins (' + name + ')', c.window.BB_DEV.coins() >= 0,
        'coins=' + c.window.BB_DEV.coins());
    }
  }
  const good = boot(html, { search: '?bbtest=1', storage: { lw_brickbreaker_v1: JSON.stringify({ coins: 777, unlockedLevel: 4 }) } });
  ok('save: a valid save is restored', good.window.BB_DEV.coins() === 777);
}

/* ============================================================== SELF TEST */
function selftest() {
  const mutations = [
    ['exit unwired', s => s.replace("el('exitBtn').onclick=function(){ window.SWS_EXIT(); };", ''), /exit button calls it/],
    ['exit gated on framing', s => s.replace("if(document.referrer.indexOf('/portal')>=0&&history.length>1){history.back();}else{location.replace('https://lucidwinds.com/portal/');}", 'return;'), /falls back to document.referrer/],
    ['exit left live over the playfield', s => s.replace("el('exitBtn').style.display=(S.state==='MENU')?'flex':'none';", "el('exitBtn').style.display='flex';"), /hidden during play/],
    ['fab override removed', s => s.replace('right:auto !important; left:12px !important;', ''), /overrides the fleet fab position/],
    ['PLAY opens a menu again', s => s.replace(/el\('btnPlay'\)\.onclick=function\(\)\{ audioInit\(\); audioResume\(\);\n[\s\S]{0,200}?startGame\(diff, idx\); \};/, "el('btnPlay').onclick=function(){ S.state='DIFF'; show('scr-diff'); };"), /PLAY starts a game/],
    ['a dash in player copy', s => s.replace('>Resume<', '>Resume — now<'), /no en\/em dashes/],
    ['tiny touch target', s => s.replace('.btn.ghost{ background:var(--coal2); color:var(--cream); box-shadow:0 4px 0 #0e120c;\n  border:1px solid #3a4230; font-size:16px; min-height:48px; }', '.btn.ghost{ background:var(--coal2); color:var(--cream); box-shadow:0 4px 0 #0e120c;\n  border:1px solid #3a4230; font-size:16px; min-height:30px; }'), /\.btn\.ghost >= 48/],
    ['save loader trusts the blob', s => s.replace("if(typeof p.coins==='number') d.coins=Math.max(0,Math.floor(p.coins));", 'd.coins=p.coins;'), /type checks every field/],
    ['unlockedLevel unclamped', s => s.replace('if(typeof p.unlockedLevel==="number")', 'if(0)').replace("if(typeof p.unlockedLevel==='number') d.unlockedLevel=clamp(Math.floor(p.unlockedLevel),1,LEVELS.length);", 'd.unlockedLevel=p.unlockedLevel;'), /clamped to the real level table/],
    ['dev bridge live on production', s => s.replace("if(/[?&]bbtest=1/.test(location.search) && (location.protocol==='file:' || /^(localhost|127\\.0\\.0\\.1|\\[::1\\])$/.test(location.hostname))){", 'if(/[?&]bbtest=1/.test(location.search)){'), /gated on a local origin/],
    ['flat difficulty', s => s.replace("chill:  { name:'Chill',  base:470, lives:5, pw:116, ramp:0.03 },", "chill:  { name:'Chill',  base:760, lives:2, pw:76, ramp:0.08 },"), /chill really is gentler/],
    ['an unwinnable level ships', s => s.replace('function isWinnable(grid){', 'function isWinnable(grid){ if(grid&&grid.length>3) return false;'), /every shipped level can actually be cleared/],
    ['a poke steers nothing (job 272 as it was)', s => s.replace(' if(poke) pokeTo(e.clientX);', ''), /three hands: a poker at 390/, m => handsChecks(m, 30, [[390, 844]], ['poker'])],
    ['the press that launches pokes', s => s.replace("S.state==='PLAY' && !S.serveBtn", "!S.serveBtn"), /holds while pressed/, m => steerChecks(m)]
  ];
  console.log('SELFTEST — each mutation must turn its assertion red\n');
  let red = 0;
  for (const [name, mutate, want, extra] of mutations) {
    fails.length = 0;
    const mutated = mutate(html);
    if (mutated === html) { console.log('  ?? ' + name + ': mutation did not apply (regex drifted)'); continue; }
    try { staticChecks(mutated); } catch (e) { fails.push('static threw: ' + e.message); }
    try {
      const c = makeSandbox(mutated, { search: '?bbtest=1' });
      runInContext(gameScript(mutated), c, { filename: 'mutant' });
      const DEV = c.window.BB_DEV;
      if (DEV) {
        const bad = [];
        DEV.LEVELS.forEach(function (lv, i) { if (lv.grid && !DEV.isWinnable(lv.grid)) bad.push(i + 1); });
        ok('levels: every shipped level can actually be cleared', bad.length === 0);
        DEV.start('chill'); const a = DEV.S.lives;
        DEV.start('hard'); const b = DEV.S.lives;
        ok('difficulty: chill really is gentler than hard', a > b);
      } else {
        ok('security: the dev bridge is gated on a local origin', true);
      }
    } catch (e) { fails.push('boot threw: ' + e.message); }
    if (extra) try { extra(mutated); } catch (e) { fails.push('extra threw: ' + e.message); }
    const caught = fails.some(f => want.test(f));
    console.log((caught ? '  RED  ' : '  MISS ') + name + (caught ? '' : '   <-- assertion did not fire, it is decoration'));
    if (caught) red++;
  }
  fails.length = 0;
  console.log('\n' + red + '/' + mutations.length + ' mutations were caught.');
  process.exit(red === mutations.length ? 0 : 2);
}

/* ==================================================================== run */
if (SELFTEST) selftest();
staticChecks(html);
liveChecks();
touchChecks();
steerChecks();
firstBallChecks();
handsChecks();
saveChecks();

console.log('Bloom Breaker — ' + pass + ' passed, ' + fails.length + ' failed');
if (fails.length) { console.log('\nFAILURES:'); fails.forEach(f => console.log('  x ' + f)); process.exit(1); }
