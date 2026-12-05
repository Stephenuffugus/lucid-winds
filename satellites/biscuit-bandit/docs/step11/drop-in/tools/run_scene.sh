#!/usr/bin/env bash
# usage: run_scene.sh <ver> <res://scene> [extra godot args...] -- runs under xvfb, opengl3, 844x390
V="$1"; S="$2"; shift 2
BIN=/home/user/godot/Godot_v${V}-stable_linux.x86_64
cd /home/user/work/step11-check/build-$V
timeout 600 xvfb-run -a -s "-screen 0 1280x720x24" $BIN --path . --rendering-driver opengl3 --resolution 844x390 --audio-driver Dummy "$S" "$@" 2>&1 | grep -v '^ALSA\|^$\|V-Sync\|set_use_vsync'
