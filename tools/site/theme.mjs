// Gives every product its own stage: colours come from the product's real photo, or from its range when the product is plain black, white or grey.
const lin = v => v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055;
const rgb = (L, C, h) => { const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; };
export const ok = (L, C, h) => { let c = C, v = rgb(L, c, h); while (c > 0 && v.some(x => x < -.0005 || x > 1.0005)) { c -= .004; v = rgb(L, Math.max(c, 0), h); } return '#' + v.map(x => Math.round(lin(Math.min(1, Math.max(0, x))) * 255).toString(16).padStart(2, '0')).join(''); };
const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), pick = (a, s) => a[hash(s) % a.length];

// light stage: soft tint, ink text. mid stage: strong colour, ink text. dark stage: deep colour, white text.
const light = (h, c = .05, L = .885) => ({ tone: 'light', bg: ok(L, c, h), bg2: ok(L - .075, c * 1.25, h), glow: ok(.965, c * .35, h), ghost: ok(L + .062, c * .55, h), ac: ok(.52, Math.min(.16, c * 2.6), h), tile: ok(L + .03, c * .7, h), bar: ok(L - .05, c * 1.3, h) });
const mid = (h, c = .11, L = .76) => ({ tone: 'light', bg: ok(L, c, h), bg2: ok(L - .085, c * 1.1, h), glow: ok(L + .11, c * .8, h), ghost: ok(L + .07, c * .85, h), ac: ok(.46, Math.min(.17, c * 1.5), h), tile: ok(L + .05, c * .85, h), bar: ok(L - .07, c, h) });
const dark = (h, c = .04, L = .27, g = .5, gc = .1) => ({ tone: 'dark', bg: ok(L, c, h), bg2: ok(L - .13, c * .7, h), glow: ok(g, gc, h), ghost: ok(L + .085, c * 1.25, h), ac: ok(.78, Math.min(.16, gc * 1.6), h), tile: ok(L + .02, c, h), bar: ok(L + .12, c * 1.3, h) });

const SAND = [[78, .035], [240, .042], [300, .04], [150, .042], [48, .055], [100, .062], [20, .042], [200, .042]], POP = [[245, .105, .74], [28, .125, .75], [155, .10, .76], [295, .095, .74], [88, .125, .84], [200, .09, .77], [355, .10, .77], [55, .12, .79]];
const BRAND = { Dahua: 252, Hikvision: 18, Tiandy: 155, IMOU: 48, EZVIZ: 250, V380: 230, iCSee: 268, Ruijie: 245, 'TP-Link': 190, Tenda: 50, Ubiquiti: 252, Samsung: 262, LG: 350, Sony: 215 };

export function theme(p, kind, c = {}) {
  const colour = (c.share || 0) >= .15 && c.chroma >= .05, black = c.dark > .42, white = c.light > .42, b = BRAND[p.brand] ?? 250;
  if (kind === 'drone') return light(p.slug === 'dji-agras-series' ? 130 : 238, .05, .88);
  if (kind === 'tv') return dark(c.hue ?? b, .012, .165, .42, .12);
  if (kind === 'cam') return black && !white ? light(b, .035, .87) : dark(b, .045, .33, .56, .075);
  if (kind === 'rec' || kind === 'server') return light(b, .028, .87);
  if (kind === 'router' || kind === 'ap' || kind === 'switch') return black ? light(b, .05, .87) : mid(b, .10, .76);
  if (kind === 'game' || (kind === 'speaker' && c.chroma > .1 && c.col > .03) || /^airdots-(102|220)/.test(p.slug)) return dark(c.hue ?? 250, .03, .2, .5, .15);
  if (colour) { const h = c.hue, deep = c.Lc > .64 && h > 130 && h < 330; return deep ? dark(h, .09, .36, .6, .13) : light(h, Math.min(.095, Math.max(.055, c.chroma * .62)), .87); }
  if (white) return mid(...pick(POP, p.slug));
  if (kind === 'speaker' || kind === 'mic') return c.hue && c.col > .05 ? light(c.hue, .06, .87) : light(...pick([[60, .05], [30, .05], [250, .035]], p.slug));
  return light(...pick(SAND, p.slug));
}
export const css = t => `--bg:${t.bg};--bg2:${t.bg2};--glow:${t.glow};--ghost:${t.ghost};--ac:${t.ac};--tile:${t.tile};--bar:${t.bar}`;
