// Category, brand and search pages: groups, filters, order, show more.
import { $, $$, B, D, R, calm, card, data, esc } from './core.js';
const box = $('#list'), more = $('#more'), n = $('#n'), F = { g: '', b: '', r: '', o: '', q: '' }, STEP = 24; let L = [], all = [], shown = STEP, find;
const u = new URLSearchParams(location.search); for (const k in F) if (u.get(k)) F[k] = u.get(k).slice(0, 80);
const RANGE = { a: [1, 4999], b: [5000, 14999], c: [15000, 49999], d: [50000, 199999], e: [200000, 1e9], ask: [0, 0] };
function draw(jump) {
  let r = all; if (F.g) r = r.filter(p => p.gn === F.g); if (F.b) r = r.filter(p => p.bn === F.b); if (F.r && RANGE[F.r]) { const [a, z] = RANGE[F.r]; r = r.filter(p => p.p >= a && p.p <= z); }
  if (F.o === 'low') r = [...r].sort((a, b) => (a.p || 1e10) - (b.p || 1e10)); if (F.o === 'high') r = [...r].sort((a, b) => b.p - a.p); if (F.o === 'name') r = [...r].sort((a, b) => a.n.localeCompare(b.n, 'en', { numeric: true })); L = r;
  box.innerHTML = r.slice(0, shown).map(card).join(''); $('#none').hidden = r.length > 0; more.hidden = r.length <= shown; if (!more.hidden) $('button', more).textContent = `Show more (${r.length - shown})`;
  n.textContent = r.length === 1 ? '1 product' : `${r.length} products`; $$('[data-g]').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === F.g)); $$('select[name]').forEach(s => { if (s.value !== F[s.name]) s.value = F[s.name]; });
  const q = new URLSearchParams(); for (const k in F) if (F[k]) q.set(k, F[k]); history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '')); if (jump) { const y = $('.tb').getBoundingClientRect().top + scrollY - $('#hd').offsetHeight; if (scrollY > y) scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); }
}
D.addEventListener('click', e => { const g = e.target.closest('[data-g]'); if (g) { F.g = g.dataset.g === F.g ? '' : g.dataset.g; shown = STEP; draw(true); } if (e.target.closest('#clear')) { for (const k in F) if (k !== 'q') F[k] = ''; shown = STEP; draw(); } });
more.addEventListener('click', () => { const k = shown; shown += STEP; box.insertAdjacentHTML('beforeend', L.slice(k, shown).map(card).join('')); more.hidden = L.length <= shown; $('button', more).textContent = `Show more (${L.length - shown})`; $$('.c-n a', box)[k]?.focus({ preventScroll: true }); });
$$('select[name]').forEach(s => s.addEventListener('change', () => { F[s.name] = s.value; shown = STEP; draw(true); }));
data().then(async A => {
  const c = B.dataset.c, b = B.dataset.b; if (B.dataset.p === 'search') {
    const { engine, searched } = await import('./find.js'), i = $('#q'); find = await engine(); const go = () => { F.q = i.value.trim(); all = F.q ? find(F.q) : A; const h = $('#h'); if (h) h.textContent = F.q ? `“${F.q}”` : 'All products'; if (F.q) searched(F.q, all.length); shown = STEP; draw(); }; i.value = F.q; i.addEventListener('input', () => { clearTimeout(go.t); go.t = setTimeout(go, 160); }); $('form.sb').addEventListener('submit', e => { e.preventDefault(); i.blur(); }); return go();
  }
  all = A.filter(p => c ? A.meta.k[p.c] === c : p.b === +b); if (Object.values(F).some(Boolean)) draw(); else { L = all; more.hidden = L.length <= shown; }
}).catch(() => { more.hidden = true; });
