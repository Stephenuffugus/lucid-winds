// Animations come from the simulation's events. The simulation never waits for them.
import { FAMS } from '../sim/index.js';
export function makeAnim() {
  return { become: new Map(), wobble: new Map(), rings: [], glow: new Map(), shake: null, stub: new Map(), hands: [], firstHomeSeen: false, firstKnockAt: 0, bigGlow: -1, presses: [] };
}
const BECOME_MS = 320;
export const PRESS_MS = 333;
export function feed(A, S, events, now) {
  for (const e of events) {
    if (e.t === 'become') {
      const t = S.things[e.id];
      const fromFam = FAMS.indexOf(e.from) >= 0;
      const old = { fam: fromFam && !e.fixture ? e.from : t.fam, variant: '', lineage: t.lineage.slice(0, -1), traits: t.traits, mark: t.mark,
        fix: fromFam ? null : { kind: e.from, cells: [t.cell] } };
      if (!old.lineage.length) old.lineage = t.lineage.slice(0, 1);
      if (old.fam === 'Walker' || old.lineage[old.lineage.length - 1]) old.variant = old.lineage[old.lineage.length - 1][1] || '';
      if (old.fix && old.fix.kind === 'Something Else') old.fix = null;
      A.become.set(e.id, { old, t0: now });
    } else if (e.t === 'lay') { A.wobble.set(e.visitor, now); A.rings.push({ cell: e.cell, t0: now, soft: true }); }
    else if (e.t === 'land') { if (e.cell >= 0) A.rings.push({ cell: e.target !== undefined ? e.target : e.cell, t0: now }); }
    else if (e.t === 'home') {
      A.glow.set(e.slot, now);
      if (!A.firstHomeSeen) { A.firstHomeSeen = true; A.bigGlow = e.slot; }
    } else if (e.t === 'knock') { if (!A.firstKnockAt) A.firstKnockAt = now; }
    else if (e.t === 'stub') A.stub.set(e.id, now);
    else if (e.t === 'press') A.presses.push({ cell: e.cell, t0: now }); // M6a: the fingertip comes down for a third of a second
    else if (e.t === 'roomTurn') A.turnedAt = now; // night seven: the Landlord sat at the table (the 3D window turns the room before the card)
    else if (e.t === 'hand') A.hands.push({ cell: e.cell, roof: e.roof, from: e.tick, at: e.at, rehearsal: e.rehearsal });
  }
  A.rings = A.rings.filter((r) => now - r.t0 < 600);
  A.presses = (A.presses || []).filter((r) => now - r.t0 < PRESS_MS);
  A.hands = A.hands.filter((h) => S.tick <= h.at && S.tick >= h.from);
}
export function becomeP(A, id, now) {
  const b = A.become.get(id);
  if (!b) return null;
  const p = (now - b.t0) / BECOME_MS;
  if (p >= 1) { A.become.delete(id); return null; }
  return { old: b.old, p };
}
export const wobbleOf = (A, vid, now) => { const t = A.wobble.get(vid); if (!t) return 0; const p = (now - t) / 400; return p >= 1 ? 0 : 1 - p; };
export const glowOf = (A, slot, now) => { const t = A.glow.get(slot); if (!t) return 0; const dur = slot === A.bigGlow ? 2400 : 900; const p = (now - t) / dur; return p >= 1 ? 0 : 1 - p; };
export const stubOf = (A, id, now) => { const t = A.stub.get(id); if (!t) return 0; const p = (now - t) / 700; return p >= 1 ? 0 : 1 - p; };
export function shake(A, kind, idx, now) { A.shake = { kind, idx, t0: now }; }
export function shakeOf(A, kind, idx, now) {
  const s = A.shake;
  if (!s || s.kind !== kind || s.idx !== idx) return 0;
  const p = (now - s.t0) / 350;
  return p >= 1 ? 0 : Math.sin(p * Math.PI * 6) * 5 * (1 - p);
}
