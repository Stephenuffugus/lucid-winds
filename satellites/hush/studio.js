/* two switches in the address for the studio's own ear and phone, off unless asked for, nothing saved: ?reel=1 plays every sound
   once in turn and names it on the screen; ?ft=1 shows how long a frame took, the mean and the longest of the last second */
const asked = k => new RegExp('[?&]' + k + '=1').test(location.search);
function line(cls) { const e = document.createElement('div'); e.className = 'studio ' + cls; e.setAttribute('aria-hidden', 'true'); document.body.append(e); return e; }
export function mountStudio({ copy, play, unmute }) {
  let ft = null, n = 0, sum = 0, max = 0, at = 0, last = 0;
  if (asked('ft')) ft = line('ft');
  if (asked('reel')) {
    const b = document.createElement('button'), name = line('reel-name');
    b.type = 'button'; b.className = 'lw-btn sign studio reel'; b.textContent = copy.reel; document.body.append(b);
    let i = -1, due = 0;
    const list = ['step', 'step', 'step', 'snap', 'breath', 'air', 'air', 'air', 'air'];
    const next = now => { if (i < 0) return; if (now >= due) { if (i >= list.length) { i = -1; name.textContent = ''; return; } name.textContent = copy.reelNames[list[i]]; play(list[i]); due = now + (list[i] === 'breath' ? 3000 : 1700); i++; } requestAnimationFrame(next); };
    b.addEventListener('click', () => { if (i >= 0) { i = -1; name.textContent = ''; return; } unmute(); i = 0; due = 0; requestAnimationFrame(next); });
  }
  return { tick(t) { if (!ft) return; if (last) { const d = t - last; n++; sum += d; if (d > max) max = d; } last = t; if (t - at > 1000 && n) { ft.textContent = (sum / n).toFixed(1) + copy.frameTime + max.toFixed(0); at = t; n = 0; sum = 0; max = 0; } } };
}
