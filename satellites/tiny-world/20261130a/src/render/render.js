// Canvas renderer: terrain canvas, y-sorted things and creatures, night, weather and effects.
// Reads sim state; never writes it. Draws in logical pixels; CSS scales the canvas by an integer.
import { sprite, palette, tileHash, atlasRef, atlasImage, watchCanvas, restored, repaintSprites } from '../art/sprites.js';
import { flies, inWater, climeAt, seasonOf, weatherOf, SEASONS, W_CLEAR, W_SNOW, W_FOG, W_DROUGHT } from '../sim/world.js'; // design 20: the season and the sky, read only
import { ent, G_TAKE } from '../sim/ents.js';
import { heartAt } from '../ui/find.js'; // design 19 A6: the heart that says here it is (DOM free: the fixture reads the same beat)

// The world is drawn through a camera (camera.js): terrain in chunks of 16×16 tiles, each an offscreen
// canvas redrawn only when one of its tiles changed (animated water and lava keep four phases); only what the
// camera sees is drawn. Draws in logical pixels under the camera's whole-number zoom.
const CHUNK = 16; // tiles per chunk side

// Design 19, his calls of 30 Sep evening (flag `digsUnder`, creatures.json `digs`): "Moles can dig under a fence of course." One that
// digs, on its feet on a fence tile, is under the ground there, and is not drawn while it crosses: the look (dev/look-hc30-eve.mjs)
// found it drawn over the rails and then behind them, a mole walking THROUGH her fence. Render only: the sim never reads it.
function underFence(w, e) {
  const E = w.E;
  if (!w.R.flags.digsUnder || !(w.C.S[E.kind[e]].digs > 0) || E.alt[e] > 0) return false;
  const tx = Math.floor(E.x[e] / w.T), ty = Math.floor(E.y[e] / w.T);
  if (tx < 0 || ty < 0 || tx >= w.cols || ty >= w.rows) return false;
  const s = w.grid[ty * w.cols + tx];
  return !!(s && s.def === w.C.BLD.fence);
}

// Design 20 part 2, chapter 8, SNOW ON THE ROOFS (flag snowRoofs; art.season.winter.roofs): in winter, and while spring thaws it, a roof
// (a house of any kind, a barn, a tower, a castle) takes a cap of snow when snow lies within roofNear tiles of it, and the cap goes when the
// snow near it does. How many pixels deep it lies (0: no cap). Render only, and DOM free, so a fixture asks the very same question.
export function roofSnow(art, w, d, tx, ty, season) {
  const W0 = art.season && art.season.winter, depth = W0 && W0.roofs ? W0.roofs[d.spr] | 0 : 0;
  if (!(depth > 0) || !(season === 3 || season === 0) || !w.R.flags.snowRoofs) return 0;
  const n = W0.roofNear | 0, snow = w.C.tid.snow, cols = w.cols, terr = w.terr;
  for (let y = Math.max(0, ty - n), y1 = Math.min(w.rows - 1, ty + n); y <= y1; y++) for (let x = Math.max(0, tx - n), x1 = Math.min(cols - 1, tx + n); x <= x1; x++) if (terr[y * cols + x] === snow) return depth;
  return 0;
}
// (and the night by season: art.season.<name>.night, or null for the night as it always was; with the flag)
export function nightOf(art, w, season) { return season >= 0 && w.R.flags.snowRoofs && art.season && art.season[SEASONS[season]] ? art.season[SEASONS[season]].night || null : null; }

export function createRenderer(cv, art, cam) {
  const ctx = cv.getContext('2d');
  const ncan = document.createElement('canvas'), nctx = ncan.getContext('2d');
  let animPhase = 0, animT = 0, epoch = -1, ncx = 0, ncy = 0, chunks = [], world = null, cssPx = 0, seenRestores = 0;
  const PAL = palette();
  const stats = { chunkRedraws: 0, findHearts: 0 }; // for tools: how many chunk canvases were drawn, and frames a find's heart was drawn in (A6)
  const rgb = new Map(); // '#rrggbb' -> [r, g, b]
  const col = (c) => { let v = rgb.get(c); if (!v) { const n = parseInt(c.slice(1), 16); v = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; rgb.set(c, v); } return v; };
  // Design 20, THE LIVING YEAR: the ground by season (art.season.<name>.ground). Every pixel of PLANT ground (a terrain tagged plant
  // and not liquid: the grass, the meadow, the clover, the tall grass, the moss, the crops; never the water, the sand, the rock, the
  // snow, the ice, the path or the dirt) is mixed toward the season's colour and scaled per channel, the result cached per season by
  // colour string, so drawChunk costs one Map lookup more a pixel. Summer has no entry and seasons off is -1: both take col() itself,
  // so the game draws exactly as it did. When the season turns, every chunk is drawn again (frame(), as syncTerrain does on an epoch).
  let season = -1, seasonSeen = -2, shiftDef = null, shiftMap = null;
  const shiftMaps = [new Map(), new Map(), new Map(), new Map()], ONE = [1, 1, 1];
  const plantDef = new Map(); // terrain def -> whether the season's shift reaches it
  const isPlant = (def) => { let p = plantDef.get(def); if (p === undefined) { const tg = def.tags || []; p = tg.indexOf('plant') >= 0 && tg.indexOf('liquid') < 0 && tg.indexOf('water') < 0; plantDef.set(def, p); } return p; };
  function shifted(c) {
    let v = shiftMap.get(c);
    if (!v) {
      const b = col(c), m = col(shiftDef.mix), wg = shiftDef.w || 0, mul = shiftDef.mul || ONE;
      v = [0, 0, 0];
      for (let i = 0; i < 3; i++) v[i] = Math.max(0, Math.min(255, Math.round((b[i] * (1 - wg) + m[i] * wg) * mul[i])));
      shiftMap.set(c, v);
    }
    return v;
  }
  function setSeason(s) {
    seasonSeen = season = s;
    const sea = s >= 0 && art.season ? art.season[SEASONS[s]] : null;
    shiftDef = sea && sea.ground && sea.ground.mix ? sea.ground : null;
    shiftMap = shiftDef ? shiftMaps[s] : null;
    for (const c of chunks) c.ok.fill(false);
  }

  function resize(w) {
    world = w;
    ncx = Math.ceil(w.cols / CHUNK); ncy = Math.ceil(w.rows / CHUNK);
    chunks = [];
    for (let i = 0; i < ncx * ncy; i++) chunks.push({ cans: [], ok: [false, false, false, false], anim: false });
    epoch = -1;
  }

  // Draws one chunk's tiles for animation phase p into its canvas (pixels through ImageData: fast enough to
  // redraw a whole 192×192 world at once).
  // Footprints in the mud (design 15 C1): render only, a fixed ring, oldest overwritten.
  const prints = new Array(240).fill(null);
  let printN = 0, printAt = -99;

  function drawChunk(w, ci, p) {
    const c = chunks[ci], cx = ci % ncx, cy = (ci / ncx) | 0, tx0 = cx * CHUNK, ty0 = cy * CHUNK;
    const tw = Math.min(CHUNK, w.cols - tx0), th = Math.min(CHUNK, w.rows - ty0);
    let can = c.cans[p];
    if (!can) { can = c.cans[p] = watchCanvas(document.createElement('canvas')); can.width = tw * 8; can.height = th * 8; }
    const g = can.getContext('2d'), img = g.createImageData(tw * 8, th * 8), d = img.data;
    let anim = false;
    const mix = art.edgeMix || null; // how far one ground frays into the next (art.json); null or [] keeps hard edges
    for (let ty = ty0; ty < ty0 + th; ty++) for (let tx = tx0; tx < tx0 + tw; tx++) {
      const i = ty * w.cols + tx, t = w.terr[i], def = w.C.TERR[t];
      // Ground meets ground along a frayed line, not a ruled one. Every pond in this game was a rectangle and
      // every snow patch a square, which is the whole of "the world looks sloppy": nothing in nature has a
      // straight edge. Each tile lets its neighbour's colour bleed a pixel or two in, by the same tile hash the
      // ground already uses, so it is deterministic, costs nothing per frame (chunks are cached) and the sim
      // never sees it. The bleed is one way: a tile borrows, it never writes into its neighbour.
      let eL = null, eR = null, eU = null, eD = null;
      if (mix && mix.length) {
        const n = (j2) => w.C.TERR[w.terr[j2]];
        if (tx > 0 && w.terr[i - 1] !== t) eL = n(i - 1);
        if (tx < w.cols - 1 && w.terr[i + 1] !== t) eR = n(i + 1);
        if (ty > 0 && w.terr[i - w.cols] !== t) eU = n(i - w.cols);
        if (ty < w.rows - 1 && w.terr[i + w.cols] !== t) eD = n(i + w.cols);
      }
      const frayed = eL || eR || eU || eD;
      // Design 19 G1.7: a water plant eaten down draws its bare look (`bare` in terrain.json: its own colours, and
      // the pads or the fronds gone) until it grows back, the way the lawn does under sheep.
      const bare = w.eaten[i] > 0 && def.bare ? def.bare : null;
      const cols = t === w.C.tid.grass && w.eaten[i] > 0 ? art.eatenGrass : bare ? bare.cols || def.cols : def.cols, ph = def.anim ? p : 0, rock = t === w.C.tid.rock;
      const plantT = shiftMap !== null && isPlant(def); // design 20: this tile's ground takes the season's colour
      if (def.anim) anim = true;
      // Design 15 C1: tall grass. Blades two or three pixels high standing anywhere up each tile, scattered by
      // the hash of their own column (not a pattern: every third pixel in a row reads as woven matting, and all
      // of them at the top of the tile draws the field in stripes — both looked at, 20 Sep), and their tips lean
      // as the phase turns, so a field of it sways.
      const blade = bare ? bare.blades : def.blades, lean = blade && (ph & 1) ? 1 : 0;
      // Design 15 C1: a meadow is grass with a couple of flowers on each tile, all of a colour within the tile
      // (so a field reads as patches of colour, not confetti); ash is grey with paler flecks through it.
      const flowers = def.flowers, flowerCol = flowers ? flowers[Math.floor(tileHash(tx, ty, 2) * flowers.length) % flowers.length] : null;
      const flecks = bare ? bare.flecks : def.flecks, shine = def.shine, glint = def.glint;
      // 4 Oct 2026 (the lead's look at her pond): a lily pad is a round leaf with its notch, sometimes a second small
      // one and a flower, not two green specks in the shallows' blue (one pad grown in her pond could not be seen at
      // any zoom). Fixed to the tile, so the water shimmers under a still pad; an eaten pond keeps its bare look.
      const pads = bare ? null : def.pads;
      let padAt = null;
      if (pads) {
        const cx = 2 + Math.floor(tileHash(tx, ty, 6) * 4), cy = 2 + Math.floor(tileHash(tx, ty, 7) * 4);
        const notch = Math.floor(tileHash(tx, ty, 8) * 4), two = tileHash(tx, ty, 9) < pads.two;
        const fl = pads.flowers && tileHash(tx, ty, 10) < pads.flower ? pads.flowers[Math.floor(tileHash(tx, ty, 11) * pads.flowers.length) % pads.flowers.length] : null;
        const c2x = cx <= 3 ? 6 : 1, c2y = cy <= 3 ? 6 : 1;
        padAt = (k, j) => {
          const dx = k - cx, dy = j - cy, ax = Math.abs(dx), ay = Math.abs(dy);
          if (ax <= 2 && ay <= 2 && !(ax === 2 && ay === 2)) {
            // the notch: a slit from the middle to the edge, the way a lily pad is cut
            if ((notch === 0 && dy === 0 && dx > 0) || (notch === 1 && dx === 0 && dy > 0) || (notch === 2 && dy === 0 && dx < 0) || (notch === 3 && dx === 0 && dy < 0)) return null;
            if (fl && dx === 0 && (dy === 0 || dy === -1)) return fl;
            return dy === 2 || (dy === 1 && ax === 2) ? pads.rim : pads.col;
          }
          if (two && Math.abs(k - c2x) + Math.abs(j - c2y) <= 1) return j - c2y === 1 ? pads.rim : pads.col;
          return null;
        };
      }
      // Design 15 C1: a field in three stages — dots in the drills, then stalks, then gold ears on them.
      const sprout = def.sprout, stalk = def.stalk, ear = def.ear;
      const shineX = shine ? Math.floor(tileHash(tx, ty, 1) * 8) : -1, shineY = shine ? Math.floor(tileHash(tx, ty, 3) * 8) : -1;
      const groundPh = blade ? 0 : ph; // a swaying terrain moves its blades, not the ground under them
      for (let j = 0; j < 8; j++) for (let k = 0; k < 8; k++) {
        const r = tileHash(tx * 8 + k, ty * 8 + j, groundPh);
        let cc = cols[r < 0.6 ? 0 : r < 0.82 ? 1 : 2], plant = plantT;
        if (frayed) {
          const gx = tx * 8 + k, gy = ty * 8 + j;
          // How deep this stretch of edge bleeds: coarse, so neighbouring pixels agree and it reads as a run.
          const deep = (seed, along) => Math.floor(tileHash(seed, (along >> 1) * 7 + 3, 5) * mix.length * 1.35);
          let nb = null;
          if (eL && k < deep(1, gy)) nb = eL;
          else if (eR && 7 - k < deep(2, gy)) nb = eR;
          else if (eU && j < deep(3, gx)) nb = eU;
          else if (eD && 7 - j < deep(4, gx)) nb = eD;
          if (nb) { const nc = nb.cols; cc = nc[r < 0.6 ? 0 : r < 0.82 ? 1 : 2]; plant = shiftMap !== null && isPlant(nb); } // (a borrowed pixel is its owner's ground)
        }
        if (blade) {
          // Each column of pixels may carry one blade, two or three high, standing anywhere up the tile: keeping
          // them all at the top drew a field in stripes, one band per tile (looked at, 20 Sep).
          const gx = tx * 8 + k, gy = ty * 8;
          const h = tileHash(gx, gy, 0);
          if (h < 0.5) {
            const tall = h < 0.2 ? 3 : 2, base = 2 + Math.floor(tileHash(gx, gy + 3, 0) * 6);
            const tip = base - tall + 1;
            if (j >= tip && j <= base) cc = blade;
            // the tip leans as the phase turns, so the field sways
            if (lean && j === tip - 1 && tileHash(gx, gy + 5, 0) < 0.5) cc = blade;
          }
        }
        if (sprout || stalk) { // a field: drills two pixels apart, each with a shoot of its own height in it
          const gx = tx * 8 + k, drill = k % 2 === 0;
          const h = tileHash(gx, ty * 8 + (j < 4 ? 0 : 4), 2); // two bands a tile, so a field is not one comb
          if (drill && sprout && j % 3 === 1) cc = sprout;
          if (drill && stalk) {
            const top = ear ? (h < 0.35 ? 1 : h < 0.75 ? 2 : 0) : (h < 0.4 ? 4 : h < 0.8 ? 3 : 2);
            if (j > top) cc = stalk;
            else if (j === top && ear) cc = ear; // the head on it
          }
        }
        if (flowerCol && j > 0 && j < 7 && tileHash(tx * 8 + k, ty * 8 + j, 3) < 0.035) cc = flowerCol;
        if (flecks && tileHash(tx * 8 + k, ty * 8 + j, 3) < 0.07) cc = flecks;
        if (shine && k === shineX && j === shineY) cc = shine; // one wet glint per tile of mud
        if (glint && k === (j * 3 + 1) % 8 && j === ((tx + ty) % 3) + 2) cc = glint; // and one hard one on glass
        if (rock) { if (j === 7) cc = art.rockBottom; else if (j === 0) cc = art.rockTop; }
        if (padAt) { const pc = padAt(k, j); if (pc) cc = pc; }
        const v = plant ? shifted(cc) : col(cc), o = (((ty - ty0) * 8 + j) * tw * 8 + (tx - tx0) * 8 + k) * 4;
        d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    c.anim = anim; c.ok[p] = true;
    stats.chunkRedraws++;
  }

  // Bring the chunks up to date with the sim's dirty tiles: a changed tile makes its chunk stale (all phases).
  function syncTerrain(w) {
    if (w.epoch !== epoch) { for (const c of chunks) c.ok.fill(false); epoch = w.epoch; }
    for (const i of w.dirty) { const c = chunks[(((i / w.cols) | 0) / CHUNK | 0) * ncx + ((i % w.cols) / CHUNK | 0)]; c.ok.fill(false); }
    for (const i of w.dirty) w.dirtyMark[i] = 0;
    w.dirty.length = 0;
  }

  // Water and lava shimmer: four phases, stepped every half second of real time (chunks keep all four).
  function animate(w, dt) {
    animT += dt;
    frameDt = dt; skyT += dt; // design 20: how far the snow and the leaves fall this frame, and the sky's own clock for their sway and the fog's drift (real time, never the sim's)
    if (animT > 0.5) { animT = 0; animPhase = (animPhase + 1) % 4; }
  }
  // Design 20, THE LIVING YEAR: the sky's particles (art.weather.snow, art.season.autumn.leaves). Fixed arrays of world px pairs,
  // filled on the spell's first frame over the whole view (a sky already full, not a front arriving from the top edge), then each
  // falls at its rate with a sideways sway and is set down again at the top of the view when it leaves it. Cosmetic rand only.
  let frameDt = 0, skyT = 0, snowOn = false, leafOn = false;
  const SNOW_MAX = 120, LEAF_MAX = 60, snow = new Float32Array(SNOW_MAX * 2), leaf = new Float32Array(LEAF_MAX * 2);
  function drift(P, n, fall, sway, rnd, rx, ry, rw, rh, fresh) {
    for (let i = 0; i < n; i++) {
      let x = P[i * 2], y = P[i * 2 + 1];
      if (fresh) { x = rx + rnd() * rw; y = ry + rnd() * rh; }
      else {
        y += fall * frameDt; x += Math.sin(skyT * 1.7 + i * 1.3) * sway * frameDt;
        if (y > ry + rh || x < rx - 2 || x > rx + rw + 2) { y = ry - 1 - rnd() * 3; x = rx + rnd() * rw; } // out at the bottom or the side: back at the top
        else if (y < ry - 4) y = ry + rnd() * rh; // (the view jumped: scattered again, not a sky emptied)
      }
      P[i * 2] = x; P[i * 2 + 1] = y;
    }
  }

  // Where a creature is drawn: between its last two sim positions, unless it jumped (a drop or a snap).
  const lerpPos = (a, b, k) => (Math.abs(b - a) > 8 ? b : a + (b - a) * k);

  // e: a creature's slot; the renderer reads the sim's store directly (read only), never through views.
  // hop: px it is lifted by a poke; outline: the eraser's red outline (design 14 §3); at: [x, y] to draw it at instead of
  // where the sim has it (a creature in the hand, drawn at the finger, lifted by `hop`).
  function drawEnt(w, e, selected, k, time, lag, hop = 0, outline = false, at = null) {
    const E = w.E, kind = E.kind[e];
    const flash = E.flash[e] + lag; // as of this frame, so the hurt blink runs at 30 Hz between steps too
    if (flash > 0 && Math.floor(flash * 30) % 2) return;
    // A bug (design 18 pack 1's one tag) is drawn at HALF size, whole pixels: a butterfly as big as a sheep and a
    // bee as big as a person were the dawn meadow's loudest thing (F3, QUESTIONS Q48). Every other creature keeps
    // the size it has always had.
    const S = w.C.S, sp = S[kind], G = E.gear[e], ref = spriteOf(w, e, kind, sp, G), sz = sp.tags && sp.tags.indexOf('bug') >= 0 ? 4 : E.baby[e] ? 6 : 8;
    const X = Math.round(at ? at[0] : lerpPos(E.px[e], E.x[e], k)), Y0 = Math.round(at ? at[1] : lerpPos(E.py[e], E.y[e], k));
    // Design 19 A7: one she named floating in its rescue bubble (its last water painted away) floats a little off the ground,
    // bobbing, under the parachute's canopy (the existing picture: the design's "drawn as the existing parachute bubble"), the
    // canopy two pixels lower than a person's (a fish's picture has two empty rows over its back: the strings stopped short of it).
    const bub = E.bubbleT[e] > 0 && !(E.alt[e] > 0);
    const alt = (E.alt[e] > 0 ? E.alt[e] : E.perch[e] ? 7 : sp.ufo ? 7 + Math.sin(time * 4 + E.born[e]) * 1.5 : bub ? 5 + Math.sin(time * 3 + E.born[e]) * 1.5 : 0) + hop, Y = Y0 - Math.round(alt);
    if (alt > 0 && !E.perch[e]) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(X - 3, Y0, 6, 1); }
    if ((E.chute[e] && E.alt[e] > 0) || bub) {
      const Yc = bub ? Y + 2 : Y;
      ctx.fillStyle = '#d43b3b'; ctx.fillRect(X - 3, Yc - 17, 6, 1); ctx.fillRect(X - 5, Yc - 16, 10, 2);
      ctx.fillStyle = '#f4f4f0'; ctx.fillRect(X - 2, Yc - 16, 1, 2); ctx.fillRect(X + 1, Yc - 16, 1, 2);
      ctx.fillStyle = '#1b1b26'; ctx.fillRect(X - 5, Yc - 14, 1, 2); ctx.fillRect(X + 4, Yc - 14, 1, 2); ctx.fillRect(X - 4, Yc - 12, 1, 2);
      ctx.fillRect(X + 3, Yc - 12, 1, 2); ctx.fillRect(X - 3, Yc - 10, 1, 2); ctx.fillRect(X + 2, Yc - 10, 1, 2);
    }
    if (E.cargo[e]) { ctx.globalAlpha = 0.35; ctx.fillStyle = '#7be04a'; ctx.fillRect(X - 2, Y - 1, 4, alt + 1); ctx.globalAlpha = 1; }
    // Swimmers show only their top half.
    const gz = E.bigT[e] !== 0 ? 2 : 1; // a giant is twice everything (design 17): its clip, its bars, its ring (and design 18's plain big, which is drawn the same and tagged nothing)
    if (inWater(w, e) && !flies(w, e) && !sp.water) { ctx.save(); ctx.beginPath(); ctx.rect(X - 6 * gz, Y - 12 * gz + (gz - 1) * 3, 12 * gz, 9 * gz); ctx.clip(); }
    else ctx.save();
    ctx.translate(X, Y + 1);
    // A giant (design 17) is everything it was, twice the size: the sprite, the hat, the sword. Whole pixels, so
    // it stays crisp. It grows over the first half second and shrinks over the last, so the change is SEEN.
    const bigT = Math.abs(E.bigT[e]), big = bigT > 0 ? (bigT < 0.5 || bigT > w.R.react.giantSec - 0.4 ? 1.5 : 2) : 1;
    // Design 18 pack 5: a creature asleep in a DISGUISE is not mirrored. A crate has no left and no right, and
    // the crate sprite is not symmetric, so a mimic facing left was a crate with its dark end on the wrong side
    // — measured at 32 of its 64 pixels, against 0 facing right (dev/look-18f.mjs). Half of them were wrong
    // half the time and no gate could see it, because the swap is the renderer's. A recolour (`sleepOver`, the
    // gargoyle turning to stone) still faces the way it was facing: it is still itself, only grey.
    const hidden = sp.sleepSpr && E.sleepT[e] !== 0;
    ctx.scale((hidden ? 1 : E.face[e]) * big, big);
    const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(x - 4, y - 8, ww || 1, hh || 1); };
    if (G.wings && !E.baby[e]) { p('#f4f4f0', -1, 2, 2, 3); p('#f4f4f0', -2, 1, 1, 2); }
    ctx.drawImage(ATL, ref.sx, ref.sy, 8, 8, -sz / 2, -sz, sz, sz);
    if (!E.baby[e]) {
      if (G.armor) { if (sp.humanoid) p(art.armorTint[G.armor], 2, 0, 4, 1); else p(art.armorTint[G.armor], 2, 2, 3, 1); }
      if (G.crown) p(PAL.y, 2, -1, 4, 1);
      // The piece worn on the head, when it has a drawing for the field (art.hats). Every piece shows in the
      // inspector's paper doll; only the ones that read at 8 px are drawn on the creature itself.
      if (G.head && art.hats[G.head]) for (const q of art.hats[G.head]) p(PAL[q[0]], q[1], q[2], q[3], q[4]);
      else if (G.head) headPiece(G.head); // no hand drawing: its own picture, top down, sits on the head
      if (G.boots && sp.humanoid) { p('#d43b3b', 2, 7); p('#d43b3b', 5, 7); }
      if (G.shield) { p(G.shieldCol, 0, 3, 2, 4); p(PAL.y, 0, 4, 1, 2); }
      // (his note, 4 Oct 2026: "Nothing happens when I place a teddy bear or the ball or the sheep costume": a piece in the HAND was
      // drawn nowhere on the field, so a teddy given to a person left the person as it was.) Its own picture, small, held at its
      // side where a shield is held (a shield is a hand piece too, and keeps its own drawing above).
      else if (G.hand) handPiece(G.hand);
      const wp = w.C.WEAP[G.weapon];
      if (wp) for (const q of art.overlays[wp.spr]) p((wp.over && wp.over[q[0]]) || PAL[q[0]], q[1], q[2], q[3], q[4]);
    }
    ctx.restore();
    if (E.frozen[e] > 0) { ctx.globalAlpha = 0.55; ctx.fillStyle = '#bfe6f2'; ctx.fillRect(X - 4 * gz, Y + 1 - 8 * gz, 8 * gz, 8 * gz); ctx.globalAlpha = 1; }
    // Design 18 A5: asleep. One small z rises over its head and fades, on its own clock (its id), so a barn
    // full of sleeping animals is a drift and not one flashing row. Drawn from the creature's own state, never
    // from an effect record: the sim stays out of it, and nothing here is in a hash or a save.
    // ...and never over a creature that has a look for being asleep: a crate with a z rising off it is not a
    // crate, and the whole of the mimic is that she cannot tell (design 18 pack 5).
    if (E.sleepT[e] !== 0 && !(E.errT[e] > 0) && !E.inside[e] && !sp.sleepSpr && !sp.sleepOver) {
      // Two small z's rising, a one pixel shadow and no outline (F3, QUESTIONS Q48): the old 3x5 Z in its outline
      // was a "2" on a dark badge at both widths, and a sleeping sheep read as a sheep with a number.
      const zt = ((time * 0.5 + E.id[e] * 0.37) % 1), zy = Y - 11 - Math.round(zt * 3);
      ctx.globalAlpha = 0.35 + 0.65 * (1 - zt);
      zee(X + 3, zy);
      ctx.globalAlpha *= 0.7;
      zee(X + 6, zy - 4);
      ctx.globalAlpha = 1;
    }
    const top = Y - 10 - (gz - 1) * 8; // where the bars over its head go: above a giant's head, not inside it
    if (E.bless[e] > 0) { ctx.fillStyle = PAL.y; ctx.fillRect(X - 2, top, 4, 1); }
    const mx = sp.hp, hp = E.hp[e];
    if (hp < mx - 0.5) {
      ctx.fillStyle = '#1b1b26'; ctx.fillRect(X - 4, top, 8, 1);
      ctx.fillStyle = hp < mx * 0.35 ? '#d43b3b' : '#7be04a'; ctx.fillRect(X - 4, top, Math.max(1, Math.round((8 * hp) / mx)), 1);
    }
    if (outline) { ctx.fillStyle = PAL.r; ctx.fillRect(X - 6, Y - 10, 12, 1); ctx.fillRect(X - 6, Y + 1, 12, 1); ctx.fillRect(X - 6, Y - 10, 1, 12); ctx.fillRect(X + 5, Y - 10, 1, 12); }
    if (e === selected) {
      ctx.fillStyle = '#ffd23f';
      const x = X - 6 * gz, y = Y + 1 - 12 * gz;
      for (const r of SEL) ctx.fillRect(x + r[0] * gz, y + r[1] * gz, r[2] * gz, r[3] * gz);
    }
  }
  // Each slot remembers its atlas slot and what it was made from (kind, looks object, armour), so the key
  // string is built only when one of them changes, not per creature per frame.
  const ATL = atlasImage(), refKind = [], refOver = [], refArmor = [], refDoze = [], refSlot = [], refBody = [];
  // Design 18 pack 5: a creature may have a second look for being ASLEEP. A mimic asleep IS a crate (the same
  // sprite the crate uses, with no recolour, so there is no tell) and a gargoyle asleep is grey stone. Render
  // only: the sim never reads either, so nothing here moves a hash or a save, and `dozing` joins the cache key
  // so the swap costs one comparison a frame and not a string.
  function spriteOf(w, e, kind, sp, G) {
    const base = w.E.over[e] || sp.over, armor = G.armor || 0;
    const dozing = (sp.sleepSpr || sp.sleepOver) && w.E.sleepT[e] !== 0 ? 1 : 0;
    // (his note, 4 Oct 2026: a costume on the body is SEEN on a person: art.bodyLooks recolours it, the sheep costume's white wool)
    const isHum = (sp.spr || kind) === 'human', look = isHum && G.body && art.bodyLooks ? art.bodyLooks[G.body] || null : null;
    if (refKind[e] !== kind || refOver[e] !== base || refArmor[e] !== armor || refDoze[e] !== dozing || refBody[e] !== look) {
      const over = look ? { ...base, ...look } : armor && isHum ? { ...base, b: art.armorTint[armor] } : base;
      refKind[e] = kind; refOver[e] = base; refArmor[e] = armor; refDoze[e] = dozing; refBody[e] = look;
      refSlot[e] = dozing
        ? atlasRef(sp.sleepSpr || sp.spr || kind, sp.sleepOver || null)
        : atlasRef(sp.spr || kind, over || sp.over);
    }
    return refSlot[e];
  }
  const defRef = new Map(); // thing definition -> [atlas slot, atlas slot when eaten bare]
  function thingOf(d) { let r = defRef.get(d); if (!r) { r = [atlasRef(d.spr, d.over), d.empty ? atlasRef(d.empty) : null,
    d.orient ? atlasRef(d.orient.v, d.over) : null, d.orient ? atlasRef(d.orient.x, d.over) : null]; defRef.set(d, r); } return r; }
  // Design 20, THE LIVING YEAR: the trees by season (art.season). In autumn the canopies named turn gold, orange and red, each tree
  // its own tint by its tile's hash, so a wood is never one colour (pines and palms keep their green); in winter they are dulled
  // dark green with snow on their top rows (sprites.js `_cap`); in spring the fruit trees' r pixels are blossom. Each look is one
  // atlas slot, made once per thing definition, season and tint and kept here keyed by the season, so the turn of the year costs
  // nothing but the lookup and the shared def.over is never touched. Summer and seasons off take thingOf's own slots.
  const seasonRefs = new Map(); // thing def -> per season: null (its summer look), or a list of thingOf-shaped slot rows, one per tint
  function seasonOver(spr, sea, v) {
    let over = null;
    if (sea.canopy && sea.canopy.indexOf(spr) >= 0) {
      over = sea.tints ? sea.tints[v % sea.tints.length] : sea.over || null;
      if (sea.cap && sea.cap[spr] > 0) over = { ...(over || {}), _cap: sea.cap[spr] };
    }
    if (sea.blossom && sea.blossom.sprites && sea.blossom.sprites.indexOf(spr) >= 0) over = { ...(over || {}), ...sea.blossom.over };
    return over;
  }
  function seasonThing(d, s, tx, ty) {
    let per = seasonRefs.get(d);
    if (per === undefined) {
      per = [null, null, null, null];
      const r = thingOf(d);
      for (let k = 0; k < 4 && art.season; k++) {
        const sea = art.season[SEASONS[k]];
        if (!sea) continue;
        const nv = sea.tints ? sea.tints.length : 1, list = [];
        let any = false;
        for (let v = 0; v < nv; v++) {
          const o1 = seasonOver(d.spr, sea, v), o2 = d.empty ? seasonOver(d.empty, sea, v) : null;
          if (o1 || o2) any = true;
          list.push([o1 ? atlasRef(d.spr, d.over ? { ...d.over, ...o1 } : o1) : r[0], o2 ? atlasRef(d.empty, o2) : r[1], r[2], r[3]]);
        }
        per[k] = any ? list : null;
      }
      seasonRefs.set(d, per);
    }
    const list = per[s];
    if (!list) return null;
    return list.length > 1 ? list[Math.floor(tileHash(tx, ty, 13) * list.length) % list.length] : list[0];
  }
  // Design 20 part 2, chapter 8 (roofSnow, below): a roof's capped look, one per thing definition (sprites.js `_snow`).
  const roofRefs = new Map(); // thing def -> its thingOf row with the capped look first
  function roofRef(w, d, s, r) {
    const depth = roofSnow(art, w, d, s.tx, s.ty, season);
    if (!depth) return r;
    let q = roofRefs.get(d);
    if (!q) { q = [atlasRef(d.spr, { ...(d.over || {}), _snow: depth, _shade: art.season.winter.roofShade || null }), r[1], r[2], r[3]]; roofRefs.set(d, q); }
    return q;
  }
  // A thing with `orient` picks its look from its own kind beside it (Stephen's tester, Sep 20: a fence has to
  // go up and down as well as across). Render only: the sim never sees it, so no hash moves and no save changes.
  function orientRef(w, s, r) {
    const c = w.cols, i = s.ty * c + s.tx, t = s.type;
    const same = (j, ok) => ok && w.grid[j] && w.grid[j].type === t;
    const across = same(i - 1, s.tx > 0) || same(i + 1, s.tx < c - 1);
    const updown = same(i - c, s.ty > 0) || same(i + c, s.ty < w.rows - 1);
    if (across && updown) return r[3];
    return updown ? r[2] : r[0];
  }
  let bonesRef = null, heartRef = null, starRef = null, starDarkRef = null, ufoRef = null;
  // Where the three twinkles of a `magic` sparkle sit: a cluster over the body of whoever it happened to, since
  // every caller gives the point at their feet (design 18). Looked at first as pink on grass and they read as
  // dust, so they are white with a pink heart, the house twinkle (the Because sparkle is the same two colours).
  const MAGIC_DX = [0, -4, 4], MAGIC_DY = [-4, -7, -6];
  // (his note, 4 Oct 2026) The bubbles a wand blows: how long a puff lasts (the row's sec), where each of its three starts across
  // the head, how high it rises, and when in the puff each is blown and pops; and the ice a slide throws up behind it.
  const BUBBLE_SEC = 1.6, BUBBLES_MAX = 24, BUB_DX = [-3, 1, 4], BUB_UP = [12, 15, 10], BUB_T0 = [0, 0.15, 0.3], BUB_T1 = [0.65, 0.8, 0.88];
  const SPRAY_SEC = 0.5, SPRAY_DX = [3, 5, 7, 4, 6, 8], SPRAY_UP = [5, 3, 4, 6, 2, 5];
  const TOSS_SEC = 0.45, TOSS_UP = 12; // (a thrown piece: rules.fx.toss, and how high its arc goes)
  const UFO_UP = 110, UFO_AWAY = 30; // (his call, 5 Oct 2026: how high a UFO going home climbs, and how far to one side, world px)
  // A creature at far zoom: a 2×2 CSS-pixel dot in the colour its sprite uses most.
  const dotCols = {};
  function dotColor(name) {
    if (dotCols[name]) return dotCols[name];
    const img = sprite(name), d = img.getContext('2d').getImageData(0, 0, 8, 8).data, n = new Map();
    let best = '#ffffff', bn = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2], v = (n.get(k) || 0) + 1; n.set(k, v); if (v > bn) { bn = v; best = '#' + k.toString(16).padStart(6, '0'); } }
    return (dotCols[name] = best);
  }
  function drawDot(w, e, k, z) {
    const E = w.E, sp = w.C.S[E.kind[e]], s = (2 * cam.dpr) / z; // 2 CSS px, in logical px
    ctx.fillStyle = dotColor(sp.spr || E.kind[e]);
    ctx.fillRect(lerpPos(E.px[e], E.x[e], k) - s / 2, lerpPos(E.py[e], E.y[e], k) - 4 - s / 2, s, s);
  }
  const SEL = [[0, 0, 3, 1], [0, 0, 1, 3], [9, 0, 3, 1], [11, 0, 1, 3], [0, 12, 3, 1], [0, 10, 1, 3], [9, 12, 3, 1], [11, 10, 1, 3]];

  // Design 19 C5: the clime overlay. `clime` holds each tile's derived clime (-1, 0, 1) as last asked, for the
  // tiles that were in view; `climeAt` is re-asked for them four times a second of real time.
  let climeT = -1, climeBuf = null;
  function drawClime(w, vx0, vy0, vx1, vy1, time) {
    const T = w.T, tags = w.C.tags;
    const x0 = Math.max(0, Math.floor(vx0 / T)), x1 = Math.min(w.cols - 1, Math.floor(vx1 / T));
    const y0 = Math.max(0, Math.floor(vy0 / T)), y1 = Math.min(w.rows - 1, Math.floor(vy1 / T));
    if (!climeBuf || climeBuf.length !== w.nTiles) { climeBuf = new Int8Array(w.nTiles); climeT = -1; }
    const cold = (t) => ((tags.terr0[t] & w.cold0) | (tags.terr1[t] & w.cold1)) !== 0, hot = (t) => ((tags.terr0[t] & w.hot0) | (tags.terr1[t] & w.hot1)) !== 0;
    if (time - climeT >= 0.25 || climeT < 0) {
      climeT = time;
      for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) { const i = ty * w.cols + tx, t = w.terr[i]; climeBuf[i] = cold(t) || hot(t) || w.C.TERR[t].deep ? 0 : climeAt(w, i); }
    }
    const ph = Math.floor(time * 4), night = (time % w.daySec) / w.daySec > w.R.nightFrac;
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const i = ty * w.cols + tx, c = climeBuf[i];
      if (!c) continue;
      const px = tx * T, py = ty * T;
      if (c < 0) { // frost: a few short teeth of ice creeping onto the grass from each side that touches snow or ice,
        // of their own lengths and places (the tile's hash), so the edge reads as rime and not as a fence
        ctx.fillStyle = art.frost || '#e4f3ff';
        const side = (nx, ny) => nx >= 0 && ny >= 0 && nx < w.cols && ny < w.rows && cold(w.terr[ny * w.cols + nx]);
        for (let q = 0; q < 4; q++) {
          const nx = tx + (q === 2 ? -1 : q === 3 ? 1 : 0), ny = ty + (q === 0 ? -1 : q === 1 ? 1 : 0);
          if (!side(nx, ny)) continue;
          for (let n = 0; n < 3; n++) {
            const hh = tileHash(tx * 4 + q, ty * 4 + n, 9), along = 1 + ((hh * 6) | 0), len = 1 + ((hh * 17) % 2 | 0) + (n === 1 ? 1 : 0);
            if (q === 0) ctx.fillRect(px + along, py, 1, len); else if (q === 1) ctx.fillRect(px + along, py + T - len, 1, len);
            else if (q === 2) ctx.fillRect(px, py + along, len, 1); else ctx.fillRect(px + T - len, py + along, len, 1);
          }
        }
      } else { // the air shimmers close to the heat: one faint dash a tile, twinkling on and off, each tile its own
        if (night) continue; // (by day only: under the night's tint the dashes read as grey litter, looked at)
        const h = (tileHash(tx, ty, 7) * 12) | 0;
        if ((ph + h) % 3 !== 0) continue;
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = art.shimmer || '#fff0c8';
        ctx.fillRect(px + (h % 5) + 1, py + 2 + ((ph + h) % 4), 2, 1);
        ctx.globalAlpha = 1;
      }
    }
  }
  // k: how far the frame sits between the previous sim step and the latest one (0..1). selected: a handle.
  // ui (design 14 §3, from main.js): { now, U (ui.json), held {h, x, y} | null, pokes Map(handle -> ms), outlines Map(handle ->
  // {until}) }; absent in tools.
  function frame(w, selected, rand, k = 1, ui = null) {
    const sel = selected ? ent(w, selected) : -1, E = w.E;
    const T = w.T, W = w.W, H = w.H, lag = (1 - k) * w.R.tickSec, time = w.time - lag;
    const age = (f) => Math.max(0, f.t + lag); // effect time left, as of this frame
    syncTerrain(w);
    if (seasonOf(w) !== seasonSeen) setSeason(seasonOf(w)); // design 20: the season turned (or the switch): the ground's colours change, so every chunk is drawn again
    // At whole-number zoom the canvas holds logical pixels and CSS scales it up by the zoom (image-rendering:
    // pixelated): crisp, and zoom² fewer pixels to fill than drawing at device resolution. At far zoom it holds
    // device pixels. Then the area outside the world, then the world through the camera.
    const z = cam.zoom, px = cam.pixel(), bw = Math.ceil(cam.cw / px), bh = Math.ceil(cam.ch / px);
    if (cv.width !== bw || cv.height !== bh || cssPx !== px) {
      cv.width = bw; cv.height = bh; cssPx = px;
      cv.style.width = (bw * px) / cam.dpr + 'px'; cv.style.height = (bh * px) / cam.dpr + 'px';
    }
    // A lost GPU context wiped the atlas, the sprites and the terrain chunks: paint them again.
    if (restored() !== seenRestores) {
      seenRestores = restored(); repaintSprites();
      for (const c of chunks) c.ok.fill(false);
      for (const kk in dotCols) delete dotCols[kk];
    }
    // Every frame starts from a clean state, so a draw that failed half way cannot leave its alpha or blend
    // mode on every frame after it.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = art.outside; ctx.fillRect(0, 0, cv.width, cv.height);
    const bs = z / px; // canvas px per logical px: 1, or the far fraction
    ctx.setTransform(bs, 0, 0, bs, cam.ox / px, cam.oy / px);
    const [vx0, vy0, vx1, vy1] = cam.view(), m = 24; // visible world rectangle, and a margin for sprites and effects
    const cx0 = Math.max(0, Math.floor(vx0 / (CHUNK * T))), cx1 = Math.min(ncx - 1, Math.floor(vx1 / (CHUNK * T)));
    const cy0 = Math.max(0, Math.floor(vy0 / (CHUNK * T))), cy1 = Math.min(ncy - 1, Math.floor(vy1 / (CHUNK * T)));
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
      const ci = cy * ncx + cx, c = chunks[ci];
      if (!c.ok[0]) drawChunk(w, ci, 0);
      const p = c.anim ? animPhase : 0;
      if (!c.ok[p]) drawChunk(w, ci, p);
      ctx.drawImage(c.cans[p], cx * CHUNK * T, cy * CHUNK * T);
    }
    // Design 15 C1: footprints in the mud. The renderer watches who is standing on wet ground and keeps a short
    // ring of marks; the sim knows nothing about them (they change nothing, and a hash must not depend on what
    // has been drawn). A child can track a wolf across a muddy field by them.
    if (w.C.tags && w.R.flags.mud) {
      const P = w.R.mud, E = w.E;
      if (time - printAt > 0.25) {
        printAt = time;
        for (let j = 0; j < w.count; j++) {
          const e = w.order[j];
          if (E.inside[e] || E.dead[e] || E.alt[e] > 0 || E.perch[e]) continue;
          const tx = Math.floor(E.x[e] / T), ty = Math.floor(E.y[e] / T);
          if (tx < 0 || ty < 0 || tx >= w.cols || ty >= w.rows) continue;
          if (!w.C.TERR[w.terr[ty * w.cols + tx]].shine) continue; // wet ground: the only kind that takes a print
          const dx = E.x[e] - E.px[e], dy = E.y[e] - E.py[e];
          if (dx * dx + dy * dy < 0.04) continue; // standing still leaves nothing
          prints[printN % prints.length] = { x: Math.round(E.x[e]), y: Math.round(E.y[e]), t: time, side: printN & 1 };
          printN++;
        }
      }
      ctx.fillStyle = art.print || '#3a2c20';
      for (const f of prints) {
        if (!f) continue;
        const age2 = time - f.t;
        if (age2 < 0 || age2 > P.printSec) continue;
        if (f.x + 2 < vx0 || f.x - 2 > vx1 || f.y + 2 < vy0 || f.y - 2 > vy1) continue;
        ctx.globalAlpha = 0.85 * (1 - age2 / P.printSec);
        // Two pixels side by side, one step left, one step right: a mark you can follow, and darker than the
        // mud's own flecks (the first try was the same colour as them and vanished into the ground).
        ctx.fillRect(f.x - 1 + f.side * 2, f.y, 1, 1);
        ctx.fillRect(f.x - 1 + f.side * 2, f.y - 1, 1, 1);
      }
      ctx.globalAlpha = 1;
    }
    // Design 19 C5: heat and cold you can SEE, with no number and no bar. On the cold side of a snow or ice edge the
    // grass beside it grows frost teeth pointing away from the cold; within the heat of lava or a fire the air
    // shimmers (a few pale warm pixels that move). From the sim's own derived clime (world.js climeAt), asked four
    // times a second and only for the tiles in view, never at far zoom (they would be a haze of dots).
    if (w.R.flags.land && w.C.tags && z >= cam.dpr && w.R.land) drawClime(w, vx0, vy0, vx1, vy1, time);
    // The village's permission (14 §7 item 13): the tiles the player allowed, tinted so the paint is visible
    // without hiding the ground under it.
    if (w.claimN) {
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = art.claim;
      for (let k = 0; k < w.claimN; k++) {
        const i = w.claimList[k];
        if (!(w.claim[i] & 1)) continue;
        const tx = (i % w.cols) * T, ty = ((i / w.cols) | 0) * T;
        if (tx + T < vx0 || tx > vx1 || ty + T < vy0 || ty > vy1) continue;
        ctx.fillRect(tx, ty, T, T);
      }
      ctx.globalAlpha = 1;
      // A dashed edge around the region (15 A5): the tint alone is easy to miss on grass, and invisible on snow.
      ctx.fillStyle = art.claimEdge;
      for (let k = 0; k < w.claimN; k++) {
        const i = w.claimList[k];
        if (!(w.claim[i] & 1)) continue;
        const tx = (i % w.cols) * T, ty = ((i / w.cols) | 0) * T, cx = i % w.cols, cy = (i / w.cols) | 0;
        if (tx + T < vx0 || tx > vx1 || ty + T < vy0 || ty > vy1) continue;
        const out = (nx, ny) => !(nx >= 0 && ny >= 0 && nx < w.cols && ny < w.rows && (w.claim[ny * w.cols + nx] & 1));
        for (let d = 0; d < T; d += 3) { // a dash every three pixels
          if (out(cx, cy - 1)) ctx.fillRect(tx + d, ty, 2, 1);
          if (out(cx, cy + 1)) ctx.fillRect(tx + d, ty + T - 1, 2, 1);
          if (out(cx - 1, cy)) ctx.fillRect(tx, ty + d, 1, 2);
          if (out(cx + 1, cy)) ctx.fillRect(tx + T - 1, ty + d, 1, 2);
        }
      }
    }
    // Fire (14 §7 T9): the tiles alight, drawn over the ground and under everything that walks on it, so a
    // creature in the fire is still seen. Flames flicker on the tile's own hash, so they do not all dance together.
    if (w.burnN) {
      for (let k = 0; k < w.burnN; k++) {
        const i = w.burnList[k];
        if (w.burn[i] <= 0) continue;
        const tx = (i % w.cols) * T, ty = ((i / w.cols) | 0) * T;
        if (tx + T < vx0 || tx > vx1 || ty + T < vy0 || ty > vy1) continue;
        const ph = (Math.floor(time * 8) + ((tileHash(tx, ty, 3) * 4) | 0)) % 3;
        ctx.fillStyle = art.scorch; // burnt ground under it, so a fire front reads as a front and not as confetti
        ctx.fillRect(tx, ty, 8, 8);
        ctx.fillStyle = art.fireLow;
        ctx.fillRect(tx, ty + 3, 8, 5);
        const tall = (tileHash(tx, ty, 5) * 2) | 0; // every tile burns a little differently, so the top of a fire
        ctx.fillStyle = art.fireMid;                  // front is a ragged edge and not a straight line
        ctx.fillRect(tx + 1, ty + 1 + ph + tall, 6, 5 - tall);
        ctx.fillStyle = PAL.y;
        ctx.fillRect(tx + 2 + (ph === 1 ? 1 : 0), ty + (ph === 2 ? 0 : 1), 3, 3);
        ctx.fillStyle = '#fff6cf';
        ctx.fillRect(tx + 3, ty + 2 + ph, 1, 2);
      }
    }
    const seen = (x, y) => x > vx0 - m && x < vx1 + m && y > vy0 - m && y < vy1 + m;
    const list = [], flick = Math.floor(time * 6) % 2;
    // Design 15 A4b: anything a monster is walking over to pick up glints, so the player can snatch it first.
    let wanted = null;
    for (let j = 0; j < w.count; j++) {
      const e = w.order[j];
      if (E.goalKind[e] !== G_TAKE || !w.C.S[E.kind[e]].enemy) continue;
      (wanted = wanted || new Set()).add(E.goalA[e]);
    }
    // (his note, 4 Oct 2026: a piece thrown is drawn on its arc, sim reactions.js dropGear's `toss`, and not on the ground under it too)
    let tossing = null;
    for (let j = 0; j < w.fxN; j++) { const f = w.fx[j]; if (f.type === 'toss') (tossing = tossing || new Set()).add(Math.floor(f.y2 / T) * w.cols + Math.floor(f.x2 / T)); }
    for (const s of w.structs) if (seen(s.tx * T + 4, s.ty * T + 4) && !(tossing && s.def.item && tossing.has(s.ty * w.cols + s.tx))) list.push({ y: s.def.flat ? s.ty * T : (s.ty + 1) * T - (s.def.low ? 3 : 0), s });
    for (let j = 0; j < w.count; j++) {
      const e = w.order[j];
      if (E.inside[e] || !seen(E.x[e], E.y[e]) || underFence(w, e)) continue;
      const y = lerpPos(E.py[e], E.y[e], k);
      list.push({ y: flies(w, e) ? y + 1000 : y, e });
    }
    for (let j = 0; j < w.fxN; j++) { const f = w.fx[j]; if (f.type === 'bones' && seen(f.x, f.y)) list.push({ y: f.y - 1, f }); }
    list.sort((a, b) => a.y - b.y);
    const far = z < cam.dpr; // far zoom (under 1 CSS px per logical px): creatures are 2×2 CSS px dots
    for (const it of list) {
      if (it.e !== undefined) { if (far) drawDot(w, it.e, k, z); else if (ui) drawMarked(w, it.e, sel, k, time, lag, ui); else drawEnt(w, it.e, sel, k, time, lag); } // slot 0 is a creature too
      else if (it.f) { bonesRef = bonesRef || atlasRef('bones'); ctx.globalAlpha = Math.min(1, age(it.f)); ctx.drawImage(ATL, bonesRef.sx, bonesRef.sy, 8, 8, Math.round(it.f.x) - 4, Math.round(it.f.y) - 7, 8, 8); ctx.globalAlpha = 1; }
      else {
        const s = it.s, d = s.def, y = s.ty * T, r0 = (season >= 0 && seasonThing(d, season, s.tx, s.ty)) || thingOf(d), r = season === 3 || season === 0 ? roofRef(w, d, s, r0) : r0, ref = d.food && s.food < 1 ? r[1] : d.orient ? orientRef(w, s, r) : r[0]; // (part 2 chapter 8: snow on the roofs)
        let x = s.tx * T;
        // Everything wiggles when it is poked (design 17: once a poke makes a hen lay, she will poke EVERYTHING, and
        // silence from eight things in ten teaches her that poking is broken). And an egg about to hatch rocks.
        const tp = ui && ui.thingPoke;
        const age2 = tp && tp.tx === s.tx && tp.ty === s.ty ? performance.now() - tp.t : 1e9;
        if (age2 < 320) x += Math.round(Math.sin(age2 / 24) * 1.6 * (1 - age2 / 320));
        else if (typeof d.hatch === 'string' && s.cd > d.hatchSec - w.R.react.rockSec && Math.floor(time * 5) % 3 === 0) x += 1; // (an EGG about to hatch rocks; a sapling growing into a tree does not: design 18 A12)
        ctx.drawImage(ATL, ref.sx, ref.sy, 8, 8, x, y, 8, 8);
        if (d.fire && flick) { ctx.fillStyle = PAL.y; ctx.fillRect(x + 3, y + 1, 1, 1); ctx.fillStyle = PAL.o; ctx.fillRect(x + 4, y + 2, 1, 1); }
        if (d.home && s.occ > 0) { ctx.fillStyle = PAL.y; ctx.fillRect(x + 5, y + 5, 1, 1); }
        if (wanted && wanted.has(s.h)) { // glinting: a monster is coming for it
          // A twinkle just off the item's shoulder, alternating place and colour, so it reads as a sparkle
          // rather than another pixel of the picture.
          ctx.fillStyle = flick ? '#fff6cf' : PAL.y;
          if (flick) { ctx.fillRect(x + 7, y - 2, 1, 1); ctx.fillRect(x + 6, y - 1, 1, 1); ctx.fillRect(x + 8, y - 1, 1, 1); ctx.fillRect(x + 7, y, 1, 1); }
          else { ctx.fillRect(x + 7, y - 1, 1, 1); }
        }
      }
    }
    // Night: dark overlay with plus-shaped light pools punched out.
    // (Part 2 chapter 8, flag snowRoofs: the night by season, art.season.<name>.night: a winter night a deeper blue, a summer night
    // slower to fall and quicker to lift, so it looks shorter. The sim's night is the same night.)
    const nsea = nightOf(art, w, season);
    const dt = (time % w.daySec) / w.daySec, nf = w.R.nightFrac, ramp = (nsea && nsea.ramp) || art.nightRamp;
    let dark = dt > nf ? Math.min(1, (dt - nf) / ramp) : 0;
    if (dt > 1 - ramp) dark = Math.max(0, (1 - dt) / ramp);
    // The night layer covers the part of the world in view (logical px), lights punched out of it; only lights
    // that reach the view are drawn. A view wholly off the world (a tiny field panned to the margin) has none.
    const nx0 = Math.max(0, Math.floor(vx0)), ny0 = Math.max(0, Math.floor(vy0)), nw = Math.min(W, Math.ceil(vx1)) - nx0, nh = Math.min(H, Math.ceil(vy1)) - ny0;
    if (dark > 0 && nw > 0 && nh > 0) {
      if (ncan.width !== nw || ncan.height !== nh) { ncan.width = nw; ncan.height = nh; }
      nctx.setTransform(1, 0, 0, 1, -nx0, -ny0);
      nctx.globalCompositeOperation = 'source-over'; nctx.clearRect(nx0, ny0, nw, nh); nctx.fillStyle = (nsea && nsea.col) || art.night; nctx.fillRect(nx0, ny0, nw, nh);
      nctx.globalCompositeOperation = 'destination-out';
      const rings = w.lights.length > 1000 ? 1 : 99; // a world lit by thousands: one pool each, not four rings
      for (const f of w.lights) {
        // Design 15 C1: glass beside a light throws it a tile further.
        let reach = f.def.light;
        if (w.R.flags.glass) {
          for (let d = 0; d < 4; d++) {
            const nx = f.tx + (d === 0 ? 1 : d === 1 ? -1 : 0), ny = f.ty + (d === 2 ? 1 : d === 3 ? -1 : 0);
            if (nx < 0 || ny < 0 || nx >= w.cols || ny >= w.rows) continue;
            if (w.C.TERR[w.terr[ny * w.cols + nx]].glint) { reach += T; break; }
          }
        }
        const cx = f.tx * T + 4, cy = f.ty * T + 4, R0 = reach + 1;
        if (cx + R0 < nx0 || cx - R0 > nx0 + nw || cy + R0 < ny0 || cy - R0 > ny0 + nh) continue;
        for (let r = reach + flick, n = 0; r > 4 && n < rings; r -= 5, n++) { nctx.fillStyle = 'rgba(0,0,0,.3)'; nctx.fillRect(cx - r, cy - r + 3, r * 2, r * 2 - 6); nctx.fillRect(cx - r + 3, cy - r, r * 2 - 6, r * 2); }
      }
      for (const it of list) { const s = it.s; if (s && s.def.home && s.occ > 0) { nctx.fillStyle = 'rgba(0,0,0,.6)'; nctx.fillRect(s.tx * T + 3, s.ty * T + 3, 5, 5); } } // the things in view
      ctx.globalAlpha = ((nsea && nsea.a) || 0.5) * dark; ctx.drawImage(ncan, nx0, ny0); ctx.globalAlpha = 1;
    }
    // Design 15 C2: a thunderstorm's shadow, drawn over the ground and under everything that stands on it.
    for (const c of w.storms) {
      const sx = lerpPos(c.px, c.x, k), sy = lerpPos(c.py, c.y, k), r = w.C.P.storm.radius;
      if (sx + r < vx0 || sx - r > vx1 || sy + r < vy0 || sy - r > vy1) continue;
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = art.night;
      for (let ring = r; ring > 4; ring -= 6) ctx.fillRect(Math.round(sx - ring), Math.round(sy - ring / 2), Math.round(ring * 2), Math.round(ring));
      ctx.globalAlpha = 1;
    }
    for (const tw of w.twisters) {
      const tx = lerpPos(tw.px, tw.x, k), ty = lerpPos(tw.py, tw.y, k);
      ctx.fillStyle = '#9a9aa6';
      for (let i = 0; i < 7; i++) { const ww = 12 - i * 1.5, ox = Math.sin(time * 9 + i) * 2; ctx.fillRect(Math.round(tx - ww / 2 + ox), Math.round(ty - 14 + i * 2), Math.round(ww), 2); }
    }
    if (w.rainT > 0) { // 70 streaks over the part of the world in view
      const rx = Math.max(0, vx0), ry = Math.max(0, vy0), rw = Math.min(W, vx1) - rx, rh = Math.min(H, vy1) - ry;
      ctx.fillStyle = art.rain; for (let i = 0; i < 70; i++) ctx.fillRect((rx + rand() * rw) | 0, (ry + rand() * rh) | 0, 1, 3);
    }
    // Design 20, THE LIVING YEAR: the sky (bible 05; art.weather). Snow: slow white dots over the view. Fog: a 20% white wash with
    // three slightly darker bands drifting down it. A dry spell: a faint warm tint. And autumn under a clear sky: a few gold and
    // orange leaves drifting down (art.season.autumn.leaves). Rain and the storm's shadow keep their own drawing above. Read from the
    // sim's weather (weatherOf, 0 with the switch off) and season; nothing here is written back.
    {
      const wk = weatherOf(w), WA = art.weather || null, rnd = typeof rand === 'function' ? rand : Math.random;
      const wx = Math.max(0, vx0), wy = Math.max(0, vy0), ww = Math.min(W, vx1) - wx, wh = Math.min(H, vy1) - wy;
      if (ww > 0 && wh > 0) {
        const SN = WA && wk === W_SNOW ? WA.snow : null;
        if (SN) {
          const n = Math.min(SNOW_MAX, SN.n | 0);
          drift(snow, n, SN.fall || 14, SN.sway || 0, rnd, wx, wy, ww, wh, !snowOn);
          ctx.fillStyle = SN.col || '#ffffff';
          for (let i = 0; i < n; i++) ctx.fillRect(Math.round(snow[i * 2]), Math.round(snow[i * 2 + 1]), 1, 1);
        }
        snowOn = !!SN;
        const FG = WA && wk === W_FOG ? WA.fog : null;
        if (FG) {
          ctx.globalAlpha = FG.alpha || 0.2; ctx.fillStyle = FG.wash || '#ffffff'; ctx.fillRect(wx, wy, ww, wh);
          const nb = FG.bands || 3, bh = Math.max(2, Math.round(wh / (nb * 3))), drift2 = (FG.drift || 5) * skyT;
          ctx.globalAlpha = FG.bandAlpha || 0.15; ctx.fillStyle = FG.band || '#b8c4cc';
          for (let b = 0; b < nb; b++) {
            const yb = wy + Math.round((((drift2 + (b * wh) / nb) % wh) + wh) % wh);
            ctx.fillRect(wx, yb, ww, Math.min(bh, wy + wh - yb));
          }
          ctx.globalAlpha = 1;
        }
        const DR = WA && wk === W_DROUGHT ? WA.drought : null;
        if (DR) { ctx.globalAlpha = DR.alpha || 0.09; ctx.fillStyle = DR.tint || '#ffd070'; ctx.fillRect(wx, wy, ww, wh); ctx.globalAlpha = 1; }
        const LV = season === 2 && wk === W_CLEAR && art.season && art.season.autumn ? art.season.autumn.leaves : null;
        if (LV) {
          const n = Math.min(LEAF_MAX, LV.n | 0), cols = LV.cols || ['#e8842a'];
          drift(leaf, n, LV.fall || 9, LV.sway || 0, rnd, wx, wy, ww, wh, !leafOn);
          for (let i = 0; i < n; i++) { ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(Math.round(leaf[i * 2]), Math.round(leaf[i * 2 + 1]), i & 1 ? 1 : 2, 1); }
        }
        leafOn = !!LV;
      }
    }
    let bolts = 0; // Smite on an army: only bolts in view, at most 300, drawn over the part of the sky in view
    let bubbles = 0; // (his note, 4 Oct 2026: bubbles from the wands, at most BUBBLES_MAX in a frame)
    for (let j = 0; j < w.fxN; j++) {
      const f = w.fx[j];
      if (f.type === 'arrow') { ctx.strokeStyle = f.col || '#f4f4f0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x2, f.y2); ctx.stroke(); }
      else if (f.type === 'boom') {
        const g = Math.max(0, Math.min(1, 1 - age(f) / 0.45)), r = Math.round(f.r * g);
        ctx.globalAlpha = 1 - g; ctx.fillStyle = f.col || '#f28c2a';
        ctx.fillRect(f.x - r, f.y - r + 3, r * 2, r * 2 - 6); ctx.fillRect(f.x - r + 3, f.y - r, r * 2 - 6, r * 2); ctx.globalAlpha = 1;
      } else if (f.type === 'gust') {
        // Wind (design 17): twelve short streaks flying outward from the tap and thinning as they go. No circle and
        // no block: a puff of air is seen by what it carries, and the stock explosion read as a pale square.
        const life = w.C.P.gust ? w.C.P.gust.sec : 0.5, g = Math.max(0, Math.min(1, 1 - age(f) / life));
        ctx.globalAlpha = 0.85 * (1 - g); ctx.fillStyle = f.col || '#dff3f8';
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2 + (k % 2) * 0.2, d = f.r * (0.25 + 0.75 * g) * (k % 3 === 0 ? 0.8 : 1), len = k % 2 ? 5 : 3;
          const cx = f.x + Math.cos(a) * d, cy = f.y + Math.sin(a) * d * 0.8;
          for (let q = 0; q < len; q++) ctx.fillRect(Math.round(cx - Math.cos(a) * q), Math.round(cy - Math.sin(a) * q * 0.8), 1, 1);
        }
        ctx.globalAlpha = 1;
      } else if (f.type === 'beam') { ctx.globalAlpha = Math.min(1, (0.5 * age(f)) / 0.6); ctx.fillStyle = '#7be04a'; ctx.fillRect(f.x - 3, f.y - 9, 6, 10); ctx.fillRect(f.x - 4, f.y, 8, 1); ctx.globalAlpha = 1; }
      else if (f.type === 'huh' || f.type === 'warn') mark(art.glyphs[f.type], f.x, f.y);
      // His call, 5 Oct 2026 ("ufo's need to leave eventually"; reactions.js ufoHome): a UFO going home is SEEN going. Its own picture
      // lifts off from where it hovered, slowly and then fast, up the screen and away in a curve to one side (straight up it crossed
      // the canopy of the passenger it had just let down, looked at 5 Oct), at its own size until late in its climb (whole pixels: at
      // play zoom a 4 px saucer was a speck) and gone with a last white twinkle; for the first moment its green beam still reaches the
      // ground, and its shadow on the ground fades as it climbs. The sim has already let it go: this is the picture of it leaving.
      else if (f.type === 'ufoHome') {
        const sec = w.R.fx.ufoHome || 3, p = Math.min(1, Math.max(0, 1 - age(f) / sec));
        ufoRef = ufoRef || atlasRef('ufo');
        const lift = 7 + Math.round(p * p * UFO_UP), sz = p < 0.75 ? 8 : 6;
        const X = Math.round(f.x) + Math.round(p * p * UFO_AWAY), Y0 = Math.round(f.y), Y = Y0 - lift;
        ctx.globalAlpha = 0.3 * (1 - p) * (1 - p); ctx.fillStyle = '#000'; ctx.fillRect(X - 3, Y0, 6, 1); // its shadow on the ground, under it
        if (p < 0.35) { ctx.globalAlpha = 0.45 * (1 - p / 0.35); ctx.fillStyle = '#7be04a'; ctx.fillRect(X - 2, Y - 1, 4, lift + 1); } // its beam
        ctx.globalAlpha = Math.min(1, (1 - p) / 0.2);
        ctx.drawImage(ATL, ufoRef.sx, ufoRef.sy, 8, 8, X - sz / 2, Y + 1 - sz, sz, sz);
        if (p > 0.85) { ctx.globalAlpha = 1; ctx.fillStyle = PAL.w; ctx.fillRect(X, Y - sz - 2, 1, 3); ctx.fillRect(X - 1, Y - sz - 1, 3, 1); } // (gone with a twinkle)
        ctx.globalAlpha = 1;
      }
      else if (f.type === 'block') { ctx.fillStyle = PAL.c; ctx.fillRect(f.x - 2, f.y, 4, 1); ctx.fillRect(f.x, f.y - 2, 1, 5); }
      else if (f.type === 'heart') { heartRef = heartRef || atlasRef('heart'); ctx.drawImage(ATL, heartRef.sx, heartRef.sy, 8, 8, Math.round(f.x) - 3, Math.round(f.y - (1 - age(f)) * 6), 6, 6); }
      // Design 18. `magic` has been emitted by the sim since design 15 and asked for by eleven rows (the mushroom
      // giant, the moon cat, the rabbit out of the top hat, Bless making a giant small, the snow golem, the troll
      // waking, the wizard's flowers) and NOTHING WAS DRAWN FOR IT; `star` was the same. A row that shows a child
      // nothing does not exist. `magic` is three twinkles rising round the spot; `star` is the star sprite the
      // game already has, rising like the heart.
      else if (f.type === 'magic') {
        // Each twinkle is a dark cross with a white one inside it and a pink heart, because a white sparkle with
        // no outline is gone on snow, on sand and on her ice bridge (looked at, 21 Sep).
        const a = age(f), up = Math.round(Math.max(0, 1 - a) * 4);
        ctx.globalAlpha = Math.min(1, a / 0.4); // solid while it lasts, gone over its last four tenths
        for (let k = 0; k < 3; k++) {
          const x = Math.round(f.x) + MAGIC_DX[k], y = Math.round(f.y) + MAGIC_DY[k] - up;
          if (k) { ctx.fillStyle = PAL.p; ctx.fillRect(x, y - 1, 1, 3); ctx.fillRect(x - 1, y, 3, 1); continue; } // two small pink sparks
          ctx.fillStyle = art.glyphs.outline; // and the big one outlined, so it reads on snow and on sand
          ctx.fillRect(x, y - 3, 1, 7); ctx.fillRect(x - 3, y, 7, 1);
          ctx.fillStyle = PAL.w;
          ctx.fillRect(x, y - 2, 1, 5); ctx.fillRect(x - 2, y, 5, 1);
          ctx.fillStyle = PAL.p; ctx.fillRect(x, y, 1, 1);
        }
        ctx.globalAlpha = 1;
      }
      // The star sprite the game already has, at its own size (squeezed to the heart's six it lost its points),
      // rising the way the heart rises, and with a dark copy drawn round it so it reads on sand and on snow.
      else if (f.type === 'star') {
        starRef = starRef || atlasRef('star');
        starDarkRef = starDarkRef || atlasRef('star', { y: art.glyphs.outline });
        ctx.globalAlpha = Math.min(1, age(f) / 0.4);
        const x = Math.round(f.x) - 4, y = Math.round(f.y - (1 - age(f)) * 6) - 6;
        for (let k = 0; k < 4; k++) ctx.drawImage(ATL, starDarkRef.sx, starDarkRef.sy, 8, 8, x + (k < 2 ? (k ? 1 : -1) : 0), y + (k < 2 ? 0 : k === 2 ? 1 : -1), 8, 8);
        ctx.drawImage(ATL, starRef.sx, starRef.sy, 8, 8, x, y, 8, 8);
        ctx.globalAlpha = 1;
      }
      // His note, 4 Oct 2026 ("Bubble wands should make bubbles"): three small round bubbles, see through (a ring with one bright
      // pixel), rising round the head of whoever blew them, each swaying a little and popping (four sparks) at the end of its own
      // time. At most BUBBLES_MAX in a frame, so a crowd of wands is a few bubbles and never a screen of them (the law: one loud
      // player flattened the game).
      else if (f.type === 'bubbles') {
        if (++bubbles > BUBBLES_MAX) continue;
        const done = Math.min(1, Math.max(0, 1 - age(f) / BUBBLE_SEC)); // 0 when blown, 1 when the last has popped
        for (let b = 0; b < 3; b++) {
          const t0 = BUB_T0[b], t1 = BUB_T1[b];
          if (done < t0) continue;
          const q = (done - t0) / (t1 - t0), bx = Math.round(f.x + BUB_DX[b] + Math.sin((done + b) * 9) * 1.2), by = Math.round(f.y - 8 - q * BUB_UP[b]);
          if (q >= 1) { if (q < 1.25) { ctx.fillStyle = PAL.w; ctx.globalAlpha = 0.8; ctx.fillRect(bx - 2, by - 2, 1, 1); ctx.fillRect(bx + 2, by - 2, 1, 1); ctx.fillRect(bx - 2, by + 2, 1, 1); ctx.fillRect(bx + 2, by + 2, 1, 1); ctx.globalAlpha = 1; } continue; }
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = PAL.c;
          if (b === 1) { ctx.fillRect(bx - 1, by - 2, 2, 1); ctx.fillRect(bx - 1, by + 1, 2, 1); ctx.fillRect(bx - 2, by - 1, 1, 2); ctx.fillRect(bx + 1, by - 1, 1, 2); ctx.fillStyle = PAL.w; ctx.fillRect(bx - 1, by - 1, 1, 1); } // the big one, 4 px
          else { ctx.fillRect(bx, by - 1, 1, 1); ctx.fillRect(bx - 1, by, 1, 1); ctx.fillRect(bx + 1, by, 1, 1); ctx.fillRect(bx, by + 1, 1, 1); } // the small ones, 3 px
          ctx.globalAlpha = 1;
        }
      }
      // His note, 4 Oct 2026 ("Nothing happens when I place ... the ball"): a thrown piece flies from the hand to where it lands, its
      // own picture at three quarters size on a little arc, and lies there once it is down (the ground's copy waits for it, above).
      else if (f.type === 'toss') {
        const p = Math.min(1, Math.max(0, 1 - age(f) / TOSS_SEC)), can = tossCan(w, f.col);
        if (can) ctx.drawImage(can, Math.round(f.x + (f.x2 - f.x) * p) - 3, Math.round(f.y + (f.y2 - f.y) * p - Math.sin(Math.PI * p) * TOSS_UP) - 3, 6, 6);
      }
      // His note, 4 Oct 2026 ("I put a penguin out & a star appeared"): a slide on the ice throws up a spray of ice behind it, not a
      // star (a lone star reads as a reward nobody explains). Six chips of ice, each a blue 2 px square with a white shine (white and
      // ice blue alone were the ice's own colours, and on the ice they were not there: looked at), thrown back and up from where the
      // slide began (a slide goes to the right: reactions.js slideShut) and falling as they fade.
      else if (f.type === 'spray') {
        const done = Math.min(1, Math.max(0, 1 - age(f) / SPRAY_SEC));
        ctx.globalAlpha = 0.95 * (1 - done * done);
        for (let k = 0; k < 6; k++) {
          const sx = Math.round(f.x - 2 - done * SPRAY_DX[k]), sy = Math.round(f.y - 3 - done * SPRAY_UP[k] + done * done * 6);
          ctx.fillStyle = PAL.b; ctx.fillRect(sx, sy, 2, 2);
          ctx.fillStyle = PAL.w; ctx.fillRect(sx, sy, 1, 1);
        }
        ctx.globalAlpha = 1;
      }
      else if (f.type === 'bolt') {
        if (f.x < vx0 - m || f.x > vx1 + m || f.y < vy0 - m || ++bolts > 300) continue;
        ctx.fillStyle = flick ? '#fff' : PAL.y;
        const y0 = Math.max(0, Math.floor(vy0 / 3) * 3), y1 = Math.min(f.y, vy1 + 3); // from a multiple of 3: the same zigzag
        if (far) ctx.fillRect(f.x, y0, 2, y1 - y0);
        else for (let y = y0; y < y1; y += 3) ctx.fillRect(f.x + ((tileHash(y, Math.floor(f.t * 20), 7) * 7) | 0) - 3, y, 2, 3);
        ctx.fillRect(f.x - 5, f.y - 1, 11, 2);
      }
    }
    if (ui && ui.pour) drawPourHint(w, ui); // the first pour on a device (15 A2)
    if (ui && ui.spark) drawSpark(ui); // the Because sparkle, over the night too: it is asking to be tapped
    if (ui && ui.find && ui.find.t0) drawFind(w, ui, k, time); // design 19 A6: here it is (over the night: she asked where it is)
    if (ui && ui.held) drawHeld(w, ui); // over everything, night included: it is in the player's hand
  }

  // Design 19 A6, find the one she named (ui/find.js): once the camera has got there, the game's own heart beats once over it (it
  // swells and settles, find.js heartAt), then rises a little and fades as the welcome's does. Over its head, as high as it stands
  // (a bird in the air, one up a tower, a giant, the poke's hop), or over the UFO carrying it, or ON the roof of the house it went
  // into (looked at, 3 Oct: over the roof, it sat on the head of a villager standing behind the house); over the night, because
  // she asked where it is. At far zoom, where creatures are dots, it is ui.locator.heartCss CSS px across, so it can be seen at all.
  const beat = { size: 1, alpha: 1, rise: 0 };
  function drawFind(w, ui, k, time) {
    const s = ui.find, F = ui.U.locator;
    if (!heartAt(ui.now - s.t0, F, beat)) return;
    const E = w.E, z = cam.zoom, far = z < cam.dpr, base = far ? (F.heartCss * cam.dpr) / z : 6;
    let x = s.x, top = s.y; // a house (its standing point, 6 px down its tile): the heart's foot on the roof
    if (s.e >= 0) {
      const e = s.e, sp = w.C.S[E.kind[e]], y0 = lerpPos(E.py[e], E.y[e], k);
      x = lerpPos(E.px[e], E.x[e], k);
      if (far) top = y0 - 4 - cam.dpr / z; // the top of its dot
      else {
        const t0 = ui.pokes.get(w.slotH[e]), U = ui.U;
        const hop = t0 !== undefined && ui.now - t0 < U.pokeMs ? Math.round(U.pokeHop * Math.sin((Math.PI * (ui.now - t0)) / U.pokeMs)) : 0;
        const alt = (E.alt[e] > 0 ? E.alt[e] : E.perch[e] ? 7 : sp.ufo ? 7 + Math.sin(time * 4 + E.born[e]) * 1.5 : 0) + hop;
        const sz = sp.tags && sp.tags.indexOf('bug') >= 0 ? 4 : E.baby[e] ? 6 : 8; // (drawEnt's sizes)
        top = Math.round(y0) - Math.round(alt) + 1 - sz * (E.bigT[e] !== 0 ? 2 : 1); // the top of its head
      }
    }
    const d = Math.max(1, Math.round(base * beat.size));
    heartRef = heartRef || atlasRef('heart');
    ctx.globalAlpha = beat.alpha;
    ctx.drawImage(ATL, heartRef.sx, heartRef.sy, 8, 8, Math.round(x - d / 2), Math.round(top - 1 - d - beat.rise), d, d);
    ctx.globalAlpha = 1;
    stats.findHearts++;
  }

  // The first time a finger pours (15 A2): a short dotted trail ahead of it, for one second, so a child sees
  // that dragging now lays them down. No words, shown once per device.
  function drawPourHint(w, ui) {
    const age = ui.now - ui.pour.t0, life = ui.U.pourHintMs;
    if (age > life) { ui.pour = null; return; }
    const held = ui.pourAt || null;
    const [px, py] = held || [w.W / 2, w.H / 2];
    ctx.globalAlpha = Math.max(0, 1 - age / life);
    ctx.fillStyle = PAL.y;
    for (let i = 1; i <= 4; i++) ctx.fillRect(Math.round(px) + i * 6, Math.round(py) - 1, 2, 2);
    ctx.globalAlpha = 1;
  }

  // The Because sparkle (14 §4): a twinkle at the place something happened, lingering ui.because.sparkMs and
  // fading out over its last second. Two sizes, a quarter second apart, so it catches the eye without moving.
  function drawSpark(ui) {
    const s = ui.spark, age = ui.now - s.t0;
    if (age > s.ms) { ui.spark = null; return; }
    const x = Math.round(s.x), y = Math.round(s.y) - 10, r = Math.floor(age / 250) % 2 ? 3 : 2;
    ctx.globalAlpha = age > s.ms - 1000 ? Math.max(0, (s.ms - age) / 1000) : 1;
    ctx.fillStyle = PAL.w;
    ctx.fillRect(x, y - r, 1, r * 2 + 1);
    ctx.fillRect(x - r, y, r * 2 + 1, 1);
    ctx.fillStyle = PAL.y;
    ctx.fillRect(x, y, 1, 1);
    ctx.globalAlpha = 1;
  }

  // A head piece with no hand-drawn version for the field (design 14 §7 T10 brings forty of them): the top rows of
  // its own 8x8 picture, drawn where a hat sits. Hat sprites are drawn in their top half, so this lands on the head.
  const headCans = {};
  function headPiece(id) {
    let can = headCans[id];
    if (can === undefined) { const g = gearOf(id); can = headCans[id] = g ? sprite(g.spr || g.id, g.over) : null; }
    if (can) ctx.drawImage(can, 0, 0, 8, 5, -4, -12, 8, 5);
  }
  const gearOf = (id) => { const list = art.gearById; return list ? list[id] : null; };
  // A thrown piece's picture (his note, 4 Oct 2026): a piece of gear or a weapon, by its id (the toss carries it in `col`).
  const tossCans = {};
  function tossCan(w, id) {
    let can = tossCans[id];
    if (can === undefined) { const g = gearOf(id), wp = !g && w.C.WEAP[id]; can = tossCans[id] = g ? sprite(g.spr || g.id, g.over) : wp ? sprite(wp.spr || id, wp.over) : null; }
    return can;
  }
  // A piece in the hand (his note, 4 Oct 2026): its own 8 px picture at half size, held at the creature's side, so the teddy, the
  // ball, the lamp and the lute she gives are seen in its hand on the field as on her card.
  function handPiece(id) {
    let can = headCans[id];
    if (can === undefined) { const g = gearOf(id); can = headCans[id] = g ? sprite(g.spr || g.id, g.over) : null; }
    if (can) ctx.drawImage(can, 0, 0, 8, 8, -6, -5, 4, 4);
  }

  // A creature with the interface's marks: a poke's hop (a half sine over ui.pokeMs) and the eraser's outline.
  function drawMarked(w, e, sel, k, time, lag, ui) {
    const h = w.slotH[e], t0 = ui.pokes.get(h), o = ui.outlines.get(h), U = ui.U;
    const hop = t0 !== undefined && ui.now - t0 < U.pokeMs ? Math.round(U.pokeHop * Math.sin((Math.PI * (ui.now - t0)) / U.pokeMs)) : 0;
    drawEnt(w, e, sel, k, time, lag, hop, !!(o && o.until > ui.now));
    const y = ui.why && ui.why.get(h);
    if (y) drawWhy(w, e, y, k, hop, ui);
    // Design 18 A16: the hello a saved world says when it opens. One heart over the one she named, drawn exactly
    // as every other heart in the game is (the same 6 px picture, rising and fading), and drawn from the view's
    // own state: nothing of this is in the world. LOOKED AT on 22 Sep, which is how it came to be drawn this way
    // and not another: the first cut used the raw sprite, which is BROWN, and hung it twenty px up, where it read
    // as a thing lying in the field rather than as somebody saying hello.
    const wel = ui.welcome;
    if (wel && wel.h === h) {
      const age = ui.now - wel.t0, ms = (U.welcome && U.welcome.showMs) || 1200;
      if (age >= 0 && age < ms) {
        const E = w.E, t = age / ms;
        heartRef = heartRef || atlasRef('heart');
        ctx.globalAlpha = Math.max(0, 1 - t * t); // (it holds, then goes: a linear fade reads as broken)
        ctx.drawImage(ATL, heartRef.sx, heartRef.sy, 8, 8,
          Math.round(lerpPos(E.px[e], E.x[e], k)) - 3, Math.round(lerpPos(E.py[e], E.y[e], k)) - 11 - hop - Math.round(t * 4), 6, 6);
        ctx.globalAlpha = 1;
      }
    }
  }
  // The reason a creature has just changed what it is doing (14 §4.2): its picture over its head for a second,
  // rising a little as it goes, so a child sees the wolf the sheep is running from.
  function drawWhy(w, e, mark, k, hop, ui) {
    const age = ui.now - mark.t0;
    if (age > ui.U.because.whyMs) return;
    const icon = w.C.icons[mark.icon], can = icon && sprite(icon.spr, icon.over);
    if (!can) return;
    const E = w.E, rise = Math.min(4, Math.floor(age / 200));
    const x = Math.round(lerpPos(E.px[e], E.x[e], k)) - 4, y = Math.round(lerpPos(E.py[e], E.y[e], k)) - 18 - hop - rise;
    // On its own plaque, with a little stem down to the head: a wolf's face floating over a sheep otherwise reads
    // as a second wolf standing behind it (looked at, Sep 19).
    ctx.fillStyle = PAL.l; ctx.fillRect(x - 2, y - 2, 12, 12);
    ctx.fillStyle = PAL.k; ctx.fillRect(x - 1, y - 1, 10, 10); ctx.fillRect(x + 3, y + 10, 2, 2);
    ctx.drawImage(can, x, y);
  }
  // The creature in the hand, drawn at the finger and lifted, with its shadow where it would land.
  function drawHeld(w, ui) {
    const x = Math.round(ui.held.x), y = Math.round(ui.held.y);
    if (ui.held.item) { // a loose item: its picture, lifted, with its shadow
      const r = thingOf(w.C.BLD['item:' + ui.held.item])[0];
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x - 3, y, 6, 1);
      ctx.drawImage(ATL, r.sx, r.sy, 8, 8, x - 4, y - 8 - ui.U.heldLift, 8, 8);
      return;
    }
    const e = ent(w, ui.held.h);
    if (e < 0) return;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x - 3, y, 6, 1);
    drawEnt(w, e, -1, 1, w.time, 0, ui.U.heldLift, false, [x, y]);
  }

  // The sleep z (art.glyphs.z): the shadow first, one pixel down and right, then the letter.
  function zee(x, y) {
    const g = art.glyphs.z, x0 = Math.round(x) - 1, y0 = Math.round(y) - 1;
    ctx.fillStyle = art.glyphs.outline;
    g.px.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') ctx.fillRect(x0 + i + 1, y0 + j + 1, 1, 1); });
    ctx.fillStyle = g.col;
    g.px.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') ctx.fillRect(x0 + i, y0 + j, 1, 1); });
  }
  // A 3x5 mark from art.glyphs, centred on (x, y), outlined so it reads on grass, snow and water alike.
  function mark(g, x, y) {
    const x0 = Math.round(x) - 1, y0 = Math.round(y) - 2;
    ctx.fillStyle = art.glyphs.outline;
    g.px.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') ctx.fillRect(x0 + i - 1, y0 + j - 1, 3, 3); });
    ctx.fillStyle = g.col;
    g.px.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') ctx.fillRect(x0 + i, y0 + j, 1, 1); });
  }

  return { resize, animate, frame, stats };
}
