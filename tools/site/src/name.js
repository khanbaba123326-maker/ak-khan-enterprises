// Long factory codes are for the shop, not for the headline: "DH-HAC-B1A51P-U-IL-A 5MP Bullet Camera" becomes "5MP Bullet Camera" with the code in small below.
const CODE = /(?=[A-Za-z0-9/.+-]*\d)[A-Z0-9][A-Za-z0-9/.+]*(?:-[A-Za-z0-9/.+()]+){2,}/;
export const called = (sn, t) => { const m = sn.match(CODE); if (!m || m[0].length < 8) return { h: sn, c: '' }; const rest = sn.replace(m[0], '').replace(/\(\s*\)/g, '').replace(/\s+/g, ' ').trim(); return { h: rest.length > 5 ? rest : t.charAt(0).toUpperCase() + t.slice(1), c: m[0] }; };
