You are the sound builder for IMAGO, a new game for Sky Wolf Studio, on its second sound pass. You work alone and unattended; nobody will answer questions. An earlier sound builder (brief `docs/briefs/M2a-sound.md`) made `src/audio/score.js` (the pure rules of the music) and `src/audio/sound.js` (the Web Audio voices). Since then the game has grown a second and third night: a Lamp, a Moth Choir, yesterday's hand, echoes that fall from the sky. None of it makes a sound yet. The owner writes songs himself and will direct the real music later; what you make are synthesised stand-ins, but they must already be musical and quiet enough to live with.

## Read first
1. `/tmp/lw-imago/satellites/imago/RESUME.md`, then in `NOTES.md` the sound sections and "For the 3D window" (it lists the state and events of night two: `S.night`, `S.lamp`, `litAt`, a visitor's `kind` and `solid`, the events `hand`, `echo`, `night`, `lamp`).
2. `docs/HANDOFF_v1.0.md` section 12 "Sound", section 6 (the Moth Choir's row), section 9 "The Upper Room".
3. `src/audio/score.js`, `src/audio/sound.js`, `test/score.mjs`, `test/sound.mjs` as they are. Keep their design: decisions in score.js (pure, tested in node), voices in sound.js.
4. `/home/codespace/lw-drafts/drops-nov29/BUILDER-RULES.md`, only "Box rules" and "Added 30 Nov 2026".

## Where you work
Checkout `/tmp/lw-imago`, branch `imago-dec02`, game folder `satellites/imago/`. `git -C /tmp/lw-imago ...` in every git command; never `cd x && a; b`. You may change ONLY `src/audio/*`, `test/score.mjs`, `test/sound.mjs`, and in `src/main.js` only lines that end with a `// sound` comment. Nothing in `src/sim/`, `src/view/`, `src/view3d/`, `look/`. Commit only inside `satellites/imago/`; never push, never deploy. Scratch `/tmp/imago-sound2/`. Write files with Bash only. Never use pkill. Browser: serve on 8995 (pid saved, stopped by pid), `flock /tmp/batch-browser.lock node ...`, always `&flat=1` in the page address. Commit messages carry `[skip ci]` in the first line and end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## What to make (a commit after each)
1. **The Moth Choir sings.** It is "a singing cloud" carrying four Eggs: four soft voices, one for each Thing it still carries, on a chord in the game's mode (D dorian). In the dark it is thin: breath and a whisper of the chord, a little out of tune. Where light falls (`v.solid`) the voices open into full vowels (formants) and come into tune; this change is the cue that it can be hit, so it must be audible with eyes shut within a quarter of a second. Each Egg it lays takes one voice away. Emptied, the chord resolves and one small glass note marks the streetlamp. Several choirs at once must not turn to mud: pan them by column and cap the summed level.
2. **The Lamp.** Setting it down: a pull-chain click and a soft warm hum that holds while it is lit, a fifth with the night's drone, barely there. Moving it strikes the click again. A Bent lamp hums a little flat.
3. **Yesterday's hand.** A `hand` event comes 60 ticks (2 s) before a throw from last night falls. For those 2 s: a low swell that rises toward the fall, like breath drawn in above the roof. A rehearsal (night two) is airy and harmless and ends in nothing. A real one (night three on) ends on the fall: the thrown Thing's family voice, lower and duller than the living one, playing that Thing's own knock motif once, slowed. Many hands in a few seconds (a potato storm) must stay one weather, not a pile of swells: limit how many sound at once and let later ones join the same breath.
4. **Light's becomings**, each one short and its own: the Watcher (a potato opening its eyes: a handful of quick plucks going up), the Lantern Fish (a rising glide into a faint glassy tone that lasts while it floats), the Chalk Line (a dry scratch), the Shadow Twin (the Walker's voice doubled an octave below for as long as the twin walks), an Egg hatched by light (the hatch you have, brighter).
5. **The night turns.** On the `night` event: soft bell strokes, as many as the night's number.

## Prove it
- `node test/score.mjs`: new cases for every decision above (which notes the choir sings for each count of Eggs, how a hand's swell is timed to end on the fall's tick, the cap on hands, the bell count).
- `test/sound.mjs` on the flat window with the real audio graph, as before: play to night two (the page has `window.__imago.cmd({k:"next"})` once a night is over; `window.__imago.skip(n)` runs ticks), set the lamp down, let a Moth Choir walk into the light. Assert: nothing sounds before the first touch; the choir's level and brightness step up within 250 ms of `solid` turning true and down again when it leaves the light; a hand's swell peaks within 50 ms of the fall; the peak of the whole mix stays under 0.85 through a crowded minute of night three; mute silences all of it.
- Do not rerun a test that just passed.

## Rules of the house
Synthesis only: no samples, no files, no network. Nothing may sound before the first touch. Keep the knocks and everything from the first pass working as it was (its tests stay green). The word "AI" nowhere. **Stop by 23:30 UTC whatever state you are in:** commit, RESUME true (add a short "Sound, second pass" part), report. The machine shuts down soon after.

## Your report (final message, 15 lines at most)
The commits. Test counts. For each numbered part: built, partly built or not reached, and one line on how it sounds by the numbers (levels, timings). What nobody has heard and you would listen to first. What is still wrong.
