/*
 * Who may read what, in plain JavaScript: the same lines as firestore-rules-cw-block.txt, so the test server
 * and the tests can obey them. The rules file is what counts on the real database; keep the two the same.
 *   mayRead(read, uid, path)   read(path) gives a record or null
 */
'use strict'
module.exports = function mayRead (read, uid, path) {
  const p = path.split('/'), data = read(path)
  if (!uid || !data) return false
  const me = read('cwUsers/' + uid), pid = me && me.pid
  if (p[0] === 'cwUsers') return p[1] === uid && (p.length === 2 || (p.length === 4 && ['met', 'blocks', 'made'].indexOf(p[2]) >= 0))
  if (p[0] === 'cwArtworks') return p.length === 2 || (path === 'cwArtworks/' + p[1] + '/pic/full' && data.hidden === false)
  if (p[0] === 'cwCards' && p.length === 2) return data.holderUid === uid
  if ((p[0] === 'cwSessions' || p[0] === 'cwTrades') && p.length === 2) return !!pid && (data.hostPid === pid || data.guestPid === pid)
  return false
}
