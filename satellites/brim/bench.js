/* BRIM's own bench, never linked from the game: ?reel=1 plays every voice once with its name, ?frames=1 shows how long
 * the frames take. */
export function open({ audio, stage, names }) {
  const has = k => new RegExp('[?&]' + k + '\\b').test(location.search), css = 'position:fixed;z-index:90;font:700 14px Kiosk,sans-serif;color:#fff8ea;background:rgba(12,60,70,.88);border-radius:12px;padding:8px 12px;';
  if (has('frames')) {
    const box = document.createElement('div'), list = [];
    box.id = 'frames'; box.style.cssText = css + 'left:8px;top:64px;pointer-events:none;white-space:pre';
    document.body.append(box);
    let last = 0, shown = 0;
    stage.onFrame(ms => { box.dataset.draw = ms.toFixed(1); });
    const tick = now => {
      if (last) list.push(now - last); last = now;
      if (list.length > 120) list.shift();
      if (now - shown > 500 && list.length > 10) { shown = now; const s = list.slice().sort((a, b) => a - b); box.textContent = 'frame ' + s[s.length >> 1].toFixed(1) + '  worst ' + s[s.length - 1].toFixed(1) + '  drawing ' + (box.dataset.draw || '0'); }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  if (has('reel')) {
    const box = document.createElement('div');
    box.id = 'reel'; box.style.cssText = css + 'left:50%;top:40%;transform:translate(-50%,-50%);display:flex;gap:10px;flex-wrap:wrap;justify-content:center;width:300px';
    for (const name of names) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = name; b.style.cssText = 'font:inherit;min-width:88px;min-height:52px;border:0;border-radius:14px;background:#fff1dc;color:#1d3a44';
      b.addEventListener('click', () => audio.play(name));
      box.append(b);
    }
    document.body.append(box);
  }
}
