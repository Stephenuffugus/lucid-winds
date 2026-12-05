#!/usr/bin/env bash
# The KINDS lane: dump posed bodies of kinds (no browser). Usage: test/kinds-dump.sh SPEC.json OUT.json
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SAT="$(dirname "$HERE")"
SCR="${BB_SCRATCH:-/tmp/biscuit-scratch-kinds}"
GODOT="${GODOT:-/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64}"
mkdir -p "$SCR/proj"
rsync -a --delete --exclude '.godot/' "$SAT/game/" "$SCR/proj/"
# a fresh scratch project: import it once (the class names live in its .godot folder)
[ -d "$SCR/proj/.godot" ] || timeout 150 "$GODOT" --headless --path "$SCR/proj" --import >/dev/null 2>&1 || true
timeout 180 "$GODOT" --headless --path "$SCR/proj" res://kinds/test/kinds_dump.tscn -- --spec="$1" --out="$2" 2>&1 | grep -E 'DUMPED|ERROR|rror' | head -20
