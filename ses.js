/* Uçbeyi · sesler: darbe, insan, hayvan, adım ve nal sesleri gerçek kayıt (CC0, model/sesler.js);
   rüzgâr, çarşı uğultusu ve boru tarayıcıda üretilir. Kayıt yüklenmezse hepsi üretilmişine döner.
   Üç ayrı kanal: ef (efekt), or (ortam), mz (müzik). Müzik varsayılan olarak kapalıdır. */
'use strict';
const SES = {
  K: {}, kSon: {}, c: null, dE: 4, dO: 3, dM: 0, son: {}, Y: {}, zemin: 'toprak', kulak: null,
  _d: n => Math.pow(n / 5, 1.6),
  baslat() {
    if (this.c) { if (this.c.state === 'suspended') this.c.resume(); return; } try { const A = window.AudioContext || window.webkitAudioContext; this.c = new A(); } catch (e) { return; }
    const c = this.c, G = v => { const g = c.createGain(); g.gain.value = v; return g; }; this.ana = G(1.9); const k = c.createDynamicsCompressor(); k.threshold.value = -18; k.ratio.value = 4; k.attack.value = .004; k.release.value = .18; /* son bekçi: ses hiçbir zaman çatlamaz */ const l = c.createDynamicsCompressor(), son = G(.86); l.threshold.value = -7; l.knee.value = 2; l.ratio.value = 20; l.attack.value = .001; l.release.value = .08; this.ana.connect(k); k.connect(l); l.connect(son); son.connect(c.destination);
    this.ef = G(0); this.or = G(0); this.mz = G(0); for (const g of [this.ef, this.or, this.mz]) g.connect(this.ana); this.ayar();
    const n = c.sampleRate, u = n * 5, b = this.gur = c.createBuffer(1, u, n), d = b.getChannelData(0), p = this.pmb = c.createBuffer(1, u, n), e = p.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < u; i++) { const w = Math.random() * 2 - 1; d[i] = w; b0 = .99765 * b0 + w * .099; b1 = .963 * b1 + w * .2965; b2 = .57 * b2 + w * 1.0527; e[i] = (b0 + b1 + b2 + w * .1848) * .22; } { /* döngü eki duyulmasın */ const m = n * .4 | 0; for (const a of [d, e]) for (let i = 0; i < m; i++) { const f = i / m; a[u - m + i] = a[u - m + i] * (1 - f) + a[i] * f; } }
    this.sonraki = c.currentTime + .3; this.adimN = 0; this.yukle();
  },
  /* ---------- gerçek kayıtlar ----------
     KAY: olay → [kayıt, ses, en kalın, en ince] */
  KAY: { kirik: ['kirik', .45, .8, 1], vur: ['vur', .42, .85, 1.15], okvur: ['okvur', .42, .9, 1.2], kalkan: ['kalkan', .5, .85, 1.15], celik: ['celik', .25, .85, 1.12], dus: ['dus', .6, .9, 1.05], para: ['para', .22, .95, 1.1], kisne: ['kisne', .2, .94, 1.08], burun: ['burun', .13, .9, 1.1], nida: ['nida', .14, .88, 1.08], inilti: ['inilti', .12, .88, 1.1], olum: ['olum', .16, .86, 1.08], hucum: ['hucum', .28, .95, 1.04], tezahurat: ['tezahurat', .3, .95, 1.05], kapiAc: ['kapiAc', .22, .85, 1.05], kapiGir: ['kapiAc', .22, .95, 1.08] },
  /* bir kez çözülür, sırayla ve ara vererek: oyun takılmaz */
  /* iki paket: 'savas' (cenk, ayak, nal, para) ilk dokunuşta, 'sehir' (kuş, hayvan, kapı, su) yerleşime girince iner */
  ist: { savas: 1 }, pk: {},
  yukle() { return Promise.all(Object.keys(this.ist).map(p => this.paket(p))); },
  paketIste(p) { this.ist[p] = 1; if (this.c) this.paket(p); },
  paket(p) {
    if (this.pk[p]) return this.pk[p]; const c = this.c, bek = ms => new Promise(r => setTimeout(r, ms));
    return this.pk[p] = (async () => {
      const gom = typeof SES_KAYIT !== 'undefined'; let b = null, n = 0; if (!gom) try { b = await VARLIK.al('ses_' + p + '.bin'); } catch (e) { if (window.UCBEYI_KOK != null) throw e; await (VARLIK.sesB = VARLIK.sesB || VARLIK.betik('sesler').catch(e => { VARLIK.sesB = null; throw e; })); } const ac = typeof SES_KAYIT !== 'undefined';
      for (const ad in SES_DIZIN[p]) { const L = []; for (let j = 0; j < SES_DIZIN[p][ad].length; j++) try { let u; if (ac) { const s = atob(SES_KAYIT[ad][j]); u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); u = u.buffer; } else { const [o, k] = SES_DIZIN[p][ad][j]; u = b.slice(o, o + k); } const t = await new Promise((r, x) => { const q = c.decodeAudioData(u, r, x); if (q && q.catch) q.catch(x); }); /* mp3 başındaki sessizlik darbeyi geciktirmesin */ const d = t.getChannelData(0); let m = 0, o = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > m) m = a; } while (o < d.length && Math.abs(d[o]) < m * .02) o++; t._bas = ad[1] === '_' && ad[0] === 'd' ? 0 : Math.max(0, o / t.sampleRate - .002); L.push(t); if (++n % 6 === 0) await bek(12); } catch (e) { } if (L.length) this.K[ad] = L; }
    })().catch(() => { delete this.pk[p]; });
  },
  /* aynı kayıt art arda çalmaz, perde her seferinde az değişir */
  kay(ad, t, v, cik, p1 = .94, p2 = 1.07) { const L = this.K[ad]; if (!L) return false; let i = Math.random() * L.length | 0; if (L.length > 1 && i === this.kSon[ad]) i = (i + 1) % L.length; this.kSon[ad] = i; const c = this.c, a = c.createBufferSource(), g = c.createGain(); a.buffer = L[i]; a.playbackRate.value = rast(p1, p2); g.gain.value = v; a.connect(g); g.connect(cik || this.ef); a.start(t, L[i]._bas); return true; },
  ayar() { if (!this.c) return; const t = this.c.currentTime; this.ef.gain.setTargetAtTime(this._d(this.dE) * 1.5, t, .05); this.or.gain.setTargetAtTime(this._d(this.dO) * 1.15, t, .1); this.mz.gain.setTargetAtTime(this._d(this.dM) * .18, t, .1); },
  /* ---------- yapı taşları ---------- */
  nf(t, f, q, v, s, tip = 'bandpass', f2, cik) { const c = this.c, a = c.createBufferSource(), y = c.createBiquadFilter(), g = c.createGain(); a.buffer = this.gur; a.loop = true; y.type = tip; y.frequency.setValueAtTime(f, t); if (f2) y.frequency.exponentialRampToValueAtTime(f2, t + s); y.Q.value = q; g.gain.setValueAtTime(.0004, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0004, t + s); a.connect(y); y.connect(g); g.connect(cik || this.ef); a.start(t, Math.random() * 4); a.stop(t + s + .02); },
  tn(t, f, v, s, tip = 'sine', f2, cik, giris = .006) { const c = this.c, o = c.createOscillator(), g = c.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + s); g.gain.setValueAtTime(.0004, t); g.gain.linearRampToValueAtTime(v, t + giris); g.gain.exponentialRampToValueAtTime(.0004, t + s); o.connect(g); g.connect(cik || this.ef); o.start(t); o.stop(t + s + .02); },
  /* esinti: hızı artıp azalan hava sesi (kılıç savurma, ok) */
  es(t, f0, f1, f2, q, v, s, at, cik) { const c = this.c, a = c.createBufferSource(), y = c.createBiquadFilter(), g = c.createGain(), N = 24, e = new Float32Array(N); for (let i = 0; i < N; i++) { const x = i / (N - 1); e[i] = v * (x < at ? Math.pow(x / at, 1.8) : Math.pow(1 - (x - at) / (1 - at), 1.6)); } a.buffer = this.gur; a.loop = true; y.type = 'bandpass'; y.Q.value = q; y.frequency.setValueAtTime(f0, t); y.frequency.exponentialRampToValueAtTime(f1, t + s * at); y.frequency.exponentialRampToValueAtTime(f2, t + s); g.gain.value = 0; g.gain.setValueCurveAtTime(e, t, s); a.connect(y); y.connect(g); g.connect(cik || this.ef); a.start(t, Math.random() * 4); a.stop(t + s + .02); },
  /* insan sesi: gırtlak + iki ağız boşluğu */
  gir(t, f, v, s, F1, F2, cik, f2 = .8) { const c = this.c, o = c.createOscillator(), g = c.createGain(), a = c.createBiquadFilter(), b = c.createBiquadFilter(), m = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .9, t); o.frequency.linearRampToValueAtTime(f, t + s * .25); o.frequency.exponentialRampToValueAtTime(f * f2, t + s); l.frequency.value = rast(5, 7); lg.gain.value = f * .02; l.connect(lg); lg.connect(o.frequency); a.type = b.type = 'bandpass'; a.frequency.value = F1; a.Q.value = 5; b.frequency.value = F2; b.Q.value = 8; m.gain.value = .5; g.gain.setValueAtTime(.0004, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.05, s * .2)); g.gain.setValueAtTime(v, t + s * .5); g.gain.exponentialRampToValueAtTime(.0004, t + s); o.connect(a); o.connect(b); b.connect(m); a.connect(g); m.connect(g); g.connect(cik || this.ef); o.start(t); l.start(t); o.stop(t + s + .03); l.stop(t + s + .03); },
  yon(pan, k) { const c = this.c; if (!c.createStereoPanner || Math.abs(pan) < .05) return k; const p = c.createStereoPanner(); p.pan.value = sinir(pan, -1, 1); p.connect(k); setTimeout(() => p.disconnect(), 3000); return p; },
  /* kulağa göre uzaklık ve yön: k = {x,z,bak} kamera */
  yer(x, z) { const k = this.kulak; if (!k) return [0, 0]; const dx = x - k.x, dz = z - k.z, d = Math.hypot(dx, dz); return [d, d < 1 ? 0 : -(dx * Math.cos(k.bak) - dz * Math.sin(k.bak)) / d * Math.min(1, d / 5)]; },
  calY(ad, x, z) { const [d, p] = this.yer(x, z); this.cal(ad, d, p); },
  cal(ad, uzk = 0, pan = 0) {
    if (!this.c || !this.dE || this.c.state !== 'running') return; const t = this.c.currentTime, v = 1 / (1 + uzk * .16); if (v < .09 || (this.son[ad] && t - this.son[ad] < (uzk > 6 ? .07 : .025))) return; this.son[ad] = t; const r = rast(.9, 1.12), k = this.yon(pan, this.ef), nf = (a, b, q, w, s, y, f2) => this.nf(t + a, b, q, w, s, y, f2, k), tn = (a, f, w, s, y, f2) => this.tn(t + a, f, w, s, y, f2, k);
    const G = this.KAY[ad]; if (G && this.kay(G[0], t, G[1] * v * rast(.82, 1.1), k, G[2], G[3])) { if (ad === 'kapiGir') this.kay('kapiKap', t + rast(1, 1.5), .16 * v, k); if (ad === 'dus') tn(0, 130, .2, .2, 'sine', 55); if (ad === 'para') for (let i = 0; i < 3; i++) tn(i * rast(.05, .09), (1500 + i * 260) * r, .035, .15, 'sine'); return; } if (ad === 'kapiGir') ad = 'kapiAc'; if (ad === 'olum') ad = 'inilti';
    switch (ad) {
      case 'savur': this.es(t, 260 * r, 1250 * r, 480 * r, 1.4, .95 * v, rast(.26, .34), .42, k); break;
      case 'vur': { const r = rast(.76, 1.3); nf(0, 520 * r, .9, .5 * v, .13, 'lowpass'); tn(0, 165 * r, .26 * v, .12, 'sine', 70); nf(.002, 860 * r, 1.1, .6 * v, .10); nf(.006, 1900 * r, 1.2, .10 * v, .05); break; }
      case 'celik': { /* çelik çubuğun gerçek titreşim oranları, her çarpışmada başka perde */ const f0 = rast(520, 860); [[1, .085], [2.32, .07], [3.87, .045], [5.61, .022]].forEach(([k2, a]) => tn(rast(0, .004), f0 * k2 * rast(.985, 1.015), a * v * rast(.55, 1.2), .5 / Math.sqrt(k2) * rast(.6, 1.1), 'sine')); nf(0, rast(1700, 2500), .8, .20 * v, .035); nf(0, 420, 1, .18 * v, .05); break; }
      case 'ors': for (const [f, a] of [[690, .05], [1240, .06], [2310, .035], [3380, .014]]) tn(0, f * r, a * v, .55 * Math.sqrt(700 / f), 'sine'); nf(0, 2300, 1, .13 * v, .03); nf(0, 380, 1, .16 * v, .05); break;
      case 'kalkan': { const r = rast(.76, 1.3); tn(0, 235 * r, .22 * v, .11, 'triangle', 150); nf(0, 860 * r, 1.1, .54 * v, .10); nf(0, 330 * r, 1.2, .26 * v, .12); tn(0, rast(900, 1300), .025 * v, .16, 'sine'); break; }
      case 'kirik': nf(0, 700, .7, .7 * v, .3); nf(.06, 1500, 1, .4 * v, .18); nf(.13, 420, 1, .3 * v, .2); break;
      case 'yay': tn(0, 210 * r, .16 * v, .09, 'triangle', 95); nf(0, 620 * r, 1, .3 * v, .05); this.es(t, 500 * r, 2600 * r, 1100 * r, 1.4, .55 * v, .28, .3, k); break;
      case 'okvur': nf(0, 950 * r, .9, .62 * v, .08); tn(0, 180 * r, .25 * v, .08, 'sine', 90); break;
      case 'okgec': this.es(t, 900 * r, 3200 * r, 1200 * r, 1.6, .65 * v, .34, .4, k); break;
      case 'dus': tn(0, 150, .24, .22, 'sine', 60); nf(0, 480, .9, .42, .22, 'lowpass'); nf(.05, 900, 1, .12, .18); break;
      case 'kocbasi': tn(0, 130, .34 * v, .38, 'sine', 48); tn(0, 262 * r, .16 * v, .2, 'triangle', 150); nf(0, 480, .8, .5 * v, .26, 'lowpass'); nf(.015, 950, 1, .3 * v, .16); break;
      case 'kaya': this.kay('dus', t, .5 * v, k, .6, .72); this.kay('vur', t + .13, .3 * v, k, .55, .7); nf(0, 300, .7, .8 * v, .5, 'lowpass', 110); for (let i = 0; i < 7; i++) nf(.05 + Math.random() * .5, rast(500, 1500), 1.4, rast(.05, .16) * v, rast(.03, .07)); break;
      case 'kapiAc': nf(0, 500, 3, .10 * v, .5, 'bandpass', 260); tn(0, 210, .035 * v, .5, 'sawtooth', 140); nf(.42, 220, 1, .3 * v, .12, 'lowpass'); break;
      case 'para': for (let i = 0; i < 3; i++) { tn(i * .055, (1500 + i * 260) * r, .05, .16, 'sine'); tn(i * .055, (1500 + i * 260) * r * 2.4, .018, .09, 'sine'); } break;
      case 'tik': nf(0, 1400, 2, .10, .03); tn(0, 420, .03, .04, 'triangle'); break;
      case 'kisne': { const f = 700 * r; for (let i = 0; i < 6; i++) this.gir(t + i * .075, f * (1.3 - i * .10), .16 * v, .10, 1150, 2300, k, .86); nf(.42, 1500, .8, .10 * v, .3, 'bandpass', 700); break; }
      case 'nida': this.gir(t, rast(125, 175), .24 * v, rast(.35, .6), 680, 1150, k, .75); break;
      case 'inilti': this.gir(t, rast(110, 150), .2 * v, .28, 520, 950, k, .62); break;
      case 'hucum': for (let i = 0; i < 6; i++) this.gir(t + rast(0, .35), rast(115, 190), .13 * v, rast(.8, 1.4), rast(620, 760), rast(1080, 1250), this.yon(rast(-.8, .8), this.ef), .8); break;
      case 'tezahurat': nf(0, 950, .7, .16 * v, 1.6); for (let i = 0; i < 7; i++) this.gir(t + rast(0, .5), rast(130, 260), .035 * v, rast(.6, 1.2), rast(600, 800), rast(1100, 1400), this.yon(rast(-1, 1), this.ef), .85); break;
      case 'boru': case 'zafer': case 'yenilgi': { const n = ad === 'boru' ? [[196, .5], [294, .8]] : ad === 'zafer' ? [[196, .25], [262, .25], [330, .25], [392, 1]] : [[220, .5], [196, .5], [147, 1.2]]; let q = 0; for (const [f, s] of n) { for (const h of [1, 2, 3]) tn(q, f * h, .11 / h * v, s, 'sawtooth'); q += s * .85; } break; }
    }
  },
  ADV: { tas: .1, toprak: .08, cimen: .08, kar: .07, tahta: .1, kum: .07 },
  /* ---------- adım ve nal: çizimdeki basışla aynı anda ---------- */
  adim(x, z, hiz, ben, ata) {
    if (!this.c || !this.dE || this.c.state !== 'running' || !this.kulak) return; const [d, p] = this.yer(x, z); if (d > (ata ? 26 : ben ? 14 : 8)) return; const t = this.c.currentTime, a = ata ? '_n' : '_a'; if (t - (this.son[a] || 0) < (ben ? .03 : .06)) return; this.son[a] = t; const v = (ata ? 2.6 : ben ? 2.4 : 1.5) / (1 + d * .16) * sinir(.5 + hiz * .12, .5, 1.2), r = rast(.85, 1.18), k = this.yon(p, this.ef), Z = this.zemin, N = (...q) => this.nf(t, ...q, undefined, k);
    if (ata ? this.kay(Z === 'tas' ? 'n_tas' : 'n_toprak', t, (Z === 'tas' ? .08 : Z === 'kar' ? .06 : .1) * v, k, .9, 1.1) : this.kay(Z === 'kum' ? 'a_toprak' : 'a_' + Z, t, (this.ADV[Z] || .1) * v, k, .92, 1.1)) return;
    if (ata) { if (Z === 'tas') { this.tn(t, 680 * r, .07 * v, .05, 'triangle', 420, k); this.nf(t, 1900 * r, 2.4, .17 * v, .045, 'bandpass', undefined, k); } else if (Z !== 'kar') { this.tn(t, 175 * r, .09 * v, .06, 'sine', 80, k); this.nf(t, 520 * r, 1, .17 * v, .06, 'bandpass', undefined, k); } else N(700 * r, .7, .15 * v, .09, 'bandpass'); return; }
    if (Z === 'tas') { N(1500 * r, 1.4, .13 * v, .045, 'bandpass'); this.tn(t, 170 * r, .07 * v, .04, 'sine', 90, k); } else if (Z === 'tahta') { N(700 * r, 1.2, .24 * v, .06, 'bandpass'); this.tn(t, 170 * r, .06 * v, .07, 'sine', 90, k); } else if (Z === 'kar') { N(1500 * r, .8, .07 * v, .13, 'bandpass'); N(700 * r, .8, .09 * v, .10, 'bandpass'); } else if (Z === 'kum') N(1200 * r, .6, .10 * v, .12, 'bandpass'); else if (Z === 'cimen') { N(1900 * r, .7, .035 * v, .12, 'bandpass'); N(480 * r, .8, .12 * v, .07, 'bandpass'); } else { N(620 * r, .8, .14 * v, .07, 'bandpass'); this.tn(t, 160 * r, .04 * v, .05, 'sine', 80, k); }
  },
  /* ---------- ortam ----------
     o: {ruz, su, ates, kalaba, gece, hava, biyom, saat, ic, koy, sehir, savas, orman, kopek, koyun} ; su ve ates uzaklıktır */
  yatak(ad, buf, tip, f, q) { let y = this.Y[ad]; if (y) return y; const c = this.c, a = c.createBufferSource(), s = c.createBiquadFilter(), g = c.createGain(); a.buffer = buf; a.loop = true; a.playbackRate.value = rast(.92, 1.06); s.type = tip; s.frequency.value = f; s.Q.value = q; g.gain.value = 0; a.connect(s); s.connect(g); g.connect(this.or); a.start(0, Math.random() * 4); return this.Y[ad] = { a, s, g, v: 0 }; },
  /* kayıttan döngü (yağmur, su, ateş, cırcır böceği): kayıt yoksa false */
  dongu(ad, v, sure) { const k = this.K['d_' + ad]; if (!k) return false; for (const e of ad === 'su' ? ['su', 'su2'] : [ad]) if (this.Y[e]) this.hedef(this.Y[e], 0, .5); if (v > .001 || this.Y['d_' + ad]) this.hedef(this.yatak('d_' + ad, k[0], 'highpass', 50, .3), v, sure); return true; },
  hedef(y, v, sure = .8) { if (Math.abs(y.v - v) < .0015) return; y.v = v; y.g.gain.setTargetAtTime(v, this.c.currentTime, sure); },
  ortam(dt, o) {
    if (!this.c || this.c.state !== 'running') return; this.oT = (this.oT || 0) - dt; if (this.oT > 0) return; this.oT = .2; if (!this.dO || !o) { for (const k in this.Y) this.hedef(this.Y[k], 0, .3); return; }
    const t = this.oZ = (this.oZ || 0) + .2, hv = o.hava || 'acik', dis = o.ic ? .12 : 1;
    /* rüzgâr esintiyle gelir, arada bütünüyle susar */
    const es = Math.max(0, Math.sin(t * .11) * .6 + Math.sin(t * .043 + 2) * .7 + Math.sin(t * .27 + 1) * .25 - (hv === 'acik' ? .42 : -.1)), rz = this.yatak('ruz', this.pmb, 'bandpass', 420, .55); this.hedef(rz, es * (o.ruz == null ? .30 : o.ruz) * dis * (hv === 'acik' ? 1 : 1.5), 1.6); rz.s.frequency.setTargetAtTime(260 + es * 520, this.c.currentTime, 1.4);
    if (o.orman) this.hedef(this.yatak('yap', this.gur, 'highpass', 3400, .3), es * .035 * o.orman * dis, 1.4); else if (this.Y.yap) this.hedef(this.Y.yap, 0);
    if (!this.dongu('yag', hv === 'yagmur' ? (o.ic ? .06 : .24) : 0, 1.2) && (hv === 'yagmur' || this.Y.yag)) this.hedef(this.yatak('yag', this.gur, 'highpass', 1700, .2), hv === 'yagmur' ? (o.ic ? .02 : .07) : 0);
    const sk = o.su == null ? 0 : 1 / (1 + (o.su / 5) ** 2); if (!this.dongu('su', sk > .06 ? (sk - .06) * .24 : 0, .5) && (sk > .02 || this.Y.su)) { this.hedef(this.yatak('su', this.pmb, 'bandpass', 1050, .5), sk * .20, .5); this.hedef(this.yatak('su2', this.gur, 'bandpass', 2900, 1.4), sk * .035, .5); if (sk > .15 && Math.random() < sk * .5) { const q = this.c.currentTime + Math.random() * .2, f = rast(700, 1500); this.tn(q, f, .02 * sk, .07, 'sine', f * 1.5, this.or); } }
    const ak = o.ates == null ? 0 : 1 / (1 + (o.ates / 3.2) ** 2); if (!this.dongu('ates', ak > .02 ? ak * .4 : 0, .5) && (ak > .02 || this.Y.ates)) { this.hedef(this.yatak('ates', this.pmb, 'lowpass', 340, .4), ak * .15, .5); for (let i = 0; i < 2; i++) if (Math.random() < ak * .5) this.nf(this.c.currentTime + Math.random() * .2, rast(1400, 4200), 3, rast(.03, .12) * ak, rast(.01, .035), 'bandpass', undefined, this.or); }
    { const gc = !o.ic && (o.saat < 5 || o.saat > 20) && hv === 'acik' && o.biyom !== 'kar' && !o.savas; this.dongu('cir', gc ? .05 + .03 * Math.sin(t * .13) : 0, 2.5); }
    /* çarşı uğultusu: anlaşılmaz konuşma heceleri */
    const kb = o.kalaba || 0; if (kb > .02 || this.Y.kal) { this.hedef(this.yatak('kal', this.pmb, 'bandpass', 480, 1.1), kb * .085, 1); if (Math.random() < kb * .75) { const q = this.c.currentTime + Math.random() * .2, f = Math.random() < .35 ? rast(190, 250) : rast(105, 150), k = this.yon(rast(-.9, .9), this.or), n = rastTam(2, 4); for (let i = 0; i < n; i++) this.gir(q + i * rast(.13, .19), f * rast(.92, 1.12), .016 * (.5 + kb), rast(.10, .17), rast(380, 760), rast(950, 1900), k, .92); } }
    this.olaylar(o);
  },
  sira: {},
  ara(ad, en, bo) { const t = this.c.currentTime; if (this.sira[ad] == null) { this.sira[ad] = t + rast(en * .2, bo * .8); return false; } if (t < this.sira[ad]) return false; const gec = t - this.sira[ad] > 4; this.sira[ad] = t + rast(en, bo); return !gec; },
  olaylar(o) { /* seyrek ve düzensiz: kuş, böcek, hayvan */
    if (o.ic || o.savas > 1) return; const t = this.c.currentTime + .02, gun = o.saat > 5.5 && o.saat < 19.5, acik = (o.hava || 'acik') === 'acik', k = this.yon(rast(-.9, .9), this.or), u = rast(.35, 1), T = (a, f, v, s, y, f2, g) => this.tn(t + a, f, v * u, s, y, f2, k, g), B = o.biyom;
    if (gun && acik && !o.savas && B !== 'col') { const sb = o.saat < 9 ? .6 : 1; if (this.ara('kus', (this.K.kus ? 7 : 5) * sb, (this.K.kus ? 19 : 16) * sb) && !this.kay(B === 'kar' ? 'karga' : Math.random() < .12 ? 'karga' : 'kus', t, .16 * u, k, .95, 1.06)) { const c = Math.random(); if (B === 'kar' || c < .2) { for (let i = 0, n = rastTam(1, 3); i < n; i++) { this.nf(t + i * .42, 900, 3, .05 * u, .22, 'bandpass', 640, k); this.tn(t + i * .42, 420, .025 * u, .2, 'sawtooth', 330, k); } } else if (c < .6) { const f = rast(3000, 4300); for (let i = 0, n = rastTam(3, 7); i < n; i++) T(i * rast(.09, .13), f * rast(.9, 1.15), .022, .07, 'sine', f * rast(.75, 1.25)); } else if (c < .85) { const f = rast(2300, 3000); for (let i = 0; i < 2; i++) { T(i * .5, f, .024, .16, 'sine', f * 1.25, .03); T(i * .5 + .19, f * 1.2, .02, .14, 'sine', f * .82, .02); } } else { for (let i = 0; i < 3; i++) T(i * .55 + (i > 1 ? .18 : 0), i === 1 ? 470 : 410, .035, i === 1 ? .34 : .2, 'sine', i === 1 ? 430 : 400, .05); } } }
    if (gun && acik && (B === 'col' || B === 'bozkir') && this.ara('sahin', 35, 90)) T(0, 2700, .03, .9, 'triangle', 1700, .05);
    if (!gun && !this.K.d_cir && B !== 'kar' && acik && !o.savas && this.ara('cir', 3, 11)) { const f = rast(4100, 4700), n = rastTam(2, 5); for (let j = 0; j < n; j++) for (let i = 0; i < 3; i++) T(j * .42 + i * .055, f, .010, .045, 'sine', f * .99, .008); }
    if (!gun && !o.savas && (o.orman || o.koy) && this.ara('bayk', 28, 75)) { T(0, 390, .035, .3, 'sine', 360, .06); T(.55, 390, .035, .55, 'sine', 340, .08); }
    if (o.koy && o.saat > 4.6 && o.saat < 9 && this.ara('horoz', 16, 45) && !this.kay('horoz', t, .16 * u, k)) { for (const [a, f, f2, s] of [[0, 520, 700, .16], [.18, 760, 820, .14], [.34, 860, 980, .22], [.56, 1000, 560, .62]]) { this.gir(t + a, f, .05 * u, s, 1100, 2300, k, f2 / f); } }
    if (o.koyun && gun && this.ara('koyun', 9, 30) && !this.kay('koyun', t, .16 * u, k, .92, 1.12)) { const f = rast(260, 360), n = 7; for (let i = 0; i < n; i++) this.gir(t + i * .075, f * (1 - i * .015), .03 * u, .07, 700, 1500, k, .97); }
    if (o.kopek && this.ara('kop', gun ? 40 : 18, gun ? 110 : 55) && !this.kay('kopek', t, .16 * u, k, .85, 1.05)) for (let i = 0, n = rastTam(2, 4); i < n; i++) { this.gir(t + i * rast(.26, .4), rast(230, 280), .06 * u, .13, 620, 1250, k, .6); }
    if (o.koy && gun && this.ara('tavuk', 14, 45)) this.kay('tavuk', t, .11 * u, k);
    if (o.at && this.ara('burun', 16, 45)) this.cal('burun', 1);
    if (o.savas === 1 && this.ara('snida', 1.2, 4)) this.cal('nida', rast(4, 18), rast(-.9, .9));
  },
  /* ---------- isteğe bağlı müzik: yalnız ayardan açılırsa çalar ---------- */
  tel(t, f, v, cik) { const c = this.c, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), y = c.createBiquadFilter(); o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2.003; y.type = 'lowpass'; y.frequency.setValueAtTime(f * 9, t); y.frequency.exponentialRampToValueAtTime(f * 1.5, t + .5); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + 1.3); o.connect(y); o2.connect(y); y.connect(g); g.connect(cik || this.mz); o.start(t); o2.start(t); o.stop(t + 1.35); o2.stop(t + 1.35); },
  muzikAdim(savas) { if (!this.c || !this.dM || this.c.state !== 'running') return; const t = this.c.currentTime; if (this.sonraki < t - 1) this.sonraki = t; while (this.sonraki < t + .25) { const s = this.sonraki, i = this.adimN++, D = [0, 1.5, 3, 5, 7, 8.5, 10, 12], f = k => 146.8 * Math.pow(2, D[(k % 8 + 8) % 8] / 12 + Math.floor(k / 8)); if (savas) { const d = [1, 0, .5, 1, 0, .6, 1, .4][i % 8]; if (d) this.tn(s, 82, .5 * d, .22, 'sine', 45, this.mz); if (i % 16 === 0) this.tel(s, f(0) / 2, .16); this.sonraki += .24; } else { this.mel = sinir((this.mel || 3) + sec([-2, -1, -1, 1, 1, 2]), -1, 9); if (karma(i, 3, 2) < .62) this.tel(s, f(this.mel), .13); if (i % 8 === 0) this.tel(s, f(0) / 2, .17); this.sonraki += .42; } } }
};
/* bir türkü: handa ozandan istenince, bir kez */
SES.turku = function () { if (!this.c || !(this.dO || this.dE)) return; const t = this.c.currentTime + .1, D = [0, 1.5, 3, 5, 7, 8.5, 10, 12], m = [4, 5, 6, 5, 4, 3, 4, 2, 3, 4, 3, 2, 1, 0, 1, 0], g = this.c.createGain(); g.gain.value = .6; g.connect(this.dE ? this.ef : this.or); m.forEach((k, i) => { this.tel(t + i * .3, 146.8 * Math.pow(2, D[k] / 12), .22, g); if (i % 4 === 0) this.tel(t + i * .3, 73.4, .2, g); }); };
/* her karede: kulağın yeri, zemin ve ortam */
SES.kare = function (dt) {
  if (!this.c) return; const v = OYUN.savas, y = OYUN.yerles; this.muzikAdim(!!v); let o = null;
  if (OYUN.mod === 'gez' && y) { this.kulak = { x: y.ben.x, z: y.ben.z, bak: y.bakY }; this.zemin = y.zeminSes(y.ben.x, y.ben.z); o = y.sesOrtam(); }
  else if (OYUN.mod === 'savas' && v) { const k = v.kam.position, b = v.sp.biyom, u = v.ben, ar = v.tip === 'arena'; this.kulak = { x: (k.x + u.x) / 2, z: (k.z + u.z) / 2, bak: v.bakY }; this.zemin = ar ? 'kum' : v.kus && u.z < v.W + 3 ? 'tas' : b === 'kar' ? 'kar' : b === 'col' ? 'kum' : 'cimen'; const ts = v.catisma || 0; o = { ruz: .24, hava: v.hava, biyom: b, saat: v.sp.saat, savas: v.bitti ? 2 : ts > 3 ? 1 : 2, su: v.O.dere ? Math.abs(u.x - v.O.dere(u.z)) : null, orman: .5, kalaba: ar ? .9 : 0, at: u.atli && !u.olu }; }
  else if (OYUN.mod === 'harita' && S) { this.kulak = null; const h = this.hS = this.hS || { t: 0 }; if ((h.t -= dt) <= 0) { h.t = 1; h.b = biyom(S.x, S.z); h.o = ormanlik(S.x, S.z); h.h = havaAt(S.x, S.z); h.k = YERLER.some(q => q.tur !== 'k' && uz(q.x, q.z, S.x, S.z) < 5); } o = { ruz: .20, hava: h.h, biyom: h.b, saat: S.saat, orman: h.o, koy: h.k }; }
  else { this.kulak = null; if (OYUN.mod === 'menu' && AYAR.mses && GIRIS.acik) o = { ruz: .2, saat: 9, biyom: 'cayir', orman: .5 }; } if (document.hidden) o = null; this.ortam(dt, o);
};
