You are the builder of a short third round of milestone M1 of IMAGO, a new game for Sky Wolf Studio. You work alone and unattended; nobody will answer questions. Two builders came before you today. The director (another Claude session) opened round two's sheets; this brief is the director's rulings. It is a SHORT round: about half an hour of work. After you the owner plays it from a private page.

## Read first
1. `/tmp/lw-imago/satellites/imago/RESUME.md`, then the last two sections of `NOTES.md` (round two: the bots, the target that was not met, what is still wrong).
2. `/home/codespace/lw-drafts/drops-nov29/BUILDER-RULES.md`, only "Box rules" and "Added 30 Nov 2026".
3. Open `/tmp/imago-m1b/newcomer-sheet-390x844.png` with the Read tool (if it is gone, make one first).

## Where you work (unchanged)
Checkout `/tmp/lw-imago`, branch `imago-dec02`, game folder `satellites/imago/`. `git -C /tmp/lw-imago ...` in every git command; never `cd x && a; b`. Commit only inside `satellites/imago/`; never push, never deploy, no hub. Scratch `/tmp/imago-m1c/`. Server `python3 -m http.server 8991 --bind 127.0.0.1` from the game folder, outside the browser lock, pid in `/tmp/imago-m1c/server.pid`, stopped by that pid at the end. Write files with Bash only. Every headless Chrome run: `flock /tmp/batch-browser.lock node ...` (another job uses the lock now and then; do node work while you wait). Commit messages carry `[skip ci]` in the first line and end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Rulings
1. **The nine-in-ten target is withdrawn.** You showed it cannot be met while an Usher empties in two hits, and a scripted player throws far faster than a person. Whether Ushers should be fuller, or throws slower, is the owner's call; change no rule. The mirror being proportional (window rows shorter than table rows) is ACCEPTED for now: keep it, keep `FIG_W` as the one switch, and say so in one line at the top of ENGINEERING section 5.
2. **Night one has seven Ushers, so a person always has something coming.** `src/sim/nights/n1.js`, starting values (seconds, column, crossing seconds): 20, 3, 110; 75, 1, 80; 100, 5, 75; 122, 2, 70; 142, 4, 65; 160, 3, 62; 172, 1, 56. Every one must still reach the house by second 230 (move a column, not a time, if one cannot). Run the bots once and put the new table in NOTES. Targets that stay: the Gardener is never sat on; the Sleeper is sat on at least twice.
3. **Yesterday's Doormat is drawn as a doormat.** In the window: a flat mat lying on the ground (a low parallelogram in yolk with an ink rim and a fringe, never standing boxes), with two tiny clock hands on it. On the table: a square mat tile with the same hands. No letters.
4. **Dawn.** The Again button sits in the bottom strip where the one line of words is, full width less a margin, 48 px tall, and covers no slot. While it shows, the line of words moves into the button ("Dawn. Again").
5. **The hand holds its potato.** The ghost potato sits at the hand's fingertips through the whole drag.
6. **A count at the glass.** When more than three guests wait, the count after the three shown must be a readable numeral in a small paper tab (ink on paper, 14 px or more), not dots.

## Prove it, once
`node test/sim.mjs`; `node test/fuzz.mjs` only if you touched `src/sim/` beyond `nights/n1.js` (you should not need to). The newcomer night by touch once at 390 by 844: shots at second 5, the first lay, the first knock, a Doormat on the plain (wait for one), second 150, dawn with the Again button; make `/tmp/imago-m1c/newcomer-sheet-390x844.png` (side by side, 250 px wide each) and OPEN it. `test/play.mjs` once at the end. In NOTES: what you saw, and what is still wrong.

## Rules of the house (unchanged)
No floating point, clock, `Math.random` or DOM in `src/sim/`. Only commands change the world. Build no new becoming. Plain words, none over the play area during play, no exclamation marks, no emoji as art, the word "AI" nowhere. Tests wait in ticks. Do not rerun a test that just passed. RESUME true at the end.

## Your report (final message, 15 lines at most)
The commits. Test counts. What you saw in the sheet (path). The bots' table in two lines. What is still wrong.
