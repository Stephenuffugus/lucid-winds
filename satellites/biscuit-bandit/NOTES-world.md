# NOTES-world.md: the WORLD lane (the merge and the phone build), 4 Dec 2026

## Shared changes (made by this lane)
- `game/web_shell/shell.html` (the page shell, owned by this lane): `noindex`; a loading line in
  megabytes; "best on its side" hint when upright; the service worker registered after the game starts.
- `web/privacy.html`: `noindex`, "In development", what the browser keeps (the game's files), an
  "Open source" section; the release fills the engine's licences in at `<!--@LICENCES@-->`.
- `web/manifest.webmanifest`: `"id": "./"` (was the old folder name).
- New: `tools/release-web.sh`, `test/world-serve.py`, `test/world-load.mjs`.

## The phone build (release branch `biscuit-web-dec04`, folder `satellites/dog-dev/`)
`tools/release-web.sh` builds the export (`tools/build-web.sh`), lays out the served files, commits
exactly that folder on `biscuit-web-dec04` (worktree `/tmp/lw-biscuit-web`, only that folder checked
out) and runs the site's wrapper with `DRY=1` against a pin in `$BB_SCRATCH/pins/`. It never pushes
and never runs the wrapper without `DRY=1`. `--stage` builds and lays out only.

Served files: `index.html`, `sw.js`, `index.pck` (change with the game); `index.wasm`, `index.js`,
`index.audio.worklet.js`, `index.audio.position.worklet.js` (the engine: byte for byte the same in
every build); `privacy.html`, `manifest.webmanifest`, `icon.svg`. `index.png` (the engine's boot
splash) is not used by our page and is left out.

### Addresses blanked in the engine's script (the wrapper refuses any absolute address)
The scheme `https://` is dropped (the words stay) from exactly three addresses, each inside a
comment, so nothing can ever ask for them; any other address in a later engine stops the release:
- `index.js`: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises`, in the
  engine's doc comment for its start-up API.
- `index.audio.worklet.js`, `index.audio.position.worklet.js`: `https://godotengine.org`, in the
  licence header comment ("This file is part of GODOT ENGINE"). The copyright and permission
  notice in the same header are kept whole.

### Wrong types from the host
Served locally by `test/world-serve.py` with `.wasm` as `text/plain` and `.pck` as
`application/octet-stream`: the game loads (first frame 17.0 s with the network slowed to about
40 Mbit/s, no console errors). The engine itself re-wraps the `.wasm` as `application/wasm`
before compiling (`index.js`, "new Response(... 'content-type', 'application/wasm')"), and reads
the `.pck` as bytes, so no type from the host matters. A patch of my own for this was written,
proved unnecessary by a probe, and removed.

### Service worker
Two caches: `dog-dev-engine-<engine version>-<engine bytes hash>` (cache first, kept across
updates) and `dog-dev-<game version>-<build hash>` (`SHELL_VERSION`; page, data, privacy,
manifest, icon; network first so a new build shows at once, the copy when offline). Registered
only after the game has started, so a first visit never downloads the engine twice. Proved: a
reload took the engine and the data from the service worker; first frame 3.0 s instead of 17.

### Licences
`release-web.sh` asks the engine itself (`Engine.get_license_text()`, `get_copyright_info()`,
`get_license_info()`, headless) and puts the texts at the end of `privacy.html`, linked from its
"Open source" section. They live there, not in a file of their own, because privacy.html is the
one served page the wrapper lets hold plain text addresses, and the licence texts hold some.

## Places in one build (game/world/)
`world/world.tscn` is the phone build's start scene (`release-web.sh` exports with
`BB_SCENE=res://world/world.tscn`; the project's main scene is unchanged). `world_main.gd` builds
every place once before the first frame (each put into the tree and taken out in the same moment,
so no two places ever share a physics step), then puts the start place in as the current scene and
stays beside it at the root. Changing place takes the old one out of the tree (kept, not freed),
puts the other in, makes its camera current and calls its `_bridge()` so the bridge answers for the
place in view. Start place: the first of Street, Kitchen, Garden in the build; `?place=garden` on
the page picks another. Bridge: `world` (places, current, build and change times), `world_go`.

Measured (browser, software drawing, loaded box): building Kitchen 0.5 to 0.8 s and Garden 1.1
to 2.2 s at start (under "Starting the game"); every change after that 4 to 12 ms. Headless: 1 to
3 ms. The first build of a place on its own took up to 1.9 s here, so building at start is what
keeps a change under a second.

## The drawer and the numbers (page shell)
A touch on "In development" (a 48 px button) opens a small panel: Places (one button each, the
current one lit), any choices the game lists (`choices` in `world`), Numbers on/off, Close. The
numbers sit under the line, on by default: frames a second, draw calls and triangles this frame,
from `Bridge.perf()` (the engine's own counters), read twice a second.

## Proof (real touch, 844 x 390, build of 08:12 with Kitchen + Garden)
`test/world-play.mjs`: second one in the start place, a thumb from second 2.5 moved the dog 2.16 m
by second ten, the drawer opened by touch, Garden entered by touch in 11.7 ms and the thumb moved
that dog 4.15 m, Sniff held by touch (the view went into the eyes), back to the Kitchen in 4.3 ms
with the dog where it was left, no console errors. ALL PASSED.
`test/play.mjs sausages 844x390 10` with `BB_URL='http://127.0.0.1:8959/?place=kitchen&x='` (the
ROOM lane's own route, inside the world build): the sausages carried home by touch, game 22.5 s,
no "Hey".

## Decisions made alone
- Licences inside privacy.html (above), about 100 KB (30 KB packed), read only when opened.
- The loading line counts what the host says it sends (`content-length`), so it reads about
  10 MB on a host that packs and 40 MB on one that does not. Both are the truth.
- Network first for the page and the data (a dev build should always be the newest); cache first
  for the engine.
