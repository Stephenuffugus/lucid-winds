// node tests/shotmap.js   Right hand. Rows = swipe power, columns = swipe angle (left = inward). Shows what takes the throw and how many things it touches.
const { TABLES } = require('../table.js'), { planThrow, trace } = require('../sim.js'), T = TABLES[process.argv[2] || 'testbed'];
for (let p = 0.95; p > 0; p -= 0.1) { let l = p.toFixed(2) + ' '; for (let a = -0.9; a <= 0.91; a += 0.15) { const h = trace(T, planThrow(T, 1, a, p)), e = h[h.length - 1]; l += ((e && ['bumper', 'ramp', 'vortex', 'portal', 'lock'].includes(e.kind) ? e.id : '-') + '/' + h.length).padEnd(10); } console.log(l); }
