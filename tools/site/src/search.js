// Search: opens over any page, forgives spelling mistakes, and also fills the search page.
import Fuse from 'fuse.js';
import { searched } from './count.js';
let DATA, WORDS;
const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
export const data = R => DATA ||= (window.SEARCH_DATA ? Promise.resolve() : loadScript(R + 'assets/search-data.js')).then(() => {
  const d = window.SEARCH_DATA;
  return d;
});
// Whole words first: a name beats a brand, a brand beats a description. Only a word found nowhere is read as a spelling mistake.
const parts = x => String(x || '').toLowerCase().replace(/wi-fi/g, 'wifi').split(/[^a-z0-9.+]+/).filter(Boolean);
const INDEX = new WeakMap(), index = p => INDEX.get(p) || (INDEX.set(p, [[parts(p.type), -.02], [parts(p.name), 0], [parts(p.brand), .02], [parts(p.words), .12], [parts(p.cat), .16], [parts(p.tag), .2]]), INDEX.get(p));
function exact(p, w) {
  let best = 9;
  for (const [a, c] of index(p)) for (const x of a) { const s = x === w ? c : x.startsWith(w) ? c + .03 : w.length > 2 && x.includes(w) ? c + .08 : 9; if (s < best) best = s; }
  if (best > .05 && w.length > 3 && p.name.toLowerCase().replace(/[^a-z0-9]/g, '').includes(w.replace(/[^a-z0-9]/g, ''))) best = .05;
  return best;
}
// the shop's own words that look most like a word nobody here uses: samsng, samsung
function near(w) {
  WORDS ||= new Fuse([...new Set(window.SEARCH_DATA.flatMap(p => index(p).flatMap(x => x[0])))].filter(x => x.length > 2), { includeScore: true, threshold: .4, distance: 20 });
  const r = WORDS.search(w).filter(x => Math.abs(x.item.length - w.length) < 3); return r.filter(x => x.score <= r[0].score + .02).slice(0, 3).map(x => x.item);
}
function find(q) {
  const t = parts(q), all = window.SEARCH_DATA, score = new Map(); if (!t.length || !all) return [];
  const rate = (w, plus) => { const m = new Map(); all.forEach(p => { const s = exact(p, w); if (s < 9) m.set(p, s + plus); }); return m; };
  t.forEach(w => {
    const got = rate(w, 0); if (!got.size && w.length > 2) near(w).forEach(x => rate(x, .3).forEach((s, p) => { if (!(got.get(p) <= s)) got.set(p, s); }));
    got.forEach((s, k) => { const o = score.get(k) || [0, 0]; score.set(k, [o[0] + 1, o[1] + s]); });
  });
  const best = Math.max(0, ...[...score.values()].map(x => x[0]));
  return [...score].filter(x => x[1][0] === best).map((x, i) => [...x, i]).sort((a, b) => a[1][1] - b[1][1] || a[2] - b[2]).map(x => x[0]);
}
const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
function row(p, R) {
  const a = el('a', 's-r'); a.href = R + 'products/' + p.slug + '.html';
  const s = el('span', 's-p'); s.style.setProperty('--tile', p.tile || '#f4f4f7'); const i = new Image(); i.src = R + (p.cut || p.thumb); i.alt = ''; i.loading = 'lazy'; s.append(i);
  const t = el('span', 's-t'); t.append(el('b', '', p.name), el('em', '', p.tag)); a.append(s, t, el('span', 's-c', p.price)); return a;
}
const TRY = ['Mini 5 Pro', 'Noise cancelling', 'Outdoor camera', '65 inch', 'WiFi 6', 'Recorder', 'Soundbar'];
let box;
export async function open(R, lock) {
  if (!box) {
    box = el('dialog', 's-box'); box.setAttribute('aria-label', 'Search');
    const f = el('form'), i = el('input'), x = el('button', '', '×'), tr = el('div', 's-try'), out = el('div', 's-out'), all = el('a', 'b b1 s-all');
    i.type = 'search'; i.placeholder = 'What are you looking for?'; i.setAttribute('aria-label', 'Search products'); i.autocomplete = 'off'; i.enterKeyHint = 'search'; x.type = 'button'; x.setAttribute('aria-label', 'Close search'); all.hidden = true;
    f.append(i, x); box.append(f, tr, out, all); document.body.append(box);
    const go = () => { if (i.value.trim()) location.href = R + 'search.html?q=' + encodeURIComponent(i.value.trim()); };
    const draw = () => {
      const q = i.value.trim(), r = window.SEARCH_DATA && q ? find(q) : []; out.textContent = ''; tr.hidden = !!q; r.slice(0, 7).forEach(p => out.append(row(p, R)));
      if (q && window.SEARCH_DATA) searched(q, r.length); if (q && window.SEARCH_DATA && !r.length) out.append(el('p', 's-none', 'Nothing found. Try a brand, a size or a model number.'));
      all.hidden = r.length <= 7; all.href = R + 'search.html?q=' + encodeURIComponent(q); all.textContent = `See all ${r.length} results`;
    };
    TRY.forEach(t => { const b = el('button', '', t); b.type = 'button'; b.onclick = () => { i.value = t; draw(); i.focus(); }; tr.append(b); });
    i.addEventListener('input', draw); f.addEventListener('submit', e => { e.preventDefault(); go(); }); x.onclick = () => box.close(); box.addEventListener('click', e => { if (e.target === box) box.close(); }); box.addEventListener('close', () => lock(false)); data(R).then(draw);
  }
  box.showModal(); lock(true); const i = box.querySelector('input'); i.focus(); i.select();
}
export async function page(R) {
  const w = document.querySelector('#searchPage'), i = w.querySelector('input'), out = w.querySelector('.s-out'), n = w.querySelector('.s-n'), tr = w.querySelector('.s-try'), d = await data(R); let show = 24;
  const typed = i.value.trim(); if (!typed) i.value = new URLSearchParams(location.search).get('q') || ''; // keep what was typed while this was still loading
  const more = el('button', 'b b2', 'Show more'); more.type = 'button'; out.after(more);
  const draw = () => {
    const q = i.value.trim(), r = q ? find(q) : d; out.textContent = '';
    n.textContent = !q ? `All ${d.length} products` : r.length ? `${r.length} result${r.length === 1 ? '' : 's'} for “${q}”` : `Nothing found for “${q}”. Try a brand, a size or a model number.`;
    r.slice(0, show).forEach(p => out.append(row(p, R))); more.hidden = r.length <= show; if (q) searched(q, r.length);
  };
  const go = () => { show = 24; history.replaceState(null, '', i.value.trim() ? '?q=' + encodeURIComponent(i.value.trim()) : location.pathname); draw(); };
  more.onclick = () => { show += 24; draw(); };
  TRY.forEach(t => { const b = el('button', '', t); b.type = 'button'; b.onclick = () => { i.value = t; go(); }; tr.append(b); });
  i.addEventListener('input', go); w.querySelector('form').addEventListener('submit', e => { e.preventDefault(); go(); i.blur(); }); if (typed) go(); else draw();
}
