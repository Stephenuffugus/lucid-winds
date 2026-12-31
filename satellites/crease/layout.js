/* Where everything stands, from the window's size alone. Upright and sideways are two pictures of one loft (tools/loft.py),
 * each standing on the bottom of the screen; the table's back edge in them is where the ribbon's room ends.
 */
import { pixels } from './art.js?v=20261229a';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

export function measure() {
  const vv = window.visualViewport, vw = vv ? vv.width : innerWidth, vh = vv ? vv.height : innerHeight, side = vw > vh * 1.05;
  const s = side ? Math.max(vw / 915, vh / 515) : Math.max(vw / 412, vh / 915);
  const u = side ? clamp(Math.min(vw / 915, vh / 412), 0.8, 1.75) : clamp(Math.min(vw / 412, vh / 780), 0.72, 1.6);
  const table = vh - (side ? 108 : 247) * s, sea = vh - (side ? 150 : 315) * s;
  const h = Math.round((side ? 82 : 112) * u), mid = side ? table * 0.62 : table * 0.675, top = Math.round(mid - h / 2), peg = 78 * u;
  const lane = vw < 360 ? 28 : 25, left = side ? Math.round(178 * u) : lane, right = side ? Math.round(40 * u) : lane;
  const room = top - peg - 62, fs = side ? Math.min(84 * u, (table - 70) / 2.5) : clamp(room * 0.8 / 2.2, 34, 92 * u);
  const size = side ? 92 * u : Math.min(142 * u, room * 0.92, vw * 0.38);
  const kx = side ? vw - 190 * u : vw - size * 0.62 - 6, ky = side ? 46 * u : 62 + size * 0.5, pt = top - peg;
  const fr = side ? left : 24 + fs * 1.15;
  const tail = side
    ? f => [f, [f[0] - 40 * u, f[1] + 26 * u], [left + 190 * u, pt - 44 * u], [left + 6 * u, pt - 10 * u]]
    : room > 190
      ? f => [f, [f[0] - size * 0.1, f[1] + size * 0.62], [vw * 0.42, pt - size * 0.72], [vw * 0.13, pt - 20 * u]]
      : f => [f, [f[0] - size * 0.1, f[1] + size * 0.4], [fr + 60 * u, pt + 6], [fr + 12, pt - 26 * u]];
  return { t0: side ? left + 14 * u : 36, t1: vw - (side ? right + 14 * u : 36), vw, vh, side, s, u, table, sea, h, top, peg, left, right, fs, d: pixels(), air: Math.round(top + 10), bow: (side ? 25 : 28) * u,
    k: { x: kx, y: ky, size }, tie: side ? [vw - 60 * u, pt + 6 * u] : [vw - 12, pt + 20 * u], tail, home: side ? [kx, ky + 20 * u, size] : [vw - size * 0.5 - 4, Math.max(ky, top - size * 0.53 - 10 * u), size * 0.84], far: side ? 0 : sea - size * 1.4 };
}

/* the same numbers for the page's own CSS */
export function apply(m) {
  const r = document.documentElement.style, px = (k, v) => r.setProperty('--' + k, v.toFixed(2) + 'px');
  px('table', m.table); px('sea', m.sea); px('rib-top', m.top); px('rib-h', m.h); px('peg', m.peg); px('lane-l', m.left); px('lane-r', m.right); px('fs', m.fs); px('deep', m.vh - m.table);
  r.setProperty('--u', String(m.u)); r.setProperty('--s', String(m.s));
  document.body.classList.toggle('side', m.side);
}
