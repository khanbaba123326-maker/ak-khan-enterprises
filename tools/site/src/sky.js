// The home page: a flight over the mirror lake. Every step of the scroll brings the next product.
import { $, $$, calm } from './core.js'; import { CH, HOURS, cl, lake, mix, mix3, s5, ss } from './lake.js';

export function sky(root, { small, fine }) {
  const box = $('.sk-s', root), cv = $('canvas', root), L = $$('.sk-l>li', root), n = L.length, read1 = (d, i) => ({ r: +d.r, h: +d.h, g: +(d.g || 0), e: +(d.e || 0), k: +(d.k || 1), src: `img/k/${d.i}${small ? '-m' : ''}.webp`, i }), it = L.map((l, i) => ({ ...read1(l.dataset, i), x: i ? (i % 2 ? 1 : -1) : 0 }));
  // friends: products that only fly along, further back
  const pals = L.flatMap((l, i) => JSON.parse(l.dataset.pal || '[]').map(([s, r, x, y, z, k]) => ({ i, r, dx: x, dy: y, dz: z, k, src: `img/k/${s}-m.webp`, h: it[i].h })));
  const still = () => { root.classList.add('flat'); const f = $('.sk-f', root); f.src = f.dataset.src; f.hidden = false; L[0].classList.add('on'); return { go() { root.classList.add('go'); } }; };
  if (calm || (navigator.connection || {}).saveData) return still(); const E = lake(cv); if (!E) return still(); const S = [], sk = h => `img/k/s${h}${small ? '' : '-l'}.webp`; let N;

  // sizes: how large each product stands on this screen
  let W, H, F, hy, A, cap = 1; const dpr = Math.min(small ? 1.6 : 1.5, devicePixelRatio || 1), D0 = 2.4, G = 2.9;
  const size = () => { const w = box.clientWidth, h = box.clientHeight, tall = h > w; W = cv.width = Math.round(w * dpr * cap); H = cv.height = Math.round(h * dpr * cap); F = H / (tall ? 1.18 : .98); hy = H * (tall ? -.055 : -.085); A = tall ? .56 : 1.5;
    for (const p of it) { const f0 = !p.i && !tall, bw = (tall ? .90 : f0 ? .42 : .47) * W, bh = (tall ? .30 : f0 ? .34 : .47) * H, wpx = Math.min(bw, bh * p.r) * p.k; p.w = wpx / F * D0; p.t = p.w / p.r; const c = H * (tall ? .105 : f0 ? .045 : .055); p.y = Math.max((c - hy) / F * D0 + CH, p.t * .5 + .075); }
    for (const q of pals) { const m = it[q.i]; q.w = m.w * q.k; q.t = q.w / q.r; q.x = m.x * A + q.dx * (tall ? .62 : 2.15); q.y = m.y * q.dy; } };
  let t = 0, want = 0, on = false, raf = 0, last = 0, slow = 0, seen = 0, fly = 1, go = false, px = 0, py = 0, mx = 0, my = 0, lab = -1; const T0 = performance.now();
  const read = () => { const r = root.getBoundingClientRect(), d = root.offsetHeight - innerHeight * (root.dataset.over ? 2 : 1); want = cl(-r.top / Math.max(1, d)) * (n - 1); };
  const path = v => { const i = Math.min(n - 1, Math.floor(v)), f = v - i; return i + mix(f, s5(f), .8); }, start0 = h => it.findIndex(p => p.h === h) * .0125;
  const frame = now => { raf = on ? requestAnimationFrame(frame) : 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const T = (now - T0) / 1000;
    if (seen++ > 20 && seen < 400) { slow = slow * .95 + dt * .05; if (seen % 60 === 0 && slow > .027 && cap > .55) { cap *= .8; size(); } }
    t += (want - t) * (1 - Math.exp(-dt * 7)); mx += (px - mx) * .05; my += (py - my) * .05; if (go) fly += (0 - fly) * (1 - Math.exp(-dt * 1.9));
    const q = path(t), i0 = Math.min(n - 1, Math.floor(q)), i1 = Math.min(n - 1, i0 + 1), f = q - i0, cx = mix(it[i0].x * A, it[i1].x * A, ss(0, 1, f)) + mx * .10, cz = q * G, ha = it[i0].h, hb = it[i1].h, hm = ha === hb ? 0 : ss(.12, .88, f), a = HOURS[ha], b = HOURS[hb], c = k => mix3(a[k], b[k], hm), tA = S[ha] || S[0]; if (!tA || !N) return;
    const turn = (it[i1].x - it[i0].x) * Math.sin(f * Math.PI) * .024 + mx * .006, yw = q * .0125 + cx * .012 + T * .0006, V = [];
    for (const p of it) { if (!p.x3) continue; const z = D0 + p.i * G - cz + (p.i ? 0 : fly * 26), x = p.x * A - cx; if (z < .3 || z > (p.i ? 15 : 35)) continue; V.push({ t: p.x3, x, z, y: p.y + Math.sin(T * .8 + p.i * 1.7) * .016 + (p.i ? 0 : fly * .5), w: p.w, h: p.t, g: p.g, e: p.e, al: ss(.32, .95, z) * (p.i ? (1 - ss(8.6, 11.5, z)) * ss(.04, .42, q) * (1 - ss(1.3, 1.7, p.i - q)) : 1), fog: z > D0 ? cl(1 - Math.exp(-(z - D0) * .17), 0, .93) : 0, yaw: cl(x * .30, -.62, .62) + Math.sin(T * .55 + p.i) * .055 + mx * .20, pit: Math.sin(T * .43 + p.i * 2) * .018 - my * .07, rol: -turn * .9 + (p.i ? 0 : fly * .12) }); }
    for (const p of pals) { if (!p.x3) continue; const z = D0 + p.dz + p.i * G - cz + (p.i ? 0 : fly * 24), x = p.x - cx; if (z < .3 || z > 34) continue; V.push({ t: p.x3, x: x + Math.sin(T * .23 + p.dx) * .05, z, y: p.y + Math.sin(T * .7 + p.dx * 3) * .03 + (p.i ? 0 : fly * .4), w: p.w, h: p.t, al: ss(.32, .95, z) * (p.i ? ss(-1.2, -.5, q - p.i) : 1) * (1 - ss(.3, .72, q - p.i)), fog: cl(1 - Math.exp(-(z - D0) * .16), 0, .9), yaw: cl(x * .22, -.6, .6), rol: Math.sin(T * .5 + p.dx) * .03 }); }
    V.sort((m, k) => k.z - m.z); E.draw({ W, H, F, hy, T, cx, cz, turn, a, b, A: tA, B: S[hb] || tA, N, hm, ya: a.y + yw - start0(ha), yb: b.y + yw - start0(hb), lo: c('lo'), hi: c('hi'), hz: c('hz'), tw: c('tw'), gm: mix(a.g, b.g, hm), items: V }); cv.classList.add('on');
    const k = Math.round(q), near = Math.abs(q - k) < .2 && (k || fly < .35) ? k : -1; if (near !== lab) { L[lab]?.classList.remove('on'); L[near]?.classList.add('on'); lab = near; } };
  size(); read(); t = want; addEventListener('resize', () => { size(); read(); }); addEventListener('scroll', read, { passive: true }); if (fine) addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); on = false; still(); });
  const start = v => { on = v; if (v && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }; new IntersectionObserver(([e]) => start(e.isIntersecting && !document.hidden)).observe(root); document.addEventListener('visibilitychange', () => start(!document.hidden && root.getBoundingClientRect().bottom > 0));
  const first = Math.round(want), h0 = it[first].h, ready = Promise.all([E.tex(sk(h0)).then(x => { S[h0] = x; }), E.tex('img/k/w.webp', 1).then(x => { N = x; }), E.tex(it[first].src).then(x => { it[first].x3 = x; })]).then(async () => { if (!first) await Promise.all(pals.filter(p => !p.i).map(p => E.tex(p.src).then(x => { p.x3 = x; }))); });
  ready.then(async () => { for (const h of [0, 1, 2, 3]) if (!S[h]) S[h] = await E.tex(sk(h)); const o = [...it.filter(p => p.i !== first), ...pals.filter(p => !p.x3)].sort((a, b) => Math.abs(a.i - first) - Math.abs(b.i - first)); let k = 0; const w = async () => { while (k < o.length) { const p = o[k++]; p.x3 = await E.tex(p.src); } }; w(); w(); });
  return { ready, go() { go = true; root.classList.add('go'); if (first) fly = 0; } };
}
