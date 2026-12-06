#!/usr/bin/env bash
# Captures the proof sequence with Godot's movie maker (deterministic, 30 fps).
# Usage: tools/capture.sh <godot binary> <out dir> [alive|still] [seconds]
set -euo pipefail
GODOT="$1"; OUT="$2"; MODE="${3:-alive}"; SECS="${4:-13}"
HERE="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$OUT/frames_$MODE"
rm -f "$OUT/frames_$MODE"/*.png
EXTRA=""
if [ "$MODE" = "still" ]; then EXTRA="--still"; fi
if [ "$MODE" = "side" ]; then EXTRA="--side"; fi
if [ "$MODE" = "lady" ]; then EXTRA="--lady"; fi
xvfb-run -a -s "-screen 0 1280x720x24" "$GODOT" --path "$HERE" --rendering-driver opengl3 \
	--resolution 844x390 --audio-driver Dummy --fixed-fps 30 \
	--write-movie "$OUT/frames_$MODE/f.png" -- $EXTRA --seconds=$SECS --stats="$OUT/stats_$MODE.json" 2>&1 \
	| grep -v "^ALSA\|^$\|V-Sync\|set_use_vsync" || true
