/* THE LIT PLACE, TEN TIMES CLOSER EACH TIME. Four worlds, one for each level of the rule, all built once: a twig with a snail (ones), a
 * moss cushion with a red mite (tenths), moss leaves with their cells and a rotifer (hundredths), diatoms (thousandths). Between two
 * of them there is only one move: the fall. The next world comes up through the loupe from a blur to a sharp picture, the ring goes
 * past the eye, and the two ticks part to let ten new ones stand where the gap was. Backing out is the same fall upward. */
export const FEEL = Object.freeze({
  fall: 620,          /* the whole fall, in milliseconds: always under 700, and a tap ends it at once */
  settle: 180,        /* the ticks and labels come up over this at the end */
  near: 0.4,          /* how small the next world stands in the loupe */
  past: 4.2,          /* how large the old one grows as it goes by */
  drift: 1.1          /* how far the picture slides as the ring moves one division, in the hundred of the screen */
});
const EASE = 'cubic-bezier(.55,.02,.2,1)';

export function mountWorld({ host, ring, ghost, still }) {
  const levels = [...host.querySelectorAll('.lvl')];
  let now = 0, playing = [], frame = 0, onEnd = null, net = 0;
  const g = ghost.getContext('2d');

  function settle(level) {
    now = level;
    levels.forEach((l, i) => l.classList.toggle('on', i === level));
    document.body.dataset.level = String(level);
  }
  function clearGhost() { cancelAnimationFrame(frame); frame = 0; g.clearRect(0, 0, ghost.width, ghost.height); }
  function skip() {
    if (!playing.length && !frame) return;
    for (const a of playing) a.cancel();
    playing = [];
    for (const l of levels) l.style.zIndex = '';
    clearGhost();
    const f = onEnd; onEnd = null;
    settle(now);
    document.body.classList.remove('falling');
    if (f) f();
  }

  /* the ticks as one unbroken zoom about the opened division: s is the size of a division of the old rule, from one to ten */
  function ticksFall(box, at, inward, ms) {
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, top = box.top - 14, H = box.tall + 28;
    if (ghost.width !== Math.round(W * dpr) || ghost.height !== Math.round(H * dpr)) { ghost.width = Math.round(W * dpr); ghost.height = Math.round(H * dpr); }
    ghost.style.top = top + 'px';
    ghost.style.height = H + 'px';
    const t0 = performance.now(), fix = at * 10 / 9, step = box.span / 10, mid = H / 2;
    const draw = t => {
      const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, p = inward ? e : 1 - e, s = Math.pow(10, p);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      const at1 = u => box.left + (fix + (u - fix) * s) * step;
      const put = (x, tall, a, w) => {
        if (x < -20 || x > W + 20 || a <= 0.01) return;
        g.fillStyle = 'rgba(127,227,255,' + (a * 0.22) + ')'; g.fillRect(x - w * 2.5, mid - tall / 2, w * 5, tall);
        g.fillStyle = 'rgba(255,246,218,' + a + ')'; g.fillRect(x - w / 2, mid - tall / 2, w, tall);
      };
      for (let i = 0; i <= 10; i++) put(at1(i), box.tall * (1 + 0.35 * p), i === at || i === at + 1 ? 1 : 1 - p, 2.5 + 2 * p * (1 - p) * 4);
      for (let j = 1; j < 10; j++) put(at1(at + j / 10), box.tall * (0.25 + 0.75 * p), p, 1 + 1.5 * p);
      if (k < 1) frame = requestAnimationFrame(draw); else frame = 0;
    };
    frame = requestAnimationFrame(draw);
  }

  return {
    level: () => now,
    busy: () => playing.length > 0,
    skip,
    set(level) { skip(); settle(level); },
    /* the picture slides a little against the rule as the ring goes along it, so the glass is felt */
    slide(at) { host.style.setProperty('--slide', ((4.5 - at) * FEEL.drift) + '%'); },
    /* fall({ to, inward, x, y, box, at, end }) */
    fall({ to, inward, x, y, box, at, end, ms = FEEL.fall }) {
      skip();
      const from = now;
      if (still() || from === to) { settle(to); if (end) end(); return; }
      now = to;
      onEnd = end || null;
      document.body.classList.add('falling');
      document.body.dataset.level = String(to);
      const A = levels[from], B = levels[to], near = inward ? B : A, far = inward ? A : B;
      const origin = x + 'px ' + y + 'px', r0 = 43, big = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
      for (const l of levels) l.classList.toggle('on', l === A || l === B);
      near.style.zIndex = '2'; far.style.zIndex = '1';
      const opt = { duration: ms, easing: EASE, fill: 'both', direction: inward ? 'normal' : 'reverse' };
      const list = [
        near.animate([{ clipPath: 'circle(' + r0 + 'px at ' + origin + ')', opacity: 0.2 }, { opacity: 1, offset: 0.25 }, { clipPath: 'circle(' + big + 'px at ' + origin + ')', opacity: 1 }], opt),
        near.firstElementChild.animate([{ transform: 'scale(' + FEEL.near + ')', transformOrigin: origin }, { transform: 'scale(1)', transformOrigin: origin }], opt),
        near.firstElementChild.animate([{ opacity: 1 }, { opacity: 0.9, offset: 0.55 }, { opacity: 0 }], Object.assign({ pseudoElement: '::after' }, opt)),
        near.querySelector('.soft').animate([{ opacity: 1 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], opt),
        far.firstElementChild.animate([{ transform: 'scale(1)', transformOrigin: origin }, { transform: 'scale(' + FEEL.past + ')', transformOrigin: origin }], opt),
        far.querySelector('.soft').animate([{ opacity: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 1 }], opt)
      ];
      if (ring) list.push(ring.animate([
        { transform: 'translate(' + x + 'px,' + y + 'px) scale(1)', opacity: 1 }, { opacity: 1, offset: 0.8 },
        { transform: 'translate(' + x + 'px,' + y + 'px) scale(' + big / 43 + ')', opacity: 0 }], opt));
      playing = list;
      if (box) ticksFall(box, at, inward, ms);
      const mine = list;
      clearTimeout(net); net = setTimeout(() => { if (playing === mine) skip(); }, ms + 120);
      list[0].onfinish = () => { if (playing === mine) skip(); };
    }
  };
}
