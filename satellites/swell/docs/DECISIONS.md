# Swell decisions log

Every choice the build made that the design and the plan did not make for it, newest last, one bold
line of what and one line of why (HANDOFF-SWELL section 10). Numbers live in CONFIG and in the mood
data; the design is never edited.

## P0, the theory

**2026-09-05 — voice leading takes the nearest FREE tone that keeps a voice above the one below it.**
Why: the plan's rule, the nearest tone per voice chosen independently, collapses all three onto one
note inside four chords, and its own assertion, no voice moves more than six semitones, is perfectly
happy about it, because a unison is the smallest possible move. A section playing one note in
triplicate is not a chord. Four new assertions cover what a unison passes.

**2026-09-05 — `chordPitches` stacks its notes ascending from the home octave.**
Why: placing each pitch class at `base + pc mod 12` scrambled the voicing, so Storm's tonic came out
57, 60, 64 in the wrong order and a different inversion every chord.

**2026-09-05 — the voice leading candidates are bounded to the section's register.**
Why: without the bound the stack crept out of the section over three hundred chords, one legal
nearest tone at a time.

## P0, the sound

**2026-09-05 — gestures are SCHEDULED, not immediate.**
Why: `press(t)` and `release(t)` acted the moment they were called, so a release scheduled for six
seconds fired before the first pump: the render gate asked for a six second hold and got a flat
envelope with only the strings in it. Ambient mode queues its whole night the same way and had
exactly the same bug sitting in it.

**2026-09-05 — voices are held and glided, not retriggered at each bar.**
Why: four sections of three voices, retriggered every bar, is sixty six oscillators during the
crossfade against a budget of forty eight. Keeping each voice running and ramping its frequency
holds the count at about thirty five for a whole hold, and it is what a string section actually
does: it does not re attack every bar.

**2026-09-05 — the first note of a touch takes forty milliseconds, and the strings' layer curve is
fast at the front.**
Why: with the plan's 0.35 second attack and a smoothstep, the response fifty milliseconds after a
press was seventy eight decibels down, which is silence. The plan asks for a fifty millisecond
response in the same paragraph that gives the 0.35 attack; this is how both are true.

**2026-09-05 — the crescendo grows in level as well as in colour.**
Why: with intensity driving the filter alone, the sum of the sections wobbled half a decibel across
a chord change and the swell dipped between four and five seconds. A real crescendo is louder.

**2026-09-05 — the exported WAV is mono.**
Why: fourteen seconds of stereo at 44.1 kHz is 2.4 MB and the plan caps it at 1.5. Mono is 1.2 MB and
loses nothing anyone needs to hear from it.

**2026-09-05 — the render gate measures the swell over ONE second windows.**
Why: half second windows measure the beating between detuned voices as much as they measure the
crescendo, and a real orchestra wobbles inside a second. The plan names one second windows and it is
right.

## P1, the light

**2026-09-05 — a curtain is a radial gradient squashed horizontally, not a rectangle with a vertical
gradient.**
Why: the first aurora was a wall of hard edged beige stripes filling the whole screen with no
darkness left in it, which is the exact failure the plan names at P1 step 4. Each band is soft on
every edge now, the sections have their own homes and their own widths and heights, they add their
light rather than paint over each other, and the top half of the screen stays dark.

**2026-09-05 — the light carries the hold that earned it while the sound resolves.**
Why: `held()` returns zero the moment a finger lifts, so every curtain went black at the instant of
release while five seconds of cadence were still sounding. The picture and the sound disagreed and
`p1-resolve.png` was a blank screen.

**2026-09-05 — the curtains stay where the fingers left them, and wash cool as they fall.**
Why: reading the live finger list made every section snap from under the thumb to its home position
at the exact moment of release, which is a jump nothing in the sound is doing. The cool wash is the
design's own instruction.

## P2 and P3

**2026-09-05 — a chosen sleep segment is marked, not filled.**
Why: a solid amber slab made OFF the loudest thing on the ambient screen, louder than START, which is
the button you came for.

**2026-09-05 — "a film's first morning", not "a film first morning".**
Why: the apostrophe went missing when I transcribed the plan's mood copy and it reads as a typo on
the first screen a player chooses from.

**2026-09-05 — video recording is a toggle in Settings, off until asked for, capped at thirty
seconds.**
Why: the plan asks for video in P3 and does not say what turns it on. A toggle beside the other two
is the smallest reasonable control, and a recording that runs until the phone fills up is not a
keepsake.

**2026-09-05 — `art/plates.json` says which mood plates exist.**
Why: probing for the three image files directly put three 404s on the console of every boot, forever,
for art that has not been made yet.

**D-C2 (2026-09-07, Opus) — C2's question is answered yes, and looking at it found the real
thing.** The first line, "Hold anywhere. Let go when it feels right.", IS on a fresh save at all
three sizes, fully on the screen, at forty percent of the height where a thumb looks: measured at
412x915 (top 339, bottom 393), 375x667 (239 to 294) and 320x568 (200 to 255), at 0.72 opacity,
and it reads.

**What the shot showed instead:** a first arrival is a black rectangle with one line of text on
it and a gold REC button in the corner. The brightest thing on the screen is a control rather
than the invitation, and the whole thing is indistinguishable from a page that failed to load.
No assertion in this game could tell the difference, because every one of them is about the
sound or about where an element sits.

**The fix is the game's own idea.** Light rises out of the floor when you hold, so before the
first hold the floor breathes at a fraction of that, slowly, in the mood's own colour, and it is
gone for good once a hand has held it once (`seen.held`).
⛔ THE FIRST GO WAS INVISIBLE, at 0.055 to 0.10 alpha on a ground of #08070C: a glow nobody can
see is the same black screen with more code behind it. Found by opening the shot, not by
reasoning about the number. It is 0.16 to 0.26 at the floor now.
⛔ AND THE FRAME LOOP HAD TO BE TOLD. It halts after two seconds of silence, which is the battery
pass made a rule, and a resting glow that freezes two seconds in is a still picture rather than
an invitation. A screen nobody has ever held is not silent. It costs a first visit and nothing
after it.

**D-C2b (2026-09-07, Opus) — the assertion was wrong twice before it was right, both times in
the same way: it could not fail.**
1. It sat at the BOTTOM of the layout gate, by which point the gate had already held the screen,
   so `seen.held` was set and the "floor is lit" reading was the swell's own wash. It reads on
   the fresh page now, before the gate has touched anything, and with the glow removed it reports
   zero lit pixels.
2. The "the loop is still running" check read `rafOn` four frames after load, which is before the
   thing that would stop it has had a chance to run: the mutation that lets the loop stop left it
   GREEN. It waits two and a half seconds now, past the idle stop, and that mutation turns it red
   at all four sizes.

**The motes were built, measured and taken out again.** 2026-09-07. The look pass
said a still of the swell and a still of the resolve are almost identical and the only clue to
which sections are sounding is a shade of blue, so motes were added to carry it: one stream per
section, in its colour, the choir's rising highest because the choir is the voice that opens above
the strings.
**Then the top forty percent of the screen was measured with them and without: 832 lit pixels
either way at the moment the choir comes in, and 0 either way before it.** The choir's own curtain
already lights the top of the screen the instant it is in. Ninety drifting specks that duplicate a
statement the render already makes are exactly what the fleet's law forbids, which is why the law
says no ambient particles unless they are information.
**What the exercise left behind is the assertion the game never had.** `SWELL_DEV.bandLight(y0, y1)`
reads how much light is in a band and what colour it is, and `test/hold.mjs` now says: the top of
the screen is dark before the choir (0 lit pixels), it carries the choir once the choir is in
(1228), and it does so in the CHOIR'S colour rather than the strings' (1077 cool against 0 warm).
The picture had been making that promise since the game was built and every assertion in the file
was about the sound. Watched red both ways: with the choir's curtain drawn no taller than the rest,
and with every section drawn in one colour.

## T2.11, two moods: Tide and Procession (2026-09-15, Opus, HANDOFF-OPUS-SEP15 lane B7)

- **Both are data in `MOODS`**, as the row asks ("two moods as DATA in the MOODS table"), with nothing added to the
  engine. **Tide:** D dorian at 52 bpm; its IV is major and its v minor, so there is no leading tone anywhere and
  every way home is plagal or modal (`IV VII i`, `VII i`, `IV i`), never V to i: "a slow modal swell that never
  cadences hard". **Procession:** C minor at 84 bpm, a walking pace, with a harmonic minor V so it lands firmly
  (`iv V i`).
- **Procession's choir coming in late is NOT in it.** The engine voices every mood the same way (strings, choir,
  horns, timpani); a mood carries harmony, tempo and colour and nothing about who enters when. Building a late choir
  means an engine field for voicing, which is more than data, and it is left for Stephen's ear on the two as they are.
  Its player line promises nothing it does not do: "a march in the low strings, steady and grave".
- **The wavs are rendered through the page's own engine** (`test/render.mjs`, seed 4242, the same fourteen second
  swell): `docs/shots/p0-tide.wav`, `docs/shots/p0-procession.wav`. Measured inside the ear gate's bands before a line
  of the real file changed: tide peak 0.346, rms 0.0549, 1.34 percent above 3 kHz; procession 0.417, 0.0595, 1.26.
- **Three laws that typed the moods moved to the law behind them:** the sim's "there are three moods" is now "the
  picker lists every mood exactly once"; the sim's and the layout gate's names read the plan's five in order; the
  ear gate loops over the page's `MOOD_ORDER` rather than three names typed into it.
- **On a phone held on its side the picker is two columns.** Five cards in the old equal row were 60 px wide, under
  the 72 px law. The width cap moved out of the `style` attribute, which beat the media rule and turned the first wrap
  into one long column with BACK under the fold, into the stylesheet: 340 px portrait, 690 px landscape, each card
  half the row so the fifth is as wide as the four above it, and padding trimmed so BACK stays on a 375 px tall
  screen. Portrait is unchanged.

## A goal in sight (8 Dec 2026)

- **A first visit opens on three waves to match, then the toy as it was.** 2.5, 5 and 9 seconds, so a stranger who
  meets all three has heard the violins, the horns and the choir come in. The rules are in the THEORY block and
  tested in Node; `test/waves.mjs` plays them with real pointer events.
- **A fingertip of light does the first one by itself** until somebody touches the screen, at the real speed, so it
  can be understood without reading. With motion off it is a still.
- **A far wave has no sound of its own.** A met one adds three or four soft notes of the chord already sounding.
  Every miss widens what counts as near, so nobody is kept out of the toy.
- **The place is kept in `lw_swell_first`, not in the save.** A save with `seen.how` and no such key is a player from
  before the waves, who sees none of it. Starting AMBIENT ends the waves.
- **Left alone:** `SAVE.read` drops `seen.held`, so the floor's resting glow comes back on every visit. It always did.
