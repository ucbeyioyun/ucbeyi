/* Uçbeyi · kayıt: üç kayıt yeri, yedek kopya (IndexedDB), kendiliğinden kaydetme, yarım kalan savaşa dönüş, dosyaya yedek */
'use strict';
const KYER = {
  n: 3, ad: i => 'ucbeyi_kayit_' + i,
  bas() { let i = 1; try { i = +localStorage.getItem('ucbeyi_yuva') || 1; } catch (e) { } KAYITAD = this.ad(i >= 1 && i <= this.n ? i : 1); },
  no: () => +KAYITAD.slice(-1),
  sec(i) { i = +i; if (!(i >= 1 && i <= this.n)) return; KAYITAD = this.ad(i); try { localStorage.setItem('ucbeyi_yuva', i); } catch (e) { } },
  /* null: boş; {bozuk}: dolu ama okunamıyor (üstüne yazılmaz) */
  oku(i) { let h = null; try { h = localStorage.getItem(this.ad(i)); } catch (e) { } if (!h) return null; const s = YEDEK.coz(h); if (!s) return { i, bozuk: 1 }; const d = Object.values(s.yer).filter(y => y.bey === 'ben').length; return { i, ad: String(s.ad), gun: s.gun, san: s.san | 0, altin: s.altin | 0, asker: say(s.asker || []), toprak: d, t: s.t || 0, yarim: !!s.yarim }; },
  hepsi() { const l = []; for (let i = 1; i <= this.n; i++) l.push(this.oku(i)); return l; },
  bos() { for (let i = 1; i <= this.n; i++) if (!this.oku(i)) return i; return 0; },
  sil(i) { try { localStorage.removeItem(this.ad(i)); } catch (e) { } YEDEK.sil(i); BULUT.sil(i); if (this.no() === +i) { const k = this.hepsi().filter(q => q && !q.bozuk).sort((a, b) => b.t - a.t)[0]; if (k) this.sec(k.i); } }
};
const zamanAd = t => { const d = (Date.now() - t) / 6e4; return !t ? '' : d < 2 ? 'az önce' : d < 60 ? Math.round(d) + ' dakika önce' : d < 1440 ? Math.round(d / 60) + ' saat önce' : Math.round(d / 1440) + ' gün önce'; };

/* yedek kopya: tarayıcı ana kaydı silerse ya da kayıt bozulursa buradan döner */
const YEDEK = {
  coz(h) { try { const s = JSON.parse(h); return s && s.v === 1 && s.yer && Array.isArray(s.asker) && Number.isFinite(s.gun) && Number.isFinite(s.x) && Number.isFinite(s.altin) ? s : null; } catch (e) { return null; } },
  ac() { return this._d = this._d || new Promise((r, x) => { const q = indexedDB.open('ucbeyi', 1); q.onupgradeneeded = () => q.result.createObjectStore('kayit'); q.onsuccess = () => r(q.result); q.onerror = q.onblocked = () => x(q.error); }); },
  async al(k) { const d = await this.ac(); return new Promise(r => { const q = d.transaction('kayit').objectStore('kayit').get(k); q.onsuccess = () => r(q.result || null); q.onerror = () => r(null); }); },
  async koy(k, v) { const d = await this.ac(); return new Promise(r => { const t = d.transaction('kayit', 'readwrite'); v == null ? t.objectStore('kayit').delete(k) : t.objectStore('kayit').put(v, k); t.oncomplete = () => r(1); t.onerror = t.onabort = () => r(0); }); },
  yaz(i, j, t, gun) { const k = 's' + i; this.koy(k, { j, t }).catch(() => { }); if (this['g' + i] !== gun) { if (this['g' + i] != null) this.koy(k + 'g', { j, t }).catch(() => { }); this['g' + i] = gun; } },
  sil(i) { this.koy('s' + i).catch(() => { }); this.koy('s' + i + 'g').catch(() => { }); delete this['g' + i]; },
  /* sürüm yükseltmeden önceki hal, kayıt yerine göre ayrı durur */
  eski(i, h, s) { this.al('s' + i + 'o').then(y => { if (!y || y.sema !== (s.sema || 1)) return this.koy('s' + i + 'o', { j: h, t: s.t || Date.now(), sema: s.sema || 1 }); }).catch(() => { }); },
  /* geri alınabilecek kopyalar */
  async liste() { const l = []; for (let i = 1; i <= KYER.n; i++) for (const [e, ad] of [['g', 'bir önceki gün'], ['o', 'güncelleme öncesi']]) { const y = await this.al('s' + i + e).catch(() => null), s = y && this.coz(y.j); if (s) l.push({ k: 's' + i + e, i, ad: String(s.ad), gun: s.gun, tur: ad, t: y.t }); } return l; },
  /* açılışta bir kez: eksik ya da bozuk kaydı yedekten geri koyar */
  async bas() {
    const is = (async () => { let n = 0; for (let i = 1; i <= KYER.n; i++) { let h = null; try { h = localStorage.getItem(KYER.ad(i)); } catch (e) { } const s = h && this.coz(h); if (s) continue; for (const k of ['s' + i, 's' + i + 'g']) { const y = await this.al(k); if (y && this.coz(y.j)) { try { if (h) localStorage.setItem('ucbeyi_bozuk_' + i, h); localStorage.setItem(KYER.ad(i), y.j); n++; } catch (e) { } break; } } } return n; })().catch(() => 0);
    return Promise.race([is, new Promise(r => setTimeout(() => r(0), 2500))]);
  }
};

const KYT = {
  t: 0, uy: 0,
  /* her karede: haritada ve şehirde 20 sn'de bir, savaşta 6 sn'de bir */
  adim(dt) { if (!S || S.misafir || S.ortak) return; this.t += dt; if (OYUN.savas) { if (this.t > 6) { this.t = 0; if (S.yarim) this.sakla(1); } return; } if (this.t > 20 && (OYUN.mod === 'harita' || OYUN.mod === 'gez') && !OYUN.gec) { this.t = 0; if (this.sakla()) this.im(); } },
  sakla() { if (!S || S.misafir) return false; const v = OYUN.savas, y = OYUN.yerles; if (v && S.yarim && !v.bitti) { const u = v.ben; S.yarim.z = { olen: v.olen, dostOlen: v.dostOlen || {}, vur: v.vur | 0, bx: v.beceriX, ld: v.liderDustu ? 1 : 0, can: u.olu ? .12 : +(u.hp / u.max).toFixed(3) }; } if (y && y.mekan && !y.mekan.startsWith('ev:')) S.mek = [y.mekan, +y.ben.x.toFixed(1), +y.ben.z.toFixed(1)]; else if (!y) delete S.mek; return kaydet(); },
  im() { const k = $('kyd'); if (!k) return; k.classList.remove('on'); void k.offsetWidth; k.classList.add('on'); },
  hata() { if (this.uy) return; this.uy = 1; setTimeout(() => ARA.bilgi('Kayıt tutulamıyor', 'Bu tarayıcı kaydı saklamıyor. Gizli sekmedeysen normal sekmede aç, telefonun hafızası doluysa yer aç. Yoksa oyunu kapatınca ilerlemen gider.'), 50); },
  kalici() { if (this.kl) return; this.kl = 1; try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => { }); } catch (e) { } },

  /* ---------- yarım savaş ---------- */
  basla(ad, arg, ek) { if (S.ortak || S.misafir || AG.rol) return; if (AKIS.surdur) return; S.yarim = Object.assign({ ad, arg, gun: S.gun, t: Date.now() }, ek); },
  hedefVar(q) { if (q.ad === 'meydan') return !!birlikBul(q.arg[0]); if (q.ad === 'savun') return !!birlikBul(q.arg[1]); if (q.ad === 'hucum') return !!S.kusatma; return true; },
  /* savaşı kaldığı yerden kurar: ölenler düşülür, giriş bedeli (itibar, akçe) ikinci kez alınmaz */
  devam(cekil) {
    const q = S.yarim; if (!q) return; if (!this.hedefVar(q)) { delete S.yarim; kaydet(); return ANA.haritaya(); } ARA.kapat(true); const sk = {}; for (const k of ['itibar', 'altin', 'gunluk', 'ilis', 'moralEk', 'dusman', 'savas', 'turnuva', 'yolP']) if (S[k] !== undefined) sk[k] = JSON.stringify(S[k]);
    AKIS.surdur = { z: q.ad === 'turnuva' ? null : q.z || null, cekil }; const son = {}; try { if (q.ad === 'turnuva') { AKIS.trT = q.tr || 0; } const f = { meydan: () => AKIS.meydan(birlikBul(q.arg[0])), koyYagma: () => AKIS.koyYagma(q.arg[0]), hucum: () => AKIS.hucum(), savun: () => AKIS.savun(q.arg[0], birlikBul(q.arg[1])), turnuva: () => AKIS.turnuva(...q.arg) }[q.ad]; this.geriAl = () => { for (const k in sk) S[k] = JSON.parse(sk[k]); }; f(); } catch (e) { delete S.yarim; AKIS.surdur = null; kaydet(); ANA.haritaya(); throw e; }
  },
  /* basla() içinden çağrılır; true dönerse sahne kurulmaz */
  uygula(sp, son) {
    const q = AKIS.surdur; AKIS.surdur = null; if (!q) return false; this.geriAl(); const z = q.z || { olen: [{}, {}], dostOlen: {}, vur: 0, can: sp.can };
    const dus = (l, o) => { const k = Object.assign({}, o); return l.map(a => { const b = Object.assign({}, a), m = Math.min(b.n - (b.y || 0), k[b.t] || 0); if (m > 0) { b.n -= m; k[b.t] -= m; } return b; }).filter(b => b.n > 0); };
    const bitir = (kz, kc) => { const o = [Object.assign({}, z.olen[0]), Object.assign({}, z.olen[1])]; if (kc && sp.tip !== 'arena') S.asker.forEach(a => { const n = Math.round((a.n - a.y) * .22 * (1 - etki('cekil'))); if (n) o[0][a.t] = Math.max(o[0][a.t] || 0, n); }); delete S.yarim; son({ kazandi: kz, kacti: kc, olen: o, kacan: [{}, {}], dostOlen: z.dostOlen, vur: z.vur, dusen: [], dokum: [], can: z.can, tribun: 0 }); };
    if (q.cekil) { bitir(false, true); return true; }
    sp.ben = dus(sp.ben, z.olen[0]); sp.dusman = dus(sp.dusman, z.olen[1]); if (sp.dost) sp.dost = sp.dost.map(d => Object.assign({}, d, { d: dus(d.d, z.dostOlen[d.id] || {}) })); sp.can = Math.max(.12, z.can); if (z.ld) sp.lider = null; if (!say(sp.dusman) && !sp.lider) { bitir(true, false); return true; } sp.kalan = z; return false;
  },
  /* sahne kurulunca önceki kayıplar savaşın defterine işlenir */
  yukle(v, z) { for (const i of [0, 1]) for (const t in z.olen[i]) v.olen[i][t] = (v.olen[i][t] || 0) + z.olen[i][t]; for (const id in z.dostOlen) v.dostOlen[id] = Object.assign({}, z.dostOlen[id]); v.vur = (v.vur || 0) + z.vur; if (z.bx) for (const b in z.bx) v.beceriX[b] = (v.beceriX[b] || 0) + z.bx[b]; }
};
KYER.bas();
/* savaş sahnesi kurulamazsa bedelsiz dönebilmek için giriş öncesi hal */
for (const k of ['meydan', 'koyYagma', 'hucum', 'savun', 'turnuva']) { const f = AKIS[k]; AKIS[k] = function (...a) { KYT.onceki = S && !S.ortak && !S.misafir ? JSON.stringify(S) : null; return f.apply(this, a); }; }

/* çıkarken, arka plana geçerken, telefon sayfayı dondururken */
for (const [o, e] of [[window, 'pagehide'], [document, 'freeze']]) o.addEventListener(e, () => { try { KYT.sakla(); } catch (q) { } });

Object.assign(ARA, {
  yarimSavas() {
    const q = S.yarim, b = q.ad === 'meydan' ? birlikBul(q.arg[0]) : null, y = q.ad === 'savun' || q.ad === 'koyYagma' || q.ad === 'turnuva' ? YER[q.arg[0]] : q.ad === 'hucum' && S.kusatma ? YER[S.kusatma.id] : null, z = q.z, d = l => Object.values(l).reduce((a, n) => a + n, 0), tr = q.ad === 'turnuva'; this.kilitli = true;
    this.bas(this.baslik(tr ? 'Turnuvan sürüyor' : 'Savaş yarım kaldı', b ? kacis(b.ad) : y ? y.ad : '', '', false) + `<div class="pg"><p>${tr ? (q.arg[2] ? 'Sıradaki rakibin arenada bekliyor.' : 'Arenadan çıkmıştın, tur baştan başlar.') : z ? `Çıktığında ${d(z.olen[1])} düşman düşmüştü, ${d(z.olen[0])} kayıp vermiştin. Kalanlarla sürdürürsün.` : 'Saflar dizilmişti, savaş başlamak üzereydi.'}</p><button class="ana" data-a="yarimDevam">Kaldığım yerden devam et</button><button data-a="yarimCekil">${tr ? 'Turnuvadan çekil' : 'Geri çekil'}</button>${tr ? '' : '<p class="sl">Çekilirken askerinin yaklaşık beşte biri geride kalır.</p>'}</div>`);
  },
  kayitlar() {
    const l = KYER.hepsi(), b = OYUN.yuvaSil; this.bas(this.baslik('Kayıtlar', 'Üç ayrı oyun saklayabilirsin') + `<div class="pg">${l.map((k, j) => { const i = j + 1; return !k ? `<div class="st"><span class="ad">${i}</span><div><b>Boş yer</b><small>Yeni bir karakter başlat</small></div><button data-a="yuvaYeni:${i}">Yeni oyun</button></div>` : k.bozuk ? `<div class="st"><span class="ad">${i}</span><div><b>Okunamayan kayıt</b><small>Bu kayıt bozulmuş ya da oyunun başka sürümünden</small></div><button data-a="yuvaSil:${i}">${b === i ? 'Eminim, sil' : 'Sil'}</button></div>` : `<div class="st"><span class="ad">${i}</span><div><b>${kacis(k.ad)}, ${k.gun}. gün</b><small>${k.asker} asker, ${f0(k.altin)} akçe, ${k.san} şan${k.toprak ? `, ${k.toprak} toprak` : ''}. ${zamanAd(k.t)}${k.yarim ? '. Savaş yarım' : ''}</small></div><button data-a="yuvaSil:${i}" class="${b === i ? 'ana' : ''}">${b === i ? 'Eminim, sil' : 'Sil'}</button><button class="${b === i ? '' : 'ana'}" data-a="yuvaAc:${i}">Oyna</button></div>`; }).join('')}<h3>Geri dön</h3><p class="sl">Oyun, bir önceki günün ve son güncelleme öncesinin kopyasını ayrıca saklar. Kopya boş bir yere açılır, şimdiki oyununa dokunmaz.</p><button data-a="kopyalar">Eski kopyaları göster</button><h3>Başka telefondan getir</h3><p class="sl">Ayarlar ekranından aldığın yedek dosyasını ya da kayıt kodunu buraya yükle.</p><button data-a="dosyaSec">Yedek dosyası yükle</button><textarea id="kodG" placeholder="Ya da kayıt kodunu buraya yapıştır"></textarea><button data-a="kodYukle">Koddan yükle</button></div>`, '', this._yn);
  },
  kopyaListe() { const l = DUG._kp || []; this.bas(this.baslik('Eski kopyalar', 'Seçtiğin kopya boş bir kayıt yerine açılır') + `<div class="pg">${l.length ? l.map(k => `<div class="st"><span class="ad">${k.i}</span><div><b>${kacis(k.ad)}, ${k.gun}. gün</b><small>${k.tur}, ${zamanAd(k.t)}</small></div><button data-a="kopyaAc:${k.k}">Aç</button></div>`).join('') : '<p>Henüz saklanmış kopya yok.</p>'}<button data-a="kayitlar">Kayıtlara dön</button></div>`); },
  /* ayarlar ekranındaki bölüm */
  kayitBolum() { return S && !S.misafir ? `<h3>Kayıt</h3><p class="sl">Oyun 20 saniyede bir ve sen çıkarken kendini kaydeder. Aynı tarayıcıdan girince kaldığın yerden sürer. Telefon değiştireceksen yedek al.</p><div class="iki"><button data-a="kydSimdi">Şimdi kaydet</button><button data-a="dosyaVer">Yedek al</button></div><button data-a="kodAl">Kayıt kodunu kopyala</button>` : ''; }
});
Object.assign(DUG, {
  async kopyalar() { const l = await YEDEK.liste(); DUG._kp = l; ARA.ac('kopyaListe'); }, async kopyaAc(k) { const y = await YEDEK.al(k); if (y) DUG._yukle(y.j); },
  egitGec() { if (S) S.egit = 1; REH.sus(); }, yarimDevam() { KYT.devam(0); }, yarimCekil() { KYT.devam(1); },
  kayitlar() { OYUN.yuvaSil = 0; ARA.ac('kayitlar'); },
  yuvaSil(i) { i = +i; if (OYUN.yuvaSil !== i) { OYUN.yuvaSil = i; return ARA.yenile(); } OYUN.yuvaSil = 0; KYER.sil(i); ARA.bildir('Kayıt silindi.'); ARA.yenile(); },
  yuvaAc(i) { KYER.sec(i); DUG.devam(); }, yuvaYeni(i) { OYUN.yuvaH = +i; DUG.yeni(); },
  kydSimdi() { ARA.bildir(KYT.sakla() ? 'Kaydedildi.' : 'Kaydedilemedi.', !S); },
  dosyaVer() {
    KYT.sakla(); const ad = `ucbeyi-${String(S.ad).toLowerCase().replace(/[^a-z0-9]+/gi, '') || 'kayit'}-${S.gun}gun.txt`, f = new File([JSON.stringify(S)], ad, { type: 'text/plain' }); const indir = () => { const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = ad; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); ARA.bildir('Yedek dosyası indiriliyor.'); };
    if (window.claude) return DUG.kodAl(); let pay = false; try { pay = !TUS && navigator.canShare && navigator.canShare({ files: [f] }); } catch (e) { } if (pay) navigator.share({ files: [f], title: 'Uçbeyi kaydı' }).catch(e => { if (!e || e.name !== 'AbortError') indir(); }); else indir();
  },
  dosyaSec() { const g = document.createElement('input'); g.type = 'file'; g.accept = '.txt,.json,text/plain,application/json'; g.onchange = async () => { const f = g.files && g.files[0]; if (!f) return; if (f.size > 3e6) return ARA.bildir('Bu bir kayıt dosyası değil.', 1); DUG._yukle(await f.text()); }; g.click(); },
  kodAl() { KYT.sakla(); DUG.kopyala(btoa(unescape(encodeURIComponent(JSON.stringify(S))))); }, kodYukle() { DUG._yukle($('kodG').value); },
  /* açılış ekranından alınan toplu yedek: sığan kayıtlar boş yerlere konur */
  _topluYukle(m) { let l = []; try { l = JSON.parse(m).kayitlar.map(s => YEDEK.coz(JSON.stringify(s))).filter(Boolean).map(s => { delete s.misafir; delete s.ortak; return yukselt(s); }); } catch (e) { } if (!l.length) return ARA.bildir('Yedek dosyası okunamadı.', 1); if (S) KYT.sakla(); let n = 0; for (const s of l) { const i = KYER.bos(); if (!i) break; KYER.sec(i); const o = S; S = s; kaydet(); S = o; n++; } S = null; ANA.menuye(); ARA.bildir(n ? `${n} kayıt yüklendi.${n < l.length ? ' Yer kalmadığı için gerisi yüklenmedi.' : ''}` : 'Üç kayıt yeri de dolu. Önce birini sil.', 1); },
  /* gelen kayıt açık oyunun üstüne yazılmaz, boş yere konur */
  _yukle(m) {
    let s = null; m = String(m || '').trim(); if (!m) return ARA.bildir('Önce kodu yapıştır.', 1); if (m.includes('ucbeyiYedek')) return DUG._topluYukle(m); try { s = YEDEK.coz(m) || YEDEK.coz(decodeURIComponent(escape(atob(m.replace(/\s+/g, ''))))); if (s) { delete s.misafir; delete s.ortak; s = yukselt(s); } } catch (e) { s = null; } if (!s) return ARA.bildir('Kayıt okunamadı. Tamamını aldığından emin ol.', 1);
    const i = KYER.bos(); if (!i) return ARA.bildir('Üç kayıt yeri de dolu. Önce birini sil.', 1); if (S) KYT.sakla(); ANA.yerleskedenCik(true); KYER.sec(i); S = s; kaydet(); ANA.haritaya(); ARA.bildir('Kayıt yüklendi.');
  }
});
