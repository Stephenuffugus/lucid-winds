#!/usr/bin/env bash
# The dog lane's quick look, no browser: dump the posed body of shapes from headless
# Godot (game/test/dog_dump.tscn, poses from test/dogpose.json or $POSES) and draw
# them with tools/dog-look.py. Usage: tools/dog-look.sh OUT.png "pose:view[:label]" ...
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SAT="$(dirname "$HERE")"
SCR="${BISCUIT_SCRATCH:-/tmp/biscuit-scratch}"
GODOT="${GODOT:-/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64}"
PROJ="$SCR/proj"; mkdir -p "$PROJ" "$SCR/look"
rsync -a --delete --exclude '.godot/' "$SAT/game/" "$PROJ/"
POSES="${POSES:-$SAT/test/dogpose.json}"
timeout 120 "$GODOT" --headless --path "$PROJ" res://test/dog_dump.tscn -- --poses="$POSES" --out="$SCR/look/dump.json" 2>&1 | grep -E 'DUMPED|ERROR|error' | head -20
OUT="$1"; shift
python3 "$HERE/dog-look.py" "$SCR/look/dump.json" "$OUT" "$@"
