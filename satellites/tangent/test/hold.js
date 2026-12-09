// TANGENT: how long is the right moment, in the PLAYER's seconds? (2026-12-08)
//
// sweep.js, solve.js and search.js count deck time. Systems two to five slow the deck
// while the shot clears, so its windows have to be read off the clock on the wall: this
// turns the game's own frame() by hand, one screen frame at a time, and writes down
// how long the line stays green while the throttle is held.
//
// Then a clumsy holder: waits, holds, and lets go up to 0.4 s before or after the
// line first turns green. A missed try is followed by another, three at most.
//
//   node test/hold.js            every system that has `linger`, the gates below
//   node test/hold.js 3          one of them (3 is system three)
//   node test/hold.js all        the same table for systems two to seven, no gates
//   node test/hold.js all 6      one row of it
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
  const only = Number(process.argv[3]) - 1;
  for(let i = only || 1; i < (only ? only + 1 : 7); i++){
    let all = [];
    for(let w = 0; w < 6; w += 0.5) all = all.concat(windows(i, w, 14).map(x => x.w));
    all.sort((a, b) => a - b);
    console.log(`${i + 1} ${T.LEVELS[i].name.padEnd(17)} held from the start: ${show(windows(i, 0, 14)) || "none"}`);
    console.log(`  ${"".padEnd(17)} 12 waits of 0 to 5.5 s: ${all.length} windows, ${all.length ? `shortest ${all[0].toFixed(2)}, middle ${all[all.length >> 1].toFixed(2)}, longest ${all[all.length - 1].toFixed(2)} s` : ""}`);
  }
  process.exit(0);
}

const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const landed = () => T.lastOutcome === "land" && T.gatesHit.every(Boolean);
let seed = 7;
/* Letting go EARLY is played for real too: the last half second before the line first
   turns green is kept, frame by frame, and the ball is let go from the frame the hand
   chose. (It used to be found by playing every try twice.) */
const keep = () => ({ now, b: { ...T.ball }, d: { ...T.deck }, th: T.throttle, g: T.gatesHit.slice() });
function back(k){
  Object.assign(T.ball, k.b); Object.assign(T.deck, k.d); T.throttle = k.th;
  k.g.forEach((hit, n) => { T.gatesHit[n] = hit; });
}
function holder(i, early){
  for(let n = 1; n <= 3; n++){
    const off = (early ? rnd() * 0.8 - 0.4 : rnd() * 0.4) * 1000, wait = 0.5 + rnd() * 3;
    start(i, wait);
    const t0 = now, past = [keep()];
    while(!green() && now - t0 < 20000){ tick(); past.push(keep()); if(past.length > 40) past.shift(); }
    const ask = now;
    if(off < 0) back(past.find(k => k.now >= ask + off - 0.001));
    else while(now - ask < off) tick();
    T.holding = false; T.doRelease("player");
    let k = 0; while(T.phase === "flight" && k++ < 4000) tick();
    if(landed()) return n;
  }
  return 0;
}
const one = Number(process.argv[2]) - 1;
for(const i of T.LEVELS.map((L, k) => L.linger ? k : 0).filter(k => k && (!one || k === one))){
  const two = i === 1;                             // system two has no thin shots, so its gate is tighter
  console.log(`\nsystem ${i + 1}, ${T.LEVELS[i].name}: seconds after the hold starts (how long the line stays green)`);
  let every = [];
  for(const rate of [60, 30]){
    fps = rate;
    for(let w = rate === 60 ? 0 : 0.25; w < (two ? 8 : 6); w += two ? 0.5 : 1){
      const r = windows(i, w, two ? 13 : 16);
      if(w % 1 === 0 && w < 4) console.log(`  ${rate} fps, wait ${w} s: ${show(r)}`);
      every = every.concat(r.map(x => x.w));
    }
  }
  fps = 60;
  every.sort((a, b) => a - b);
  const mid = every[every.length >> 1], floor = two ? 0.7 : 0.6;
  ok(`every green moment of a held launch lasts ${floor} s or more, the middle one 0.9`, every.length > (two ? 60 : 24) && every[0] >= floor && mid >= 0.9,
     `${every.length} seen, shortest ${every[0].toFixed(2)}, middle ${mid.toFixed(2)}, longest ${every[every.length - 1].toFixed(2)} s`);

  let taps = 0;
  for(let w = 0.1; w < 12; w += 0.4){
    start(i, w); T.holding = false; T.doRelease("tap");
    let n = 0; while(T.phase === "flight" && n++ < 4000) tick();
    if(landed()) taps++;
  }
  ok("a plain tap on Launch never clears it", taps === 0, `${taps} of 30`);

  seed = 7;                                        // the same clumsy hands on every system
  for(const [name, early, need] of [["up to 0.4 s late", false, 0.95], ["up to 0.4 s early or late", true, two ? 0.8 : 50 / 60]]){
    const runs = two || early ? 60 : 20, ten = []; for(let k = 0; k < 10; k++) ten.push(holder(i, early));
    let won = ten.filter(Boolean).length; const firstTen = won;
    for(let k = 10; k < runs; k++) if(holder(i, early)) won++;
    ok(`a clumsy holder, ${name}, clears it inside three tries`, firstTen >= 8 && won / runs >= need,
       `first ten runs: ${firstTen} of 10, tries ${ten.join(" ")}; ${won} of ${runs}`);
  }
}
console.log(fail ? `\nHOLD FAIL (${fail})` : "\nHOLD OK");
process.exit(fail ? 1 : 0);
