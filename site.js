/* Uçbeyi · normal site eki (Claude dışında yayınlanan sürüm): telefona kurma, çevrimdışı açılma, geri tuşu, tam ekran, ekran uyanık kalsın */
'use strict';
const SITE = {
  ios: /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  kurulu: () => matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches && !document.fullscreenElement || navigator.standalone === true,
  dugme() { return !this.kurulu() && (this.kur || this.ios) ? '<button data-a="siteKur">Telefona kur</button>' : ''; },
  /* tarayıcının ya da telefonun geri tuşu oyunu kapatmaz, bir önceki ekrana döner */
  geri() {
    if (OYUN.mod === 'yukle') return true; if (OYUN.savas) { if (ARA.acik) { if (OYUN.savas && !ARA.son) DUG.savasDevam(); } else ARA.duraklat(); return true; } if (OYUN.mod === 'menu') { if (ARA.son && ARA.son[0] !== 'menu') { DUG.kapat(); return true; } return false; }
    if (OYUN.yerles) { if (ARA.acik) { if (!ARA.kilitli) DUG.kapat(); } else DUG.yerCik(); return true; } if (ARA.acik) { if (!ARA.kilitli) DUG.kapat(); return true; } return false;
  },
  async uyanik() { try { if (!this.wl && navigator.wakeLock && !document.hidden) { this.wl = await navigator.wakeLock.request('screen'); this.wl.addEventListener('release', () => { this.wl = null; }); } } catch (e) { this.wl = null; } },
  tam() { if (this.tm || this.ios || TUS || AYAR.tam === 0 || document.fullscreenElement || !document.fullscreenEnabled || this.kurulu()) return; this.tm = 1; document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => { try { const p = screen.orientation.lock('landscape'); if (p && p.catch) p.catch(() => { }); } catch (e) { } }).catch(() => { }); }
};
window.SITE = SITE;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); SITE.kur = e; if (OYUN.mod === 'menu' && $('panel').className === 'menu') ARA.menu(); });
addEventListener('appinstalled', () => { SITE.kur = null; if (OYUN.mod === 'menu' && $('panel').className === 'menu') ARA.menu(); });
/* bu adreste sunucu yok: arkadaşla oynama Claude sayfasında */
const SITEKATIL = d => { ARA.son = null; ARA.geri = () => ARA.menu(); ARA.kilitli = true; ARA.bas(ARA.baslik(d ? 'Ortak dünya' : 'Arkadaşına katıl', '', '', false) + `<div class="pg"><p>Birlikte oynamak için arada sunucu gerekir. Bu adreste sunucu yok, o yüzden ${d ? 'ortak dünya' : 'arkadaş odası'} oyunun Claude'daki sayfasında kurulur.</p><p>Herkesin Claude hesabı olmalı, oyunun sahibi de arkadaşlarını paylaş menüsünden davet etmeli.</p><a class="bag" href="https://claude.ai/artifact/Tf5d8zwtpdxbkMCnXVyXHm" target="_blank" rel="noopener">Claude'daki sayfayı aç</a><p class="sl">Oradaki kayıt ayrıdır. Buradaki ilerlemeni taşımak için Ayarlar'dan yedek alıp orada yükleyebilirsin.</p><button data-a="bilgiKapat">Menüye dön</button></div>`); };
Object.assign(DUG, {
  katilAc() { SITEKATIL(0); }, dunyaAc() { SITEKATIL(1); },
  siteKur() {
    if (SITE.kur) { const k = SITE.kur; SITE.kur = null; k.prompt(); k.userChoice.catch(() => { }).then(() => { if (OYUN.mod === 'menu') ARA.menu(); }); return; }
    ARA.bilgi('Ana ekrana ekle', `Safari'de alttaki paylaş simgesine bas, "Ana Ekrana Ekle"yi seç. Oyun tam ekran açılır. ${KYER.hepsi().some(Boolean) ? 'iPhone, kurulan oyuna ayrı kayıt açar: önce Ayarlar ekranından yedek al, kurduktan sonra Kayıtlar ekranından yükle.' : 'Oyuna başlamadan kurarsan ilerlemen hep orada kalır.'}`, () => ARA.menu());
  }
});
addEventListener('popstate', () => { let k = true; try { k = SITE.geri(); } catch (e) { } if (k) { SITE.cik = 0; history.pushState({ u: 1 }, ''); } else { if (S) KYT.sakla(); SITE.cik = 1; ARA.bildir('Oyun kaydedildi. Çıkmak için bir daha geri bas.'); } });
addEventListener('pointerup', e => { SITE.uyanik(); if (!history.state || !history.state.u) { history.pushState({ u: 1 }, ''); } const b = e.target.closest && e.target.closest('[data-a="devam"],[data-a="basla"],[data-a^="yuvaAc"]'); if (b && e.pointerType !== 'mouse') SITE.tam(); }, true);
/* oyun açıldıktan sonra arka planda: çekirdek saklanır, ardından kalan dosyalar iner; veri tasarrufu açıksa kalanlar yalnız gerektikçe iner */
if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) (async () => { while (!ACILIS.bitti) await new Promise(r => setTimeout(r, 1500)); await new Promise(r => setTimeout(r, 2500)); try { const q = await navigator.serviceWorker.register('sw.js'); q.update().catch(() => { }); const k = await navigator.serviceWorker.ready, c = navigator.connection; if (!(c && c.saveData) && k.active) k.active.postMessage('hepsi'); } catch (e) { } })();

ANA.bas();
