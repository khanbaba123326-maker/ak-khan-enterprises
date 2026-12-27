// Runs on every page: top, menu, search, order button, rails. Bigger parts load only on their own page.
import { $, $$, B, D, R, add, card, data, el, hit, lock, looked, paint, toast, view } from './core.js'; import { rails } from './rails.js';
paint(); addEventListener('storage', paint); addEventListener('pageshow', paint);

// ---------- add to the order ----------
D.addEventListener('click', e => { const b = e.target.closest('.add'); if (!b) return; e.preventDefault(); if (add(b.dataset.add)) { toast('Added to your order'); hit('add', { p: b.dataset.add }); } });

// ---------- top line and wide menu ----------
const hd = $('#hd'), mega = $('#mega'), shade = $('#shade'), links = $$('.nav [data-m]'); let mt, ready;
const home = B.classList.contains('hm'); let y0 = 0; const stay = B.dataset.p === 'product'; const lift = () => { const y = scrollY; hd.classList.toggle('on', stay ? !!$('.wk-b') && $('.wk-b').getBoundingClientRect().top < 70 : y > 40); if (!home && !stay && Math.abs(y - y0) > 6) { B.classList.toggle('free', hd.classList.toggle('up', y > y0 && y > 160 && !hd.classList.contains('open'))); y0 = y; } }; addEventListener('scroll', lift, { passive: true }); lift();
const load = () => ready ||= fetch(`${R}assets/menu.html?v=${B.dataset.v || ''}`).then(r => r.text()).then(t => { mega.innerHTML = t.replaceAll('{r}', R); });
const shut = () => { clearTimeout(mt); hd.classList.remove('open'); shade.classList.remove('on'); links.forEach(a => a.removeAttribute('aria-expanded')); };
function show(k) { clearTimeout(mt); mt = setTimeout(() => load().then(() => { const m = $(`[data-k="${k}"]`, mega); if (!m) return shut(); $$('.m', mega).forEach(x => x.classList.toggle('on', x === m)); links.forEach(a => a.setAttribute('aria-expanded', a.dataset.m === k)); hd.classList.add('open'); shade.classList.add('on'); }).catch(() => { /* the links still work */ }), hd.classList.contains('open') ? 60 : 130); }
if (matchMedia('(hover:hover) and (min-width:1081px)').matches) { links.forEach(a => { a.addEventListener('mouseenter', () => show(a.dataset.m)); }); hd.addEventListener('mouseleave', () => { clearTimeout(mt); mt = setTimeout(shut, 180); }); mega.addEventListener('mouseenter', () => clearTimeout(mt)); $('.ic').addEventListener('mouseenter', shut); $('.logo').addEventListener('mouseenter', shut); }
shade.addEventListener('click', shut);

// ---------- phone menu and search ----------
let back; const panes = {};
async function open(k) {
  shut(); back = D.activeElement; if (!panes[k]) { const p = el('div', 'pane'); p.id = 'pane-' + k; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', k === 'find' ? 'Search' : 'Menu'); B.append(p); panes[k] = p; if (k === 'find') (await import('./find.js')).find(p, close); else { p.innerHTML = await fetch(`${R}assets/panel.html?v=${B.dataset.v || ''}`).then(r => r.text()).then(t => t.replaceAll('{r}', R)).catch(() => `<div class="w pane-h"><a href="${R}categories/drones.html">Products</a></div>`); } p.addEventListener('click', e => { if (e.target.closest('[data-close]')) close(); if (e.target.closest('[data-open]')) { close(); open(e.target.closest('[data-open]').dataset.open); } }); void p.offsetWidth; }
  panes[k].classList.add('on'); lock(true); ($('input', panes[k]) || $('[data-close]', panes[k]))?.focus({ preventScroll: true });
}
function close() { Object.values(panes).forEach(p => p.classList.remove('on')); lock(false); back?.focus?.({ preventScroll: true }); }
D.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b && !b.closest('.pane')) { e.preventDefault(); open(b.dataset.open); } });
D.addEventListener('keydown', e => { if (e.key === 'Escape') { shut(); if ($('.pane.on')) close(); } if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(D.activeElement?.tagName) && !$('.pane.on')) { e.preventDefault(); open('find'); } const p = $('.pane.on'); if (e.key === 'Tab' && p) { const f = $$('a[href],button,input', p).filter(x => x.offsetParent), a = f[0], z = f.at(-1); if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); } } });

// ---------- rails ----------
rails();

// ---------- lately looked at ----------
const seen = $('#seen'); if (seen) { const me = B.dataset.s, a = looked().filter(s => s !== me); if (a.length > 1) data().then(L => { const l = a.map(s => L.by[s]).filter(Boolean); if (l.length < 2) return; $('.rail', seen).innerHTML = l.map(card).join(''); seen.hidden = false; rails(seen); }).catch(() => { /* not needed */ }); }

const SOCIAL = { 'instagram.com': 'Instagram', 'facebook.com': 'Facebook', 'youtube.com': 'YouTube', 'tiktok.com': 'TikTok' };
D.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a) return; if (a.protocol === 'tel:') return hit('call'); if (a.hostname === 'wa.me') return a.id === 'again' ? undefined : hit('whatsapp', B.dataset.s ? { p: B.dataset.s } : undefined); const s = SOCIAL[a.hostname.replace(/^www\./, '')]; if (s) hit('social', { to: s }); }, { capture: true });

// ---------- the valley behind the page: evening turns into night while you go down; at the end the shop's sign stands at the water ----------
{ const vl = $('.vl'), vs = view, nite = $('i', vl), sign = $('b', vl), end = $('.fs'), words = $('.fb'), film = home && $('#film'), open1 = B.classList.contains('nt'), ez = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); }; let q = 0;
  const f = () => { q = 0; const h = D.documentElement.scrollHeight - innerHeight, e = end.getBoundingClientRect().top, w = words.getBoundingClientRect(), H = innerHeight; vs.on = (open1 || e < H * 1.1) && w.bottom - w.height * .72 > 0 && !(film && film.getBoundingClientRect().bottom > H + 2); if (!vs.on) return; vs.wake?.(); vs.n = open1 ? Math.max(ez((scrollY / h - (home ? .55 : .10)) / (home ? .2 : .5)), ez((H * 1.5 - e) / H)) : 1; vs.s = ez((H * .52 - e) / (H * .46)) * ez((w.top - H * .74) / (H * .24)); nite.style.opacity = vs.n; sign.style.opacity = vs.s; };
  addEventListener('scroll', () => { q ||= requestAnimationFrame(f); }, { passive: true }); addEventListener('load', f);
  const still = () => { D.documentElement.classList.remove('w2'); vl.classList.add('on'); vs.fail?.(); }, live = () => import('./valley.js').then(m => m.valley(vl, +(/\bv(\d)\b/.exec(B.className)?.[1] ?? 3), vs, still) || still()).then(f).catch(still);
  if (open1 && !home) addEventListener('load', () => setTimeout(live, 350)); else { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); live(); } }, { rootMargin: '0px 0px 220% 0px' }); o.observe(film || end); } }

// ---------- the top picture comes to life when the page has finished loading ----------
const hx = $('.hx[data-l]'); if (hx) { const go = () => import('./live.js').then(m => m.live(hx)).catch(() => { /* the picture stays */ }); if (D.readyState === 'complete') setTimeout(go, 200); else addEventListener('load', () => setTimeout(go, 200)); }

const own = { home: () => import('./home.js'), list: () => import('./list.js'), product: () => import('./product.js'), order: () => import('./order.js'), search: () => import('./list.js'), compare: () => import('./compare.js') }[B.dataset.p]; own?.();
