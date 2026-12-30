// node tools/icons.js path/to/icons.json     rebuilds icons.js with only the icons the game uses.
// Get icons.json with: npm pack @iconify-json/game-icons   (CC BY 3.0). When real art arrives, icons.js goes away.
const fs = require('fs'),
  path = require('path'),
  root = path.join(__dirname, '..');
const { D, H, TALES } = require('../engine.js');
const src = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).icons;
const want = new Set([...Object.values(D), ...Object.values(H), ...Object.values(TALES)].map((d) => d.i));
for (const m of fs.readFileSync(path.join(root, 'icons.js'), 'utf8').matchAll(/^"([^"]+)":/gm)) want.add(m[1]); // screen icons
const out = [...want].sort().filter((k) => src[k] || console.log('no icon called', k));
fs.writeFileSync(
  path.join(root, 'icons.js'),
  '// Stand-in icons from game-icons.net, CC BY 3.0. Built by tools/icons.js\nconst IC={\n' +
    out.map((k) => JSON.stringify(k) + ':' + JSON.stringify(src[k].body)).join(',\n') +
    '\n};\n',
);
console.log(out.length, 'icons');
