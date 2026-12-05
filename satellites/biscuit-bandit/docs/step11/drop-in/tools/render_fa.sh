#!/usr/bin/env bash
# usage: render_fa.sh <ver> <outdir> [user args...]  -- friends-alive movie render at 1280x592
V="$1"; O="$2"; shift 2
BIN=/home/user/godot/Godot_v${V}-stable_linux.x86_64
mkdir -p "$O"
cd /home/user/work/step11-check/build-$V
timeout 900 xvfb-run -a -s "-screen 0 1400x800x24" $BIN --path . --rendering-driver opengl3 --resolution 1280x592 --audio-driver Dummy res://test/friends_alive.tscn --write-movie "$O/f.png" --fixed-fps 30 -- "$@" 2>&1 | grep -v '^ALSA\|^$\|V-Sync\|set_use_vsync\|^Godot Engine\|^OpenGL API\|Movie Maker mode\|^---\|Done recording\|CPU time\|GPU time'
