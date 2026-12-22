// Shared by every page: helpers, the order bag, smooth scroll, and the one loop that ties sections to the scroll.
export const D = document, B = D.body, R = B.dataset.root || '';
export const $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)];
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), H = () => innerHeight;
export const el = (t, c, x) => { const n = D.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };

// ---------- order bag (same store as before, so nobody loses an order) ----------
const KEY = 'akBag';
export function read() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]').filter(x => x && /^[a-z0-9-]{2,90}$/.test(x.s) && x.q >= 1).map(x => ({ s: x.s, q: Math.min(99, Math.floor(x.q)) })); } catch { return []; }
}
export function write(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { return false; } paint(); return true; }
export const has = s => read().some(x => x.s === s), count = () => read().reduce((n, x) => n + x.q, 0);
export function add(s, q = 1) { const a = read(), f = a.find(x => x.s === s); if (f) f.q = Math.min(99, f.q + q); else a.push({ s, q }); return write(a); }
// ---------- products this visitor looked at, newest first ----------
export function looked(s) {
  let a = []; try { a = JSON.parse(localStorage.getItem('akSeen') || '[]').filter(x => /^[a-z0-9-]{2,90}$/.test(x)); } catch { a = []; }
  if (s) { a = [s, ...a.filter(x => x !== s)].slice(0, 7); try { localStorage.setItem('akSeen', JSON.stringify(a)); } catch { /* private window */ } } return a;
}
window.AKBag = { read, write, add, has, count };
export function paint() {
  const n = count();
  $$('.bag').forEach(b => { $('.bag-n', b).textContent = !n ? '' : n > 99 ? '99+' : n; b.setAttribute('aria-label', n ? `Your order, ${n} product${n === 1 ? '' : 's'}` : 'Your order, empty'); });
  $$('.add').forEach(b => b.classList.toggle('on', has(b.dataset.add)));
}
paint(); addEventListener('storage', e => { if (e.key === KEY) paint(); }); addEventListener('pageshow', paint);

// ---------- smooth scroll with a mouse; touch keeps its own ----------
export let lenis;
if (fine && !calm) import('lenis').then(({ default: Lenis }) => { lenis = new Lenis({ lerp: .12, anchors: true }); D.documentElement.classList.add('lenis'); if (D.documentElement.classList.contains('lock')) lenis.stop(); }).catch(() => { /* the browser scrolls by itself */ });
export function lock(on) { D.documentElement.classList.toggle('lock', on); if (on) lenis?.stop(); else lenis?.start(); }

// ---------- every [data-p] section gets --p from 0 to 1 as it passes the screen ----------
export const secs = $$('[data-p]').map(e => ({ el: e, m: e.dataset.p, p: -1, on: false })), tick = [];
const seen = new IntersectionObserver(es => es.forEach(e => { secs.find(x => x.el === e.target).on = e.isIntersecting; }), { rootMargin: '20% 0px' }); secs.forEach(s => seen.observe(s.el));
function place(s, h) {
  const r = s.el.getBoundingClientRect(); let p;
  if (s.m === 'out') p = -r.top / r.height;
  else if (s.m === 'stick') p = -r.top / Math.max(1, r.height - h);
  else if (s.m === 'through') p = (h - r.top) / (h + r.height);
  else if (s.m === 'read') p = (h * .86 - r.top) / (r.height + h * .42);
  else p = (h - r.top) / Math.min(h, r.height || 1) - .15;
  p = clamp(p); if (Math.abs(p - s.p) < .0008) return;
  s.p = p; s.el.style.setProperty('--p', p.toFixed(4)); s.run?.(p);
}
export function frame() { const h = H(); for (const s of secs) if (s.on || s.p < 0) place(s, h); const y = scrollY; for (const f of tick) f(y, h); }
function loop(t) { lenis?.raf(t); frame(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

export const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
$$('[data-in],.pod').forEach(e => io.observe(e));

// Films are small and load only when they are shown. Nobody on a slow or metered line has to load one.
export const lean = !!navigator.connection?.saveData || /2g|3g/.test(navigator.connection?.effectiveType || '');
export function film(v, play = true) {
  if (!v.src) { v.src = `${R}assets/film/${v.dataset.film}${matchMedia('up' in v.dataset ? '(max-aspect-ratio:1/1)' : '(max-width:760px)').matches ? '-m' : ''}.mp4`; v.muted = true; }
  if (!play || calm || lean) { v.pause(); return Promise.resolve(null); }
  return v.play().then(() => true, e => e.name === 'NotAllowedError' ? false : null);
}
