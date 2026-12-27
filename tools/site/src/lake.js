// The mirror lake: a real sky, still water with small waves, and products that float above it with their reflection. Used by the home page and by every product page.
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
${LIB}uniform vec4 sun;uniform vec3 sc;uniform float st;out vec4 o;float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float glow(vec2 q){float r=length(q*vec2(1.,1.45));return exp(-r*4.4)*.26+exp(-r*15.)*.34;}
void main(){vec2 p=ray(gl_FragCoord.xy);vec3 c;if(p.y>=0.){c=skyc(normalize(vec3(p,1.)));c+=sc*sun.w*glow(p-sun.xy);
if(st>.01){vec2 a=vec2(atan(p.x)+ya*AZ,p.y)/.034,i=floor(a);float h=hash(i);if(h>.78){vec2 q=vec2(hash(i+7.3),hash(i+3.1))-.5;float b=length(a-i-.5-q*.7)*.034*F,v=(h-.78)*4.5;c+=vec3(.86,.89,1.)*exp(-b*b*.5)*(.12+v*v*.9)*st*(.66+.34*sin(T*(1.+v)+h*200.))*smoothstep(.08,.42,p.y)*smoothstep(.24,.44,c.b);}}
}else{vec2 n=wave(p);float k=smoothstep(0.,.05,-p.y);vec3 d=normalize(vec3(p.x+n.x*.10*k,-p.y+abs(n.y)*.13*k+.002,1.));c=skyc(d);c+=sc*sun.w*.8*glow(vec2(p.x+n.x*.12*k,-p.y+abs(n.y)*.16*k)-sun.xy);float f=exp(p.y*1.55);c*=mix(tw,vec3(1.),f*.92+.03);c+=pow(max(n.y,0.),2.)*k*.10*c;
if(sun.z>.01){float t=ch/max(-p.y,.0009);vec2 w=cam.xz+vec2(p.x,1.)*t,g=texture(N,w*vec2(8.9,5.1)+vec2(T*.06,T*.10)).rg+texture(N,w*vec2(15.3,9.7)-vec2(T*.09,-T*.06)).rg-1.,s=(n*.5+g)*.34;float q=s.x-(sun.x-p.x)/(sun.y-p.y+.02),z=exp(-q*q*60.-s.y*s.y*22.);c+=sc*sun.z*(smoothstep(.42,1.,z)*.85+z*.14)*smoothstep(0.,.012,-p.y)*exp(p.y*.9);}}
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
export const CH = .075, HOURS = [
  { y: .60, lo: [.84, .66, .64], hi: [1.10, 1.01, 1.04], hz: [.95, .72, .62], tw: [.44, .33, .47], g: .55, s: [.665, .02, .85, .62], sc: [1, .80, .60], st: 0 },
  { y: .36, lo: [.34, .30, .52], hi: [.74, .66, 1.0], hz: [.42, .23, .42], tw: [.26, .22, .40], g: 1.25, s: [.40, 1.15, .20, 0], sc: [.80, .82, 1], st: 1 },
  { y: .50, lo: [.82, .72, .78], hi: [1.08, 1.02, 1.08], hz: [.95, .74, .74], tw: [.52, .46, .58], g: .4, s: [.565, .03, .40, .42], sc: [1, .80, .70], st: 0 },
  { y: .42, lo: [.72, .80, .94], hi: [1.12, 1.12, 1.14], hz: [.62, .70, .82], tw: [.30, .40, .58], g: .4, s: [.50, 1.5, .13, 0], sc: [1, 1, 1], st: 0 }];
export const mix = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t)), cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, s5 = v => v * v * v * (v * (v * 6 - 15) + 10);

// one drawing machine for one canvas; null when the browser cannot do it
export function lake(cv) {
  const gl = cv.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
  const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw gl.getProgramInfoLog(p); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p, u }; };
  let bg, pr; try { bg = prog(VQ, FB); pr = prog(VP, FP); } catch (e) { console.warn(e); return null; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const tex = (src, wrap) => new Promise(ok => { const m = new Image(); m.decoding = 'async'; m.onerror = () => ok(null); m.onload = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE); ok(t); }; m.src = src; });
  const turn = (yaw, pit, rol, w, h) => { const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pit), d = Math.sin(pit), e = Math.cos(rol), f = Math.sin(rol); return [(a * e + b * d * f) * w, c * f * w, (-b * e + a * d * f) * w, (-a * f + b * d * e) * h, c * e * h, (b * f + a * d * e) * h, 0, 0, 1]; };
  // o: W H F hy T cx cz turn | skies A B, blend hm, positions ya yb, waves N | light lo hi hz tw, glow gm | items [{ t, x, y, z, w, h, yaw, pit, rol, al, fog, g, e }]
  const draw = o => { const cr = Math.cos(o.turn || 0), sr = Math.sin(o.turn || 0), lib = u => { gl.uniform1f(u.m, o.hm || 0); gl.uniform1f(u.ya, o.ya); gl.uniform1f(u.yb, o.yb || 0); gl.uniform1f(u.F, o.F); gl.uniform1f(u.hy, o.hy); gl.uniform1f(u.T, o.T); gl.uniform1f(u.cr, cr); gl.uniform1f(u.sr, sr); gl.uniform1f(u.ch, CH); gl.uniform2f(u.R, o.W, o.H); gl.uniform3f(u.cam, o.cx || 0, 0, o.cz || 0); gl.uniform3fv(u.tw, o.tw); gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1); gl.uniform1i(u.N, 2); };
    gl.viewport(0, 0, o.W, o.H); [o.A, o.B || o.A, o.N].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.activeTexture(gl.TEXTURE3);
    gl.useProgram(bg.p); lib(bg.u); const h = (o.hm || 0) < .5 ? o.a : o.b, v = Math.abs(1 - 2 * (o.hm || 0)), yh = (o.hm || 0) < .5 ? o.ya : o.yb; if (h) { gl.uniform4f(bg.u.sun, Math.tan(cl((h.s[0] - yh) * 2.618, -1.3, 1.3)), h.s[1], h.s[2] * v, h.s[3] * v); gl.uniform3fv(bg.u.sc, h.sc); gl.uniform1f(bg.u.st, h.st * v); } else { gl.uniform4f(bg.u.sun, 0, 0, 0, 0); gl.uniform1f(bg.u.st, 0); } gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.useProgram(pr.p); const u = pr.u; lib(u); gl.uniform1i(u.S, 3); gl.uniform3fv(u.lo, o.lo); gl.uniform3fv(u.hi, o.hi); gl.uniform3fv(u.hz, o.hz);
    for (const mir of [1, 0]) { gl.uniform1f(u.mir, mir); for (const p of o.items) { if (p.al < .004) continue; const s = mir ? -1 : 1, al = p.al * (mir ? o.ref ?? 1 : 1); gl.bindTexture(gl.TEXTURE_2D, p.t); gl.uniform1f(u.X, p.g ? 1.9 : 1.04); gl.uniformMatrix3fv(u.M, false, turn(p.yaw || 0, (p.pit || 0) * s, (p.rol || 0) * s, p.w, p.h * s)); gl.uniform3f(u.P, p.x, s * p.y - CH, p.z); gl.uniform1f(u.al, al); gl.uniform1f(u.fog, p.fog || 0); gl.uniform1f(u.gl0, (p.g || 0) * o.gm); gl.uniform1f(u.scr, p.e || 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } } };
  return { tex, draw };
}
