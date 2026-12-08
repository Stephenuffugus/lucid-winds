# Today and Passport in the arcade (job 227, working name Beam Pass)

## RESUME (keep this true)
- Branch `beam-pass-dec08`, worktree /tmp/lw-pass, port 9090. OFF by default; `?pass=1` on, `?pass=0` off.
- DONE: 1 the roster (57 of 72 ready games joined), 2 the mark (`/pass-mark.js`, five pilots), 3 Today, 4 Passport,
  5 the balance card, 6 the switch (`portal/pass.js`, `portal/pass.css`, one script line at the end of portal/index.html),
  `node portal/test/pass.mjs` 15 of 15, three browser runs (the limit), the sheet, the wrapper.
- NOT SEEN IN A BROWSER: the last fixes (the balance asked again on the way back, "Yes" beside the heart, a dark disc
  behind the hearts, no zeros on a first passport, a lower picture on small phones). Their logic was run against a
  stand-in page in node; nobody has looked at them.
- NEXT: look at those five; then more games that send the mark (play/shell.js `_earn` hears game_win and game_loss for the 45 garden games).

## Known, not fixed here
- The arcade's own Sunbeam chip does not refresh when the browser hands the page back after a game (main does the same),
  so it can say 0 while the card on Today says 24 collected.
- With the switch on, the arcade shows for a moment before Today takes its place (the switch is the last line of the page).
- catalog-tags.json is older than the shelves: Tumble, Murmur, Snowfold and nine more ready games have no row, and Blackout
  and Parallel are still beta in it. `node scripts/tag_catalog.mjs`, then `node scripts/pass_roster.mjs`, brings them in.
- The arcade and Lucid Winds keep separate sign-ins, so "1 plant ready" can open a garden that asks to sign in again.
- Other branches of 8 Dec change three of the same games (ready-five-dec08: Blooming Words, Pollen Panic; ready-three-dec08:
  Bloom Breaker). Both merge cleanly with this one; whichever ships second must be carried over, its wrapper stops otherwise.

## The mark: where each pilot sends it
- Hues: `finish()`, after the Versus handoff. Not in the Play copy (`inTWA`), which loads nothing new.
- Pollen Panic: the wrapped `gameOver`, first line, before `award()` and its day cap.
- Blooming Words: `completeLevel()` (a garden finished; there is no losing). Its only way back was under the list of
  142 gardens, so the finished sheet gained the same "All Sky Wolf games" button.
- Bloom Breaker: `levelClear()` and `gameOver()` (a level cleared or a run lost).
- Pong Arena: `UI.showResult()` (every match and Survival, won or lost).
- Left out: Shell Shuffle. catalog-tags.json says it "needs a keyboard" (it is tapped), so its line on Today would lie.
