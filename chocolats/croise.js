/* Makes a net of crossed words: Croise.faire([{mot, prio}], how many, {max, essais, tous}) -> {W, H, mots:[{m, x, y, d}]} or null. d: 0 across, 1 down.
   Two words cross only on the very same letter (é crosses é, never e). prio: 1 for a word that should be chosen if it can. The cell before each word is kept free for its picture.
   Used by outils/grilles-chocolats.js for the levels and by the game for the grid of the day. */
(function (root) {
  function essai(pool, n, max, R) {
    const g = new Map(), P = [], at = (x, y) => g.get(x + ',' + y);
    const put = (m, x, y, d) => { [...m.mot].forEach((c, i) => g.set((x + (d ? 0 : i)) + ',' + (y + (d ? i : 0)), c)); P.push({ m, x, y, d }) };
    const cross = (w, x, y, d) => {
      const dx = d ? 0 : 1, dy = d ? 1 : 0; let k = 0; if (at(x - dx, y - dy) || at(x + dx * w.length, y + dy * w.length)) return 0;
      for (let i = 0; i < w.length; i++) { const X = x + dx * i, Y = y + dy * i, c = at(X, Y); if (c) { if (c !== w[i]) return 0; k++ } else if (at(X + dy, Y + dx) || at(X - dy, Y - dx)) return 0 } return k;
    };
    const size = (extra = []) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const q of [...g.keys()].map(k => k.split(',').map(Number)).concat(extra)) { a = Math.min(a, q[0]); b = Math.max(b, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[1]) } return [a, c, b - a + 1, d - c + 1] };
    pool = pool.map(m => [R(), m]).sort((a, b) => a[0] - b[0]).map(a => a[1]); put(pool[0], 0, 0, R() < .5 ? 0 : 1);
    for (const m of pool.slice(1)) {
      if (P.length >= n) break; const w = [...m.mot], can = [];
      for (const [k, c] of g) { const [x, y] = k.split(',').map(Number); w.forEach((l, i) => { if (l === c) for (const d of [0, 1]) { const X = x - (d ? 0 : i), Y = y - (d ? i : 0), s = cross(w, X, Y, d); if (!s || s >= w.length) continue; const z = size([[X, Y], [X + (d ? 0 : w.length - 1), Y + (d ? w.length - 1 : 0)]]); if (z[2] <= max && z[3] <= max) can.push([s * 3 - z[2] * z[3] / 12 + R(), X, Y, d]) } }) }
      if (can.length) { can.sort((a, b) => b[0] - a[0]); put(m, ...can[0].slice(1)) }
    }
    if (P.length < n) return null; const pics = new Set(); for (const p of P) { const k = p.d ? p.x + ',' + (p.y - 1) : p.x - 1 + ',' + p.y; if (g.has(k) || pics.has(k)) return null; pics.add(k) }
    const all = [...pics].map(k => k.split(',').map(Number)), [x0, y0, W, H] = size(all), letters = P.reduce((a, p) => a + p.m.mot.length, 0);       // the pictures count in the size
    return { W, H, mots: P.map(p => ({ m: p.m, x: p.x - x0, y: p.y - y0, d: p.d })), note: P.reduce((a, p) => a + (p.m.prio || 0), 0) * 40 + (letters - g.size) * 6 - W * H / 2 - Math.max(W, H) * 1.5 };
  }
  function faire(pool, n, o = {}) { const R = o.R || Math.random; let best = null; for (let i = 0; i < (o.essais || 300); i++) { const r = essai(pool, n, o.max || 8, R); if (r && (!best || r.note > best.note)) best = r } return best }
  root.Croise = { faire };
})(typeof window === 'undefined' ? globalThis : window);
