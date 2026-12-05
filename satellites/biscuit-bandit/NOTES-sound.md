# NOTES-sound.md: Biscuit Bandit, the SOUND lane

**I have not heard any of these sounds.** Everything below is numbers and pictures of sound.

## 5 Dec, brief 117: STEP 10, THE MIX (his note: "Even the footsteps were bad like a lot of the sound effects were not good.")

### RESUME (brief 117; keep true after every step)
- Merged the head of `biscuit-world-dec04` (ca23f896a, a fast-forward, step 9 + the step 10 look so far). Rules on it: 6/6 (every_sound, bake, paws, board, files, music).
- DONE: the merge. **1 the paws** (7d0d5175c): a soft pat (thump of filtered noise + tick of filtered noise, 40 to 70 ms, no ringing tones), 7 grounds x 4 takes, by gait (`dog_sound.gd` PAW_GAIT: walk -5, trot -2, run 0 at pitch 0.93 with its four beats in two pairs, sneak -17); paws turned -8 (was -14). **The three measures as rules** (3042740c5, `test/sound-rules.mjs` measures3/bad3: tone > 0.6, harsh > 0.35, click = rise < 2.5 ms with a bright onset): 52 made sounds mended (`sound.gd` MEND: breath that follows the sound's loudness, a low pass on harsh ones); still failing and turned well down: the tag (-8), the four birds (-12). **The board's Old/new group** (24d314f88). **2 the beds** (1a155a82d): `air.gd` BEDS, a table of layers per part, lulls, cross-fade, indoors; new made sounds chirp, swift, owl, hum, radio, clatter, cart.
- **3 the mix** (3965f456c, 640d543cb, fed0a1c96): groups (levels.gd MIX_DB), the air ducks 4 dB under a voice, MASTER_DB +6 (set from a measured evening minute), a LIMITER IN CODE in `sound.gd` (`_limit`, `_sum_peak`: each made sound's known peak over the next 50 ms, the loudest voice + 1.6 x the power sum of the others, eases every voice down before a new one starts, back up 6 dB/s; ceiling -3 dBFS). Why in code: in the phone build the browser plays each sound buffer itself (brief 109), so Godot's bus effects never touch the sound effects. Every level goes through `eng.set_level(p, db)`. **4 pitch** by group (PITCH_SPREAD). **5 the evening's sounds** made (`Synth.evening`). **6 music** through the master at -20, ducking under a voice, the air -4 dB under a song.
- **Proof cases** (not in the default set; real time): `steps10` (two grounds differ, sneak 12-13 dB under walk), `pitch` (fifty plays a group, measured from the spectral peak), `mix8` (eight barks, limiter off/on), `beds` (a minute of each part + indoors + the cross-fade), `evening` (five real minutes at Home, `BB_EVENING_S` to shorten). Every play and gain is recorded (`SoundEngine.recording`) and summed offline at 16 kHz by `test/sound-rules.mjs` (mixdown WAVs and JSON in scratch). Long run on a frozen copy: `BB_PROJ=/tmp/biscuit-scratch-sound/projE BB_SCRATCH=/tmp/biscuit-scratch-sound node test/sound-rules.mjs bake,mix8,beds,evening` (about 12 min). Sheet: `python3 -I test/sound-mix-sheet.py /tmp/biscuit-scratch-sound <png>`.
- **The final numbers (5 Dec):** the five-minute evening at Home (`evening`, real time, driven): 2,333 plays, at most 7 voices, the loudest second at 281 s: peak -5.9 dBFS, RMS -24.3 dBFS, 0 clipped samples; the limiter acted 90 times, never deeper than -4.0 dB. Eight barks offline: off +6.4 dBFS and 185 clipped samples, on -6.8 dBFS and none.
- **The browser proof** (`test/sound-mix-proof.mjs`, the board export, `?title=0` or the title covers the canvas; Chrome with the phone's touch rule; the analyser at its widest window): one bark -3.1 dBFS at the speaker (the web path is about +3 dB over my offline sum); eight barks limiter OFF +8.7 dBFS with 2,040 samples past full scale, limiter ON -6.2 dBFS with none. A sound already playing, turned down about 19 dB: -13.5 dB at the speaker in one run, -5.3 dB (RMS; -8.3 peak) in the next: it reaches the speaker, NOT proven in full. New voices start already eased, which is what held the barks.
- **The five-minute run** (`run`, street + corner + town, real time): at most 8 voices, none dropped or stolen, the sound's own time 0.27 to 0.39 ms a frame (0.07 to 0.16 before the mix) and not growing; a 291 ms frame in the street's first 20 s was the baker making the radio (now made at 8 kHz; the worst stage is 110 to 180 ms: the cat's call, the yawn, as before step 10).
- **Cost of this lane in a view:** 0 draw calls, 0 triangles (sound draws nothing; the board is a page of the drawer, not in the evening).
- **The sheet** `/home/codespace/lw-drafts/drops-dec04/biscuit/sheets/sounds-mix.png` (opened 5 Dec 12:10): the paws old/new, the four beds (midday and night re-recorded after the hum fix), the evening's level with the -6 dB line, the eight barks summed before any clamp. Wrong in it: the night is thin and a near lamp's hum fills it; the limiter eases about 5 dB more than the ceiling needs (-8.1 against -3); the evening's loudness swings -24 to -50 dB (quiet stretches are very quiet) and every paw there is pavement (Home answers no ground yet); the "old" labels overlap the paw waves.
- **The five I trust least:** the birds (still harsh, turned 12 dB down), the swift (a flutter that may read as a toy siren), the radio (may read as a kazoo), the breath under every mended voice (the old lady's three voices: a whisper with a hum?), the lamp's hum (a buzz on a phone may read as a broken speaker).
- NEXT (not this brief): the other lanes' calls (asks above); TOWN's ground_kind and is_indoors; the limiter's estimate could be 3 to 5 dB less cautious; slice the long voices so the baker never stalls a frame; tune by ear (the owner, the board's Old/new).
- ALL SIX STEPS DONE (5 made, waiting on the other lanes' calls). Rules 6/6 (default) + steps10, pitch, mix8, beds, evening, run.

### Asked of the other lanes (brief 117)
- **DOG:** in `steal_beat(item)`, `sfx.play_at("steal", <her head>)` at the snap and `sfx.play_at("gulp", <her head>)` at the swallow (both made and ready). Keep `dog.sneaking` (or the channel `sneak` > 0.5) true while the Sneak toggle is on: the paws read it (a sneak is 17 dB under a trot). Gait names read: `walk`, `trot`, `gallop`/`sprint` (the run).
- **STORY:** `sfx.play("goal_pop")` when the goal line changes; `sfx.play("friend_up")` when a friendship step goes up; `sfx.play("nap")` as the nap closes; `sfx.play("dream")` as the dream begins; `sfx.play("wake")` on waking; for "Tut tut" `sfx.play_at("lady_tut", <the old lady>)` (the generic `tut` still works). Keep calling `on_day_part` on `day_listener`: the beds follow it ("dream" is ignored by the bed: it holds).
- **CAST:** the old lady's own three voices, `sfx.play_at(name, <her>)`: `lady_pleased` (a hello, the biscuit), `lady_surprised` (she sees the dog at her window), `lady_tut` (her tut tut).
- **WORLD:** the title's buttons: `sfx.play("button")` on each press (the first touch arms the sound first, so Play is heard).
- **TOWN:** Home's root: `func ground_kind(p) -> String` with the seven grounds (pavement, cobble, grass, gravel, wood, carpet, tile): today Home has none and the paws guess (pavement); and `func is_indoors(p) -> bool` (her kitchen): the bed goes duller and the clock near when it says true (today only the kitchen place, `scripts/main.gd`, counts as indoors).

### Decisions I made alone (brief 117)
- The three measures and their lines (tone 0.6, harsh 0.35, click: rise under 2.5 ms with over a quarter of the onset above 3 kHz); "turned well down" = 8 dB or more.
- The mend: breath that follows each sound's own loudness (the beeps become creatures, the rings become knocks) and a low pass on the harsh ones; nothing deleted, the old kept for the board.
- The paws -8 dB (were -14): they are soft by make now. The run's four beats as two pairs (lead foot, lighter second).
- The limiter in code, not on a bus (a bus effect never reaches the speaker in the phone build), with a look-ahead of 50 ms from each made sound's known peaks; its estimate is the loudest voice or the power sum x1.6 (the "all peaks line up" sum was measured 7.7 dB too pessimistic on eight barks). A file's peak is not known and counts as full scale (safe).
- Group levels (dog 0, people -1, things -2, air -3, screen -4), the duck (-4 dB, 0.08 s down, 0.8 s up), the air -4 dB more under music, the music ducking 3 dB under a voice.
- Pitch by group (+-4 % dog and things, +-3 % people, +-5 % air, +-2.5 % screen; loudness +-1 dB).
- The beds' table, the lulls (every 22 to 50 s, 5 to 10 s long), indoors -9 dB and 1.6 x rarer and 10 % lower; with no clock the bed is midday's.
- The evening's sounds as above; the old lady's tut tut lost its two clicks.

## 5 Dec, brief 109: REAL FILES WILL REPLACE THE MADE SOUNDS (the owner judged the made ones not good)

### RESUME (brief 109; keep true after every step)
- Branch `biscuit-sound-dec04`, merged the head of `biscuit-world-dec04` (90fd57aa0, a fast-forward). Rules after the merge: 5/5 (every_sound, bake, paws, board, the five-minute `run`).
- **ALL SIX STEPS DONE:** 1 how the phone build plays files (below); 2 a file replaces a made sound (`game/sound/files/`, `sound.gd`); 3 music (`game/sound/music/`, `music.gd`); 4 the made sounds turned down (`levels.gd`, the top); 5 THE LIST `/home/codespace/lw-drafts/drops-dec04/biscuit/SOUNDS-TO-BRING.md` (127 sounds, 278 takes; 81 play the moment a file lands; the top twenty first); 6 the board marks FILE or made and counts "Real files: N of M", and has a Music group. Also: the air of a place as one file (`air_<place>[_<part>]`, `air.gd`), paws on cobble, carpet, tile and metal.
- Rules: **6/6** by default (every_sound, bake, paws, board, files, music) + `run` (five real minutes).
- Browser proof: **6/6** (below). Other lanes' rules with this `sfx.gd`: room 42/42, story 22/22, street 15/15, town 28/28 (each run on this lane's project).
- NEXT (not in this brief): the owner brings files (the list); the WORLD lane's three asks below; the bed files will want the made birds/breeze turned down in `levels.gd` when they come.
- Commands:
  - rules: `BB_SCRATCH=/tmp/biscuit-scratch-sound tools/check.sh 300 res://main.tscn` then `BB_SCRATCH=/tmp/biscuit-scratch-sound node test/sound-rules.mjs` (files, music: in the copy `/tmp/biscuit-scratch-sound/projf` with test files; about 45 s)
  - test files: `node test/sound-test-files.mjs <dir> [--long]` then `/tmp/blender-4.0.2-linux-x64/blender --background --factory-startup --python test/sound-encode.py -- <dir>` (Blender's own ffmpeg is the only Ogg/MP3 encoder on this box: `flock /tmp/get-blender.lock tools/hero/get-blender.sh`; a pip install was refused). Never committed: scratch only. The rules make their own WAVs and use the Ogg/MP3 ones only if Blender made them.
  - probe (step 1): `OUT=/tmp/biscuit-scratch-sound/webp test/sound-files-build.sh res://sound/test/files_probe.tscn <files>`, serve that `web/` on 8963, `BB_PORT=8963 flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/sound-files-probe.mjs`
  - proof: `OUT=/tmp/biscuit-scratch-sound/webr test/sound-files-build.sh res://sound/board.tscn paw_pavement.ogg bark_1.wav bark_2.mp3 bark_3.ogg`, serve `webr/web` on 8963, `... node test/sound-files-proof.mjs`

### The proof in the browser (5 Dec 03:45, `test/sound-files-proof.mjs`; Chrome with the phone's autoplay rule; the board with paw_pavement.ogg, bark_1.wav, bark_2.mp3, bark_3.ogg in `files/` and song_short.ogg beside the page in `music/`)
- **Silent before the first touch:** the paw, the bark and the music were all asked for; the engine held them (armed false), the browser started 0 sources, the level at the speaker stayed 0, the music did not start.
- **After a real tap** ("Trot on four grounds"): the paw FILE played (11 sources started, level 0.005 RMS).
- **The bark in three takes, nine plays:** 3, 2, 3, 1, 3, 2, 3, 2, 1: all three, never one twice running.
- **The song:** fetched from `music/` after the start (29,580 bytes, 1.9 s on this loaded box), played on a STREAM player at -14 dB; the longest buffer the engine ever handed the browser was 0.4 s (a song decoded whole would be its full length).
- **Forty asked for in one go:** at most 12 sounding (the engine's own count 12; 22 stolen, 6 dropped).
- **Frames:** early p95 350 ms (loading), late p95 100 ms: no growth (software drawing on this box: says nothing about a phone).
- **The first run found two faults, both mended (4bdcaeffc):** the engine's voice count reached 13 (a player reused in the frame its sound ended was counted twice; the players themselves never passed 12), and the take picker favoured the next take 2 to 1 (nine plays went by without take 3). The files rule now asks forty in one frame twice and checks the engine's count and the players sounding.
- **The pictures** (opened, sheet `sheets/sound-files-board.png`): FILE buttons have a sage border and read at once; "Real files: 2 of 66" now clears the page's pill (the first run ran under it). Wrong: buttons of three lines are cramped; the fifth row is cut at the bottom (it scrolls); "Stop" still looks like a group tab; the music button reads "sounds: song_short.ogg" (the place's code name).
- Not proven: a real phone, an iPhone, a real song's sound; I have heard nothing.

### How it works (for the next builder)
- **A file wins:** `sound.gd` lists `res://sound/files/` once, at the first play (`ResourceLoader.list_directory`, which sees the original names in an export), and maps `name.ogg` / `name_N.ogg` to the sound `name` (any of ogg, mp3, wav, mixed). A file is loaded the first time it plays (`file_stream`), kept, and a file that will not load is dropped from its list for good (the made sound plays). Takes are random, never the same one twice running. Same pool of 12, same fade with distance, same random pitch (the sound's own spread, else 0.04) and loudness (+-1.2 dB). Its level: `Levels.FILES_DB + FILE_DB[file stem or sound name]`. A file longer than `STREAM_OVER_S` (8 s) plays with `playback_type = STREAM`. A name with a file and no recipe plays too (group "things" on the board; `air_` names loop). The baker skips a sound a file replaces.
- **Loops swelled by `air.gd` and the board** read the level the play used (`p.get_meta("gain_db")`), so a loop file plays at its own level.
- **Music:** `music.gd`, one node at the root (`Music.ensure`, called by every `sfx` and the board). It watches `get_tree().current_scene` (the world swaps places as the current scene) and maps the scene file to the drawer's place (`SCENE_PLACE`). Songs: read from `res://sound/music/` on the box (the folder is `.gdignore`d, so FileAccess reads the raw file and it never enters the pck), fetched with HTTPRequest from `<page>/music/<file>` on the web, made with `load_from_buffer`, played on one of two STREAM players with a crossfade. Keeps 3 songs at most. A song that fails is never tried again; with none left the old music fades away.
- **The bed:** `air.gd` plays `air_<place>_<part>` or `air_<place>` (a file) through the pool, flat, faded in to `Levels.AIR_BED_DB`; joins the group `day_listener` (STORY's `on_day_part(part, fade)`).
- **The root `.gitignore` ignores every `music/` folder** (the studio's soundtrack repo); `game/sound/.gitignore` re-includes this one (`!music/`), so his songs DO get committed.

### Shared changes (brief 109)
- `tools/build-web.sh`: one line before the sizes (`rm -rf "$OUT/music"`) and one block at the end: if `game/sound/music/` holds songs, copy them to `$OUT/music/` and add a line to SIZES.txt. Adding only; with no songs nothing changes.

### Asked of the other lanes (brief 109)
- **WORLD:** (1) `tools/release-web.sh` stages only named files: add the `music/` folder of `$WEB` to the stage when it exists (`[ -d "$WEB/music" ] && cp -r "$WEB/music" "$STAGE/"`); (2) `sw.js`: do not precache `music/` (fetch it when asked; caching after the first play is fine); (3) the page's music switch: a toggle that sets `window.bbMusicOff = true/false` and `localStorage["bb_music"] = "0"/"1"` (the game reads it twice a second; `?music=0` works already), beside the mute (`window.bbMuted`, asked on 4 Dec).
- **TOWN:** `ground_kind(p)` may now answer `cobble`, `carpet`, `tile`, `metal` as well (STEP10's list): a `paw_<ground>` file plays when it comes, the nearest made paw until then.
- **STORY:** call `on_day_part(part, fade_seconds)` on the group `day_listener` (STEP10 already says so): the air's bed follows it. The new names on the list (`lady_hum`, `postman_whistle`, `shop_bell`, ...) are yours or CAST's to call with `sfx.play(name)` / `sfx.play_at(name, at)` when their moment is built; a name with no file is silent until it comes (no made recipe).
- **CAST:** the same for each resident's own sound (the list, part 4: `postman_whistle`, `child_giggle`, `gardener_hmph`, `gardener_snore`, `baker_hum`, `puppy_yap`, `squirrel_chatter`).

### Decisions I made alone (brief 109)
- Music is never packed and is fetched after the start (measured cost of packing: about a fifth of the first visit per song), played as a stream (measured: whole = 1.35 s freeze, 121 MB).
- Any file longer than 8 s streams. Short sounds: WAV recommended over Ogg (measured: an Ogg carries about 4 KB of header; a WAV is squeezed 4x on import).
- The made sounds: all -6 dB; paws -14 more (very quiet, not off); growl and purr -10; birds -12.
- The bed (`air_<place>`) and the paws on new grounds: added so that 81 of the list's sounds play the day the file lands, not only the 66 called today.
- Takes: random, never twice running (as the made variants), not a fixed rotation.
- Music: 2.5 s crossfade, 3 s fade in, 2 s between songs, -14 dB; one song carries on across places that share it.
- The test files are made in code and encoded by Blender's ffmpeg in scratch, never committed.

### Step 1: how the phone build plays sound files (PROVEN in headless Chrome, 5 Dec 02:45, Chrome started with the phone's rule `--autoplay-policy=user-gesture-required`; Web Audio watched from inside the page)
- **Playback kind:** Godot 4.7.2's web default is **Sample** (`audio/general/default_playback_type.web` = 1): when a sound first plays, the engine decodes the WHOLE sound itself (in WebAssembly) and hands the browser a float buffer; the browser plays it with a Web Audio buffer source. The browser's own decoder is never used (0 `decodeAudioData` calls), so **Ogg plays on an iPhone too**: the engine decodes it, not Safari.
- **Formats:** a WAV, an Ogg Vorbis and an MP3 dropped into the project all imported, loaded (1 to 8 ms) and played after the first touch (level at the speaker 0.0005 to 0.037 RMS, short blips). A broken file (text named `.ogg`) does not import; loading it returns nothing with an engine error line, no crash.
- **Size in the download (the pck):** Ogg and MP3 are packed as they are (5,114-byte Ogg -> 5,296; 2.88 MB MP3 -> 2.88 MB). A WAV is squeezed about 4x on import (7,982 -> 2,007 bytes, QOA). gzip does not shrink Ogg or MP3.
- **A three-minute song (stereo, 44.1 kHz) the default way (Sample): the first play() froze the game 1,347 ms (worst frame 1,431 ms) and the browser held 121 MB of buffers (JS heap 16 -> 135 MB).** Not usable on a phone.
- **The same song as a STREAM (`playback_type = STREAM` on its player): play() 0.2 ms, no new browser buffer, worst frame 98 ms (this box's normal), plays (level 0.16).** The engine decodes it a slice at a time as it plays. In this no-threads build that mixing runs on the game's main thread: a very long frame could stutter the music; short sound effects (Samples) are not affected.
- **What a song costs the first visit:** a three-minute song at 128 kbps is 2.9 MB (the test MP3 is 2,881,871 bytes; Ogg at about 112 kbps about 2.5 MB). The first visit today is about 14 MB over the wire, so **each song in the pck adds about a fifth**. Decision: **music is NOT packed: it sits beside the page in `music/` and is fetched only after the game has started, when its place first wants it** (see step 3).
- **Rules that follow:** a sound effect file is a Sample (decoded once, small); anything longer than 8 seconds (an air loop, music) plays as a Stream. Sound effects: mono, 22 or 44.1 kHz, Ogg or WAV, under 3 s; a 30-second stereo loop as a Sample would be 10 MB of buffer and a 0.2 s stall.
- Not proven here: a real phone. The owner's phone is a Pixel (Chrome), which this run imitates; an iPhone's Safari is not tested.

## 4 Dec: the made sounds (brief 75)

### RESUME of 4 Dec (kept for the record)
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
