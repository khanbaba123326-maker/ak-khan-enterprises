// The pieces every page shares: head, header, footer, cards, product line-ups.
import { P, L, C, STUDIO, TH, I, CATS, BRANDS, SITE, SHOP, METRIC, LADDER, GROUP, esc, tidy, codes, num, kind, ghost, nameOf, cutS, cut, stage, tone, brandSlug, waAsk, fact } from './lib.mjs';
export const V = process.env.AK_V || '1';
const LOGO = '<svg class="ak" viewBox="0 0 244 200" fill="currentColor" aria-hidden="true"><path d="M122 2l3 3 32 52 4 7-.5 1.5L83 65l38.500-62.500zM169 80l3 2 12 20-8 11-16 27 34 54 1.500 4.500h-26l-23-37-3.500 3.500-20.500 33.500-74.500-.5 57-92-.5-2.500h-44l-.5-1.500L73.500 81.500 147 82l-58 93 .5 1.500h20l59-96zM193 118h1l7 11 41.500 69.500h-26L214 196l-34-56 7-13 6-8zM49 120l26.500-.5.5 1.500-37 59-10 18-26.500.5L2 197l47-76z"/></svg>';
export const logo = LOGO;
export const words = s => esc(s).split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ');
export const img = (R, src, w, h, alt = '', x = 'loading="lazy" decoding="async"') => `<img src="${R}${src}" width="${w}" height="${h}" alt="${esc(alt)}" ${x}>`;
export const cutImg = (R, s, alt = '', x, small = true) => { const c = C[s] || { w: 900, h: 900 }, k = small ? Math.min(1, 640 / Math.max(c.w, c.h)) : 1; return img(R, small ? cutS(s) : cut(s), Math.round(c.w * k), Math.round(c.h * k), alt, x); };

// the product in AK Khan's own studio. sq: upright tile (1200x1248), w: wide (2400x1350); each with a lighter copy
export const studio = (R, s, wide, sizes, alt = '', x = 'loading="lazy" decoding="async"') => { const d = `${R}assets/studio/`, v = '?v=' + STUDIO[s].v; return `<img src="${d}${wide ? 'w/' : ''}${s}.webp${v}" srcset="${wide ? `${d}wm/${s}.webp${v} 1200w, ${d}w/${s}.webp${v} 2400w` : `${d}s/${s}.webp${v} 640w, ${d}${s}.webp${v} 1200w`}" sizes="${sizes}" width="${wide ? 2400 : 1200}" height="${wide ? 1350 : 1248}" alt="${esc(alt)}" ${x}>`; };

export function head(o) {
  const R = o.R, u = SITE + (o.path === 'index.html' ? '' : o.path);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
${o.verify ? '<meta name="google-site-verification" content="yx3JWJilZ__oYQ__L0v5CNOgbSPTKCCUnkHxTWdK4MA">\n' : ''}${o.noindex ? '<meta name="robots" content="noindex">\n' : ''}<link rel="canonical" href="${u}">
<meta property="og:type" content="${o.og || 'website'}">
<meta property="og:site_name" content="AK Khan Enterprises">
<meta property="og:url" content="${u}">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:image" content="${SITE}${o.img || 'assets/share.jpg'}">${o.img ? '' : '\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">'}
<meta property="og:image:alt" content="${esc(o.imgAlt || 'AK Khan Enterprises')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${o.colour || '#ffffff'}">
<link rel="preload" href="${R}assets/fonts/ak-sans.woff2" as="font" type="font/woff2" crossorigin>
${o.preload || ''}<link rel="stylesheet" href="${R}assets/ak.css?v=${V}">
<link rel="icon" href="${R}assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="${R}favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="${R}apple-touch-icon.png">
<script>${process.env.AK_FIRST}</script>
<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>
<script type="module" src="${R}assets/js/site.js?v=${V}"></script>
${SHOP.umami ? `<script defer src="https://cloud.umami.is/script.js" data-website-id="${esc(SHOP.umami)}" data-domains="akkhanenterprises.store,www.akkhanenterprises.store"></script>\n` : ''}${(o.ld || []).map(x => `<script type="application/ld+json"${x['@type'] === 'Product' ? ' id="product-data"' : ''}>${JSON.stringify(x).replace(/</g, '\\u003c')}</script>\n`).join('')}</head>
<body class="${o.cls || ''}" data-tone="${o.tone || 'light'}" data-root="${R}"${o.style ? ` style="${o.style}"` : ''}>
`;
}

export const header = (R, cur = '') => `<header class="top" id="top">
<a class="skip" href="#main">Skip to content</a>
<div class="top-in">
<a class="mark" href="${R}index.html">${LOGO}<span><b>AK KHAN</b> <i>ENTERPRISES</i></span></a>
<nav class="nav" aria-label="Main">${CATS.map(([k, n]) => `<a href="${R}categories/${k}.html" data-mega="${k}"${cur === k ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
<div class="top-act"><a class="t-sup" href="${R}support.html"${cur === 'support' ? ' aria-current="page"' : ''}>Support</a><a class="t-i" href="${R}search.html" data-search aria-label="Search">${I.search}</a><a class="t-i bag" href="${R}order.html" aria-label="Your order">${I.bag}<span class="bag-n"></span></a><button class="t-i t-menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="menu">${I.menu}${I.x}</button></div>
</div>
</header>
<div class="menu" id="menu" hidden><nav aria-label="Menu"><ul class="menu-big">${CATS.map(([k, n]) => `<li><a href="${R}categories/${k}.html"><span>${n}</span>${cutImg(R, LEAD[k])}</a></li>`).join('')}</ul><ul class="menu-small"><li><a href="${R}explore.html">Films</a></li><li><a href="${R}compare.html">Compare</a></li><li><a href="${R}support.html">Support</a></li><li><a href="${R}about.html">About the shop</a></li><li><a href="${R}contact.html">Contact</a></li></ul><a class="b b1" href="${waAsk}" target="_blank" rel="noopener">${I.wa}<span>0306-7000682</span></a></nav></div>
`;
export const LEAD = { drones: 'dji-air-3s', cctv: 'ezviz-outdoor-camera', displays: 'sony-65-inch-bravia', networking: 'ruijie-wifi-router', audio: 'audionic-party-speaker', headphones: 'trance-airbud-815' };

const SOC = [['Instagram', 'https://www.instagram.com/akkhanenterprises'], ['Facebook', 'https://www.facebook.com/profile.php?id=61595712927205'], ['YouTube', 'https://www.youtube.com/@AkKhanEnterprisesQuetta'], ['TikTok', 'https://www.tiktok.com/@akkhanenterprises5']];
export const social = SOC;
export const footer = (R, plain) => `<footer class="foot">
${plain ? '' : `<div class="foot-cta"><h2>See it in the shop.</h2><p>Faiz Muhammad Street, Liaqat Bazar, Quetta. Message us before you come and we tell you if the product is there.</p><div class="acts"><a class="b b1" href="${waAsk}" target="_blank" rel="noopener">${I.wa}<span>Message us</span></a><a class="b b2" href="${R}contact.html">All contacts</a></div></div>`}
<div class="foot-in">
<div><h3>Shop</h3>${CATS.map(([k, n]) => `<a href="${R}categories/${k}.html">${n}</a>`).join('')}</div>
<div><h3>Brands</h3>${['DJI', 'Audionic', 'Dahua', 'Samsung', 'Sony', 'LG', 'Ubiquiti'].map(b => `<a href="${R}brands/${brandSlug(b)}.html">${b}</a>`).join('')}<a href="${R}about.html#brands">All brands</a></div>
<div><h3>Help</h3><a href="${R}support.html">Support</a><a href="${R}faq.html">Questions</a><a href="${R}compare.html">Compare</a><a href="${R}order.html">Your order</a><a href="${R}explore.html">Films</a><a href="${R}about.html">About the shop</a></div>
<div><h3>Contact</h3><a href="${waAsk}" target="_blank" rel="noopener">WhatsApp <span class="nb">0306-7000682</span></a><a href="tel:+92812502777">081-2502777</a><a href="mailto:akkhanenterprises682@gmail.com">Email</a>${SOC.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</div>
</div>
<div class="foot-end"><p>&copy; 2026 AK Khan Enterprises, Quetta. Orders are taken on WhatsApp and in the shop. Nothing is paid on this website.</p><p><a href="${R}privacy.html">Privacy</a><a href="${R}terms.html">Terms</a></p></div>
<div class="foot-word" aria-hidden="true"></div>
</footer>
</body>
</html>
`;

export function card(R, s, x = '') {
  const p = P[s], n = nameOf(p);
  return `<article class="card${x}" data-t="${tone(s)}" style="--tile:${TH[s].tile};--ac:${TH[s].ac}" data-slug="${s}" data-brand="${esc(p.brand)}" data-price="${num(p.price)}" data-name="${esc(p.name.toLowerCase())}" data-tags="${tags(p).join(' ')}"><a class="card-a" href="${R}products/${s}.html"><span class="card-pic">${/ big/.test(x) ? `<img src="${R}assets/studio/b/${s}.webp?v=${STUDIO[s].v}" width="1480" height="708" alt="" loading="lazy" decoding="async">` : studio(R, s, 0, '(max-width:760px) 46vw, (max-width:1080px) 31vw, 24vw')}</span><span class="card-by">${esc(p.brand)}</span><h3>${codes(n)}</h3><p>${tidy(p.tag)}</p></a><div class="card-foot"><p class="price">${esc(p.price)}</p><button type="button" class="add" data-add="${s}" aria-label="Add ${esc(p.short)} to your order">${I.plus}</button></div></article>`;
}

// real products standing on bars whose height is the real number
export function podium(R, list, me, o = {}) {
  const max = Math.max(...list.map(s => METRIC[s].v)), k = METRIC[list[0]].k, [h, t] = o.head || LADDER[k];
  return `<section class="pod" aria-label="${esc(h)}"><div class="wrap sec-h"><h2>${esc(h)}</h2><p>${esc(t)}</p></div><ol class="pod-row" style="--n:${list.length}">${list.map(s => { const m = METRIC[s], v = Math.max(.07, m.v / max); return `<li${s === me ? ' class="me"' : ''} style="--v:${v.toFixed(3)};--bar:${TH[s].bar};--ac:${TH[s].ac}"><a href="${R}products/${s}.html"${s === me ? ' aria-current="page"' : ''}><span class="pod-pic">${cutImg(R, s)}</span><span class="pod-bar"><b>${tidy(m.t)}</b></span><span class="pod-name">${codes(nameOf(P[s]))}</span><span class="pod-price">${esc(P[s].price)}</span></a></li>`; }).join('')}</ol></section>`;
}

const all = p => [p.name, p.tag, p.lead, p.rest, ...p.ticks, ...p.spec.map(s => s.join(' ')), ...p.facts.map(f => f.join(' '))].join(' | ');
export function tags(p) {
  const a = all(p), k = kind(p), m = METRIC[p.slug], r = [], pr = num(p.price), on = (t, c) => c && r.push(t);
  if (p.cat === 'drones') { on('light', /24[6-9](\.\d)? ?g|135 ?g|under 250/i.test(a)); on('far', m && m.v >= 40); on('film', /1-inch|1 inch|4\/3/.test(a)); on('work', /business/.test(GROUP[p.slug])); on('low', pr < 100000); }
  if (p.cat === 'cctv') { on('wifi', /^(IMOU|EZVIZ|V380|iCSee)$/.test(p.brand)); on('out', k === 'cam' && /IP6[5-8]|outdoor/i.test(a)); on('night', k === 'cam' && m && m.v >= 30); on('colour', k === 'cam' && /starlight|night colo|full-?colo|warm light|dual.light/i.test(a)); on('sharp', k === 'cam' && /\b(4K|8 ?MP|5 ?MP|4 ?MP)\b/.test(a)); on('rec', k === 'rec' || k === 'server'); }
  if (p.cat === 'displays') { on('s' + m.v, 1); on('gtv', /Google TV/.test(a)); on('low', pr < 160000); }
  if (p.cat === 'networking') { on(k, 1); on('w6', /Wi-?Fi 6|AX\d/i.test(a)); on('low', pr < 6000); }
  if (p.cat === 'audio') { on('bat', /battery|playtime|rechargeable/i.test(a)); on('tv', /soundbar|home theat|cinema|2\.1|5\.1/i.test(a)); on('mic', /mic/i.test(a)); on('loud', m && m.v >= 100); }
  if (p.cat === 'headphones') { on('anc', /\bANC\b|noise cancell/i.test(a) && k !== 'wired' && !/ENC/.test(fact(p, /noise/i) || '')); on('long', m && m.v >= 40); on('game', k === 'game'); on('sweat', /IPX?5/.test(a)); on('qi', /wireless charging|charged? without a cable|Charges without/i.test(a)); on('neck', k === 'neck'); on('wired', k === 'wired'); on('low', pr < 3500); }
  return r;
}
export const FACETS = {
  drones: [['light', 'Under 250 g'], ['far', '40+ minutes'], ['film', 'Big sensor'], ['low', 'Under Rs 100,000'], ['work', 'For work']], cctv: [['wifi', 'WiFi, for the home'], ['out', 'For outside'], ['night', 'Sees 30 m at night'], ['colour', 'Colour in the dark'], ['sharp', '4MP and more'], ['rec', 'Recorders']],
  displays: [['s43', '43 inch'], ['s55', '55 inch'], ['s65', '65 inch'], ['s75', '75 inch'], ['gtv', 'Google TV']], networking: [['router', 'Routers'], ['ap', 'For the ceiling'], ['switch', 'Switches'], ['w6', 'WiFi 6'], ['low', 'Under Rs 6,000']],
  audio: [['bat', 'Runs on battery'], ['tv', 'For the TV'], ['mic', 'With a mic'], ['loud', '100 W and up']], headphones: [['anc', 'Noise cancelling'], ['long', '40+ hours'], ['game', 'Gaming'], ['sweat', 'Sweat-ready'], ['qi', 'Wireless charging'], ['neck', 'Neckbands'], ['wired', 'Wired'], ['low', 'Under Rs 3,500']]
};
