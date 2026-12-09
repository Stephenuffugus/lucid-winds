# KARE, decisions

## What a finished garden is (2026-12-08)

- **What a stranger met.** A garden already raked but for one patch, and "Drag across the sand to rake it." Nothing was
  unfinished, so nothing could be finished.
- **A bed.** Bare sand, one to three stones set by eye, a leaf or two, and a bird's tracks across it. Six of them, then round
  again turned over with other stones. Bed 1 is the old first garden with its lower part left bare: about seven strokes.
- **Finished is raked.** `KC.raked` reads the sand itself in small tiles: a tile that rises and falls like grooves is raked,
  smoothed sand and bird tracks are not. 90 percent finishes a bed (93 for the first, which begins more than half raked), so a
  missed edge does not hold it open. At 88 for all, a clumsy first bed was called finished with bare sand plainly left.
- **The curb line shows it**, not a number: a pale line in the stone curb, up both sides from the foot, that meets at the top.
- **The finish is quiet.** The line meets and glows once, one low bowl rings, a small picture goes into the album (the
  pictures button, with a count), and the row of rake widths offers New bed or Stay. Nothing covers the garden. No timer, no score.
- **A new bed can be taken back.** The garden on the table goes into one slot (`kare_prev`) first; the album's "Bring back the
  last garden" swaps the two. The album holds the newest sixteen pictures, 240 px wide: every game here shares one store, and a 300 px one weighed 51 KB.
- **A garden from before the beds is left alone.** Its save has no `bed`, so it has no line, no finish and no new hints. Its
  owner finds New bed in the album; the picture of the old garden is kept when they take it. The save is still `v: 1`.
- **Two faults found on the way.** The row of widths left the page for tools without a width, and a long hint took a second
  line: both changed the tray's height and the garden stretched under the finger. Both keep their room now.
- **A stroke reaches the curb.** On a bed, a stroke that begins or ends within 30 cells of the curb, heading for it, runs up to
  it: the head trails the finger and the tines lift early, and a bare strip was left down the right side. Older gardens rake as before.
- **The gate.** `node test/beds.js`, no browser: all beds can be finished, and a clumsy hand (30 px off, rows at random)
  finishes the first one inside 25 strokes 100 times in 100.
