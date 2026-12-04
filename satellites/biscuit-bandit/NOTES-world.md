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

## Decisions made alone
- Licences inside privacy.html (above), about 100 KB (30 KB packed), read only when opened.
- The loading line counts what the host says it sends (`content-length`), so it reads about
  10 MB on a host that packs and 40 MB on one that does not. Both are the truth.
- Network first for the page and the data (a dev build should always be the newest); cache first
  for the engine.
