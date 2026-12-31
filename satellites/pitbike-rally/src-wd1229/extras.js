/* Two workshop aids, off unless asked for in the address: ?reel plays every sound by name, ?frames shows frame times. */
import { S } from './state.js';
import { SOUNDS, say, audioInit } from './audio.js';
export function extras() {
  const q = location.search;
  if (/[?&]frames/.test(q)) { const d = document.createElement('div'); d.className = 'frames'; document.body.appendChild(d); let l = performance.now(), a = []; const f = n => { a.push(n - l); l = n; if (a.length >= 60) { a.sort((x, y) => x - y); d.textContent = 'middle ' + a[30].toFixed(1) + ' ms, slow ' + a[56].toFixed(1) + ' ms'; a = []; } requestAnimationFrame(f); }; requestAnimationFrame(f); }
  if (/[?&]reel/.test(q)) { const d = document.createElement('div'); d.className = 'reel'; d.innerHTML = '<h2>Sound reel</h2>'; const all = document.createElement('button'); all.textContent = 'Play them all'; d.appendChild(all); const bs = SOUNDS.map(s => { const b = document.createElement('button'); b.textContent = s[0]; b.onclick = () => { S.G.muted = false; audioInit(); setTimeout(() => say(s[1], s[2]), 90); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 900); }; d.appendChild(b); return b; });
    all.onclick = () => bs.forEach((b, i) => setTimeout(() => b.click(), i * 1400)); const x = document.createElement('button'); x.textContent = 'Close'; x.onclick = () => d.remove(); d.appendChild(x); document.body.appendChild(d); }
}
