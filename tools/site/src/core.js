// Shared helpers and the order bag. The bag lives only in the visitor's own browser (same place as before, so nobody loses an order).
import { called } from './name.js';
export const D = document, B = D.body, R = B.dataset.r || '', $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)];
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// a phone is a window: tilting it moves the view a little (an iPhone would have to ask first, there it stays as it is)
export function tilt(set) { if (calm || !window.DeviceOrientationEvent || DeviceOrientationEvent.requestPermission || !matchMedia('(pointer:coarse)').matches) return; let a, b, g0, b0; const c = v => Math.max(-1, Math.min(1, v)); addEventListener('deviceorientation', e => { if (e.gamma == null) return; const q = screen.orientation?.angle || 0, g = q === 90 ? e.beta : q === 270 ? -e.beta : e.gamma, h = q === 90 ? -e.gamma : q === 270 ? e.gamma : e.beta; if (a === undefined || Math.abs(g - a) > 35 || Math.abs(h - b) > 35) { g0 = g; b0 = h; } a = g; b = h; g0 += (g - g0) * .010; b0 += (h - b0) * .010; set(c((g - g0) / 17), c((h - b0) / 17)); }, { passive: true }); }
export const el = (t, c, h) => { const n = D.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; };
export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), rs = n => 'Rs ' + n.toLocaleString('en-US');
const KEY = 'akBag', OK = /^[a-z0-9-]{2,90}$/;
export function read() { try { return JSON.parse(localStorage.getItem(KEY) || '[]').filter(x => x && OK.test(x.s) && x.q >= 1).map(x => ({ s: x.s, q: Math.min(99, Math.floor(x.q)), ...(x.z ? { z: +x.z } : {}) })); } catch { return []; } }
export function write(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { return false; } paint(); return true; }
export const has = s => read().some(x => x.s === s), count = () => read().reduce((n, x) => n + x.q, 0);
export function add(s, q = 1, z) { const a = read(), f = a.find(x => x.s === s && (x.z || 0) === (z || 0)); if (f) f.q = Math.min(99, f.q + q); else a.push({ s, q, ...(z ? { z } : {}) }); return write(a); }
export function looked(s) { let a = []; try { a = JSON.parse(localStorage.getItem('akSeen') || '[]').filter(x => OK.test(x)); } catch { a = []; } if (s) { a = [s, ...a.filter(x => x !== s)].slice(0, 9); try { localStorage.setItem('akSeen', JSON.stringify(a)); } catch { /* private window */ } } return a; }
export function paint() { const n = count(); $$('.bag').forEach(b => { $('.bag-n', b).textContent = n ? (n > 99 ? '99+' : n) : ''; b.setAttribute('aria-label', n ? `Your order, ${n} product${n === 1 ? '' : 's'}` : 'Your order, empty'); }); $$('.add').forEach(b => b.classList.toggle('on', has(b.dataset.add))); }
let tm; export function toast(t) { const e = $('#toast'); if (!e) return; $('span', e).textContent = t; e.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => e.classList.remove('on'), 3600); }
// what the page tells the living valley behind it, see valley.js
export const view = { n: 0, s: 0, on: B.classList.contains('nt') && !B.classList.contains('hm'), dim: B.classList.contains('quiet') };
export const lock = on => D.documentElement.classList.toggle('lock', on);

// ---------- counting: no names, no cookies, nothing people type about themselves ----------
let wait = [];
export function hit(name, data) { try { if (window.umami) window.umami.track(name, data); else wait?.push([name, data]); } catch { /* counting never stops the shop */ } }
addEventListener('load', () => { const w = wait; wait = null; w.forEach(x => window.umami && hit(...x)); });

// ---------- the list of all products, loaded once when it is needed ----------
let all; const V = new URL(import.meta.url).searchParams.get('v') || '';
export const data = () => all ||= fetch(`${R}assets/products.json?v=${V || B.dataset.v || ''}`).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(j => { const L = j.i.map(([s, n, b, c, g, t, p, v, k]) => ({ s, n, b, c, g, t, p, v, k, bn: j.b[b], gn: j.g[g], cn: j.c[c] })); L.by = Object.fromEntries(L.map(x => [x.s, x])); L.meta = j; return L; });
const WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#wa"/></svg>', plus = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>', ok = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.600 4.600 4.600L19.400 7"/></svg>';
export const card = p => `<article class="c c-w"><a class="c-i" href="${R}products/${p.s}.html" tabindex="-1" aria-hidden="true"><img src="${R}img/t/${p.s}.webp" alt="" loading="lazy" decoding="async"></a><button class="add${has(p.s) ? ' on' : ''}" type="button" data-add="${p.s}" aria-label="Add ${esc(p.n)} to your order"><span class="pl2">${plus}</span><span class="ok">${ok}</span></button><span class="c-b">${p.bn}</span><h3 class="c-n"><a href="${R}products/${p.s}.html">${esc(called(p.n, p.t).h)}</a></h3><span class="c-t">${esc(called(p.n, p.t).c || p.t)}</span>${p.p ? `<span class="c-p">${p.v ? '<small>From</small> ' : ''}${rs(p.p)}${p.k && !p.v ? `<small class="kt">${esc(p.k)}</small>` : ''}</span>` : `<span class="c-p ask">${WA}Ask for the price</span>`}</article>`;
