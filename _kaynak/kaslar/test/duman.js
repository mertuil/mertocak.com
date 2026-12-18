// Duman sınaması: sayfa açılıyor mu, konsol temiz mi, motorun temel işlevleri çalışıyor mu?
const { chromium } = require('playwright');
const { KOK } = require('./ortak');
const ADRES = KOK + 'araclar/kaslar/?sinama=1';
const EKRAN = process.argv[2];

(async () => {
  const tarayici = await chromium.launch();
  const sayfa = await tarayici.newPage({ viewport: { width: 1100, height: 900 } });
  const hatalar = [], istekler = [];
  sayfa.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') hatalar.push(m.type() + ': ' + m.text()); });
  sayfa.on('pageerror', e => hatalar.push('pageerror: ' + e.message));
  sayfa.on('request', r => { if (!r.url().startsWith(KOK) && !r.url().startsWith('data:')) istekler.push(r.url()); });
  sayfa.on('requestfailed', r => hatalar.push('istek başarısız: ' + r.url()));
  sayfa.on('response', r => { if (r.status() >= 400) hatalar.push(r.status() + ' ' + r.url()); });
  await sayfa.goto(ADRES, { waitUntil: 'networkidle' });
  const bilgi = await sayfa.evaluate(() => {
    const S = window.KAS_SINAMA;
    return {
      kas: S.KASLAR.length, set: S.SETLER.length, kural: S.KURALLAR.length,
      baslik: document.title, setKart: document.querySelectorAll('.set').length,
      secili: document.getElementById('secim-ozet').textContent,
      harita: document.querySelectorAll('#harita .bolge').length,
      font: getComputedStyle(document.body).fontFamily,
    };
  });
  console.log(JSON.stringify(bilgi, null, 1));
  if (EKRAN) await sayfa.screenshot({ path: EKRAN, fullPage: true });
  console.log('dış istek:', istekler.length, istekler.slice(0, 5));
  console.log('konsol/hata:', hatalar.length, hatalar.slice(0, 10));
  await tarayici.close();
})();
