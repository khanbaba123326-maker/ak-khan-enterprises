// Shared data and small helpers for the page builder.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { theme, css } from './theme.mjs';
export const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..'), SITE = 'https://akkhanenterprises.store/';
const load = n => JSON.parse(fs.readFileSync(path.join(HERE, 'data', n + '.json'), 'utf8'));
export const P = load('products'), L = load('lists'), T = load('pages'), C = load('colours'), COPY = load('copy'), SHOP = load('shop'), STUDIO = load('studio'); // STUDIO: colours read from each product's studio picture (tools/site/studio)
export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const num = s => parseFloat(String(s).replace(/,/g, '').replace(/^[^\d.]*/, '')) || 0;
export const tidy = s => esc(s).replace(/(\d) (g|km|m|mm|min|W|GB|TB|hours|inch|MP|dB|ms|Hz|channels)\b/g, '$1&nbsp;$2').replace(/&lt;(\d)/g, '&lt;$1');

// The price printed on the live page always wins, so a rate update made straight in the pages is never lost.
for (const p of Object.values(P)) {
  const f = path.join(ROOT, 'products', p.slug + '.html'); if (!fs.existsSync(f)) continue;
  const m = fs.readFileSync(f, 'utf8').match(/<span class="price-now">([^<]+)<\/span>/); if (m && m[1].trim() !== p.price) { const a = p.price, b = m[1].trim(); for (const k of ['desc', 'ld', 'lead', 'rest']) p[k] = p[k].split(a).join(b); console.log('new price', p.slug, a, '->', b); p.price = b; }
}
export const savePrices = () => fs.writeFileSync(path.join(HERE, 'data/products.json'), JSON.stringify(P, null, 1));

export const CATS = [['drones', 'Drones'], ['cctv', 'Cameras'], ['displays', 'Displays'], ['networking', 'Networking'], ['audio', 'Sound'], ['headphones', 'Headphones']];
export const GROUP = {}; for (const [k] of CATS) for (const [g, s] of L['categories/' + k].groups) for (const x of s) GROUP[x] = g;
export const brandSlug = b => b.toLowerCase().replace(/[^a-z0-9]+/g, '-');
export const BRANDS = [...new Set(Object.values(P).map(p => p.brand))].sort((a, b) => a.localeCompare(b));
export function kind(p) {
  const g = GROUP[p.slug] || '';
  if (p.cat === 'drones') return 'drone'; if (p.cat === 'cctv') return /NVR/.test(g) ? 'rec' : /server/.test(g) ? 'server' : 'cam'; if (p.cat === 'displays') return 'tv';
  if (p.cat === 'networking') return /switch/i.test(p.name + p.slug) ? 'switch' : /access.point/i.test(p.name + p.slug) ? 'ap' : 'router';
  if (p.cat === 'audio') return g === 'Microphones' ? 'mic' : 'speaker'; return /neckband/.test(g) ? 'neck' : /Klip/.test(g) ? 'klip' : /wired/.test(g) ? 'wired' : /Battlebuds/.test(g) ? 'game' : 'buds';
}
export const fact = (p, re) => (p.facts.find(f => re.test(f[1])) || [])[0], spec = (p, re) => (p.spec.find(s => re.test(s[0])) || [])[1];
const all = p => [p.name, p.lead, p.rest, ...p.ticks, ...p.spec.flat(), ...p.facts.flat()].join(' | ');

// one comparable number per range, always read from the product's own facts
export function metric(p) {
  if (COPY.metric[p.slug]) return { k: 'net', v: COPY.metric[p.slug], t: COPY.metric[p.slug].toLocaleString('en-US') };
  const k = kind(p), f = r => fact(p, r); let v;
  if (k === 'drone') return (v = f(/flight time/i)) && { k, v: num(v), t: num(v) + ' min' };
  if (k === 'rec' || k === 'server') return (v = f(/^Channels/)) && { k: 'rec', v: num(v), t: v };
  if (k === 'tv') return { k, v: num(f(/Screen/)), t: num(f(/Screen/)) + '"' };
  if (k === 'router' || k === 'ap') { const m = all(p).match(/\b(AX|AC|N)(\d{3,4})\b/) || (v = all(p).match(/up to (\d{3,4}) Mbps|(\d{3,4}) Mbps/)); if (!m) return; const n = v ? +(v[1] || v[2]) : +m[2]; return { k: 'net', v: n, t: n.toLocaleString('en-US') }; }
  if (k === 'speaker') return (v = f(/RMS output|^Output/)) && { k, v: num(v), t: num(v) + ' W' };
  if (k === 'cam') return (v = f(/Night vision/)) && { k, v: num(v), t: num(v) + ' m' };
  if (k === 'buds' || k === 'game' || k === 'neck') return (v = f(/playtime/i)) && { k: k === 'neck' ? k : 'buds', v: num(v.split('–').pop()), t: v.replace(' hours', ' h') };
}
export const LADDER = {
  drone: ['Time in the air', 'Minutes of flight on one battery, from each maker’s figures.'], rec: ['How many cameras', 'Channels on each recorder. One channel is one camera.'], net: ['WiFi speed class', 'The top combined speed of each model, in Mbps.'],
  speaker: ['How loud', 'Output in watts.'], cam: ['How far they see at night', 'Infrared range in metres, from each maker’s figures.'], buds: ['Hours of play', 'The longest play time printed for each pair.'], neck: ['Hours of play', 'The longest play time printed for each neckband.']
};
const M = {}; for (const p of Object.values(P)) { const m = metric(p); if (m && m.v) M[p.slug] = m; }
export const METRIC = M;
export function ladder(p, n = 7) {
  const me = M[p.slug]; if (!me || !LADDER[me.k]) return;
  let a = Object.values(P).filter(x => M[x.slug] && M[x.slug].k === me.k); const g = GROUP[p.slug];
  a = a.sort((x, y) => (y.slug === p.slug) - (x.slug === p.slug) || (GROUP[y.slug] === g) - (GROUP[x.slug] === g) || Math.abs(Math.log(num(x.price) / num(p.price))) - Math.abs(Math.log(num(y.price) / num(p.price))));
  const out = [], seen = {}; for (const x of a) { const v = M[x.slug].v; if ((seen[v] || 0) >= 2 && x !== p) continue; seen[v] = (seen[v] || 0) + 1; out.push(x); if (out.length === n) break; }
  if (out.length < 3 || new Set(out.map(x => M[x.slug].v)).size < 2) return; return out.sort((x, y) => M[x.slug].v - M[y.slug].v || num(x.price) - num(y.price));
}

// the big word behind each product
export function ghost(p) {
  if (COPY.ghost[p.slug]) return COPY.ghost[p.slug]; const k = kind(p), m = M[p.slug]; let v;
  if (k === 'tv') return num(fact(p, /Screen/)) + '"'; if (k === 'rec' || k === 'server') return m ? String(m.v) : 'DSS';
  if (k === 'cam') return fact(p, /Resolution/) || ((v = p.name.match(/(\d+)\s?MP/)) ? v[1] + 'MP' : m ? m.v + ' m' : p.brand); if (k === 'router' || k === 'ap') return (v = fact(p, /Wireless/)) || (/Wi-?Fi 6/i.test(all(p)) ? 'WiFi 6' : 'WiFi');
  if (k === 'speaker') return m ? m.v + ' W' : 'Sound'; v = p.short.replace(p.brand, '').match(/\b([A-Z]-?\d{2,3}|\d{3}|\d{2,3})\b/); return v ? v[1] : p.short.replace(p.brand, '').replace(/^\s*(Airbud|Signature|Business)\s+/, '').trim().split(' ')[0];
}
export const codes = s => tidy(s).split(' ').map(w => /-/.test(w) && /\d/.test(w) ? `<span class="code">${w}</span>` : w).join(' ');
export const nameOf = p => { const s = p.short.startsWith(p.brand) ? p.short.slice(p.brand.length).trim() : p.short; return s; };
export const cut = s => 'assets/cut/' + s + '.webp', cutS = s => 'assets/cut/s/' + s + '.webp', photo = s => 'assets/photos/' + s + '.jpg';
export const TH = {}; for (const p of Object.values(P)) TH[p.slug] = theme(p, kind(p), C[p.slug]);
export const stage = s => css(TH[s]), tone = s => TH[s].tone;
export const wa = t => 'https://wa.me/923067000682?text=' + encodeURIComponent(t);
export const waAsk = wa('Assalam-o-Alaikum! I would like to ask about a product at AK Khan Enterprises.');
export const waOrder = p => wa(`Assalam-o-Alaikum! I am interested in ${p.name}. Please share its current price, availability and complete details.`);

const S = (d, x = '') => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${x}>${d}</svg>`;
export const I = {
  search: S('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8"/>'), bag: S('<path d="M5.2 8.5h13.6l1 11.2a1.2 1.2 0 0 1-1.2 1.3H5.4a1.2 1.2 0 0 1-1.2-1.3z"/><path d="M8.6 11V7.4a3.4 3.4 0 0 1 6.8 0V11"/>'), menu: S('<path d="M3.5 8h17M3.5 16h17"/>'), x: S('<path d="m5.5 5.5 13 13M18.5 5.5l-13 13"/>'),
  right: S('<path d="M4.5 12h15M13 5.5l6.5 6.5-6.5 6.5"/>'), go: S('<path d="m9 5 7 7-7 7"/>'), plus: S('<path d="M12 5v14M5 12h14"/>'), play: '<svg class="i" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg>',
  wa: '<svg class="i" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>'
};
