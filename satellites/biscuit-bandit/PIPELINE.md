# PIPELINE.md: how a builder works on this game on this box

The studio's first game on a real engine. Every link below was run on the box (2 cores, 8 GB,
no display, no graphics card) on 4 December 2026. Engine and checksums: `ENGINE.md`.

## The links

| # | Link | Result |
|---|---|---|
| 1 | Fetch the engine, import and export from the command line, no display, no GPU | **Works.** `tools/get-godot.sh` (2 s, safe to run twice), `tools/build-web.sh` (import 15 s cold, export 4 s) |
| 2 | Serve the export, load it in headless Chrome, a picture of the room | **Works.** Chrome draws WebGL 2 in software (SwiftShader). Picture opened: lit room, shadowed box |
| 3 | A test drives the game and reads it back | **Works.** `test/proof.mjs`: a real Space key press reverses the box; the test reads the box's angle through the JavaScript bridge |
| 4 | Numbers | Below |
| 5 | What a builder cannot do here | Below |

## How the pieces fit

- **Sources only in git.** `game/` is the Godot project, all text: `project.godot`,
  `export_presets.cfg`, `*.tscn`, `*.gd`, plus the `*.gd.uid` files Godot 4.4+ writes beside
  each script (commit them: they keep resource ids stable). No binary asset: every shape is
  built in code.
- **The build runs in scratch.** `build-web.sh` copies `game/` to `/tmp/biscuit-scratch/proj/`
  (rsync), imports there (Godot's `.godot/` cache stays in scratch), exports to
  `/tmp/biscuit-scratch/web/`, fills the page from `game/scripts/game_info.gd`, copies
  `web/privacy.html`, `web/manifest.webmanifest`, `web/icon.svg`, and writes
  `/tmp/biscuit-scratch/SIZES.txt`.
- **The export that needs no special server headers** is called **"no threads"** in Godot 4.7
  (export option `variant/thread_support=false`, template `web_nothreads_release.zip`). It needs
  no `Cross-Origin-Opener-Policy` / `Cross-Origin-Embedder-Policy` headers and no
  SharedArrayBuffer: a plain static host serves it. The cost: audio mixes on the main thread,
  so a long frame can crackle the sound.
- **The page** is our own shell, `game/web_shell/shell.html` (Godot's "custom HTML shell"
  option; the folder has a `.gdignore` so Godot never imports it). It shows the title and a
  progress bar while the 40 MB engine loads, the line "In development" with the version, and a
  Privacy link. Nothing on it asks any other host for anything.
- **The test bridge** (`game/scripts/bridge.gd`, an autoload): on the web it sets
  `window.bbCall(cmd, arg)`; the answer is written as JSON to `window.bbOut`. The shell wraps
  it as `window.bbQuery(cmd, arg)`. Scenes add commands with `Bridge.handle("name", fn)`. It
  costs nothing per frame. When the first frame has been drawn, the game sets
  `window.bbFirstFrame` (milliseconds since navigation).
- **Tests** are node scripts with puppeteer (`test/harness.mjs`): real key presses and real
  touches through Chrome's input system, so Godot sees them exactly as a player's. Waits are
  counted in game frames, never in wall time.
- **Chrome flags that make WebGL 2 work here:** `--use-angle=swiftshader
  --enable-unsafe-swiftshader --ignore-gpu-blocklist` (and NOT `--disable-gpu`).

## Numbers (Part 1 scene: room, one box, one shadowed sun, one lamp)

Files, as exported (`SIZES.txt`):

| File | Bytes | gzip -9 | Changes between builds? |
|---|---|---|---|
| index.wasm (the engine) | 39,514,754 | 10,084,297 | no |
| index.js (engine loader) | 279,815 | 68,400 | no |
| index.audio.worklet.js | 7,298 | 2,217 | no |
| index.audio.position.worklet.js | 2,973 | 1,193 | no |
| index.pck (the game's data) | 7,604 | 6,142 | yes |
| index.html (our page) | 3,721 | 1,834 | yes (holds the pck size) |
| index.png (Godot's boot splash, unused by our page) | 21,443 | 19,270 | no |
| privacy.html, manifest.webmanifest, icon.svg | 2,663 / 579 / 446 | | only when edited |

- **A player downloads about 10.2 MB** if the host gzips `.wasm` (40 MB if it does not). Ask
  the host. The engine is the same 40 MB whatever the game holds; a smaller engine needs a
  custom engine build with unused modules turned off (needs SCons and Emscripten: not on this
  box, see link 5).
- **Load to first frame: 8.8 s** in headless Chrome on this box (navigation to the first drawn
  frame, server on the same machine, so no network time). Most of it is compiling 40 MB of
  WebAssembly on a slow shared core.
- **Frame time, software drawing, 844 x 390:** 1x CPU: mean 218 ms, median 217, p95 250.
  4x throttle: mean 323, median 283, p95 600. Draw calls 15, triangles 180, objects 15.
- **What the frame number tells us:** nothing about a phone. SwiftShader draws every pixel on
  the box's CPU, so the number is almost all fill cost in software and scales with the canvas
  size and with shadows. It does tell us the game runs, that frame-counted tests work at
  4 to 5 frames a second, and it can show a change that makes a frame MUCH more expensive. The
  draw call and triangle counts are real and carry over to a phone: they are the numbers to
  watch. A real frame time needs the owner's phone (or any machine with a GPU).

## Numbers for Part 2 (the dog in a room), 4 Dec 2026

Measured by `test/measure.mjs` at 844 x 390 (a phone on its side), headless Chrome, SwiftShader,
the box shared with three other builders.

| | Part 1 (box) | Part 2 (dog in a room) |
|---|---|---|
| index.pck (the game's data) | 7,604 B | 109,788 B (gzip 105,047) |
| index.wasm, index.js, both worklets | unchanged, byte for byte, across every build of the day (sha256 `fc74679e...`, `33c94cb3...`, `5b476a9c...`, `be33985b...`) | same |
| Load to first frame | 8.8 s | 9.6 s (9.0 to 16.3 s across runs, depending on the box's load) |
| Draw calls / triangles / objects | 15 / 180 / 15 | 249 / 51,886 / 271 (shadow pass included); 179 / 44,630 / 201 with the skinned dog (09:10) |
| Frame time 1x (mean, median, p95) | 218, 217, 250 ms | 403, 383, 517 ms |
| Frame time 4x CPU throttle | 323, 283, 600 ms | 532, 517, 667 ms |
| Script time per physics step (headless, native) | | `full_round` runs 54 game seconds in about 3 s of wall time |

**What the frame numbers tell and do not tell.** Chrome's CPU throttle slows the page's main
thread (the game's WebAssembly), not the GPU process where SwiftShader draws. So 1x to 4x
adding about 130 ms means the game's own main-thread work is roughly 40 ms a frame on this
loaded box at 1x, and the remaining ~360 ms is software drawing. A phone's GPU draws this scene
in a few milliseconds; its CPU is slower than this box's. The draw-call count (249) is the
number to watch for a phone: it should stay under ~300 for cheap Android phones in WebGL 2.
The camera, the dog and the watcher are most of it; the room is 28 merged meshes.

## What a builder cannot do here, and the nearest thing that works

| Cannot | Why (what was tried) | Nearest thing that works |
|---|---|---|
| Open the Godot editor | No display server: `--editor` stops with "X11 Display is not available" then "XDG_RUNTIME_DIR is not set" (Wayland). No Xvfb, and nothing may be installed | Everything is text. `tools/check.sh` imports and runs a scene headless and prints every script error; `godot --headless --check-only --script res://x.gd` checks one file |
| See a frame drawn by Godot itself | The headless build has no renderer; Movie Maker (`--write-movie`) with `--headless` crashed (core dump), tried | The web export in headless Chrome, drawn in software (SwiftShader). Every picture in this project is taken that way |
| Bake lighting (LightmapGI) | Baking runs in the editor and needs a GPU rendering device (Vulkan); no editor, no GPU, no Vulkan driver here. Not attempted beyond that | Real-time light only: one sun with one shadow pass plus ambient. Bake later on a machine with a GPU if it is ever needed |
| Hear the sound | No audio device | Headless Godot still mixes sound (its Dummy driver): an `AudioEffectRecord` on the master bus records the real mix to a WAV. Tried: a 440 Hz tone came back at peak 0.50 exactly. The `sound` rule test records bark, muffled bark, drop and the win chime and checks the peak stays under 0.99; the WAV is left in `/tmp/biscuit-scratch/rules-sound.wav` for a person with ears |
| Know the real frame time on a phone | SwiftShader draws on the box's two shared CPU cores | Draw calls, triangles and objects are real numbers and carry over. Frame time here only shows big changes. The owner's phone is the real test |
| Make the 40 MB engine smaller | Needs a custom engine build (SCons + Emscripten); neither is on the box and nothing may be installed. Not attempted | Ask the host to gzip `.wasm` (10.1 MB on the wire). A custom build with unused modules off is a later job on another machine |
| Test a gamepad | No device | The actions are mapped (left stick, A grab, B jump, X bark, Y sit, RT run, shoulders turn, right stick camera); untested |

## Tests: what runs where

| Test | Runs in | Time | What it proves |
|---|---|---|---|
| `node test/rules.mjs` | Godot headless, `--fixed-fps 60`, the REAL game scene, input through Godot's input actions | about 10 to 20 s, no browser | carry rules, the gap, snags, platter, the watcher, cover, bark, camera under the table, sound peak, a full round of all three foods (`full_round`) |
| `test/play.mjs loaf|sausages|platter` | the web export in headless Chrome, REAL touches through Chrome's input (two fingers: stick and buttons) | 1 to 4 min each | the same round by thumb: one food per run (see below) |
| `test/shots.mjs land|upright` | web export | 2 to 3 min | the pictures |
| `test/measure.mjs` | web export | 1 min | first frame, frame time 1x and 4x, draw calls |
| `test/proof.mjs` | web export | Part 1 only (the turning box scene is gone; kept as history) | |

**What the browser touch runs proved (4 Dec, the last runs):** the sausages run passed whole
(grab, drag home with a link on the floor and a 0.7 m swing, delivered, no "Hey", 23.6 game s).
The loaf run, by touch: the hop onto the stool, the grab beside the cook, the catch at the door
gap with the Turn button shown, all pass; then the cook catches the dog, because steering
at 2 to 4 looks a second takes longer than the cook's 6 s at the sink. The platter run: grab
passes; with fine steering kept on through the gap it got through unseen into the living room
(game 27 s) and then ran out of the four-minute lock before reaching the bed. The same route with a thumb that looks every
frame (headless `full_round`) delivers all three unseen. So: every input works by touch in the
browser; a whole stealthy round by touch needs a faster test browser (a GPU box). The play script now
hides under the table with the loaf and waits for the next window; its one run timed out
still waiting on the stool (untested past that point).

**Why the browser round is three runs.** The software-drawn browser runs this scene at 2 to 4
frames a second. A thumb that looks only a few times a second overshoots tight spots, so the
play script steers slowly and, for fine moves, asks the game (test pages only, `?test=1`) to
take fewer physics steps per drawn frame. One run carries one food in under four minutes of
browser lock; a later run starts with the earlier foods already on the bed (said in its log).
The headless `full_round` case carries all three in one go, 54 game seconds.

## Hard-won lessons (read before writing code here)

1. **GDScript type inference fails on anything typed `Node3D`/Variant** (`var a := room.gap_mid`):
   give the type (`var a: Vector3 = ...`). A script with a parse error loads as nothing and
   the scene just runs empty: always run `tools/check.sh` and read its output.
2. **GDScript lambdas capture locals by value.** `var n := 0; sig.connect(func(): n += 1)`
   never changes `n`. Use an Array (`var n := [0]`).
3. **JavaScriptBridge:** a JavaScript object passed to a GDScript callback arrives as a
   JavaScriptObject, not a Dictionary. Pass JSON text (the shell's `bbQuery` does).
4. **Chrome's DevTools touch:** `touchEnd` lifts EVERY finger. To lift one finger and keep the
   other, send the remaining fingers as a `touchMove` (`test/harness.mjs` `Touch.up`).
5. **The Compatibility renderer draws every object again for each omni light that reaches it,**
   and a directional light's default shadow mode renders casters in four splits. Use one sun,
   orthogonal shadows, no omni lights, and merge static meshes by material
   (`Mk.merge_meshes`): about 400 draw calls became about 250 (shadow pass included).
6. **Navigation:** a baked navigation mesh is not usable on the first physics frame (query
   before the map's first sync is an error): wait for `map_get_iteration_id(map) > 0`.
7. **Camera-relative controls plus an auto-follow camera spin a held sideways stick into a
   circle.** The camera here only swings in while the dog runs away from the lens.
8. **Godot 4.4+ writes a `.uid` file next to every script.** Commit them; the build copies the
   project to scratch and would otherwise make new ones each time.
9. **`yaw` angles grow without end unless wrapped** (`wrapf(a, -PI, PI)`): a test comparing
   angles failed for a whole round because of it.
10. **A Skeleton3D built in code drew only its rest pose in the web build** (4 Dec, DOG lane):
    bone poses set every frame were right when read back headless, yet every browser picture
    showed the rest pose, with an automatic skin and with an explicit `Skin` alike. Driving the
    skin straight through `RenderingServer.skeleton_create / skeleton_allocate_data /
    skeleton_bone_set_transform` and `instance_attach_skeleton` (pose in the mesh's frame times
    the rest inverse) works: the dog's tail and ears move in the browser. Why the node did not
    is not known. The HERO lane's imported skeleton does pose; it was not compared further.
    `dog_body.gd` keeps `?pivots=1` (one mesh per moving part) as a fallback.
