/* Uçbeyi · varlıklar: modeller, dokular ve sesler ayrı dosyalardan, gerektiği sahnede yüklenir.
   Tek dosyalık sürümde aynı veriler sayfaya gömülüdür (UMODEL, UDOKU, SES_KAYIT). */
'use strict';
const VKOK = window.UCBEYI_KOK != null ? window.UCBEYI_KOK : 'model/', VSUR = window.UCBEYI_SURUM || {};
const VARLIK = {
  h: {}, in: {}, boy: window.UCBEYI_BOY || {},
  url(d) { return VKOK + d + (VSUR[d] ? '?v=' + VSUR[d] : ''); },
  /* ad → ArrayBuffer. Üç kez dener, yarım gelen dosyayı kabul etmez, 15 sn veri gelmezse keser */
  al(d, il) { return this.h[d] = this.h[d] || this._al(d, il).catch(e => { delete this.h[d]; throw e; }); },
  async _al(d, il) {
    let son; for (let i = 0; i < 3; i++) { let s = null; try {
      const k = new AbortController(), kur = () => { clearTimeout(s); s = setTimeout(() => k.abort(), 15000); }; kur(); const r = await fetch(this.url(d), { signal: k.signal }); if (!r.ok) { const e = new Error(d + ' dosyası: ' + r.status); /* Claude sayfası .bin sunmaz: beklemeden betik yedeğine geç */ e.kesin = window.UCBEYI_KOK == null && (r.status === 404 || r.status === 415); throw e; } const top = this.boy[d] || +r.headers.get('content-length') || 0;
      let b; if (r.body && r.body.getReader && top) { const o = r.body.getReader(), p = []; let n = 0; for (; ;) { const { done, value } = await o.read(); if (done) break; kur(); p.push(value); n += value.length; il && il(Math.min(1, n / top)); } b = new Uint8Array(n); let j = 0; for (const q of p) { b.set(q, j); j += q.length; } b = b.buffer; } else b = await r.arrayBuffer();
      clearTimeout(s); if (this.boy[d] && b.byteLength !== this.boy[d]) throw new Error(d + ' dosyası eksik geldi'); this.in[d] = b.byteLength; return b;
    } catch (e) { clearTimeout(s); son = e; if (e.kesin) break; await new Promise(r => setTimeout(r, 500 * (i + 1))); } } const e = new Error(son && son.message || d + ' dosyası gelmedi'); e.kod = 'ag'; throw e;
  },
  betik(ad) { return new Promise((r, x) => { const q = document.createElement('script'); q.dataset.yedek = 1; q.src = VKOK + ad + '.js'; q.onload = () => r(); q.onerror = () => { const e = new Error(ad + ' dosyası gelmedi'); e.kod = 'ag'; x(e); }; document.head.appendChild(q); }); },
  /* insan ve at modelleri: 0 uzak/orta ayrıntı (açılışta), 1 yakın ayrıntı (gerektiğinde) */
  model(i, il) {
    const k = 'm' + i; return this.h[k] = this.h[k] || (async () => { if (MODEL['b' + i]) return; if (window.UMODEL && window.UMODEL[i]) { _coz(i); return; } try { MODEL['b' + i] = await this.al('insan' + i + '.bin', il); } catch (e) { if (window.UCBEYI_KOK != null) throw e; await this.betik('insan' + i); _coz(i); } })().catch(e => { delete this.h[k]; throw e; });
  },
  /* sahneye girerken gereken ek dosyalar; gelmezse oyun eldekiyle sürer, sonra yine dener */
  sahne(ad) { const l = []; if (ad !== 'harita' && (KN !== 'dusuk' || ad !== 'menu')) l.push(this.model(1)); if (ad === 'savas' || ad === 'gez') SES.paketIste(ad === 'savas' ? 'savas' : 'sehir'); for (const p of l) p.catch(() => { }); return Promise.all(l).catch(() => { }); }
};
