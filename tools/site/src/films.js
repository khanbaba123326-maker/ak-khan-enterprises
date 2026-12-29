// Films load just before they are seen and play only while they are seen. Words come in softly.
import { $$, calm } from './core.js';
export function films(root = document) {
  const V = $$('video[data-src]', root), thrift = (navigator.connection || {}).saveData, tall = innerWidth < innerHeight * .75; if (calm || thrift) return;
  const near = new IntersectionObserver(E => E.forEach(e => { if (!e.isIntersecting) return; const v = e.target; v.src = (tall && v.dataset.m) || v.dataset.src; v.load(); near.unobserve(v); seen.observe(v); }), { rootMargin: '120% 0px' }), seen = new IntersectionObserver(E => E.forEach(e => { if (e.isIntersecting) e.target.play().catch(() => { }); else e.target.pause(); }), { threshold: .12 }); V.forEach(v => near.observe(v));
}
export function soft(sel) { const L = $$(sel); if (calm) return L.forEach(e => e.classList.add('in')); const o = new IntersectionObserver(E => E.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); } }), { rootMargin: '0px 0px -7% 0px', threshold: .08 }); L.forEach(e => o.observe(e)); }
