#!/usr/bin/env bash
# usage: run_ver.sh <4.4.1|4.7.1> <cmd...>   syncs host -> build-<ver> (keeps .godot), runs cmd there
set -uo pipefail
VER="$1"; shift
B=/home/user/work/step11-check/build-$VER
mkdir -p "$B"
find "$B" -mindepth 1 -maxdepth 1 ! -name .godot -exec rm -rf {} +
cp -r /home/user/work/step11-check/host/. "$B/"
rm -rf "$B/.godot/editor/filesystem_cache"* 2>/dev/null
cd "$B"
"$@"
