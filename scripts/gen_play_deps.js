#!/usr/bin/env node
/* Writes play/deps.js: what every /play/<id>.html loads, in its order and with
   its stamps. The arcade page (portal/index.html, buildShellDoc) cannot frame
   the real page (the host answers 403 to HTML asked for inside a frame), so it
   builds the same page in memory from this list. Nothing here is kept by hand.

     node scripts/gen_play_deps.js            write play/deps.js
     node scripts/gen_play_deps.js --print    print it instead

   RUN THIS AFTER ANY CHANGE TO A PLAY PAGE (a raised ?v= counts), then
   node scripts/test_play_deps.js. A page of a shape the arcade cannot rebuild
   stops the run with its name; teach both sides, never skip the page. */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm');
var ROOT = path.join(__dirname, '..');

function die(id, why) { throw new Error('play/' + id + '.html: ' + why); }
function attr(tag, name) { var m = tag.match(new RegExp('\\s' + name + '="([^"]*)"')); return m ? m[1] : null; }

/* One page's record: { play:{the LW_PLAY object}, title, sign, load:[...] }.
   load holds addresses ("/x.css?v=1", "/x.js?v=1") and, where a page carries its
   own <style> or <script>, that block word for word. null = not a shell game. */
function readPage(id, html) {
  if (!/<script[^>]*\ssrc="\/play\/shell\.js/.test(html)) return null;
  var cut = html.indexOf('</head>'); if (cut < 0) die(id, 'no </head>');
  var head = html.slice(0, cut).replace(/<!--[\s\S]*?-->/g, ''), body = html.slice(cut);
  if (/<(script|link|style)\b/.test(body)) die(id, 'a script or style sheet in the body');
  var load = [], play = null, m, src;
  var re = /<noscript>[\s\S]*?<\/noscript>|<link\b[^>]*>|<style\b[^>]*>[\s\S]*?<\/style>|<script\b([^>]*)>([\s\S]*?)<\/script>/g;
  while ((m = re.exec(head))) {
    var t = m[0];
    if (t.indexOf('<noscript') === 0) continue;                       // the same sheet again, for no script
    if (t.indexOf('<link') === 0) {
      var rel = attr(t, 'rel'), href = attr(t, 'href');
      if (rel === 'stylesheet' || (rel === 'preload' && attr(t, 'as') === 'style')) load.push(href);
      else if (!/^(manifest|apple-touch-icon|icon|canonical)$/.test(rel)) die(id, 'a link the arcade does not know: ' + t);
      continue;
    }
    if (t.indexOf('<style') === 0) { load.push(t); continue; }
    src = attr(' ' + m[1], 'src');
    if (src !== null) {
      if (!/\sdefer\b/.test(' ' + m[1])) die(id, 'a script without defer: ' + src);
      load.push(src); continue;
    }
    if (/window\.LW_PLAY\s*=/.test(m[2])) {
      if (play) die(id, 'two LW_PLAY blocks');
      var box = { window: {} };
      vm.runInNewContext(m[2], box);
      play = JSON.parse(JSON.stringify(box.window.LW_PLAY));
      continue;
    }
    load.push(t);
  }
  if (!play || play.id !== id) die(id, 'LW_PLAY is missing or names another game');
  load.forEach(function (u) {
    if (u.charAt(0) === '<') return;
    if (!/^\/[^\/"'<>\s]/.test(u) || !/\.(js|css)(\?|$)/.test(u)) die(id, 'an address the arcade will not load: ' + u);
  });
  var ti = body.match(/id="shell-title">([^<]*)</), si = body.match(/id="shell-signin">([^<]*)</);
  if (!ti || !si || /&/.test(ti[1] + si[1])) die(id, 'no plain title or sign in button');
  return { play: play, title: ti[1], sign: si[1], load: load };
}

/* names: file names in play/; read: name -> text */
function build(names, read) {
  var games = {};
  names.filter(function (n) { return /\.html$/.test(n); }).sort().forEach(function (n) {
    var id = n.slice(0, -5), r = readPage(id, read(n));
    if (r) games[id] = r;
  });
  return games;
}
function text(games) {
  var ids = Object.keys(games).sort();
  return '/* Written by scripts/gen_play_deps.js from the play pages. Do not edit: run it again. */\n'
    + 'window.SWS_PLAY_DEPS={"v":1,"games":{\n'
    + ids.map(function (id) { return JSON.stringify(id) + ':' + JSON.stringify(games[id]).replace(/<\/script/g, '<\\/script'); }).join(',\n')
    + '\n}};\n';
}
module.exports = { readPage: readPage, build: build, text: text };

if (require.main === module) {
  var dir = path.join(ROOT, 'play');
  var out = text(build(fs.readdirSync(dir), function (n) { return fs.readFileSync(path.join(dir, n), 'utf8'); }));
  if (process.argv.indexOf('--print') > 0) process.stdout.write(out);
  else { fs.writeFileSync(path.join(dir, 'deps.js'), out); console.log('play/deps.js: ' + (out.match(/\n"/g) || []).length + ' games, ' + out.length + ' bytes'); }
}
