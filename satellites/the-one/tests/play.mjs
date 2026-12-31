/* node tests/play.mjs [outdir]
   Opens the page in Chrome at three upright phone sizes and one sideways and plays a whole game at each by tapping what a player would tap.
   Checks: no page errors, no sideways scroll, a reload in round 6 resumes the same game, the game reaches an ending,
   and the framed version (?embed=1) says ready. Saves pictures to look at. Needs Playwright: set PW and CHROME if yours live elsewhere. */
import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const req = createRequire(import.meta.url);
let pw;
for (const p of ["playwright", process.env.PW || "/opt/npm-tools/node_modules/playwright", "/home/claude/.npm-global/lib/node_modules/playwright"])
  try {
    pw = req(p);
    break;
  } catch (e) {
    /* next */
  }
const root = path.resolve(import.meta.dirname, ".."),
  out = process.argv[2] || "/tmp/the-one";
fs.mkdirSync(out, { recursive: true });
const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".png": "image/png" };
const srv = http
  .createServer((q, r) => {
    const f = path.join(root, q.url.split("?")[0].replace(/\/$/, "/index.html"));
    fs.readFile(f, (e, d) => {
      r.writeHead(e ? 404 : 200, { "content-type": mime[path.extname(f)] || "application/octet-stream" });
      r.end(d);
    });
  })
  .listen(0);
const url = `http://localhost:${srv.address().port}/`;
const b = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let bad = 0;
const fail = (m) => {
  bad++;
  console.log("FAIL", m);
};
for (const [w, h] of [
  [340, 620],
  [360, 740],
  [390, 844],
  [844, 390],
]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 }),
    errs = [];
  p.setDefaultTimeout(1500);
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 300)));
  const shot = (n) => p.screenshot({ path: `${out}/${w}-${n}.png` }),
    vis = (s) => p.locator(s + ":visible").count(),
    ev = (s) => p.evaluate(s),
    seen = {};
  await p.goto(url);
  await ev("localStorage.setItem('theone.sum','true')");
  await p.reload();
  await p.waitForTimeout(300);
  await shot("0-start");
  await p.click("#begin");
  let end = "",
    resumed = 0,
    t0 = Date.now();
  while (!end && Date.now() - t0 < 240000) {
    try {
      if (await p.locator("#threat").count()) {
        await ev("document.getElementById('threat')?.click()");
        continue;
      }
      if (await p.locator("#dice").count()) {
        await ev("document.getElementById('dq')?.click()");
        await p.waitForSelector("#dice", { state: "detached", timeout: 9000 });
        continue;
      }
      const rd = await ev("__t.g.round");
      if (await vis("#veil")) {
        const t = await p.innerText("#sheet h2");
        if (/ wins|You win|Everybody/.test(t)) {
          end = t;
          await shot("9-end");
          break;
        }
        if (/may not survive/.test(t)) {
          await p.locator("#sheet [data-do=endnow]").click();
          continue;
        }
        const a = p.locator("#sheet [data-ans]");
        await ((await a.count()) ? a : p.locator("#sheet .btn")).first().click();
        continue;
      }
      if (await vis("#peek")) {
        const g = p.locator("#peek .btn.go");
        await ((await g.count()) ? g : p.locator("#peek [data-do=unpick]")).first().click();
        continue;
      }
      if ([2, 5, 9, 13].includes(rd) && !seen[rd]) {
        seen[rd] = 1;
        await p.waitForTimeout(3500);
        await shot("r" + rd);
        if ((await ev("document.documentElement.scrollWidth")) > w) fail(`${w} scrolls sideways in round ${rd}`);
      }
      if (rd >= 6 && !resumed) {
        resumed = 1;
        const q = "[__t.g.round,...__t.g.players.map(p=>p.points+'/'+p.life)].join()",
          x = await ev(q);
        await p.reload();
        await p.waitForTimeout(400);
        await p.click("#resume");
        await p.waitForTimeout(300);
        if (x !== (await ev(q))) fail(`${w} resume changed the game`);
        continue;
      }
      if (await vis("#all")) {
        await p.click("#all");
        continue;
      }
      const boss = p.locator("#final .bbar.can, .card.foe.can"),
        buy = p.locator("#lanes .card.can");
      if (await boss.count()) {
        await boss.first().click();
        continue;
      }
      if (await buy.count()) {
        await buy.first().click();
        continue;
      }
      await p.click("#end");
    } catch (e) {
      if (!/Timeout/.test(String(e))) throw e;
    }
  }
  if (!end) fail(`${w} never finished, round ${await ev("__t.g.round")}`);
  if (errs.length) fail(`${w} page errors: ${errs.slice(0, 3).join(" | ")}`);
  console.log(w, h, "|", end, "| round", await ev("__t.g.round"));
  await p.close();
}
const host = await b.newPage();
await host.route("**/host", (r) =>
  r.fulfill({
    contentType: "text/html",
    body: `<script>window.got=[];addEventListener('message',e=>got.push(e.data))</script><iframe src="${url}?embed=1" width=390 height=800></iframe>`,
  }),
);
await host.goto(url + "host");
await host.waitForTimeout(1200);
await host.frameLocator("iframe").locator("#exit").click();
await host.waitForTimeout(200);
const got = (await host.evaluate("got.map(x=>x&&x.sws)")).join();
if (!/ready/.test(got) || !/close/.test(got)) fail("framed messages: " + got);
console.log("framed:", got);
await b.close();
srv.close();
console.log(bad ? bad + " FAILED" : "all good");
process.exit(bad ? 1 : 0);
