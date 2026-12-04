// Waiting in game frames WITHOUT the bridge. The shared frames() helper polls
// the bridge every 20 ms; on this build the page dies after a few hundred
// bridge calls (600 to 900 'perf' calls in one measured run, fewer with bigger
// answers; see NOTES-street.md). The web build draws one frame per
// requestAnimationFrame, so counting those is counting game frames.
export async function rafFrames(page, n) {
  return page.evaluate((n) => new Promise((res) => {
    let k = 0;
    function f() { if (++k >= n) res(k); else requestAnimationFrame(f); }
    requestAnimationFrame(f);
  }), n);
}
