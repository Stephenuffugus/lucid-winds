# ENGINE.md

**Godot 4.7.2-stable** (`4.7.2.stable.official.ed1daf0bf`), released 18 August 2026, the newest
stable release on the official release list (github.com/godotengine/godot/releases, checked
4 December 2026; the 3.6.3 release of 22 August is the old 3.x line). GDScript, the
**Compatibility** renderer (OpenGL ES 3 / WebGL 2).

## What is fetched, and the checksums

`tools/get-godot.sh` fetches into `/tmp/godot/` only (scratch, wiped at restart):

| File | Size | Checksum | Source of the checksum |
|---|---|---|---|
| `Godot_v4.7.2-stable_linux.x86_64.zip` (the editor; runs headless) | 77,860,424 | SHA-512 `9aa00f7a605200940bce3027a567b782f49bd8e940dd06ae9e987bd65aee1b1467edd56ed84fcdcbdd44354bf613bdbb4e5d2913e925850368e150c59ed54c65` | official `SHA512-SUMS.txt` |
| `Godot_v4.7.2-stable_export_templates.tpz` (all platforms; NOT downloaded normally) | 1,281,349,702 | SHA-512 `ca4d71c4d7b81dfc15d1a98baa07534aa95b03fdda78a0075b06672e1648d2e5f40980c9adc28d23e1b92e732ee7bf3461997aa804af74ec2fcd7a93ccb84079` | official `SHA512-SUMS.txt` |
| `templates/web_nothreads_release.zip` (the ONLY template fetched) | 10,245,903 | SHA-256 `d3ee2f08cef0cf3cf6678a6355a92a8db48ccdd35cbd2e8bfd5f0e8a0b4032a0` | ours: taken out of the `.tpz` above after it passed the official SHA-512, 4 Dec 2026 |

The official list has no checksum for one template on its own, so the template pin is ours,
derived from the officially checked archive. `FULL=1 tools/get-godot.sh` repeats that
derivation (downloads the whole 1.28 GB archive once, checks it, prints the member's hash).

**How only the web template is fetched.** There is no separate web template download; the
official `.tpz` is one zip holding every platform. `tools/zip-range-get.py` (Python standard
library only) reads the zip's directory with HTTP Range requests and pulls the one 10 MB member
in five requests. Python's `zipfile` checks the member's CRC, then the script checks the pinned
SHA-256. GitHub's release download honours Range (HTTP 206).

**Where the engine keeps its things.** A file named `_sc_` next to the editor binary turns on
Godot's self-contained mode: settings, cache and export templates live in
`/tmp/godot/bin/editor_data/`, not in `~/.local/share/godot`. Checked after the first runs: no
file under the home folder was touched.

## Updating the engine later

Change `VER`, `VER_DIR`, the two official SHA-512 values (from the new `SHA512-SUMS.txt`), and
`MEMBER_SHA256` (from `FULL=1 tools/get-godot.sh`, which prints it) in `tools/get-godot.sh`,
then the version in this file and in `config/features` of `game/project.godot`. An engine
update changes `index.js` and `index.wasm` (40 MB): every player downloads the engine again.
