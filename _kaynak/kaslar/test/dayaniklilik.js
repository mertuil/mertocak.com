// Dayanıklılık: veri dosyası yüklenmezse ya da kayıtların bir kısmı onaysızsa araç hata vermeden çalışıyor mu?
const { chromium } = require('playwright');
const { KOK } = require('./ortak');
(async () => {
  const t = await chromium.launch();
  const sonuc = [];
  // 1) kaslar.js yüklenemiyor
  {
    const s = await t.newPage(); const h = [];
    s.on('pageerror', e => h.push('pageerror: ' + e.message));
    await s.route('**/veri/kaslar.js*', r => r.abort());
    await s.goto(KOK + 'araclar/kaslar/?sinama=1', { waitUntil: 'networkidle' });
    const r = await s.evaluate(() => ({ uyari: document.getElementById('veri-uyari').textContent, gizli: document.getElementById('veri-uyari').hidden, basla: document.getElementById('basla').disabled, set: document.querySelectorAll('.set').length }));
    await s.click('#menu [data-git="kagit"]'); await s.click('#menu [data-git="hakkinda"]'); await s.click('#menu [data-git="ana"]');
    sonuc.push((r.uyari.length > 10 && !r.gizli && r.basla && h.length === 0 ? '✓' : '✗') + ' veri yüklenemezse uyarı gösterilir, hata yok · ' + JSON.stringify(r) + ' ' + h.join('|'));
    await s.close();
  }
  // 2) tüm veri dosyaları yok
  {
    const s = await t.newPage(); const h = [];
    s.on('pageerror', e => h.push('pageerror: ' + e.message));
    await s.route('**/veri/*.js*', r => r.abort());
    await s.goto(KOK + 'araclar/kaslar/', { waitUntil: 'networkidle' });
    const r = await s.evaluate(() => ({ uyari: document.getElementById('veri-uyari').textContent, basla: document.getElementById('basla').disabled }));
    sonuc.push((r.uyari.length > 10 && r.basla && h.length === 0 ? '✓' : '✗') + ' hiçbir veri dosyası yoksa da sayfa ayakta · ' + JSON.stringify(r) + ' ' + h.join('|'));
    await s.close();
  }
  // 3) kayıtların üçte ikisi onaysız: yalnız onaylılar görünür; turlar yine kurulur
  {
    const s = await t.newPage(); const h = [];
    s.on('pageerror', e => h.push('pageerror: ' + e.message));
    s.on('console', m => { if (m.type() === 'error') h.push(m.text()); });
    await s.route('**/veri/kaslar.js*', async r => {
      const y = await r.fetch(); let govde = await y.text(); let n = 0;
      govde = govde.replace(/"dogrulandi": true/g, m => (n++ % 3 === 0 ? m : '"dogrulandi": false'));
      await r.fulfill({ response: y, body: govde });
    });
    await s.goto(KOK + 'araclar/kaslar/?sinama=1', { waitUntil: 'networkidle' });
    const r = await s.evaluate(() => {
      const S = window.KAS_SINAMA, out = { kas: S.KASLAR.length, set: S.SETLER.length, hata: [] };
      S.SETLER.forEach(set => {
        try {
          const p = S.turKur([set.id], 'tur'); if (!p || !p.bolumler.length) out.hata.push('tur yok ' + set.id);
          set.kaslar.forEach(id => { ['origo', 'insersiyo', 'sinir', 'hareket'].forEach(a => { S.ileriSoru(S.KAS[id], a); S.geriSoru(S.KAS[id], a); }); S.k2Kur(S.KAS[id]); });
        } catch (e) { out.hata.push(set.id + ': ' + e.message); }
      });
      S.KURALLAR.forEach(k => { try { S.kuralSorusu(k, 'kural'); S.kuralSorusu(k, 'istisna'); } catch (e) { out.hata.push('kural ' + k.id + ': ' + e.message); } });
      return out;
    });
    await s.click('#basla');
    const tur = await s.evaluate(() => !!window.KAS_SINAMA.tur());
    sonuc.push((r.kas === 34 && r.hata.length === 0 && h.length === 0 && tur ? '✓' : '✗') + ' kayıtların üçte ikisi onaysızken yalnız onaylılar kullanılır, turlar kurulur · ' + JSON.stringify(r) + ' ' + h.join('|'));
    await s.close();
  }
  // 4) localStorage kapalı (erişim hata fırlatıyor)
  {
    const b = await t.newContext(); const s = await b.newPage(); const h = [];
    s.on('pageerror', e => h.push('pageerror: ' + e.message));
    await s.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('kapalı'); } }); });
    await s.goto(KOK + 'araclar/kaslar/?sinama=1', { waitUntil: 'networkidle' });
    await s.evaluate(() => { window.KAS_SINAMA.AYAR.hizEsigi = { secmeli: 0, eslestirme: 0, yazma: 0 }; });
    await s.selectOption('#bicim-sec', 'K4'); await s.click('#basla');
    await s.fill('#yaz-girdi', 'deneme'); await s.keyboard.press('Enter');
    const r = await s.evaluate(() => ({ donus: !document.getElementById('donus').hidden, b: Object.keys(window.KAS_SINAMA.kayit().b).length }));
    sonuc.push((r.donus && r.b === 1 && h.length === 0 ? '✓' : '✗') + ' localStorage kapalıyken araç çalışır (ilerleme yalnız oturumda) · ' + JSON.stringify(r) + ' ' + h.join('|'));
    await b.close();
  }
  console.log(sonuc.join('\n'));
  await t.close();
})().catch(e => { console.error('HATA', e); process.exit(1); });
