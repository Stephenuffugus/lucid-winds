/* The editor, driven by pointers in both orientations.
   ⛔ nothing in here calls a handler. Every press is a PointerEvent at a point
   elementFromPoint agrees a thumb would land on.
   ⛔ BUT A MADE-UP POINTER EVENT NEVER MEETS THE BROWSER'S OWN SCROLLING. This
   file was green while no finger could drag a part out of the drawer: the
   browser took the drag for a scroll. So the first drag of each orientation is
   the browser's own touch input (fingerDrag), and it fails without the
   touch-action on .tile. */
import { serve, open, reporter, waitFrames, sleep, tap, tapAt, centre, drag, dragEnd, pinch, fingerDrag } from './harness.mjs';

const s = await serve();
const { fails, say } = reporter();

for (const [W, H, tag] of [[667, 375, 'landscape'], [375, 667, 'portrait']]) {
  const { browser, page, errors } = await open(s.base, { width: W, height: H, deviceScaleFactor: 1 });
  await page.evaluate(() => DOOHICKEY_TEST.start(0));
  await waitFrames(page, 2);

  /* the tray is there and it counts */
  const tray = await page.evaluate(() => {
    const tiles = [...document.querySelectorAll('#tray .tile')];
    return tiles.map(t => ({ part: t.getAttribute('data-part'), n: t.querySelector('.n').textContent,
      r: t.getBoundingClientRect() })).map(o => ({ part: o.part, n: o.n, w: o.r.width, h: o.r.height }));
  });
  say(tray.length >= 2, tag + ': the tray has the level\'s parts in it (' + tray.map(t => t.part + ' x' + t.n).join(', ') + ')');
  say(tray.every(t => t.w >= 48 && t.h >= 48), tag + ': and every tile is a 48 px target ('
    + tray.map(t => t.w.toFixed(0) + 'x' + t.h.toFixed(0)).join(' ') + ')');

  /* ---- a finger, through the browser's own touch input, puts a part on the board ---- */
  const marble = await centre(page, '#tray .tile[data-part="marble"]');
  const over = await page.evaluate(() => DOOHICKEY_TEST.toScreen(552, 216));
  await fingerDrag(page, marble.x, marble.y, over.x, over.y);
  await waitFrames(page, 2);
  const byFinger = await page.evaluate(() => DOOHICKEY_TEST.parts());
  say(byFinger.length === 1 && byFinger[0].type === 'marble' && Math.abs(byFinger[0].x - 552) <= 24 && Math.abs(byFinger[0].y - 216) <= 24,
    tag + ': a finger drags a marble out of the drawer onto the board ('
    + (byFinger.length ? byFinger[0].type + ' at ' + byFinger[0].x + ',' + byFinger[0].y : 'nothing landed') + ')');
  await page.evaluate(() => DOOHICKEY_TEST.start(0));
  await waitFrames(page, 2);

  /* ---- a drag from the tray onto the sheet places a part on a cell ---- */
  const tile = await centre(page, '#tray .tile[data-part="plank"]');
  say(!!tile && tile.onTop, tag + ': the plank tile is reachable');
  const target = await page.evaluate(() => DOOHICKEY_TEST.toScreen(288, 168));
  await drag(page, Math.round(tile.x), Math.round(tile.y), Math.round(target.x), Math.round(target.y), 10);
  await dragEnd(page, Math.round(target.x), Math.round(target.y));
  await waitFrames(page, 2);
  const placed = await page.evaluate(() => DOOHICKEY_TEST.parts());
  say(placed.length === 1 && placed[0].type === 'plank', tag + ': a drag from the tray places a plank ('
    + placed.length + ' parts)');
  if (placed.length) {
    say(placed[0].x % 24 === 0 && placed[0].y % 24 === 0, tag + ': and its centre is on a cell ('
      + placed[0].x + ',' + placed[0].y + ')');
  }
  const left = await page.evaluate(() => DOOHICKEY_TEST.trayLeft('plank'));
  say(left === 2, tag + ': and the tray count went down (' + left + ' of 3 left)');

  /* ---- the handles are 48 px, above the part, or below it when GO is up there ---- */
  const sel = await page.evaluate(() => DOOHICKEY_TEST.select());
  say(sel === 0, tag + ': the part it placed is the selected one');
  const rot = await centre(page, '#hRot');
  say(!!rot && rot.w >= 48 && rot.h >= 48 && rot.onTop, tag + ': the turn handle is a 48 px target on top');
  const partPt = await page.evaluate(() => {
    const p = DOOHICKEY_TEST.parts()[0];
    return DOOHICKEY_TEST.toScreen(p.x, p.y);
  });
  say(!!rot && Math.abs(rot.y - partPt.y) > 30 && (tag === 'landscape' || rot.y < partPt.y),
    tag + ': and the handles stand off the part, not under the thumb ('
    + (rot ? Math.abs(partPt.y - rot.y).toFixed(0) + ' px ' + (rot.y < partPt.y ? 'above' : 'below') : '?') + ')');
  const goFree = await centre(page, '#btnGo');
  say(!!goFree && goFree.onTop, tag + ': and GO is not under them (asked of the whole board further down)');

  /* a real tap on the turn handle moves it exactly one detent */
  const before = await page.evaluate(() => DOOHICKEY_TEST.parts()[0].rot);
  await tap(page, '#hRot');
  await waitFrames(page, 2);
  const after = await page.evaluate(() => DOOHICKEY_TEST.parts()[0].rot);
  const detent = await page.evaluate(() => 15 * Math.PI / 180);
  say(Math.abs((after - before) - detent) < 1e-6, tag + ': a tap on the dial turns it one detent ('
    + ((after - before) / detent).toFixed(2) + ' detents)');

  /* ---- a drag onto an occupied cell shows the red ghost and places nothing ---- */
  const tile2 = await centre(page, '#tray .tile[data-part="plank"]');
  await drag(page, Math.round(tile2.x), Math.round(tile2.y), Math.round(target.x), Math.round(target.y), 10);
  const ghost = await page.evaluate(() => {
    const g = DOOHICKEY_TEST.ghost();
    return g ? { ok: g.ok, type: g.type } : null;
  });
  say(!!ghost && ghost.ok === false, tag + ': dropping onto an occupied cell shows the red ghost');
  await dragEnd(page, Math.round(target.x), Math.round(target.y));
  await waitFrames(page, 2);
  const after2 = await page.evaluate(() => DOOHICKEY_TEST.parts().length);
  say(after2 === 1, tag + ': and it places nothing (' + after2 + ' parts)');

  /* ---- undo takes back the LAST thing done, one step at a time ---- */
  await tap(page, '#btnUndo');
  await waitFrames(page, 2);
  const un1 = await page.evaluate(() => DOOHICKEY_TEST.parts());
  say(un1.length === 1 && Math.abs(un1[0].rot - before) < 1e-9,
    tag + ': one undo takes back the turn and leaves the part (' + un1.length + ' parts, rot '
    + (un1.length ? (un1[0].rot / (Math.PI / 12)).toFixed(2) : '?') + ' detents)');
  await tap(page, '#btnUndo');
  await waitFrames(page, 2);
  const un2 = await page.evaluate(() => DOOHICKEY_TEST.parts().length);
  say(un2 === 0, tag + ': and a second undo takes back the placement (' + un2 + ')');
  const trayBack = await page.evaluate(() => DOOHICKEY_TEST.trayLeft('plank'));
  say(trayBack === 3, tag + ': and the tray has it again (' + trayBack + ' of 3)');
  await tap(page, '#btnRedo');
  await tap(page, '#btnRedo');
  await waitFrames(page, 2);
  const redone = await page.evaluate(() => DOOHICKEY_TEST.parts());
  say(redone.length === 1, tag + ': and two redos bring it back (' + redone.length + ')');
  say(redone.length === 1 && Math.abs(redone[0].rot - after) < 1e-9,
    tag + ': with the turn it had');

  /* ---- dragging a placed part off the sheet returns it to the tray ---- */
  const here = await page.evaluate(() => {
    const p = DOOHICKEY_TEST.parts()[0];
    return DOOHICKEY_TEST.toScreen(p.x, p.y);
  });
  const off = await page.evaluate(() => DOOHICKEY_TEST.toScreen(-70, 216));
  await drag(page, Math.round(here.x), Math.round(here.y), Math.round(off.x), Math.round(off.y), 12);
  await dragEnd(page, Math.round(off.x), Math.round(off.y));
  await waitFrames(page, 2);
  const gone = await page.evaluate(() => ({ n: DOOHICKEY_TEST.parts().length, left: DOOHICKEY_TEST.trayLeft('plank') }));
  say(gone.n === 0 && gone.left === 3, tag + ': dragging a part off the sheet puts it back in the tray ('
    + gone.n + ' placed, ' + gone.left + ' in the tray)');

  /* ---- two fingers spreading zoom the view ---- */
  const z0 = await page.evaluate(() => DOOHICKEY_TEST.view().zoom);
  await pinch(page, Math.round(W / 2), Math.round(H / 2), 60, 220, 10);
  await waitFrames(page, 2);
  const z1 = await page.evaluate(() => DOOHICKEY_TEST.view().zoom);
  say(z1 > z0 * 1.4, tag + ': two fingers spreading zoom in (' + z0.toFixed(2) + ' to ' + z1.toFixed(2) + ')');
  await pinch(page, Math.round(W / 2), Math.round(H / 2), 220, 60, 10);
  await waitFrames(page, 2);
  const z2 = await page.evaluate(() => DOOHICKEY_TEST.view().zoom);
  say(z2 < z1 * 0.8, tag + ': and closing them zooms back out (' + z2.toFixed(2) + ')');

  /* ---- GO copies the machine, so a run can never edit the board ---- */
  await page.evaluate(() => { DOOHICKEY_TEST.solution(); });
  await waitFrames(page, 2);
  const beforeRun = await page.evaluate(() => JSON.stringify(DOOHICKEY_TEST.parts()));
  const goBtn = await centre(page, '#btnGo');
  say(!!goBtn && goBtn.h >= 56 && goBtn.onTop, tag + ': GO is a 56 px target on top');
  await tap(page, '#btnGo');
  await page.evaluate(() => DOOHICKEY_TEST.advance(1.4));
  await waitFrames(page, 2);
  const running = await page.evaluate(() => DOOHICKEY_TEST.state().running);
  say(running, tag + ': GO starts the run');
  say(await page.evaluate(() => ['btnUndo', 'btnRedo'].every(id => !document.getElementById(id).getBoundingClientRect().width)), tag + ': and undo and redo are away while it runs');
  const stopBtn = await centre(page, '#btnStop');
  say(!!stopBtn && stopBtn.h >= 56 && stopBtn.onTop, tag + ': STOP is a 56 px target on top');
  await tap(page, '#btnStop');
  await waitFrames(page, 2);
  const afterRun = await page.evaluate(() => JSON.stringify(DOOHICKEY_TEST.parts()));
  say(afterRun === beforeRun, tag + ': and stopping leaves the machine exactly as it was');
  say(!(await page.evaluate(() => DOOHICKEY_TEST.state().running)), tag + ': and the run is over');

  say(errors.length === 0, tag + ': nothing landed on the console' + (errors.length ? ': ' + errors[0] : ''));
  await browser.close();
}

/* ---- A CHOSEN PART'S FOUR BUTTONS, for the part on every cell of the board, with the phone on its side and upright,
   and zoomed in: measured on the page with the real rectangles. They never lie over GO (nor undo, redo, the menu, a
   tile or the part itself) and never leave the screen. The part is moved by hand and chosen by a press on the board,
   so showHandles is the game's own. ---- */
{
  const { browser, page, errors } = await open(s.base, { width: 844, height: 390, deviceScaleFactor: 1 });
  for (const [W, H] of [[844, 390], [640, 360], [390, 844], [360, 640]]) {
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await page.evaluate(() => DOOHICKEY_TEST.start(0));
    await waitFrames(page, 1);
    await page.evaluate(() => DOOHICKEY_TEST.place([{ type: 'marble', x: 0, y: 0 }]));
    for (const zoom of [1, 2.2]) {
      const r = await page.evaluate((zoom) => {
        const V = DOOHICKEY_TEST.view(), p = DOOHICKEY_TEST.parts()[0], cv = document.getElementById('board');
        const h = document.getElementById('handles'), box = e => e.getBoundingClientRect();
        const top = ['btnUndo', 'btnRedo', 'btnMenu'].map(id => box(document.getElementById(id)));
        const tiles = [...document.querySelectorAll('#tray .tile')].map(box);
        const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom + 3 && a.bottom + 3 > b.top;
        const out = { n: 0, go: 0, off: 0, top: 0, tiles: 0, part: 0, below: 0, shut: 0, w: 0, h: 0 };
        V.zoom = zoom;
        for (const cam of zoom === 1 ? [[384, 216]] : [[200, 110], [384, 216], [568, 322]]) {
          V.camX = cam[0]; V.camY = cam[1];
          for (let x = 0; x <= 768; x += 24) for (let y = 0; y <= 432; y += 24) {
            const at = DOOHICKEY_TEST.toScreen(x, y);
            if (at.x < 0 || at.y < 0 || at.x > innerWidth || at.y > innerHeight) continue;
            p.x = x; p.y = y;
            const o = { pointerId: 21, pointerType: 'touch', isPrimary: true, bubbles: true, clientX: at.x, clientY: at.y };
            cv.dispatchEvent(new PointerEvent('pointerdown', o));
            cv.dispatchEvent(new PointerEvent('pointerup', o));
            const q = box(h);
            out.n++; out.w = q.width; out.h = q.height;
            if (!h.classList.contains('on')) { out.shut++; continue; }
            if (hit(q, box(document.getElementById('btnGo')))) out.go++;
            if (q.left < 0 || q.top < 0 || q.right > innerWidth || q.bottom > innerHeight) out.off++;
            if (top.some(b => hit(q, b))) out.top++;
            if (zoom === 1 && tiles.some(b => hit(q, b))) out.tiles++;
            if (zoom === 1 && at.x > q.left && at.x < q.right && at.y > q.top - 8 && at.y < q.bottom + 8) out.part++;
            if (q.top > at.y) out.below++;
          }
        }
        V.zoom = 1; V.camX = 384; V.camY = 216;
        return out;
      }, zoom);
      const tag = W + 'x' + H + (zoom === 1 ? '' : ' zoomed ' + zoom);
      say(r.n > 100 && !r.shut && !r.go && !r.off && !r.top && !r.tiles && !r.part, tag + ': ' + r.n + ' places, the row ('
        + r.w.toFixed(0) + 'x' + r.h.toFixed(0) + ') over GO ' + r.go + ', off the screen ' + r.off + ', over undo, redo or menu ' + r.top
        + ', over a tile ' + r.tiles + ', over the part ' + r.part + ', not shown ' + r.shut + ' (below the part ' + r.below + ')');
    }
  }
  /* the phone is turned with a part chosen: the row moves with it */
  await page.evaluate(() => { const p = DOOHICKEY_TEST.parts()[0], at = DOOHICKEY_TEST.toScreen(p.x = 384, p.y = 48), cv = document.getElementById('board');
    for (const t of ['pointerdown', 'pointerup']) cv.dispatchEvent(new PointerEvent(t, { pointerId: 21, pointerType: 'touch', isPrimary: true, bubbles: true, clientX: at.x, clientY: at.y })); });
  await page.setViewport({ width: 640, height: 360, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await waitFrames(page, 3);
  const turned = await page.evaluate(() => { const q = document.getElementById('handles').getBoundingClientRect(), g = document.getElementById('btnGo').getBoundingClientRect();
    return { on: q.width > 0, ok: q.right <= innerWidth && q.bottom <= innerHeight && (q.top >= g.bottom || q.bottom <= g.top || q.right <= g.left || q.left >= g.right), top: q.top, go: g.top, w: innerWidth }; });
  say(turned.on && turned.ok && turned.w === 640, 'turned on its side with a part chosen, the row is clear of GO (row at ' + turned.top + ', GO at ' + turned.go + ')');
  say(errors.length === 0, 'nothing landed on the console' + (errors.length ? ': ' + errors[0] : ''));
  await browser.close();
}

/* ---- GO COVERS NO PART AND NOTHING COVERS GO, for a part on every cell of the board, at the four phone sizes and in a
   16:10 window (no strip beside the board, so GO steps aside there), zoomed in too. The page's own rectangles and
   elementFromPoint. Level 14 has two bonus stars, one of them at the top centre where GO used to stand: GO and the four
   buttons stay off both, and redo and the part count stay off the board. ---- */
{
  const { browser, page, errors } = await open(s.base, { width: 844, height: 390, deviceScaleFactor: 1 });
  for (const [W, H] of [[390, 844], [360, 640], [844, 390], [640, 360], [1280, 800]]) {
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await page.evaluate(() => DOOHICKEY_TEST.start(14));
    await waitFrames(page, 1);
    for (const zoom of [1, 2.2]) {
      const r = await page.evaluate((zoom) => {
        const T = DOOHICKEY_TEST, V = T.view(), cv = document.getElementById('board'), b = document.getElementById('btnGo');
        if (!T.parts().length) T.place([{ type: 'marble', x: 48, y: 48 }]);
        const p = T.parts()[0], ball = T.state().world.bodies.filter(o => o.kind === 'marble')[0], box = e => e.getBoundingClientRect();
        const out = { n: 0, part: 0, star: 0, row: 0, covered: 0, off: 0, small: 0, spots: {} };
        const meets = (q, x, y, r) => x + r > q.left && x - r < q.right && y + r > q.top && y - r < q.bottom;
        V.zoom = zoom;
        for (const cam of zoom === 1 ? [[384, 216]] : [[200, 110], [384, 216], [568, 322]]) {
          V.camX = cam[0]; V.camY = cam[1];
          const d = zoom === 1 ? 24 : 48;
          for (let x = 24; x <= 744; x += d) for (let y = 24; y <= 408; y += d) {
            const at = T.toScreen(x, y);
            if (at.x < 0 || at.y < 0 || at.x > innerWidth || at.y > innerHeight) continue;
            p.x = x; p.y = y; ball.pos.x = x; ball.pos.y = y;
            const o = { pointerId: 21, pointerType: 'touch', isPrimary: true, bubbles: true, clientX: at.x, clientY: at.y };
            cv.dispatchEvent(new PointerEvent('pointerdown', o));
            cv.dispatchEvent(new PointerEvent('pointerup', o));
            const g = box(b), k = V.k * V.zoom, h = box(document.getElementById('handles'));
            const stars = T.state().level.bonus.map(t => T.toScreen(t.x, t.y));
            out.n++; out.spots[Math.round(g.left) + ',' + Math.round(g.top)] = 1;
            if (meets(g, at.x, at.y, 10 * k)) out.part++;
            if (zoom === 1 && stars.some(t => meets(g, t.x, t.y, 11 * k))) out.star++;
            if (zoom === 1 && stars.some(t => meets(h, t.x, t.y, 11 * k))) out.row++;
            if (g.left < 0 || g.top < 0 || g.right > innerWidth || g.bottom > innerHeight) out.off++;
            if (g.width < 48 || g.height < 48) out.small++;
            for (const [u, v] of [[.5, .5], [.14, .14], [.86, .14], [.14, .86], [.86, .86]]) {
              if (document.elementFromPoint(g.left + g.width * u, g.top + g.height * v) !== b) { out.covered++; break; }
            }
          }
        }
        V.zoom = 1; V.camX = 384; V.camY = 216;
        out.spots = Object.keys(out.spots).length;
        const g = box(b); out.size = Math.round(g.width) + 'x' + Math.round(g.height);
        out.edge = T.toScreen(0, 0).x; out.redo = box(document.getElementById('btnRedo')).right; out.count = box(document.getElementById('partCount')).right;
        return out;
      }, zoom);
      const tag = W + 'x' + H + (zoom === 1 ? '' : ' zoomed ' + zoom);
      say(r.n > 60 && !r.part && !r.star && !r.row && !r.covered && !r.off && !r.small, tag + ': ' + r.n + ' places, GO (' + r.size
        + ', ' + r.spots + ' standing place' + (r.spots === 1 ? '' : 's') + ') over the part ' + r.part + ', over a star ' + r.star + ', covered '
        + r.covered + ', off the screen ' + r.off + ', under 48 px ' + r.small + '; the four buttons over a star ' + r.row);
      if (zoom === 1 && W < 1000 && W > H) say(r.redo <= r.edge && r.count <= r.edge, tag + ': redo and the part count stand off the board (redo ends at '
        + r.redo.toFixed(0) + ', the count at ' + r.count.toFixed(0) + ', the board starts at ' + r.edge.toFixed(0) + ')');
    }
  }
  /* the 16:10 window again: a marble carried under GO. GO waits for the finger to lift, then steps aside, and comes home when the marble is taken away */
  const goAt = () => page.evaluate(() => { const g = document.getElementById('btnGo').getBoundingClientRect(); return { x: g.left, y: g.top, r: g.right, b: g.bottom }; });
  await page.evaluate(() => DOOHICKEY_TEST.start(0));
  await waitFrames(page, 1);
  const home = await goAt(), from = await centre(page, '#tray .tile[data-part="marble"]'), to = await page.evaluate(() => DOOHICKEY_TEST.toScreen(384, 24));
  await drag(page, from.x, from.y, to.x, to.y, 10);
  await waitFrames(page, 1);
  const held = await goAt();
  say(to.x > home.x && to.x < home.r && to.y < home.b + 12 && held.x === home.x && held.y === home.y, 'a 16:10 window: a marble held over GO\'s place, and GO has not moved under the finger');
  await dragEnd(page, to.x, to.y);
  await waitFrames(page, 1);
  const aside = await goAt(), down = await page.evaluate(() => DOOHICKEY_TEST.parts().length);
  say(down === 1 && (aside.x > to.x + 10 || aside.r < to.x - 10 || aside.y > to.y + 10), 'the finger lifts, the marble is down and GO stands aside (from ' + home.x + ',' + home.y + ' to ' + aside.x + ',' + aside.y + ')');
  await tap(page, '#btnUndo');
  await waitFrames(page, 1);
  const again = await goAt();
  say(again.x === home.x && again.y === home.y, 'and it is home again when the marble is taken back');
  say(errors.length === 0, 'nothing landed on the console' + (errors.length ? ': ' + errors[0] : ''));
  await browser.close();
}

s.close();
if (fails.length) { console.log('\n' + fails.length + ' EDIT FAILURE(S)'); process.exit(1); }
console.log('\nEDIT OK');
