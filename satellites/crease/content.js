/* CREASE's words and colours (plans/crease/HANDOFF-CREASE.md section 4).
   Every string a child or a teacher reads lives in COPY, which tools/lint.mjs reads for dashes, exclamation points, the
   studio's name and the catalog's words. The page shows numerals and pictures; the words here are the labels a screen
   reader speaks. */
export const COPY = Object.freeze({
  start: 'Start',
  /* the first screen: the game's name and a short word on each door */
  title: 'Crease',
  doors: Object.freeze({ freehand: 'Place it', crease: 'Fold it', halfway: 'Half' }),
  startFreehand: 'Place the peg',
  startCrease: 'Fold the ribbon',
  startHalfway: 'Less or more than a half',
  next: 'Next',
  again: 'Play on',
  strip: 'Ribbon',
  clip: 'Peg',
  foldMore: 'Fold again',
  foldLess: 'Unfold once',
  less: 'Less than a half',
  more: 'More than a half',
  half: 'Exactly a half',
  over: 'over',
  /* the wordless nine (3 Dec): the count, the finish's reason to come back and the way back to the arcade */
  of: ' of ',
  whyShelf: 'Play on for one more kite in your sky.',
  whyMore: 'Play on and fly another kite.',
  arcade: 'Back to the arcade',
  /* the sound sheet (?reel=1) */
  reel: 'Every sound, one by one', play: 'Play'
});

/* one palette for the page's words and panels; nothing here means right or wrong (the reveal contract, rule 6) */
export const PALETTE = Object.freeze({
  paper: '#fbf6ea', ink: '#17375e', truth: '#1c3f73'
});
