/* THE LINK, proved from every side. node tests/link.mjs [fighter,fighter]
   Every fighter, every blow of the chain, the trick, the last tap as a dash blow and the shove; all three specials; a thumb 0 to 20 ticks
   after the blow; standing on either side, as the player or as the rival, mid ring and at the boards; the other one holding a block,
   hopping back or mashing. After a blow that LANDED every hit of the special must land. After a blow that was BLOCKED none may be sure. */
import { makeWorld, step, cap, HALF, T } from '../sim.js';
import { ORDER } from '../fighters.js';
const pick = process.argv[2] ? process.argv[2].split(',') : ORDER, KEY = { L: 'light', U: 'up', M: 'medium' };
const DEF = ['block', 'dodge', 'mash'], FOES = ['goose', 'bigfoot', 'medusa'];
const defend = (how, t) => how === 'block' ? { block: true } : how === 'dodge' ? { press: t % 3 ? undefined : 'back' } : { press: ['light', 'medium', 'back', 's1', 'up'][t % 5] };
/* one try. keys: what is pressed before the special; the shove is a held heavy after them */
export function go(id, opp, keys, shove, s, late, how, seat, side, x0, guardFrom, seed = 7) {
  const pair = seat ? [{ id: opp, hpx: 9 }, { id }] : [{ id }, { id: opp, hpx: 9 }], w = makeWorld(pair[0], pair[1], seed), a = w.f[seat], b = w.f[1 - seat];
  a.pw = 300; b.pw = 100; a.x = x0 - side * .6; b.x = x0 + side * .6; a.dir = side; b.dir = -side; w.intro = 0;
  const need = keys.length + (shove ? 1 : 0), n = a.def.moves[s].hits.length; let touched = 0, wait = -1, pressed = 0, hits = 0, blk = 0, slip = 0, came = 0, linked = 0, life = 0, froze = 0;
  for (let t = 0; t < 520 && !w.over; t++) { const me = {}, it = guardFrom ? { block: true } : touched > 0 ? defend(how, t) : {};
    if (!pressed && wait < 0 && touched < need && (a.st === 'idle' || (a.canc && a.t - a.canc >= 2))) { if (touched < keys.length) { if (!guardFrom || a.st === 'idle' || a.canc) me.press = KEY[keys[touched]] || keys[touched]; } }
    if (shove && touched >= keys.length && touched < need) me.heavy = true;
    if (wait === 0) { me.press = s; pressed = 1; wait = -1; } else if (wait > 0) wait--;
    const hp = b.hp; w.ev.length = 0; step(w, seat ? it : me, seat ? me : it);
    for (const e of w.ev) { if (e.k === 'petrify' && !came) froze = 1; if (e.k === 'linked' && e.i === a.i) linked = 1; if (e.k === 'special' && e.i === a.i) came = 1;
      if (e.i === b.i && (e.k === 'hit' || e.k === 'blocked')) { if (came && a.mk === s) e.k === 'hit' ? hits++ : blk++; else if (!came && !pressed) { touched++; if (touched === need) wait = late; } }
      if (came && e.i === b.i && (e.k === 'evade' || e.k === 'miss')) slip++; }
    life += Math.max(0, hp - b.hp); if (came && a.st === 'idle' && !w.cine) break;
  }
  return { came, linked, hits, n, blk, slip, whole: came && linked && hits === n && !blk && !slip, touched, need, life, froze };
}
const chains = id => { const f = makeWorld({ id }, { id: 'goose' }, 1).f[0], n = cap(f), seq = f.def.routes[0].seq.split(''), out = []; for (let k = 1; k <= n; k++) out.push([`tap ${k} of ${n}`, Array(k).fill('L'), 0]); out.push(['trick', seq, 0], ['up', ['U'], 0], ['dash blow last', Array(n - 1).fill('L').concat('M'), 0], ['shove', ['L'], 1]); return out; };
if (import.meta.url === 'file://' + process.argv[1]) {
  let bad = 0, sum = { landed: 0, whole: 0, guard: 0, held: 0 };
  for (const id of pick) for (const s of ['s1', 's2', 's3']) { const row = [];
    for (const [name, keys, shove] of chains(id)) { let ok = 0, all = 0, first = null;
      for (let late = 0; late <= 20; late++) for (const how of DEF) for (const seat of [0, 1]) for (const [side, x0] of [[1, 0], [-1, 0], [1, HALF - .7], [-1, .7 - HALF]]) { const opp = FOES[(late + seat) % 3], r = go(id, opp, keys, shove, s, late, how, seat, side, x0);
        all++; if (r.whole) ok++; else first ||= `${name} ${opp} late ${late} ${how} seat ${seat} side ${side} x ${x0}: ` + JSON.stringify(r); }
      sum.landed += all; sum.whole += ok; if (ok < all) { bad++; row.push(`${name} ${ok}/${all} FIRST ${first}`); } }
    // the same presses into a raised guard: no blow lands, so nothing is sure. Medusa's third guarded blow turns them to stone, which is her own rule, so those tries are left out
    let held = 0, tries = 0, slipped = null; if (s !== 's3') for (let late = 0; late <= 20; late++) for (const seat of [0, 1]) for (const side of [1, -1]) for (let k = 1; k <= 3; k++) { const r = go(id, 'goose', Array(k).fill('L'), 0, s, late, 'block', seat, side, 0, 1); if (!r.came || r.froze) continue; tries++; if (!r.linked && r.blk > 0) held++; else slipped ||= `after ${k} blocked, late ${late}: ` + JSON.stringify(r); }
    sum.guard += tries; sum.held += held; if (held < tries) { bad++; row.push(`BLOCKED ${held}/${tries} FIRST ${slipped}`); }
    console.log(row.length ? 'FAIL' : 'ok  ', id, s, row.length ? '\n   ' + row.join('\n   ') : 'every blow links whole' + (s === 's3' ? '' : `, and after a guard ${held} of ${tries} were blocked`)); }
  console.log(`linked whole ${sum.whole} of ${sum.landed}; after a blocked blow the special was blocked ${sum.held} of ${sum.guard}; window ${T.link} ticks`); process.exit(bad ? 1 : 0);
}
