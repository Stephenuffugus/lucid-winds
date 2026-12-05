#!/usr/bin/env bash
# The CAST lane's quick look, no browser: dump posed figures from headless Godot
# (game/cast/test/cast_dump.tscn, poses from $POSES) and draw them with
# test/cast-look.py. Usage: POSES=x.json test/cast-look.sh OUT.png "pose:view[:label]" ...
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SAT="$(dirname "$HERE")"
SCR="${BB_SCRATCH:-/tmp/biscuit-scratch-cast}"
GODOT="${GODOT:-/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64}"
PROJ="$SCR/rules"; mkdir -p "$PROJ" "$SCR/look"
rsync -a --delete --exclude '.godot/' "$SAT/game/" "$PROJ/"
"$GODOT" --headless --path "$PROJ" --import >/dev/null 2>&1 || true
timeout 120 "$GODOT" --headless --path "$PROJ" res://cast/test/cast_dump.tscn -- --poses="$POSES" --out="$SCR/look/dump.json" 2>&1 | grep -E 'DUMPED|ERROR|error|Error' | head -20
OUT="$1"; shift
python3 "$HERE/cast-look.py" "$SCR/look/dump.json" "$OUT" "$@"
