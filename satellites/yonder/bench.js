/* two workshop screens, reached by address only and never linked: ?reel=1 and ?fps=1 */
export function reel(audio, names) {
  const b = document.createElement('button');
  b.id = 'reel'; b.type = 'button'; b.className = 'lw-btn'; b.textContent = 'play';
  document.body.append(b);
  b.addEventListener('click', () => {
    b.disabled = true;
    names.forEach((n, i) => setTimeout(() => { b.textContent = n; audio.play(n); if (i === names.length - 1) setTimeout(() => { b.disabled = false; b.textContent = 'play'; }, 1200); }, i * 1200));
  });
}
export function frames() {
  const e = document.createElement('div');
  e.id = 'frames';
  document.body.append(e);
  const t = [];
  let last = 0, shown = 0;
  const tick = now => {
    if (last) { t.push(now - last); if (t.length > 120) t.shift(); }
    last = now;
    if (now - shown > 500 && t.length > 10) { shown = now; const s = t.slice().sort((a, b) => a - b); e.textContent = s[s.length >> 1].toFixed(1) + ' ms / ' + s[s.length - 1].toFixed(0); window.FRAMES = { median: s[s.length >> 1], worst: s[s.length - 1] }; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
