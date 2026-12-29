// A maker's fact often says several things in one breath. One thing per line, at most four.
export const lines = v => { let t = String(v).replace(/（/g, ' (').replace(/）/g, ')').replace(/，/g, ', ').replace(/；/g, ';').replace(/：/g, ': ').replace(/\s+/g, ' ').replace(/ ,/g, ',').replace(/:\s*;/g, ':').trim();
  const L = t.split(/;\s*|\s(?=(?:2\.4|5|6)(?:\.\d)? ?G(?:Hz)?: )|(?<![×x*:<+])\s(?=\d{1,2} ?[×x*] ?(?=[\dA-Z(]))|(?<=(?:Mode|Port|Ports|Certified|Support))\s(?=[A-Z][a-z])|(?<=[a-z)])\s(?=IEEE 802)/).map(x => x.replace(/^[,\s]+|[,\s]+$/g, '').replace(/\s+[-–]$|^[-–]\s+/g, '')).filter(x => x && !/^[-–—△]+$/.test(x));
  const O = []; for (const x of L) { const p = O.length && O[O.length - 1]; if (p && (/:$/.test(p) || x.length < 3)) O[O.length - 1] = p + ' ' + x; else O.push(x); }
  return O.length > 4 ? [...O.slice(0, 3), O.slice(3).join(', ')] : O; };
