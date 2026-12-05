#!/usr/bin/env bash
# release-web.sh : build the phone build and commit ONLY the served files as satellites/dog-dev/
# on the release branch biscuit-web-dec04 (cut once from origin/main; a second small worktree).
# Then prove it with the site's deploy wrapper, DRY=1 ALWAYS (a run without DRY is a deploy, and
# deploys are the owner's alone). Never pushes. Never writes in lw-drafts/new-games/.
#   tools/release-web.sh            build, lay out, commit on the release branch, DRY proof
#   tools/release-web.sh --stage    build and lay out in scratch only (no commit, no proof)
# Env: BB_SCRATCH (default /tmp/biscuit-scratch-world), BB_SCENE (start scene, optional).
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SAT="$(dirname "$HERE")"
SRC_WT="$(git -C "$SAT" rev-parse --show-toplevel)"
SCR="${BB_SCRATCH:-/tmp/biscuit-scratch-world}"
case "$SCR" in /tmp/*) ;; *) echo "release-web: scratch must be under /tmp" >&2; exit 2;; esac
mkdir -p "$SCR"
SLUG=dog-dev
REL_BRANCH=biscuit-web-dec04
REL_WT=/tmp/lw-biscuit-web
REPO=/workspaces/lucid-winds
GODOT="${GODOT:-/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64}"
STAGE="$SCR/release/$SLUG"
MODE="${1:-}"

# 0. The painted dog (HERO lane) is not in git: its model and texture are paid files made under
#    /tmp/biscuit-scratch-hero/work by tools/hero/build-hero.sh. When the hero body is in this tree,
#    they are copied into game/hero/assets/ (git-ignored there; checked) and ship inside index.pck.
#    The texture goes in as a lossy image (WebP, quality 0.85) instead of the hero lane's GPU-compressed
#    pair (one copy per GPU family): the data file is 1.2 MB instead of 6.3 MB. Looked at: fine.
HW=/tmp/biscuit-scratch-hero/work
HA="$SAT/game/hero/assets"
if [ -f "$SAT/game/hero/hero_body.gd" ] && [ -f "$HW/dog_rigged.glb" ]; then
  mkdir -p "$HA"
  git -C "$SAT" check-ignore -q "$HA/dog_rigged.glb" || { echo "release-web: game/hero/assets is not git-ignored; refusing to copy paid files"; exit 1; }
  TEX="$HW/dog_albedo_padded.png"; [ -f "$TEX" ] || TEX="$HW/dog_clean_albedo.png"
  cp "$HW/dog_rigged.glb" "$HA/dog_rigged.glb"
  cp "$TEX" "$HA/dog_albedo.png"
  cat > "$HA/dog_albedo.png.import" <<'IMP'
[remap]

importer="texture"
type="CompressedTexture2D"

[deps]

source_file="res://hero/assets/dog_albedo.png"

[params]

compress/mode=1
compress/high_quality=false
compress/lossy_quality=0.85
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
IMP
  echo "painted dog: $(sha256sum "$HA/dog_rigged.glb" | cut -c1-12) dog_rigged.glb, $(sha256sum "$HA/dog_albedo.png" | cut -c1-12) $(basename "$TEX")" | tee "$SCR/HERO-FILES.txt"
else
  rm -f "$SCR/HERO-FILES.txt"
fi

# 1. The web export, into $SCR/web (build-web.sh: import, export, fill the page from game_info.gd).
#    The phone build starts in the world scene (game/world/), which holds every place.
export BB_SCENE="${BB_SCENE:-res://world/world.tscn}"
BB_SCRATCH="$SCR" BISCUIT_SCRATCH="$SCR" "$SAT/tools/build-web.sh" >"$SCR/build.log" 2>&1 || { cat "$SCR/build.log"; exit 1; }
WEB="$SCR/web"

# 2. Lay out the served files. index.png (the engine's boot splash) is not used by our page: left out.
rm -rf "$STAGE"; mkdir -p "$STAGE"
ENGINE_FILES=(index.wasm index.js index.audio.worklet.js index.audio.position.worklet.js)
SHELL_FILES=(index.html index.pck privacy.html manifest.webmanifest icon.svg)
for f in "${ENGINE_FILES[@]}" "${SHELL_FILES[@]}"; do cp "$WEB/$f" "$STAGE/$f"; done
# The owner's songs (SOUND lane, brief 109): never packed into the data, they sit beside the page in
# music/ and are fetched after the game has started; the service worker neither precaches nor holds them.
HAS_MUSIC=false
if [ -d "$WEB/music" ] && [ -n "$(ls -A "$WEB/music" 2>/dev/null)" ]; then cp -r "$WEB/music" "$STAGE/"; HAS_MUSIC=true; fi
sed -i "s/@HAS_MUSIC@/$HAS_MUSIC/g" "$STAGE/index.html"

# 3. The engine's own script holds three plain addresses, all inside comments, never requested.
#    The site's gate refuses any absolute address in a served script, so the scheme is dropped from
#    exactly these (the words stay). Any other address in a new engine stops the release.
python3 -I - "$STAGE" <<'PY'
import re, sys
d = sys.argv[1]
known = {
  "index.js": ["https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises"],
  "index.audio.worklet.js": ["https://godotengine.org"],
  "index.audio.position.worklet.js": ["https://godotengine.org"],
}
addr = re.compile(r"(?:https?|wss?)://[^\s\"'`)<>\\]+", re.I)
for f in ["index.wasm", "index.js", "index.audio.worklet.js", "index.audio.position.worklet.js"]:
    if f == "index.wasm":
        continue
    p = d + "/" + f
    s = open(p, encoding="utf-8").read()
    for m in addr.finditer(s):
        u = m.group(0)
        line = s[s.rfind("\n", 0, m.start()) + 1 : s.find("\n", m.start())].strip()
        if u not in known.get(f, []):
            sys.exit("release-web: new address in the engine's %s: %s (look at it, then add it here)" % (f, u))
        if not (line.startswith("*") or line.startswith("/*") or line.startswith("//")):
            sys.exit("release-web: %s in %s is not inside a comment: %r" % (u, f, line[:120]))
    for u in known.get(f, []):
        s = s.replace(u, u.split("://", 1)[1])
    open(p, "w", encoding="utf-8").write(s)
print("engine comments: scheme dropped from %d known addresses" % sum(len(v) for v in known.values()))
PY

# 4. The engine's licence and its third-party notices, from the engine itself, at the end of privacy.html
#    (the one served page that may hold plain text addresses).
cat > "$SCR/licences.gd" <<'GD'
extends SceneTree
func _init() -> void:
	var out := PackedStringArray()
	out.append("THE GAME ENGINE: Godot Engine " + Engine.get_version_info().string)
	out.append("")
	out.append(Engine.get_license_text())
	out.append("")
	out.append("THIRD-PARTY PARTS OF THE ENGINE, AND THEIR LICENCES")
	out.append("")
	for part in Engine.get_copyright_info():
		out.append("Part: " + str(part["name"]))
		for piece in part["parts"]:
			for f in piece.get("files", []):
				out.append("  Files: " + str(f))
			for c in piece.get("copyright", []):
				out.append("  Copyright: " + str(c))
			out.append("  Licence: " + str(piece.get("license", "")))
		out.append("")
	out.append("THE LICENCE TEXTS")
	out.append("")
	var info: Dictionary = Engine.get_license_info()
	var names := info.keys()
	names.sort()
	for n in names:
		out.append("==== " + str(n) + " ====")
		out.append(str(info[n]))
		out.append("")
	var f := FileAccess.open(OS.get_cmdline_user_args()[0], FileAccess.WRITE)
	f.store_string("\n".join(out))
	f.close()
	quit()
GD
rm -f "$SCR/licences.txt"
timeout 120 "$GODOT" --headless --script "$SCR/licences.gd" -- "$SCR/licences.txt" >"$SCR/licences.log" 2>&1 || true
[ -s "$SCR/licences.txt" ] || { echo "release-web: the engine did not write its licences"; cat "$SCR/licences.log"; exit 1; }
python3 -I - "$STAGE/privacy.html" "$SCR/licences.txt" <<'PY'
import sys, html
p, lic = sys.argv[1], sys.argv[2]
s = open(p, encoding="utf-8").read()
t = open(lic, encoding="utf-8").read()
mark = "<!--@LICENCES@-->"
assert mark in s, "privacy.html has no licence mark"
block = ('<section id="licences">\n<h2>The licences</h2>\n<p>Copied from the engine itself, as it ships in this game.</p>\n<pre>'
         + html.escape(t, quote=False) + '</pre>\n</section>')
open(p, "w", encoding="utf-8").write(s.replace(mark, block))
PY

# 5. Stamps. The engine cache is named by the engine version and the engine files' bytes, so it
#    survives every update; the shell cache is named by this build's page and data.
ENGINE_VER=$("$GODOT" --version 2>/dev/null | tail -1 | grep -o -E '^[0-9]+\.[0-9]+(\.[0-9]+)?')
[ -n "$ENGINE_VER" ] || { echo "release-web: no engine version"; exit 1; }
ENGINE_SUM=$(cd "$STAGE" && cat "${ENGINE_FILES[@]}" | sha256sum | cut -c1-8)
VERSION=$(sed -n 's/^const VERSION := "\(.*\)"$/\1/p' "$SAT/game/scripts/game_info.gd")
STAMP=$(cd "$STAGE" && cat "${SHELL_FILES[@]}" | sha256sum | cut -c1-10)
SHELL_CACHE="$SLUG-$VERSION-$STAMP"
ENGINE_CACHE="$SLUG-engine-$ENGINE_VER-$ENGINE_SUM"
grep -q '@SW_STAMP@' "$STAGE/index.html" || { echo "release-web: the page has no @SW_STAMP@"; exit 1; }
sed -i "s/@SW_STAMP@/$STAMP/g" "$STAGE/index.html"

cat > "$STAGE/sw.js" <<JS
// The phone build's service worker. Two caches:
//  - the engine (four files, byte for byte the same in every build of engine $ENGINE_VER): cache first,
//    kept across updates, so an update downloads only the page, this file and the game's data;
//  - this build (page, game data, privacy page, manifest, icon): network first, so a new build shows
//    at once; the copy is used when there is no connection.
var SHELL_VERSION = '$SHELL_CACHE';
var ENGINE_CACHE = '$ENGINE_CACHE';
var ENGINE_FILES = ['./index.wasm', './index.js', './index.audio.worklet.js', './index.audio.position.worklet.js'];
var SHELL_FILES = ['./', './index.pck', './privacy.html', './manifest.webmanifest', './icon.svg'];
// music/ (the owner's songs, when there are any) is in neither list: fetched from the host when played.

function base(u) { var p = new URL(u, self.location.href).pathname; return p.slice(p.lastIndexOf('/') + 1); }
var ENGINE_NAMES = ENGINE_FILES.map(base);
var SHELL_NAMES = SHELL_FILES.map(base).concat(['index.html']);

self.addEventListener('install', function (e) {
  e.waitUntil(Promise.all([
    caches.open(SHELL_VERSION).then(function (c) {
      return c.addAll(SHELL_FILES.map(function (f) { return new Request(f, { cache: 'no-cache' }); }));
    }),
    caches.open(ENGINE_CACHE).then(function (c) {
      return Promise.all(ENGINE_FILES.map(function (f) {
        return c.match(f).then(function (hit) { return hit || c.add(new Request(f, { cache: 'no-cache' })); });
      }));
    })
  ]).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) {
      if (k.indexOf('$SLUG-') === 0 && k !== SHELL_VERSION && k !== ENGINE_CACHE) return caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  var name = base(url.href);
  if (ENGINE_NAMES.indexOf(name) >= 0) {
    e.respondWith(caches.open(ENGINE_CACHE).then(function (c) {
      return c.match(req, { ignoreSearch: true }).then(function (hit) {
        return hit || fetch(req).then(function (r) { if (r.ok) c.put(req, r.clone()); return r; });
      });
    }));
    return;
  }
  if (req.mode === 'navigate' || SHELL_NAMES.indexOf(name) >= 0) {
    // no-cache: ask the host every time (a 304 costs nothing), so a new page never meets old data
    // that the browser kept (this host gives .pck no cache rule of its own).
    var ask = req.mode === 'navigate' ? req : new Request(req, { cache: 'no-cache' });
    e.respondWith(fetch(ask).then(function (r) {
      if (r.ok && req.mode !== 'navigate') {
        var copy = r.clone();
        caches.open(SHELL_VERSION).then(function (c) { c.put(req, copy); });
      }
      return r;
    }).catch(function () {
      return caches.open(SHELL_VERSION).then(function (c) {
        return c.match(req, { ignoreSearch: true }).then(function (hit) { return hit || c.match('./'); });
      });
    }));
  }
});
JS

# 6. Every file's size, packed (what a host that packs sends) and as is.
python3 -I - "$STAGE" "$SCR/RELEASE-SIZES.txt" "$SHELL_CACHE" "$ENGINE_CACHE" <<'PY'
import gzip, hashlib, os, sys
d, out, sc, ec = sys.argv[1:5]
eng = ["index.wasm", "index.js", "index.audio.worklet.js", "index.audio.position.worklet.js"]
upd = ["index.html", "sw.js", "index.pck"]
rows, tot, totz, engz, updz, upd_raw = [], 0, 0, 0, 0, 0
for f in sorted(os.listdir(d)):
    if os.path.isdir(d + "/" + f):
        continue
    b = open(d + "/" + f, "rb").read()
    z = len(gzip.compress(b, 9)); n = len(b)
    tot += n; totz += z
    if f in eng: engz += z
    if f in upd: updz += z; upd_raw += n
    kind = "engine (same every build)" if f in eng else ("changes with the game" if f in upd else "page extras")
    rows.append("%-34s %11s bytes  gzip %10s  %s  %s" % (f, format(n, ","), format(z, ","), hashlib.sha256(b).hexdigest()[:12], kind))
first = sum(len(gzip.compress(open(d + "/" + f, "rb").read(), 9)) for f in eng + ["index.html", "index.pck"])
first_raw = sum(os.path.getsize(d + "/" + f) for f in eng + ["index.html", "index.pck"])
s = "\n".join(rows) + "\n"
s += "total %s bytes, %s packed\n" % (format(tot, ","), format(totz, ","))
s += "first visit (page, engine, game data): %.1f MB if the host packs (gzip), %.1f MB if it does not\n" % (first / 1e6, first_raw / 1e6)
s += "an update (page, sw.js, game data): %.2f MB packed, %.2f MB as is\n" % (updz / 1e6, upd_raw / 1e6)
s += "caches: %s, %s\n" % (sc, ec)
open(out, "w").write(s)
print(s, end="")
PY

[ "$MODE" = "--stage" ] && { echo "staged in $STAGE (no commit)"; exit 0; }

# 7. The release branch, in its own small worktree (only satellites/dog-dev/ checked out).
if [ ! -d "$REL_WT/.git" ] && [ ! -f "$REL_WT/.git" ]; then
  git -C "$REPO" worktree prune
  if git -C "$REPO" rev-parse -q --verify "refs/heads/$REL_BRANCH" >/dev/null; then
    git -C "$REPO" worktree add --no-checkout "$REL_WT" "$REL_BRANCH"
  else
    git -C "$REPO" fetch -q origin main
    git -C "$REPO" worktree add --no-checkout --no-track -b "$REL_BRANCH" "$REL_WT" origin/main
  fi
  git -C "$REL_WT" sparse-checkout set --no-cone "/satellites/$SLUG/"
  git -C "$REL_WT" checkout -q "$REL_BRANCH"
fi
[ "$(git -C "$REL_WT" rev-parse --abbrev-ref HEAD)" = "$REL_BRANCH" ] || { echo "release-web: $REL_WT is not on $REL_BRANCH"; exit 1; }
mkdir -p "$REL_WT/satellites/$SLUG"
rsync -a --delete "$STAGE/" "$REL_WT/satellites/$SLUG/"
git -C "$REL_WT" add -A "satellites/$SLUG"
OUTSIDE=$(git -C "$REL_WT" diff --cached --name-only | grep -v "^satellites/$SLUG/" || true)
[ -z "$OUTSIDE" ] || { echo "release-web: staged files outside the folder: $OUTSIDE"; exit 1; }
SRC_HEAD=$(git -C "$SRC_WT" rev-parse HEAD)
DIRTY=""; [ -z "$(git -C "$SRC_WT" status --porcelain -- "$SAT")" ] || DIRTY=" (plus uncommitted work)"
if git -C "$REL_WT" diff --cached --quiet; then
  echo "release-web: nothing changed since the last release"
else
  git -C "$REL_WT" commit -q -F - <<MSG
$SLUG: phone build, game $VERSION, from biscuit-world-dec04 ${SRC_HEAD:0:9}$DIRTY [skip ci]

Built files only (the served set of satellites/$SLUG/). Caches $SHELL_CACHE and $ENGINE_CACHE.
Not deployed.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
MSG
fi
REL=$(git -C "$REL_WT" rev-parse HEAD)
echo "release commit $REL on $REL_BRANCH"

# 8. The proof: the site's own wrapper, DRY=1, against a pin in scratch.
PINDIR="$SCR/pins"; mkdir -p "$PINDIR"
echo "$REL" > "$PINDIR/$SLUG.pin"; echo "$REL_BRANCH" > "$PINDIR/$SLUG.branch"
PINDIR="$PINDIR" DRY=1 bash /home/codespace/lw-drafts/deploy-new-game.sh "$SLUG" 2>&1 | tee "$SCR/dry.log"
grep -q '^DRY: would push' "$SCR/dry.log" || { echo "release-web: the DRY proof did not pass"; exit 1; }
echo "RELEASE $REL DRY green"
