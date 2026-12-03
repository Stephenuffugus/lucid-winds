// The inspect panel: words live over the trays, never over the play area.
import { nameOf, formsOf, whereOf, nextArrival, sackNext } from '../sim/index.js';
const SHOWN = { Tuber: 'Potato' };
export function makePanel(root) {
  const el = document.createElement('div');
  el.id = 'panel';
  el.setAttribute('role', 'dialog');
  root.appendChild(el);
  const api = {
    el,
    open: false,
    show(L, lines) {
      el.innerHTML = '';
      lines.forEach((l, i) => { const d = document.createElement('div'); d.className = i ? 'pl' : 'ph'; d.textContent = l; el.appendChild(d); });
      el.style.top = L.shelfY + 'px'; el.style.height = (L.H - L.shelfY) + 'px';
      el.style.display = 'block'; this.open = true;
    },
    hide() { el.style.display = 'none'; this.open = false; },
  };
  // a tap on the panel itself closes it, so the trays underneath come back at once
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); api.hide(); });
  return api;
}
export function linesForThing(t, S) {
  const out = [nameOf(t)];
  const where = S ? whereOf(S, t) : '';
  if (where) out.push(where.charAt(0).toUpperCase() + where.slice(1) + '.');
  if (S && t.pay && t.pay.length) out.push('Carrying ' + nameOf(S.things[t.pay[0]]) + '.');
  const say = (t.fix && SAYS[t.fix.kind]) || (!t.fix && VSAYS[t.variant]);
  if (say) out.push(say);
  if (S && !t.fix && t.variant === 'Fish in a Coat' && t.coatFish && t.coatFish.length) out.push(t.coatFish.length === 1 ? 'One more fish is waiting in the coat.' : t.coatFish.length + ' more fish are waiting in the coat.');
  if (S && !t.fix && t.owner.k === 'world' && t.mode === 'rest' && S.ter[t.cell] && S.ter[t.cell].k === 'fix' && S.things[S.ter[t.cell].id].fix && S.things[S.ter[t.cell].id].fix.effect === 'salt')
    out.push('It sits on Salt: nothing here changes or gets older. The finger cannot press it.');
  out.push(t.traits.length ? 'Traits: ' + t.traits.join(', ') : 'No traits yet');
  out.push('Has been: ' + formsOf(t).join(', then '));
  return out;
}
// M6a: what the new things are, in a line a child could read
const SAYS = {
  'Yolk Sun': 'A cracked egg with its yolk up like a little sun. It lights this square until morning.',
  Salt: 'Salt on the ground. Things with legs will not walk over it. Nothing on it changes or gets older. Gone in the morning.',
  'Welcome Tongue': 'A leaf rolled out like a tongue. Anything walking over it goes twice as fast. It rolls back up soon.',
  'The Apology': 'Two hands, very sorry. The first visitor to step here is held still for four seconds.',
  // M6b: Water
  Bloom: 'A flower opened by the rain. Visitors nearby stop to smell it for five seconds. It closes up soon.',
  "Potato's Breath": 'A potato breathing out a cloud. Visitors cannot see the things under the cloud. It stops soon.',
  Coral: 'A bone that grew into coral. It keeps growing, up to four squares. A visitor walking over it drops a Thing.',
};
// M6b: the Water forms that are not fixtures
const VSAYS = {
  'Trouser Fish': 'A fish wearing striped trousers. It runs home faster than a walker.',
  'Lifeboat Egg': 'An egg that turned into a little boat. It carries one Thing, and floats toward the house on wet ground.',
  'Fish in a Coat': 'Three fish in one raincoat. They climb out one by one when there is room.',
  // night five: Wind
  'Rolling Spud': 'A potato blown over. It rolls with the wind and bumps into the first visitor in its way.',
  'Flying Fish': 'A fish blown into the air. It glides to the end of the wind and lands as an egg.',
  Tumbler: 'A walker blown over. It rolls through every visitor in its way, then curls up into an egg.',
  'Runaway Button': 'An egg with two holes, rolling on its edge. It rolls to the end of the wind and bumps nobody.',
  'The Whistling Finger': 'A bone with a bent finger that whistles in the wind. Visitors in its row stop and look for four seconds.',
  Watcher: 'A potato with its eyes open. It shows what every visitor in its row is carrying.',
  'Forwarding Addresses': 'A plant folded into an envelope, flying. Three little plants land where the wind takes them.',
};
export function linesForVisitor(S, v) {
  if (v.kind === 'twins') {
    if (v.state === 'husk') return ['A twin, emptied', 'An arch: a walker going through it comes out on the other side of the plain.'];
    const inside = v.stack.map((id) => (id === v.captive ? 'held: ' : '') + (SHOWN[S.things[id].fam] || S.things[id].fam));
    const out = ['One of the Twins', v.state === 'sit' ? 'Sitting on the window latch: it is stuck until you throw at the roof.' : 'It wants the window. Hit one twin and the other grabs a Thing nearby; hit the other quickly to make it let go.'];
    out.push(inside.length ? 'Carrying ' + inside.length + ': ' + inside.join(', ') : 'Carrying nothing');
    return out;
  }
  if (v.kind === 'tide') { // M6b
    if (v.state === 'husk') return ['The Tide, emptied', 'A pond: its square stays wet for good.'];
    const inside = v.stack.map((id) => SHOWN[S.things[id].fam] || S.things[id].fam);
    return ['The Tide', v.state === 'sit' ? 'Sitting in the glass: no rain until you throw at the roof.' : 'A puddle with a face. It wants the glass. Everything it covers gets wet and changes.', inside.length ? 'Carrying ' + inside.length + ': ' + inside.join(', ') : 'Carrying nothing'];
  }
  if (v.kind === 'landlord') { // night seven
    if (v.state === 'husk') return ['The Landlord, emptied', 'A door. When the night is over, the week is over: you go out through it.'];
    const inside = v.stack.map((id) => SHOWN[S.things[id].fam] || S.things[id].fam);
    const felt = (v.struck || []).map((f) => f.replace(/^The /, 'the '));
    if (v.state === 'sit') return ['The Landlord', 'It sat at the table. The room turned.', inside.length ? 'Carrying ' + inside.length + ': ' + inside.join(', ') : 'Carrying nothing'];
    return ['The Landlord', 'As wide as the plain. It wants the table, and if it gets there the room turns. Anything thrown into its row hits it.',
      'In each row it feels each kind of Thing only once. Step by step it forgets.', felt.length ? 'In this row it has felt: ' + felt.join(', ') + '. Throw something different.' : 'In this row it has felt nothing yet.',
      inside.length ? 'Carrying ' + inside.length + ': ' + inside.join(', ') : 'Carrying nothing'];
  }
  if (v.kind === 'creditor') { // night six
    if (v.state === 'husk') return ['The Creditor, emptied', 'A sundial: things resting on its square get older twice as fast.'];
    const inside = v.stack.map((id) => SHOWN[S.things[id].fam] || S.things[id].fam);
    return ['The Creditor', v.state === 'sit' ? 'Sitting on the clock: no winding until you throw at the roof.' : 'It walks backwards and wants the clock. Everything next to it gets one step older as it passes.', inside.length ? 'Carrying ' + inside.length + ': ' + inside.join(', ') : 'Carrying nothing'];
  }
  if (v.kind === 'appetite') { // night six
    if (v.state === 'husk') return ['The Appetite, emptied', 'A well: throw a Thing into it and you get it back next night, on the shelf.'];
    const inside = v.stack.map((id) => SHOWN[S.things[id].fam] || S.things[id].fam);
    return ['The Appetite', v.state === 'sit' ? 'Sitting on the potato sack. The sack still gives potatoes: throw them at the roof.' : 'A mouth on legs. It wants the potato sack and eats what lies in its way. Salt turns it inside out.', inside.length ? 'Carrying ' + inside.length + ': ' + inside.join(', ') : 'Carrying nothing'];
  }
  if (v.kind === 'weather') { // night five
    if (v.state === 'husk') { const n = nextArrival(S); return ['The Weather, emptied', 'A weathervane: it points to where the next visitor will come in.', n ? 'Next: ' + n.type.replace(/^The /, 'the ') + ', in column ' + (n.col + 1) + '.' : 'Nobody else is coming tonight.']; }
    const inside = v.stack.map((id) => SHOWN[S.things[id].fam] || S.things[id].fam);
    return ['The Weather', v.state === 'sit' ? 'Sitting on the breath: no wind until you throw at the roof.' : 'A cloud that wants your breath. Every ten seconds it puffs its cheeks and blows a wind at the house.', inside.length ? 'Carrying ' + inside.length + ': ' + inside.join(', ') : 'Carrying nothing'];
  }
  const moths = v.kind === 'moths';
  if (v.state === 'husk') return moths ? ['The Moth Choir, emptied', 'A streetlamp: it lights its cell for good.'] : ['The Usher, emptied', 'A signpost: a walker that passes it turns round once.'];
  const inside = v.stack.map((id) => SHOWN[S.things[id].fam] || S.things[id].fam);
  const out = moths ? ['The Moth Choir', 'It wants the lamp. Only solid where light falls.'] : ['The Usher', 'It wants the shelf.'];
  out.push(inside.length ? 'Carrying ' + inside.length + ': ' + inside.join(', ') : 'Carrying nothing');
  return out;
}
// the sack's panel: what it does, and the Tuber guest's souvenir if one is waiting
export function linesForSack(S) {
  const out = ['The potato sack', 'It never runs out.', 'Drag a potato onto the table.'];
  if (S.tools.sack.bent) { const n = sackNext(S); out.push('Bent: every third potato comes out with its eyes open. ' + (n === 1 ? 'The next one does.' : n === 2 ? 'The one after next does.' : 'The third from now does.')); } // night six
  if (S.tools.sack.sat.length) out.push('The Appetite is sitting on it. It still gives potatoes.');
  if (S.sackLegs) { const n = S.sackLegs.left; out.push(n === 1 ? 'The next potato has legs.' : 'The ' + ['', '', '2nd', '3rd', '4th', '5th'][n] + ' potato from now has legs.'); }
  if (S.sackHome) out.push(S.sackHome === 1 ? '1 potato came home last night.' : S.sackHome + ' potatoes came home last night.');
  if (S.parcels.length) { const n = S.parcels.filter((id) => S.things[id].owner.dusk).length; if (n) out.push(n + ' waiting until dusk.'); }
  return out;
}
