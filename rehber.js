/* Uçbeyi · rehber: sıradaki işi haritada gösterir, düğmeleri parlatır, ilk savaşta kontrolleri uygulatarak öğretir */
'use strict';
const REH = {
  t: 0, h: null,
  azaldi: () => S.adim > 0 && S.adim < 5 && orduBoyu() < 8 && S.altin >= 90,
  /* sıradaki adımın en uygun yeri; {tip, id, x, z, ad, m} */
  bul() {
    if (!S || S.misafir || S.birlesti) return null; const yk = (l, k = () => 0) => l.map(y => [y, uz(y.x, y.z, S.x, S.z) + k(y)]).sort((a, b) => a[1] - b[1]).map(q => q[0])[0], yer = (y, m) => y ? { tip: 'yer', id: y.id, x: y.x, z: y.z, ad: y.ad, m } : null, dost = y => !banaDusman(S.yer[y.id].f), saglam = y => S.yer[y.id].yagma <= S.gun, pan = (p, m) => ({ tip: 'panel', p, m });
    const cete = () => { const g = gucu(S.asker) + 6, l = S.birlik.filter(b => b.tip === 'haydut' && !b.sabit && uz(b.x, b.z, S.x, S.z) < 46), z = l.filter(b => gucu(b.d) < g * 1.05), b = yk(z.length ? z : []); return b ? { tip: 'birlik', id: b.id, x: b.x, z: b.z, ad: b.ad, m: `${b.ad}, ${say(b.d)} kişi. Dokun, peşine düş` } : pan('gorevler', 'Yakında dişine göre çete yok. Askerini çoğalt, yolda ararsın'); };
    if (S.altin < 60 && orduBoyu() < 6 && !S.zafer) return yer(yk(YERLER.filter(y => y.tur === 'y' && dost(y) && saglam(y))), 'En yakın köyde tarlada çalış');
    if (this.azaldi()) { const y = yk(YERLER.filter(y => y.tur !== 'k' && dost(y) && saglam(y) && S.yer[y.id].acemi[0] + S.yer[y.id].acemi[1] > 1)); if (y) return yer(y, `Ordun azaldı. ${y.ad}, asker topla`); }
    switch (S.adim) {
      case 0: return yer(yk(YERLER.filter(y => y.tur !== 'k' && dost(y) && saglam(y) && S.yer[y.id].acemi[0] + S.yer[y.id].acemi[1] > 1)), 0);
      case 1: return cete();
      case 2: return yer(yk(YERLER.filter(y => (y.tur === 's' || y.tur === 'b') && dost(y))), 0);
      case 3: return S.asker.some(a => a.x >= ASKER[a.t].xp && ASKER[a.t].ust.some(u => terfiBedel(u) <= S.altin)) ? pan('ordu', 'Terfi bekleyen askerin var. Dokun, Ordu ekranı açılsın') : Object.assign(cete(), { not: 1 });
      case 4: return cete();
      case 5: return yer(yk(YERLER.filter(y => y.tur === 's' && dost(y))), 0);
      case 6: { const l = YERLER.filter(y => y.tur !== 'y' && banaDusman(S.yer[y.id].f)); return l.length ? yer(yk(l, y => say(S.yer[y.id].mil) * .5), 0) : pan('beylik', 'Önce bir sancakla savaş gerek. Dokun, siyasete bak'); }
      case 7: return pan('beylik', 'Dokun, Beylik ekranından ilan et');
      default: return yer(yk(YERLER.filter(y => y.tur === 's' && S.yer[y.id].bey !== 'ben')), 0);
    }
  },
  al() { const t = performance.now(); if (!this.h || t - this.t > 900 || this.g !== S || this.ga !== S.adim) { this.t = t; this.g = S; this.ga = S.adim; this.h = this.bul(); } return this.h; },
  alt() { const h = this.al(); if (!h) return ''; if (h.tip !== 'yer' || h.m) return h.m; const y = YER[h.id], d = Math.round(uz(y.x, y.z, S.x, S.z)); return S.hedefY === h.id ? `${h.ad} yolundasın` : `${h.ad} ${d < 12 ? 'çok yakın' : d < 30 ? 'yakında' : 'biraz uzakta'}. Dokun, yola çık`; },
  git() { const h = this.al(); if (!h) return ARA.ac('gorevler'); if (h.tip === 'panel') return ARA.ac(h.p); if (h.tip === 'yer') { if (S.icerde === h.id) return ARA.ac('yer', h.id); S.dokunma = Math.max(S.dokunma || 0, 0); return DUG.gitYer(h.id); } S.hedefY = null; S.hedefB = h.id; S.dur = false; ANA.sonG = performance.now(); OYUN.harita.takip = true; },
  ciz(h, c, G, Y) {
    if (ARA.acik || S.adim > 8) return; const q = this.al(); if (!q || q.tip === 'panel') return; if (q.tip === 'birlik') { const b = birlikBul(q.id); if (!b) { this.h = null; return; } q.x = b.x; q.z = b.z; }
    const p = h.ekrana(q.x, yukseklik(q.x, q.z) + (q.tip === 'yer' ? 4.4 : 3), q.z, G, Y), s = Math.sin(performance.now() / 260) * 4, a0 = 46, a1 = Y - 78; const ok = (x, y, a, b = 13) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, b); c.lineTo(-b * .85, -b * .55); c.lineTo(0, -b * .12); c.lineTo(b * .85, -b * .55); c.closePath(); c.fillStyle = '#f3c74f'; c.strokeStyle = 'rgba(30,20,8,.9)'; c.lineWidth = 2.5; c.lineJoin = 'round'; c.stroke(); c.fill(); c.restore(); };
    const kt = document.querySelector('#hud .hedef') || document.querySelector('.hedef'), kr = kt ? kt.offsetWidth + 34 : 0, kb = kt ? 46 + kt.offsetHeight + 34 : 0, kapali = (x, y) => x < kr && y < kb; /* hedef yazısının altına girmesin */
    if (p && p[0] > 24 && p[0] < G - 24 && p[1] > a0 && p[1] < a1 && !kapali(p[0], p[1] - 22)) return ok(p[0], p[1] - 22 + s, 0);
    const k = h.ekrana(S.x, yukseklik(S.x, S.z), S.z, G, Y) || [G / 2, Y / 2]; let dx = q.x - S.x, dy = (q.z - S.z) * .75; const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n; const mx = sinir(k[0], 40, G - 40), my = sinir(k[1], a0 + 10, a1 - 10); const t = Math.min(dx > 0 ? (G - 34 - mx) / dx : dx < 0 ? (34 - mx) / dx : 1e9, dy > 0 ? (a1 - my) / dy : dy < 0 ? (a0 + 14 - my) / dy : 1e9), x = mx + dx * t; let y = my + dy * t; if (kapali(x - 30, y)) y = kb; ok(x + dx * s, y + dy * s, Math.atan2(dy, dx) - Math.PI / 2, 14); ANA.yaziC(c, q.ad, sinir(x, 60, G - 60), y + (y > Y * .6 ? -22 : 30), '#f3c74f', 14);
  },
  /* şehirde: divan kapısını gösterir */
  gez(c, y, G, Y) {
    if (S.adim !== 5 || S.misafir || y.mekan !== 'dis' || ARA.acik) return; const q = y.H.find(h => h.act === 'gir:divan'); if (!q) return; const d = uz(q.x, q.z, y.ben.x, y.ben.z); if (d < 4) return;
    const V = this._v = this._v || new THREE.Vector3(); V.set(q.x, 4.2, q.z).project(y.kam); let x = (V.x * .5 + .5) * G, z = (-V.y * .5 + .5) * Y, a = 0; if (V.z > 1 || x < 20 || x > G - 20) { const sag = aciFark(Math.atan2(q.x - y.ben.x, q.z - y.ben.z), y.bakY) < 0; x = sag ? G - 24 : 24; z = Y * .42; a = sag ? -Math.PI / 2 : Math.PI / 2; } else z = sinir(z, 70, Y - 90) + Math.sin(performance.now() / 260) * 4;
    c.save(); c.translate(x, z); c.rotate(a); c.beginPath(); c.moveTo(0, 13); c.lineTo(-11, -7); c.lineTo(0, -2); c.lineTo(11, -7); c.closePath(); c.fillStyle = '#f3c74f'; c.strokeStyle = 'rgba(30,20,8,.9)'; c.lineWidth = 2.5; c.stroke(); c.fill(); c.restore(); ANA.yaziC(c, `Divan ${Math.round(d)} m`, sinir(x, 52, G - 52), z - 20, '#f3c74f', 14);
  },
  /* açılan panelde sıradaki düğmeyi parlatır */
  panel(p) {
    if (!S || S.misafir || S.adim > 5 || OYUN.mod === 'menu') return; const son = ARA.son || [], sek = son[1] && son[1][1]; let q = null; if (son[0] === 'yer') { if (S.adim === 0 || this.azaldi()) q = sek === 'asker' ? '[data-a^="topla:"].ana:not(:disabled)' : '[data-a="ysek:asker"]'; else if (S.adim === 2) q = sek === 'pazar' ? '[data-a="hepSat"]' : Object.keys(S.mal).some(m => !MAL[m].yem && S.mal[m]) ? '[data-a="ysek:pazar"]' : '[data-a="ysek:dukkan"]'; else if (S.adim === 5 && kademe() >= 1) q = '[data-a="gir"]'; } else if (son[0] === 'esya' && S.adim === 2) q = '[data-a^="esAl:"]:not(:disabled)'; else if (son[0] === 'ordu' && S.adim === 3) q = '[data-a^="terfi:"]:not(:disabled)'; if (q) { const e = p.querySelector(q); if (e) { e.classList.add('parla'); e.scrollIntoView({ block: 'nearest' }); } }
  },

  /* ---------- ilk savaş: yaparak öğretir ---------- */
  ADIM: [
    { m: () => TUS ? 'W ile atını ileri sür.' : 'Sol çubuğu ileri it, atını sür.', p: '#cubuk', ok: (v, d) => d.yol > 9 },
    { m: () => TUS ? 'Fareyle etrafına bak.' : 'Ekranın sağında parmağını kaydır, etrafına bak.', p: '', ok: (v, d) => d.bak > .7 },
    { m: () => TUS ? 'Z ile emirleri aç, F1 ile askerine Hücum de.' : 'Soldaki boruya bas, "Hücum" de. Askerin saldırsın.', p: '#bEmir', ok: (v, d) => d.emir },
    { m: () => TUS ? 'Kırmızı ok düşmanı gösterir. Yaklaş, sol tuşu basılı tut, fareyi kaydır, bırakınca vur.' : 'Kırmızı ok düşmanı gösterir. Yaklaş, kırmızı düğmeyi basılı tut, kaydırıp yön seç, bırak.', p: '#bVur', ok: (v, d) => d.vurus > 1 },
    { m: () => TUS ? 'Sağ tuşu basılı tutarsan kalkanın darbeyi karşılar.' : 'Kalkan düğmesini basılı tutarsan darbeyi karşılarsın.', p: '#bBlok', ok: (v, d) => d.blok || d.t > 12 }
  ],
  savas(v, dt) {
    const k = $('ipucu'); if (!v || v.misafir || v.tip !== 'meydan' || !S || S.egit || S.misafir || S.zafer > 1 || v.bitti || AG.rol) { if (k && !k.hidden) this.sus(); return; }
    let d = v._egt; const u = v.ben; if (!d) { d = v._egt = { i: 0, yol: 0, bak: 0, vurus: 0, t: 0, x: u.x, z: u.z, b: v.bakY, bas: 1.6 }; }
    if ((d.bas -= dt) > 0 || ARA.acik) { if (ARA.acik && !k.hidden) k.hidden = true; return; } if (u.olu) { S.egit = 1; return this.sus(); } d.t += dt; d.yol += Math.min(1, uz(u.x, u.z, d.x, d.z)); d.x = u.x; d.z = u.z; const da = Math.abs(aciFark(v.bakY, d.b)); if (d.i === 1) d.bak += Math.min(.3, da); d.b = v.bakY; if (v._emr) d.emir = 1; if (v.saldir && !d.sal) d.vurus++; d.sal = v.saldir ? 1 : 0; if (v.blok) d.blok = 1;
    const a = this.ADIM[d.i]; if (d.g !== d.i) { d.g = d.i; d.t = 0; if (d.i === 4) d.blok = 0; k.hidden = false; k.querySelector('p').textContent = a.m(); k.querySelector('small').textContent = `${d.i + 1}/${this.ADIM.length}`; document.querySelectorAll('#savas .parla').forEach(e => e.classList.remove('parla')); if (a.p) $(a.p.slice(1)).classList.add('parla'); } else if (k.hidden) k.hidden = false;
    if (a.ok(v, d)) { d.i++; SES.cal('tik'); if (d.i >= this.ADIM.length) { S.egit = 1; this.sus(); v.haber('Artık hazırsın. Haydi!', 0); } }
  },
  sus() { const k = $('ipucu'); if (k) k.hidden = true; document.querySelectorAll('#savas .parla').forEach(e => e.classList.remove('parla')); },

  /* yenilgiden sonra işe yarar öğüt */
  ogut(z, k, o) { const g = Math.max(1, gucu(S.asker)), d = o.dus ? gucu(o.dus) : 0; if (z.kacti) return 'Çekilmek ayıp değil. Kampta dinlen, askerini tamamla, sonra dön.'; if (d > g * 1.5) return 'Karşı taraf senden epey güçlüydü. Karşılaşma ekranındaki "Zor" ve "Çok zor" yazısına bak, dişine göre çete seç.'; if (S.asker.every(a => ASKER[a.t].s <= 1)) return 'Askerlerin hep acemi. Küçük çetelerle deneyim kazandır, Ordu ekranından terfi ettir.'; if (S.can < .4) return 'Yaralı girdin. Köyde ya da kampta sabaha kadar dinlen, canın dolsun.'; return 'Emir düğmesiyle kalkan duvarı kur, okçularını arkada tut. Yakında bir köyden asker topla.'; }
};
