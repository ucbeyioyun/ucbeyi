/* Uçbeyi · veri: beylikler, yerler, askerler, eşyalar, mallar ve arazi */
'use strict';
const sinir = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const yumusak = (a, b, x) => { const t = sinir((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const uz = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const rast = (a, b) => a + Math.random() * (b - a);
const rastTam = (a, b) => Math.floor(rast(a, b + 1));
const sec = d => d[Math.floor(Math.random() * d.length)];
const kacis = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- beylikler ---------- */
const BEYLIK = {
  kuz: { ad: 'Kuzgunoğulları', kisa: 'Kuzgun', renk: 0x3d608f, koyu: '#2f5fa8', tanim: 'Karlı kuzey yaylaları. Baltalı, inatçı yayalar.' },
  dem: { ad: 'Demirhanoğulları', kisa: 'Demirhan', renk: 0x9c382e, koyu: '#c23a2e', tanim: 'Yeşil batı ovaları. Zırhlı cebeliler, sağlam saf.' },
  boz: { ad: 'Akbozoğulları', kisa: 'Akboz', renk: 0x2f8a80, koyu: '#1c9d94', tanim: 'Doğu bozkırı. Atlı okçuların obaları.' },
  sah: { ad: 'Sarıkum Beyliği', kisa: 'Sarıkum', renk: 0xc4923a, koyu: '#d99a17', tanim: 'Sıcak güney. Çevik kargıcı, keskin okçu.' },
  ben: { ad: 'Senin Beyliğin', kisa: 'Beyliğin', renk: 0x6e4a86, koyu: '#9a5bc0', tanim: '' },
  esk: { ad: 'Haydutlar', kisa: 'Haydut', renk: 0x4c4238, koyu: '#8a7a68', tanim: '' }
};
const ANA_BEYLIK = ['kuz', 'dem', 'boz', 'sah'];

/* ---------- yerleşimler: s şehir, k kale, y köy ---------- */
const YERLER = [
  ['karacam', 'Karaçam', 's', 'kuz', -20, -68], ['ayazkent', 'Ayazkent', 's', 'kuz', 30, -62],
  ['demirkapi', 'Demirkapı', 's', 'dem', -66, -18], ['gulhisar', 'Gülhisar', 's', 'dem', -48, 24],
  ['akotag', 'Akotağ', 's', 'boz', 64, -14], ['yelbasi', 'Yelbaşı', 's', 'boz', 50, 26],
  ['sarikum', 'Sarıkum', 's', 'sah', -10, 70], ['hurmali', 'Hurmalı', 's', 'sah', 34, 64],
  ['kuzgunini', 'Kuzgunini', 'k', 'kuz', -50, -56], ['kartalkaya', 'Kartalkaya', 'k', 'kuz', 5, -42],
  ['tasbilek', 'Taşbilek', 'k', 'dem', -76, 8], ['gozcu', 'Gözcü Hisarı', 'k', 'dem', -30, -14],
  ['doruk', 'Doruk Kalesi', 'k', 'boz', 38, -28], ['ruzgarli', 'Rüzgârlı Hisar', 'k', 'boz', 76, 12],
  ['colgozu', 'Çölgözü', 'k', 'sah', -40, 54], ['kizilburc', 'Kızılburç', 'k', 'sah', 14, 42],
  ['camlibel', 'Çamlıbel', 'y', 'kuz', -36, -74, 'odun'], ['kurtdere', 'Kurtderesi', 'y', 'kuz', -4, -62, 'kurk'],
  ['sisli', 'Sisli', 'y', 'kuz', 12, -74, 'balik'], ['ayazli', 'Ayazlı', 'y', 'kuz', 46, -68, 'kurk'], ['tuzla', 'Tuzla', 'y', 'kuz', 20, -48, 'tuz'],
  ['bagyolu', 'Bağyolu', 'y', 'dem', -58, 4, 'tahil'], ['degirmen', 'Değirmenci', 'y', 'dem', -34, 10, 'tahil'],
  ['ocakli', 'Ocaklı', 'y', 'dem', -52, -30, 'demir'], ['kuyubasi', 'Kuyubaşı', 'y', 'dem', -80, -10, 'kumas'], ['pinarli', 'Pınarlı', 'y', 'dem', -64, 34, 'et'],
  ['kisrak', 'Kısrakpınar', 'y', 'boz', 52, -4, 'et'], ['otlukbel', 'Otlukbel', 'y', 'boz', 80, -26, 'et'],
  ['cayirli', 'Çayırlı', 'y', 'boz', 62, 12, 'kumas'], ['gokce', 'Gökçe', 'y', 'boz', 36, 8, 'tahil'], ['demirci', 'Demirciler', 'y', 'boz', 52, -36, 'demir'],
  ['serap', 'Serap', 'y', 'sah', 6, 80, 'baharat'], ['vaha', 'Vaha', 'y', 'sah', -26, 62, 'hurma'],
  ['kumluca', 'Kumluca', 'y', 'sah', 22, 76, 'tuz'], ['zeytin', 'Zeytinli', 'y', 'sah', 24, 52, 'yag'], ['kervan', 'Kervankıran', 'y', 'sah', -10, 50, 'baharat'],
  ['yaylacik', 'Yaylacık', 'b', 'kuz', -28, -44], ['taskopru', 'Taşköprü', 'b', 'dem', -46, -6], ['kumbetli', 'Kümbetli', 'b', 'boz', 34, -8], ['hanonu', 'Hanönü', 'b', 'sah', -25, 42]
].map(a => ({ id: a[0], ad: a[1], tur: a[2], f0: a[3], x: a[4], z: a[5], uret: a[6] || null }));
const YER = Object.fromEntries(YERLER.map(y => [y.id, y]));
const SAHLAR = YERLER.filter(y => y.tur !== 'y');
const IKINCIL = { camlibel: 'yun', kurtdere: 'yun', ayazli: 'deri', bagyolu: 'zeytin', degirmen: 'yun', pinarli: 'zeytin', kuyubasi: 'yun', kisrak: 'yun', otlukbel: 'deri', cayirli: 'yun', gokce: 'zeytin', vaha: 'zeytin', zeytin: 'zeytin', serap: 'hurma', kervan: 'deri' };
YERLER.forEach(y => { y.uret2 = IKINCIL[y.id] || null; });
YERLER.forEach(y => { if (y.tur === 'y') y.bagli = SAHLAR.filter(s => s.f0 === y.f0 && s.tur !== 'b').sort((a, b) => uz(a.x, a.z, y.x, y.z) - uz(b.x, b.z, y.x, y.z))[0].id; });
const TURAD = { s: 'Şehir', k: 'Kale', y: 'Köy', b: 'Kasaba' };

/* ---------- beyler ---------- */
const BEYLER = [
  ['kuz', 'Kuzgun Bey', 1], ['kuz', 'Aybars Bey', 0], ['kuz', 'Gökçen Hatun', 0], ['kuz', 'Börü Bey', 0],
  ['dem', 'Demirhan Bey', 1], ['dem', 'Nilüfer Hatun', 0], ['dem', 'Yahşi Bey', 0], ['dem', 'Kara Murat Bey', 0],
  ['boz', 'Akboz Bey', 1], ['boz', 'Kürşad Bey', 0], ['boz', 'Umay Hatun', 0], ['boz', 'Tonga Bey', 0],
  ['sah', 'Nasır Bey', 1], ['sah', 'Zübeyde Hatun', 0], ['sah', 'Selim Bey', 0], ['sah', 'Harun Bey', 0]
].map((b, i) => ({ id: 'b' + i, f: b[0], ad: b[1], bas: b[2] }));
const BEY = Object.fromEntries(BEYLER.map(b => [b.id, b]));

/* ---------- askerler ----------
   tür: y kılıç/kalkan, m mızrak, o okçu, s süvari, k atlı okçu */
const DAL = { 1: ['2a', '2b'], '2a': ['3a', '3s'], '2b': ['3b'], '3a': ['4a'], '3s': ['4s'], '3b': ['4b'], '4a': ['5a'], '4s': ['5s'], '3k': ['4k'], '4k': ['5k'] };
const ASKERTABLO = {
  kuz: { 1: ['Dağlı Genç', 'y'], '2a': ['Baltacı', 'y'], '2b': ['Tuzakçı', 'o'], '3a': ['Kalkanlı Baltacı', 'y'], '3s': ['Kar Atlısı', 's'], '3b': ['Kar Avcısı', 'o'], '4a': ['Ayı Postlu', 'y'], '4s': ['Kuzgun Atlısı', 's'], '4b': ['Kartalgöz', 'o'], '5a': ['Kuzgun Muhafızı', 'y'], '5s': ['Yurt Koruyucusu', 's'] },
  dem: { 1: ['Rençber', 'm'], '2a': ['Yaya Er', 'm'], '2b': ['Okçu Çırağı', 'o'], '3a': ['Kalkanlı Yaya', 'm'], '3s': ['Atlı Er', 's'], '3b': ['Genç Kemankeş', 'o'], '4a': ['Kıdemli Yaya', 'y'], '4s': ['Cebeli', 's'], '4b': ['Kemankeş', 'o'], '5a': ['Demir Muhafız', 'y'], '5s': ['Has Cebeli', 's'] },
  boz: { 1: ['Obalı Genç', 'y'], '2a': ['Bozkır Eri', 'm'], '2b': ['Avcı', 'o'], '3a': ['Kargılı', 'm'], '3s': ['Akıncı', 's'], '3b': ['Nişancı', 'o'], '3k': ['Atlı Okçu', 'k'], '4a': ['Alp', 'y'], '4s': ['Tulgalı Atlı', 's'], '4b': ['Usta Nişancı', 'o'], '4k': ['Kartal Okçusu', 'k'], '5a': ['Otağ Alpı', 'y'], '5s': ['Bey Muhafızı', 's'], '5k': ['Gökbörü', 'k'] },
  sah: { 1: ['Çöl Yolcusu', 'm'], '2a': ['Kargıcı', 'm'], '2b': ['Taşra Okçusu', 'o'], '3a': ['Kalkanlı Kargıcı', 'm'], '3s': ['Çöl Atlısı', 's'], '3b': ['Kum Okçusu', 'o'], '4a': ['Pala Ustası', 'y'], '4s': ['Seçkin Atlı', 's'], '4b': ['Has Okçu', 'o'], '5a': ['Divan Muhafızı', 'y'], '5s': ['Çöl Yıldırımı', 's'] },
  esk: { 1: ['Haydut', 'y'], '2a': ['Yol Kesen', 'y'], '2b': ['Haydut Okçusu', 'o'], '3a': ['Azılı Haydut', 'y'], '3s': ['Atlı Haydut', 's'] }
};
const ASKER = {};
for (const f in ASKERTABLO) for (const k in ASKERTABLO[f]) {
  const [ad, tur] = ASKERTABLO[f][k], s = +k[0];
  const atli = tur === 's' || tur === 'k';
  let ust = (DAL[k] || []).slice();
  if (f === 'boz' && k === '2b') ust = ['3b', '3k'];
  ASKER[f + k] = {
    id: f + k, f, ad, tur, s, atli, ust: ust.filter(u => ASKERTABLO[f][u]).map(u => f + u),
    hp: 38 + s * 13, zirh: [0, 4, 12, 22, 34, 46][s], hasar: 15 + s * 4.2, bec: s * 17,
    ucret: [0, 1, 2, 4, 7, 11][s] + (atli ? s : 0), xp: [0, 30, 70, 150, 300, 0][s], guc: Math.pow(s + .6, 1.35) * (atli ? 1.35 : tur === 'o' ? 1.08 : 1)
  };
}
ASKER.koylu = { id: 'koylu', f: 'ben', ad: 'Köylü Milisi', tur: 'm', s: 1, atli: false, ust: [], hp: 44, zirh: 2, hasar: 15, bec: 10, ucret: 1, xp: 0, guc: 1.4 };
const TURADI = { y: 'Kılıçlı piyade', m: 'Mızraklı piyade', o: 'Okçu', s: 'Süvari', k: 'Atlı okçu' };

/* ---------- yoldaşlar ---------- */
const YOLDASLAR = [
  { id: 'y0', ad: 'Demir Usta', tur: 'y', f: 'kuz', fiyat: 600, bec: 'hekim', tanim: 'Yaraları iyi sarar. Kılıcı ağırdır.' },
  { id: 'y1', ad: 'Alçin', tur: 'k', f: 'boz', fiyat: 900, bec: 'yay', tanim: 'Dörtnala giderken yüzüğün içinden ok geçirir.' },
  { id: 'y2', ad: 'Yusuf Reis', tur: 'y', f: 'sah', fiyat: 700, bec: 'ticaret', tanim: 'Eski kervancı. Pazarlıkta usta.' },
  { id: 'y3', ad: 'Gülçiçek', tur: 'y', f: 'dem', fiyat: 850, bec: 'taktik', tanim: 'Üç kuşatmadan sağ çıktı.' },
  { id: 'y4', ad: 'Tekin', tur: 's', f: 'boz', fiyat: 1000, bec: 'binici', tanim: 'Atı ondan, o atından hızlı.' },
  { id: 'y5', ad: 'Zeliha', tur: 'o', f: 'dem', fiyat: 750, bec: 'idare', tanim: 'Kileri tutumlu tutar, orduyu doyurur.' }
];
const YOLDAS = Object.fromEntries(YOLDASLAR.map(y => [y.id, y]));

/* ---------- eşyalar ---------- */
const YUVA = { silah: 'Kılıç', mizrak: 'Mızrak', yay: 'Yay', kalkan: 'Kalkan', kask: 'Başlık', zirh: 'Zırh', at: 'At' };
const ESYA = {};
[
  ['silah', 1, 'Paslı Kılıç', 24, 60, 'kilic'], ['silah', 2, 'Köy İşi Balta', 29, 260, 'balta'], ['silah', 3, 'Eğri Kılıç', 34, 900, 'pala'], ['silah', 4, 'Çelik Kılıç', 40, 2600, 'kilic'], ['silah', 5, 'Uçbeyi Kılıcı', 48, 7500, 'pala'],
  ['mizrak', 1, 'Sivri Sırık', 22, 50, 'mizrak'], ['mizrak', 2, 'Av Mızrağı', 27, 240, 'mizrak'], ['mizrak', 3, 'Kargı', 32, 850, 'mizrak'], ['mizrak', 4, 'Süvari Mızrağı', 38, 2400, 'mizrak'], ['mizrak', 5, 'Sancak Mızrağı', 45, 7000, 'mizrak'],
  ['yay', 1, 'Av Yayı', 22, 80, 'yay'], ['yay', 2, 'Meşe Yay', 27, 300, 'yay'], ['yay', 3, 'Boynuzlu Yay', 33, 1000, 'yay'], ['yay', 4, 'Bozkır Yayı', 40, 2900, 'yay'], ['yay', 5, 'Gökkuşağı Yayı', 48, 8000, 'yay'],
  ['kalkan', 1, 'Tahta Kalkan', 70, 50, 'yuvarlak'], ['kalkan', 2, 'Deri Kalkan', 110, 220, 'yuvarlak'], ['kalkan', 3, 'Demir Göbekli Kalkan', 170, 800, 'yuvarlak'], ['kalkan', 4, 'Damla Kalkan', 240, 2200, 'damla'], ['kalkan', 5, 'Beylik Kalkanı', 330, 6000, 'damla'],
  ['kask', 1, 'Keçe Börk', 3, 40, 0], ['kask', 2, 'Kürklü Börk', 6, 200, 0], ['kask', 3, 'Sivri Tulga', 11, 850, 1], ['kask', 4, 'Zincirli Tulga', 16, 2400, 2], ['kask', 5, 'Tuğlu Tulga', 22, 6800, 2],
  ['zirh', 1, 'Keten Entari', 4, 50, 0], ['zirh', 2, 'Deri Yelek', 10, 320, 1], ['zirh', 3, 'Örme Zırh', 19, 1300, 1], ['zirh', 4, 'Pullu Zırh', 29, 3900, 2], ['zirh', 5, 'Uçbeyi Zırhı', 40, 11000, 2],
  ['at', 1, 'Yük Beygiri', 9.5, 150, 0x7a5a3c], ['at', 2, 'Binek Atı', 11, 500, 0x5a3420], ['at', 3, 'Bozkır Atı', 12.4, 1500, 0x9a8468], ['at', 4, 'Savaş Atı', 13.2, 4000, 0x2a2320], ['at', 5, 'Akboz At', 14.4, 10500, 0xd8d2c6]
].forEach(e => { ESYA[e[0] + e[1]] = { id: e[0] + e[1], yuva: e[0], s: e[1], ad: e[2], deger: e[3], fiyat: e[4], model: e[5] }; });
const ESYABIRIM = { silah: 'hasar', mizrak: 'hasar', yay: 'hasar', kalkan: 'dayanım', kask: 'zırh', zirh: 'zırh', at: 'hız' };

/* ---------- mallar ---------- */
const MAL = {
  tahil: { ad: 'Tahıl', fiyat: 12, yem: 1 }, balik: { ad: 'Balık', fiyat: 18, yem: 1 }, et: { ad: 'Et', fiyat: 26, yem: 1 }, hurma: { ad: 'Hurma', fiyat: 22, yem: 1 },
  odun: { ad: 'Kereste', fiyat: 28 }, tuz: { ad: 'Tuz', fiyat: 40 }, yag: { ad: 'Zeytinyağı', fiyat: 62 }, kumas: { ad: 'Kumaş', fiyat: 78 },
  demir: { ad: 'Demir', fiyat: 95 }, kurk: { ad: 'Kürk', fiyat: 130 }, baharat: { ad: 'Baharat', fiyat: 165 },
  yun: { ad: 'Yün', fiyat: 34 }, zeytin: { ad: 'Zeytin', fiyat: 24 }, alet: { ad: 'Demir alet', fiyat: 150 }, deri: { ad: 'Deri', fiyat: 58 }
};
const MALLAR = Object.keys(MAL);

/* ---------- beceriler ---------- */
const BECERI = {
  tek: ['Kılıç', 'Kılıç ve balta hasarı'], mizrak: ['Mızrak', 'Mızrak hasarı, at üstü hücum'], yay: ['Okçuluk', 'Ok hasarı ve isabet'],
  binici: ['Binicilik', 'At hızı ve dayanımı'], atlet: ['Atletizm', 'Koşu hızı ve can'], lider: ['Liderlik', 'Ordu sınırı ve moral'],
  taktik: ['Taktik', 'Asker gönderince daha az kayıp'], ticaret: ['Ticaret', 'Daha iyi alım satım fiyatı'], idare: ['İdare', 'Ordu sınırı, az yemek'], hekim: ['Hekimlik', 'Hızlı iyileşme, az ölüm']
};
const GECMIS = [
  { id: 'akinci', ad: 'Sınır akıncısının çocuğu', tanim: 'At üstünde büyüdün.', bec: { binici: 20, mizrak: 12, tek: 8 }, ekip: { at: 'at2' }, altin: 500 },
  { id: 'avci', ad: 'Dağ avcısı', tanim: 'Yayın elinden düşmedi.', bec: { yay: 24, atlet: 14 }, ekip: { yay: 'yay2' }, altin: 500 },
  { id: 'tuccar', ad: 'Kervancı ailesinden', tanim: 'Pazarlık kanında var.', bec: { ticaret: 24, idare: 12 }, ekip: {}, altin: 1500 },
  { id: 'asker', ad: 'Emekli askerin torunu', tanim: 'Saf düzenini ezbere bilirsin.', bec: { tek: 18, lider: 12, taktik: 10 }, ekip: { zirh: 'zirh2', kalkan: 'kalkan2' }, altin: 500 }
];
const SAN_ESIK = [0, 40, 120, 280, 550, 1000];

/* ---------- arazi ---------- */
function karma(ix, iz, s) { let h = (Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(s, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function gurultu(x, z, s) {
  const ix = Math.floor(x), iz = Math.floor(z); let fx = x - ix, fz = z - iz;
  fx = fx * fx * (3 - 2 * fx); fz = fz * fz * (3 - 2 * fz);
  return lerp(lerp(karma(ix, iz, s), karma(ix + 1, iz, s), fx), lerp(karma(ix, iz + 1, s), karma(ix + 1, iz + 1, s), fx), fz);
}
function fbm(x, z, s, o) { let t = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { t += a * gurultu(x, z, s + i); n += a; a *= .5; x = x * 2.03 + 11.7; z = z * 2.03 + 5.3; } return t / n; }
const HB = 104, HN = 209; /* harita yarı boyu ve ızgara */
function hamYukseklik(x, z) {
  const kenar = 90 + fbm(x / 19, z / 19, 3, 3) * 20;
  const kara = yumusak(1.03, .9, Math.pow(Math.pow(Math.abs(x), 3) + Math.pow(Math.abs(z), 3), 1 / 3) / kenar);
  const taban = .8 + fbm(x / 20, z / 20, 11, 4) * 2.4;
  const r = 1 - Math.abs(2 * fbm(x / 30, z / 30, 23, 4) - 1);
  const dag = Math.pow(yumusak(.8, 1, r), 1.4) * 11 * yumusak(.42, .6, fbm(x / 38, z / 38, 31, 2)) * (.7 + .6 * gurultu(x / 3.1, z / 3.1, 41));
  let h = lerp(-3.2, taban + dag, kara);
  h = lerp(h, -2.2, yumusak(13, 8.5, Math.hypot(x - 2, (z - 6) * 1.25) + fbm(x / 6, z / 6, 51, 2) * 3));
  for (const y of YERLER) { const d = uz(x, z, y.x, y.z); if (d < 9.5) h = lerp(h, y.tur === 'k' ? 2.3 : 1.35, yumusak(9.5, 4.2, d)); }
  return h;
}
const YUK = new Float32Array(HN * HN);
for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) YUK[j * HN + i] = hamYukseklik(i - HB, j - HB);
function yukseklik(x, z) {
  const fx = sinir(x + HB, 0, HN - 1.001), fz = sinir(z + HB, 0, HN - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * HN + i;
  return lerp(lerp(YUK[k], YUK[k + 1], u), lerp(YUK[k + HN], YUK[k + HN + 1], u), v);
}
function iklim(x, z) { /* kar, çöl, bozkır ağırlığı */
  const n = (fbm(x / 16, z / 16, 61, 3) - .5) * 26;
  return { kar: yumusak(-40, -56, z + n), col: yumusak(36, 52, z + n), boz: yumusak(26, 46, x + n) * (1 - yumusak(36, 50, z + n)) };
}
function biyom(x, z) { const i = iklim(x, z); return i.kar > .5 ? 'kar' : i.col > .5 ? 'col' : i.boz > .5 ? 'bozkir' : 'cayir'; }
function ormanlik(x, z) { const i = iklim(x, z); return fbm(x / 13, z / 13, 71, 3) * (1 - i.col * .75) * (1 - i.boz * .45); }

/* geçiş ızgarası ve yol bulma */
const GN = 105;
const GEC = new Float32Array(GN * GN);
for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) {
  const x = i * 2 - HB, z = j * 2 - HB, h = yukseklik(x, z);
  const e = Math.abs(yukseklik(x + 1, z) - yukseklik(x - 1, z)) + Math.abs(yukseklik(x, z + 1) - yukseklik(x, z - 1));
  GEC[j * GN + i] = h < .12 || h > 7 ? 0 : 1 + e * .5 + (ormanlik(x, z) > .56 ? .35 : 0);
}
const gidilir = (x, z) => { const i = Math.round((x + HB) / 2), j = Math.round((z + HB) / 2); return i > 0 && j > 0 && i < GN - 1 && j < GN - 1 ? GEC[j * GN + i] : 0; };
function duzGider(ax, az, bx, bz) { const d = uz(ax, az, bx, bz), n = Math.ceil(d / .9); for (let k = 1; k <= n; k++) if (!gidilir(lerp(ax, bx, k / n), lerp(az, bz, k / n))) return false; return true; }
function enYakinGecit(x, z) {
  if (gidilir(x, z)) return [x, z];
  for (let r = 2; r < 60; r += 2) for (let a = 0; a < 16; a++) { const nx = x + Math.cos(a / 8 * Math.PI) * r, nz = z + Math.sin(a / 8 * Math.PI) * r; if (gidilir(nx, nz)) return [nx, nz]; }
  return [x, z];
}
const _g = new Float32Array(GN * GN), _p = new Int32Array(GN * GN), _k = new Int32Array(GN * GN); let _tur = 0;
function yolBul(ax, az, bx, bz) {
  [ax, az] = enYakinGecit(ax, az);[bx, bz] = enYakinGecit(bx, bz);
  if (duzGider(ax, az, bx, bz)) return [[bx, bz]];
  const si = Math.round((ax + HB) / 2) + Math.round((az + HB) / 2) * GN, hi = Math.round((bx + HB) / 2) + Math.round((bz + HB) / 2) * GN, hx = hi % GN, hy = (hi / GN) | 0;
  _tur++; const yig = [[0, si]]; _g[si] = 0; _p[si] = -1; _k[si] = _tur; let bul = -1, guv = 0;
  const it = e => { yig.push(e); let i = yig.length - 1; while (i) { const p = (i - 1) >> 1; if (yig[p][0] <= yig[i][0]) break;[yig[p], yig[i]] = [yig[i], yig[p]]; i = p; } };
  const cek = () => { const t = yig[0], s = yig.pop(); if (yig.length) { yig[0] = s; let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= yig.length) break; if (c + 1 < yig.length && yig[c + 1][0] < yig[c][0]) c++; if (yig[i][0] <= yig[c][0]) break;[yig[c], yig[i]] = [yig[i], yig[c]]; i = c; } } return t; };
  while (yig.length && guv++ < 12000) {
    const [f, n] = cek(); if (n === hi) { bul = n; break; }
    const x = n % GN, y = (n / GN) | 0;
    if (f > _g[n] + Math.hypot(x - hx, y - hy) + .01) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx < 1 || ny < 1 || nx >= GN - 1 || ny >= GN - 1) continue;
      const m = ny * GN + nx, c = GEC[m]; if (!c) continue; if (dx && dy && (!GEC[y * GN + nx] || !GEC[ny * GN + x])) continue;
      const g = _g[n] + c * (dx && dy ? 1.414 : 1);
      if (_k[m] !== _tur || g < _g[m] - 1e-4) { _k[m] = _tur; _g[m] = g; _p[m] = n; it([g + Math.hypot(nx - hx, ny - hy), m]); }
    }
  }
  if (bul < 0) return null;
  const nok = []; for (let n = bul; n >= 0; n = _p[n]) nok.push([(n % GN) * 2 - HB, ((n / GN) | 0) * 2 - HB]); nok.reverse(); nok[nok.length - 1] = [bx, bz];
  const yol = []; let cx = ax, cz = az, i = 0;
  while (i < nok.length) { let j = Math.min(nok.length - 1, i + 14); while (j > i && !duzGider(cx, cz, nok[j][0], nok[j][1])) j--; yol.push(nok[j]);[cx, cz] = nok[j]; i = j + 1; }
  return yol;
}
