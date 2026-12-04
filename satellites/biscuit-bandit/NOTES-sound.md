# NOTES-sound.md: Biscuit Bandit, the SOUND lane (4 Dec 2026, evening)

**I have not heard any of these sounds.** Everything below is numbers and pictures of sound.

## RESUME (keep this true after every step)
- Branch `biscuit-sound-dec04`, worktree `/tmp/lw-biscuit-sound`, port 8963, scratch `/tmp/biscuit-scratch-sound/`.
- DONE: 1 the engine; 2 the dog; 3 the corner's cast, things and the air; 4 the board; the rule test (5 cases: every_sound, bake, paws, board, and the five real minutes `run`); the board by touch in the browser; the sheet `/home/codespace/lw-drafts/drops-dec04/biscuit/sheets/sounds.png` (opened).
- NEXT: the owner listens on his phone (the board); then the long voices made in slices (see Next); then tune by ear.
- Commands:
  - check: `BB_SCRATCH=/tmp/biscuit-scratch-sound tools/check.sh 400 res://main.tscn`
  - rules: `BB_SCRATCH=/tmp/biscuit-scratch-sound node test/sound-rules.mjs` (bake, paws: 20 s); `... sound-rules.mjs run` (five REAL minutes)
  - after changing a recipe: `node test/sound-rules.mjs gains`, then `cp /tmp/biscuit-scratch-sound/gains.gd game/sound/gains.gd`
  - board build: `BB_SCRATCH=/tmp/biscuit-scratch-sound/webb BB_SCENE=res://sound/board.tscn tools/build-web.sh`, serve with `BB_PORT=8963 tools/serve.sh start` (same BB_SCRATCH), then `flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/sound-board.mjs` (BB_PORT=8963)
  - sheet: `python3 -I test/sound-sheet.py /tmp/biscuit-scratch-sound <out.png> <board pngs...>`

## Asked of the other lanes
- **WORLD:** list `res://sound/board.tscn` in the In development drawer as "Sounds". A mute button on the page: set `window.bbMuted = true` (or `localStorage["bb_muted"] = "1"`); the engine reads it twice a second. `?mute=1` works already.
- **TOWN:** `func ground_kind(p: Vector3) -> String` on the place's world node (`dog.room`), answering "pavement", "grass", "wood", "gravel" (or "rug"); or `set_meta("ground", "grass")` on a ground's collider. Until then the ground is guessed (the street's `room_of`: garden and green are grass, the rest pavement; the town is all pavement; the room is wood, the rug softer). And `func sound_spots() -> Dictionary` on the place's main node: `{"birds": [Vector3...], "flowers": [...], "roofs": [...], "clock": Vector3}`; the corner's are guessed in `air.gd`.
- **STORY:** call `sfx.play("gulp")` / `sfx.play("plate")` / `sfx.play("door_open")` where they happen if you want them exact; today they are read from your state (the "ate" log line, the lunch back on her plate, her crossing the doorway, the sash moving, the flap swinging). New names you may call: `miaow`, `cat_call`, `purr`, `ooh`, `sigh`, `sash`, `cat_flap`, `plate`, `door_open`, `door_shut`. `sfx.play_at(name, at)` places a sound in the world (a Vector3 or a node it follows).
- **DOG:** nothing needed. If the painted body keeps `phase` and `offsets` like the body of shapes, the paws follow its legs exactly; without them the stride is worked out from her speed (same table). A `squash` var on the painted body would give the landing its strength (else 0.6).
- **SNIFF:** a sniff for the sniff vision: call `sfx.play("sniff")` when it opens.
- **CAST (later):** each resident's one sound (book part 3) is a recipe in `synth.gd` plus a line in `sound.gd`'s table; the people's voice is `Synth.person(kind, v)` (notes, vowels, pitch).

## Shared changes
None. `game/scripts/sfx.gd` was handed to this lane by the DOG lane tonight. Every name other files use is kept: `RATE`, `streams`, `players`, `next`, `played`, `play(name, vol_db)`, `_wav`, `_tone`, `_notes`, `_bark` (the street's `street_sfx.gd` still extends it and still builds its old streams; its names are now played by the new sounds of the same name).

## What is here
- `game/sound/synth.gd`: every recipe (voices are a few harmonics through two or three vowel filters, knocks are damped resonators, rustles are filtered noise). `sound.gd`: the engine (66 sounds, 121 variants, table `R`, classes `CLASS_DB`). `gains.gd`: each variant's gain to its class loudness, measured once. `dog_sound.gd`, `cast_sound.gd`, `air.gd`: what plays when, read from the dog, the story and the place. `board.tscn`/`board.gd`: the sound board.
- How it is wired with no change to other lanes' files: every place already makes an `sfx` (this file); `sfx.gd` makes the engine, then (deferred) the dog's sounds if the place has a `dog`, the cast if it has a story `cat`/`lady`, and the air. Old names called with `sfx.play(name)` are routed: the dog's voices go to her head, the lady's to her, the cat's hiss to the cat, the rest flat.

## Numbers (4 Dec, the box at load 9 to 12 on two cores: the times swing two to four times)
- At load: nothing is made (0 ms). Then a background baker makes one stage of one variant at a time inside 3 ms a frame, the place's own sounds first. All 66 sounds: 2.2 s (quiet) to 9 s (loaded) headless here; **2.3 to 4.3 s in headless Chrome (WebAssembly)**. The dog's first set (four grounds' paws, tag, bark, hop, thud): 72 ms quiet / 144 to 223 ms in the browser. A sound played before it is made is made on the spot (one variant); the air never is (it waits).
- The longest single variant (the cat's call, a laugh, the growl): 120 to 220 ms under this load. That is a stall if it is made on the spot or in one stage. **On a phone this is the weak point**: see "Next" below.
- Voices: never over 12. Five real minutes driven at random (street, corner, town, 100 s each): at most 11, 10, 9 at once; none stolen, none dropped; the sound code's own time 0.07 to 0.16 ms a frame, the same in the last 20 s as the first.
- Paws in step: beats a second against her stride (beats a cycle x speed / stride): walk 5.67 vs 5.82, trot 7.33 vs 7.28, gallop 18.33 vs 18.06.
- Every buffer (121): peak at most 0.89 (-1 dB), no clipping, no steady offset (< 0.002), soft ends (first and last ms under 0.2 of the peak), loops seamless, phone band share (300 Hz to 6 kHz) 79 % at the least, median 99 %, loudness within 3 dB of its class (spread by class 0.3 to 3.2 dB). Longest buffer 2 s.

## Decisions I made alone
- Lazy, not at load: making all 66 sounds is seconds of work on a phone, never 300 ms. Mono, 16 kHz (8 kHz for the breeze and the train): a phone speaker plays nothing above 6 kHz anyway.
- Loudness by class (dB under full scale, phone band, loudest 0.1 s): voice -16, steps -20, body -19, cat -18, people -17, things -17, air -21, game sounds -18; then each sound's own play gain (soft bark 6 dB under the bark, purr -6, breeze -7, the far train -9). The paws are quieter than the barks on purpose (a class each), so "loudness within its group" is checked within the class.
- Sounds that sit in the world: full loudness within 4 m of the camera, -6 dB each doubling past it, silent past 45 m. Flat: the board, the breeze, the train, the game sounds.
- When 12 sound and a 13th is asked for: the quietest where the camera is (its loudness less how far through it is) goes if the new one is louder, else the new one is dropped.
- The people's voice is one warm toy voice for everyone (the corner's lady is placed at her); a laugh is three falling "ho"s, "tut tut" two hummed falling notes with a soft click, "ooh" a rise and fall.
- The cat's "call at the door" replaces the story's squeak while the cat is in its call; the old squeak is a toy squeak elsewhere.
- The tail thumps only when she sits with the tail wagging at 0.45 or more and low (not lying down).
- The collar tag: on her first leg's footfall, 85 % of strides at a trot, 50 % at a gallop, 12 % at a walk, never sneaking.
- The breeze, the bees and the far train are short seamless loops whose loudness and pitch are moved as they play (a long baked buffer stalled a frame for 805 ms in the first run).
- The board's groups: the dog, the cat, people, things, the air, and "Game" (the pick, drop, win cues).

## What I saw in the sheet (opened 22:26) and the sounds I trust least
1. **The play growl**: still a dense deep pulse train, the loudest of the dog's voices (-15 dB) and the most weight under 300 Hz (86 % in band). It could read as a real growl, not a game: the one a parent might mute.
2. **The purr**: a comb of 23 to 26 pulses a second over soft noise. On a small speaker it may be a rattle or a motor, not a purr.
3. **The birds** (tweet, tee chu, warble, trill): each one near pure tone at 2.5 to 4 kHz (one sharp spike in its spectrum): thin electronic beeps rather than birds, and they go on the whole time outdoors.
Also: the bees are a comb of harmonics (a buzz, kept quiet and swelled); the hiss is broad noise up to 6 kHz; the landing thud and the far train keep a fifth of their weight under 300 Hz, so a phone plays them thin. The board: the dog's 24 buttons now fit one screen; "Stop" looks like a group tab.

## Next
- **Stalls on a phone:** the long voices (the cat's call, laughs, the growl, the yawn) take 50 to 220 ms to make. Making them in stages over frames helps (done for the three stages: make, finish, pack); the next step is a recipe that makes itself in slices (a voice note by note). Or, faster and simpler on the web: make the samples in the page's JavaScript (fifty or more times quicker) and hand them to the engine as base64; the GDScript recipes stay for the tests. Needs the owner's phone to say how bad it is first.
- Listening: the owner on his phone, the board ("Sounds" in the drawer). Then tune by ear.
