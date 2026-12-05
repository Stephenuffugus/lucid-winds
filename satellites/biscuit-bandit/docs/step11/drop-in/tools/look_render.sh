#!/usr/bin/env bash
# usage: look_render.sh <ver> -> out/look-<ver>/<name>.png (frame at ~4.5 s for the dream, ~1.5 s otherwise)
V="$1"; O=/home/user/work/step11-check/out/look2-$V; mkdir -p $O
for spec in "morning:" "midday:" "evening:" "night:" "night:--light" "evening:--dream"; do
  part=${spec%%:*}; extra=${spec#*:}; name=$part${extra:+-${extra#--}}
  LK=$(mktemp -d /tmp/lk.XXXX)
  n=48; [ "$extra" = "--dream" ] && n=125
  ./run_scene.sh $V res://test/look_capture.tscn --fixed-fps 30 --write-movie $LK/f.png --quit-after $n -- --part=$part $extra | grep -v 'Movie Maker\|^-\|Done recording\|frames at\|CPU\|GPU\|Encoding\|OpenGL API\|Godot Engine'
  last=$(ls $LK/*.png | sort | tail -1); cp "$last" $O/$name.png
done
