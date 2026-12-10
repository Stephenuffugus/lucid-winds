#!/usr/bin/env bash
# bash scripts/corner-road/prove.sh [base]   base defaults to beam-pass-dec08. Node only: no browser, no network.
set -euo pipefail
D=$(cd "$(dirname "$0")" && pwd); ROOT=$(git -C "$D" rev-parse --show-toplevel); B=${1:-beam-pass-dec08}
O=$(mktemp -d /tmp/corner-road-old-XXXX)
git -C "$ROOT" show "$B:sunbeam-sdk.js" > "$O/sdk-old.js"
for s in bloom-breaker pong hues shell-shuffle micro-meadow pollen-panic blooming-words; do git -C "$ROOT" show "$B:satellites/$s/index.html" > "$O/old-$s.html"; done
node "$D/module-same.js" "$ROOT/sunbeam-sdk.js" "$O/sdk-old.js"
REPLAY_JSON="$O/replay.json" node "$D/replay.js" "$O" "$ROOT"
echo "replay data: $O/replay.json (node $D/equal-md.js $O/replay.json EQUAL.md writes the table)"
