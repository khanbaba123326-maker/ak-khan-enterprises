// Home: six ranges on one stage. The next one opens out of the triangle in the shop's own logo.
import { $, $$, D, R, calm, clamp, film, fine, secs } from './core.js';

const w = $('#worlds');
if (w) {
  const all = $$('.w-i', w), tabs = $$('[data-go]', w), stop = $('.w-stop', w), DUR = 6500, set = () => { B.dataset.tone = all[now].dataset.t; };
  const B = D.body; let now = 0, busy = false, on = true, run = !calm, t0 = performance.now(), held = 0;
  const vid = i => $('video', all[i]);
  function go(i, dir = 1) {
    i = (i + all.length) % all.length; if (i === now || busy) return; busy = true;
    const a = all[now], b = all[i]; tabs.forEach((t, k) => { if (k === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); t.style.setProperty('--k', 0); });
    b.inert = false; a.inert = true; b.style.setProperty('--dir', dir); b.classList.remove('gone'); b.classList.add('in'); a.classList.add('out'); if (vid(i)) film(vid(i), on);
    b.getBoundingClientRect(); b.classList.add('on'); now = i; t0 = performance.now(); setTimeout(set, calm ? 0 : 420); warm(i + 1);
    setTimeout(() => { a.classList.remove('on', 'out', 'in'); b.classList.remove('in'); if (vid(all.indexOf(a))) vid(all.indexOf(a)).pause(); busy = false; }, calm ? 20 : 1150);
  }
  const warm = i => { const m = $('.w-pic img', all[i % all.length]); if (m) m.loading = 'eager'; };
  tabs.forEach((t, i) => t.addEventListener('click', () => go(i, i > now ? 1 : -1)));
  stop.addEventListener('click', () => { run = !run; stop.setAttribute('aria-label', run ? 'Pause' : 'Play'); w.classList.toggle('still', !run); t0 = performance.now(); const v = vid(now); if (v) { if (run) film(v); else v.pause(); } });
  if (!run) { w.classList.add('still'); stop.setAttribute('aria-label', 'Play'); }
  new IntersectionObserver(e => { on = e[0].isIntersecting; t0 = performance.now(); const v = vid(now); if (v) film(v, on && run); }, { threshold: .25 }).observe(w);
  D.addEventListener('visibilitychange', () => { t0 = performance.now(); });
  (function clock(t) { if (run && on && !busy && !D.hidden && !held) { const k = clamp((t - t0) / DUR); tabs[now].style.setProperty('--k', k.toFixed(3)); if (k >= 1) go(now + 1); } else if (held) t0 = t; requestAnimationFrame(clock); })(t0);
  w.addEventListener('focusin', e => { if (e.target.closest('.w-copy')) held = 1; }); w.addEventListener('focusout', () => { held = 0; });
  let x0 = null, y0; w.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  w.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4) go(now + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }, { passive: true });
  if (fine && !calm) { let X = 0, Y = 0, x = 0, y = 0; w.addEventListener('pointermove', e => { X = e.clientX / innerWidth * 2 - 1; Y = e.clientY / innerHeight * 2 - 1; }); (function m() { if (on) { x += (X - x) * .06; y += (Y - y) * .06; w.style.setProperty('--mx', x.toFixed(3)); w.style.setProperty('--my', y.toFixed(3)); } requestAnimationFrame(m); })(); }
  set(); setTimeout(() => warm(1), 1200);
}

// the row of drones slides sideways while you scroll down
const sky = secs.find(s => s.el.classList.contains('sky'));
if (sky) {
  const row = $('.sky-row', sky.el), wide = matchMedia('(min-width:900px) and (hover:hover)');
  const fit = () => { const far = Math.max(0, row.scrollWidth - innerWidth); sky.el.style.height = wide.matches && !calm ? `${innerHeight + far}px` : ''; sky.far = wide.matches && !calm ? far : 0; row.style.transform = ''; sky.p = -1; };
  sky.run = p => { if (sky.far) row.style.transform = `translate3d(${(-p * sky.far).toFixed(1)}px,0,0)`; }; fit(); addEventListener('resize', fit);
  row.addEventListener('focusin', e => { const i = e.target.closest('.sky-i'); if (sky.far && i) scrollTo(0, sky.el.offsetTop + clamp(i.offsetLeft / sky.far) * sky.far); });
}

// brand names: the brand's product follows the pointer
if (fine) for (const n of $$('.names')) {
  const links = $$('[data-cut]', n); if (!links.length) continue; const i = new Image(); i.className = 'names-pic'; i.alt = ''; n.append(i); let x = 0, y = 0, X = 0, Y = 0, live = 0;
  const step = () => { x += (X - x) * .14; y += (Y - y) * .14; i.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`; live = n.classList.contains('hot') ? requestAnimationFrame(step) : 0; };
  n.addEventListener('pointermove', e => { const r = n.getBoundingClientRect(); X = e.clientX - r.left; Y = e.clientY - r.top; });
  links.forEach(a => { a.addEventListener('pointerenter', () => { i.src = R + a.dataset.cut; n.classList.add('hot'); if (!live) { x = X; y = Y; live = requestAnimationFrame(step); } }); a.addEventListener('pointerleave', () => n.classList.remove('hot')); });
}
