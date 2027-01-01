/* Uçbeyi · açılış bekçisi: oyunun geri kalanından önce yüklenir, hiçbir dosyaya dayanmaz.
   Hangi aşamada takıldığını söyler; yeniden deneme, güvenli grafik kipi ve kayıt yedeği sunar. */
'use strict';
const ACILIS = {
  ad: 'Oyun dosyaları', bitti: false, acik: false, t0: performance.now(), son: performance.now(), gunluk: [],
  _: i => document.getElementById(i),
  guvenli() { try { return !!(JSON.parse(localStorage.getItem('ucbeyi_ayar')) || {}).guvenli; } catch (e) { return false; } },
  /* aşama bildirimi: ad ekranda görünür, hata olursa aynı ad yazılır */
  adim(ad, y) { this.ad = ad; this.son = performance.now(); this.gunluk.push([ad, Math.round(this.son - this.t0)]); const p = this._('perdeY'); if (p && !this.acik) p.textContent = ad; if (window.GIRIS) GIRIS.ilerle(y, ad); if (y != null) this.yuzde(y); },
  yuzde(y) { this.son = performance.now(); const c = this._('perdeC'); if (c) c.style.width = Math.round(y) + '%'; if (window.GIRIS) GIRIS.ilerle(y); },
  tamam() { this.bitti = true; clearInterval(this.bekci); const y = this._('perdeB'); if (y) y.hidden = true; try { sessionStorage.removeItem('ucbeyi_tekrar'); } catch (e) { } },
  /* ekran kartı desteği: gerçekten ne var, ne yok */
  kart() { const d = a => { try { const c = document.createElement('canvas'), g = c.getContext(a); if (!g) return null; const x = g.getExtension('WEBGL_debug_renderer_info'), r = { ad: x ? String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)) : '', doku: g.getParameter(g.MAX_TEXTURE_SIZE) }; const k = g.getExtension('WEBGL_lose_context'); if (k) k.loseContext(); return r; } catch (e) { return null; } }; const iki = d('webgl2'); return { iki, bir: iki ? null : d('webgl') }; },
  webglYok(neden) {
    const k = this.kart(), ios = /iP(hone|ad|od)/.test(navigator.userAgent);
    if (k.iki) return this.goster('Ekran kartı görüntüyü başlatamadı', `Cihazın 3B çizimi (WebGL 2) destekliyor ama şu an yer açamadı. Genelde açık başka sekme ya da oyunlar yüzünden olur. Onları kapatıp yeniden dene, olmazsa güvenli grafik kipini aç.`, { guvenli: 1, ayrinti: neden });
    this.goster('Bu tarayıcıda 3B çizim yok', `${k.bir ? 'Tarayıcın yalnız eski WebGL 1 sürümünü destekliyor.' : 'Tarayıcın WebGL desteği vermiyor ya da kapalı.'} Uçbeyi 3B çizim için WebGL 2 ister, onsuz açılamaz. ${ios ? 'iPhone ve iPad için iOS 15 ya da üstü gerekir.' : 'Chrome, Edge, Firefox ya da Safari\'nin güncel sürümünü dene. Bilgisayardaysan tarayıcı ayarlarında "donanım hızlandırma" açık olmalı.'} Kayıtların bu cihazda duruyor, aşağıdan yedekleyip başka cihazda sürdürebilirsin.`, { ayrinti: neden });
  },
  hata(e, ek = {}) {
    if (this.yen) return;
    const m = e && (e.message || e.type) || String(e || ''); if (window.console) console.error('[açılış] ' + this.ad, e); if (e && e.kod === 'webgl') return this.webglYok(m);
    const ag = (e && e.kod === 'ag') || /fetch|network|load failed|dosya/i.test(m);
    this.goster(ag ? 'Dosya indirilemedi' : 'Oyun açılamadı', ag ? `"${this.ad}" aşamasında internet kesildi ya da dosya gelmedi. ${navigator.onLine === false ? 'Şu an çevrimdışı görünüyorsun.' : 'Bağlantını kontrol edip yeniden dene.'}` : `"${this.ad}" aşamasında bir hata oldu. Kayıtların duruyor.`, Object.assign({ guvenli: !ag, ayrinti: m }, ek));
  },
  goster(b, m, o = {}) {
    this.acik = true; clearInterval(this.bekci); const E = this._('hataE'); if (!E) return; const g = this.guvenli(), d = (a, t, s = '') => `<button class="${s}" data-h="${a}">${t}</button>`, q = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    E.innerHTML = `<div><h2>${q(b)}</h2><p>${q(m)}</p>${o.devam ? d('devam', o.devamAd || 'Haritaya dön', 'ana') : ''}${d('yeniden', 'Yeniden dene', o.devam ? '' : 'ana')}${o.guvenli && !g ? d('guvenli', 'Güvenli grafik kipiyle aç') : ''}${g ? d('normal', 'Güvenli kipi kapatıp dene') : ''}${d('yedek', 'Kayıtlarımı yedekle')}<textarea readonly hidden></textarea><small>${q(this.ad)}${o.ayrinti ? ': ' + q(String(o.ayrinti).slice(0, 160)) : ''}</small></div>`;
    this._dv = o.devam; E.hidden = false; E.onclick = e => { const t = e.target.closest('[data-h]'); if (t) this.is(t.dataset.h, t); };
  },
  kapat() { this.acik = false; const E = this._('hataE'); if (E) { E.hidden = true; E.innerHTML = ''; } },
  ayar(k, v) { let a = {}; try { a = JSON.parse(localStorage.getItem('ucbeyi_ayar')) || {}; } catch (e) { } if (v == null) delete a[k]; else a[k] = v; try { localStorage.setItem('ucbeyi_ayar', JSON.stringify(a)); } catch (e) { } },
  is(a, t) { if (a === 'yeniden') return location.reload(); if (a === 'guvenli') { this.ayar('guvenli', 1); return location.reload(); } if (a === 'normal') { this.ayar('guvenli'); return location.reload(); } if (a === 'yedek') return this.yedekle(t); if (a === 'devam') { const f = this._dv; this.kapat(); f && f(); } },
  /* bütün kayıt yerleri tek dosyada: önce tarayıcı kaydı, yoksa ikinci kopya */
  async topla() {
    const l = []; const db = await new Promise(r => { try { const q = indexedDB.open('ucbeyi', 1); q.onupgradeneeded = () => q.result.createObjectStore('kayit'); q.onsuccess = () => r(q.result); q.onerror = q.onblocked = () => r(null); setTimeout(() => r(null), 2500); } catch (e) { r(null); } });
    const al = k => new Promise(r => { if (!db) return r(null); try { const q = db.transaction('kayit').objectStore('kayit').get(k); q.onsuccess = () => r(q.result || null); q.onerror = () => r(null); } catch (e) { r(null); } }), iyi = h => { try { const s = JSON.parse(h); return s && s.v === 1 && s.yer ? s : null; } catch (e) { return null; } };
    for (let i = 1; i <= 3; i++) { let s = null; try { s = iyi(localStorage.getItem('ucbeyi_kayit_' + i)); } catch (e) { } if (!s) for (const k of ['s' + i, 's' + i + 'g']) { const y = await al(k); if (y && (s = iyi(y.j))) break; } if (s) l.push(s); } return l;
  },
  async yedekle(t) {
    const l = await this.topla(); if (!l.length) { t.textContent = 'Bu cihazda kayıt yok'; t.disabled = true; return; } const m = JSON.stringify({ ucbeyiYedek: 1, t: Date.now(), kayitlar: l }), ad = 'ucbeyi-yedek.txt', A = t.parentElement.querySelector('textarea');
    const metin = () => { A.hidden = false; A.value = m; A.focus(); A.select(); let ok = 0; try { ok = document.execCommand('copy'); } catch (e) { } t.textContent = ok ? `${l.length} kayıt kopyalandı` : 'Aşağıdaki metni kopyala'; };
    if (window.claude) return metin(); try { const f = new File([m], ad, { type: 'text/plain' }); if (/Mobi|iP(hone|ad)/.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Uçbeyi yedeği' }); } else { const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = ad; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); } t.textContent = `${l.length} kayıt yedeklendi`; } catch (e) { if (!e || e.name !== 'AbortError') metin(); }
  },
  /* dosya gelmezse ya da tarayıcı eskiyse, oyun kodu hiç çalışmadan da haber verir */
  kur() {
    addEventListener('error', e => { if (this.bitti || this.acik) return; const t = e.target; if (t && t.tagName === 'SCRIPT') { const ad = (t.src || '').split('/').pop().split('?')[0]; if (t.dataset.yedek) return; let n = 0; try { n = +sessionStorage.getItem('ucbeyi_tekrar') || 0; if (n < 1) sessionStorage.setItem('ucbeyi_tekrar', n + 1); } catch (q) { n = 9; } if (n < 1) { this.acik = this.yen = true; return setTimeout(() => location.reload(), 900); } this.ad = 'Oyun dosyaları'; return this.hata({ kod: 'ag', message: ad + ' gelmedi' }); } if (e instanceof ErrorEvent) { if (/SyntaxError/.test(e.message)) return this.goster('Tarayıcın bu oyun için eski', 'Oyunun kodu bu tarayıcıda okunamadı. Chrome ya da Safari\'yi güncelleyip yeniden dene. Kayıtların bu cihazda duruyor.', { ayrinti: e.message + ' ' + (e.filename || '').split('/').pop() }); this.hata(e.error || e); } }, true);
    addEventListener('unhandledrejection', e => { if (!this.bitti && !this.acik) this.hata(e.reason); });
    /* ilerleme durursa: bekleme yazısı, sonra düğme. Yavaş hatta indirme sürdükçe karışmaz */
    this.bekci = setInterval(() => { const d = performance.now() - this.son; if (this.bitti || this.acik || document.hidden) return; const y = this._('perdeB'); if (y) y.hidden = d < 12000; if (d > 45000) this.goster('Yükleme ilerlemiyor', `"${this.ad}" aşaması çok uzun sürdü. Bağlantın yavaş olabilir ya da cihaz zorlanıyor.`, { guvenli: 1 }); }, 1000);
    const y = this._('perdeB'); if (y) y.onclick = () => this.goster('Yükleme yavaş ilerliyor', `Şu an "${this.ad}" aşamasında. Beklemeyi sürdürebilirsin ya da baştan deneyebilirsin.`, { guvenli: 1, devam: () => { this.son = performance.now(); this.bekciKur(); }, devamAd: 'Beklemeye devam et' });
  },
  bekciKur() { const b = this.bekci; clearInterval(b); this.bekci = setInterval(() => { if (performance.now() - this.son > 60000 && !this.bitti && !this.acik) this.goster('Yükleme ilerlemiyor', `"${this.ad}" aşaması tamamlanamadı.`, { guvenli: 1 }); }, 2000); }
};
window.ACILIS = ACILIS; ACILIS.kur();
