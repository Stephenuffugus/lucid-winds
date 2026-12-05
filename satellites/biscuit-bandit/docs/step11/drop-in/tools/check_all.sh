#!/usr/bin/env bash
# usage: check_all.sh <ver>  -- runs --check-only on every .gd in the build dir
V="$1"; BIN=/home/user/godot/Godot_v${V}-stable_linux.x86_64
cd /home/user/work/step11-check/build-$V
for f in $(find . -name '*.gd' -not -path './.godot/*' | sort); do
  out=$(timeout 60 $BIN --headless --path . --check-only --script "res://${f#./}" 2>&1 | grep -v '^Godot Engine\|^$')
  if [ -z "$out" ]; then echo "CLEAN  $f"; else echo "ISSUES $f"; echo "$out" | sed 's/^/    /'; fi
done
