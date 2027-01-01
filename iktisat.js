/* Uçbeyi · iktisat ve siyaset: kervanlar gerçek mal taşır, şehir tüketir, kuşatma yolu keser.
   Beyliklerin hazinesi, maaş gideri ve kararlarının nedeni vardır; hepsi oyuncuya gösterilir. */
'use strict';
const HAZBAS = 5200, npcYer = f => YERLER.filter(y => S.yer[y.id].f === f && S.yer[y.id].bey !== 'ben' && !oyuncuYeri(S.yer[y.id]));
const hazne = f => { S.haz = S.haz || {}; if (S.haz[f] == null) S.haz[f] = HAZBAS; return S.haz[f]; }, haznVer = (f, n) => { if (!ANA_BEYLIK.includes(f)) return; hazne(f); S.haz[f] = Math.max(-4000, Math.min(60000, S.haz[f] + n)); };
const kusatilmis = id => !!(S.yer[id].kus || (S.kusatma && S.kusatma.id === id));
/* oyuncununkiyle aynı gelir ve maaş cetveli; yalnız oyuncu yetenekleri katılmaz */
const npcGelir = f => npcYer(f).reduce((t, y) => { const d = S.yer[y.id]; if (d.yagma > S.gun) return t; const b = y.tur === 's' ? 2.4 : y.tur === 'b' ? 1.5 : y.tur === 'k' ? .8 : 1; return t + d.refah * b * (d.halk < 24 ? .35 : .6 + d.halk / 150) * (1 + d.bina.pazar * .25) * (kusatilmis(y.id) ? .3 : 1); }, 0);
const npcUcret = f => S.birlik.reduce((t, b) => t + (b.tip === 'bey' && b.f === f ? b.d.reduce((q, a) => q + ASKER[a.t].ucret * a.n, 0) : 0), 0) + npcYer(f).reduce((t, y) => t + S.yer[y.id].mil.reduce((q, a) => q + ASKER[a.t].ucret * a.n, 0), 0) * .4;
const erzakOrt = f => { const l = YERLER.filter(y => y.tur !== 'k' && S.yer[y.id].f === f); return l.length ? l.reduce((t, y) => t + S.yer[y.id].stok.tahil, 0) / l.length : 0; }, halkOrt = f => { const l = YERLER.filter(y => S.yer[y.id].f === f); return l.length ? l.reduce((t, y) => t + (S.yer[y.id].halk == null ? 60 : S.yer[y.id].halk), 0) / l.length : 0; };
const NPCASKER = 26; /* yeni askerin hazineye bedeli */

/* ---------- pazar: üretim, tüketim, teslimat ---------- */
function stokGun(y, d) {
  const kus = kusatilmis(y.id), kis = mevsim() === 3; for (const m in d.stok) { const yem = MAL[m].yem, h = stokHedef(y, m); let hedef = y.tur === 'y' ? h * (kis && yem ? .8 : 1) : h * (yem ? .74 : .84), hiz = .16; if (kus) { hedef = 0; hiz = yem ? .2 : .03; } d.stok[m] = Math.max(0, d.stok[m] + (hedef - d.stok[m]) * hiz + rast(-1, 1)); }
  const a = acMi(y.id); if (a > .45 && y.tur !== 'k') { d.refah = Math.max(5, d.refah - a * .9); d.halk = Math.max(0, d.halk - a * 1.6); } if (kus && a > .6 && y.tur !== 'y' && d.mil.length) { for (const q of d.mil) q.n -= Math.random() < .5 ? Math.ceil(q.n * .03) : 0; temizle(d.mil); }
}
/* ---------- kervan: bol olduğu yerden alır, kıt ve pahalı olduğu yere götürür ---------- */
function kervanTicaret(b, id) {
  const gidebilir = q => (q.tur === 's' || q.tur === 'b') && q.id !== id && !savasta(b.f, S.yer[q.id].f) && !kusatilmis(q.id); let en = null;
  if (id) { const st = S.yer[id]; if (b.mal && !savasta(b.f, st.f)) { st.stok[b.mal.m] = (st.stok[b.mal.m] || 0) + b.mal.n; st.refah = Math.min(100, st.refah + .25 + (b.mal.m === 'tahil' && acMi(id) > .3 ? .8 : 0)); haznVer(st.f, Math.round(b.mal.n * malFiyat(id, b.mal.m) * .06)); haznVer(b.f, Math.round(b.mal.n * malFiyat(id, b.mal.m) * .05)); b.son = { m: b.mal.m, n: b.mal.n, nere: id }; b.mal = null; }
    const o = []; for (const q of YERLER) { if (!gidebilir(q)) continue; const u = uz(q.x, q.z, YER[id].x, YER[id].z); for (const m of MALLAR) { const faz = (st.stok[m] || 0) - 9; if (faz < 5) continue; const n = Math.min(16, Math.floor(faz * .55)), kar = (malFiyat(q.id, m) * .92 - malFiyat(id, m) * 1.04) * n * (m === 'tahil' ? 1 + acMi(q.id) * 2.5 : 1) / (u + 22); if (kar > 0) o.push([kar * rast(.75, 1.25), q, m, n]); } }
    o.sort((p, q) => q[0] - p[0]); en = o[0]; if (en) { st.stok[en[2]] -= en[3]; b.mal = { m: en[2], n: en[3] }; b.nere = id; } }
  const h = en ? en[1] : sec(YERLER.filter(gidebilir)); if (h) { b.hedef = h.id; git(b, h.x, h.z); }
}
/* yolda hedef kuşatılırsa başka pazara döner */
function kervanYol(b) { const h = b.hedef && YER[b.hedef]; if (!h || b.sahip === 'ben' || !(kusatilmis(h.id) || savasta(b.f, S.yer[h.id].f))) return; const q = YERLER.filter(y => (y.tur === 's' || y.tur === 'b') && y.id !== h.id && !kusatilmis(y.id) && !savasta(b.f, S.yer[y.id].f)).sort((a, c) => uz(a.x, a.z, b.x, b.z) - uz(c.x, c.z, b.x, b.z))[0]; if (q) { b.hedef = q.id; git(b, q.x, q.z); } }
/* mal taşıyan birlik dağılınca yük kazanana kalır, üreten yerin refahı düşer */
function yukKaybi(b, al) { if (!b.mal || !b.mal.n) return; const k = b.koy || b.nere; if (k && S.yer[k]) S.yer[k].refah = Math.max(5, S.yer[k].refah - 1.2); if (al && ANA_BEYLIK.includes(al.f)) haznVer(al.f, Math.round(b.mal.n * MAL[b.mal.m].fiyat * .5)); }

/* ---------- beyliklerin günlük hesabı ---------- */
function hazGun() {
  for (const f of ANA_BEYLIK) { if (!fYer(f).length) continue; const g = npcGelir(f), u = npcUcret(f) * .72; haznVer(f, g - u); S.hazD = S.hazD || {}; S.hazD[f] = [Math.round(g), Math.round(u)]; const v = S.vas && S.vas[f]; if (v) { const p = Math.round(Math.max(0, g) * .12); haznVer(f, -p); if (v.l === 'ben') { S.altin += p; defterYaz('Haraç', p); } else haznVer(v.l, p); }
    if (hazne(f) > 9000 && Math.random() < .25) { /* dolu hazine toprağa harcanır */ const y = sec(npcYer(f).filter(q => q.tur !== 'y')), d = y && S.yer[y.id]; if (d) { const q = Object.keys(YAPI).filter(k => (d.bina[k] || 0) < 3)[Math.floor(Math.random() * 3)]; if (q) { haznVer(f, -1800 * (1 + (d.bina[q] || 0))); d.bina[q] = (d.bina[q] || 0) + 1; } else haznVer(f, -900); d.refah = Math.min(100, d.refah + 2); d.halk = Math.min(100, d.halk + 4); } }
    if (hazne(f) < 0) for (const b of S.birlik) if (b.tip === 'bey' && b.f === f && !b.kus) { for (const a of b.d) if (a.n > 2) a.n -= Math.ceil(a.n * .05); temizle(b.d); } }
  for (const k in S.gec || {}) { S.gec[k] *= .97; if (Math.abs(S.gec[k]) < .5) delete S.gec[k]; }
}
const kinVer = (a, b, n) => { if (!a || !b || a === b || a === 'esk' || b === 'esk') return; S.gec = S.gec || {}; const k = anahtar(a, b); S.gec[k] = sinir((S.gec[k] || 0) + n, -40, 60); }, kin = (a, b) => (S.gec || {})[anahtar(a, b)] || 0;
const topragi = (a, b) => SAHLAR.filter(y => y.f0 === a && S.yer[y.id].f === b), sinirUz = (a, b) => { let m = 1e9; for (const p of fYer(a)) for (const q of fYer(b)) m = Math.min(m, uz(p.x, p.z, q.x, q.z)); return m; };
const savasSay = f => ANA_BEYLIK.concat(S.krallik === 'ben' ? ['ben'] : []).filter(q => q !== f && S.savas[anahtar(f, q)]).length;
const tamGuc = f => fGuc(f) + (f === 'ben' ? gucu(S.asker) * .5 : 0);

/* a, b'ye savaş açar mı: her etken adıyla */
function savasPuan(a, b) {
  const l = [['Alışkanlık: barış kolaydır', -18]], r = tamGuc(a) / Math.max(30, tamGuc(b)), t = topragi(a, b), u = sinirUz(a, b), h = hazne(a), e = erzakOrt(a), k = halkOrt(a), s = savasSay(a), ki = Math.round(kin(a, b)); l.push([r >= 1 ? 'Ordusu daha güçlü' : 'Ordusu daha zayıf', Math.round(sinir((r - 1) * 20, -26, 24))]); if (t.length) l.push([`${t.slice(0, 2).map(y => y.ad).join(', ')} üzerinde hakkı var`, Math.min(30, t.length * 13)]); l.push(u < 42 ? ['Sınır komşusu', 7] : ['Sınırı uzak', -12]); if (ki) l.push([ki > 0 ? 'Eski kan davası' : 'Eski dostluk', ki > 0 ? Math.min(20, ki) : Math.max(-18, ki)]); if (b === 'ben') l.push(['Sana bakışı', -Math.round((S.ilis[a] || 0) * .3)]); if (h < 1500) l.push(['Hazinesi dar', -18]); else if (h > 9000) l.push(['Hazinesi dolu', 8]); if (e < 11) l.push(['Ambarları boş', -10]); if (k < 42) l.push(['Halkı yorgun', -9]); if (s) l.push(['Başka savaşı var', -17 * s]); if (savasSay(b) > 0 && r > .8) l.push([`${BEYLIK[b].kisa} zaten meşgul`, 9]); return { l, t: l.reduce((q, w) => q + w[1], 0) };
}
/* a, b ile barışı ne kadar ister */
function barisPuan(a, b) { const g = S.gun - (S.savasG[anahtar(a, b)] || 1), r = tamGuc(a) / Math.max(30, tamGuc(b)), l = [['Savaşın süresi', Math.round(Math.min(55, g * 1.15))], ['Gurur', -15], [r < 1 ? 'Yeniliyor' : 'Üstün durumda', Math.round(sinir((1 - r) * 18, -14, 18))]], t = topragi(a, b).length; if (hazne(a) < 1200) l.push(['Hazine boşaldı', 14]); if (erzakOrt(a) < 11) l.push(['Kıtlık', 8]); if (halkOrt(a) < 42) l.push(['Halk barış istiyor', 9]); if (savasSay(a) > 1) l.push(['İki cephede savaşıyor', 12]); if (t) l.push(['Kaybettiği toprak geride', -Math.min(16, t * 6)]); return { l, t: l.reduce((q, w) => q + w[1], 0) }; }
const enNeden = (p, yon, n = 2) => p.l.filter(q => q[1] * yon > 0 && !/Alışkanlık|Gurur/.test(q[0])).sort((a, b) => (b[1] - a[1]) * yon).slice(0, n).map(q => q[0]);
const nedenYaz = (a, b, tip, n) => { S.neden = S.neden || {}; S.neden[anahtar(a, b)] = { g: S.gun, tip, a, n }; };
function ittPuan(a, b) { const ort = ANA_BEYLIK.concat('ben').filter(q => q !== a && q !== b && S.savas[anahtar(a, q)] && S.savas[anahtar(b, q)]); return { ort, t: ort.length * 20 - 12 - Math.max(0, kin(a, b)) * .8 - topragi(a, b).length * 9 - topragi(b, a).length * 9 + Math.max(0, -kin(a, b)) * .6 }; }
/* zayıf beylik güçlünün himayesine girer mi */
function vasalPuan(f, l) { const r = tamGuc(f) / Math.max(30, tamGuc(l)), n = fYer(f).length, L = [['Güç farkı', Math.round(sinir((.45 - r) * 70, -40, 30))], ['Kalan toprağı', n <= 1 ? 18 : n <= 2 ? 8 : n <= 3 ? -6 : -24], ['Hazinesi', hazne(f) < 0 ? 12 : hazne(f) < 1500 ? 5 : -4], ['Bağımsızlık gururu', -16]]; if (S.savas[anahtar(f, l)]) L.push(['Sizinle savaşta', 8]); if (l === 'ben') L.push(['Sana bakışı', Math.round((S.ilis[f] || 0) * .25)]); const k = Math.round(kin(f, l)); if (k > 4) L.push(['Kan davası', -Math.min(14, k)]); return { l: L, t: L.reduce((a, q) => a + q[1], 0) }; }
function vasalYap(f, l) { S.vas = S.vas || {}; for (const q in S.vas) if (S.vas[q].l === f) delete S.vas[q]; S.vas[f] = { l, g: S.gun }; if (S.savas[anahtar(f, l)]) barisYap(f, l); delete S.ates[anahtar(f, l)]; S.ittifak[anahtar(f, l)] = S.gun + 40; yaz(`${BEYLIK[f].ad}, ${l === 'ben' ? 'senin' : BEYLIK[l].ad} himayesine girdi. Gelirinin yüzde 12'sini haraç verecek.`, 1); }
function vasalGun() { S.vas = S.vas || {}; for (const f in S.vas) { const l = S.vas[f].l; if (!fYer(f).length || !(l === 'ben' ? S.krallik === 'ben' : fYer(l).length) || S.savas[anahtar(f, l)]) { delete S.vas[f]; continue; } if (tamGuc(f) > tamGuc(l) * .75 && Math.random() < .2) { delete S.vas[f]; delete S.ittifak[anahtar(f, l)]; kinVer(f, l, 8); yaz(`${BEYLIK[f].ad} toparlandı, ${l === 'ben' ? 'sana' : BEYLIK[l].ad + ' beyliğine'} bağlılığını kopardı.`, 1); continue; } S.ittifak[anahtar(f, l)] = Math.max(S.ittifak[anahtar(f, l)] || 0, S.gun + 12); } }

/* günlük siyaset: her beylik üç günde bir durumunu tartar */
function siyasetGun() {
  const oy = (S.ortak ? OD.beylikler() : []), hep = ANA_BEYLIK.concat(S.krallik === 'ben' ? ['ben'] : [], oy).filter(q => q === 'ben' || oy.includes(q) || fYer(q).length); vasalGun();
  for (const a of ANA_BEYLIK) { if (!fYer(a).length || Math.random() > .34) continue;
    for (const b of hep) { if (b === a || !S.savas[anahtar(a, b)]) continue; if (b === 'ben' || oy.includes(b)) continue; const p = barisPuan(a, b), q = barisPuan(b, a); if (p.t + q.t > 14 && Math.min(p.t, q.t) > -8 && Math.random() < .5) { const n = enNeden(p.t > q.t ? p : q, 1); nedenYaz(a, b, 'baris', n); const z = p.t > q.t ? a : b, k = z === a ? b : a, h = Math.round(Math.max(0, hazne(z)) * .15); if (h > 100) { haznVer(z, -h); haznVer(k, h); } barisYap(a, b); if (n[0]) yaz(`Barışın nedeni: ${n.join(', ').toLocaleLowerCase('tr')}.`, 0); break; } }
    if (S.vas[a]) continue; /* himayedeki beylik kendi başına savaş açmaz */
    let en = null; for (const b of hep) { const k = anahtar(a, b); if (b === a || S.savas[k] || S.ittifak[k] || atesVar(a, b)) continue; if (b === 'ben' && S.gun < 12) continue; const p = savasPuan(a, b); if (!en || p.t > en.p.t) en = { b, p }; }
    if (en && en.p.t > rast(4, 20)) { const n = enNeden(en.p, 1); nedenYaz(a, en.b, 'savas', n); savasAc(a, en.b, n[0] ? n[0].toLocaleLowerCase('tr') : ''); continue; }
    for (const b of ANA_BEYLIK) { const k = anahtar(a, b); if (b === a || !fYer(b).length || S.savas[k] || S.ittifak[k]) continue; const p = ittPuan(a, b); if (p.t > 4 && Math.random() < .25) { nedenYaz(a, b, 'ittifak', p.ort.map(q => `Ortak düşman ${BEYLIK[q].kisa}`)); ittifakKur(a, b, 25); break; } }
    const l = hep.filter(q => q !== a && q !== 'ben' && !oy.includes(q) && !S.vas[q]).map(q => [vasalPuan(a, q), q]).sort((p, q) => q[0].t - p[0].t)[0]; if (l && l[0].t > 12 && Math.random() < .2) { nedenYaz(a, l[1], 'vasal', enNeden(l[0], 1)); vasalYap(a, l[1]); } }
  /* açlık ve kuşatma yorgunu halk ayaklanabilir */
  for (const y of SAHLAR) { const d = S.yer[y.id]; if (d.bey === 'ben' || oyuncuYeri(d) || d.kus || d.halk > 24 || Math.random() > .05) continue; const g = gucu(d.mil), nd = [acMi(y.id) > .4 ? 'kıtlık' : '', d.hasar > .3 ? 'kuşatma yıkımı' : '', y.f0 !== d.f ? 'yabancı sancak' : ''].filter(Boolean); if (y.f0 !== d.f && fYer(y.f0).length && !S.ittifak[anahtar(y.f0, d.f)] && g < 60 + d.refah) { const e = d.f; yerAl(y.id, y.f0, (BEYLER.find(b => S.bey[b.id].f === y.f0) || {}).id || null, rastOrdu(y.f0, 22, .25)); d.halk = 58; kinVer(y.f0, e, 6); yaz(`${y.ad} ayaklandı, ${BEYLIK[y.f0].ad} sancağını çekti. Neden: ${nd.join(', ') || 'ağır yönetim'}.`, 1); } else { for (const a of d.mil) a.n -= Math.ceil(a.n * .2); temizle(d.mil); d.halk = 40; yaz(`${y.ad} sokaklarında isyan bastırıldı. Neden: ${nd.join(', ') || 'ağır yönetim'}.`); } }
}

/* ---------- ekranda ---------- */
const hazAd = f => { const h = hazne(f); return h < 0 ? 'Boş, asker maaş alamıyor' : h < 1500 ? 'Dar' : h < 6000 ? 'Yeterli' : h < 15000 ? 'Dolu' : 'Taşıyor'; }, erzAd = f => { const e = erzakOrt(f); return e < 11 ? 'Kıtlık var' : e < 18 ? 'İdare ediyor' : 'Bol'; };
function mallar1(b) { return b && b.mal && b.mal.n ? `${b.mal.n} yük ${MAL[b.mal.m].ad.toLowerCase()}` : ''; }

Object.assign(ARA, {
  /* bir beyliğin durumu: güç, hazine, erzak, kararlarının nedeni */
  devlet(f) {
    if (f === 'ben' && S.krallik !== 'ben') return; const hep = ANA_BEYLIK.concat(S.krallik === 'ben' ? ['ben'] : []).filter(q => q !== f && (q === 'ben' || fYer(q).length)), d = (S.hazD || {})[f], ben = f === 'ben', v = S.vas[f], hm = Object.keys(S.vas).filter(q => S.vas[q].l === f), ned = q => { const n = (S.neden || {})[anahtar(f, q)]; return n && n.n && n.n.length ? n : null; };
    let g = `<div class="kars"><div><b>${Math.round(tamGuc(f))}</b><i>Güç</i></div><span></span><div><b>${fYer(f).length}</b><i>Şehir, kasaba, kale</i></div></div>` + (ben ? '' : sr('Hazinesi', d ? `Günde ${f0(d[0])} gelir, ${f0(d[1])} gider` : '', `<span class="ad">${hazAd(f)}</span>`)) + sr('Ambarları', 'Şehir, kasaba ve köylerinin tahılı', `<span class="ad">${erzAd(f)}</span>`) + sr('Halkı', '', `<span class="ad">${halkAd(halkOrt(f))}</span>`);
    if (v) g += `<p class="ak">${v.l === 'ben' ? 'Senin' : BEYLIK[v.l].ad} himayesinde, gelirinin yüzde 12'sini haraç veriyor.</p>`; if (hm.length) g += `<p class="ak">Himayesindekiler: ${hm.map(q => BEYLIK[q].kisa).join(', ')}.</p>`;
    g += `<h3>Komşularıyla</h3>` + hep.map(q => { const k = anahtar(f, q), sv = S.savas[k], it = S.ittifak[k], at = atesVar(f, q), n = ned(q); return `<div class="st"><i class="flama" style="background:${fRenk(q)}"></i><div><b>${BEYLIK[q].kisa}: ${sv ? '<span class="kt">savaşta</span>' : it ? '<span class="iy">müttefik</span>' : at ? `ateşkes, ${S.ates[k] - S.gun} gün` : 'barışta'}</b><small>${n ? `${{ savas: 'Savaşın nedeni', baris: 'Barışın nedeni', ittifak: 'İttifakın nedeni', vasal: 'Himayenin nedeni' }[n.tip]} (${n.g}. gün): ${n.n.join(', ')}` : sv ? 'Eski bir sınır kavgası' : ''}</small></div></div>`; }).join('');
    if (!ben && S.krallik === 'ben' && !S.savas[anahtar(f, 'ben')]) { const p = savasPuan(f, 'ben'); g += `<h3>Sana savaş açar mı?</h3><p>${p.t > 12 ? 'Hazırlanıyorlar.' : p.t > 0 ? 'Fırsat kolluyorlar.' : 'Şimdilik niyetleri yok.'}</p>${nedenler(p)}`; }
    if (!ben && S.krallik === 'ben' && !v && !hm.length) { const p = vasalPuan(f, 'ben'); g += `<h3>Himayene girer mi?</h3>${nedenler(p)}<button class="ana" data-a="vasalIste:${f}" ${p.t < 0 ? 'disabled' : ''}>${p.t < 0 ? 'Henüz boyun eğmezler' : 'Himayene al'}</button>`; }
    this.bas(this.baslik(BEYLIK[f].ad, v ? 'Himaye altında' : hazAd(f) === 'Boş, asker maaş alamıyor' && !ben ? 'Hazinesi boş' : 'Beylik durumu', fRenk(f)) + `<div class="pg">${g}<button class="sade" data-a="sek:beylik:siyaset">Geri</button></div>`, '', this._yn);
  }
});
Object.assign(DUG, { devlet(f) { ARA.ac('devlet', f); }, vasalIste(f) { if (S.krallik !== 'ben' || S.vas[f] || vasalPuan(f, 'ben').t < 0) return; nedenYaz(f, 'ben', 'vasal', enNeden(vasalPuan(f, 'ben'), 1)); vasalYap(f, 'ben'); sanVer(20); SES.cal('zafer'); kaydet(); ARA.yenile(); } });
