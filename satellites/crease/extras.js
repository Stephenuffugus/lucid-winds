/* Two sheets for whoever tests the game, never shown to a child: ?reel=1 plays every sound once with its name on the screen,
 * ?frames=1 writes the time between frames in a corner.
 */
export function reel(names, play, words) {
  const box = document.createElement('div'), say = document.createElement('p'), b = document.createElement('button');
  box.id = 'reel'; say.textContent = words.reel; b.className = 'lw-btn'; b.type = 'button'; b.textContent = words.play;
  box.append(say, b); document.body.append(box);
  b.addEventListener('click', () => {
    names.forEach((n, i) => setTimeout(() => { say.textContent = n; play(n); }, 300 + i * 1500));
    setTimeout(() => { say.textContent = words.reel; }, 600 + names.length * 1500);
  });
}
export function frames() {
  const p = document.createElement('p'); p.id = 'frames'; document.body.append(p);
  let list = [], was = 0;
  return now => {
    if (was) list.push(now - was); was = now;
    if (list.length < 60) return;
    const s = list.slice().sort((a, b) => a - b); list = [];
    p.textContent = 'ms ' + s[30].toFixed(1) + ' / ' + s[57].toFixed(1) + ' / ' + s[59].toFixed(1);
  };
}
