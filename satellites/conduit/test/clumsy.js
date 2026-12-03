// CONDUIT clumsy first minute (2026-12-03, the ten second rule).
//
// A stranger from a cleared save: the title, Enter the site, then only what the
// coach rings. Every tap lands 20 to 30 percent of the target's size away from
// its centre, every wait is 20 to 30 percent late, and there is a pause to think
// before each move. Walking steers 25 degrees off the true line. The first site
// must be cleared inside sixty seconds of the first screen, ten runs of ten.
// State is only READ, to know which step the coach is on.
//
//   node test/clumsy.js [runs] [width] [height] [base url] [first run]
// (the box keeps a browser under four minutes, so ten runs go as 1 to 5 and 6 to 10)
const path = require("path");
const puppeteer = require(path.join("/workspaces/lucid-winds", "node_modules", "puppeteer"));
const RUNS = Number(process.argv[2]) || 10;
const VW = Number(process.argv[3]) || 390, VH = Number(process.argv[4]) || 844;
const URL = process.argv[5] || ("file://" + path.join(__dirname, "..", "index.html"));
const FIRST = Number(process.argv[6]) || 1;
const settle = ms => new Promise(r => setTimeout(r, ms));
let seed = 7 + FIRST;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const late = ms => ms * (1.2 + rnd() * 0.1);
const off = size => { const a = rnd() * Math.PI * 2, m = size * (0.2 + rnd() * 0.1); return [Math.cos(a) * m, Math.sin(a) * m]; };

async function run(browser, n) {
  const page = await browser.newPage();
  const errs = [];
  page.on("pageerror", e => errs.push(String(e)));
  await page.setViewport({ width: VW, height: VH, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await page.goto(URL, { waitUntil: "load" });
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await page.reload({ waitUntil: "load" });
  const t0 = Date.now();
  const tapAt = async (x, y, size) => { const [dx, dy] = off(size); await page.touchscreen.tap(x + dx, y + dy); };
  // reads the title for 1.5 to 9 seconds, so runs meet the guard at different
  // points of its patrol: some find him under the crane, some must wait for him
  await settle(late(1500 + ((n * 2300) % 7500)));
  const go = await page.evaluate(() => { const r = document.getElementById("go").getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.height]; });
  await tapAt(go[0], go[1], go[2]);
  await settle(late(900));
  let steps = [], lastN = -1, result = null;
  while (Date.now() - t0 < 60000) {
    const c = await page.evaluate(() => {
      const S = CONDUIT.S; if (S.result) return { result: S.result.ok ? "won" : "lost" };
      const step = CONDUIT.coachStep && CONDUIT.coachStep(); if (!step) return { none: true };
      let x, y, size;
      if (step.btn) { const b = CONDUIT.btns.find(q => q.id === step.btn); x = b.x + b.w / 2; y = b.y + b.h / 2; size = Math.min(b.w, b.h); }
      else { [x, y] = CONDUIT.w2s(step.tile[0] + 0.5, step.tile[1] + 0.5); size = 40; }
      const b = CONDUIT.blobRef();
      return { n: step.n, btn: step.btn || null, x, y, size, bx: b.x, by: b.y, ex: S.exfil.x, ey: S.exfil.y, mode: S.mode };
    });
    if (c.result) { result = c.result; break; }
    if (c.none) { await settle(200); continue; }
    if (c.n !== lastN) { steps.push(c.n + "@" + ((Date.now() - t0) / 1000).toFixed(1)); lastN = c.n; await settle(late(1200)); continue; } // a pause to think
    if (process.env.CLUMSY_DEBUG) console.log("   ", JSON.stringify(c));
    if (c.btn || c.n === 1 || c.n === 2) { await tapAt(c.x, c.y, c.size); await settle(late(700)); continue; }
    if (c.n === 3) { await settle(late(600)); continue; }          // the coach says wait
    // n 4: walk to the gold door with a held thumb, steering 25 degrees off
    const O = [VW * 0.5, VH * 0.55];
    await page.touchscreen.touchStart(O[0], O[1]);
    const w0 = Date.now();
    while (Date.now() - w0 < 6000 && Date.now() - t0 < 60000) {
      const r = await page.evaluate(() => { const S = CONDUIT.S, b = CONDUIT.blobRef(); if (S.result) return null;
        const route = CONDUIT.bfs(b.x, b.y, S.exfil.x, S.exfil.y); const w = route && route[Math.min(1, route.length - 1)] || [S.exfil.x, S.exfil.y];
        return [w[0] + 0.5 - b.x, w[1] + 0.5 - b.y]; });
      if (!r) break;
      const a = Math.atan2(r[1], r[0]) + (rnd() < 0.5 ? -1 : 1) * 25 * Math.PI / 180 * rnd();
      await page.touchscreen.touchMove(O[0] + Math.cos(a) * 60, O[1] + Math.sin(a) * 60);
      await settle(late(60));
    }
    await page.touchscreen.touchEnd();
    await settle(late(500));                                      // a breath, then on
  }
  const secs = (Date.now() - t0) / 1000;
  await page.close();
  return { n, result, secs, steps, errs };
}

(async () => {
  const browser = await puppeteer.launch({ headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  let won = 0;
  for (let i = FIRST; i < FIRST + RUNS; i++) {
    const r = await run(browser, i);
    const ok = r.result === "won" && r.secs <= 60 && r.errs.length === 0;
    if (ok) won++;
    console.log(`  ${ok ? "ok  " : "FAIL"} run ${i}: ${r.result || "not finished"} in ${r.secs.toFixed(1)} s, steps ${r.steps.join(" ")}${r.errs.length ? " errors " + r.errs.join(" | ") : ""}`);
  }
  await browser.close();
  console.log(`\n${won} of ${RUNS} clumsy first runs cleared Intake Bay inside sixty seconds`);
  if (won === RUNS) console.log("CLUMSY OK");
  process.exit(won === RUNS ? 0 : 1);
})();
