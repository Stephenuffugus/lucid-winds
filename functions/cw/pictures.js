/*
 * The picture decoder and encoder the core is handed on a server: jpeg-js 0.4.4, plain JavaScript,
 * BSD-3-Clause (its decoder part is Apache-2.0, its encoder part BSD). Pinned in functions/package.json.
 * CW_JPEG=/some/folder/node_modules/jpeg-js  uses a copy kept somewhere else (tests in another worktree).
 */
'use strict'
let jpeg
try { jpeg = require(process.env.CW_JPEG || 'jpeg-js') } catch (e) {
  throw new Error('No picture decoder. Run: npm install --prefix /tmp/cw-jpeg jpeg-js@0.4.4 and start again with CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js')
}
module.exports = {
  decode: function (bytes) {
    // strict: a broken file is refused, not guessed at. The core has already refused every size but 750 x 1050.
    return jpeg.decode(bytes, { useTArray: true, formatAsRGBA: true, tolerantDecoding: false, maxResolutionInMP: 1, maxMemoryUsageInMB: 64 })
  },
  encode: function (image, quality) { return new Uint8Array(jpeg.encode(image, quality).data) },
}
