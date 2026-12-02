// "Heavy Slick Fishplant, 2nd generation"
const SHOWN = { Tuber: 'Potato' };
export function formName(t) {
  if (t.fix) return t.fix.kind;
  if (t.variant) return t.variant;
  return SHOWN[t.fam] || t.fam;
}
export function ordinal(n) {
  const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th';
  return n + s;
}
export function nameOf(t) {
  const pre = t.traits.length ? t.traits.join(' ') + ' ' : '';
  const form = pre && formName(t).indexOf('The ') === 0 ? formName(t).slice(4) : formName(t); // "Heavy Spare Room", not "Heavy The Spare Room"
  return pre + form + ', ' + ordinal(t.gen) + ' generation';
}
export function formsOf(t) {
  const out = [];
  for (const [f, v] of t.lineage) { const n = v || SHOWN[f] || f; if (out[out.length - 1] !== n) out.push(n); }
  return out;
}
