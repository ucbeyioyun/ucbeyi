/* Uçbeyi · görsel altyapı: doku dizileri, fiziksel malzemeler, kalite seviyeleri */
'use strict';
const KALITE = {
  dusuk: { doku: 256, nrm: 0, golge: 0, golgeB: 24, lod: .6, msaa: 0, son: 0, ot: .3, agac: .6, dpr: 1.5, isik: 0, ao: 0, bloom: 0, huzme: 0, birim: 24, ortam: 1 },
  orta: { doku: 512, nrm: 1, golge: 1536, golgeB: 24, lod: 1.15, msaa: 4, son: 1, ot: .7, agac: .85, dpr: 2, isik: 2, ao: 0, bloom: 1, huzme: 0, birim: 34, ortam: 1, golgeAra: 1 },
  yuksek: { doku: 512, nrm: 1, golge: 2048, golgeB: 27, lod: 1.8, msaa: 4, son: 1, ot: 1.15, agac: 1.05, dpr: 2.5, isik: 4, ao: 1, bloom: 1, huzme: 1, birim: 46 },
  ultra: { doku: 512, nrm: 1, golge: 4096, golgeB: 34, lod: 3, msaa: 4, son: 1, ot: 2.1, agac: 1.5, dpr: 3, isik: 6, ao: 2, bloom: 1, huzme: 1, birim: 60 }
};
let KN = 'orta'; const KQ = () => KALITE[KN];
function dokuAyikla() { const b = String(KQ().doku); for (const k in DOKU.h) if (!k.endsWith(b)) { DOKU.h[k].dispose(); delete DOKU.h[k]; } }
/* döşenebilir gürültü: dört kanalda 4, 8, 16 ve 32 göz. Her piksele hesap yerine tek doku okuması */
function gurDoku() { const n = 256, d = new Uint8Array(n * n * 4); [4, 8, 16, 32].forEach((g, c) => { const h = (x, y) => karma((x + g) % g, (y + g) % g, 211 + c); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i / n * g, v = j / n * g, a = u | 0, b = v | 0, f = u - a, k = v - b, fx = f * f * (3 - 2 * f), fy = k * k * (3 - 2 * k), p = h(a, b), q = h(a + 1, b), r = h(a, b + 1), s = h(a + 1, b + 1); d[(j * n + i) * 4 + c] = ((p + (q - p) * fx) * (1 - fy) + (r + (s - r) * fx) * fy) * 255; } }); const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }
let _gur = null; const ORTAK = { uGr: { get value() { return _gur || (_gur = gurDoku()); } }, uIslak: { value: 0 }, uKarO: { value: 0 }, uSaat: { value: 0 }, uRuzgar: { value: 1 } };
/* ---------- doku dizileri ---------- */
const DOKU = { b: 0, h: {}, y: 0, top: 0, hata: new Set() };
/* resmi yükler: iki kez dener; piksellere izin çıkmazsa betik yedeğine geçer. Düşük kalite küçük dokuyu indirir */
function resimAl(ad, tamam, olmadi) { if (window.UCBEYI_GOMULU) { const g = new Image(); g.onload = () => tamam(g); g.onerror = () => olmadi(ad); g.src = window.UDOKU[ad]; return; } const kk = KQ().doku <= 256 && ad !== 'yaprak' && !resimAl.buyuk ? '_k' : ''; let n = 0; const site = window.UCBEYI_KOK != null, yedek = () => { if (site) return olmadi(ad); VARLIK.betik(ad).then(() => { const i = new Image(); i.onload = () => tamam(i); i.onerror = () => olmadi(ad); i.src = window.UDOKU[ad]; window.UDOKU[ad] = null; }, () => olmadi(ad)); }, dene = () => { const im = new Image(); im.onload = () => { ACILIS.son = performance.now(); try { const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 4, 4, 0, 0, 1, 1); x.getImageData(0, 0, 1, 1); } catch (e) { return yedek(); } tamam(im); }; im.onerror = () => ++n < 3 ? setTimeout(dene, 700 * n) : yedek(); im.src = VARLIK.url(ad + kk + '.webp'); }; dene(); }
function dokuDizi(ad, n, renk) {
  const b = KQ().doku, k = ad + b; if (DOKU.h[k]) return DOKU.h[k];
  const d = new Uint8Array(b * b * n * 4); for (let i = 0; i < d.length; i += 4) { const q = ad.endsWith('_b'); d[i] = d[i + 1] = 128; d[i + 2] = q ? 215 : 128; d[i + 3] = 255; }
  const t = new THREE.DataArrayTexture(d, b, b, n); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = KN === 'dusuk' ? 1 : KN === 'orta' ? 4 : 8; if (renk) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; DOKU.h[k] = t; DOKU.top++;
  resimAl(ad, async im => {
    const c = document.createElement('canvas'); c.width = c.height = b; const x = c.getContext('2d', { willReadFrequently: true }), s = im.width;
    for (let i = 0; i < n; i++) { x.setTransform(1, 0, 0, -1, 0, b); x.drawImage(im, 0, i * s, s, s, 0, 0, b, b); d.set(x.getImageData(0, 0, b, b).data, i * b * b * 4); if (i % 4 === 3) await new Promise(r => setTimeout(r, 0)); }
    t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; t.needsUpdate = true; DOKU.y++; }, () => { DOKU.y++; DOKU.hata.add(k); delete DOKU.h[k]; }); return t;
}
const kisiDoku = () => [dokuDizi('kisi_a', 16), dokuDizi('kisi_b', 16)], cevreDoku = () => [dokuDizi('cevre_a', 20, 1), dokuDizi('cevre_b', 20)];
/* katman no ve tekrar boyu (m) */
const KAT = { kesme: 0, moloz: 1, siva: 2, tahta: 3, kutuk: 4, kiremit: 5, hartama: 6, kerpic: 7, cimen: 8, toprak: 9, kaldirim: 10, kaya: 11, kum: 12, kar: 13, kabuk: 14, tarla: 15, kilim: 16, cini: 17, kursun: 18, doseme: 19, duz: 2, yun: 9 }, KATB = [2.4, 1.7, 2.6, 1.15, 1.5, 1.7, 1.35, 2.2, 2.2, 2.6, 1.9, 3.6, 3.2, 3.4, 1.1, 2.4, 1.6, 1.0, 2.2, 2.0];
/* sis: mesafeyle yumuşak artan pus */
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
float sisU=max(0.,vFogDepth-fogNear)/(fogFar-fogNear);float sisK=1.-exp(-sisU*sisU*3.2-sisU*.55);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,min(1.,sisK));
#endif`;
/* yaprak ve saç kenarı: çoklu örneklemede yumuşak, yoksa kesik */
const kenarUyg = (m, s) => { const y = KQ().son && KQ().msaa; m.alphaToCoverage = !!y; s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n' + (y ? 'if(kaplama<.02)discard;gl_FragColor.a=kaplama;' : 'if(kaplama<.5)discard;')); };
const GLSL_NRM = `
vec3 egri(vec3 N,vec3 P,vec2 uv,vec3 m,float k){vec2 q=(m.xy*2.-1.)*k;vec3 q0=dFdx(P),q1=dFdy(P);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 p1=cross(q1,N),p0=cross(N,q0);vec3 T=p1*s0.x+p0*s1.x,B=p1*s0.y+p0*s1.y;float d=max(dot(T,T),dot(B,B));float sc=d==0.?0.:inversesqrt(d);return normalize(T*(q.x*sc)+B*(q.y*sc)+N);}
`;
/* ---------- çevre malzemesi (Yap geometrileri: duvar, çatı, ahşap, kaya…) ---------- */
function malzemeYap(o = {}) {
  const [A, B] = cevreDoku(), nrm = KQ().nrm, m = new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 1, metalness: 0, side: o.cift ? THREE.DoubleSide : THREE.FrontSide }, o.ek || {}));
  m.onBeforeCompile = s => {
    s.uniforms.uA = { value: A }; s.uniforms.uB = { value: B }; s.uniforms.uSaat = o.saat || ORTAK.uSaat; s.uniforms.uIslak = ORTAK.uIslak; s.uniforms.uKarO = ORTAK.uKarO; s.uniforms.uGr = ORTAK.uGr;
    s.vertexShader = 'attribute float aBoya;attribute float aParlak;attribute float aKat;attribute vec2 aUv;varying float vPar;varying float vKat;varying vec2 vU;varying float vGo;varying float vKr;varying vec3 vWo;uniform float uSaat;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n{vec3 kn=objectNormal;\n#ifdef USE_INSTANCING\nkn=mat3(instanceMatrix)*kn;\n#endif\nvKr=normalize(mat3(modelMatrix)*kn).y;}').replace('#include <color_vertex>', 'vColor=color;\n#ifdef USE_INSTANCING_COLOR\nvColor.xyz*=mix(vec3(1.0),instanceColor.xyz,aBoya);\n#endif\nvPar=aParlak;vKat=aKat;vU=aUv;')
      .replace('#include <begin_vertex>', o.salla ? '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat fz=instanceMatrix[3][0]*.6+instanceMatrix[3][2]*.4;\n#else\nfloat fz=0.;\n#endif\nfloat sl=max(0.,position.y)*' + o.salla.toFixed(3) + ';transformed.x+=sin(uSaat*1.7+fz)*sl;transformed.z+=cos(uSaat*1.3+fz)*sl*.6;' : '#include <begin_vertex>').replace('#include <project_vertex>', '#include <project_vertex>\nvWo=transformed;');
    s.fragmentShader = 'precision highp sampler2DArray;uniform sampler2DArray uA,uB;uniform float uIslak,uKarO;varying float vPar;varying float vKat;varying vec2 vU;varying float vKr;varying vec3 vWo;uniform sampler2D uGr;\n' + GLSL_NRM + s.fragmentShader.replace('#include <color_fragment>', `
vec3 dT=vec3(.5),dB=vec3(.5,.5,.85);float kt=floor(vKat+.5);if(kt>=0.){dT=texture(uA,vec3(vU,kt)).rgb;dB=texture(uB,vec3(vU,kt)).rgb;}
float mt=0.;if(kt==2.||kt<0.)diffuseColor.rgb*=vColor*dT/.52;else diffuseColor.rgb*=vColor*dT;
if(vPar>.3){mt=min(1.,vPar);dB.b=.34;}${o.yipranma ? `if(kt>=0.&&kt!=16.&&kt!=17.){vec4 g1=texture(uGr,vWo.xz*.13+vWo.y*vec2(.09,.14));float yn=g1.r*.6+g1.b*.4,ak=texture(uGr,vec2((vWo.x+vWo.z)*.31,vWo.y*.045)).g;diffuseColor.rgb*=.80+.40*yn;float yr=smoothstep(.95,.05,vWo.y+yn*.5-.25)*smoothstep(.06,.16,vWo.y);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.55,.45),yr*.75);if(kt==2.||kt==7.||kt==0.)diffuseColor.rgb*=1.-.22*smoothstep(.55,.85,ak)*smoothstep(.6,2.2,vWo.y);}` : ''}diffuseColor.rgb*=1.-.28*uIslak;float kro=0.;if(uKarO>.01&&vKr>.2){float kg=texture(uGr,vWo.xz*.21+vWo.y*.07).r*.6+texture(uGr,vWo.zx*.9).g*.4;kro=smoothstep(.3,.62,vKr+(kg-.5)*.5)*smoothstep(1.02-uKarO,1.3-uKarO,kg+.52);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.71,.79)*(.86+.28*kg),kro*.96);mt*=1.-kro;dB=mix(dB,vec3(.5,.5,.8),kro*.85);}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(dB.b*(1.-.45*uIslak),.06,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mt*.85;')
      .replace('#include <normal_fragment_maps>', nrm ? 'if(kt>=0.)normal=egri(normal,-vViewPosition,vU,dB,1.);' : '');
  };
  m.customProgramCacheKey = () => 'cvr' + (o.salla || 0) + nrm + (o.yipranma ? 'y' : '') + 'k'; return m;
}
/* ---------- arazi: ağırlıkları köşede taşınan 4+1 katman ---------- */
function araziMalzeme(k, o = {}) { /* k: [zemin1, zemin2, toprak, kaya, yol] katman noları */
  const [A, B] = cevreDoku(), nrm = KQ().nrm, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }); m.uTon = { value: o.ton || [1, 1, 1, 1, 1] };
  m.onBeforeCompile = s => {
    s.uniforms.uA = { value: A }; s.uniforms.uB = { value: B }; s.uniforms.uIslak = ORTAK.uIslak; s.uniforms.uKarO = ORTAK.uKarO; s.uniforms.uOl = { value: o.olcek || 1 };
    s.vertexShader = 'attribute vec4 aAg;varying vec4 vAg;varying vec3 vP;varying vec3 vNd;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvAg=aAg;vP=position;vNd=normal;');
    const L = k.map(q => q.toFixed(1)), t = k.map(q => (1 / KATB[q]).toFixed(4));
    s.fragmentShader = 'precision highp sampler2DArray;uniform sampler2DArray uA,uB;uniform float uIslak,uOl,uKarO;varying vec4 vAg;varying vec3 vP;varying vec3 vNd;\nvec3 gB;\n' + GLSL_NRM + `
float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
void kt(float l,vec2 uv,float w,vec3 tn,inout vec3 a,inout vec3 b,inout float t){if(w<.004)return;vec3 c=texture(uA,vec3(uv,l)).rgb,d=texture(uB,vec3(uv,l)).rgb;float h=w*(.55+dot(c,vec3(.9)));h*=h;a+=c*tn*h;b+=d*h;t+=h;}
` + s.fragmentShader.replace('#include <color_fragment>', `
vec2 pz=vP.xz*uOl;float by=nn(pz*.045)*.6+nn(pz*.17)*.4;vec3 da=vec3(0.),db=vec3(0.);float dt=0.;float ot=1.-min(1.,vAg.x+vAg.y+vAg.z+vAg.w);
vec2 u0=pz*${t[0]};mat2 dn=mat2(.8,.6,-.6,.8);kt(${L[0]},u0,ot,vColor,da,db,dt);kt(${L[1]},dn*pz*${t[1]},vAg.x,vColor,da,db,dt);kt(${L[2]},pz*${t[2]},vAg.y,vec3(1.),da,db,dt);
vec3 an=abs(vNd);vec2 uk=an.y>.72?pz:(an.x>an.z?vP.zy:vP.xy)*uOl;kt(${L[3]},uk*${t[3]},vAg.z,vec3(1.),da,db,dt);kt(${L[4]},pz*${t[4]},vAg.w,vec3(1.),da,db,dt);
da/=max(dt,1e-4);db/=max(dt,1e-4);${o.uzak ? '' : `float uzk=smoothstep(18.,75.,length(vViewPosition));if(uzk>0.&&ot>.02){vec3 c2=texture(uA,vec3(u0*.171,${L[0]})).rgb;da=mix(da,c2*vColor,uzk*.55*ot);db.xy=mix(db.xy,vec2(.5),uzk*.7);}`}
diffuseColor.rgb*=da*(.74+.52*by);diffuseColor.rgb*=1.-.33*uIslak;if(uKarO>.01){vec3 kc=texture(uA,vec3(pz*.19,${KAT.kar}.)).rgb,kb=texture(uB,vec3(pz*.19,${KAT.kar}.)).rgb;float kg=nn(pz*.33)*.45+nn(pz*1.3)*.3+kc.g*.25;float kro=smoothstep(1.-uKarO,1.34-uKarO,kg+.42-.34*vAg.w-.2*vAg.y)*smoothstep(.45,.75,vNd.y);diffuseColor.rgb=mix(diffuseColor.rgb,kc*vec3(.76,.81,.89),kro*.95);db=mix(db,kb,kro);}gB=db;`)
      .replace('#include <roughnessmap_fragment>', 'float su=uIslak*smoothstep(.62,.8,nn(pz*.6))*vNd.y;float roughnessFactor=clamp(mix(db.b,.08,su*.85),.06,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=0.;')
      .replace('#include <normal_fragment_maps>', nrm ? 'normal=egri(normal,-vViewPosition,pz,gB,1.-su);' : '');
  };
  m.customProgramCacheKey = () => 'arz' + k.join('_') + nrm + (o.uzak ? 1 : 0); return m;
}
/* ---------- gökyüzü: güneş, ay, yıldız, ışık alan bulut ---------- */
function gokYap() {
  const u = { uUst: { value: C3(0x3f78b8) }, uAlt: { value: C3(0xcfe0ea) }, uGun: { value: C3(0xfff0cc) }, uYon: { value: new THREE.Vector3(.4, .5, .3).normalize() }, uSaat: { value: 0 }, uBulut: { value: .5 }, uGece: { value: 0 }, uEk: { value: 1 }, uZem: { value: C3(0x5a5344) } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 v;void main(){v=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p;}', fragmentShader: `varying vec3 v;uniform vec3 uUst,uAlt,uGun,uYon,uZem;uniform float uSaat,uBulut,uGece,uEk;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,t=0.;mat2 r=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){t+=a*n(p);p=r*p+3.1;a*=.5;}return t;}
void main(){vec3 d=normalize(v);float y=max(d.y,0.),g=max(dot(d,uYon),0.);vec3 c=mix(uAlt,uUst,1.-exp(-y*3.4));c=mix(c,uAlt*1.05,exp(-y*11.)*.6);float ks=1.-smoothstep(.02,.45,uYon.y);
c+=uGun*(pow(g,6.)*.10+pow(g,40.)*.30+exp(-y*7.)*pow(g,3.)*.35*ks)*(1.-uGece*.75);float dk=smoothstep(.99955,.99985,g);c+=uGun*dk*mix(26.,2.2,uGece);
if(uGece>.01&&d.y>0.){vec2 q=d.xz/(d.y+.35)*70.;vec2 iq=floor(q);float s=h(iq);vec2 o=fract(q)-.5-(vec2(h(iq+3.),h(iq+7.))-.5)*.7;c+=vec3(.9,.95,1.)*smoothstep(.9,1.,s)*exp(-dot(o,o)*90.)*uGece*1.1*(.7+.3*sin(uSaat*2.+s*90.))*smoothstep(0.,.2,d.y);}
if(d.y>.005){vec2 p=d.xz/(d.y+.16)*1.15+vec2(uSaat*.006,uSaat*.003);float w=fb(p+fb(p*1.7)*.35),es=.66-uBulut*.30,b=smoothstep(es,es+.26,w);if(b>.002){vec2 l=normalize(uYon.xz+vec2(.001))*.11;float w2=fb(p+l+fb(p*1.7)*.35),go=clamp((w-w2)*3.4+.52,0.,1.);vec3 kr=mix(mix(uAlt,uUst,.45)*.80,uAlt*.62+uGun*(.55+.9*pow(g,5.)),go);kr=mix(kr,uAlt*.6,smoothstep(.7,1.,uBulut)*.55);c=mix(c,kr,b*.88*smoothstep(.0,.16,d.y));}}
if(d.y<0.)c=mix(uAlt,uZem,smoothstep(0.,-.12,d.y));gl_FragColor=vec4(c*uEk,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); m.frustumCulled = false; m.renderOrder = -5; m.u = u; return m;
}
/* gökyüzünden ortam ışığı (yansıma + dolaylı ışık) */
const ORTAM = { bul(gok, zem, ek) {
  if (!ANA.r) return null; this.p = this.p || new THREE.PMREMGenerator(ANA.r); if (!this.s) { this.s = new THREE.Scene(); this.g = gokYap(); this.g.material.side = THREE.BackSide; this.s.add(this.g); } const a = this.g.u, b = gok.u; for (const k in a) if (k !== 'uEk' && k !== 'uUst') { if (b[k].value && b[k].value.isColor) a[k].value = b[k].value; else a[k].value = b[k].value; } { /* gölgeler çivit mavisine kaçmasın */ const c = a.uUst.value = b.uUst.value.clone(), l = c.r * .3 + c.g * .5 + c.b * .2; c.lerp(new THREE.Color(l * 1.06, l * 1.02, l), .5); } if (zem) a.uZem.value = zem; a.uEk.value = ek || 1; this.g.position.set(0, 0, 0); this.g.scale.setScalar(.1);
  const tm = ANA.r.toneMapping; ANA.r.toneMapping = THREE.NoToneMapping; const t = this.p.fromScene(this.s, 0, .1, 100); ANA.r.toneMapping = tm; return t; } };
/* ---------- son işlem hattı ---------- */
const SON = {
  hazir: 0, odakM: 0, odakK: 0, ton: 1.0, soluk: 0,
  kur(r) {
    this.r = r; if (!r.extensions.has('EXT_color_buffer_float') && !r.extensions.has('EXT_color_buffer_half_float')) for (const k in KALITE) KALITE[k].son = 0; this.kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sah = new THREE.Scene(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.dort = new THREE.Mesh(g, null); this.dort.frustumCulled = false; this.sah.add(this.dort);
    const V = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', M = (f, un) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 u;\n' + f, uniforms: un, depthTest: false, depthWrite: false, toneMapped: false });
    const t = () => ({ value: null }), v2 = () => ({ value: new THREE.Vector2() }), DER = 'uniform sampler2D tD;uniform vec2 uYU;float dz(vec2 p){float z=texture2D(tD,p).x;return uYU.x*uYU.y/(uYU.y-z*(uYU.y-uYU.x));}\n';
    this.mIn = M('uniform sampler2D t;uniform vec2 px;uniform float es;void main(){vec3 c=texture2D(t,u+px*vec2(-1,-1)).rgb+texture2D(t,u+px*vec2(1,-1)).rgb+texture2D(t,u+px*vec2(-1,1)).rgb+texture2D(t,u+px*vec2(1,1)).rgb;c*=.25;c=min(c,vec3(12.));if(es>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(es,es*2.4,l);}gl_FragColor=vec4(c,1.);}', { t: t(), px: v2(), es: { value: 0 } });
    this.mUp = M('uniform sampler2D t,t2;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=texture2D(t,u+px*vec2(-1,0)).rgb*2.+texture2D(t,u+px*vec2(1,0)).rgb*2.+texture2D(t,u+px*vec2(0,1)).rgb*2.+texture2D(t,u+px*vec2(0,-1)).rgb*2.;c+=texture2D(t,u+px*vec2(-1,-1)).rgb+texture2D(t,u+px*vec2(1,-1)).rgb+texture2D(t,u+px*vec2(-1,1)).rgb+texture2D(t,u+px*vec2(1,1)).rgb;gl_FragColor=vec4(c/16.*k+texture2D(t2,u).rgb,1.);}', { t: t(), t2: t(), px: v2(), k: { value: .85 } });
    this.mAo = M(DER + `uniform vec2 px,fk;uniform float yc;float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 ko(vec2 p){float z=dz(p);return vec3((p*2.-1.)*fk*z,-z);}void main(){float z=dz(u);if(z>120.){gl_FragColor=vec4(1.);return;}vec3 p=ko(u),n;{vec3 l=p-ko(u-vec2(px.x,0.)),r=ko(u+vec2(px.x,0.))-p,a2=p-ko(u-vec2(0.,px.y)),y2=ko(u+vec2(0.,px.y))-p;n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(a2.z)<abs(y2.z)?a2:y2));}float a=h(gl_FragCoord.xy)*6.283,o=0.,R=yc,rs=min(.09,R/(z*fk.y*2.));
for(int i=0;i<ORN;i++){float t=(float(i)+.5)/float(ORN),b=a+float(i)*2.39996;vec2 q=u+vec2(cos(b)*fk.y/fk.x,sin(b))*rs*sqrt(t);vec3 s=ko(q)-p;float d=length(s);o+=max(0.,dot(s,n)/(d+1e-4)-.09)*smoothstep(R*1.5,R*.2,d);}gl_FragColor=vec4(vec3(clamp(1.-o*2.3/float(ORN),0.,1.)),1.);}`, { tD: t(), uYU: v2(), px: v2(), fk: v2(), yc: { value: .55 } }); this.mAo.defines = { ORN: 10 };
    this.mBl = M(DER + 'uniform sampler2D t;uniform vec2 px;void main(){float z=dz(u),s=0.,w=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec2 q=u+(vec2(x,y)-.5)*px;float k=exp(-abs(dz(q)-z)*3./(1.+z*.08));s+=texture2D(t,q).r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}', { t: t(), tD: t(), uYU: v2(), px: v2() });
    this.mHz = M('uniform sampler2D t,tD;uniform vec2 g;void main(){vec2 d=(g-u)*.045;vec2 p=u;vec3 c=vec3(0.);float w=1.;for(int i=0;i<18;i++){p+=d;float z=step(.99995,texture2D(tD,p).x);c+=min(texture2D(t,p).rgb,vec3(3.))*z*w;w*=.93;}gl_FragColor=vec4(c/18.,1.);}', { t: t(), tD: t(), g: v2() });
    this.mSon = M(DER + `uniform sampler2D t,tB,tA,tH,tF;uniform float kB,kA,kH,od,ok,vg,tn,ks,sl;uniform vec3 rk;uniform vec2 px;
vec3 rrt(vec3 v){vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return a/b;}
vec3 aces(vec3 c){const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);return clamp(B*rrt(A*c),0.,1.);}
void main(){vec3 c=texture2D(t,u).rgb;if(ks>0.){vec3 y=texture2D(t,u+px*vec2(1,0)).rgb+texture2D(t,u-px*vec2(1,0)).rgb+texture2D(t,u+px*vec2(0,1)).rgb+texture2D(t,u-px*vec2(0,1)).rgb;c=max(vec3(0.),c+clamp((c-y*.25)*ks,-.12,.12));}
if(kA>0.)c*=mix(1.,texture2D(tA,u).r,kA);if(ok>0.){float z=dz(u),k=clamp(abs(z-od)/(od*.55+.4)-.35,0.,1.)*ok;c=mix(c,texture2D(tF,u).rgb,k);}
c+=texture2D(tB,u).rgb*kB+texture2D(tH,u).rgb*kH*rk;c*=tn;c=aces(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.10);c=mix(c,c*c*(3.-2.*c),.16);c=mix(c*vec3(.97,.99,1.05),c*vec3(1.035,1.0,.95),smoothstep(.05,.75,l));
vec2 q=u-.5;c*=1.-vg*smoothstep(.25,.85,dot(q,q)*2.);c*=1.-sl;c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)/255.;gl_FragColor=vec4(c,1.);}`, { t: t(), tB: t(), tA: t(), tH: t(), tF: t(), tD: t(), uYU: v2(), px: v2(), kB: { value: 0 }, kA: { value: 0 }, kH: { value: 0 }, od: { value: 3 }, ok: { value: 0 }, vg: { value: .38 }, tn: { value: 1 }, ks: { value: 0 }, sl: { value: 0 }, rk: { value: C3(0xffffff) } });
    this.bos = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this.bos.needsUpdate = true;
  },
  boyut(w, h) {
    const q = KQ(); if (!q.son) { this.at(); return; } w = Math.max(2, w | 0); h = Math.max(2, h | 0); if (this.w === w && this.h === h && this.kn === KN) return; this.at(); this.w = w; this.h = h; this.kn = KN; const R = (a, b, o) => new THREE.WebGLRenderTarget(Math.max(1, a | 0), Math.max(1, b | 0), Object.assign({ type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false }, o || {}));
    this.ana = R(w, h, { depthBuffer: true, samples: q.msaa }); this.ana.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); this.z = []; let a = w / 2, b = h / 2; for (let i = 0; i < 5; i++) { this.z.push([R(a, b), R(a, b)]); a /= 2; b /= 2; } if (q.ao) { const k = q.ao > 1 ? 1.4 : 2; this.a1 = R(w / k, h / k, { type: THREE.UnsignedByteType }); this.a2 = R(w / k, h / k, { type: THREE.UnsignedByteType }); this.mAo.defines.ORN = q.ao > 1 ? 16 : 9; this.mAo.needsUpdate = true; } this.df = R(w / 4, h / 4); if (q.huzme) this.hz = R(w / 4, h / 4);
  },
  at() { if (this.ana) { this.ana.depthTexture.dispose(); this.ana.dispose(); this.z.forEach(k => { k[0].dispose(); k[1].dispose(); }); for (const k of ['a1', 'a2', 'hz', 'df']) if (this[k]) { this[k].dispose(); this[k] = null; } } this.ana = null; this.w = 0; },
  gec(m, h) { this.dort.material = m; this.r.setRenderTarget(h || null); this.r.render(this.sah, this.kam); },
  ciz(s, k, o = {}) {
    const r = this.r, q = KQ(); r.info.autoReset = false; r.info.reset(); if (!q.son || !this.ana) { r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12 * this.ton * (o.ton || 1); r.setRenderTarget(null); r.render(s, k); return; }
    r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(this.ana); r.render(s, k); const A = this.ana.texture, D = this.ana.depthTexture, S = this.mSon.uniforms, yu = [k.near, k.far], ac = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.autoClear = false; let t = A, w = this.w, h = this.h;
    for (let i = 0; i < 5; i++) { const u = this.mIn.uniforms; u.t.value = t; u.px.value.set(.5 / w, .5 / h); u.es.value = i === 1 ? .95 : 0; if (i === 1) u.px.value.set(.5 / w, .5 / h); this.gec(this.mIn, this.z[i][0]); t = this.z[i][0].texture; w /= 2; h /= 2; }
    let bt = this.z[4][0].texture; for (let i = 3; i >= 1; i--) { const u = this.mUp.uniforms; u.t.value = bt; u.t2.value = this.z[i][0].texture; u.px.value.set(1 / this.z[i + 1][0].width, 1 / this.z[i + 1][0].height); this.gec(this.mUp, this.z[i][1]); bt = this.z[i][1].texture; }
    if (o.odak) { const n = this.mIn.uniforms; n.t.value = this.z[0][0].texture; n.px.value.set(.5 / this.z[0][0].width, .5 / this.z[0][0].height); n.es.value = 0; this.gec(this.mIn, this.df); const u = this.mUp.uniforms; u.t.value = this.df.texture; u.t2.value = this.bos; u.k.value = 1; u.px.value.set(1.3 / this.df.width, 1.3 / this.df.height); this.gec(this.mUp, this.z[0][1]); u.k.value = .85; S.tF.value = this.z[0][1].texture; S.od.value = o.odak; S.ok.value = o.odakK == null ? 1 : o.odakK; } else S.ok.value = 0;
    if (this.a1 && !o.aoYok) { const fk = Math.tan(k.fov * Math.PI / 360), u = this.mAo.uniforms; u.tD.value = D; u.uYU.value.set(...yu); u.fk.value.set(fk * k.aspect, fk); u.yc.value = o.aoY || .55; u.px.value.set(1 / this.a1.width, 1 / this.a1.height); this.gec(this.mAo, this.a1); const b = this.mBl.uniforms; b.t.value = this.a1.texture; b.tD.value = D; b.uYU.value.set(...yu); b.px.value.set(1 / this.a1.width, 1 / this.a1.height); this.gec(this.mBl, this.a2); S.tA.value = this.a2.texture; S.kA.value = .85; } else S.kA.value = 0;
    S.kH.value = 0; if (this.hz && o.gunes) { const g = this._g = this._g || new THREE.Vector3(); g.copy(o.gunes).multiplyScalar(200).add(k.position).project(k); if (g.z < 1 && Math.abs(g.x) < 1.5 && Math.abs(g.y) < 1.5) { const u = this.mHz.uniforms; u.t.value = this.z[1][0].texture; u.tD.value = D; u.g.value.set(g.x * .5 + .5, g.y * .5 + .5); this.gec(this.mHz, this.hz); S.tH.value = this.hz.texture; S.kH.value = .55 * sinir(1.5 - Math.max(Math.abs(g.x), Math.abs(g.y)), 0, 1) * (o.huzme == null ? 1 : o.huzme); if (o.gunesR) S.rk.value = o.gunesR; } }
    S.t.value = A; S.tB.value = bt; S.kB.value = .085; S.tD.value = D; S.uYU.value.set(...yu); S.px.value.set(1 / this.w, 1 / this.h); S.ks.value = KN === 'orta' ? .22 : .15; S.tn.value = 1.62 * this.ton * (o.ton || 1); S.sl.value = this.soluk; this.gec(this.mSon, null); r.autoClear = true; r.shadowMap.autoUpdate = ac;
  }
};
