// ENGINEERING section 5. From the top: window, sill, table, shelf row, tool row, one line of words.
// the bottom strip holds the one line of words, and at dawn the 48 px Again button with a 4 px margin (round three)
export const FOOT = 56;
// round two: the window is a plain under a sky. An Usher is drawn FIG_W cells wide at its depth scale; the sky strip above the
// far row is as tall as the tallest far figure (an Usher with three inside, ~2.25 of its widths tall), so nothing far is cut off.
export const FIG_W = 0.85, DEPTH = 0.38;
export function layout(W, H) {
  const tray = Math.max(52, Math.min(64, W / 7));
  const sill = 30;
  const view = (H - 2 * tray - sill - FOOT) / 2;
  const cw = W / 7, ch = view / 8;
  const figH = 2.25 * FIG_W * cw * (1 - DEPTH * 7.5 / 8);
  let wch = ch, skyH = 0;
  for (let i = 0; i < 4; i++) { skyH = Math.max(0, figH + 4 - 0.5 * wch); wch = (view - skyH) / 8; }
  const sy = view + sill / 2;
  const tableTop = sy + sill / 2, tableBottom = tableTop + view;
  const shelfY = tableBottom, toolY = shelfY + tray, footY = toolY + tray;
  // the model house sits on the sill over column 3
  const house = { x: 3 * cw, y: sy - sill / 2, w: cw, h: sill };
  return { W, H, tray, sill, view, cw, ch, wch, skyH, sy, tableTop, tableBottom, shelfY, toolY, footY, house };
}
