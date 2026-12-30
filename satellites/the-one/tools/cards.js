// node tools/cards.js     writes CARDS.md, every hero, boss and card as the game reads them. Run it after any card change.
const fs = require('fs'),
  path = require('path');
const { D, H, NK, LOOT, TALES, FINAL, TN, SETS, EV } = require('../engine.js');
const cl = (s) =>
  (s || '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\|/g, '/')
    .trim();
const stat = (d) =>
  [
    d.h ? `${d.h} health, hits ${d.s}, ${d.v} pts` : '',
    d.a ? `${d.a} attack` : '',
    d.d ? `${d.d} defense` : '',
    d.p && d.k != 'boss' ? `+${d.p} power` : '',
  ]
    .filter(Boolean)
    .join(', ');
const text = (d) => cl((d.mn ? `While out: ${d.mt} ${d.x ? 'If recruited: ' : ''}` : d.h && d.x ? 'If recruited: ' : '') + (d.x || '')) || '-';
const row = (i) => {
  const d = D[i];
  return `| ${d.n} | \`${i}\` | ${d.k} | ${d.tags.join(' ') || '-'} | ${d.c ?? '-'} | ${stat(d) || '-'} | ${text(d)} | ${d.i} |`;
};
const head = '| Name | id | Kind | Tags | Cost | Numbers | Text | Stand-in icon |\n|---|---|---|---|---|---|---|---|\n';
const o = ['# Every card\n\nWritten by `node tools/cards.js`. Do not edit by hand.\n'];
o.push(
  '## Heroes\n\n| Name | id | Type | Attack | Defense | Life | Ability |\n|---|---|---|---|---|---|---|\n' +
    Object.entries(H)
      .map(([i, h]) => `| ${h.n} | \`${i}\` | ${TN[h.t]} | ${h.a} | ${h.d} | ${h.l} | ${cl(h.x)} |`)
      .join('\n'),
);
o.push(
  '## Sets\n\n| Tag | 3 in a turn | 5 in a turn |\n|---|---|---|\n' +
    Object.keys(SETS)
      .map((t) => `| ${t} | ${SETS[t][1]} | ${SETS[t][3]} |`)
      .join('\n'),
);
o.push('## Final bosses\n\n' + FINAL.map((i) => `- **${D[i].n}:** ${cl(D[i].mt || D[i].x)}`).join('\n'));
o.push('## Bosses and what they pay\n');
for (const i in LOOT)
  if (D[i]) o.push(`### ${D[i].n} (\`${i}\`, ${TN[D[i].t]})\n\n${stat(D[i])}. ${cl(D[i].mt)}\n\n${head}${LOOT[i].map(row).join('\n')}`);
o.push(
  '## Tales\n\n' +
    Object.values(TALES)
      .map((t) => `- **${t.n}:** ${cl(t.how)}`)
      .join('\n'),
);
o.push(
  '## Events\n\n' +
    Object.values(EV)
      .map((e) => `- **${e[0]}:** ${cl(e[1])}`)
      .join('\n'),
);
for (const t of 'WFL') o.push(`## ${TN[t]}, ${NK[t].length} cards\n\n${head}${NK[t].map(row).join('\n')}`);
const s = o.join('\n\n') + '\n';
fs.writeFileSync(path.join(__dirname, '..', 'CARDS.md'), s);
console.log(
  'WFL'
    .split('')
    .map((t) => TN[t] + ' ' + NK[t].length)
    .join(', '),
  '|',
  Object.keys(H).length,
  'heroes |',
  Object.keys(LOOT).length,
  'bosses',
);
