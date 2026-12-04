#!/usr/bin/env bash
# Put the generated dog's files into game/hero/assets/ (git-ignored) so any build of this project
# carries them: the rigged dog, its texture (2048, or 1024 for the phone), import settings, and the
# raw lump only for the HERO lab (HERO_LUMP=1). Makes the dog first if it is not made (Blender, 5 s).
#   HERO_TEX_SIZE=1024|2048 (default 2048)   HERO_LUMP=0|1 (default 0)
#   HERO_RAW=<raw glb> (default /tmp/biscuit-art/raw/dog-a@71.refine.glb; also in the vault release
#   meshy-biscuit-20261204 as hero-dog-a-rigged-20261204.glb + hero-dog-a-albedo-padded-20261204.png)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SAT="$(dirname "$(dirname "$HERE")")"
WORK=/tmp/biscuit-scratch-hero/work
RAW="${HERO_RAW:-/tmp/biscuit-art/raw/dog-a@71.refine.glb}"
SIZE="${HERO_TEX_SIZE:-2048}"
mkdir -p "$WORK"
# remake when the scripts' CONTENT changed (a stamp, not file times: a fresh checkout is always "newer")
STAMP=$(cat "$HERE/clean.py" "$HERE/rig.py" | sha256sum | cut -c1-16)
if [ ! -f "$WORK/dog_rigged.glb" ] || [ ! -f "$WORK/dog_rigged_shadow.glb" ] || [ ! -f "$WORK/dog_albedo_padded.png" ] || [ "$(cat "$WORK/rig.stamp" 2>/dev/null)" != "$STAMP" ]; then
  [ -f "$RAW" ] || { echo "hero-assets: $RAW missing; restore it from the vault release meshy-biscuit-20261204" >&2; exit 1; }
  BL=$("$HERE/get-blender.sh" | tail -1)
  "$BL" --background --python "$HERE/clean.py" -- "$RAW" "$WORK/dog_clean.blend" "$WORK/clean_points.json" 10000 2>&1 | grep -E '^CLEAN' || { echo "hero-assets: clean failed" >&2; exit 1; }
  "$BL" --background --python "$HERE/rig.py" -- "$WORK/dog_clean.blend" "$WORK/dog_clean_albedo.png" "$WORK/dog_rigged.glb" "$WORK/rig_report.json" 2>&1 | grep -E '^RIG' || { echo "hero-assets: rig failed" >&2; exit 1; }
  [ -f "$WORK/dog_albedo_padded.png" ] || "$BL" --background --python "$HERE/pad_texture.py" -- "$WORK/dog_clean_albedo.png" "$WORK/dog_albedo_padded.png" 2>&1 | tail -2
  echo "$STAMP" > "$WORK/rig.stamp"
fi
TEX="$WORK/dog_albedo_padded.png"
if [ "$SIZE" = "1024" ]; then
  [ "$WORK/dog_albedo_1024.png" -nt "$TEX" ] || python3 -P -c "
import sys; from PIL import Image
Image.open(sys.argv[1]).convert('RGB').resize((1024, 1024), Image.LANCZOS).save(sys.argv[2], optimize=True)" "$TEX" "$WORK/dog_albedo_1024.png"
  TEX="$WORK/dog_albedo_1024.png"
fi
A="$SAT/game/hero/assets"
mkdir -p "$A"
cp "$WORK/dog_rigged.glb" "$A/dog_rigged.glb"
# the low-detail copy the dog's SHADOW is drawn with (2,500 triangles; made by rig.py since 4 Dec 09:20)
if [ -f "$WORK/dog_rigged_shadow.glb" ]; then cp "$WORK/dog_rigged_shadow.glb" "$A/dog_shadow.glb"; else rm -f "$A/dog_shadow.glb"; fi
cp "$TEX" "$A/dog_albedo.png"
if [ "${HERO_LUMP:-0}" = "1" ] && [ -f "$RAW" ]; then cp "$RAW" "$A/dog_lump.glb"; else rm -f "$A/dog_lump.glb" "$A/dog_lump.glb.import"; fi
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
[ -f "$A/dog_lump.glb" ] && cat > "$A/dog_lump.glb.import" <<'EOF'
[remap]

importer="scene"
importer_version=1
type="PackedScene"

[deps]

source_file="res://hero/assets/dog_lump.glb"

[params]

gltf/embedded_image_handling=0
EOF
echo "hero-assets: $(ls -l "$A" | tail -n +2 | awk '{print $NF, $5}' | tr '\n' ' ')"
