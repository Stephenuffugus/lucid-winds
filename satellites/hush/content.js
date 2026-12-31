/* HUSH's words (plans/hush/HANDOFF-HUSH.md sections 3 and 4). Every string a child or teacher sees lives here, so the lint's
   copy scan reads one file: no dash, no exclamation point, nothing hit, smashed or caught (H6), no patience or self control
   (H8), no claim beyond the game. */

/* SIMON's commands (3.7): things a body does in a classroom aisle, none of them touching another child. */
export const SIMON_COMMANDS = Object.freeze([
  'freeze',
  'hop on the spot',
  'touch your nose',
  'reach up high',
  'turn around',
  'clap two times',
  'stand on one foot',
  'wiggle your fingers',
  'touch your toes',
  'flap like a bird',
  'march in place',
  'sit down'
]);

export const SIGNAL_WORD = 'Hush says';

export const COPY = Object.freeze({
  title: 'Hush',
  studio: 'Sky Wolf Studio',
  step: 'Step',
  simon: 'Hush says',
  go: 'Go on',
  startStep: 'Step closer',
  startSimon: 'Hush says, for the whole room',
  clearing: 'A clearing at dawn',
  quick: 'Quick',
  forkQuick: 'A hare, quick',
  forkCareful: 'A heron, careful',
  simonHow: 'Do it only when Hush says',
  simonGo: 'Begin',
  again: 'Again',
  home: 'Back to the clearing',
  /* the two switches in the address for the studio's own ear and phone (docs/DECISIONS.md) */
  reel: 'Every sound',
  reelNames: Object.freeze({ step: 'A step on frost', snap: 'A dry twig', breath: 'It settles', air: 'The wood' }),
  frameTime: ' ms a frame, longest ',
  living: 'The creatures who settled in your clearing',
  /* the wordless nine (3 Dec): the count, the finish's reason to come back and the way back to the arcade */
  of: ' of ',
  whyNext: 'Play on. The next creature waits at the edge of the clearing.',
  arcade: 'Back to the arcade'
});

/* CORE's colour tokens for HUSH's page: birch white, the dark of its bark, the low sun */
export const PALETTE_TOKENS = Object.freeze({ paper: '#f4f0ea', ink: '#43384a', accent: '#ffe3b8' });
