// Home: six ranges on one stage, each one a short film. The next one opens out of the triangle in the shop's own logo.
import { $, $$, D, R, calm, clamp, el, film, fine, lean, looked, secs } from './core.js';

const w = $('#worlds');
if (w) {
  const all = $$('.w-i', w), vids = $$('video', w), tabs = $$('[data-go]', w), stop = $('.w-stop', w), REST = 6500, FIRST = 1.2;
  let now = 0, busy = false, on = true, run = !calm, rest = calm || lean, t0 = performance.now(), seen = -1, held = 0;
  // no films for this visitor: every slide shows its best moment as a picture
  const pictures = () => { rest = true; vids.forEach(v => { v.pause(); v.hidden = true; }); $$('source,img', w).forEach(s => { const k = s.srcset ? 'srcset' : 'src'; if (!/-s(-m)?\.jpg/.test(s[k])) s[k] = s[k].replace(/(-m)?\.jpg/, '-s$1.jpg'); }); };
  const play = i => { if (!rest) film(vids[i], on && run).then(ok => { if (ok === false) pictures(); }); };
  // the next film is fetched while this one plays, never more than one ahead
  const warm = i => { i %= all.length; if (all[i].classList.contains('warm')) return; all[i].classList.add('warm'); if (!rest) { vids[i].preload = 'auto'; film(vids[i], false); } };
  function go(i, dir = 1) {
    i = (i + all.length) % all.length; if (i === now || busy) return; busy = true; warm(i);
    const old = now, a = all[old], b = all[i]; tabs.forEach((t, k) => { if (k === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); t.style.setProperty('--k', 0); });
    b.inert = false; a.inert = true; b.style.setProperty('--dir', dir); b.classList.add('in'); a.classList.add('out'); b.getBoundingClientRect(); b.classList.add('on'); now = i; t0 = performance.now(); seen = -1; play(i);
    setTimeout(() => { a.classList.remove('on', 'out', 'in'); b.classList.remove('in'); if (!rest) { vids[old].pause(); vids[old].currentTime = 0; } busy = false; t0 = performance.now(); }, calm ? 20 : 1150);
  }
  tabs.forEach((t, i) => t.addEventListener('click', () => go(i, i > now ? 1 : -1)));
  stop.addEventListener('click', () => { run = !run; stop.setAttribute('aria-label', run ? 'Pause' : 'Play'); w.classList.toggle('still', !run); t0 = performance.now(); play(now); });
  if (!run) { w.classList.add('still'); stop.setAttribute('aria-label', 'Play'); }
  // the first picture already shows the word, so the first film starts from that very moment
  if (rest) pictures(); else { play(0); vids[0].currentTime = FIRST; }
  new IntersectionObserver(e => { on = e[0].isIntersecting; t0 = performance.now(); play(now); }, { threshold: .25 }).observe(w);
  D.addEventListener('visibilitychange', () => { t0 = performance.now(); if (!D.hidden) play(now); });
  matchMedia('(max-aspect-ratio:1/1)').addEventListener('change', () => { if (rest) return; vids.forEach((v, i) => { v.removeAttribute('src'); v.load(); if (i !== now) all[i].classList.remove('warm'); }); play(now); });
  (function clock(t) {
    if (run && on && !busy && !D.hidden) {
      const v = vids[now], moving = !rest && v.duration > 0; if (moving && v.currentTime !== seen) { seen = v.currentTime; t0 = t; }
      const k = moving ? v.currentTime / v.duration : clamp((t - t0) / REST); tabs[now].style.setProperty('--k', k.toFixed(3)); if (k > .3) warm(now + 1);
      if (!held && (k >= .998 || t - t0 > REST)) go(now + 1); // finished, or a film that does not come
    }
    requestAnimationFrame(clock);
  })(t0);
  w.addEventListener('focusin', e => { if (e.target.closest('.w-copy')) held = 1; }); w.addEventListener('focusout', () => { held = 0; });
  let x0 = null, y0; w.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  w.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4) go(now + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }, { passive: true });
}

// back again: the products you looked at, taken from today's list so the price is today's
if (looked().length > 1) (window.requestIdleCallback || setTimeout)(async () => {
  const { data } = await import('./search.js'), by = new Map((await data(R)).map(p => [p.slug, p])), a = looked().map(s => by.get(s)).filter(Boolean).slice(0, 6); if (a.length < 2) return;
  const s = el('section', 'again'), row = el('div', 'again-r'); s.append(el('h2', '', 'You looked at these.'), row);
  a.forEach(p => { const x = el('a'), i = new Image(), t = el('span', '', p.price); x.href = `${R}products/${p.slug}.html`; x.style.setProperty('--tile', p.tile); i.src = R + p.cut; i.alt = ''; i.loading = 'lazy'; t.prepend(el('b', '', p.name)); const f = el('span', 'again-p'); f.append(i); x.append(f, t); row.append(x); }); $('.lead')?.before(s);
}, { timeout: 2500 });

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
