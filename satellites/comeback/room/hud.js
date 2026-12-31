// Everything flat on the glass, laid with the same strokes as the room: plates, the power line, buttons, the pause mark, the sliders.
// Lamp gold stays what it is on the table: the one thing to press now.
const W = 512, H = 128, hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export async function paintHud(base) {
  const im = new Image(); im.src = base + 'strokes-c.webp'; await im.decode();
  // one stroke of the kit, dark side to lit side in two colours of ours
  const stroke = (tile, lo, hi) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, tile % 4 * W, (tile >> 2) * H, W, H, 0, 0, W, H); const p = g.getImageData(0, 0, W, H), d = p.data, a = hex(lo), b = hex(hi); for (let i = 0; i < d.length; i += 4) { const v = Math.min(1, Math.max(0, (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11 - 70) / 150)); for (let k = 0; k < 3; k++) d[i + k] = a[k] + (b[k] - a[k]) * v; } g.putImageData(p, 0, 0); return c; };
  const sheet = (w, h, draw) => new Promise(done => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); c.toBlob(b => done(`url(${URL.createObjectURL(b)})`)); });
  const lay = (g, s, x, y, w, h, turn = 0) => { g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(turn); g.drawImage(s, -w / 2 * 1.05, -h / 2 * 1.08, w * 1.05, h * 1.08); g.restore(); };
  const night = stroke(3, '#0a1440', '#22408a'), deep = stroke(7, '#0a1440', '#1a2f6e'), blue = stroke(1, '#1d3f86', '#4a83c4'), wheat = stroke(5, '#d8931c', '#ffd766'), sky = stroke(9, '#6fa7b4', '#d3ece4'), red = stroke(10, '#c92f12', '#ff7a45'), pale = stroke(11, '#e5d3a0', '#fff6dc');
  const set = {
    plate: sheet(512, 128, g => { lay(g, night, 0, 0, 512, 128); }),
    trough: sheet(512, 64, g => { lay(g, deep, 0, 0, 512, 64); }), sky: sheet(512, 64, g => { lay(g, sky, 0, 6, 512, 52); }), red: sheet(512, 64, g => { lay(g, red, 0, 6, 512, 52); }), pale: sheet(512, 64, g => { lay(g, pale, 0, 6, 512, 52); }),
    go: sheet(512, 128, g => { lay(g, night, 0, 6, 512, 122); lay(g, wheat, 8, 4, 496, 106, -.006); }), other: sheet(512, 128, g => { lay(g, night, 0, 6, 512, 122); lay(g, blue, 8, 6, 496, 104, .006); }),
    // a night field of broad strokes, laid from the bottom up so each overlaps the one under it like wet paint
    panel: sheet(512, 768, g => { g.fillStyle = '#0f1c4c'; g.fillRect(26, 34, 460, 700); for (let i = 0; i < 13; i++) lay(g, i % 3 ? night : deep, i % 2 ? 0 : 6, 668 - i * 55, 504, 102, Math.sin(i * 2.4) * .02); }),
    pause: sheet(128, 128, g => { lay(g, night, 4, 14, 120, 100); g.save(); g.translate(64, 64); g.rotate(Math.PI / 2); lay(g, pale, -27, -25, 54, 17, .03); lay(g, pale, -27, 8, 54, 17, -.03); g.restore(); }),
    knob: sheet(64, 64, g => { g.fillStyle = '#0a1440'; g.beginPath(); g.ellipse(32, 33, 29, 27, .3, 0, 7); g.fill(); g.save(); g.beginPath(); g.ellipse(32, 31, 23, 21, .3, 0, 7); g.clip(); lay(g, pale, -30, 0, 124, 34, .2); lay(g, pale, -30, 26, 124, 34, .2); g.restore(); }) };
  for (const k in set) document.body.style.setProperty('--' + k, await set[k]);
  const css = document.createElement('style'); css.textContent = `
body.room{color:#fff3cf}body.room #score,body.room #right,body.room #goal,body.room #num,body.room #call{text-shadow:0 0 3px #0a1440,0 1px 2px #0a1440,0 2px 5px #0a1440}
body.room #hud{isolation:isolate;padding:calc(6px + env(safe-area-inset-top,0px)) 12px 0}body.room #hud::before{content:"";position:absolute;inset:-14px -30px -8px;background:var(--plate) center/100% 100%;z-index:-1;opacity:.94}
body.room #goal{color:#fff3cf}body.room #bar{height:20px;border-radius:0;background:var(--trough) center/100% 100%;overflow:visible;margin:2px 0}body.room #fill{border-radius:0;background:var(--sky) left center/var(--bw,380px) 100% no-repeat}body.room #fill.low{background-image:var(--red)}body.room #fill.hurt{background-image:var(--pale)}
body.room #call{top:112px;color:#fff3cf;font-size:min(26px,5.2vw);padding:0 66px}body.room #score{white-space:nowrap;font-size:min(26px,6.6vw)}body.room #right{white-space:pre;font-size:13.5px;line-height:1.12}
body.room #hud,body.room #p{transition:opacity .14s}body.ride #p,body.ride #hud{opacity:0;pointer-events:none}body.ride #c{pointer-events:auto}
body.room button{border-radius:0;color:#fff3cf;background:var(--other) center/100% 100% no-repeat;min-height:56px;text-shadow:0 1px 2px #0a1440}body.room .go{background-image:var(--go);color:#0a1440;text-shadow:none;font:700 24px/1 Jost,sans-serif;min-height:68px}
body.room button:active{transform:translateY(2px) scale(.985)}body.room button:focus-visible{outline:3px solid #9fcbd0}
body.room #p{top:112px;width:56px;min-height:56px;background:var(--pause) center/100% 100% no-repeat;font-size:0}
body.room #menu{border-radius:0;background:var(--panel) center/100% 100% no-repeat;padding:30px 34px 34px;max-height:calc(100% - 128px)}body.room #menu h1{font-size:44px;letter-spacing:-.01em}
body.room #perks b{color:#fff3cf}body.room #perks button{padding:12px 24px;min-height:76px}
body.room input{-webkit-appearance:none;appearance:none;background:var(--trough) center/100% 16px no-repeat;height:48px;margin:0}body.room input::-webkit-slider-thumb{-webkit-appearance:none;width:34px;height:34px;border:0;background:var(--knob) center/100% 100%}body.room input::-moz-range-thumb{width:34px;height:34px;border:0;border-radius:0;background:var(--knob) center/100% 100%}body.room input:focus-visible{outline:3px solid #9fcbd0}
body.room #menu.short label,body.room #menu.short #rest{display:none}body.room #more2{background:none;min-height:48px;text-decoration:underline;text-underline-offset:5px}
@media(orientation:landscape){body.room canvas{transition:transform .26s}body.room:has(#menu:not([hidden])) canvas{transform:translateX(-17%)}body.room:has(#menu:not([hidden])) #hud{grid-template-columns:min(300px,34%)}body.room:has(#menu:not([hidden])) #call{opacity:0}body.room:has(#menu:not([hidden])) #num{grid-column:1;grid-row:4;text-align:left}body.room:has(#menu:not([hidden])) #right{grid-column:1;grid-row:5;text-align:left}body.room #hud{grid-template-columns:min(300px,34%) min(300px,34%);justify-content:space-between;gap:0}body.room #hud::before{display:none}
body.room #score,body.room #right{align-self:start}body.room #bar{grid-column:1;grid-row:2}body.room #goal{grid-column:1;grid-row:3;white-space:normal;line-height:1.15}body.room #num{grid-column:2;grid-row:2;position:relative;top:3px}
body.room #call{top:94px;left:12px;right:auto;width:min(300px,34%);text-align:left;font-size:22px;padding:0}body.room #p{top:64px;right:10px}body.room #menu{left:auto;right:-14px;top:-12px;bottom:-12px;transform:none;width:min(470px,51%);max-height:none;align-content:center;padding:22px 48px 22px 40px;gap:8px}body.room #menu h1{font-size:34px}}`; document.head.append(css);
}
