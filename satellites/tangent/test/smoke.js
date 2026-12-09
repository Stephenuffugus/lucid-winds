// TANGENT smoke suite — reconstructed starter, 2026-09-01. The phone session's
// 50-check suite was not in the zip; this rebuilds the core checks from
// BUILD-HANDOFF.md sect 14. Grow it with every mechanic. Run: node test/smoke.js
const { load, trial } = require("./harness");

let pass = 0, fail = 0;
const ok = (n, c, extra) => c ? (pass++, console.log("  ok   " + n))
  : (fail++, console.log("  FAIL " + n + (extra ? "  -> " + extra : "")));

const T = load();
// Sections 1 to 22 are about a player who has been here before: the framings, the
// coaching and the full palette. An empty store boots as a new hand since
// 2026-12-08, and section 23 is that player's.
T.newHand = false;
let ok_short = null;

console.log("\n[1] boot and levels");
ok("8 levels present", T.LEVELS.length === 8);
ok("exactly one sandbox", T.LEVELS.filter(l => l.sandbox).length === 1);
for(const l of T.LEVELS){
  const bodies = l.bodies || [];
  const targets = bodies.filter(b => b.target || b.targetSide !== undefined);
  ok(`${l.name}: has a reachable target`, l.sandbox || targets.length >= 1);
}

console.log("\n[2] every level builds, spins, and completes a run");
const snapshot = JSON.stringify(T.LEVELS);
for(let i = 0; i < T.LEVELS.length; i++){
  const r = trial(T, i, 1.0);
  ok(`${T.LEVELS[i].name}: run reaches done`, T.phase === "done", "phase=" + T.phase);
  // The list is what settle() and failRun() actually write. It used to carry
  // "miss" and "timeout", which nothing sets, and then a `|| r.outcome != null`
  // clause that made the whole assertion true for any non-null string at all.
  ok(`${T.LEVELS[i].name}: outcome is a known class`,
     ["land", "crash", "lost", "failed"].indexOf(r.outcome) >= 0,
     "outcome=" + r.outcome);
  // and NaN is checked on something that is always there. `!b || ...` skipped
  // the whole check whenever the ball was null, which is the state a run that
  // never got a ball leaves behind, so the check was strongest exactly where
  // there was nothing to check and absent where there might have been.
  const b = T.ball, tr = T.flightTrail;
  const last = tr && tr.length ? tr[tr.length - 1] : null;
  ok(`${T.LEVELS[i].name}: the run left a flight path behind it`,
     !!last, "flightTrail=" + (tr ? tr.length : "null") + " points");
  ok(`${T.LEVELS[i].name}: no NaN in the last point it reached`,
     !!last && isFinite(last[0]) && isFinite(last[1]),
     last ? last.join(",") : "no path");
  ok(`${T.LEVELS[i].name}: no NaN in final ball state`,
     !!b && isFinite(b.x) && isFinite(b.y) && isFinite(b.vx) && isFinite(b.vy),
     b ? [b.x, b.y, b.vx, b.vy].join(",") : "ball=null");
}

console.log("\n[3] release is unconditional (D4)");
{
  T.loadLevel(0); T.startSpin(); T.holding = true;
  for(let k = 0; k < 12; k++) T.step();     // 0.1 s in, deep inside the deck
  T.doRelease("test");
  ok("doRelease from any radius leaves spin phase immediately", T.phase !== "spin", "phase=" + T.phase);
}

console.log("\n[4] inversion and immutability");
{
  // Inside out (index 5) requires the hole; land there implies an inversion ran.
  let inverted = false;
  for(let k = 1; k <= 60 && !inverted; k++){
    trial(T, 5, k * 0.2);
    if(T.inversions > 0) inverted = true;
  }
  ok("an inversion occurs somewhere on Inside out", inverted);

  // The old immutability check was `JSON.stringify(LEVELS) === snapshot` and it
  // was VACUOUS: `sys = lv.bodies` by reference passed it, because Lior sits
  // exactly on the Maw's horizon (d = 118.0, R = 118) and a body on the horizon
  // is a fixed point of a circle inversion — d -> R^2/d leaves it where it is.
  // The review suggested Two minds instead; Vex is on Cess's horizon too
  // (d = 110.0, R = 110). "Open deck" is the only system with bodies genuinely
  // off a hole's horizon: Ridd by 117.8, Tarn by 194.7, Sol by 350.4.
  //
  // So this now asserts IDENTITY, which cannot be satisfied by a fixed point,
  // and then exercises the one system where a shared reference would show.
  for(let i = 0; i < T.LEVELS.length; i++){
    T.loadLevel(i); T.startSpin();
    const authored = T.lv.bodies;
    let sameArr = T.sys === authored, sameBody = -1, sameOther = -1;
    for(let k = 0; k < authored.length; k++){
      if(T.sys[k] === authored[k]) sameBody = k;
      if(authored[k].other && T.sys[k].other === authored[k].other) sameOther = k;
    }
    ok(`${T.LEVELS[i].name}: the runtime system is its own array`, !sameArr);
    ok(`${T.LEVELS[i].name}: and its own bodies`, sameBody < 0,
       sameBody >= 0 ? authored[sameBody].n + " shared by reference" : "");
    if(authored.some(b => b.other))
      ok(`${T.LEVELS[i].name}: and its own far side blocks`, sameOther < 0,
         sameOther >= 0 ? authored[sameOther].n + ".other shared by reference" : "");
  }

  // and the behavioural half, on the only system where an inversion moves a
  // body far enough for a shared reference to be visible in the level data
  const before = JSON.stringify(T.LEVELS);
  let flipped = false;
  for(let k = 1; k <= 60 && !flipped; k++){
    trial(T, 7, k * 0.2);
    if(T.inversions > 0) flipped = true;
  }
  ok("Open deck can be flipped, which is what makes the next check mean anything", flipped);
  ok("LEVELS data never mutated across all runs", JSON.stringify(T.LEVELS) === before);
}

console.log("\n[5] unreleased run times out, not hangs");
{
  T.loadLevel(0); T.startSpin(); T.holding = false; // idle throttle, never release
  let guard = 0;
  while(T.phase === "spin" && guard++ < 34 * 120 + 200) T.step();
  ok("idle spin ends by RUN_LIMIT", T.phase !== "spin", "phase=" + T.phase);
}

console.log("\n[6] camera: the deck is framed for aiming, then pulls out (D12)");
{
  // The owner's standing complaint was that the deck is unreadably small while
  // aiming. These checks encode the fix: spin frames the DECK, flight frames the
  // SYSTEM, and the change between them is animated rather than instant.
  T.W = 390; T.H = 780;
  T.loadLevel(0); T.startSpin(); T.holding = true;
  for(let k = 0; k < 120; k++) T.step();          // 1 s of spin-up
  const sSpin = T.camScale ? T.camScale() : 0;
  const deckPx = 2 * 100 * sSpin;                  // DECK_R = 100 world units
  ok("spin frames the deck at 60% or more of the short screen dimension",
     deckPx >= 0.60 * Math.min(T.W, T.H),
     `deck=${deckPx.toFixed(0)}px of ${Math.min(T.W, T.H)}px`);

  T.doRelease("test");
  const sFlight = T.camScale ? T.camScale() : 0;
  ok("flight frames the whole system, far wider than the aiming view",
     sSpin >= 3 * sFlight,
     `spin=${sSpin.toFixed(3)} flight=${sFlight.toFixed(3)} ratio=${(sFlight ? sSpin / sFlight : 0).toFixed(2)}`);

  // The pull-out is a lerp, not a cut: partway through it must be strictly
  // between the two framings, and it must actually arrive.
  if(!T.camUpdate){
    ok("camera exposes an animated update (camUpdate)", false, "camUpdate not defined");
  } else {
    T.loadLevel(0); T.startSpin(); T.holding = true;
    for(let k = 0; k < 120; k++) T.step();
    for(let k = 0; k < 60; k++) T.camUpdate(1 / 60);   // settle on the near framing
    const near = T.camScale();
    T.doRelease("test");
    const wide = sFlight;                              // the system framing it must reach
    T.camUpdate(1 / 60);
    const first = T.camScale();
    ok("pull-out is animated, not an instant cut",
       first < near && first > wide,
       `near=${near.toFixed(3)} afterOneFrame=${first.toFixed(3)} wide=${wide.toFixed(3)}`);
    for(let k = 0; k < 120; k++) T.camUpdate(1 / 60); // 2 s
    const settled = T.camScale();
    ok("pull-out arrives at the system framing within 2 s",
       Math.abs(settled - wide) / wide < 0.03,
       `settled=${settled.toFixed(4)} wide=${wide.toFixed(4)}`);
  }
}

console.log("\n[7] saving survives a second tab (T2)");
{
  // The old version had the other tab write BEFORE writeSave's first read, so
  // the foreign data was simply what readSave returned and no merge was ever
  // exercised: removing the max, removing the re-read, or dropping the medal OR
  // each passed on its own, and only the pair failed. A real second tab writes
  // while we are mid-write, so the write is injected BETWEEN writeSave's first
  // read and its re-read, which is the only window where the merge matters.
  const SAVE = "tangent.save.v4";
  const realGet = T.store.getItem;
  const duringWrite = (payload, fn) => {
    let armed = true;
    T.store.getItem = function(k){
      const v = realGet.call(T.store, k);
      if(armed && String(k) === SAVE){
        armed = false;
        if(payload === null) T.store.removeItem(SAVE);   // the other tab pressed Start over
        else T.store.setItem(SAVE, payload);
      }
      return v;
    };
    try { fn(); } finally { T.store.getItem = realGet; }
    return armed;                       // false means the injection really landed
  };
  const other = o => JSON.stringify({ v: 4, lv: { 0: Object.assign(
    { best: 0, cleared: 0, gates: 0, thrift: 0 }, o) }, tutor: {}, opt: {} });

  T.store.clear();
  T.recordResult(0, { score: 1000, cleared: true, gatesOK: true, thrift: false });
  ok("a result is recorded", T.lvState(0).best === 1000, "best=" + T.lvState(0).best);

  // 1. the other tab banks a better run and a medal we do not have, mid-write
  const landed = duringWrite(other({ best: 5000, cleared: 1, gates: 1, thrift: 1 }), () => {
    T.recordResult(0, { score: 20, cleared: false, gatesOK: false, thrift: false });
  });
  ok("the second tab really did write inside our write", landed === false);
  let st = T.lvState(0);
  ok("a worse run written over a better one from another tab does not lower the best",
     st.best === 5000, "best=" + st.best);
  ok("and does not erase the medal that tab earned", st.thrift === 1, "thrift=" + st.thrift);

  // 2. the same again but OUR run is the better one: the max has to work in
  // both directions, or a second tab silently caps everyone's score
  T.store.clear();
  T.recordResult(0, { score: 100, cleared: true, gatesOK: true, thrift: true });
  duringWrite(other({ best: 200, cleared: 1, gates: 0, thrift: 0 }), () => {
    T.recordResult(0, { score: 9000, cleared: true, gatesOK: true, thrift: false });
  });
  st = T.lvState(0);
  ok("our better run survives a weaker write from the other tab", st.best === 9000,
     "best=" + st.best);
  ok("and OUR medal survives a tab that never earned it", st.thrift === 1,
     "thrift=" + st.thrift);
  ok("while the other tab's medal is picked up too", st.gates === 1, "gates=" + st.gates);

  // 3. two runs in a row from this tab alone: the best is a maximum, not the
  // last thing written
  T.store.clear();
  T.recordResult(0, { score: 4000, cleared: true, gatesOK: true, thrift: true });
  T.recordResult(0, { score: 7, cleared: false, gatesOK: false, thrift: false });
  st = T.lvState(0);
  ok("a worse later run from this tab does not lower the best", st.best === 4000,
     "best=" + st.best);
  ok("nor drop a medal it did not earn this time", st.thrift === 1, "thrift=" + st.thrift);

  // 4. the other tab presses Start over WHILE we are writing. recordResult's own
  // max is otherwise dead code, because writeSave re-reads and merges against
  // the pre-write state which always rescues it; the one case it does not is a
  // foreign wipe, and Start over is a button in the settings sheet.
  T.store.clear();
  T.recordResult(0, { score: 4000, cleared: true, gatesOK: true, thrift: true });
  duringWrite(null, () => {
    T.recordResult(0, { score: 7, cleared: false, gatesOK: false, thrift: false });
  });
  st = T.lvState(0);
  ok("a run in progress keeps its own best when the other tab wipes the save",
     st.best === 4000, "best=" + st.best);

  // 5. scores from the old v3 key are carried across rather than dropped
  T.store.clear();
  T.store.setItem("tangent.best.v3", JSON.stringify({ 2: 777 }));
  ok("old v3 scores are carried into the new save", T.lvState(2).best === 777,
     "best=" + T.lvState(2).best);
}

console.log("\n[8] progression opens one system at a time (T2)");
{
  T.store.clear();
  ok("a fresh profile can only open the first system", T.unlockedThrough() === 0, "unlocked=" + T.unlockedThrough());
  T.recordResult(0, { score: 100, cleared: true, gatesOK: true });
  ok("clearing the first system opens the second", T.unlockedThrough() === 1, "unlocked=" + T.unlockedThrough());
  T.recordResult(1, { score: 100, cleared: false, gatesOK: false });
  ok("landing without clearing does not open the next", T.unlockedThrough() === 1, "unlocked=" + T.unlockedThrough());
}

console.log("\n[9] the tutorial teaches, once, in the order the player needs it (T2)");
{
  T.store.clear(); T.coachSeen = {};
  T.loadLevel(1); T.startSpin();                 // level 2, the one with a gate
  T.everHeld = false;
  ok("first beat asks for the throttle", T.coachBeat(null) === "hold", T.coachBeat(null));
  T.everHeld = true;
  ok("second beat points at the predicted line", T.coachBeat(null) === "line", T.coachBeat(null));
  T.coachSeen = { hold: 1, line: 1 };
  T.holding = true;
  let sawGate = false, sawLetgo = false, guard = 0;
  while(T.phase === "spin" && guard++ < 34 * 120){
    T.step();
    const b = T.coachBeat(T.cachedPredict());
    // the gate beat must arrive BEFORE the let-go beat, or the player is told
    // to release on a shot that cannot clear the level
    if(b === "gate"){ sawGate = true; T.coachSeen = { hold: 1, line: 1, gate: 1 }; }
    if(b === "letgo"){ sawLetgo = true; break; }
  }
  ok("it warns about the uncrossed gate before saying let go", sawGate);
  ok("it says let go once the gate is crossed and the shot lands", sawLetgo);
  ok("gate really was crossed by then", T.gatesHit.every(Boolean));
  // and every beat retires once read
  T.coachSeen = {}; T.everHeld = false;
  for(let k = 0; k < 200; k++) T.coachTick(1 / 60, null);   // 3.3 s, past COACH_READ
  ok("a beat retires after it has been on screen long enough", T.coachSeen.hold === 1);
  ok("a retired beat is written to the profile", (T.readSave().tutor || {}).hold === 1);
}

console.log("\n[10] the taught strategy is enough to get in (T2 acceptance)");
{
  // Exactly what the beats say: hold, wait for every gate, let go on "lands".
  // If this fails, the tutorial is teaching something that does not work.
  //
  // It used to report reached=4 while system 4 FAILED inside it, because
  // startSpin never reset lastOutcome, so a system the bot never released on
  // inherited the previous system's "land" and counted as cleared. startSpin
  // clears it now, and this reports which system stopped the bot rather than
  // only how far it got.
  T.store.clear();
  T.W = 390; T.H = 780;
  let reached = 1, stoppedBy = null;
  for(let i = 0; i < 6; i++){
    T.loadLevel(i); T.startSpin(); T.holding = true;
    ok(`system ${i + 1} starts with no result carried over from the last run`,
       T.lastOutcome === null, "lastOutcome=" + T.lastOutcome);
    let t = 0, released = false;
    while(T.phase === "spin" && t < 34 * 120){
      T.step(); t++;
      const pr = T.cachedPredict();
      if(pr && pr.outcome === "land" && T.gatesHit.every(Boolean) && t > 20){
        T.doRelease("bot"); released = true; break;
      }
    }
    let g = 0;
    while((T.phase === "flight" || T.phase === "invert") && g++ < 30000) T.step();
    const gatesOK = T.gatesHit.every(Boolean);
    if(!(released && T.lastOutcome === "land" && gatesOK)){
      stoppedBy = `system ${i + 1} ${T.LEVELS[i].name}: released=${released} ` +
                  `outcome=${T.lastOutcome} gates=${T.gatesHit.filter(Boolean).length}/${T.gatesHit.length}`;
      break;
    }
    reached = i + 2;
  }
  // The gate is "clears system 4", not "reaches system 4". Reaching it only
  // means systems 1 to 3 were cleared, which a broken system 4 still satisfies:
  // measured against a mutant that gives system 4 an extra gate at r20 the
  // taught strategy cannot reach, `reached >= 4` stayed GREEN. System 4 being
  // clearable with an empty deck is the whole result of R2, so this asserts it.
  ok(`the taught strategy clears system 4, which is the R2 result (reached ${reached})`,
     reached >= 5, stoppedBy || "reached system " + reached);
}

console.log("\n[11] the drawn line is the run (D2, the law this project cannot bend)");
{
  // The predictor and the live flight must be the same arithmetic. They were
  // not: prediction stepped at 1/60 while flight stepped at 1/120, so Euler
  // walked two different trajectories and the dashed line was a near miss of
  // the run rather than the run itself.
  //
  // Scored PER LEVEL as well as overall. An aggregate hides a single bad
  // system: measured independently, one build sat at 97.8% overall while one
  // level was at 85%, and a 95% aggregate gate would have called that fine.
  const norm = o => (o == null ? "lost" : o);
  let checked = 0, agreed = 0, worst = null;
  const misses = [];
  for(let i = 0; i < T.LEVELS.length; i++){
    let n = 0, ok_ = 0;
    for(let k = 3; k <= 39; k += 4){
      T.loadLevel(i); T.startSpin(); T.holding = true;
      for(let s = 0; s < k * 20 && T.phase === "spin"; s++) T.step();
      if(T.phase !== "spin") continue;
      const said = norm((T.cachedPredict() || {}).outcome);
      T.doRelease("d2");
      let g = 0;
      while((T.phase === "flight" || T.phase === "invert") && g++ < 40000) T.step();
      const got = norm(T.lastOutcome);
      n++;
      // a predicted "invert" means it falls in; the run continues past the
      // hole, so anything after an inversion agrees about the fall
      if(said === got || (said === "invert" && T.inversions > 0)) ok_++;
      else misses.push(`${T.LEVELS[i].name}@${(k * 20 / 120).toFixed(1)}s said ${said} got ${got}`);
    }
    checked += n; agreed += ok_;
    const pc = n ? ok_ / n : 1;
    if(worst === null || pc < worst.pc) worst = { pc: pc, name: T.LEVELS[i].name, n: n, ok: ok_ };
  }
  const pct = checked ? (agreed / checked) * 100 : 0;
  ok(`the prediction matches the run it produces (${agreed}/${checked}, ${pct.toFixed(1)}%)`,
     pct >= 95, misses.slice(0, 4).join(" | "));
  ok(`no single system is dishonest (worst: ${worst.name} ${worst.ok}/${worst.n})`,
     worst.pc >= 0.9, misses.filter(m => m.indexOf(worst.name) === 0).slice(0, 3).join(" | "));
}

console.log("\n[12] the build layer is wired, and a flip does not poison the next build");
{
  // Nothing in this suite had ever placed a part, so rails, bumpers, brakes,
  // boosters, part mass and the imbalance failure were all unexecuted code.
  const runTo = (i, t) => {
    T.startSpin(); T.holding = true;
    for(let s = 0; s < t * 120 && T.phase === "spin"; s++) T.step();
    if(T.phase === "spin") T.doRelease("parts");
    let g = 0;
    while((T.phase === "flight" || T.phase === "invert") && g++ < 30000) T.step();
    return T.ball ? { x: T.ball.x, y: T.ball.y, out: T.lastOutcome } : null;
  };
  T.loadLevel(0);
  const bare = runTo(0, 2.0);
  T.loadLevel(0);
  T.parts.push({ type: "bumper", x: 44, y: 0 });
  T.parts.push({ type: "bumper", x: -44, y: 0 });          // balanced, so it is the
  const withParts = runTo(0, 2.0);                          // physics under test, not the tear-apart
  ok("a part on the deck changes where the ball ends up",
     !!bare && !!withParts && (Math.abs(bare.x - withParts.x) + Math.abs(bare.y - withParts.y)) > 1,
     `bare ${bare && bare.x.toFixed(1)},${bare && bare.y.toFixed(1)} vs ${withParts && withParts.x.toFixed(1)},${withParts && withParts.y.toFixed(1)}`);

  T.loadLevel(0);
  for(let k = 0; k < 4; k++) T.parts.push({ type: "rail", x: 55, y: -20 + k * 12, x2: 88, y2: -20 + k * 12 });
  T.startSpin(); T.holding = true;
  let g = 0, tore = false;
  while(T.phase === "spin" && g++ < 34 * 120){ T.step(); if(T.phase !== "spin"){ tore = true; break; } }
  ok("a deck loaded all down one side tears itself apart", tore && T.phase === "done", "phase=" + T.phase);
  ok("a run that fails reports its own outcome, not the last one",
     T.lastOutcome === "failed", "lastOutcome=" + T.lastOutcome);

  // and coming back from a run that went through a hole
  T.loadLevel(5);
  let inverted = false;
  for(let k = 1; k <= 40 && !inverted; k++){
    trial(T, 5, k * 0.3);
    if(T.inversions > 0) inverted = true;
  }
  ok("reached an inverted state to test the return", inverted);
  T.backToBuild();
  ok("rebuilding after a flip puts the world back the near way up", T.invAmt === 0, "invAmt=" + T.invAmt);
  ok("rebuilding after a flip puts the deck back at the origin",
     T.deckPos[0] === 0 && T.deckPos[1] === 0, "deckPos=" + T.deckPos);
  ok("rebuilding clears the gates lit by the last run", T.gatesHit.every(g2 => !g2));
}

console.log("\n[13] the verdict tells the truth about clearing, not just landing");
{
  // The readout, the Launch button, the shot marker and the drawn line all
  // said "lands" in green on a shot that settles as "Landed, but short",
  // because the prediction knows about bodies and nothing about gates.
  if(!T.verdict){ ok("the game exposes one verdict for every surface", false, "verdict not defined"); }
  else {
    T.loadLevel(1); T.startSpin(); T.holding = true;   // system 2, one gate
    let sawShort = false, sawClears = false, g = 0;
    while(T.phase === "spin" && g++ < 34 * 120){
      T.step();
      const v = T.verdict(T.cachedPredict());
      const left = T.gatesHit.some(x => !x);
      if(v.key === "clears" && left) break;             // would be the old lie
      if(v.key === "short"){ sawShort = true; ok_short = v; }
      if(v.key === "clears" && !left){ sawClears = true; break; }
    }
    ok("a landing shot with the gate still open reads as short, not clear", sawShort);
    ok("it reads as clearing once the gate is crossed", sawClears);
    ok("short and clear are not the same colour",
       !ok_short || ok_short.col !== "#6FCF97", ok_short && ok_short.col);
  }
}

console.log("\n[14] the runtime system owns its own data");
{
  // LEVELS is the authored record and a run must never be able to edit it.
  // `sys` was a one level spread, so each hole's far side block was shared by
  // reference and sideStyle pointed straight at the level.
  const hole = T.LEVELS[5].bodies.find(x => x.hole);
  const before = hole.other.gravMul;
  T.loadLevel(5); T.startSpin();
  const live = T.sys.find(x => x.hole);
  ok("the runtime hole is not the authored hole", live !== hole);
  ok("its far side block is not the authored one", live.other !== hole.other,
     "shared by reference");
  live.other.gravMul = 99;                       // what a runtime tweak would do
  ok("editing the runtime copy does not edit the level",
     hole.other.gravMul === before, `level now ${hole.other.gravMul}`);
  live.other.gravMul = before;
}

console.log("\n[15] the build phase shows the track it is asking you to change");
{
  // You were being asked to place parts to route a ball whose start and path
  // were both invisible. The ghost runs the real deck integrator on a scratch
  // state, so it must react to a part exactly as the run will.
  T.loadLevel(1);
  T.ghost = null; T.buildGhost();
  const bare = T.ghost.map(q => [Math.round(q[0]), Math.round(q[1])]);
  ok("a track is computed for the build phase", bare.length > 50, "points=" + bare.length);
  ok("it starts where the ball starts", Math.abs(Math.hypot(bare[0][0], bare[0][1]) - 36.6) < 2,
     "r0=" + Math.hypot(bare[0][0], bare[0][1]).toFixed(1));
  // a part placed ON the track must change it; one placed far away must not
  const on = T.ghost[90];
  T.parts.push({ type: "bumper", x: on[0], y: on[1] });
  T.ghost = null; T.buildGhost();
  const bumped = T.ghost.map(q => [Math.round(q[0]), Math.round(q[1])]);
  let moved = 0;
  for(let i = 0; i < Math.min(bare.length, bumped.length); i++)
    if(bare[i][0] !== bumped[i][0] || bare[i][1] !== bumped[i][1]) moved++;
  ok("a part on the track visibly changes it", moved > 20, "points moved=" + moved);
  ok("computing it does not shake the screen or disturb the run",
     T.phase === "build", "phase=" + T.phase);
}

console.log("\n[16] which way the ball walks is a question about the throttle");
{
  // This block used to assert a law: "surface drag pulls the ball toward deck
  // speed FROM BELOW and never past it, so in the deck frame it only ever walks
  // one way, and only a vane can change that." A level was built on it and a
  // bare deck cleared that level ninety six ways. The law is real only while
  // the deck is ACCELERATING. Coasting, the deck slows under the ball and the
  // ball leads. The old check never saw it because it held the throttle for the
  // whole run, and its bumper case placed bumpers at (30,0) where the ball
  // starts INSIDE one (start r 36.6, bumper collision radius 11.9, distance
  // 6.6), so the bumper never struck and "a bumper does not lead" passed for a
  // reason that had nothing to do with bumpers.
  const rot = (x, y, a) => { const c = Math.cos(a), sn = Math.sin(a); return [x * c - y * sn, x * sn + y * c]; };
  // lead = the ball's tangential speed minus the deck surface speed under it
  const run = (parts, prog, secs) => {
    T.loadLevel(3);
    for(const p of parts) T.parts.push(Object.assign({}, p));
    T.startSpin();
    const lead = [], inZone = [], track = [];
    for(let s = 0; s < secs * 120 && T.phase === "spin"; s++){
      T.holding = prog(s); T.step();
      if(T.phase !== "spin") break;
      const b = T.ball, r = Math.hypot(b.x, b.y) || 1;
      lead.push((-b.y / r) * b.vx + (b.x / r) * b.vy - T.deck.omega * r);
      const L = rot(b.x, b.y, -T.deck.theta);
      inZone.push(parts.some(p => p.type !== "rail" && Math.hypot(L[0] - p.x, L[1] - p.y) < 13));
      track.push(L);
    }
    return { lead: lead, inZone: inZone, track: track, peak: Math.max.apply(null, lead) };
  };
  const HOLD = () => true, HOLD4 = s => s < 4 * 120;

  // (a) the half of the old law that is true
  const bare = run([], HOLD, 30);
  ok("a bare deck under hold never gets the ball ahead of the surface",
     bare.peak < 1, `peak lead=${bare.peak.toFixed(2)} over ${bare.lead.length} steps`);

  // (b) the half that is not, and it needs no parts at all
  const coasted = run([], HOLD4, 12);
  const aheadSteps = coasted.lead.filter(v => v > 1).length;
  ok("a bare deck coasting from a held spin does, which is what the level was built on being impossible",
     coasted.peak > 8 && aheadSteps > 200,
     `peak lead=${coasted.peak.toFixed(2)}, ${aheadSteps}/${coasted.lead.length} steps ahead`);

  // (c) the vane's mechanism: a push applied on every step inside its own zone,
  // not a peak. Balanced pair so the deck does not tear instead.
  const vaned = run([{ type: "vane", x: 30, y: 0 }, { type: "vane", x: -30, y: 0 }], HOLD, 12);
  let inZ = 0, leadingInZ = 0;
  for(let i = 0; i < vaned.lead.length; i++)
    if(vaned.inZone[i]){ inZ++; if(vaned.lead[i] > 1) leadingInZ++; }
  ok("a vane leads the ball on every step it spends inside the vane",
     inZ >= 10 && leadingInZ === inZ, `${leadingInZ}/${inZ} in-zone steps ahead`);

  // (d) and the correction that must not quietly revert: peak lead never told
  // the parts apart. A bumper placed where the held track actually reaches it
  // throws the ball further ahead than the vane does.
  const pt = bare.track[320];                       // 2.67 s into a bare held run
  const bumped = run([{ type: "bumper", x: pt[0], y: pt[1] },
                      { type: "bumper", x: -pt[0], y: -pt[1] }], HOLD, 12);
  ok("a bumper on the held track leads it MORE than the vane, so peak lead proves nothing",
     bumped.peak > vaned.peak,
     `bumper=${bumped.peak.toFixed(1)} at r${Math.hypot(pt[0], pt[1]).toFixed(0)} vane=${vaned.peak.toFixed(1)}`);
}

console.log("\n[17] the build beat is wired, and today it correctly fires nowhere");
{
  // A system that genuinely cannot be cleared without parts has to say so in
  // the build phase or it reads as the game refusing to advance. "Around the
  // heavy" was marked that way on a measurement that was wrong (see [16] and
  // test/parts.js): a bare deck clears it. Nothing is marked now, so the beat
  // must be silent everywhere — and it must still WORK, or the flag becomes a
  // no-op that the next authored system would trust.
  T.store.clear(); T.coachSeen = {};
  const marked = T.LEVELS.filter(l => l.needsParts).length;
  ok("no system claims to need the deck on a measurement nobody has made", marked === 0,
     marked + " still marked");
  let spoke = null;
  for(let i = 0; i < T.LEVELS.length; i++){
    T.store.clear(); T.coachSeen = {};
    T.loadLevel(i);
    if(T.coachBeat(null) !== null) spoke = T.LEVELS[i].name + " -> " + T.coachBeat(null);
  }
  ok("so the build phase says nothing about parts on any system", spoke === null, spoke);

  // the wiring itself, proven by marking one and putting it straight back
  const before = JSON.stringify(T.LEVELS);
  T.store.clear(); T.coachSeen = {};
  T.loadLevel(3);
  T.lv.needsParts = true;
  ok("a system marked as needing the deck asks for a part", T.coachBeat(null) === "build",
     String(T.coachBeat(null)));
  T.parts.push({ type: "vane", x: 30, y: 0 });
  ok("placing one retires the lesson", T.coachBeat(null) === null, String(T.coachBeat(null)));
  delete T.lv.needsParts;
  ok("and the level is put back exactly as authored", JSON.stringify(T.LEVELS) === before);
}

console.log("\n[18] the search that proves the levels is itself the game");
{
  // Every claim about what a system needs comes out of test/search.js, and it
  // buys its speed by running a spin ONCE and replaying a release from a
  // snapshot rather than re-running the spin per release time. If that replay
  // is not the same arithmetic as playing it through, every solver verdict is
  // a story. So it is checked against the honest re-run rather than assumed.
  const S = require("./search");
  const R = S.makeRunner(T);
  const PR = S.programs();
  ok("the program space covers hold, coast, hold-then-coast and hold-coast-hold",
     PR.length === 173 && PR.some(p => /then coast$/.test(p[0])) && PR.some(p => /coast .*s, hold$/.test(p[0])),
     "programs=" + PR.length);
  // Both halves of the verdict, because they break independently: the OUTCOME
  // comes from the replayed ball state, the CLEARED flag from the gate record
  // carried out of the spin. A first version of this check compared outcomes
  // only and passed against a replay with the throttle restore deleted — true,
  // but only because flight does not read the throttle, so it proved nothing
  // about the half that can actually go wrong.
  const picks = [PR[0], PR[1], PR[20], PR[60], PR[120]];
  let n = 0, agreeOut = 0, agreeClear = 0;
  const bad = [], badC = [];
  for(const lvl of [0, 1, 3, 5, 6]){
    for(const [pn, prog] of picks){
      const snaps = R.spin(lvl, [], prog, 8);
      for(const idx of [20, 60, 100, 140]){
        const sn = snaps[idx];
        if(!sn) continue;
        const replay = R.fly(sn);
        const cleared = sn.all && replay === "land";
        const rerun = R.fullRun(lvl, [], prog, sn.t);
        n++;
        if(replay === rerun.outcome) agreeOut++;
        else bad.push(`${T.LEVELS[lvl].name} "${pn}" @${sn.t.toFixed(2)}s replay=${replay} rerun=${rerun.outcome}`);
        if(cleared === rerun.cleared) agreeClear++;
        else badC.push(`${T.LEVELS[lvl].name} "${pn}" @${sn.t.toFixed(2)}s replay=${cleared} rerun=${rerun.cleared}`);
      }
    }
  }
  ok(`a replayed release lands where the run it replaces lands (${agreeOut}/${n})`,
     n > 60 && agreeOut === n, bad.slice(0, 3).join(" | "));
  ok(`and it clears what the run it replaces clears (${agreeClear}/${n})`,
     n > 60 && agreeClear === n, badC.slice(0, 3).join(" | "));
}

console.log("\n[19] the ghost on the build deck is the run it promises");
{
  // The build phase draws two tracks, held and coasting, so you can see what
  // the parts you are placing will do. The held one was not the held run:
  // trackFor seeded the scratch state with throttle = th (1 for the held
  // track) while a live run starts at TH_FLOOR and relaxes toward it over
  // about 0.7 s, and that head start never washes out — it buys the live ball
  // a permanent phase deficit in its walk around the rim.
  //
  // The level index is deliberately NOT varied: advanceDeck reads only the
  // global `parts`, so bodies and gates cannot enter this number and a loop
  // over levels would be decoration. Parts ARE varied, because they do move it.
  const rot = (x, y, a) => { const c = Math.cos(a), sn = Math.sin(a); return [x * c - y * sn, x * sn + y * c]; };
  // trackFor samples every 4th step of 8*120, in the deck's own frame
  const liveTrack = (parts, hold) => {
    T.loadLevel(1);
    for(const p of parts) T.parts.push(Object.assign({}, p));
    T.startSpin();
    const pts = [];
    for(let i = 0; i < 8 * 120 && T.phase === "spin"; i++){
      T.holding = hold; T.step();
      if(T.phase !== "spin") break;
      if(i % 4 === 0) pts.push(rot(T.ball.x, T.ball.y, -T.deck.theta));
    }
    return pts;
  };
  const worst = (ghost, live) => {
    let m = 0, at = -1;
    const n = Math.min(ghost.length, live.length);
    for(let i = 0; i < n; i++){
      const d = Math.hypot(ghost[i][0] - live[i][0], ghost[i][1] - live[i][1]);
      if(d > m){ m = d; at = i; }
    }
    return { d: m, t: (at * 4 + 1) / 120, n: n };
  };
  for(const set of [{ n: "bare", p: [] },
                    { n: "two bumpers", p: [{ type: "bumper", x: 44, y: 0 }, { type: "bumper", x: -44, y: 0 }] }]){
    T.loadLevel(1);
    for(const p of set.p) T.parts.push(Object.assign({}, p));
    T.ghost = null; T.ghostIdle = null; T.buildGhost();
    const gHeld = T.ghost, gIdle = T.ghostIdle;
    const held = worst(gHeld, liveTrack(set.p, true));
    const idle = worst(gIdle, liveTrack(set.p, false));
    ok(`the held ghost is the held run (${set.n})`, held.n > 200 && held.d < 0.5,
       `worst ${held.d.toFixed(2)} units at t=${held.t.toFixed(2)}s over ${held.n} points`);
    ok(`the coasting ghost is the coasting run (${set.n})`, idle.n > 200 && idle.d < 0.5,
       `worst ${idle.d.toFixed(2)} units at t=${idle.t.toFixed(2)}s over ${idle.n} points`);
  }
}

console.log("\n[20] the tutorial shows once per profile and then never again");
{
  // NOTHING guarded this. coachDone as a no-op: 83/83. init not loading tutor
  // from the profile: 83/83. Deleting the two lines that mark hold and gate
  // done: 83/83. All three because those lines lived in frame(), and the
  // headless suites stub the animation frame, so the render loop never ran and
  // the beats were never marked. They are in step() now, at the sim events
  // themselves, and these checks drive step().
  // Drives the loop the way frame() does: step() at 1/120, and coachTick once
  // per rendered frame at 1/60, because the purely informational "line" beat is
  // the one beat with no sim event to retire it and time is its fallback.
  const play = (i, secs) => {
    T.loadLevel(i); T.startSpin(); T.holding = true;
    for(let k = 0; k < secs * 120 && T.phase === "spin"; k++){
      T.step();
      if(k % 2 === 1) T.coachTick(1 / 60, T.cachedPredict());
    }
  };
  // a fresh profile: holding retires "hold", crossing the gate retires "gate"
  T.store.clear(); T.coachSeen = {};
  play(1, 0.2);
  ok("holding the throttle retires the hold beat", T.coachSeen.hold === 1,
     "coachSeen=" + JSON.stringify(T.coachSeen));
  ok("and it is written to the profile, not only to memory",
     (T.readSave().tutor || {}).hold === 1, JSON.stringify(T.readSave().tutor));
  play(1, 12);
  ok("crossing every gate retires the gate beat", T.coachSeen.gate === 1,
     "gatesHit=" + JSON.stringify(T.gatesHit) + " coachSeen=" + JSON.stringify(T.coachSeen));
  ok("and that is written too", (T.readSave().tutor || {}).gate === 1,
     JSON.stringify(T.readSave().tutor));
  // letting go retires the last one
  T.loadLevel(1); T.startSpin(); T.holding = true;
  for(let k = 0; k < 240 && T.phase === "spin"; k++){
    T.step();
    if(k % 2 === 1) T.coachTick(1 / 60, T.cachedPredict());
  }
  if(T.phase === "spin") T.doRelease("coach");
  ok("letting go retires the letgo beat", T.coachSeen.letgo === 1,
     JSON.stringify(T.coachSeen));

  // the once-per-profile half: a saved profile must silence the beats on the
  // NEXT boot, which is the half that init has to read back
  const saved = T.readSave().tutor;
  ok("the profile now carries every beat the player has been shown",
     saved.hold === 1 && saved.line === 1 && saved.gate === 1 && saved.letgo === 1,
     JSON.stringify(saved));
  T.coachSeen = Object.assign({}, saved);       // what init does on the next boot
  T.loadLevel(1); T.startSpin(); T.everHeld = false;
  ok("a returning profile is not asked to hold the throttle again",
     T.coachBeat(null) !== "hold", String(T.coachBeat(null)));
  T.everHeld = true;
  T.coachSeen = Object.assign({}, saved);
  ok("nor told about the line, the gate or letting go again",
     T.coachBeat(null) !== "line" && T.coachBeat(null) !== "gate" && T.coachBeat(null) !== "letgo",
     String(T.coachBeat(null)));
  // and a wiped profile gets the whole lesson back, which is what Start over is
  T.store.clear(); T.coachSeen = {};
  T.loadLevel(1); T.startSpin(); T.everHeld = false;
  ok("a wiped profile is taught from the beginning again", T.coachBeat(null) === "hold",
     String(T.coachBeat(null)));

  // The half above still cannot see init: setting coachSeen by hand is the test
  // testing itself. So boot a SECOND copy of the game with the profile already
  // in localStorage and ask it what it knows before anything touches it.
  const { load: loadFresh } = require("./harness");
  const prior = JSON.stringify({ v: 4, lv: {}, opt: {},
                                 tutor: { hold: 1, line: 1, gate: 1, letgo: 1 } });
  const boot = loadFresh({ "tangent.save.v4": prior });
  ok("a fresh boot reads the beats it has already shown out of the profile",
     boot.coachSeen && boot.coachSeen.hold === 1 && boot.coachSeen.line === 1
       && boot.coachSeen.gate === 1 && boot.coachSeen.letgo === 1,
     "coachSeen at boot=" + JSON.stringify(boot.coachSeen));
  boot.loadLevel(1); boot.startSpin(); boot.everHeld = false;
  ok("so it says nothing on the first spin of a returning player",
     boot.coachBeat(null) === null, String(boot.coachBeat(null)));
  const virgin = loadFresh();
  virgin.loadLevel(1); virgin.startSpin(); virgin.everHeld = false;
  ok("while a boot with no profile does teach", virgin.coachBeat(null) === "hold",
     String(virgin.coachBeat(null)));
}

console.log("\n[21] the dish has mass, so the first part you place is not a red light");
{
  // Imbalance was the centre of mass of the PARTS ALONE, so one part sat at
  // 100% of its own centre of mass wherever it was: a single bumper near the
  // rim read 0.93 against a tolerance of 0.35 and the button changed to "Spin
  // up anyway" on the player's first ever experiment. Including the deck at
  // the origin is what a real rotor does. M_DECK is the dial and it is
  // Stephen's to turn.
  const imb = parts => {
    T.loadLevel(3);                                  // tol 0.26
    for(const p of parts) T.parts.push(p);
    return T.imbalance();
  };
  const tol = T.LEVELS[3].tol;
  const rim = imb([{ type: "bumper", x: 93, y: 0 }]);
  ok(`one bumper at the rim is within tolerance (${rim.toFixed(3)} of ${tol})`, rim < tol,
     "imbalance=" + rim.toFixed(3));
  // ...and it is still FELT: a rule that reads zero for a lone rim part would
  // pass this just as well, and would be a different bug. Red against M_DECK=0
  // (the old arithmetic, which reads 0.930) and against a rule that ignores
  // where the part is.
  ok("and it is still felt, not ignored", rim > 0.15 && rim < tol,
     "imbalance=" + rim.toFixed(3));
  ok("a hub part is barely felt at all", imb([{ type: "booster", x: 10, y: 0 }]) < 0.03,
     imb([{ type: "booster", x: 10, y: 0 }]).toFixed(3));
  ok("opposite pairs still cancel exactly",
     imb([{ type: "bumper", x: 93, y: 0 }, { type: "bumper", x: -93, y: 0 }]) === 0);
  const longRail = imb([{ type: "rail", x: 82, y: -30, x2: 82, y2: 30 }]);
  ok(`a long rail at the rim still fails, which keeps the rule real (${longRail.toFixed(3)})`,
     longRail > tol, "imbalance=" + longRail.toFixed(3));
  ok("an empty deck is perfectly balanced", imb([]) === 0);
  // the failure it exists to cause must still happen
  T.loadLevel(0);
  for(let k = 0; k < 4; k++) T.parts.push({ type: "rail", x: 55, y: -20 + k * 12, x2: 88, y2: -20 + k * 12 });
  ok(`a deck loaded all down one side is still over tolerance (${T.imbalance().toFixed(3)} of ${T.LEVELS[0].tol})`,
     T.imbalance() > T.LEVELS[0].tol, T.imbalance().toFixed(3));
}

console.log("\n[22] the far side is unpredicted, but the door is not");
{
  // D2 says the drawn line stops at the hole and the far side stays a mystery,
  // and that is kept. D8 fixes one thing about it exactly: the ball comes back
  // out ON the horizon ring, at the bearing it went in, heading straight
  // outward. Drawing that point costs no prediction and turns "falls in" from
  // a shrug into a bearing you can aim. This asserts the mark is where the ball
  // really comes out, using the game's own entryBearing rather than a copy of
  // its arithmetic in the test.
  if(!T.entryBearing){ ok("the game exposes the entry bearing", false, "entryBearing not defined"); }
  else {
    let n = 0, close = 0, outward = 0, worst = 0, seen = null;
    for(let t = 0.2; t <= 12.0001; t += 0.1){
      T.loadLevel(5); T.startSpin(); T.holding = true;
      for(let k = 0; k < t * 120 && T.phase === "spin"; k++) T.step();
      if(T.phase !== "spin") break;
      const pr = T.cachedPredict();
      if(!pr || pr.outcome !== "invert") continue;
      const E = T.entryBearing(pr.path[pr.path.length - 1]);
      if(!E) continue;
      T.doRelease("d8");
      const before = T.inversions;
      let g = 0;
      while((T.phase === "flight" || T.phase === "invert") && g++ < 40000){
        T.step(); if(T.inversions > before) break;
      }
      if(T.inversions === before) continue;      // predicted a fall that did not happen
      n++;
      const d = Math.hypot(T.ball.x - E.x, T.ball.y - E.y);
      worst = Math.max(worst, d);
      if(d < 3) close++; else if(!seen) seen = `t=${t.toFixed(1)}s gap ${d.toFixed(1)}u`;
      if(T.ball.vx * Math.cos(E.a) + T.ball.vy * Math.sin(E.a) > 0) outward++;
    }
    ok(`the readout says "falls in" on shots that do (${n} of them)`, n >= 20, "n=" + n);
    ok(`the mark is where the ball comes back out (worst ${worst.toFixed(2)} units, ${close}/${n})`,
       n > 0 && close === n, seen);
    ok(`and it comes out heading outward, which is what makes it aimable (${outward}/${n})`,
       n > 0 && outward === n);
  }
}

console.log("\n[23] a new hand's first flight, and an old save that sees none of it");
{
  const N = load();
  ok("an empty store boots as a new hand on the first flight", N.newHand && N.first);
  ok("with one part to touch, and no Erase until there is one to erase", N.toolsOpen().join() === "rail", N.toolsOpen().join());
  N.parts.push({ type: "rail", x: 30, y: 0, x2: 30, y2: 20 });
  ok("the first part placed brings Erase in", N.toolsOpen().join() === "rail,erase", N.toolsOpen().join());
  // deck and target both inside the picture, build and spin, phone and small phone
  for(const [w, h] of [[390, 844], [360, 640]]){
    N.W = w; N.H = h; N.loadLevel(0);
    for(const ph of ["build", "spin"]){
      if(ph === "spin") N.startSpin();
      N.camSnap();
      const s = N.camScale(), o = N.camOrigin(), t = N.targetBody();
      const in_ = (x, y, r) => o[0] + (x - r) * s >= 0 && o[0] + (x + r) * s <= w && o[1] + (y - r) * s >= 0 && o[1] + (y + r) * s <= h;
      ok(`${w}x${h} ${ph}: the deck and ${t.n} are both in sight`, in_(0, 0, 100) && in_(t.x, t.y, t.r),
         `scale ${s.toFixed(2)} origin ${o.map(v => v.toFixed(0))}`);
    }
  }
  // a Launch tapped at any moment without holding lands: the clumsy first win
  let land = 0, n = 0;
  for(let t = 0.1; t < 12; t += 0.4){
    N.loadLevel(0); N.startSpin(); N.holding = false;
    for(let k = 0; k < t * 120; k++) N.step();
    N.doRelease("t"); let g = 0;
    while(N.phase === "flight" && g++ < 20000) N.step();
    n++; if(N.lastOutcome === "land") land++;
    if(n === 1){
      ok("landing it opens the second part", N.toolsOpen().join() === "rail,brake", N.toolsOpen().join());
      ok("the first flight leaves the coaching for the system that needs it", !N.coachSeen.letgo && !N.coachSeen.hold);
      ok("the mark is in the save", N.readSave().tutor.hand === 1);
      N.loadLevel(0);
      ok("and the first flight is over for good", !N.first);
    }
  }
  ok(`a tap on Launch at any moment lands it (${land} of ${n})`, land === n);
  const seedOf = o => ({ "tangent.save.v4": JSON.stringify(o) });
  const again = load(seedOf(N.readSave()));
  ok("a new hand who comes back keeps the parts met so far", again.newHand && !again.first && again.toolsOpen().join() === "rail,brake", again.toolsOpen().join());
  const all = {}; for(let i = 0; i < 4; i++) all[i] = { best: 1, cleared: 1 };
  ok("four systems cleared is every part", load(seedOf({ v: 4, lv: all, tutor: { hand: 1 }, opt: {} })).toolsOpen().join() === "rail,bumper,brake,booster,vane");
  // saves made by the build before this one, from barely started to the oldest key
  for(const [name, seed] of [["that only ever held the throttle", seedOf({ v: 4, lv: {}, tutor: { hold: 1 }, opt: {} })],
                             ["with a system cleared", seedOf({ v: 4, lv: { 0: { best: 3000, cleared: 1, gates: 1, thrift: 1 } }, tutor: {}, opt: {} })],
                             ["under the old v3 key", { "tangent.best.v3": JSON.stringify({ 0: 2100 }) }]]){
    const O = load(seed);
    ok(`an old save ${name} has all six tools and no first flight`, !O.newHand && !O.first && O.toolsOpen().length === 6);
    O.recordResult(0, { score: 10 });
    ok("  and playing on does not mark it as new", !O.readSave().tutor.hand);
  }
}
{
  // the miss says which side, in words; the picture is drawn from the same point
  const N = load(); N.newHand = false;
  const sides = new Set();
  let wait = 0, late = 0;
  for(let t = 0.7; t < 9; t += 0.2){
    N.loadLevel(0); N.startSpin(); N.holding = true;
    for(let k = 0; k < t * 120; k++) N.step();
    N.doRelease("t"); let g = 0;
    const pr = N.cachedPredict();
    while(N.phase === "flight" && g++ < 20000) N.step();
    if(N.lastOutcome === "lost"){ sides.add(N.missSide(N.targetBody())); wait = Math.max(wait, g / 120); if(g / 120 > 9.1) late++;
      if(pr.outcome && pr.outcome !== "lost") late = 99; }
  }
  ok(`a miss is over soon after its closest pass, and only a miss is cut short (longest ${wait.toFixed(1)} s, ${late} over nine)`, sides.size > 0 && late === 0, "late=" + late);
  ok(`a miss names the side it went by (${[...sides].join(" ")})`, sides.size >= 2 && [...sides].every(s => /left of|right of|above|below|away from/.test(s)));
}

console.log("\n[24] system two: a new one, and the first one for whoever cleared it");
{
  const two = (lv1, tutor) => load({ "tangent.save.v4": JSON.stringify({ v: 4, lv: { 0: { best: 3000, cleared: 1 }, 1: lv1 }, tutor: tutor || {}, opt: {} }) });
  const kell = O => { O.loadLevel(1); return O.lv.bodies[0].x + "," + O.lv.bodies[0].y + " r" + O.lv.bodies[0].r + " gate " + O.lv.gates[0].r; };
  const WAS = "-340,300 r28 gate 66", NOW = "-300,265 r44 gate 72";
  const old = two({ best: 4321, cleared: 1, gates: 1, thrift: 1 });
  ok("a save that cleared it opens the one it cleared", kell(old) === WAS && !old.lv.linger, kell(old));
  ok("  with its record", old.lvState(1).best === 4321 && old.lvState(1).cleared === 1);
  old.recordResult(1, { score: 5000, cleared: true, gatesOK: true });
  ok("  and clearing it again leaves it as it is, with the better score", kell(old) === WAS && old.lvState(1).best === 5000, kell(old));
  const v3 = load({ "tangent.best.v3": JSON.stringify({ 0: 2100, 1: 3900 }) });
  ok("the oldest key with a clear on it does too", kell(v3) === WAS && v3.lvState(1).best === 3900, kell(v3));
  const tried = two({ best: 500, cleared: 0 });
  ok("a save that only grazed it gets the new one, and keeps its 500", kell(tried) === NOW && tried.lvState(1).best === 500, kell(tried));
  tried.recordResult(1, { score: 4000, cleared: true, gatesOK: true });
  ok("  and once cleared, the new one stays", kell(tried) === NOW && tried.readSave().tutor.two === 1, kell(tried));
  ok("a new hand gets the new one", kell(load()) === NOW);
}

console.log("\n[25] the later systems that slow down: the first one for whoever cleared it");
{
  // where everything was, read off the build of 2026-12-08
  const WAS = {
    2: ["three", "gate 50,-0.55,28 Ash 60,-250,27,1100000 Orin 210,-580,28,6800000"],
    3: ["four", "gate 70,-1.15,28 Bell -250,-210,34,3400000 Wren -580,170,28,5700000"],
    4: ["five", "gate 44,-0.2,26 gate 92,-2.45,26 Cair -290,-300,22,420000 Dov 300,-300,22,420000 Halo 150,-470,28,6800000"],
  };
  const all = {}; for(let k = 0; k < 7; k++) all[k] = { best: 3000 + k, cleared: 1, gates: 1, thrift: 1 };
  const seed = s => ({ "tangent.save.v4": JSON.stringify(s) });
  const place = (O, i) => { O.loadLevel(i); return O.lv.gates.map(g => `gate ${g.r},${g.a},${g.w}`).concat(O.lv.bodies.map(b => `${b.n} ${b.x},${b.y},${b.r},${b.m}`)).join(" "); };
  const old = load(seed({ v: 4, lv: all, tutor: {}, opt: {} })), fresh = load();
  for(const i in WAS){
    const [mark, was] = WAS[i], k = +i, n = k + 1;
    ok(`a save that cleared system ${n} opens the one it cleared, with its record`, place(old, k) === was && !old.lv.linger && old.lvState(k).best === 3000 + k, place(old, k));
    old.recordResult(k, { score: 5000, cleared: true, gatesOK: true });
    ok("  and clearing it again leaves it as it is", place(old, k) === was && old.lvState(k).best === 5000 && !old.readSave().tutor[mark]);
    const before = {}; for(let j = 0; j < k; j++) before[j] = all[j];
    const mid = load(seed({ v: 4, lv: Object.assign({ [k]: { best: 500, cleared: 0 } }, before), tutor: {}, opt: {} }));
    const now = place(mid, k);
    ok(`a save in the middle of ${n} gets the one that slows down, and keeps its 500`, mid.lv.linger > 1 && mid.lvState(k).best === 500 && now === place(fresh, k));
    mid.recordResult(k, { score: 4000, cleared: true, gatesOK: true });
    ok("  and once cleared, that one stays", place(mid, k) === now && mid.lv.linger > 1 && mid.readSave().tutor[mark] === 1);
    if(k > 2) ok("  while system three, cleared before, is as it was", place(mid, 2) === WAS[2][1]);
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
