// The owner's page: how many people came to the shop, what they looked at, what they pressed.
// It reads the shop's own counting (Umami) with the share code that stands after # in the owner's private link. No code is kept in this file.
// The owner's phone keeps the code scrambled with a PIN. Without the link nobody gets in, and on the owner's own phone nobody gets in without the PIN.
const D = document, TZ = 5 * 36e5, HOUR = 36e5, DAY = 24 * HOUR, KEY = 'akVisitors', OFF = 'umami.disabled';
const $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)];
const el = (t, c, ...x) => { const n = D.createElement(t); if (c) n.className = c; n.append(...x.filter(y => y != null && y !== '')); return n; };
const nf = n => Math.round(n || 0).toLocaleString('en-US'), date = o => { const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', ...o }); return t => f.format(t); };
const people = n => nf(n) + (n === 1 ? ' person' : ' people');

// ---------- words ----------
const FROM = [[/google|^gads$/, 'Google'], [/instagram|^ig$/, 'Instagram'], [/facebook|^fb$|fb\.com|messenger/, 'Facebook'], [/tiktok/, 'TikTok'], [/youtu/, 'YouTube'], [/whatsapp|^wa$|wa\.me/, 'WhatsApp'], [/bing/, 'Bing'], [/yahoo/, 'Yahoo'], [/duckduckgo/, 'DuckDuckGo'], [/chatgpt|openai|perplexity|gemini|claude|copilot/, 'AI assistants']];
const from = d => d && (FROM.find(([r]) => r.test(d.toLowerCase())) || [, d.replace(/^www\./, '')])[1];
const DEVICE = { mobile: 'Phone', tablet: 'Tablet', laptop: 'Computer', desktop: 'Computer' };
const RANGE = { drones: 'Drones', cctv: 'Cameras', displays: 'Displays', networking: 'Networking', audio: 'Sound', headphones: 'Headphones' };
const PAGE = { '': 'Home', index: 'Home', order: 'Order page', search: 'Search', compare: 'Compare', support: 'Support', about: 'About the shop', contact: 'Contact', faq: 'Questions', explore: 'Films', privacy: 'Privacy', terms: 'Terms' };
const DID = { add: 'Added to order', order: 'Sent the order', whatsapp: 'Pressed WhatsApp', call: 'Pressed call', film: 'Watched a film' };
const HOT = new Set([DID.add, DID.order, DID.whatsapp, DID.call]);
let country; const land = c => { try { country ||= new Intl.DisplayNames(['en'], { type: 'region' }); return country.of(c); } catch { return c; } };
const place = (c, k) => !c ? k ? land(k) : 'City not known' : k === 'PK' || !k ? c : `${c}, ${land(k)}`;
const clean = p => (p || '').replace(/^\/|\.html$|\/$/g, '').replace(/\.html$/, ''), slugOf = p => (clean(p).match(/^products\/([a-z0-9-]+)$/) || [])[1];

// ---------- numbers ----------
let share, pass, goods = {};
const root = () => `https://cloud.umami.is/analytics/${share.region}/api/`;
async function enter() { const r = await fetch(root() + 'share/' + share.code); if (!r.ok) throw Error(r.status === 404 ? 'code' : 'net'); pass = await r.json(); if (!pass.websiteId) throw Error('code'); }
async function ask(what, q = {}, again) {
  if (!pass) await enter();
  const r = await fetch(`${root()}websites/${pass.websiteId}/${what}?${new URLSearchParams({ timezone: 'Asia/Karachi', ...q })}`, { headers: { 'x-umami-share-token': pass.token, 'x-umami-share-context': '1' } });
  if ((r.status === 401 || r.status === 403) && !again) { pass = null; return ask(what, q, 1); } if (!r.ok) throw Error('net'); return r.json();
}
const midnight = t => Math.floor((t + TZ) / DAY) * DAY - TZ, stamp = (t, u) => new Date(t + TZ).toISOString().slice(0, u === 'day' ? 10 : 13);
const span = (k, now) => { const d = midnight(now); return {
  today: { a: d, b: now, a0: d - DAY, b0: now - DAY, unit: 'hour', n: 24, than: 'yesterday by this time' }, yesterday: { a: d - DAY, b: d - 1, a0: d - 2 * DAY, b0: d - DAY - 1, unit: 'hour', n: 24, than: 'the day before' },
  d7: { a: d - 6 * DAY, b: now, a0: d - 13 * DAY, b0: now - 7 * DAY, unit: 'day', n: 7, than: 'the 7 days before' }, d30: { a: d - 29 * DAY, b: now, a0: d - 59 * DAY, b0: now - 30 * DAY, unit: 'day', n: 30, than: 'the 30 days before' } }[k]; };
async function load(k) {
  const now = Date.now(), s = span(k, now), q = { startAt: s.a, endAt: s.b, unit: s.unit }, soft = (p, d) => p.catch(() => d); if (!pass) await enter();
  const [stats, before, line, seen, since, pages, events, domains, tags, devices, cities, words, none, last, data] = await Promise.all([
    ask('stats', q), ask('stats', { startAt: s.a0, endAt: s.b0, unit: s.unit }), ask('pageviews', q), ask('stats', { ...q, path: 'c./products/' }), soft(ask('daterange'), {}),
    soft(ask('metrics', { ...q, type: 'path', path: 'c./products/', limit: 200 }), []), soft(ask('metrics/expanded', { ...q, type: 'event', limit: 40 }), []), soft(ask('metrics', { ...q, type: 'domain', limit: 40 }), []), soft(ask('metrics', { ...q, type: 'utmSource', limit: 20 }), []),
    soft(ask('metrics', { ...q, type: 'device', limit: 8 }), []), soft(ask('metrics', { ...q, type: 'city', limit: 40 }), []), soft(ask('event-data/values', { ...q, event: 'search', propertyName: 'q' }), []), soft(ask('event-data/values', { ...q, event: 'search-none', propertyName: 'q' }), []),
    soft(ask('events', { ...q, pageSize: 120 }), {}), soft(ask('event-data', { ...q, pageSize: 100 }), {})]);
  return { k, s, now, stats, before, line, seen, since: Date.parse(since.startDate) || 0, pages, events, domains, tags, devices, cities, words, none, last: last.data || [], data: data.data || [] };
}

// ---------- pictures of numbers ----------
const top2 = m => { const p = 10 ** Math.floor(Math.log10(Math.max(1, m))); return Math.max(2, [1, 2, 4, 6, 8, 10].find(x => x * p >= m) * p); };
function columns(d) {
  const { s, now } = d, L = s.unit === 'day' ? 10 : 13, step = s.unit === 'day' ? DAY : HOUR, by = a => new Map((a || []).map(x => [x.x.slice(0, L), +x.y])), P = by(d.line.pageviews), S = by(d.line.sessions);
  const rows = Array.from({ length: s.n }, (_, i) => { const t = s.a + i * step, k = stamp(t, s.unit); return { t, who: S.get(k) || 0, pages: P.get(k) || 0, later: t > now }; });
  const max = top2(Math.max(...rows.map(r => r.who))), best = rows.reduce((a, r, i) => r.who > rows[a].who ? i : a, 0), plot = $('#plot'), tip = $('#tip'), long = s.unit === 'day' ? date({ weekday: 'long', day: 'numeric', month: 'long' }) : hour;
  const short = (r, i) => s.unit === 'hour' ? i % 6 ? '' : ['12 am', '6 am', '12 pm', '6 pm'][i / 6] : s.n === 7 ? date({ weekday: 'short' })(r.t) : (s.n - 1 - i) % 7 ? '' : date({ day: 'numeric', month: 'short' })(r.t);
  plot.replaceChildren(...[1, .5, 0].map(v => { const g = el('span', 'tick', nf(max * v)); g.style.setProperty('--v', v); return g; }), el('div', 'cols', ...rows.map((r, i) => { const c = el('div', 'col' + (r.later ? ' later' : '')), b = el('i'); b.style.setProperty('--v', r.who / max); if (i === best && r.who) b.append(el('b', '', nf(r.who))); c.append(b, el('span', '', short(r, i))); return c; })));
  plot.setAttribute('aria-label', `When people came. Most came ${long(rows[best].t)}: ${people(rows[best].who)}. Use the arrow keys to read each one.`);
  $('#rows').replaceChildren(...rows.filter(r => !r.later).reverse().map(r => el('tr', '', el('th', '', long(r.t)), el('td', '', nf(r.who)), el('td', '', nf(r.pages)))));
  let at = -1; const cols = $$('.col', plot), show = i => {
    at = i; cols.forEach((c, k) => c.classList.toggle('at', k === i)); plot.classList.toggle('on', i >= 0); tip.hidden = i < 0; if (i < 0) return;
    const r = rows[i]; tip.replaceChildren(el('b', '', people(r.who)), el('span', '', long(r.t)), el('span', '', nf(r.pages) + (r.pages === 1 ? ' page' : ' pages') + ' opened')); const p = plot.getBoundingClientRect(), c = cols[i].getBoundingClientRect(), w = tip.offsetWidth; tip.style.left = Math.max(0, Math.min(p.width - w, c.left - p.left + c.width / 2 - w / 2)) + 'px';
  };
  const pick = e => { const b = $('.cols', plot).getBoundingClientRect(), i = Math.floor((e.clientX - b.left) / b.width * rows.length); show(i < 0 || i >= rows.length || rows[i].later ? -1 : i); };
  plot.onpointermove = pick; plot.onpointerdown = pick; plot.onpointerleave = e => { if (e.pointerType === 'mouse') show(-1); }; plot.onblur = () => show(-1);
  plot.onkeydown = e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key], end = rows.filter(r => !r.later).length - 1; if (n) { e.preventDefault(); show(Math.max(0, Math.min(end, at < 0 ? end : at + n))); } else if (e.key === 'Escape') show(-1); };
}
const clock = h => `${h % 12 || 12} ${h % 24 < 12 ? 'am' : 'pm'}`, hour = t => { const h = new Date(t + TZ).getUTCHours(); return `${clock(h)} to ${clock(h + 1)}`; };
// one row: a name, a number and a bar; every bar in a list stands on the same line and has the same colour
function rows(id, list, o = {}) {
  const box = $(id), max = o.max || Math.max(1, ...list.map(x => x.n)), cut = o.show || 6, draw = all => {
    box.replaceChildren(...(list.length ? list.slice(0, all ? 60 : cut).map(x => {
      const bar = el('i', 'bar'); bar.style.setProperty('--v', x.n / max); const t = el('span', 'who', x.name); const li = el('li', x.img ? 'pic' : ''), a = x.href ? el('a') : li; if (x.href) { a.href = x.href; li.append(a); }
      if (x.img) { const s = el('span', 'im'), i = new Image(); i.src = x.img; i.alt = ''; i.loading = 'lazy'; s.style.setProperty('--tile', x.tile); s.append(i); a.append(s); } a.append(t, el('b', '', nf(x.n)), bar); return li;
    }) : [el('li', 'none', o.none || 'Nothing yet')]));
    if (!all && list.length > cut) { const m = el('button', 'more', `Show ${nf(Math.min(60, list.length) - cut)} more`); m.type = 'button'; m.onclick = () => draw(1); box.append(el('li', 'last', m)); }
  }; draw(open.has(id)); if (list.length > cut) $('.more', box)?.addEventListener('click', () => open.add(id));
}
const open = new Set(), sum = (list, name) => { const m = new Map(); list.forEach(x => { const k = name(x); if (k) m.set(k, (m.get(k) || 0) + +x.y); }); return m; }, sorted = m => [...m].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n);

// ---------- one line for every visit ----------
const ago = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'Just now' : m < 60 ? `${m} min ago` : m < 24 * 60 && midnight(t) === midnight(Date.now()) ? `${Math.round(m / 60)} h ago` : date({ day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })(t); };
function visits(d) {
  const more = Object.fromEntries(d.data.map(x => [x.eventId, Object.fromEntries((x.eventProperties || []).map(p => [p.dataKey, p.stringValue ?? p.numberValue]))])), V = new Map();
  for (const e of [...d.last].sort((a, b) => a.createdAt < b.createdAt ? -1 : 1)) { let v = V.get(e.visitId); if (!v) V.set(e.visitId, v = { e, pages: 0, goods: [], did: new Set(), other: new Set() });
    v.at = Date.parse(e.createdAt); const tag = new URLSearchParams(e.urlQuery || '').get('utm_source'), f = from(tag) || (e.referrerDomain && !/akkhanenterprises/.test(e.referrerDomain) ? from(e.referrerDomain) : ''); if (f) v.from ||= f;
    const m = more[e.id] || {}, s = e.eventName ? m.p : slugOf(e.urlPath); if (e.eventName !== 'order' && goods[s] && !v.goods.includes(s)) v.goods.push(s);
    if (e.eventName) { const n = e.eventName; if (n === 'search' || n === 'search-none') { if (m.q) v.did.add(`Searched “${m.q}”`); } else if (n === 'social') v.did.add('Opened ' + (m.to || 'social media')); else if (DID[n]) v.did.add(DID[n]); } else { v.pages++; const c = clean(e.urlPath), r = c.match(/^categories\/(\w+)/); if (!slugOf(e.urlPath)) v.other.add(r ? RANGE[r[1]] : /^brands\//.test(c) ? c.slice(7) : PAGE[c] || ''); } }
  const list = [...V.values()].sort((a, b) => b.at - a.at), box = $('#visits'), draw = n => { box.replaceChildren(...(list.length ? list.slice(0, n).map(v => {
    const head = el('p', 'v-who', el('b', '', place(v.e.city, v.e.country)), [DEVICE[v.e.device], v.from && 'from ' + v.from].filter(Boolean).map(x => ' · ' + x).join('')), pics = el('div', 'v-pics', ...v.goods.slice(0, 6).map(s => { const a = el('a', 'im'), i = new Image(), g = goods[s]; a.href = 'products/' + s + '.html'; a.title = g.name; i.src = g.cut; i.alt = g.name; i.loading = 'lazy'; a.style.setProperty('--tile', g.tile); a.append(i); return a; }), v.goods.length > 6 ? el('span', 'v-n', '+' + (v.goods.length - 6)) : null);
    const said = v.goods.length ? `Looked at ${v.goods.length} product${v.goods.length === 1 ? '' : 's'}` : 'Opened ' + ([...v.other].filter(Boolean).slice(0, 3).join(', ') || 'a page'); return el('li', '', el('time', '', ago(v.at)), head, el('p', 'v-what', v.pages ? said : ''), v.goods.length ? pics : null, v.did.size ? el('p', 'v-did', ...[...v.did].slice(0, 5).map(x => el('span', HOT.has(x) ? 'hot' : '', x))) : null);
  }) : [el('li', 'none', 'Nobody yet')])); if (list.length > n) { const m = el('button', 'more', 'Show more'); m.type = 'button'; m.onclick = () => { visits.n = n + 12; draw(n + 12); }; box.append(el('li', 'last', m)); } }; draw(visits.n || 6);
}

// ---------- the board ----------
function paint(d) {
  const { stats: n, before: o, s } = d, who = +n.visitors || 0, ev = Object.fromEntries(d.events.map(e => [e.name, +e.visitors || 0])), old = +o.visitors || 0, diff = who - old, delta = $('#delta');
  $('#who').textContent = nf(who); $('#whoL').textContent = (who === 1 ? 'person ' : 'people ') + { today: 'today', yesterday: 'yesterday', d7: 'in 7 days', d30: 'in 30 days' }[d.k];
  const fair = d.since && d.since <= s.a0 + DAY; delta.className = !fair || !diff ? '' : diff > 0 ? 'up' : 'down'; delta.replaceChildren(...(!fair ? [d.since ? `Counting since ${date({ day: 'numeric', month: 'long' })(d.since)}` : ''] : !diff ? [`Same as ${s.than}`] : [el('b', '', `${diff > 0 ? '▲' : '▼'} ${nf(Math.abs(diff))} ${diff > 0 ? 'more' : 'fewer'}`), ` than ${s.than} (${nf(old)})`]));
  const time = n.visits ? n.totaltime / n.visits : 0; $('#small').textContent = who ? `${nf(n.pageviews)} pages opened. About ${time < 60 ? nf(time) + ' seconds' : nf(time / 60) + ' min'} a visit.` : 'The moment someone opens the shop, it shows here.'; columns(d);
  rows('#did', [['Came to the shop', who], ['Opened a product', +d.seen.visitors || 0], ['Added to order', ev.add || 0], ['Pressed WhatsApp', ev.whatsapp || 0], ['Sent the order on WhatsApp', ev.order || 0], ...(ev.call ? [['Pressed call', ev.call]] : [])].map(([name, x]) => ({ name, n: x })), { max: Math.max(1, who), show: 9 });
  const g = sum(d.pages, x => goods[slugOf(x.x)] && slugOf(x.x)); rows('#goods', sorted(g).map(x => ({ ...x, name: goods[x.name].name, img: goods[x.name].cut, tile: goods[x.name].tile, href: 'products/' + x.name + '.html' })), { show: 8, none: 'No product opened yet' }); $('#goodsN').textContent = g.size ? `${nf(g.size)} of ${Object.keys(goods).length} products were opened` : '';
  // a tagged link and its website name the same visit, so the larger of the two counts, never both
  const a = sum(d.domains, x => from(x.x)), b = sum(d.tags, x => from(x.x)), f = new Map(); for (const k of new Set([...a.keys(), ...b.keys()])) f.set(k, Math.max(a.get(k) || 0, b.get(k) || 0)); const known = [...f.values()].reduce((x, y) => x + y, 0); if (who > known) f.set('Direct (a link or WhatsApp)', who - known);
  rows('#from', sorted(f), { none: 'Nobody yet' }); rows('#device', sorted(sum(d.devices, x => DEVICE[x.x] || 'Other')), { none: 'Nobody yet' }); rows('#city', sorted(sum(d.cities, x => place(x.x, x.country))), { none: who ? 'Not known for these visits' : 'Nobody yet' });
  const w = l => l.map(x => ({ name: x.value, n: +x.total })); rows('#words', w(d.words), { none: 'No searches yet' }); rows('#none', w(d.none), { none: 'Nothing so far' }); visits(d);
}
let k = 'today', turn = 0; const seen = {}, board = $('#board'), gate = $('#gate'), note = $('#note');
async function go(fresh) {
  const me = ++turn, c = seen[k]; if (c) paint(c); if (c && !fresh && Date.now() - c.now < 6e4) return; board.classList.add('busy');
  try { const d = await load(k); seen[k] = d; if (me !== turn) return; paint(d); note.hidden = true; board.classList.remove('first'); }
  catch (e) { if (me !== turn) return; if (e.message === 'code') { store.set(KEY, null); return shut('This link does not work any more. Ask for a new one.'); } note.hidden = false; }
  board.classList.remove('busy');
}
const live = () => ask('active').then(x => { const n = +x.visitors || 0; $('#live').hidden = false; $('#live').classList.toggle('on', n > 0); $('#live span').textContent = n ? `${nf(n)} here now` : 'Nobody right now'; }).catch(() => { });

// ---------- the door ----------
const read = x => { const t = String(x || '').trim(), m = t.match(/(?:^#?|\/)(us|eu)\/(?:share\/)?([A-Za-z0-9_-]{8,40})/) || t.match(/umami\.is()\/share\/([A-Za-z0-9_-]{8,40})/); return m && { region: m[1] || 'eu', code: m[2] }; }; // the shop's numbers are kept in the EU
const store = { get: (k, s = localStorage) => { try { return s.getItem(k); } catch { return null; } }, set: (k, v, s = localStorage) => { try { if (v === null) s.removeItem(k); else s.setItem(k, v); } catch { /* private window: nothing is kept */ } } };
const kept = () => { try { const o = JSON.parse(store.get(KEY)); return o && o.c ? o : null; } catch { return null; } }, TAB = 'akVisitorsTab', REST = 3e5;
const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))), raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), bytes = s => new TextEncoder().encode(s);
const keyOf = async (pin, salt) => crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 4e5, hash: 'SHA-256' }, await crypto.subtle.importKey('raw', bytes(pin), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
async function keep(x, pin) { const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyOf(pin, salt), bytes(`${x.region}/${x.code}`)); store.set(KEY, JSON.stringify({ s: b64(salt), i: b64(iv), c: b64(c), bad: 0, until: 0 })); }
async function unlock(o, pin) { const c = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw(o.i) }, await keyOf(pin, raw(o.s)), raw(o.c)); return read(new TextDecoder().decode(c)); }
let fresh = null;
function door(which, msg) {
  share = pass = null; Object.keys(seen).forEach(q => delete seen[q]); store.set(TAB, null, sessionStorage); board.hidden = true; board.classList.add('first'); gate.hidden = false; $('#live').hidden = true; $('#full').href = 'https://cloud.umami.is'; $('#gateMsg').textContent = msg || '';
  for (const n of ['pin', 'new', 'link']) { const f = $('#f-' + n); f.hidden = n !== which; f.reset(); } if (which !== 'link') $(`#f-${which} input`).focus();
}
const shut = msg => door(kept() ? 'pin' : 'link', msg);
function start(x) {
  share = x; pass = null; if (store.get('akVisitorsOk') !== '1') { store.set(OFF, '1'); store.set('akVisitorsOk', '1'); }
  stay(); me(); gate.hidden = true; board.hidden = false; $('#full').href = `https://cloud.umami.is/analytics/${x.region}/share/${x.code}`; go(); live();
}
const stay = () => { if (share) store.set(TAB, JSON.stringify({ x: `${share.region}/${share.code}`, t: Date.now() }), sessionStorage); };
// the private link: is it right? then a PIN
async function arrive(x) { share = x; pass = null; try { await enter(); fresh = x; door('new'); } catch (e) { fresh = null; shut(e.message === 'code' ? 'This link did not work. Copy the whole link and try again.' : 'No answer from the internet. Try again.'); } }
const busy = (f, on) => { $('[type=submit]', f).disabled = on; };
$('#f-link').onsubmit = async e => { e.preventDefault(); const f = e.target, x = read(f.link.value); if (!x) { $('#gateMsg').textContent = 'That does not look like the right link. Paste the whole link.'; return; } busy(f, true); await arrive(x); busy(f, false); };
$('#f-new').onsubmit = async e => {
  e.preventDefault(); const f = e.target, p = f.pin.value.trim(); if (!/^\d{4,8}$/.test(p)) { $('#gateMsg').textContent = 'Use 4 to 8 numbers.'; f.pin.focus(); return; } if (/^(\d)\1+$|^(1234|12345|123456|1234567|12345678)$/.test(p)) { $('#gateMsg').textContent = 'That one is too easy to guess.'; f.pin.focus(); return; } if (p !== f.same.value.trim()) { $('#gateMsg').textContent = 'The two PINs are not the same.'; f.same.focus(); return; }
  busy(f, true); const x = fresh; await keep(x, p); busy(f, false); fresh = null; f.reset(); start(x);
};
$('#f-pin').onsubmit = async e => {
  e.preventDefault(); const f = e.target, o = kept(); if (!o) return shut(); const wait = Math.ceil((o.until - Date.now()) / 6e4); if (wait > 0) { $('#gateMsg').textContent = `Too many wrong PINs. Wait ${wait} ${wait === 1 ? 'minute' : 'minutes'}.`; f.reset(); return; }
  busy(f, true); try { const x = await unlock(o, f.pin.value.trim()); store.set(KEY, JSON.stringify({ ...o, bad: 0, until: 0 })); f.reset(); start(x); } catch {
    const bad = (o.bad || 0) + 1; if (bad >= 12) { store.set(KEY, null); shut('Too many wrong PINs. Open your private link again.'); } else { store.set(KEY, JSON.stringify({ ...o, bad, until: bad % 4 ? 0 : Date.now() + bad * 15e3 })); $('#gateMsg').textContent = 'Wrong PIN.'; f.reset(); f.pin.focus(); }
  } busy(f, false);
};
$('#lock').onclick = () => shut(); $('#newPin').onclick = () => { const x = share; fresh = x; door('new'); };
const me = () => { let off = false; try { off = localStorage.getItem(OFF) === '1'; } catch { /* nothing kept */ } $('#me').setAttribute('aria-checked', off); $('#meL').textContent = off ? 'Your own visits from this device are not counted.' : 'Your own visits are being counted too.'; };
$('#me').onclick = () => { try { if (localStorage.getItem(OFF) === '1') localStorage.removeItem(OFF); else localStorage.setItem(OFF, '1'); } catch { /* nothing kept */ } me(); };
$$('[name=k]').forEach(r => { r.onchange = () => { k = r.value; go(); }; }); $('#again').onclick = () => go(1);
$('#asTable').onclick = e => { const t = $('#table'); t.hidden = !t.hidden; e.currentTarget.setAttribute('aria-expanded', !t.hidden); e.currentTarget.textContent = t.hidden ? 'Show as a table' : 'Hide the table'; };
$$('[data-copy]').forEach(b => { b.onclick = async () => { const t = b.dataset.copy; try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; } catch { prompt('Copy this link', t); } setTimeout(() => { b.textContent = 'Copy'; }, 2200); }; });
let left = 0; setInterval(() => { if (share && !D.hidden && !board.hidden) { stay(); live(); go(1); } }, 6e4);
D.addEventListener('visibilitychange', () => { if (!share || board.hidden) return; if (D.hidden) { left = Date.now(); stay(); } else if (left && Date.now() - left > REST) shut(); else { live(); go(); } });
// the code never stays in the address, so a copied address opens nothing
const byLink = () => { const x = read(location.hash); if (location.hash) history.replaceState(null, '', location.pathname + location.search); return x; };
addEventListener('hashchange', () => { const x = byLink(); if (x) arrive(x); });
const list = D.createElement('script'); list.src = 'assets/search-data.js';
const boot = async () => { try { const j = await fetch('assets/products.json').then(r => r.json()); goods = Object.fromEntries(j.i.map(([s, n, b]) => [s, { name: j.b[b] + ' ' + n, cut: 'img/s/' + s + '.webp', tile: '' }])); } catch { goods = {}; } const x = byLink(); if (x) return arrive(x); let t; try { t = JSON.parse(store.get(TAB, sessionStorage)); } catch { /* nothing kept */ } if (t && Date.now() - t.t < REST && kept()) start(read(t.x)); else shut(); };
list.onload = boot; list.onerror = boot; D.head.append(list);
