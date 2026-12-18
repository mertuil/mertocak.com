// Uçtan uca tur: yalnız klavyeyle oynar; her soru durumunda axe taraması ve taşma denetimi yapar.
// Kullanım: node oyna.js '{"gen":390,"yuk":844,"dil":"tr","renk":"dark","setler":["omuz","kol"],"yanlis":3,"ekran":"ad"}'
const { chromium } = require('playwright');
const { KOK } = require('./ortak');
const path = require('path');
const A = Object.assign({ gen: 1100, yuk: 900, dil: 'tr', renk: 'light', setler: ['omuz'], bicim: 'tur', yanlis: 3, ekran: '', hizEsigi: false, axe: true, hizSn: 5 }, JSON.parse(process.argv[2] || '{}'));
const SP = require('./ortak').CIKTI;
const AXE = require('./ortak').AXE;

(async () => {
  const tarayici = await chromium.launch();
  const baglam = await tarayici.newContext({ viewport: { width: A.gen, height: A.yuk }, colorScheme: A.renk, deviceScaleFactor: 1 });
  const sayfa = await baglam.newPage();
  global.__sayfa = sayfa; global.__gunluk = null;
  const hatalar = [], disIstek = [], ihlal = {}, tasma = [], gunluk = [];
  global.__gunluk = gunluk; global.__hatalar = hatalar;
  sayfa.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') hatalar.push(m.type() + ': ' + m.text()); });
  sayfa.on('pageerror', e => hatalar.push('pageerror: ' + e.message));
  sayfa.on('request', r => { if (!r.url().startsWith(KOK) && !r.url().startsWith('data:')) disIstek.push(r.url()); });
  sayfa.on('response', r => { if (r.status() >= 400) hatalar.push(r.status() + ' ' + r.url()); });
  await sayfa.goto(KOK + 'araclar/kaslar/?sinama=1&dil=' + A.dil, { waitUntil: 'networkidle' });
  await sayfa.addScriptTag({ path: AXE });
  await sayfa.evaluate((A) => {
    const S = window.KAS_SINAMA;
    S.AYAR.hizSuresi = A.hizSn;
    if (!A.hizEsigi) S.AYAR.hizEsigi = { secmeli: 0, eslestirme: 0, yazma: 0 };
  }, A);

  async function axeTara(ad) {
    if (!A.axe) return;
    const r = await sayfa.evaluate(async () => { const r = await window.axe.run(document, { resultTypes: ['violations'] }); return r.violations.map(v => ({ id: v.id, etki: v.impact, n: v.nodes.length, ornek: v.nodes.slice(0, 2).map(x => x.html.slice(0, 160) + ' || ' + (x.failureSummary || '').replace(/\s+/g, ' ').slice(0, 200)) })); });
    r.forEach(v => { const a = v.id; ihlal[a] = ihlal[a] || { n: 0, yer: [], ornek: v.ornek }; ihlal[a].n += v.n; if (ihlal[a].yer.indexOf(ad) < 0) ihlal[a].yer.push(ad); });
    const t = await sayfa.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
    if (t.sw > t.iw + 1) tasma.push(ad + ' ' + t.sw + '>' + t.iw);
  }
  let ekranNo = 0;
  async function goruntu(ad) { if (A.ekran) await sayfa.screenshot({ path: path.join(SP, 'ekran', A.ekran + '-' + String(++ekranNo).padStart(2, '0') + '-' + ad + '.png'), fullPage: A.tamSayfa !== false }); }
  // Klavyeyle hedefe git: Tab / Shift+Tab ile odak hedefe gelene kadar
  async function tabGit(secici, n) {
    const isaret = await sayfa.evaluate(({ secici, n }) => {
      document.querySelectorAll('[data-hedef]').forEach(e => e.removeAttribute('data-hedef'));
      const liste = Array.from(document.querySelectorAll(secici)).filter(e => !e.disabled && e.offsetParent !== null);
      const e = liste[n || 0];
      if (!e) return false;
      e.setAttribute('data-hedef', '1');
      return true;
    }, { secici, n });
    if (!isaret) throw new Error('hedef yok: ' + secici + ' #' + (n || 0));
    const odakta = () => sayfa.evaluate(() => document.activeElement && document.activeElement.getAttribute('data-hedef') === '1');
    if (await odakta()) return;
    for (let i = 0; i < 80; i++) { await sayfa.keyboard.press('Tab'); if (await odakta()) return; }
    for (let i = 0; i < 160; i++) { await sayfa.keyboard.press('Shift+Tab'); if (await odakta()) return; }
    throw new Error('klavyeyle ulaşılamadı: ' + secici + ' #' + (n || 0));
  }
  async function bas(secici, n) { await tabGit(secici, n); await sayfa.keyboard.press('Enter'); }

  // Ana ekran: bölge ve set seçimi (klavyeyle)
  await axeTara('ana');
  await goruntu('ana');
  const secim = await sayfa.evaluate((setler) => { const S = window.KAS_SINAMA; return setler.map(id => ({ id, bolge: S.SETLER.filter(s => s.id === id)[0].bolge })); }, A.setler);
  // önce mevcut seçimi temizle
  const isaretli = await sayfa.evaluate(() => Array.from(document.querySelectorAll('.set input:checked')).map(e => e.id));
  for (const id of isaretli) { await tabGit('#' + id); await sayfa.keyboard.press('Space'); }
  for (const s of secim) {
    const aktif = await sayfa.evaluate(() => document.querySelector('#bolge-sekme [aria-pressed="true"]').getAttribute('data-bolge'));
    if (aktif !== s.bolge) await bas('#bolge-sekme [data-bolge="' + s.bolge + '"]');
    await tabGit('#set-' + s.id);
    await sayfa.keyboard.press('Space');
  }
  if (A.bicim !== 'tur') { await tabGit('#bicim-sec'); await sayfa.selectOption('#bicim-sec', A.bicim); }
  gunluk.push('seçim: ' + await sayfa.evaluate(() => document.getElementById('secim-ozet').textContent));
  await axeTara('ana-secili');
  await bas('#basla');

  let soruNo = 0, bicimSay = {};
  for (let guard = 0; guard < 200; guard++) {
    const durum = await sayfa.evaluate(() => {
      const S = window.KAS_SINAMA, T = S.tur();
      if (!document.getElementById('e-ozet').hidden) return { bitti: true };
      if (!T) return { yok: true };
      const s = T.simdi, b = T.plan.bolumler[T.bi];
      return { b: s.b, bolum: b.b, s: JSON.parse(JSON.stringify(s, (k, v) => (k === 'kaynaklar' ? undefined : v))), odak: document.activeElement ? (document.activeElement.id || document.activeElement.tagName) : '', bolumAd: document.getElementById('bolum-ad').textContent };
    });
    if (durum.bitti) break;
    if (durum.yok) throw new Error('tur yok');
    soruNo++;
    const b = durum.b, s = durum.s, yanlisYap = A.yanlis > 0 && soruNo % A.yanlis === 0 && durum.bolum !== 'DZ';
    bicimSay[durum.bolum + '/' + b] = (bicimSay[durum.bolum + '/' + b] || 0) + 1;
    if (!bicimSay['_g' + b + durum.bolum]) { bicimSay['_g' + b + durum.bolum] = 1; await axeTara(durum.bolum + '-' + b + '-soru'); await goruntu(durum.bolum + '-' + b + '-soru'); }
    gunluk.push(soruNo + '. ' + durum.bolumAd + ' [' + b + '] odak=' + durum.odak + (yanlisYap ? ' (yanlış)' : ''));

    if (b === 'TN') {
      // Devam hemen görünür
    } else if (b === 'K1') {
      await sayfa.keyboard.type('deneme');          // karalama alanı klavyeyle yazılabilir mi?
      await tabGit('#karalama'); await sayfa.keyboard.type('n. deneme');
      await bas('.eylemler:not([hidden]) > .dugme.asil');
      await axeTara('K1-arka');
      if (!bicimSay._k1g) { bicimSay._k1g = 1; await goruntu('K1-arka'); }
      await bas('.kendin .dugme', yanlisYap ? 0 : (soruNo % 2 ? 2 : 1));
    } else if (b === 'K2') {
      const kartlar = s.kartlar, ALAN = ['origo', 'insersiyo', 'sinir', 'hareket'];
      const hedefler = ALAN.map(a => kartlar.findIndex(c => c.dogru && c.alan === a));
      if (yanlisYap) { const t = hedefler[0]; hedefler[0] = hedefler[1]; hedefler[1] = t; }
      for (let i = 0; i < 4; i++) {
        // kart düğmeleri DOM'da kartlar dizisiyle aynı sırada; gizlenenler atlanır
        await sayfa.evaluate((ki) => { document.querySelectorAll('.kart-d').forEach((e, j) => e.setAttribute('data-ki', j)); }, 0);
        await bas('.kart-d[data-ki="' + hedefler[i] + '"]');
        await bas('.kutucuk', i);
      }
      await axeTara('K2-dolu');
      await bas('.dort ~ .eylemler .dugme.asil');
    } else if (b === 'K3') {
      const yazMod = await sayfa.evaluate(() => !!document.getElementById('yaz-girdi'));
      if (!durum.s.yaz && !yazMod && soruNo % 2 === 0 && durum.bolum !== 'DZ') { await bas('.ipuclari ~ .eylemler .dugme', 0); }   // bir ipucu daha aç
      if (soruNo % 4 === 1 && !yazMod) {                // yazarak cevapla
        await bas('.ipuclari ~ .eylemler .dugme:last-child');
        const ad = await sayfa.evaluate((id) => window.KAS_SINAMA.KAS[id].ad.kisa, s.kas);
        await sayfa.keyboard.type(yanlisYap ? 'm. yanlis kas' : ad);
        await sayfa.keyboard.press('Enter');
      } else if (yazMod) {
        const ad = await sayfa.evaluate((id) => window.KAS_SINAMA.KAS[id].ad.kisa, s.kas);
        await sayfa.keyboard.type(yanlisYap ? 'm. yanlis kas' : ad);
        await sayfa.keyboard.press('Enter');
      } else {
        const sec = await sayfa.evaluate(() => window.KAS_SINAMA.tur().simdi.secenekler);
        let i = sec.indexOf(s.kas);
        if (yanlisYap) i = (i + 1) % sec.length;
        await tabGit('.secenek', 0);
        await sayfa.keyboard.press(String(i + 1));
      }
    } else if (b === 'K4') {
      const cevap = await sayfa.evaluate(({ s, dil }) => {
        const S = window.KAS_SINAMA, k = S.KAS[s.kas];
        if (s.alan === 'sinir') return S.SINIR[k.sinir[0].id].la;
        if (s.alan === 'hareket') { const h = k.hareket.filter(x => x.eklem === s.eklem)[0]; return window.KAS_VERI.terimler.hareketler[h.hareket][dil]; }
        return dil === 'en' ? k[s.alan][0].en : k[s.alan][0].la;
      }, { s, dil: A.dil });
      const odak = await sayfa.evaluate(() => document.activeElement && document.activeElement.id);
      if (odak !== 'yaz-girdi') throw new Error('K4: odak yazı kutusunda değil (' + odak + ')');
      await sayfa.keyboard.type(yanlisYap ? 'yanlis cevap' : cevap);
      await sayfa.keyboard.press('Enter');
    } else if (b === 'K6') {
      const hucreler = await sayfa.evaluate(() => { const B = window.KAS_SINAMA.tur().simdi.bulmaca; return Array.from(document.querySelectorAll('table.bulmaca input')).map(g => ({ x: g.getAttribute('data-x'), y: g.getAttribute('data-y'), harf: B.hucre[g.getAttribute('data-x') + ',' + g.getAttribute('data-y')].harf })); });
      const odak0 = await sayfa.evaluate(() => document.activeElement && document.activeElement.tagName);
      if (odak0 !== 'INPUT') throw new Error('K6: odak ilk kutuda değil');
      // önce ilk kelimeyi ok tuşları ve otomatik ilerlemeyle yaz, sonra kalanları Tab ile doldur
      const ilk = await sayfa.evaluate(() => window.KAS_SINAMA.tur().simdi.bulmaca.kelimeler[0].kelime);
      await sayfa.keyboard.type(ilk.toLowerCase());
      for (let i = 0; i < hucreler.length; i++) {
        const h = hucreler[i];
        const dolu = await sayfa.evaluate((h) => document.querySelector('table.bulmaca input[data-x="' + h.x + '"][data-y="' + h.y + '"]').value, h);
        if (dolu === h.harf) continue;
        if (yanlisYap && i % 5 === 0) continue;       // bazı kutular boş kalsın
        await tabGit('table.bulmaca input[data-x="' + h.x + '"][data-y="' + h.y + '"]');
        await sayfa.keyboard.press(h.harf);
      }
      await axeTara('K6-dolu');
      if (!bicimSay._k6g) { bicimSay._k6g = 1; await goruntu('K6-dolu'); }
      await bas('.bulmaca-sar ~ .eylemler .dugme.asil');
    } else if (b === 'K7' || b === 'SC') {
      const sec = await sayfa.evaluate(() => window.KAS_SINAMA.tur().simdi.soru.secenekler.map(x => !!x.dogru));
      let i = sec.indexOf(true);
      if (yanlisYap) i = (i + 1) % sec.length;
      if (soruNo % 2) { await tabGit('.secenek', i); await sayfa.keyboard.press('Enter'); }
      else { await tabGit('.secenek', 0); await sayfa.keyboard.press('abcd'.charAt(i)); }
    } else if (b === 'K10') {
      await bas('#soru .eylemler .dugme.asil');
      await axeTara('K10-oyun');
      await goruntu('K10-oyun');
      const bitis = Date.now() + (A.hizSn + 4) * 1000;
      while (Date.now() < bitis) {
        const bitti = await sayfa.evaluate(() => !document.getElementById('devam').hidden);
        if (bitti) break;
        const odak = await sayfa.evaluate(() => document.getElementById('soru').contains(document.activeElement));
        if (odak) await sayfa.keyboard.press(String(1 + Math.floor(Math.random() * 3)));
        await sayfa.waitForTimeout(120);
      }
    } else throw new Error('bilinmeyen biçim ' + b);

    // dönüş ve Devam
    await sayfa.waitForFunction(() => { const d = document.getElementById('devam'); return (!d.hidden && !d.disabled) || !document.getElementById('e-ozet').hidden || window.KAS_SINAMA.tur().simdi !== window.__son; }, null, { timeout: 15000 }).catch(() => {});
    const sonra = await sayfa.evaluate(() => ({ ozet: !document.getElementById('e-ozet').hidden, devam: !document.getElementById('devam').hidden, donus: document.getElementById('donus').hidden ? '' : document.getElementById('donus').className + ' :: ' + document.getElementById('donus').textContent.slice(0, 150), odak: document.activeElement ? (document.activeElement.id || document.activeElement.tagName) : '' }));
    if (sonra.donus) gunluk.push('    ↳ ' + sonra.donus + ' [odak=' + sonra.odak + ']');
    if (sonra.devam) {
      const anahtar = 'd' + b + (sonra.donus.split(' ::')[0] || '');
      if (!bicimSay[anahtar]) { bicimSay[anahtar] = 1; await axeTara(durum.bolum + '-' + b + '-donus'); await goruntu(durum.bolum + '-' + b + '-donus-' + (sonra.donus.split(' ::')[0] || 'yok').replace(/\s+/g, '_')); }
      await sayfa.waitForFunction(() => !document.getElementById('devam').disabled, null, { timeout: 5000 });
      await bas('#devam');
    }
  }
  await sayfa.waitForSelector('#e-ozet:not([hidden])', { timeout: 5000 });
  await axeTara('ozet');
  await goruntu('ozet');
  const ozet = await sayfa.evaluate(() => {
    const S = window.KAS_SINAMA, T = S.tur();
    return { sayilar: Array.from(document.querySelectorAll('#ozet-sayilar li')).map(li => li.textContent), hata: document.querySelectorAll('.hata-liste li').length, metin: document.getElementById('ozet-metin').textContent,
      kayit: T.kayit.length, dz: T.dz.length, ilk: T.kayit.reduce((a, k) => { a[k.ilk] = (a[k.ilk] || 0) + 1; return a; }, {}), duz: T.kayit.filter(k => k.duzeltildi === true).length, duzYok: T.kayit.filter(k => k.duzeltildi === false).length,
      depo: Object.keys(JSON.parse(localStorage.getItem('kas-ogrenme:v1')).b).length, tur: JSON.parse(localStorage.getItem('kas-ogrenme:v1')).tur, odak: document.activeElement.id };
  });
  // özet sonrası ana ekrana dön ve ilerlemenin yansıdığını gör
  await bas('#e-ozet [data-git="ana"]');
  await axeTara('ana-sonra');
  await goruntu('ana-sonra');
  const ana = await sayfa.evaluate(() => ({ sayilar: document.getElementById('sayilar').textContent, harita: Array.from(document.querySelectorAll('#harita .bolge')).map(g => g.getAttribute('class')).join(' '), odak: document.activeElement.id }));

  const sayim = Object.keys(bicimSay).filter(k => k.indexOf('/') > 0).map(k => k + '×' + bicimSay[k]).join(' ');
  console.log('### ' + JSON.stringify({ gen: A.gen, dil: A.dil, renk: A.renk, setler: A.setler, bicim: A.bicim }));
  if (process.env.GUNLUK) console.log(gunluk.join('\n'));
  console.log('sorular: ' + soruNo + ' · ' + sayim);
  console.log('özet: ' + JSON.stringify(ozet));
  console.log('ana: ' + JSON.stringify(ana));
  console.log('axe ihlali: ' + Object.keys(ihlal).length + ' ' + JSON.stringify(ihlal, null, 1).slice(0, 2500));
  console.log('taşma: ' + tasma.length + ' ' + tasma.join('; '));
  console.log('dış istek: ' + disIstek.length + ' · konsol hatası: ' + hatalar.length + ' ' + hatalar.slice(0, 6).join(' | '));
  await tarayici.close();
})().catch(async e => {
  console.error('SINAMA HATASI:', e.message);
  try { console.error((global.__gunluk || []).slice(-12).join('\n')); console.error('konsol:', (global.__hatalar || []).join(' | '));
    await global.__sayfa.screenshot({ path: require('path').join(require('./ortak').CIKTI, 'ekran/HATA.png'), fullPage: true });
    console.error(await global.__sayfa.evaluate(() => document.getElementById('soru').innerHTML.slice(0, 1500))); } catch (x) { console.error(x.message); }
  process.exit(1);
});
