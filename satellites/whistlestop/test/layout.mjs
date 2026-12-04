/* Every screen the player can open, at five phone sizes, measured in RENDERED
   pixels with elementFromPoint.
   ⛔ A 48 px CSS rule is not a 48 px target: this measures rectangles.
   ⛔⛔ THE INKSWING SCAR, WHICH IS WHY THIS GATE IS SHAPED THE WAY IT IS.
   A gate that measures a hidden element measures nothing AND REPORTS PASS.
   Inkswing's layout gate checked that no button sat on the paper, over four
   buttons every one of which is hidden until a sheet has a drawing on it, so
   it filtered an empty list for its whole life and went green while UNDO sat
   on the drawing. Every group below is therefore counted FIRST: the gate says
   how many controls it expects on that screen, fails if the number is wrong,
   and only then measures them. If a screen is not open, its controls are not
   measured and the count says so.
   ⛔ The bottom left 120 by 120 belongs to the fleet music chip and nothing of
   ours may sit in it while the player is building. */
import { serve, open, reporter, waitFrames, tap, tapAt, centre } from './harness.mjs';

const s = await serve();
const { fails, say } = reporter();
const R = n => Math.round(n);
const SIZES = [[667, 375], [915, 412], [375, 667], [320, 568], [412, 915]];

/* measure a named group of controls: it must be there, all of it, showing */
/* ⛔ the list has one card per puzzle in PUZZLES: a LAW, read from the page, never
   today's number (this was a literal 6 until T2.3 added puzzles, the Sep 07 scar).
   The floor keeps an emptied PUZZLES from passing on an empty list. */
const PUZZLE_FLOOR = 6;
/* CSS px of gold across the drawn lever. MEASURED, not derived from
   CONFIG.LEVER_MIN_PX, which is the whole point: with the floor in place the
   five sizes draw 22.1 to 22.5 px at fit zooms of 0.25 to 0.41, and with the
   floor taken out the same five draw 8.2, 8.2, 11.4, 8.2 and 14.6. The line
   goes between the two clusters, nowhere near either. */
const LEVER_MIN_SPAN = 17;
async function group(page, at, what, sel, want, minH) {
  const got = await page.evaluate((sel) => [...document.querySelectorAll(sel)].map(e => {
    if (e.scrollIntoView) e.scrollIntoView({ block: 'center', inline: 'center' });
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return { id: e.id || e.className, w: 0, h: 0, on: false, shown: false };
    const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { id: e.id || e.className, w: r.width, h: r.height, shown: true,
      on: !!t && (t === e || e.contains(t)) };
  }), sel);
  say(got.length === want, at + ' ' + what + ': all ' + want + ' of them are on the screen ('
    + got.length + ')');
  if (got.length !== want) return;
  say(got.every(g => g.shown), at + ' ' + what + ': and every one is actually drawn');
  say(got.every(g => g.w >= 48 && g.h >= (minH || 48)), at + ' ' + what + ': and every one is a '
    + (minH || 48) + ' px target (' + got.map(g => g.w.toFixed(0) + 'x' + g.h.toFixed(0)).join(' ') + ')');
  say(got.every(g => g.on), at + ' ' + what + ': and nothing is sitting on top of any of them ('
    + got.filter(g => !g.on).map(g => g.id).join(', ') + ')');
}

for (const [w, h] of SIZES) {
  const { browser, page, errors } = await open(s.base, { width: w, height: h, deviceScaleFactor: 1 });
  const at = w + 'x' + h;
  await waitFrames(page, 2);

  /* ---- the title ---- */
  await group(page, at, 'the title', '#scrTitle .btn', 3);
  const big = await centre(page, '#btnPuzzles');
  say(!!big && big.h >= 56, at + ' the title: PUZZLES is the big one (' + (big ? big.h.toFixed(0) : '?') + ' px)');

  /* ---- how to play ---- */
  await tap(page, '#btnHow');
  await waitFrames(page, 2);
  /* two since 13 Nov: PRIVACY and BACK (the privacy link went on the How screen; this gate still counted one) */
  await group(page, at, 'how to play', '#scrHow .btn', 2);
  const lines = await page.evaluate(() => [...document.querySelectorAll('#scrHow .lede')].length);
  say(lines === 3, at + ' how to play: three lines and no more (' + lines + ')');
  await tap(page, '#btnHowBack');
  await waitFrames(page, 2);

  /* ---- a puzzle, being played: with no star yet the big button opens the first one (3 Dec) ---- */
  await tap(page, '#btnPuzzles');
  await waitFrames(page, 3);
  say((await page.evaluate(() => WHISTLESTOP_TEST.screen())) === 'Play', at + ' a puzzle opens');
  await group(page, at, 'the puzzle screen', '#chrome > .btn:not([hidden])', 3);
  const goal = await page.evaluate(() => {
    const g = document.getElementById('goalLine');
    const r = g.getBoundingClientRect();
    return { hidden: g.hidden, w: r.width, h: r.height, text: g.textContent.length };
  });
  say(!goal.hidden && goal.w > 100 && goal.text > 20, at + ' the puzzle screen: the goal is written on it ('
    + goal.text + ' characters)');
  /* ⛔ THE RAILWAY IS THE THING ON THE SCREEN. Upright, the railway's own width
     has to be at least three quarters of the screen's: on Sep 06 a tree at the
     scenery ring's edge pushed the fit out until the loop was 65 percent of a
     412 phone, and nothing measured it. Measured off railBounds through the
     page's own screen mapping, on the portrait sizes where the width binds. */
  if (h > w) {
    const rail = await page.evaluate(() => {
      const b = WHISTLESTOP_TEST.rail(), a = WHISTLESTOP_TEST.toScreen(b.x0, b.y0), c = WHISTLESTOP_TEST.toScreen(b.x1, b.y1);
      const props = WHISTLESTOP_TEST.props().map(p => WHISTLESTOP_TEST.toScreen(p.x, p.y));
      return { frac: (c.x - a.x) / window.innerWidth, left: a.x, right: c.x, props: props.length,
        onScreen: props.filter(p => p.x > 0 && p.x < window.innerWidth && p.y > 0 && p.y < window.innerHeight).length };
    });
    say(rail.frac >= 0.75, at + ' the railway is at least three quarters of the width ('
      + (rail.frac * 100).toFixed(0) + ' percent, ' + rail.left.toFixed(0) + ' to ' + rail.right.toFixed(0) + ')');
    say(rail.props > 0 && rail.onScreen === rail.props, at + ' and every prop is on the screen with it ('
      + rail.onScreen + ' of ' + rail.props + ')');
  }

  /* ---- the win card, reached by actually winning ---- */
  await page.evaluate(() => {
    const j = WHISTLESTOP_TEST.junctions()[0];
    return j;
  });
  const j0 = (await page.evaluate(() => WHISTLESTOP_TEST.junctions()))[0];
  await tapAt(page, R(j0.screen.x), R(j0.screen.y));
  await waitFrames(page, 2);
  await tap(page, '#btnWhistle');
  await page.evaluate(() => WHISTLESTOP_TEST.advance(8));
  await waitFrames(page, 2);
  const won = await page.evaluate(() => !!WHISTLESTOP_TEST.result());
  say(won, at + ' one flip and the whistle wins the first puzzle');
  if (won) {
    await group(page, at, 'the win card', '#winCard .btn', 3);
    const next = await centre(page, '#btnNext');
    say(!!next && next.h >= 56, at + ' the win card: NEXT is the big one (' + (next ? next.h.toFixed(0) : '?') + ')');
    await tap(page, '#btnWinMenu');
    await waitFrames(page, 2);
  }

  /* ---- the puzzle list, now that there is a star (the win card's MENU opens it) ---- */
  const PUZZLE_COUNT = await page.evaluate(() => WHISTLESTOP_TEST.puzzleCount());
  say(PUZZLE_COUNT >= PUZZLE_FLOOR, at + ' the game has at least ' + PUZZLE_FLOOR + ' puzzles (' + PUZZLE_COUNT + ')');
  await group(page, at, 'the puzzle list', '#puzzleList .card', PUZZLE_COUNT, 64);
  await group(page, at, 'the puzzle list', '#scrSelect .btn.ghost', 1);
  const marked = await page.evaluate(() => [...document.querySelectorAll('#puzzleList .card.next')].map(c => c.getAttribute('data-puzzle')));
  say(marked.length === (won ? 1 : 0) && (!won || marked[0] === '1'), at + ' the puzzle list: the next one is marked (' + marked.join(',') + ')');

  /* ---- building ---- */
  await tap(page, '#btnSelectBack');
  await waitFrames(page, 2);
  await tap(page, '#btnBuild');
  await waitFrames(page, 2);
  await group(page, at, 'the rug list', '#slotList .card', 3, 64);
  await tap(page, '#slotList .card');
  await waitFrames(page, 3);
  await page.evaluate(() => WHISTLESTOP_TEST.buildOps([['at', 4, 4, 0], ['rep', 3, 'straight'], ['p', 'yR']]));
  await waitFrames(page, 3);
  await group(page, at, 'the build screen', '#chrome > .btn:not([hidden])', 5);
  await group(page, at, 'the tray', '#tray .tile', 7);

  /* the handles, only once a piece is really selected */
  const mid = await page.evaluate(() => WHISTLESTOP_TEST.pieceMidScreen(1));
  await tapAt(page, R(mid.x), R(mid.y));
  await waitFrames(page, 2);
  const sel = await page.evaluate(() => WHISTLESTOP_TEST.select());
  say(sel >= 0, at + ' a piece can be picked up so the handles exist to measure (' + sel + ')');
  if (sel >= 0) {
    await group(page, at, 'the handles', '#handles .btn', 3);
    const hb = await page.evaluate(() => WHISTLESTOP_TEST.handleBox());
    say(hb.left >= -1 && hb.top >= -1 && hb.right <= w + 1 && hb.bottom <= h + 1,
      at + ' the handles stay on the screen (' + [hb.left, hb.top, hb.right, hb.bottom].map(R).join(',') + ')');
  }

  /* ⛔ the music chip's corner, while the player is building, which is the
     busiest this screen ever gets */
  const corner = await page.evaluate(() => {
    const out = [];
    for (const e of document.querySelectorAll('#chrome .btn, #tray .tile, #handles .btn')) {
      const r = e.getBoundingClientRect();
      if (r.width < 1) continue;
      if (r.left < 120 && r.bottom > innerHeight - 120) out.push(e.id || e.getAttribute('data-piece') || e.className);
    }
    return out;
  });
  say(corner.length === 0, at + ' the bottom left 120 by 120 is empty while building'
    + (corner.length ? ': ' + corner.join(', ') : ''));

  /* ---- the two sheets ---- */
  await tap(page, '#btnTrains');
  await waitFrames(page, 2);
  await group(page, at, 'the train tray', '#engineRow .btn', 4);
  await group(page, at, 'the train tray', '#carsRow .btn', 2);
  await tap(page, '#btnTrainClose');
  await waitFrames(page, 2);
  await tap(page, '#btnMenu');
  await waitFrames(page, 2);
  /* 8 since the pass through switch was added on Sep 08. ⛔ THE NUMBER IS THE
     CENSUS AND IT IS MEANT TO GO RED when a button is added or lost: what it
     buys is that the four assertions under it then run on EVERY button, which
     is how the eighth was measured on a 320 px screen at all. */
  await group(page, at, 'the menu', '#scrMenu .btn', 8);
  const brand = await page.evaluate(() => document.querySelector('#scrMenu .tiny').textContent.trim());
  say(brand === 'Sky Wolf Studio', at + ' the menu says who made it (' + brand + ')');
  /* ⛔ AND THE WAY OUT IS ON THE SCREEN WITHOUT SCROLLING. `group` above calls
     scrollIntoView before it measures, which is right for reaching a control and
     blind to this: on Sep 08 an eighth button put CLOSE 36 px under the fold on a
     320x568 phone and all four of those assertions stayed green. This one reads
     the sheet where it sits. */
  const out = await page.evaluate(() => {
    const e = document.getElementById('scrMenu');
    e.scrollTop = 0;
    const r = document.getElementById('btnMenuClose').getBoundingClientRect();
    return { bottom: r.bottom, vh: innerHeight, hidden: e.scrollHeight - e.clientHeight };
  });
  say(out.bottom <= out.vh, at + ' the way out of the menu is on the screen without scrolling ('
    + out.bottom.toFixed(0) + ' of ' + out.vh + ', ' + out.hidden.toFixed(0) + ' px under the fold)');
  await tap(page, '#btnMenuClose');
  await waitFrames(page, 2);

  /* ---- the lever is a CONTROL, so measure what is DRAWN, not the formula ----
     ⛔ every morning report for three days said the lever dots were the
     smallest thing on the rug, smaller than the cow. The cause was that the
     glyph was world scaled while its tap radius is screen pixels, so the fit
     shrank the one thing the player aims at. A test written from
     CONFIG.LEVER_MIN_PX would only restate the constant, so this one reads the
     CANVAS: PAL.gold (#D9A441) is the handle and the knob, and nothing else
     within a tap radius of a lever is that colour. */
  await page.evaluate(() => WHISTLESTOP_TEST.puzzle(5));
  await waitFrames(page, 3);
  const lev = await page.evaluate(() => {
    const j = WHISTLESTOP_TEST.junctions()[0];
    const cv = document.querySelector('canvas');
    const dpr = cv.width / cv.clientWidth, RAD = 26;
    const x0 = Math.max(0, Math.round((j.screen.x - RAD) * dpr));
    const y0 = Math.max(0, Math.round((j.screen.y - RAD) * dpr));
    const w = Math.min(cv.width - x0, Math.round(2 * RAD * dpr));
    const h = Math.min(cv.height - y0, Math.round(2 * RAD * dpr));
    if (w < 4 || h < 4) return { span: -1, n: 0 };
    const d = cv.getContext('2d').getImageData(x0, y0, w, h).data;
    let mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9, n = 0;
    for (let p = 0; p < d.length; p += 4) {
      if (Math.abs(d[p] - 217) < 26 && Math.abs(d[p + 1] - 164) < 26 && Math.abs(d[p + 2] - 65) < 34) {
        const i = (p / 4) | 0, px = i % w, py = (i / w) | 0;
        if (px < mnx) mnx = px; if (px > mxx) mxx = px;
        if (py < mny) mny = py; if (py > mxy) mxy = py;
        n++;
      }
    }
    if (!n) return { span: 0, n: 0, zoom: WHISTLESTOP_TEST.view().zoom };
    return { span: Math.hypot(mxx - mnx, mxy - mny) / dpr, n,
      zoom: WHISTLESTOP_TEST.view().zoom };
  });
  say(lev.span >= LEVER_MIN_SPAN, at + ' the lever a thumb aims at is drawn big enough to see ('
    + (lev.span < 0 ? 'off screen' : lev.span.toFixed(1) + ' px of gold across, ' + lev.n
    + ' gold pixels, fit zoom ' + (lev.zoom || 0).toFixed(2)) + ')');

  /* ---- and the page itself ---- */
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  say(wide <= 1, at + ' the page does not scroll sideways (' + wide + ' px over)');
  const minFont = await page.evaluate(() => {
    let m = 99, worst = '';
    for (const e of document.querySelectorAll('.btn, .card, .tag, .lede, .tiny, .cap, #goalLine, #hint, #toast')) {
      const r = e.getBoundingClientRect();
      if (r.width < 1) continue;
      const f = parseFloat(getComputedStyle(e).fontSize);
      if (f < m) { m = f; worst = e.id || e.className; }
    }
    return { m, worst };
  });
  say(minFont.m >= 11.2, at + ' nothing on screen is under 0.7 rem (' + minFont.m.toFixed(1)
    + ' px on ' + minFont.worst + ')');
  say(errors.length === 0, at + ' nothing landed on the console' + (errors.length ? ': ' + errors[0] : ''));
  await browser.close();
}
s.close();
if (fails.length) { console.log('\n' + fails.length + ' LAYOUT FAILURE(S)'); process.exit(1); }
console.log('\nLAYOUT OK');
