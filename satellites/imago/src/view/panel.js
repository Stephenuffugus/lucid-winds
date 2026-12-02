// The inspect panel: words live over the trays, never over the play area.
import { nameOf, formsOf, whereOf } from '../sim/index.js';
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
  out.push(t.traits.length ? 'Traits: ' + t.traits.join(', ') : 'No traits yet');
  out.push('Has been: ' + formsOf(t).join(', then '));
  return out;
}
export function linesForVisitor(S, v) {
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
  if (S.sackLegs) { const n = S.sackLegs.left; out.push(n === 1 ? 'The next potato has legs.' : 'The ' + ['', '', '2nd', '3rd', '4th', '5th'][n] + ' potato from now has legs.'); }
  if (S.sackHome) out.push(S.sackHome === 1 ? '1 potato came home last night.' : S.sackHome + ' potatoes came home last night.');
  if (S.parcels.length) { const n = S.parcels.filter((id) => S.things[id].owner.dusk).length; if (n) out.push(n + ' waiting until dusk.'); }
  return out;
}
