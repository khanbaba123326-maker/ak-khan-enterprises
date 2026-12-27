// The middle of the home page is one place, not a stack of boxes: behind it lies the living valley. First you walk along the shore past the ten kinds of products while the sun goes down,
// then the products themselves stand at the same water with their prices, and the evening turns blue. Everything stands in the same light, in the same waves.
import { $, $$, B, D, el } from './core.js'; import { CH, cl, mix, s5, ss } from './lake.js';
// the hour along the way: 0 to 1 the kinds, 1 to 2 the products
const WAY = [[0, 0], [.30, 0], [.44, 4], [.68, 4], [.84, 3], [1.5, 3], [2, 1]];
const hour = u => { let i = 0; while (i < WAY.length - 2 && WAY[i + 1][0] <= u) i++; const [p, a] = WAY[i], [q, b] = WAY[i + 1]; return { a, b, m: a === b ? 0 : ss(p, q, u) }; };

const STEP = .32;   // so much of the screen from one kind to the next

export function shore(st, { small, to }) {
  const gl = $('.gl'), box = $('.gl-s', gl), kinds = $$('.gc0', gl).map(a => { const [src, g, e, u] = JSON.parse(a.dataset.o); return { a, src: `img/${src}.webp`, g, e, u }; }), n = kinds.length, sp = $('.sp0'), sb = $('.sp-s', sp), tall = () => innerHeight > innerWidth;
  B.classList.add('lv'); gl.style.setProperty('--k', n - 1);
  // the names of all kinds in one line; a press walks there
  const nav = el('div', 'gl-n'), go = i => to(gl.getBoundingClientRect().top + scrollY + innerHeight * (.05 + STEP * cl(i, 0, n - 1))); kinds.forEach((k, i) => { const b = el('button'); b.type = 'button'; const w = $('b', k.a), nm = w.textContent; b.textContent = nm; w.innerHTML = '<i></i>'; w.firstChild.textContent = nm; b.onclick = () => go(i); k.b = b; nav.append(b); }); $('.w', box).append(nav);
  let t = 0, lab = -1, wy = 0, vis = 0;
  const near = i => { if (i === lab) return; kinds[lab]?.a.classList.remove('on'); kinds[i]?.a.classList.add('on'); if (i >= 0) { kinds.forEach((k, j) => k.b.classList.toggle('on', j === i)); const b = kinds[i].b; nav.scrollTo({ left: b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); } lab = i; };
  // a finger drawn sideways walks along the shore
  let x0 = null, y0 = 0, dx = 0; box.addEventListener('pointerdown', e => { if (!e.target.closest('.gl-n')) { x0 = e.clientX; y0 = scrollY; dx = 0; } }); addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; if (Math.abs(dx) > 8) scrollTo({ top: y0 - dx * innerHeight * STEP / (innerWidth * .62), behavior: 'instant' }); }, { passive: true }); const drop = () => { if (x0 == null) return; x0 = null; if (Math.abs(dx) > 24) go(Math.round(t - Math.sign(dx) * .38)); }; addEventListener('pointerup', drop); addEventListener('pointercancel', () => { x0 = null; });
  box.addEventListener('click', e => { if (Math.abs(dx) > 8) { e.preventDefault(); e.stopPropagation(); return; } if (!e.target.closest('a,button')) go(Math.round(t) + (e.clientX > innerWidth / 2 ? 1 : -1)); }, true); box.addEventListener('dragstart', e => e.preventDefault());

  // the products: their places come from the page itself, so rows, tabs and prices stay ordinary parts of it
  let shown = null; const cards = new Map(), place = () => { const r = $('.pn:not([hidden]) .rail', sp); if (!r || !wy) return; sp.style.setProperty('--wy', Math.round(wy) + 'px'); sp.style.setProperty('--rt', Math.round(r.getBoundingClientRect().top - sb.getBoundingClientRect().top) + 'px'); }; addEventListener('resize', () => { wy = 0; });

  // on a slow line the first ones are fetched before anybody comes by
  const big = c => $('.c-i img', c).getAttribute('src').replace('img/t/', 'img/o/'); st.pre = tex => { kinds.slice(0, 4).forEach(p => tex(p.src)); };
  st.act = ({ W, H, F, hy, T, dt, k, tex, E }) => {
    const px = v => v * k, vh = H / k, vw = W / k, a = gl.getBoundingClientRect(), s = sp.getBoundingClientRect(), up = tall(), items = [], far = (n - 1) * STEP * vh, want = cl((-a.top - vh * .05) / far) * (n - 1), water = vh / 2 - (hy - CH * F / 2.4) / k; if (Math.abs(water - wy) > 1) { wy = water; place(); }
    t += (want - t) * (1 - Math.exp(-dt * 7)); const i0 = Math.min(n - 1, Math.floor(t)), f = t - i0, q = i0 + mix(f, s5(f), .86), leave = ss(vh * .98, vh * .52, a.bottom), come = ss(vh * .36, vh * .02, a.top); let yaw = 0, cx = 0, fo = 2.4;
    if (a.top < vh && leave < 1) { box.style.opacity = come * (1 - leave); const S = up ? .88 : .50, U = W / F * 2.4;
      kinds.forEach((p, i) => { const d = i - q, ad = Math.abs(d); if (ad > 4.2) return; const x = tex(p.src); if (!x || ad > 2.8) return; const wp = Math.min(W * (up ? .82 : .40), H * (up ? .335 : .415) * x.r) * (p.u ? .96 : 1), w = wp / F * 2.4, h = w / x.r, z = 2.4 + (up ? 1.35 : 1.15) * Math.pow(ad, 1.12);
        items.push({ t: x, x: d * S * U, z, w, h, y: p.u ? h * .5 + (up ? .20 : .15) + Math.sin(T * .8 + i) * .012 : h * .5 - .006, g: p.g, e: p.e, al: (1 - ss(2.0, 2.8, ad)) * (1 - leave), fog: cl(1 - Math.exp(-(z - 2.4) * .21), 0, .9), yaw: cl(-d * .34, -.6, .6) + Math.sin(T * .42 + i) * .03, rol: p.u ? Math.sin(T * .5 + i) * .012 : 0 }); });
      near(come > .5 && leave < .5 && Math.abs(q - Math.round(q)) < .30 ? Math.round(q) : -1); yaw = q * .020; cx = q * S * U; if (q > n - 4) $$('.pn:not([hidden]) .c', sp).slice(0, 5).forEach(c => tex(big(c))); }
    if (s.top < vh * .7 && s.bottom > vh * .3) { const r = $('.pn:not([hidden]) .rail', sp); if (r !== shown) { shown = r; cards.clear(); } const al = ss(vh * .52, vh * .06, s.top) * (1 - ss(vh * .98, vh * .55, s.bottom)); sb.style.opacity = al; vis = al; const sl = r.scrollLeft; yaw = (n - 1) * .020 + sl / vw * .035; cx = (n - 1) * .9 + sl * k / F * 2.4;
      for (const c of r.children) { const im = $('.c-i img', c), b = im.getBoundingClientRect(); if (b.right < -vw * .1 || b.left > vw * 1.1 || !b.width) { cards.delete(im); continue; } const x = tex(big(c)); if (!x) continue; let o = cards.get(im); if (!o) { o = { t0: T + Math.max(0, b.left / vw) * .22 }; cards.set(im, o); im.classList.add('gone'); } const bn = ss(0, .75, T - o.t0), w0 = Math.min(b.width, b.height * x.r), z = 2.4 + (1 - bn) * .9, w = px(w0) / F * 2.4, h = w / x.r, mx = b.left + b.width / 2 - vw / 2;
        items.push({ t: x, x: px(mx) / F * z, z, w, h, y: c.dataset.u ? h * .5 + .13 + Math.sin(T * .8 + mx * .01) * .010 : h * .5 - .006, g: +c.dataset.g || 0, e: +c.dataset.e || 0, al: al * bn, lit: 1.30, fog: (1 - bn) * .4, yaw: cl(-mx / vw * .55, -.42, .42) }); } }
    else if (vis) { vis = 0; sb.style.opacity = 0; }
    const w = hour(s.top > vh ? cl(-a.top / far) : 1 + cl((vh - s.top) / (s.height + vh * .2)));
    items.sort((p, o) => o.z - p.z); return { ...w, items, yaw, cx, fo, ref: s.top < vh * .7 ? .46 : 1, ex: mix(1, .84, ss(1.2, 2, s.top > vh ? 0 : 1 + cl((vh - s.top) / (s.height + vh * .2)))) }; };
  return { place, off() { B.classList.remove('lv'); st.act = null; nav.remove(); box.style.opacity = sb.style.opacity = ''; kinds.forEach(p => p.a.classList.remove('on')); $$('.gone', sp).forEach(i => i.classList.remove('gone')); } };
}
