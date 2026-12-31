// DOM layer: HUD, hints, sheets (results, settings, how to play, modes, drawer, odd bin,
// clothesline, shop, lore). Everything a thumb touches is at least 48 px (DESIGN 9.1, 12).
// Player facing copy follows the studio rule: no dashes, one sentence descriptions.

import { renderFlat } from '../engine/flat.js';
import { fabricOf } from './fabrics.js';
import { VERSION } from './config.js';
import { TILE, sockName, decode } from '../engine/sockgen.js';
import { SILHOUETTES } from './silhouettes.js';
import { PAPER_CSS } from './paper.js';

const CSS = `
#ui [hidden] { display: none !important; }
#ui { position: absolute; inset: 0; pointer-events: none; z-index: 10; font-family: var(--ui); color: var(--ink); }
#ui button { font-family: var(--ui); }
.vignette { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 85% 75% at 50% 52%, rgba(0,0,0,0) 55%, rgba(34,22,12,.34) 100%); }
.hud { position: absolute; left: 0; right: 0; top: 0; padding: calc(10px + var(--sat)) 12px 0; display: flex; align-items: flex-start; gap: 8px; pointer-events: none; transition: opacity .3s, visibility 0s; }
.hud.off { opacity: 0; visibility: hidden; transition: opacity .3s, visibility 0s .3s; }
.chip { pointer-events: auto; display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 6px 12px; border-radius: 999px; background: rgba(251,245,233,.92); box-shadow: 0 2px 10px var(--shadow); font-weight: 800; font-size: 1rem; color: var(--ink); }
.chip svg { width: 22px; height: 22px; }
.chip small { font-weight: 700; color: var(--ink-soft); font-size: .8rem; }
.grow { flex: 1; }
.iconbtn { pointer-events: auto; width: 48px; height: 48px; border-radius: 50%; border: none; background: rgba(251,245,233,.92); box-shadow: 0 2px 10px var(--shadow); display: grid; place-items: center; color: var(--ink); cursor: pointer; }
.iconbtn svg { width: 24px; height: 24px; }
.iconbtn:active { transform: scale(.94); }
.timer { position: absolute; left: 12px; right: 12px; top: calc(62px + var(--sat)); height: 10px; border-radius: 6px; background: rgba(251,245,233,.55); overflow: hidden; box-shadow: 0 1px 6px var(--shadow); }
.timer i { display: block; height: 100%; width: 100%; background: linear-gradient(90deg, #d08a5c, #f2d58e); transform-origin: left; }
.timer.low i { background: linear-gradient(90deg, #c4543f, #e89a6a); }
/* Timed and Basket Balance (23 Sep, no cutoff): the bar fills with the time taken, toward the bronze time; three marks are
   the platinum, gold and silver times, and the fill takes the colour of the medal still in reach */
.timer .mk { position: absolute; top: 0; bottom: 0; width: 2px; background: rgba(42,35,32,.55); }
.timer.platinum i { background: linear-gradient(90deg, #b9d3e6, #eef6ff); }
.timer.gold i { background: linear-gradient(90deg, #d8a84a, #f5dc8e); }
.timer.silver i { background: linear-gradient(90deg, #a9adb3, #e2e5e8); }
.timer.bronze i { background: linear-gradient(90deg, #a86a3c, #d9a06a); }
.timer.none i { background: linear-gradient(90deg, #8d857b, #b7aea2); }
.chip.medal-platinum { background: linear-gradient(160deg, #eef6ff, #c8dbea); } .chip.medal-gold { background: linear-gradient(160deg, #fbe7a8, #e2b95a); } .chip.medal-silver { background: linear-gradient(160deg, #f1f2f3, #c9ccd0); } .chip.medal-bronze { background: linear-gradient(160deg, #eec39c, #c98a58); }
.medal { display: inline-block; margin: 6px auto 2px; padding: 8px 18px; border-radius: 999px; font-family: var(--display); font-weight: 700; font-size: 1.5rem; color: var(--ink); box-shadow: 0 2px 8px var(--shadow); }
.medal.platinum { background: linear-gradient(160deg, #eef6ff, #c8dbea); } .medal.gold { background: linear-gradient(160deg, #fbe7a8, #e2b95a); } .medal.silver { background: linear-gradient(160deg, #f1f2f3, #c9ccd0); } .medal.bronze { background: linear-gradient(160deg, #eec39c, #c98a58); } .medal.none { background: #ece4d6; color: var(--ink-soft); }
.rushbar { position: absolute; left: 12px; right: 12px; top: calc(78px + var(--sat)); display: flex; align-items: center; gap: 8px; }
/* Basket Balance (DESIGN 4.2): the tilt meter, level in the middle, a tip at either end */
.tilt { position: relative; width: 104px; min-width: 56px; flex: 0 1 104px; height: 16px; border-radius: 9px; background: linear-gradient(90deg, #d0674f 0%, #e8b25e 22%, #9dc28f 42%, #9dc28f 58%, #e8b25e 78%, #d0674f 100%); box-shadow: inset 0 0 0 2px rgba(251,245,233,.85), 0 1px 6px var(--shadow); }
.tilt b { position: absolute; top: -4px; left: 50%; width: 6px; height: 24px; margin-left: -3px; border-radius: 3px; background: #fbf5e9; box-shadow: 0 0 0 1.5px var(--ink), 0 1px 4px rgba(0,0,0,.3); transition: left .15s; }
.tilt small { position: absolute; top: 18px; left: 0; right: 0; text-align: center; font-size: .7rem; font-weight: 800; color: var(--ink-soft); text-shadow: 0 0 3px #fbf5e9, 0 0 6px #fbf5e9; }
.mult { flex: none; display: grid; place-items: center; min-width: 44px; height: 40px; padding: 0 10px; border-radius: 999px; background: rgba(251,245,233,.92); box-shadow: 0 2px 10px var(--shadow); font-family: var(--display); font-weight: 700; font-size: 1.2rem; line-height: 1; color: var(--ink); }
.dots { flex: none; display: flex; align-items: center; gap: 3px; height: 40px; padding: 0 9px; border-radius: 999px; background: rgba(251,245,233,.92); box-shadow: 0 2px 10px var(--shadow); }
.dots b { flex: none; width: 8px; height: 8px; border-radius: 50%; background: transparent; box-shadow: inset 0 0 0 1.5px #b9a584; }
.dots b.on { background: #d9962f; box-shadow: 0 0 5px rgba(217,150,47,.7); }
/* a 360 phone (23 Sep): the stopwatch chip joined the streak bar and pushed the points off the right edge; the bar
   tightens instead of clipping (the picture at 360 showed "800 p" cut) */
@media (max-width: 380px) {
  .rushbar { gap: 5px; }
  .rushbar .chip { padding: 6px 8px; font-size: .92rem; }
  .rushbar .chip small { font-size: .7rem; }
  .mult { min-width: 38px; padding: 0 7px; }
  .dots { gap: 2px; padding: 0 6px; }
  .dots b { width: 6px; height: 6px; }
}
.powers { position: absolute; right: 10px; top: calc(128px + var(--sat)); display: flex; flex-direction: column; gap: 8px; pointer-events: none; }
.power { pointer-events: auto; width: 56px; min-height: 56px; border-radius: 16px; border: none; background: rgba(251,245,233,.9); box-shadow: 0 2px 10px var(--shadow); display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: .7rem; font-weight: 800; color: var(--ink); padding: 4px 2px; line-height: 1.05; }
.power.ready { box-shadow: 0 0 0 2px #f2d58e, 0 2px 14px rgba(242,213,142,.8); }
.power:not(.ready) { background: rgba(236,226,208,.92); box-shadow: 0 2px 8px var(--shadow); }
.power:not(.ready) svg { opacity: .4; }
.power svg { width: 24px; height: 24px; margin-bottom: 2px; }
.power .cost { color: var(--ink-soft); }
.bottombar { position: absolute; left: 10px; bottom: calc(10px + var(--sab)); display: flex; gap: 8px; }
.hint { position: absolute; z-index: 6; left: 50%; top: calc(122px + var(--sat)); transform: translate(-50%, -8px); max-width: min(86vw, 360px); padding: 10px 16px; border-radius: 16px; background: rgba(42,35,32,.88); color: var(--cream); font-weight: 700; font-size: .95rem; text-align: center; opacity: 0; transition: opacity .25s, transform .25s; pointer-events: none; line-height: 1.35; }
/* A HINT NEVER EATS A GAME TAP (23 Sep): the card sits up top over the dryer, the Odd Bin and the basket, and a new
   player's first basket tap landed on it. Its body lets taps through to the game; only Got it takes a tap. */
.hint.on { opacity: 1; transform: translate(-50%, 0); pointer-events: none; }
.hint.on .hint-go { pointer-events: auto; }
.hint.sticky { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 12px 16px; }
/* a line about the Odd Bin sits to the right, clear of the bin it names (the first Load's end, 3 Dec) */
.hint.aside { left: auto; right: 10px; max-width: min(56vw, 230px); transform: translate(0, -8px); text-align: left; }
.hint.aside.on { transform: translate(0, 0); }
/* IN A LOAD (28 Dec): a message covered the basket, the Odd Bin and the heap. It stands on the one strip where no sock,
   basket or button ever is: over the machine's door, its foot on the basket's far rim (--line, set by hint()). */
.hud:not(.off) ~ .hint { left: 10px; right: 10px; top: auto; bottom: calc(100% - var(--line, 200px)); width: fit-content; max-width: 392px; margin: 0 auto; padding: 8px 14px; font-size: .88rem; line-height: 1.25; text-align: left; transform: none; transition: opacity .25s; }
.hud:not(.off) ~ .hint.on { transform: none; }
.hud:not(.off) ~ .hint.sticky { flex-direction: row; gap: 12px; padding: 4px 4px 4px 14px; }
.hud:not(.off) ~ .hint .hint-go { flex: none; min-width: 84px; padding: 8px 12px; }
.hud:not(.off) ~ .powers:not([hidden]) ~ .hint { right: 74px; }
/* a phone on its side: one line along the top, right of the pause button */
@media (orientation: landscape) and (max-height: 520px) {
  .timer { right: auto; width: 333px; } /* under the tags, so it never crosses the basket's rim */
  .hud:not(.off) ~ .hint, .hud:not(.off) ~ .powers:not([hidden]) ~ .hint { left: auto; right: 10px; top: calc(4px + var(--sat)); bottom: auto; margin: 0; max-width: calc(100vw - 366px); }
  .hud:not(.off) ~ .hint.long { font-size: .76rem; padding-left: 12px; }
  .hud:not(.off) ~ .hint.sticky { top: calc(3px + var(--sat)); padding-top: 2px; padding-bottom: 2px; }
}
.hint-go { min-height: 48px; min-width: 128px; padding: 10px 22px; border-radius: 14px; border: none; font: inherit; font-weight: 800; font-size: .95rem; background: var(--butter); color: var(--ink); cursor: pointer; }
.jarchip { padding: 6px 10px 6px 6px; gap: 3px; }
.jarchip svg { width: 24px; height: 24px; }
.jarchip span::after { content: '\\00a2'; margin-left: 1px; font-weight: 700; color: var(--ink-soft); }
.jarchip.rolled { animation: jarpop .5s ease-out; }
@keyframes jarpop { 0% { transform: scale(1); } 35% { transform: scale(1.18); box-shadow: 0 0 0 4px rgba(231,196,106,.55); } 100% { transform: scale(1); } }
/* THE FIRST TEN SECONDS (DESIGN-T2 7.2): the room comes up out of black, slowly, and a tap ends it. */
.firstten { position: absolute; inset: 0; background: #0d0f0e; opacity: 1; pointer-events: none; transition: opacity 3.2s ease-out; }
.firstten.lift { opacity: 0; }
.firstten.gone { transition: opacity .6s; opacity: 0; }
/* a found coin: it hops once where it was found, then flies to the jar (DESIGN-T2 1.5) */
.coinfly { position: absolute; width: 30px; height: 30px; pointer-events: none; will-change: transform, opacity; filter: drop-shadow(0 2px 4px rgba(0,0,0,.45)); }
.coinfly svg { width: 100%; height: 100%; }
.calm .coinfly { animation: coinfade .5s ease-out forwards; }
@keyframes coinfade { from { opacity: 0; transform: scale(.7); } 60% { opacity: 1; transform: scale(1); } to { opacity: 0; transform: scale(1); } }
/* POCKET FINDS (DESIGN-T2 2.3). A find has weight: it hops once where it was found, then rises into the
   middle of the screen with its name under it, and goes. Nothing to dismiss, play carries on. */
.findfly { position: absolute; left: 0; top: 0; pointer-events: none; will-change: transform, opacity; display: flex; flex-direction: column; align-items: center; gap: 6px; }
/* the tile is big, and it sits on a pale plate so it lifts off the sock pile instead of reading as a sticker
   lying on it. LOOKED AT at 412 and 360: at 76 px with only a drop shadow the pile showed straight through. */
.findfly canvas { width: 104px; height: 104px; border-radius: 50%; background: radial-gradient(circle, rgba(255,250,240,.95) 47%, rgba(255,250,240,.9) 50%, rgba(255,250,240,0) 53%); filter: drop-shadow(0 6px 16px rgba(0,0,0,.55)); }
.findfly b { font-size: .95rem; font-weight: 800; color: #2b2419; background: #f6efdd; padding: 4px 10px; border-radius: 10px; box-shadow: 0 2px 6px rgba(0,0,0,.35), inset 0 0 0 1px #d8c9a6; white-space: nowrap; max-width: 88vw; overflow: hidden; text-overflow: ellipsis; }
.calm .findfly { animation: coinfade .9s ease-out forwards; }
/* the results card, and the Pockets page */
.findrow { display: flex; gap: 10px; align-items: center; margin: 8px 0 2px; padding: 10px; border-radius: 14px; background: #fffaf0; box-shadow: inset 0 0 0 1px #eadfc7; }
.findrow canvas { width: 60px; height: 60px; flex: 0 0 60px; filter: drop-shadow(0 1px 2px rgba(74,58,44,.34)); }
.findrow .ft { flex: 1 1 auto; min-width: 0; }
.findrow .ft b { display: block; font-size: .96rem; }
.findrow .ft span { display: block; font-size: .84rem; color: var(--ink-soft); }
.findrow .ft i { display: block; font-size: .78rem; color: var(--ink-soft); font-style: normal; margin-top: 2px; }
/* the two Room key hooks by the door (DESIGN-T2 2.6) */
.hooks { margin: 10px 0 4px; padding: 10px; border-radius: 14px; background: #fffaf0; box-shadow: inset 0 0 0 1px #eadfc7; }
.hooks .hook { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; padding: 8px 0; border-top: 1px solid #efe4cd; }
.hooks .hook:first-of-type { border-top: 0; }
.hooks .hook b { flex: 0 0 auto; font-size: .94rem; }
.hooks .hook span { flex: 1 1 auto; font-size: .82rem; color: var(--ink-soft); }
.hooks .hookrow { flex: 1 1 100%; display: flex; gap: 8px; }
.hooks .hookrow .btn { flex: 1 1 0; min-height: 48px; padding: 8px 10px; font-size: .88rem; }
.findhead { margin: 12px 0 0; font-weight: 800; font-size: .92rem; color: var(--ink); }
.setnote { margin: 8px 0 2px; padding: 10px 12px; border-radius: 14px; background: #f7eed6; box-shadow: inset 0 0 0 1px #e0cf9f; }
.setnote b { display: block; }
.setnote span { font-size: .86rem; color: var(--ink-soft); }
.pockets { margin-top: 6px; }
.pockets h4 { margin: 14px 0 2px; font-size: 1rem; }
.pockets h4 small { display: block; font-weight: 500; font-size: .8rem; color: var(--ink-soft); }
.pockets .pgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 8px; margin-top: 8px; }
.pockets .pc { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 4px 10px; border: 0; border-radius: 14px; background: #fffaf0; box-shadow: inset 0 0 0 1px #eadfc7; min-height: 48px; font: inherit; color: inherit; cursor: pointer; }
.pockets .pc canvas { width: 62px; height: 62px; filter: drop-shadow(0 1px 2px rgba(74,58,44,.34)); }
.pockets .pc canvas.sil { filter: none; opacity: .85; }
.pockets .pc span { font-size: .74rem; line-height: 1.15; text-align: center; color: var(--ink); }
.pockets .pc.miss { background: #efe7d6; box-shadow: inset 0 0 0 1px #ded0ae; cursor: default; }
.pockets .pc.miss span { color: var(--ink-soft); }
.pockets .done { box-shadow: inset 0 0 0 2px #cdae5c; background: #fbf3e0; border-radius: 16px; padding: 8px; }
.pockets .label { font-family: var(--ui); font-size: .92rem; color: #6a5a3c; text-align: center; margin: 6px 0 2px; }
/* THE BOBBY PIN's clip (DESIGN-T2 2.5): a place at the table's edge to park one sock while she keeps looking.
   The sock itself is drawn in 3D over it; this is the clip it hangs on, and the thing her thumb aims at. */
.sockclip { position: absolute; width: 56px; height: 72px; margin: -36px 0 0 -28px; pointer-events: none; opacity: .62; transition: opacity .2s; }
.sockclip svg { width: 40px; height: 56px; margin: 8px; filter: drop-shadow(0 2px 5px rgba(0,0,0,.45)); }
.sockclip.holding { opacity: .95; }
.coinrow { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; margin: 8px 0 2px; padding: 8px 10px; border-radius: 14px; background: #fffaf0; box-shadow: inset 0 0 0 1px #eadfc7; }
.coinrow .coinlabel { flex: 0 0 100%; font-weight: 800; font-size: .84rem; color: var(--ink); margin-bottom: 2px; }
.coinrow svg { width: 26px; height: 26px; }
.coinrow .jarnote { font-weight: 800; color: var(--ink-soft); font-size: .84rem; margin-left: 4px; }
.pop { position: absolute; font-family: var(--display); font-weight: 700; color: #fff7e6; text-shadow: 0 2px 8px rgba(0,0,0,.45); font-size: 1.4rem; pointer-events: none; animation: popup 1.1s ease-out forwards; white-space: nowrap; }
@keyframes popup { 0% { opacity: 0; transform: translate(-50%, 0) scale(.7); } 15% { opacity: 1; transform: translate(-50%, -8px) scale(1.08); } 100% { opacity: 0; transform: translate(-50%, -54px) scale(1); } }
.sweepbar { position: absolute; left: 50%; bottom: calc(84px + var(--sab)); transform: translate(-50%, 12px); display: flex; align-items: center; gap: 10px; padding: 10px 16px; border-radius: 20px; background: rgba(251,245,233,.94); box-shadow: 0 4px 18px var(--shadow); color: var(--ink); font-weight: 800; white-space: nowrap; opacity: 0; transition: opacity .25s, transform .25s; pointer-events: none; }
.sweepbar.on { opacity: 1; transform: translate(-50%, 0); }
.sweepbar b { font-family: var(--display); font-size: 1.2rem; }
.sweepbar .tag { padding: 4px 10px; border-radius: 999px; background: #ebe1cc; font-size: .85rem; }
.sweepbar .tag.clean { background: #f2d58e; box-shadow: 0 0 12px rgba(242,213,142,.8); }
.handglow { display: none; }
.handglow.on { opacity: 1; }
.fog { position: absolute; border-radius: 50%; pointer-events: none; background: radial-gradient(circle, rgba(236,232,224,.96) 0%, rgba(236,232,224,.85) 40%, rgba(236,232,224,0) 70%); transition: opacity .6s; }
/* sheets */
.scrim { position: absolute; inset: 0; background: rgba(28,22,18,.45); opacity: 0; transition: opacity .25s; pointer-events: none; }
.scrim.on { opacity: 1; pointer-events: auto; }
/* MENUS ARE PAPER IN THE ROOM (DESIGN-T2 7.4): a sheet of paper sliding up, not a panel appearing. The
   shadow is soft and close the way paper's is, there is a torn looking top edge, and it comes up with a
   little overshoot rather than a spring. The paper SOUND is in audio.js ('paper'). */
.sheet { position: absolute; left: 0; right: 0; bottom: 0; max-height: 92%; display: flex; flex-direction: column; background: var(--paper); border-radius: 22px 22px 0 0; box-shadow: 0 -2px 4px rgba(74,58,44,.10), 0 -10px 26px rgba(74,58,44,.22); transform: translateY(105%); transition: transform .38s cubic-bezier(.22,.86,.28,1.02); pointer-events: none; padding-bottom: var(--sab); }
/* the paper's own top edge: a faint fibre line, so it reads as a sheet laid over the room and not a slab */
.sheet::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 3px; border-radius: 22px 22px 0 0; background: linear-gradient(90deg, rgba(255,255,255,.75), rgba(255,255,255,.3) 40%, rgba(255,255,255,.75)); pointer-events: none; }
.sheet.on { transform: translateY(0); pointer-events: auto; }
.sheet.center { top: 50%; bottom: auto; left: 50%; right: auto; width: min(92vw, 420px); border-radius: 22px; box-shadow: 0 2px 5px rgba(74,58,44,.12), 0 14px 34px rgba(74,58,44,.26); transform: translate(-50%, -40%) scale(.96); opacity: 0; transition: opacity .25s, transform .3s; max-height: 88%; }
.sheet.center.on { transform: translate(-50%, -50%) scale(1); opacity: 1; }
.sheet.tall { height: 92%; }
.sheet header { padding: 18px 20px 6px; display: flex; align-items: center; gap: 10px; }
.sheet h2 { font-family: var(--display); font-weight: 700; font-size: 1.6rem; margin: 0; flex: 1; line-height: 1.15; color: var(--ink); }
.sheet .body { padding: 6px 20px 18px; overflow-y: auto; overflow-x: hidden; overscroll-behavior-x: none; -webkit-overflow-scrolling: touch; }   /* up and down only (Stephen, 24 Sep: "I can move everything left and right"); a tab row scrolls inside itself */
.sheet .actions { position: sticky; bottom: -18px; margin: 14px -20px -18px; padding: 16px 20px 18px; background: linear-gradient(rgba(251,245,233,0), var(--paper) 22%); z-index: 2; }
.sheet .actions .btnrow:first-child { margin-top: 0; }
.sheet p { margin: 8px 0; line-height: 1.45; font-size: 1rem; }
.sheet .lead { color: var(--ink-soft); font-size: .98rem; }
.close { width: 48px; height: 48px; border-radius: 50%; border: none; background: rgba(74,58,44,.08); display: grid; place-items: center; color: var(--ink); flex: none; }
.close svg { width: 22px; height: 22px; }
.btnrow { display: flex; gap: 10px; margin-top: 14px; flex-wrap: wrap; }
.btn { min-height: 52px; padding: 12px 18px; border-radius: 16px; border: none; font-weight: 800; font-size: 1.02rem; background: var(--sage-deep); color: #fff; box-shadow: 0 3px 0 #465c43; flex: 1; cursor: pointer; }
.btn.soft { background: #ebe1cc; color: var(--ink); box-shadow: 0 3px 0 #d3c6aa; }
.btn.warm { background: #a65c34; box-shadow: 0 3px 0 #7a4124; }
.btn:active { transform: translateY(2px); box-shadow: none; }
.btn[disabled] { opacity: .45; }
.price:active, .subs button:active, .seg button:active, .tabs button:active, .dock .row4 button:active, .cell:active, .peg:active, .close:active, .power:active { transform: scale(.96); }
.mode:active { transform: translateY(3px); box-shadow: 0 1px 0 rgba(0,0,0,.15); }
.row { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 52px; border-bottom: 1px solid rgba(74,58,44,.1); }
.row label { font-weight: 700; flex: 1; align-self: stretch; display: flex; flex-direction: column; justify-content: center; }
.row small { display: block; font-weight: 600; color: var(--ink-soft); font-size: .82rem; }
.toggle { position: relative; width: 70px; height: 48px; border-radius: 24px; border: 7px solid transparent; background: #d8ccb5; background-clip: padding-box; box-shadow: inset 0 0 0 2px #9c8a6d; flex: none; }
.toggle::after { content: ''; position: absolute; top: 4px; left: 4px; width: 26px; height: 26px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25); transition: left .2s; }
.toggle[aria-checked="true"] { background-color: var(--sage-deep); box-shadow: none; }
.toggle[aria-checked="true"]::after { left: 26px; }
.seg { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0 12px; }
.seg.two { display: grid; grid-template-columns: 1fr 1fr; }
.btn.danger { background: transparent; color: #a8503a; box-shadow: inset 0 0 0 2px #e3b9a8; }
.seg button { min-height: 48px; padding: 8px 12px; border-radius: 12px; border: 2px solid #e2d6bf; background: #fff; font-weight: 700; color: var(--ink); }
.seg button[aria-pressed="true"] { border-color: var(--sage-deep); background: #eef3ea; }
.seg button[disabled], .seg button[aria-disabled="true"] { opacity: .45; }
.cards { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.mode { border-radius: 20px; padding: 14px; min-height: 150px; border: none; text-align: left; color: #fbf5e9; display: flex; flex-direction: column; justify-content: flex-end; gap: 4px; box-shadow: 0 4px 0 rgba(0,0,0,.15); position: relative; overflow: hidden; }
.mode b { font-family: var(--display); font-size: 1.3rem; }
.mode span { font-size: .85rem; font-weight: 600; line-height: 1.3; }
.mode.laundry { background: linear-gradient(160deg, #6b8666, #4b6347); }
.mode.rush { background: linear-gradient(160deg, #bf6f3c, #8f4526); }
.mode.daily { background: linear-gradient(160deg, #8a93c6, #5b6399); }
.mode svg { position: absolute; right: 10px; top: 10px; width: 44px; height: 44px; opacity: .9; }
.subs { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px; }
.subs button { min-height: 56px; border-radius: 14px; border: 2px solid #ecd9c5; background: #fff8f0; font-weight: 800; color: var(--ink); text-align: left; padding: 8px 12px; }
.subs button small { display: block; font-weight: 600; color: var(--ink-soft); font-size: .78rem; }
.subs button[aria-pressed="true"] { border-color: var(--sage-deep); background: #eef3ea; }
.subs button[disabled] { background: #f1ebe2; border-color: #e6ddcf; color: var(--ink-soft); cursor: default; }
.seg button, .tabs button, .subs button, .price { font-size: .95rem; }
.seg button small { font-size: .78rem; font-weight: 600; color: var(--ink-soft); }
.stars { display: flex; gap: 8px; justify-content: center; margin: 6px 0 2px; }
.stars svg { width: 44px; height: 44px; }
.tidyname { text-align: center; font-family: var(--display); font-size: 1.3rem; font-weight: 700; }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 12px 0; }
.stat { background: #f3ead8; border-radius: 14px; padding: 8px 4px; text-align: center; }
.stat b { display: block; font-size: 1.25rem; font-family: var(--display); }
.stat span { font-size: .72rem; font-weight: 700; color: var(--ink-soft); }
.earn { display: flex; gap: 10px; margin: 8px 0; }
.earn div { flex: 1; border-radius: 16px; padding: 10px 12px; background: linear-gradient(160deg, #fff4dc, #f5e3bb); display: flex; align-items: center; gap: 10px; font-weight: 800; }
.earn svg { width: 34px; height: 34px; flex: none; }
.earn b { font-family: var(--display); font-size: 1.5rem; }
.earn small { display: block; font-weight: 700; color: var(--ink-soft); font-size: .75rem; }
.fan { display: flex; justify-content: center; margin: 10px -20px 0; padding: 10px 20px 24px; min-height: 134px; overflow: hidden; }
.fan canvas { width: 70px; height: 94px; margin: 0 -8px; border-radius: 12px; background: #efe5d2; box-shadow: 0 3px 8px var(--shadow); transform-origin: 50% 120%; animation: dealin .45s both; }
@keyframes dealin { from { opacity: 0; transform: translateY(24px) rotate(0deg) scale(.8); } }
.board { list-style: none; margin: 0 0 8px; padding: 0; counter-reset: rank; }
.board li { counter-increment: rank; display: flex; align-items: center; gap: 10px; min-height: 40px; padding: 4px 12px; border-radius: 12px; font-weight: 700; }
.board li::before { content: counter(rank); font-family: var(--display); color: var(--ink-soft); width: 18px; }
.board li span { flex: 1; }
.board li small { color: #9a5530; font-weight: 800; margin-left: 4px; }
.board li b { font-family: var(--display); font-size: 1.1rem; }
.board li.today { background: #fff1d1; }
.note { border-radius: 16px; padding: 10px 14px; margin: 8px 0; background: #eef3ea; font-weight: 700; line-height: 1.35; }
.note.gold { background: #fff1d1; }
.reunion { position: relative; height: 120px; margin: 6px 0; }
.reunion canvas { position: absolute; top: 10px; width: 80px; height: 104px; }
.reunion .l { left: 10%; animation: meetL 1.4s .3s both; }
.reunion .r { right: 10%; animation: meetR 1.4s .3s both; }
@keyframes meetL { 0% { transform: translate(0, 20px) rotate(-18deg); } 60% { transform: translate(52%, -18px) rotate(8deg); } 100% { transform: translate(62%, 0) rotate(-4deg); } }
@keyframes meetR { 0% { transform: translate(0, 20px) rotate(18deg) scaleX(-1); } 60% { transform: translate(-52%, -18px) rotate(-8deg) scaleX(-1); } 100% { transform: translate(-62%, 0) rotate(4deg) scaleX(-1); } }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 10px; }
.cell { position: relative; border: none; border-radius: 16px; background: #f1e7d4; padding: 4px; min-height: 120px; display: flex; flex-direction: column; align-items: center; color: var(--ink); }
.cell canvas { width: 84px; height: 96px; }
.cell span { font-size: .7rem; font-weight: 700; line-height: 1.15; text-align: center; }
.cell.rare { box-shadow: 0 0 0 2px #e7c46a, 0 0 14px rgba(231,196,106,.7); }
.cell.uncommon { box-shadow: 0 0 0 2px #9fc0a0; }
.cell.oddone { background: #e9e3f2; }
.cell .count { position: absolute; top: 6px; right: 8px; font-style: normal; font-size: .72rem; font-weight: 800; background: #fff; border-radius: 10px; padding: 1px 6px; }
.tabs { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 8px; margin: 0 -4px 6px; }
.tabs button { flex: none; min-height: 48px; padding: 8px 14px; border-radius: 999px; border: none; background: #efe5d2; font-weight: 800; color: var(--ink); }
.tabs button[aria-pressed="true"] { background: var(--ink); color: var(--cream); }
.shopitem { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid rgba(74,58,44,.1); }
.swatch { width: 52px; height: 52px; border-radius: 14px; flex: none; box-shadow: inset 0 0 0 2px rgba(0,0,0,.06); display: grid; place-items: center; }
.swatch svg { width: 30px; height: 30px; }
.swatch canvas { width: 44px; height: 50px; }
.shopitem .why { color: #9a5530; font-weight: 800; }
.shopitem .soon { color: var(--ink-soft); font-weight: 800; }
.shophead { margin: 18px 0 0; font-family: var(--display); font-weight: 700; font-size: 1.1rem; }
.shophead:first-child { margin-top: 4px; }
.shopitem .txt { flex: 1; }
.shopitem b { display: block; }
.shopitem small { color: var(--ink-soft); font-weight: 600; line-height: 1.3; display: block; }
.price { min-width: 92px; min-height: 48px; border-radius: 14px; border: none; font-weight: 800; background: var(--sage-deep); color: #fff; }
.price.owned { background: #efe5d2; color: var(--ink); }
.price.equipped { background: #fff1d1; color: var(--ink); box-shadow: inset 0 0 0 2px #e7c46a; }
.price[disabled] { opacity: .5; }
.price.off { background: transparent; color: var(--ink-soft); box-shadow: inset 0 0 0 2px #d8cbb2; }
/* the Radio tab (23 Sep, the music player): a song she does not own has Listen above its price; the playing row is marked */
.radiobtns { display: flex; flex-direction: column; gap: 6px; flex: none; }
.radiobtns .price { min-width: 84px; padding: 0 10px; }
/* a song's title on one line at 360: the row's button is narrower and the title a touch smaller */
.shopitem.song b { font-size: .95rem; letter-spacing: -.01em; }
@media (max-width: 380px) { .shopitem.song .swatch { width: 44px; height: 44px; } .shopitem.song .swatch svg { width: 26px; height: 26px; } .shopitem.song b { font-size: .9rem; } }
.shopitem.playing b::before { content: '\\266A  '; }
.shopitem.radiohead { padding-top: 4px; }
/* a hero not found yet (23 Sep): its shape in shadow under its pack in the Drawer */
.cell.miss { opacity: .8; pointer-events: none; }
.cell.miss canvas { filter: brightness(0) opacity(.26); }
.cell.miss span { color: var(--ink-soft); }
.wallet { display: flex; gap: 8px; flex-wrap: wrap; }   /* 24 Sep: a fourth chip (the Sorter level) wraps instead of pushing the sheet wider than the phone */
.line { position: relative; overflow-x: auto; padding: 20px 4px 12px; margin: 0 -20px; padding-left: 20px; padding-right: 20px; scroll-behavior: smooth; }
.line .rope { position: absolute; left: -20px; right: -20px; top: 26px; height: 3px; background: repeating-linear-gradient(90deg, #b99a74 0 6px, #a78660 6px 12px); border-radius: 2px; box-shadow: 0 1px 2px rgba(0,0,0,.15); }
.pegs { position: relative; display: flex; gap: 14px; width: max-content; padding-top: 18px; }
.peg { width: 92px; flex: none; border: none; background: transparent; display: flex; flex-direction: column; align-items: center; gap: 0; color: var(--ink); min-height: 150px; padding: 0; }
.peg .pin { position: relative; z-index: 1; width: 14px; height: 30px; border-radius: 4px; background: linear-gradient(90deg, #d9b98d, #b88d5c); box-shadow: 0 2px 3px rgba(0,0,0,.2); margin-bottom: -8px; }
.peg .card { width: 86px; min-height: 110px; border-radius: 12px; background: #f3ecdf; border: 2px dashed #d8cbb2; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; padding: 10px 6px 8px; text-align: center; font-size: .72rem; font-weight: 800; line-height: 1.15; color: var(--ink-soft); transform-origin: 50% 0; }
.peg .pic { width: 56px; height: 64px; display: grid; place-items: center; }
.peg .pic canvas { width: 56px; height: 64px; filter: drop-shadow(0 2px 2px rgba(0,0,0,.18)); }
.peg:not(.got) .pic::before { content: '?'; font-family: var(--display); font-size: 1.6rem; color: #cdbd9f; }
.peg.blank .pic::before { content: ''; }
.peg .bar { display: block; width: 60px; height: 5px; border-radius: 3px; background: #e2d6bf; overflow: hidden; }
.peg .bar i { display: block; height: 100%; background: var(--sage-deep); border-radius: 3px; }
.peg.got .card { border: none; background: linear-gradient(170deg, #fff4dc, #f2dfb4); color: var(--ink); box-shadow: 0 4px 10px var(--shadow); animation: sway 4s ease-in-out infinite; }
.peg.rushpeg .card { background: #f8e6d9; border-color: #e9c3a6; }
.peg.rushpeg.got .card { background: linear-gradient(170deg, #ffe3cf, #f1bf9c); }
.peg.blank .card { background: transparent; }
.peg[aria-pressed="true"] .card { outline: 3px solid var(--sage-deep); outline-offset: 2px; }
@keyframes sway { 0%, 100% { transform: rotate(-2deg); } 50% { transform: rotate(2deg); } }
.page { background: #fffaf0; border-radius: 18px; padding: 14px 16px; box-shadow: inset 0 0 0 1px #eadfc7; margin: 8px 0; }
.page h3 { font-family: var(--display); margin: 0 0 4px; font-size: 1.2rem; }
.page .who { font-size: .8rem; font-weight: 800; color: var(--ink-soft); margin-bottom: 6px; }
.lock { color: var(--ink-soft); font-weight: 700; }
#spots { transition: opacity .25s; }
#ui:has(.scrim.on) #spots { opacity: 0; }
.wallet.room { transition: opacity .2s; }
#ui.sheeted #spots, #ui.sheeted .wallet.room { opacity: 0; transition: opacity .2s; }
.hotspot.bare .tag { display: none; }
#spots.moving { opacity: 0; transition: none; }
#spots.moving .hotspot { pointer-events: none; }
.hotspot { position: absolute; pointer-events: auto; min-width: 48px; min-height: 48px; border: none; background: transparent; border-radius: 18px; display: flex; align-items: flex-end; justify-content: center; }
.hotspot.top { align-items: flex-start; }
.hotspot.top .tag { transform: translateY(-14px); }
.hotspot.left { justify-content: flex-start; align-items: center; }
.hotspot.left .tag { transform: translateX(calc(-100% + 8px)); }
/* NO WORDS ON THE ROOM (Stephen, 24 Sep: "the words are completely covering everything on the shelf ... those areas
   should be highlighted like sparkly"). The tag stays in the markup for screen readers and the gates, unseen; the
   hotspot twinkles instead: two soft glints that come and go, a beat apart, still under reduced motion. */
.hotspot .tag { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
/* a four point star: two crossed bars with a bright heart, so it reads as a sparkle at a glance and not as a dot */
.hotspot::before, .hotspot::after { content: ''; position: absolute; width: 26px; height: 26px; pointer-events: none; background: radial-gradient(circle, rgba(255,253,240,1) 0 12%, rgba(255,232,160,.9) 22%, rgba(255,232,160,0) 40%), linear-gradient(rgba(255,250,225,.95), rgba(255,250,225,.95)) center / 2px 100% no-repeat, linear-gradient(rgba(255,250,225,.95), rgba(255,250,225,.95)) center / 100% 2px no-repeat; filter: drop-shadow(0 0 6px rgba(255,214,110,.9)); opacity: 0; transform: scale(.4); animation: twinkle 2.8s ease-in-out infinite; }
.hotspot::before { left: 22%; top: 28%; }
.hotspot::after { right: 20%; bottom: 26%; animation-delay: 1.3s; width: 18px; height: 18px; }
@keyframes twinkle { 0%, 55%, 100% { opacity: 0; transform: scale(.4) rotate(0deg); } 18% { opacity: 1; transform: scale(1) rotate(45deg); } 30% { opacity: .7; transform: scale(.8) rotate(90deg); } }
.calm .hotspot::before, .calm .hotspot::after { animation: none; opacity: .55; transform: scale(.8); }
#spots.moving .hotspot::before, #spots.moving .hotspot::after { opacity: 0; animation: none; }
.hotspot:focus-visible { outline: 3px solid var(--butter); }
.title { position: absolute; left: 0; right: 0; top: calc(18px + var(--sat)); text-align: center; pointer-events: none; }
.title h1 { margin: 0; font-family: var(--display); font-weight: 700; letter-spacing: .12em; color: var(--ink); font-size: 2.6rem; text-shadow: 0 2px 0 rgba(255,250,240,.75); }
.title p { margin: 2px 0 0; color: #5a4636; font-weight: 700; }
.wallet.room { position: absolute; right: 12px; top: calc(96px + var(--sat)); pointer-events: auto; flex-direction: column; align-items: flex-end; }
.dock { position: absolute; left: 0; right: 0; bottom: calc(14px + var(--sab)); padding: 0 16px; pointer-events: auto; display: flex; flex-direction: column; gap: 12px; align-items: stretch; }
.dock .play { min-height: 64px; border-radius: 22px; border: none; background: linear-gradient(180deg, #fbf5e9, #efe3cc); color: var(--ink); font-family: var(--display); font-weight: 700; font-size: 1.45rem; box-shadow: 0 5px 0 #c9b690, 0 10px 24px rgba(0,0,0,.35); display: flex; align-items: center; justify-content: center; gap: 12px; }
.dock .play svg { width: 40px; height: 40px; }
.dock .play:active { transform: translateY(3px); box-shadow: 0 2px 0 #c9b690, 0 6px 16px rgba(0,0,0,.3); }
.dock .row4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.dock .row4 button { min-height: 64px; border-radius: 18px; border: none; background: rgba(251,245,233,.9); color: var(--ink); font-weight: 800; font-size: .78rem; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; box-shadow: 0 3px 10px rgba(0,0,0,.25); }
.dock .row4 svg { width: 26px; height: 26px; }
.dock .badge { background: var(--clay); color: #fff; border-radius: 10px; padding: 0 6px; font-size: .7rem; margin-left: 2px; }
.howto li { margin: 8px 0; line-height: 1.4; }
.howpic { display: block; width: 100%; max-width: 320px; height: auto; margin: 0 auto 6px; }
/* the first launch: Open the dryer breathes and glows until the first Load (save.profile.seenHowTo) */
.dock .play.beckon { animation: beckon 1.8s ease-in-out infinite; }
@keyframes beckon { 0%, 100% { box-shadow: 0 5px 0 #c9b690, 0 10px 24px rgba(0,0,0,.35), 0 0 0 0 rgba(242,213,142,0); } 50% { box-shadow: 0 5px 0 #c9b690, 0 10px 24px rgba(0,0,0,.35), 0 0 0 9px rgba(242,213,142,.75); transform: scale(1.025); } }
.calm .dock .play.beckon { animation: none; box-shadow: 0 5px 0 #c9b690, 0 10px 24px rgba(0,0,0,.35), 0 0 0 6px rgba(242,213,142,.75); }
.howto svg { width: 30px; height: 30px; vertical-align: middle; margin-right: 6px; }
.sharecard { width: 100%; border-radius: 16px; box-shadow: 0 4px 12px var(--shadow); }
textarea.io { width: 100%; min-height: 90px; border-radius: 12px; border: 2px solid #e2d6bf; padding: 10px; font: 12px/1.3 ui-monospace, monospace; }
@media (min-width: 700px) {
  .sheet:not(.center) { max-width: 560px; margin: 0 auto; }
  .dock { max-width: 520px; margin: 0 auto; }
  .powers { top: calc(128px + var(--sat)); right: calc(50% - 300px); }
}
@media (prefers-reduced-motion: reduce) { .peg.got .card { animation: none; } .fan canvas, .reunion canvas { animation-duration: .01s; } }
.calm .peg.got .card { animation: none; }
.calm .fan canvas, .calm .reunion canvas { animation-duration: .01s; animation-delay: 0s; }
.calm .pop { animation-name: popfade; }
.calm .sheet, .calm .hint, .calm .sweepbar { transition-duration: .01s; }
@keyframes popfade { 0%, 70% { opacity: 1; transform: translate(-50%, -8px); } 100% { opacity: 0; transform: translate(-50%, -8px); } }
.sheet:focus { outline: none; }
`;

const I = {
  sock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2h7v9l3 3a3.5 3.5 0 0 1-5 5l-5-5z"/><path d="M8 5h7"/></svg>',
  odd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 9l3-5h12l3 5"/><path d="M10 14h4"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  spread: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4"/></svg>',
  putback: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
  lint: '<svg viewBox="0 0 40 40"><circle cx="20" cy="21" r="13" fill="#d6cabb" stroke="#a8977f" stroke-width="1.5"/><circle cx="14" cy="17" r="6" fill="#ece4d8"/><circle cx="25" cy="15" r="5" fill="#e4dacb"/><circle cx="23" cy="26" r="7" fill="#c8bba9"/><path d="M9 22c4 2 9 1 12-2M18 28c3-1 6-1 9 1" stroke="#9c8b75" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
  quarter: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#aeb6bd"/><circle cx="20" cy="20" r="15" fill="none" stroke="#8d969e" stroke-width="2" stroke-dasharray="1.6 1.4"/><circle cx="20" cy="20" r="11.5" fill="#dde2e6"/><text x="20" y="24.5" text-anchor="middle" font-family=""Tumble Label", sans-serif" font-weight="800" font-size="12" fill="#6f7880">25</text></svg>',
  reunion: '<svg viewBox="0 0 40 40"><path d="M20 33s-11-7-11-15a6 6 0 0 1 11-3 6 6 0 0 1 11 3c0 8-11 15-11 15z" fill="#e89a8c"/></svg>',
  // pocket change: a penny, a nickel, a dime and a quarter, at the sizes they really are (DESIGN-T2 1.5)
  penny: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="12" fill="#c07c4e"/><circle cx="20" cy="20" r="11" fill="none" stroke="#9a5f37" stroke-width="1.6"/><circle cx="20" cy="20" r="8" fill="#d9a074"/><text x="20" y="24" text-anchor="middle" font-family=""Tumble Label", sans-serif" font-weight="800" font-size="10" fill="#8a5330">1</text></svg>',
  nickel: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14.5" fill="#a9b0b6"/><circle cx="20" cy="20" r="13.5" fill="none" stroke="#8a9299" stroke-width="1.8"/><circle cx="20" cy="20" r="10" fill="#d7dde1"/><text x="20" y="24.5" text-anchor="middle" font-family=""Tumble Label", sans-serif" font-weight="800" font-size="11" fill="#6f7880">5</text></svg>',
  dime: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11" fill="#b4bbc1"/><circle cx="20" cy="20" r="10" fill="none" stroke="#8d969e" stroke-width="1.4" stroke-dasharray="1.4 1.2"/><circle cx="20" cy="20" r="7.5" fill="#e2e7ea"/><text x="20" y="23.5" text-anchor="middle" font-family=""Tumble Label", sans-serif" font-weight="800" font-size="9" fill="#6f7880">10</text></svg>',
  // LOOKED AT at 24 px (g-coins-412-inload.png): the first jar read as a battery, a pale lozenge with a cap, and
  // the coins inside were lost. Wider body, a dark rim, a screw band, and three big coins that carry at chip size.
  jar: '<svg viewBox="0 0 40 40"><rect x="13" y="5" width="14" height="4" rx="1.2" fill="#b39b74"/><rect x="14.5" y="8" width="11" height="3" rx="1" fill="#9d8560"/><path d="M11 12h18v20a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4z" fill="#e7f0f4" fill-opacity=".7" stroke="#7f95a1" stroke-width="2"/><circle cx="17" cy="29" r="4.4" fill="#c07c4e" stroke="#8a5330" stroke-width="1.2"/><circle cx="24.5" cy="30.5" r="3.8" fill="#aeb6bd" stroke="#7d868e" stroke-width="1.2"/><circle cx="21" cy="22.5" r="4" fill="#d9a074" stroke="#8a5330" stroke-width="1.2"/><path d="M13 14.5c1.6 4 1.4 10 0 14" stroke="#ffffff" stroke-opacity=".75" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
  // the finds ledge: a shelf with a jar, a dish and a tray on it (DESIGN-T2 2.3)
  shelf: '<svg viewBox="0 0 40 40"><rect x="3" y="28" width="34" height="4.4" rx="1.8" fill="#b08a5c"/><path d="M8 32.4v4.6M32 32.4v4.6" stroke="#b08a5c" stroke-width="3" stroke-linecap="round"/><path d="M9 12h12v16H9z" fill="#e7f0f4" fill-opacity=".85" stroke="#7f95a1" stroke-width="2.4"/><rect x="8" y="9" width="14" height="3.4" rx="1.2" fill="#c9a86e"/><circle cx="15" cy="22.5" r="4.2" fill="#c07c4e"/><path d="M24 28a7 7 0 0 1 13 0z" fill="#f1e6d2" stroke="#b09a78" stroke-width="2.2"/><circle cx="30.5" cy="24.2" r="2.8" fill="#5c8fbe"/></svg>',
  towelOn: '<svg viewBox="0 0 44 44"><path d="M6 9h32" stroke="#b99a74" stroke-width="3" stroke-linecap="round"/><path d="M11 9h22v24a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2z" fill="#8fa58a"/><path d="M11 13h22" stroke="#6f8a6a" stroke-width="3"/><path d="M11 27h22" stroke="#f6eddc" stroke-width="2"/><path d="M11 30.5h22" stroke="#f6eddc" stroke-width="1.2"/><path d="M13 35v3M17 35v3M21 35v3M25 35v3M29 35v3" stroke="#8fa58a" stroke-width="1.4" stroke-linecap="round"/></svg>',
  towelOff: '<svg viewBox="0 0 44 44"><path d="M6 9h32" stroke="#d5c7ab" stroke-width="3" stroke-linecap="round"/><path d="M11 9h22v24a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2z" fill="none" stroke="#d5c7ab" stroke-width="2" stroke-dasharray="4 3"/></svg>',
  static: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
  sheet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h11l3 3v13H5z"/><path d="M8 10c2 1 6 1 8 0M8 14c2 1 6 1 8 0"/></svg>',
  puppet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 21V8a5 5 0 0 1 10 0v13"/><circle cx="10" cy="9" r="1" fill="currentColor"/><circle cx="14" cy="9" r="1" fill="currentColor"/><path d="M9 13c2 1.5 4 1.5 6 0"/></svg>',
  spin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><path d="M12 7a5 5 0 0 1 5 5M12 17a5 5 0 0 1-5-5"/></svg>',
  basket: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18l-2 10H5z"/><path d="M8 10l2-6M16 10l-2-6M7 14h10"/></svg>',
  dryer: '<svg viewBox="0 0 48 48"><rect x="8" y="6" width="32" height="36" rx="6" fill="#fff5e6" opacity=".9"/><circle cx="24" cy="27" r="9" fill="none" stroke="#2a2320" stroke-width="3" opacity=".55"/><circle cx="16" cy="12" r="2" fill="#2a2320" opacity=".55"/></svg>',
  bolt: '<svg viewBox="0 0 48 48"><path d="M27 4L10 27h12l-3 17 19-26H26z" fill="#fff5e6" opacity=".9"/></svg>',
  cal: '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="32" height="30" rx="5" fill="#fff5e6" opacity=".9"/><path d="M8 18h32" stroke="#2a2320" stroke-width="3" opacity=".4"/><circle cx="24" cy="29" r="4" fill="#2a2320" opacity=".45"/></svg>',
  // the Shop button's price tag (24 Sep: the door button wore the settings gear, and read as Settings)
  tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7h16v-7M12 3v12M7 8l5-5 5 5"/></svg>',
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// What the dryer door opens on (DESIGN-T2 phase 0.4: remembering her last Load size and mood is not a reward,
// it is good manners, so everybody gets it). Pure, so Node can test it: the door itself is DOM.
// The Daily is never remembered as a mood (one try a day: it would open on a sheet that says "Played today").
// m:ss, for the Rush stopwatch and the medal times
export function fmtClock(t) { t = Math.max(0, Math.floor(t || 0)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; }
export const RUSH_SUBS = ['timed', 'endless', 'balance'];
export function doorDefaults({ lastSize, lastMode, lastSub } = {}, unlockedSizes = ['small'], { rushOpen = false } = {}) {
  const sizes = unlockedSizes.length ? unlockedSizes : ['small'];
  return {
    size: sizes.includes(lastSize) ? lastSize : sizes[sizes.length - 1],
    mode: lastMode === 'rush' && rushOpen ? 'rush' : 'laundry',
    sub: RUSH_SUBS.includes(lastSub) ? lastSub : 'timed',
  };
}

// The other half: what the door writes down when she starts a Load. A Daily is always Regular and always one
// try, so it never overwrites her size or her mood (before this, playing the Daily set her size back to Regular).
export function rememberPick(profile, pick) {
  if (!profile || !pick || pick.daily) return profile;
  if (pick.size) profile.lastSize = pick.size;
  if (pick.mode) profile.lastMode = pick.mode;
  if (pick.mode === 'rush') profile.lastSub = RUSH_SUBS.includes(pick.sub) ? pick.sub : 'timed';
  return profile;
}

export class UI {
  constructor(root, app) {
    this.app = app;
    const st = document.createElement('style');
    st.textContent = CSS + PAPER_CSS;
    document.head.appendChild(st);
    const el = document.createElement('div');
    el.id = 'ui';
    el.innerHTML = `
      <div class="vignette"></div>
      <div class="handglow" id="handGlow"></div>
      <div id="fogLayer"></div>
      <div id="spots"></div>
      <div class="title" id="roomTitle" hidden><h1>TUMBLE</h1><p>a cozy laundry room</p></div>
      <div class="wallet room" id="roomWallet" hidden></div>
      <div class="dock" id="dock" hidden>
        <button class="play" id="dockPlay" aria-label="Open the dryer and start a Load"><svg viewBox="0 0 48 48"><rect x="7" y="5" width="34" height="38" rx="7" fill="#b0d6c4"/><rect x="10" y="9" width="28" height="6" rx="2" fill="#f1ead8"/><circle cx="24" cy="28" r="10" fill="#5c5f60" stroke="#dedbd2" stroke-width="3"/><path d="M19 27c3-3 7 3 10 0" stroke="#e8a598" stroke-width="3" fill="none" stroke-linecap="round"/></svg>Open the dryer</button>
        <div class="row4">
          <button id="dockDrawer">${I.sock}<span>Drawer</span></button>
          <button id="dockBin">${I.odd}<span>Odd Bin</span></button>
          <button id="dockLine"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 6c6 3 14 3 20 0"/><path d="M8 8v4M16 8v4"/><rect x="5.5" y="12" width="5" height="7" rx="1.5"/><rect x="13.5" y="12" width="5" height="6" rx="1.5"/></svg><span>Clothesline</span></button>
          <button id="dockDoor" aria-label="Shop, behind the door">${I.tag}<span>Shop</span></button>
        </div>
      </div>
      <div class="hud off" id="hud">
        <div class="chip" id="chipPairs" aria-label="Pairs left">${I.sock}<span id="pairsLeft">0</span><small>pairs</small></div>
        <div class="chip" id="chipOdd" aria-label="Odd socks left">${I.odd}<span id="oddLeft">0</span><small>odd</small></div>
        <div class="chip jarchip" id="chipJar" aria-label="Coins in the jar" hidden>${I.jar}<span id="jarCents">0</span></div>
        <div class="grow"></div>
        <button class="iconbtn" id="btnPause" aria-label="Pause">${I.pause}</button>
      </div>
      <div class="timer" id="timer" hidden><i id="timerFill"></i><s class="mk" id="mkP"></s><s class="mk" id="mkG"></s><s class="mk" id="mkS"></s></div>
      <div class="rushbar" id="rushbar" hidden><div class="mult" id="mult">x1</div><div class="dots" id="dots"></div><div class="grow"></div><div class="tilt" id="tilt" role="meter" aria-label="Basket lean" aria-valuemin="-100" aria-valuemax="100" hidden><b></b><small>lean</small></div><div class="chip" id="secs" hidden aria-label="Seconds left"><span id="secsN">0</span><small id="secsL">s</small></div><div class="chip" id="score" aria-label="Points"><span id="scoreN">0</span><small>points</small></div></div>
      <div class="powers" id="powers" hidden></div>
      <div class="bottombar" id="bottombar" hidden><button class="iconbtn" id="btnSpread" aria-label="Shake the pile apart">${I.spread}</button><button class="iconbtn" id="btnPutBack" aria-label="Put it back on the table" hidden>${I.putback}</button></div>
      <div class="sockclip" id="sockClip" hidden aria-hidden="true"><svg viewBox="0 0 40 56" fill="none"><rect x="9" y="4" width="22" height="48" rx="7" stroke="#3a3a42" stroke-width="5"/><rect x="15" y="14" width="10" height="28" rx="4" fill="#3a3a42"/><path d="M14 4h12" stroke="#5a5a66" stroke-width="5" stroke-linecap="round"/></svg></div>
      <div id="pops"></div>
      <div class="scrim" id="scrim"></div>
      <section class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sheetTitle" tabindex="-1" inert><header><h2 id="sheetTitle"></h2><button class="close" id="sheetClose" aria-label="Close">${I.close}</button></header><div class="body" id="sheetBody"></div></section>
      <div class="sweepbar" id="sweepbar" role="status"></div>
      <div class="hint" id="hint" role="status" aria-live="polite"></div>
    `;
    root.appendChild(el);
    this.el = el;
    this.$ = (id) => el.querySelector('#' + id);
    this.$('btnPause').addEventListener('click', () => app.pause());
    this.$('btnSpread').addEventListener('click', () => app.spreadButton());
    this.$('btnPutBack').addEventListener('click', () => app.putBackButton());
    this.$('sheetClose').addEventListener('click', () => this.closeSheet(true));
    // a tap anywhere clears a TIMED hint early (and still reaches the game: the card lets it through); a teaching
    // hint stays for its Got it, or until she has done what it teaches (retireHint)
    document.addEventListener('pointerdown', (e) => {
      if (!this.hintSticky && this.$('hint').classList.contains('on') && !(e.target && e.target.closest && e.target.closest('#hintGo'))) this.hideHint();
    }, true);
    this.$('scrim').addEventListener('click', () => { if (this.sheetDismissable) this.closeSheet(true); });
    this.hintTimer = 0;
    this.sheetStack = [];
    // what sits behind a sheet goes inert while it is open (keyboard and screen readers stay in the sheet)
    this.behind = ['hud', 'dock', 'spots', 'bottombar', 'powers', 'roomWallet'];
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (this.open) { if (this.sheetDismissable) { e.preventDefault(); this.closeSheet(true); } }
      else if (app.game.state === 'play' || app.game.state === 'sweep') app.pause();
    });
  }

  // a rebuilt chip row keeps its pressed chip in view
  centerTabs(body) {
    for (const row of body.querySelectorAll('.tabs')) {
      const on = row.querySelector('[aria-pressed="true"]');
      if (on) row.scrollLeft = on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
    }
  }

  // the Bobby Pin's clip, placed where play.js says the table's edge is
  setClip(pt, holding) {
    const c = this.$('sockClip');
    if (!c) return;
    if (!pt) { c.hidden = true; return; }
    c.hidden = false;
    c.style.left = Math.round(pt.x) + 'px';
    c.style.top = Math.round(pt.y) + 'px';
    c.classList.toggle('holding', !!holding);
  }

  // ---------- HUD ----------
  showHUD(on, mode) {
    this.$('hud').classList.toggle('off', !on);
    if (!on) this.setClip(null);
    const rush = on && mode === 'rush';
    this.$('timer').hidden = !rush;
    this.$('rushbar').hidden = !rush;
    this.$('powers').hidden = !rush;
    this.$('bottombar').hidden = !on;
    if (rush) this.buildPowers();
  }

  buildPowers() {
    const P = this.app.powerDefs();
    this.$('powers').innerHTML = P.map((p) => `<button class="power" data-power="${p.key}" aria-disabled="true" aria-label="${esc(p.name)}, costs ${p.cost} dots">${I[p.icon]}<span>${esc(p.name)}</span><span class="cost">${p.cost} dots</span></button>`).join('');
    this.$('powers').querySelectorAll('.power').forEach((b) => b.addEventListener('click', () => this.app.usePower(b.dataset.power)));
  }

  updateHUD(S, extra = {}) {
    if (!S) return;
    this.$('pairsLeft').textContent = S.pairsLeft();
    this.$('oddLeft').textContent = S.oddLeft();
    this.$('chipOdd').style.display = S.oddLeft() ? '' : 'none';
    if (S.mode === 'rush') {
      const timer = this.$('timer');
      if (S.sub === 'endless') {
        this.$('timerFill').style.transform = `scaleX(${Math.max(0, Math.min(1, S.timeLeft / 60))})`;
        timer.classList.toggle('low', S.timeLeft < 8);
        for (const id of ['mkP', 'mkG', 'mkS']) this.$(id).hidden = true;
      } else if (S.medalTimes) {
        // no cutoff: the bar fills with the time taken, toward the bronze time, in the colour of the medal still in reach
        const M = S.medalTimes, span = Math.max(1, M.bronze);
        this.$('timerFill').style.transform = `scaleX(${Math.max(0, Math.min(1, S.clock / span))})`;
        const now = S.medalNow() || 'none';
        for (const m of ['platinum', 'gold', 'silver', 'bronze', 'none', 'low']) timer.classList.toggle(m, m === now);
        for (const [id, m] of [['mkP', 'platinum'], ['mkG', 'gold'], ['mkS', 'silver']]) { const el = this.$(id); el.hidden = false; el.style.left = `${(M[m] / span) * 100}%`; }
        const secs = this.$('secs');
        for (const m of ['platinum', 'gold', 'silver', 'bronze']) secs.classList.toggle('medal-' + m, m === now);
        secs.setAttribute('aria-label', 'Time so far');
        this.$('secsN').textContent = fmtClock(S.clock);
        this.$('secsL').textContent = now === 'none' ? 'no medal' : now;
      }
      this.$('mult').textContent = 'x' + S.mult;
      const tilt = this.$('tilt');
      tilt.hidden = S.sub !== 'balance';
      if (S.sub === 'balance') {
        const k = Math.max(-1, Math.min(1, (S.tilt || 0)));
        tilt.querySelector('b').style.left = `${50 + k * 46}%`;
        tilt.setAttribute('aria-valuenow', String(Math.round(k * 100)));
      }
      this.$('scoreN').textContent = S.stats.rushPoints.toLocaleString();
      this.$('secs').hidden = S.sub !== 'endless' && !S.medalTimes;
      if (S.sub === 'endless') { this.$('secsN').textContent = String(Math.ceil(S.timeLeft)); this.$('secsL').textContent = 's'; }
      const dots = this.$('dots');
      const want = 8;
      if (dots.children.length !== want) dots.innerHTML = '<b></b>'.repeat(want);
      [...dots.children].forEach((d, i) => d.classList.toggle('on', i < S.dots));
      this.$('powers').querySelectorAll('.power').forEach((b) => {
        const ok = !!this.app.powerReady(b.dataset.power);
        if (b.classList.contains('ready') !== ok) { b.classList.toggle('ready', ok); b.setAttribute('aria-disabled', String(!ok)); }
        b.hidden = !this.app.powerOwned(b.dataset.power);
      });
    }
    this.$('handGlow').classList.toggle('on', !!extra.pocket);
    // something is in the hand: the way to put it back is on the screen (a covered table has no empty spot to tap)
    const pb = this.$('btnPutBack');
    if (pb.hidden === !!extra.pocket) pb.hidden = !extra.pocket;
  }

  // the Sweep (DESIGN 10.4): shots made and missed, and the Clean Load bonus or the strays still out
  sweepBar(S) {
    const el = this.$('sweepbar');
    if (!S) { el.classList.remove('on'); this.sweepKey = ''; return; }
    const st = S.stats, left = S.strays().length;
    const key = `${st.shotsMade}|${st.shotsMissed}|${left}|${st.cleanLoad}`;
    if (key !== this.sweepKey) {
      this.sweepKey = key;
      const tag = st.cleanLoad ? '<span class="tag clean">Clean Load</span>' : left ? `<span class="tag">${left} ${left === 1 ? 'stray' : 'strays'}</span>` : '<span class="tag">All swept</span>';
      el.innerHTML = `<b>Sweep</b><span>${st.shotsMade} made, ${st.shotsMissed} missed</span>${tag}`;
    }
    el.classList.add('on');
  }

  // A hint reads at a new player's pace (a tester, Sep 17: "the instructions move too fast"): a teaching hint
  // (opts.sticky) stays until its Got it button, or until she has done what it teaches (opts.id, retireHint); a timed
  // hint lasts at least 1.8 s plus 55 ms a character (opts.exact keeps the given time, for hints tied to a clock) and a
  // tap anywhere clears it. Neither ever takes a tap meant for the game (23 Sep).
  hint(text, ms = 2600, opts = {}) {
    const h = this.$('hint');
    const sticky = !!opts.sticky;
    this.hintSticky = sticky;
    this.hintId = opts.id || null;
    h.innerHTML = '';
    const t = document.createElement('span'); t.className = 'hint-text'; t.textContent = text; h.appendChild(t);
    if (sticky) {
      const b = document.createElement('button'); b.type = 'button'; b.id = 'hintGo'; b.className = 'hint-go'; b.textContent = 'Got it';
      b.addEventListener('click', (e) => { e.stopPropagation(); this.hideHint(); });
      h.appendChild(b);
    }
    h.classList.toggle('sticky', sticky);
    h.classList.toggle('aside', !!opts.aside);
    h.classList.toggle('long', text.length > 64);
    this.placeHint();
    h.classList.add('on');
    clearTimeout(this.hintTimer);
    this.hintTimer = 0;
    if (!sticky) this.hintTimer = setTimeout(() => this.hideHint(), opts.exact ? ms : Math.max(ms, 1800 + text.length * 55));
  }

  // the foot of an in-Load message: a hair above the basket's far rim, wherever this screen draws it
  placeHint() {
    const R = this.app.game && this.app.game.render;
    if (R && R.rimLine) this.$('hint').style.setProperty('--line', Math.round(R.rimLine - 4) + 'px');
  }

  hideHint() {
    clearTimeout(this.hintTimer);
    this.hintTimer = 0;
    this.hintId = null;
    this.hintSticky = false;
    this.$('hint').classList.remove('on');
  }

  // a teaching hint goes once she has done what it teaches (only if it is the one still showing)
  retireHint(id) { if (id && this.hintId === id) this.hideHint(); }

  // ---------- pocket change (DESIGN-T2 1.5) ----------
  // The jar pill in a Load. It only appears once she has found something.
  setJar(cents, { rolled = 0 } = {}) {
    const chip = this.$('chipJar');
    if (!chip) return;
    const n = Math.max(0, Math.floor(cents || 0));
    chip.hidden = false;
    this.$('jarCents').textContent = String(n);
    if (rolled) { chip.classList.remove('rolled'); void chip.offsetWidth; chip.classList.add('rolled'); }
  }
  hideJar() { const c = this.$('chipJar'); if (c) { c.hidden = true; c.classList.remove('rolled'); } }

  // A coin appears where the moment happened, hops once, then flies to the jar pill. Never a pop up, never a
  // number bigger than the coin. With reduceMotion it just fades in the pill instead.
  coinFly(kind, x, y, { calm = false } = {}) {
    const chip = this.$('chipJar');
    if (chip) chip.hidden = false;
    const el = document.createElement('div');
    el.className = 'coinfly';      // with reduceMotion, html.calm gives it the fade instead of the flight
    el.innerHTML = I[kind] || I.penny;
    const target = chip && !chip.hidden ? chip.getBoundingClientRect() : { left: window.innerWidth - 80, top: 20, width: 40, height: 40 };
    const tx = target.left + target.width / 2 - 15, ty = target.top + target.height / 2 - 15;
    if (calm) {
      // no flight: the coin appears at the pill and fades, so nothing moves across the table
      el.style.left = tx + 'px';
      el.style.top = ty + 'px';
      this.$('pops').appendChild(el);
      setTimeout(() => el.remove(), 560);
      return;
    }
    el.style.left = (x - 15) + 'px';
    el.style.top = (y - 15) + 'px';
    this.$('pops').appendChild(el);
    const dx = tx - (x - 15), dy = ty - (y - 15);
    // one hop where it was found, then the flight: coins have weight, they do not bounce like plastic
    const frames = [
      { transform: 'translate(0,0) scale(.6)', opacity: 0, offset: 0 },
      { transform: 'translate(0,-26px) scale(1.05)', opacity: 1, offset: 0.22 },
      { transform: 'translate(0,0) scale(1)', opacity: 1, offset: 0.38 },
      { transform: 'translate(0,-10px) scale(1)', opacity: 1, offset: 0.46 },
      { transform: `translate(${dx}px,${dy}px) scale(.8)`, opacity: 1, offset: 0.95 },
      { transform: `translate(${dx}px,${dy}px) scale(.5)`, opacity: 0, offset: 1 },
    ];
    let done = false;
    const finish = () => { if (!done) { done = true; el.remove(); } };
    if (el.animate) {
      const a = el.animate(frames, { duration: 1050, easing: 'ease-in-out', fill: 'forwards' });
      a.onfinish = finish;
    }
    setTimeout(finish, 1300);   // a browser without animate(), or a tab that slept, still cleans up
  }

  // the coins found this Load, drawn as coins, then the jar (the one new line on the results sheet)
  coinLine(coins, jar) {
    if (!coins || !coins.coins || !coins.coins.length) return '';
    const shown = coins.coins.slice(0, 14).map((c) => I[c.kind] || I.penny).join('');
    const more = coins.coins.length > 14 ? ` and ${coins.coins.length - 14} more` : '';
    // The coins, then the jar, and nothing else: the Quarters box right above already says how many rolled, and
    // saying it twice thirty pixels apart is what it looked like in the picture.
    const left = jar ? ` ${jar.cents} left in the jar.` : '';
    return `<div class="coinrow" aria-label="Coins found this Load"><b class="coinlabel">In the pockets</b>${shown}<span class="jarnote">${coins.cents} cents${esc(more)}.${left}</span></div>`;
  }

  popup(text, x, y) {
    const p = document.createElement('div');
    p.className = 'pop';
    p.textContent = text;
    p.style.left = x + 'px';
    p.style.top = y + 'px';
    this.$('pops').appendChild(p);
    setTimeout(() => p.remove(), 1200);
  }

  // lint fog puffs (Rush tier 6+): occluding clouds, never a global dimming (OPUS_PROMPT rule)
  setFog(puffs) {
    const L = this.$('fogLayer');
    L.innerHTML = (puffs || []).map((f) => `<div class="fog" style="left:${f.x - f.r}px;top:${f.y - f.r}px;width:${f.r * 2}px;height:${f.r * 2}px;opacity:${f.a}"></div>`).join('');
  }

  // ---------- sheets ----------
  openSheet(title, html, { center = false, dismiss = true, onClose = null, tall = false } = {}) {
    this.hideHint();
    // paper, not a panel (DESIGN-T2 7.4). Only when one is not already open: opening a sheet from a sheet
    // is one movement, and two paper sounds on top of each other is a shuffle.
    if (!this.open) this.app.audio.play('paper');
    const s = this.$('sheet');
    if (!this.open) this.returnFocus = document.activeElement;
    s.inert = false;
    for (const id of this.behind) this.$(id).inert = true;
    if (s.classList.contains('center') !== center) {
      // a new shape starts from its own closed pose instead of morphing out of the old one
      s.style.transition = 'none';
      s.classList.remove('on');
      s.classList.toggle('center', center);
      void s.offsetWidth;
      s.style.transition = '';
    }
    // long lists (the shop, the Drawer) open at full height, so the sheet does not jump as a tab changes
    s.classList.toggle('tall', tall && !center);
    s.classList.remove('ticket');   // only the result is a ticket (set by results())
    // a bottom sheet covers the room's tags and wallet: fade them instead of slicing them
    this.el.classList.toggle('sheeted', !center);
    this.$('sheetTitle').textContent = title;
    this.$('sheetBody').innerHTML = html;
    this.$('sheetBody').scrollTop = 0;
    this.$('sheetClose').hidden = !dismiss;
    this.sheetDismissable = dismiss;
    this.onClose = onClose;
    // slide in on the next frame; a sheet closed before that frame must stay closed
    const token = (this.sheetToken = (this.sheetToken || 0) + 1);
    requestAnimationFrame(() => { if (!this.open || token !== this.sheetToken) return; s.classList.add('on'); this.$('scrim').classList.add('on'); if (!s.contains(document.activeElement)) s.focus({ preventScroll: true }); });
    this.open = true;
    return this.$('sheetBody');
  }

  closeSheet(user = false) {
    if (!this.open) return;
    this.app.audio.play('paperOff');      // the sheet is laid back down (DESIGN-T2 7.4)
    this.sheetToken = (this.sheetToken || 0) + 1;
    this.$('sheet').classList.remove('on');
    this.$('scrim').classList.remove('on');
    this.open = false;
    this.el.classList.remove('sheeted');
    const cb = this.onClose;
    this.onClose = null;
    this.$('sheet').inert = true;
    for (const id of this.behind) this.$(id).inert = false;
    const back = this.returnFocus;
    this.returnFocus = null;
    if (back && back.isConnected && back !== document.body) back.focus({ preventScroll: true });
    if (cb) cb(user);
  }

  // ---------- flat sock thumbnails ----------
  sockCanvas(seed, { w = 84, h = 96, insideOut = false, hero = null, tile = 96 } = {}) {
    const c = document.createElement('canvas');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = w * dpr; c.height = h * dpr;
    const draw = (first) => {
      try {
        const sp = decode(seed);
        const silId = hero ? Math.max(0, SILHOUETTES.findIndex((s) => s.key === hero.silhouette)) : sp.silhouette;
        // seen large, a sock of the fabric packs wears its cut cloth (drawn again once, when its sheet has come)
        const fabric = hero && hero.fabric && !insideOut && w >= 70 ? fabricOf(this.app, hero, silId, first ? () => draw(false) : null) : null;
        const bytes = this.app.thumbTile(seed, tile, !!fabric);
        const f = renderFlat(bytes, tile, silId, { w: c.width, h: c.height, insideOut, pad: 0.08, fabric });
        const x = c.getContext('2d');
        x.putImageData(new ImageData(f.rgba, f.w, f.h), 0, 0);
      } catch (e) { console.warn('TUMBLE: thumbnail failed', e); }
    };
    draw(true);
    return c;
  }

  // a pocket find's round tile as a canvas (DESIGN-T2 2.3)
  findCanvas(id, size = 96, silhouette = false) {
    const c = document.createElement('canvas');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const px = Math.round(size * dpr);
    c.width = px; c.height = px;
    if (silhouette) c.className = 'sil';
    try {
      const bytes = this.app.findTile(id, px, silhouette);
      if (bytes) this.app.game && c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(bytes), px, px), 0, 0);
    } catch (e) { console.warn('TUMBLE: find tile failed', e); }
    // PAINTED ART (23 Sep, docs/FINDS-ART-PROMPTS.md): a PNG at assets/finds/<id>.png, listed in its manifest, is laid
    // over the recipe the moment it loads; a missing or slow file leaves the recipe showing. A silhouette stays a recipe.
    if (!silhouette && this.app.findArt && this.app.findArt.has(id)) {
      const img = new Image();
      img.onload = () => { const x = c.getContext('2d'); x.clearRect(0, 0, px, px); x.drawImage(img, 0, 0, px, px); };
      img.src = `assets/finds/${id}.png?v=${VERSION}`;
    }
    return c;
  }

  // A find turns up. It hops once where it was found, rises with its name, and goes: no pop up, nothing to
  // dismiss, and play never stops. With reduceMotion it fades in the middle instead.
  findFly(id, name, x, y, { calm = false, hold = false } = {}) {
    const el = document.createElement('div');
    el.className = 'findfly';
    el.appendChild(this.findCanvas(id, 104));
    const b = document.createElement('b');
    b.textContent = name;
    el.appendChild(b);
    const cx = window.innerWidth / 2, cy = Math.max(120, window.innerHeight * 0.38);
    const sx = calm ? cx : (x === undefined || x === null ? cx : x);
    const sy = calm ? cy : (y === undefined || y === null ? cy : y);
    el.style.transform = `translate(${Math.round(sx - 72)}px,${Math.round(sy - 62)}px)`;
    this.$('pops').appendChild(el);
    if (calm) { setTimeout(() => el.remove(), 1000); return; }
    const dx = cx - sx, dy = cy - sy;
    const frames = [
      { transform: `translate(${sx - 72}px,${sy - 62}px) scale(.4)`, opacity: 0, offset: 0 },
      { transform: `translate(${sx - 72}px,${sy - 62 - 30}px) scale(1.02)`, opacity: 1, offset: 0.16 },
      { transform: `translate(${sx - 72}px,${sy - 62}px) scale(.96)`, opacity: 1, offset: 0.26 },
      { transform: `translate(${sx - 72 + dx}px,${sy - 62 + dy}px) scale(1.1)`, opacity: 1, offset: 0.52 },
      { transform: `translate(${sx - 72 + dx}px,${sy - 62 + dy}px) scale(1.1)`, opacity: 1, offset: 0.86 },
      { transform: `translate(${sx - 72 + dx}px,${sy - 62 + dy - 16}px) scale(1)`, opacity: 0, offset: 1 },
    ];
    let done = false;
    const finish = () => { if (!done) { done = true; el.remove(); } };
    // `hold` stops the flight at the frame where it is SETTLED and fully visible, and never removes it. It is
    // for a picture: a gate's screenshot takes seconds on the software renderer here, by which time a 2.4 s
    // flight has faded, and three shots of an empty table is what "we looked at it" turns into.
    if (el.animate) {
      const a = el.animate(hold ? frames.slice(0, -1) : frames, { duration: hold ? 1400 : 2400, easing: 'ease-out', fill: 'forwards' });
      if (!hold) a.onfinish = finish;
    }
    if (!hold) setTimeout(finish, 2700);
  }

  // Nothing a Load turned up survives the Load. Without this a held find (?holdfind, for a picture) walked
  // into the room with her and sat over the table.
  clearFinds() { for (const el of this.$('pops').querySelectorAll('.findfly')) el.remove(); }

  // the find this Load turned up, on the results sheet, and any set it finished
  findLine(out) {
    if (!out || !out.find) return '';
    const f = out.find;
    const set = this.app.setById(f.set);
    let h = `<p class="findhead">Something turned up</p>`
      + `<div class="findrow" id="findRow"><div class="ft"><b>${esc(f.name)}</b><span>${esc(f.flavor)}</span>`
      + `<i>It is on the ledge now${set ? `, one of ${esc(set.name)}` : ''}.</i></div></div>`;
    for (const s of out.sets || []) {
      h += `<div class="setnote"><b>${esc(s.name)} is complete.</b><span>Its things have been set out together on the ledge, with a label.</span></div>`;
    }
    return h;
  }

  // ---------- how to play (shown before the first Load; studio standard) ----------
  // dismiss: the sheet can be closed without starting (onCancel runs); the first launch and the pause menu both allow it
  howTo(onDone, label = 'Start my first Load', { dismiss = true, onCancel = null, picture = false } = {}) {
    // THE FIRST MINUTE (3 Dec 2026): the very first time the dryer opens, the goal is drawn above the words
    const body = this.openSheet('How to play', `${picture ? '<svg class="howpic" viewBox="0 0 300 92" role="img" aria-label="Two matching socks roll into a ball, and the ball goes in the basket"><g transform="translate(4 16)"><path d="M6 2H26V36L40 46C46 50 44 60 36 60H18C10 60 6 54 6 46Z" fill="#fbf5e9" stroke="#4a3a2c" stroke-width="2.5" stroke-linejoin="round"/><rect x="7.5" y="3.5" width="17" height="7" fill="#8fa58a"/><rect x="7.5" y="17" width="17" height="5" fill="#d08a5c"/><rect x="7.5" y="27" width="17" height="5" fill="#d08a5c"/></g><g transform="translate(52 16)"><path d="M6 2H26V36L40 46C46 50 44 60 36 60H18C10 60 6 54 6 46Z" fill="#fbf5e9" stroke="#4a3a2c" stroke-width="2.5" stroke-linejoin="round"/><rect x="7.5" y="3.5" width="17" height="7" fill="#8fa58a"/><rect x="7.5" y="17" width="17" height="5" fill="#d08a5c"/><rect x="7.5" y="27" width="17" height="5" fill="#d08a5c"/></g><path d="M102 52h18m-6-6 6 6-6 6" fill="none" stroke="#4a3a2c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="148" cy="52" r="19" fill="#fbf5e9" stroke="#4a3a2c" stroke-width="2.5"/><path d="M131 46c10 4 24 4 34 0M131 58c10-4 24-4 34 0" fill="none" stroke="#d08a5c" stroke-width="4"/><path d="M134 40c8 3 20 3 28 0" fill="none" stroke="#8fa58a" stroke-width="4"/><path d="M176 52h18m-6-6 6 6-6 6" fill="none" stroke="#4a3a2c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="252" cy="44" r="15" fill="#fbf5e9" stroke="#4a3a2c" stroke-width="2.5"/><path d="M239 40c8 3 18 3 26 0" fill="none" stroke="#d08a5c" stroke-width="3.5"/><path d="M212 50H292L283 88H221Z" fill="#c99a62" stroke="#4a3a2c" stroke-width="2.5" stroke-linejoin="round"/><path d="M216 62H288M219 75H285M236 50 238 88M252 50V88M268 50 266 88" stroke="#a87a48" stroke-width="2"/><path d="M240 24l3-7m9 4v-8m9 11 4-6" stroke="#d6a43a" stroke-width="2.5" stroke-linecap="round"/></svg>' : ''}
      <p class="lead">The dryer just finished. Every sock on the table has a twin somewhere in the pile, except a few odd ones.</p>
      <ol class="howto">
        <li><b>Find a pair.</b> Tap a sock to pick it up, then tap its twin. They roll into a ball.</li>
        <li><b>Basket it.</b> Flick the ball up toward the basket, or tap the basket to toss it in gently.</li>
        <li><b>Odd socks</b> have no twin on the table. Tap one, then tap the Odd Bin; its mate may turn up in a later Load.</li>
        <li><b>Drag</b> a sock to dig through the pile, and swipe with two fingers (or tap the arrows button) to spread it out.</li>
      </ol>
      <p><b>Laundry Day</b> has no timer and nothing to fail. Misses stay on the table and cost nothing.</p>
      <div class="btnrow${picture ? ' actions' : ''}"><button class="btn" id="howGo">${esc(label)}</button></div>
    `, { center: false, dismiss, onClose: (user) => { if (user && onCancel) onCancel(); } });
    body.querySelector('#howGo').addEventListener('click', () => { this.closeSheet(); onDone(); });
  }

  // ---------- Rush rules, shown before the first Rush Load of each kind ----------
  rushHow(sub, onGo, onBack) {
    const extra = {
      timed: 'Nothing stops you: take as long as you like. The Load sets four times to beat, bronze, silver, gold and platinum, and a medal pays extra points.',
      endless: 'You start with 40 seconds. Every pair in the basket adds 4, and the dryer keeps feeding new socks.',
      balance: 'Every ball tips the basket toward where it landed. Tap the basket to settle it (it costs a point of streak); lean it too far and it spills.',
      daily: 'Everyone gets the same Load today, with the same four medal times, and you get one try at it.',
    }[sub] || '';
    const body = this.openSheet('Rush', `
      <p class="lead">The same pile, now with points and a stopwatch.</p>
      <ol class="howto">
        <li><b>Streaks.</b> Every 3 correct pairs in a row raises your multiplier, up to x5. A mismatch, a wrong sock in the Odd Bin or a missed shot resets it.</li>
        <li><b>Long shots</b> from far down the table score 25 percent more points.</li>
        <li><b>Power dots.</b> You earn one for every 5 pairs in a row. Spend them on the powers you have earned on the Clothesline.</li>
        <li><b>Lint fog</b> drifts over busier Loads; a Dryer Sheet clears it.</li>
      </ol>
      <p>${esc(extra)}</p>
      <div class="btnrow"><button class="btn soft" id="rhBack">Back</button><button class="btn warm" id="rhGo">Start</button></div>
    `, { dismiss: false });
    body.querySelector('#rhGo').addEventListener('click', () => { this.closeSheet(); onGo(); });
    body.querySelector('#rhBack').addEventListener('click', () => { this.closeSheet(); onBack && onBack(); });
  }

  // ---------- the dryer door: modes and sizes (DESIGN 10.2) ----------
  modes(state, onPick) {
    const { sizes, unlockedSizes, sizeHints, sizeLocks, dailyPlayed, rushOpen } = state;
    const d = doorDefaults(state, unlockedSizes, { rushOpen });
    let size = d.size;
    const again = state.again;
    const body = this.openSheet('Open the dryer', `
      ${again ? `<div class="btnrow" style="margin-top:0"><button class="btn warm" id="mSame">Same again<small>${esc(again.label)}</small></button></div>` : ''}
      <p class="lead">Pick a mood, then a Load size.</p>
      <div class="cards">
        <button class="mode laundry" id="mLaundry">${I.dryer}<b>Laundry Day</b><span>No timer, no fail. Just the pile and the hum.</span></button>
        <button class="mode rush" id="mRush">${I.bolt}<b>Rush</b><span>Medal times, streaks and four powers.</span></button>
      </div>
      <div id="rushSubs" ${d.mode === 'rush' ? '' : 'hidden'}>
        <div class="subs">
          <button data-sub="timed" aria-pressed="${d.mode === 'rush' && d.sub === 'timed'}">Timed<small>Four times to beat.</small></button>
          <button data-sub="endless" aria-pressed="${d.mode === 'rush' && d.sub === 'endless'}">Endless<small>Every basket buys time.</small></button>
          <button data-sub="balance" aria-pressed="${d.mode === 'rush' && d.sub === 'balance'}">Basket Balance<small>Keep the basket level.</small></button>
          <button data-sub="daily" ${dailyPlayed ? 'disabled' : ''}>Daily Rush<small>${dailyPlayed ? 'Played today.' : 'One try, same Load for everyone.'}</small></button>
        </div>
      </div>
      <p style="margin-top:14px"><b>Load size</b></p>
      <div class="seg two" id="sizes">${sizes.map((s) => `<button data-size="${s.key}" aria-pressed="${s.key === size}" ${unlockedSizes.includes(s.key) ? '' : 'aria-disabled="true"'}>${esc(s.name)} <small>${s.pairs} pairs</small></button>`).join('')}</div>
      <p class="lead" id="sizeHint">${esc(sizeHints)}</p>
      <div class="btnrow"><button class="btn soft" id="mDaily">Daily Laundry Day</button></div>
    `);
    body.querySelectorAll('[data-size]').forEach((b) => b.addEventListener('click', () => {
      // a locked size says how it opens instead of doing nothing
      if (!unlockedSizes.includes(b.dataset.size)) { body.querySelector('#sizeHint').textContent = (sizeLocks || {})[b.dataset.size] || sizeHints; return; }
      size = b.dataset.size;
      body.querySelectorAll('[data-size]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
    body.querySelector('#mSame')?.addEventListener('click', () => { this.closeSheet(); onPick({ ...again.pick }); });
    body.querySelector('#mLaundry').addEventListener('click', () => { this.closeSheet(); onPick({ mode: 'laundry', size }); });
    body.querySelector('#mRush').addEventListener('click', () => {
      if (!rushOpen) { this.hint('Rush opens after your first Load.'); return; }
      const r = body.querySelector('#rushSubs');
      r.hidden = !r.hidden;
    });
    body.querySelectorAll('[data-sub]').forEach((b) => b.addEventListener('click', () => {
      this.closeSheet();
      if (b.dataset.sub === 'daily') onPick({ mode: 'rush', sub: 'timed', daily: true, size: 'regular' });
      else onPick({ mode: 'rush', sub: b.dataset.sub, size });
    }));
    body.querySelector('#mDaily').addEventListener('click', () => { this.closeSheet(); onPick({ mode: 'laundry', daily: true, size: 'regular' }); });
  }

  // ---------- the sound reel (a tester's screen, opened by ?reel=1): every sound once, in order, each named ----------
  soundReel() {
    const names = ['grab', 'fly', 'whoosh', 'toss', 'shuffle', 'thwip', 'basket', 'rim', 'land', 'flop', 'huh', 'flip', 'flipSoft', 'bin', 'reunion', 'match', 'doorOpen', 'dryerEnd', 'ding', 'click', 'coin', 'roll', 'find', 'findSet', 'paper', 'paperOff', 'peg', 'results', 'power', 'tick', 'tip'];
    const html = `<p class="lead">Every sound in the game, in order. Tap one to hear it alone.</p>
      <div class="btnrow" style="margin-top:0"><button class="btn" id="reelAll">Play every sound</button></div>
      <div class="seg" id="reelList" style="margin-top:14px">${names.map((n, i) => `<button data-reel="${n}">${i + 1}. ${n}</button>`).join('')}</div>`;
    const body = this.openSheet('Sound reel', html, { tall: true });
    const audio = this.app.audio;
    const one = (n) => {
      audio.unlock();
      body.querySelectorAll('[data-reel]').forEach((b) => b.classList.toggle('on', b.dataset.reel === n));
      audio.play(n, { speed: 1 });
    };
    body.querySelectorAll('[data-reel]').forEach((b) => b.addEventListener('click', () => one(b.dataset.reel)));
    let run = 0;
    body.querySelector('#reelAll').addEventListener('click', () => {
      const mine = ++run;
      names.forEach((n, i) => setTimeout(() => { if (mine === run && body.isConnected) one(n); }, i * 1300));
    });
  }

  // ---------- results (DESIGN 10.5) ----------
  results(data, { onAgain, onRoom, onShare, onLore, onRadio }) {
    const { session: S, out, title, daily, board, days } = data;
    const st = S.stats;
    const tidyLevel = { spotless: 3, tidy: 2, 'lived-in': 1 }[out.tidy];
    const tidyName = { spotless: 'Spotless', tidy: 'Tidy', 'lived-in': 'Lived in' }[out.tidy];
    const jar = out.jar || { cents: 0, rolled: 0 };
    let html = `<p class="lead">${esc(title)}</p>`;
    if (S.mode === 'laundry') {
      html += `<div class="stars" aria-label="Tidy rating ${tidyName}">${[1, 2, 3].map((i) => (i <= tidyLevel ? I.towelOn : I.towelOff)).join('')}</div><div class="tidyname">${tidyName}</div>`;
      const tidyLine = out.tidy === 'spotless' ? 'No misses. Every shot went in.' : 'All put away. Land every shot for Spotless.';
      html += `<p class="lead" style="text-align:center">${tidyLine}</p>`;
    } else {
      // Timed and Basket Balance (23 Sep, no cutoff): the medal and the time first, then the points it went into
      if (S.medalTimes) {
        const M = S.medalTimes, medal = S.medal, cap = (m) => m.charAt(0).toUpperCase() + m.slice(1);
        const order = ['platinum', 'gold', 'silver', 'bronze'];
        const next = medal ? order[order.indexOf(medal) - 1] : 'bronze';
        const line = !st.completed ? 'The Load was not finished, so no medal this time.'
          : medal === 'platinum' ? `Platinum is under ${fmtClock(M.platinum)}. Nothing is faster.`
          : `${cap(medal || 'bronze')}${medal ? ' is' : ' was'} under ${fmtClock(M[medal || 'bronze'])}. ${cap(next)} is under ${fmtClock(M[next])}.`;
        const bestLine = data.best && st.completed && data.best < st.clock - 0.05 ? ` Your best on this size is ${fmtClock(data.best)}.` : data.best && st.completed && Math.abs(data.best - st.clock) <= 0.05 ? ' Your best on this size.' : '';
        html += `<div style="text-align:center"><span class="medal ${medal || 'none'}">${medal ? cap(medal) : 'Finished'}</span></div>`;
        html += `<p class="lead" style="text-align:center"><b>${fmtClock(st.clock || 0)}</b>. ${line}${bestLine}</p>`;
      }
      html += `<div class="tidyname" style="font-size:2.2rem">${st.rushPoints.toLocaleString()}</div><p class="lead" style="text-align:center">${st.medalBonus ? `${st.medalBonus.toLocaleString()} of them for ${S.medal}. ` : ''}Best streak ${S.bestStreak}${S.tips ? `, the basket tipped ${S.tips} ${S.tips === 1 ? 'time' : 'times'}` : ''}.</p>`;
    }
    html += `<div class="stats">
      <div class="stat"><b>${st.matches}</b><span>pairs</span></div>
      <div class="stat"><b>${st.shotsMade - st.tapShots}</b><span>flicked in</span></div>
      <div class="stat"><b>${st.shotsMissed}</b><span>missed</span></div>
    </div>`;
    html += `<div class="earn"><div>${I.lint}<span><b data-count="${out.lint.total}">0</b><small>Lint</small></span></div><div>${I.quarter}<span><b data-count="${out.quarters.total}">0</b><small>${out.quarters.total === 1 ? 'Quarter rolled' : 'Quarters rolled'}</small></span></div></div>`;
    // the one new line: the coins this Load turned up, drawn as coins, then the jar (DESIGN-T2 1.5)
    html += this.coinLine(out.coins, jar);
    html += this.findLine(out);
    if (!out.coins || !out.coins.cents) html += `<p class="lead">Coins turn up in the drum and in the lint trap.${S.mode === 'laundry' ? ' A Clean Load pays a whole Quarter.' : ''}</p>`;
    if (out.reunions.length) {
      html += `<div class="note gold">${I.reunion.replace('<svg', '<svg style="width:22px;height:22px;vertical-align:-5px"')} Reunion. A sock from the Odd Bin found its twin${out.reunions[0].waited ? ` after ${out.reunions[0].waited} ${out.reunions[0].waited === 1 ? 'Load' : 'Loads'}` : ''}.</div><div class="reunion" id="reunionStage"></div>`;
    }
    if (out.newDrawer.length) html += `<p style="margin-bottom:0"><b>New in the Drawer</b> <span class="lead">${out.newDrawer.length}</span></p><div class="fan" id="fan"></div>`;
    // one or two new pegs get their full note; more are listed together so the buttons stay near
    if (out.pegs.length > 2) {
      const names = out.pegs.map((p) => `<b>${esc(p.name)}</b>`);
      html += `<div class="note">New on the Clothesline: ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}. <span class="lead">Tap the Clothesline in the room to see what each one does.</span></div>`;
    } else {
      for (const p of out.pegs) html += `<div class="note">New on the Clothesline: <b>${esc(p.name)}</b>. ${esc(p.effect)}</div>`;
    }
    // a Load size peg brings a hero pack and a song (23 Sep): said right under the peg's own note
    for (const g of out.gifts || []) {
      const what = g.pack && g.song ? `the ${esc(g.pack.name)} hero pack and the song ${esc(g.song.name)}` : g.pack ? `the ${esc(g.pack.name)} hero pack` : `the song ${esc(g.song.name)}`;
      // the first Load's song (24 Sep): said on its own, with the way to the radio
      if (g.first) { html += `<div class="note gold">Your first Load, done. A song is yours for it: <b>${esc(g.song.name)}</b>. It is on the radio now, with the one that plays from the start.<button class="btn soft" id="rRadio" style="margin-top:8px;width:100%">Hear it on the radio</button></div>`; continue; }
      html += `<div class="note gold">With ${esc(g.pegName)} comes a gift: ${what}. ${g.song ? 'The song is on the radio now. ' : ''}${g.pack ? 'Its socks turn up in your Loads.' : ''}</div>`;
    }
    // SORTER LEVELS (24 Sep): each level crossed, with what it gave; then where she stands
    for (const g of out.levelUps || []) {
      const what = g.pack && g.whole ? `A whole hero pack is yours: <b>${esc(g.pack.name)}</b>, all ten in the Drawer.`
        : g.pack ? `From now on the <b>${esc(g.pack.name)}</b> pack's socks turn up in your Loads.`
        : [g.lint ? `${g.lint} Lint` : '', g.quarters ? `${g.quarters} ${g.quarters === 1 ? 'Quarter' : 'Quarters'}` : ''].filter(Boolean).join(' and ') + ' for you.';
      html += `<div class="note gold">Level ${g.level} Sorter${g.title ? `, ${esc(g.title)}` : ''}. ${what}</div>`;
    }
    if (out.level) {
      const loads = (this.app.save.stats && this.app.save.stats.loads) || 0;
      html += `<p class="lead">Level ${out.level.level} Sorter${out.nextLevel ? `. Level ${out.nextLevel.level} at ${out.nextLevel.loads} Loads, and you have played ${loads}.` : '. The top of the ladder.'}</p>`;
    }
    if (out.lint && out.lint.basket) html += `<p class="lead">The doll basket paid a quarter more: ${out.lint.basket} of that Lint.</p>`;
    for (const p of out.lore) html += `<div class="note gold">The Odd Bin has something to say. <button class="btn soft" data-lore="${p.id}" style="margin-top:8px;width:100%">Read page ${p.id}</button></div>`;
    for (const im of out.impossible) html += `<div class="note gold">An impossible sock arrived${im.hero ? `: <b>${esc(im.hero.name)}</b>` : ''}.</div>`;
    if (out.oddAdded.length) html += `<p class="lead">${out.oddAdded.length} odd ${out.oddAdded.length === 1 ? 'sock is' : 'socks are'} waiting in the Odd Bin.</p>`;
    if (board && board.length) {
      const best = board[0].today && days > 1;
      html += `<p style="margin-bottom:4px"><b>Your best Dailies</b> <span class="lead">on this device${best ? ', and today is the best yet' : ''}</span></p><ol class="board">${board.map((r) => `<li class="${r.today ? 'today' : ''}"><span>${esc(r.date)}${r.today ? ' <small>today</small>' : ''}</span><b>${Number(r.score).toLocaleString()}</b></li>`).join('')}</ol>`;
    }
    // a Daily Rush has three actions: sharing gets its own row so the labels never wrap
    // the next step is always in reach, however long the sheet grows (a Reunion, new socks, a new peg)
    html += '<div class="actions">';
    if (daily) html += `<div class="btnrow"><button class="btn warm" id="rShare">${I.share.replace('<svg', '<svg style="width:20px;height:20px;vertical-align:-4px"')} Share today's card</button></div>`;
    html += `<div class="btnrow"${daily ? ' style="margin-top:10px"' : ''}><button class="btn soft" id="rRoom">Room</button><button class="btn" id="rAgain">${daily ? 'Laundry Day' : 'Another Load'}</button></div>`;
    html += '</div>';
    const body = this.openSheet(S.mode === 'rush' ? 'Rush result' : 'Load done', html, { dismiss: false });
    // drawing only: the result is a numbered laundry ticket (the number is how many Loads this save has done)
    const tk = this.$('sheet'); tk.classList.add('ticket');
    const hd = tk.querySelector('header'); if (hd) hd.dataset.no = String(((this.app.save.stats && this.app.save.stats.loads) || 0) % 10000).padStart(4, '0');
    // count up
    body.querySelectorAll('[data-count]').forEach((b) => {
      const target = +b.dataset.count;
      const t0 = performance.now();
      const tick = () => {
        const k = Math.min(1, (performance.now() - t0) / 900);
        b.textContent = '+' + Math.round(target * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(tick);
      };
      tick();
    });
    const fan = body.querySelector('#fan');
    if (fan) {
      const list = out.newDrawer.slice(0, Math.max(3, Math.min(6, Math.floor((window.innerWidth - 60) / 56))));
      list.forEach((seed, i) => {
        const c = this.sockCanvas(seed, { hero: this.app.heroOf(seed) });
        const mid = (list.length - 1) / 2;
        c.style.transform = `rotate(${(i - mid) * 5}deg) translateY(${Math.abs(i - mid) * 3}px)`;
        c.style.animationDelay = (0.25 + i * 0.07) + 's';
        c.title = this.app.nameOf(seed);
        fan.appendChild(c);
      });
    }
    const row = body.querySelector('#findRow');
    if (row && out.find) row.prepend(this.findCanvas(out.find.id, 60));
    const stage = body.querySelector('#reunionStage');
    if (stage) {
      const seed = out.reunions[0].seed;
      const a = this.sockCanvas(seed, { w: 80, h: 104, hero: this.app.heroOf(seed) }); a.className = 'l';
      const b = this.sockCanvas(seed, { w: 80, h: 104, hero: this.app.heroOf(seed) }); b.className = 'r';
      stage.append(a, b);
    }
    body.querySelector('#rAgain').addEventListener('click', () => { this.closeSheet(); onAgain(); });
    body.querySelector('#rRoom').addEventListener('click', () => { this.closeSheet(); onRoom(); });
    body.querySelector('#rShare')?.addEventListener('click', () => onShare());
    body.querySelector('#rRadio')?.addEventListener('click', () => { this.closeSheet(); onRadio && onRadio(); });
    body.querySelectorAll('[data-lore]').forEach((b) => b.addEventListener('click', () => onLore(+b.dataset.lore)));
  }

  // ---------- pause ----------
  pauseMenu({ onResume, onLeave, onSettings, onHow }) {
    const body = this.openSheet('Paused', `
      <div class="btnrow" style="flex-direction:column">
        <button class="btn" id="pResume">Keep sorting</button>
        <button class="btn soft" id="pHow">How to play</button>
        <button class="btn soft" id="pSettings">Settings</button>
        <button class="btn soft" id="pLeave">Leave this Load</button>
      </div>`, { center: true, onClose: (user) => { if (user) onResume(); } });
    body.querySelector('#pResume').addEventListener('click', () => { this.closeSheet(); onResume(); });
    body.querySelector('#pLeave').addEventListener('click', () => { this.closeSheet(); onLeave(); });
    body.querySelector('#pSettings').addEventListener('click', () => onSettings());
    body.querySelector('#pHow').addEventListener('click', () => onHow());
  }

  // ---------- settings (DESIGN 12, 13.6) ----------
  // tester: { hasBackup, onOpenAll, onPutBack } only on a device that passed the workbench door (src/unlockall.js);
  // a player never sees the section.
  settings(s, { onChange, onExport, onImport, onReset, onClose, tester = null }) {
    const tog = (key, label, sub) => `<div class="row"><label for="t_${key}"><span id="l_${key}">${label}</span>${sub ? `<small id="d_${key}">${sub}</small>` : ''}</label><button class="toggle" id="t_${key}" role="switch" aria-checked="${!!s[key]}" aria-labelledby="l_${key}"${sub ? ` aria-describedby="d_${key}"` : ''} data-key="${key}"></button></div>`;
    const body = this.openSheet('Settings', `
      <p><b>Color vision</b></p>
      <div class="seg two" id="cvd">${[['normal', 'Standard'], ['deutan', 'Deuteranopia'], ['protan', 'Protanopia'], ['tritan', 'Tritanopia']].map(([k, n]) => `<button data-cvd="${k}" aria-pressed="${s.cvd === k}">${n}</button>`).join('')}</div>
      ${tog('patternFirst', 'Pattern first', 'Lookalike socks never differ by color alone.')}
      ${tog('warmHands', 'Warm hands', 'Held socks show extra large.')}
      ${tog('reduceMotion', 'Reduce motion', 'The pile fades instead of flying, the camera cuts, and cards and menus hold still.')}
      ${tog('sound', 'Sound')}
      ${tog('music', 'Dryer hum and radio')}
      ${this.app.game.comfort('rain') ? tog('rain', 'Rain on the window', 'From the Rainy day peg.') : ''}
      ${tog('haptics', 'Vibration')}
      <p style="margin-top:16px"><b>Your save</b></p>
      <p class="lead">Everything lives on this device. Copy it out to keep a backup or move it to another phone.</p>
      <div class="btnrow"><button class="btn soft" id="sExport">Export save</button><button class="btn soft" id="sImport">Import save</button></div>
      <textarea class="io" id="sIO" placeholder="Your save appears here, or paste one to import." hidden></textarea>
      <input type="file" id="sFile" accept="application/json,.json,text/plain" hidden>
      <div class="btnrow" id="sImportRow" hidden><button class="btn" id="sImportGo">Load this save</button></div>
      <p class="lead" id="sStatus" role="status" aria-live="polite"></p>
      <div class="btnrow"><button class="btn danger" id="sReset">Start over</button></div>
      ${tester ? `<p style="margin-top:16px"><b>Tester</b></p>
      <p class="lead">Only on a device with the tester key. Everything opens so you can look at it all. Your own save is backed up first${tester.hasBackup ? ', and it is waiting here' : ''}.</p>
      <div class="btnrow"><button class="btn soft" id="sOpenAll">Open everything</button>${tester.hasBackup ? '<button class="btn soft" id="sPutBack">Put my save back</button>' : ''}</div>` : ''}
      <p class="lead" style="margin-top:18px">TUMBLE by Sky Wolf Studio. No ads, no tracking.</p>
    `, { onClose });
    body.querySelectorAll('.toggle').forEach((t) => t.addEventListener('click', () => {
      const v = t.getAttribute('aria-checked') !== 'true';
      t.setAttribute('aria-checked', String(v));
      onChange(t.dataset.key, v);
    }));
    body.querySelectorAll('[data-cvd]').forEach((b) => b.addEventListener('click', () => {
      body.querySelectorAll('[data-cvd]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      onChange('cvd', b.dataset.cvd);
    }));
    const io = body.querySelector('#sIO');
    body.querySelector('#sExport').addEventListener('click', async () => {
      const text = onExport();
      io.hidden = false;
      io.value = text;
      io.select();
      try { await navigator.clipboard.writeText(text); this.hint('Save copied. Paste it somewhere safe.'); } catch (e) { this.hint('Select the text above and copy it.'); }
      try {
        const blob = new Blob([text], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'tumble_save.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      } catch (e) { /* the text box is enough */ }
    });
    body.querySelector('#sImport').addEventListener('click', () => {
      io.hidden = false;
      io.value = '';
      io.focus();
      body.querySelector('#sImportRow').hidden = false;
    });
    body.querySelector('#sImportGo').addEventListener('click', async () => {
      const st = body.querySelector('#sStatus');
      try { await onImport(io.value); st.textContent = 'Save loaded.'; this.hint('Save loaded.'); } catch (e) { st.textContent = e.message || 'That save could not be read.'; this.hint(st.textContent); }
    });
    body.querySelector('#sReset').addEventListener('click', async () => {
      if (!confirm('Start over? This clears everything: your Drawer, Odd Bin, Clothesline pegs, Lint, Quarters, Reunions, pages from the Bin and everything you have bought. Your settings stay.')) return;
      await onReset();
    });
    if (tester) {
      body.querySelector('#sOpenAll').addEventListener('click', () => tester.onOpenAll());
      const back = body.querySelector('#sPutBack');
      if (back) back.addEventListener('click', () => tester.onPutBack());
    }
  }
}

export { I as ICONS, esc };
