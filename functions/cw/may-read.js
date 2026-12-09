/*
 * Who may read what, in plain JavaScript.
 *   mayRead(read, uid, path)               STRAIGHT FROM THE DATABASE, as a phone would: the same lines as
 *                                          firestore-rules-cw-block.txt. Since job 309 (ruling 1): never.
 *   mayRead.throughDoor(read, uid, path)   what the function's read operations hand a person (me, artworks, cards,
 *                                          mine, tradeLook). The tests' watcher checks promise 5 against this
 *                                          after every save, so keep it the same as core.js.
 *   read(path) gives a record or null
 */
'use strict'
function mayRead (read, uid, path) { return false }
mayRead.throughDoor = function (read, uid, path) {
  const p = path.split('/'), data = read(path)
  if (!uid || !data) return false
  const me = read('cwUsers/' + uid), pid = me && me.pid
  if (p[0] === 'cwUsers') return p[1] === uid && (p.length === 2 || (p.length === 4 && ['met', 'blocks', 'made'].indexOf(p[2]) >= 0))   // me, mine
  if (p[0] === 'cwArtworks') return p.length === 2                                    // artworks (pictures: only through "picture")
  if (p[0] === 'cwCards' && p.length === 2) return data.holderUid === uid             // cards, mine {list: 'cards'}
  if (p[0] === 'cwSessions' && p.length === 2) return !!pid && (data.hostPid === pid || data.guestPid === pid)   // tradeLook
  return false                                                                        // (cwTrades: no door reads a trade)
}
module.exports = mayRead
