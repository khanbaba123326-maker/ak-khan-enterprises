// The flight over the mirror lake: real skies, still water, and the shop's finest products floating towards you as you scroll.
import { $, $$, calm } from './core.js';
const VQ = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a*2.-1.,0.,1.);}`;
const LIB = `precision highp float;
uniform sampler2D A,B,N;uniform float m,ya,yb,F,hy,T,cr,sr,ch;uniform vec2 R;uniform vec3 cam,tw;
const float AZ=2.61799,EL=.872665;
vec3 look(sampler2D s,vec3 d,float y){float x=mod(atan(d.x,d.z)/AZ+y,2.);return texture(s,vec2(1.-abs(1.-x),clamp(1.-asin(clamp(d.y,-1.,1.))/EL,.004,.99))).rgb;}
vec3 skyc(vec3 d){return mix(look(A,d,ya),look(B,d,yb),m);}
vec2 ray(vec2 f){vec2 q=f-R*.5;q=vec2(q.x*cr+q.y*sr,q.y*cr-q.x*sr);return vec2(q.x,q.y-hy)/F;}
vec2 wave(vec2 p){float t=ch/max(-p.y,.0009);vec2 w=cam.xz+vec2(p.x,1.)*t;vec2 n=texture(N,w*vec2(.62,.40)+vec2(T*.011,T*.019)).rg+texture(N,w*vec2(.23,.15)-vec2(T*.008,-T*.006)).rg-1.;return n/(1.+t*.05);}
`;
const FB = `#version 300 es
${LIB}out vec4 o;float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 p=ray(gl_FragCoord.xy);vec3 c;if(p.y>=0.){c=skyc(normalize(vec3(p,1.)));}else{vec2 n=wave(p);float k=smoothstep(0.,.05,-p.y);vec3 d=normalize(vec3(p.x+n.x*.10*k,-p.y+abs(n.y)*.13*k+.002,1.));c=skyc(d);float f=exp(p.y*1.55);c*=mix(tw,vec3(1.),f*.92+.03);c+=pow(max(n.y,0.),2.)*k*.10*c;}
float hz=exp(-abs(p.y)*46.);c+=c*hz*.10;c+=(hash(gl_FragCoord.xy+fract(T))-.5)*.012;o=vec4(c,1.);}`;
const VP = `#version 300 es
in vec2 a;uniform mat3 M;uniform vec3 P;uniform float F,hy,cr,sr,X;uniform vec2 R;out vec2 v;
void main(){vec2 q=(a-.5)*X;v=vec2(q.x+.5,.5-q.y);vec3 p=M*vec3(q,0.)+P;vec2 s=vec2(p.x*F,p.y*F+hy*p.z);s=vec2(s.x*cr-s.y*sr,s.y*cr+s.x*sr);gl_Position=vec4(s*2./R,0.,p.z);}`;
const FP = `#version 300 es
${LIB}in vec2 v;out vec4 o;uniform sampler2D S;uniform vec3 lo,hi,hz;uniform float al,fog,mir,gl0,scr;
vec4 tx(vec2 u,float l){vec4 c=l<0.?texture(S,u,-.35):textureLod(S,u,l);vec2 e=max(abs(u-.5)-.5,0.);return c*(l<0.?1.-step(.0001,e.x+e.y):exp(-dot(e,e)*95.));}
void main(){vec2 u=v;vec2 p=ray(gl_FragCoord.xy);float w=1.;if(mir>.5){if(p.y>=0.)discard;vec2 n=wave(p);float k=smoothstep(0.,.03,-p.y);u+=n*vec2(.055,.075)*k;w=exp(p.y*2.1)*.80;}
vec4 c=tx(u,-1.);float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),e=smoothstep(.34,.8,mx)*smoothstep(.12,.42,mx-mn)*gl0;e=max(clamp(e,0.,1.),scr*smoothstep(.16,.5,mx)*.92);
vec3 q=c.rgb*mix(hi,lo,smoothstep(.0,1.,v.y));q=mix(q,c.rgb*1.12,e);q=mix(q,hz*c.a,fog);
vec3 g=vec3(0.);if(gl0>0.){for(int i=0;i<4;i++){vec2 d=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*.045;vec3 b=tx(u+d,4.6).rgb*.6+tx(u+d*2.,5.8).rgb;g+=b-min(b.r,min(b.g,b.b));}vec2 r=(v-.5)*2.;g*=gl0*.21*smoothstep(1.75,.5,length(r*vec2(.95,.95)));}
o=vec4(q+g*(1.-c.a*.55),c.a)*al*w;}`;
// light of each hour: colour from below, colour from above, haze at the horizon, water
const HOURS = [
  { y: .60, lo: [.84, .66, .64], hi: [1.10, 1.01, 1.04], hz: [.95, .72, .62], tw: [.44, .33, .47], g: .55 },
  { y: .36, lo: [.34, .30, .52], hi: [.74, .66, 1.0], hz: [.42, .23, .42], tw: [.26, .22, .40], g: 1.25 },
  { y: .50, lo: [.82, .72, .78], hi: [1.08, 1.02, 1.08], hz: [.95, .74, .74], tw: [.52, .46, .58], g: .4 },
  { y: .42, lo: [.72, .80, .94], hi: [1.12, 1.12, 1.14], hz: [.62, .70, .82], tw: [.30, .40, .58], g: .4 }];
const mix = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t)), cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, s5 = v => v * v * v * (v * (v * 6 - 15) + 10);

export function sky(root, { small, fine }) {
  const box = $('.sk-s', root), cv = $('canvas', root), L = $$('.sk-l>li', root), n = L.length, it = L.map((l, i) => ({ r: +l.dataset.r, h: +l.dataset.h, g: +(l.dataset.g || 0), e: +(l.dataset.e || 0), k: +(l.dataset.k || 1), src: `img/k/${l.dataset.i}${small ? '-m' : ''}.webp`, x: i ? (i % 2 ? 1 : -1) : 0, i }));
  const still = () => { root.classList.add('flat'); L[0].classList.add('on'); return { go() { root.classList.add('go'); } }; };
  if (calm || (navigator.connection || {}).saveData) return still();
  const gl = cv.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' }); if (!gl) return still();
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
  const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw gl.getProgramInfoLog(p); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p, u }; };
  let bg, pr; try { bg = prog(VQ, FB); pr = prog(VP, FP); } catch (e) { console.warn(e); return still(); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const tex = (src, wrap) => new Promise(ok => { const m = new Image(); m.decoding = 'async'; m.onerror = () => ok(null); m.onload = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE); ok(t); }; m.src = src; });
  const S = [], N = { t: null }, sk = h => `img/k/s${h}${small ? '' : '-l'}.webp`;

  // sizes: how large each product stands on this screen
  let W, H, F, hy, dpr = Math.min(small ? 1.6 : 1.5, devicePixelRatio || 1), D0 = 2.4, G = 3.5, A, cap = 1; const ch = .075;
  const size = () => { const w = box.clientWidth, h = box.clientHeight; W = cv.width = Math.round(w * dpr * cap); H = cv.height = Math.round(h * dpr * cap); const tall = h > w; F = H / (tall ? 1.18 : .98); hy = H * (tall ? -.055 : -.085); A = tall ? 1.02 : 1.95;
    for (const p of it) { const f0 = !p.i && !tall, bw = (tall ? .90 : f0 ? .42 : .47) * W, bh = (tall ? .30 : f0 ? .34 : .47) * H, wpx = Math.min(bw, bh * p.r) * p.k; p.w = wpx / F * D0; p.t = p.w / p.r; const c = H * (tall ? .105 : f0 ? .045 : .055); p.y = Math.max((c - hy) / F * D0 + ch, p.t * .5 + .075); } gl.viewport(0, 0, W, H); };
  let t = 0, want = 0, on = false, raf = 0, last = 0, T0 = performance.now(), slow = 0, seen = 0, fly = 1, go = false, px = 0, py = 0, mx = 0, my = 0, vel = 0, lab = -1;
  const read = () => { const r = root.getBoundingClientRect(), d = root.offsetHeight - innerHeight * (root.dataset.over ? 2 : 1); want = cl(-r.top / Math.max(1, d)) * (n - 1); };
  const path = v => { const i = Math.min(n - 1, Math.floor(v)), f = v - i; return i + mix(f, s5(f), .8); };
  const mat = (yaw, pit, rol, w, h) => { const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pit), d = Math.sin(pit), e = Math.cos(rol), f = Math.sin(rol); return [(a * e + b * d * f) * w, c * f * w, (-b * e + a * d * f) * w, (-a * f + b * d * e) * h, c * e * h, (b * f + a * d * e) * h, 0, 0, 1]; };
  const frame = now => { raf = on ? requestAnimationFrame(frame) : 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const T = (now - T0) / 1000;
    if (seen++ > 20 && seen < 400) { slow = slow * .95 + dt * .05; if (seen % 60 === 0 && slow > .027 && cap > .55) { cap *= .8; size(); } }
    const old = t; t += (want - t) * (1 - Math.exp(-dt * 7)); vel += ((t - old) / dt - vel) * .1; mx += (px - mx) * .05; my += (py - my) * .05; if (go) fly += (0 - fly) * (1 - Math.exp(-dt * 1.9));
    const q = path(t), i0 = Math.min(n - 1, Math.floor(q)), i1 = Math.min(n - 1, i0 + 1), f = q - i0, e = ss(0, 1, f), cx = mix(it[i0].x * A, it[i1].x * A, e) + mx * .10, cz = q * G, ha = it[i0].h, hb = it[i1].h, hm = ha === hb ? 0 : ss(.12, .88, f), a = HOURS[ha], b = HOURS[hb], c = k => mix3(a[k], b[k], hm);
    const tA = S[ha] || S[0], tB = S[hb] || tA; if (!tA || !N.t) return;
    const turn = (it[i1].x - it[i0].x) * Math.sin(f * Math.PI) * .024 + mx * .006, cr = Math.cos(turn), sr = Math.sin(turn), yw = q * .0125 + cx * .012 + T * .0006;
    const lib = u => { gl.uniform1f(u.m, hm); gl.uniform1f(u.ya, a.y + yw - it.findIndex(p => p.h === ha) * .0125); gl.uniform1f(u.yb, b.y + yw - it.findIndex(p => p.h === hb) * .0125); gl.uniform1f(u.F, F); gl.uniform1f(u.hy, hy); gl.uniform1f(u.T, T); gl.uniform1f(u.cr, cr); gl.uniform1f(u.sr, sr); gl.uniform1f(u.ch, ch); gl.uniform2f(u.R, W, H); gl.uniform3f(u.cam, cx, 0, cz); gl.uniform3fv(u.tw, c('tw')); gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1); gl.uniform1i(u.N, 2); };
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tA); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tB); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, N.t); gl.activeTexture(gl.TEXTURE3);
    gl.useProgram(bg.p); lib(bg.u); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.useProgram(pr.p); const u = pr.u; lib(u); gl.uniform1i(u.S, 3); gl.uniform3fv(u.lo, c('lo')); gl.uniform3fv(u.hi, c('hi')); gl.uniform3fv(u.hz, c('hz')); const gm = mix(a.g, b.g, hm);
    const V = it.filter(p => p.x3).map(p => { const z = D0 + p.i * G - cz + (p.i ? 0 : fly * 26), x = p.x * A - cx, y = p.y + Math.sin(T * .8 + p.i * 1.7) * .016 + (p.i ? 0 : fly * .5); return { p, z, x, y }; }).filter(o => o.z > .3 && o.z < 15 + (o.p.i ? 0 : 20)).sort((m, k) => k.z - m.z);
    for (const o of V) { const p = o.p; o.al = ss(.32, .95, o.z) * (p.i ? (1 - ss(8.6, 11.5, o.z)) * ss(.04, .42, q) * (1 - ss(1.3, 1.7, p.i - q)) : 1); o.fog = p.i || o.z > D0 ? cl(1 - Math.exp(-(o.z - D0) * .17), 0, .93) : 0; o.yaw = cl(o.x * .30, -.62, .62) + Math.sin(T * .55 + p.i) * .055 + mx * .20; o.pit = Math.sin(T * .43 + p.i * 2) * .018 - my * .07; o.rol = -turn * .9 + (p.i ? 0 : fly * .12); }
    for (const mir of [1, 0]) { gl.uniform1f(u.mir, mir); for (const o of V) { const p = o.p, s = mir ? -1 : 1; if (o.al < .004) continue; gl.bindTexture(gl.TEXTURE_2D, p.x3); const X = p.g ? 1.9 : 1.04; gl.uniform1f(u.X, X); const M = mat(o.yaw, o.pit * s, o.rol * s, p.w, p.t * s); gl.uniformMatrix3fv(u.M, false, M); gl.uniform3f(u.P, o.x, s * o.y - ch, o.z); gl.uniform1f(u.al, o.al); gl.uniform1f(u.fog, o.fog); gl.uniform1f(u.gl0, p.g * gm); gl.uniform1f(u.scr, p.e); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
    if (!cv.classList.contains('on')) cv.classList.add('on');
    const k = Math.round(q), near = Math.abs(q - k) < .2 && (k || fly < .35) ? k : -1; if (near !== lab) { if (L[lab]) L[lab].classList.remove('on'); if (L[near]) L[near].classList.add('on'); lab = near; } };
  size(); read(); t = want; addEventListener('resize', () => { size(); read(); }); addEventListener('scroll', read, { passive: true }); if (fine) addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); on = false; still(); });
  const start = v => { on = v; if (v && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }; new IntersectionObserver(([e]) => start(e.isIntersecting && !document.hidden)).observe(root); document.addEventListener('visibilitychange', () => start(!document.hidden && root.getBoundingClientRect().bottom > 0));
  const first = Math.round(want), ready = Promise.all([tex(sk(it[first].h)).then(x => { S[it[first].h] = x; if (!S[0] && it[first].h) tex(sk(0)).then(y => { S[0] = y; }); }), tex('img/k/w.webp', 1).then(x => { N.t = x; }), tex(it[first].src).then(x => { it[first].x3 = x; })]).then(async () => { const o = it.map((_, i) => i).filter(i => i !== first).sort((a, b) => Math.abs(a - first) - Math.abs(b - first)); for (const h of [1, 2, 3, 0]) if (!S[h]) S[h] = await tex(sk(h)); let k = 0; const w = async () => { while (k < o.length) { const p = it[o[k++]]; p.x3 = await tex(p.src); } }; w(); w(); });
  return { ready, go() { go = true; root.classList.add('go'); if (first) fly = 0; }, get t() { return t; } };
}
