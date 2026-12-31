/* TWO MEASURES ON ONE RULE. In the two doors where a pair is weighed, the bench holds a bare rule: ten divisions and no numbers. When
 * the child has answered, both numbers are put down on it, and as long as they stand in the same division that division is opened, so
 * that they are seen to part (0.125 lies just past 0.1), or to fall on and on and still stand on the same place (0.5 and 0.50).
 * After a wrong answer the ring is the child's: it waits at the left and each number comes down as the thumb passes its division.
 * Every place is read off the digits of the string, a whole number of thousandths of the slide; nothing here is a float (GA9). */
import { parse, add } from './decimal.js?v=20261229a';

const DEEPEST = 3;
/* the level a pair starts on: ones when either has a whole part, else tenths (the find door's own law) */
export const pairStart = (a, b) => (parse(a).whole > 0n || parse(b).whole > 0n ? 0 : 1);
/* the rule at this level that holds v: where it starts, and the division v lies in */
export function placeOf(v, level) {
  const p = parse(v), w = p.whole.toString();
  if (level === 0) return { from: '0', index: +w % 10 };
  const d = p.places.padEnd(6, '0');
  let from = w;
  for (let k = 1; k < level; k++) from = add(from, '0.' + '0'.repeat(k - 1) + d[k - 1]);
  return { from, index: d.charCodeAt(level - 1) - 48 };
}
/* how far along its rule, in thousandths of the ten divisions */
export function along(v, level) {
  const p = parse(v), all = p.whole.toString() + p.places.padEnd(8, '0'), cut = p.whole.toString().length + level;
  return level === 0 ? +((p.whole.toString() + p.places.padEnd(8, '0')).slice(0, 3)) * 1 : +all.slice(cut - 1, cut + 2);
}
/* the last level worth opening: where they part, or where the longer of two equal ones ends */
export function lastLevel(a, b) {
  const start = pairStart(a, b), longest = Math.max(parse(a).places.length, parse(b).places.length);
  let level = start;
  while (level < DEEPEST && level < Math.max(1, longest)) {
    const x = placeOf(a, level), y = placeOf(b, level);
    if (x.from !== y.from || x.index !== y.index) break;
    level++;
  }
  return level;
}

export function mountPair({ rule, needles, world, sfx, still }) {
  let a = null, b = null, level = 1, timer = 0, state = 'bare', at = 0, seen = [false, false], drag = null;
  const host = rule.host;
  const clear = () => { clearTimeout(timer); timer = 0; };
  const wait = (ms, f) => { clear(); timer = setTimeout(f, ms); };
  function place() {
    [a, b].forEach((v, k) => {
      const n = needles[k], here = placeOf(v, level).from === placeOf(a, level).from;
      n.style.left = 'calc(4% + ' + along(v, level) + ' * 0.092%)';
      n.classList.toggle('down', seen[k] && here);
    });
    host.classList.toggle('met', seen[0] && seen[1] && along(a, level) === along(b, level) && placeOf(a, level).from === placeOf(b, level).from);
  }
  function draw(marked) {
    const p = placeOf(a, level);
    rule.show(p.from, level, at, marked, state !== 'bare');
  }
  function bare(x, y) {
    world.skip();
    clear();
    a = x; b = y; level = pairStart(a, b); at = 0; seen = [false, false]; state = 'bare'; drag = null;
    host.classList.remove('mine', 'met', 'done');
    for (const n of needles) n.classList.remove('down');
    draw(false);
  }
  const together = () => { const x = placeOf(a, level), y = placeOf(b, level); return x.from === y.from && x.index === y.index; };
  function open() {
    const i = placeOf(a, level).index, m = rule.middle(i);
    at = i;
    level++;
    const next = level;
    seen = [false, false];
    for (const n of needles) n.classList.remove('down');
    at = placeOf(a, next).index;
    draw(false);
    sfx.play('fall');
    world.fall({ to: next, inward: true, x: m.x, y: m.y, box: m, at: i, end: () => drop() });
  }
  /* put both down; then on, if they still stand in one division and there is further to go */
  function drop() {
    seen = [true, true];
    place();
    sfx.play('pin');
    const more = level < lastLevel(a, b) && together();
    if (more) wait(still() ? 0 : 520, open); else finish();
  }
  function finish() {
    state = 'done';
    at = placeOf(a, level).index;
    draw(true);
    host.classList.remove('mine');
    host.classList.add('done');
  }
  function reveal(right) {
    if (still()) {
      state = 'shown'; level = lastLevel(a, b); seen = [true, true]; world.set(level); draw(false); place(); finish();
      return;
    }
    if (right) { state = 'shown'; draw(false); drop(); return; }
    /* the child's own hand: the ring waits, and if no thumb comes it goes by itself */
    state = 'mine'; at = 0;
    host.classList.add('mine');
    draw(false);
    wait(3200, walk);
  }
  function walk() { if (state !== 'mine') return; pass(at + 1); if (state === 'mine') wait(170, walk); }
  /* the ring goes to a division: each number whose division it has reached comes down */
  function pass(to) {
    const goal = Math.max(0, Math.min(9, to));
    if (goal !== at) { rule.pass(at, goal); sfx.play('tick', { rate: 1 + goal * 0.03 }); }
    at = goal;
    draw(false);
    let fresh = false;
    [a, b].forEach((v, k) => { if (!seen[k] && placeOf(v, level).index <= at) { seen[k] = true; fresh = true; } });
    if (fresh) { place(); sfx.play('pin'); }
    if (seen[0] && seen[1]) {
      state = 'shown';
      host.classList.remove('mine');
      if (level < lastLevel(a, b) && together()) wait(420, open); else finish();
    }
  }
  host.addEventListener('pointerdown', e => {
    if (state !== 'mine') return;
    clear();
    drag = e.pointerId;
    try { host.setPointerCapture(e.pointerId); } catch (err) { /* a made up touch has no capture */ }
    pass(Math.min(at + 1, rule.under(e.clientX)));
  });
  host.addEventListener('pointermove', e => { if (state === 'mine' && drag === e.pointerId) { const to = rule.under(e.clientX); while (state === 'mine' && at < to) pass(at + 1); if (state === 'mine' && to < at) pass(to); } });
  const up = e => { if (drag === e.pointerId) { drag = null; if (state === 'mine') wait(2600, walk); } };
  host.addEventListener('pointerup', up);
  host.addEventListener('pointercancel', up);
  return { bare, reveal, stop: clear, state: () => state, level: () => level };
}
