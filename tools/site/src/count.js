// Counts what people do in the shop: no names, no cookies, nothing they type about themselves. The owner reads it on visitors.html.
// Works only when data/shop.json has the shop's Umami number; without it nothing is loaded and nothing is sent.
let wait = [];
export function hit(name, data) { try { if (window.umami) window.umami.track(name, data); else wait?.push([name, data]); } catch { /* counting never stops the shop */ } }
addEventListener('load', () => { const w = wait; wait = null; w.forEach(x => window.umami && hit(...x)); });

// words people search for: counted once, when they stop typing. "search-none" is something the shop does not have
const said = new Set(); let timer;
export function searched(q, found) {
  clearTimeout(timer); const w = q.trim().toLowerCase().slice(0, 60); if (w.length < 3 || said.has(w)) return;
  timer = setTimeout(() => { said.add(w); hit(found ? 'search' : 'search-none', { q: w }); }, 1800);
}

const SOCIAL = { 'instagram.com': 'Instagram', 'facebook.com': 'Facebook', 'youtube.com': 'YouTube', 'tiktok.com': 'TikTok' };
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href]'); if (!a) return;
  if (a.protocol === 'tel:') return hit('call');
  if (a.hostname === 'wa.me') return a.id === 'ordAgain' ? undefined : hit('whatsapp');
  const s = SOCIAL[a.hostname.replace(/^www\./, '')]; if (s) hit('social', { to: s });
}, { capture: true });
