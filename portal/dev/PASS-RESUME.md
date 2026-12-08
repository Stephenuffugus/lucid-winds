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
- NOT SEEN in a browser: the last commit to pass.js, which game "Play this again?" asks about (run in node on a stand-in page).
- NEXT: look at that line once after a game; then the owner's call on the 45 garden games (play/shell.js `_earn`).

## Known, not fixed here
- While a finger scrolls, the Feedback button can lie on a control for a moment before it steps aside by itself (feedback.js:
  a scan 90 ms after the move, then a fade). At rest it lay on none, at 390 x 844 and 360 x 640.
- Twelve ready games (Murmur, Keepsies, Waggle and nine more) are still behind the arcade's tester key on main. They are in the
  roster, but have no tile until the arcade opens them (`shut` in pass.js): with the shelves on, or the key, they show. Do not
  give such a game the mark before its card opens: Today would offer it.
- SUMI is the one ready game left out: it opens on another site, so there is no page here to read.
- catalog-tags.json is older than the shelves and the tagger writes the whole file again, so 14 games are read afresh by
  scripts/pass_roster.mjs, `firm:false`, and pass.js tells no player those tags (TUMBLE reads "two hands"; it is one thumb).
  Running the tagger in place would bring back Shell Shuffle's wrong row if its "wasd" is not stripped from the packed art.
- A song card can cover the way back on Hues' menu; one tap closes it (seen once).
- With the switch on, the arcade shows for a moment before Today takes its place (the switch is the last line of the page).
- The arcade and Lucid Winds keep separate sign-ins; the card says so when the arcade is signed in.
- Other branches of 8 Dec change three of the same games (ready-five-dec08: Blooming Words, Pollen Panic; ready-three-dec08:
  Bloom Breaker). Both merged cleanly with round one; whichever ships second must be carried over, its wrapper stops otherwise.

## The mark: where each pilot sends it
- Hues: `finish()`, after the Versus handoff. Not in the Play copy (`inTWA`), which loads nothing new.
- Pollen Panic: the wrapped `gameOver`, first line, before `award()` and its day cap.
- Blooming Words: `completeLevel()` (a garden finished; there is no losing). Its only way back was under the list of
  142 gardens, so the finished sheet gained the same "All Sky Wolf games" button.
- Bloom Breaker: `levelClear()` and `gameOver()` (a level cleared or a run lost).
- Pong Arena: `UI.showResult()` (every match and Survival, won or lost).
- Shell Shuffle: the wrong guess in `round()`, before the reveal. Way back: Back to the table, then All Sky Wolf games.
