/* Uçbeyi · insan ve at çizimi: iskelet satırları tek dokuda, GPU'da deri kaplama, 3 ayrıntı seviyesi */
'use strict';
const MODEL = { g: {}, var: 0 }, D3 = MODEL_DIZIN, KIX = {}; D3.kemik.forEach((k, i) => KIX[k] = i); const ATIX = {}; D3.atK.forEach((k, i) => ATIX[k] = i);
const SG = 88, TINT = 78, BSAG = 18, BSOL = 19, BEK = 20, BK1 = 21, BK2 = 22;
function _coz(i) { if (MODEL['b' + i]) return MODEL['b' + i]; const s = window.UMODEL && window.UMODEL[i]; if (!s) return null; const q = atob(s), n = q.length, u = new Uint8Array(n); for (let j = 0; j < n; j++) u[j] = q.charCodeAt(j); window.UMODEL[i] = null; return MODEL['b' + i] = u.buffer; }
function modelGeo(ad, l) { /* sıkıştırılmış köşe verisi → ortak BufferGeometry öznitelikleri */
  const k = ad + l; if (MODEL.g[k] !== undefined) return MODEL.g[k]; const r = D3.parca[ad][l]; if (!r) return MODEL.g[k] = null; const b = _coz(r[0]); if (!b) return undefined;
  const n = r[2], ib = new THREE.InterleavedBuffer(new Int16Array(b, r[1], n * 14), 14), ib8 = new THREE.InterleavedBuffer(new Int8Array(b, r[1], n * 28), 28), iu = new THREE.InterleavedBuffer(new Uint8Array(b, r[1], n * 28), 28), at = (q, s, o, nm) => new THREE.InterleavedBufferAttribute(q, s, o, nm);
  return MODEL.g[k] = { position: at(ib, 3, 0, true), aAl: at(ib, 1, 3, true), aN: at(ib8, 4, 8, true), aU: at(ib, 2, 6, true), aK: at(iu, 4, 16, false), aI: at(iu, 4, 20, false), aW: at(iu, 4, 24, true), index: new THREE.BufferAttribute(new Uint16Array(b, r[3], r[4]), 1), uc: r[4] / 3 };
}
/* başın göz hizası: modelin göz parçalarından bir kez ölçülür */
const _gozY = {}; function gozY(ad) { if (_gozY[ad]) return _gozY[ad]; const m = modelGeo(ad, 0) || modelGeo(ad, 1); if (!m) return 0; let t = 0, n = 0; for (let i = 0; i < m.position.count; i++) if (m.aK.getX(i) === 14) { t += m.position.getY(i) * 4; n++; } return _gozY[ad] = n ? t / n : 0; }
const V_KEMIK = `uniform highp sampler2D uKem;attribute float aAl;attribute vec4 aN;attribute vec2 aU;attribute vec4 aK;attribute vec4 aI;attribute vec4 aW;attribute vec2 aSat;
varying vec2 vU;varying float vAlfa;
mat4 kemik(float i){int x=int(i+.5)*3,y=int(aSat.x+.5);vec4 a=texelFetch(uKem,ivec2(x,y),0),b=texelFetch(uKem,ivec2(x+1,y),0),c=texelFetch(uKem,ivec2(x+2,y),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
mat4 deri(){if(aK.w>.5)return kemik(aSat.y);mat4 m=kemik(aI.x)*aW.x;if(aW.y>.002)m+=kemik(aI.y)*aW.y;if(aW.z>.002)m+=kemik(aI.z)*aW.z;if(aW.w>.002)m+=kemik(aI.w)*aW.w;return m;}
`;
/* kumaş: işlemeli yaka, kol ve etek şeritleri, dirsek ve bel kıvrımları; yerleri modelin duruş konumundan bulunur */
const F_KUMAS = `uniform sampler2D uGr;
float band(float v,float a,float b){float w=max(fwidth(v),.0008);return smoothstep(a-w,a+w,v)*smoothstep(b+w,b-w,v);}
vec3 kivrim(vec3 N,vec3 p,float h){vec3 dx=dFdx(p),dy=dFdy(p);vec3 r1=cross(dy,N),r2=cross(N,dx);float d=dot(dx,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g);}
`;
const F_SAC = 'float sk(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n';
function kisiMalzeme(kem) {
  const [A, B] = kisiDoku(), nrm = KQ().nrm, m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    s.uniforms.uKem = kem; s.uniforms.uGr = ORTAK.uGr; s.uniforms.uA = { value: A }; s.uniforms.uB = { value: B }; s.uniforms.uIslak = ORTAK.uIslak;
    s.vertexShader = V_KEMIK + 'varying vec3 vT;varying vec3 vT2;varying vec3 vBil;varying float vAo;varying float vRy;varying vec3 vRp;varying vec3 vT3;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'mat4 DM=deri();vec3 objectNormal=normalize(mat3(DM)*aN.xyz);')
      .replace('#include <begin_vertex>', `vec3 rp=position.xyz*4.;{vec4 mi=texelFetch(uKem,ivec2(${TINT},int(aSat.x+.5)),0);if(mi.w>1.&&aK.x>7.5&&aK.x<10.5){float ml=texelFetch(uKem,ivec2(${TINT + 7},int(aSat.x+.5)),0).x,ax=abs(rp.x),ex=ax-.0300,dy=rp.y-mi.w;
if(aK.x<9.5&&abs(ex)<.021&&dy>.0002&&dy<.0135&&rp.z>.128){float w=smoothstep(.0135,.0068,dy)*smoothstep(.021,.0155,abs(ex))*mi.x;rp.y=mix(rp.y,mi.w-.0054,w);rp.z=max(rp.z,mix(rp.z,.1452-ex*ex*9.,w));}
if(dy>.012&&dy<.036&&rp.z>.11)rp.y+=mi.z*.0030*smoothstep(.012,.018,dy)*smoothstep(.036,.028,dy);
if(dy<-ml&&dy>-.135&&rp.z>.055){float k=mi.y*smoothstep(.055,.10,rp.z)*(1.-smoothstep(.030,.052,ax))*smoothstep(-.135,-.112,dy);if(dy>-ml-.013)k*=1.-smoothstep(.010,.026,ax);rp.y-=.0092*k;rp.z-=.0032*k;}}}
if(aK.w<.5&&aK.x==15.&&aK.y==3.){rp.x*=1.045;rp.z=(rp.z-.03)*1.045+.03;if(rp.y>.95)rp.y=(rp.y-1.07)*1.32+1.06;}if(aK.w<.5&&aK.x<.5&&aK.y==3.&&rp.y>1.6&&rp.z>.04){float yk=smoothstep(.04,.12,rp.z);rp.y-=.024*yk;rp.z+=.006*yk;}vRp=aK.w>.5?vec3(0.,9.,0.):rp;
vec3 transformed=(DM*vec4(rp,1.)).xyz;vU=aU*16.;vAlfa=aAl;vAo=aN.w;vRy=position.y*4.;int sy=int(aSat.x+.5);
float kt=aK.x,by=aK.y;vec3 c=vec3(.42);if(by>.5)c=texelFetch(uKem,ivec2(${TINT}+int(by+.5),sy),0).rgb;else if(kt==2.)c=vec3(.115,.055,.026);else if(kt==6.)c=vec3(.12,.07,.035);else if(kt==10.)c=vec3(.03,.018,.012);else if(kt==0.)c=vec3(.52,.46,.36);
if(by==7.)c=vec3(.72,.47,.16);vT=c;vT2=texelFetch(uKem,ivec2(${TINT}+5,sy),0).rgb;vT3=texelFetch(uKem,ivec2(${TINT}+3,sy),0).rgb;vBil=vec3(kt,aK.z/160.,by);`);
    s.fragmentShader = 'precision highp sampler2DArray;uniform sampler2DArray uA,uB;uniform float uIslak;varying vec2 vU;varying float vAlfa;varying vec3 vT;varying vec3 vT2;varying vec3 vBil;varying float vAo;varying float vRy;varying vec3 vRp;varying vec3 vT3;float kaplama,gKum,gKiv;\n' + F_KUMAS + GLSL_NRM + F_SAC + s.fragmentShader.replace('#include <color_fragment>', `
kaplama=1.;float kt=floor(vBil.x+.5);vec2 uk=vU;if(kt==8.||kt==9.)uk.x=clamp((vU.x-.5)*2.+.5,.004,.996);if(kt==0.)uk*=1.7;vec3 a=texture(uA,vec3(uk,kt)).rgb,b=texture(uB,vec3(uk,kt)).rgb;float mt=0.,ru=b.b,nk=1.;vec3 c=vT*a*2.*vBil.y;
if(kt==8.||kt==9.){c=vT*a.r*2.;c=mix(c,c*vec3(1.10,.56,.50),a.g);c=mix(c,vT2*.55+.004,min(1.,a.b)*.92);ru=b.b;}
else if(kt==14.){c=pow(a,vec3(2.2))*.92;ru=.10;nk=0.;}
else if(kt==11.)c=pow(a,vec3(2.2))*vBil.y*1.05;
else if(kt==10.){c=vT*(.35+a.r*1.7)*vBil.y;if(vAlfa<.98){float e=a.r*.75+.10;kaplama=clamp((vAlfa*1.18-e*.85-.10)/.22+.5,0.,1.);}}
else if(kt==13.){float g=clamp((a.r-a.b)*2.6,0.,1.);c=mix(vT*a.g*2.*vBil.y,vec3(.50,.32,.09),g);mt=g*.55;ru=mix(ru,.42,g);}
else if(kt>=3.&&kt<=5.){mt=.92;c=(vBil.z>6.5&&vBil.z<7.5?vT:vec3(.50,.52,.54))*a*2.*vBil.y;if(kt==3.)mt=.75;}
else if(kt==7.){c=vT*a*2.*vBil.y;}
gKum=(kt==0.||kt==1.||kt==15.||kt==13.)&&vRp.y<4.?1.:0.;gKiv=0.;if(gKum>.5){
float aci=atan(vRp.x,vRp.z-.02),kol=smoothstep(.205,.25,abs(vRp.x))*step(.95,vRp.y),uzk=clamp(1.-fwidth(vRp.y)*55.,0.,1.);
if(kt==0.&&vBil.z<1.5){vec3 su=mix(vT3,vec3(.62,.53,.36),.38);float yb=vRp.y,bd=0.,yy=0.;
if(kol<.5){float e1=band(yb,.612,.652),e2=band(yb,.452,.492);bd=max(e1,e2);yy=(yb-(e1>e2?.632:.472))/.020;if(vRp.z>0.&&yb>1.13){float ay=abs(vRp.x)+max(0.,1.40-yb)*.02;bd=max(bd,band(ay,-.03,.019));yy=mix(yy,ay/.019,band(ay,-.03,.019));c*=1.-.72*(1.-smoothstep(.0015,.0035,abs(vRp.x)))*uzk;}float yk=length(vec2(vRp.x,(yb-1.495)*(vRp.z>.02?.8:1.3)));float bk=band(yk,.0,.083);bd=max(bd,bk);}
else{float q=abs(vRp.x);bd=band(q,.478,.512);yy=(q-.495)/.017;aci=atan(vRp.y-1.02+(q-.5),vRp.z-.2);}
float zg=abs(fract(aci*3.6)-.5)*2.;vec3 ms=mix(su,c*.55,smoothstep(.1,-.1,abs(abs(yy)-.0)-zg*.85));ms=mix(ms,su*1.15,smoothstep(.72,.8,abs(yy)));c=mix(c,mix(su*.9,ms,uzk)*(.7+a.r*.6),bd*.92);}
vec4 gg=texture(uGr,(vRp.xy+vRp.z*vec2(.61,.37))*1.15+vT.rg*7.);float le=gg.g*.6+gg.b*.4;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.80)*(.80+.40*le);c=mix(c,c*vec3(.72,.66,.56),smoothstep(.95,.45,vRp.y)*.45*le*1.6);
#ifdef KIVRIM
float w1=gg.g*3.;if(kol>.5){float q=abs(vRp.x);gKiv=sin((q*.8+(1.47-vRp.y)*.6)*74.+w1*1.7)*(smoothstep(.27,.36,q)*smoothstep(.50,.44,q)+.35*smoothstep(.232,.27,q)*smoothstep(.34,.28,q));}
else if(vRp.y>1.04)gKiv=(sin(aci*9.+w1*1.4+vRp.y*16.)*smoothstep(1.24,1.07,vRp.y)+.55*sin((vRp.y*1.3-abs(vRp.x))*62.+w1)*smoothstep(.07,.17,abs(vRp.x))*smoothstep(1.16,1.28,vRp.y)*smoothstep(.225,.18,abs(vRp.x)));
else gKiv=sin(aci*11.+w1*.9)*smoothstep(1.02,.78,vRp.y)*.9;gKiv*=(kt==15.?.0:kt==13.?.6:1.);c*=1.+.16*gKiv*uzk;
#endif
ru=max(ru,.80);}
if(kt==4.||kt==3.)c*=.80+.25*texture(uGr,vRp.xy*1.2+vRp.z*.6).r;if(kt>=7.&&kt<=9.)nk=.6;
float cam=smoothstep(.42,.03,vRy)*(kt==14.?0.:1.)*step(vBil.z,8.5);c=mix(c,vec3(.085,.06,.038),cam*.55*(.4+a.r));mt*=1.-cam*.6;
c*=1.-.25*uIslak*(1.-mt);ru*=1.-.4*uIslak;if(!gl_FrontFacing&&kt!=10.)c*=.55;diffuseColor.rgb=c;float dAo=clamp(vAo,0.,1.);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(ru,.07,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mt;')
      .replace('#include <normal_fragment_maps>', nrm ? 'normal=egri(normal,-vViewPosition,uk,b,nk);if(gKum>.5)normal=kivrim(normal,-vViewPosition,gKiv*.0042);' : '')
      .replace('#include <aomap_fragment>', `float ak=mix(.32,1.,dAo);reflectedLight.indirectDiffuse*=ak;reflectedLight.indirectSpecular*=ak*ak;reflectedLight.directDiffuse*=mix(.7,1.,dAo);
if(kt==7.||kt==8.||kt==9.){float kn=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.20,.055,.03)*(.35+kn)*dAo*reflectedLight.indirectDiffuse*3.;}`);
    if (nrm) s.fragmentShader = '#define KIVRIM\n' + s.fragmentShader; s.fragmentShader = s.fragmentShader.replace('if(kt==7.||kt==8.||kt==9.){float kn', 'if(gKum>.5){float kf=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.5);reflectedLight.indirectDiffuse+=diffuseColor.rgb*kf*.55*dAo*reflectedLight.indirectDiffuse*3.;reflectedLight.directSpecular*=.35;}\nif(kt==7.||kt==8.||kt==9.){float kn'); kenarUyg(m, s);
  };
  m.customProgramCacheKey = () => 'kisi' + nrm + (KQ().son && KQ().msaa ? 1 : 0); m.alphaToCoverage = !!(KQ().son && KQ().msaa); return m;
}
function kisiDerinlik(kem) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  m.onBeforeCompile = s => { s.uniforms.uKem = kem; s.vertexShader = V_KEMIK + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=(deri()*vec4(position.xyz*4.,1.)).xyz;vAlfa=aAl;'); s.fragmentShader = 'varying float vAlfa;\n' + s.fragmentShader.replace('#include <map_fragment>', 'if(vAlfa<.5)discard;'); };
  m.customProgramCacheKey = () => 'kisid'; return m;
}
let PARCA = null;
const KOYR = { koyun: [0xd9cdb6, 0x3a2e26], deve: [0xb08a5c, 0x8c3a2a, 0x2f5f6e], sepet: [0x9c3a2a] }; for (const k in KOYR) KOYR[k] = KOYR[k].map(C3);
class Cizer { /* sahne başına: satır dokusu + parça/ayrıntı başına bir örneklemeli çizim */
  constructor(sahne, kap, golge) {
    PARCA = PARCA || parcalar(); this.s = sahne; this.golge = !!golge; this.kap = Math.max(32, Math.ceil(kap * 1.9)); this.d = new Float32Array(SG * this.kap * 4); this.tx = new THREE.DataTexture(this.d, SG, this.kap, THREE.RGBAFormat, THREE.FloatType); this.tx.needsUpdate = true; this.u = { value: this.tx };
    this.mal = kisiMalzeme(this.u); this.der = kisiDerinlik(this.u); this.m = {}; this.n = 0; this.t = performance.now(); this.dt = .016; this.kam = null; this.olc = 1; this.zorla = 0; this.rmal = malzemeYap({ cift: true }); this.rij = {};
  }
  basla(kam, olc) { const t = performance.now(); this.dt = Math.min(.1, (t - this.t) / 1000); this.t = t; this.n = 0; for (const k in this.m) this.m[k].say = 0; for (const k in this.rij) this.rij[k].say = 0; if (kam) { this.kam = kam; this.olc = olc || 1; this.fk = Math.tan(kam.fov * Math.PI / 360) / .52; } }
  lod(x, y, z) { if (!this.kam) return 1; const k = this.kam.position, o = this.olc, d = Math.hypot(k.x - x * o, k.y - y * o, k.z - z * o) * this.fk / o / KQ().lod; return d < 5.5 ? 0 : d < 21 ? 1 : 2; }
  satir() { if (this.n >= this.kap) return -1; this.d[(this.n * SG + TINT) * 4 + 3] = 0; return this.n++; }
  /* yüz: göz kapağı, çene, kaş */
  yuz(r, k, a, s, y, m) { const j = (r * SG + TINT) * 4, d = this.d; d[j] = k; d[j + 1] = a; d[j + 2] = s; d[j + 3] = y; d[j + 28] = m; }
  tint(r, i, c) { if (!c) return; const j = (r * SG + TINT + i) * 4, d = this.d; d[j] = c.r; d[j + 1] = c.g; d[j + 2] = c.b; }
  /* W: dünya kemik matrisi (sütun ana), T: ters dinlenme (4x3 sütunlar) */
  kemik(r, i, W, T) {
    const d = this.d, j = (r * SG + i * 3) * 4; if (!T) { for (let k = 0; k < 3; k++) { d[j + k * 4] = W[k]; d[j + k * 4 + 1] = W[4 + k]; d[j + k * 4 + 2] = W[8 + k]; d[j + k * 4 + 3] = W[12 + k]; } return; }
    for (let k = 0; k < 3; k++) { const a = W[k], b = W[4 + k], c = W[8 + k]; d[j + k * 4] = a * T[0] + b * T[1] + c * T[2]; d[j + k * 4 + 1] = a * T[3] + b * T[4] + c * T[5]; d[j + k * 4 + 2] = a * T[6] + b * T[7] + c * T[8]; d[j + k * 4 + 3] = a * T[9] + b * T[10] + c * T[11] + W[12 + k]; }
  }
  parca(ad, l, r, kem) {
    let g; while ((g = modelGeo(ad, l)) === undefined && l < 2) l++; if (!g) return; const k = ad + l; let q = this.m[k];
    if (!q) { const G = new THREE.InstancedBufferGeometry(); for (const a in g) if (a !== 'index' && a !== 'uc') G.setAttribute(a, g[a]); G.setIndex(g.index); q = this.m[k] = { G, say: 0, kap: 0 }; const o = q.o = new THREE.Mesh(G, this.mal); o.frustumCulled = false; o.castShadow = this.golge && !/^(kiris|ok|se|yazma)/.test(ad); o.receiveShadow = this.golge; o.customDepthMaterial = this.der; this.s.add(o); }
    if (q.say >= q.kap) { const y = Math.max(8, q.kap * 2), a = new Float32Array(y * 2); if (q.a) { a.set(q.a.array); } q.kap = y; q.a = new THREE.InstancedBufferAttribute(a, 2); q.a.setUsage(THREE.DynamicDrawUsage); const e = q.G; if (e.attributes.aSat) { const n = new THREE.InstancedBufferGeometry(); for (const z in e.attributes) if (z !== 'aSat') n.setAttribute(z, e.attributes[z]); n.setIndex(e.index); q.o.geometry = q.G = n; e.dispose(); } q.G.setAttribute('aSat', q.a); }
    const i = q.say++ * 2; q.a.array[i] = r; q.a.array[i + 1] = kem || 0;
  }
  koy(ad, m, c) { /* tek başına sert parça */
    if (D3.parca[ad]) { const r = this.satir(); if (r < 0) return; this.kemik(r, BSAG, m); const v = KOYR[ad]; this.tint(r, 1, c || (v && v[0])); this.tint(r, 2, v && v[1]); this.tint(r, 9, c || (v && v[2])); this.tint(r, 8, c); this.parca(ad, Math.min(1, this.lod(m[12], m[13], m[14])), r, BSAG); return; }
    let q = this.rij[ad]; if (!q) { if (!PARCA[ad]) return; const o = new THREE.InstancedMesh(PARCA[ad], this.rmal, 40); o.frustumCulled = false; o.castShadow = this.golge; o.receiveShadow = this.golge; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.s.add(o); q = this.rij[ad] = { o, say: 0 }; } if (q.say < 40) q.o.instanceMatrix.array.set(m, q.say++ * 16);
  }
  bitir() { for (const k in this.m) { const q = this.m[k]; q.o.visible = q.say > 0; q.G.instanceCount = q.say; if (q.say) q.a.needsUpdate = true; } for (const k in this.rij) { const q = this.rij[k]; q.o.count = q.say; q.o.visible = q.say > 0; if (q.say) q.o.instanceMatrix.needsUpdate = true; } this.tx.needsUpdate = true; }
  yoket(s) { for (const k in this.m) { s.remove(this.m[k].o); this.m[k].G.dispose(); } for (const k in this.rij) { s.remove(this.rij[k].o); this.rij[k].o.dispose(); } this.tx.dispose(); this.mal.dispose(); this.der.dispose(); this.rmal.dispose(); }
}
/* ---------- hareket eğrileri: 0..1 adım evresi (0 = topuk basışı). derece ---------- */
const _egri = (a, n = 64) => { const o = new Float32Array(n + 1); for (let i = 0; i <= n; i++) { const t = i / n * a.length, k = Math.floor(t), f = t - k, q = j => a[(k + j + a.length) % a.length]; o[i] = .5 * (2 * q(0) + (q(1) - q(-1)) * f + (2 * q(-1) - 5 * q(0) + 4 * q(1) - q(2)) * f * f + (3 * q(0) - q(-1) - 3 * q(1) + q(2)) * f * f * f) * Math.PI / 180; } return o; };
const YUR = { /* her 1/12 evrede: kalça bükülmesi, diz bükülmesi, ayak bileği (+ burun aşağı) */
  yk: _egri([29, 26, 20, 12, 3, -6, -10, -3, 14, 26, 32, 31]), yd: _egri([5, 14, 18, 13, 7, 6, 16, 39, 60, 54, 28, 6]), yb: _egri([0, 7, 1, -5, -9, -11, 2, 19, 9, 1, -1, -1]),
  kk: _egri([38, 32, 20, 4, -9, -13, -4, 18, 40, 54, 56, 48]), kd: _egri([20, 40, 38, 24, 18, 34, 70, 100, 108, 86, 50, 24]), kb: _egri([-4, -14, -18, -8, 12, 24, 12, 2, 0, -2, -4, -6])
};
const _ev = (e, t) => { t = (t - Math.floor(t)) * 64; const i = t | 0, f = t - i; return e[i] + (e[i + 1] - e[i]) * f; };
const _B = k => D3.bind[k], UZK = { ust: 0, on: 0, uyl: 0, bal: 0 };
{ const u = (a, b) => { const p = _B(a), q = _B(b); return Math.hypot(p[9] - q[9], p[10] - q[10], p[11] - q[11]); }; UZK.ust = u('ukL', 'okL'); UZK.on = u('okL', 'elL'); UZK.uyl = u('ubL', 'abL'); UZK.bal = u('abL', 'ayL'); UZK.ayak = _B('ayL')[10]; }
const POF = { legen: _B('legen').slice(9), gogus: _B('gogus').slice(9), bas: _B('bas').slice(9), bel: _B('bel').slice(9), pel1: _B('pel1').slice(9), pel2: _B('pel2').slice(9), uk: _B('ukL').slice(9), ub: _B('ubL').slice(9) };
const _w = Array.from({ length: 30 }, () => new Float32Array(16));
/* iki ucu bilinen kol: omuz → hedef (dünya), dirsek yönü ipucu; üst ve ön kol çerçevesi */
function ikKol(o1, o2, S, hx, hy, hz, px, py, pz, s) {
  const a = UZK.ust * s, b = UZK.on * s; let dx = hx - S[0], dy = hy - S[1], dz = hz - S[2], d = Math.hypot(dx, dy, dz) || 1e-4; dx /= d; dy /= d; dz /= d; const D = Math.min(d, (a + b) * .998), c = sinir((a * a + D * D - b * b) / (2 * a * D), -1, 1), sn = Math.sqrt(1 - c * c); let q = px * dx + py * dy + pz * dz, ex = px - dx * q, ey = py - dy * q, ez = pz - dz * q, l = Math.hypot(ex, ey, ez) || 1; ex /= l; ey /= l; ez /= l;
  const jx = S[0] + (dx * c + ex * sn) * a, jy = S[1] + (dy * c + ey * sn) * a, jz = S[2] + (dz * c + ez * sn) * a, kx = S[0] + dx * D, ky = S[1] + dy * D, kz = S[2] + dz * D;
  _cerc(o1, S[0], S[1], S[2], S[0] - jx, S[1] - jy, S[2] - jz, -ex, -ey, -ez, s); _cerc(o2, jx, jy, jz, jx - kx, jy - ky, jz - kz, -ex, -ey, -ez, s);
}
function _cerc(o, x, y, z, yx, yy, yz, zx, zy, zz, s) { let l = Math.hypot(yx, yy, yz) || 1; yx /= l; yy /= l; yz /= l; l = zx * yx + zy * yy + zz * yz; zx -= yx * l; zy -= yy * l; zz -= yz * l; l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l; o[0] = (yy * zz - yz * zy) * s; o[1] = (yz * zx - yx * zz) * s; o[2] = (yx * zy - yy * zx) * s; o[3] = 0; o[4] = yx * s; o[5] = yy * s; o[6] = yz * s; o[7] = 0; o[8] = zx * s; o[9] = zy * s; o[10] = zz * s; o[11] = 0; o[12] = x; o[13] = y; o[14] = z; o[15] = 1; }
const _y3 = [0, 0, 0], _nk = (M, x, y, z, o = _y3) => { o[0] = M[0] * x + M[4] * y + M[8] * z + M[12]; o[1] = M[1] * x + M[5] * y + M[9] * z + M[13]; o[2] = M[2] * x + M[6] * y + M[10] * z + M[14]; return o; };
/* açı dizisi: 0 gövde dönüş,1 eğim,2 yan | sağ kol 3 ry,4 rx,5 rz,6 dirsek,7 silah | sol 8..11 | 12 baş y,13 baş x | bacak L 14 kalça,15 yan,16 diz,17 bilek ; R 18..21 | 22 kalça y, 23 alçalma */
const NA = 33; /* 24,25 kalça dönüşü L/R | 26..28 leğen (y, x, z) | 29 yükselme | 30,31 leğen kayması | 32 baş yan */
/* ---------- gerçek insan hareket kayıtları (model/hareket.js) ---------- */
const HK = (() => { try { const b = atob(HAREKET_VERI), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const s = new Int16Array(u.buffer), f = new Float32Array(s.length); for (let i = 0; i < s.length; i++) f[i] = s[i] / 8000; return { v: f, d: HAREKET_DIZIN }; } catch (e) { console.warn('hareket kaydı yok, formülle devam', e); return null; } })();
const _hm = new Float32Array(NA), _hd = new Float32Array(NA);
/* kaydı t anında (kare) örnekle, M'ye w ağırlıkla ekle */
function hkKat(k, t, w, M) { const d = HK.d[k], n = d.n; if (d.d) t -= Math.floor(t / n) * n; else t = sinir(t, 0, n - 1); const i = Math.min(t | 0, n - 1), f = t - i, j = i + 1 < n ? i + 1 : d.d ? 0 : i, v = HK.v, a = (d.o + i) * NA, b = (d.o + j) * NA; for (let c = 0; c < NA; c++) M[c] += (v[a + c] + (v[b + c] - v[a + c]) * f) * w; }
function hkUygula(q, M, i0, i1, w) { for (let c = i0; c < i1; c++) if (c !== 7 && c !== 17 && c !== 21 && c !== 22 && c !== 23) q[c] += (M[c] - q[c]) * w; }
const hkAyak = (q, M, w, yur) => { for (const j of [14, 18]) { const s = M[27] + M[j] + M[j + 2]; q[j + 3] += (M[j + 3] - .55 * yur * s - q[j + 3]) * w; } };
function pozCiz(cz, p) {
  const g = p.g, b = g.boy || 1, r = cz.satir(); if (r < 0) return; const lod = cz.zorla ? cz.zorla - 1 : cz.lod(p.x, p.y + 1, p.z), dt = cz.dt; let a = p._a;
  if (!a) { a = { v: 0, yv: 0, faz: (p.faz || 0) / 6.2832, q: null, px: p.x, pz: p.z, t: Math.random() * 9, yn: 0, son: p.yon || 0, top: 0 }; if (!p.gecici) try { p._a = a; Object.defineProperty(p, '_a', { enumerable: false, value: a, writable: true }); } catch (e) { } }
  a.t += dt; const kalici = p._a && a.q; let v = p.hiz || 0, il = 1, ya = 0;
  if (kalici && dt > .001 && !p.atli && !cz.sabitHiz) { const dx = (p.x - a.px) / dt, dz = (p.z - a.pz) / dt, h = Math.hypot(dx, dz); if (h < 14) { const c = Math.cos(p.yon), s = Math.sin(p.yon), on = dx * s + dz * c, yn = dx * c - dz * s, k = 1 - Math.exp(-dt * 11); a.v += (Math.max(h, 0) - a.v) * k; a.yn += ((h > .2 ? on / h : 1) - a.yn) * k; a.yv += ((h > .2 ? yn / h : 0) - a.yv) * k; v = a.v; il = a.yn; ya = a.yv; } }
  a.px = p.x; a.pz = p.z; const hk = HK && lod < 2 && !p.atli && !cz.formul, yur = yumusak(.08, .9, v), kos = yumusak(2.4, 4.6, v); let adim = .82 + .44 * v, uz_ = 1, yk_ = 'yur'; if (hk) { yk_ = g.kadin ? 'yurK' : (a.bv = a.bv == null ? (a.t * 7 | 0) % 6 : a.bv) % 2 ? 'yurE' : 'yur'; const d = HK.d[yk_]; uz_ = sinir(Math.pow(v / (d.boy / d.sn), .5), .55, 1.25); adim = lerp(d.boy * uz_ * .95, HK.d.kos.boy * sinir(Math.pow(v / 3.1, .5), .8, 1.3) * .9, kos) * b; } /* bir tam çevrim (iki adım) boyu */
  if (p._a) a.faz += v * dt / Math.max(.9, adim) * (il < -.25 ? -1 : 1); else a.faz = (p.faz || 0) / 6.2832; if (SES.kulak && !p.atli && !p.olu && yur > .4 && p._a) { const ad = Math.floor(a.faz * 2); if (ad !== a.ad) { a.ad = ad; SES.adim(p.x, p.z, v, p.oyuncu || p.benim); } } const F = a.faz, nf = Math.sin(a.t * 1.7), nf2 = Math.sin(a.t * .63 + 1.3), olu = p.olu || 0;
  const q = a.h || (a.h = new Float32Array(NA)); q.fill(0); const ve = p.ilerle || 0, sa = p.saldiri && !olu && SALDIRI[p.yonS], cek = p.cek || 0, okta = p.silah === 'yay' && cek > 0, bl = p.blok || 0, dovus = (sa || bl || okta || p.tetik) ? 1 : 0;
  /* gövde */
  const sL = Math.sin(F * 6.2832), s2 = Math.sin(F * 12.566); q[0] = -sL * lerp(.10, .20, kos) * yur * il; q[1] = lerp(.03 + nf * .008, lerp(.055, .19, kos), yur) * (il < 0 ? .3 : 1); q[2] = Math.sin(F * 6.2832 + 1.2) * .025 * yur; q[12] = -q[0] * .9 + (p.basY || 0) + nf2 * .05 * (1 - yur) * (p.konus ? .4 : 1); q[13] = (p.basX || 0) - q[1] * .7 + nf * .012; q[22] = ya * .75 * yur * (il < -.25 ? -1 : 1);
  /* serbest kollar: karşı bacakla ters salınım */
  const sal = lerp(.30, .62, kos) * yur; q[3] = .05; q[4] = -.06 - (-sL) * -sal + 0; q[4] = sL * -sal * 1 - lerp(.02, .18, kos); q[5] = -.13 - .03 * nf; q[6] = -lerp(.22, lerp(.32, 1.45, kos), Math.max(yur, .0)) - Math.max(0, sL) * .25 * yur; q[7] = 1.15; q[8] = -.05; q[9] = sL * sal - lerp(.02, .18, kos); q[10] = .13 + .03 * nf; q[11] = -lerp(.22, lerp(.32, 1.45, kos), yur) - Math.max(0, -sL) * .25 * yur;
  /* bacaklar */
  for (const s of [0, 1]) { const e = F + (s ? .5 : 0), j = s ? 18 : 14, yk = _ev(YUR.yk, e), yd = _ev(YUR.yd, e), yb = _ev(YUR.yb, e); q[j] = -lerp(yk, _ev(YUR.kk, e), kos) * yur; q[j + 2] = lerp(.05, lerp(yd, _ev(YUR.kd, e), kos), yur); q[j + 3] = lerp(yb, _ev(YUR.kb, e), kos) * yur; q[j + 1] = (s ? -1 : 1) * lerp(.075, .02, yur); if (yur < 1) { const w = 1 - yur; q[j] += (s ? .07 : -.10) * w + nf2 * .015 * (s ? 1 : -1) * w; q[j + 2] += (s ? .05 : .09) * w; } }
  /* kayıtlı hareket: durma, yürüme, koşma, konuşma */
  let hkVur = 0; if (hk && !olu) { const M = _hm; M.fill(0); const n1 = 1 - yur;
    if (n1 > .001) { const k = p.konus ? 'kon' + (a.bv & 1) : g.yasli ? 'bekY' : g.kadin ? 'bekK' : 'bek' + (a.bv % 3 ? 1 : 0); const ys = k === 'bekY' ? .4 : 1; hkKat(k, a.t * HK.d[k].hz * (p.konus ? 1 : .85), n1 * ys, M); if (ys < 1) hkKat('bek0', a.t * 13, n1 * .6, M); }
    if (yur > .001) { if (kos < 1) { _hd.fill(0); hkKat(yk_, F * HK.d[yk_].n, 1, _hd); for (const j of [14, 18, 16, 20]) _hd[j] *= lerp(1, uz_, .85); for (let c = 0; c < NA; c++) M[c] += _hd[c] * yur * (1 - kos); } if (kos > 0) { _hd.fill(0); hkKat('kos', F * HK.d.kos.n, 1, _hd); const z = sinir(Math.pow(v / 3.1, .5), .85, 1.35); for (const j of [14, 18]) _hd[j] *= z; for (let c = 0; c < NA; c++) M[c] += _hd[c] * yur * kos; } }
    const sk = q[22], gy = p.basY || 0, gx = p.basX || 0, sg = p.silah && !p.konus ? .4 : 1, q3 = [q[3], q[4], q[5], q[6]], kl = g.kalkan && !p.kalkanKirik && !p.konus && !p.sepet, q8 = [q[8], q[9] - .06, q[10] + .05, q[11] - .5 * n1]; hkAyak(q, M, 1, yur); hkUygula(q, M, 0, NA, 1); for (let i = 0; i < 4; i++) { q[3 + i] = lerp(q3[i], q[3 + i], sg); if (kl) q[8 + i] = lerp(q[8 + i], q8[i], .55 + .3 * n1); } q[12] += gy; q[13] += gx; q[22] = sk; if (il < -.25) { q[0] *= .6; q[1] *= .4; }
    if (p.selam > 0) { p.selam -= dt; const D = _hd, z = 1.7 - p.selam; D.fill(0); hkKat('sela', z * 20, 1, D); hkUygula(q, D, 3, 7, yumusak(0, .25, z) * yumusak(0, .3, p.selam)); }
    if (dovus || p.hazir) { const w = (1 - yur * .85) * (okta ? .4 : .9), D = _hd; D.fill(0); hkKat('gard', a.t * 26, 1, D); D[12] = D[13] = 0; hkAyak(q, D, w, yur); hkUygula(q, D, 14, NA, w); hkUygula(q, D, 0, 3, w * (bl || okta ? .15 : .5)); }
    if (sa) { const D = _hd, d = HK.d[p.yonS], t = ve <= 1 ? (ve * (2 - ve)) * d.n1 : d.n1 + (ve - 1) / 1.15 * (d.n - 1 - d.n1); D.fill(0); hkKat(p.yonS, t, 1, D); const w = 1 - yur * .9; hkAyak(q, D, w, yur); hkUygula(q, D, 14, NA, w); hkUygula(q, D, 0, 3, 1); hkUygula(q, D, 3, 7, 1); if (g.kalkan && !p.kalkanKirik) { q[8] = -.25; q[9] = -.62; q[10] = .1; q[11] = -1.15; } else hkUygula(q, D, 8, 12, 1); q[12] = D[12] * .5 + gy; q[13] = D[13] * .4 + gx; hkVur = 1; } }
  if (dovus && !p.atli && !hk) { const w = 1 - yur * .8; q[14] = lerp(q[14], -.52, w * .8); q[16] = lerp(q[16], .62, w * .8); q[18] = lerp(q[18], .22, w * .8); q[20] = lerp(q[20], .42, w * .8); q[15] += .10 * w; q[19] -= .10 * w; q[1] += .06; }
  if (p.comel) { q[14] -= .9 * p.comel; q[16] += 1.5 * p.comel; q[18] -= .7 * p.comel; q[20] += 1.5 * p.comel; }
  /* silah duruşları (sağ kol) */
  const sl = p.silah; let kes = 0;
  if (hkVur) { if (ve <= 1) { const t = ve * (2 - ve); q[7] = p.yonS === 'durt' ? lerp(.35, 1.2, t) : lerp(.35, .1, t); } else { const t = yumusak(0, 1, ve - 1); q[7] = p.yonS === 'durt' ? lerp(1.2, 1.5, t) : lerp(.1, 1.3, Math.min(1, t * 1.5)); kes = 1; } }
  else if (sa) { const A = sa[0], W = sa[1]; if (ve <= 1) { const t = ve * (2 - ve); q[3] = lerp(0, A[0], t); q[4] = lerp(-.5, A[1], t); q[5] = A[2] * t - .1 * (1 - t); q[6] = lerp(-.9, A[3], t); q[0] += A[4] * t; q[7] = p.yonS === 'durt' ? lerp(.35, 0, t) : lerp(.35, .1, t); if (!p.atli) { q[14] += .12 * t; q[18] += .18 * t; } } else { const t = yumusak(0, 1, ve - 1); q[3] = lerp(A[0], W[0], t); q[4] = lerp(A[1], W[1], t); q[5] = lerp(A[2], W[2], t); q[6] = lerp(A[3], W[3], t); q[0] += lerp(A[4], W[4], t); q[7] = p.yonS === 'durt' ? lerp(0, 1.45, t) : lerp(.1, 1.25, Math.min(1, t * 1.6)); q[1] += .20 * Math.sin(t * 3.14); if (!p.atli) { q[14] -= .22 * t; q[16] += .12 * t; } kes = 1; } q[12] = -q[0] * .8 + (p.basY || 0); }
  else if (!olu && sl && sl !== 'yay') { const by = dovus || p.hazir ? 1 : 0; if (sl === 'mizrak') { q[3] = .02; q[4] = -.38 + q[4] * .22; q[6] = -.95; q[7] = p.atli ? -1.05 : -.35; q[21 + 0] = q[21]; if (p.kavra) { q[4] = -.55; q[6] = -1.15; q[7] = 1.72; } } else { q[4] = lerp(q[4] * .55 - .14, -.62, by); q[6] = lerp(Math.min(q[6], -.35), -1.0, by); q[7] = lerp(.95, .25, by); q[5] -= .05; } }
  if (p.atli && !olu) { if (!sa && sl !== 'mizrak') { q[3] = .1; q[4] = -.42; q[6] = -1.05; q[5] = -.08; } if (!bl && !(sl === 'yay')) { q[8] = -.32; q[9] = -.58; q[10] = .02; q[11] = -.98; } }
  if (sl === 'yay' && !okta && !olu) { q[9] = q[9] * .4 - .25; q[11] = -.7; }
  if (bl && !olu && !okta) { q[8] = lerp(q[8], -.62, bl); q[9] = lerp(q[9], g.kalkan ? -1.02 : -1.4, bl); q[10] = lerp(q[10], .06, bl); q[11] = lerp(q[11], -1.25, bl); if (!g.kalkan) { q[3] = lerp(q[3], .45, bl); q[4] = lerp(q[4], -1.35, bl); q[6] = lerp(q[6], -1.0, bl); q[7] = lerp(q[7], -.65, bl); } }
  if (okta && !(hk && !p.atli)) q[0] = .95 * Math.min(1, cek * 3);
  /* okçu: gerideki sadaktan ok alma, germe ve bırakma gerçek kayıttan; kolların son yeri nişana göre çözülür */
  if (sl === 'yay' && hk && !olu && !bl) { const D = _hd, d = HK.d.okcu, w = 1 - yur * .9; if (okta) { a.okC = cek; a.okB = 0; const c = Math.min(1, cek * 3); D.fill(0); hkKat('okcu', d.n1 + Math.min(1, cek) * (d.n2 - d.n1), 1, D); hkAyak(q, D, w * c, yur); hkUygula(q, D, 14, NA, w * c); hkUygula(q, D, 0, 3, c); q[12] = lerp(q[12], D[12] + (p.basY || 0) * .5, c); q[13] = lerp(q[13], D[13] + (p.basX || 0) * .5, c); } else if (a.okC > .5) { a.okB += dt; const u = a.okB; if (u > 1.25) a.okC = 0; D.fill(0); hkKat('okcu', u < .22 ? d.n2 + u / .22 * (d.n - 1 - d.n2) : (u - .22) / 1.03 * d.n1, 1, D); const z = yumusak(1.25, 1.05, u); hkAyak(q, D, w * z, yur); hkUygula(q, D, 14, NA, w * z); hkUygula(q, D, 0, 7, z); hkUygula(q, D, 8, 12, z); } }
  if (p.konus && !olu && !hk) { const t = a.t; q[4] = -.62 + Math.sin(t * 2.7) * .16 + Math.sin(t * 1.1) * .14; q[6] = -1.25 + Math.cos(t * 2.1) * .24; q[3] = .22 + Math.sin(t * 1.6) * .16; q[9] = -.25 + Math.max(0, Math.sin(t * .8)) * -.42; q[11] = -.6 - Math.max(0, Math.sin(t * .8)) * .55; q[12] += Math.sin(t * 1.9) * .06; q[13] += Math.sin(t * 3.1) * .035; }
  if (p.sepet && !olu) { q[4] = q[9] = -.62; q[6] = q[11] = -1.02; q[3] = .25; q[8] = -.25; }
  if (p.otur) { q[14] = q[18] = -1.5; q[16] = q[20] = 1.48; q[15] = .16; q[19] = -.16; q[17] = q[21] = 0; if (!p.konus) { q[4] = q[9] = -.62; q[6] = q[11] = -.98; q[3] = .15; q[8] = -.15; } q[1] = .05 + nf * .008; for (let i = 24; i < 32; i++) q[i] = 0; }
  if (p.sarsinti > 0 && !olu) { /* darbe geldiği yönden iter */ const k = Math.min(1, p.sarsinti * 3.2), y = p.sYon || 0; q[1] -= Math.cos(y) * .34 * k; q[2] += Math.sin(y) * .30 * k; q[0] += Math.sin(y) * .38 * k; q[13] -= Math.cos(y) * .22 * k; q[9] -= .35 * k; q[16] += .25 * k; q[20] += .25 * k; }
  if (p.tepme > 0 && !olu) { q[1] -= .13 * p.tepme; q[9] += .28 * p.tepme; q[11] -= .2 * p.tepme; }
  if (p.mesale && !olu) { q[3] = .15; q[4] = -.72; q[6] = -1.12; }
  const dort = p.atli ? yumusak(5, 8.5, p.hiz) : 0; if (p.atli && !olu) { const sk = Math.sin(((a.at && a.at.f) || 0) * 6.2832 + 2.4); q[14] = q[18] = -1.0 + .10 * dort; q[15] = .56; q[19] = -.56; q[16] = q[20] = 1.12 + .10 * dort; q[17] = q[21] = -.18; q[1] = .04 + dort * (.20 + .05 * sk); q[13] -= dort * .10; q[2] = 0; }
  const sirt = olu && HK && !p.atli && lod < 2; if (sirt) { const M = _hm, dk = p.geri ? 'dus' : 'dusO'; M.fill(0); hkKat(dk, olu * (HK.d[dk].n - 1), 1, M); for (let i = 0; i < NA; i++) if (i !== 7) q[i] = M[i]; q[7] = 1.1; }
  else if (olu) { const t = olu; q[1] = lerp(q[1], p.geri ? -.25 : .15, t); q[4] = lerp(q[4], -1.7, t); q[5] = lerp(q[5], -.75, t); q[6] = lerp(q[6], -.35, t); q[9] = lerp(q[9], -1.1, t); q[10] = lerp(q[10], .95, t); q[11] = lerp(q[11], -.5, t); q[14] = lerp(q[14], -.25 - .5 * Math.sin(t * 3.1), t); q[16] = lerp(q[16], .35 + 1.2 * Math.sin(t * 3.1), t); q[18] = lerp(q[18], .12, t); q[20] = lerp(q[20], .25 + .9 * Math.sin(t * 3.1), t); q[15] = .16; q[19] = -.22; q[13] = .25 * t; q[12] = .5 * t; }
  /* yumuşak geçiş */
  if (!a.q || !p._a) { a.q = Float32Array.from(q); } else { const k1 = 1 - Math.exp(-dt * (kes ? 40 : sa || bl ? 24 : 13)), k2 = 1 - Math.exp(-dt * (dovus || p.otur ? 14 : hk ? 40 : 22)), Q = a.q; if (sirt) { const k = Math.min(1, olu * 5), kk = lerp(1 - Math.exp(-dt * 18), 1, k); for (let i = 0; i < NA; i++) Q[i] += (q[i] - Q[i]) * kk; } else for (let i = 0; i < NA; i++) Q[i] += (q[i] - Q[i]) * (i >= 14 ? k2 : k1); }
  const Q = a.q, R = _w[0], T = _w[1];
  /* at */
  if (p.atli) { const H = _w[20]; atCiz(cz, p, a, H, dort); if (p.bosAt) return; if (olu) mz(R, BIRIM, p.x, p.y + .95 - .8 * olu, p.z, p.yon, -olu * 1.5, 0, b); else mz(R, H, 0, .355, -.06, 0, -(p.egim || 0) * .5 + dort * .06, 0, b); }
  else { /* basan ayağa göre kalça yüksekliği */
    let en = 0; for (const j of [14, 18]) { const o = Q[27] + Q[j], s = j === 14 ? 1 : -1, top = o + Q[j + 2], ab = hk ? .55 * yur * top + Q[j + 3] : top + Q[j + 3], h = Math.cos(o) * UZK.uyl * Math.cos(Q[j + 1] + Q[28]) + Math.cos(top) * UZK.bal * Math.cos(Q[j + 1] + Q[28]) - POF.ub[0] * s * Math.sin(Q[28]), ay = UZK.ayak * .55 + .12 * Math.max(0, Math.sin(ab)) + UZK.ayak * .45; if (h + ay > en) en = h + ay; }
    let ky = en + (POF.legen[1] - POF.ub[1]) + (hk ? Q[29] * yur : kos * yur * Math.max(0, Math.sin(F * 12.566 - .9)) * .055); if (p.otur) ky = .56; if (olu) ky = lerp(ky, .13, olu * olu); if (sirt) ky = Math.max(.1, Math.min(en + (POF.legen[1] - POF.ub[1]), Q[29])); const kx = Q[30] * b, kz = Q[31] * b, cY = Math.cos(p.yon), sY = Math.sin(p.yon);
    if (sirt) mz(R, BIRIM, p.x + kx * cY + kz * sY, p.y + ky * b, p.z - kx * sY + kz * cY, p.yon + Q[26], Q[27], Q[28], b); else mz(R, BIRIM, p.x + kx * cY + kz * sY, p.y + ky * b, p.z - kx * sY + kz * cY, p.yon + Q[26], -olu * 1.5 * (p.geri ? 1 : -1) + Q[27], olu * .25 + Q[28], b); }
  if (p.yat) mz(R, R.slice(), 0, 0, 0, 0, 0, p.yat, 1);
  /* gövde kemikleri */
  const P = POF, Bn = _w[2], yaw = Q[0] + (p.don || 0), eg = Q[1]; mz(Bn, R, 0, P.bel[1] - P.legen[1], P.bel[2] - P.legen[2], yaw * .4, eg * .45, Q[2] * .5, 1); mz(T, Bn, 0, P.gogus[1] - P.bel[1], P.gogus[2] - P.bel[2], yaw * .6, eg * .55, Q[2] * .5, 1 + nf * .004);
  const K = _w[3]; mz(K, T, 0, P.bas[1] - P.gogus[1], P.bas[2] - P.gogus[2], Q[12], Q[13], Q[32], 1); const kb = (ad, M) => cz.kemik(r, KIX[ad], M, D3.ters[ad]); kb('legen', R); kb('bel', Bn); kb('gogus', T); kb('bas', K);
  /* bacak */
  for (const s of [1, -1]) { const h = s > 0 ? 'L' : 'R', j = s > 0 ? 14 : 18, U = _w[4], A = _w[5], Y = _w[6]; mz(U, R, P.ub[0] * s, P.ub[1] - P.legen[1], P.ub[2] - P.legen[2], Q[22] + Q[s > 0 ? 24 : 25], Q[j], Q[j + 1], 1); kb('ub' + h, U); mz(A, U, 0, -UZK.uyl, 0, 0, Q[j + 2], 0, 1); kb('ab' + h, A); mz(Y, A, 0, -UZK.bal, 0, 0, p.otur || p.atli || olu ? Q[j + 3] * 1 + (p.otur ? 0 : 0) : Q[j + 3] - 0, 0, 1); if (!p.atli && !olu) { /* ayak yere paralel başlar, eğri kadar döner */ const w = -(Q[27] + Q[j] + Q[j + 2]); mz(Y, A, 0, -UZK.bal, 0, 0, w * (1 - .55 * yur) + Q[j + 3], 0, 1); } kb('ay' + h, Y); }
  /* sağ kol */
  const U = _w[7], O = _w[8], E = _w[9], S = _w[10], ox = P.uk[0], oy = P.uk[1] - P.gogus[1], oz = P.uk[2] - P.gogus[2]; let sagS = 1;
  if (p.silah === 'yay' && !olu) { /* yay: sol el ileri, sağ el kirişte; ikisi de hedefe göre */
    const tut = !okta && hk && a.okC > .5 && a.okB < .3 && !bl, ho = okta || tut, c = okta ? Math.min(1, cek * 3) : tut ? 1 - yumusak(.12, .3, a.okB) : 0, ck = okta ? Math.min(1, cek) : 0, G = _w[11]; mz(G, R, 0, oy + P.gogus[1] - P.legen[1] + eg * -.02, .02, (p.don || 0) - Q[26], (p.nisanY || 0) - Q[27] * Math.cos(Q[26]), 0, 1);
    if (ho) { const h = _nk(G, .02, .06, .60).slice(), om = _nk(T, ox, oy, oz).slice(); ikKol(U, O, om, lerp(_nk(T, ox + .02, oy - .45, .1)[0], h[0], c), lerp(_y3[1], h[1], c), lerp(_y3[2], h[2], c), G[0] * .5 - G[4] * .8, G[1] * .5 - G[5] * .8, G[2] * .5 - G[6] * .8, b); }
    else { mz(U, T, ox, oy, oz, Q[8], Q[9], Q[10], 1); mz(O, U, 0, -UZK.ust, 0, 0, Q[11], 0, 1); }
    kb('ukL', U); kb('okL', O); mz(E, O, 0, -UZK.on, 0, 0, 0, 0, 1); kb('elL', E); const yy = _w[12], el = _nk(E, ...D3.kav.L).slice();
    if (ho) { yy.set(G); yy[12] = el[0]; yy[13] = el[1]; yy[14] = el[2]; const q2 = _w[13]; mz(q2, yy, 0, 0, -.17, 0, 0, .12, 1); yy.set(q2); } else { mz(yy, E, D3.kav.L[0], D3.kav.L[1], 0, 0, .25, 0, 1); const q2 = _w[13]; mz(q2, yy, 0, 0, -.17, 0, 0, 0, 1); yy.set(q2); }
    cz.kemik(r, BSOL, yy); cz.parca('yay', Math.min(lod, 1), r, BSOL); const kz = okta && cek > .15 ? -(.06 + .40 * ck) : -.02;
    if (lod < 2) for (const s of [1, -1]) { const dy = .5, dz = kz + .02, L = Math.hypot(dy, dz), k1 = _w[14]; mz(k1, yy, 0, s * dy / 2, dz / 2 - .0, 0, s * Math.atan2(-dz, dy), 0, 1); for (let i = 4; i < 7; i++) k1[i] *= L; cz.kemik(r, s > 0 ? BK1 : BK2, k1); cz.parca('kiris', lod, r, s > 0 ? BK1 : BK2); }
    const om = _nk(T, -ox, oy, oz).slice(); if (okta) { const h = _nk(yy, -.01, 0, kz - .02).slice(); ikKol(U, O, om, h[0], h[1], h[2], -G[0] * .9 + G[4] * .15, -G[1] * .9 + G[5] * .15, -G[2] * .9 + G[6] * .15, b); if (cek > .15) { const k1 = _w[14]; mz(k1, yy, 0, 0, kz + .36, 0, 0, 0, 1); cz.kemik(r, BEK, k1); cz.parca('ok', Math.min(lod, 1), r, BEK); } } else { mz(U, T, -ox, oy, oz, Q[3], Q[4], Q[5], 1); mz(O, U, 0, -UZK.ust, 0, 0, Q[6], 0, 1); }
    kb('ukR', U); kb('okR', O); mz(E, O, 0, -UZK.on, 0, 0, 0, 0, 1); kb('elR', E);
  } else {
    mz(U, T, -ox, oy, oz, Q[3], Q[4], Q[5], 1); kb('ukR', U); mz(O, U, 0, -UZK.ust, 0, 0, Q[6], 0, 1); kb('okR', O); mz(E, O, 0, -UZK.on, 0, 0, 0, 0, 1); kb('elR', E);
    if (sl && !olu && !p.konus) { let aci = Q[7]; mz(S, E, D3.kav.R[0], D3.kav.R[1], D3.kav.R[2], 0, aci, 0, 1); if (sl === 'mizrak' && !sa && !p.atli && !p.kavra) { /* mızrak dik taşınır */ const e = _nk(E, ...D3.kav.R); _cerc(S, e[0], e[1], e[2], -Math.sin(p.yon) , .10, -Math.cos(p.yon), Math.sin(p.yon) * .10, 1, Math.cos(p.yon) * .10, b); } cz.kemik(r, BSAG, S); if (p.oyuncu) p._silM = (p._silM || new Float32Array(16)), p._silM.set(S); cz.parca(sl, lod, r, BSAG); }
    mz(U, T, ox, oy, oz, Q[8], Q[9], Q[10], 1); kb('ukL', U); mz(O, U, 0, -UZK.ust, 0, 0, Q[11], 0, 1); kb('okL', O); mz(E, O, 0, -UZK.on, 0, 0, 0, 0, 1); kb('elL', E);
    if (g.kalkan && !p.kalkanKirik && !p.konus && !p.sepet) { if (bl > .3) { const e = _nk(E, 0, -.06, 0).slice(); mz(S, T, .1, .1, .4, .05, 0, 0, 1); S[12] = e[0] + T[8] * .07; S[13] = e[1] + T[9] * .07; S[14] = e[2] + T[10] * .07; } else mz(S, O, .062, -UZK.on * .62, .0, Math.PI / 2, 0, 0, 1); cz.kemik(r, BSOL, S); cz.parca(g.kalkan, lod, r, BSOL); }
  }
  /* pelerin */
  const ks = kos * yur, hv = p.atli ? Math.min(1, p.hiz / 9) : lerp(.10 * yur, .62, ks); if (g.pelerin) { const M = _w[15], N = _w[16], sv = Math.sin(a.t * 5.2) * .06 * (hv + .15), oo = p.atli ? .25 : 0; mz(M, T, 0, P.pel1[1] - P.gogus[1], P.pel1[2] - P.gogus[2], 0, hv * .50 + sv - eg * .7 + oo, 0, 1); kb('pel1', M); mz(N, M, 0, P.pel2[1] - P.pel1[1], P.pel2[2] - P.pel1[2], sv * .7, hv * .25 + sv * 1.5 + oo * .4, sv * .4, 1); kb('pel2', N); }
  /* renkler ve parçalar */
  const kd = g.kadin || g.uzun, yz = kd ? (g.yuz | 0) % 4 : (g.yuz | 0) % 8; cz.tint(r, 1, g.bez); cz.tint(r, 2, g.pant); cz.tint(r, 3, g.kusak || rk(0xb08a3c)); cz.tint(r, 4, g.ten); cz.tint(r, 5, g.sac); cz.tint(r, 6, g.pelerin || g.etek || rk(0x35506a)); cz.tint(r, 8, g.kaskRenk); cz.tint(r, 9, g.eyer || g.bez);
  if (!cz.sabitHiz && lod === 0) { const gy = gozY((kd ? 'b_k' : 'b_e') + yz); a.kp = (a.kp == null ? Math.random() * 4 : a.kp) - dt; if (a.kp < -.17) a.kp = Math.random() < .16 ? .12 : 1.6 + Math.random() * 4; let kp = a.kp < 0 ? Math.sin(-a.kp / .17 * Math.PI) : 0, ag = 0, ks = 0; if (p.agizT > 0) p.agizT -= dt; if (olu) { kp = Math.min(1, olu * 1.4); ag = .55 * olu; } else if (p.konus || p.agizT > 0) { const t = a.t * (p.konus ? 1 : 1.08); ag = Math.max(0, Math.sin(t * 13.1) * .5 + Math.sin(t * 7.3 + 1) * .5) * (Math.sin(t * 1.7) > -.55 ? 1 : .05) * .85; ks = Math.max(0, Math.sin(t * 2.3)) * .9; } else if (sa) { ag = ve > .4 && ve < 1.9 ? .8 : .15; ks = -.9; } else if (p.sarsinti > 0) { ag = .7; kp = Math.max(kp, .7); ks = -.6; } a.ag = lerp(a.ag || 0, ag, 1 - Math.exp(-dt * 26)); a.ks = lerp(a.ks || 0, ks, 1 - Math.exp(-dt * 6)); cz.yuz(r, kp, a.ag, a.ks, gy, kd ? .0668 : .0726); }
  cz.parca(g.takim || 'g_entari', lod, r); cz.parca((kd ? 'b_k' : 'b_e') + yz, lod, r); const kp = g.kask;
  if (kd) { if (kp === 'yazma') cz.parca('yazma', lod, r); else { if (!kp || kp === 'kask0') cz.parca('sk' + yz, lod, r); if (kp) cz.parca(kp, lod, r); } } else { if (kp) cz.parca(kp, lod, r); if (!kp || kp === 'kask0' || kp === 'sarik' || kp === 'kask1' || kp === 'kask3') cz.parca('se' + yz, lod, r); if (g.sakal && lod < 2) cz.parca('ka' + yz, lod, r); }
  if (g.pelerin) cz.parca('pelerin', lod, r); if (p.silah === 'yay' || p.sadak) { cz.kemik(r, 23, T); cz.parca('sadak', lod, r, 23); }
  if (p.sepet) { const M = _w[17]; mz(M, T, 0, -.13, .34, 0, 0, 0, 1); cz.kemik(r, BEK, M); cz.parca('sepet', Math.min(lod, 1), r, BEK); }
  if (p.sancak && !(OYUN.savas && cz.kam && Math.hypot(cz.kam.position.x / cz.olc - p.x, cz.kam.position.y / cz.olc - p.y - 2, cz.kam.position.z / cz.olc - p.z) < 7)) { /* kameranın dibindeki sancak görüşü kapatmasın */ const M = _w[17]; mz(M, T, -.32, p.atli ? -.55 : -.95, -.02, Math.PI * .5, 0, .05, 1); cz.kemik(r, BEK, M); cz.parca('sancak', lod, r, BEK); }
}
/* ---------- at ---------- */
const _atO = k => D3.at[k], _tb = k => { const o = _atO(k); return [1, 0, 0, 0, 1, 0, 0, 0, 1, -o[0], -o[1], -o[2]]; }, ATT = {}; for (const k of D3.atK) ATT[k] = _tb(k);
/* Atın yürüyüşü ölçülmüş gerçek at değerlerinden kurulur: ayak basma sırası, ayağın yerde kalma payı, sırt ve sağrının
   inip kalkması (Warmblood ölçümleri, PMC9657284). Toynak yere bastığında yere göre hiç kaymaz; bacak eklemleri toynağın
   yerine göre çözülür. */
const ATL = (() => { const o = {}; for (const on of [1, 0]) { const a = D3.at[on ? 'foL' : 'hoL'], b = D3.at[on ? 'faL' : 'haL'], c = D3.at[on ? 'fhL' : 'hhL'], u = (p, q) => Math.hypot(p[1] - q[1], p[2] - q[2]), y = (p, q) => Math.atan2(-(q[2] - p[2]), -(q[1] - p[1])); o[on] = { a, b, c, l1: u(a, b), l2: u(b, c), r1: y(a, b), r2: y(b, c), zc: c[2] }; } return o; })();
function atCiz(cz, p, a, H, dort) {
  const r = cz.satir(); if (r < 0) return; a.atSat = r; const g = p.g, h = p.hiz || 0, ol = p.atOlu || 0, yur = yumusak(.08, .7, h), lod = cz.zorla ? cz.zorla - 1 : cz.lod(p.x, p.y + 1, p.z), dt = cz.dt, A = a.at = a.at || { f: Math.random(), w: dort, r: 0, e: [0, 0, 0, 0] };
  const gec_ = 1 - Math.exp(-dt * 5); A.w += (dort - A.w) * gec_; A.r += (yumusak(2.6, 3.8, h) - A.r) * gec_; const d = A.w, tr = A.r * (1 - d), yr = 1 - tr - d;
  /* bir tam adımın boyu: yürüyüş 1.3 sn, tırıs 0.78 sn civarı sürer */ const boy = sinir(1.95 * Math.sqrt(h / 1.55), 1.1, 2.4) * yr + sinir(.78 * h, 2.1, 4.2) * tr + (3.1 + h * .23) * d; A.f += h * dt / boy; const F = A.f, t = a.t, bek = 1 - yur, D2 = 6.28319, D4 = 12.56637, s1 = Math.sin(F * D2);
  /* sırt (ön) ve sağrı (arka) yüksekliği */ const on_ = .0165 * Math.cos(D4 * (F - .66)) * yr + (-.046 * Math.cos(D4 * (F - .745)) - .045) * tr, ar_ = .039 * Math.cos(D4 * (F - .327)) * yr + (-.0445 * Math.cos(D4 * (F - .195)) - .045) * tr;
  const zip = ((on_ + ar_) / 2 - .03 * yr + (.065 * Math.cos(D2 * (F - .88)) - .075) * d) * yur, yal = ((ar_ - on_) / .96 + .075 * Math.sin(D2 * (F - .30)) * d) * yur, yan = Math.sin(F * D2 + .4) * .022 * yr * yur;
  mz(H, BIRIM, p.x, p.y + 1.22 * (1 - ol * .70) + zip, p.z, p.yon, (p.egim || 0) + yal, ol * 1.45 + (p.yat || 0) + yan, 1); const kb = (ad, M) => cz.kemik(r, ATIX[ad], M, ATT[ad]), O = _atO, M = _w[21], N = _w[22], L = _w[23]; kb('govde', H);
  /* boyun: yürürken her adımda başını sallar, dururken ara sıra otlar */ const otla = p.bosAt && !p.atOlu ? yumusak(.2, .7, Math.sin(t * .21 + (p.x * 7 % 6))) : 0, by = lerp(Math.sin(t * .8) * .03, Math.sin(F * D4 + .8) * (.058 * yr + .026 * tr), yur) - yal * .7 + Math.sin(F * D2 + 2.2) * .10 * d + d * .24 + tr * .03 + otla * 1.25 - .02;
  mz(M, H, 0, O('boyun')[1] - 1.22, O('boyun')[2], Math.sin(t * .37) * .07 * bek, by, 0, 1); kb('boyun', M); mz(N, M, 0, O('bas')[1] - O('boyun')[1], O('bas')[2] - O('boyun')[2], Math.sin(t * .53) * .05 * bek, -by * .55 + Math.sin(t * 1.3) * .02 - d * .22, 0, 1); kb('bas', N);
  const sv = Math.sin(t * 2.1 + p.x) * (.05 + .12 * bek), kk = d * .75 + yur * .12; mz(M, H, 0, O('kuy1')[1] - 1.22, O('kuy1')[2], sv, kk, sv * .4, 1); kb('kuy1', M); mz(N, M, 0, O('kuy2')[1] - O('kuy1')[1], O('kuy2')[2] - O('kuy1')[2], sv * 1.3, kk * .35 + Math.sin(F * 6.2832) * .15 * d, sv * .5, 1); kb('kuy2', N);
  const cy = Math.cos(yal), sy = Math.sin(yal); let bas_ = 0;
  for (const s of [1, -1]) for (const on of [1, 0]) {
    const y = s > 0 ? 'L' : 'R', k1 = on ? 'fo' + y : 'ho' + y, k2 = on ? 'fa' + y : 'ha' + y, k3 = on ? 'fh' + y : 'hh' + y, B = ATL[on], ii = (s > 0 ? 0 : 1) + (on ? 2 : 0);
    /* toynağın basma anı: yürüyüşte sol arka, sol ön, sağ arka, sağ ön; tırısta çapraz çiftler; dörtnalda ardı ardına dört vuruş */
    const ba = (on ? (s > 0 ? .25 : .75) : s > 0 ? 0 : .5) * yr + (on ? (s > 0 ? .5 : 1) : s > 0 ? 0 : .5) * tr + (on ? (s > 0 ? .33 : .50) : s > 0 ? 0 : .13) * d, pay = Math.min((on ? .65 : .57) * yr + (on ? .49 : .39) * tr + (on ? .26 : .27) * d, (1.06 + .22 * d) / boy);
    let e = F - ba; e -= Math.floor(e); if (e < A.e[ii] - .5 && h > .6 && !ol) bas_ = 1; A.e[ii] = e;
    const T = pay * boy, kay = (on ? .02 : .06) * yur; let z, yk, ps; /* z: toynak öne arkaya, yk: yerden yükseklik, ps: bukağılığın açısı */
    if (e < pay) { const q = e / pay; z = T * (.5 - q); yk = 0; ps = q < .3 ? -.24 * (1 - q / .3) : q > .72 ? .62 * yumusak(.72, 1, q) : 0; }
    else { const q = (e - pay) / (1 - pay), c = q - Math.sin(q * D2) / D2 * .75; z = T * (c - .5) + Math.sin(q * 3.1416) * .05; const n = Math.sin(3.1416 * Math.pow(q, .82)); yk = n * ((on ? .13 : .10) * yr + (on ? .20 : .15) * tr + (on ? .42 : .30) * d); ps = q < .3 ? lerp(.62, 1.25 + .3 * d, yumusak(0, .3, q)) : lerp(1.25 + .3 * d, -.24, yumusak(.3, .95, q)); }
    z = B.zc + (z + kay * -1) * yur; yk *= yur; ps *= yur; if (!on && bek > .8 && s > 0) { const w = yumusak(.3, .6, Math.sin(t * .13 + p.z)) * bek; yk += .015 * w; z += .07 * w; ps += .55 * w; }
    /* bukağılık ekleminin yeri, gövdenin eğimine göre */ let cY = yk + .2 * Math.cos(ps) + .2 * (1 - Math.cos(ps)) * .15, cZ = z + .2 * Math.sin(ps); const wy = cY - 1.22 - zip, by_ = wy * cy + cZ * sy, bz_ = -wy * sy + cZ * cy;
    /* kürek ve kalça kasları bacağın kökünü biraz öne arkaya taşır */ const kz = sinir((bz_ - B.zc) * (on ? .40 : .32), -.20, .20), ay = B.a[1] - 1.22 - Math.abs(kz) * .12, az = B.a[2] + kz; const dy = by_ - ay, dz = bz_ - az, Lm = (B.l1 + B.l2) * .9985, Ds = sinir(Math.hypot(dy, dz), .22, Lm), a0 = Math.atan2(-dz, -dy), ks = Math.acos(sinir((B.l1 * B.l1 + Ds * Ds - B.l2 * B.l2) / (2 * B.l1 * Ds), -1, 1)), a1 = on ? a0 - ks : a0 + ks, ex = ay - B.l1 * Math.cos(a1), ez = az - B.l1 * Math.sin(a1), a2 = Math.atan2(-(bz_ - ez), -(by_ - ex));
    let q1 = a1 - B.r1, q2 = a2 - B.r2 - q1, q3 = ps - yal - (a2 - B.r2); if (ol) { q1 = lerp(q1, on ? -.6 : -.4, ol); q2 = lerp(q2, on ? 1.1 : .68, ol); q3 = lerp(q3, on ? .8 : .22, ol); }
    if (A.O) A.O[ii] = [cZ - .2 * Math.sin(ps), cY - .2 * Math.cos(ps), Math.hypot(dy, dz) - Ds, e < pay ? 1 : 0];
    mz(M, H, O(k1)[0], ay, az, 0, q1, -s * ol * .3 - yan, 1); kb(k1, M); mz(N, M, O(k2)[0] - O(k1)[0], O(k2)[1] - O(k1)[1], O(k2)[2] - O(k1)[2], 0, q2, 0, 1); kb(k2, N); mz(L, N, O(k3)[0] - O(k2)[0], O(k3)[1] - O(k2)[1], O(k3)[2] - O(k2)[2], 0, q3, 0, 1); kb(k3, L);
  }
  if (bas_ && SES.kulak) SES.adim(p.x, p.z, h * .6, p.oyuncu, 1);
  const c = g.at; cz.tint(r, 4, c); a.yel = a.yel || rk(0).clone().copy(c).multiplyScalar(.22); cz.tint(r, 5, c.r > .45 ? c : a.yel); cz.tint(r, 9, g.eyer); cz.parca('atgovde', lod, r); cz.parca('atyele', lod, r); cz.parca('atkuyruk', lod, r); if (g.atzirh) cz.parca('atzirh', lod, r); if (!p.bosAt || g.eyer) cz.parca('eyer', lod, r);
}
