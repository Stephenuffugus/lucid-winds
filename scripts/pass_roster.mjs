/* THE ROSTER of the arcade's Today and Passport pages (portal/pass.js).

   `node scripts/pass_roster.mjs`          writes portal/route-roster.json
   `node scripts/pass_roster.mjs --check`  writes nothing, exit 1 if the file is out of date

   A derived view, never edited by hand. It joins three files the arcade already has:
     portal/shelves.json        which games are READY (its `ready` and `classics` lists) and their slugs
     portal/catalog-tags.json   title, address, category, the six tags
     portal/game-pages.json     the game's one line, where it has one
   and reads each game's own page for two facts:
     sdk    the page loads the Sunbeam module
     mark   the page loads /pass-mark.js AND calls PassMark.played('<its slug>', ...)
   Only a game with `mark` can be a stop on a route, because only the mark can finish a stop.

   catalog-tags.json is older than the shelves. A ready game with no row there, or a row from the days it was beta, is
   read afresh: its name, address and category from its card in the arcade (scripts/catalog.mjs), its tags from the repo's
   own tagger (scripts/tag_catalog.mjs) run on a copy in a temporary folder, because run in place it writes the whole file
   again. Those records say `firm: false`: the tags are a first reading of the page, and pass.js does not tell them to a
   player. A game that gets the mark wants its row in catalog-tags.json checked first.
   It never guesses: a ready game with two tags rows, no card or no page of ours is PRINTED and left out.
   The version is a hash of the records, so the same games always make the same file. */
import { readFileSync, writeFileSync, existsSync, mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { catalog } from './catalog.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = 'portal/route-roster.json';
const TAGS = ['length', 'hands', 'brain', 'company', 'reading', 'restart'];
const json = p => JSON.parse(readFileSync(ROOT + p, 'utf8'));

/* A page from the folder, or from git when the checkout is sparse. null when there is none. */
function page(path) {
  if (existsSync(ROOT + path)) return readFileSync(ROOT + path, 'utf8');
  try { return execFileSync('git', ['-C', ROOT, 'show', 'HEAD:' + path], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); }
  catch (e) { return null; }
}

/* The slug rule is the one written in shelves.json. Other addresses are on no ready shelf we can join. */
function slugOf(url) {
  let m = url.match(/^\/satellites\/([^\/?]+)\/?([^?]*)/);
  if (m) return m[1] + (m[2] && m[2] !== 'index.html' ? '--' + m[2].replace(/\.html$/, '') : '');
  m = url.match(/^\/play\/([^\/?.]+)\.html/);
  return m ? 'play-' + m[1] : null;
}
/* The address without its ?v= stamp: the arcade moves the stamp, the place stays. */
function placeOf(url) {
  const [p, q] = url.split('?');
  const keep = (q || '').split('&').filter(x => x && !/^v=/.test(x)).join('&');
  return p + (keep ? '?' + keep : '');
}

const shelves = json('portal/shelves.json'), tags = json('portal/catalog-tags.json'), pages = json('portal/game-pages.json');
const ready = [...shelves.ready, ...(shelves.classics || [])];
const rows = new Map();
for (const g of tags.games) { const s = slugOf(g.url); if (s) rows.set(s, [...(rows.get(s) || []), g]); }

/* The tagger on a copy: the arcade page and these games' pages, without the pictures packed into them (the letters
   w a s d inside Shell Shuffle's packed art once read as "needs a keyboard"). slug -> a tags row. */
function readAfresh(slugs) {
  const cards = new Map(catalog(ROOT + 'portal/index.html').all.map(g => [slugOf(g.url), g])), got = new Map();
  const dir = mkdtempSync(tmpdir() + '/pass-roster-');
  const put = (p, t) => { mkdirSync(dirname(dir + '/' + p), { recursive: true }); writeFileSync(dir + '/' + p, t); };
  try {
    put('portal/index.html', readFileSync(ROOT + 'portal/index.html', 'utf8'));
    for (const s of slugs) {
      const g = cards.get(s), file = g && fileOf(placeOf(g.url)), src = file && page(file);
      if (src) put(file, src.replace(/data:[\w\/+.-]+;base64,[A-Za-z0-9+\/=]+/g, 'data:,'));
    }
    execFileSync(process.execPath, [ROOT + 'scripts/tag_catalog.mjs'], { cwd: dir, stdio: 'ignore' });
    for (const r of JSON.parse(readFileSync(dir + '/portal/catalog-tags.json', 'utf8')).games) {
      const s = slugOf(r.url);
      if (slugs.includes(s)) got.set(s, r);
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
  return got;
}
const fileOf = path => path.split('?')[0].replace(/^\//, '').replace(/\/$/, '/index.html');
const isOld = s => { const r = rows.get(s) || []; return !r.length || (r.length === 1 && r[0].beta); };

const dup = [], out = [], games = {};
const fresh = readAfresh([...new Set(ready)].filter(isOld));
for (const [s, r] of rows) if (r.length > 1) dup.push(`${s}: ${r.length} rows in catalog-tags.json (${r.map(x => x.name).join(', ')})${ready.includes(s) ? '' : ', not a ready game'}`);
for (const s of ready.filter((x, i) => ready.indexOf(x) !== i)) dup.push(`${s}: twice on the ready shelves`);

for (const s of [...new Set(ready)].sort()) {
  const r = rows.get(s) || [], old = isOld(s);
  if (r.length > 1) { out.push(`${s}: ${r.length} rows in catalog-tags.json`); continue; }
  const g = old ? fresh.get(s) : r[0];
  if (!g) { out.push(`${s}: no row in catalog-tags.json and no card in the arcade`); continue; }
  const miss = TAGS.filter(t => !(g.tags && g.tags[t] && g.tags[t].value));
  if (miss.length) { out.push(`${s}: no tag for ${miss.join(', ')}`); continue; }
  const path = placeOf(g.url), file = fileOf(path), src = page(file);
  if (src === null) { out.push(`${s}: no page at ${file} (it opens on another site)`); continue; }
  const rec = { title: g.name, path, category: g.cat, shelf: ready.indexOf(s), tags: {} };   /* shelf: its place in shelves.json, ready then classics */
  for (const t of TAGS) rec.tags[t] = g.tags[t].value;
  if (old) rec.firm = false;
  const line = (pages[s.replace(/^play-/, '')] || {}).tagline;
  if (line) rec.line = line;
  rec.sdk = /sunbeam-sdk\.js/.test(src);
  rec.mark = /\/pass-mark\.js/.test(src) && new RegExp(`PassMark\\.played\\((['"])${s}\\1`).test(src);
  games[s] = rec;
}

const version = 'r1-' + createHash('sha256').update(JSON.stringify(games)).digest('hex').slice(0, 10);
const text = JSON.stringify({
  about: 'GENERATED by scripts/pass_roster.mjs from shelves.json, catalog-tags.json and game-pages.json. Never edit it: change those and run the script. Read by portal/pass.js.',
  version, games
}, null, 1) + '\n';

const n = Object.keys(games), by = k => n.filter(s => games[s][k]);
console.log(`ready games ${new Set(ready).size}: joined ${n.length}, left out ${out.length}`);
console.log(`  read afresh, firm:false (${n.filter(s => games[s].firm === false).length}): ${n.filter(s => games[s].firm === false).join(', ')}`);
for (const x of out) console.log('  LEFT OUT   ' + x);
for (const x of dup) console.log('  DUPLICATE  ' + x);
console.log(`sdk ${by('sdk').length}; mark ${by('mark').length}${by('mark').length ? ' (' + by('mark').join(', ') + ')' : ''}; version ${version}`);

if (process.argv.includes('--check')) {
  const same = existsSync(ROOT + OUT) && readFileSync(ROOT + OUT, 'utf8') === text;
  console.log(same ? OUT + ' is up to date' : OUT + ' is OUT OF DATE: run node scripts/pass_roster.mjs');
  process.exit(same ? 0 : 1);
}
writeFileSync(ROOT + OUT, text);
console.log('wrote ' + OUT + ' (' + text.length + ' bytes)');
