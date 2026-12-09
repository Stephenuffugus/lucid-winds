# Bloom Breaker: where it stands (9 Dec 2026, jobs 272 and 282)

READY shelf, one of the earn corner's seven. Branch `ready-three-dec08`. Check: `node check.mjs` (no browser), `--selftest`.

## The steering rule (job 272, 9 Dec): read before touching the input block
- A press in the serve HOLDS the paddle (LAUNCH, the field or the paddle itself). It lets go only when the press
  has slid more than SLOP (14 screen px), and then counts only the rest. Lifting it launches (job 230's rule, kept).
- A thumb moves the paddle by however far it slides, not to where it is. Sliding towards a side the paddle is
  behind on, the paddle gains half as much again, up to the gap, so a thumb resting by LAUNCH can still reach.
- A mouse has the paddle under it, as before. When it has not (a press on LAUNCH, play by keys), the paddle moves
  the way the mouse moves, from where it is: half as fast while the mouse comes towards it, half as fast again while
  it goes away, so every move closes half its length of the gap. Never against the mouse, never on its own (a first
  try closed the gap by time, and the paddle slid back to a resting mouse: the same fault). Hovering the LAUNCH
  button during the serve steers nothing.
- The thumb that presses LAUNCH may slide on and steer. A thumb put on the field takes over from it.
- A POKE STEERS AGAIN (job 282, 9 Dec, the director's ruling): a NEW thumb put down in play away from the paddle takes
  the paddle to it in a glide (`pokeTo`, GLIDE 0.1 s, never slower than twice the ball), and a slide after it goes on
  from there. A thumb put down on the paddle grabs it where it is. The launch wins: while the thumb that pressed LAUNCH
  in the serve is still down (`S.serveBtn`), a new thumb takes over by sliding only. The mouse is unchanged.
- The serve line (job 282): never under 0.8 bright (it used to pulse to half), and for a mouse or keys at least 20 screen px
  (a phone keeps 16). LAUNCH was not moved: at 390 x 844 its top is 127 px below the paddle's and its centre 135 px right,
  half in the black band; at 360 x 640, 39 px below and 120 px right, on the soil band. A right thumb on it hides no paddle.
- Words: `setHand` is the hand last used (any press, a mouse that really moves, a game key). The serve line, How to
  Play (`.h-touch`, `.h-mouse`, `.h-key`) and the level screen read it.

## Known and left
- Job 272's cost (a poker kept the first ball 39%) is mended by job 282's poke; the numbers are in job 282's notes.
