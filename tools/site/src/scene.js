// Pictures of a film that follow the scroll position.
import { R } from './core.js';
const c = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
// a scene that moves with the scroll: the pictures of a piece of film in one file, coarse ones first
export function scene(cv, wake, thrift, up = innerWidth < innerHeight ? '-m' : '') {
  const g = cv.getContext('2d'), M = new Map(), phone = innerWidth < innerHeight, CAP = phone ? 12 : 22; let B = [], n = 0, want = 0, dir = 1, shown = -1, busy = 0, asked = 0;
  const put = i => { const b = M.get(i); if (!b || shown === i) return; if (cv.width !== b.width) { cv.width = b.width; cv.height = b.height; } g.drawImage(b, 0, 0); shown = i; };
  const near = i => { let r = -1, d = 1e9; for (const k of M.keys()) { const e = Math.abs(k - i); if (e < d) { d = e; r = k; } } return r; };
  const pump = () => { if (!n) return; for (let q = 0; q < 8 && busy < 3; q++) { let i = want + (q < 6 ? q : 5 - q) * dir; if (i < 0 || i >= n) continue; if (!B[i]) { if (q) continue; let d = 1; while (d < n && !B[i - d] && !B[i + d]) d++; i = B[i - d] ? i - d : i + d; if (!B[i]) return; } if (M.has(i) || pump[i]) continue; busy++; pump[i] = 1; createImageBitmap(B[i]).then(b => { M.set(i, b); if (M.size > CAP) { let f = -1, d = -1; for (const k of M.keys()) { const e = Math.abs(k - want); if (e > d) { d = e; f = k; } } M.get(f).close?.(); M.delete(f); } wake(); }).catch(() => { B[i] = null; }).finally(() => { busy--; pump[i] = 0; pump(); }); } };
  return { get n() { return n; }, get ok() { return M.size > 0; }, get at() { return shown; }, get left() { return n ? n - B.filter(Boolean).length : 99; },
    show(i) { i = Math.round(c(i, 0, Math.max(0, n - 1))); if (i !== want) { dir = i > want ? 1 : -1; want = i; } const k = M.has(i) ? i : near(i); if (k >= 0) put(k); if (!M.has(i) || M.size < 5) pump(); else pump(); },
    async ask() { if (asked) return; asked = 1; try {
      const r = await fetch(`${R}img/move/${cv.dataset.q}${up}.bin`, { priority: 'low' }); if (!r.ok) return; const rd = r.body.getReader(); let buf = new Uint8Array(+r.headers.get('content-length') || 1 << 20), len = 0, S = null, next = 0, off = 0, O = [];
      for (;;) { const { done, value } = await rd.read(); if (done) break; if (len + value.length > buf.length) { const b = new Uint8Array(Math.max(buf.length * 2, len + value.length)); b.set(buf.subarray(0, len)); buf = b; } buf.set(value, len); len += value.length;
        if (!S && len >= 4) { const v = new DataView(buf.buffer), k = v.getUint32(0, true); if (len >= 4 + 4 * k) { n = k; S = Array.from({ length: k }, (_, i) => v.getUint32(4 + 4 * i, true)); off = 4 + 4 * k; const seen = new Set(); for (const s of [8, 4, 2, 1]) { for (let i = 0; i < n; i += s) if (!seen.has(i)) { seen.add(i); O.push(i); } if (s === 8 && !seen.has(n - 1)) { seen.add(n - 1); O.push(n - 1); } } } }
        if (S) { while (next < n && off + S[next] <= len) { B[O[next]] = new Blob([buf.slice(off, off + S[next])], { type: 'image/webp' }); off += S[next++]; if (next === 1 || next % 6 === 0 || next === n) { pump(); wake(); } } if (thrift && next > n / 4) { rd.cancel(); break; } } }
      pump(); wake(); } catch { asked = 0; } } };
}
