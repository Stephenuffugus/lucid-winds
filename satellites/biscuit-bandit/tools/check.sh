#!/usr/bin/env bash
# Fast check with no browser: copy the project to scratch, import, run a scene
# headless for N frames at a fixed 60 fps, and print every script error.
# Usage: tools/check.sh [frames=240] [scene=res://main.tscn] [extra godot args...]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SAT="$(dirname "$HERE")"
SCR="${BB_SCRATCH:-${BISCUIT_SCRATCH:-/tmp/biscuit-scratch}}"
GODOT="${GODOT:-/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64}"
[ -x "$GODOT" ] || "$HERE/get-godot.sh"
FR="${1:-240}"; SCENE="${2:-res://main.tscn}"; shift $(( $# > 2 ? 2 : $# )) || true
PROJ="$SCR/proj"
mkdir -p "$PROJ"
rsync -a --delete --exclude '.godot/' "$SAT/game/" "$PROJ/"
"$GODOT" --headless --path "$PROJ" --import >"$SCR/check-import.log" 2>&1 || true
grep -E 'ERROR|SCRIPT ERROR|Parse Error|Failed' "$SCR/check-import.log" | head -30 || true
timeout 120 "$GODOT" --headless --path "$PROJ" --fixed-fps 60 --quit-after "$FR" "$SCENE" "$@" 2>&1 | grep -vE '^\s*$|Godot Engine v' | head -60
