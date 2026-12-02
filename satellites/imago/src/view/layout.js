// ENGINEERING section 5. From the top: window, sill, table, shelf row, tool row, one line of words.
export const FOOT = 24;
export function layout(W, H) {
  const tray = Math.max(52, Math.min(64, W / 7));
  const sill = 30;
  const view = (H - 2 * tray - sill - FOOT) / 2;
  const cw = W / 7, ch = view / 8;
  const sy = view + sill / 2;
  const tableTop = sy + sill / 2, tableBottom = tableTop + view;
  const shelfY = tableBottom, toolY = shelfY + tray, footY = toolY + tray;
  // the model house sits on the sill over column 3
  const house = { x: 3 * cw, y: sy - sill / 2, w: cw, h: sill };
  return { W, H, tray, sill, view, cw, ch, sy, tableTop, tableBottom, shelfY, toolY, footY, house };
}
