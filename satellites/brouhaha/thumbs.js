/* The thumbs. Turns fingers on the glass into presses, and knows nothing about the fight.
   Right half: tap = light, hold = heavy. Left half: hold = block. Either half: a flick up, a flick down, a swipe at them or a swipe away.
   Everything is measured in time and distance, never in frames: a phone that draws 120 pictures a second must read a thumb exactly like one that draws 60.
   For as long as a press could still be a flick the starting point stays where the thumb came down, so a slow or a short flick still counts. */
export const FEEL = { flick: 20, lift: 12, hold: 165, still: 14, late: 235, up: 320, follow: 130, rest: 200, stall: 50 };
/* flick: pixels that make a flick while the thumb is down. lift: pixels that are enough if it lifts right away. hold: ms until a resting thumb on the right is a heavy.
   still: a thumb that has crept further than this by then gets until `late` to make up its mind. up: ms in which a flick up or down may come from a thumb that is blocking.
   follow: how fast the starting point drifts after a thumb that holds (ms). rest: ms after a swipe until a thumb still down on the left blocks again.
   stall: the most one picture may add to how long a thumb has rested. A picture that hangs for 200 ms says nothing about the thumb: its lift is still waiting in the queue, and without this a tap came out as a heavy */
/* g: el, spot(e) gives [x, y] in game pixels, middle() the x of the middle, inward() +1 if they stand to the right, live() false when nobody is fighting, now(), input */
export function makeThumbs(g) {
  const on = {}, { input } = g, all = () => Object.values(on);
  const blocks = () => all().some(h => h.left && !h.used), touches = () => all().some(h => !h.left && !h.used);
  /* which way, from how far it has come. Nothing if it has not come far enough */
  const way = (h, need) => { const dx = h.nx - h.x, dy = h.ny - h.y, ax = Math.abs(dx), ay = Math.abs(dy); if (Math.hypot(dx, dy) < need) return null; if (ax >= ay) return dx * (h.age < 250 ? h.way : g.inward()) > 0 ? 'medium' : 'back'; return dy < 0 ? 'up' : 'down'; };
  const fire = (h, k) => { h.used = true; h.free = 0; h.x = h.nx; h.y = h.ny; input.block = blocks(); input.touch = touches(); input.press = k; };
  const flick = (h, need) => { const k = way(h, need); if (!k || h.left && (k === 'up' || k === 'down') && h.age > FEEL.up) return false; fire(h, k); return true; };
  /* age is the finger's own time, from the moments the glass itself noted, so a late picture does not make a quick flick old. held is what the pictures have seen of a thumb that rests, and only that makes a heavy */
  const when = e => { const n = g.now(), s = e.timeStamp; return s > 0 && s <= n + 1 && n - s < 2000 ? s : n; }, at = (e, h) => { [h.nx, h.ny] = g.spot(e); h.age = when(e) - h.t; };
  g.el.addEventListener('pointerdown', e => { if (!g.live()) return; const [x, y] = g.spot(e), left = x < g.middle(); try { g.el.setPointerCapture(e.pointerId); } catch (q) { /* synthetic */ }
    on[e.pointerId] = { left, x, y, nx: x, ny: y, t: when(e), last: g.now(), age: 0, held: 0, used: false, free: 0, way: g.inward() }; if (left) input.block = true; else input.touch = true; });
  g.el.addEventListener('pointermove', e => { const h = on[e.pointerId]; if (!h) return; at(e, h); if (!h.used) flick(h, FEEL.flick); });
  const lift = e => { const h = on[e.pointerId]; if (!h) return; const up = e.type === 'pointerup'; if (up) at(e, h); delete on[e.pointerId];
    if (up && !h.used && !(h.age < 260 && flick(h, FEEL.lift)) && !h.left) input.press = 'light';
    input.block = blocks(); input.touch = touches(); if (!h.left) input.heavy = all().some(q => q.heavy); };
  g.el.addEventListener('pointerup', lift); g.el.addEventListener('pointercancel', lift); g.el.addEventListener('contextmenu', e => e.preventDefault());
  return {
    /* once a picture, after the moves of that picture are in */
    look(now) { for (const h of all()) { const dt = Math.max(0, now - h.last); h.last = Math.max(h.last, now); h.held += Math.min(dt, FEEL.stall); const far = Math.hypot(h.nx - h.x, h.ny - h.y);
        if (h.held > FEEL.hold) { const k = 1 - Math.exp(-dt / FEEL.follow); h.x += (h.nx - h.x) * k; h.y += (h.ny - h.y) * k; }   // a thumb that rests may creep: only a real flick from here on
        if (h.left) { if (h.used && (h.free += dt) > FEEL.rest) { h.used = false; h.t = now; h.held = 0; input.block = true; } }
        else if (!h.used && h.held > (far < FEEL.still ? FEEL.hold : FEEL.late)) { h.used = h.heavy = true; input.heavy = true; input.press = 'heavy'; } }
      input.touch = touches(); },
    clear() { for (const k in on) delete on[k]; input.block = input.heavy = input.touch = false; }
  };
}
