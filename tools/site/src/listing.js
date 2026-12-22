// Range pages: chips that filter on real facts, brand, sort, and the address bar remembers the choice.
import { $, $$ } from './core.js';
const g = $('#grid'), cards = $$('.card', g), heads = $$('.g-h', g), chips = $$('.chips [data-tag]'), br = $('#fBrand'), so = $('#fSort'), n = $('#fN'), clear = $('#fClear'), order = [...g.children];
const u = new URLSearchParams(location.search), on = new Set((u.get('f') || '').split(',').filter(Boolean));
if (br && u.get('brand')) br.value = u.get('brand');
if (so && u.get('sort')) so.value = u.get('sort');
let was = '';
// moving cards makes the browser fetch their photos again, so it happens only when the order changes
function arrange(s) {
  if (s) [...cards].sort((x, y) => s === 'low' ? x.dataset.price - y.dataset.price : s === 'high' ? y.dataset.price - x.dataset.price : x.dataset.name.localeCompare(y.dataset.name)).forEach(c => g.append(c));
  else order.forEach(c => g.append(c));
}
function draw() {
  const b = br ? br.value : '', s = so ? so.value : ''; let k = 0;
  cards.forEach(c => { const t = c.dataset.tags.split(' '), ok = [...on].every(x => t.includes(x)) && (!b || c.dataset.brand === b); c.hidden = !ok; if (ok) k++; });
  const plain = !on.size && !b && !s;
  g.classList.toggle('flat', !plain); heads.forEach(h => { h.hidden = !plain; });
  if (s !== was) { was = s; arrange(s); }
  n.textContent = k ? `${k} product${k === 1 ? '' : 's'}` : 'No product matches all of these. Remove one.';
  chips.forEach(c => c.setAttribute('aria-pressed', on.has(c.dataset.tag))); clear.hidden = plain;
  const q = new URLSearchParams(); if (on.size) q.set('f', [...on].join(',')); if (b) q.set('brand', b); if (s) q.set('sort', s);
  const t = q.toString(); history.replaceState(null, '', location.pathname + (t ? '?' + t : location.hash));
}
chips.forEach(c => c.addEventListener('click', () => { const t = c.dataset.tag; if (on.has(t)) on.delete(t); else on.add(t); draw(); }));
if (br) br.addEventListener('change', draw);
if (so) so.addEventListener('change', draw);
clear.addEventListener('click', () => { on.clear(); if (br) br.value = ''; if (so) so.value = ''; draw(); });
draw();
