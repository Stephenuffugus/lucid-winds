# One road for the corner's Sunbeams: the proofs

Run from anywhere, node only, no browser, no network:

    bash scripts/corner-road/prove.sh [base-commit]     (base: beam-pass-dec08)

- `env.js` a fake page for `sunbeam-sdk.js`: storage, a clock, a framing parent, a Firebase stand-in with a fake `earnHashes` (nothing leaves the machine).
- `module-same.js OLD NEW` runs the old and the new module through the same calls a game makes WITHOUT the new helper (init, earn across the 90, the minute guard, a UTC day turning over, framed, signed in, balance, claim, share) and compares the whole trace (answers, storage, messages to the parent, server calls) byte for byte.
- `replay.js` plays each corner game's pay calls (two minutes and ten minutes) through the game's OLD helper and OLD module, and through the NEW forwarder and NEW module, and compares what is paid at every moment, to the unit, and the jar's keys.
