/* Uçbeyi · 3B modeller: tek malzeme, parça başına bir InstancedMesh, iskelet pozları */
'use strict';
const C3 = h => new THREE.Color(h);
const TEN = [0xe3b18f, 0xcf9670, 0xb67a54, 0x94603f], SACR = [0x2a1c14, 0x4a2f1c, 0x7a5230, 0x8f8a84, 0xa9743a];

/* ---------- geometri birleştirici ---------- */
class Yap { /* parçaları birleştirir; her köşe renk, boya payı, parlaklık, doku katmanı ve metre ölçekli UV taşır */
  constructor() { this.p = []; this.n = []; this.c = []; this.t = []; this.s = []; this.k = []; this.u = []; this.i = []; }
  ekle(g, renk, o = {}) {
    if (o.kat == null) { const q = otoMalz(renk); renk = q.r; if (q.k !== 2) o = Object.assign({}, o, { kat: q.k }); }
    const S = [(o.sx || 1) * (o.s || 1), (o.sy || 1) * (o.s || 1), (o.sz || 1) * (o.s || 1)], tip = g.type, pr = g.parameters || {}, m = new THREE.Matrix4().compose(new THREE.Vector3(o.x || 0, o.y || 0, o.z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), new THREE.Vector3(...S));
    const kat = o.kat != null ? (typeof o.kat === 'string' ? KAT[o.kat] : o.kat) : 2, ol = KATB[Math.max(0, kat)] * (o.ob || 1), yuv = /Cylinder|Lathe|Sphere|Cone/.test(tip) && g.attributes.uv, N0 = g.attributes.normal, U0 = g.attributes.uv; let cev = 1, boy = 1;
    if (yuv) { g.computeBoundingBox(); const B = g.boundingBox; cev = Math.max(1, Math.round((pr.thetaLength || pr.phiLength || 6.283) * Math.max(B.max.x, B.max.z, -B.min.x) * (S[0] + S[2]) / 2 / ol)); boy = g.userData.yay ? S[1] / ol : (B.max.y - B.min.y) * S[1] * (tip.startsWith('Sph') ? 1.5 : 1) / ol; }
    const g0 = g; g = g.clone(); g.applyMatrix4(m); if (o.duz) { g = g.toNonIndexed(); g.computeVertexNormals(); }
    const P = g.attributes.position, N = g.attributes.normal, b = this.p.length / 3, k = renk && renk.isColor ? renk : C3(renk); g.computeBoundingBox(); const y0 = g.boundingBox.min.y, yh = Math.max(.001, g.boundingBox.max.y - y0), of = o.uo || 0;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i), a = o.golge ? 1 - o.golge * (1 - (y - y0) / yh) : 1, q = o.leke ? 1 + (karma(x * 50 | 0, z * 50 | 0, y * 50 | 0) - .5) * o.leke : 1;
      this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(k.r * a * q, k.g * a * q, k.b * a * q); this.t.push(o.boya || 0); this.s.push(o.parlak || 0); this.k.push(kat); let u, v;
      if (o.uvli && U0 && !o.duz) { u = U0.getX(i) * o.uvli[0]; v = U0.getY(i) * o.uvli[1]; }
      else if (yuv && !o.duz && Math.abs(N0.getY(i)) < .93 | tip.startsWith('Sph')) { u = U0.getX(i) * cev; v = U0.getY(i) * boy; }
      else if (Math.abs(ny) > .93) { u = o.ry ? (x * Math.cos(o.ry) - z * Math.sin(o.ry)) : x; v = o.ry ? (x * Math.sin(o.ry) + z * Math.cos(o.ry)) : z; u /= ol; v /= ol; if (o.dik) { const t = u; u = v; v = t; } }
      else { const l = Math.hypot(nx, nz) || 1, tx = nz / l, tz = -nx / l, bx = ny * tz, by = nz * tx - nx * tz, bz = -ny * tx; u = (x * tx + z * tz) / ol; v = (x * bx + y * by + z * bz) / ol; if (o.dik) { const t = u; u = v; v = t; } }
      this.u.push(u + of, v + of * .37);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(g.index.getX(i) + b); else for (let i = 0; i < P.count; i++) this.i.push(i + b);
    return this;
  }
  bitir() {
    const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('color', F(this.c, 3));
    g.setAttribute('aBoya', F(this.t, 1)); g.setAttribute('aParlak', F(this.s, 1)); g.setAttribute('aKat', F(this.k, 1)); g.setAttribute('aUv', F(this.u, 2)); g.setIndex(this.i); return g;
  }
}
const kure = (r = 1, a = 12, b = 9) => new THREE.SphereGeometry(r, a, b), sil = (u, a, h, n = 9, ac = false, ts = 0, tl = Math.PI * 2) => new THREE.CylinderGeometry(u, a, h, n, 1, ac, ts, tl), kutu = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const torna = (n, s = 14, ts = 0, tl = Math.PI * 2) => { const g = new THREE.LatheGeometry(n.map(q => new THREE.Vector2(q[0], q[1])), s, ts, tl); g.computeVertexNormals(); const u = g.attributes.uv, m = n.length, L = [0]; for (let i = 1; i < m; i++) L.push(L[i - 1] + Math.hypot(n[i][0] - n[i - 1][0], n[i][1] - n[i - 1][1])); for (let i = 0; i < u.count; i++) u.setY(i, L[i % m]); g.userData = { yay: 1 }; return g; };
function boru(y, seg = 12, kapak = true, ara = 1) { /* YZ düzleminde kesit dizisi {y,z,rx,ry}; ara: yumuşatma */
  if (ara > 1) { const e = [], cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); for (let i = 0; i < y.length - 1; i++) for (let k = 0; k < ara; k++) { const q = [y[Math.max(0, i - 1)], y[i], y[i + 1], y[Math.min(y.length - 1, i + 2)]], o = {}; for (const h of ['y', 'z', 'rx', 'ry']) o[h] = cr(q[0][h], q[1][h], q[2][h], q[3][h], k / ara); o.rx = Math.max(.004, o.rx); o.ry = Math.max(.004, o.ry); e.push(o); } e.push(y[y.length - 1]); y = e; }
  const p = [], ix = [], n = y.length;
  for (let i = 0; i < n; i++) { const a = y[Math.max(0, i - 1)], b = y[Math.min(n - 1, i + 1)], t = Math.atan2(b.y - a.y, b.z - a.z), uy = Math.cos(t), uz2 = -Math.sin(t); for (let j = 0; j < seg; j++) { const w = j / seg * Math.PI * 2, s = Math.sin(w), c = Math.cos(w); p.push((y[i].x || 0) + s * y[i].rx, y[i].y + c * y[i].ry * uy, y[i].z + c * y[i].ry * uz2); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg, c = a + seg, d = b + seg; ix.push(a, b, c, b, d, c); }
  if (kapak) for (const [q, r] of [[0, 1], [n - 1, 0]]) { const m = p.length / 3; p.push(y[q].x || 0, y[q].y, y[q].z); for (let j = 0; j < seg; j++) { const a = q * seg + j, b = q * seg + (j + 1) % seg; r ? ix.push(m, b, a) : ix.push(m, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

/* ---------- küçük hayvan ---------- */
const DERI = 0x5b3a22, KOYU = 0x33241a, CELIK = 0x9aa3ab, PIR = 0xb98a3a;
function parcalar() { const G = {}, Y = () => new Yap();
  G.tavuk = Y().ekle(kure(.12, 9, 7), 0xb5683a, { y: .22, sz: 1.35, sy: 1.05 }).ekle(sil(.03, .06, .16, 7), 0xb5683a, { y: .34, z: .12, rx: .3 }).ekle(kure(.045, 7, 6), 0xc47a45, { y: .43, z: .15 }).ekle(kutu(.012, .05, .06), 0xb5281e, { y: .48, z: .14 }).ekle(sil(0, .015, .05, 5), 0xd9a13a, { y: .425, z: .205, rx: 1.57 }).ekle(kutu(.02, .15, .1), 0x3d2a1c, { y: .33, z: -.17, rx: -.5 }).ekle(sil(.008, .008, .14, 4), 0xc98f35, { x: .04, y: .07 }).ekle(sil(.008, .008, .14, 4), 0xc98f35, { x: -.04, y: .07 }).bitir();
  G.mesaleE = Y().ekle(sil(.022, .03, .75, 6), 0x4a3524, { y: .1 }).ekle(sil(.055, .03, .16, 8), 0x2a2420, { y: .52 }).ekle(sil(.06, .06, .05, 8), 0x6b5a44, { y: .47 }).bitir();
  return G; }

/* ---------- hızlı matris ---------- */
function mz(o, a, x, y, z, ry, rx, rz, s) {
  const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz);
  const r0 = (cy * cz + sy * sx * sz) * s, r1 = cx * sz * s, r2 = (-sy * cz + cy * sx * sz) * s, r4 = (-cy * sz + sy * sx * cz) * s, r5 = cx * cz * s, r6 = (sy * sz + cy * sx * cz) * s, r8 = sy * cx * s, r9 = -sx * s, r10 = cy * cx * s;
  const a0 = a[0], a1 = a[1], a2 = a[2], a4 = a[4], a5 = a[5], a6 = a[6], a8 = a[8], a9 = a[9], a10 = a[10], a12 = a[12], a13 = a[13], a14 = a[14];
  o[0] = a0 * r0 + a4 * r1 + a8 * r2; o[1] = a1 * r0 + a5 * r1 + a9 * r2; o[2] = a2 * r0 + a6 * r1 + a10 * r2; o[3] = 0;
  o[4] = a0 * r4 + a4 * r5 + a8 * r6; o[5] = a1 * r4 + a5 * r5 + a9 * r6; o[6] = a2 * r4 + a6 * r5 + a10 * r6; o[7] = 0;
  o[8] = a0 * r8 + a4 * r9 + a8 * r10; o[9] = a1 * r8 + a5 * r9 + a9 * r10; o[10] = a2 * r8 + a6 * r9 + a10 * r10; o[11] = 0;
  o[12] = a0 * x + a4 * y + a8 * z + a12; o[13] = a1 * x + a5 * y + a9 * z + a13; o[14] = a2 * x + a6 * y + a10 * z + a14; o[15] = 1; return o;
}
const BIRIM = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), _m = Array.from({ length: 14 }, () => new Float32Array(16));

/* ---------- görünüm: askerin üstü başı ---------- */
const _rk = {}; const rk = h => _rk[h] || (_rk[h] = C3(h));
const ATRENK = [0x6b4226, 0x4a2c1a, 0x8a6844, 0x2b2320, 0xa39078, 0xc9c2b6, 0x7a3f22];
const KUSAKR = [0xb08a3c, 0x7a2f24, 0x3d5560, 0x6a5a3a, 0x8f5a2c, 0x4a4a3a];
function gorunumAsker(t, renk, tohum) {
  const a = ASKER[t], r = k => karma(tohum, k, 9), s = a.s, kf = a.f, zirhli = s >= 4 ? 2 : s >= 2 ? 1 : 0;
  let kask = null; if (s === 1) kask = r(1) < .35 ? 'kask0' : null; else if (kf === 'kuz') kask = s >= 4 ? 'kask4' : s === 3 ? 'kask4' : 'kask0'; else if (kf === 'sah') kask = 'kask3'; else if (kf === 'boz') kask = s >= 4 ? 'kask2' : s === 3 ? 'kask1' : 'kask0'; else if (kf === 'dem') kask = s >= 5 ? 'kask2' : s >= 3 ? 'kask1' : 'kask0'; else kask = r(1) < .4 ? 'kask0' : null;
  const silah = a.tur === 'm' || a.tur === 's' ? 'mizrak' : a.tur === 'o' || a.tur === 'k' ? 'yay' : kf === 'kuz' || (kf === 'esk' && r(2) < .5) ? 'balta' : kf === 'sah' || kf === 'boz' ? 'pala' : 'kilic';
  const renkli = kf === 'esk' || t === 'koylu' ? rk([0x6b5a44, 0x54483a, 0x7a6248, 0x4d5240][Math.floor(r(3) * 4)]) : rk(renk);
  return { govde: 'govde' + zirhli, bez: renkli, kol: zirhli === 2 ? rk(0x8d959b) : renkli, pant: rk([0x4c4236, 0x5a4a38, 0x3c3a3a, 0x635440][Math.floor(r(4) * 4)]), ten: rk(TEN[Math.min(3, Math.floor(r(5) * 2.2 + (kf === 'sah' ? 1.6 : kf === 'boz' ? .6 : 0)))]), sac: rk(SACR[Math.floor(r(6) * 5)]), sakal: r(7) < .62, kask, kaskRenk: rk(renk), silah, yanSilah: kf === 'sah' || kf === 'boz' ? 'pala' : kf === 'kuz' ? 'balta' : 'kilic', kalkan: a.tur === 'o' || a.tur === 'k' ? null : s === 1 && r(8) < .5 ? null : kf === 'dem' && s >= 3 ? 'kalkan2' : 'kalkan1', kalkanRenk: renkli, at: rk(ATRENK[Math.floor(r(10) * ATRENK.length)]), eyer: rk(renk), atzirh: a.atli && s >= 5, pelerin: s >= 5 ? rk(renk) : null, boy: .96 + r(11) * .09, yuz: Math.floor(r(12) * 8), kusak: rk(KUSAKR[Math.floor(r(13) * KUSAKR.length)]), takim: ['g_entari', s >= 2 && s === 3 && (kf === 'dem' || kf === 'boz') ? 'g_orme' : 'g_yelek', kf === 'kuz' || (kf === 'sah' && s === 4) ? 'g_orme' : 'g_pullu'][zirhli] };
}
function gorunumBey(tohum, renk, f, kadin) { const g = gorunumAsker((ANA_BEYLIK.includes(f) ? f : 'dem') + '5s', renk, tohum); g.silah = f === 'sah' || f === 'boz' ? 'pala' : 'kilic'; g.pelerin = rk(renk); g.boy = 1.03; if (kadin) { g.kadin = 1; g.sakal = false; g.uzun = true; g.kask = null; g.boy = .97; } return g; }
const HALKR = [0x7a3b2c, 0x3f5f6e, 0x8a7440, 0x566b45, 0x6a4a5c, 0xb0a084, 0x4a4f5c, 0x9a5a34, 0x3d6b66, 0x7c6a54];
function gorunumHalk(n, kadin, f, o = {}) { const r = k => karma(n, k, 19), c = k => rk(HALKR[Math.floor(r(k) * HALKR.length)]), yas = o.yasli || r(9) < .2; return { govde: o.govde || 'govde0', bez: o.renk ? rk(o.renk) : c(1), kol: c(o.renk ? 1 : 1), pant: rk(0x4a4034), etek: kadin ? c(2) : null, ten: rk(TEN[Math.min(3, Math.floor(r(3) * 2.3 + (f === 'sah' ? 1.3 : f === 'boz' ? .5 : 0)))]), sac: rk(yas ? 0x9a958c : SACR[Math.floor(r(4) * 3)]), sakal: !kadin && (yas || r(5) < .7), uzun: kadin && o.acik, kask: kadin ? (o.acik ? null : 'yazma') : o.kask !== undefined ? o.kask : r(6) < .45 ? 'sarik' : r(6) < .8 ? 'kask0' : null, kaskRenk: c(7), yasli: yas ? 1 : 0, silah: null, yanSilah: null, kalkan: null, kalkanRenk: null, at: rk(0x6b4226), eyer: c(8), pelerin: o.pelerin ? rk(o.pelerin) : null, kadin: kadin ? 1 : 0, yuz: Math.floor(r(12) * 8), kusak: rk(KUSAKR[Math.floor(r(13) * KUSAKR.length)]), takim: kadin ? 'k_elbise' : { govde1: 'g_yelek', govde2: 'g_pullu', kaftan: 'g_kaftan' }[o.govde] || (yas && r(14) < .7 ? 'g_kaftan' : r(14) < .3 ? 'g_yelek' : 'g_entari'), boy: (kadin ? .93 : .98) + r(8) * .06 }; }
const YUZNO = yuz => yuz.tip != null ? yuz.tip : [1, 0, 2, 6, 5][yuz.sac || 0] || 0;
function gorunumOyuncu(ekip, yuz, renk) {
  const e = k => ESYA[ekip[k]], z = e('zirh'), k = e('kask');
  return { govde: 'govde' + (z ? z.model : 0), bez: rk(renk), kol: z && z.model === 2 ? rk(0x8d959b) : rk(renk), pant: rk(0x3d3630), ten: rk(TEN[yuz.ten || 0]), sac: yuz.yas ? new THREE.Color().copy(rk(SACR[yuz.sac || 0])).lerp(rk(0xa39e95), yuz.yas > 1 ? .85 : .4) : rk(SACR[yuz.sac || 0]), sakal: !yuz.kadin && yuz.sakal !== false, uzun: !!yuz.kadin, kask: k ? 'kask' + k.model : null, kaskRenk: rk(renk), silah: e('silah') ? e('silah').model : null, yanSilah: e('silah') ? e('silah').model : 'kilic', kalkan: e('kalkan') ? (e('kalkan').model === 'damla' ? 'kalkan2' : 'kalkan1') : null, kalkanRenk: rk(renk), at: rk(e('at') ? e('at').model : 0x7a5a3c), eyer: rk(renk), atzirh: false, pelerin: z && z.s >= 3 ? rk(renk) : null, boy: yuz.kadin ? .97 : 1.03, kadin: yuz.kadin ? 1 : 0, yuz: YUZNO(yuz), kusak: rk(0xb08a3c), takim: !z || z.s <= 1 ? (yuz.kadin ? 'k_elbise' : 'g_entari') : z.s === 2 ? 'g_yelek' : z.s === 3 ? 'g_orme' : 'g_pullu' };
}

/* ---------- poz ----------
   p: {x,y,z,yon,hiz,faz,atli,olu(0..1),saldiri,yonS,ilerle(0..1 kaldırma, 1..2 savurma),blok,cek(0..1 yay),silah,egim,sarsinti,g} */
const SALDIRI = { /* [omuz ry, rx, rz, dirsek, gövde] kaldırma, bitiş */
  ust: [[-.1, -2.75, -.1, -1.25, .15], [.25, -.5, .1, -.1, -.25]], sag: [[-1.55, -1.55, 0, -.75, -.55], [1.05, -1.3, 0, -.1, .6]], sol: [[1.35, -1.5, 0, -1.2, .55], [-1.15, -1.35, 0, -.05, -.55]], durt: [[-.15, .35, -.15, -1.85, -.35], [.12, -1.5, 0, -.05, .3]]
};
/* ---------- taş yardımcıları (bina: mimari.js, ağaç: doga.js) ---------- */
function bozuk(g, m, t) { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = q => (karma(Math.round(x * 97), Math.round(z * 97 + y * 31), t + q) - .5) * m; p.setXYZ(i, x + k(1), y + k(2), z + k(3)); } g.computeVertexNormals(); return g; }
const ico = (r, d, m, t) => bozuk(new THREE.IcosahedronGeometry(r, d), r * m, t);

/* ---------- doku ---------- */
function gurultuDoku(n = 256, k = .22) { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), d = x.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const s = (u, v, p) => { const a = gurultu(u, v, 5); return a; }; let q = 0, a = .5, f = 8; for (let o = 0; o < 5; o++) { const u = i / n * f, v = j / n * f, iu = Math.floor(u), iv = Math.floor(v), fu = u - iu, fv = v - iv, w = (p, r) => karma((p % f + f) % f, (r % f + f) % f, o); q += a * lerp(lerp(w(iu, iv), w(iu + 1, iv), fu), lerp(w(iu, iv + 1), w(iu + 1, iv + 1), fu), fv); a *= .62; f *= 2; } const g = 255 * sinir(1 - k + (q / 1.1) * k * 1.6, 0, 1), m = (j * n + i) * 4; d.data[m] = d.data[m + 1] = d.data[m + 2] = g; d.data[m + 3] = 255; } x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }

function gunIsigi(saat, biy) { /* saate göre renkler */
  const a = (saat - 6) / 12 * Math.PI, gun = Math.sin(a), g = sinir(gun, 0, 1), alaca = yumusak(.5, .02, Math.abs(gun)) * (gun > -.25 ? 1 : 0), gece = yumusak(.05, -.25, gun), kar = biy === 'kar', col = biy === 'col', m = (x, y, t) => C3(x).lerp(C3(y), t);
  return { yon: new THREE.Vector3(Math.cos(a) * .9, Math.max(.2, Math.abs(gun) * .95 + .05), .42).normalize(), gunes: m(m(0xfff1da, 0xffa04c, alaca), 0x9db8ea, gece), siddet: lerp(lerp(2.6, 4.2, g), 1.25, gece), ust: m(m(kar ? 0x5f86b0 : col ? 0x3f7fb6 : 0x2f6cb4, 0x46568c, alaca), 0x0d1830, gece), alt: m(m(kar ? 0xc3d2de : col ? 0xe0cfa6 : 0xb6cfe0, 0xeda268, alaca), 0x26364f, gece), ton: 1 + .55 * sinir(1 - g * 2, 0, 1) * (1 - gece) + .55 * gece, ortam: lerp(lerp(1.05, 1.15, g), 1.5, gece) + .75 * alaca, bulut: kar ? .85 : col ? .12 : .45, gece, g };
}
