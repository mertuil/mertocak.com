// Çalışma kâğıtları, Hakkında, kopya koruması ve yazdırma sınaması.
const { chromium } = require('playwright');
const { KOK } = require('./ortak');
const path = require('path');
const fs = require('fs');
const AXE = require('./ortak').AXE;
const CIKTI = path.join(require('./ortak').CIKTI, 'yazdir');
fs.mkdirSync(CIKTI, { recursive: true });

(async () => {
  const tarayici = await chromium.launch();
  const sonuc = [];
  for (const k of [{ dil: 'tr', renk: 'light', gen: 1100 }, { dil: 'en', renk: 'dark', gen: 390 }, { dil: 'tr', renk: 'light', gen: 320 }]) {
    const baglam = await tarayici.newContext({ viewport: { width: k.gen, height: 900 }, colorScheme: k.renk });
    await baglam.grantPermissions(['clipboard-read', 'clipboard-write']);
    const sayfa = await baglam.newPage();
    const hatalar = [], ihlal = {}, tasma = [];
    sayfa.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') hatalar.push(m.text()); });
    sayfa.on('pageerror', e => hatalar.push('pageerror: ' + e.message));
    await sayfa.goto(KOK + 'araclar/kaslar/?sinama=1&dil=' + k.dil, { waitUntil: 'networkidle' });
    await sayfa.addScriptTag({ path: AXE });
    const tara = async (ad) => {
      const r = await sayfa.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.map(v => v.id + ' ×' + v.nodes.length + ' :: ' + v.nodes[0].html.slice(0, 140) + ' :: ' + (v.nodes[0].failureSummary || '').replace(/\s+/g, ' ').slice(0, 220)));
      if (r.length) ihlal[ad] = r;
      const t = await sayfa.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
      if (t.sw > t.iw + 1) tasma.push(ad + ' ' + t.sw + '>' + t.iw);
    };
    const ek = k.dil + '-' + k.gen;
    // --- Çalışma kâğıdı ekranı (menüden, klavyeyle)
    await sayfa.focus('#menu [data-git="kagit"]'); await sayfa.keyboard.press('Enter');
    await sayfa.waitForSelector('#e-kagit:not([hidden])');
    const odak = await sayfa.evaluate(() => document.activeElement.id);
    await tara('kagit-tablo');
    await sayfa.screenshot({ path: path.join(require('./ortak').CIKTI, 'ekran/kagit-' + ek + '-tablo.png'), fullPage: true });
    const bilgi = {};
    for (const set of ['on-kol-arka', 'rotator-manset', 'ayak']) {
      await sayfa.selectOption('#kagit-set', set);
      for (const tur of ['tablo', 'anahtar', 'bulmaca']) {
        await sayfa.selectOption('#kagit-tur', tur);
        if (tur === 'tablo' && set === 'rotator-manset') await sayfa.check('#kagit-dolu');
        await tara('kagit-' + set + '-' + tur);
        const b = await sayfa.evaluate(() => ({
          satir: document.querySelectorAll('#onizleme tbody tr').length, doluHucre: Array.from(document.querySelectorAll('#onizleme table.kas-tablo tbody td')).filter(td => td.textContent.trim()).length,
          bulmacaHucre: document.querySelectorAll('#onizleme table.bulmaca td.dolu').length, ipucu: document.querySelectorAll('#onizleme .ipucu-liste li').length,
          anahtarHarf: document.querySelectorAll('#onizleme .harf-d').length, atif: (document.querySelector('#onizleme .kagit-alt') || {}).textContent || '', karekod: !!document.querySelector('#onizleme .kagit-alt svg path'),
          yazdirAyni: document.getElementById('yazdir').textContent === document.getElementById('onizleme').textContent, baslik: (document.querySelector('#onizleme .kagit-baslik') || {}).textContent
        }));
        bilgi[set + '/' + tur] = b;
        if (k.gen === 1100) {
          await sayfa.emulateMedia({ media: 'print' });
          await sayfa.pdf({ path: path.join(CIKTI, ek + '-' + set + '-' + tur + '.pdf'), format: 'A4', preferCSSPageSize: true, printBackground: false });
          await sayfa.emulateMedia({ media: 'screen' });
        }
        if (tur === 'bulmaca' && set === 'on-kol-arka') await sayfa.screenshot({ path: path.join(require('./ortak').CIKTI, 'ekran/kagit-' + ek + '-bulmaca.png'), fullPage: true });
        if (tur === 'anahtar' && set === 'on-kol-arka') await sayfa.screenshot({ path: path.join(require('./ortak').CIKTI, 'ekran/kagit-' + ek + '-anahtar.png'), fullPage: true });
      }
    }
    // --- Hakkında
    await sayfa.focus('#menu [data-git="hakkinda"]'); await sayfa.keyboard.press('Enter');
    await sayfa.waitForSelector('#e-hakkinda:not([hidden])');
    await tara('hakkinda');
    await sayfa.screenshot({ path: path.join(require('./ortak').CIKTI, 'ekran/hakkinda-' + ek + '.png'), fullPage: true });
    const hk = await sayfa.evaluate(() => ({ h2: document.querySelectorAll('#hakkinda-govde h2').length, atif: document.querySelector('.atif-kutu').textContent, url: location.hash, telif: document.getElementById('telif-satir').textContent, copyright: document.querySelector('meta[name=copyright]').content }));
    // --- Kopya koruması: uzun seçim atıf satırı alır, kısa seçim almaz
    const kopya = await sayfa.evaluate(async () => {
      const cikti = {};
      const sec = (dugum, n) => { const r = document.createRange(); r.selectNodeContents(dugum); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return String(s).length; };
      const kopyala = () => { let alinan = null; const dt = new DataTransfer(); const e = new ClipboardEvent('copy', { clipboardData: dt, bubbles: true, cancelable: true }); document.dispatchEvent(e); return { metin: dt.getData('text/plain'), engel: e.defaultPrevented }; };
      const uzun = document.querySelector('#hakkinda-govde p');
      cikti.uzunBoy = sec(uzun); cikti.uzun = kopyala();
      const kisa = document.querySelector('#hakkinda-govde h2');
      cikti.kisaBoy = sec(kisa); cikti.kisa = kopyala();
      return cikti;
    });
    sonuc.push({ k, odak, bilgi, hk, kopya: { uzunBoy: kopya.uzunBoy, uzunSon: kopya.uzun.metin.slice(-110), uzunEngel: kopya.uzun.engel, kisaBoy: kopya.kisaBoy, kisa: kopya.kisa }, ihlal, tasma, hatalar });
    await baglam.close();
  }
  for (const s of sonuc) {
    console.log('### ' + JSON.stringify(s.k) + ' · odak: ' + s.odak);
    Object.keys(s.bilgi).forEach(a => console.log('  ' + a + ': ' + JSON.stringify(s.bilgi[a])));
    console.log('  hakkında: ' + JSON.stringify(s.hk));
    console.log('  kopya: ' + JSON.stringify(s.kopya));
    console.log('  axe: ' + JSON.stringify(s.ihlal) + ' · taşma: ' + JSON.stringify(s.tasma) + ' · konsol: ' + JSON.stringify(s.hatalar));
  }
  await tarayici.close();
})().catch(e => { console.error('SINAMA HATASI', e); process.exit(1); });
