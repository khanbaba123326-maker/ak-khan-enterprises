// Runs before the first picture of every page. The photo you press flies into its product's page, and back into the list.
// The leaving page and the arriving page both call the photo "ak-pic" and its coloured tile "ak-tile"; the browser joins the two.
document.documentElement.className = 'js';
(() => {
  const d = document, h = d.documentElement, P = /products\/([\w-]+)\.html/, slug = u => (P.exec(u) || [])[1], own = slug(location.pathname); let press;
  const box = i => i.closest('.card-pic,.again-p,.shelf-r a,.colour-g a'), seen = i => { const r = (box(i) || i).getBoundingClientRect(); return r.width > 20 && r.bottom > 70 && r.top < innerHeight - 20 && r.right > 20 && r.left < innerWidth - 20; };
  const tile = i => { const t = box(i); return t ? [t, i.getBoundingClientRect().width > 9 && i] : /cut\//.test(i.src) ? [0, i] : [i]; }; // a photo that has not come yet has no size
  const page = () => { const s = d.querySelector('.ph'); return s && s.getBoundingClientRect().bottom > innerHeight * .4 && [s, d.querySelector('.ph.stage .ph-pic img')]; };
  const join = (v, x) => { if (!x) return; const n = f => x.forEach((e, k) => { if (e) e.style.viewTransitionName = f ? k ? 'ak-pic' : 'ak-tile' : ''; }), off = () => { n(0); h.classList.remove('went'); }; n(1); v.finished.then(off, off); };
  d.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href*="products/"]'), i = a && a.querySelector('img'); press = i && [slug(a.href), i]; }, true);
  addEventListener('pageswap', e => {
    const v = e.viewTransition, to = v && e.activation && slug(e.activation.entry.url); let s = '', x; if (!v) return;
    if (to && press && press[0] === to && seen(press[1])) { s = to; x = tile(press[1]); } else if (own && !to && (x = page())) s = own;
    try { sessionStorage.setItem('akFly', s); if (!own) sessionStorage.setItem('akAt', location.pathname + ' ' + scrollY); } catch (_) { /* private window */ } join(v, x);
  });
  addEventListener('pagereveal', e => {
    const v = e.viewTransition; let s = '', x, at = ''; try { s = sessionStorage.getItem('akFly'); at = sessionStorage.getItem('akAt') || ''; sessionStorage.removeItem('akFly'); } catch (_) { /* private window */ } if (!v || !s) return;
    if (own === s) { x = page(); const i = x && x[1]; if (i && !i.complete) { i.style.background = `url(${i.src.replace('/cut/', '/cut/s/')}) center/contain no-repeat`; i.addEventListener('load', () => { i.style.background = ''; }, { once: true }); } h.classList.add('came'); }
    else {
      // a list the browser had to load again starts at its top: go to where the visitor was, a moment before the browser does it itself
      const [f, y] = at.split(' '), t = (performance.getEntriesByType('navigation')[0] || {}).type; if (t === 'back_forward' && !scrollY && f === location.pathname) scrollTo({ top: +y, behavior: 'instant' });
      const i = [...d.querySelectorAll(`a[href*="products/${s}.html"] img`)].find(seen); x = i && tile(i); h.classList.add('went');
    }
    join(v, x);
  });
})();
