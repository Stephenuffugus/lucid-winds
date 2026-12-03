// The diary (M5 part 6): how throws go on this phone, counted by the page and kept on the phone (localStorage imago.diary.v1,
// tonight and the last seven nights). Never inside the simulation's state, never sent anywhere.
import { visitorCells, colOf, rowOf, cellAt } from '../sim/index.js';
const KEY = 'imago.diary.v1';
const blank = (key) => ({ key, drag: 0, tap: 0, hit: 0, near: 0, open: 0, back: 0, changed: 0, aims: [] });
export function makeDiary() {
  let all = [], cur = null;
  const sent = [], flying = new Map(); // throws sent but not yet seen; thrown Thing id -> way
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(v)) all = v.slice(-8); } catch (_) { all = []; }
  const keyOf = (S) => S.seed + ':' + S.night;
  const api = {
    open(S) {
      const k = keyOf(S);
      cur = all.find((n) => n.key === k);
      if (!cur) { cur = blank(k); all.push(cur); while (all.length > 8) all.shift(); } // tonight + the last seven
      sent.length = 0; flying.clear();
    },
    now: () => cur,
    all: () => all,
    sent(cmd, meta) { sent.push({ from: cmd.from, cell: cmd.roof ? -1 : cmd.cell, roof: !!cmd.roof, meta }); },
    putBack() { if (cur) cur.back++; },
    // after each tick: a throw event is matched to what the page sent; a landing is sorted into hit, just missed or open ground
    events(S, evs) {
      if (!cur) api.open(S);
      for (const e of evs) {
        if (e.t === 'throw') {
          const i = sent.findIndex((x) => x.from === e.from && x.roof === e.roof && (e.roof || x.cell === e.cell));
          if (i < 0) continue;
          const m = sent.splice(i, 1)[0].meta;
          cur[m.way === 'tap' ? 'tap' : 'drag']++;
          if (m.changed) cur.changed++;
          cur.aims.push(Math.round(m.aimMs)); if (cur.aims.length > 300) cur.aims.shift();
          flying.set(e.id, m.way);
        } else if (e.t === 'land' && !e.echo && flying.has(e.id)) {
          flying.delete(e.id);
          if (e.hits && e.hits.length) { cur.hit++; continue; }
          const tgt = e.roof ? -1 : e.target;
          let near = false;
          if (tgt >= 0) for (const vid of S.visitorIds) {
            const v = S.visitors[vid];
            if (v.state !== 'walk') continue;
            if (visitorCells(v).some((c) => Math.max(Math.abs(colOf(c) - colOf(tgt)), Math.abs(rowOf(c) - rowOf(tgt))) <= 1)) { near = true; break; }
          }
          cur[near ? 'near' : 'open']++;
        }
      }
      sent.length = 0; // a throw the rules refused at its tick is not counted
    },
    store() { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (_) {} },
    // the pause sheet's lines, plain words
    lines() {
      const c = cur || blank('');
      const n = c.drag + c.tap, mid = median(c.aims);
      const l1 = n ? 'Tonight: ' + n + (n === 1 ? ' throw' : ' throws') + ' (' + c.drag + ' dragged, ' + c.tap + ' tapped). ' + c.hit + ' hit, ' + c.near + ' just missed, ' + c.open + ' on open ground' + (flying.size ? ', ' + flying.size + ' still in the air.' : '.')
        : 'Tonight: no throws yet.';
      const l2 = c.back + ' put back. ' + c.changed + ' changed square as the finger lifted.' + (mid >= 0 ? ' Middle aim ' + (mid / 1000).toFixed(1) + ' s.' : '');
      const past = all.filter((x) => x !== c);
      const pn = past.reduce((a, x) => a + x.drag + x.tap, 0);
      const out = [l1, l2];
      if (pn) { const ph = past.reduce((a, x) => a + x.hit, 0), pm = past.reduce((a, x) => a + x.near, 0); out.push('Nights before: ' + pn + ' throws, ' + ph + ' hit, ' + pm + ' just missed.'); }
      return out;
    },
  };
  return api;
}
function median(a) { if (!a.length) return -1; const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; }
