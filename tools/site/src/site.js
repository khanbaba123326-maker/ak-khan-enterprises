// AK Khan Enterprises. Top bar, menus, search, order buttons and film pop-ups. Page-only parts load when a page needs them.
// Built with open libraries from GitHub: Lenis (smooth scroll), PhotoSwipe (photo zoom), Fuse.js (search).
import { $, $$, B, D, R, add, calm, clamp, fine, has, lock, tick } from './core.js';
import { hit } from './count.js';

// ---------- order, compare and film buttons ----------
let toast, timer;
function say(s) {
  if (!toast) { toast = D.createElement('div'); toast.className = 'toast'; toast.setAttribute('role', 'status'); B.append(toast); }
  const c = $(`.card[data-slug="${s}"]`), name = c ? $('h3', c).textContent : $('.pbar strong')?.textContent || 'Product';
  toast.innerHTML = `<img src="${R}assets/cut/s/${s}.webp" alt=""><p><b></b><span>Added to your order</span></p><a href="${R}order.html">View order</a>`; $('b', toast).textContent = name;
  toast.getBoundingClientRect(); toast.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => toast.classList.remove('on'), 4600);
}
function popFilm(id, t) {
  const d = D.createElement('dialog'), x = D.createElement('button'), f = D.createElement('iframe'); d.className = 'film-box'; x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'Close film');
  f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.title = t || 'Film'; f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`; d.append(x, f); B.append(d); d.showModal(); lock(true);
  d.addEventListener('click', e => { if (e.target === d || e.target === x) d.close(); }); d.addEventListener('close', () => { lock(false); d.remove(); });
}
D.addEventListener('click', e => {
  const a = e.target.closest('[data-add]');
  if (a) { hit('add', { p: a.dataset.add }); if (add(a.dataset.add)) say(a.dataset.add); else location.href = R + 'order.html'; return; }
  const c = e.target.closest('[data-compare]');
  if (c) { let l = []; try { l = JSON.parse(localStorage.getItem('akCompare') || '[]'); } catch { l = []; } l = [c.dataset.compare, ...l.filter(s => s !== c.dataset.compare)].slice(0, 3); try { localStorage.setItem('akCompare', JSON.stringify(l)); } catch { /* private window */ } location.href = R + 'compare.html'; return; }
  const y = e.target.closest('[data-yt]'); if (y) { hit('film', { t: y.dataset.title }); popFilm(y.dataset.yt, y.dataset.title); return; }
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const o = e.target.closest('[data-order]'); if (o) { if (!has(o.dataset.order)) hit('add', { p: o.dataset.order }); if (has(o.dataset.order) || add(o.dataset.order)) { e.preventDefault(); location.href = R + 'order.html'; } }
});

// ---------- top bar ----------
const top = $('#top'), menu = $('#menu'), mb = $('.t-menu'), pbar = $('#pbar'); let last = 0, mega, closing;
function shut() { if (menu.hidden) return; menu.hidden = true; top.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); mb.setAttribute('aria-label', 'Menu'); lock(false); }
mb.addEventListener('click', () => { if (!menu.hidden) return shut(); menu.hidden = false; top.classList.remove('up'); top.classList.add('open'); mb.setAttribute('aria-expanded', 'true'); mb.setAttribute('aria-label', 'Close menu'); lock(true); });
addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
if (fine) {
  const load = () => mega ||= fetch(R + 'assets/menu.txt').then(r => r.ok ? r.text() : '').then(t => {
    const m = D.createElement('div'); m.className = 'mega'; m.innerHTML = t.replaceAll('%R%', R); top.append(m); m.addEventListener('pointerenter', () => clearTimeout(closing)); m.addEventListener('pointerleave', hide); return m;
  }).catch(() => null);
  const off = async () => { const m = await mega; m?.classList.remove('on'); $$('.nav a').forEach(x => x.classList.remove('on')); if (menu.hidden) top.classList.remove('open'); };
  function hide() { clearTimeout(closing); closing = setTimeout(off, 170); }
  const show = async k => { clearTimeout(closing); const m = await load(); if (!m || !$(`.mg[data-k="${k}"]`, m)) return; $$('.mg', m).forEach(x => x.classList.toggle('on', x.dataset.k === k)); $$('.nav a').forEach(x => x.classList.toggle('on', x.dataset.mega === k)); m.classList.add('on'); top.classList.add('open'); };
  let wait;
  $$('.nav a').forEach(a => { a.addEventListener('pointerenter', () => { clearTimeout(wait); wait = setTimeout(() => show(a.dataset.mega), top.classList.contains('open') ? 20 : 120); }); a.addEventListener('pointerleave', () => { clearTimeout(wait); hide(); }); });
  (window.requestIdleCallback || setTimeout)(() => load(), { timeout: 4000 }); addEventListener('keydown', e => { if (e.key === 'Escape') off(); });
}
$$('[data-search]').forEach(a => a.addEventListener('click', async e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); shut(); try { (await import('./search.js')).open(R, lock); } catch { location.href = a.href; } }));
tick.push((y, h) => {
  if (menu.hidden && !top.classList.contains('open')) { top.classList.toggle('solid', y > 24); if (Math.abs(y - last) > 6) { top.classList.toggle('up', y > last && y > 260 || !!pbar && y > h * .72); last = y; } }
  if (pbar) { const on = y > h * .72; if (on !== pbar.classList.contains('on')) { pbar.classList.toggle('on', on); pbar.inert = !on; B.classList.toggle('has-pbar', on); } }
});

// ---------- numbers that count up once ----------
const nf = n => n.toLocaleString('en-US');
if (!calm) {
  const cu = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cu.unobserve(e.target); const n = e.target, to = +n.dataset.to, dec = to % 1 ? 1 : 0; let t0;
    const go = t => { t0 ??= t; const k = clamp((t - t0) / 1300), v = to * (1 - (1 - k) ** 4); n.textContent = k < 1 ? dec ? v.toFixed(1) : nf(Math.round(v)) : nf(to); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go);
  }), { rootMargin: '0px 0px -10% 0px' });
  $$('[data-to]').forEach(e => { if (!e.closest('.hours,.wall')) cu.observe(e); });
}

// ---------- parts used on some pages only ----------
if (B.classList.contains('p-product') || $('.size,.hours,.wall,[data-gallery],.ph video')) import('./product.js');
if (B.classList.contains('p-home') || $('.names [data-cut]')) import('./home.js');
if ($('#grid')) import('./listing.js');
if ($('#order')) import('./order.js');
if ($('#cmp')) import('./compare.js');
if ($('#searchPage')) import('./search.js').then(m => m.page(R));
$$('.film-list [data-yt] img').forEach(i => { const f = () => { i.src = i.src.replace('maxresdefault', 'hqdefault'); }; i.addEventListener('error', f, { once: true }); });

// the photo you press becomes the photo on the next page
if ('onpagereveal' in window && !calm) {
  D.addEventListener('click', e => { const a = e.target.closest('.card-a,.pod a,.mg-p a'), i = a && $('img', a); if (!i) return; $$('img').forEach(x => { if (x.style.viewTransitionName) x.style.viewTransitionName = ''; }); i.style.viewTransitionName = 'product'; });
  const hp = $('.ph-pic img'); if (hp) hp.style.viewTransitionName = 'product';
}
