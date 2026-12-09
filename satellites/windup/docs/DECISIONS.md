# WINDUP, the calls made while building it

Every one of these is a place the plan or the design left a choice, or was
wrong, and what was chosen instead. Written as it happened.

## P0, the voice and the rules

- **One byte a hole, not three.** The plan asked for `step u16, row u8` and for
  three hundred holes to fit in a kilobyte, and those cannot both be true: three
  bytes a hole is 900 bytes and base64 makes that 1204 characters. Holes are
  sorted, so what a link needs is the GAP since the last one, and a gap of
  fourteen eighths and a row on a fifteen tine comb both fit in a nibble. Three
  hundred holes now cost 404 characters and Twinkle costs 60. The high nibble 15
  escapes to a two byte gap for a longer rest; the low nibble can never be 15
  because the comb stops at row 14.
- **The decay is the time to a TENTH, and the envelope carries on past it.**
  Ramped straight from its peak to the floor over `TINE_DECAY_LOW_S`, a note is
  at eight tenths of one percent of its loudest a second later: on paper it
  decays over 1.8 seconds and to an ear it is a click. A tine falls twenty
  decibels in that time and keeps going down the same slope, which is what
  leaves it ringing quietly a second later. The render gate measures it: 26
  percent of the peak window at 1.2 seconds, and the difference between the top
  and the bottom of the comb comes out at 1.05 seconds against the 1.00 the
  config asks for.
- **A soft ceiling after the limiter.** Fifteen tines struck on one eighth is
  one hole in every row, which a player can do, and fifteen attack clicks walk
  straight through a compressor's three millisecond attack: the render peaked at
  0.997. A tanh knee after the limiter holds it at 0.949 and bends the top off a
  chord instead of squaring it.
- **AUTO_BPM is in quarter notes and a step is an eighth.** Read as eighths a
  minute it makes every note of Twinkle a second and a quarter long, which is
  not a music box, it is a doorbell winding down. `stepSeconds()` is the one
  place that says so and the suite asserts it.
- **Happy Birthday opens on two of the same note**, and on a real box those
  cannot be an eighth apart, because the tine is still moving. The starter is
  punched with them a quarter apart, which is what a real strip does, and there
  is an assertion about it so nobody quietly "fixes" the rhythm later.
- **The engine is built on a context it is handed**, never on one it reaches
  for. It is the only reason `test/tine.mjs` can render a note into an
  `OfflineAudioContext` and measure it, and an engine that cannot be measured
  cannot be trusted.
- **The jitter is keyed by the hole's index, not by a counter.** A gift has to
  sound the same on the recipient's phone as it did on the sender's, and it only
  will if the detune and the level are functions of the strip.
- **The wav tool measures the file before it writes it.** It autocorrelates the
  first two notes and refuses to write one that does not contain the pitches it
  claims. The only ear in the studio should not be spent on a file that is ten
  seconds of the wrong note.

## P1, the box, the crank, the punch

- **The paper runs edge to edge THROUGH the case, and a length of it hangs out
  of both sides.** The first drawing put the strip in a window inside the box
  and it read as a panel with dots on it. A strip going in one side and out the
  other is the one thing that says music box at a glance.
- **The case ends above the crank and a walnut bracket holds it.** Drawn to the
  plan's hub position with the box the height it wanted, the handle swept across
  the comb and the knob hung off the side of the case, which is not where a
  crank is on any music box ever made. Then, mounted on a bare shaft, it read as
  a lollipop lying on the cloth.
- **The mouth shadow is a light touch.** At the strength it was first drawn, the
  top and bottom of the strip went into shadow inside the case, so the highest
  and lowest rows, the ones a player has to aim at, were the darkest thing on
  the screen.
- **The test keyboard is TEST MODE ONLY and it was not.** Fifteen key buttons
  sat across the bottom third of the very first shot, on top of the PUNCH
  button. It is behind `?keys=1` now.
- **PUNCH moves to the right hand corner under 360 px wide.** Centred, its left
  edge lands at 95 px on a 320 wide phone, inside the 120 by 120 the fleet's
  music chip owns.
- **A hole is drawn at half the row pitch, not a third.** At seven pixels a row
  a hole drawn at a third of that is a speck, and the strip read as a white band
  with grey specks on it. The paper is warmer and a shade darker for the same
  reason.

## P2, the gift

- **The margin is part of the mapping, and two bugs lived there.** Start the read
  line at exactly step zero and a hole at step zero is never crossed, so the
  first note of every song a player punches is silent. Start the LINE in the
  margin but leave `stepAt` measuring from zero and the line leaps the whole
  margin on the first frame, so the first note plays the instant a strip loads,
  before anybody has touched the crank. `stepAt` subtracts the margin, and the
  read line begins where the box grips the paper.
- **The gift link is a stranger's text and it is treated that way.** The holes
  are clamped by `unpackStrip`, the name is cut at 60 bytes, the signature at 40
  and the dedication at 140, and everything that reaches the DOM goes through an
  escape. A four hundred letter name and a nine hundred letter dedication are in
  the suite.
- **⛔ THE RIBBON END WAS OFF THE SCREEN and the gate could not see it,** because
  the gate asked the GAME where the end was and then tapped there. Hung off the
  right of a box that is nearly the full width of the phone, neither the end nor
  the words under it were on the display, and every assertion still passed. The
  gate now asks the SCREEN: the end has to be inside the viewport with forty
  pixels of room around it, and `elementFromPoint` has to agree nothing is on
  top of it.
- **Sixty pixels of real drag, not a tap.** A present you open with a tap is a
  dialog. Let go short of it and the ribbon springs back.
- **A gift is not saved until the recipient says so.** It opens as a parcel, it
  plays, and only SAVE TO MY SHELF puts it on their shelf. The suite checks that
  a freshly opened link leaves the shelf holding only the three that come in the
  box.

## P3, export and polish

- **The PDF is written by hand.** A PDF is a header, a handful of objects, a
  cross reference table and a trailer. Pulling in a library to emit four hundred
  circles would have been the largest dependency in the fleet. Each hole is four
  Bezier curves because a PDF has no circle, and each curve is on its own line
  so a person and a gate can both read the content stream.
- **A4, one page per 250 mm of strip, cut marks on both edges, and the beta
  label printed on the page itself** rather than only on the button, because the
  page is what ends up next to the scissors.
- **Swing is for the auto play and nothing else.** When a hand is on the crank
  the hand is the timing, and a game that pushed a player's own off beats around
  would be arguing with them.
- **Chord hints are off by default**, as the design asks. They are a crutch that
  turns a music box into a spreadsheet.
- **With motion off a tine still LIGHTS, it just does not bend.** The flick is
  how a player sees which note sounded, so it may be quietened but never taken
  away.
- **The counting of timers became a reading of them.** "Nothing schedules a note
  by wall time" was written as "at most four setTimeouts" and cried on correct
  code as soon as the exporter needed one to stop a recording and one to revoke
  a blob URL.
- **The assembly is centred in the room.** Hung off the bottom of the screen the
  case sat in the lower half of a 412 by 915 phone with two hundred and eighty
  pixels of empty cloth above it.

**Four more songs in the box, and the shelf merges instead of seeding once.**
2026-09-07. Ode to Joy (Beethoven, 1824), Frere Jacques (a French round first printed in the
eighteenth century), Jingle Bells (Pierpont, 1857) and Amazing Grace (Newton's words of 1779 to the
tune New Britain, printed 1835). The rule this shelf lives by: nothing on it may be a melody
anybody alive wrote.
⛔ **The comb has no accidentals.** Fifteen tines, C major, two octaves and a note. A tune with a
sharp in it cannot go on this paper, and the failure would be silent, so each was transposed until
every note landed on a white key. Frere Jacques starts on G because in C its last phrase falls to
the G BELOW the lowest tine.
⛔ **Ode to Joy went red the moment it was added**, on two eighths of the same note at the end of a
phrase: a tine is still moving and a real box cannot strike it twice that fast. That is the exact
rule Happy Birthday's opening taught, and it was asserted for ONE song. It is asserted for every
song on the shelf now, and it names the song and the two steps when it fails.
⛔ **`seedShelf` returned at the door if a shelf already existed**, so not one existing player would
ever have seen the four new songs. It merges by name now. A starter somebody deleted will come
back, which is the price, and it is smaller than a song nobody can reach.
⛔ **And two more counts turned out to be numbers rather than laws:** the suite asked for exactly
three starters, and `test/gift.mjs` asked for a shelf of exactly 3 to prove a gift is NOT on the
recipient's shelf. The second one went red over a game that was working perfectly. Both read the
box now.
**NOBODY HAS HEARD THEM.** The suite proves a hole is on the comb, that a tine is not struck twice
too fast, and that a strip is long enough to be a tune. No gate here can hear a wrong note, and a
wrong note in a melody everybody knows is the one fault a player spots in a second. These four are
written from the interval pattern, not from a score.

**The first screen is the box, and the first sound waits for the finger to lift where it must.**
2026-12-09. A new player opened on the punch paper, which reads as a chart. They open on the music box now, with tune
one in it and one hint: turn the crank. When its last note has sounded, the same paper opens blank with the gold rings,
as before. `SAVE.match.intro` brings a player who left before that back to the box; a save from before has no such mark
and opens where it always did. Nobody turning it for 12 seconds brings up PUNCH and FREE BOX.
⛔ **A phone browser opens the sound when a finger LIFTS, not when it lands.** A first turn straight from a link would
have been silent however long it lasted, and every note handed to the stopped clock would have sounded at once when it
opened. So on the first screen the paper waits at the comb, the turns are kept, the hint says "Now let go." and the box
plays what was wound. Coming from the arcade, or with a mouse, the sound is open already and none of that happens.
Everywhere else a note is no longer handed to a clock that stands still.
The hint sits on the cloth beside the crank, so it is off the lid and clear of a long name at every size. On a wide
screen the crank stays at the case's right shoulder. Held by `node test/first.js`, which needs no browser.
