#!/usr/bin/env bash
# Blender for the hero pipeline: scripts only, always --background, never rendering.
# Pinned to 4.0.2, the version the studio's box launcher already keeps under /tmp (same path,
# same official sha256), so running this twice, or after the launcher, downloads nothing.
# Prints the path of the blender binary on its last line.
set -euo pipefail
VER=4.0.2
DIR=/tmp/blender-$VER-linux-x64
TAR=blender-$VER-linux-x64.tar.xz
SUM=5583a5588736da8858c522ef17fff5d73be59c47a6fe91ad29c6f3263e22086a   # download.blender.org/release/Blender4.0/blender-4.0.2.sha256
if [ ! -x "$DIR/blender" ]; then
  W=$(mktemp -d /tmp/blender-dl-XXXX)
  echo "get-blender: fetching Blender $VER into /tmp (about 300 MB)" >&2
  curl -fsSL --retry 2 -o "$W/$TAR" "https://download.blender.org/release/Blender4.0/$TAR"
  echo "$SUM  $W/$TAR" | sha256sum -c - >&2 || { echo "get-blender: checksum mismatch, nothing installed" >&2; rm -rf "$W"; exit 1; }
  rm -rf "$DIR.partial"; mkdir -p "$DIR.partial"
  tar -C "$DIR.partial" -xJf "$W/$TAR"
  rm -rf "$DIR"; mv "$DIR.partial/blender-$VER-linux-x64" "$DIR"; rmdir "$DIR.partial"; rm -rf "$W"
fi
echo "$DIR/blender"
