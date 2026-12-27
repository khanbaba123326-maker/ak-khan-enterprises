// The big pictures at the top of the home page.
import { $, $$, D, calm } from './core.js';
const h = $('.hero'); if (h) {
  const s = $$('.sl', h), b = $$('.pg button.i', h), pg = $('.pg', h), pp = $('.pp', h), T = 7000; let i = 0, t, still = calm, x0;
  const icon = () => { pp.innerHTML = still ? '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.500v11l9-5.500z"/></svg>' : '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.500h3v11H4zM9.500 2.500h3v11h-3z"/></svg>'; pp.setAttribute('aria-label', still ? 'Play' : 'Pause'); h.classList.toggle('still', still); };
  const wake = n => { const m = s[n], im = $('img', m); if (im?.dataset.src) { $$('source', m).forEach(q => { q.srcset = q.dataset.srcset; }); im.src = im.dataset.src; delete im.dataset.src; } };
  function go(n, by) { i = (n + s.length) % s.length; wake(i); wake((i + 1) % s.length); s.forEach((e, k) => { e.classList.toggle('on', k === i); e.inert = k !== i; }); b.forEach((e, k) => { e.removeAttribute('aria-current'); if (k === i) { void e.offsetWidth; e.setAttribute('aria-current', 'true'); } }); const lt = s[i].classList.contains('lt'); pg.classList.toggle('lt', lt); $('#hd').classList.toggle('dk', lt); clearTimeout(t); if (!still) t = setTimeout(() => go(i + 1), T); }
  b.forEach((e, k) => { e.onclick = () => go(k); }); pp.onclick = () => { still = !still; icon(); go(i); };
  h.addEventListener('pointerdown', e => { x0 = e.pointerType === 'mouse' ? null : e.clientX; }); h.addEventListener('pointerup', e => { if (x0 != null && Math.abs(e.clientX - x0) > 50) go(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
  D.addEventListener('visibilitychange', () => { if (D.hidden) clearTimeout(t); else go(i); }); icon(); go(0);
}
