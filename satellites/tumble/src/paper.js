// THE PAPER: every chip, button and sheet is one of the laundry's own things. Drawing only: no rule, word or id lives
// here. It is laid over the older rules in ui.js (same selectors, later in the sheet), so a screen this file does not
// name still works as it did.
//   care label   a woven cotton label sewn down at one end (the counters during play, the wallet in the room)
//   enamel tag   a round enamel disc with a rim line (pause, the swap arrow, close)
//   enamel plate a screwed on sign with a red rim line (the one big button, and the main button of a sheet)
//   swing tag    label stock with clipped corners and a punched hole (the four dock buttons, a quiet button)
//   name tape    red capitals woven into a white tape with a selvedge (the title, a sheet's heading rule)
//   ticket       the result: a numbered laundry ticket with a perforated edge, a rubber stamp, held by a wooden peg
// One face of type everywhere (assets/type, see its licence beside it).
export const PAPER_CSS = `
#ui { --label: #fbf6ea; --stock: #eadcbe; --print: #3a2036; --print-soft: #6b5265; --tape: #cf3a2b; --pegw: #dcb681; --enamel: #f8f3e6;
  --ink: #3a2036; --ink-soft: #6b5265; --paper: #f6eedb; color: var(--print);
  --weave: repeating-linear-gradient(0deg, rgba(58,32,54,.05) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(58,32,54,.035) 0 1px, transparent 1px 3px);
  --stitch: repeating-linear-gradient(180deg, var(--tape) 0 4px, transparent 4px 7px); }
#ui, #ui button, #ui input, #ui textarea { font-family: var(--ui); }

/* care labels */
.chip, .mult, .dots { border-radius: 2px; padding-left: 15px; background: var(--stitch) 7px 5px / 1.5px calc(100% - 10px) no-repeat, var(--weave), var(--label); box-shadow: 0 1px 0 rgba(58,32,54,.3), 0 3px 9px rgba(40,20,30,.3); font-weight: 700; letter-spacing: .01em; color: var(--print); }
.chip small { font-weight: 700; font-size: .7rem; letter-spacing: .09em; text-transform: uppercase; color: var(--print-soft); }
.mult { font-family: var(--ui); }
.hud > .chip:nth-of-type(odd) { transform: rotate(-1.4deg); } .hud > .chip:nth-of-type(even) { transform: rotate(1deg); }
.chip.medal-platinum, .chip.medal-gold, .chip.medal-silver, .chip.medal-bronze { box-shadow: inset 0 -4px 0 rgba(58,32,54,.18), 0 1px 0 rgba(58,32,54,.3), 0 3px 9px rgba(40,20,30,.3); }
.medal { border-radius: 3px; font-family: var(--ui); letter-spacing: .12em; text-transform: uppercase; font-size: 1.2rem; }

/* wooden buttons: a turned disc of peg wood with the mark cut into it */
.iconbtn { color: #452a1c; background: repeating-linear-gradient(11deg, rgba(120,78,40,.13) 0 2px, rgba(0,0,0,0) 2px 6px), radial-gradient(circle at 36% 28%, #efd6a6, #d3aa70 62%, #b98a54);
  box-shadow: inset 0 0 0 2px rgba(110,70,36,.6), inset 0 0 0 4px rgba(255,238,205,.28), 0 2px 0 #8a6238, 0 5px 11px rgba(40,20,30,.36); }
.close { border-radius: 50%; background: var(--enamel); box-shadow: inset 0 0 0 3px var(--enamel), inset 0 0 0 4.5px var(--print), 0 1px 0 rgba(58,32,54,.35); color: var(--print); }

/* the title: a woven name tape sewn to the wall */
.title { top: calc(20px + var(--sat)); }
.title h1 { position: relative; display: inline-block; margin: 0; padding: 13px 22px 12px 34px; font-family: var(--ui); font-weight: 700; font-size: 2.15rem; line-height: 1; letter-spacing: .36em; color: var(--tape); text-shadow: none; border-radius: 1px; transform: rotate(-1.6deg);
  background: linear-gradient(var(--tape) 0 0) 0 4px / 100% 1.5px no-repeat, linear-gradient(var(--tape) 0 0) 0 calc(100% - 5.5px) / 100% 1.5px no-repeat,
    repeating-linear-gradient(180deg, var(--print) 0 4px, transparent 4px 7px) 10px 50% / 2px calc(100% - 22px) no-repeat, repeating-linear-gradient(180deg, var(--print) 0 4px, transparent 4px 7px) calc(100% - 10px) 50% / 2px calc(100% - 22px) no-repeat,
    var(--weave), var(--label);
  box-shadow: 0 1px 0 rgba(58,32,54,.28), 0 6px 14px rgba(40,20,30,.3); }
.title h1::after { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgba(251,246,234,.42) 0 1px, transparent 1px 3px); pointer-events: none; }
.title p { margin: 12px 0 0; font-weight: 700; font-size: .72rem; letter-spacing: .26em; text-transform: uppercase; color: var(--print); text-shadow: 0 1px 0 rgba(255,246,230,.6); }

/* the wallet in the room: four labels pegged on a cord */
.wallet.room { left: 0; right: 0; top: calc(112px + var(--sat)); flex-direction: row; flex-wrap: nowrap; justify-content: center; align-items: flex-start; gap: 4px; padding: 12px 4px 0; }
.wallet.room::before { content: ''; position: absolute; left: 4%; right: 4%; top: 7px; height: 2px; border-radius: 1px; background: #6d5146; box-shadow: 0 2px 3px rgba(40,20,30,.25); }
.wallet.room { flex-wrap: wrap; row-gap: 16px; }
.wallet.room .chip { position: relative; min-height: 40px; padding: 5px 5px 5px 11px; gap: 3px; font-size: .84rem; transform-origin: 50% -6px; background-position: 6px 5px, 0 0, 0 0; }
.wallet.room .chip small { letter-spacing: 0; text-transform: none; font-size: .7rem; }
.wallet.room .chip:nth-child(odd) { transform: rotate(-2deg); } .wallet.room .chip:nth-child(even) { transform: rotate(1.6deg); margin-top: 3px; }
.wallet.room .chip::after { content: ''; position: absolute; left: 50%; top: -13px; width: 8px; height: 21px; margin-left: -4px; border-radius: 2px 2px 1px 1px; background: linear-gradient(#8e8a86 0 0) 0 8px / 100% 2px no-repeat, linear-gradient(90deg, #b98a54, #ecd09c 42%, #dcb681 60%, #a87846); box-shadow: 0 1px 3px rgba(40,20,30,.45); }
.wallet.room .chip svg { width: 17px; height: 17px; }

/* the dock: one enamel plate and four swing tags */
.dock .play { min-height: 66px; border-radius: 5px; font-family: var(--ui); font-weight: 700; font-size: 1.16rem; letter-spacing: .15em; text-transform: uppercase; color: var(--print);
  background: radial-gradient(circle at 13px 13px, #77695f 0 2.4px, rgba(0,0,0,0) 3px), radial-gradient(circle at calc(100% - 13px) 13px, #77695f 0 2.4px, rgba(0,0,0,0) 3px), radial-gradient(circle at 13px calc(100% - 13px), #77695f 0 2.4px, rgba(0,0,0,0) 3px), radial-gradient(circle at calc(100% - 13px) calc(100% - 13px), #77695f 0 2.4px, rgba(0,0,0,0) 3px), var(--enamel);
  box-shadow: inset 0 0 0 4px var(--enamel), inset 0 0 0 6.5px var(--tape), 0 3px 0 #b3a184, 0 9px 18px rgba(30,14,20,.42); }
.dock .play:active { transform: translateY(2px); box-shadow: inset 0 0 0 4px var(--enamel), inset 0 0 0 6.5px var(--tape), 0 1px 0 #b3a184, 0 5px 12px rgba(30,14,20,.36); }
@keyframes beckon { 0%, 100% { box-shadow: inset 0 0 0 4px var(--enamel), inset 0 0 0 6.5px var(--tape), 0 3px 0 #b3a184, 0 9px 18px rgba(30,14,20,.42), 0 0 0 0 rgba(255,232,170,0); } 50% { box-shadow: inset 0 0 0 4px var(--enamel), inset 0 0 0 6.5px var(--tape), 0 3px 0 #b3a184, 0 9px 18px rgba(30,14,20,.42), 0 0 0 8px rgba(255,232,170,.7); transform: scale(1.02); } }
.calm .dock .play.beckon { box-shadow: inset 0 0 0 4px var(--enamel), inset 0 0 0 6.5px var(--tape), 0 3px 0 #b3a184, 0 9px 18px rgba(30,14,20,.42), 0 0 0 6px rgba(255,232,170,.7); }
.dock .row4 { filter: drop-shadow(0 3px 4px rgba(30,14,20,.42)); }
.dock .row4 button { position: relative; min-height: 70px; padding: 16px 2px 6px; border-radius: 0; background: var(--weave), var(--stock); color: var(--print); font-weight: 700; font-size: .78rem; letter-spacing: .02em; box-shadow: none; clip-path: polygon(15% 0, 85% 0, 100% 17%, 100% 100%, 0 100%, 0 17%); }
.dock .row4 button::before { content: ''; position: absolute; left: 50%; top: 6px; width: 7px; height: 7px; margin-left: -3.5px; border-radius: 50%; background: rgba(58,32,54,.62); box-shadow: 0 0 0 2px rgba(255,250,238,.7); }
.dock .badge { border-radius: 2px; background: var(--tape); }

/* sheets: label stock with a perforated edge, a ruled heading */
.sheet { border-radius: 0; background: var(--weave), var(--paper); box-shadow: 0 -10px 26px rgba(40,20,30,.3); }
.sheet::before { top: -7px; height: 8px; border-radius: 0; background: radial-gradient(circle at 8px 0, rgba(0,0,0,0) 4.6px, var(--paper) 5.2px) 0 0 / 16px 8px repeat-x; }
.sheet:not(.on)::before, .sheet:not(.on)::after { opacity: 0; }
.sheet.center { border-radius: 2px; box-shadow: 0 2px 0 rgba(58,32,54,.2), 0 14px 34px rgba(40,20,30,.36); }
.sheet header { margin: 0 20px; padding: 18px 0 9px; border-bottom: 1.5px solid var(--print); box-shadow: 0 3px 0 var(--paper), 0 4px 0 rgba(58,32,54,.45); }
.sheet h2 { font-family: var(--ui); font-weight: 700; font-size: 1.12rem; letter-spacing: .2em; text-transform: uppercase; color: var(--print); }
.sheet .body { padding-top: 12px; }
.sheet .actions { background: linear-gradient(rgba(246,238,219,0), var(--paper) 22%); }
.btn { min-height: 52px; border-radius: 4px; font-weight: 700; font-size: 1rem; letter-spacing: .04em; color: var(--print); background: var(--enamel); box-shadow: inset 0 0 0 3px var(--enamel), inset 0 0 0 5px var(--tape), 0 2px 0 #b3a184, 0 5px 11px rgba(30,14,20,.2); }
.btn.soft { background: var(--weave), var(--stock); color: var(--print); box-shadow: inset 0 0 0 1.5px rgba(58,32,54,.5), 0 2px 0 #c5b28c; }
.btn.warm { background: var(--tape); color: #fff8ea; box-shadow: inset 0 0 0 3px var(--tape), inset 0 0 0 4.5px #fff8ea, 0 2px 0 #8f2419; }
.btn:active { transform: translateY(2px); }
.hint { border-radius: 3px; background: rgba(58,32,54,.92); box-shadow: inset 0 0 0 3px rgba(58,32,54,0), inset 0 0 0 4px rgba(251,246,234,.35); }
.hint-go { border-radius: 4px; background: var(--enamel); color: var(--print); box-shadow: inset 0 0 0 3px var(--enamel), inset 0 0 0 4.5px var(--tape); font-weight: 700; }
.note { border-radius: 2px; background: none; border-left: 3px solid var(--print-soft); padding: 6px 12px; font-weight: 400; }
.note.gold { background: none; border-left-color: var(--tape); }
.findrow, .hooks, .setnote, .coinrow, .pockets .pc, .pockets .done, .mode, .subs button, .seg button, .board li, .cell, .swatch, .price, .peg .card, .page, .sharecard, textarea.io, .power, .sweepbar { border-radius: 3px; }
.tabs button, .sweepbar .tag { border-radius: 2px; background: var(--stock); font-weight: 700; }
.coinrow { background: none; box-shadow: none; border: 1.5px dashed rgba(58,32,54,.5); }
.pockets .label { font-family: var(--ui); }
.mode b, .sweepbar b, .shophead, .page h3, .board li b, .earn b, .stat b, .tidyname, .pop, .board li::before, .peg:not(.got) .pic::before { font-family: var(--ui); }
.shophead, .page h3 { letter-spacing: .14em; text-transform: uppercase; font-size: .95rem; }

/* the result: a numbered laundry ticket, held by a peg */
/* the ticket hangs low: the line of pegged pairs, the machine and the basket of balls stay in view above it */
.sheet.ticket { max-height: 67%; }
.sheet.ticket header::after { content: attr(data-no); font-weight: 700; font-size: 1.05rem; letter-spacing: .2em; color: var(--tape); }
.sheet.ticket::after { content: ''; position: absolute; left: 50%; top: -34px; width: 17px; height: 50px; margin-left: -8.5px; border-radius: 3px 3px 2px 2px; pointer-events: none;
  background: linear-gradient(#8e8a86 0 0) 0 19px / 100% 3px no-repeat, linear-gradient(rgba(58,32,54,.55) 0 0) 50% 100% / 1.5px 22px no-repeat, linear-gradient(90deg, #a87846, #ecd09c 38%, #dcb681 62%, #9d6e40);
  box-shadow: 0 3px 6px rgba(30,14,20,.5); }
.stars { margin-top: 2px; }
.tidyname { display: table; margin: 6px auto 8px; padding: 6px 16px 5px; font-weight: 700; font-size: 1.2rem; letter-spacing: .24em; text-transform: uppercase; color: var(--tape); border-radius: 3px; box-shadow: inset 0 0 0 2px var(--tape), inset 0 0 0 4px var(--paper), inset 0 0 0 5px var(--tape); transform: rotate(-3deg); opacity: .92; }
.stats { gap: 0; border-top: 1.5px solid var(--print); border-bottom: 1.5px solid var(--print); }
.stat { background: none; border-radius: 0; border-left: 1px dashed rgba(58,32,54,.45); padding: 9px 2px 8px; }
.stat:first-child { border-left: none; }
.stat b { font-size: 1.3rem; }
.stat span { font-size: .7rem; letter-spacing: .07em; text-transform: uppercase; }
.earn div { border-radius: 2px; background: none; border: 1.5px dashed rgba(58,32,54,.5); font-weight: 700; }
.earn small { letter-spacing: .07em; text-transform: uppercase; font-size: .7rem; }
.sheet.ticket .body p { margin: 6px 0; }
.sheet.ticket .stars svg { width: 38px; height: 38px; }
.sheet.ticket .stats { margin: 10px 0 8px; }
.sheet.ticket .fan { min-height: 104px; padding: 8px 20px 4px; }
.seg button.on { background: var(--print); color: var(--label); border-color: var(--print); }
.fan canvas { border-radius: 3px; background: var(--label); box-shadow: 0 1px 0 rgba(58,32,54,.3), 0 4px 9px rgba(40,20,30,.28); }
/* sideways: the counters and the pause sit together on the left, beside the basket */
@media (orientation: landscape) and (max-height: 520px) { .hud .grow { display: none; } }
`;
