// The pieces every page shares: head, top, menu, card, foot.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { called } from './src/name.js'; import { placeOf, wallOf } from './stage.mjs'; export { called };
const HERE = path.dirname(fileURLToPath(import.meta.url)), J = f => JSON.parse(fs.readFileSync(path.join(HERE, 'data', f), 'utf8'));
export const SITE = 'https://akkhanenterprises.store/', V = process.env.AK_V || '1', SHOP = J('shop.json'), SI = J('icons.json');
export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const rs = n => 'Rs ' + n.toLocaleString('en-US');
// short plain words for the kind of a product, and only sentences among its points: what repeats a number or another point is left out
const TT = J('titles.json'), W2 = t => new Set(t.toLowerCase().match(/[\p{L}\d.]+/gu) || []), points = L => { const out = []; for (const t of L || []) { if (/^[A-Z][\w /.-]{2,24}: /.test(t)) continue; const a = W2(t); if (out.some(o => { const b = W2(o), n = [...a].filter(x => b.has(x)).length; return n / Math.max(1, Math.min(a.size, b.size)) > .6; })) continue; out.push(t.replace(/ — /g, ': ').replace(/\s+/g, ' ').trim()); } return out; };
// what the owner changed on the control page counts more than the catalog
const LIVE = (() => { try { return JSON.parse(fs.readFileSync(new URL('../../assets/live.json', import.meta.url), 'utf8')).p || {}; } catch { return {}; } })();
// long descriptions: the first two sentences say what it is, the rest was decoration
const brief = t => { const L = String(t || '').split(/(?<=[a-z)%\d°”"])\. (?=[A-Z])/); return String(t || '').length > 200 && L.length > 2 ? L.slice(0, 2).join('. ') + '.' : t; };
export const ALL = J('catalog.json').map(p => ({ ...p, t: TT[p.s] || p.t, ab: brief(p.ab), pt: points(p.pt), ...(LIVE[p.s]?.r !== undefined ? { p: +LIVE[p.s].r || 0, v: 0, sz: [], kt: '' } : {}) })), CATS = J('cats.json'), BRANDS = J('brands.json');
export const P = Object.fromEntries(ALL.map(p => [p.s, p])), cat = k => CATS.find(c => c.k === k), brand = k => BRANDS.find(b => b.k === k);
const s = d => `<svg class="ln0" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, f = d => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
export const I = {
  search: s('<circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.8 15.8 5 5"/>'), bag: s('<path d="M5.4 8.2h13.2l1 12.3H4.4z"/><path d="M8.6 10.6V7.2a3.4 3.4 0 0 1 6.8 0v3.4"/>'), menu: s('<path d="M3.5 8h17M3.5 16h17"/>'), x: s('<path d="m5.5 5.5 13 13m0-13-13 13"/>'),
  plus: s('<path d="M12 5v14M5 12h14"/>'), minus: s('<path d="M5 12h14"/>'), ok: s('<path d="m5 12.6 4.6 4.6L19.4 7"/>'), l: s('<path d="M14.5 5.5 8 12l6.5 6.5"/>'), r: s('<path d="M9.5 5.5 16 12l-6.5 6.5"/>'), pin: s('<path d="M12 21.2s7-6.3 7-11.4a7 7 0 1 0-14 0c0 5.100 7 11.400 7 11.400z"/><circle cx="12" cy="9.700" r="2.500"/>'),
  tel: s('<path d="M6.500 3.800h3l1.500 4-2 1.500a12 12 0 0 0 5.700 5.700l1.500-2 4 1.500v3a1.900 1.900 0 0 1-2 1.900A16.500 16.500 0 0 1 4.600 5.800a1.900 1.900 0 0 1 1.900-2z"/>'), shop: s('<path d="M4 10v10.200h16V10"/><path d="M3 9.500 4.800 3.800h14.400L21 9.500a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/><path d="M9.500 20v-5.500h5V20"/>'), chat: s('<path d="M4 5h16v11.500h-8.500L7 20.500v-4H4z"/><path d="M8 9h8M8 12.300h5"/>'), shield: s('<path d="M12 3 5 5.800v5.700c0 4.500 3 7.900 7 9.500 4-1.600 7-5 7-9.500V5.800z"/><path d="m8.800 12 2.300 2.300 4.200-4.500"/>'), cash: s('<rect x="3" y="6.500" width="18" height="11" rx="1.500"/><circle cx="12" cy="12" r="2.500"/>'),
  cmp: s('<rect x="4" y="5" width="6.500" height="14" rx="1.200"/><rect x="13.500" y="5" width="6.500" height="14" rx="1.200"/>'), share: s('<path d="M12 15V4m0 0L8 8m4-4 4 4"/><path d="M5 13v6.500h14V13"/>'), wa: f(SI.whatsapp), ig: f(SI.instagram), fb: f(SI.facebook), yt: f(SI.youtube), tt: f(SI.tiktok)
};
const LOGO = fs.readFileSync(path.join(HERE, 'data/logo.svg'), 'utf8').replace(/<svg[^>]*>/, '<svg class="lg" viewBox="0 0 968.1 200" fill="currentColor" role="img" aria-label="AK Khan Enterprises">').replace(/(\d+\.\d)\d+/g, '$1').trim();
export const logo = (c = 'lg') => `<svg class="${c}" viewBox="0 0 968 200" aria-hidden="true"><use href="#lg"/></svg>`, logoShape = LOGO.replace(/^<svg[^>]*>|<\/svg>$/g, '');
export const NUM = '923067000682', wa = t => `https://wa.me/${NUM}?text=${encodeURIComponent(t)}`, HELLO = 'Assalam-o-Alaikum, I have a question.';
export const SOC = [['Instagram', 'https://www.instagram.com/akkhanenterprises', 'ig'], ['Facebook', 'https://www.facebook.com/profile.php?id=61595712927205', 'fb'], ['YouTube', 'https://www.youtube.com/@AkKhanEnterprisesQuetta', 'yt'], ['TikTok', 'https://www.tiktok.com/@akkhanenterprises5', 'tt']];
export const MAP = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('AK Khan Enterprises, Faiz Muhammad Street, Liaqat Bazar, Quetta');
export const ADDR = 'Faiz Muhammad Street, Liaqat Bazar, Quetta';

export const head = ({ r = '', title, desc, url, img, ld = [], css = [], pre = '', robots = '', tc = '#050607' }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${robots ? `<meta name="robots" content="${robots}">\n` : ''}<link rel="canonical" href="${SITE + url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="AK Khan Enterprises"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE + url}"><meta property="og:image" content="${SITE + (img || 'img/share.jpg')}"><meta name="twitter:card" content="summary_large_image">
<meta name="google-site-verification" content="yx3JWJilZ__oYQ__L0v5CNOgbSPTKCCUnkHxTWdK4MA">
<meta name="theme-color" content="${tc}">
<link rel="icon" href="${r}assets/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${r}apple-touch-icon.png"><link rel="manifest" href="${r}manifest.webmanifest">
<link rel="preload" href="${r}assets/fonts/poppins-500.woff2" as="font" type="font/woff2" crossorigin>
${pre}<link rel="stylesheet" href="${r}assets/ak.css?v=${V}">${css.map(c => `<link rel="stylesheet" href="${r}assets/${c}?v=${V}">`).join('')}
<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/visitors*"}}]},"eagerness":"moderate"}]}</script>
<script type="module" src="${r}assets/js/app.js?v=${V}"></script>${SHOP.umami ? `\n<script defer src="https://cloud.umami.is/script.js" data-website-id="${SHOP.umami}" data-domains="akkhanenterprises.store" data-do-not-track="true"></script>` : ''}
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>`;

export const top = (r = '', cur = '') => `<a class="skip" href="#main">Skip to the content</a>
<header class="hd" id="hd"><div class="w">
<a class="logo" href="${r || './'}" aria-label="AK Khan Enterprises, home">${logo()}</a>
<nav class="nav" aria-label="Main">${CATS.filter(c => c.nav).map(c => `<a href="${r}categories/${c.k}.html" data-m="${c.k}"${cur === c.k ? ' aria-current="page"' : ''}>${c.nav}</a>`).join('')}<a href="${r}brands/" data-m="brands"${cur === 'brands' ? ' aria-current="page"' : ''}>Brands</a></nav>
<div class="ic"><button type="button" data-open="find" aria-label="Search">${I.search}</button><a class="bag" href="${r}order.html" aria-label="Your order">${I.bag}<span class="bag-n"></span></a><button class="mb" type="button" data-open="menu" aria-label="Menu">${I.menu}</button></div>
</div><div class="mega" id="mega"></div></header>
<div class="shade" id="shade"></div>`;

export const foot = (r = '') => `<footer class="ft">
<div class="w ft-t"><div><h2>Visit the shop</h2><p>Liaqat Bazar, Quetta. Send a message first and we check the price and the stock for you.</p><div class="bt"><a class="b" href="${MAP}" target="_blank" rel="noopener">${I.pin}Open the map</a><a class="b o g" href="${wa(HELLO)}" target="_blank" rel="noopener">${I.wa}WhatsApp</a></div></div>
<dl><div><dt>Address</dt><dd>${ADDR}</dd></div><div><dt>WhatsApp</dt><dd><a href="${wa(HELLO)}" target="_blank" rel="noopener">0306-7000682</a></dd></div><div><dt>Phone</dt><dd><a href="tel:+92812502777">081-2502777</a></dd></div><div><dt>Email</dt><dd><a href="mailto:akkhanenterprises682@gmail.com">akkhanenterprises682<wbr>@gmail.com</a></dd></div></dl></div>
<div class="w ft-l"><div><h3>Shop</h3>${CATS.slice(0, 6).map(c => `<a href="${r}categories/${c.k}.html">${c.n}</a>`).join('')}</div><div><h3>More</h3>${CATS.slice(6).map(c => `<a href="${r}categories/${c.k}.html">${c.n}</a>`).join('')}<a href="${r}brands/">All brands</a></div><div><h3>Help</h3><a href="${r}order.html">Your order</a><a href="${r}support.html">How to order</a><a href="${r}faq.html">Questions</a><a href="${r}compare.html">Compare</a></div><div><h3>About</h3><a href="${r}about.html">The shop</a><a href="${r}credits.html">Sources</a><a href="${r}contact.html">Contact</a><a href="${r}terms.html">Terms</a><a href="${r}privacy.html">Privacy</a></div></div>
<div class="w ft-b"><span>© 2026 AK Khan Enterprises, Quetta</span><span class="soc">${SOC.map(([n, u, i]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="${n}">${I[i]}</a>`).join('')}</span></div>
</footer>
<div class="toast" id="toast" role="status" aria-live="polite"><span></span><a href="${r}order.html">See order</a></div>`;

export const page = (o, body) => `${head(o)}
<body data-r="${o.r || ''}"${o.cls ? ` class="${o.cls}"` : ''}${o.data || ''}>
${top(o.r, o.cur)}
<main id="main">
${body}
</main>
${foot(o.r)}
${o.cls === 'pp' || o.nowa ? '' : `<a class="wf" href="https://wa.me/923067000682?text=${encodeURIComponent('Assalam-o-Alaikum')}" target="_blank" rel="noopener" aria-label="Write to us on WhatsApp">${I.wa}</a>
`}</body>
</html>
`;

export const price = p => p.p ? `<span class="c-p">${p.v && !p.kt ? '<small>From</small> ' : ''}${rs(p.p)}${p.kt ? `<small class="kt">${esc(p.kt)}</small>` : ''}</span>` : `<span class="c-p ask">${I.wa}Ask for the price</span>`;
export const card = (p, r = '', eager = false) => `<article class="c" style="--a:${wallOf(p.s)};--p:url(/img/e/s/${placeOf(p)}.webp)"><a class="c-i" href="${r}products/${p.s}.html" tabindex="-1" aria-hidden="true"><img src="${r}img/t/${p.s}.webp" alt=""${eager ? '' : ' loading="lazy"'} decoding="async"></a>${logo('c-l')}<button class="add" type="button" data-add="${p.s}" aria-label="Add ${esc(p.n)} to your order"><span class="pl2">${I.plus}</span><span class="ok">${I.ok}</span></button><span class="c-b">${brand(p.b).n}</span><h3 class="c-n"><a href="${r}products/${p.s}.html">${esc(called(p.sn, p.t).h)}</a></h3><span class="c-t">${esc(called(p.sn, p.t).c || p.t)}</span>${price(p)}</article>`;
export const rail = (id, title, sub, list, r = '', url = '') => `<section class="sec" aria-labelledby="${id}"><div class="w sh"><h2 id="${id}">${title}${sub ? ` <span>${sub}</span>` : ''}</h2>${url ? `<a class="lk" href="${r + url}">See all</a>` : ''}<div class="ar" data-ar="${id}-r"><button type="button" aria-label="Back">${I.l}</button><button type="button" aria-label="Next">${I.r}</button></div></div><div class="rail" id="${id}-r" tabindex="0" role="group" aria-label="${esc(title)}">${list.map(p => card(p, r)).join('')}</div></section>`;
export const crumbs = (r, L) => `<nav class="cr" aria-label="You are here"><ol>${L.map(([n, u], i) => `<li>${u ? `<a href="${r}${u}">${n}</a>` : `<span aria-current="page">${n}</span>`}</li>`).join('')}</ol></nav>`;
export const ldCrumbs = L => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: L.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n.replace(/&amp;/g, '&'), item: SITE + (u ?? '') })) });
export const ldShop = { '@context': 'https://schema.org', '@type': 'ElectronicsStore', '@id': SITE + '#shop', name: 'AK Khan Enterprises', url: SITE, telephone: '+92-306-7000682', email: 'akkhanenterprises682@gmail.com', image: SITE + 'img/share.jpg', address: { '@type': 'PostalAddress', streetAddress: 'Faiz Muhammad Street, Liaqat Bazar', addressLocality: 'Quetta', addressRegion: 'Balochistan', addressCountry: 'PK' }, sameAs: SOC.map(x => x[1]) };
