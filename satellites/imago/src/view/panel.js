// The inspect panel: words live over the trays, never over the play area.
import { nameOf, formsOf } from '../sim/index.js';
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
export function linesForThing(t) {
  const out = [nameOf(t)];
  out.push(t.traits.length ? 'Traits: ' + t.traits.join(', ') : 'No traits yet');
  out.push('Has been: ' + formsOf(t).join(', then '));
  return out;
}
export function linesForVisitor(S, v) {
  if (v.state === 'husk') return ['The Usher, emptied', 'It stands where it stopped.'];
  const inside = v.stack.map((id) => SHOWN[S.things[id].fam] || S.things[id].fam);
  return ['The Usher', 'It wants the shelf.', inside.length ? 'Carrying ' + inside.length + ': ' + inside.join(', ') : 'Carrying nothing'];
}
