// Order page: lists the bag, takes a name and a place, and writes the whole order into one WhatsApp message.
// The name, the city and the address go only into the message the customer sends. They are not stored or counted.
import { $, D, el, read, write } from './core.js';
import { data } from './search.js';
import { hit } from './count.js';

const by = {}, id = n => D.getElementById(n), NUM = '923067000682', rs = n => 'Rs ' + n.toLocaleString('en-US'), price = p => parseInt(String(p.price).replace(/[^\d]/g, ''), 10) || 0;
const list = id('ordList'), full = id('ordFull'), empty = id('ordEmpty'), done = id('ordDone'), form = id('ordForm');
const items = () => read().filter(x => by[x.s]).map(x => ({ p: by[x.s], q: x.q, s: x.s }));
function setQ(s, q) { let a = read(); if (q < 1) a = a.filter(x => x.s !== s); else a.forEach(x => { if (x.s === s) x.q = Math.min(99, q); }); write(a); draw(); }
const btn = (c, t, l, f) => { const b = el('button', c, t); b.type = 'button'; b.setAttribute('aria-label', l); b.onclick = f; return b; };
function draw() {
  const a = items(); let n = 0, sum = 0, ask = false; list.textContent = '';
  a.forEach(x => {
    const pr = price(x.p); n += x.q; sum += pr * x.q; if (!pr) ask = true;
    const li = el('li', 'ord-item'), href = 'products/' + x.s + '.html', pic = el('a', 'ord-pic'), im = el('img'); pic.href = href; pic.tabIndex = -1; pic.setAttribute('aria-hidden', 'true'); pic.style.setProperty('--tile', x.p.tile || '#f4f4f7'); im.src = x.p.cut || x.p.thumb; im.alt = ''; pic.append(im);
    const mid = el('div', 'ord-mid'), nm = el('a', 'ord-name', x.p.name), st = el('div', 'ord-step'), v = el('span', '', x.q); nm.href = href; st.setAttribute('role', 'group'); st.setAttribute('aria-label', 'Quantity of ' + x.p.name); v.setAttribute('aria-live', 'polite');
    st.append(btn('', '−', x.q === 1 ? 'Remove ' + x.p.name : 'One less', () => setQ(x.s, x.q - 1)), v, btn('', '+', 'One more', () => setQ(x.s, x.q + 1))); mid.append(nm, el('p', 'ord-each', pr ? rs(pr) + ' each' : 'Price on WhatsApp'), st);
    const end = el('div', 'ord-end'); end.append(el('strong', '', pr ? rs(pr * x.q) : '—'), btn('ord-rm', 'Remove', 'Remove ' + x.p.name, () => setQ(x.s, 0))); li.append(pic, mid, end); list.append(li);
  });
  const on = a.length > 0; full.hidden = !on || !done.hidden; empty.hidden = on || !done.hidden; id('ordCount').textContent = n + (n === 1 ? ' product' : ' products');
  ['ordSum', 'ordTotal', 'ordBarTotal'].forEach(i => { id(i).textContent = rs(sum) + (ask ? ' +' : ''); }); D.body.classList.toggle('ord-on', on && done.hidden); preview();
}
const val = k => { const f = form.elements[k]; return f ? String(f.value || '').replace(/\s+/g, ' ').trim() : ''; };
function message() {
  let sum = 0, t = 'Assalam-o-Alaikum, I would like to order:\n\n';
  items().forEach((x, i) => { const pr = price(x.p); sum += pr * x.q; t += (i + 1) + '. ' + x.p.name + '\n    ' + x.q + ' × ' + (pr ? rs(pr) + (x.q > 1 ? ' = ' + rs(pr * x.q) : '') : 'price?') + '\n'; });
  t += '\nTotal: ' + rs(sum) + '\n'; const way = val('way');
  if (val('name')) t += '\nName: ' + val('name');
  t += '\n' + (way === 'shop' ? 'I will collect it from the shop.' : 'Please deliver it to me.');
  if (way !== 'shop') { if (val('city')) t += '\nCity: ' + val('city'); if (val('address')) t += '\nAddress: ' + val('address'); }
  if (val('note')) t += '\nNote: ' + val('note');
  return t + '\n\nPlease confirm the price, stock' + (way === 'shop' ? '.' : ' and delivery.');
}
function preview() { id('ordMsg').textContent = message(); }
function ways() { id('ordPlace').hidden = val('way') === 'shop'; preview(); }
function send(e) {
  if (e) e.preventDefault(); const need = val('way') === 'shop' ? ['name'] : ['name', 'city', 'address']; let first = null;
  need.forEach(k => { const f = form.elements[k], bad = !val(k); f.closest('.ord-field').classList.toggle('bad', bad); f.setAttribute('aria-invalid', bad ? 'true' : 'false'); if (bad && !first) first = f; });
  if (first) { first.focus({ preventScroll: true }); first.closest('.ord-field').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  const url = 'https://wa.me/' + NUM + '?text=' + encodeURIComponent(message()); id('ordAgain').href = url; window.open(url, '_blank', 'noopener');
  const a = items(); hit('order', { n: a.reduce((t, x) => t + x.q, 0), rs: a.reduce((t, x) => t + price(x.p) * x.q, 0), p: a.map(x => x.s).join(' ').slice(0, 400) }); // products only, never the name or the address
  done.hidden = false; draw(); scrollTo({ top: 0 }); id('ordDoneTitle').focus({ preventScroll: true });
}
data('').then(d => {
  d.forEach(p => { by[p.slug] = p; });
  form.addEventListener('input', e => { if (e.target.name === 'way') ways(); else preview(); const w = e.target.closest('.ord-field'); if (w && String(e.target.value).trim()) { w.classList.remove('bad'); e.target.setAttribute('aria-invalid', 'false'); } });
  form.addEventListener('submit', send); id('ordBarSend').addEventListener('click', () => send());
  id('ordClear').addEventListener('click', () => { write([]); done.hidden = true; form.reset(); ways(); draw(); }); id('ordBack').addEventListener('click', () => { done.hidden = true; draw(); });
  addEventListener('storage', draw); addEventListener('pageshow', draw); ways(); draw();
}).catch(() => { const p = el('p', 'fn', 'The order list could not load. Please send the product name to 0306-7000682 on WhatsApp.'); $('#order').prepend(p); });
