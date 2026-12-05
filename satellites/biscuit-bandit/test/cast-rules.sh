#!/usr/bin/env bash
# Copy the project to the CAST scratch, import it, run the cast rule tests.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SAT="$(dirname "$HERE")"
SCR="${BB_SCRATCH:-/tmp/biscuit-scratch-cast}"
GODOT="${GODOT:-/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64}"
mkdir -p "$SCR/rules"
rsync -a --delete --exclude '.godot/' "$SAT/game/" "$SCR/rules/"
"$GODOT" --headless --path "$SCR/rules" --import >"$SCR/import.log" 2>&1 || true
grep -E 'SCRIPT ERROR|Parse Error' "$SCR/import.log" | head -20 || true
BB_SCRATCH="$SCR" node "$HERE/cast-rules.mjs" "$@"
