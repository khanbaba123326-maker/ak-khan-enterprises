// Compare page: up to three products side by side. The specifications are read from each product's own page, so both always agree.
import { $, add, el, has } from './core.js';
import { data } from './search.js';

const KEY = 'akCompare', by = {}, cache = {}, box = $('#cmp'); let picks = ['', '', ''], DATA = [], cells;
const row = el('div', 'cmp-picks'), out = el('div');
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(picks.filter(Boolean))); } catch { /* private window */ } };
const START = [['DJI drones', ['dji-mini-5-pro', 'dji-air-3s', 'dji-mavic-3-pro']], ['65 inch TVs', ['samsung-65-inch-led', 'lg-65-inch-smart-led', 'sony-65-inch-bravia']], ['Noise-cancelling earbuds', ['trance-airbud-815', 'trance-airbud-850', 'airbud-735-ion']], ['WiFi cameras', ['imou-ranger-2-2k-3mp', 'ezviz-indoor-camera', 'ezviz-outdoor-camera']]];
function details(s) {
  return cache[s] ||= fetch('products/' + s + '.html').then(r => { if (!r.ok) throw 0; return r.text(); }).then(t => {
    const d = new DOMParser().parseFromString(t, 'text/html'), o = { facts: [], spec: [] };
    d.querySelectorAll('.pp-facts li').forEach(li => o.facts.push([li.querySelector('span').textContent.trim(), li.querySelector('b').textContent.trim()]));
    d.querySelectorAll('.spec-table tr').forEach(tr => { const h = tr.querySelector('th'), v = tr.querySelector('td'); if (h && v) o.spec.push([h.textContent.trim(), v.textContent.trim()]); }); return o;
  }).catch(() => { delete cache[s]; return { facts: [], spec: [] }; });
}
// makers use different names for the same thing
const NAMES = { totalplaytime: 'playtimeupto playtime', hdr: 'highdynamicrange', resolution: 'picture', smarttv: 'smartplatform', screen: 'screensize', protection: 'waterresistance weatherprotection', power: 'powersupply', size: 'dimension', sizewithstand: 'dimensionswithstand', sizewithoutstand: 'dimensionswithoutstand', weight: 'netweight', vesa: 'vesamount', sensor: 'camerasensor imagesensor', videotransmission: 'transmission', sensing: 'sensingsystem', channel: 'channelsound', output: 'rmsoutput outputpower', wifi: 'wireles', mounting: 'mount', warranty: 'brandwarranty', codec: 'audiodecoding', compression: 'videocompression' };
const ONE = {}; for (const k in NAMES) NAMES[k].split(' ').forEach(x => { ONE[x] = k; });
const same = x => { const k = x.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/s$/, ''); return ONE[k] || (/flighttime/.test(k) ? 'flighttime' : k); };
// the short figure inside a longer specification
const PICK = { protection: /IP[X\d]\d/, warranty: /\d+[- ]?(year|month)s?/i, resolution: /\d+(\.\d+)?MP|[48]K( UHD| Ultra HD)?|\b1080p\b/ };
const short = (k, x) => PICK[k] ? (x.match(PICK[k]) || [''])[0] : x.split(/[,;(]/)[0].replace(/(\d)W\b/, '$1 W').replace(/ RMS$/, '').trim();
const set = a => { picks = [...a, '', '', ''].slice(0, 3); cells.forEach((c, i) => { c.s.value = picks[i]; }); save(); draw(); };
function draw() {
  picks.forEach((s, i) => {
    const b = cells[i].b, p = by[s]; b.textContent = ''; if (!p) { b.append(el('span', 'cmp-pic none', 'Pick one above')); return; }
    const a = el('a', 'cmp-pic'), im = el('img'), h = el('h2'), l = el('a', '', p.name), g = el('button', 'b b1', 'Order'); a.href = l.href = 'products/' + s + '.html'; a.tabIndex = -1; a.setAttribute('aria-hidden', 'true'); a.style.setProperty('--tile', p.tile || '#f4f4f7'); im.src = p.cut || p.thumb; im.alt = ''; a.append(im); h.append(l);
    g.type = 'button'; g.setAttribute('aria-label', 'Order ' + p.name); g.onclick = () => { location.href = has(s) || add(s) ? 'order.html' : 'products/' + s + '.html'; }; b.append(a, h, el('p', 'cmp-price', p.price), g);
  });
  const on = picks.filter(Boolean), stamp = picks.join();
  if (!on.length) {
    out.textContent = ''; const tr = el('div', 'cmp-try'), ch = el('div', 'chips'); tr.append(el('p', '', 'Or start with one of these'));
    START.forEach(([t, a]) => { if (!a.every(s => by[s])) return; const b = el('button', '', t); b.type = 'button'; b.onclick = () => set(a); ch.append(b); }); tr.append(ch); out.append(tr); return;
  }
  Promise.all(picks.map(s => s ? details(s) : { facts: [], spec: [] })).then(d => {
    if (stamp !== picks.join()) return; out.textContent = ''; let rows = []; const seen = {};
    const put = (kind, big) => d.forEach((x, i) => x[kind].forEach(([h, v]) => { const k = (big ? 'f:' : 's:') + same(h); if (!seen[k]) { seen[k] = { h, v: ['', '', ''], big }; rows.push(seen[k]); } if (!seen[k].v[i]) seen[k].v[i] = v; })); put('facts', true); put('spec', false);
    // a big figure borrows its value from the specifications, and is not said twice
    rows.forEach(f => { if (f.big) rows.forEach(r => { if (r.big || r.gone || same(r.h) !== same(f.h)) return; f.v = f.v.map((x, i) => x || (r.v[i] ? short(same(f.h), r.v[i]) : '')); if (r.v.every((x, i) => !x || x === f.v[i])) r.gone = true; });
      if (f.big && same(f.h) === 'resolution') f.v = f.v.map((x, i) => x || (picks[i] ? short('resolution', [by[picks[i]].name, ...d[i].spec.filter(y => /^(display|model)$/i.test(y[0])).map(y => y[1])].join(' ')) : '')); });
    // figures the products share come first
    rows = rows.filter(r => !r.gone).map((r, i) => ({ ...r, i, n: r.v.filter(Boolean).length })).sort((a, b) => b.big - a.big || b.n - a.n || a.i - b.i); if (!rows.length) return;
    const t = el('table', 'cmp-table'), tb = el('tbody'); t.append(tb);
    rows.forEach(r => { const h = el('tr'), th = el('th', '', r.h), v = el('tr', r.big ? 'big' : ''); th.colSpan = 3; th.scope = 'colgroup'; h.append(th); r.v.forEach((x, i) => v.append(el('td', '', picks[i] ? x || '—' : ''))); tb.append(h, v); });
    const c = el('button', 'b b2 cmp-clear', 'Clear and start again'); c.type = 'button'; c.onclick = () => { set([]); scrollTo({ top: 0, behavior: 'smooth' }); }; out.append(t, c);
  });
}
data('').then(d => {
  DATA = d; d.forEach(p => { by[p.slug] = p; }); try { JSON.parse(localStorage.getItem(KEY) || '[]').filter(s => by[s]).slice(0, 3).forEach((s, i) => { picks[i] = s; }); } catch { picks = ['', '', '']; }
  const cats = [...new Set(DATA.map(p => p.cat))]; box.append(row, out);
  cells = [0, 1, 2].map(i => {
    const c = el('div', 'cmp-pick'), s = el('select'), b = el('div'); s.setAttribute('aria-label', 'Product ' + (i + 1)); s.append(new Option('Choose product ' + (i + 1), ''));
    cats.forEach(k => { const g = el('optgroup'); g.label = k; DATA.filter(p => p.cat === k).sort((a, z) => a.name.localeCompare(z.name)).forEach(p => g.append(new Option(p.name, p.slug))); s.append(g); }); s.value = picks[i];
    s.addEventListener('change', () => { picks[i] = s.value; for (let k = 0; k < 3; k++) if (k !== i && picks[k] && picks[k] === s.value) { picks[k] = ''; cells[k].s.value = ''; } save(); draw(); }); c.append(s, b); row.append(c); return { s, b };
  }); draw();
});
