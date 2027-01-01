/* Uçbeyi · oyun durumu, dünya simülasyonu, ekonomi, diplomasi, kayıt */
'use strict';
let S = null;
const KANCA = { karsilas() { }, yereGir() { }, bildir() { }, olay() { }, kusatildi() { } };
let KAYITAD = 'ucbeyi_kayit_1'; /* seçili kayıt yeri: js/kayit.js */
const say = d => d.reduce((t, a) => t + a.n, 0);
const gucu = d => d.reduce((t, a) => t + ASKER[a.t].guc * (a.n - (a.y || 0)), 0);
const saglam = d => d.reduce((t, a) => t + a.n - (a.y || 0), 0);
function ekleAsker(d, t, n) { if (n <= 0) return; const v = d.find(a => a.t === t); if (v) v.n += n; else d.push({ t, n, y: 0, x: 0 }); }
const temizle = d => { for (let i = d.length - 1; i >= 0; i--) if (d[i].n <= 0) d.splice(i, 1); else d[i].y = sinir(d[i].y || 0, 0, d[i].n); return d; };
const anahtar = (a, b) => a < b ? a + '|' + b : b + '|' + a;

function rastOrdu(f, n, seviye) { /* seviye 0..1 */
  if (!ASKERTABLO[f]) f = S && S.kultur || 'dem'; const d = [], ks = Object.keys(ASKERTABLO[f]);
  while (n > 0) {
    const s = sinir(Math.round(1 + Math.pow(Math.random(), 1.6 - seviye) * (1.2 + seviye * 3.4)), 1, 5);
    const a = ks.filter(k => +k[0] === s), k = sec(a.length ? a : ks), c = Math.min(n, rastTam(1, 5)); ekleAsker(d, f + k, c); n -= c;
  }
  return d;
}

function yeniOyun(o) {
  const g = GECMIS.find(x => x.id === o.gecmis) || GECMIS[0];
  S = {
    v: 1, sema: SEMA, ad: o.ad || 'Uçbeyi', kultur: o.kultur || 'dem', yuz: o.yuz || {}, renk: o.renk || 0x7a3a9e, gun: 1, saat: 8, altin: g.altin, san: 0, nufuz: 0, sev: 1, tp: 0, puan: 2,
    bec: { tek: 5, mizrak: 5, yay: 5, binici: 5, atlet: 5, lider: 5, taktik: 5, ticaret: 5, idare: 5, hekim: 5 },
    ekip: Object.assign({ silah: 'silah1', mizrak: 'mizrak1', yay: 'yay1', kalkan: 'kalkan1', kask: 'kask1', zirh: 'zirh1', at: 'at1' }, g.ekip), canta: [],
    mal: { tahil: 12 }, asker: [{ t: o.kultur + '1', n: 6, y: 0, x: 0 }], esir: [], yoldas: [], moralEk: 10, can: 1, ac: 0, yemek: 0,
    krallik: null, rol: 0, sozlesme: 0, ilis: { kuz: 0, dem: 0, boz: 0, sah: 0 }, beyIlis: {}, dusman: {}, savas: {}, yer: {}, birlik: [], bey: {}, gorev: [], adim: 0, gunluk: [], sayac: 1, oldurme: 0, zafer: 0, birlesti: 0, tavern: {}, turnuva: {}, kusatma: null
  };
  for (const k in g.bec) S.bec[k] += g.bec[k];
  const b = YERLER.find(y => y.tur === 'y' && y.f0 === S.kultur), e = enYakinGecit(b.x + 6, b.z + 5); S.x = e[0]; S.z = e[1];
  for (const y of YERLER) {
    const lordlar = BEYLER.filter(l => l.f === y.f0), i = SAHLAR.filter(s => s.f0 === y.f0).indexOf(y);
    const n = y.tur === 's' ? 88 : y.tur === 'k' ? 62 : y.tur === 'b' ? 36 : 0;
    S.yer[y.id] = { f: y.f0, bey: y.tur === 'y' ? null : lordlar[(i + (y.tur === 'b' ? 1 : 0)) % 4].id, mil: n ? rastOrdu(y.f0, n, .45) : [], refah: y.tur === 's' ? rastTam(55, 80) : rastTam(35, 60), acemi: [rastTam(4, 6), rastTam(0, 2)], ilis: 0, yagma: 0, bina: { sur: 1, pazar: 0, kisla: 0 }, stok: {} };
    if (y.tur !== 'k') for (const m of MALLAR) S.yer[y.id].stok[m] = Math.round(stokHedef(y, m) * rast(.7, 1.3));
  }
  yukselt(S); for (const l of BEYLER) { S.bey[l.id] = { f: l.f, don: 0 }; beyDogur(l.id); }
  const ciftler = [['kuz', 'dem'], ['kuz', 'boz'], ['dem', 'sah'], ['boz', 'sah'], ['dem', 'boz'], ['kuz', 'sah']]; const ilk = sec([[0, 3], [1, 2]]); ilk.forEach(i => S.savas[anahtar(...ciftler[i])] = 1);
  for (let i = 0; i < 16; i++) haydutDogur(); for (let i = 0; i < 7; i++) kervanDogur(); for (let i = 0; i < 9; i++) koyluDogur();
  yaz('Yola çıktın. İlk iş: köylerden asker topla.');
  return S;
}
function yaz(m, onem) { if (!S) return; S.gunluk.unshift([S.gun, m]); if (S.gunluk.length > 40) S.gunluk.length = 40; KANCA.bildir(m, onem); }

/* ---------- kayıt ---------- */
function kaydet() { if (!S || S.misafir) return false; if (S.ortak) return OD.kaydet(); S.t = Date.now(); let j; try { j = JSON.stringify(S); localStorage.setItem(KAYITAD, j); } catch (e) { /* yer kalmadıysa eski sürüm yedekleri atılır, bir daha denenir */ try { for (const k of Object.keys(localStorage)) if (/^ucbeyi_(yedek|bozuk)_/.test(k)) localStorage.removeItem(k); localStorage.setItem(KAYITAD, j); } catch (q) { if (j) YEDEK.yaz(KYER.no(), j, S.t, S.gun); KYT.hata(); return false; } } YEDEK.yaz(KYER.no(), j, S.t, S.gun); KYT.kalici(); if (typeof BULUT !== 'undefined') BULUT.yaz(); return true; }
/* eski kayıt yükseltilirken: özgün hali saklanır, yükseltme sonrası akçe, asker, eşya, toprak, görev sayılır; biri bile eksilirse yükseltme geri alınır */
function kayitOku() {
  let h = null; try { h = localStorage.getItem(KAYITAD); const s = JSON.parse(h); if (!s || s.v !== 1) return null; if (s.sema > SEMA) { kayitOku.hata = 'yeni'; return null; } if (s.sema >= SEMA) return yukselt(s);
    const i = KYER.no(), yk = 'ucbeyi_yedek_s' + (s.sema || 1) + '_' + i; try { if (!localStorage.getItem(yk)) localStorage.setItem(yk, h); } catch (e) { } YEDEK.eski(i, h, s); const o = kayitOzet(s), y = yukselt(s), f = kayitFark(o, kayitOzet(y)); if (f) throw new Error('yükseltmede değişti: ' + f); kayitOku.hata = null; return y;
  } catch (e) { if (h && YEDEK.coz(h)) { kayitOku.hata = String(e.message || e); console.error('[kayıt]', e); } return null; }
}
function kayitOzet(s) { const t = {}, k = (a, v) => { t[a] = JSON.stringify(v); }, l = d => (d || []).reduce((m, a) => (m[a.t] = (m[a.t] || 0) + a.n, m), {}); k('akçe', [s.altin, s.emanet || 0]); k('ordu', l(s.asker)); k('esir', l(s.esir)); k('mal', s.mal); k('çanta', s.canta); k('ekipman', s.ekip); k('beceri', s.bec); k('yetenek', s.perk || {}); k('şan', [s.san, s.nufuz, s.sev, s.puan, s.gun]); k('yoldaş', (s.yoldas || []).map(y => y.id)); k('gazi', (s.gazi || []).length); k('görev', (s.gorev || []).map(g => g.ad)); k('ilişki', s.beyIlis || {}); k('beylik', [s.krallik, s.rol]); k('toprak', Object.keys(s.yer).filter(y => s.yer[y].bey === 'ben').map(y => [y, l(s.yer[y].mil), s.yer[y].bina.sur, s.yer[y].bina.pazar, s.yer[y].bina.kisla])); for (const y in s.yer) k('sancak ' + y, s.yer[y].f); /* sonradan eklenen yerler fark sayılmaz */ k('atölye', Object.keys(s.atolye || {})); k('aile', [s.aile && s.aile.es, s.aile && s.aile.cocuk ? s.aile.cocuk.length : 0]); return t; }
function kayitFark(a, b) { for (const k in a) if (a[k] !== b[k]) return k; return ''; }

/* ---------- diplomasi ---------- */
const benF = () => S.krallik || 'yok';
function savasta(a, b) {
  if (S.ortak && (OD.oy(a) || OD.oy(b))) return OD.savasta(a, b);
  if (S.krallik !== 'ben') { if (a === 'ben') a = benF(); if (b === 'ben') b = benF(); } if (a === b) return false; if (a === 'esk' || b === 'esk') return true;
  if (a === 'yok' || b === 'yok') return !!S.dusman[a === 'yok' ? b : a];
  return !!S.savas[anahtar(a, b)];
}
const banaDusman = f => f === 'esk' || (f !== S.krallik && !(S.ortak && OD.oy(f)) && (savasta(benF(), f) || (!S.krallik && !!S.dusman[f])));
function savasAc(a, b, neden) { const k = anahtar(a, b); if (a === b || S.savas[k]) return; delete S.ittifak[k]; delete S.ates[k]; S.savas[k] = 1; S.savasG[k] = S.gun; yaz(`${BEYLIK[a].ad} ile ${BEYLIK[b].ad} arasında savaş çıktı${neden ? ' (' + neden + ')' : ''}.`, a === S.krallik || b === S.krallik); muttefikCagir(a, b); }
function barisYap(a, b) { const k = anahtar(a, b); if (!S.savas[k]) return; delete S.savas[k]; kinVer(a, b, -4); S.ates[k] = S.gun + 14; yaz(`${BEYLIK[a].ad} ile ${BEYLIK[b].ad} barış imzaladı.`, a === S.krallik || b === S.krallik); }
function dusmanOl(f) { if (f === 'esk' || f === S.krallik) return; if (S.krallik) savasAc(S.krallik, f, 'senin saldırın'); else if (!S.dusman[f]) { S.dusman[f] = 1; yaz(`${BEYLIK[f].ad} artık sana düşman.`, 1); } S.ilis[f] = sinir((S.ilis[f] || 0) - 15, -100, 100); }
const yerlerimiz = () => YERLER.filter(y => S.yer[y.id].bey === 'ben');
const fYer = f => SAHLAR.filter(y => S.yer[y.id].f === f);
const beyAd = id => id === 'ben' ? S.ad : id ? BEY[id].ad : '';

/* ---------- oyuncu türevleri ---------- */
const kademe = () => { let k = 0; while (k < 5 && S.san >= SAN_ESIK[k + 1]) k++; return k; };
const orduSinir = () => 20 + kademe() * 16 + Math.floor(S.bec.lider * .5 + S.bec.idare * .35) + etki('ordu') + (yoldasBec('idare') ? 8 : 0) + (S.rol === 3 ? 20 : 0);
const orduBoyu = () => say(S.asker) + yoldasHazir().length + S.gazi.length;
const saglamAsker = () => saglam(S.asker) + S.gazi.filter(g => g.can > .3).length;
const yoldasBec = b => S.yoldas.some(y => YD(y.id).bec === b && y.can > .2 && !valiMi(y.id));
const etkin = b => { let m = 0; for (const y of S.yoldas) if (YD(y.id).bec === b && y.can > .2 && !valiMi(y.id)) m = Math.max(m, S.kisi[y.id] && S.kisi[y.id].es ? 25 : yDestek(y)); return Math.min(100, S.bec[b] + m); };
const yemVar = () => MALLAR.reduce((t, m) => t + (MAL[m].yem ? S.mal[m] || 0 : 0), 0);
const yemCesit = () => MALLAR.filter(m => MAL[m].yem && S.mal[m] > 0).length;
const yemGun = () => orduBoyu() ? yemVar() / Math.max(.1, (1 + orduBoyu()) / 12 * (1 - etkin('idare') * .003) * (1 - etki('yemek'))) : 99;
const yuk = () => MALLAR.reduce((t, m) => t + (S.mal[m] || 0), 0);
const yukSinir = () => 40 + orduBoyu() * 4 + etki('yuk');
const moral = () => sinir(Math.round(46 + yemCesit() * 5 + S.moralEk + etki('moral') + etkin('lider') * .2 - Math.max(0, orduBoyu() - orduSinir()) * 2 - (S.ac ? 30 : 0)), 0, 100);
const orduUcret = () => Math.round((S.asker.reduce((t, a) => t + ASKER[a.t].ucret * a.n, 0) + S.gazi.reduce((t, g) => t + ASKER[g.t].ucret + 1, 0) + S.yoldas.filter(y => YOLDAS[y.id]).length * 8) * (1 - etki('ucret')));
const garnizonUcret = () => Math.round(yerlerimiz().reduce((t, y) => t + S.yer[y.id].mil.reduce((q, a) => q + ASKER[a.t].ucret * a.n, 0), 0) * .4);
const gunlukUcret = () => orduUcret() + garnizonUcret() + kervanlarim().length * 6;
const yerGelir = id => { const y = YER[id], d = S.yer[id]; if (d.yagma > S.gun) return 0; const taban = y.tur === 's' ? 2.4 : y.tur === 'b' ? 1.5 : y.tur === 'k' ? .8 : 1; return Math.round(d.refah * taban * VERGI[d.vergi][1] * (d.halk < 24 ? .35 : .6 + d.halk / 150) * (1 + d.bina.pazar * .25) * (d.vali ? 1.15 : 1) * (1 + etki('gelir')) * (mevsim() === 2 && y.tur === 'y' ? 1.2 : 1)); };
const toprakGelir = () => yerlerimiz().reduce((t, y) => t + yerGelir(y.id), 0), sozlesmeGelir = () => S.rol === 1 ? Math.round((60 + kademe() * 50) * (1 + yolRutbe('parali') * .12)) : 0;
const gunlukGelir = () => toprakGelir() + sozlesmeGelir();
function oyuncuHiz() {
  const n = orduBoyu() + 1, atli = S.asker.reduce((t, a) => t + (ASKER[a.t].atli ? a.n : 0), 0) + 1;
  let h = 2.5 - Math.min(.85, n / 160) + atli / n * .55 + etkin('binici') * .003; h *= 1 + etki('hiz'); if (S.timar >= S.gun) h *= 1.06; if (yolda(S.x, S.z)) h *= 1.12; if (havaAt(S.x, S.z) !== 'acik') h *= .9; if (yuk() > yukSinir()) h *= .65; if (S.saat > 21 || S.saat < 5) h *= .85;
  const e = gidilir(S.x, S.z); if (e > 1.3 && !yolda(S.x, S.z)) h *= .86; return Math.max(1, h);
}
function xpVer(b, m) { /* beceri kullandıkça gelişir */
  const v = S.bec[b]; S.bx = S.bx || {}; S.bx[b] = (S.bx[b] || 0) + m; const g = 14 + v * 1.7;
  while (S.bx[b] >= g && S.bec[b] < 100) { S.bx[b] -= g; S.bec[b]++; KANCA.olay('beceri', b); }
  S.tp += m * .8; const s = 60 * Math.pow(S.sev, 1.45); if (S.tp >= s) { S.tp -= s; S.sev++; S.puan += 1; yaz(`Seviye ${S.sev}. Dağıtacak bir beceri puanın var.`, 1); }
}
function sanVer(n) { const k = kademe(); S.san = Math.max(0, Math.round(S.san + n)); if (kademe() > k) yaz(`Ünün yayılıyor: ${kademe()}. kademe. Daha büyük ordu kurabilirsin.`, 1); }
const terfiBedel = t => Math.round((14 * Math.pow(ASKER[t].s, 1.55) + (ASKER[t].atli ? 70 : 0)) * (S.icerde && S.yer[S.icerde] && S.yer[S.icerde].bey === 'ben' && S.yer[S.icerde].bina.kisla ? .8 : 1));
function terfi(t, u, n) {
  const a = S.asker.find(q => q.t === t); if (!a) return 0; const m = Math.min(n, a.n - a.y, Math.floor(a.x / ASKER[t].xp), Math.floor(S.altin / terfiBedel(u))); if (m <= 0) return 0;
  a.n -= m; a.x -= m * ASKER[t].xp; S.altin -= m * terfiBedel(u); ekleAsker(S.asker, u, m); temizle(S.asker); if (S.adim === 3) S.adim = 4; return m;
}

/* ---------- pazar ---------- */
function stokHedef(y, m) {
  let h = 9 + karma(YERLER.indexOf(y), MALLAR.indexOf(m), 7) * 9; const ur = y.tur === 'y' ? [y] : YERLER.filter(k => k.bagli === y.id);
  if (ur.some(k => k.uret === m || k.uret2 === m)) h += 34; if (!YERLER.some(k => k.f0 === y.f0 && (k.uret === m || k.uret2 === m))) h *= .45; if (y.tur === 'b') h *= .8; if (y.tur === 'y') h *= y.uret === m || y.uret2 === m ? 1 : .35; if (m === 'tahil') h += 12; return h;
}
const malFiyat = (id, m) => MAL[m].fiyat * sinir(Math.pow(17 / (S.yer[id].stok[m] + 5), .5), .5, 2.2) * (YER[id].uret === m || YER[id].uret2 === m ? 1 : 1 + Math.max(0, 55 - (S.yer[id].gv == null ? 70 : S.yer[id].gv)) * .004);
const alisF = (id, m) => Math.max(1, Math.round(malFiyat(id, m) * (1.12 - etkin('ticaret') * .0012) * (1 - etki('alis'))));
const satisF = (id, m) => Math.max(1, Math.round(malFiyat(id, m) * (.86 + etkin('ticaret') * .0012) * (1 + etki('satis'))));
function malAl(id, m, n) { let k = 0; while (n-- > 0 && S.yer[id].stok[m] >= 1) { const f = alisF(id, m); if (S.altin < f) break; S.altin -= f; S.yer[id].stok[m]--; const n0 = S.mal[m] || 0; S.mly[m] = n0 && S.mly[m] != null ? (S.mly[m] * n0 + f) / (n0 + 1) : f; S.mal[m] = n0 + 1; k++; } return k; }
function malSat(id, m, n) { let k = 0, kr = 0; const c = S.mly[m]; while (n-- > 0 && S.mal[m] > 0) { const f = satisF(id, m); S.altin += f; if (c != null && f > c) kr += f - c; S.yer[id].stok[m]++; S.mal[m]--; k++; if (!MAL[m].yem) xpVer('ticaret', f * .02); } if (kr > 0) yolVer('tuccar', kr); if (!S.mal[m]) delete S.mly[m]; return k; }
const dukkan = id => { /* şehirde satılan ekipman, haftada bir değişir */
  const i = YERLER.indexOf(YER[id]), h = Math.floor(S.gun / 5), u = Math.min(YER[id].tur === 'b' ? 3 : 5, 2 + Math.floor(S.gun / 14) + (S.yer[id].refah > 65 ? 1 : 0));
  return Object.values(ESYA).filter((e, k) => e.s <= u && karma(i, k, h) > .42);
};

/* ---------- birlikler ---------- */
const birlikBul = id => S.birlik.find(b => b.id === id);
function beyDogur(id) {
  const b = BEY[id], f = S.bey[id].f, ev = fYer(f); if (S.tutsak && S.tutsak[id]) { S.bey[id].don = S.gun + 3; return; } if (!ev.length) { S.bey[id].don = S.gun + 6; return; }
  const y = sec(ev), e = enYakinGecit(y.x + rast(-4, 4), y.z + rast(-4, 4)), n = Math.round((b.bas ? 58 : 34) * (1 + Math.min(1, S.gun / 90)) * rast(.85, 1.15));
  S.birlik.push({ id: 'L' + id, tip: 'bey', bey: id, f, ad: b.ad, x: e[0], z: e[1], d: rastOrdu(f, n, .4 + Math.min(.35, S.gun / 150)), yol: [], k: rast(0, 3), amac: null }); S.bey[id].don = 0;
}
function haydutDogur() {
  for (let i = 0; i < 30; i++) {
    const x = rast(-84, 84), z = rast(-84, 84); if (!gidilir(x, z) || YERLER.some(y => uz(y.x, y.z, x, z) < 8) || uz(S.x, S.z, x, z) < 16) continue;
    const g = Math.min(1, S.gun / 80), n = S.gun < 14 ? rastTam(3, 6) + Math.round(Math.random() * S.gun * .35) : rastTam(5, 9) + Math.round(Math.random() * (4 + g * 28)); S.birlik.push({ id: 'h' + S.sayac++, tip: 'haydut', f: 'esk', ad: sec(['Haydut çetesi', 'Yol kesenler', 'Kaçak sürüsü', 'Dağ eşkıyası']), x, z, d: rastOrdu('esk', n, g * .5), yol: [], k: rast(0, 4) }); return;
  }
}
function kervanDogur() { const ev = YERLER.filter(y => y.tur === 's'), y = sec(ev); S.birlik.push({ id: 'k' + S.sayac++, tip: 'kervan', f: S.yer[y.id].f, ad: 'Kervan', x: y.x, z: y.z, d: rastOrdu(ANA_BEYLIK.includes(S.yer[y.id].f) ? S.yer[y.id].f : y.f0, rastTam(12, 20), .3), yol: [], k: 0, konum: y.id }); }
const birlikHiz = b => ((b.tip === 'haydut' ? 1.95 : b.tip === 'kervan' ? (b.sahip ? 2.05 : 1.75) : b.tip === 'koylu' ? 1.5 : 2.15) - Math.min(.6, say(b.d) / 260)) * (yolda(b.x, b.z) ? 1.12 : 1) * (S.hava.tip === 'yagis' ? .92 : 1);
function git(b, x, z) { b.yol = yolBul(b.x, b.z, x, z) || []; }
function yuru(b, m) { while (m > 0 && b.yol.length) { const [x, z] = b.yol[0], d = uz(b.x, b.z, x, z); if (d <= m) { b.x = x; b.z = z; b.yol.shift(); m -= d; } else { b.yon = Math.atan2(x - b.x, z - b.z); b.x += (x - b.x) / d * m; b.z += (z - b.z) / d * m; m = 0; } } }

/* otomatik çarpışma: iki listeyi eritir, true = a kazandı */
function otoSavas(a, b, ka = 1, kb = 1) {
  let ga = gucu(a) * ka * rast(.85, 1.15), gb = gucu(b) * kb * rast(.85, 1.15); if (ga <= 0) return false; if (gb <= 0) return true;
  const kz = ga > gb, o = kz ? gb / ga : ga / gb, kayK = Math.pow(o, 1.5) * .55;
  const er = (d, r) => { for (const s of d) { let k = 0; for (let i = 0; i < s.n; i++) if (Math.random() < r * (1.15 - ASKER[s.t].s * .08)) k++; s.n -= k; } temizle(d); };
  er(kz ? a : b, kayK); er(kz ? b : a, 1.4); return kz;
}
function birlikSil(b) { const i = S.birlik.indexOf(b); if (i >= 0) S.birlik.splice(i, 1); if (b.sahip === 'ben') yaz('Kervanın dağıtıldı, malın gitti.', 1); if (b.tip === 'bey') S.bey[b.bey].don = S.gun + rastTam(4, 9); }

function yapayKarar(b) {
  if (b.sabit) { b.k = 9; return; } const g = gucu(b.d); let kov = null, kac = null, dk = 99;
  for (const o of S.birlik) { if (o === b || !savasta(b.f, o.f)) continue; const d = uz(b.x, b.z, o.x, o.z); if (d > 9) continue; const og = gucu(o.d); if (og > g * 1.35) kac = o; else if (g > og * 1.2 && d < dk && b.tip !== 'kervan' && b.tip !== 'koylu') { kov = o; dk = d; } }
  const bd = uz(b.x, b.z, S.x, S.z);
  if (S.ortak) for (const h of OD.hedefler()) { const u = uz(b.x, b.z, h.x, h.z); if (u > 9 || !savasta(h.f, b.f)) continue; if (h.g > g * 1.5) kac = h; else if (b.tip !== 'kervan' && b.tip !== 'koylu' && !(S.gun < 6 && b.tip === 'bey') && g > h.g * .75 && u < dk) { kov = h; dk = u; } }
  if (!S.icerde && !S.misafir && !(S.ortak && OD.mesgul()) && bd < 9 && banaDusman(b.f) && !(S.dokunma > 0)) { const bg = gucu(S.asker) + 4 + S.yoldas.length * 5; if (bg > g * 1.5) kac = { x: S.x, z: S.z }; else if (b.tip !== 'kervan' && b.tip !== 'koylu' && !(S.gun < 6 && b.tip === 'bey') && g > bg * .75 && bd < dk) kov = { x: S.x, z: S.z }; }
  if (kac) { const a = Math.atan2(b.x - kac.x, b.z - kac.z), e = enYakinGecit(sinir(b.x + Math.sin(a) * 9, -92, 92), sinir(b.z + Math.cos(a) * 9, -92, 92)); git(b, e[0], e[1]); b.k = rast(1.5, 3); return; }
  if (kov) { git(b, kov.x, kov.z); b.k = .7; return; }
  if (b.tip === 'haydut') { if (!b.yol.length) { const e = enYakinGecit(sinir(b.x + rast(-16, 16), -88, 88), sinir(b.z + rast(-16, 16), -88, 88)); git(b, e[0], e[1]); } b.k = rast(3, 7); return; }
  if (b.tip === 'koylu') {
    const h = YER[b.hedef]; if (!b.yol.length) { if (uz(b.x, b.z, h.x, h.z) < 2) { if (h.id === b.koy) { S.yer[h.id].refah = Math.min(100, S.yer[h.id].refah + .8); S.birlik.splice(S.birlik.indexOf(b), 1); return; } if (b.mal) { S.yer[h.id].stok[b.mal.m] = (S.yer[h.id].stok[b.mal.m] || 0) + b.mal.n; S.yer[h.id].refah = Math.min(100, S.yer[h.id].refah + .25); b.mal = null; } b.hedef = b.koy; b.k = rast(3, 6); const e = YER[b.koy]; git(b, e.x, e.z); return; } git(b, h.x, h.z); if (!b.yol.length) { S.birlik.splice(S.birlik.indexOf(b), 1); return; } } b.k = 3; return;
  }
  if (b.tip === 'kervan') {
    kervanYol(b);
    if (S.ortak && b.sahip && b.sahip !== 'ben') { /* başka oyuncunun kervanı: pazarlığı sahibi yapar */ const h = YER[b.hedef]; b.k = 3; if (b.varis) return; if (h && uz(b.x, b.z, h.x, h.z) < 2) { b.konum = b.varis = h.id; return; } if (h && !b.yol.length) git(b, h.x, h.z); else if (!h) b.varis = b.konum || YERLER.filter(w => w.tur === 's').sort((p, w) => uz(p.x, p.z, b.x, b.z) - uz(w.x, w.z, b.x, b.z))[0].id; return; }
    if (!b.yol.length) { const h = b.hedef && YER[b.hedef], y0 = h && uz(b.x, b.z, h.x, h.z) < 2 ? h : b.konum && uz(b.x, b.z, YER[b.konum].x, YER[b.konum].z) < 2 ? YER[b.konum] : null; if (y0 && b.sahip) S.yer[y0.id].refah = Math.min(100, S.yer[y0.id].refah + .4); if (b.sahip === 'ben') { if (y0) { b.konum = y0.id; kervanVar(b, y0.id); } else { const q = YERLER.filter(w => w.tur === 's').sort((p, w) => uz(p.x, p.z, b.x, b.z) - uz(w.x, w.z, b.x, b.z))[0]; b.hedef = q.id; git(b, q.x, q.z); } } else { if (y0) b.konum = y0.id; kervanTicaret(b, y0 && y0.id); } } b.k = 5; return;
  }
  /* bey */
  if (b.kus) return; const tk = seferTakip(b); if (tk && say(b.d) > 14) { b.amac = null; b.k = 1.2; if (uz(tk.x, tk.z, b.x, b.z) > 2.6) { const a = (+b.bey.slice(1)) * 1.7, e = enYakinGecit(tk.x + Math.cos(a) * 1.8, tk.z + Math.sin(a) * 1.8); git(b, e[0], e[1]); } else b.yol = []; return; } const az = say(b.d) < (BEY[b.bey].bas ? 40 : 24);
  if (!b.amac || b.amac.son < S.gun) {
    if (az) { const y = fYer(b.f).sort((p, q) => uz(p.x, p.z, b.x, b.z) - uz(q.x, q.z, b.x, b.z))[0]; b.amac = y ? { tip: 'dinlen', id: y.id, son: S.gun + 4 } : { tip: 'gez', son: S.gun + 2 }; }
    else {
      const sal = SAHLAR.filter(y => savasta(b.f, S.yer[y.id].f) && !S.yer[y.id].kus && uz(y.x, y.z, b.x, b.z) < 75), t = Math.random(), sg = seferGuc(b);
      const hk = sal.filter(y => g + sg > gucu(S.yer[y.id].mil) * (1.25 + .15 * S.yer[y.id].bina.sur) * (fYer(S.yer[y.id].f).length <= 2 ? 2 : 1) * (fYer(b.f).length >= 6 ? 1.6 : 1)).sort((p, q) => uz(p.x, p.z, b.x, b.z) - uz(q.x, q.z, b.x, b.z))[0];
      const kq = YERLER.filter(y => y.tur === 'y' && savasta(b.f, S.yer[y.id].f) && S.yer[y.id].yagma <= S.gun && uz(y.x, y.z, b.x, b.z) < 60);
      if (hk && t < (sg ? .85 : .5) && S.gun > 6) b.amac = { tip: 'kusat', id: hk.id, son: S.gun + 9 }; else if (kq.length && t < .75) b.amac = { tip: 'yagma', id: sec(kq).id, son: S.gun + 5 };
      else { const o = YERLER.filter(y => S.yer[y.id].f === b.f); b.amac = o.length ? { tip: 'devriye', id: sec(o).id, son: S.gun + 3 } : { tip: 'gez', son: S.gun + 3 }; }
    }
  }
  const y = b.amac.id && YER[b.amac.id]; b.k = rast(2, 4);
  if (!y) { const e = enYakinGecit(rast(-60, 60), rast(-60, 60)); git(b, e[0], e[1]); return; }
  if (uz(b.x, b.z, y.x, y.z) > 2.2) { git(b, y.x, y.z + 1.6); return; }
  const d = S.yer[y.id];
  if (b.amac.tip === 'dinlen') { ekleOrdu(b, 3); if (say(b.d) > (BEY[b.bey].bas ? 70 : 42)) b.amac = null; }
  else if (b.amac.tip === 'yagma') { if (savasta(b.f, d.f) && d.yagma <= S.gun) { d.yagma = S.gun + 8; d.refah = Math.max(8, d.refah - 18 + d.bina.ambar * 4); d.halk = Math.max(0, d.halk - 12); d.acemi = [0, 0]; kinVer(b.f, d.f, 5); haznVer(b.f, 250); if (d.bey === 'ben' || d.f === S.krallik) yaz(`${b.ad} ${y.ad} köyünü yağmaladı.`, d.bey === 'ben'); } b.amac = null; }
  else if (b.amac.tip === 'kusat') { if (savasta(b.f, d.f) && !d.kus && !(S.kusatma && S.kusatma.id === y.id)) { d.kus = b.id; b.kus = y.id; b.kusSon = S.gun + S.saat / 24 + 1.6; if (d.bey === 'ben') { d.halk = Math.max(0, d.halk - 3); yaz(`${b.ad} ${y.ad} önünde! Savunmaya koş.`, 1); } else if (d.f === S.krallik) yaz(`${y.ad} kuşatma altında.`); } b.amac = null; }
  else b.amac = null;
}
function ekleOrdu(b, n) { if (ANA_BEYLIK.includes(b.f)) { if (hazne(b.f) < 0) return; haznVer(b.f, -n * NPCASKER); } rastOrdu(b.f === 'ben' ? S.kultur : b.f, n, .3).forEach(a => ekleAsker(b.d, a.t, a.n)); }
function yerAl(id, f, bey, mil) {
  const d = S.yer[id], e = d.f; d.hasar = Math.min(1, (d.hasar || 0) + .65); kinVer(e, f, 9); d.vali = null; d.insa = null; d.uyI = 0; d.vergi = 1; d.halk = YER[id].f0 === (f === 'ben' ? S.kultur : f) ? 62 : 48; d.f = f; d.bey = bey; d.mil = mil; d.kus = null; d.refah = Math.max(15, d.refah - 12);
  YERLER.filter(y => y.bagli === id).forEach(y => { S.yer[y.id].f = f; S.yer[y.id].bey = bey === 'ben' ? 'ben' : null; });
  yaz(`${YER[id].ad} artık ${BEYLIK[f].ad} sancağı altında.`, 1);
  if (ANA_BEYLIK.includes(e) && !fYer(e).length) { yaz(`${BEYLIK[e].ad} yıkıldı.`, 1); for (const k in S.savas) if (k.split('|').includes(e)) delete S.savas[k]; }
  if (S.krallik === 'ben' && !S.birlesti && YERLER.filter(y => y.tur === 's').every(y => S.yer[y.id].f === 'ben')) { S.birlesti = 1; KANCA.olay('zafer'); }
}

let gorunmeyen = 0;
function dunyaAdim(dh) { if (S.ortak) return OD.yerel(); dunyaAdim0(dh); }
function dunyaAdim0(dh) { /* dh: oyun saati */
  S.saat += dh; if (S.dokunma > 0) S.dokunma -= dh;
  if (S.saat >= 24) { S.saat -= 24; S.gun++; gunSonu(S.ortak ? 'dunya' : undefined); }
  for (const b of S.birlik.slice()) {
    if (!S.birlik.includes(b) || (S.ortak && OD.kilitli(b.id))) continue;
    if (b.kus) {
      const d = S.yer[b.kus]; if (!savasta(b.f, d.f)) { d.kus = null; b.kus = null; continue; }
      if (S.gun + S.saat / 24 > b.kusSon) {
        const id = b.kus; if (S.ortak && (OD.icerideMi(id) || (S.icerde === id && (OYUN.savas || OYUN.mod === 'yukle')))) { b.kusSon += .3; continue; } b.kus = null; d.kus = null; if (S.icerde === id && !S.misafir) { d.kus = b.id; b.kus = id; b.kusSon = S.gun + S.saat / 24 + .5; KANCA.kusatildi(id, b); continue; }
        if (otoSavas(b.d, d.mil, 1 + seferGuc(b) / Math.max(1, gucu(b.d)), 1.15 + .15 * d.bina.sur)) { const g = []; ekleAsker(g, b.d[0].t, Math.min(12, b.d[0].n)); rastOrdu(ANA_BEYLIK.includes(b.f) ? b.f : S.kultur, 24, .3).forEach(a => ekleAsker(g, a.t, a.n)); yerAl(id, b.f, b.bey, g); } else { d.hasar = Math.min(1, (d.hasar || 0) + .35); yaz(`${b.ad} ${YER[id].ad} surlarında püskürtüldü.`); birlikSil(b); }
      } continue;
    }
    b.k -= dh; if (b.k <= 0) yapayKarar(b); yuru(b, birlikHiz(b) * dh);
  }
  /* çarpışmalar */
  for (let i = 0; i < S.birlik.length; i++) for (let j = i + 1; j < S.birlik.length; j++) {
    const a = S.birlik[i], b = S.birlik[j]; if (a.sabit || b.sabit || (S.ortak && (OD.kilitli(a.id) || OD.kilitli(b.id))) || Math.abs(a.x - b.x) > .9 || Math.abs(a.z - b.z) > .9 || !savasta(a.f, b.f)) continue;
    const k = otoSavas(a.d, b.d), y = k ? b : a, g = k ? a : b; if (a.tip === 'bey' && b.tip === 'bey') { yaz(`${g.ad}, ${y.ad} ordusunu dağıttı.`); kinVer(a.f, b.f, 2); } yukKaybi(y, g); if (g.kus) { } birlikSil(y); if (y.kus) S.yer[y.kus].kus = null; if (!say(g.d)) birlikSil(g); j--; if (!S.birlik.includes(a)) { i--; break; }
  }
  /* oyuncuyla temas */
  if (!S.icerde && !S.misafir && !S.ortak && !(S.dokunma > 0)) for (const b of S.birlik) if (b.tip !== 'kervan' && b.tip !== 'koylu' && uz(b.x, b.z, S.x, S.z) < 1.1 && banaDusman(b.f) && !b.kus && !b.sabit) { KANCA.karsilas(b); break; }
}
/* kip: yok = tek kişilik (hepsi), 'dunya' = yalnız dünya, 'ben' = yalnız oyuncunun kendisi */
function gunSonu(kip) {
  if (kip !== 'dunya') gunBen(); if (kip !== 'ben') gunDunya(); gunEk(kip); yolGun(kip); if (kip !== 'dunya') gunBen2();
}
function gunBen() {
  /* maaş ve yemek */
  const gel = gunlukGelir(), gid = gunlukUcret(); defterYaz('Toprak', toprakGelir()); defterYaz('Sözleşme', sozlesmeGelir()); defterYaz('Ordu maaşı', -orduUcret()); defterYaz('Muhafız maaşı', -garnizonUcret()); S.altin += gel - gid; if (S.altin < 0) { S.altin = 0; S.moralEk -= 12; yaz('Kese boş. Askerin maaş alamadı, morali düştü.', 1); }
  S.yemek += (1 + orduBoyu()) / 12 * (1 - etkin('idare') * .003) * (1 - etki('yemek')); let yedi = true;
  while (S.yemek >= 1) { const m = MALLAR.filter(q => MAL[q].yem && S.mal[q] > 0).sort((a, b) => S.mal[b] - S.mal[a])[0]; if (!m) { yedi = false; S.yemek = 0; break; } S.mal[m]--; S.yemek--; }
  if (!yedi && !S.ac) yaz('Yemek bitti. Bir köyden tahıl al.', 1); S.ac = yedi ? 0 : 1; if (yemGun() < 2 && yedi) yaz('Yemek azalıyor.');
  S.moralEk = S.moralEk > 0 ? Math.max(0, S.moralEk - 2) : Math.min(0, S.moralEk + 3);
  if (moral() < 22 && orduBoyu() > 3) { const a = sec(S.asker), n = Math.max(1, Math.round(a.n * .15)); a.n -= n; yaz(`${n} ${ASKER[a.t].ad} orduyu bırakıp gitti.`, 1); temizle(S.asker); }
  const h = (.16 + etkin('hekim') * .004 + (S.icerde ? .15 : 0)) * (1 + etki('iyi')); S.can = Math.min(1, S.can + h + .1); S.yoldas.forEach(y => y.can = Math.min(1, y.can + h)); if (S.asker.some(a => a.y)) { S.asker.forEach(a => a.y = Math.max(0, a.y - Math.max(1, Math.round(a.y * h * 1.4)))); xpVer('hekim', 5); }
  if (orduBoyu() > 8) { xpVer('lider', orduBoyu() * .12); xpVer('idare', orduBoyu() * .1); }
}
const oyuncuYeri = d => !!(d.bey && BEY[d.bey] && BEY[d.bey].oyuncu);
function gunDunya() {
  /* yerler */
  for (const y of YERLER) {
    const d = S.yer[y.id]; /* kuşatma yarası her gün biraz onarılır, zengin yerleşim hızlı toparlanır */ if (d.hasar) { d.hasar = Math.max(0, d.hasar - .03 - d.refah * .0006); d.refah = Math.max(5, d.refah - .25 * d.hasar); if (d.hasar < .02) d.hasar = 0; } if (d.yagma > S.gun) continue; const kis = d.bina.kisla; d.acemi[0] = Math.min(6 + kis * 2, d.acemi[0] + (Math.random() < .75 ? 1 : 0) + (kis ? 1 : 0)); d.acemi[1] = Math.min(3 + kis, d.acemi[1] + (Math.random() < .3 + kis * .15 ? 1 : 0));
    d.refah = sinir(d.refah + (y.tur === 'y' ? .5 : .25) + d.bina.pazar * .1, 5, 100); stokGun(y, d);
    if (y.tur !== 'y' && d.bey !== 'ben' && !oyuncuYeri(d) && !d.kus && say(d.mil) < (y.tur === 's' ? 100 : y.tur === 'b' ? 46 : 72) && Math.random() < .5 && hazne(d.f) > 0 && acMi(y.id) < .6) { haznVer(d.f, -2 * NPCASKER); rastOrdu(ANA_BEYLIK.includes(d.f) ? d.f : y.f0, 2, .35).forEach(a => ekleAsker(d.mil, a.t, a.n)); }
  }
  for (const id in S.bey) if (S.bey[id].don && S.bey[id].don <= S.gun && !birlikBul('L' + id)) beyDogur(id);
  const hs = S.birlik.filter(b => b.tip === 'haydut').length; if (hs < 16) haydutDogur(); if (hs < 11) haydutDogur(); if (S.birlik.filter(b => b.tip === 'kervan' && !b.sahip).length < 10) kervanDogur();
  /* iktisat ve diplomasi: js/iktisat.js */ hazGun(); siyasetGun();
}
function gunBen2() {
  for (const f in S.dusman) if (!S.krallik && Math.random() < .03) { delete S.dusman[f]; yaz(`${BEYLIK[f].ad} sana olan öfkesini unuttu.`); }
  if (S.rol === 1 && S.gun > S.sozlesme) { yaz(`${BEYLIK[S.krallik].ad} ile paralı asker sözleşmen bitti.`, 1); S.krallik = null; S.rol = 0; }
  for (const g of S.gorev.slice()) if (g.son < S.gun) { S.gorev.splice(S.gorev.indexOf(g), 1); yaz(`Görev süresi doldu: ${g.ad}`, 1); S.yer[g.yer].ilis -= 4; if (g.veren != null) S.yer[g.yer].gi[g.veren] = (S.yer[g.yer].gi[g.veren] || 0) - 6; itibarVer(-2); if (g.in) { const q = birlikBul(g.in); if (q) q.sabit = 0; } }
  kaydet();
}

/* ---------- görevler ---------- */
const gorevDonem = () => Math.floor(S.gun / 4);
function gorevOner(id) { /* yerleşim başına 4 günde bir iş; alınan ya da biten iş aynı dönemde bir daha çıkmaz */
  const y = YER[id], n = YERLER.indexOf(y), r = karma(n, gorevDonem(), 5); if (S.gorevG[id] === gorevDonem() || S.gorev.some(g => g.yer === id && !g.bey) || S.gorev.filter(g => !g.bey).length >= 5 || S.yer[id].yagma > S.gun || banaDusman(S.yer[id].f)) return null;
  const t = Math.floor(r * 5.99), kisi = ilerigelen(id), veren = Math.floor(karma(n, gorevDonem(), 6) * kisi.length), k = 1 + kademe() * .22, T = o => Object.assign({ yer: id, veren }, o);
  if (t === 0 || t === 5) { const m = y.tur === 'y' ? 'tahil' : sec2(['yun', 'odun', 'tuz', 'demir', 'zeytin', 'deri'], r), q = Math.max(4, Math.round((y.tur === 'y' ? 13 : 9) - MAL[m].fiyat / 22)); return T({ tip: 'mal', mal: m, n: q, ad: `${y.ad} için ${MAL[m].ad.toLowerCase()}`, metin: y.tur === 'y' ? `Hasat kötü geçti. ${q} tahıl getirirsen köy bunu unutmaz.` : `Ustaların elinde ${MAL[m].ad.toLowerCase()} kalmadı. ${q} yük bulup getir, değerinin üstünü öderim.`, odul: Math.round(q * MAL[m].fiyat * 1.9 * k), son: S.gun + 9 }); }
  if (t === 1) return T({ tip: 'haydut', n: 2, il: 0, ad: `${y.ad} yolunu temizle`, metin: 'Haydutlar yolu kesti. Bu civarda iki çeteyi dağıt, rahat uyuyalım.', odul: Math.round(420 * k), son: S.gun + 12 });
  if (t === 2) { const h = YERLER.filter(q => q.tur === 's' && uz(q.x, q.z, y.x, y.z) > 30)[Math.floor(r * 997) % 5] || YER.sarikum; return T({ tip: 'mektup', hedef: h.id, ad: `Mektup: ${h.ad}`, metin: `Bu mektup ${h.ad} şehrine varmalı. Yol uzun, eline sağlık.`, odul: Math.round(280 * k), son: S.gun + 9 }); }
  if (t === 3) return T({ tip: 'esir', n: 4, ad: `${y.ad} için esir`, metin: 'Taş ocağında adam lazım. Dört haydut esiri getir.', odul: Math.round(380 * k), son: S.gun + 12 });
  return T({ tip: 'in', ad: `${y.ad} yakınındaki in`, metin: 'Tepelerin ardında bir haydut ini var. Reisleri orada saklanıyor. İni dağıt, malları senin olsun.', odul: Math.round(520 * k), son: S.gun + 12 });
}
const sec2 = (d, r) => d[Math.floor(r * 7919) % d.length];
function gorevAl(g) { /* kabul: dönem damgası burada basılır */
  if (!g || S.gorev.includes(g) || (!g.bey && S.gorevG[g.yer] === gorevDonem())) return false; if (g.bey) S.gorevG['b' + g.bey] = S.gun; else S.gorevG[g.yer] = gorevDonem(); g.id = 'q' + S.sayac++;
  if (g.tip === 'in') { const y = YER[g.yer]; let e = null; for (let i = 0; i < 40 && !e; i++) { const a = rast(0, 6.28), d = rast(8, 14), x = y.x + Math.cos(a) * d, z = y.z + Math.sin(a) * d; if (gidilir(x, z) && !YERLER.some(q => uz(q.x, q.z, x, z) < 6) && yolBul(y.x, y.z, x, z)) e = [x, z]; } e = e || enYakinGecit(y.x + 8, y.z); const n = Math.round(sinir(saglam(S.asker) * .75, 6, 34)); const b = { id: 'in' + S.sayac++, tip: 'haydut', f: 'esk', ad: 'Haydut ini', sabit: 1, x: e[0], z: e[1], d: rastOrdu('esk', n, Math.min(.5, .1 + S.gun / 160)), yol: [], k: 9 }; S.birlik.push(b); g.in = b.id; }
  S.gorev.push(g); return true;
}
function gorevBitir(g) {
  const i = S.gorev.indexOf(g); if (i < 0) return; S.gorev.splice(i, 1); S.altin += g.odul; defterYaz('Görev', g.odul); sanVer(6 + (g.bey ? 6 : 0)); itibarVer(2); const d = S.yer[g.yer];
  if (g.bey) { beyIlVer(g.bey, 14); const f = S.bey[g.bey].f; if (S.ilis[f] != null) S.ilis[f] = Math.min(100, S.ilis[f] + 5); nufuzVer(8); } else { d.ilis = Math.min(100, d.ilis + 12); if (g.veren != null) d.gi[g.veren] = Math.min(100, (d.gi[g.veren] || 0) + 12); d.acemi[1] = Math.min(6, d.acemi[1] + 2); if (d.bey === 'ben') d.halk = Math.min(100, d.halk + 5); if (S.ilis[d.f] != null) S.ilis[d.f] = Math.min(100, S.ilis[d.f] + 3); }
  yaz(`Görev tamam: ${g.ad}. ${g.odul} akçe kazandın.`, 1); xpVer('lider', 12);
}
function gorevKontrol(id) {
  for (const g of S.gorev.slice()) {
    if (g.tip === 'mektup' && g.hedef === id) { gorevBitir(g); continue; } if (g.yer !== id || g.bey) continue;
    if (g.tip === 'mal' && (S.mal[g.mal] || 0) >= g.n) { S.mal[g.mal] -= g.n; gorevBitir(g); } else if ((g.tip === 'haydut' && g.il >= g.n) || (g.tip === 'in' && g.il)) gorevBitir(g);
    else if (g.tip === 'esir') { const e = S.esir.filter(a => ASKER[a.t].f === 'esk'); if (say(e) >= g.n) { let k = g.n; for (const a of e) { const m = Math.min(k, a.n); a.n -= m; k -= m; } temizle(S.esir); gorevBitir(g); } }
  }
}
/* beylerin verdiği işler: düşman köyü yağmala ya da düşman bey ordusunu boz */
function beyGorev(bid) { const f = S.bey[bid].f; if (f !== S.krallik || S.gorev.some(g => g.bey === bid) || S.gun - (S.gorevG['b' + bid] || -99) < 6) return null; const d = fDusman(f)[0]; if (!d) return null; const r = karma(+bid.slice(1), gorevDonem(), 8), ev = fYer(f)[0], k = 1 + kademe() * .25; if (!ev) return null; if (r < .5) { const h = YERLER.filter(y => y.tur === 'y' && S.yer[y.id].f === d && S.yer[y.id].yagma <= S.gun).sort((a, b) => uz(a.x, a.z, S.x, S.z) - uz(b.x, b.z, S.x, S.z))[0]; if (h) return { bey: bid, yer: ev.id, tip: 'yagmaD', hedef: h.id, ad: `${h.ad} köyünü vur`, metin: `${BEYLIK[d].kisa} ordusunu ${h.ad} doyuruyor. Köyü vur, ambarlarını boşalt.`, odul: Math.round(650 * k), son: S.gun + 14 }; } return { bey: bid, yer: ev.id, tip: 'bozgun', hedefF: d, ad: `Bir ${BEYLIK[d].kisa} beyini yen`, metin: `${BEYLIK[d].kisa} beylerinden birini meydanda dize getir. Hangisi olursa olsun.`, odul: Math.round(900 * k), son: S.gun + 18 }; }

/* ---------- savaş sonu hesabı ----------
   r: {kazandi, benOlu:{t:n}, oldurme, dusman:[..başlangıç], kalan:[..], hasarX:{tek,mizrak,yay,binici}} */
function kayipUygula(olu) { let o = 0, y = 0; const dk = {}; const kr = Math.min(.92, .38 + etkin('hekim') * .004 + etki('yarali')); for (const t in olu) { const a = S.asker.find(q => q.t === t); if (!a) continue; const d = dk[t] = [0, 0]; for (let i = 0; i < olu[t]; i++) if (Math.random() < kr) { a.y = Math.min(a.n, a.y + 1); y++; d[1]++; } else { a.n--; o++; d[0]++; } } temizle(S.asker); return { olu: o, yarali: y, t: dk }; }
function ganimet(dus, k, ozel, yuk) {
  const g = gucu(dus), n = say(dus), z = { altin: Math.round(g * rast(4, 6) * k + 12), san: Math.max(1, Math.round(g * .16 * (ozel === 'bey' ? 1.6 : 1))), mal: {}, esya: [], esir: [] };
  S.altin += z.altin; defterYaz('Ganimet', z.altin); sanVer(z.san); if (yuk && yuk.n) { /* kervanın ya da köylünün gerçekten taşıdığı mal */ z.mal[yuk.m] = yuk.n; S.mal[yuk.m] = (S.mal[yuk.m] || 0) + yuk.n; } else for (let i = 0; i < Math.ceil(n / 7); i++) { const m = sec(ozel === 'kervan' ? MALLAR.slice(4) : ['tahil', 'tahil', 'et', 'kumas', 'demir', 'odun', 'kurk']), q = ozel === 'kervan' ? rastTam(2, 5) : 1; z.mal[m] = (z.mal[m] || 0) + q; S.mal[m] = (S.mal[m] || 0) + q; }
  const es = Math.min(.95, .22 + g / 170); for (let i = 0; i < 2; i++) if (Math.random() < es / (i + 1)) { const s = sinir(Math.round(1 + g / 90 + rast(-.6, 1)), 1, 5), e = sec(Object.values(ESYA).filter(q => q.s === s && q.yuva !== 'at')); z.esya.push(e.id); S.canta.push(e.id); }
  const es2 = 14 + kademe() * 8; for (const a of dus) { let q = 0; for (let i = 0; i < a.n; i++) if (Math.random() < .22 && say(S.esir) + say(z.esir) + q < es2) q++; if (q) z.esir.push({ t: a.t, n: q }); } z.esir.forEach(e => ekleAsker(S.esir, e.t, e.n));
  const px = g * 11 / Math.max(6, orduBoyu()) * (1 + etkin('lider') * .005) * (1 + etki('xp')); S.asker.forEach(a => a.x += px * a.n * rast(.8, 1.2)); if (!S.zafer) z.altin += (S.altin += 150, 150); S.moralEk = Math.min(30, S.moralEk + 6); xpVer('taktik', g * .3); xpVer('lider', g * .2); S.zafer++;
  return z;
}
