// TANGENT clumsy first minute (2026-12-03, the ten second rule).
//
// A stranger from a cleared save, by real touch: reads, taps SPIN UP 20 to 30
// percent of the button's size off its centre and late, thinks, then lets the
// ball go the way a newcomer does. Odd runs TAP the Launch button; even runs
// give the throttle a short press, under the phone's long press time, and let
// go. Both are taps, and both used to throw the run away: the click that
// follows a tap landed on "Rebuild deck", which the release swapped in under
// the finger. A missed run goes back through the card's Rebuild and tries
// again. The first system must be landed inside sixty seconds, ten of ten.
//
//   node test/clumsy.js [runs]
//   TANGENT_HTML=/tmp/old.html node test/clumsy.js 2   the same hands on another copy
const puppeteer = require("/workspaces/lucid-winds/node_modules/puppeteer");
const path = require("path");
const http = require("http");
const fs = require("fs");
const ROOT = path.join(__dirname, "..");
const RUNS = Number(process.argv[2]) || 10;
const settle = ms => new Promise(r => setTimeout(r, ms));
let seed = 5;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const late = ms => ms * (1.2 + rnd() * 0.1);
/* CLUMSY_PX=30 (2026-12-08): every touch lands anywhere up to 30 px off instead, so some
   miss their button, and the hand tries again the way a person does */
const PX = Number(process.env.CLUMSY_PX) || 0;
const off = size => { const a = rnd() * Math.PI * 2, m = PX ? PX * rnd() : size * (0.2 + rnd() * 0.1); return [Math.cos(a) * m, Math.sin(a) * m]; };
const MIME = { ".html": "text/html", ".json": "application/json", ".png": "image/png", ".js": "text/javascript" };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split("?")[0]);
  const p = (u === "/index.html" && process.env.TANGENT_HTML) ? process.env.TANGENT_HTML : path.join(ROOT, u);
  if ((!p.startsWith(ROOT) && p !== process.env.TANGENT_HTML) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": MIME[path.extname(p)] || "application/octet-stream" });
  res.end(fs.readFileSync(p));
});

(async () => {
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + server.address().port + "/index.html";
  const browser = await puppeteer.launch({ headless: "new", args: ["--no-sandbox"] });
  let won = 0;
  for (let n = 1; n <= RUNS; n++) {
    const page = await browser.newPage();
    const errs = [];
    page.on("pageerror", e => errs.push(e.message));
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await page.goto(base, { waitUntil: "load" });
    await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
    await page.reload({ waitUntil: "load" });
    const t0 = Date.now();
    const box = sel => page.evaluate(s => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return r.width ? [r.x + r.width / 2, r.y + r.height / 2, Math.min(r.width, r.height)] : null; }, sel);
    const tapBox = async (sel, holdMs) => { const b = await box(sel); if (!b) return false; const [dx, dy] = off(b[2]);
      await page.touchscreen.touchStart(b[0] + dx, b[1] + dy); await settle(holdMs || 90); await page.touchscreen.touchEnd(); return true; };
    await settle(late(1500 + (n % 3) * 1000));                    // reads the first screen
    let result = null, tries = 0, rebuilt = 0;
    while (Date.now() - t0 < 60000) {
      const ph = await page.evaluate(() => [phase, lastOutcome]);
      if (ph[0] === "build") { await tapBox("#spinbtn"); tries++; await settle(late(1000 + rnd() * 2500)); continue; }
      if (ph[0] === "spin") {
        if (n % 2) await tapBox("#release"); else await tapBox("#throttle", 250 + rnd() * 150);
        await settle(400);
        const after = await page.evaluate(() => phase);
        if (after === "build") rebuilt++;                         // the run was thrown away
        continue;
      }
      if (ph[0] === "done") {
        if (ph[1] === "land") { result = "land"; break; }
        await settle(late(1500));                                 // reads the card
        await tapBox("#retrybtn"); await settle(late(800)); continue;
      }
      await settle(200);                                          // the flight
    }
    const secs = (Date.now() - t0) / 1000;
    const ok = result === "land" && secs <= 60 && rebuilt === 0 && errs.length === 0;
    if (ok) won++;
    console.log(`  ${ok ? "ok  " : "FAIL"} run ${n} (${n % 2 ? "taps Launch" : "short press on the throttle"}): ${result || "not landed"} in ${secs.toFixed(1)} s, ${tries} spin${tries > 1 ? "s" : ""}, ${rebuilt} thrown away${errs.length ? " errors " + errs.join(" | ") : ""}`);
    await page.close();
  }
  await browser.close(); server.close();
  console.log(`\n${won} of ${RUNS} clumsy first runs landed on Vesper inside sixty seconds`);
  if (won === RUNS) console.log("CLUMSY OK");
  process.exit(won === RUNS ? 0 : 1);
})();
