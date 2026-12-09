/*
 * Card app: the rules of ownership (SPEC.md, sections 4 to 6), and nothing else.
 *
 * No Firebase in here, no network, no clock and no dice of its own. Whoever runs it hands it:
 *   env.run(fn)        runs fn(tx) as ONE all-or-nothing transaction, again if it lost a race.
 *                      tx: get(path) -> data or null, list(collection, field, value, limit, how) -> [{id, data}],
 *                          how (optional): {after: id or null} = in the order of the ids, after this one;
 *                          {newest: field, after: [value, id] or null} = only records that have the field, the
 *                          biggest value first (then the biggest id), after this pair
 *                          create(path, data), set(path, data), update(path, fields), delete(path)
 *   env.now()          the time in milliseconds
 *   env.random(n)      n secure random bytes (Uint8Array)
 *   env.pictures       decode(bytes) -> {width, height, data: RGBA}, encode(image, quality) -> bytes
 *   env.memo           (tests only) a Map that remembers what a picture worked out to
 *   caller             {uid, reviewer}: who is signed in. Never taken from the request.
 *
 * handle(env, caller, request) answers {ok: true, ...} or {ok: false, code, words}.
 * The same file runs in node (require) and in a browser page (window.CWCore).
 */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make()
  else root.CWCore = make()
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict'

  // ───────────────────────── THE CAPS (the one place) ─────────────────────────
  const SECOND = 1000, MINUTE = 60 * SECOND, HOUR = 60 * MINUTE, DAY = 24 * HOUR
  const CAPS = {
    // a person, a day
    calls: 600, artworks: 20, copies: 200, opens: 60, joins: 120, reports: 20,
    pictures: 300,              // asks for pictures (one big one, or up to smallPerAsk small ones, is one ask)
    reads: 1000,                // asks that only read records: me, artworks, cards, mine (job 309: no phone reads the
                                // database itself any more). NOT part of the 600 calls: a phone at a table looks often
    shortWrong: 10,             // short table codes typed wrong; then typing is closed for that person until tomorrow
    decodes: 50,                // pictures the server decodes for one person (job 309, ruling 3): the dear step. What an
                                // honest artist needs: the day's 20 new artworks, twice (a retry, a near copy sent to
                                // review), plus ten. Counted even when the answer is no; a file its header refuses
                                // (not a JPEG, too big, the wrong size) is never decoded and never counted
    // a thing
    cardsPerArtwork: 100, tableCards: 9, showcaseCards: 9, liveTables: 4, wrongCodes: 5, smallPerAsk: 20,
    listPage: 20,               // records in one page of "mine" (20, like artworks and cards: it sets the dearest read ask)
    reviewPage: 20,             // open reports in one page of the reviewer's list (job 309, ruling 5)
    pictureWidth: 750, pictureHeight: 1050, pictureBytes: 300 * 1024, pictureScans: 20,
    thumbBytes: 12 * 1024,      // a thumbnail is smaller than this
    requestSize: 450 * 1024,    // a whole request, looked at before anything in it is read (the biggest honest one is a picture)
    nearBits: 3,                // this many bits apart or fewer is "the same picture" ...
    drawingBits: 10,            // ... if the drawing on the paper is this close too (64 here = the spec's plain rule)
    bandList: 4000,             // pictures remembered in one band record; the oldest drop off
    // times
    codeLife: 60 * SECOND, tableIdle: 10 * MINUTE,
    keepReceipt: DAY, keepLimits: 3 * DAY, keepSession: 7 * DAY,
    keepLeaveReceipt: 30 * DAY, // the "done" of a leave is kept a month: a leave that turns up late (a phone that was off)
                                // must not close the new account made after it (second eyes, finding 10)
    // A request id says when it was made (job 309, ruling 4): "<the phone's time in ms, base 36>-<8 to 54 random signs>".
    // It is good from idAhead before that time until idLife after it; older, or from further ahead, it is refused
    // before anything is read, so the server needs to have kept nothing to refuse it. A receipt is kept at least
    // until its id can no longer be sent (keepReceipt from the later of now and the id's time), so no request can
    // outlive its receipt and be done twice (second eyes, finding 10, whole).
    idLife: DAY, idAhead: HOUR,
  }
  const DAILY = ['calls', 'artworks', 'copies', 'opens', 'joins', 'reports', 'pictures', 'shortWrong', 'reads', 'decodes']
  // The short table code: 6 signs from these 19 (no vowels, so no words; nothing that looks like another: no 0 O,
  // 1 I L, 2 Z, 5 S, 6 G, 8 B, U V). 19^6 is about 47 million.
  const SHORT_SIGNS = 'CDFHJKMNPRTVWXY3479'
  // These only read: their answer is not kept in a receipt (a picture is far too big for one), and asking
  // again simply reads again (and counts again). No receipt is looked for either.
  const READS = { picture: true, me: true, artworks: true, cards: true, mine: true, reports: true }
  // These are counted only in their own count ("reads"), not in the 600 calls (job 309, ruling 1). The reviewer's
  // list of reports is one of them: a reviewer's reads are counted too (ruling 5).
  const OWN_COUNT = { me: true, artworks: true, cards: true, mine: true, reports: true }

  // ───────────────────────── WHAT A PERSON IS TOLD ─────────────────────────
  const SAY = {
    sign_in: 'Please sign in first.',
    bad_request: 'Something went wrong. Please try again.',
    try_again: 'That did not work. Please try again.',
    cap: 'That is all for today. Come back tomorrow.',
    not_offered: 'Sorry, this app is not for you yet.',
    no_profile: 'Pick a name first.',
    already_joined: 'You already have a name here.',
    paused: 'Your account is paused.',
    leaving: 'Your old account is still being cleared. Try again in a minute.',
    name_length: 'A name needs 3 to 20 letters.',
    name_letters: 'Use letters, numbers, spaces, _ and - in a name.',
    name_taken: 'Someone has that name. Try another one.',
    title_length: 'A title needs 1 to 40 letters.',
    title_letters: 'That title has a sign we can not use.',
    medium_bad: 'Please say what it is made with in simple words.',
    words_email: 'That looks like an email. Please leave it out.',
    words_phone: 'That looks like a phone number. Please leave it out.',
    words_web: 'That looks like a web address. Please leave it out.',
    words_blocked: 'Please pick other words.',
    picture_bad: 'We can not read that picture. Try saving it again.',
    picture_big: 'That picture is too big.',
    picture_size: 'That picture is the wrong size for a card.',
    same_picture: 'This picture is already a card.',
    near_picture: 'This looks very much like a picture that is already a card. You can ask us to look at it.',
    in_review: 'We have your picture. Someone will look at it.',
    not_artist: 'Only the artist can make more of this card.',
    sealed: 'The artist promised to make no more of these.',
    full: 'There are 100 of these now. That is the most there can be.',
    art_removed: 'This card was taken down.',
    not_yours: 'You do not have that card.',
    too_many_cards: 'You can pick up to 9 cards.',
    too_many_tables: 'You are at too many tables. Leave one first.',
    own_code: 'That is your own code. Let the other person scan it.',
    code_bad: 'That code does not work. Ask for a new one.',
    code_used: 'That code was already used. Ask for a new one.',
    code_old: 'That code is too old. Ask for a new one.',
    cannot_trade: 'You two can not trade.',
    table_closed: 'This table is closed.',
    table_changed: 'The table changed. Look again.',
    other_table: 'That card is on another table of yours.',
    table_empty: 'Put a card on the table first.',
    cards_left: 'Some cards are not there any more. Look again.',
    report_what: 'You can report a card you have, or one on your table.',
    report_why: 'Please pick a reason from the list.',
    report_long: 'Please use fewer words.',
    report_own: 'You can not report your own card.',
    report_in: 'Thank you. Your report is in.',
    report_already: 'You already reported this card. Thank you. It is in.',
    not_met: 'You can only block someone you met here.',
    not_reviewer: 'Only a reviewer can do that.',
    not_there: 'There is nobody here with that name tag.',
    typing_closed: 'Too many wrong codes today. Scan the code picture instead.',
    left: 'Your account here is closed.',
    still_leaving: 'Still closing your account. Please wait a moment.',
    name_cleared: 'That name is gone from every place it showed.',
    still_clearing: 'Not done yet. Please ask again.',
    no_report: 'There is no report of that card.',
    not_taken_down: 'Take the card down first.',
    name_not_cleared: 'Clear the name first.',
    report_closed: 'Done. It is off the list.',
    request_id: 'This app needs an update. Please reload it.',
    request_old: 'That was asked more than a day ago, so it was not done now. Please look again.',
    request_clock: 'The clock on this device looks wrong. Please check its date and time.',
  }
  const LEFT_ARTIST = 'an artist who left'
  const LEFT_PERSON = 'someone who left'
  const REMOVED_TITLE = 'Removed card'
  const REMOVED_NAME = 'a removed name'

  // A day's count used up: the code is always "cap" (the app decides by it), "about" says which count, and the
  // words say what is over, so a person does not think the whole app is closed (job 309).
  const CAP_SAY = {
    decodes: 'That is all the new pictures we can look at today. Come back tomorrow.',
    reads: 'You have looked through a lot of cards today. Come back tomorrow.',
    reports: 'That is all the reports you can send today. You can send more tomorrow.',
  }
  // A refusal. Thrown: nothing the operation wrote is kept. Returned by c.soft(): its writes ARE kept.
  function Refusal (code, more) { this.code = code; this.more = more || {} }
  function refuse (code, more) { throw new Refusal(code, more) }
  function no (code, more) {
    const words = (code === 'cap' && more && CAP_SAY[more.about]) || SAY[code] || SAY.try_again
    return Object.assign({ ok: false, code: code, words: words }, more)
  }

  // ───────────────────────── THE WORD RULES (the one place) ─────────────────────────
  // The list is kept in ROT13 so that this file shows nobody the words.
  function rot (s) { return s.replace(/[a-z]/g, function (ch) { return String.fromCharCode((ch.charCodeAt(0) - 84) % 26 + 97) }) }
  const BLOCKED_INSIDE = rot('shpx avttre avttn snttbg ovgpu nffubyr juber cbea uvgyre qvpxurnq oybjwbo unaqwbo qvyqb ohyyfuvg jrgonpx xvyylbhefrys').split(' ')
  const BLOCKED_WHOLE = rot('phag phagf fyhg fyhgf fuvg fuvggl cravf intvan encr encvfg anmv anmvf xxx kkk urvy xvxr xvxrf fcvp fcvpf puvax puvaxf tbbx tbbxf genaal cnxv ergneq ergneqf ergneqrq frk frkl phz wvmm snt sntf xlf').split(' ')
  const RESERVED = ['admin', 'administrator', 'moderator', 'mod', 'staff', 'support', 'official', 'reviewer', 'system',
    'sky wolf', 'sky wolf studio', 'skywolf', 'skywolfstudio', 'lucid winds', 'lucidwinds', 'card workshop', 'cardworkshop',
    'removed', 'removed card', 'deleted', 'unknown', 'nobody', 'artist', 'an artist', LEFT_ARTIST, LEFT_PERSON, REMOVED_NAME]

  const STAFF_WORDS = ['admin', 'administrator', 'staff', 'team', 'official', 'moderator', 'mod', 'mods', 'support', 'helper', 'help desk', 'helpdesk', 'reviewer', 'sky wolf', 'lucid winds', 'card workshop']
  const STUDIO = ['skywolf', 'lucidwinds', 'cardworkshop']
  // Letters from other alphabets that look like Latin ones, and the "small capitals": folded to the Latin letter
  // before the word check, so "fuсk" with a Cyrillic "с" is the word it looks like (second eyes, finding 7).
  const LOOKS = {
    a: 'аαᴀа', b: 'вʙβ', c: 'сϲᴄ', d: 'ԁᴅ', e: 'еεᴇ', f: 'ꜰ', g: 'ɢ', h: 'һнʜη', i: 'іιɪӏ', j: 'јᴊ', k: 'кκᴋ', l: 'ʟ',
    m: 'мᴍ', n: 'пɴ', o: 'оοᴏσ', p: 'рρᴘ', q: 'ԛ', r: 'гʀ', s: 'ѕꜱ', t: 'тτᴛ', u: 'υᴜ', v: 'ѵνᴠ', w: 'ԝᴡω', x: 'хχ', y: 'уʏγ', z: 'ᴢ',
  }
  const FOLD = {}
  Object.keys(LOOKS).forEach(function (latin) { Array.from(LOOKS[latin]).forEach(function (ch) { FOLD[ch] = latin }) })
  function foldLooks (s) { return Array.from(s).map(function (ch) { return FOLD[ch] || ch }).join('') }
  function plainLetters (s) { return s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase() }

  function checkWords (text) {
    const t = foldLooks(plainLetters(text))
    if (/@/.test(t) || /(^|[^a-z])at[^a-z].*[^a-z]dot([^a-z]|$)/.test(t) || /(gmail|hotmail|yahoo|outlook|icloud|protonmail)/.test(t)) refuse('words_email')
    if ((t.match(/\p{Nd}/gu) || []).length >= 7) refuse('words_phone')
    if (/https?|www/.test(t) || /[a-z0-9]\.[a-z]{2,}/.test(t) || /(^|[^a-z])dot[ _-]*(com|net|org|io|gg|co|uk)([^a-z]|$)/.test(t)) refuse('words_web')
    const leet = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '!': 'i', $: 's' }
    const folded = t.replace(/[0134578!$]/g, function (ch) { return leet[ch] })
    // "f u c k" counts as one word
    const joined = folded.replace(/(^|[^a-z])((?:[a-z][^a-z]+){2,}[a-z])(?![a-z])/g, function (m, a, b) { return a + b.replace(/[^a-z]/g, '') })
    ;[t, folded, joined].forEach(function (form) {
      form.split(/[^a-z]+/).forEach(function (word) {
        if (BLOCKED_WHOLE.indexOf(word) >= 0) refuse('words_blocked')
        BLOCKED_INSIDE.forEach(function (bad) { if (word.indexOf(bad) >= 0) refuse('words_blocked') })
      })
    })
    // and with every gap taken out ("fu ck you", "kill your self"): only the long words, which do not hide in others
    const squashed = folded.replace(/[^a-z]+/g, '')
    BLOCKED_INSIDE.forEach(function (bad) { if (squashed.indexOf(bad) >= 0) refuse('words_blocked') })
  }
  function tidy (v) { return v.normalize('NFC').trim().replace(/ +/g, ' ') }

  function checkName (v) {
    if (typeof v !== 'string' || v.length > 200) refuse('name_length')
    const name = tidy(v)
    checkWords(name)                                         // first, so an email is called an email
    const n = Array.from(name).length
    if (n < 3 || n > 20) refuse('name_length')
    // plain Latin letters and the accented ones (U+00C0 to U+024F), digits, gaps: no "small capitals" or other
    // letters that only look Latin (second eyes, finding 7)
    if (!/^[A-Za-z0-9 _\-\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u024F]+$/.test(name) || !/\p{L}/u.test(name)) refuse('name_letters')
    // what makes two names "the same": big and small letters, accents, and which kind of gap
    const key = plainLetters(name).replace(/[ _-]+/g, ' ').trim()
    if (!key) refuse('name_letters')
    if (RESERVED.indexOf(key) >= 0) refuse('name_taken')
    // a name that sounds like the studio or its helpers ("Sky Wolf Team", "Admin Help")
    const squashed = key.replace(/ /g, '')
    if (STAFF_WORDS.some(function (w) { return (' ' + key + ' ').indexOf(' ' + w + ' ') >= 0 }) || STUDIO.some(function (w) { return squashed.indexOf(w) >= 0 })) refuse('words_blocked')
    return { name: name, key: key }
  }
  function checkTitle (v) {
    if (typeof v !== 'string' || v.length > 400) refuse('title_length')
    const title = tidy(v)
    const n = Array.from(title).length
    if (n < 1 || n > 40) refuse('title_length')
    checkWords(title)
    if (!/^[\p{L}\p{M}\p{Nd} _\-'’"!?,.&():;#+*=]+$/u.test(title) || !/[\p{L}\p{Nd}]/u.test(title)) refuse('title_letters')
    return title
  }
  function checkMedium (v) {
    if (v === undefined || v === null || v === '') return ''
    try { return checkTitle(v) } catch (e) {
      if (e instanceof Refusal && !/^words_/.test(e.code)) refuse('medium_bad')
      throw e
    }
  }

  // ───────────────────────── SMALL TOOLS ─────────────────────────
  const K = (function () {                                   // the SHA-256 constants, worked out rather than typed
    const k = [], prime = function (n) { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true }
    for (let n = 2; k.length < 64; n++) if (prime(n)) { const r = Math.cbrt(n); k.push(((r - Math.floor(r)) * 4294967296) | 0) }
    return new Int32Array(k)
  })()
  function sha256 (bytes) {
    const h = new Int32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19])
    const len = bytes.length, total = ((len + 9 + 63) >> 6) << 6
    const tail = new Uint8Array(total - (len & ~63))
    tail.set(bytes.subarray(len & ~63)); tail[len & 63] = 0x80
    const bits = len * 8
    new DataView(tail.buffer).setUint32(tail.length - 4, bits >>> 0)
    new DataView(tail.buffer).setUint32(tail.length - 8, Math.floor(bits / 4294967296))
    const w = new Int32Array(64)
    for (let at = 0; at < total; at += 64) {
      const from = at < (len & ~63) ? bytes : tail, o = at < (len & ~63) ? at : at - (len & ~63)
      for (let i = 0; i < 16; i++) w[i] = (from[o + i * 4] << 24) | (from[o + i * 4 + 1] << 16) | (from[o + i * 4 + 2] << 8) | from[o + i * 4 + 3]
      for (let i = 16; i < 64; i++) {
        const x = w[i - 15], y = w[i - 2]
        w[i] = (w[i - 16] + w[i - 7] + (((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3)) +
          (((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10))) | 0
      }
      let a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], j = h[7]
      for (let i = 0; i < 64; i++) {
        const t1 = (j + (((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0
        const t2 = ((((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))) + ((a & b) ^ (a & c) ^ (b & c))) | 0
        j = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0
      }
      h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += j
    }
    return Array.from(h).map(function (v) { return (v >>> 0).toString(16).padStart(8, '0') }).join('')
  }
  // UTF-8 bytes, the same in every place this file runs (a lone half of a pair becomes U+FFFD, never an error)
  function utf8 (s) {
    const out = new Uint8Array(s.length * 3)
    let o = 0
    for (const ch of s) {
      let c = ch.codePointAt(0)
      if (c >= 0xd800 && c <= 0xdfff) c = 0xfffd
      if (c < 0x80) out[o++] = c
      else if (c < 0x800) { out[o++] = 0xc0 | c >> 6; out[o++] = 0x80 | (c & 63) } else if (c < 0x10000) { out[o++] = 0xe0 | c >> 12; out[o++] = 0x80 | (c >> 6 & 63); out[o++] = 0x80 | (c & 63) } else { out[o++] = 0xf0 | c >> 18; out[o++] = 0x80 | (c >> 12 & 63); out[o++] = 0x80 | (c >> 6 & 63); out[o++] = 0x80 | (c & 63) }
    }
    return out.subarray(0, o)
  }
  // The request written the same way whatever order its fields came in, for the fingerprint kept in its receipt.
  function stable (v) {
    if (v === null || typeof v !== 'object') return v === undefined ? 'null' : JSON.stringify(v)
    if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']'
    return '{' + Object.keys(v).sort().filter(function (k) { return v[k] !== undefined }).map(function (k) { return JSON.stringify(k) + ':' + stable(v[k]) }).join(',') + '}'
  }
  // Is this request bigger than "most" letters, or deeper than a request can be? Walks it without copying
  // anything, and stops as soon as it knows (second eyes, finding 12: never read a huge body into memory again).
  function tooBig (req, most) {
    let size = 0
    const todo = [[req, 0]]
    while (todo.length) {
      const next = todo.pop(), v = next[0]
      if (next[1] > 8) return true
      if (typeof v === 'string') size += v.length
      else if (Array.isArray(v)) {
        size += v.length + 2
        if (size > most) return true
        for (let i = 0; i < v.length; i++) todo.push([v[i], next[1] + 1])
      } else if (v && typeof v === 'object') {
        size += 2
        for (const k in v) {
          if (!Object.prototype.hasOwnProperty.call(v, k)) continue
          size += k.length + 1
          if (size > most) return true
          todo.push([v[k], next[1] + 1])
        }
      } else size += 8
      if (size > most) return true
    }
    return false
  }
  function hex (bytes) { let s = ''; for (let i = 0; i < bytes.length; i++) s += bytes[i].toString(16).padStart(2, '0'); return s }
  function textBytes (s) { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b }
  function sameText (a, b) {                                 // takes the same time wherever they differ
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false
    let diff = 0
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
    return diff === 0
  }
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
  function toBase64 (b) {
    let s = ''
    for (let i = 0; i < b.length; i += 3) {
      const v = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0)
      s += B64[v >> 18] + B64[(v >> 12) & 63] + (i + 1 < b.length ? B64[(v >> 6) & 63] : '=') + (i + 2 < b.length ? B64[v & 63] : '=')
    }
    return s
  }
  function fromBase64 (s) {                                  // null when it is not base64
    if (!s.length || s.length % 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(s)) return null
    const pad = s.endsWith('==') ? 2 : s.endsWith('=') ? 1 : 0
    const out = new Uint8Array(s.length / 4 * 3 - pad), map = new Uint8Array(128)
    for (let i = 0; i < 64; i++) map[B64.charCodeAt(i)] = i
    for (let i = 0, o = 0; i < s.length; i += 4) {
      const v = (map[s.charCodeAt(i)] << 18) | (map[s.charCodeAt(i + 1)] << 12) | (map[s.charCodeAt(i + 2)] << 6) | map[s.charCodeAt(i + 3)]
      if (o < out.length) out[o++] = v >> 16
      if (o < out.length) out[o++] = (v >> 8) & 255
      if (o < out.length) out[o++] = v & 255
    }
    return out
  }
  const isId = function (v) { return typeof v === 'string' && /^[0-9a-f]{32}$/.test(v) }
  const isRequestId = function (v) { return typeof v === 'string' && /^[0-9a-z]{8,9}-[A-Za-z0-9-]{8,54}$/.test(v) }
  const bornOf = function (requestId) { return parseInt(requestId.slice(0, requestId.indexOf('-')), 36) }
  const isCardId = function (v) { return typeof v === 'string' && /^[0-9a-f]{32}-([1-9][0-9]?|100)$/.test(v) }
  const cardIdOf = function (artId, number) { return artId + '-' + number }   // so a number can not be given twice
  const isRev = function (v) { return Number.isSafeInteger(v) && v > 0 }
  const dayOf = function (now) { return new Date(now).toISOString().slice(0, 10).replace(/-/g, '') }
  function idList (v, most, ok) {                            // 1 to "most" ids, each good, none twice
    if (!Array.isArray(v) || !v.length || v.length > most || !v.every(ok) || new Set(v).size !== v.length) refuse('bad_request')
    return v.slice()
  }
  function cardList (v, most) {                              // a list of card ids, none twice (its length first)
    if (!Array.isArray(v)) refuse('bad_request')
    if (v.length > most) refuse('too_many_cards')
    if (!v.every(isCardId)) refuse('bad_request')
    if (new Set(v).size !== v.length) refuse('bad_request')
    return v.slice()
  }

  // ───────────────────────── THE PICTURE ─────────────────────────
  // Walks the file piece by piece and keeps only what draws the picture. Notes a camera hides in a file
  // (where it was taken, when, by which phone), comments, and anything after the end are left out.
  // One width, one height, 8 bits, grey or colour, and not so many passes that reading it takes for ever.
  const JFIF = [0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]
  // Tables (how the picture is coded) are kept one by one, and ONLY those a scan really uses: a note hidden in a
  // table no scan uses is dropped (second eyes, finding 13). A quantization table defined twice is refused.
  function cleanJpeg (b) {
    if (b.length < 100 || b[0] !== 0xff || b[1] !== 0xd8) refuse('picture_bad')
    const keep = [], current = {}, quantOf = {}
    let at = 2, frames = 0, scans = 0
    const table = function (marker, key, from, to) { const unit = { marker: marker, bytes: b.subarray(from, to), used: false }; current[key] = unit; keep.push(unit) }
    const use = function (key) { if (!current[key]) refuse('picture_bad'); current[key].used = true }
    for (;;) {
      if (at + 2 > b.length || b[at] !== 0xff) refuse('picture_bad')
      while (b[at + 1] === 0xff) at++                        // padding
      const m = b[at + 1]
      if (m === 0xd9) break
      const len = at + 4 <= b.length ? (b[at + 2] << 8) | b[at + 3] : 0
      let end = at + 2 + len
      if (len < 2 || end > b.length) refuse('picture_bad')
      if (m === 0xc0 || m === 0xc1 || m === 0xc2) {
        if (frames++ || scans || len < 8) refuse('picture_bad')
        const parts = b[at + 9]
        if (b[at + 4] !== 8 || (parts !== 1 && parts !== 3) || len !== 8 + parts * 3) refuse('picture_bad')
        if (((b[at + 5] << 8) | b[at + 6]) !== CAPS.pictureHeight || ((b[at + 7] << 8) | b[at + 8]) !== CAPS.pictureWidth) refuse('picture_size')
        for (let i = 0; i < parts; i++) {
          const hv = b[at + 11 + i * 3], h = hv >> 4, v = hv & 15
          if (h < 1 || h > 4 || v < 1 || v > 4 || b[at + 12 + i * 3] > 3) refuse('picture_bad')
          quantOf[b[at + 10 + i * 3]] = b[at + 12 + i * 3]
        }
        keep.push({ bytes: b.subarray(at, end), used: true })
      } else if (m === 0xda) {
        if (!frames || ++scans > CAPS.pictureScans) refuse('picture_bad')
        const ns = b[at + 4]
        if (ns < 1 || ns > 4 || len !== 6 + ns * 2) refuse('picture_bad')
        const ss = b[at + 5 + ns * 2], se = b[at + 6 + ns * 2], ah = b[at + 7 + ns * 2] >> 4
        for (let i = 0; i < ns; i++) {
          const id = b[at + 5 + i * 2], t = b[at + 6 + i * 2]
          if (!(id in quantOf)) refuse('picture_bad')
          use('q' + quantOf[id])
          if (ss === 0 && ah === 0) use('h0' + (t >> 4))      // the first pass over the plain colour of each block
          if (se > 0) use('h1' + (t & 15))                     // the detail
        }
        while (end < b.length && !(b[end] === 0xff && b[end + 1] !== 0 && !(b[end + 1] >= 0xd0 && b[end + 1] <= 0xd7))) end++
        keep.push({ bytes: b.subarray(at, end), used: true })
      } else if (m === 0xc4) {                                 // Huffman tables, one or more
        for (let p = at + 4; p < end;) {
          const tc = b[p] >> 4, th = b[p] & 15
          let n = 0
          if (tc > 1 || th > 3 || p + 17 > end) refuse('picture_bad')
          for (let i = 1; i <= 16; i++) n += b[p + i]
          if (p + 17 + n > end) refuse('picture_bad')
          table(0xc4, 'h' + tc + th, p, p + 17 + n); p += 17 + n
        }
      } else if (m === 0xdb) {                                 // quantization tables, one or more
        for (let p = at + 4; p < end;) {
          const size = b[p] >> 4 ? 128 : 64, tq = b[p] & 15
          if (b[p] >> 4 > 1 || tq > 3 || p + 1 + size > end || current['q' + tq]) refuse('picture_bad')
          table(0xdb, 'q' + tq, p, p + 1 + size); p += 1 + size
        }
      } else if (m === 0xdd) {
        keep.push({ bytes: b.subarray(at, end), used: true })
      } else if (m === 0xee && len >= 14 && b[at + 4] === 0x41 && b[at + 5] === 0x64 && b[at + 15] !== 1) {
        refuse('picture_bad')                                // an Adobe file in another kind of colour
      } else if (!((m >= 0xe0 && m <= 0xef) || m === 0xfe)) {
        refuse('picture_bad')
      }
      at = end
    }
    if (!frames || !scans) refuse('picture_bad')
    const pieces = keep.filter(function (k) { return k.used }).map(function (k) {
      if (!k.marker) return k.bytes
      const n = k.bytes.length + 2, out = new Uint8Array(n + 2)
      out.set([0xff, k.marker, n >> 8, n & 255]); out.set(k.bytes, 4)
      return out
    })
    let size = 2 + JFIF.length + 2
    pieces.forEach(function (k) { size += k.length })
    const out = new Uint8Array(size)
    out.set([0xff, 0xd8].concat(JFIF))
    let o = 2 + JFIF.length
    pieces.forEach(function (k) { out.set(k, o); o += k.length })
    out.set([0xff, 0xd9], o)
    return out
  }
  // The picture (or the part of it in "part") shrunk to cols x rows, averaged, as R G B.
  function boxes (img, cols, rows, part) {
    const out = new Float64Array(cols * rows * 3), W = img.width, d = img.data
    const p = part || { x: 0, y: 0, w: W, h: img.height }
    for (let r = 0; r < rows; r++) {
      const y0 = p.y + Math.floor(r * p.h / rows), y1 = p.y + Math.floor((r + 1) * p.h / rows)
      for (let c = 0; c < cols; c++) {
        const x0 = p.x + Math.floor(c * p.w / cols), x1 = p.x + Math.floor((c + 1) * p.w / cols)
        let R = 0, G = 0, B = 0
        for (let y = y0; y < y1; y++) for (let p = (y * W + x0) * 4, e = (y * W + x1) * 4; p < e; p += 4) { R += d[p]; G += d[p + 1]; B += d[p + 2] }
        const n = (y1 - y0) * (x1 - x0), o = (r * cols + c) * 3
        out[o] = R / n; out[o + 1] = G / n; out[o + 2] = B / n
      }
    }
    return out
  }
  // 64 bits: in 9 x 8 greys, is each grey lighter than the one to its right? "Lighter" means by 2 steps in
  // 255 or more, or the bits of plain white paper would be noise and a saved-again copy would look new.
  const greyAt = function (p, i) { return p[i * 3] * 0.299 + p[i * 3 + 1] * 0.587 + p[i * 3 + 2] * 0.114 }
  function fingerprint (img, part) {
    const p = boxes(img, 9, 8, part)
    const grey = function (r, c) { return greyAt(p, r * 9 + c) }
    let out = ''
    for (let r = 0; r < 8; r++) {
      let byte = 0
      for (let c = 0; c < 8; c++) byte = (byte << 1) | (grey(r, c) - grey(r, c + 1) >= 2 ? 1 : 0)
      out += byte.toString(16).padStart(2, '0')
    }
    return out
  }
  // Where the drawing is on the paper. In a small drawing on white paper nearly every bit above is just
  // "paper", so any two of them look the same; the second fingerprint is of the drawing alone.
  function drawingPart (img) {
    const cols = img.width / 10, rows = img.height / 10, p = boxes(img, cols, rows), bins = new Array(33).fill(0)
    for (let i = 0; i < cols * rows; i++) bins[Math.floor(greyAt(p, i) / 8)]++
    const paper = bins.indexOf(Math.max.apply(null, bins)) * 8 + 4
    let x0 = cols, x1 = -1, y0 = rows, y1 = -1
    for (let i = 0; i < cols * rows; i++) {
      if (Math.abs(greyAt(p, i) - paper) < 16) continue
      const x = i % cols, y = (i - x) / cols
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
    }
    if (x1 - x0 < 8 || y1 - y0 < 8) return null                // nothing to speak of: the whole picture counts
    return { x: x0 * 10, y: y0 * 10, w: (x1 - x0 + 1) * 10, h: (y1 - y0 + 1) * 10 }
  }
  function bitsApart (a, b) {
    let n = 0
    for (let i = 0; i < 16; i++) for (let v = parseInt(a[i], 16) ^ parseInt(b[i], 16); v; v >>= 1) n += v & 1
    return n
  }
  async function thumbOf (img, pictures) {
    const w = CAPS.pictureWidth / 5, h = CAPS.pictureHeight / 5, p = boxes(img, w, h)
    const data = new Uint8ClampedArray(w * h * 4)
    for (let i = 0; i < w * h; i++) { data[i * 4] = p[i * 3]; data[i * 4 + 1] = p[i * 3 + 1]; data[i * 4 + 2] = p[i * 3 + 2]; data[i * 4 + 3] = 255 }
    for (const q of [80, 70, 60, 50, 40, 30, 20, 10, 5, 1]) {
      const b = await pictures.encode({ width: w, height: h, data: data }, q)
      if (b.length < CAPS.thumbBytes) return b
    }
    return refuse('picture_bad')
  }
  // Everything the server says about a picture, worked out by the server from the bytes themselves.
  // Everything the file's header can tell is checked first (its size on disk, that it is a JPEG, its width and
  // height: cleanJpeg reads the markers only); "decoding()" is called just before the dear step, to count it.
  async function readPicture (env, text, decoding) {
    if (typeof text !== 'string') refuse('picture_bad')
    if (text.length > Math.ceil(CAPS.pictureBytes / 3) * 4) refuse('picture_big')
    const raw = fromBase64(text)
    if (!raw) refuse('picture_bad')
    if (raw.length > CAPS.pictureBytes) refuse('picture_big')
    const bytes = cleanJpeg(raw)
    if (bytes.length > CAPS.pictureBytes) refuse('picture_big')
    if (decoding) decoding()
    if (env.memo && env.memo.has(text)) return env.memo.get(text)   // (tests only: the same picture worked out once)
    let img
    try { img = await env.pictures.decode(bytes) } catch (e) { refuse('picture_bad') }
    if (!img || img.width !== CAPS.pictureWidth || img.height !== CAPS.pictureHeight || img.data.length !== img.width * img.height * 4) refuse('picture_size')
    const facts = { bytes: bytes, sha: sha256(bytes), fp: fingerprint(img), fp2: fingerprint(img, drawingPart(img)), small: await thumbOf(img, env.pictures) }
    if (env.memo) env.memo.set(text, facts)
    return facts
  }

  // ───────────────────────── WHERE A PICTURE IS KEPT (the one small module) ─────────────────────────
  // In the database for now: the big picture and the small one, a record each. No phone reads them from
  // the database (the rules refuse it): they go out only through the "picture" operation, counted.
  // To move them, change these.
  const KEEP = {
    path: function (artId, size) { return 'cwArtworks/' + artId + '/pic/' + (size || 'full') },
    put: function (d, artId, facts) {
      d.create(KEEP.path(artId, 'full'), { jpeg: facts.bytes, size: facts.bytes.length, hidden: false })
      d.create(KEEP.path(artId, 'small'), { jpeg: facts.small, size: facts.small.length, hidden: false })
    },
    // Taken down: the picture operation gives it to nobody any more. The bytes and the old title stay for the owner.
    hide: async function (d, artId, title) {
      const small = await d.get(KEEP.path(artId, 'small'))
      d.update(KEEP.path(artId, 'full'), { hidden: true, title: title })
      if (small) d.update(KEEP.path(artId, 'small'), { hidden: true })
    },
    // What may go out: the bytes, or null when there is none or it was taken down.
    out: function (rec) { return rec && rec.hidden === false && rec.jpeg ? rec.jpeg : null },
  }

  // ───────────────────────── THE DESK ─────────────────────────
  // An operation reads and writes here; the real transaction gets the writes in one go at the end, so a
  // refusal leaves nothing behind and every read comes before every write (the real database insists).
  // A table's "ver" goes up by one with every change to it (a card, a yes, a name, its end), so a phone that
  // follows it can be told "unchanged" (rev moves only when the cards move). Done here, once, for every change.
  const isTablePath = function (path) { return /^cwSessions\/[^/]+$/.test(path) }
  function Desk (tx) {
    const seen = new Map(), writes = new Map(), first = new Map()
    this.get = async function (path) {
      if (!seen.has(path)) { const v = await tx.get(path); if (!seen.has(path)) { seen.set(path, v); first.set(path, v) } }
      return seen.get(path)
    }
    this.all = function (paths) { return Promise.all(paths.map(this.get)) }
    this.list = async function (coll, field, value, limit, how) {
      const rows = await tx.list(coll, field, value, limit, how)
      rows.forEach(function (r) { if (!seen.has(coll + '/' + r.id)) { seen.set(coll + '/' + r.id, r.data); first.set(coll + '/' + r.id, r.data) } })
      return rows
    }
    this.create = function (path, data) { seen.set(path, data); writes.set(path, { how: 'create', data: data }) }
    this.set = function (path, data) { seen.set(path, data); writes.set(path, { how: 'set', data: data }) }
    this.update = function (path, fields) {
      const was = writes.get(path)
      seen.set(path, Object.assign({}, seen.get(path), fields))
      writes.set(path, { how: was ? was.how : 'update', data: Object.assign({}, was && was.data, fields) })
    }
    this.delete = function (path) { seen.set(path, null); writes.set(path, { how: 'delete' }) }
    this.clear = function () { writes.clear() }
    this.flush = function () {
      writes.forEach(function (w, path) {
        if (w.how === 'update' && isTablePath(path)) w.data = Object.assign({}, w.data, { ver: ((first.get(path) || {}).ver || 1) + 1 })
        if (w.how === 'delete') tx.delete(path); else tx[w.how](path, w.data)
      })
    }
  }

  // ───────────────────────── PEOPLE ─────────────────────────
  // Other people never see a uid: with one, anyone signed in could write into that person's plant game
  // (friend requests, gifts with words in them). They see a "pid", a random name tag that opens nothing.
  const userPath = function (uid) { return 'cwUsers/' + uid }
  const sessionPath = function (sid) { return 'cwSessions/' + sid }
  const cardPath = function (id) { return 'cwCards/' + id }
  const artPath = function (id) { return 'cwArtworks/' + id }

  async function myself (c) {
    const me = await c.d.get(userPath(c.uid))
    if (!me) refuse('no_profile')
    if (me.status === 'deleted') refuse('leaving')
    if (me.status !== 'active') refuse('paused')
    return me
  }
  async function personByPid (c, pid) {                      // {uid, user} or null when they are gone or paused
    const tag = pid ? await c.d.get('cwPeople/' + pid) : null
    const user = tag ? await c.d.get(userPath(tag.uid)) : null
    return user && user.status === 'active' && user.pid === pid ? { uid: tag.uid, user: user } : null
  }
  // A block is kept twice: in the blocker's own list, by the other's name tag (what the blocker sees), and in
  // cwBlocks by the two sign-ins (read by nobody, never shown), so leaving and joining again with the same
  // account does not shed it. A new account does: it is another sign-in.
  const accountBlockPath = function (byUid, ofUid) { return 'cwBlocks/' + sha256(utf8(byUid + '/' + ofUid)) }
  async function blocked (c, a, b) {                         // a and b are {uid, user}
    const found = await c.d.all([userPath(a.uid) + '/blocks/' + b.user.pid, userPath(b.uid) + '/blocks/' + a.user.pid,
      accountBlockPath(a.uid, b.uid), accountBlockPath(b.uid, a.uid)])
    return found.some(Boolean)
  }
  const isLive = function (s, now) {
    return !!s && ((s.state === 'open' && now <= s.joinBy) || (s.state === 'joined' && now <= s.idleBy))
  }
  async function liveTables (c, me) {                        // the live tables I am at: [{sid, s}]
    const found = await c.d.all(me.tables.map(sessionPath))
    return me.tables.map(function (sid, i) { return { sid: sid, s: found[i] } }).filter(function (t) { return isLive(t.s, c.now) })
  }
  // What both people at a table may see of a card: which card, which artwork, which number. Nothing more:
  // no picture, no title, no artist's name. The phone reads those from the artwork itself (and its picture
  // through "picture"), so a take-down or a cleared name reaches every table at its next read (second eyes 5, 6).
  const face = function (id, card) {
    return { cardId: id, artId: card.artId, number: card.number }
  }
  const holds = function (card, uid) { return !!card && card.holderUid === uid && card.status === 'held' }
  async function showcaseFaces (c, uid, me) {
    const cards = await c.d.all(me.showcase.map(cardPath))
    return me.showcase.map(function (id, i) { return holds(cards[i], uid) ? face(id, cards[i]) : null }).filter(Boolean)
  }
  // Before I sit down at a new table: my older open code stops working, and I may not be at too many.
  async function roomForATable (c, me) {
    const live = await liveTables(c, me), stay = []
    live.forEach(function (t) {
      if (t.s.state === 'open') c.d.update(sessionPath(t.sid), { state: 'cancelled', codeHash: null })
      else stay.push(t.sid)
    })
    if (stay.length >= CAPS.liveTables) refuse('too_many_tables')
    return stay
  }

  function newCard (c, artId, art, number) {
    const id = cardIdOf(artId, number)
    c.d.create(cardPath(id), {
      artId: artId, number: number, holderUid: c.uid, status: 'held', since: c.now, trades: 0,
      title: art.title, artistName: art.artistName, artistPid: art.artistPid,
    })
    return id
  }
  const countUp = function (counts, name, by) { const n = Object.assign({}, counts); n[name] += by; return n }
  // A short code no live table is using now (it is tried again on the rare clash).
  async function freeShortCode (c) {
    for (let tries = 0; tries < 4; tries++) {
      let code = ''
      while (code.length < 6) {
        const b = c.env.random(12)
        for (let i = 0; i < b.length && code.length < 6; i++) if (b[i] < 247) code += SHORT_SIGNS[b[i] % 19]   // 247 = 13 x 19: no sign more likely than another
      }
      const was = await c.d.get('cwShort/' + code)
      if (!was || c.now > was.until) return code
    }
    return refuse('try_again')
  }

  // ───────────────────────── THE OPERATIONS ─────────────────────────
  const OPS = {
    join: async function (c) {
      if (c.req.ageOk !== true) refuse(c.req.ageOk === false ? 'not_offered' : 'bad_request')
      const name = checkName(c.req.displayName)
      const was = await c.d.get(userPath(c.uid))
      if (was) refuse(was.status === 'active' ? 'already_joined' : was.status === 'deleted' ? 'leaving' : 'paused')
      if (await c.d.get('cwNames/' + name.key)) refuse('name_taken')
      const pid = c.id()
      c.d.create('cwNames/' + name.key, { uid: c.uid })
      c.d.create('cwPeople/' + pid, { uid: c.uid })
      c.d.create(userPath(c.uid), {
        pid: pid, displayName: name.name, nameLower: name.key, ageOk: true, joinedAt: c.now, status: 'active',
        showcase: [], tables: [], counts: { made: 0, traded: 0, artists: 0 },
      })
      return { pid: pid, displayName: name.name }
    },

    issue: async function (c) {
      const r = c.req
      if (['paper', 'studio', 'imported'].indexOf(r.kind) < 0) refuse('bad_request')
      const title = checkTitle(r.title), medium = checkMedium(r.medium)
      const me = await myself(c), asking = r.askReview === true
      if (!asking) c.spend('artworks')                         // (asking for review is counted as a report instead: finding 14)
      // decoded once, though the transaction may run again; counted (job 309, ruling 3) in every run that commits
      if (!c.call.facts) c.call.facts = await readPicture(c.env, r.jpegBase64, function () { c.call.decoded = true; c.tryOne('decodes') })
      else if (c.call.decoded) c.tryOne('decodes')
      const facts = c.call.facts
      const bands = [0, 1, 2, 3].map(function (n) { return 'cwBands/' + n + '_' + facts.fp.slice(n * 4, n * 4 + 4) })
      const askPath = 'cwReports/same-' + facts.sha
      const found = await c.d.all(['cwShas/' + facts.sha, askPath].concat(bands))
      if (found[0]) refuse('same_picture')
      let near = null
      found.slice(2).forEach(function (band) {
        if (band) band.list.split(' ').forEach(function (e) {   // each: fingerprint, the drawing's own, artwork
          if (!near && bitsApart(e.slice(0, 16), facts.fp) <= CAPS.nearBits && bitsApart(e.slice(16, 32), facts.fp2) <= CAPS.drawingBits) near = e.slice(32)
        })
      })
      // A near repeat may be sent to the reviewer. When the reviewer marks that report "kept", the same
      // person's same picture goes through.
      const ask = found[1]
      if (near && !(ask && ask.by === c.uid && ask.state === 'kept')) {
        if (ask) refuse(ask.by === c.uid && ask.state === 'open' ? 'in_review' : 'near_picture')
        if (!asking) refuse('near_picture', { canAsk: true })
        c.spend('reports')
        c.d.create(askPath, { artId: near, cardId: null, sid: null, by: c.uid, reason: 'not_a_copy', words: '', title: title, at: c.now, state: 'open' })
        c.d.set(askPath + '/pic/full', { jpeg: facts.bytes, size: facts.bytes.length })   // set: one left behind must not stop the next (finding 14)
        return c.soft('in_review')
      }
      if (asking) c.spend('artworks')
      const artId = c.id()
      const art = {
        artistPid: me.pid, artistName: me.displayName, title: title, medium: medium, kind: r.kind,
        made: 1, retired: 0, lost: 0, removed: 0, status: 'live', sealed: false, issuedAt: c.now - c.now % DAY, sha: facts.sha, fp: facts.fp,   // the day only: not when the artist is awake (finding 13)
      }
      c.d.create(artPath(artId), art)
      KEEP.put(c.d, artId, facts)
      c.d.create('cwShas/' + facts.sha, { artId: artId })
      bands.forEach(function (path, n) {
        const list = found[2 + n] ? found[2 + n].list.split(' ') : []
        list.push(facts.fp + facts.fp2 + artId)
        c.d.set(path, { list: list.slice(-CAPS.bandList).join(' ') })
      })
      c.d.create(userPath(c.uid) + '/made/' + artId, { title: title, at: c.now })   // how an artist finds it again on a new phone
      c.d.update(userPath(c.uid), { counts: countUp(me.counts, 'made', 1) })
      return { artId: artId, cardId: newCard(c, artId, art, 1), number: 1 }
    },

    addCopy: async function (c) {
      if (!isId(c.req.artId)) refuse('bad_request')
      const me = await myself(c), art = await c.d.get(artPath(c.req.artId))
      if (!art || art.artistPid !== me.pid) refuse('not_artist')
      if (art.status !== 'live') refuse('art_removed')
      if (art.sealed) refuse('sealed')
      if (art.made >= CAPS.cardsPerArtwork) refuse('full')
      c.spend('copies')
      const number = art.made + 1
      c.d.update(artPath(c.req.artId), { made: number })
      c.d.update(userPath(c.uid), { counts: countUp(me.counts, 'made', 1) })
      return { artId: c.req.artId, cardId: newCard(c, c.req.artId, art, number), number: number, made: number }
    },

    retire: async function (c) {
      if (!isCardId(c.req.cardId)) refuse('bad_request')
      const me = await myself(c), card = await c.d.get(cardPath(c.req.cardId))
      if (!holds(card, c.uid)) refuse('not_yours')
      const art = await c.d.get(artPath(card.artId))
      c.d.update(cardPath(c.req.cardId), { status: 'retired', holderUid: null, endedAt: c.now })
      c.d.update(artPath(card.artId), { retired: art.retired + 1 })
      c.d.update(userPath(c.uid), { showcase: me.showcase.filter(function (id) { return id !== c.req.cardId }) })
      return { cardId: c.req.cardId }
    },

    showcase: async function (c) {
      const ids = cardList(c.req.cards, CAPS.showcaseCards)
      await myself(c)
      const cards = await c.d.all(ids.map(cardPath))
      if (!cards.every(function (card) { return holds(card, c.uid) })) refuse('not_yours')
      c.d.update(userPath(c.uid), { showcase: ids })
      return { cards: ids }
    },

    tradeOpen: async function (c) {
      const me = await myself(c)
      c.spend('opens')
      const stay = await roomForATable(c, me), show = await showcaseFaces(c, c.uid, me)
      const sid = c.id(), code = c.id(), short = await freeShortCode(c)
      c.d.create(sessionPath(sid), {
        hostPid: me.pid, guestPid: null, hostName: me.displayName, guestName: null,
        codeHash: sha256(textBytes(sid + '.' + code)), wrong: 0, state: 'open', openedAt: c.now, joinBy: c.now + CAPS.codeLife, idleBy: c.now + CAPS.codeLife,
        rev: 1, ver: 1, sides: { host: [], guest: [] }, show: { host: show, guest: [] }, confirm: { host: null, guest: null }, left: [],
        tradeId: null, ttl: c.now + CAPS.keepSession,
      })
      // the short code: a record named by it (read by nobody), good until the table's 60 seconds are up
      c.d.set('cwShort/' + short, { sid: sid, until: c.now + CAPS.codeLife, ttl: c.now + CAPS.keepReceipt })
      c.d.update(userPath(c.uid), { tables: stay.concat(sid) })
      return { sid: sid, code: code, short: short, joinBy: c.now + CAPS.codeLife, now: c.now }
    },

    // {sid, code} from the code picture, or {short} typed in (6 signs, good for 60 seconds and one joining;
    // ten wrong a day and typing is closed for that person until tomorrow: scanning still works).
    tradeJoin: async function (c) {
      c.tryOne('joins')
      const typed = c.req.short !== undefined
      let sid = c.req.sid, shortPath = null
      if (typed) {
        if (c.used('shortWrong') >= CAPS.shortWrong) refuse('typing_closed')
        const wrong = function (code) { c.tryOne('shortWrong'); return c.soft(code) }
        const text = typeof c.req.short === 'string' && c.req.short.length <= 20 ? c.req.short.toUpperCase().replace(/[\s-]/g, '') : ''
        if (!new RegExp('^[' + SHORT_SIGNS + ']{6}$').test(text)) return wrong('code_bad')
        shortPath = 'cwShort/' + text
        const rec = await c.d.get(shortPath)
        if (!rec || c.now > rec.until) return wrong('code_bad')
        const me0 = await myself(c), s0 = await c.d.get(sessionPath(rec.sid))
        if (s0 && s0.hostPid === me0.pid) refuse('own_code')
        if (!s0 || s0.state !== 'open' || c.now > s0.joinBy) return wrong(s0 && (s0.state === 'joined' || s0.state === 'done') ? 'code_used' : 'code_old')
        sid = rec.sid
      } else if (!isId(sid) || !isId(c.req.code)) refuse('code_bad')
      const me = await myself(c), s = await c.d.get(sessionPath(sid))
      if (!s) refuse('code_bad')
      if (s.hostPid === me.pid) refuse('own_code')
      if (s.guestPid === me.pid && s.state === 'joined' && isLive(s, c.now)) return { sid: sid, side: 'guest', rev: s.rev }   // a camera that scanned twice
      if (s.state === 'joined' || s.state === 'done') refuse('code_used')
      if (s.state !== 'open') refuse('code_old')
      if (c.now > s.joinBy) { c.d.update(sessionPath(sid), { state: 'expired', codeHash: null }); return c.soft('code_old') }
      if (!typed && !sameText(sha256(textBytes(sid + '.' + c.req.code)), s.codeHash)) {
        const over = s.wrong + 1 >= CAPS.wrongCodes
        c.d.update(sessionPath(sid), over ? { wrong: s.wrong + 1, state: 'cancelled', codeHash: null } : { wrong: s.wrong + 1 })
        return c.soft('code_bad')
      }
      const host = await personByPid(c, s.hostPid)
      if (!host || await blocked(c, host, { uid: c.uid, user: me })) refuse('cannot_trade')
      const stay = await roomForATable(c, me), show = await showcaseFaces(c, c.uid, me)
      c.d.update(sessionPath(sid), {
        guestPid: me.pid, guestName: me.displayName, state: 'joined', codeHash: null, idleBy: c.now + CAPS.tableIdle,
        show: { host: s.show.host, guest: show },
      })
      c.d.update(userPath(c.uid), { tables: stay.concat(sid) })
      if (shortPath) c.d.delete(shortPath)                     // a short code works once
      return { sid: sid, side: 'guest', rev: s.rev }
    },

    tradeTable: async function (c) {
      const ids = cardList(c.req.cards, CAPS.tableCards)
      const t = await atTable(c)
      if (t.closed) return t.closed
      const busy = new Set()
      ;(await liveTables(c, t.me)).forEach(function (o) {
        if (o.sid !== c.req.sid && o.s.state === 'joined') o.s.sides[sideOf(o.s, t.me.pid)].forEach(function (e) { busy.add(e.cardId) })
      })
      const cards = await c.d.all(ids.map(cardPath))
      if (!cards.every(function (card) { return holds(card, c.uid) })) refuse('not_yours')
      if (ids.some(function (id) { return busy.has(id) })) refuse('other_table')
      const sides = Object.assign({}, t.s.sides)
      sides[t.side] = ids.map(function (id, i) { return face(id, cards[i]) })
      c.d.update(sessionPath(c.req.sid), { sides: sides, rev: t.s.rev + 1, confirm: { host: null, guest: null }, left: [], idleBy: c.now + CAPS.tableIdle })
      return { sid: c.req.sid, rev: t.s.rev + 1 }
    },

    tradeConfirm: async function (c) {
      if (typeof c.req.yes !== 'boolean') refuse('bad_request')
      const t = await atTable(c)
      if (t.closed) return t.closed
      const s = t.s, confirm = Object.assign({}, s.confirm)
      confirm[t.side] = c.req.yes ? s.rev : null
      if (c.req.yes && !s.sides.host.length && !s.sides.guest.length) refuse('table_empty')
      if (confirm.host !== s.rev || confirm.guest !== s.rev) {
        c.d.update(sessionPath(c.req.sid), { confirm: confirm, idleBy: c.now + CAPS.tableIdle })
        return { sid: c.req.sid, rev: s.rev, traded: false }
      }
      return doTrade(c, t, confirm)
    },

    tradeLeave: async function (c) {
      if (!isId(c.req.sid)) refuse('bad_request')
      const me = await myself(c), s = await c.d.get(sessionPath(c.req.sid))
      if (!s || !sideOf(s, me.pid)) refuse('table_closed')
      if (s.state !== 'open' && s.state !== 'joined') return { sid: c.req.sid, state: s.state }
      c.d.update(sessionPath(c.req.sid), { state: 'cancelled', codeHash: null, confirm: { host: null, guest: null } })
      return { sid: c.req.sid, state: 'cancelled' }           // it stays in my list until my next table, so I can still block them
    },

    report: async function (c) {
      const r = c.req, words = r.words === undefined || r.words === null ? '' : r.words
      if (!isId(r.artId)) refuse('bad_request')
      if (['unkind', 'rude', 'real_person', 'not_their_art', 'private_info', 'other'].indexOf(r.reason) < 0) refuse('report_why')
      if (typeof words !== 'string' || words.length > 800 || Array.from(words).length > 200) refuse('report_long')   // the length first
      const me = await myself(c)
      let sees = false
      if (isCardId(r.cardId)) {
        const card = await c.d.get(cardPath(r.cardId))
        sees = !!card && card.holderUid === c.uid && card.artId === r.artId
      }
      if (!sees && isId(r.sid)) {
        const s = await c.d.get(sessionPath(r.sid))
        sees = !!s && !!sideOf(s, me.pid) && [s.sides.host, s.sides.guest, s.show.host, s.show.guest].some(function (list) {
          return list.some(function (e) { return e.artId === r.artId })
        })
      }
      if (!sees) refuse('report_what')
      // An artist can not report their own work, and one person's reports of one artwork are ONE report (the
      // newest words). The reviewer's list is one record an artwork, "most different people first" (finding 15).
      const art = await c.d.get(artPath(r.artId))
      if (art && art.artistPid === me.pid) refuse('report_own')
      // One person's report of one artwork is ONE report: sent again (the same card, or another copy of it), the
      // answer says it is already in, and it spends nothing and changes nothing (job 309, ruling 6).
      const who = sha256(utf8(c.uid + '/' + r.artId)).slice(0, 32), mine = 'cwReports/' + who, sumPath = 'cwReports/art-' + r.artId
      const found = await c.d.all([mine, sumPath]), was = found[0], sum = found[1]
      if (was) return { already: true, words: SAY.report_already }
      c.spend('reports')
      c.d.set(mine, {
        artId: r.artId, cardId: isCardId(r.cardId) ? r.cardId : null, sid: isId(r.sid) ? r.sid : null,
        by: c.uid, reason: r.reason, words: words, at: c.now, first: c.now, state: 'open',
      })
      {
        const reasons = Object.assign({}, sum && sum.reasons)
        reasons[r.reason] = (reasons[r.reason] || 0) + 1
        // someone new: back on the list. "openLast" is there only while it is open: the reviewer's list is the records
        // that have it, newest first (job 309, ruling 5)
        c.d.set(sumPath, { artId: r.artId, people: (sum ? sum.people : 0) + 1, reasons: reasons, first: sum ? sum.first : c.now, last: c.now, state: 'open', openLast: c.now })
      }
      return { words: SAY.report_in }
    },

    block: async function (c) {
      const pid = c.req.otherPid
      if (!isId(pid) || typeof c.req.on !== 'boolean') refuse('bad_request')
      const me = await myself(c), path = userPath(c.uid) + '/blocks/' + pid
      const found = await c.d.all([path, userPath(c.uid) + '/met/' + pid])
      if (!c.req.on) {
        if (found[0]) c.d.delete(path)
        ;(await c.d.list('cwBlocks', 'key', c.uid + ' ' + pid, 5)).forEach(function (row) { c.d.delete('cwBlocks/' + row.id) })
        return { otherPid: pid, on: false }
      }
      if (pid === me.pid) refuse('bad_request')
      // my present table, or the last one: a person who was rude and walked off can still be blocked
      const last = await c.d.all(me.tables.map(sessionPath))
      const shared = me.tables.map(function (sid, i) { return { sid: sid, s: last[i] } }).filter(function (t) { return !!t.s && !!sideOf(t.s, pid) && !!sideOf(t.s, me.pid) })
      if (!found[1] && !shared.length) refuse('not_met')
      const name = shared.length ? (shared[0].s.hostPid === pid ? shared[0].s.hostName : shared[0].s.guestName) : found[1].name
      if (!found[0]) c.d.create(path, { name: name, at: c.now })
      const tag = await c.d.get('cwPeople/' + pid), byAccount = tag ? accountBlockPath(c.uid, tag.uid) : null
      if (byAccount && !await c.d.get(byAccount)) c.d.create(byAccount, { blocker: c.uid, of: tag.uid, key: c.uid + ' ' + pid, at: c.now })
      shared.filter(function (t) { return isLive(t.s, c.now) }).forEach(function (t) { c.d.update(sessionPath(t.sid), { state: 'cancelled', codeHash: null, confirm: { host: null, guest: null } }) })
      return { otherPid: pid, on: true }
    },

    // The one door for pictures (the rules refuse every picture read from a phone). Whoever may read the
    // artwork (anyone signed in who has its long id, as may-read.js says) gets its picture, counted.
    //   {artId}          the big picture (750 x 1050)
    //   {artIds: [...]}  up to 20 small ones (150 x 210); one taken down or not there comes back as {artId, gone: true}
    picture: async function (c) {
      const r = c.req, one = r.artIds === undefined
      const ids = one ? [r.artId] : r.artIds
      if (!Array.isArray(ids) || !ids.length || ids.length > CAPS.smallPerAsk || !ids.every(isId) || new Set(ids).size !== ids.length) refuse('bad_request')
      c.spend('pictures')
      const recs = await c.d.all(ids.map(function (id) { return KEEP.path(id, one ? 'full' : 'small') }))
      if (one) {
        const bytes = KEEP.out(recs[0])
        if (!bytes) refuse('art_removed')
        return { artId: ids[0], jpeg: toBase64(bytes) }
      }
      return { small: ids.map(function (id, i) { const bytes = KEEP.out(recs[i]); return bytes ? { artId: id, jpeg: toBase64(bytes) } : { artId: id, gone: true } }) }
    },

    // ── Reading, through the door (job 309, ruling 1). The rules refuse every read of every cw record from a
    // phone, so whatever the app used to read straight from the database is asked for here, and counted
    // ("reads", a person a day; one ask is one count however many records it brings). Nothing is written but
    // the day's count.
    //   me {}                         my own profile, or null
    //   artworks {artIds: [1 to 20]}  each artwork as stored, or {artId, missing: true}
    //   cards {cardIds: [1 to 20]}    each card I hold (or held, when it was taken down), or {cardId, missing: true};
    //                                 someone else's card is answered exactly as one that is not there (promise 5)
    //   mine {list, after?}           my cards, or my met, blocks or made list, 20 a page, in the order of their ids;
    //                                 "next" is what to send as "after" for the next page, null at the end
    me: async function (c) {
      c.spend('reads')
      return { me: await c.d.get(userPath(c.uid)) }
    },
    artworks: async function (c) {
      const ids = idList(c.req.artIds, CAPS.smallPerAsk, isId)
      c.spend('reads')
      const found = await c.d.all(ids.map(artPath))
      return { artworks: ids.map(function (id, i) { return found[i] ? Object.assign({}, found[i], { artId: id }) : { artId: id, missing: true } }) }
    },
    cards: async function (c) {
      const ids = idList(c.req.cardIds, CAPS.smallPerAsk, isCardId)
      c.spend('reads')
      const found = await c.d.all(ids.map(cardPath))
      return { cards: ids.map(function (id, i) { return found[i] && found[i].holderUid === c.uid ? Object.assign({}, found[i], { cardId: id }) : { cardId: id, missing: true } }) }
    },
    mine: async function (c) {
      const which = c.req.list, after = c.req.after === undefined || c.req.after === null ? null : c.req.after
      if (['cards', 'met', 'blocks', 'made'].indexOf(which) < 0) refuse('bad_request')
      if (after !== null && !isId(after) && !isCardId(after)) refuse('bad_request')
      c.spend('reads')
      const rows = which === 'cards' ? await c.d.list('cwCards', 'holderUid', c.uid, CAPS.listPage, { after: after })
        : await c.d.list(userPath(c.uid) + '/' + which, null, null, CAPS.listPage, { after: after })
      return { list: which, rows: rows.map(function (r) { return { id: r.id, data: r.data } }), next: rows.length === CAPS.listPage ? rows[rows.length - 1].id : null }
    },

    // ── The reviewer reads reports (job 309, ruling 5). Only a reviewer (the cwReviewer mark on the account, the
    // same as removeArtwork and clearName); anyone else is told plainly "Only a reviewer can do that."
    //   reports {after?}               the open reports, newest first, 20 a page: one line an artwork, with its id,
    //                                  its title and artist as stored now, the reasons given (how many of each), how
    //                                  many DIFFERENT people, and when first and last. Never who. Counted as a read.
    //                                  "next" goes back as "after" for the next page; null at the end.
    //   closeReport {artId, outcome}   taken_down (the card must already be taken down), name_cleared (its artist's
    //                                  name must already be cleared), or no_action. It leaves the list; someone new
    //                                  reporting it puts it back.
    reports: async function (c) {
      if (!c.reviewer) refuse('not_reviewer')
      const after = c.req.after === undefined || c.req.after === null ? null : c.req.after
      if (after !== null && !(Array.isArray(after) && after.length === 2 && Number.isSafeInteger(after[0]) && typeof after[1] === 'string' && /^art-[0-9a-f]{32}$/.test(after[1]))) refuse('bad_request')
      c.spend('reads')
      const rows = await c.d.list('cwReports', null, null, CAPS.reviewPage, { newest: 'openLast', after: after })
      const arts = await c.d.all(rows.map(function (r) { return artPath(r.data.artId) }))
      const lines = rows.map(function (r, i) {
        const a = arts[i]
        return { artId: r.data.artId, title: a ? a.title : null, artistName: a ? a.artistName : null, artStatus: a ? a.status : 'missing', reasons: r.data.reasons, people: r.data.people, first: r.data.first, last: r.data.last }
      })
      const end = rows[rows.length - 1]
      return { reports: lines, next: rows.length === CAPS.reviewPage ? [end.data.openLast, end.id] : null }
    },
    closeReport: async function (c) {
      if (!c.reviewer) refuse('not_reviewer')
      const outcome = c.req.outcome
      if (!isId(c.req.artId) || ['taken_down', 'name_cleared', 'no_action'].indexOf(outcome) < 0) refuse('bad_request')
      const sumPath = 'cwReports/art-' + c.req.artId, found = await c.d.all([sumPath, artPath(c.req.artId)]), sum = found[0], art = found[1]
      if (!sum) refuse('no_report')
      if (outcome === 'taken_down' && !(art && art.status === 'removed')) refuse('not_taken_down')
      if (outcome === 'name_cleared' && !(art && art.artistName === REMOVED_NAME)) refuse('name_not_cleared')
      const closed = Object.assign({}, sum, { state: outcome, closedAt: c.now })
      delete closed.openLast
      c.d.set(sumPath, closed)
      return { artId: c.req.artId, outcome: outcome, words: SAY.report_closed }
    },

    removeArtwork: async function (c) {
      if (!c.reviewer) refuse('not_reviewer')
      if (!isId(c.req.artId)) refuse('bad_request')
      const art = await c.d.get(artPath(c.req.artId))
      if (!art) refuse('bad_request')
      if (art.status === 'removed') return { artId: c.req.artId, removed: art.removed }
      // the artist's own list of what they made keeps the title too
      const tag = art.artistPid ? await c.d.get('cwPeople/' + art.artistPid) : null
      const madePath = tag ? userPath(tag.uid) + '/made/' + c.req.artId : null
      if (madePath && await c.d.get(madePath)) c.d.update(madePath, { title: REMOVED_TITLE })
      const ids = []
      for (let n = 1; n <= art.made; n++) ids.push(cardIdOf(c.req.artId, n))
      const cards = await c.d.all(ids.map(cardPath))
      let removed = 0
      cards.forEach(function (card, i) {
        // a card that was already finished keeps its own ending, so the counts still add up
        const held = card.status === 'held'
        if (held) removed++
        c.d.update(cardPath(ids[i]), Object.assign({ title: REMOVED_TITLE }, held ? { status: 'removed', endedAt: c.now } : {}))
      })
      c.d.update(artPath(c.req.artId), { status: 'removed', removed: removed, title: REMOVED_TITLE, medium: '' })
      await KEEP.hide(c.d, c.req.artId, art.title)
      return { artId: c.req.artId, removed: removed }
    },
  }

  const sideOf = function (s, pid) { return !pid ? null : s.hostPid === pid ? 'host' : s.guestPid === pid ? 'guest' : null }

  // The caller is at this table, it is live, and they are looking at it as it is now.
  async function atTable (c) {
    if (!isId(c.req.sid) || !isRev(c.req.rev)) refuse('bad_request')
    const me = await myself(c), s = await c.d.get(sessionPath(c.req.sid)), side = s && sideOf(s, me.pid)
    if (!side || s.state !== 'joined') refuse('table_closed')
    if (c.now > s.idleBy) {
      c.d.update(sessionPath(c.req.sid), { state: 'expired', confirm: { host: null, guest: null } })
      return { closed: c.soft('table_closed') }
    }
    if (c.req.rev !== s.rev) refuse('table_changed', { rev: s.rev })
    return { me: me, s: s, side: side }
  }

  // Both said yes to the same table. Everything is looked at again, then all of it moves or none of it.
  async function doTrade (c, t, confirm) {
    const s = t.s, path = sessionPath(c.req.sid)
    const mine = { uid: c.uid, user: t.me }
    const other = await personByPid(c, t.side === 'host' ? s.guestPid : s.hostPid)
    if (!other || await blocked(c, mine, other)) {
      c.d.update(path, { state: 'cancelled', confirm: { host: null, guest: null } })
      return c.soft('cannot_trade')
    }
    const host = t.side === 'host' ? mine : other, guest = t.side === 'host' ? other : mine
    const moves = s.sides.host.map(function (e) { return { e: e, from: host, to: guest, side: 'host' } })
      .concat(s.sides.guest.map(function (e) { return { e: e, from: guest, to: host, side: 'guest' } }))
    const cards = await c.d.all(moves.map(function (m) { return cardPath(m.e.cardId) }))
    const bad = moves.filter(function (m, i) { return !holds(cards[i], m.from.uid) })
    if (bad.length) {
      const gone = new Set(bad.map(function (m) { return m.e.cardId }))
      const stay = function (e) { return !gone.has(e.cardId) }
      const left = bad.map(function (m) { return { cardId: m.e.cardId, artId: m.e.artId, side: m.side, number: m.e.number } })
      c.d.update(path, {
        sides: { host: s.sides.host.filter(stay), guest: s.sides.guest.filter(stay) }, rev: s.rev + 1,
        confirm: { host: null, guest: null }, left: left, idleBy: c.now + CAPS.tableIdle,
      })
      return c.soft('cards_left', { left: Array.from(gone), rev: s.rev + 1 })
    }
    // the artists each person has not collected before
    const firsts = new Map()
    moves.forEach(function (m, i) {
      const artist = cards[i].artistPid
      if (artist && artist !== m.to.user.pid) firsts.set(userPath(m.to.uid) + '/artists/' + artist, m.to)
    })
    const firstPaths = Array.from(firsts.keys())
    const had = await c.d.all(firstPaths)
    const metPaths = [userPath(host.uid) + '/met/' + guest.user.pid, userPath(guest.uid) + '/met/' + host.user.pid]
    const met = await c.d.all(metPaths)

    const tradeId = c.id()
    moves.forEach(function (m, i) { c.d.update(cardPath(m.e.cardId), { holderUid: m.to.uid, since: c.now, trades: cards[i].trades + 1 }) })
    const idsOf = function (list) { return list.map(function (e) { return e.cardId }) }
    c.d.create('cwTrades/' + tradeId, { hostPid: s.hostPid, guestPid: s.guestPid, toGuest: idsOf(s.sides.host), toHost: idsOf(s.sides.guest), at: c.now })
    ;[[host, guest], [guest, host]].forEach(function (pair, i) {
      const me = pair[0], them = pair[1]
      c.d.set(metPaths[i], { name: them.user.displayName, last: c.now, count: met[i] ? met[i].count + 1 : 1 })
      const given = new Set(moves.filter(function (m) { return m.from === me }).map(function (m) { return m.e.cardId }))
      const fresh = firstPaths.filter(function (p, n) { return !had[n] && firsts.get(p) === me })
      fresh.forEach(function (p) { c.d.create(p, { at: c.now }) })
      c.d.update(userPath(me.uid), {
        counts: countUp(countUp(me.user.counts, 'traded', moves.length), 'artists', fresh.length),
        showcase: me.user.showcase.filter(function (id) { return !given.has(id) }),
        tables: me.user.tables.filter(function (sid) { return sid !== c.req.sid }),
      })
    })
    c.d.update(path, { state: 'done', tradeId: tradeId, confirm: confirm })
    return { sid: c.req.sid, rev: s.rev, traded: true, tradeId: tradeId }
  }

  // ───────────────────────── LEAVING (one small transaction at a time) ─────────────────────────
  // The first step shuts the account, so nothing new can reach it; the rest empties it. Any step may be the
  // last one that ran: calling leave again carries on. The day's caps stay, or leaving would reset them.
  async function leaveStep (c) {
    const d = c.d, path = userPath(c.uid), me = await d.get(path)
    if (!me || !me.pid) return { done: true }
    if (me.status !== 'deleted') {
      const live = await liveTables(c, me), name = me.nameLower ? await d.get('cwNames/' + me.nameLower) : null   // (a cleared name has none: it stays taken)
      live.forEach(function (t) { d.update(sessionPath(t.sid), { state: 'cancelled', codeHash: null, confirm: { host: null, guest: null } }) })
      if (name && name.uid === c.uid) d.delete('cwNames/' + me.nameLower)
      d.delete('cwPeople/' + me.pid)
      d.update(path, { status: 'deleted', wasPaused: me.status !== 'active', displayName: '', nameLower: '', showcase: [], tables: [] })
      return { done: false }
    }
    const held = await d.list('cwCards', 'holderUid', c.uid, 50)
    if (held.length) {
      const lost = {}
      held.forEach(function (row) {
        const was = row.data.status === 'held'
        if (was) lost[row.data.artId] = (lost[row.data.artId] || 0) + 1
        d.update(cardPath(row.id), Object.assign({ holderUid: null }, was ? { status: 'lost', endedAt: c.now } : {}))
      })
      const ids = Object.keys(lost), arts = await d.all(ids.map(artPath))
      ids.forEach(function (id, i) { if (arts[i]) d.update(artPath(id), { lost: arts[i].lost + lost[id] }) })
      return { done: false }
    }
    const made = await d.list(path + '/made', null, null, 1)
    if (made.length) {
      const id = made[0].id, art = await d.get(artPath(id)), gone = { artistName: LEFT_ARTIST, artistPid: null }
      if (art) d.update(artPath(id), gone)                     // (a record the owner took away by hand must not stop this)
      for (let n = 1; art && n <= art.made; n++) d.update(cardPath(cardIdOf(id, n)), gone)
      d.delete(path + '/made/' + id)
      return { done: false }
    }
    const met = await d.list(path + '/met', null, null, 40)
    if (met.length) {
      // my name goes from the other person's lists too
      await renameMirrors(c, me.pid, met.map(function (m) { return m.id }), LEFT_PERSON)
      met.forEach(function (m) { d.delete(path + '/met/' + m.id) })
      return { done: false }
    }
    // the old tables I sat at (kept a week) lose my tag and my name, so a stranger who later takes the name
    // is never shown there as me (second eyes, finding 13)
    for (const side of ['host', 'guest']) {
      const rows = await d.list('cwSessions', side + 'Pid', me.pid, 100)
      if (rows.length) {
        rows.forEach(function (r) { const f = {}; f[side + 'Pid'] = null; f[side + 'Name'] = LEFT_PERSON; d.update(sessionPath(r.id), f) })
        return { done: false }
      }
    }
    // people who blocked me without ever trading with me keep my name in their list too
    const against = await d.list('cwBlocks', 'of', c.uid, 200)
    if (await renameBlockers(c, against.map(function (r) { return r.data.blocker }), me.pid, LEFT_PERSON)) return { done: false }
    for (const coll of [path + '/blocks', path + '/artists']) {
      const rows = await d.list(coll, null, null, 100)
      if (rows.length) { rows.forEach(function (row) { d.delete(coll + '/' + row.id) }); return { done: false } }
    }
    // the blocks I made go with me; blocks other people made against my account stay
    const mine = await d.list('cwBlocks', 'blocker', c.uid, 100)
    if (mine.length) { mine.forEach(function (row) { d.delete('cwBlocks/' + row.id) }); return { done: false } }
    // Receipts are emptied, not deleted: an old request that turns up late must still do nothing twice.
    // The empty slips go with their day.
    const slips = await d.list('cwReceipts', 'uid', c.uid, 100)
    if (slips.length) {
      slips.forEach(function (row) { d.set('cwReceipts/' + row.id, { op: 'gone', answer: null, ttl: row.data.ttl }) })
      return { done: false }
    }
    if (me.wasPaused) d.set(path, { status: 'suspended' })     // leaving does not wash a pause away
    else d.delete(path)
    // a note with nothing in it but "done", so the same request sent again can not close a new account
    return { done: true, receipt: true }
  }

  // In the "met" and "blocks" lists of the people I met, my name becomes this.
  async function renameMirrors (c, myPid, otherPids, name) {
    const tags = await c.d.all(otherPids.map(function (p) { return 'cwPeople/' + p }))
    const mirrors = []
    tags.forEach(function (t) { if (t) mirrors.push(userPath(t.uid) + '/met/' + myPid, userPath(t.uid) + '/blocks/' + myPid) })
    const there = await c.d.all(mirrors)
    mirrors.forEach(function (p, i) { if (there[i]) c.d.update(p, { name: name }) })
  }

  // In the blocks lists of these people (by sign-in), the name shown for my tag becomes this. How many changed.
  async function renameBlockers (c, blockerUids, myPid, name) {
    const paths = blockerUids.map(function (u) { return userPath(u) + '/blocks/' + myPid }), there = await c.d.all(paths)
    let n = 0
    paths.forEach(function (p, i) { if (there[i] && there[i].name !== name) { c.d.update(p, { name: name }); n++ } })
    return n
  }

  // ───────────────────────── A RUDE NAME TAKEN DOWN (the reviewer; one small transaction at a time) ─────────────────────────
  // clearName {pid}: the person is paused and their name becomes "a removed name" everywhere it was copied:
  // their profile, every artwork they made and every card of it (the card's back, in other people's wallets),
  // the "met" and "blocks" lists of everyone they swapped with, and every table they sat at. The rude name stays
  // taken, so nobody else can pick it. The first step writes down what to visit (a reviewer's record, read by
  // nobody); each next step visits a few. Calling again carries on.
  async function clearStep (c) {
    const d = c.d, pid = c.req.pid, todoPath = 'cwReports/name-' + pid
    const todo = await d.get(todoPath)
    if (!todo) {
      const tag = await d.get('cwPeople/' + pid), path = tag ? userPath(tag.uid) : null, user = path ? await d.get(path) : null
      if (!user || user.pid !== pid) refuse('not_there')
      const ids = function (rows) { return rows.map(function (r) { return r.id }) }
      const made = await d.list(path + '/made', null, null, 5000), met = await d.list(path + '/met', null, null, 5000)
      const tables = ids(await d.list('cwSessions', 'hostPid', pid, 2000)).concat(ids(await d.list('cwSessions', 'guestPid', pid, 2000)))
      const blockers = (await d.list('cwBlocks', 'of', tag.uid, 1000)).map(function (r) { return r.data.blocker })
      d.create(todoPath, { kind: 'name', pid: pid, uid: tag.uid, was: user.displayName, by: c.uid, at: c.now, state: 'clearing', made: ids(made), met: ids(met), blockers: blockers, tables: tables })
      d.update(path, { displayName: REMOVED_NAME, nameLower: '', status: user.status === 'active' ? 'suspended' : user.status, nameClearedAt: c.now })
      return { done: false }
    }
    if (todo.state === 'done') return { done: true }
    if (todo.made.length) {
      const id = todo.made[0], art = await d.get(artPath(id)), named = { artistName: REMOVED_NAME }
      if (art && art.artistPid === pid) {
        d.update(artPath(id), named)
        for (let n = 1; n <= art.made; n++) d.update(cardPath(cardIdOf(id, n)), named)
      }
      d.update(todoPath, { made: todo.made.slice(1) })
      return { done: false }
    }
    if (todo.met.length) {
      await renameMirrors(c, pid, todo.met.slice(0, 40), REMOVED_NAME)
      d.update(todoPath, { met: todo.met.slice(40) })
      return { done: false }
    }
    if (todo.blockers.length) {
      await renameBlockers(c, todo.blockers.slice(0, 100), pid, REMOVED_NAME)
      d.update(todoPath, { blockers: todo.blockers.slice(100) })
      return { done: false }
    }
    if (todo.tables.length) {
      const sids = todo.tables.slice(0, 100), found = await d.all(sids.map(sessionPath))
      found.forEach(function (s, i) {
        const fields = {}
        if (s && s.hostPid === pid) fields.hostName = REMOVED_NAME
        if (s && s.guestPid === pid) fields.guestName = REMOVED_NAME
        if (Object.keys(fields).length) d.update(sessionPath(sids[i]), fields)
      })
      d.update(todoPath, { tables: todo.tables.slice(100) })
      return { done: false }
    }
    d.update(todoPath, { state: 'done', doneAt: c.now })
    return { done: true, receipt: true }
  }

  // ───────────────────────── ONE REQUEST ─────────────────────────
  function context (tx, env, caller, req, call) {
    const now = env.now()
    return {
      d: new Desk(tx), env: env, req: req, call: call, now: now, uid: caller.uid, reviewer: caller.reviewer === true,
      receiptPath: 'cwReceipts/' + caller.uid + '_' + req.requestId,
      // a receipt is kept until the id can no longer be sent, and at least a day (job 309, ruling 4)
      keepUntil: function (long) { return Math.max(now, bornOf(req.requestId)) + (long || CAPS.keepReceipt) },
      id: function () { return hex(env.random(16)) },          // 128 random bits
    }
  }
  // A receipt answers a repeat only if it is the SAME request: the same operation and the same body (finding 9:
  // a "take back my yes" sent with the id of the yes must not be told "ok"). Worked out once a call.
  function bodyOf (req, call) { if (!call.body) call.body = sha256(utf8(stable(req))); return call.body }
  function sameRequest (receipt, req, call) { return receipt.op === req.op && (!receipt.body || receipt.body === bodyOf(req, call)) }
  async function attempt (tx, env, caller, req, call) {
    const c = context(tx, env, caller, req, call)
    const limitsPath = 'cwLimits/' + c.uid + '_' + dayOf(c.now), reading = !!READS[req.op]
    const found = await c.d.all(reading ? [limitsPath] : [c.receiptPath, limitsPath])
    const receipt = reading ? null : found[0], limits = found[reading ? 0 : 1]
    if (receipt) return sameRequest(receipt, req, call) ? receipt.answer : no('bad_request')
    const used = {}, kept = {}                                  // kept: counted even when the answer is no
    DAILY.forEach(function (k) { used[k] = (limits && limits[k]) || 0; kept[k] = used[k] })
    if (!OWN_COUNT[req.op]) {
      if (used.calls >= CAPS.calls) return no('cap', { calls: 'over' })   // (the shell then stops asking the database about them)
      used.calls++; kept.calls++
    }
    c.spend = function (k) { if (used[k] >= CAPS[k]) refuse('cap', CAP_SAY[k] ? { about: k } : undefined); used[k]++ }
    c.refund = function (k) { used[k]-- }
    c.tryOne = function (k) { c.spend(k); kept[k]++ }
    c.used = function (k) { return used[k] }
    c.soft = function (code, more) { return no(code, more) }    // a no whose writes are kept
    const stamp = { ttl: c.now + CAPS.keepLimits }
    let answer
    try {
      const out = await OPS[req.op](c)
      answer = out.ok === false ? out : Object.assign({ ok: true }, out)
      if (!READS[req.op]) c.d.create(c.receiptPath, { uid: c.uid, op: req.op, body: bodyOf(req, call), answer: answer, ttl: c.keepUntil() })
      c.d.set(limitsPath, Object.assign(used, stamp))
    } catch (e) {
      if (!(e instanceof Refusal)) throw e
      answer = no(e.code, e.more)
      c.d.clear()
      if (e.code === 'cap' || e.code === 'not_offered') return answer   // nothing at all is written
      c.d.set(limitsPath, Object.assign(kept, stamp))
    }
    c.d.flush()
    return answer
  }
  // Work done in many small transactions (leaving, clearing a name): each step is one; calling again carries on.
  async function steps (env, caller, req, step, words) {
    const start = env.now(), call = {}
    for (let n = 0; ; n++) {
      const out = await env.run(async function (tx) {
        const c = context(tx, env, caller, req, call)
        const receipt = await c.d.get(c.receiptPath)
        if (receipt) return sameRequest(receipt, req, call) ? receipt.answer : no('bad_request')
        let r
        try { r = await step(c) } catch (e) { if (e instanceof Refusal) return no(e.code, e.more); throw e }
        const answer = { ok: true, done: r.done }
        if (words) answer.words = SAY[r.done ? words[0] : words[1]]
        if (r.receipt) c.d.create(c.receiptPath, { op: req.op, body: bodyOf(req, call), answer: answer, ttl: c.keepUntil(req.op === 'leave' ? CAPS.keepLeaveReceipt : CAPS.keepReceipt) })
        c.d.flush()
        return answer
      })
      if (out.done !== false || n >= 500 || env.now() - start > 12 * SECOND) return out
    }
  }
  function leave (env, caller, req) { return steps(env, caller, req, leaveStep, ['left', 'still_leaving']) }
  // Following a table: tradeLook {sid, ver}. One read of the table (and one of my own profile), nothing written,
  // nothing kept. When the table's ver is still the one the phone has: {unchanged: true} and a few bytes.
  // Otherwise the table as its two people may see it. Counted only at the door (shell.js), not in the database.
  function look (env, caller, req) {
    if (!isId(req.sid)) return no('bad_request')
    return env.run(async function (tx) {
      const d = new Desk(tx), found = await d.all([userPath(caller.uid), sessionPath(req.sid)])
      const me = found[0], s = found[1], side = s && me && me.pid ? sideOf(s, me.pid) : null
      if (!side) return no('table_closed')
      const ver = s.ver || 1
      if (req.ver === ver) return { ok: true, unchanged: true, ver: ver }
      const table = {}
      ;['hostPid', 'guestPid', 'hostName', 'guestName', 'state', 'joinBy', 'idleBy', 'rev', 'sides', 'show', 'confirm', 'left', 'tradeId'].forEach(function (k) { table[k] = s[k] })
      return { ok: true, ver: ver, side: side, table: table, now: env.now() }
    })
  }
  function clearName (env, caller, req) {
    if (caller.reviewer !== true) return no('not_reviewer')
    if (!isId(req.pid)) return no('bad_request')
    return steps(env, caller, req, clearStep, ['name_cleared', 'still_clearing'])
  }
  async function handle (env, caller, req) {
    if (!caller || typeof caller.uid !== 'string' || !caller.uid || caller.uid.length > 128 || /[/]/.test(caller.uid)) return no('sign_in')
    if (!req || typeof req !== 'object' || typeof req.op !== 'string') return no('bad_request')
    // A request id: "<when, in ms since 1970, base 36>-<8 to 54 letters, digits or ->" (job 309, ruling 4). No "_" in
    // it: "uid_requestId" must not be readable two ways. Too old or from too far ahead: refused before anything is
    // read, with the server's time, so the phone can set its clock right and ask again with a new id.
    if (!isRequestId(req.requestId)) return no('request_id')
    const born = bornOf(req.requestId), now = env.now()
    if (born > now + CAPS.idAhead) return no('request_clock', { now: now })
    if (now - born > CAPS.idLife) return no('request_old', { now: now })
    if (tooBig(req, CAPS.requestSize)) return no(typeof req.jpegBase64 === 'string' && req.jpegBase64.length > Math.ceil(CAPS.pictureBytes / 3) * 4 ? 'picture_big' : 'bad_request')
    if (req.op === 'leave') return leave(env, caller, req)
    if (req.op === 'clearName') return clearName(env, caller, req)
    if (req.op === 'tradeLook') return look(env, caller, req)
    if (!Object.prototype.hasOwnProperty.call(OPS, req.op)) return no('bad_request')
    const call = {}
    return env.run(function (tx) { return attempt(tx, env, caller, req, call) })
  }

  return {
    handle: handle, CAPS: CAPS, SAY: SAY, OPS: Object.keys(OPS).concat('leave', 'clearName', 'tradeLook'), KEEP: KEEP, isLive: isLive,
    // for the tests and the app's own checks
    sha256: sha256, toBase64: toBase64, fromBase64: fromBase64, cleanJpeg: cleanJpeg, fingerprint: fingerprint, drawingPart: drawingPart, bitsApart: bitsApart,
    checkName: function (v) { try { return Object.assign({ ok: true }, checkName(v)) } catch (e) { if (e instanceof Refusal) return no(e.code); throw e } },
    checkTitle: function (v) { try { return { ok: true, title: checkTitle(v) } } catch (e) { if (e instanceof Refusal) return no(e.code); throw e } },
  }
})
