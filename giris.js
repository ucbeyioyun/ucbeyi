/* Uçbeyi · giriş ekranı. Oyunun kalan dosyaları inmeden çalışır: resim, menü ve kayıttaki ad ile gün hemen gelir.
   Oyun hazır değilken basılan düğme sıraya alınır, hazır olunca kendiliğinden açılır. */
'use strict';
const GIRIS = {
  acik: true, asama: 0, sirada: null, y: 0, ayar: (() => { try { return JSON.parse(localStorage.getItem('ucbeyi_ayar')) || {}; } catch (e) { return {}; } })(),
  _: i => document.getElementById(i),
  /* dosya adresi: Claude sayfasında menu/…, GitHub sitesinde düz klasör + sürüm damgası, tek dosyada gömülü */
  url(ad) { if (window.UCBEYI_MENU && window.UCBEYI_MENU[ad]) return window.UCBEYI_MENU[ad]; const s = (window.UCBEYI_SURUM || {})[ad]; return (window.UCBEYI_KOK != null ? window.UCBEYI_KOK : ad.endsWith('.js') ? 'js/' : 'menu/') + ad + (s ? '?v=' + s : ''); },
  /* kayıttan ad ve gün: oyun kodu gelmeden de okunur */
  kayit() {
    if (typeof kayitOku === 'function' && this.asama) { const k = kayitOku(), n = KYER.hepsi().filter(Boolean).length; return { k: k && { ad: k.ad, gun: k.gun }, n }; }
    let k = null, n = 0, y = 1; try { y = +localStorage.getItem('ucbeyi_yuva') || 1; for (let i = 1; i <= 3; i++) { const h = localStorage.getItem('ucbeyi_kayit_' + i); if (!h) continue; n++; if (i === y) { const s = JSON.parse(h); if (s && s.v === 1 && s.yer) k = { ad: s.ad, gun: s.gun }; } } } catch (e) { } return { k, n };
  },
  menu() {
    const { k, n } = this.kayit(), M = this._('grM'), od = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.a : null; M.textContent = ''; const d = (a, t, s, alt) => { const b = document.createElement('button'); b.dataset.a = a; if (s) b.className = s; const q = document.createElement('b'); q.textContent = t; b.append(q); if (alt) { const m = document.createElement('small'); m.textContent = alt; b.append(m); } M.append(b); };
    if (k) d('devam', 'Devam et', 'bas', `${k.ad} • ${k.gun}. gün`); d('yeni', 'Yeni oyun', k ? '' : 'bas', k ? '' : 'Beyini yarat, yola çık'); if (n) d('kayitlar', 'Kayıtlar'); d('katilAc', 'Arkadaşına katıl'); d('dunyaAc', 'Ortak dünya'); d('ayar', 'Ayarlar'); if (window.SITE && /data-a/.test(SITE.dugme())) d('siteKur', 'Telefona kur'); this.bekleme(); this.diz(); if (od) { const b = M.querySelector(`[data-a="${od}"]`); if (b && matchMedia('(hover:hover)').matches) b.focus({ preventScroll: true }); } this.sesD();
  },
  /* ---------- yerleşim ---------- */
  diz() {
    const G = this._('giris'), w = G.clientWidth, h = G.clientHeight; if (!w || !h) return; const u = h / 941, st = getComputedStyle(G), pay = (parseFloat(st.getPropertyValue('--pu')) || 0) + (parseFloat(st.paddingTop) || 0) + (parseFloat(st.paddingBottom) || 0), n = this._('grM').children.length - 1, dik = w < h * 1.05;
    const sabit = Math.max(50, 105 * u) + Math.max(44, 92 * u) + Math.max(52, 92 * u) + Math.max(44, 112 * u), yer = h - pay - sabit, sat = Math.min(yer / n, Math.max(44, 63 * u)); const iki = !dik && sat < 39; G.classList.toggle('iki', iki); G.classList.toggle('dik', dik); G.classList.toggle('alcak', h < 480); G.style.setProperty('--u', u + 'px'); G.style.setProperty('--sat', (iki ? Math.max(40, Math.min(46, (yer) / Math.ceil(n / 2))) : Math.max(38, sat)) + 'px'); const m = G.querySelector('.gm'), mw = m.offsetLeft + m.offsetWidth; G.style.setProperty('--mw', mw + 'px'); G.style.setProperty('--kk', dik ? 0 : Math.max(0, Math.min(1, (mw / w - .33) / .1)).toFixed(2)); this.boy();
  },
  /* ana.js gelene kadar telefonun dik tutulmasını da karşılar */
  yon() { if (typeof ANA !== 'undefined' && ANA.r) return; const W = innerWidth, H = innerHeight, c = matchMedia('(pointer:coarse)').matches && W < H, g = c ? H : W, y = c ? W : H, D = document.documentElement; if (g < 2 || y < 2) return; D.classList.toggle('cevrik', c); D.classList.toggle('yat', g > y && y <= 560); D.classList.toggle('genis', g >= 900 && y >= 561); D.style.setProperty('--vw', g / 100 + 'px'); D.style.setProperty('--gw', g + 'px'); D.style.setProperty('--gh', y + 'px'); },
  /* ---------- hareket ---------- */
  boy() { const G = this._('giris'), h = G.clientHeight, w = G.clientWidth, a = this.ayar.kalite, o = Math.min(Math.min(devicePixelRatio || 1, a === 'dusuk' ? 1.25 : 2), 1180 / h); const B = [Math.max(2, Math.round(w * o)), Math.max(2, Math.round(h * o))]; if (this.z && (!this._b || this._b[0] !== B[0] || this._b[1] !== B[1])) { this._b = B; this.z('boyut', ...B); } return B; },
  sade() { this._('giris').classList.add('sade'); this.z = null; },
  async canlan() {
    if (this.z || this.kur || this.ayar.guvenli || this.bozuk || matchMedia('(prefers-reduced-motion:reduce)').matches) { if (!this.z && !this.kur) this.sade(); return; } const no = this.kur = {}; try {
      const R = await Promise.all(['arka', 'kesim', 'arkasi', 'hareket', 'hava'].map(async a => { const i = new Image(); i.src = this.url(a + '.webp'); await i.decode(); return i; })); if (this.kur !== no) return; const fps = this.ayar.kalite === 'dusuk' ? 20 : 30;
      const yeni = () => { const e = this._('grC'), c = document.createElement('canvas'); c.id = 'grC'; [c.width, c.height] = this.boy(); e.replaceWith(c); return c; }, goster = () => { const c = this._('grC'); if (c) c.classList.add('on'); };
      const sayfada = async () => { if (this.kur !== no && !no.bitti) return; if (typeof GIRISGL === 'undefined') await new Promise((r, x) => { const s = document.createElement('script'); s.dataset.yedek = 1; s.src = this.url('girisgl.js'); s.onload = r; s.onerror = x; document.head.append(s); }); const c = yeni(); c.addEventListener('webglcontextlost', () => { if (this.acik) { this.bozuk = 1; c.classList.remove('on'); this.sade(); } }); const z = GIRISGL.kur(c, R, { fps, ilk: goster }); if (!z) return this.sade(); this._b = null; this.z = (is, ...a) => z[is](...a); this.boy(); if (document.hidden || this.dr) this.z('dur'); };
      let ok = false; if (window.Worker && HTMLCanvasElement.prototype.transferControlToOffscreen && !window.UCBEYI_MENU && !this.isYok) try {
        const w = new Worker(this.url('girisgl.js')), B = await Promise.all(R.map(i => createImageBitmap(i, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))); const c = yeni(), of = c.transferControlToOffscreen(); ok = true; let geldi = 0; const geri = () => { if (geldi) return; geldi = 1; w.terminate(); this.isYok = 1; this.z = null; sayfada().catch(() => this.sade()); };
        w.onerror = geri; w.onmessage = e => { if (e.data === 'ilk') { geldi = 1; goster(); } else if (e.data === 'yok') geri(); }; setTimeout(() => { if (this.acik && !document.hidden) geri(); }, 15000); w.postMessage({ kur: of, resim: B, fps }, [of, ...B]); this._b = null; this.z = (is, ...a) => { w.postMessage({ is, a }); if (is === 'kapat') setTimeout(() => w.terminate(), 300); }; this.boy(); if (document.hidden || this.dr) this.z('dur');
      } catch (e) { ok = false; }
      if (!ok) await sayfada(); no.bitti = 1;
    } catch (e) { if (window.console) console.warn('giriş hareketi', e); this.sade(); } if (this.kur === no) this.kur = null;
  },
  sondur() { this.kur = null; if (this.z) this.z('kapat'); this.z = null; this._b = null; const c = this._('grC'); if (c) c.classList.remove('on'); },
  /* ---------- açılış aşamaları ---------- */
  ilerle(y, ad) { if (y != null) this.y = y; const q = this._('grY'); if (!q) return; q.querySelector('i').style.width = Math.round(this.y) + '%'; if (ad) this.ad = ad; this.bekleme(); },
  bekleme() { const q = this._('grY'), b = this.sirada; if (!q) return; q.hidden = this.asama > 1; q.querySelector('span').textContent = b && this.asama < 2 ? `Birazdan açılıyor, %${Math.round(this.y)}` : `Oyun hazırlanıyor, %${Math.round(this.y)}`; for (const e of this._('grM').children) e.classList.toggle('bek', !!b && e.dataset.a === b && this.asama < 2); },
  panelOk: new Set(['ayar', 'kayitlar', 'katilAc', 'dunyaAc', 'kapat', 'bilgiKapat', 'ay', 'sesA', 'dizAc', 'siteKur', 'guvenliKip', 'tamEkran', 'kopyala', 'yedekAl']),
  gecit(e) {
    const b = e.target.closest && e.target.closest('[data-a]'); if (!b || b.disabled || this.asama > 1 || ACILIS.acik) return; const f = b.dataset.a.split(':')[0]; if (this.asama === 1 && this.panelOk.has(f)) return; e.stopImmediatePropagation(); e.preventDefault(); this.sirada = b.dataset.a; this.bekleme(); if (!b.closest('#giris') && typeof ARA !== 'undefined') ARA.bildir('Oyun hazırlanıyor, birazdan açılacak.');
  },
  /* 1: kayıtlar okundu, paneller açılabilir. 2: oyun tamam */
  hazir(n) { if (n <= this.asama) return; this.asama = n; this.menu(); const s = this.sirada; if (!s) return; const [f, ...a] = s.split(':'); if (n < 2 && !this.panelOk.has(f)) return; this.sirada = null; this.bekleme(); if (DUG[f]) DUG[f](...a); },
  /* ---------- görünürlük ---------- */
  ac() { if (this.acik) { this.menu(); return; } this.acik = true; try { this.ayar = typeof AYAR !== 'undefined' ? AYAR : this.ayar; } catch (e) { } const G = this._('giris'); G.hidden = false; document.documentElement.classList.add('mn'); this.menu(); void G.offsetWidth; G.classList.remove('git'); this.dr = 0; if (this.z) this.z('sur'); else this.canlan(); },
  /* sakla: karakter yaratma ekranı, hareket bekler. bitir: oyuna girildi, bellek boşalır */
  kapa(bitir) { if (!this.acik) { if (bitir && this.z) this.sondur(); return; } this.acik = false; this.sirada = null; const G = this._('giris'); G.classList.add('git'); document.documentElement.classList.remove('mn'); clearTimeout(this.zk); this.zk = setTimeout(() => { if (!this.acik) G.hidden = true; }, 420); if (bitir) this.sondur(); else { this.dr = 1; if (this.z) this.z('dur'); } },
  /* her karede: görünmesi gereken durumla eşitler */
  esle() { const m = OYUN.mod === 'menu' && !(ARA.son && ARA.son[0] === 'yarat') && !ANA.olcum; if (m !== this.acik) m ? this.ac() : this.kapa(OYUN.mod !== 'menu' || !!ANA.olcum); else if (!m && OYUN.mod !== 'menu' && (this.z || this.kur)) this.sondur(); return this.acik; },
  sesD() { const b = this._('grS'); if (!b) return; const a = !!(typeof AYAR !== 'undefined' && this.asama ? AYAR.mses : this.ayar.mses); b.setAttribute('aria-pressed', a); b.querySelector('span').textContent = a ? 'Doğa sesi açık' : 'Doğa sesi kapalı'; },
  ses() { const A = typeof AYAR !== 'undefined' ? AYAR : this.ayar; A.mses = A.mses ? 0 : 1; if (A.mses && typeof AYAR !== 'undefined' && !AYAR.sesO) { AYAR.sesO = 3; } if (typeof ayarYaz === 'function') { ayarYaz(); sesUygula(); if (SES.baslat) SES.baslat(); } else try { localStorage.setItem('ucbeyi_ayar', JSON.stringify(A)); } catch (e) { } this.ayar.mses = A.mses; this.sesD(); },
  tus(e) { if (!this.acik || e.target.closest && e.target.closest('input,textarea') || (typeof ARA !== 'undefined' && ARA.son) || !this._('panel').hidden) return; const k = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return; const l = [...this._('grM').children], i = l.indexOf(document.activeElement); l[i < 0 ? 0 : (i + k + l.length) % l.length].focus(); e.preventDefault(); },
  bas() {
    const f = document.getElementById('yzt'); if (f) f.media = 'all'; document.documentElement.classList.add('mn'); this.yon(); this.menu(); addEventListener('resize', () => { this.yon(); if (this.acik) setTimeout(() => this.diz(), 0); }); document.addEventListener('click', e => this.gecit(e), true); addEventListener('keydown', e => this.tus(e)); this._('grS').addEventListener('click', () => this.ses()); document.addEventListener('visibilitychange', () => { if (this.z) this.z(document.hidden || this.dr ? 'dur' : 'sur'); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => this.diz()); const i = this._('grR'); if (i.complete) this.canlan(); else { i.addEventListener('load', () => this.canlan(), { once: true }); i.addEventListener('error', () => this.sade(), { once: true }); }
  }
};
window.GIRIS = GIRIS; GIRIS.bas();
