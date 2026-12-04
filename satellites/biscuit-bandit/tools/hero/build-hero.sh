#!/usr/bin/env bash
# Build the HERO lane's lab (game/hero/hero.tscn, or HERO_SCENE) to /tmp/biscuit-scratch-hero/web.
# The dog's files go in by tools/hero/hero-assets.sh (with the raw lump, which only the lab shows).
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SAT="$(dirname "$(dirname "$HERE")")"
HERO_LUMP="${HERO_LUMP:-1}" "$HERE/hero-assets.sh"
BB_SCRATCH=/tmp/biscuit-scratch-hero BB_SCENE="${HERO_SCENE:-res://hero/hero.tscn}" "$SAT/tools/build-web.sh"
