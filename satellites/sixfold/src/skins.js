/* SIXFOLD — skins.js  (cosmetic art layer)
 *
 * PILLAR: a skin is art only. Nothing here touches damage, odds, the meter, or
 * the bind. Skins are pure swap-in cosmetics.
 *
 * A skin = ONE sprite atlas (the artist's single sheet IS the game asset) plus a
 * frame map. The loader slices frames by CSS background-position, so swapping a
 * frame is an instant GPU-cheap cut while the CSS pose/lunge transforms still
 * play on the wrapper. Drop-in: add a REGISTRY entry pointing at a URL/dataURI —
 * no other code changes. The vector "placeholder" renders when no atlas is set.
 *
 * Frame contract (matches the art sheet brief / ART_SHEET.md):
 *   2x3 grid, fixed anchor 50% x / 88% y, transparent bg, facing right:
 *     [ idle ][ strike ][ hit ]
 *     [ ko   ][ guard  ][ win ]
 *   Opponent = the same atlas mirrored with scaleX(-1) on the wrapper.
 *
 * API:
 *   FRAMES                    -> ["idle","strike","hit","ko","guard","win"]
 *   list()                    -> [{id,name,kind,cols,rows,frames}]
 *   get(id)                   -> skin meta (falls back to placeholder)
 *   atlasPos(skin, frameName) -> "x% y%"   (pure; for background-position)
 *   src(skin, palette)        -> atlas URL/dataURI (demo skins are generated)
 */
(function (root) {
  "use strict";

  const FRAMES = ["idle", "strike", "hit", "ko", "guard", "win"];
  // canonical 2x3 layout: [col,row] of each frame in the sheet
  const GRID = {
    cols: 3, rows: 2,
    frames: { idle: [0, 0], strike: [1, 0], hit: [2, 0], ko: [0, 1], guard: [1, 1], win: [2, 1] },
  };

  // background-position for a frame, given the atlas' col/row count.
  function atlasPos(skin, name) {
    const map = (skin && skin.frames) || GRID.frames;
    const f = map[name] || [0, 0];
    const c = (skin && skin.cols) || GRID.cols;
    const r = (skin && skin.rows) || GRID.rows;
    const x = c > 1 ? (f[0] / (c - 1)) * 100 : 0;
    const y = r > 1 ? (f[1] / (r - 1)) * 100 : 0;
    return x + "% " + y + "%";
  }

  // ---- demo skin: one vector warrior posed across all 6 frames, tinted by the
  // player's palette. Proves the atlas pipeline end-to-end before real art lands.
  function demoAtlas(pal) {
    pal = pal || "#cf4130";
    const POSE = {
      idle:   { rot: 0,   dy: 0,  head: 34, blade: [80, 70] },
      strike: { rot: 8,   dy: 0,  head: 32, blade: [95, 47] },
      hit:    { rot: -12, dy: 2,  head: 30, blade: [64, 80] },
      ko:     { rot: 76,  dy: 12, head: 42, blade: [90, 88] },
      guard:  { rot: 4,   dy: 1,  head: 33, blade: [57, 36] },
      win:    { rot: -4,  dy: -2, head: 30, blade: [74, 16] },
    };
    function fig(p) {
      const t = "translate(0 " + p.dy + ") rotate(" + p.rot + " 50 88)";
      return '<g transform="' + t + '">' +
        // robe
        '<path d="M30 88 Q25 60 34 47 L44 51 Q50 47 56 51 L66 47 Q75 60 70 88 Z" fill="' + pal + '" stroke="#0007" stroke-width="2"/>' +
        // sash / shoulders
        '<path d="M34 47 Q50 36 66 47 L62 56 Q50 50 38 56 Z" fill="#1a1d2b" stroke="#0006" stroke-width="1.3"/>' +
        // head
        '<circle cx="50" cy="' + p.head + '" r="9" fill="#1a1d2b" stroke="#0007" stroke-width="1.5"/>' +
        // blade
        '<line x1="54" y1="54" x2="' + p.blade[0] + '" y2="' + p.blade[1] + '" stroke="' + pal + '" stroke-width="4.5" stroke-linecap="round"/>' +
        '</g>';
    }
    let cells = "";
    FRAMES.forEach((name) => {
      const f = GRID.frames[name];
      cells += '<g transform="translate(' + f[0] * 100 + " " + f[1] * 100 + ')">' + fig(POSE[name]) + "</g>";
    });
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200">' + cells + "</svg>";
    return "data:image/svg+xml," + encodeURIComponent(svg);
  }

  const REGISTRY = [
    { id: "placeholder", name: "Vector (default)", kind: "vector" },
    { id: "inkblade", name: "Inkblade (demo)", kind: "atlas", cols: GRID.cols, rows: GRID.rows, frames: GRID.frames, gen: demoAtlas },
    // --- the painter's six pose sheets, cut again clean (tools/ink/cut-sheets.py, make-cards.py): one small card each, 3x2 ---
    { id: "ronin", name: "Crimson Ronin", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/ronin.webp" },
    { id: "kage", name: "Shadow", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/kage.webp" },
    { id: "tetsu", name: "Iron Monk", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/tetsu.webp" },
    { id: "onibi", name: "Ember Oni", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/onibi.webp" },
    { id: "sora", name: "Sky Crane", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/sora.webp" },
    { id: "honekage", name: "Bonedrifter", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/honekage.webp" },
    { id: "raiden", name: "Storm", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/raiden.webp" },
    { id: "yurei", name: "Pale Ghost", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/yurei.webp" },
    { id: "mukade", name: "Centipede", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/mukade.webp" },
    { id: "tengu", name: "Tengu", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/tengu.webp" },
    { id: "kitsune", name: "Kitsune", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/kitsune.webp" },
    { id: "kappa", name: "Kappa Grappler", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/kappa.webp" },
    { id: "lantern", name: "Lantern Wraith", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/lantern.webp" },
    { id: "jorogumo", name: "Jorogumo", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/jorogumo.webp" },
    { id: "moth", name: "Moth Priestess", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/moth.webp" },
    { id: "painter", name: "Brush Duelist", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/painter.webp" },
    { id: "heron", name: "Snow Heron", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/heron.webp" },
    { id: "beetle", name: "Beetle Warrior", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/beetle.webp" },
    { id: "tanuki", name: "Tanuki Warrior", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/tanuki.webp" },
    { id: "shikigami", name: "Paper Shikigami", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/shikigami.webp" },
    // --- second art drop (2026-06-21): 20 new fighters, soft-matte cut + packed ---
    { id: "seaserpent", name: "Sea Serpent Ronin", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/seaserpent.webp" },
    { id: "kirin", name: "Kirin", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/kirin.webp" },
    { id: "zato", name: "Zato the Blind", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/zato.webp" },
    { id: "raijin", name: "Raijin", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/raijin.webp" },
    { id: "onnabugeisha", name: "Onna-bugeisha", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/onnabugeisha.webp" },
    { id: "daimyo", name: "Daimyo", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/daimyo.webp" },
    { id: "yukionna", name: "Yuki-onna", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/yukionna.webp" },
    { id: "kabukimono", name: "Kabukimono", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/kabukimono.webp" },
    { id: "baku", name: "Baku", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/baku.webp" },
    { id: "tsukiusagi", name: "Tsuki-usagi", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/tsukiusagi.webp" },
    { id: "fujin", name: "Fujin", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/fujin.webp" },
    { id: "nue", name: "Nue", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/nue.webp" },
    { id: "rikishi", name: "Rikishi", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/rikishi.webp" },
    { id: "kasaobake", name: "Kasa-obake", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/kasaobake.webp" },
    { id: "nekomata", name: "Nekomata", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/nekomata.webp" },
    { id: "hannya", name: "Hannya", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/hannya.webp" },
    { id: "mochiknight", name: "Moon-Rabbit Knight", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/mochiknight.webp" },
    { id: "komainu", name: "Komainu", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/komainu.webp" },
    { id: "kyudoka", name: "Kyudoka", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/kyudoka.webp" },
    { id: "gashadokuro", name: "Gashadokuro", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/gashadokuro.webp" },
    // --- third art drop (2026-06-21): 30 new fighters (soft-matte cut + packed) ---
    { id: "yamabiko", name: "Yamabiko", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/yamabiko.webp" },
    { id: "karakasa", name: "Karakasa Twins", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/karakasa.webp" },
    { id: "moondeer", name: "Moon Deer Oracle", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/moondeer.webp" },
    { id: "kitsunebi", name: "Kitsune-bi", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/kitsunebi.webp" },
    { id: "shisa", name: "Shisa", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/shisa.webp" },
    { id: "tancho", name: "Tancho Priestess", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/tancho.webp" },
    { id: "nureonna", name: "Nure-onna", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/nureonna.webp" },
    { id: "komainucub", name: "Komainu Cub", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/komainucub.webp" },
    { id: "mizuchi", name: "Mizuchi", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/mizuchi.webp" },
    { id: "tsuchinoko", name: "Tsuchinoko", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/tsuchinoko.webp" },
    { id: "toranokami", name: "Tora-no-Kami", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/toranokami.webp" },
    { id: "bakucalf", name: "Baku Calf", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/bakucalf.webp" },
    { id: "jinmenju", name: "Jinmenju", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/jinmenju.webp" },
    { id: "kawauso", name: "Kawauso", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/kawauso.webp" },
    { id: "yatagarasu", name: "Yatagarasu", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/yatagarasu.webp" },
    { id: "maskmaker", name: "Mask Maker", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/maskmaker.webp" },
    { id: "tidelion", name: "Tide Guardian", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/tidelion.webp" },
    { id: "tengugeneral", name: "Tengu General", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/tengugeneral.webp" },
    { id: "frogshogun", name: "Frog Shōgun", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/frogshogun.webp" },
    { id: "umibozu", name: "Umi-bōzu", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/umibozu.webp" },
    { id: "tatsumaiden", name: "Tatsu Maiden", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/tatsumaiden.webp" },
    { id: "kappaknight", name: "Kappa Shell Knight", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/kappaknight.webp" },
    { id: "bakeneko", name: "Bakeneko", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/bakeneko.webp" },
    { id: "mujina", name: "Mujina", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/mujina.webp" },
    { id: "shachihoko", name: "Shachihoko", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/shachihoko.webp" },
    { id: "spectraldog", name: "Spectral Hound", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/spectraldog.webp" },
    { id: "battocat", name: "Battō Cat", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/battocat.webp" },
    { id: "kijimuna", name: "Kijimuna", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/kijimuna.webp" },
    { id: "tsuchigumo", name: "Tsuchigumo", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/tsuchigumo.webp" },
    { id: "hoo", name: "Hōō Dancer", kind: "atlas", cols: 3, rows: 2, frames: GRID.frames, url: "art/ink/cards/hoo.webp" },
  ];

  function list() {
    return REGISTRY.map((s) => ({ id: s.id, name: s.name, kind: s.kind, cols: s.cols, rows: s.rows, frames: s.frames }));
  }
  function get(id) { return REGISTRY.find((s) => s.id === id) || REGISTRY[0]; }
  function src(skin, pal) { if (!skin) return null; if (skin.gen) return skin.gen(pal); return skin.url || null; }

  const api = { FRAMES, GRID, atlasPos, list, get, src };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Skins = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
