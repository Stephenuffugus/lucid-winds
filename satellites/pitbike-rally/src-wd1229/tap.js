/* The gas button's double tap. A tap is a press shorter than SHORT; the nitro goes when the next press comes within AGAIN of
   letting go. The second press goes on as gas. Feathering the gas in a corner (longer presses, longer gaps) never counts. */
export const TAP = { SHORT: 0.200, AGAIN: 0.260 };
export function makeTap(fire) {
  let down = -1, up = -9;
  return {
    down(t) { if (down >= 0) return; if (t - up <= TAP.AGAIN) { up = -9; down = t; fire(); } else down = t; },
    up(t) { if (down < 0) return; up = t - down < TAP.SHORT ? t : -9; down = -1; },
  };
}
