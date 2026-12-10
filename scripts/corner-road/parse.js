// every inline classic script of a page must compile
const fs = require('fs'), vm = require('vm');
let bad = 0;
for (const f of process.argv.slice(2)) {
  const s = fs.readFileSync(f, 'utf8'); const re = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi; let m, n = 0;
  while ((m = re.exec(s))) { const a = m[1] || ''; if (/\bsrc=/.test(a) || /type=["']?(application\/(ld\+)?json|module|text\/template)/i.test(a)) continue; n++;
    try { new vm.Script(m[2], { filename: f + '#' + n }); } catch (e) { bad++; console.log('PARSE FAIL', f, 'block', n, e.message); } }
  console.log((bad ? 'checked ' : 'ok ') + f.replace(/.*satellites\//, '') + ' (' + n + ' blocks)');
}
process.exit(bad ? 1 : 0);
