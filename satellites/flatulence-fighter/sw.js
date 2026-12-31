/* Flatulence Fighter service worker (22 Nov 2026, the Play gates): the offline shell. Shape and scars from the number games'
   workers (satellites/brim/sw.js), which the fleet's host law shaped:

   - caches.keys() is origin wide: only ff-shell- caches are ever deleted, or this worker wipes every other game.
   - every fetch settles with a real Response: a network that accepts and never answers is given up on after
     NET_TIMEOUT_MS, for navigations and for anything not yet cached, never left pending (the black screen scar).
   - navigations refetch with cache: 'no-cache', because this host serves day old HTML from its HTTP cache.
   - ⛔ A NAVIGATION IS SAVED UNDER ITS OWN PAGE (the fault the Play queue's first five hit on 13 Nov): the game's page
     (a path ending in / or index.html, whatever its query) is the shell; any other page, privacy.html above all, is
     keyed by its own path and offline is answered from its own entry or the offline page, never from the game's.
   - other origins are never touched (the Sunbeam SDK's Firebase scripts, the music streams): the network has them.
   - SHELL_VERSION moves on every deploy that changes a file below, and so does the ?v= on the registration.
   Every art file the game names (ART_V) is precached, about 9 MB; the store art is not.
*/

const SHELL_VERSION = 'ff-shell-20261231a';
const NET_TIMEOUT_MS = 4000;
const SCOPE = new URL('./', self.location).pathname;   /* only this game's own files are kept as they are fetched; the shared scripts and the music stay the network's */

const SHELL_ASSETS = [
  './',
  './index.html',
  './privacy.html',
  './manifest.webmanifest?v=20261105a',
  './icon-192.png?v=20261105a',
  './icon-512.png?v=20261105a',
  './icon-maskable-512.png?v=20261105a',
  './assets/controls/ability_cough.png?v=20261231a',
  './assets/controls/ability_sip.png?v=20261231a',
  './assets/controls/ability_waft.png?v=20261231a',
  './assets/controls/breath_bar.png?v=20261231a',
  './assets/controls/callout_plate.png?v=20261231a',
  './assets/controls/charge_empty.png?v=20261231a',
  './assets/controls/charge_full.png?v=20261231a',
  './assets/controls/cover_banner.png?v=20261231a',
  './assets/controls/hold_left_held.png?v=20261231a',
  './assets/controls/hold_left_idle.png?v=20261231a',
  './assets/controls/hold_left_tired.png?v=20261231a',
  './assets/controls/hold_right_held.png?v=20261231a',
  './assets/controls/hold_right_idle.png?v=20261231a',
  './assets/controls/hold_right_tired.png?v=20261231a',
  './assets/controls/intertitle_frame.png?v=20261231a',
  './assets/controls/leak_core.png?v=20261231a',
  './assets/controls/posture_dot.png?v=20261231a',
  './assets/controls/posture_track.png?v=20261231a',
  './assets/controls/strain_bar.png?v=20261231a',
  './assets/controls/strike_empty.png?v=20261231a',
  './assets/controls/strike_lit.png?v=20261231a',
  './assets/controls/vent_cover.png?v=20261231a',
  './assets/controls/vent_perfect.png?v=20261231a',
  './assets/controls/vent_unsafe.png?v=20261231a',
  './assets/deck/how_to_play_move.webp?v=20261231a',
  './assets/deck/lesson_line.png?v=20261231a',
  './assets/deck/lesson_line_done.png?v=20261231a',
  './assets/deck/pad_cheek_left_cover.png?v=20261231a',
  './assets/deck/pad_cheek_left_held.png?v=20261231a',
  './assets/deck/pad_cheek_left_idle.png?v=20261231a',
  './assets/deck/pad_cheek_left_lifted.png?v=20261231a',
  './assets/deck/pad_cheek_left_squeak.png?v=20261231a',
  './assets/deck/pad_cheek_right_cover.png?v=20261231a',
  './assets/deck/pad_cheek_right_held.png?v=20261231a',
  './assets/deck/pad_cheek_right_idle.png?v=20261231a',
  './assets/deck/pad_cheek_right_lifted.png?v=20261231a',
  './assets/deck/pad_cheek_right_squeak.png?v=20261231a',
  './assets/deck/pad_finger_left_called.png?v=20261231a',
  './assets/deck/pad_finger_left_done.png?v=20261231a',
  './assets/deck/pad_finger_left_holding.png?v=20261231a',
  './assets/deck/pad_finger_left_idle.png?v=20261231a',
  './assets/deck/pad_finger_left_leave.png?v=20261231a',
  './assets/deck/pad_finger_left_missed.png?v=20261231a',
  './assets/deck/pad_finger_right_called.png?v=20261231a',
  './assets/deck/pad_finger_right_done.png?v=20261231a',
  './assets/deck/pad_finger_right_holding.png?v=20261231a',
  './assets/deck/pad_finger_right_idle.png?v=20261231a',
  './assets/deck/pad_finger_right_leave.png?v=20261231a',
  './assets/deck/pad_finger_right_missed.png?v=20261231a',
  './assets/deck/pad_hand_left_called.png?v=20261231a',
  './assets/deck/pad_hand_left_done.png?v=20261231a',
  './assets/deck/pad_hand_left_holding.png?v=20261231a',
  './assets/deck/pad_hand_left_idle.png?v=20261231a',
  './assets/deck/pad_hand_left_leave.png?v=20261231a',
  './assets/deck/pad_hand_left_missed.png?v=20261231a',
  './assets/deck/pad_hand_right_called.png?v=20261231a',
  './assets/deck/pad_hand_right_done.png?v=20261231a',
  './assets/deck/pad_hand_right_holding.png?v=20261231a',
  './assets/deck/pad_hand_right_idle.png?v=20261231a',
  './assets/deck/pad_hand_right_leave.png?v=20261231a',
  './assets/deck/pad_hand_right_missed.png?v=20261231a',
  './assets/deck/table_card.webp?v=20261231a',
  './assets/sharing/result_square.png?v=20261231a',
  './assets/stage/bg_game_over_mood.webp?v=20261231a',
  './assets/stage/bg_menu_mood.webp?v=20261231a',
  './assets/stage/card_frame.png?v=20261231a',
  './assets/stage/film_grain_tile.png?v=20261231a',
  './assets/stage/paper_tile.png?v=20261231a',
  './assets/wardrobe/palette_matinee_sepia.png?v=20261231a',
  './assets/wardrobe/palette_midnight_show.png?v=20261231a',
  './assets/wardrobe/palette_silver_screen.png?v=20261231a',
  './assets/wardrobe/palette_technicolor.png?v=20261231a',
  './assets/wardrobe/portrait_bulldog.png?v=20261231a',
  './assets/wardrobe/portrait_everyman.png?v=20261231a',
  './assets/wardrobe/portrait_gentleman.png?v=20261231a',
  './assets/wardrobe/portrait_grandma.png?v=20261231a',
  './assets/wardrobe/portrait_mime.png?v=20261231a',
  './assets/wardrobe/wardrobe_frame.png?v=20261231a',
  './assets/theatre/bill.webp?v=20261231a',
  './assets/theatre/boards.webp?v=20261231a',
  './assets/theatre/card.webp?v=20261231a',
  './assets/theatre/curtain.webp?v=20261231a',
  './assets/theatre/cush-cue.webp?v=20261231a',
  './assets/theatre/cush-held.webp?v=20261231a',
  './assets/theatre/cush-idle.webp?v=20261231a',
  './assets/theatre/cush-squeak.webp?v=20261231a',
  './assets/theatre/cush-up.webp?v=20261231a',
  './assets/theatre/dial.webp?v=20261231a',
  './assets/theatre/plq-dark.webp?v=20261231a',
  './assets/theatre/plq-hold.webp?v=20261231a',
  './assets/theatre/plq-idle.webp?v=20261231a',
  './assets/theatre/plq-leave.webp?v=20261231a',
  './assets/theatre/plq-lit.webp?v=20261231a',
  './assets/theatre/plq-miss.webp?v=20261231a',
  './assets/theatre/puff.webp?v=20261231a',
  './assets/theatre/rosette.webp?v=20261231a',
  './assets/side/airglow.webp?v=20261231a',
  './assets/side/airlamp.webp?v=20261231a',
  './assets/side/arm-g.webp?v=20261231a',
  './assets/side/thumb-g.webp?v=20261231a',
  './assets/side/babys_nap-a0.webp?v=20261231a',
  './assets/side/babys_nap-a1.webp?v=20261231a',
  './assets/side/babys_nap-appalled.webp?v=20261231a',
  './assets/side/babys_nap-body.webp?v=20261231a',
  './assets/side/babys_nap-f.webp?v=20261231a',
  './assets/side/babys_nap-mid.webp?v=20261231a',
  './assets/side/babys_nap-polite.webp?v=20261231a',
  './assets/side/babys_nap-t.webp?v=20261231a',
  './assets/side/babys_nap-u.webp?v=20261231a',
  './assets/side/bell.webp?v=20261231a',
  './assets/side/bellwin.webp?v=20261231a',
  './assets/side/bookpile.webp?v=20261231a',
  './assets/side/bus.webp?v=20261231a',
  './assets/side/confession-a0.webp?v=20261231a',
  './assets/side/confession-a1.webp?v=20261231a',
  './assets/side/confession-appalled.webp?v=20261231a',
  './assets/side/confession-body.webp?v=20261231a',
  './assets/side/confession-f.webp?v=20261231a',
  './assets/side/confession-polite.webp?v=20261231a',
  './assets/side/confession-t.webp?v=20261231a',
  './assets/side/confession-u.webp?v=20261231a',
  './assets/side/elevator-a0.webp?v=20261231a',
  './assets/side/elevator-a1.webp?v=20261231a',
  './assets/side/elevator-appalled.webp?v=20261231a',
  './assets/side/elevator-body.webp?v=20261231a',
  './assets/side/elevator-f.webp?v=20261231a',
  './assets/side/elevator-polite.webp?v=20261231a',
  './assets/side/elevator-t.webp?v=20261231a',
  './assets/side/elevator-u.webp?v=20261231a',
  './assets/side/first_date-a0.webp?v=20261231a',
  './assets/side/first_date-a1.webp?v=20261231a',
  './assets/side/first_date-appalled.webp?v=20261231a',
  './assets/side/first_date-body.webp?v=20261231a',
  './assets/side/first_date-f.webp?v=20261231a',
  './assets/side/first_date-front.webp?v=20261231a',
  './assets/side/first_date-mid.webp?v=20261231a',
  './assets/side/first_date-polite.webp?v=20261231a',
  './assets/side/first_date-t.webp?v=20261231a',
  './assets/side/first_date-u.webp?v=20261231a',
  './assets/side/funeral-a0.webp?v=20261231a',
  './assets/side/funeral-a1.webp?v=20261231a',
  './assets/side/funeral-appalled.webp?v=20261231a',
  './assets/side/funeral-b0.webp?v=20261231a',
  './assets/side/funeral-b1.webp?v=20261231a',
  './assets/side/funeral-body.webp?v=20261231a',
  './assets/side/funeral-f.webp?v=20261231a',
  './assets/side/funeral-front.webp?v=20261231a',
  './assets/side/funeral-polite.webp?v=20261231a',
  './assets/side/funeral-t.webp?v=20261231a',
  './assets/side/funeral-u.webp?v=20261231a',
  './assets/side/him-1a.webp?v=20261231a',
  './assets/side/him-1c.webp?v=20261231a',
  './assets/side/him-2a.webp?v=20261231a',
  './assets/side/him-2c.webp?v=20261231a',
  './assets/side/him-3a.webp?v=20261231a',
  './assets/side/him-3c.webp?v=20261231a',
  './assets/side/him-4a.webp?v=20261231a',
  './assets/side/him-4c.webp?v=20261231a',
  './assets/side/it-book.webp?v=20261231a',
  './assets/side/it-bottle.webp?v=20261231a',
  './assets/side/it-bouquet.webp?v=20261231a',
  './assets/side/it-bowl.webp?v=20261231a',
  './assets/side/it-candle.webp?v=20261231a',
  './assets/side/it-cup.webp?v=20261231a',
  './assets/side/it-glass.webp?v=20261231a',
  './assets/side/it-hymn.webp?v=20261231a',
  './assets/side/it-menu.webp?v=20261231a',
  './assets/side/it-mic.webp?v=20261231a',
  './assets/side/it-page.webp?v=20261231a',
  './assets/side/it-pen.webp?v=20261231a',
  './assets/side/it-phones.webp?v=20261231a',
  './assets/side/it-program.webp?v=20261231a',
  './assets/side/it-rings.webp?v=20261231a',
  './assets/side/it-rosary.webp?v=20261231a',
  './assets/side/it-stamp.webp?v=20261231a',
  './assets/side/it-tissues.webp?v=20261231a',
  './assets/side/job_interview-a0.webp?v=20261231a',
  './assets/side/job_interview-a1.webp?v=20261231a',
  './assets/side/job_interview-appalled.webp?v=20261231a',
  './assets/side/job_interview-b0.webp?v=20261231a',
  './assets/side/job_interview-b1.webp?v=20261231a',
  './assets/side/job_interview-body.webp?v=20261231a',
  './assets/side/job_interview-f.webp?v=20261231a',
  './assets/side/job_interview-front.webp?v=20261231a',
  './assets/side/job_interview-mid.webp?v=20261231a',
  './assets/side/job_interview-polite.webp?v=20261231a',
  './assets/side/job_interview-t.webp?v=20261231a',
  './assets/side/job_interview-u.webp?v=20261231a',
  './assets/side/jobwin.webp?v=20261231a',
  './assets/side/library-a0.webp?v=20261231a',
  './assets/side/library-a1.webp?v=20261231a',
  './assets/side/library-appalled.webp?v=20261231a',
  './assets/side/library-body.webp?v=20261231a',
  './assets/side/library-f.webp?v=20261231a',
  './assets/side/library-front.webp?v=20261231a',
  './assets/side/library-mid.webp?v=20261231a',
  './assets/side/library-polite.webp?v=20261231a',
  './assets/side/library-t.webp?v=20261231a',
  './assets/side/library-u.webp?v=20261231a',
  './assets/side/liftwin.webp?v=20261231a',
  './assets/side/live_on_air-a0.webp?v=20261231a',
  './assets/side/live_on_air-a1.webp?v=20261231a',
  './assets/side/live_on_air-appalled.webp?v=20261231a',
  './assets/side/live_on_air-body.webp?v=20261231a',
  './assets/side/live_on_air-f.webp?v=20261231a',
  './assets/side/live_on_air-front.webp?v=20261231a',
  './assets/side/live_on_air-mid.webp?v=20261231a',
  './assets/side/live_on_air-polite.webp?v=20261231a',
  './assets/side/live_on_air-t.webp?v=20261231a',
  './assets/side/live_on_air-u.webp?v=20261231a',
  './assets/side/meditation_retreat-a0.webp?v=20261231a',
  './assets/side/meditation_retreat-a1.webp?v=20261231a',
  './assets/side/meditation_retreat-appalled.webp?v=20261231a',
  './assets/side/meditation_retreat-b0.webp?v=20261231a',
  './assets/side/meditation_retreat-b1.webp?v=20261231a',
  './assets/side/meditation_retreat-body.webp?v=20261231a',
  './assets/side/meditation_retreat-f.webp?v=20261231a',
  './assets/side/meditation_retreat-polite.webp?v=20261231a',
  './assets/side/meditation_retreat-t.webp?v=20261231a',
  './assets/side/meditation_retreat-u.webp?v=20261231a',
  './assets/side/mobile.webp?v=20261231a',
  './assets/side/napbaby.webp?v=20261231a',
  './assets/side/napwin.webp?v=20261231a',
  './assets/side/pipes.webp?v=20261231a',
  './assets/side/recital-a0.webp?v=20261231a',
  './assets/side/recital-a1.webp?v=20261231a',
  './assets/side/recital-appalled.webp?v=20261231a',
  './assets/side/recital-b0.webp?v=20261231a',
  './assets/side/recital-b1.webp?v=20261231a',
  './assets/side/recital-body.webp?v=20261231a',
  './assets/side/recital-f.webp?v=20261231a',
  './assets/side/recital-front.webp?v=20261231a',
  './assets/side/recital-polite.webp?v=20261231a',
  './assets/side/recital-t.webp?v=20261231a',
  './assets/side/recital-u.webp?v=20261231a',
  './assets/side/room-babys_nap.webp?v=20261231a',
  './assets/side/room-confession.webp?v=20261231a',
  './assets/side/room-elevator.webp?v=20261231a',
  './assets/side/room-first_date.webp?v=20261231a',
  './assets/side/room-funeral.webp?v=20261231a',
  './assets/side/room-job_interview.webp?v=20261231a',
  './assets/side/room-library.webp?v=20261231a',
  './assets/side/room-live_on_air.webp?v=20261231a',
  './assets/side/room-meditation_retreat.webp?v=20261231a',
  './assets/side/room-recital.webp?v=20261231a',
  './assets/side/room-silent_yoga.webp?v=20261231a',
  './assets/side/room-wedding_vows.webp?v=20261231a',
  './assets/side/shadow.webp?v=20261231a',
  './assets/side/silent_yoga-a0.webp?v=20261231a',
  './assets/side/silent_yoga-a1.webp?v=20261231a',
  './assets/side/silent_yoga-appalled.webp?v=20261231a',
  './assets/side/silent_yoga-b0.webp?v=20261231a',
  './assets/side/silent_yoga-b1.webp?v=20261231a',
  './assets/side/silent_yoga-body.webp?v=20261231a',
  './assets/side/silent_yoga-f.webp?v=20261231a',
  './assets/side/silent_yoga-polite.webp?v=20261231a',
  './assets/side/silent_yoga-t.webp?v=20261231a',
  './assets/side/silent_yoga-u.webp?v=20261231a',
  './assets/side/train.webp?v=20261231a',
  './assets/side/van.webp?v=20261231a',
  './assets/side/wedding_vows-a0.webp?v=20261231a',
  './assets/side/wedding_vows-a1.webp?v=20261231a',
  './assets/side/wedding_vows-appalled.webp?v=20261231a',
  './assets/side/wedding_vows-b0.webp?v=20261231a',
  './assets/side/wedding_vows-b1.webp?v=20261231a',
  './assets/side/wedding_vows-body.webp?v=20261231a',
  './assets/side/wedding_vows-f.webp?v=20261231a',
  './assets/side/wedding_vows-polite.webp?v=20261231a',
  './assets/side/wedding_vows-t.webp?v=20261231a',
  './assets/side/wedding_vows-u.webp?v=20261231a',
];

const within = (promise, ms) => Promise.race([promise, new Promise(resolve => setTimeout(() => resolve(null), ms))]);

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL_VERSION)
      .then(cache => Promise.all(SHELL_ASSETS.map(url =>
        within(fetch(url, { cache: 'no-cache', credentials: 'same-origin' }).catch(() => null), NET_TIMEOUT_MS * 3)
          .then(res => (res && res.ok) ? cache.put(url, res) : null)
          .catch(() => null)
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.indexOf('ff-shell-') === 0 && k !== SHELL_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function offlinePage() {
  return new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<body style="margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#e7e0cb;'
    + 'color:#2b2721;font-family:system-ui,sans-serif;text-align:center;padding:24px"><p>Flatulence Fighter needs one visit with the internet first.</p></body>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.headers.has('range')) return;   /* a media range request is the network's; a cached 200 cannot answer it */

  if (req.mode === 'navigate') {
    const shell = /\/(index\.html)?$/.test(url.pathname) ? './index.html' : url.origin + url.pathname;
    event.respondWith(
      within(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).catch(() => null), NET_TIMEOUT_MS)
        .then(res => {
          if (res && res.ok && !res.redirected) {
            const copy = res.clone();
            caches.open(SHELL_VERSION).then(c => c.put(shell, copy)).catch(() => {});
            return res;
          }
          if (res && res.redirected) return Response.redirect(res.url);
          return caches.match(shell, { ignoreSearch: true }).then(hit => hit || res || offlinePage());
        })
    );
    return;
  }

  /* everything else: the cache first, refreshed behind; a miss waits NET_TIMEOUT_MS at most, then a 504 */
  event.respondWith(
    caches.match(req).then(hit => {
      const network = within(fetch(req).then(res => {
        if (res && res.status === 200 && res.type === 'basic' && url.pathname.indexOf(SCOPE) === 0) {
          const copy = res.clone();
          caches.open(SHELL_VERSION).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => null), NET_TIMEOUT_MS * (hit ? 1 : 3)).then(res => res || new Response('', { status: 504 }));
      return hit || network;
    })
  );
});
