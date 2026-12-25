#!/usr/bin/env node
/* Fails when play/deps.js and the play pages disagree, or when the arcade page
   would build a game's page that differs from /play/<id>.html.

     node scripts/test_play_deps.js                    the files on disk
     node scripts/test_play_deps.js --tree <commit>    the files of a commit

   1. play/deps.js is byte for byte what scripts/gen_play_deps.js writes now.
   2. Read again another way: each page's own addresses, in order, are the list's.
   3. Every address names a file that is there.
   4. buildShellDoc, taken out of portal/index.html, gives each game the page's
      addresses, LW_PLAY, own blocks and body; and with no list, today's lists. */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
var gen = require('./gen_play_deps.js');
var ROOT = path.join(__dirname, '..'), at = process.argv.indexOf('--tree'), TREE = at > 0 ? process.argv[at + 1] : null;
if (at > 0 && !/^[0-9a-zA-Z_\/.-]+$/.test(TREE || '')) { console.log('FAIL --tree needs a commit'); process.exit(2); }
var bad = [];
function fail(s) { bad.push(s); }
function git(args, input) { return cp.execFileSync('git', ['-C', ROOT].concat(args), { input: input, maxBuffer: 1 << 28 }); }

var names, files = {}, tracked = {};
// the commit's (or HEAD's, for a sparse checkout) list of files, so 3 can look addresses up
git(['ls-tree', '-r', '--name-only', TREE || 'HEAD', '--', 'play', 'games', 'shared.css', 'sunbeam-sdk.js', 'portal/index.html'])
  .toString().split('\n').forEach(function (f) { if (f) tracked[f] = 1; });
if (TREE) {
  names = Object.keys(tracked).filter(function (f) { return /^play\/[^\/]+\.html$/.test(f); });
  var want = names.concat(['play/deps.js', 'portal/index.html']).filter(function (f) { return tracked[f]; });
  var buf = git(['cat-file', '--batch'], want.map(function (f) { return TREE + ':' + f; }).join('\n') + '\n'), p = 0;
  want.forEach(function (f) {
    var nl = buf.indexOf(10, p), n = +buf.slice(p, nl).toString().split(' ')[2];
    files[f] = buf.slice(nl + 1, nl + 1 + n).toString('utf8'); p = nl + 1 + n + 1;
  });
} else {
  names = fs.readdirSync(path.join(ROOT, 'play')).filter(function (n) { return /\.html$/.test(n); }).map(function (n) { return 'play/' + n; });
  names.concat(['play/deps.js', 'portal/index.html']).forEach(function (f) { try { files[f] = fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (e) {} });
}
function there(f) { return tracked[f] || (!TREE && fs.existsSync(path.join(ROOT, f))); }
function done(n) {
  if (bad.length) { console.log('FAIL play/deps.js (' + (TREE || 'on disk') + '): ' + bad.length + ' wrong\n  ' + bad.slice(0, 12).join('\n  ')); process.exit(1); }
  console.log('PASS play/deps.js agrees with ' + n + ' play pages and the arcade builds each of them (' + (TREE || 'on disk') + ')'); process.exit(0);
}
if (!files['play/deps.js']) { fail('play/deps.js is missing'); done(0); }
if (!files['portal/index.html']) { fail('portal/index.html is missing'); done(0); }

// 1
var fresh;
try { fresh = gen.text(gen.build(names.map(function (n) { return n.slice(5); }), function (n) { return files['play/' + n]; })); }
catch (e) { fail(e.message); done(0); }
if (fresh !== files['play/deps.js']) fail('play/deps.js is not what the play pages say: run node scripts/gen_play_deps.js');
var t = files['play/deps.js'], games;
try { games = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)).games; } catch (e) { fail('play/deps.js does not read as JSON'); done(0); }

// the launcher, as it stands in the arcade page
var src = files['portal/index.html'], a = src.indexOf('  var SHELL_INLINE='), b = src.indexOf('  // opts: { srcdoc, src, title }');
if (a < 0 || b < a) { fail('buildShellDoc not found in portal/index.html'); done(0); }
var box = { location: { search: '' }, window: {}, console: console };
try {
  vm.runInNewContext(src.slice(a, b) + '\nthis.build=buildShellDoc;this.old=shellDeps;this.use=function(g){playDeps=g;};this.read=readDeps;', box);
  box.use(box.read(t));
} catch (e) { fail('the arcade launcher does not run: ' + e.message); done(0); }

function addresses(html) {
  var o = [];
  html.replace(/<!--[\s\S]*?-->/g, '').replace(/<noscript>[\s\S]*?<\/noscript>/g, '')
    .replace(/(?:src|href)="(\/[^"]+\.(?:js|css)(?:\?[^"]*)?)"/g, function (x, u) { o.push(u); return x; });
  return o;
}
function blocks(html) { return (html.replace(/<!--[\s\S]*?-->/g, '').match(/<style[^>]*>[\s\S]*?<\/style>|<script>[\s\S]*?<\/script>/g) || []).filter(function (x) { return !/LW_PLAY\s*=/.test(x); }).join('\n'); }
function body(html) { return html.slice(html.indexOf('<body>')).replace(/ onclick="[^"]*"/g, '').replace(/>\s+/g, '>').replace(/\s+</g, '<').replace(/<\/html>\s*$/, ''); }
function play(html) { var w = { window: {} }; vm.runInNewContext(html.match(/<script>(window\.LW_PLAY\s*=[\s\S]*?)<\/script>/)[1], w); return JSON.stringify(w.window.LW_PLAY); }
var n = 0;
names.forEach(function (f) {
  var html = files[f], id = f.slice(5, -5);
  if (html.indexOf('/play/shell.js') < 0) return;
  n++;
  var mine = addresses(html), rec = games[id];
  if (!rec) { fail(id + ': not in the list'); return; }
  // 2
  var list = rec.load.filter(function (u) { return u.charAt(0) === '/'; });
  if (mine.join(' ') !== list.join(' ')) fail(id + ': the list and the page load different files');
  // 3
  mine.forEach(function (u) { if (!there(u.slice(1).split('?')[0])) fail(id + ': no such file ' + u); });
  // 4
  var made = box.build(id, 'The tile name');
  if (addresses(made).join(' ') !== mine.join(' ')) fail(id + ': the arcade loads different files');
  if (play(made) !== play(html)) fail(id + ': the arcade sets another LW_PLAY');
  if (blocks(made) !== blocks(html)) fail(id + ': the arcade drops the page\'s own style or script');
  if (body(made) !== body(html)) fail(id + ': the arcade builds another body');
  var old = addresses(box.build(id, 'The tile name', 1, true)).join(' ');
  if (old.indexOf('/games/_table.js') >= 0 || old.indexOf(box.old(id)[0]) < 0) fail(id + ': the old way does not use the built in lists');
});
Object.keys(games).forEach(function (id) { if (!files['play/' + id + '.html']) fail(id + ': in the list, but there is no such page'); });
if (n < 60) fail('only ' + n + ' play pages read');
done(n);
