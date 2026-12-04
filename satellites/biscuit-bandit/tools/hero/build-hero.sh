#!/usr/bin/env bash
# Build the HERO lane's lab scene (game/hero/hero.tscn) to /tmp/biscuit-scratch-hero/web.
# 1. Make the dog if it is not made: get-blender, clean.py, rig.py (about 5 s on this box).
# 2. Copy the rigged dog, its texture and the raw lump into game/hero/assets/ (git-ignored), with
#    import settings: the texture compressed for the GPU with mipmaps, the raw lump's own texture
#    dropped (the game paints both with the same PNG).
# 3. The shared build with this lane's scratch and start scene.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SAT="$(dirname "$(dirname "$HERE")")"
WORK=/tmp/biscuit-scratch-hero/work
RAW="${HERO_RAW:-/tmp/biscuit-art/raw/dog-a@71.refine.glb}"
[ -f "$RAW" ] || { echo "build-hero: $RAW missing; restore it from the vault release meshy-biscuit-20261204" >&2; exit 1; }
mkdir -p "$WORK"
BL=$("$HERE/get-blender.sh" | tail -1)
if [ ! -f "$WORK/dog_rigged.glb" ] || [ "$HERE/rig.py" -nt "$WORK/dog_rigged.glb" ] || [ "$HERE/clean.py" -nt "$WORK/dog_rigged.glb" ]; then
  "$BL" --background --python "$HERE/clean.py" -- "$RAW" "$WORK/dog_clean.blend" "$WORK/clean_points.json" 10000 2>&1 | grep -E '^CLEAN' || { echo "build-hero: clean failed" >&2; exit 1; }
  "$BL" --background --python "$HERE/rig.py" -- "$WORK/dog_clean.blend" "$WORK/dog_clean_albedo.png" "$WORK/dog_rigged.glb" "$WORK/rig_report.json" 2>&1 | grep -E '^RIG' || { echo "build-hero: rig failed" >&2; exit 1; }
fi
A="$SAT/game/hero/assets"
mkdir -p "$A"
cp "$WORK/dog_rigged.glb" "$A/dog_rigged.glb"
cp "$WORK/${HERO_TEX:-dog_clean_albedo.png}" "$A/dog_albedo.png"
cp "$RAW" "$A/dog_lump.glb"
cat > "$A/dog_albedo.png.import" <<'EOF'
[remap]

importer="texture"
type="CompressedTexture2D"

[deps]

source_file="res://hero/assets/dog_albedo.png"

[params]

compress/mode=2
compress/high_quality=false
compress/lossy_quality=0.7
compress/hdr_compression=1
compress/normal_map=0
compress/channel_pack=0
mipmaps/generate=true
mipmaps/limit=-1
roughness/mode=0
roughness/src_normal=""
process/fix_alpha_border=true
process/premult_alpha=false
process/normal_map_invert_y=false
process/hdr_as_srgb=false
process/hdr_clamp_exposure=false
process/size_limit=0
detect_3d/compress_to=0
EOF
cat > "$A/dog_lump.glb.import" <<'EOF'
[remap]

importer="scene"
importer_version=1
type="PackedScene"

[deps]

source_file="res://hero/assets/dog_lump.glb"

[params]

gltf/embedded_image_handling=0
EOF
BB_SCRATCH=/tmp/biscuit-scratch-hero BB_SCENE="res://hero/hero.tscn" "$SAT/tools/build-web.sh"
