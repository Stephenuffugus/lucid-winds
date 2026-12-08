/* The rules of Today and Passport, no browser: `node portal/test/pass.mjs` */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const here = p => new URL(p, import.meta.url);
const C = createRequire(import.meta.url)('../pass.js'), P = C.PRE;
const real = JSON.parse(readFileSync(here('../route-roster.json'), 'utf8'));

let n = 0;
const test = (name, f) => { f(); n++; console.log('ok   ' + name); };
const mk = (slugs, version = 'r1-test', off = []) => ({ version, games: Object.fromEntries([...slugs, ...off].map(s => [s, { title: s.toUpperCase(), path: '/satellites/' + s + '/', tags: {}, mark: !off.includes(s) }])) });
const shop = (broken = false) => { const m = new Map(); return { m, get: k => m.has(k) ? m.get(k) : null, set: (k, v) => broken ? false : (m.set(k, v), true), keys: () => [...m.keys()] }; };
const play = (s, slug, last = Date.now()) => { const k = P + 'played:' + slug, r = JSON.parse(s.get(k) || '{"count":0}'); s.set(k, JSON.stringify({ first: r.first || last, last, count: r.count + 1, kind: 'run' })); };
const slugs = r => r.stops.map(x => x.slug);
const days = Array.from({ length: 400 }, (_, i) => C.dayOf(Date.UTC(2026, 11, 8 + i)));
const five = mk(['a', 'b', 'c', 'd', 'e']), D = '2026-12-08';

test('three different games on each of 400 days, first visit, part played and all played', () => {
  for (const r of [five, real]) for (const marks of [{}, { a: { count: 1, last: 5 }, hues: { count: 1, last: 5 } }, Object.fromEntries(C.eligible(r).map((s, i) => [s, { count: 1, last: i + 1 }]))])
    for (const d of days) { const p = C.choose(r, marks, {}, d).map(x => x.slug); assert.equal(p.length, 3); assert.equal(new Set(p).size, 3); }
});
test('only games that send the mark; every one of them gets its day as the spotlight', () => {
  const r = mk(['a', 'b', 'c', 'd'], 'x', ['nomark']), seen = {};
  for (const d of days) for (const p of C.choose(r, {}, {}, d)) { assert.notEqual(p.slug, 'nomark'); if (p.role === 'spot') seen[p.slug] = (seen[p.slug] || 0) + 1; }
  assert.deepEqual(Object.keys(seen).sort(), ['a', 'b', 'c', 'd']);
  assert.ok(Math.min(...Object.values(seen)) > 60, JSON.stringify(seen));
});
test('two games make a route of two, one makes one, none makes none', () => {
  assert.equal(new Set(C.choose(mk(['a', 'b']), {}, {}, D).map(x => x.slug)).size, 2);
  assert.equal(C.choose(mk(['a', 'b']), {}, {}, D).length, 2);
  assert.equal(C.choose(mk(['a']), {}, {}, D).length, 1);
  assert.equal(C.choose(mk([]), {}, {}, D).length, 0);
  assert.equal(C.pin(shop(), mk([]), D), null);
  assert.equal(C.pin(shop(), null, D), null);
});
test('the spotlight is the same for everyone on one UTC date, whatever they played, whatever the file order', () => {
  const spot = (r, m, d) => C.choose(r, m, {}, d).find(x => x.role === 'spot').slug;
  for (const d of days) assert.equal(spot(five, {}, d), spot(mk(['e', 'c', 'a', 'd', 'b']), { a: { count: 9, last: 1 }, c: { count: 1, last: 2 } }, d));
  assert.equal(C.dayOf(Date.UTC(2026, 11, 8, 23, 59)), '2026-12-08');
  assert.equal(C.ALGO, 'beam-route-1');
  assert.equal(days.slice(0, 6).map(d => spot(five, {}, d)).join(''), 'aecdae');   /* frozen: a change here needs a new ALGO version */
});
test('the discovery has no mark; with none left it is the longest unplayed, called rediscover; the third was played', () => {
  for (const d of days) {
    const spot = C.choose(five, {}, {}, d).find(x => x.role === 'spot').slug, rest = ['a', 'b', 'c', 'd', 'e'].filter(x => x !== spot);
    const m = Object.fromEntries(rest.slice(1).map((s, i) => [s, { count: 1, last: 10 + i }]));
    let p = C.choose(five, m, {}, d);
    assert.deepEqual(p.find(x => x.role === 'new'), { slug: rest[0], role: 'new' });
    assert.equal(p[2].role, 'again'); assert.ok(m[p[2].slug]);
    m[rest[0]] = { count: 1, last: 3 }; m[spot] = { count: 1, last: 1 };
    p = C.choose(five, m, { [rest[1]]: true }, d);
    assert.deepEqual(p[0], { slug: rest[0], role: 'rediscover' });
    assert.ok(!p.some(x => x.role === 'new'));
    assert.deepEqual(p[2], { slug: rest[1], role: 'again' });   /* the heart wins over the latest */
  }
});
test('a first visit gets a starter as its third stop', () => {
  for (const d of days) { const p = C.choose(real, {}, {}, d); assert.equal(p[2].role, 'start'); assert.ok(C.STARTERS.includes(p[2].slug)); }
  for (const s of C.STARTERS) assert.ok(real.games[s] && real.games[s].mark, s + ' is a pilot');
});
test('a pinned route outlives a new day, a new roster and a withdrawn game, and done stops stay done', () => {
  const s = shop(), r = C.pin(s, five, D), [x, y, z] = slugs(r);
  assert.equal(r.roster, 'r1-test'); assert.equal(r.id, 'route-1');
  play(s, x);
  const later = mk(['a', 'b', 'c', 'd', 'e', 'f', 'g'].filter(q => q !== y), 'r1-new'), r2 = C.pin(s, later, '2026-12-20');
  assert.deepEqual(r2, r);
  const st = C.settle(s, later, r2);
  assert.deepEqual(st.stops.map(q => [q.slug, q.done, q.gone]), [[x, true, false], [y, false, true], [z, false, false]]);
  const r3 = C.swap(s, later, r.id, 1, y);
  assert.ok(later.games[slugs(r3)[1]]); assert.equal(new Set(slugs(r3)).size, 3); assert.equal(slugs(r3)[0], x);
});
test('Swap: free, never a game already on the route, goes round all the others, not for a done stop or an old tab', () => {
  const s = shop(); let r = C.pin(s, five, D); const first = slugs(r), seen = new Set();
  for (let i = 0; i < 12; i++) { r = C.swap(s, five, r.id, 1, slugs(r)[1]); assert.equal(new Set(slugs(r)).size, 3); assert.equal(slugs(r)[0], first[0]); seen.add(slugs(r)[1]); }
  assert.equal(seen.size, 3);
  play(s, slugs(r)[1]);
  assert.deepEqual(slugs(C.swap(s, five, r.id, 1, slugs(r)[1])), slugs(r));
  assert.deepEqual(slugs(C.swap(s, five, 'route-99', 0, first[0])), slugs(r));
  assert.deepEqual(slugs(C.swap(s, five, r.id, 0, 'zzz')), slugs(r));
  const t = shop(), q = C.pin(t, mk(['a', 'b', 'c']), D);
  assert.equal(C.swapTo(mk(['a', 'b', 'c']), q, 0), null);
});
test('a stop swapped in after it was played needs one new run, not an old one', () => {
  const s = shop(); ['a', 'b', 'c', 'd', 'e'].forEach((x, i) => { play(s, x, i + 1); play(s, x, i + 1); });
  let r = C.pin(s, five, D); assert.ok(C.settle(s, five, r).stops.every(x => !x.done));
  r = C.swap(s, five, r.id, 0, slugs(r)[0]); assert.ok(!C.settle(s, five, r).stops[0].done);
  play(s, slugs(r)[0]); assert.ok(C.settle(s, five, r).stops[0].done);
});
test('two tabs finishing the same route make ONE completion; a second look adds none; the next route is a new one', () => {
  const s = shop(), a = C.pin(s, five, D), b = C.pin(s, five, D);
  assert.equal(a.id, b.id);
  slugs(a).forEach(x => play(s, x));
  assert.ok(C.settle(s, five, a).saved); assert.ok(C.settle(s, five, b).saved); C.settle(s, five, C.readRoute(s));
  assert.equal(C.souvenirs(s).length, 1); assert.equal(C.souvenirs(s)[0].games.length, 3);
  const c = C.renew(s, five, D, a.id), e = C.renew(s, five, D, b.id);
  assert.equal(c.id, 'route-2'); assert.equal(e.id, 'route-2');
  assert.ok(!C.settle(s, five, c).complete); assert.equal(C.souvenirs(s).length, 1);
});
test('letting a route go the same day brings other games beside the spotlight; a lost route key never reuses an id', () => {
  const s = shop(), a = C.pin(s, five, D), b = C.renew(s, five, D, a.id), spot = a.stops.find(x => x.role === 'spot').slug;
  assert.deepEqual(slugs(b).filter(x => slugs(a).includes(x)), [spot]);
  slugs(b).forEach(x => play(s, x)); C.settle(s, five, b); s.m.delete(P + 'route');
  assert.equal(C.pin(s, five, D).id, 'route-3');
});
test('a browser that keeps nothing: the route is still made, and a finish is never called saved', () => {
  const s = shop(true), r = C.pin(s, five, D); assert.equal(r.stops.length, 3);
  slugs(r).forEach(x => s.m.set(P + 'played:' + x, '{"count":1,"last":1}'));
  const st = C.settle(s, five, r); assert.equal(st.complete, true); assert.equal(st.saved, false);
});
test('broken saved text is read as nothing', () => {
  const s = shop(); s.set(P + 'route', '{"id":'); s.set(P + 'played:a', 'null'); s.set(P + 'played:b', '[]'); s.set(P + 'fav:a', '7');
  assert.deepEqual(C.readMarks(s), {}); assert.deepEqual(C.readFavs(s), {}); assert.equal(C.pin(s, five, D).stops.length, 3);
});
test('the balance, in the agreed words', () => {
  const b = x => C.balance({ ready: true, online: true, signedIn: false, confirmed: 0, pending: 0, ...x });
  assert.deepEqual(b({ signedIn: true, confirmed: 42, pending: 9 }), { wait: false, text: '42 Sunbeams · 1 plant ready · 12 toward the next' });
  assert.equal(b({ signedIn: true, confirmed: 60 }).text, '60 Sunbeams · 2 plants ready · 0 toward the next');
  assert.equal(b({ signedIn: true, confirmed: -4 }).text, '0 Sunbeams · 0 plants ready · 0 toward the next');
  assert.equal(b({ pending: 41 }).text, '41 collected on this browser. Growing a plant needs a free account, and not every Sunbeam collected before sign-in carries over.');
  assert.deepEqual(b({ ready: false, last: 42 }), { wait: true, text: 'Last saved: 42' });
  assert.deepEqual(b({ online: false, signedIn: true, confirmed: 42, last: 42 }), { wait: true, text: 'Last saved: 42' });
  assert.equal(b({ ready: false }).wait, true);
});
test('the mark: counts runs, one ending told twice is one run, odd slugs and a full browser are harmless', () => {
  const m = new Map(); let now = 1e12, full = false;
  const w = { localStorage: { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { if (full) throw new Error('full'); m.set(k, v); } } };
  vm.runInNewContext(readFileSync(here('../../pass-mark.js'), 'utf8'), { window: w, Date: { now: () => now } });
  const M = w.PassMark, rec = () => JSON.parse(m.get(P + 'played:hues'));
  assert.equal(M.played('hues', 'run'), true); now += 50; M.played('hues', 'run'); assert.equal(rec().count, 1);
  now += 60000; M.played('hues', 'kept'); assert.deepEqual(rec(), { first: 1e12, last: now, count: 2, kind: 'kept' });
  now -= 9e9; M.played('hues'); assert.equal(rec().count, 3); assert.equal(rec().kind, 'run');
  assert.equal(M.played('../x'), false); full = true; now += 5000; assert.equal(M.played('hues'), false); assert.equal(m.size, 1);
});
console.log(n + ' tests passed');
