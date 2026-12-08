// TANGENT: how long is the right moment, in the PLAYER's seconds? (2026-12-08)
//
// sweep.js, solve.js and search.js count deck time. System two slows the deck while
// the shot clears, so its windows have to be read off the clock on the wall: this
// turns the game's own frame() by hand, one screen frame at a time, and writes down
// how long the line stays green while the throttle is held.
//
// Then a clumsy holder: waits, holds, and lets go up to 0.4 s before or after the
// line first turns green. A missed try is followed by another, three at most.
//
//   node test/hold.js            system two, the gates below
//   node test/hold.js all        the same table for systems two to seven, no gates
const { load } = require("./harness");
const T = load(); T.W = 390; T.H = 780; T.noDraw();   // the clock is the test, not the paint
const ALL = process.argv[2] === "all";
let now = 1000, fps = 60;
const tick = () => { now += 1000 / fps; T.frame(now); };
function start(i, wait){
  T.loadLevel(i); T.startSpin(); T.holding = false;
  for(let t = 0; t < wait; t += 1 / fps) tick();
  T.holding = true;
}
const green = () => T.phase === "spin" && T.verdict(T.cachedPredict()).key === "clears";
function windows(i, wait, secs){
  start(i, wait);
  const t0 = now, out = []; let cur = null;
  while(T.phase === "spin" && now - t0 < secs * 1000){
    tick();
    const t = (now - t0) / 1000;
    if(green()){ if(!cur){ cur = { from: t, to: t }; out.push(cur); } cur.to = t; } else cur = null;
  }
  if(cur) out.pop();                               // still green when we stopped looking
  return out.map(w => ({ from: w.from, w: w.to - w.from + 1 / fps }));
}
const show = w => w.map(x => `${x.from.toFixed(2)} (${x.w.toFixed(2)})`).join("  ");
let fail = 0;
const ok = (name, good, extra) => { if(!good) fail++; console.log(`  ${good ? "ok  " : "FAIL"} ${name}${extra ? " (" + extra + ")" : ""}`); };

if(ALL){
  for(let i = 1; i < 7; i++){
    let all = [];
    for(let w = 0; w < 6; w += 0.5) all = all.concat(windows(i, w, 14).map(x => x.w));
    all.sort((a, b) => a - b);
    console.log(`${i + 1} ${T.LEVELS[i].name.padEnd(17)} held from the start: ${show(windows(i, 0, 14)) || "none"}`);
    console.log(`  ${"".padEnd(17)} 12 waits of 0 to 5.5 s: ${all.length} windows, ${all.length ? `shortest ${all[0].toFixed(2)}, middle ${all[all.length >> 1].toFixed(2)}, longest ${all[all.length - 1].toFixed(2)} s` : ""}`);
  }
  process.exit(0);
}

console.log("system two, seconds after the hold starts (how long the line stays green)");
let every = [];
for(const rate of [60, 30]){
  fps = rate;
  for(let w = rate === 60 ? 0 : 0.25; w < 8; w += 0.5){
    const r = windows(1, w, 13);
    if(w % 1 === 0 && w < 4) console.log(`  ${rate} fps, wait ${w} s: ${show(r)}`);
    every = every.concat(r.map(x => x.w));
  }
}
fps = 60;
every.sort((a, b) => a - b);
ok("every green moment of a held launch lasts 0.7 s or more", every.length > 60 && every[0] >= 0.7,
   `${every.length} seen, shortest ${every[0].toFixed(2)}, longest ${every[every.length - 1].toFixed(2)} s`);

let taps = 0;
for(let w = 0.1; w < 12; w += 0.4){
  start(1, w); T.holding = false; T.doRelease("tap");
  let n = 0; while(T.phase === "flight" && n++ < 4000) tick();
  if(T.lastOutcome === "land" && T.gatesHit.every(Boolean)) taps++;
}
ok("a plain tap on Launch never clears it", taps === 0, `${taps} of 30`);

// the clumsy holder
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function holder(early){
  for(let n = 1; n <= 3; n++){
    const off = early ? (rnd() * 0.8 - 0.4) : rnd() * 0.4, wait = 0.5 + rnd() * 3;
    /* the first green is found on a run of its own, so "early" can be played for real */
    start(1, wait); let t0 = now; while(!green() && now - t0 < 20000) tick();
    const ask = now - t0;
    start(1, wait); t0 = now; while(now - t0 < ask + off * 1000) tick();
    T.holding = false; T.doRelease("player");
    let k = 0; while(T.phase === "flight" && k++ < 4000) tick();
    if(T.lastOutcome === "land" && T.gatesHit.every(Boolean)) return n;
  }
  return 0;
}
for(const [name, early, need] of [["up to 0.4 s late", false, 0.95], ["up to 0.4 s early or late", true, 0.8]]){
  const ten = []; for(let k = 0; k < 10; k++) ten.push(holder(early));
  let won = ten.filter(Boolean).length; const firstTen = won;
  for(let k = 10; k < 60; k++) if(holder(early)) won++;
  ok(`a clumsy holder, ${name}, clears it inside three tries`, firstTen >= 8 && won / 60 >= need,
     `first ten runs: ${firstTen} of 10, tries ${ten.join(" ")}; ${won} of 60`);
}
console.log(fail ? `\nHOLD FAIL (${fail})` : "\nHOLD OK");
process.exit(fail ? 1 : 0);
