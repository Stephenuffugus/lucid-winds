// Milliseconds a frame, the mean and the worst of the last second, in a small quiet line. Off until asked for with ?fps=1.
// It only reads the clock the game already gets, and it never says a game is fast: a phone does that.
export function frameTime(more) {
  let el = null, n = 0, sum = 0, max = 0, at = 0, last = 0; el = document.createElement('div'); el.setAttribute('aria-hidden', 'true');
  el.style.cssText = 'position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 4px);transform:translateX(-50%);z-index:30;pointer-events:none;font:600 0.75rem Jost,sans-serif;color:#fff3cf;background:rgba(10,20,64,.72);padding:3px 9px;white-space:nowrap'; document.body.append(el);
  return t => { if (last) { const d = t - last; n++; sum += d; if (d > max) max = d; } last = t; if (t - at > 1000 && n) { el.textContent = `${(sum / n).toFixed(1)} ms a frame, worst ${max.toFixed(0)}${more ? ', ' + more() : ''}`; at = t; n = 0; sum = 0; max = 0; } };
}
