// Post-processing step for the generated site. Run from the repository root, after tools/generate.py:
//
//   node tools/optimize.mjs
//
// 1. Moves base64 images out of the HTML pages and search-data.js into assets/img/ (same bytes, no recompression).
// 2. Adds a "Similar products" block to every product page, so each product is linked from several others.
// 3. Adds schema.org Product data (name, photos, brand, price) to every product page.
//
// Safe to run again: blocks it added earlier are replaced, not repeated.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://akkhanenterprises.store';
const RELATED_EACH_SIDE = 4;
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg' };
const DATA_URI = /data:(image\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)/gi;

const read = (p) => readFileSync(p, 'utf8');
const sha = (buf) => createHash('sha1').update(buf).digest('hex');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', rsquo: '’', lsquo: '‘', ndash: '–', mdash: '—', times: '×', deg: '°', rsaquo: '›' };
const unesc = (s) => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : NAMED[e] ?? m));
const text = (html) => unesc(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

if (!existsSync('CNAME') || !existsSync('assets/search-data.js')) throw new Error('Run this from the repository root.');

// ---------- images ----------
const known = new Map(); // sha1 -> path from the site root
const walk = (dir) => { for (const e of readdirSync(dir, { withFileTypes: true })) { const p = `${dir}/${e.name}`; if (e.isDirectory()) walk(p); else if (/\.(jpg|png|webp|gif)$/i.test(e.name)) { const h = sha(readFileSync(p)); if (!known.has(h)) known.set(h, p); } } };
walk('assets/gallery');
mkdirSync('assets/img', { recursive: true });
let written = 0, reused = 0, replaced = 0;
function extract(source, prefix) {
  return source.replace(DATA_URI, (whole, mime, b64) => {
    const ext = EXT[mime.toLowerCase()];
    if (!ext) return whole;
    const buf = Buffer.from(b64, 'base64');
    const h = sha(buf);
    if (!known.has(h)) { const p = `assets/img/${h.slice(0, 16)}.${ext}`; writeFileSync(p, buf); known.set(h, p); written++; } else reused++;
    replaced++;
    return prefix + known.get(h);
  });
}

// ---------- catalogue ----------
const dataFile = 'assets/search-data.js';
const dataBefore = read(dataFile);
const dataAfter = extract(dataBefore, '');
const win = {};
new Function('window', dataAfter)(win);
const catalogue = win.AK_PRODUCTS || win.SEARCH_DATA;
const bySlug = new Map(catalogue.map((p) => [p.slug, p]));
const rupees = (s) => { const m = /^Rs\.?\s*([\d,]+)$/.exec(s.trim()); return m ? Number(m[1].replace(/,/g, '')) : null; };

// Neighbours in a ring sorted by category, brand and price: close matches, and every product gets the same number of links.
const related = new Map();
const groups = new Map();
for (const p of catalogue) groups.set(p.catKey, [...(groups.get(p.catKey) || []), p]);
for (const list of groups.values()) {
  list.sort((a, b) => a.brand.localeCompare(b.brand) || (rupees(a.price) ?? 0) - (rupees(b.price) ?? 0) || a.slug.localeCompare(b.slug));
  list.forEach((p, i) => {
    const picks = [];
    for (let d = 1; d <= RELATED_EACH_SIDE; d++) for (const j of [i + d, i - d]) { const q = list[((j % list.length) + list.length) % list.length]; if (q !== p && !picks.includes(q)) picks.push(q); }
    related.set(p.slug, picks);
  });
}

const CSS = `<style>
.ak-related .rel-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;list-style:none;margin:0;padding:0}
.ak-related .rel-grid a{display:block;height:100%;border:1px solid var(--line);background:#fff;color:var(--ink);text-decoration:none;transition:border-color .3s ease}
.ak-related .rel-grid a:hover,.ak-related .rel-grid a:focus-visible{border-color:var(--ink)}
.ak-related .rel-grid img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:contain;background:#fff}
.ak-related .rel-name{display:block;padding:10px 12px 2px;font-size:15px;line-height:1.35}
.ak-related .rel-price{display:block;padding:0 12px 12px;font-size:15px;font-weight:700}
@media (max-width:900px){.ak-related .rel-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}}
</style>`;
function relatedBlock(slug) {
  const items = related.get(slug).map((p) => `<li><a href="${p.slug}.html">${p.thumb ? `<img src="../${p.thumb}" alt="" width="400" height="300" loading="lazy" decoding="async">` : ''}<span class="rel-name">${esc(unesc(p.name))}</span><span class="rel-price">${esc(unesc(p.price))}</span></a></li>`);
  return `<!-- related:start -->\n${CSS}\n<section class="d-sec ak-related" aria-labelledby="relTitle">\n<h2 id="relTitle">Similar products</h2>\n<ul class="rel-grid">\n${items.join('\n')}\n</ul>\n</section>\n<!-- related:end -->\n`;
}

// ---------- product data ----------
const problems = [];
function productData(html, slug) {
  const p = bySlug.get(slug);
  const url = `${SITE}/products/${slug}.html`;
  const shown = text(/<span class="price-now">([\s\S]*?)<\/span>/.exec(html)[1]);
  const price = rupees(shown);
  if (price === null) problems.push(`${slug}: price "${shown}" is not a single amount, left out of the data`);
  if (p && rupees(p.price) !== price) problems.push(`${slug}: page shows "${shown}" but the search list says "${p.price}"`);
  const photos = [...new Set([...html.slice(html.indexOf('var PHOTOS = [')).split('];')[0].matchAll(/src:\s*"([^"]+)"/g)].map((m) => new URL(m[1], url).href))];
  const data = { '@context': 'https://schema.org', '@type': 'Product', name: text(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)[1]), url, image: photos, description: text(/<p class="desc">([\s\S]*?)<\/p>/.exec(html)[1]), sku: slug };
  if (p) { data.brand = { '@type': 'Brand', name: unesc(p.brand) }; data.category = unesc(p.cat); }
  // No "availability": the site asks customers to confirm stock on WhatsApp.
  if (price !== null) data.offers = { '@type': 'Offer', url, price, priceCurrency: 'PKR', seller: { '@type': 'Organization', name: 'AK Khan Enterprises' } };
  return `<script type="application/ld+json" id="product-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>\n`;
}

// ---------- run ----------
const pages = ['', 'brands', 'categories', 'products'].flatMap((d) => readdirSync(d || '.').filter((f) => f.endsWith('.html')).map((f) => (d ? `${d}/${f}` : f)));
let before = 0, after = 0, changed = 0;
for (const file of pages) {
  const original = read(file);
  let html = extract(original, file.includes('/') ? '../' : '');
  if (file.startsWith('products/')) {
    const slug = file.slice('products/'.length, -'.html'.length);
    html = html.replace('t.src = p.thumb || p.src; t.alt = p.alt || ""; t.loading = "eager";', 't.loading = "lazy"; t.alt = p.alt || ""; t.src = p.thumb || p.src;');
    html = html.replace(/<!-- related:start -->[\s\S]*?<!-- related:end -->\n/, '').replace(/<script type="application\/ld\+json" id="product-data">[\s\S]*?<\/script>\n/, '');
    if (related.has(slug)) { const end = /<\/div>\s*<\/div>\s*<\/main>/.exec(html); html = html.slice(0, end.index) + relatedBlock(slug) + html.slice(end.index); } else problems.push(`${slug}: not in the search list, no similar products added`);
    html = html.replace('</head>', () => productData(html, slug) + '</head>');
  }
  if (dataAfter !== dataBefore) html = html.replace(/(search-data\.js\?v=)(\d+)/g, (_, a, n) => a + (Number(n) + 1));
  before += Buffer.byteLength(original); after += Buffer.byteLength(html);
  if (html !== original) { writeFileSync(file, html); changed++; }
}
if (dataAfter !== dataBefore) writeFileSync(dataFile, dataAfter);
for (const slug of bySlug.keys()) if (!existsSync(join('products', slug + '.html'))) problems.push(`${slug}: in the search list but has no page`);

const mb = (n) => (n / 1048576).toFixed(1) + ' MB';
console.log(`pages ${pages.length}, changed ${changed}, HTML ${mb(before)} -> ${mb(after)}`);
console.log(`search-data.js ${mb(dataBefore.length)} -> ${mb(dataAfter.length)}`);
console.log(`images replaced ${replaced}, new files ${written}, already there ${reused}`);
console.log(`catalogue ${catalogue.length}: ${[...groups].map(([k, v]) => `${k} ${v.length}`).join(', ')}`);
console.log(problems.length ? `check these (${problems.length}):\n  ` + problems.join('\n  ') : 'no problems found');
