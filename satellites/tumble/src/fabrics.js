// THE CUT CLOTHS. Six sheets of sixteen knitted fabrics (assets/fabrics/<set>-<fingerprint>.webp, a pack's `fabrics`
// line names its sheet; a hero's `fabric` line says which cell and how it lies along a sock). A named sock of those
// packs wears its cloth wherever ONE sock is seen large (a Drawer card, a pack's page, a result); in the heap it wears
// its stitch chart. A sheet is fetched the first time one of its socks is drawn large, never at boot, and until it
// has come the sock is drawn from its chart, so nothing waits and nothing breaks offline.
const sheets = new Map();   // url -> { levels | null, failed, waiting: [fn] }

function halve(l) {
  // the same sheet at half the size (a small card must not shimmer with stitches it cannot show)
  const aw = l.aw >> 1, s = l.s >> 1, src = l.rgba, out = new Uint8ClampedArray(aw * aw * 4);
  for (let y = 0; y < aw; y++) for (let x = 0; x < aw; x++) {
    const o = (y * aw + x) * 4, i = (y * 2 * l.aw + x * 2) * 4, j = i + l.aw * 4;
    for (let c = 0; c < 4; c++) out[o + c] = (src[i + c] + src[i + 4 + c] + src[j + c] + src[j + 4 + c]) >> 2;
  }
  return { rgba: out, aw, s };
}

// a sheet's bytes (four cells by four) at full, half and quarter size
export function levelsOf(rgba, aw) {
  const l0 = { rgba, aw, s: aw >> 2 }, l1 = halve(l0);
  return [l0, l1, halve(l1)];
}

function sheet(url) {
  let e = sheets.get(url);
  if (e) return e;
  e = { levels: null, failed: false, waiting: [] };
  sheets.set(url, e);
  (async () => {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('status ' + res.status);
      const bmp = await createImageBitmap(await res.blob());
      const c = document.createElement('canvas');
      c.width = bmp.width; c.height = bmp.height;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(bmp, 0, 0);
      e.levels = levelsOf(x.getImageData(0, 0, c.width, c.height).data, c.width);
      const w = e.waiting; e.waiting = [];
      for (const fn of w) { try { fn(); } catch (err) { console.warn('TUMBLE: a cloth redraw failed', err); } }
    } catch (err) { e.failed = true; e.waiting = []; console.warn('TUMBLE: cloth sheet not loaded', url, err && err.message); }
  })();
  return e;
}

// fabricOf(app, hero, silId, again) -> what engine/flat.js wants as opts.fabric, or null (not a cloth sock, or its
// sheet has not come yet: then `again`, if given, is called once when it has)
export function fabricOf(app, hero, silId, again = null) {
  if (!hero || !hero.fabric || !app || !app.data) return null;
  const pack = (app.data.packs || []).find((p) => p.id === hero.pack);
  if (!pack || !pack.fabrics) return null;
  const e = sheet(pack.fabrics);
  if (!e.levels) { if (again && !e.failed && e.waiting.length < 400) e.waiting.push(again); return null; }
  const f = hero.fabric;
  const mask = app.game && app.game.atlas && app.game.atlas.masks ? app.game.atlas.masks[silId] : null;
  return { levels: e.levels, cx: f.cell & 3, cy: f.cell >> 2, mode: f.mode, aspect: f.aspect, from: f.from, to: f.to, tone: f.tone || 1,
    mask, maskSize: mask ? Math.round(Math.sqrt(mask.length / 4)) : 0 };
}
