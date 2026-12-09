/* THE TALLY: the count, the finish and the first touch hand. One file, the same in all nine wordless games (Span, Yonder,
 * Crease, Brim, Glimpse, Notch, Hush, Tint, Gauge; the wordless nine, 3 Dec 2026). A copy lives in each game's own folder, so
 * each game stays whole on its own; change one, change all nine.
 *
 * A room opened from the hall of the nine (satellites/nine-rooms/, `?from=hall`) goes back to the hall instead (6 Dec 2026),
 * and shows a small door beside the gear that leads there at any time (8 Dec 2026). A room that starts a part played set
 * again asks first, in pictures; Span and Hush keep their place, so there the door just goes.
 *
 * Words never start here, but for the hall's two lines below (a screen reader's names for the door): they come in from the game's own COPY. Colours are the game's own tokens (--paper, --ink).
 * The tally keeps its own record under its own key, lw:<game>:tally, so the game's old save is never written by it: an old save
 * opens exactly as before, and a save with no tally starts the count at nought. The old save is read once, only to know a
 * player who has played here before (a collection, or a record the game kept), who is shown no teaching hand.
 *
 *   const tally = mountTally({ gameId, store, copy: { of, arcade }, total, scope, marks });   marks: squares, no numerals
 *   tally.solve()                 one more solved: the count moves at once and is kept
 *   tally.reset(total, scope)     a new set: nought of total
 *   tally.resume(scope)           what this device already solved of a set like this one, or 0
 *   tally.finish(host, { why })   the finish: "12 of 12" big at the top's middle (outside the game's end screen, which shows no
 *                                 number), the reason to come back and the way back to the arcade inside it
 *   tally.panel({ why, again, onAgain })   the same finish on a screen of its own, for a game whose set had no end screen
 *   showHand({ at, to })          a hand that taps `at`, or drags from `at` to `to`; gone at the first touch
 */
const STYLE = `
.wl-count { position: fixed; top: calc(8px + env(safe-area-inset-top, 0px)); left: 8px; z-index: 50; min-height: 48px;
  display: flex; align-items: center; padding: 0 12px; color: var(--ink); font-size: var(--type-16, 16px);
  font-variant-numeric: tabular-nums lining-nums; opacity: 0.78; pointer-events: none; white-space: nowrap; }
.wl-count[hidden] { display: none; }
/* at a finish the count grows to the top's middle: outside the end screen's frame, which in these games shows no number */
.wl-count.wl-big { left: 50%; transform: translateX(-50%); padding: 0 8px; font-size: var(--type-34, 34px); opacity: 1; }
/* marks: the count as a row of small squares, filled as the set is done, for a game that shows no numeral (Notch's N7) */
.wl-mark { display: inline-block; width: 8px; height: 8px; margin-right: 4px; box-sizing: border-box; border: 1.5px solid var(--ink); border-radius: 2px; }
.wl-mark.wl-on { background: var(--ink); }
.wl-count.wl-big .wl-mark { width: 14px; height: 14px; margin-right: 6px; border-width: 2px; }
.wl-why { margin: 0; max-width: 30ch; font-size: var(--type-16, 16px); color: var(--ink); opacity: 0.8; text-align: center; text-wrap: balance; }
.wl-arcade { min-height: 56px; }
.wl-finish { position: fixed; inset: 0; z-index: 26; background: var(--paper); display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 24px; padding-inline: 16px; }
.wl-finish[hidden] { display: none; }
.wl-again { min-width: 64px; min-height: 64px; font-size: var(--type-26, 26px); }
.wl-hand { position: fixed; left: 0; top: 0; z-index: 45; width: 0; height: 0; pointer-events: none; }
.wl-ring { position: absolute; left: -26px; top: -26px; width: 52px; height: 52px; border-radius: 12px; box-sizing: border-box;
  border: 3px solid var(--ink); opacity: 0; }
/* the way back to the hall, in the top strip left of the gear: clear of the count and of the puzzle */
.wl-home { position: fixed; top: calc(8px + env(safe-area-inset-top, 0px)); right: 64px; z-index: 50; width: 48px; height: 48px;
  min-width: 48px; display: inline-flex; align-items: center; justify-content: center; padding: 0; background: var(--paper); }
.wl-home[hidden] { display: none; }
.wl-ask { box-sizing: border-box; width: min(320px, calc(100vw - 32px)); padding: 24px 16px; color: var(--ink); background: var(--paper);
  border: 3px solid var(--ink); border-radius: 20px; text-align: center; }
.wl-ask::backdrop { background: rgba(0, 0, 0, 0.6); }
.wl-row { display: grid; gap: 4px; justify-content: center; }
.wl-row i { height: 14px; box-sizing: border-box; border: 2px solid var(--ink); border-radius: 3px; }
.wl-row i.wl-on { background: var(--ink); }
.wl-then { display: block; margin: 10px auto; }
.wl-pick { display: flex; justify-content: center; gap: 24px; margin-top: 24px; }
.wl-pick .lw-btn { width: 88px; height: 72px; display: inline-flex; align-items: center; justify-content: center; padding: 0; font-size: var(--type-26, 26px); }
.wl-finger { position: absolute; left: -23px; top: -3px; width: 50px; height: 60px; filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.35)); }
.wl-finger path { fill: var(--paper); stroke: var(--ink); stroke-width: 2.5; stroke-linejoin: round; }
`;
const FINGER = '<svg class="wl-finger" viewBox="0 0 40 48" aria-hidden="true"><path d="M15 6a4 4 0 0 1 8 0v15.5l1.6-.7a4 4 0 0 1 4.9 1.8l.4.9 1-.4a4 4 0 0 1 4.9 2.3l.3.9a4 4 0 0 1 2.4 3.7V37c0 5.5-4.5 9.5-10 9.5h-5.5c-3.2 0-5.6-1.4-7.3-3.9L4.5 31.5a3.6 3.6 0 0 1 5.6-4.5L15 31z"/></svg>';

/* opened from the hall: the one thing that changes is where the finish's way back goes, and what it says. Read once, from
   the address; every other way in is as it was. The line is here, not in nine COPY tables, so the rule is one file's. */
const HALL_BACK = 'Back to the hall';
const HALL_STAY = 'Keep playing';
/* the rooms that open a part played set where it was left (the hall's `keeps` says the same) */
const KEEPS = ['span', 'hush'];
const DOOR = '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d="M14 28V13a8 8 0 0 1 16 0v15zM9 10l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 17h3.4v3.4H17z" fill="currentColor"/></svg>';
const THEN = '<svg class="wl-then" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M12 3v17M5 13l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const fromHall = /[?&]from=hall(?=&|$)/.test(location.search);

let styled = false;
function style() {
  if (styled) return;
  styled = true;
  const s = document.createElement('style');
  s.textContent = STYLE;
  document.head.append(s);
}
const reduced = () => document.documentElement.classList.contains('lw-reduced-motion')
  || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

export function mountTally({ gameId, store, copy, total, scope, marks }) {
  style();
  const read = () => { const r = store.get(gameId, 'tally', null); return r && r.v === 1 ? r : null; };
  const kept = read() || {};
  let done = 0, N = total, SCOPE = scope || '', ever = kept.ever | 0, sets = kept.sets | 0, sec = null;
  const old = store.get(gameId, 'save', null);
  const kept1 = v => (Array.isArray(v) ? v.length > 0 : v && typeof v === 'object' ? Object.keys(v).length > 0 : typeof v === 'string');
  if (!ever && old && ((Array.isArray(old.collect) && old.collect.length > 0) || Object.keys(old.adapt || {}).some(k => kept1(old.adapt[k])))) ever = 1;
  const el = document.createElement('div');
  el.className = 'wl-count';
  el.setAttribute('aria-live', 'polite');
  document.body.append(el);
  /* the count as words and numerals, or with `marks` as N small squares, `shown` of them filled */
  const paint = shown => {
    if (!marks) { el.textContent = shown + copy.of + N; return; }
    el.textContent = '';
    for (let i = 0; i < N; i++) { const m = document.createElement('i'); m.className = i < shown ? 'wl-mark wl-on' : 'wl-mark'; el.append(m); }
  };
  const draw = () => { paint(done); el.dataset.done = String(done); el.dataset.total = String(N); };
  /* the door asks only when leaving would lose something: a room that does not keep its place, with a puzzle counted */
  const home = wayBack(() => (KEEPS.indexOf(gameId) < 0 && done > 0 ? { done, total: N } : null));
  /* a finish has its own way back, and its big count needs the top strip */
  const door = on => { if (home) home.hidden = !on; };
  if (marks) el.setAttribute('aria-hidden', 'true');
  const save = () => store.set(gameId, 'tally', { v: 1, scope: SCOPE, done, total: N, ever, sets });
  draw();
  const api = {
    el,
    get done() { return done; },
    get total() { return N; },
    /* never solved one here before: the hand shows on puzzle one */
    get fresh() { return ever === 0; },
    resume(s) { const r = read(); return r && r.scope === (s || SCOPE) && r.total === N && r.done > 0 && r.done < N ? r.done : 0; },
    set(n) { const was = done; done = Math.max(0, Math.min(N, n)); if (done > was) ever += done - was; draw(); save(); },
    solve() { if (done < N) { done++; ever++; if (done === N) sets++; } draw(); save(); },
    reset(t, s) { if (t) N = t; if (s !== undefined) SCOPE = s; done = 0; el.hidden = false; el.classList.remove('wl-big'); door(true); draw(); save(); },
    show(on) { el.hidden = !on; },
    /* an end screen shown again for another reason (a race, say) goes back to how the game made it */
    clear(host) { host.querySelectorAll('.wl-done, .wl-why, .wl-arcade').forEach(n => n.remove()); el.classList.remove('wl-big'); door(true); draw(); },
    /* the finish, into the game's own end screen: what was done at the top, the reason to come back over the game's own
       go on button, the way back to the arcade under it */
    finish(host, { why, before } = {}) {
      host.querySelectorAll('.wl-done, .wl-why, .wl-arcade').forEach(n => n.remove());
      /* what was done, big, at the top's middle until the next set */
      el.hidden = false;
      el.classList.add('wl-big');
      door(false);
      paint(N);
      const go = before || null;
      if (why) {
        const p = document.createElement('p');
        p.className = 'wl-why';
        p.textContent = why;
        if (go && go.parentNode) go.parentNode.insertBefore(p, go); else host.append(p);
      }
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lw-btn wl-arcade';
      b.textContent = fromHall ? HALL_BACK : copy.arcade;
      b.addEventListener('click', fromHall ? toHall : toArcade);
      if (go && go.parentNode) go.parentNode.insertBefore(b, go.nextSibling); else host.append(b);
      return b;
    },
    /* the finish on a screen of its own, in the game's paper and ink, for a game whose set had no end screen: its go on
       button starts the next set (onAgain) with the count back at nought */
    panel({ why, again, onAgain, byKey }) {
      if (!sec) {
        sec = document.createElement('section');
        sec.className = 'wl-finish';
        sec.hidden = true;
        const go = document.createElement('button');
        go.type = 'button';
        go.className = 'lw-btn wl-again';
        go.innerHTML = '&#9654;';
        sec.append(go);
        document.body.append(sec);
        go.addEventListener('click', () => { sec.hidden = true; api.reset(); if (sec.onAgain) sec.onAgain(); });
      }
      const go = sec.querySelector('.wl-again');
      go.setAttribute('aria-label', again);
      sec.onAgain = onAgain;
      api.finish(sec, { why, before: go });
      sec.hidden = false;
      if (byKey) go.focus();
      return sec;
    },
    get open() { return !!(sec && !sec.hidden); }
  };
  return api;
}

/* back to the hall: the page it was left on when that is where we came from, else its address (framed or not) */
export function toHall() {
  if (document.referrer.indexOf('/nine-rooms/') >= 0 && history.length > 1) history.back();
  else location.replace(new URL('../nine-rooms/', import.meta.url).href);
}

/* the door to the hall, only for a room opened from it. `lost()` gives { done, total } when leaving would lose the set,
   and then it asks once: the count filled, an arrow, the count empty; go on playing, or the door */
export function wayBack(lost) {
  if (!fromHall) return null;
  style();
  const button = (cls, name, html) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lw-btn ' + cls;
    b.setAttribute('aria-label', name);
    b.innerHTML = html;
    return b;
  };
  const home = button('wl-home', HALL_BACK, DOOR);
  let ask = null;
  const row = (n, on) => {
    const r = document.createElement('div');
    r.className = 'wl-row';
    r.setAttribute('aria-hidden', 'true');
    /* two even rows, ten across at most */
    r.style.gridTemplateColumns = 'repeat(' + Math.min(10, Math.ceil(n / 2)) + ', 14px)';
    for (let i = 0; i < n; i++) { const m = document.createElement('i'); if (i < on) m.className = 'wl-on'; r.append(m); }
    return r;
  };
  home.addEventListener('click', () => {
    const l = lost && lost();
    if (!l) { toHall(); return; }
    if (!ask) {
      ask = document.createElement('dialog');
      ask.className = 'wl-ask';
      ask.setAttribute('aria-label', HALL_BACK);
      /* a key pressed here answers the question, not the puzzle behind it */
      ask.addEventListener('keydown', e => e.stopPropagation());
      document.body.append(ask);
    }
    const pick = document.createElement('div');
    pick.className = 'wl-pick';
    const stay = button('wl-stay', HALL_STAY, '&#9654;'), go = button('wl-leave', HALL_BACK, DOOR);
    stay.addEventListener('click', () => ask.close());
    go.addEventListener('click', () => { ask.close(); toHall(); });
    pick.append(stay, go);
    const arrow = document.createElement('div');
    arrow.innerHTML = THEN;
    ask.replaceChildren(row(l.total, l.done), arrow, row(l.total, 0), pick);
    ask.showModal();
  });
  document.body.append(home);
  return home;
}

/* the way back, the fleet's own: a frame asks the arcade to close it; a page the arcade opened goes back to it */
export function toArcade() {
  let framed = false;
  try { framed = window.parent !== window; } catch (e) { framed = true; }
  if (framed) { try { window.parent.postMessage({ sws: 'close' }, '*'); } catch (e) { /* nothing to close */ } return; }
  if (document.referrer.indexOf('/portal') >= 0 && history.length > 1) history.back();
  else location.replace('/portal/');
}

/* a point on the screen: an element's centre, or { el, x, y } fractions across it, or a function giving { x, y } */
function pointOf(p) {
  if (typeof p === 'function') return p();
  const node = p && p.el ? p.el : p;
  const r = node.getBoundingClientRect();
  const fx = p && p.el && p.x !== undefined ? p.x : 0.5, fy = p && p.el && p.y !== undefined ? p.y : 0.5;
  return { x: r.left + r.width * fx, y: r.top + r.height * fy };
}

/* the hand: its fingertip on `at`, tapping; with `to`, pressing at `at` and sliding to `to`; with `still`, at rest, for a game
   whose screen must not move while a child decides (Glimpse's GL3). Gone at the first touch anywhere
   but the settings (a press or a click), at a key, or at remove(). */
export function showHand({ at, to, still }) {
  style();
  const box = document.createElement('div');
  box.className = 'wl-hand';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<div class="wl-ring"></div>' + FINGER;
  document.body.append(box);
  const ring = box.firstChild, finger = box.lastChild;
  let anims = [], gone = false;
  const place = () => {
    anims.forEach(a => a.cancel());
    anims = [];
    const a = pointOf(at), b = to ? pointOf(to) : a;
    box.style.transform = 'translate(' + a.x + 'px, ' + a.y + 'px)';
    if (still || reduced()) { ring.style.opacity = '0.6'; return; }
    if (!to) {
      anims.push(finger.animate([{ transform: 'translate(6px, 14px)' }, { transform: 'translate(0, 0)', offset: 0.45 },
        { transform: 'translate(0, 0)', offset: 0.6 }, { transform: 'translate(6px, 14px)' }], { duration: 1400, iterations: Infinity }));
      anims.push(ring.animate([{ opacity: 0, transform: 'scale(0.5)' }, { opacity: 0, transform: 'scale(0.5)', offset: 0.45 },
        { opacity: 0.7, transform: 'scale(0.8)', offset: 0.55 }, { opacity: 0, transform: 'scale(1.3)' }], { duration: 1400, iterations: Infinity }));
    } else {
      const dx = b.x - a.x, dy = b.y - a.y;
      anims.push(box.animate([
        { transform: 'translate(' + a.x + 'px, ' + a.y + 'px)', opacity: 0 },
        { transform: 'translate(' + a.x + 'px, ' + a.y + 'px)', opacity: 1, offset: 0.12 },
        { transform: 'translate(' + a.x + 'px, ' + a.y + 'px)', opacity: 1, offset: 0.25 },
        { transform: 'translate(' + (a.x + dx) + 'px, ' + (a.y + dy) + 'px)', opacity: 1, offset: 0.7 },
        { transform: 'translate(' + (a.x + dx) + 'px, ' + (a.y + dy) + 'px)', opacity: 0 }
      ], { duration: 2200, iterations: Infinity, easing: 'ease-in-out' }));
      anims.push(ring.animate([{ opacity: 0 }, { opacity: 0.7, offset: 0.2 }, { opacity: 0.7, offset: 0.7 }, { opacity: 0 }],
        { duration: 2200, iterations: Infinity }));
    }
  };
  const remove = () => {
    if (gone) return;
    gone = true;
    anims.forEach(a => a.cancel());
    /* hidden, never taken out: a game that counts its own elements (Gauge's GA4) sees the same document after the touch */
    box.style.display = 'none';
    window.removeEventListener('pointerdown', onDown, true);
    window.removeEventListener('click', onDown, true);
    window.removeEventListener('keydown', remove, true);
    window.removeEventListener('resize', place);
  };
  const onDown = e => { if (!(e.target && e.target.closest && e.target.closest('.lw-settings-open, .lw-settings, .wl-home, .wl-ask'))) remove(); };
  place();
  /* the touch that opened puzzle one is over before the hand is listening */
  setTimeout(() => {
    if (gone) return;
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('click', onDown, true);
    window.addEventListener('keydown', remove, true);
    window.addEventListener('resize', place);
  }, 0);
  return { remove, place, get gone() { return gone; } };
}
