// Runs on every page: top, menu, search, order button, rails. Bigger parts load only on their own page.
import { $, $$, B, D, R, add, card, data, el, hit, lock, looked, paint, toast } from './core.js'; import { rails } from './rails.js';
import { apply } from './live.js'; apply().catch(() => { /* the printed page stands */ }); paint(); addEventListener('storage', paint); addEventListener('pageshow', paint);

// ---------- add to the order ----------
D.addEventListener('click', e => { const b = e.target.closest('.add'); if (!b) return; e.preventDefault(); if (add(b.dataset.add)) { toast('Added to your order'); hit('add', { p: b.dataset.add }); } });

// ---------- top line and wide menu ----------
const hd = $('#hd'), mega = $('#mega'), shade = $('#shade'), links = $$('.nav [data-m]'); let mt, ready;
// over a full picture the top line is only its words; between text it gets a ground of its own, and it steps aside while you read on
const full = $$('.one,.fl,.st,.f,.vw,.sc,.tg,.gf,.ix,.ln,.lt:not(.low),.en'); let y0 = scrollY; const lift = () => { const y = scrollY, h = hd.offsetHeight, over = full.some(e => { const r = e.getBoundingClientRect(); return r.top < h * .6 && r.bottom > h * .6; }), stay = $$('.one,.fl,.ix').some(e => { const r = e.getBoundingClientRect(); return r.top < h && r.bottom > innerHeight * .5; }); if (Math.abs(y - y0) > 5) { hd.classList.toggle('up', y > y0 && y > 140 && !stay && !hd.classList.contains('open')); y0 = y; } hd.classList.toggle('sol', !over && y > 6); B.classList.toggle('shown', !hd.classList.contains('up')); }; addEventListener('scroll', lift, { passive: true }); lift();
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

// ---------- the small WhatsApp button, once the first picture has passed ----------
const wf = $('.wf'); if (wf) { const ft = $('footer'), f = () => { const one = $('.one'), ix = $('.ix'), b = ix && ix.getBoundingClientRect(), past = one ? one.getBoundingClientRect().bottom < innerHeight * .5 : scrollY > innerHeight * .4 || !full.length; wf.classList.toggle('on', past && !(b && b.top < innerHeight * .6 && b.bottom > innerHeight * .7) && !(ft && ft.getBoundingClientRect().top < innerHeight - 40)); }; addEventListener('scroll', f, { passive: true }); f(); }

// ---------- rails ----------
rails();

// ---------- lately looked at ----------
const seen = $('#seen'); if (seen) { const me = B.dataset.s, a = looked().filter(s => s !== me); if (a.length > 1) data().then(L => { const l = a.map(s => L.by[s]).filter(Boolean); if (l.length < 2) return; $('.rail', seen).innerHTML = l.map(card).join(''); seen.hidden = false; rails(seen); }).catch(() => { /* not needed */ }); }

const SOCIAL = { 'instagram.com': 'Instagram', 'facebook.com': 'Facebook', 'youtube.com': 'YouTube', 'tiktok.com': 'TikTok' };
D.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a) return; if (a.protocol === 'tel:') return hit('call'); if (a.hostname === 'wa.me') return a.id === 'again' ? undefined : hit('whatsapp', B.dataset.s ? { p: B.dataset.s } : undefined); const s = SOCIAL[a.hostname.replace(/^www\./, '')]; if (s) hit('social', { to: s }); }, { capture: true });

const own = { home: () => import('./home.js'), list: () => import('./list.js'), product: () => import('./product.js'), fresh: () => import('./fresh.js'), order: () => import('./order.js'), search: () => import('./list.js'), compare: () => import('./compare.js') }[B.dataset.p]; own?.();
