#!/usr/bin/env bash
# The KINDS lane's web build: tools/build-web.sh's steps, plus the HERO lane's painted dog copied into
# the SCRATCH project only (as tools/release-web.sh does for a release; never into the repo tree), so
# the "painted" kind is the real painted ginger in my pictures. Start scene res://kinds/boot.tscn.
# Usage: BB_SCRATCH=/tmp/biscuit-scratch-kinds test/kinds-build.sh
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SAT="$(dirname "$HERE")"
SCR="${BB_SCRATCH:-/tmp/biscuit-scratch-kinds}"
case "$SCR" in /tmp/*) ;; *) echo "kinds-build: scratch must be under /tmp" >&2; exit 2;; esac
GODOT="${GODOT:-/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64}"
PROJ="$SCR/proj"; OUT="$SCR/web"
mkdir -p "$PROJ" "$OUT"
rsync -a --delete --exclude '.godot/' "$SAT/game/" "$PROJ/"
sed -i "s|^run/main_scene=.*|run/main_scene=\"res://kinds/boot.tscn\"|" "$PROJ/project.godot"
HW=/tmp/biscuit-scratch-hero/work
if [ -f "$HW/dog_rigged.glb" ]; then
  HA="$PROJ/hero/assets"; mkdir -p "$HA"
  TEX="$HW/dog_albedo_padded.png"; [ -f "$TEX" ] || TEX="$HW/dog_clean_albedo.png"
  cp "$HW/dog_rigged.glb" "$HA/dog_rigged.glb"; cp "$TEX" "$HA/dog_albedo.png"
  [ -f "$HW/dog_rigged_shadow.glb" ] && cp "$HW/dog_rigged_shadow.glb" "$HA/dog_shadow.glb"
  # the release's own import settings for the texture (lossy WebP 0.85)
  sed -n '/^  cat > "\$HA\/dog_albedo.png.import" <<'"'"'IMP'"'"'$/,/^IMP$/p' "$SAT/tools/release-web.sh" | sed '1d;$d' > "$HA/dog_albedo.png.import"
  echo "kinds-build: painted dog files in the scratch project"
fi
"$GODOT" --headless --path "$PROJ" --import >"$SCR/import.log" 2>&1 || { tail -20 "$SCR/import.log"; exit 1; }
rm -f "$OUT"/index.*
"$GODOT" --headless --path "$PROJ" --export-release "Web" "$OUT/index.html" >"$SCR/export.log" 2>&1 || { tail -20 "$SCR/export.log"; exit 1; }
grep -E 'SCRIPT ERROR|Parse Error' "$SCR/import.log" "$SCR/export.log" | head -10 || true
INFO="$SAT/game/scripts/game_info.gd"
TITLE=$(sed -n 's/^const GAME_TITLE := "\(.*\)"$/\1/p' "$INFO")
VERSION=$(sed -n 's/^const VERSION := "\(.*\)"$/\1/p' "$INFO")
INDEV=$(sed -n 's/^const IN_DEVELOPMENT := \(true\|false\)$/\1/p' "$INFO")
python3 -I - "$OUT/index.html" "$TITLE" "$VERSION" "$INDEV" <<'PY'
import sys
p, title, ver, indev = sys.argv[1:5]
s = open(p, encoding="utf-8").read()
s = s.replace("@GAME_TITLE@", title).replace("@VERSION@", ver).replace("@IN_DEV@", indev)
open(p, "w", encoding="utf-8").write(s)
PY
for f in privacy.html manifest.webmanifest icon.svg; do sed -e "s/@GAME_TITLE@/$TITLE/g" -e "s/@VERSION@/$VERSION/g" "$SAT/web/$f" > "$OUT/$f"; done
ls -la "$OUT/index.pck" | awk '{print "kinds-build: index.pck", $5, "bytes"}'
sha1sum "$OUT/index.pck" | cut -c1-12
