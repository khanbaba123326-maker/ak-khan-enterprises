// The home page: one uninterrupted flight through the shop, then everything by kind, by price and by brand.
import fs from 'node:fs'; import { ALL, BRANDS, CATS, I, P, SITE, brand, called, card, cat, esc, ldShop, logo, page, rs } from './parts.mjs'; import { wall, why } from './pages.mjs'; import { kinds } from './kinds.mjs';
const J = f => JSON.parse(fs.readFileSync(new URL('./data/' + f, import.meta.url), 'utf8')), H = J('home.json'), HEAD = J('head.json'), N = ALL.length, r = '';
const pay = p => p.p ? (p.v && !p.kt ? '<small>From</small> ' : '') + rs(p.p) : 'Price on WhatsApp', shown = s => { const p = P[s]; return `<div><a class="br" href="brands/${p.b}.html">${brand(p.b).n}</a><h2>${esc(called(p.sn, p.t).h)}</h2></div><div class="r"><p class="p">${pay(p)}</p><div class="by"><a class="b" href="products/${p.s}.html">See it</a><button class="b o" type="button" data-put="${p.s}">Add to order</button></div></div>`; };
const seen = (t, L) => `<p>${t}</p><dl>${L.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
// what comes behind the display of the Pocket 4, see src/reel.js: layer after layer, each with the maker's own pictures or film (and their upright versions for phones)
const HD = J('hd.json'), T4 = 'trance-t400-trolley-speaker', hd = (n, k, fit, fitm) => { const [w, h] = HD[n]; return `<img class="md" data-k="${k}" data-src="hd/${n}" data-m="hd/${n}-m" data-a="${(w / h).toFixed(4)}" data-fit="${fit}" data-fitm="${fitm}" alt="${k === 'f' ? esc(P[n].n) : ''}" decoding="async">`; };
const move = (n, a, am) => `<canvas class="md" data-k="a" data-q="${n}" data-a="${a}" data-am="${am}" aria-hidden="true"></canvas>`, film = (n, a, am) => `<video class="md" data-k="f" data-src="${n}" data-m="1" data-a="${a}" data-am="${am}" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>`, RIM = '<i class="rim"></i>', ly = (k, ...m) => `<div class="ly" data-l="${k}">${m.join('')}</div>`, HV = [1.7778, .5625], UP = [1.7778, .6716];
const REEL = [ly('m5a', move('m5-fly', 1.7778, .6721)), ly('m5b', move('m5-in', ...HV)), ly('m5w', film('m5p-world', ...UP)),
  ly('a6', `<img class="md" data-k="img" data-src="y/a6-hero" data-m="y/a6-hero-m" data-a="1.7778" data-am=".6721" alt="${esc(P['osmo-action-6'].n)}" decoding="async"><img class="md" data-k="near" data-in="img" data-part=".36,.42,.62,.80" data-partm=".16,.44,.86,.72" data-src="y/a6-near" data-m="y/a6-near-m" data-a="1" alt="" decoding="async">`), ly('a6b', move('a6-in', 2, .6)), ly('a6w', film('a6-world', ...UP), RIM),
  ly('t4', '<img class="md" data-k="bg" data-src="e/skyline" data-a="1.6" alt="" decoding="async">', hd(T4 + '-2', 'r', '.5,.80,.56,.47', '.92,.5,.5,.42'), hd(T4, 'f', '.5,.68,.60,.555', '.62,.47,.5,.46')),
  ly('a3', film('a3s-hover', ...HV), RIM), ly('a3w', film('a3s-world', ...UP), RIM), ly('n2', film('neo2-hover', 1.8519, .5625))].join('\n');
// the stops, the way between them in window heights, and the ones that show a product (they carry the sign)
const LEN = [1.2, 1.2, 1.2, 1.2, 2.5, 2.7, 1.6, 2.2, 1.6, 1.6, 1.5, 1.6], TOP = LEN.reduce((a, v) => [...a, a[a.length - 1] + v], [0]);
const one = s => { const p = P[s], c = cat(p.c), n = c.nav || c.n; return `<div class="tx">${shown(s).replace(`<button class="b o" type="button" data-put="${s}">Add to order</button>`, `<a class="b o" href="categories/${c.k}.html">All ${esc(/^(WiFi|TVs)/.test(n) ? n : n.toLowerCase())}</a>`)}</div>`; }, by = (t, L) => `<div class="tx see">${seen('Filmed with the ' + t, L)}</div>`;
export const home = () => { return page({ title: 'AK Khan Enterprises | Drones, cameras, TVs, sound and WiFi in Quetta', desc: `Drones, cameras, TVs, speakers, security and WiFi: ${N.toLocaleString('en-US')} products from ${BRANDS.length} brands at AK Khan Enterprises, Liaqat Bazar, Quetta.`, url: '', cls: 'hm', data: ' data-p="home"', pre: '<link rel="preload" as="image" href="img/y/one-poster.webp" fetchpriority="high">\n', ld: [ldShop, { '@context': 'https://schema.org', '@type': 'WebSite', name: 'AK Khan Enterprises', url: SITE, potentialAction: { '@type': 'SearchAction', target: SITE + 'search.html?q={search_term_string}', 'query-input': 'required name=search_term_string' } }] }, `
<h1 class="sr">AK Khan Enterprises, electronics in Quetta</h1>
<section class="one" style="--n:${TOP[LEN.length].toFixed(2)}" data-l="${LEN}" data-big="2,5,7,9,10,12" aria-label="Our products"><div class="on1"><img class="po" src="img/y/one-poster.webp" width="1600" height="900" alt="DJI Mavic 4 Pro"><canvas aria-hidden="true"></canvas>
${REEL}
<div class="sh2"></div><div class="sh1"></div>${logo('sign s0')}${logo('sign s1')}
<div class="tx on">${shown('dji-mavic-4-pro')}</div>
<div class="tx see">${seen('Filmed with the Mavic 4 Pro', [['100 MP', 'Hasselblad camera'], ['6K', 'HDR film'], ['51 min', 'in the air']])}</div>
<div class="tx">${shown('samsung-oled-s90f')}</div>
<div class="tx see">${seen('Filmed with the Osmo Pocket 4', [['1″', 'sensor'], ['4K', 'film'], ['3 axes', 'hold it steady']])}</div>
<div class="tx">${shown('osmo-pocket-4')}</div>
${one('dji-mini-5-pro')}
${by('Mini 5 Pro', [['1″', 'sensor'], ['4K/120', 'slow motion'], ['249.9 g', 'ready to fly']])}
${one('osmo-action-6')}
${by('Osmo Action 6', [['1/1.1″', 'square sensor'], ['f/2.0–4.0', 'lens opening'], ['20 m', 'under water']])}
${one(T4)}
${one('dji-air-3s')}
${by('Air 3S', [['4K/60', 'HDR film'], ['45 min', 'in the air'], ['20 km', 'picture to the remote']])}
${one('dji-neo-2')}
</div>${TOP.map(v => `<i style="top:${(v * 100).toFixed(0)}svh"></i>`).join('')}</section>
${kinds(r)}
<section class="sec" id="new-in" hidden aria-labelledby="h-n"><div class="w sh"><h2 id="h-n">New in the shop</h2></div><div class="rail"></div></section>
<section class="sec" id="shop" aria-labelledby="h-p"><div class="w"><h2 id="h-p" class="hh">Products and prices</h2><div class="chips tabs" role="tablist" aria-label="Kinds">${H.tabs.map((t, i) => `<button class="chip" type="button" role="tab" id="t${i}" aria-controls="p${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${t.n}</button>`).join('')}</div></div>${H.tabs.map((t, i) => `<div class="pn" role="tabpanel" id="p${i}" aria-labelledby="t${i}"${i ? ' hidden' : ''}><div class="rail" tabindex="0" role="group" aria-label="${t.n}">${t.l.map(s => P[s]).filter(Boolean).map(p => card(p)).join('')}</div><div class="w"><a class="lk" href="${t.u}">See all ${t.n}</a></div></div>`).join('')}</section>
<section class="sec" aria-labelledby="h-b"><div class="w"><h2 id="h-b" class="hh">Brands</h2>${wall('')}</div></section>
<section class="sec" aria-labelledby="h-w"><div class="w"><h2 id="h-w" class="hh">How to buy</h2>${why}</div></section>
<section class="sec" id="seen" hidden aria-labelledby="h-s"><div class="w sh"><h2 id="h-s">Recently viewed</h2><div class="ar" data-ar="seen-r"><button type="button" aria-label="Back">${I.l}</button><button type="button" aria-label="Next">${I.r}</button></div></div><div class="rail" id="seen-r"></div></section>`); };
