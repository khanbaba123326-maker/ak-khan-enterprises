// Product pages: tilt with the mouse, hours ring, recorder wall, true-size screens, feature photos, photo zoom.
import { $, $$, calm, clamp, D, el, film, fine, lenis, looked, R, secs } from './core.js';

{ const s = document.body.classList.contains('p-product') && document.querySelector('[data-order]')?.dataset.order; if (s) looked(s); }

const ph = $('.ph');
if (ph && fine && !calm) {
  let x = 0, y = 0, X = 0, Y = 0, run = 0;
  const step = () => { x += (X - x) * .07; y += (Y - y) * .07; ph.style.setProperty('--mx', x.toFixed(3)); ph.style.setProperty('--my', y.toFixed(3)); run = Math.abs(X - x) + Math.abs(Y - y) > .004 ? requestAnimationFrame(step) : 0; };
  ph.addEventListener('pointermove', e => { X = e.clientX / innerWidth * 2 - 1; Y = e.clientY / innerHeight * 2 - 1; run ||= requestAnimationFrame(step); });
}
$$('.ph video[data-film]').forEach(v => new IntersectionObserver(e => film(v, e[0].isIntersecting)).observe(v));

for (const s of secs) {
  if (s.el.classList.contains('hours')) {
    const b = $('[data-to]', s.el), to = +b.dataset.to, c = $('.b', s.el), n = +c.getAttribute('pathLength');
    s.run = p => { const k = calm ? 1 : clamp(p * 1.35 + .02), on = Math.round(n * k), v = to * k; b.textContent = to % 1 ? v.toFixed(1) : Math.round(v); c.style.strokeDasharray = on ? '.3 .7 '.repeat(on) + `0 ${n}` : `0 ${n}`; };
    s.run(Math.max(0, s.p));
  }
  if (s.el.classList.contains('night')) {
    const v = +s.el.dataset.range, ir = $('.night-ir', s.el), marks = $$('[data-d]', s.el), ease = x => x * x * (3 - 2 * x);
    const near = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; s.el.classList.add('near'); near.disconnect(); }, { rootMargin: '130%' }); near.observe(s.el);
    s.run = p => {
      const k = calm ? 1 : ease(clamp(p / .42)), d = v * (calm ? 1 : ease(clamp((p - .34) / .46))); s.el.style.setProperty('--k', k.toFixed(3));
      const q = Array.from({ length: 41 }, (_, i) => { const a = Math.PI * i / 40, x = d * Math.cos(a), z = d * Math.sin(a); return `${(50 + 155.25 * x / (160 - z)).toFixed(2)}% ${(16550 / (160 - z) - 53.4).toFixed(2)}%`; });
      ir.style.clipPath = `polygon(0 0,100% 0,100% 50%,${q.join(',')},0 50%)`; ir.style.opacity = clamp(d / v * 3).toFixed(3); marks.forEach(m => m.classList.toggle('on', d >= m.dataset.d - .2));
    }; s.run(Math.max(0, s.p));
  }
  if (s.el.classList.contains('wall')) {
    const g = $('.wall-grid', s.el), n = +g.dataset.n, b = $('[data-to]', s.el), a = [];
    for (let i = 0; i < n; i++) { const t = D.createElement('i'), k = (i * 5 + (i / 12 | 0) * 7) % 12; t.style.setProperty('--x', k % 4 * 33.333 + '%'); t.style.setProperty('--y', (k / 4 | 0) * 50 + '%'); g.append(t); a.push(t); }
    const near = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; g.style.setProperty('--s', `url("${new URL(R + 'assets/views.jpg', location.href)}")`); near.disconnect(); }, { rootMargin: '120%' }); near.observe(s.el);
    let was = -1; s.run = p => { const on = calm ? n : Math.round(clamp(p * 1.3 + 1 / n) * n); if (on === was) return; was = on; b.textContent = on; a.forEach((t, i) => t.classList.toggle('on', i < on)); }; s.run(Math.max(0, s.p));
  }
}
for (const z of $$('.size')) {
  const bs = $$('.seg button', z);
  bs.forEach(b => b.addEventListener('click', () => {
    const d = b.dataset.d; bs.forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.size-t', z).forEach(t => { t.hidden = t.dataset.d !== d; });
    $$('.size-o', z).forEach(o => { o.classList.toggle('on', o.dataset.d === d); if (o.dataset.d === d) $('.size-tv', z).style.setProperty('--w', o.style.getPropertyValue('--w')); });
    $$('.size-tv [data-d]', z).forEach(i => i.classList.toggle('on', i.dataset.d === d));
  }));
}

const arts = $$('.story article'), pics = $$('.story-pic');
if (arts.length) { const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) pics.forEach((p, i) => p.classList.toggle('on', i === +e.target.dataset.i)); }), { rootMargin: '-46% 0px -46% 0px' }); arts.forEach(a => o.observe(a)); }

const table = $('.spec-table');
if (table && table.rows.length > 14) {
  const more = [...table.rows].slice(12), b = el('button', 'b b2 more-b', `Show all ${table.rows.length} specifications`); b.type = 'button'; more.forEach(r => { r.hidden = true; }); table.after(b);
  b.onclick = () => { more.forEach(r => { r.hidden = false; }); b.remove(); };
}

for (const g of $$('[data-gallery]')) {
  let box, moved = false; const links = $$('a', g);
  g.addEventListener('click', async e => {
    const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); if (moved) return;
    if (!box) {
      const { default: PS } = await import('photoswipe');
      if (!$('#pswp-css')) { const l = el('link'); l.id = 'pswp-css'; l.rel = 'stylesheet'; l.href = R + 'assets/photoswipe.css'; const ready = new Promise(ok => { l.onload = l.onerror = ok; }); D.head.append(l); await ready; }
      box = i => { const p = new PS({ dataSource: links.map(x => ({ src: x.href, width: +x.dataset.pswpWidth, height: +x.dataset.pswpHeight, alt: $('img', x).alt, msrc: $('img', x).currentSrc, element: x })), index: i, bgOpacity: 1, wheelToZoom: true, showHideAnimationType: calm ? 'none' : 'zoom' }); p.addFilter('thumbEl', (t, d) => $('img', d.element) || t); p.on('openingAnimationStart', () => lenis?.stop()); p.on('destroy', () => lenis?.start()); p.init(); };
    }
    box(links.indexOf(a));
  });
  if (fine) {
    let x0, s0, on = false;
    g.addEventListener('pointerdown', e => { if (e.button) return; on = true; moved = false; x0 = e.clientX; s0 = g.scrollLeft; });
    addEventListener('pointermove', e => { if (!on) return; const d = e.clientX - x0; if (Math.abs(d) > 6) { moved = true; g.classList.add('drag'); g.scrollLeft = s0 - d; } });
    addEventListener('pointerup', () => { on = false; g.classList.remove('drag'); }); g.addEventListener('dragstart', e => e.preventDefault());
  }
}
const me = $('.pod .me'); if (me) { const r = me.closest('.pod-row'); if (r.scrollWidth > r.clientWidth) r.scrollLeft = me.offsetLeft - (r.clientWidth - me.offsetWidth) / 2; }
