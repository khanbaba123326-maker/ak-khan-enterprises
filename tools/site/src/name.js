// Long factory codes are for the shop, not for the headline: "DH-HAC-B1A51P-U-IL-A 5MP Bullet Camera" becomes "5MP Bullet Camera" with the code in small below.
const CODE = /(?=[A-Za-z0-9/.+-]*\d)[A-Z0-9][A-Za-z0-9/.+]*(?:-[A-Za-z0-9/.+()]+){2,}/;
// a name that is nothing but a factory code (NVR4108HS-EI, N42B2P, TC-R3108): the kind is the headline
const WHOLE = /^(?:N\d{2}[A-Z]{1,2}\d{1,2}[A-Z]{0,2}|(?:XVR\d|NVR\d|IPC-|BP\d|TC-|C\dK-P)[A-Z0-9/.+-]*)(?: \d+MP)?$/;
// a kind as a headline: "10-Port cloud managed industrial switch, with 1 x PoE++ port, ..." becomes "10-Port industrial switch", the whole of it stays in the line below
const up = t => { let s = t.replace(/,.*$/, ''); if (s.length > 34) s = s.replace(/ with (?!PoE$).*$/i, '').replace(/10\/100\/1000 ?Mbps/i, 'Gigabit'); if (s.length > 34) s = s.replace(/\b(?:smart|cloud[- ]managed|unmanaged|high-performance|non-PoE|layer \d\+?)(?= )/gi, '').replace(/\s+/g, ' ').trim(); return s.charAt(0).toUpperCase() + s.slice(1); };
export const called = (sn, t) => { if (WHOLE.test(sn)) return { h: up(t), c: sn.replace(/ \d+MP$/, '') }; const m = sn.match(CODE); if (!m || m[0].length < 8) return { h: sn, c: '' }; const open = m[0].includes('('), code = open ? m[0] : m[0].replace(/\)+$/, ''), rest = sn.replace(code, '').replace(/\(\s*\)/g, '').replace(/\s+/g, ' ').trim(); return { h: rest.length > 5 ? rest : up(t), c: code }; };
