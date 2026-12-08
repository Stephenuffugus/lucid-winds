# Today and Passport in the arcade (job 227, working name Beam Pass)

## RESUME (keep this true)
- Branch `beam-pass-dec08`, worktree /tmp/lw-pass, port 9090. OFF by default; `?pass=1` on, `?pass=0` off.
- DONE: 1 the roster (57 of 72 ready games joined), 2 the mark (`/pass-mark.js`, five pilots).
- NEXT: 3 Today, 4 Passport, 5 the balance card, 6 the switch (pass.js, pass.css, one hook in portal/index.html),
  then portal/test/pass.mjs, browser runs, the sheet, the wrapper.

## The mark: where each pilot sends it
- Hues: `finish()`, after the Versus handoff. Not in the Play copy (`inTWA`), which loads nothing new.
- Pollen Panic: the wrapped `gameOver`, first line, before `award()` and its day cap.
- Blooming Words: `completeLevel()` (a garden finished; there is no losing). Its only way back was under the list of
  142 gardens, so the finished sheet gained the same "All Sky Wolf games" button.
- Bloom Breaker: `levelClear()` and `gameOver()` (a level cleared or a run lost).
- Pong Arena: `UI.showResult()` (every match and Survival, won or lost).
- Left out: Shell Shuffle. catalog-tags.json says it "needs a keyboard" (it is tapped), so its line on Today would lie.
