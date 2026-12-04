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

## What a builder cannot do here, and the nearest thing that works
(see the end of this file; filled in as each was tried)
