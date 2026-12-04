#!/usr/bin/env bash
# Fetch the pinned Godot editor and ONLY its no-threads web export template into
# /tmp/godot (scratch, wiped at restart). Never writes to the main disk.
# Safe to run twice: files already present with the right checksum are kept.
# Usage: tools/get-godot.sh            (normal)
#        FULL=1 tools/get-godot.sh     (also download the whole 1.28 GB template
#                                       archive and check it against the official
#                                       SHA-512 list: how the template pin was made)
set -euo pipefail

VER="4.7.2-stable"
VER_DIR="4.7.2.stable"                       # Godot's own name for the templates folder
BASE="https://github.com/godotengine/godot/releases/download/${VER}"
EDITOR_ZIP="Godot_v${VER}_linux.x86_64.zip"
EDITOR_BIN="Godot_v${VER}_linux.x86_64"
TPZ="Godot_v${VER}_export_templates.tpz"
MEMBER="web_nothreads_release.zip"

# Official SHA-512 (from SHA512-SUMS.txt on the release page)
EDITOR_SHA512="9aa00f7a605200940bce3027a567b782f49bd8e940dd06ae9e987bd65aee1b1467edd56ed84fcdcbdd44354bf613bdbb4e5d2913e925850368e150c59ed54c65"
TPZ_SHA512="ca4d71c4d7b81dfc15d1a98baa07534aa95b03fdda78a0075b06672e1648d2e5f40980c9adc28d23e1b92e732ee7bf3461997aa804af74ec2fcd7a93ccb84079"
# SHA-256 of templates/web_nothreads_release.zip, taken out of the officially
# checked .tpz on 4 Dec 2026 (see ENGINE.md). The official list has no hash for
# the single member, so this pin is ours.
MEMBER_SHA256="d3ee2f08cef0cf3cf6678a6355a92a8db48ccdd35cbd2e8bfd5f0e8a0b4032a0"

ROOT="${GODOT_ROOT:-/tmp/godot}"
case "$ROOT" in /tmp/*) ;; *) echo "get-godot: GODOT_ROOT must be under /tmp" >&2; exit 2;; esac
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DL="$ROOT/dl"
BIN="$ROOT/bin"
TPL="$BIN/editor_data/export_templates/$VER_DIR"
mkdir -p "$DL" "$BIN" "$TPL"

# 1. The editor (it also runs headless: --headless needs no display and no GPU).
if [ -x "$BIN/$EDITOR_BIN" ] && [ -f "$BIN/.editor.ok" ] && [ "$(cat "$BIN/.editor.ok")" = "$EDITOR_SHA512" ]; then
  echo "get-godot: editor $VER already in place"
else
  if ! { [ -f "$DL/$EDITOR_ZIP" ] && echo "$EDITOR_SHA512  $DL/$EDITOR_ZIP" | sha512sum -c --quiet - 2>/dev/null; }; then
    echo "get-godot: downloading $EDITOR_ZIP"
    curl -fsSL --retry 3 -o "$DL/$EDITOR_ZIP.part" "$BASE/$EDITOR_ZIP"
    mv "$DL/$EDITOR_ZIP.part" "$DL/$EDITOR_ZIP"
  fi
  echo "$EDITOR_SHA512  $DL/$EDITOR_ZIP" | sha512sum -c --quiet -
  python3 -I -c 'import zipfile,sys; zipfile.ZipFile(sys.argv[1]).extract(sys.argv[2], sys.argv[3])' "$DL/$EDITOR_ZIP" "$EDITOR_BIN" "$BIN"
  chmod +x "$BIN/$EDITOR_BIN"
  echo "$EDITOR_SHA512" > "$BIN/.editor.ok"
  echo "get-godot: editor checked (sha512) and unpacked"
fi
# Self-contained mode: with this file beside the binary, Godot keeps its
# settings, cache and export templates in $BIN/editor_data, not in ~/.local.
touch "$BIN/_sc_"

# 2. Only the no-threads web template, cut out of the big archive by byte ranges.
if [ -f "$TPL/$MEMBER" ] && echo "$MEMBER_SHA256  $TPL/$MEMBER" | sha256sum -c --quiet - 2>/dev/null; then
  echo "get-godot: web template already in place"
else
  python3 -I "$HERE/zip-range-get.py" "$BASE/$TPZ" "templates/$MEMBER" "$TPL/$MEMBER.part"
  echo "$MEMBER_SHA256  $TPL/$MEMBER.part" | sha256sum -c --quiet -
  mv "$TPL/$MEMBER.part" "$TPL/$MEMBER"
  echo "get-godot: web template checked (sha256)"
fi
printf '%s\n' "$VER_DIR" > "$TPL/version.txt"

# 3. Optional: re-derive the template pin from the official archive checksum.
if [ "${FULL:-0}" = "1" ]; then
  if ! { [ -f "$DL/$TPZ" ] && echo "$TPZ_SHA512  $DL/$TPZ" | sha512sum -c --quiet - 2>/dev/null; }; then
    curl -fsSL --retry 3 -o "$DL/$TPZ.part" "$BASE/$TPZ"
    mv "$DL/$TPZ.part" "$DL/$TPZ"
  fi
  echo "$TPZ_SHA512  $DL/$TPZ" | sha512sum -c --quiet -
  python3 -I -c 'import zipfile,sys,hashlib; print("member sha256 in official archive:", hashlib.sha256(zipfile.ZipFile(sys.argv[1]).read(sys.argv[2])).hexdigest())' "$DL/$TPZ" "templates/$MEMBER"
fi

"$BIN/$EDITOR_BIN" --headless --version
echo "get-godot: ready. GODOT=$BIN/$EDITOR_BIN"
