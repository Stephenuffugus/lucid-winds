#!/usr/bin/env bash
# The SOUND lane's test build with TEST FILES in place (made in code by
# test/sound-test-files.mjs + test/sound-encode.py; never committed, never the game's).
# Copies game/ to scratch, drops the test files into sound/files/ and sound/music/,
# imports, exports to $OUT/web, and puts the long song beside the page in web/music/
# (the "fetch after the game has started" path).
# Usage: test/sound-files-build.sh <scene res path> [files...]   (env: OUT, TF)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; SAT="$(dirname "$HERE")"
OUT="${OUT:-/tmp/biscuit-scratch-sound/webf}"; TF="${TF:-/tmp/biscuit-scratch-sound/testfiles}"
case "$OUT" in /tmp/*) ;; *) echo "OUT must be under /tmp" >&2; exit 2;; esac
GODOT="${GODOT:-/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64}"
SCENE="$1"; shift
PROJ="$OUT/proj"; WEB="$OUT/web"; mkdir -p "$PROJ" "$WEB"
rsync -a --delete --exclude '.godot/' "$SAT/game/" "$PROJ/"
sed -i "s|^run/main_scene=.*|run/main_scene=\"$SCENE\"|" "$PROJ/project.godot"
mkdir -p "$PROJ/sound/files" "$PROJ/sound/music"
for f in "$@"; do
  case "$f" in song*|music:*) cp "$TF/${f#music:}" "$PROJ/sound/music/";; *) cp "$TF/$f" "$PROJ/sound/files/";; esac
done
"$GODOT" --headless --path "$PROJ" --import >"$OUT/import.log" 2>&1 || { tail -30 "$OUT/import.log"; exit 1; }
rm -f "$WEB"/index.*
"$GODOT" --headless --path "$PROJ" --export-release "Web" "$WEB/index.html" >"$OUT/export.log" 2>&1 || { tail -30 "$OUT/export.log"; exit 1; }
grep -E 'SCRIPT ERROR|Parse Error' "$OUT/import.log" "$OUT/export.log" | head || true
python3 -I - "$WEB/index.html" <<'PY'
import sys
p = sys.argv[1]; s = open(p, encoding="utf-8").read()
open(p, "w", encoding="utf-8").write(s.replace("@GAME_TITLE@", "sound files test").replace("@VERSION@", "t").replace("@IN_DEV@", "true"))
PY
mkdir -p "$WEB/music"; for f in "$TF"/song_*.ogg "$TF"/song_*.mp3; do [ -f "$f" ] && cp "$f" "$WEB/music/"; done
echo "pck $(stat -c %s "$WEB/index.pck") bytes"
ls -la "$PROJ/.godot/imported/" | grep -E 'paw_|bark_|song_|broken' | awk '{print $5, $9}'
