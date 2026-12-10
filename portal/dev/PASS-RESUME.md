# Today and Passport in the arcade (job 227, working name Beam Pass)

## RESUME (keep this true)
- Branch `beam-pass-dec08`, worktree /tmp/lw-pass, port 9090. OFF by default; `?pass=1` on, `?pass=0` off.
- Round one (job 227): the roster, the mark, Today, Passport, the balance card, the switch (`portal/pass.js`, `portal/pass.css`,
  one script line at the end of portal/index.html).
- Round two (job 229) DONE: room under both pages for the Feedback button; hearts are ONE list, the arcade's own (`Hearts` in
  pass.js, through favMap, favKey and swsFavToggle); the arcade's chip is told the balance on the way back; the sign in line;
  the roster holds 71 of 72 ready games; Shell Shuffle sends the mark (six pilots). `node portal/test/pass.mjs` 20 of 20.
- SEEN in a browser (four runs, the limit): a run of all six pilots to its end, its mark, its way back and its stop done; main's
  saves opened by this build, the same; the chip and the card after a game; a first passport; a stamp on a light picture.
- Round three (job 232) DONE: carried onto main 53287c2d5 (a clean merge; main's new first screens in Pollen Panic, Blooming
  Words and Shell Shuffle kept, all six marks read in place); the roster made again (71 of 72). SEEN: "Play this again?" after
  Blooming Words, Pollen Panic and Shell Shuffle, its Yes and its Not now; the switch off beside main at both sizes.
  New in pass.js: Today starts at its top after a new run (a stop opened lower down left the ask above the screen); All games
  asks the arcade's one-row shelves to measure again (`swsRefit`), for lists that arrive while Today hides them.
- Job 264: on a screen 760 px high or less, while the ask shows (`html.bp-asking`), Today draws closer with a lower
  picture, so Play and Swap are on the first screen at 360 x 640, above the Feedback button. Stamps are ?v=2
  (pass.js and pass.css ?v=3 from job 321, 9 Dec, when each stop's "Swap" became "Change game", on two short lines;
  ?v=4 from job 342, 10 Dec: "Change game" on one line, a stop's picture 64 px wide up to 420 px screens, 60 under 381).
- Job 273 (9 Dec): Hues: one screen at a time (the menu no longer shows under a game), the review and the result fit, the
  first game's clock says "Drag to start", one 14 word card before the first game ever, tag reading "a little" (roster
  r1-e11ca018f3), worker 20261209a. Pollen Panic: the steer lines follow the last hand. Blooming Words: no scrollbar on the
  board. Notes: lw-drafts/week-dec03/shots/273/NOTES.md.
- Job 283 (9 Dec): the gate doubt settled. By real touches at 390 x 844, live and this branch take every lock (Daily, Endless
  x3, Versus, then again after a second Daily: 36 of 36 each). The gates' stop was a live fault: the menu's song card opens
  450 ms after the menu comes back; a finger already on a mode then starts the round under the card, and LOCK IT IN taps the
  card. Job 273's fold of the card at a game start mends it (kept; a held press shows it every time). gate-review 27 ok and
  gate-copy 3 ok on 32b69edc4, unchanged. The result now starts below the toast's band (a goal toast lay on its first line at
  360 x 640). Notes: lw-drafts/week-dec03/shots/283/NOTES.md.
- NEXT: the director's pin; then the owner's call on the 45 garden games (play/shell.js `_earn`).

## Known, not fixed here
- While a finger scrolls, the Feedback button can lie on a control for a moment before it steps aside by itself (feedback.js:
  a scan 90 ms after the move, then a fade). At rest it lay on none, at 390 x 844 and 360 x 640.
- Eleven ready games (Keepsies, Waggle, Doohickey and eight more; Murmur's card has opened) are still behind the arcade's tester key on main. They are in the
  roster, but have no tile until the arcade opens them (`shut` in pass.js): with the shelves on, or the key, they show. Do not
  give such a game the mark before its card opens: Today would offer it.
- SUMI is the one ready game left out: it opens on another site, so there is no page here to read.
- catalog-tags.json is older than the shelves and the tagger writes the whole file again, so 14 games are read afresh by
  scripts/pass_roster.mjs, `firm:false`, and pass.js tells no player those tags (TUMBLE reads "two hands"; it is one thumb).
  Running the tagger in place would bring back Shell Shuffle's wrong row if its "wasd" is not stripped from the packed art.
- A song card can cover the way back on Hues' menu; one tap closes it (seen once).
- With the switch on, the arcade shows for a moment before Today takes its place (the switch is the last line of the page).
- The arcade and Lucid Winds keep separate sign-ins; the card says so when the arcade is signed in.
- Shell Shuffle's picture is tall, so the big card shows two half cups.
- ready-three-dec08 (Bloom Breaker) was not on main yet when this was merged; whichever ships second must be carried over, its
  wrapper stops otherwise.

## The mark: where each pilot sends it
- Hues: `finish()`, after the Versus handoff. Not in the Play copy (`inTWA`), which loads nothing new.
- Pollen Panic: the wrapped `gameOver`, first line, before `award()` and its day cap.
- Blooming Words: `completeLevel()` (a garden finished; there is no losing). Its only way back was under the list of
  142 gardens, so the finished sheet gained the same "All Sky Wolf games" button.
- Bloom Breaker: `levelClear()` and `gameOver()` (a level cleared or a run lost).
- Pong Arena: `UI.showResult()` (every match and Survival, won or lost).
- Shell Shuffle: the wrong guess in `round()`, before the reveal. Way back: Back to the table, then All Sky Wolf games.
