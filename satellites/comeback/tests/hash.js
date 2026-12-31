// One number for the whole state of the sim: every field, every number to its last bit, sets and maps in order, the same object seen twice counted as one. Runs in node and in the page.
(function (root) {
  function stateHash(S) {
    let a = 0x811c9dc5, b = 0x9e3779b9, n = 0; const seen = new Map(), f = new Float64Array(1), w = new Uint32Array(f.buffer);
    const put = v => { a = Math.imul(a ^ v, 0x01000193) >>> 0; b = Math.imul((b << 5 | b >>> 27) ^ v, 0x85ebca6b) >>> 0; n++; }, str = s => { put(s.length); for (let i = 0; i < s.length; i++) put(s.charCodeAt(i)); };
    const go = v => { if (v === null) return put(1); const t = typeof v; if (t === 'undefined') return put(2); if (t === 'number') { put(3); f[0] = v; put(w[0]); return put(w[1]); } if (t === 'boolean') return put(v ? 5 : 4); if (t === 'string') { put(6); return str(v); } if (t === 'function') return put(7);
      if (seen.has(v)) { put(8); return put(seen.get(v)); } seen.set(v, seen.size);
      if (v instanceof Set) { put(9); put(v.size); for (const x of v) go(x); return; } if (v instanceof Map) { put(10); put(v.size); for (const [k, x] of v) { go(k); go(x); } return; }
      if (Array.isArray(v)) { put(11); put(v.length); for (const x of v) go(x); return; } put(12); const k = Object.keys(v); put(k.length); for (const q of k) { str(q); go(v[q]); } };
    go(S); return a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0') + ':' + n;
  }
  if (typeof module !== 'undefined') module.exports = { stateHash }; else root.stateHash = stateHash;
})(typeof window !== 'undefined' ? window : globalThis);
