/* THE MAKER'S BENCH, never seen in play: ?bench=1 shows the time each frame took, ?bench=sounds plays every sound once, in order, each by
 * its name. Neither is linked from anywhere. */
export function open({ sfx, voices, sound }) {
  const box = document.createElement('div');
  box.id = 'ms';
  document.body.append(box);
  if (/bench=sounds/.test(location.search)) {
    box.style.cssText = 'pointer-events:auto;top:70px;font-size:20px;line-height:1.5;padding:16px 26px;border-radius:12px;max-height:70vh;overflow:auto';
    const names = voices.map(v => ['voice', v]).concat(sfx.names.map(n => ['touch', n]));
    const go = document.createElement('button');
    go.className = 'lw-btn';
    go.textContent = 'play';
    go.style.cssText = 'min-width:160px;min-height:56px;background:#d9a441;font-size:20px;margin-bottom:10px';
    const rows = names.map(([, n]) => { const p = document.createElement('div'); p.textContent = n; return p; });
    box.append(go, ...rows);
    const step = i => {
      rows.forEach((r, k) => { r.style.color = k === i ? '#ffc83d' : ''; });
      if (i >= names.length) return;
      rows[i].scrollIntoView({ block: 'nearest' });
      const [kind, n] = names[i];
      if (kind === 'voice') sound(n); else sfx.play(n, { rate: 1 });
      setTimeout(step, 1100, i + 1);
    };
    go.addEventListener('click', () => { sfx.open(); step(0); });
    return;
  }
  let last = 0, sum = 0, n = 0, worst = 0;
  const tick = t => {
    if (last) { const d = t - last; sum += d; n++; worst = Math.max(worst, d); }
    last = t;
    if (n >= 60) { box.textContent = 'ms ' + Math.round(sum / n * 10) / 10 + '   longest ' + Math.round(worst); sum = n = worst = 0; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
