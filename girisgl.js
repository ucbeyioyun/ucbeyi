/* Uçbeyi · giriş resminin hareketi. Tek dikdörtgen üstünde küçük bir gölgelendirici: sancak, pelerin, ot, bulut, sis, nefes.
   Hem sayfada hem ayrı iş parçacığında (worker) çalışır; ayrı parçacıkta oyun yüklenirken de takılmaz. */
'use strict';
const GIRISGL = (() => {
  const V = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`, F = `#version 300 es
precision highp float;precision highp sampler2D;
uniform sampler2D uR,uK,uA,uH,uG,uN;uniform vec2 uB;uniform float uT,uZ;out vec4 o;
const vec2 S=vec2(1672.,941.);
/* uM: resim noktası. Resim sağa yaslı, yüksekliğe oturur; solda kenar rengi sürer */
vec4 n(vec2 q){return texture(uN,q);}
float nefes(vec2 m,vec2 c,float r){vec2 d=(m-c)/r;return exp(-dot(d,d));}
void main(){
 vec2 f=vec2(gl_FragCoord.x,uB.y-gl_FragCoord.y);float k=S.y/uB.y;vec2 m=vec2(S.x-(uB.x-f.x)*k,f.y*k);
 if(uZ>0.)m.x-=uZ*S.x;
 m=(m-vec2(1130.,520.))/(1.012+.008*sin(uT*.11))+vec2(1130.,520.);
 vec2 uv=clamp(m/S,vec2(.001),vec2(.999));float t=uT;
 vec3 h=texture(uH,uv).rgb,g=texture(uG,uv).rgb;
 float es=.62+.38*sin(t*.43)*sin(t*.27+1.)+.22*sin(t*.91);/* esinti */
 /* ---- arka plan ---- */
 vec2 b=vec2(0.);float gu=n(vec2(m.x*.0011-t*.055,m.y*.0016+.2)).r-.5;
 float ot=n(vec2(m.x*.0075-t*.05,m.y*.005)).g-.5;b.x+=h.b*(gu*9.+ot*5.5+sin(m.x*.045+m.y*.02-t*2.1)*1.1)*es;b.y+=h.b*ot*1.2;
 float sg=m.x>1300.?0.:h.r,fb=m.x>1300.?h.r:0.;b+=fb*vec2(sin(m.y*.05-t*1.9)*3.4,sin(m.y*.035-t*1.4)*1.2)*(.6+.5*es);
 vec2 u1=(m+b)/S;float kg=g.b;vec3 A;
 if(g.r>.01){vec2 hz=vec2(-1.,-.06)*g.r*34./S;float a1=fract(t*.045),a2=fract(t*.045+.5),w=abs(a1*2.-1.);A=mix(texture(uR,u1+hz*(a1-.5)).rgb,texture(uR,u1+hz*(a2-.5)).rgb,w);}
 else A=texture(uR,u1).rgb;
 A*=1.+h.b*(gu*.34+ot*.12);
 if(kg>.01)A=mix(A,texture(uA,u1).rgb,smoothstep(.05,.6,kg));
 /* güneş soluk alır, ışığı pusa yayılır */
 float gd=length((m-vec2(829.,252.))*vec2(1.,1.35));A+=vec3(1.,.56,.26)*(exp(-gd/85.)*(.10+.05*sin(t*.5))+exp(-gd/330.)*(.035+.018*sin(t*.31)));
 /* sis: iki katman ayrı hızda süzülür */
 float s1=n(vec2(m.x*.00115-t*.0085,m.y*.0026+t*.0012)).b,s2=n(vec2(m.x*.0023-t*.016,m.y*.0048-t*.002)).a;float s=smoothstep(.34,.86,s1*.62+s2*.46);
 A=mix(A,vec3(.56,.50,.49)+vec3(.13,.05,0.)*exp(-gd/420.),g.g*s*.50);
 /* ---- öndekiler ---- */
 vec2 d=vec2(0.);float pa=0.;
 if(sg>.004){float q=m.x*-.052+m.y*.021-t*4.1,q2=m.x*-.095-m.y*.03-t*5.7+1.3;float w=sin(q)+.42*sin(q2);d+=sg*vec2(.45*cos(q)*4.6+2.2*sin(t*1.1),w*6.6)*(.72+.42*es);pa=sg*(cos(q)*.24+.10*cos(q2));}
 if(h.g>.004){float q=dot(m,vec2(-.021,.030))-t*2.05,q2=dot(m,vec2(-.05,.043))-t*3.1;d+=h.g*(vec2(.80,.48)*(sin(q)*6.6+sin(q2)*2.)+vec2(-3.,-1.)*sin(t*.7))*(.66+.5*es);pa+=h.g*(cos(q)*.17+cos(q2)*.06);}
 /* soluk ve baş oynatma */
 d.y+=nefes(m,vec2(1345.,500.),135.)*(2.6*sin(t*.83)+1.2*sin(t*.37));d.x+=nefes(m,vec2(1345.,500.),135.)*1.6*sin(t*.55+1.);
 d.y+=nefes(m,vec2(1075.,400.),165.)*1.5*sin(t*1.25);d.y+=nefes(m,vec2(1085.,295.),70.)*.8*sin(t*.47+2.);
 d.y+=nefes(m,vec2(842.,585.),72.)*2.6*sin(t*.71+2.);d.y+=nefes(m,vec2(768.,520.),85.)*1.1*sin(t*1.1+1.);
 d.y+=nefes(m,vec2(660.,600.),48.)*2.*sin(t*.9+4.);d.y+=nefes(m,vec2(625.,560.),55.)*.9*sin(t*1.2+3.);
 d.y+=nefes(m,vec2(545.,605.),45.)*1.8*sin(t*.66+1.);d.y+=nefes(m,vec2(1583.,628.),44.)*2.2*sin(t*.78+5.);
 vec2 u2=(m+d)/S;float a=texture(uK,clamp(u2,vec2(.001),vec2(.999))).g;vec3 c=A;
 if(a>.01){vec3 O=texture(uR,clamp(u2,vec2(.001),vec2(.999))).rgb;O*=1.+pa;/* uzaktakiler sisin içinde */O=mix(O,vec3(.50,.46,.46),g.g*s*.16*step(m.x,880.)*(1.-smoothstep(560.,880.,m.x)*.7));c=mix(A,O,a);}
 /* ışıkta uçuşan tozlar */
 for(int i=0;i<2;i++){float z=i==0?62.:104.;vec2 q=m/z+vec2(-t*(.10+.05*float(i)),t*.035+sin(t*.2+m.x*.01)*.05),e=floor(q);vec4 r=n((e+.5)/128.);vec2 y=fract(q)-.5-(r.xy-.5)*.7;float l=step(.60,r.b)*smoothstep(1.7/z,.2/z,length(y))*(.5+.5*sin(t*(1.+r.a*2.)+r.r*40.));c+=vec3(1.,.72,.42)*l*.42*smoothstep(380.,820.,m.x)*smoothstep(150.,420.,m.y);}
 /* yazının arkası sade kalır */
 o=vec4(c,1.);
}`;
  /* döşenebilir gürültü: dört kanalda dört ayrı desen */
  const gurultu = () => { const B = 128, d = new Uint8Array(B * B * 4); let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let k = 0; k < 4; k++) { const t = new Float32Array(B * B); let top = 0; for (const [f, a] of [[4, 1], [8, .5], [16, .26], [32, .13]]) { const g = Array.from({ length: f * f }, r); top += a; for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) { const X = x / B * f, Y = y / B * f, i = X | 0, j = Y | 0; let u = X - i, v = Y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const q = (a, b) => g[(b % f) * f + a % f]; t[y * B + x] += a * ((q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v); } } let mn = 9, mx = -9; for (const v of t) { mn = Math.min(mn, v); mx = Math.max(mx, v); } for (let i = 0; i < B * B; i++) d[i * 4 + k] = 255 * (t[i] - mn) / (mx - mn); } return d; };
  function kur(c, R, o) {
    const g = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', desynchronized: false }); if (!g) return null;
    const P = g.createProgram(); for (const [t, k] of [[g.VERTEX_SHADER, V], [g.FRAGMENT_SHADER, F]]) { const s = g.createShader(t); g.shaderSource(s, k); g.compileShader(s); g.attachShader(P, s); if (!g.getShaderParameter(s, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(s)); } g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) throw new Error('bağlanmadı'); g.useProgram(P);
    const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const l = g.getAttribLocation(P, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE); ['uR', 'uK', 'uA', 'uH', 'uG', 'uN'].forEach((ad, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); if (i < 5) { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, R[i]); if (i === 0) { g.generateMipmap(g.TEXTURE_2D); const x = g.getExtension('EXT_texture_filter_anisotropic'); if (x) g.texParameterf(g.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); } g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, i === 0 ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); } else { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 128, 128, 0, g.RGBA, g.UNSIGNED_BYTE, gurultu()); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); } g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.uniform1i(g.getUniformLocation(P, ad), i); });
    const uB = g.getUniformLocation(P, 'uB'), uT = g.getUniformLocation(P, 'uT'), uZ = g.getUniformLocation(P, 'uZ'); let calis = true, kapali = false, t0 = 0, son = 0, zmn = o.t || 0, ara = 1000 / (o.fps || 30), n = 0, gec = 0, olc = 1, boy = [c.width, c.height]; const iste = typeof requestAnimationFrame === 'function' ? f => requestAnimationFrame(f) : f => setTimeout(() => f(performance.now()), 33);
    const Z = {
      boyut(w, h) { boy = [w, h]; this._b(); }, _b() { const w = Math.max(2, Math.round(boy[0] * olc)), h = Math.max(2, Math.round(boy[1] * olc)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } if (!calis || !son) this.ciz(); },
      ciz() { if (kapali || g.isContextLost()) return; g.viewport(0, 0, c.width, c.height); g.uniform2f(uB, c.width, c.height); g.uniform1f(uT, zmn); g.uniform1f(uZ, c.width / c.height < 1.25 ? -.16 * Math.min(1, (1.25 - c.width / c.height) * 2.2) : 0); g.drawArrays(g.TRIANGLES, 0, 3); },
      dur() { calis = false; }, sur() { if (kapali || calis) return; calis = true; son = 0; iste(d); }, zaman(t) { zmn = t; this.ciz(); },
      kapat() { kapali = true; calis = false; const k = g.getExtension('WEBGL_lose_context'); if (k) k.loseContext(); }
    };
    /* yetişemeyen cihazda önce kare sayısı, sonra çözünürlük iner */
    function d(t) { if (kapali || !calis) return; iste(d); if (!son) { son = t; t0 = t; } const e = t - t0; if (e < ara - 4) return; t0 = t; zmn += Math.min(.1, e / 1000); Z.ciz(); if (e < 400) { n++; if (e > ara * 1.7) gec++; } if (n >= 50) { if (gec > 22) { if (ara < 45) ara = 50; else if (olc > .6) { olc -= .2; Z._b(); } } n = gec = 0; } if (o.ilk) { o.ilk(); o.ilk = null; } }
    Z._b(); iste(d); return Z;
  }
  return { kur };
})();
/* iş parçacığı kipi */
if (typeof document === 'undefined') { let z = null; onmessage = e => { const m = e.data; try { if (m.kur) { z = GIRISGL.kur(m.kur, m.resim, { fps: m.fps, ilk: () => postMessage('ilk') }); if (!z) postMessage('yok'); } else if (z) z[m.is](...(m.a || [])); } catch (q) { postMessage('yok'); } }; }
