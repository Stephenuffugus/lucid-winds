/* A RULE: a glass slide with a scale scratched into it, lit along its edges. One line, eleven ticks with eleven labels and one marker (the
 * brass loupe), built once; show() only moves and relabels them, so a level is always exactly ten divisions (GA4) and the page
 * never grows. The ends of the slide sit at 4 and 96 in the hundred of its width, ten divisions of 9.2 between them. */
import { subdivide } from './engine.js?v=20261229a';

export function mountRule(host) {
  const line = document.createElement('div'); line.className = 'line';
  host.append(line);
  const ticks = [], labels = [];
  for (let i = 0; i <= 10; i++) {
    const t = document.createElement('div'); t.className = 'tick';
    t.style.setProperty('--i', String(i));
    const l = document.createElement('div'); l.className = 'label';
    host.append(t, l);
    ticks.push(t); labels.push(l);
  }
  const marker = document.createElement('div'); marker.className = 'marker';
  host.append(marker);
  let last = -1;
  return {
    host, ticks, labels, marker,
    show(from, places, at, labelled, ends = true) {
      const values = subdivide(from, places);
      for (let i = 0; i <= 10; i++) {
        const x = 4 + i * 9.2;
        ticks[i].style.left = x + '%';
        labels[i].style.left = x + '%';
        labels[i].textContent = ends ? values[i] : '';
        labels[i].classList.toggle('faint', !ends || !(i === 0 || i === 10 || (labelled && (i === at || i === at + 1))));
        labels[i].classList.toggle('near', !!(labelled && (i === at || i === at + 1)));
        /* an end's number steps back when the numbers that matter stand on its place */
        labels[i].classList.toggle('aside', !!(labelled && ((i === 0 && at === 1) || (i === 10 && at === 8) || (i === 10 && at === 7 && places > 2) || (i === 0 && at === 2 && places > 2))));
        labels[i].classList.toggle('back', !!(labelled && i === at));
      }
      /* the box stands where it belongs at once; only the brass and its glass glide there, so what is read off the page is always true */
      const step = last >= 0 && host.dataset.level === String(places) ? last - at : 0;
      if (step && !document.documentElement.classList.contains('lw-reduced-motion')) {
        const dx = step * 9.2 / 100 * host.clientWidth;
        for (const p of ['::before', '::after']) marker.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { pseudoElement: p, duration: 120, easing: 'cubic-bezier(.2,1.4,.4,1)', composite: 'add' });
      }
      marker.style.left = (4 + at * 9.2) + '%';
      marker.style.width = '9.2%';
      host.dataset.level = String(places);
      last = at;
      return values;
    },
    /* a division that has been opened keeps its light: the way back is seen */
    been(set, from, places) { for (let i = 0; i <= 10; i++) ticks[i].classList.toggle('been', i < 10 && set.has(from + '/' + places + '/' + i)); },
    /* the two numbers at the ends flare as a new level comes to rest: what this stretch of glass holds is the first thing seen */
    ends() { for (const i of [0, 10]) labels[i].animate([{ filter: 'brightness(1.7)', textShadow: '0 0 18px #ffc83d', scale: 1.35 }, { filter: 'brightness(1)', textShadow: '0 0 0 rgba(255,200,61,0)', scale: 1 }], { duration: 620, easing: 'cubic-bezier(.2,1,.3,1)' }); },
    /* the ticks a ring has just passed over burn for a moment */
    pass(a, b) {
      const lo = Math.min(a, b), hi = Math.max(a, b) + 1;
      for (let i = lo; i <= hi; i++) if (ticks[i]) ticks[i].animate([{ filter: 'brightness(2.6)', transform: 'scaleY(1.22)' }, { filter: 'brightness(1)', transform: 'scaleY(1)' }], { duration: 420, easing: 'ease-out' });
    },
    /* which division lies under a thumb */
    under(x) {
      const b = host.getBoundingClientRect(), u = (x - b.left) / b.width * 100;
      return Math.max(0, Math.min(9, Math.floor((u - 4) / 9.2)));
    },
    middle(i) {
      const b = host.getBoundingClientRect(), t = ticks[0].getBoundingClientRect();
      return { x: b.left + b.width * (4 + (i + 0.5) * 9.2) / 100, y: t.top + t.height / 2, w: b.width * 0.092, left: b.left + b.width * 0.04, span: b.width * 0.92, top: t.top, tall: t.height };
    },
    at: () => last,
    nodes: () => host.childElementCount
  };
}
