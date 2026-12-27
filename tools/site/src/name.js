// Long factory codes are for the shop, not for the headline: "DH-HAC-B1A51P-U-IL-A 5MP Bullet Camera" becomes "5MP Bullet Camera" with the code in small below.
const CODE = /(?=[A-Za-z0-9/.+-]*\d)[A-Z0-9][A-Za-z0-9/.+]*(?:-[A-Za-z0-9/.+()]+){2,}/;
// a name that is nothing but a factory code (NVR4108HS-EI, N42B2P, TC-R3108): the kind is the headline
const WHOLE = /^(?:N\d{2}[A-Z]{1,2}\d{1,2}[A-Z]{0,2}|(?:XVR\d|NVR\d|IPC-|BP\d|TC-|C\dK-P)[A-Z0-9/.+-]*)(?: \d+MP)?$/;
export const called = (sn, t) => { if (WHOLE.test(sn)) return { h: t.charAt(0).toUpperCase() + t.slice(1), c: sn.replace(/ \d+MP$/, '') }; const m = sn.match(CODE); if (!m || m[0].length < 8) return { h: sn, c: '' }; const rest = sn.replace(m[0], '').replace(/\(\s*\)/g, '').replace(/\s+/g, ' ').trim(); return { h: rest.length > 5 ? rest : t.charAt(0).toUpperCase() + t.slice(1), c: m[0] }; };
