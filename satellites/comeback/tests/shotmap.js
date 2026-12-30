// node tests/shotmap.js [table 0 to 3]   Middle pad. Rows = flick power, columns = flick angle. The first solid thing or taker hit, and how many bounces follow.
const { TABLES } = require('../table.js'), { planThrow, predict } = require('../sim.js'), T = TABLES[+process.argv[2] || 0];
for (let p = 0.95; p > 0; p -= 0.1) { let l = p.toFixed(2) + ' '; for (let a = -0.9; a <= 0.91; a += 0.15) { const o = predict(T, planThrow(T, 1, a, p)), e = o.hits.find(D => !['star', 'gate', 'door'].includes(D.kind)); l += ((e ? e.id : '-') + '/' + o.n).padEnd(12); } console.log(l); }
