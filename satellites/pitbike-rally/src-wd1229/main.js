/* Boot: load data + atlas + save, bind UI/input, run the loop. */
import { S } from './state.js';
import { loadData } from './data.js';
import { loadSave } from './save.js';
import { bindUI, setScreen } from './ui.js';
import { bindInput, applyPlayerInput } from './input.js';
import { updateRace, afterRace } from './race.js';
import { render, resize, loadArt, where } from './render.js';
import { extras } from './extras.js';
import { startRace, finishRace } from './race.js';
import { saveNow } from './save.js';

async function boot() {
  // set the debug/watchdog handle BEFORE any await: the index.html watchdog
  // uses its absence to detect a dead module graph (mixed-version cache)
  window.__PBR = { S, startRace, setScreen, finishRace, saveNow, where };   // finishRace + saveNow: the v1.8 gates
  await loadData();
  loadSave();
  await loadArt('up1229');
  bindUI();
  bindInput();
  resize();
  setScreen('menu');
  extras();

  let lastT = performance.now(), lap = 0;
  function frame(now) {
    // one bad frame must never kill the loop (a dead rAF chain freezes the
    // countdown forever) — log once, skip the frame, keep running
    try {
      const dt = Math.min(0.033, (now - lastT) / 1000);
      lastT = now;
      if (S.race.active && S.currentScreen === 'race') {
        applyPlayerInput();
        updateRace(dt);
        if (!window.__PBR.thin || ++lap % window.__PBR.thin === 0) render(dt * (window.__PBR.thin || 1));   // thin: a tool may draw fewer frames while it runs ahead
      } else if (S.currentScreen === 'results') { afterRace(dt); render(dt); }
    } catch (e) {
      if (!window.__PBR_FRAME_ERR) {
        window.__PBR_FRAME_ERR = true;
        console.error('frame error (loop kept alive):', e);
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot().catch(e => {
  console.error('Pit Bike Rally failed to boot:', e);
  const el = document.getElementById('scr-menu');
  el.classList.add('show');
  const foot = document.getElementById('menu-stats');
  if (foot) foot.textContent = 'Load error, check connection and refresh.';
});
