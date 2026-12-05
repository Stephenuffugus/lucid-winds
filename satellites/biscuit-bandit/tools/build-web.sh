#!/usr/bin/env bash
# Export the Godot project to the web, into /tmp/biscuit-scratch/web/ (never committed).
# Steps: copy game/ to a scratch project, import headless, export headless with the
# no-threads web template, fill the page from game/scripts/game_info.gd, add the
# fleet's shell files, print every file's size and the engine files' hashes.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SAT="$(dirname "$HERE")"
SCR="${BB_SCRATCH:-${BISCUIT_SCRATCH:-/tmp/biscuit-scratch}}"
case "$SCR" in /tmp/*) ;; *) echo "build-web: scratch must be under /tmp" >&2; exit 2;; esac
GODOT="${GODOT:-/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64}"
[ -x "$GODOT" ] || "$HERE/get-godot.sh"
PROJ="$SCR/proj"
OUT="$SCR/web"
mkdir -p "$PROJ" "$OUT"

# 1. Scratch copy of the project (keeps the import cache .godot/ there, not in git).
rsync -a --delete --exclude '.godot/' "$SAT/game/" "$PROJ/"
# A side lane builds its own start scene into its own scratch copy (the repo's main scene is never changed).
if [ -n "${BB_SCENE:-}" ]; then sed -i "s|^run/main_scene=.*|run/main_scene=\"$BB_SCENE\"|" "$PROJ/project.godot"; fi

# 2. Import, then export. --headless: no display, no GPU.
t0=$(date +%s.%N)
"$GODOT" --headless --path "$PROJ" --import >"$SCR/import.log" 2>&1 || { cat "$SCR/import.log"; exit 1; }
t1=$(date +%s.%N)
rm -f "$OUT"/index.*
"$GODOT" --headless --path "$PROJ" --export-release "Web" "$OUT/index.html" >"$SCR/export.log" 2>&1 || { cat "$SCR/export.log"; exit 1; }
t2=$(date +%s.%N)
grep -E 'ERROR|SCRIPT ERROR|WARNING' "$SCR/import.log" "$SCR/export.log" | grep -v 'PoolAllocator' | head -20 || true
[ -f "$OUT/index.pck" ] || { echo "build-web: export made no index.pck"; cat "$SCR/export.log"; exit 1; }

# 3. Fill the page from the one place that holds title and version.
INFO="$SAT/game/scripts/game_info.gd"
TITLE=$(sed -n 's/^const GAME_TITLE := "\(.*\)"$/\1/p' "$INFO")
VERSION=$(sed -n 's/^const VERSION := "\(.*\)"$/\1/p' "$INFO")
INDEV=$(sed -n 's/^const IN_DEVELOPMENT := \(true\|false\)$/\1/p' "$INFO")
[ -n "$TITLE" ] && [ -n "$VERSION" ] && [ -n "$INDEV" ] || { echo "build-web: could not read game_info.gd"; exit 1; }
python3 -I - "$OUT/index.html" "$TITLE" "$VERSION" "$INDEV" <<'PY'
import sys
p, title, ver, indev = sys.argv[1:5]
s = open(p, encoding="utf-8").read()
s = s.replace("@GAME_TITLE@", title).replace("@VERSION@", ver).replace("@IN_DEV@", indev)
open(p, "w", encoding="utf-8").write(s)
PY
for f in privacy.html manifest.webmanifest icon.svg; do
  sed -e "s/@GAME_TITLE@/$TITLE/g" -e "s/@VERSION@/$VERSION/g" "$SAT/web/$f" > "$OUT/$f"
done

rm -rf "$OUT/music"   # (SOUND lane) the music folder is laid again at the end, after the sizes

# 4. Sizes and hashes. The engine files (index.js, index.wasm, the two audio
#    worklets) must not change between builds; only index.pck and index.html do.
{
  echo "build $(date -u +%FT%TZ)  import $(awk -v a="$t0" -v b="$t1" 'BEGIN{printf "%.1f", b-a}') s  export $(awk -v a="$t1" -v b="$t2" 'BEGIN{printf "%.1f", b-a}') s"
  for f in "$OUT"/*; do
    n=$(basename "$f"); b=$(stat -c %s "$f"); gz=$(gzip -9 -c "$f" | wc -c)
    printf '%-34s %10s bytes  gzip %9s  %s\n' "$n" "$b" "$gz" "$(sha256sum "$f" | cut -c1-16)"
  done
} | tee "$SCR/SIZES.txt"

# 5. (SOUND lane, 5 Dec) The music: game/sound/music/ is never packed (its .gdignore); its songs go
#    beside the page as music/, fetched by the game only after it has started (NOTES-sound.md).
if find "$SAT/game/sound/music" -maxdepth 1 -type f \( -name '*.ogg' -o -name '*.mp3' -o -name '*.wav' \) 2>/dev/null | grep -q .; then
  mkdir -p "$OUT/music"
  find "$SAT/game/sound/music" -maxdepth 1 -type f \( -name '*.ogg' -o -name '*.mp3' -o -name '*.wav' \) -exec cp {} "$OUT/music/" \;
  echo "music: $(ls "$OUT/music" | wc -l) files, $(du -sb "$OUT/music" | cut -f1) bytes, beside the page (not in the pck)" | tee -a "$SCR/SIZES.txt"
fi
