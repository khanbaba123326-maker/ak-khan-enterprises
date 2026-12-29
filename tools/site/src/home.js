// Home page: the flight, the tabs, the order buttons on the pictures.
import { $, $$, D, add, calm, hit, toast } from './core.js'; import { flight } from './flight.js';
const one = $('.one'); if (one) flight(one).catch(() => one.classList.add('no'));
D.addEventListener('click', e => { const b = e.target.closest('.one [data-put]'); if (b && add(b.dataset.put)) { toast('Added to your order'); hit('add', { p: b.dataset.put }); } });
const T = $$('.tabs [role=tab]'), pick = (i, f) => { T.forEach((b, k) => { const on = k === i; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute('aria-controls')).hidden = !on; }); if (f) T[i].focus(); T[i].scrollIntoView({ block: 'nearest', inline: 'center' }); };
T.forEach((b, i) => { b.addEventListener('click', () => pick(i)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + T.length) % T.length, 1); } }); });
// the kinds: scrolling (or the mouse on a name) opens one after the other
const ix = $('.ix'); if (ix) { const L = $$('.ix-l', ix), A = $$('.ix-n a', ix), n = L.length; let cur = 0, over = -1, raf = 0, on = false;
  const film = (i, go) => { const v = $('video', L[i]); if (!v || calm || (navigator.connection || {}).saveData) return; if (go && v.dataset.later) { v.src = v.dataset.later; delete v.dataset.later; } if (go) v.play().catch(() => { }); else if (v.src) v.pause(); };
  const show = i => { if (i === cur) return; film(cur, 0); cur = i; L.forEach((x, j) => { x.classList.toggle('on', j === i); x.classList.toggle('past', j < i); }); A.forEach((a, j) => a.classList.toggle('on', j === i)); film(i, on); };
  const tick = () => { raf = 0; const b = ix.getBoundingClientRect(), t = Math.min(n - .001, Math.max(0, -b.top / Math.max(1, b.height - innerHeight) * n)), i = Math.floor(t); if (over < 0) show(i); if (!calm) L[cur].style.setProperty('--f', (over < 0 ? t - i : .5).toFixed(3)); };
  addEventListener('scroll', () => { over = -1; if (on && !raf) raf = requestAnimationFrame(tick); }, { passive: true }); new IntersectionObserver(([e]) => { on = e.isIntersecting; film(cur, on); if (on) tick(); }).observe(ix);
  if (matchMedia('(hover:hover)').matches) A.forEach((a, i) => { a.addEventListener('pointerenter', () => { over = i; show(i); }); a.addEventListener('focus', () => { over = i; show(i); }); }); }
