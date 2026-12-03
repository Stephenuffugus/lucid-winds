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

const article = (n) => (n.indexOf('The ') === 0 ? 'the ' + n.slice(4) : 'the ' + n);
// Where a Thing is, in words, whenever it is not simply resting (part 7 of M3). '' when it is simply resting.
export function whereOf(S, t) {
  const o = t.owner;
  if (o.k === 'in') {
    const v = S.visitors[o.at];
    if (v) return 'inside the ' + v.type + (v.state === 'sit' ? ', sitting on the ' + v.want : '');
    const c = S.things[o.at];
    const inC = 'inside ' + article(formName(c));
    const at = whereOf(S, c);
    if (c.owner.k === 'shelf') return inC + ' on the shelf';
    return at ? inC + ', ' + at.replace(/^on the plain, /, '') : inC + ' on the plain';
  }
  if (o.k === 'guest') {
    const m = t.gTell ? 'up to something' : S.tick - t.gArr < 600 ? 'polite' : 'bored';
    return 'waiting at the glass (' + m + ')';
  }
  if (o.k === 'parcel') return o.why === 'folded' ? 'folded away until dusk' : o.dusk ? 'waiting until dusk: the plain is full' : 'waiting for a free cell';
  if (o.k === 'flight') return 'in the air';
  if (o.k === 'sack') return 'in the potato sack';
  if (o.k === 'shelf') return 'on the shelf, slot ' + (o.at + 1);
  if (o.k === 'jar') return 'in the jar';
  if (o.k === 'well') return 'down the well: it comes back next night';
  if (t.mode === 'glide') return 'blown along by the wind';
  if (t.mode === 'walk') {
    if (S.tick < t.turnUntil) return 'turned round by a signpost';
    if (t.noPath) return 'waiting for a way home';
    return 'walking home';
  }
  if (t.parked) return 'resting after its visit';
  return '';
}
