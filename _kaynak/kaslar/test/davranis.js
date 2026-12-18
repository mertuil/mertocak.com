// Davranış sınamaları: karekod, hızlı geçiş, Devam gecikmesi, kalıcılık, Leitner, dil değişimi, dokunma, sürükle-bırak, harita, sıfırlama.
const { chromium, devices } = require('playwright');
const { KOK } = require('./ortak');
const path = require('path');
const fs = require('fs');
const jsQR = require('jsqr');
const { PNG } = require('pngjs');
const ADRES = KOK + 'araclar/kaslar/';
const sonuclar = [];
const kontrol = (ad, kosul, ayrinti) => { sonuclar.push((kosul ? '✓ ' : '✗ ') + ad + (ayrinti ? ' · ' + ayrinti : '')); };

async function yeniSayfa(tarayici, secenek, depo) {
  const baglam = await tarayici.newContext(Object.assign({ viewport: { width: 1000, height: 900 } }, secenek || {}));
  const sayfa = await baglam.newPage();
  const hatalar = [];
  sayfa.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') hatalar.push(m.text()); });
  sayfa.on('pageerror', e => hatalar.push('pageerror: ' + e.message));
  if (depo !== undefined) await sayfa.addInitScript((d) => { if (!sessionStorage.getItem('__kuruldu')) { localStorage.setItem('kas-ogrenme:v1', d); sessionStorage.setItem('__kuruldu', '1'); } }, depo);
  return { baglam, sayfa, hatalar };
}
const ac = (sayfa, ek) => sayfa.goto(ADRES + '?sinama=1' + (ek || ''), { waitUntil: 'networkidle' });
const sifirEsik = (sayfa) => sayfa.evaluate(() => { window.KAS_SINAMA.AYAR.hizEsigi = { secmeli: 0, eslestirme: 0, yazma: 0 }; window.KAS_SINAMA.AYAR.hizSuresi = 3; });
const devam = async (sayfa) => { await sayfa.waitForFunction(() => { const d = document.getElementById('devam'); return !d.hidden && !d.disabled; }, null, { timeout: 8000 }); await sayfa.click('#devam'); };
const simdi = (sayfa) => sayfa.evaluate(() => { const T = window.KAS_SINAMA.tur(); return T && T.simdi ? { b: T.simdi.b, bolum: T.plan.bolumler[T.bi].b } : null; });
// Geçerli soruyu fareyle cevaplar (dogru: true/false)
async function cevapla(sayfa, dogru) {
  const s = await simdi(sayfa);
  if (!s) return null;
  if (s.b === 'TN') { /* yalnız Devam */ }
  else if (s.b === 'K1') { await sayfa.click('#soru .eylemler:not([hidden]) > .dugme.asil'); await sayfa.click('.kendin .dugme >> nth=' + (dogru ? 2 : 0)); return s; }
  else if (s.b === 'K2') {
    const h = await sayfa.evaluate((dogru) => { const k = window.KAS_SINAMA.tur().simdi.kartlar, A = ['origo', 'insersiyo', 'sinir', 'hareket']; const i = A.map(a => k.findIndex(c => c.dogru && c.alan === a)); if (!dogru) i.push(i.shift()); return i; }, dogru);
    for (let i = 0; i < 4; i++) { await sayfa.click('.kartlar li:nth-child(' + (h[i] + 1) + ') .kart-d'); await sayfa.click('.kutucuk >> nth=' + i); }
    await sayfa.click('.dort ~ .eylemler .dugme.asil');
  } else if (s.b === 'K3') {
    const yaz = await sayfa.evaluate(() => !!document.getElementById('yaz-girdi'));
    if (yaz) { await sayfa.fill('#yaz-girdi', dogru ? await sayfa.evaluate(() => { const S = window.KAS_SINAMA; return S.KAS[S.tur().simdi.kas].ad.kisa; }) : 'm. olmayan'); await sayfa.keyboard.press('Enter'); }
    else { const i = await sayfa.evaluate((dogru) => { const s = window.KAS_SINAMA.tur().simdi; const i = s.secenekler.indexOf(s.kas); return dogru ? i : (i + 1) % s.secenekler.length; }, dogru); await sayfa.click('#soru .secenek >> nth=' + i); }
  } else if (s.b === 'K4') {
    const c = await sayfa.evaluate(() => { const S = window.KAS_SINAMA, s = S.tur().simdi, k = S.KAS[s.kas]; if (s.alan === 'sinir') return S.SINIR[k.sinir[0].id].la; if (s.alan === 'hareket') return window.KAS_VERI.terimler.hareketler[k.hareket.filter(x => x.eklem === s.eklem)[0].hareket].tr; return k[s.alan][0].la; });
    await sayfa.fill('#yaz-girdi', dogru ? c : 'bilmem ki'); await sayfa.keyboard.press('Enter');
  } else if (s.b === 'K6') {
    if (dogru) { const h = await sayfa.evaluate(() => { const B = window.KAS_SINAMA.tur().simdi.bulmaca; return Object.keys(B.hucre).map(a => ({ a, harf: B.hucre[a].harf })); }); for (const x of h) { const [cx, cy] = x.a.split(','); await sayfa.fill('table.bulmaca input[data-x="' + cx + '"][data-y="' + cy + '"]', x.harf); } }
    await sayfa.click('.bulmaca-sar ~ .eylemler .dugme.asil');
  } else if (s.b === 'K7' || s.b === 'SC') {
    const i = await sayfa.evaluate((dogru) => { const sec = window.KAS_SINAMA.tur().simdi.soru.secenekler; const i = sec.findIndex(x => x.dogru); return dogru ? i : (i + 1) % sec.length; }, dogru);
    await sayfa.click('#soru .secenek >> nth=' + i);
  } else if (s.b === 'K10') { await sayfa.click('#soru .eylemler .dugme >> nth=1'); return s; }   // atla
  await devam(sayfa);
  return s;
}
async function turOyna(sayfa, dogruMu) {
  const gorulen = [];
  for (let i = 0; i < 150; i++) {
    if (await sayfa.evaluate(() => !document.getElementById('e-ozet').hidden)) break;
    const s = await cevapla(sayfa, typeof dogruMu === 'function' ? await dogruMu(sayfa, i) : dogruMu);
    if (!s) break;
    gorulen.push(s.bolum + '/' + s.b);
  }
  return gorulen;
}

(async () => {
  const tarayici = await chromium.launch();

  // 1) Karekod çözülüyor mu?
  {
    const { baglam, sayfa } = await yeniSayfa(tarayici, { deviceScaleFactor: 3 });
    await ac(sayfa, '#kagit');
    const kk = await sayfa.$('#onizleme .kagit-alt svg');
    const png = PNG.sync.read(await kk.screenshot());
    const r = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
    kontrol('karekod çözülüyor', !!r && r.data === 'https://mertocak.com/araclar/kaslar/', r ? r.data : 'çözülemedi');
    await baglam.close();
  }

  // 2) Hızlı geçiş, Devam gecikmesi, düzeltme puanı (varsayılan eşiklerle)
  {
    const { baglam, sayfa, hatalar } = await yeniSayfa(tarayici);
    await ac(sayfa);
    await sayfa.evaluate(() => { window.KAS_SINAMA.AYAR.hizSuresi = 3; });
    await sayfa.selectOption('#bicim-sec', 'K7');
    await sayfa.uncheck('#set-omuz-kusagi'); await sayfa.check('#set-kol');
    await sayfa.click('#basla');
    // ilk soru: anında doğru cevap → "çok hızlı"
    const t0 = Date.now();
    const i = await sayfa.evaluate(() => window.KAS_SINAMA.tur().simdi.soru.secenekler.findIndex(x => x.dogru));
    await sayfa.click('#soru .secenek >> nth=' + i);
    const d1 = await sayfa.evaluate(() => ({ sinif: document.getElementById('donus').className, baslik: document.querySelector('#donus h2').textContent, devamKapali: document.getElementById('devam').disabled, dz: window.KAS_SINAMA.tur().dz.length, ilk: window.KAS_SINAMA.tur().kayit[0].ilk, puan: window.KAS_SINAMA.tur().kayit[0].puan }));
    kontrol('hızlı doğru cevap "çok hızlı" sayılır', d1.sinif.indexOf('hizli') > -1 && d1.ilk === 'hizli' && d1.puan === 0 && d1.dz === 1, JSON.stringify(d1) + ' süre=' + (Date.now() - t0) + 'ms');
    kontrol('hızlı/yanlış sonrası Devam önce kapalı', d1.devamKapali === true);
    await sayfa.waitForFunction(() => !document.getElementById('devam').disabled, null, { timeout: 4000 });
    kontrol('Devam ~1,2 sn sonra açılır', Date.now() - t0 >= 1100, (Date.now() - t0) + ' ms');
    await sayfa.click('#devam');
    // ikinci soru (istisna): 2,3 sn bekleyip doğru cevap → normal doğru
    const s2 = await simdi(sayfa);
    if (s2 && s2.bolum !== 'DZ') {
      await sayfa.waitForTimeout(2300);
      const j = await sayfa.evaluate(() => window.KAS_SINAMA.tur().simdi.soru.secenekler.findIndex(x => x.dogru));
      await sayfa.click('#soru .secenek >> nth=' + j);
      const d2 = await sayfa.evaluate(() => ({ sinif: document.getElementById('donus').className, devamKapali: document.getElementById('devam').disabled, ilk: window.KAS_SINAMA.tur().kayit[1].ilk, puan: window.KAS_SINAMA.tur().kayit[1].puan }));
      kontrol('beklenerek verilen doğru cevap tam puan alır, Devam hemen açık', d2.ilk === 'dogru' && d2.puan === 1 && !d2.devamKapali, JSON.stringify(d2));
      await sayfa.click('#devam');
    }
    // kalan kural soruları: bekleyip doğru cevapla
    for (let n = 0; n < 4; n++) {
      const sx = await simdi(sayfa);
      if (!sx || sx.bolum === 'DZ') break;
      await sayfa.waitForTimeout(2200);
      const jx = await sayfa.evaluate(() => window.KAS_SINAMA.tur().simdi.soru.secenekler.findIndex(x => x.dogru));
      await sayfa.click('#soru .secenek >> nth=' + jx);
      await sayfa.click('#devam');
    }
    // düzeltme bölümü: hızlı geçilen soru yeniden gelir; hemen cevaplansa da yarım puan
    const s3 = await simdi(sayfa);
    kontrol('hızlı geçilen soru düzeltme bölümünde yeniden gelir', s3 && s3.bolum === 'DZ', JSON.stringify(s3));
    const not = await sayfa.evaluate(() => (document.querySelector('.dz-not') || {}).textContent || '');
    kontrol('düzeltme bölümü açıklaması görünür', not.length > 20, not.slice(0, 60));
    const k = await sayfa.evaluate(() => window.KAS_SINAMA.tur().simdi.soru.secenekler.findIndex(x => x.dogru));
    await sayfa.click('#soru .secenek >> nth=' + k);
    const d3 = await sayfa.evaluate(() => ({ sinif: document.getElementById('donus').className, k0: window.KAS_SINAMA.tur().kayit[0] }));
    kontrol('düzeltmede doğru: yarım puan', d3.k0.duzeltildi === true && d3.k0.puan === 0.5 && d3.sinif.indexOf('dogru') > -1, JSON.stringify({ puan: d3.k0.puan, duz: d3.k0.duzeltildi, sinif: d3.sinif }));
    await devam(sayfa);
    await sayfa.waitForSelector('#e-ozet:not([hidden])');
    const oz = await sayfa.evaluate(() => Array.from(document.querySelectorAll('#ozet-sayilar li')).map(li => li.textContent).join(' | ') + ' || ' + document.querySelector('.hata-liste').textContent.slice(0, 160));
    kontrol('özet: hızlı geçiş rozeti ve puan', /Çok hızlı geçtin/.test(oz) && /düzelttin/.test(oz), oz);
    kontrol('hızlı geçiş senaryosunda konsol temiz', hatalar.length === 0, hatalar.join(' | '));
    await baglam.close();
  }

  // 3) Hepsi yanlış: düzeltmede de yanlış → 0 puan, kutular 1'de; hepsi doğru: düzeltme yok, puan 100
  {
    const { baglam, sayfa, hatalar } = await yeniSayfa(tarayici);
    await ac(sayfa); await sifirEsik(sayfa);
    await sayfa.uncheck('#set-omuz-kusagi'); await sayfa.check('#set-rotator-manset');
    await sayfa.click('#basla');
    const g = await turOyna(sayfa, false);
    const r = await sayfa.evaluate(() => { const S = window.KAS_SINAMA, T = S.tur(), K = S.kayit(); const notlu = T.kayit.filter(k => k.enCok > 0); return { puan: notlu.reduce((a, k) => a + k.puan, 0), enCok: notlu.reduce((a, k) => a + k.enCok, 0), dz: T.dz.length, duzYok: T.kayit.filter(k => k.duzeltildi === false).length, duz: T.kayit.filter(k => k.duzeltildi === true).length, kutular: Object.keys(K.b).map(a => K.b[a][0]), ozet: document.querySelector('#ozet-sayilar li b').textContent, rozet: document.querySelectorAll('.hata-liste .rozet').length, ok: document.querySelectorAll('.hata-liste .rozet.ok').length }; });
    kontrol('hepsi yanlış: tur puanı 0, düzeltme soruları soruldu', r.puan === 0 && r.ozet === '0' && r.dz > 5 && r.duz === 0, JSON.stringify(r) + ' · ' + g.filter(x => x.indexOf('DZ') === 0).length + ' düzeltme sorusu');
    kontrol('hepsi yanlış: tüm bilgiler 1. kutuda', r.kutular.length > 0 && r.kutular.every(k => k === 1), r.kutular.join(''));
    // aynı sayfada yeni tur: hepsi doğru
    await sayfa.click('#yeni-tur');
    const g2 = await turOyna(sayfa, true);
    const r2 = await sayfa.evaluate(() => { const S = window.KAS_SINAMA, T = S.tur(), K = S.kayit(); const notlu = T.kayit.filter(k => k.enCok > 0); return { puan: +notlu.reduce((a, k) => a + k.puan, 0).toFixed(3), enCok: +notlu.reduce((a, k) => a + k.enCok, 0).toFixed(3), dz: T.dz.length, ozet: document.querySelector('#ozet-sayilar li b').textContent, hatasiz: document.getElementById('ozet-govde').textContent.slice(0, 60), kutuMax: Math.max.apply(null, Object.keys(K.b).map(a => K.b[a][0])), tur: K.tur, tn: T.plan.bolumler[0].b }; });
    kontrol('hepsi doğru: düzeltme bölümü yok', r2.dz === 0 && g2.every(x => x.indexOf('DZ') !== 0), JSON.stringify(r2));
    kontrol('hepsi doğru: puan K3 ipucu sayısına göre (≥ 90)', +r2.ozet >= 90, 'puan ' + r2.ozet + ' (' + r2.puan + '/' + r2.enCok + ')');
    kontrol('bir bilgi bir turda en çok bir kutu yükselir', r2.kutuMax <= 2, 'en yüksek kutu ' + r2.kutuMax);
    kontrol('ikinci turda tanışma bölümü yok (kaslar artık yeni değil)', r2.tn !== 'TN', r2.tn);
    kontrol('iki tur boyunca konsol temiz', hatalar.length === 0, hatalar.join(' | '));
    await baglam.close();
  }

  // 4) Kalıcılık: bozuk kayıt, yeniden yükleme, dil ve seçim
  {
    for (const bozuk of ['{bozuk json', '{"s":1,"b":"dizi değil"}', '{"s":7,"b":{}}', '[]', '{"s":1,"b":{"x.o":[9,1]},"gun":{"son":"a"},"secim":[5,"yok"],"dil":"xx"}']) {
      const { baglam, sayfa, hatalar } = await yeniSayfa(tarayici, {}, bozuk);
      await ac(sayfa);
      const r = await sayfa.evaluate(() => ({ b: Object.keys(window.KAS_SINAMA.kayit().b).length, set: document.querySelectorAll('.set').length, basla: document.getElementById('basla').disabled, dil: document.documentElement.lang }));
      kontrol('bozuk kayıt: araç sıfırdan başlar (' + bozuk.slice(0, 24) + ')', r.b === 0 && r.set > 0 && hatalar.length === 0 && r.dil === 'tr', JSON.stringify(r) + ' ' + hatalar.join('|'));
      await baglam.close();
    }
    const { baglam, sayfa, hatalar } = await yeniSayfa(tarayici);
    await ac(sayfa); await sifirEsik(sayfa);
    await sayfa.click('#dil-en');
    await sayfa.click('#bolge-sekme [data-bolge="alt-ekstremite"]');
    await sayfa.check('#set-quadriceps');
    await sayfa.selectOption('#bicim-sec', 'K4');
    await sayfa.click('#basla');
    await turOyna(sayfa, true);
    const once = await sayfa.evaluate(() => JSON.parse(localStorage.getItem('kas-ogrenme:v1')));
    await sayfa.goto(ADRES + '?sinama=1', { waitUntil: 'networkidle' });
    const sonra = await sayfa.evaluate(() => ({ dil: document.documentElement.lang, baslik: document.getElementById('ana-baslik').textContent, bolge: document.querySelector('#bolge-sekme [aria-pressed="true"]').getAttribute('data-bolge'), secili: Array.from(document.querySelectorAll('.set input:checked')).map(e => e.value), bicim: document.getElementById('bicim-sec').value, b: Object.keys(window.KAS_SINAMA.kayit().b).length, sayilar: document.getElementById('sayilar').textContent, title: document.title }));
    kontrol('yeniden yüklemede dil, bölge, seçim, oynanış ve ilerleme korunur', sonra.dil === 'en' && sonra.bolge === 'alt-ekstremite' && sonra.secili.indexOf('quadriceps') > -1 && sonra.bicim === 'K4' && sonra.b === Object.keys(once.b).length && sonra.b > 0, JSON.stringify(sonra));
    kontrol('kalıcılık senaryosunda konsol temiz', hatalar.length === 0, hatalar.join(' | '));
    // sıfırlama (iki adımlı onay)
    await sayfa.click('#sifirla');
    const onay = await sayfa.evaluate(() => document.getElementById('sifirla-onay').textContent);
    await sayfa.click('#sifirla-onay .dugme >> nth=1');   // vazgeç
    const vaz = await sayfa.evaluate(() => Object.keys(window.KAS_SINAMA.kayit().b).length);
    await sayfa.click('#sifirla'); await sayfa.click('#sifirla-onay .dugme >> nth=0');
    const sil = await sayfa.evaluate(() => ({ b: Object.keys(window.KAS_SINAMA.kayit().b).length, depo: Object.keys(JSON.parse(localStorage.getItem('kas-ogrenme:v1')).b).length, dil: document.documentElement.lang, odak: document.activeElement.id }));
    kontrol('ilerlemeyi sıfırla: onay ister, vazgeçilebilir, silince dil korunur', onay.length > 5 && vaz > 0 && sil.b === 0 && sil.depo === 0 && sil.dil === 'en' && sil.odak === 'sifirla', JSON.stringify({ onay, vaz, sil }));
    await baglam.close();
  }

  // 5) Leitner: vade ve yeni bilgi oranı
  {
    const { baglam, sayfa } = await yeniSayfa(tarayici);
    await ac(sayfa);
    const r = await sayfa.evaluate(() => {
      const S = window.KAS_SINAMA, K = S.kayit(), bugun = S.gunNo(), out = {};
      const set = S.SETLER.filter(s => s.id === 'on-kol-arka')[0];          // 12 kas, 48 bilgi
      // 6 kasın 24 bilgisi dün vadesi gelmiş, 2 kasın 8 bilgisi ileride; 4 kas yeni
      set.kaslar.slice(0, 6).forEach(id => ['o', 'i', 's', 'h'].forEach(a => { K.b[id + '.' + a] = [2, bugun - 1, 1, 0]; }));
      set.kaslar.slice(6, 8).forEach(id => ['o', 'i', 's', 'h'].forEach(a => { K.b[id + '.' + a] = [3, bugun + 5, 2, 0]; }));
      const odak = S.odakSec(set.kaslar.map(id => S.KAS[id]), 12);
      out.vade = odak.filter(b => b.kutu > 0 && b.vade <= bugun).length; out.yeni = odak.filter(b => !b.kutu).length; out.bekle = odak.filter(b => b.kutu > 0 && b.vade > bugun).length;
      // kutu aralıkları
      const a1 = S.bilgiIsle('deneme', 'origo', 'dogru'), v1 = K.b['deneme.o'][1] - bugun;
      S.bilgiIsle('deneme', 'origo', 'dogru'); const v2 = K.b['deneme.o'][1] - bugun;
      S.bilgiIsle('deneme', 'origo', 'dogru'); const v3 = K.b['deneme.o'][1] - bugun;
      S.bilgiIsle('deneme', 'origo', 'dogru'); const v4 = K.b['deneme.o'][1] - bugun;
      S.bilgiIsle('deneme', 'origo', 'dogru'); const v5 = K.b['deneme.o'][1] - bugun;
      S.bilgiIsle('deneme', 'origo', 'dogru'); const v6 = K.b['deneme.o'][1] - bugun, k6 = K.b['deneme.o'][0];
      S.bilgiIsle('deneme', 'origo', 'yanlis'); const v7 = K.b['deneme.o'][1] - bugun, k7 = K.b['deneme.o'][0];
      out.aralik = [v1, v2, v3, v4, v5, v6, k6, v7, k7];
      delete K.b['deneme.o'];
      const p = S.turKur(['on-kol-arka'], 'tur');
      out.tn = p.bolumler.filter(b => b.b === 'TN').map(b => b.sorular.length)[0] || 0;
      out.k4 = p.bolumler.filter(b => b.b === 'K4')[0].sorular.map(s => S.kutuOf(s.kas, s.alan));
      return out;
    });
    kontrol('tur: vadesi gelenler öncelikli, yeni bilgi en çok %30', r.vade === 8 && r.yeni === 4 && r.bekle === 0, JSON.stringify(r));
    kontrol('kutu aralıkları 1, 2, 4, 8, 16 gün; 5. kutu tavan; yanlışta 1. kutu', JSON.stringify(r.aralik) === JSON.stringify([1, 2, 4, 8, 16, 16, 5, 1, 1]), JSON.stringify(r.aralik));
    kontrol('yazma soruları önce üst kutudaki bilgilerden', r.k4.filter(k => k >= 2).length >= 3, JSON.stringify(r.k4) + ' · tanışma ' + r.tn);
    await baglam.close();
  }

  // 6) Dil değişimi tur içinde; yazı kutusu özellikleri (Apple Pencil / Scribble için)
  {
    const { baglam, sayfa, hatalar } = await yeniSayfa(tarayici);
    await ac(sayfa); await sifirEsik(sayfa);
    await sayfa.selectOption('#bicim-sec', 'K4');
    await sayfa.click('#basla');
    const tr = await sayfa.evaluate(() => ({ etiket: document.querySelector('.bicim-etiket').textContent, istem: document.getElementById('istem').textContent, yon: document.querySelector('.yonerge').textContent, cik: document.getElementById('tur-cik').textContent }));
    await sayfa.click('#dil-en');
    const en = await sayfa.evaluate(() => { const g = document.getElementById('yaz-girdi'); return { etiket: document.querySelector('.bicim-etiket').textContent, istem: document.getElementById('istem').textContent, yon: document.querySelector('.yonerge').textContent, cik: document.getElementById('tur-cik').textContent, lang: document.documentElement.lang, oz: [g.type, g.getAttribute('autocapitalize'), g.getAttribute('autocorrect'), g.getAttribute('spellcheck'), g.getAttribute('autocomplete'), g.tagName].join(','), kayit: window.KAS_SINAMA.tur().kayit.length }; });
    kontrol('tur içinde dil değişince soru yeniden çizilir', tr.etiket === 'Yaz' && en.etiket === 'Write' && en.cik === 'Leave round' && en.lang === 'en' && tr.istem !== en.istem && en.kayit === 0, JSON.stringify({ tr, en }));
    kontrol('yazı kutusu standart metin alanı: autocapitalize=off, autocorrect=off, spellcheck=false', en.oz === 'text,off,off,false,off,INPUT', en.oz);
    // İngilizce arayüzde İngilizce cevap kabul edilir
    const ing = await sayfa.evaluate(() => { const S = window.KAS_SINAMA, s = S.tur().simdi, k = S.KAS[s.kas]; if (s.alan === 'sinir') return S.SINIR[k.sinir[0].id].en; if (s.alan === 'hareket') return window.KAS_VERI.terimler.hareketler[k.hareket.filter(x => x.eklem === s.eklem)[0].hareket].en; return k[s.alan][0].en; });
    await sayfa.fill('#yaz-girdi', ing); await sayfa.keyboard.press('Enter');
    const d = await sayfa.evaluate(() => ({ sinif: document.getElementById('donus').className, baslik: document.querySelector('#donus h2').textContent }));
    kontrol('İngilizce arayüzde İngilizce cevap doğru sayılır', d.sinif.indexOf('dogru') > -1 || d.sinif.indexOf('yazim') > -1, ing + ' → ' + JSON.stringify(d));
    // cevaplanmış soruda dil değişimi soruyu sıfırlamaz
    await sayfa.click('#dil-tr');
    const sonra = await sayfa.evaluate(() => ({ kayit: window.KAS_SINAMA.tur().kayit.length, donus: !document.getElementById('donus').hidden, devam: document.getElementById('devam').textContent }));
    kontrol('cevaplanmış soruda dil değişimi cevabı silmez', sonra.kayit === 1 && sonra.donus && sonra.devam === 'Devam', JSON.stringify(sonra));
    // turdan çık → ana ekran, ilerleme kayıtlı
    await sayfa.click('#tur-cik');
    const cik = await sayfa.evaluate(() => ({ ana: !document.getElementById('e-ana').hidden, tur: window.KAS_SINAMA.tur(), b: Object.keys(window.KAS_SINAMA.kayit().b).length, odak: document.activeElement.id }));
    kontrol('turdan çık: ana ekrana döner, cevaplanan bilgi kayıtlı', cik.ana && cik.tur === null && cik.b === 1 && cik.odak === 'ana-baslik', JSON.stringify(cik));
    // K1, K3 yazma, K6 kutularının özellikleri
    await sayfa.selectOption('#bicim-sec', 'K1'); await sayfa.click('#basla');
    const k1 = await sayfa.evaluate(() => { const g = document.getElementById('karalama'); return [g.tagName, g.getAttribute('autocapitalize'), g.getAttribute('autocorrect'), g.getAttribute('spellcheck')].join(','); });
    await sayfa.click('.karalama .dugme');
    const cizim = await sayfa.evaluate(() => { const c = document.querySelector('canvas.cizim'); return { gorunur: c.offsetParent !== null, w: c.width, h: c.height, dokunma: getComputedStyle(c).touchAction }; });
    const kutu = await (await sayfa.$('canvas.cizim')).boundingBox();
    await sayfa.mouse.move(kutu.x + 20, kutu.y + 20); await sayfa.mouse.down(); await sayfa.mouse.move(kutu.x + 120, kutu.y + 60, { steps: 6 }); await sayfa.mouse.up();
    const boya = await sayfa.evaluate(() => { const c = document.querySelector('canvas.cizim'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; });
    kontrol('kart: karalama metin alanı ve kalem alanı çalışır', k1 === 'TEXTAREA,off,off,false' && cizim.gorunur && cizim.dokunma === 'none' && boya > 50, k1 + ' ' + JSON.stringify(cizim) + ' boyalı piksel ' + boya);
    await sayfa.click('#tur-cik');
    await sayfa.selectOption('#bicim-sec', 'K6'); await sayfa.click('#basla');
    const k6 = await sayfa.evaluate(() => { const g = document.querySelector('table.bulmaca input'); return [g.type, g.getAttribute('autocapitalize'), g.getAttribute('autocorrect'), g.getAttribute('spellcheck'), !!g.getAttribute('aria-label')].join(','); });
    kontrol('bulmaca kutuları: metin alanı, etiketli', k6 === 'text,characters,off,false,true', k6);
    // ok tuşları, otomatik ilerleme, geri silme
    const ilk = await sayfa.evaluate(() => { const B = window.KAS_SINAMA.tur().simdi.bulmaca, w = B.kelimeler[0]; return { x: w.x, y: w.y, yon: w.yon, kelime: w.kelime }; });
    await sayfa.keyboard.type(ilk.kelime.slice(0, 3).toLowerCase());
    const yazilan = await sayfa.evaluate((w) => { let s = ''; for (let i = 0; i < 3; i++) s += document.querySelector('table.bulmaca input[data-x="' + (w.x + (w.yon ? 0 : i)) + '"][data-y="' + (w.y + (w.yon ? i : 0)) + '"]').value; const a = document.activeElement; return { s, odak: a.getAttribute('data-x') + ',' + a.getAttribute('data-y') }; }, ilk);
    await sayfa.keyboard.press('Backspace');
    const geri = await sayfa.evaluate(() => { const a = document.activeElement; return a.getAttribute('data-x') + ',' + a.getAttribute('data-y') + ':' + a.value; });
    kontrol('bulmaca: yazınca sonraki kutuya geçer, boş kutuda geri silme bir öncekini siler', yazilan.s === ilk.kelime.slice(0, 3) && yazilan.odak === (ilk.x + (ilk.yon ? 0 : 3)) + ',' + (ilk.y + (ilk.yon ? 3 : 0)) && geri === (ilk.x + (ilk.yon ? 0 : 2)) + ',' + (ilk.y + (ilk.yon ? 2 : 0)) + ':', JSON.stringify({ yazilan, geri, ilk }));
    kontrol('dil ve yazı kutusu senaryosunda konsol temiz', hatalar.length === 0, hatalar.join(' | '));
    await baglam.close();
  }

  // 7) Dokunmatik (dokun-seç) ve sürükle-bırak; vücut haritası
  {
    const { baglam, sayfa, hatalar } = await yeniSayfa(tarayici, Object.assign({}, devices['iPhone 13']));
    await ac(sayfa); await sifirEsik(sayfa);
    await sayfa.selectOption('#bicim-sec', 'K2');
    await sayfa.tap('#basla');
    for (let i = 0; i < 5; i++) { const s = await simdi(sayfa); if (s.b !== 'TN') break; await sayfa.tap('#devam'); }
    const h = await sayfa.evaluate(() => { const k = window.KAS_SINAMA.tur().simdi.kartlar, A = ['origo', 'insersiyo', 'sinir', 'hareket']; return A.map(a => k.findIndex(c => c.dogru && c.alan === a)); });
    for (let i = 0; i < 4; i++) { await sayfa.tap('.kartlar li:nth-child(' + (h[i] + 1) + ') .kart-d'); await sayfa.tap('.kutucuk >> nth=' + i); }
    // bir kutuyu boşalt ve yeniden doldur
    await sayfa.tap('.kutucuk >> nth=0');
    const bos = await sayfa.evaluate(() => ({ kontrol: document.querySelector('.dort ~ .eylemler .dugme').disabled, kart: document.querySelectorAll('.kartlar li:not([hidden])').length, canli: document.querySelector('#soru .gizli[aria-live]').textContent }));
    await sayfa.tap('.kartlar li:nth-child(' + (h[0] + 1) + ') .kart-d'); await sayfa.tap('.kutucuk >> nth=0');
    await sayfa.tap('.dort ~ .eylemler .dugme.asil');
    const d = await sayfa.evaluate(() => ({ sinif: document.getElementById('donus').className, kutu: document.querySelectorAll('.kutucuk.dogru').length, genislik: document.documentElement.scrollWidth <= window.innerWidth + 1 }));
    kontrol('dokun-seç: kart → kutu, kutuya dokununca kart geri gelir, dört kutu doğru', bos.kontrol === true && bos.kart === 5 && d.sinif.indexOf('dogru') > -1 && d.kutu === 4 && d.genislik, JSON.stringify({ bos, d }));
    kontrol('dokunmatik senaryoda konsol temiz', hatalar.length === 0, hatalar.join(' | '));
    await baglam.close();
  }
  {
    const { baglam, sayfa } = await yeniSayfa(tarayici);
    await ac(sayfa); await sifirEsik(sayfa);
    await sayfa.selectOption('#bicim-sec', 'K2');
    await sayfa.click('#basla');
    for (let i = 0; i < 5; i++) { const s = await simdi(sayfa); if (s.b !== 'TN') break; await sayfa.click('#devam'); }
    const h = await sayfa.evaluate(() => { const k = window.KAS_SINAMA.tur().simdi.kartlar; return k.findIndex(c => c.dogru && c.alan === 'sinir'); });
    await sayfa.dragAndDrop('.kartlar li:nth-child(' + (h + 1) + ') .kart-d', '.kutucuk >> nth=2');
    const r = await sayfa.evaluate(() => ({ dolu: document.querySelectorAll('.kutucuk.dolu').length, metin: document.querySelectorAll('.kutucuk')[2].textContent }));
    kontrol('sürükle-bırak: kart kutuya bırakılabilir', r.dolu === 1, JSON.stringify(r));
    await sayfa.click('#tur-cik');
    // vücut haritası: klavyeyle bölge seçimi
    await sayfa.focus('#harita .bolge[data-alt="bacak"]');
    await sayfa.keyboard.press('Enter');
    const m = await sayfa.evaluate(() => ({ bolge: document.querySelector('#bolge-sekme [aria-pressed="true"]').getAttribute('data-bolge'), secili: Array.from(document.querySelectorAll('.set input:checked')).map(e => e.value), ozet: document.getElementById('secim-ozet').textContent, odak: document.activeElement.getAttribute('data-alt'), etiket: document.querySelector('#harita .bolge[data-alt="bacak"]').getAttribute('aria-label') }));
    kontrol('vücut haritası: bölge klavyeyle seçilir, odak korunur', m.bolge === 'alt-ekstremite' && m.secili.indexOf('bacak-on') > -1 && m.secili.indexOf('bacak-arka') > -1 && m.odak === 'bacak', JSON.stringify(m));
    await sayfa.waitForTimeout(80);
    const canli = await sayfa.evaluate(() => document.getElementById('canli').textContent);
    kontrol('vücut haritası: seçim ekran okuyucuya duyurulur', canli.length > 5, canli);
    // seçim yokken başlat kapalı
    for (const id of m.secili) await sayfa.uncheck('#set-' + id);
    const yok = await sayfa.evaluate(() => ({ kapali: document.getElementById('basla').disabled, metin: document.getElementById('secim-ozet').textContent }));
    kontrol('set seçilmeden tur başlatılamaz', yok.kapali && yok.metin.length > 5, JSON.stringify(yok));
    await baglam.close();
  }

  // 8) Hedefli dönüşler: bilinen yanılgı, daha kesin cevap, yazım notu, sık karıştırılan
  {
    const { baglam, sayfa, hatalar } = await yeniSayfa(tarayici);
    await ac(sayfa); await sifirEsik(sayfa);
    const yaz = async (tanim, cevap) => {
      await sayfa.evaluate((t) => window.KAS_SINAMA.sor([t]), tanim);
      await sayfa.fill('#yaz-girdi', cevap); await sayfa.keyboard.press('Enter');
      return sayfa.evaluate(() => ({ sinif: document.getElementById('donus').className.replace('donus ', ''), metin: document.getElementById('donus').textContent }));
    };
    let r = await yaz({ b: 'K4', kas: 'obturatorius_internus', alan: 'sinir' }, 'n. obturatorius');
    kontrol('yazmalı: bilinen yanılgıda hedefli dönüş (m. obturatorius internus → n. obturatorius)', r.sinif === 'yanlis' && /Adı benzese de/.test(r.metin) && /n\. musculi obturatorii interni/.test(r.metin), r.metin.slice(0, 200));
    r = await yaz({ b: 'K4', kas: 'fibularis_longus', alan: 'insersiyo' }, 'basis ossis metacarpi I');
    kontrol('yazmalı: metakarp/metatars yanılgısında hedefli dönüş', r.sinif === 'yanlis' && /Metakarp eldedir/.test(r.metin), r.metin.slice(0, 160));
    r = await yaz({ b: 'K4', kas: 'pectineus', alan: 'hareket', eklem: 'kalca' }, 'abduksiyon');
    kontrol('yazmalı: hareket yanılgısında hedefli dönüş (adduktorlar abduksiyon yaptırmaz)', r.sinif === 'yanlis' && /abduksiyon değil adduksiyon/.test(r.metin), r.metin.slice(0, 160));
    r = await yaz({ b: 'K4', kas: 'gemellus_inferior', alan: 'origo' }, 'spina ischiadica');
    kontrol('yazmalı: komşu kasın origosu yazılınca hedefli dönüş (mm. gemelli)', r.sinif === 'yanlis' && /m\. gemellus superior'un origosudur/.test(r.metin), r.metin.slice(0, 160));
    r = await yaz({ b: 'K4', kas: 'adductor_pollicis', alan: 'sinir' }, 'n. ulnaris');
    kontrol('yazmalı: ana sinir doğru sayılır, kesin ad gösterilir', r.sinif === 'dogru' && /Daha kesin cevap: r\. profundus n\. ulnaris/.test(r.metin), r.metin.slice(0, 140));
    r = await yaz({ b: 'K4', kas: 'supraspinatus', alan: 'sinir' }, 'n. supraskapularis');
    kontrol('yazmalı: küçük yazım hatası doğru sayılır, doğru yazılış gösterilir', r.sinif === 'yazim' && /Doğru yazılışı: n\. suprascapularis/.test(r.metin), r.metin.slice(0, 140));
    r = await yaz({ b: 'K4', kas: 'gemellus_superior', alan: 'sinir' }, 'n. femoralis');
    kontrol('yazmalı: yanlışta doğrusu ve "sık karıştırılır" uyarısı', r.sinif === 'yanlis' && /Doğrusu \(sinir\)/.test(r.metin) && /Sık karıştırılır: m\. gemellus inferior · sinir: n\. musculi quadrati femoris/.test(r.metin), r.metin.slice(0, 260));
    r = await yaz({ b: 'K4', kas: 'supraspinatus', alan: 'sinir' }, 'n. axillaris');
    kontrol('yazmalı: hafıza kancası gösterilir; siniri aynı olan kas "sık karıştırılır" diye gösterilmez', /Hafıza kancası: SİTS/.test(r.metin) && !/Sık karıştırılır/.test(r.metin), r.metin.slice(0, 200));
    // seçmeli: yanılgı çeldiricisi seçilince dönüş cümlesi
    const sec = await sayfa.evaluate(() => {
      const S = window.KAS_SINAMA; let soru = null;
      for (let i = 0; i < 30 && !soru; i++) { const q = S.ileriSoru(S.KAS.obturatorius_internus, 'sinir'); if (q.secenekler.some(x => x.yanilgi)) soru = q; }
      if (!soru) return null;
      S.sor([{ b: 'SC', bicim: 'K7', soru: soru }]);
      return S.tur().simdi.soru.secenekler.findIndex(x => x.yanilgi);
    });
    if (sec == null) kontrol('seçmeli: yanılgı çeldiricisi soruya girer', false);
    else {
      await sayfa.click('#soru .secenek >> nth=' + sec);
      const d = await sayfa.evaluate(() => document.getElementById('donus').textContent);
      kontrol('seçmeli: yanılgı çeldiricisi seçilince hedefli dönüş', /Adı benzese de/.test(d) && /Senin cevabın: n\. obturatorius/.test(d), d.slice(0, 200));
    }
    // dönüş cümleleri ders malzemesine gönderme yapmaz
    const ders = await sayfa.evaluate(() => window.KAS_SINAMA.KASLAR.flatMap(k => (k.yanilgilar || []).map(y => y.donus)).filter(m => /tablo|word|ders|hoca|slayt/i.test(m)));
    kontrol('dönüş cümleleri ders malzemesine gönderme yapmaz', ders.length === 0, ders.join(' | '));
    kontrol('hedefli dönüş senaryosunda konsol temiz', hatalar.length === 0, hatalar.join(' | '));
    await baglam.close();
  }

  console.log(sonuclar.join('\n'));
  console.log('\nTOPLAM: ' + sonuclar.filter(s => s[0] === '✓').length + ' geçti, ' + sonuclar.filter(s => s[0] === '✗').length + ' kaldı');
  await tarayici.close();
})().catch(e => { console.log(sonuclar.join('\n')); console.error('SINAMA HATASI', e); process.exit(1); });
