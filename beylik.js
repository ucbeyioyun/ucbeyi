/* Uçbeyi · beylik sistemleri: kayıt yükseltme, yetenekler, halk, atölye, kervan, aile, gaziler, hava, diplomasi */
'use strict';
const SEMA = 3;

/* ---------- yetenek ağacı: her basamakta iki yoldan biri seçilir. Etkilerin hepsi etki() ile hesaba girer ---------- */
const YETENEK = {
  tek: [[25, ['Keskin ağız', 'Kılıç hasarı yüzde 10 artar', 'kesik', .1], ['Çevik bilek', 'Savurma yüzde 12 hızlanır', 'savur', .12]], [50, ['Siper ustası', 'Tam zamanında blok süresi uzar', 'tam', .12], ['Kalkan kıran', 'Kılıcın kalkana iki kat işler', 'kirar', 1]], [75, ['Usta kılıç', 'Kılıç hasarı yüzde 18 artar', 'kesik', .18], ['Cenk eri', 'Canın 25 artar', 'can', 25]]],
  mizrak: [[25, ['Sert dürtüş', 'Mızrak hasarı yüzde 12 artar', 'durtu', .12], ['Uzun kol', 'Mızrağın yarım adım uzar', 'uzun', .5]], [50, ['Kargı hücumu', 'At üstü mızrak yüzde 20 sertleşir', 'hucum', .2], ['Süvari avcısı', 'Atlıya karşı hasar yüzde 30 artar', 'atavci', .3]], [75, ['Mızrak ustası', 'Mızrak hasarı yüzde 20 artar', 'durtu', .2], ['Saf kıran', 'Canın 25 artar', 'can', 25]]],
  yay: [[25, ['Sadak dolusu', '12 ok fazla taşırsın', 'oks', 12], ['Hızlı çekiş', 'Yayı yüzde 18 hızlı çekersin', 'ceki', .18]], [50, ['Zırh delen', 'Ok hasarı yüzde 15 artar', 'okh', .15], ['Sabit el', 'Okların yarı yarıya az sapar', 'okn', .5]], [75, ['Kemankeş', 'Ok hasarı yüzde 22 artar', 'okh', .22], ['Okçu başı', 'Okçu askerlerin yüzde 15 sert vurur', 'okcu', .15]]],
  binici: [[25, ['Hafif dizgin', 'Atın yüzde 7 hızlanır', 'athiz', .07], ['Sağlam at', 'Atının canı 50 artar', 'atcan', 50]], [50, ['Ulak yolu', 'Haritada yüzde 6 hızlanırsın', 'hiz', .06], ['Süvari kolu', 'Atlı askerlerin yüzde 12 sert vurur', 'suvari', .12]], [75, ['Rüzgâr gibi', 'Atın yüzde 10 hızlanır', 'athiz', .1], ['Çiğneyip geç', 'Atınla çarpma iki kat acıtır', 'cigne', 1]]],
  atlet: [[25, ['Tez ayak', 'Yaya hızın yüzde 8 artar', 'kosu', .08], ['Dayanıklı', 'Canın 20 artar', 'can', 20]], [50, ['Yaya yürüyüşü', 'Haritada yüzde 5 hızlanırsın', 'hiz', .05], ['Kalın deri', 'Zırhın 6 artar', 'zirh', 6]], [75, ['Pehlivan', 'Canın 35 artar', 'can', 35], ['Çelik beden', 'Zırhın 10 artar', 'zirh', 10]]],
  lider: [[25, ['Güven veren', 'Moral 6 artar', 'moral', 6], ['Geniş oba', 'Ordu sınırı 10 artar', 'ordu', 10]], [50, ['Talim düzeni', 'Asker yüzde 25 hızlı gelişir', 'xp', .25], ['Ağır el', 'Ordunun maaşı yüzde 10 azalır', 'ucret', .1]], [75, ['Uçbeyi sancağı', 'Ordu sınırı 20 artar', 'ordu', 20], ['Efsane', 'Moral 12 artar', 'moral', 12]]],
  taktik: [[25, ['Keşif', 'Haritada daha uzağı görürsün', 'gorus', 9], ['Saha gözü', 'Asker gönderince yüzde 8 güçlüsün', 'oto', .08]], [50, ['Kuşatmacı', 'Kuşatma hazırlığı yüzde 30 kısalır', 'kusat', .3], ['Düzenli çekilme', 'Geri çekilirken yarı kayıp', 'cekil', .5]], [75, ['Büyük kumandan', 'Asker gönderince yüzde 14 güçlüsün', 'oto', .14], ['Safların efendisi', 'Yaya askerlerin yüzde 12 sert vurur', 'yaya', .12]]],
  ticaret: [[25, ['Pazarlık', 'Alırken yüzde 4 ucuz', 'alis', .04], ['Dolu heybe', 'Yük sınırı 40 artar', 'yuk', 40]], [50, ['Kervan yolu', 'Kervanların yüzde 20 çok kazanır', 'kervan', .2], ['Esnaf dostu', 'Atölyelerin yüzde 20 çok kazanır', 'atolye', .2]], [75, ['Bezirgân', 'Satarken yüzde 7 pahalı', 'satis', .07], ['Vergi defteri', 'Toprak gelirin yüzde 12 artar', 'gelir', .12]]],
  idare: [[25, ['Tutumlu kiler', 'Yemek yüzde 15 az gider', 'yemek', .15], ['Düzenli ordu', 'Ordu sınırı 8 artar', 'ordu', 8]], [50, ['Adil düzen', 'Topraklarında halk her gün daha memnun', 'halk', .5], ['Usta başı', 'Yapılar yüzde 25 ucuzlar', 'yapi', .25]], [75, ['Divan aklı', 'Nüfuz kazancın yüzde 30 artar', 'nufuz', .3], ['Bereket', 'Toprak gelirin yüzde 15 artar', 'gelir', .15]]],
  hekim: [[25, ['Merhemci', 'Yaralar yüzde 40 hızlı iyileşir', 'iyi', .4], ['Sargıcı', 'Düşen askerin sağ kalma payı artar', 'yarali', .08]], [50, ['Kırık çıkık', 'Düşen askerin sağ kalma payı artar', 'yarali', .1], ['Şifalı ot', 'Savaşa en az yarı canla girersin', 'yarican', .5]], [75, ['Cerrah', 'Düşen askerin sağ kalma payı çok artar', 'yarali', .15], ['Lokman', 'Yaralar iki kat hızlı iyileşir', 'iyi', 1]]]
};
let _et = null, _etK = '';
function etki(k) { if (!S || !S.perk) return 0; const a = JSON.stringify(S.perk); if (a !== _etK) { _etK = a; _et = {}; for (const id in S.perk) { const [b, i] = id.split('.'), q = YETENEK[b] && YETENEK[b][+i]; if (!q) continue; const y = q[S.perk[id]]; if (y) _et[y[2]] = (_et[y[2]] || 0) + y[3]; } } return (_et[k] || 0) + yolEtki(k); }
const perkBos = () => S && S.perk ? Object.keys(YETENEK).reduce((t, b) => t + YETENEK[b].filter((q, i) => S.bec[b] >= q[0] && !S.perk[b + '.' + i]).length, 0) : 0;
function perkSec(b, i, y) { const q = YETENEK[b] && YETENEK[b][i]; if (!q || S.perk[b + '.' + i] || S.bec[b] < q[0] || (y !== 1 && y !== 2)) return false; S.perk[b + '.' + i] = y; return true; }

/* ---------- kişiler ---------- */
const YD = id => YOLDAS[id] || (S && S.kisi && S.kisi[id]) || { id, ad: 'Yoldaş', tur: 'y', f: 'dem', bec: 'tek', tanim: '' };
const SOYLU = [
  { id: 's0', f: 'kuz', ad: 'Ayperi Hatun', kadin: 1, yas: 23, huy: 'cesaret', bec: 'yay', tur: 'o' }, { id: 's1', f: 'kuz', ad: 'Alparslan Bey', kadin: 0, yas: 26, huy: 'soz', bec: 'taktik', tur: 'y' },
  { id: 's2', f: 'dem', ad: 'Gülbahar Hatun', kadin: 1, yas: 24, huy: 'bilgi', bec: 'idare', tur: 'y' }, { id: 's3', f: 'dem', ad: 'Orhun Bey', kadin: 0, yas: 27, huy: 'cesaret', bec: 'tek', tur: 's' },
  { id: 's4', f: 'boz', ad: 'Selcen Hatun', kadin: 1, yas: 22, huy: 'cesaret', bec: 'binici', tur: 'k' }, { id: 's5', f: 'boz', ad: 'Bamsı Bey', kadin: 0, yas: 25, huy: 'soz', bec: 'mizrak', tur: 's' },
  { id: 's6', f: 'sah', ad: 'Mihriban Hatun', kadin: 1, yas: 25, huy: 'bilgi', bec: 'hekim', tur: 'o' }, { id: 's7', f: 'sah', ad: 'Yakup Bey', kadin: 0, yas: 28, huy: 'bilgi', bec: 'ticaret', tur: 'y' }
];
const HUY = { cesaret: ['cenk hikâyelerine', 'Meydandaki bir cengi anlat'], bilgi: ['şiire ve kitaba', 'Okuduğun bir beyti paylaş'], soz: ['dürüst söze', 'Niyetini açıkça söyle'] };
const ADLAR = [['Ömer', 'Yunus', 'Halil', 'Mustafa', 'İdris', 'Bekir', 'Davut', 'Kasım', 'Musa', 'Şaban', 'Hamza', 'Veli', 'Sinan', 'İlyas', 'Durmuş', 'Osman'], ['Fatma', 'Zeynep', 'Hatice', 'Elif', 'Emine', 'Döne', 'Sultan', 'Gülsüm', 'Meryem', 'Esma', 'Şerife', 'Hanife']];
const MESLEK = { s: ['Tüccarbaşı', 'Ahi ustası', 'Mahalle kethüdası'], b: ['Lonca ustası', 'Kasaba kethüdası'], k: ['Dizdar'], y: ['Köy ihtiyarı', 'Çiftlik ağası'] };
function ilerigelen(id) { const y = YER[id], n = YERLER.indexOf(y); return MESLEK[y.tur].map((m, i) => { const k = y.tur !== 'k' && karma(n, i, 91) < .3 ? 1 : 0, a = ADLAR[k]; return { no: i, ad: a[Math.floor(karma(n, i, 92) * a.length)] + (k ? ' Hatun' : m === 'Dizdar' ? ' Ağa' : ' Usta'), kadin: k, meslek: m }; }); }

/* ---------- kayıt yükseltme: hiçbir eski alan silinmez, eksikler eklenir ---------- */
function yukselt(s) {
  if (!s) return s; const eski = !(s.sema >= 2); const ek = (o, k, v) => { if (o[k] == null) o[k] = v; };
  ek(s, 'perk', {}); ek(s, 'itibar', 0); ek(s, 'gazi', []); ek(s, 'kisi', {}); ek(s, 'haz', {}); ek(s, 'gec', {}); ek(s, 'neden', {}); ek(s, 'vas', {}); ek(s, 'aile', { es: null, kur: {}, cocuk: [], sonG: {} }); ek(s, 'ittifak', {}); ek(s, 'ates', {}); ek(s, 'savasG', {}); ek(s, 'atolye', {}); ek(s, 'hava', { tip: 'acik', son: 0 }); ek(s, 'defter', []); ek(s, 'sefer', {}); ek(s, 'tutsak', {}); ek(s, 'yaslar', { bas: s.gun }); ek(s, 'gorevG', {}); ek(s, 'is', {}); ek(s, 'gelenG', {}); ek(s, 'beyIlis', {}); ek(s, 'bx', {}); ek(s, 'ilis', {}); ANA_BEYLIK.forEach(f => ek(s.ilis, f, 0)); s.yol = s.yol || [];
  /* 4.0: kariyer, seçimli görevler, sarraf */ ek(s, 'mly', {}); ek(s, 'emanet', 0); ek(s, 'bile', 0); ek(s, 'berk', 0); ek(s, 'hik', { akt: [], bit: {}, kuy: [], not: [], son: {}, yolG: 0 }); if (!s.yolP) { s.yolP = { savasci: 0, tuccar: Math.round((s.birlik || []).reduce((t, b) => t + (b.sahip === 'ben' ? b.top || 0 : 0), 0) + Object.values(s.atolye).reduce((t, a) => t + Math.max(0, a.top || 0), 0)), parali: s.rol === 1 ? 5 : 0, bey: Object.values(s.yer || {}).filter(d => d.bey === 'ben').length * 8 }; s.yolE = {}; const o = S; S = s; for (const k in KARIYER) s.yolE[k] = yolRutbe(k); S = o; }
  for (const y of YERLER) {
    if (!s.yer[y.id]) { const l = BEYLER.filter(b => b.f === y.f0); s.yer[y.id] = { f: y.f0, bey: y.tur === 'y' ? null : l[YERLER.indexOf(y) % 4].id, mil: y.tur === 'b' ? rastOrdu(y.f0, 34, .3) : [], refah: rastTam(42, 62), acemi: [4, 1], ilis: 0, yagma: 0, bina: { sur: 1, pazar: 0, kisla: 0 }, stok: {} }; }
    const d = s.yer[y.id]; ek(d, 'halk', 62); ek(d, 'vergi', 1); ek(d, 'vali', null); ek(d, 'insa', null); ek(d, 'gi', {}); ek(d.bina, 'ambar', 0); ek(d.bina, 'imaret', 0); if (y.tur !== 'k') for (const m of MALLAR) if (d.stok[m] == null) d.stok[m] = Math.round(stokHedef(y, m) * rast(.7, 1.2));
  }
  for (const b of s.birlik) if (b.tip === 'bey' && BEY[b.bey]) b.ad = BEY[b.bey].ad;
  if (eski) { /* başlangıç fazla sertti: ilk günlerdeki iri çeteler küçülür, oyuncunun hiçbir şeyi değişmez */
    if (s.gun < 25) for (const b of s.birlik) if (b.tip === 'haydut') { let n = b.d.reduce((t, a) => t + a.n, 0), h = 4 + (b.id.length * 7 + n) % 6; for (const a of b.d) { const k = Math.min(a.n - (a === b.d[0] ? 1 : 0), Math.max(0, n - h)); a.n -= k; n -= k; } b.d = b.d.filter(a => a.n > 0); }
    if (s.gorev) for (const g of s.gorev) s.gorevG[g.yer] = Math.floor(s.gun / 4);
  }
  s.sema = SEMA; return s;
}

/* ---------- mevsim ve hava ---------- */
const MEVSIM = ['İlkbahar', 'Yaz', 'Güz', 'Kış'], mevsim = g => Math.floor(((g || S.gun) - 1) / 21) % 4;
const HAVAAD = { acik: 'Açık', yagmur: 'Yağmurlu', kar: 'Karlı', sis: 'Sisli' };
function havaAt(x, z) { if (!S.hava || S.hava.tip === 'acik') return 'acik'; if (S.hava.tip === 'sis') return 'sis'; const b = biyom(x, z); if (b === 'col') return mevsim() === 3 ? 'yagmur' : 'acik'; return b === 'kar' || mevsim() === 3 ? 'kar' : 'yagmur'; }
function havaAdim() { const t = S.gun + S.saat / 24; if (t < S.hava.son) return; const m = mevsim(), r = Math.random(), y = [.32, .1, .36, .42][m]; S.hava = { tip: r < y ? 'yagis' : r < y + .1 ? 'sis' : 'acik', son: t + rast(.4, r < y ? .9 : 1.8) }; }
const yildaGun = 84, yasHesap = d => Math.floor((S.gun - d) / 8);

/* ---------- yollar ---------- */
const YOLAG = (() => { const l = [], v = new Set(), ek = (a, b) => { const k = [a.id, b.id].sort().join(); if (v.has(k)) return; v.add(k); l.push([a, b]); }; YERLER.forEach(y => { if (y.bagli) ek(y, YER[y.bagli]); }); SAHLAR.forEach(y => SAHLAR.filter(q => q !== y).sort((a, b) => uz(a.x, a.z, y.x, y.z) - uz(b.x, b.z, y.x, y.z)).slice(0, 2).forEach(q => ek(y, q))); return l; })();
const YOLGRID = new Uint8Array(HN * HN); let YOLLAR = null;
function yollariKur() {
  if (YOLLAR) return YOLLAR; YOLLAR = [];
  for (const [a, b] of YOLAG) { const y = yolBul(a.x, a.z, b.x, b.z); if (!y) continue; const n = [[a.x, a.z], ...y], p = []; for (let i = 0; i < n.length - 1; i++) { const q = [n[Math.max(0, i - 1)], n[i], n[i + 1], n[Math.min(n.length - 1, i + 2)]], u = Math.max(2, Math.ceil(uz(...n[i], ...n[i + 1]) / .8)); for (let k = 0; k < u; k++) { const t = k / u, c = j => { const [e, f, g, h] = q.map(w => w[j]); return .5 * (2 * f + (g - e) * t + (2 * e - 5 * f + 4 * g - h) * t * t + (3 * f - e - 3 * g + h) * t * t * t) * .5 + lerp(f, g, t) * .5; }; const s = p.length; p.push([c(0) + Math.sin(s * .5) * .12, c(1) + Math.cos(s * .37) * .12]); } } p.push([b.x, b.z]); p.ana = a.tur !== 'y' && b.tur !== 'y'; YOLLAR.push(p); for (const [x, z] of p) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const X = Math.round(x + HB) + i, Z = Math.round(z + HB) + j; if (X >= 0 && Z >= 0 && X < HN && Z < HN) YOLGRID[Z * HN + X] = 1; } } return YOLLAR;
}
const yolda = (x, z) => { yollariKur(); return !!YOLGRID[Math.round(z + HB) * HN + Math.round(x + HB)]; };

/* ---------- defter ---------- */
function defterYaz(ad, n) { if (!n) return; const d = S.defter, g = d[0] && d[0].g === S.gun ? d[0] : (d.unshift({ g: S.gun, k: {} }), d[0]); g.k[ad] = Math.round((g.k[ad] || 0) + n); if (d.length > 8) d.length = 8; }

/* ---------- atölyeler ---------- */
const ATOLYE = { dokuma: { ad: 'Dokumahane', g: 'yun', c: 'kumas', fiyat: 2200 }, yag: { ad: 'Yağhane', g: 'zeytin', c: 'yag', fiyat: 1800 }, demirhane: { ad: 'Demirhane', g: 'demir', c: 'alet', fiyat: 2600 }, tabak: { ad: 'Tabakhane', g: 'et', c: 'deri', fiyat: 1600 } };
const atolyeSinir = () => 1 + kademe();
const atolyeKazanc = (id, t) => { const a = ATOLYE[t]; return Math.round((malFiyat(id, a.c) * .94 - malFiyat(id, a.g) * 1.04) * 1.6 * (1 + etki('atolye')) - 14); };
function atolyeAl(id, t) { const a = ATOLYE[t], y = YER[id]; if (!a || S.atolye[id] || (y.tur !== 's' && y.tur !== 'b') || Object.keys(S.atolye).length >= atolyeSinir() || S.altin < a.fiyat) return false; S.altin -= a.fiyat; S.atolye[id] = { t, top: 0, son: 0 }; return true; }
function atolyeSat(id) { const a = S.atolye[id]; if (!a) return 0; const f = Math.round(ATOLYE[a.t].fiyat * .6); delete S.atolye[id]; S.altin += f; return f; }

/* ---------- kervanlar ---------- */
const KERVANF = 1500, kervanSinir = () => 1 + Math.floor(kademe() * .8) + yolKervan(), kervanlarim = () => S.birlik.filter(b => b.tip === 'kervan' && b.sahip === 'ben');
function kervanKur(id) { const y = YER[id]; if (S.altin < KERVANF || kervanlarim().length >= kervanSinir()) return false; S.altin -= KERVANF; S.birlik.push({ id: 'k' + S.sayac++, tip: 'kervan', sahip: 'ben', f: 'ben', ad: S.ad + ' kervanı', x: y.x, z: y.z, d: rastOrdu(y.f0, 20, .45), yol: [], k: 0, kasa: 900, mal: null, konum: id, top: 0 }); return true; }
function kervanVar(b, id) { /* şehirde sat, sonraki şehir için en kârlı malı al */
  const h = YER[id], st = S.yer[id]; if (b.mal) { let g = 0; for (let i = 0; i < b.mal.n; i++) { g += malFiyat(id, b.mal.m) * .95; st.stok[b.mal.m]++; } b.kasa += g; b.mal = null; }
  if (b.kasa > 1100) { const k = Math.round((b.kasa - 900) * .75 * (1 + etki('kervan'))); b.kasa = 900; b.top += k; S.altin += k; yolVer('tuccar', k); defterYaz('Kervan', k); if (k > 30) yaz(`Kervanın ${h.ad} pazarından ${k} akçe kâr getirdi.`); }
  let en = null, m = 0; for (const q of YERLER) { if ((q.tur !== 's' && q.tur !== 'b') || q.id === id || savasta('ben', S.yer[q.id].f)) continue; const u = uz(q.x, q.z, h.x, h.z); for (const c of MALLAR) { if (st.stok[c] < 6) continue; const kar = (malFiyat(q.id, c) * .85 - malFiyat(id, c) * 1.12) * Math.min(24, st.stok[c] * .6) / (u + 25); if (kar > m) { m = kar; en = [q, c]; } } }
  if (en) { let n = 0; while (n < 24 && st.stok[en[1]] > 3 && b.kasa > malFiyat(id, en[1])) { b.kasa -= malFiyat(id, en[1]); st.stok[en[1]]--; n++; } b.mal = n ? { m: en[1], n } : null; b.hedef = en[0].id; } else b.hedef = sec(YERLER.filter(q => q.tur === 's' && q.id !== id)).id; const t = YER[b.hedef]; git(b, t.x, t.z);
  if (say(b.d) < 20) ekleAsker(b.d, h.f0 + '3a', Math.min(4, 20 - say(b.d)));
}

/* ---------- halk, vergi, vali, yapı ---------- */
const VERGI = [['Hafif', .6, .7], ['Olağan', 1, 0], ['Ağır', 1.45, -1.3]];
const YAPI = { sur: ['Surlar', 'Kuşatmaya daha uzun dayanır'], pazar: ['Çarşı', 'Gelir her basamakta yüzde 25 artar'], kisla: ['Kışla', 'Daha çok gönüllü, muhafız kendi kendine yetişir'], ambar: ['Ambar', 'Refah artar, yağma daha az yakar'], imaret: ['İmaret', 'Halkın memnuniyeti artar'] };
const yapiFiyat = (id, q) => Math.round(900 * Math.pow(2, S.yer[id].bina[q]) * (YER[id].tur === 'b' ? .6 : 1) * (1 - etki('yapi')));
const yapiGun = (id, q) => 2 + S.yer[id].bina[q] * 3;
function yapiBasla(id, q) { const d = S.yer[id], f = yapiFiyat(id, q); if (d.insa || d.bina[q] >= 3 || S.altin < f || d.bey !== 'ben') return false; S.altin -= f; defterYaz('Yapı', -f); d.insa = { q, son: S.gun + yapiGun(id, q) }; return true; }
function halkDegisim(id) { const y = YER[id], d = S.yer[id], m = say(d.mil), g = y.tur === 's' ? 40 : y.tur === 'y' ? 0 : 24; const l = [['Vergi', VERGI[d.vergi][2]], ['İmaret', d.bina.imaret * .45], ['Vali', d.vali ? .55 : 0], [y.f0 === S.kultur ? 'Aynı yurt' : 'Yabancı yurt', y.f0 === S.kultur ? .25 : -.35], ['Muhafız', y.tur === 'y' ? 0 : m >= g ? .3 : -.5], ['İtibarın', sinir(S.itibar * .008, -.7, .7)], ['Yağma', d.yagma > S.gun ? -1.2 : 0], ['Yetenek', etki('halk')], ['Denge', d.halk > 72 ? -.35 : d.halk < 35 ? .25 : 0]].filter(q => q[1]); return { l, t: l.reduce((a, q) => a + q[1], 0) }; }
const halkAd = h => h > 75 ? 'Seviyor' : h > 50 ? 'Hoşnut' : h > 30 ? 'Huzursuz' : 'İsyanın eşiğinde';
function valiAta(id, k) { YERLER.forEach(y => { if (S.yer[y.id].vali === k) S.yer[y.id].vali = null; }); S.yer[id].vali = k || null; }
const valiMi = k => YERLER.some(y => S.yer[y.id].vali === k);
const yoldasHazir = () => S.yoldas.filter(y => !valiMi(y.id));

/* ---------- gaziler: adı olan askerler ---------- */
const gaziYildiz = g => sinir(Math.floor(Math.sqrt(g.old / 4)), 0, 5), GAZISINIR = 8;
function gaziIsle(l) { /* l: {no→{t,old,olu,ad,gz}} savaş sonu dökümü */
  const haber = []; for (const q of l) { if (q.gz) { const g = S.gazi.find(x => x.id === q.gz); if (!g) continue; const y0 = gaziYildiz(g); g.old += q.old; g.sav++; if (q.olu) { if (Math.random() < .22 * (1 - etki('yarali') * 2)) { S.gazi.splice(S.gazi.indexOf(g), 1); haber.push(`${g.ad} şehit düştü.`); S.moralEk -= 3; continue; } g.can = .1; haber.push(`${g.ad} yaralandı.`); } const y1 = gaziYildiz(g); if (y1 > y0) haber.push(`${g.ad} artık ${y1} yıldızlı gazi.`); const a = ASKER[g.t]; if (a.ust.length && g.old >= a.s * 5) { g.t = sec(a.ust); haber.push(`${g.ad} terfi etti: ${ASKER[g.t].ad}.`); } } }
  const en = l.filter(q => !q.gz && !q.olu && q.old >= 3).sort((a, b) => b.old - a.old)[0]; if (en && S.gazi.length < GAZISINIR) { const a = S.asker.find(x => x.t === en.t && x.n - x.y > 0); if (a) { a.x *= (a.n - 1) / a.n; a.n--; temizle(S.asker); const kul = new Set(S.gazi.map(g => g.ad)), ad = ADLAR[0].map(x => sec(['Kara', 'Deli', 'Koca', 'Sarı', 'Uzun', 'Topal', 'Demir']) + ' ' + x).find(x => !kul.has(x)); const g = { id: 'g' + S.sayac++, ad, t: en.t, old: en.old, sav: 1, can: 1 }; S.gazi.push(g); haber.push(`${ad} bu savaşta ${en.old} düşman devirdi. Artık adıyla anılan bir gazi.`); } } return haber;
}
function gaziYoldas(id) { const g = S.gazi.find(x => x.id === id); if (!g || gaziYildiz(g) < 4 || S.yoldas.length >= yoldasSinir()) return false; S.gazi.splice(S.gazi.indexOf(g), 1); const a = ASKER[g.t], k = 'p' + g.id; S.kisi[k] = { id: k, ad: g.ad, tur: a.tur, f: ANA_BEYLIK.includes(a.f) ? a.f : S.kultur, bec: { y: 'tek', m: 'mizrak', o: 'yay', s: 'binici', k: 'yay' }[a.tur], tanim: `${g.old} düşman devirmiş, saflarından yetişmiş bir gazi.` }; S.yoldas.push({ id: k, can: g.can }); return true; }
const yoldasSinir = () => 4 + kademe();

/* ---------- aile ---------- */
const soyluYeri = s => { const l = YERLER.filter(y => y.tur === 's' && S.yer[y.id].f === s.f), i = Math.floor(S.gun / 9) + SOYLU.indexOf(s); return l.length ? l[i % l.length].id : null; };
const evliMi = () => !!S.aile.es;
function kurYap(id, h) { const s = SOYLU.find(q => q.id === id), A = S.aile; if (!s || A.es || (A.sonG[id] && S.gun - A.sonG[id] < 2)) return null; A.sonG[id] = S.gun; const k = A.kur[id] || 0, iyi = h === s.huy, n = iyi ? 20 + Math.round(kademe() * 2 + (yoldasBec('idare') ? 2 : 0)) : Math.random() < .35 ? 5 : -4; A.kur[id] = sinir(k + n, 0, 100); return { iyi, n, k: A.kur[id] }; }
const MEHR = 1500;
function evlen(id) { const s = SOYLU.find(q => q.id === id), A = S.aile; if (!s || A.es || (A.kur[id] || 0) < 60 || S.altin < MEHR || (S.ilis[s.f] || 0) < -15) return false; S.altin -= MEHR; A.es = id; A.evG = S.gun; S.kisi[id] = { id, ad: s.ad, tur: s.tur, f: s.f, bec: s.bec, tanim: 'Eşin.', es: 1, kadin: s.kadin }; S.yoldas.push({ id, can: 1 }); S.ilis[s.f] = sinir((S.ilis[s.f] || 0) + 25, -100, 100); S.itibar = sinir(S.itibar + 5, -100, 100); sanVer(25); yaz(`${s.ad} ile evlendin. ${BEYLIK[s.f].ad} artık akraban.`, 1); return true; }
const EGITIM = { cenk: ['Cenk', 'y', 'tek'], at: ['Binicilik', 's', 'binici'], ilim: ['İlim', 'y', 'idare'], sifa: ['Şifa', 'o', 'hekim'], ticaret: ['Ticaret', 'y', 'ticaret'] };
function aileGun() { const A = S.aile; if (A.es && A.cocuk.length < 3 && S.gun - (A.sonC || A.evG) > 18 && Math.random() < .07) { const k = Math.random() < .5 ? 1 : 0, kul = A.cocuk.map(c => c.ad), ad = ADLAR[k].filter(a => !kul.includes(a)); const c = { id: 'c' + S.sayac++, ad: sec(ad), kadin: k, dog: S.gun, egt: null }; A.cocuk.push(c); A.sonC = S.gun; S.moralEk += 6; sanVer(8); yaz(`Ailene bir çocuk katıldı: ${c.ad}.`, 1); } for (const c of A.cocuk) { const y = yasHesap(c.dog); if (y >= 6 && !c.egt && !c.uy) { c.uy = 1; yaz(`${c.ad} okuma çağında. Aile ekranından eğitimini seç.`, 1); } if (y >= 18 && !c.yet) { c.yet = 1; const e = EGITIM[c.egt] || EGITIM.cenk; S.kisi[c.id] = { id: c.id, ad: c.ad, tur: e[1], f: S.kultur, bec: e[2], tanim: 'Senin çocuğun.', kadin: c.kadin }; S.yoldas.push({ id: c.id, can: 1 }); yaz(`${c.ad} yetişti ve sancağının altına geçti.`, 1); } } }

/* ---------- diplomasi ---------- */
const ittifakta = (a, b) => a === b || !!S.ittifak[anahtar(a, b)], atesVar = (a, b) => (S.ates[anahtar(a, b)] || 0) > S.gun;
const fGuc = f => S.birlik.reduce((t, b) => t + (b.f === f && b.tip === 'bey' ? gucu(b.d) : 0), 0) + fYer(f).reduce((t, y) => t + gucu(S.yer[y.id].mil) * .5, 0) + (f === S.krallik ? gucu(S.asker) : 0);
const fDusman = f => ANA_BEYLIK.concat('ben').filter(q => q !== f && S.savas[anahtar(f, q)]);
function teklifPuan(tip, f) { /* f, ben'e ne der: 0 ve üstü kabul. Her neden ekranda gösterilir */
  const l = [], ben = S.krallik || 'yok', g = fGuc(f), b = fGuc('ben') + gucu(S.asker) * .5, il = S.ilis[f] || 0;
  if (tip === 'baris') { l.push(['Savaştan bıkkınlık', Math.min(26, (S.gun - (S.savasG[anahtar(ben, f)] || 1)) * 1.6)], ['Güç dengesi', sinir(Math.round((b - g) / Math.max(40, g) * 26), -26, 26)], ['Başka savaşları', (fDusman(f).length - 1) * 12], ['Sana bakışı', Math.round(il * .3)], ['Gurur', -8]); }
  else { l.push(['Sana bakışı', Math.round(il * .5)], ['Ortak düşman', fDusman(f).some(q => S.savas[anahtar(ben, q)]) ? 18 : -6], ['Güç dengesi', b > g * .5 ? 8 : -14], ['Akrabalık', S.aile.es && S.kisi[S.aile.es] && S.kisi[S.aile.es].f === f ? 20 : 0], ['Çekingenlik', -16]); }
  const n = l.filter(q => q[1]); return { l: n, t: n.reduce((a, q) => a + q[1], 0) };
}
function ittifakKur(a, b, g = 40) { S.ittifak[anahtar(a, b)] = S.gun + g; kinVer(a, b, -8); yaz(`${BEYLIK[a].ad} ile ${BEYLIK[b].ad} ittifak kurdu.`, 1); }
function muttefikCagir(a, b) { /* a, b'ye savaş açtı: b'nin müttefikleri katılır */ for (const f of ANA_BEYLIK) { if (f === a || f === b || !fYer(f).length) continue; if (S.ittifak[anahtar(f, b)] && !S.savas[anahtar(f, a)]) { if (S.ittifak[anahtar(f, a)]) { delete S.ittifak[anahtar(f, b)]; continue; } if (Math.random() < .65) savasAc(f, a, 'müttefiki için'); else { delete S.ittifak[anahtar(f, b)]; yaz(`${BEYLIK[f].ad} müttefikini yalnız bıraktı.`); } } } }
function nufuzVer(n) { S.nufuz = Math.max(0, S.nufuz + Math.round(n * (1 + etki('nufuz')))); }
function itibarVer(n, neden) { S.itibar = sinir(Math.round(S.itibar + n), -100, 100); if (neden && Math.abs(n) >= 3) KANCA.bildir(`${neden}: itibar ${n > 0 ? '+' : ''}${n}`); }
const itibarAd = () => S.itibar > 40 ? 'Adil' : S.itibar > 12 ? 'Güvenilir' : S.itibar > -12 ? 'Belirsiz' : S.itibar > -40 ? 'Sert' : 'Zalim';
const beyIl = id => S.beyIlis[id] || 0, beyIlVer = (id, n) => { S.beyIlis[id] = sinir(beyIl(id) + n, -100, 100); };
function beyIkna(id) { /* bir beyi kendi sancağına çağırma ihtimali ve bedeli */ const f = S.bey[id].f, n = fYer(f).length, p = sinir(beyIl(id) * .7 + kademe() * 6 + S.itibar * .2 + (n === 0 ? 45 : n <= 2 ? 22 : n <= 3 ? 8 : -12) - (BEY[id].bas && n ? 60 : 0) - 14, 2, 95); return { p: Math.round(p), bedel: 2200 + n * 500 }; }
function beyAl(id) { const q = birlikBul('L' + id); if (q) { if (q.kus) S.yer[q.kus].kus = null; S.birlik.splice(S.birlik.indexOf(q), 1); } YERLER.forEach(y => { if (S.yer[y.id].bey === id) S.yer[y.id].bey = null; }); const e = S.bey[id].f; S.bey[id] = { f: 'ben', don: 0 }; beyDogur(id); if (S.ilis[e] != null) S.ilis[e] = sinir(S.ilis[e] - 12, -100, 100); yaz(`${BEY[id].ad} senin sancağına geçti.`, 1); }

/* ---------- sefer: beyler bir liderin ardında toplanır ---------- */
function seferAdim() { for (const f of ANA_BEYLIK) { const s = S.sefer[f]; if (s) { const b = birlikBul(s.b); if (!b || b.f !== f || S.gun > s.son) delete S.sefer[f]; continue; } if (S.gun < 9 || !fDusman(f).length || Math.random() > .16) continue; const l = S.birlik.filter(b => b.tip === 'bey' && b.f === f && !b.kus && say(b.d) > 26).sort((a, b) => gucu(b.d) - gucu(a.d))[0]; if (l) { S.sefer[f] = { b: l.id, son: S.gun + 7 }; l.amac = null; if (f === S.krallik || (S.krallik && savasta(S.krallik, f)) || S.dusman[f]) yaz(`${BEYLIK[f].ad} ${l.ad} komutasında sefere çıkıyor.`, 1); } } if (S.seferim && S.seferim < S.gun) { S.seferim = 0; yaz('Seferin bitti, beyler topraklarına dönüyor.'); } }
const seferTakip = b => { if (S.seferim && b.f === S.krallik) return { x: S.x, z: S.z, ben: 1 }; const s = S.sefer[b.f]; if (!s || s.b === b.id) return null; const l = birlikBul(s.b); return l && uz(l.x, l.z, b.x, b.z) < 60 ? l : null; };
const seferGuc = b => { const s = S.sefer[b.f]; return s && s.b === b.id ? S.birlik.reduce((t, q) => t + (q !== b && q.f === b.f && q.tip === 'bey' && uz(q.x, q.z, b.x, b.z) < 9 ? gucu(q.d) * .85 : 0), 0) : 0; };

/* ---------- köylü kafileleri ---------- */
function koyluDogur() { const l = YERLER.filter(y => y.tur === 'y' && S.yer[y.id].yagma <= S.gun && !S.birlik.some(b => b.koy === y.id)); if (!l.length) return; const y = sec(l), h = SAHLAR.filter(q => q.tur !== 'k' && !savasta(S.yer[q.id].f, S.yer[y.id].f)).sort((a, b) => uz(a.x, a.z, y.x, y.z) - uz(b.x, b.z, y.x, y.z))[0]; if (!h) return; const d = S.yer[y.id], m = y.uret || 'tahil', n = Math.min(12, Math.floor(d.stok[m] * .35)); d.stok[m] -= n; const b = { id: 'y' + S.sayac++, tip: 'koylu', f: d.f, ad: y.ad + ' köylüleri', x: y.x, z: y.z, d: [{ t: 'koylu', n: rastTam(5, 11), y: 0, x: 0 }], yol: [], k: 4, koy: y.id, hedef: h.id, mal: { m, n } }; git(b, h.x, h.z); S.birlik.push(b); }

/* ---------- günlük ek işler ---------- */
function gunEk(kip) {
  const B = kip !== 'dunya', W = kip !== 'ben'; if (W) { havaAdim(); seferAdim(); } else if (S.seferim && S.seferim < S.gun) S.seferim = 0; if (B) { aileGun(); yoldasGun(); nufuzVer(yerlerimiz().length * .5 + (S.rol >= 2 ? 1 : 0)); if (S.perk && S.itibar > 0 && Math.random() < .1) S.itibar--; }
  if (B) for (const id in S.atolye) { const a = S.atolye[id], d = S.yer[id], q = ATOLYE[a.t]; if (banaDusman(d.f) && d.bey !== 'ben') { a.son = 0; a.el = 1; continue; } a.el = 0; let k = atolyeKazanc(id, a.t); a.dur = k < 0; if (k < 0) { a.son = -4; a.top -= 4; S.altin = Math.max(0, S.altin - 4); defterYaz('Atölye', -4); continue; } d.stok[q.g] = Math.max(0, d.stok[q.g] - 1.6); d.stok[q.c] += 1.6; a.son = k; a.top += k; S.altin += k; yolVer('tuccar', k); defterYaz('Atölye', k); if (S.altin < 0) S.altin = 0; xpVer('ticaret', 2); }
  for (const y of YERLER) {
    const d = S.yer[y.id]; if (d.bey !== 'ben') { if (W && !oyuncuYeri(d)) d.halk = lerp(d.halk, 62 - (d.hasar || 0) * 20 - savasSay(d.f) * 3, .05); continue; } if (!B) continue; if (d.vali && !S.yoldas.some(q => q.id === d.vali)) d.vali = null; d.halk = sinir(d.halk + halkDegisim(y.id).t, 0, 100); if (d.bina.ambar) d.refah = Math.min(100, d.refah + d.bina.ambar * .12);
    if (d.insa && d.insa.son <= S.gun) { d.bina[d.insa.q] = Math.min(3, d.bina[d.insa.q] + 1); yaz(`${y.ad}: ${YAPI[d.insa.q][0]} bitti.`, 1); d.insa = null; }
    if (d.bina.kisla && y.tur !== 'y') for (const a of d.mil.slice()) { const q = ASKER[a.t]; if (q.ust.length && q.s < 4 && Math.random() < .06 * d.bina.kisla) { a.n--; ekleAsker(d.mil, sec(q.ust), 1); } } temizle(d.mil);
    if (d.halk < 24 && y.tur !== 'y' && !d.kus) { if (!d.uyI) { d.uyI = 1; yaz(`${y.ad} halkı homurdanıyor. Vergiyi indir ya da muhafız koy.`, 1); } if (Math.random() < .09 && S.icerde !== y.id && gucu(d.mil) < 45 + d.refah * .7) { const f = fYer(y.f0).length && !ittifakta(y.f0, S.krallik) ? y.f0 : ANA_BEYLIK.find(q => q !== S.krallik && fYer(q).length); if (f) { yerAl(y.id, f, (BEYLER.find(b => S.bey[b.id].f === f) || {}).id || null, rastOrdu(f, 26, .3)); yaz(`${y.ad} ayaklandı ve kapılarını ${BEYLIK[f].ad} için açtı.`, 1); d.halk = 55; d.uyI = 0; } } } else if (d.halk > 32) d.uyI = 0;
  }
  if (W && S.birlik.filter(b => b.tip === 'koylu').length < 12) for (let i = 0; i < 4; i++) koyluDogur();
  if (B) S.gazi.forEach(g => g.can = Math.min(1, g.can + .16 * (1 + etki('iyi'))));
  if (B) for (const id in S.tutsak) { if (Math.random() < .05) { delete S.tutsak[id]; S.bey[id].don = S.gun + 2; yaz(`${BEY[id].ad} zindandan kaçtı.`, 1); } else S.bey[id].don = S.gun + 3; }
  if (!W) return; for (const k in S.ittifak) if (S.ittifak[k] <= S.gun) { delete S.ittifak[k]; const [a, b] = k.split('|'); yaz(`${BEYLIK[a].kisa} ile ${BEYLIK[b].kisa} ittifakı sona erdi.`, k.includes(S.krallik)); } for (const k in S.ates) if (S.ates[k] <= S.gun) delete S.ates[k];
}
/* ırgatlık ve talim: vakit alır, karşılığı gerçektir */
const irgatUcret = id => Math.round(16 + S.yer[id].refah * .28);
function talimYap() { const n = orduBoyu(); if (n < 2) return 0; const g = 9 + etkin('lider') * .22; S.asker.forEach(a => { a.x += g * a.n * (1 + etki('xp')); }); xpVer('lider', 6); xpVer('taktik', 3); return Math.round(g * (1 + etki('xp'))); }
