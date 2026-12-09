/*
 * Who may read what, in plain JavaScript: the same lines as firestore-rules-cw-block.txt, so the test server
 * and the tests can obey them. The rules file is what counts on the real database; keep the two the same.
 * No picture is ever read straight from the database (finding 1 of the second eyes: the bill).
 *   mayRead(read, uid, path)   read(path) gives a record or null
 */
'use strict'
module.exports = function mayRead (read, uid, path) {
  const p = path.split('/'), data = read(path)
  if (!uid || !data) return false
  const me = read('cwUsers/' + uid), pid = me && me.pid
  if (p[0] === 'cwUsers') return p[1] === uid && (p.length === 2 || (p.length === 4 && ['met', 'blocks', 'made'].indexOf(p[2]) >= 0))
  // An artwork record, yes. Its pictures, never: they go out only through the function's "picture" operation,
  // which gives them to whoever may read the artwork here (and counts them).
  if (p[0] === 'cwArtworks') return p.length === 2
  if (p[0] === 'cwCards' && p.length === 2) return data.holderUid === uid
  if ((p[0] === 'cwSessions' || p[0] === 'cwTrades') && p.length === 2) return !!pid && (data.hostPid === pid || data.guestPid === pid)
  return false
}
