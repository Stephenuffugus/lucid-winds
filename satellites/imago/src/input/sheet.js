// The pause sheet (M5 part 4): a DOM sheet over the whole game, like #panel. Words are allowed here.
import { MUTE } from '../audio/sound.js';
// the pause button: 48 px, in the bottom strip just left of the speaker
export function pauseRect(L) { return L ? { x: L.W - 2 * MUTE, y: L.footY + (L.H - L.footY - 48) / 2, w: 48, h: 48 } : null; }
export function makeSheet(root, api) {
  const el = document.createElement('div');
  el.id = 'pause';
  el.setAttribute('role', 'dialog');
  root.appendChild(el);
  const h = document.createElement('div'); h.className = 'sh'; h.textContent = 'Paused';
  const where = document.createElement('div'); where.className = 'sw-where';
  const go = document.createElement('button'); go.type = 'button'; go.id = 'goon'; go.textContent = 'Go on';
  const sw = (id, label, get, set) => {
    const b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'sw'; b.setAttribute('role', 'switch');
    const t = document.createElement('span'); t.textContent = label; const k = document.createElement('i');
    b.appendChild(t); b.appendChild(k);
    const paint = () => { const on = !!get(); b.setAttribute('aria-checked', on ? 'true' : 'false'); b.classList.toggle('on', on); };
    b.addEventListener('click', (e) => { e.stopPropagation(); set(!get()); paint(); });
    b.paint = paint;
    return b;
  };
  const still = sw('stillaim', 'Stop the night while I\u00a0aim', () => api.stillAim(), (v) => api.stillAim(v));
  const snd = sw('soundsw', 'Sound', () => api.sound(), (v) => api.sound(v));
  const how = document.createElement('button'); how.type = 'button'; how.id = 'howtorow'; how.textContent = 'How to play';
  how.addEventListener('click', (e) => { e.stopPropagation(); if (api.howto) api.howto(); });
  const lines = document.createElement('div'); lines.className = 'sl';
  [h, where, go, how, still, snd, lines].forEach((n) => el.appendChild(n));
  go.addEventListener('click', (e) => { e.stopPropagation(); api.goOn(); });
  // nothing under the sheet hears a touch on it
  for (const t of ['pointerdown', 'pointerup', 'pointermove']) el.addEventListener(t, (e) => { e.stopPropagation(); if (t !== 'pointermove' && api.touched) api.touched(); });
  return {
    el,
    get open() { return el.style.display === 'flex'; },
    show(L, text) {
      where.textContent = text[0];
      lines.innerHTML = '';
      for (const s of text.slice(1)) { const d = document.createElement('div'); d.textContent = s.replace(/(\d) /g, '$1\u00a0'); lines.appendChild(d); } // a number never wraps away from its word
      still.paint(); snd.paint();
      el.style.display = 'flex';
    },
    hide() { el.style.display = 'none'; },
  };
}
