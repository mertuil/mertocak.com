// Motor sınaması: cevap denetimi, çeldiriciler, tur kurucu, bulmaca. Sayfa içinde KAS_SINAMA üzerinden çalışır.
const { chromium } = require('playwright');
const { KOK } = require('./ortak');
const ADRES = KOK + 'araclar/kaslar/?sinama=1';

(async () => {
  const tarayici = await chromium.launch();
  const sayfa = await tarayici.newPage();
  const hatalar = [];
  sayfa.on('pageerror', e => hatalar.push('pageerror: ' + e.message));
  sayfa.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  for (const dil of ['tr', 'en']) {
    await sayfa.goto(ADRES + '&dil=' + dil, { waitUntil: 'networkidle' });
    const sonuc = await sayfa.evaluate((dil) => {
      const S = window.KAS_SINAMA, K = S.KAS, out = { dil, basarisiz: [], sayilar: {} };
      const bekle = (ad, gercek, beklenen) => { if (JSON.stringify(gercek) !== JSON.stringify(beklenen)) out.basarisiz.push(ad + ' → ' + JSON.stringify(gercek) + ' (beklenen ' + JSON.stringify(beklenen) + ')'); };
      const sinirD = (kasId, girdi) => {
        const k = K[kasId], d = [];
        k.sinir.forEach(x => { d.push({ kimlik: x.id }); S.sinirKaba(x.id).forEach(u => d.push({ kimlik: u, kaba: true })); });
        const r = S.denetle(girdi, d, 'sinir'); return r.durum + (r.kaba ? '+kaba' : '');
      };
      const kasD = (kasId, girdi) => S.denetle(girdi, [{ kimlik: kasId }], 'kas').durum;
      const yapD = (kasId, alan, girdi) => S.denetle(girdi, S.degerler(K[kasId], alan).map(d => ({ kimlik: d.anahtar })), 'yapisma').durum;
      const harD = (kasId, eklem, girdi) => S.hareketDenetle(girdi, K[kasId].hareket.filter(h => h.eklem === eklem).map(h => h.hareket)).durum;

      // --- sinir
      bekle('supraspinatus n. suprascapularis', sinirD('supraspinatus', 'n. suprascapularis'), 'dogru');
      bekle('supraspinatus N.Suprascapularis', sinirD('supraspinatus', 'N.Suprascapularis'), 'dogru');
      bekle('supraspinatus nervus suprascapularis', sinirD('supraspinatus', 'nervus suprascapularis'), 'dogru');
      bekle('supraspinatus suprascapularis', sinirD('supraspinatus', 'suprascapularis'), 'dogru');
      bekle('supraspinatus suprascapularıs (ı)', sinirD('supraspinatus', 'n. suprascapularıs'), 'dogru');
      bekle('supraspinatus supraskapularis', sinirD('supraspinatus', 'n. supraskapularis'), 'yazim');
      bekle('supraspinatus suprascapulris', sinirD('supraspinatus', 'n suprascapulris'), 'yazim');
      bekle('supraspinatus n. axillaris', sinirD('supraspinatus', 'n. axillaris'), 'yanlis');
      bekle('supraspinatus boş', sinirD('supraspinatus', '   '), 'bos');
      bekle('teres_major n. subscapularis', sinirD('teres_major', 'n. subscapularis'), 'yanlis');
      bekle('teres_major n. subscapularis inferior', sinirD('teres_major', 'n. subscapularis inferior'), 'dogru');
      bekle('subscapularis n. subscapularis', sinirD('subscapularis', 'n. subscapularis'), 'dogru');
      bekle('pectoralis_major n. pectoralis', sinirD('pectoralis_major', 'n. pectoralis'), 'dogru');
      bekle('gluteus_medius n. gluteus', sinirD('gluteus_medius', 'n. gluteus'), 'yanlis');
      bekle('gluteus_medius n. gluteus superior', sinirD('gluteus_medius', 'n. gluteus superior'), 'dogru');
      bekle('gluteus_medius n. gluteus inferior', sinirD('gluteus_medius', 'n. gluteus inferior'), 'yanlis');
      bekle('adductor_pollicis n. ulnaris', sinirD('adductor_pollicis', 'n. ulnaris'), 'dogru+kaba');
      bekle('adductor_pollicis r. profundus n. ulnaris', sinirD('adductor_pollicis', 'r. profundus n. ulnaris'), 'dogru');
      bekle('adductor_pollicis n. ulnaris r. profundus', sinirD('adductor_pollicis', 'n. ulnaris r. profundus'), 'dogru');
      bekle('adductor_pollicis ramus profundus nervi ulnaris', sinirD('adductor_pollicis', 'ramus profundus nervi ulnaris'), 'dogru');
      bekle('adductor_pollicis n. medianus', sinirD('adductor_pollicis', 'n. medianus'), 'yanlis');
      bekle('extensor_digitorum n. radialis', sinirD('extensor_digitorum', 'n. radialis'), 'dogru+kaba');
      bekle('extensor_digitorum n. interosseus posterior', sinirD('extensor_digitorum', 'n. interosseus posterior'), 'dogru');
      bekle('extensor_digitorum n. interosseus anterior', sinirD('extensor_digitorum', 'n. interosseus anterior'), 'yanlis');
      bekle('pronator_quadratus n. medianus', sinirD('pronator_quadratus', 'n. medianus'), 'dogru+kaba');
      bekle('tibialis_anterior n. fibularis communis', sinirD('tibialis_anterior', 'n. fibularis communis'), 'yanlis');
      bekle('tibialis_anterior n. peroneus profundus', sinirD('tibialis_anterior', 'n. peroneus profundus'), 'dogru');
      bekle('tibialis_anterior n. fibularis profundus', sinirD('tibialis_anterior', 'n. fibularis profundus'), 'dogru');
      bekle('obturatorius_internus n. obturatorius', sinirD('obturatorius_internus', 'n. obturatorius'), 'yanlis');
      bekle('obturatorius_internus n. obturatorius internus', sinirD('obturatorius_internus', 'n. obturatorius internus'), 'yazim');
      bekle('obturatorius_internus n. musculi obturatorii interni', sinirD('obturatorius_internus', 'n. musculi obturatorii interni'), 'dogru');
      bekle('adductor_longus n. obturatorius', sinirD('adductor_longus', 'n. obturatorius'), K.adductor_longus.sinir.some(s => s.id === 'n_obturatorius') ? 'dogru' : 'dogru+kaba');
      bekle('semitendinosus n. ischiadicus', sinirD('semitendinosus', 'n. ischiadicus'), 'dogru');
      bekle('semitendinosus n. tibialis', sinirD('semitendinosus', 'n. tibialis'), 'yanlis');
      bekle('gastrocnemius n. tibialis', sinirD('gastrocnemius', 'n. tibialis'), 'dogru');
      bekle('gastrocnemius n. ischiadicus', sinirD('gastrocnemius', 'n. ischiadicus'), 'yanlis');
      bekle('quadratus_femoris n. quadratus femoris', sinirD('quadratus_femoris', 'n. quadratus femoris'), dil === 'en' ? 'dogru' : 'yazim');
      // --- kas
      bekle('kas m. supraspinatus', kasD('supraspinatus', 'm. supraspinatus'), 'dogru');
      bekle('kas supra spinatus', kasD('supraspinatus', 'supra spinatus'), 'dogru');
      bekle('kas Musculus Supraspinatus', kasD('supraspinatus', 'Musculus Supraspinatus'), 'dogru');
      bekle('kas infraspinatus', kasD('supraspinatus', 'infraspinatus'), 'yanlis');
      bekle('kas teres major/minor', kasD('teres_major', 'teres minor'), 'yanlis');
      bekle('kas teres major', kasD('teres_major', 'm teres major'), 'dogru');
      bekle('kas teres maior', kasD('teres_major', 'teres maior'), 'dogru');
      bekle('kas biceps (belirsiz)', kasD('biceps_brachii', 'biceps'), 'yanlis');
      bekle('kas biceps brachi', kasD('biceps_brachii', 'biceps brachi'), 'yazim');
      bekle('kas extensor digitorum → longus', kasD('extensor_digitorum_longus', 'extensor digitorum'), 'yanlis');
      bekle('kas extensor digitorum', kasD('extensor_digitorum', 'extensor digitorum'), 'dogru');
      bekle('kas gluteus maximus/minimus', kasD('gluteus_maximus', 'gluteus minimus'), 'yanlis');
      bekle('kas peroneus longus', kasD('fibularis_longus', 'm. peroneus longus'), 'dogru');
      bekle('kas interossei dorsales', kasD('interossei_dorsales_manus', 'mm. interossei dorsales'), 'dogru');
      bekle('kas deltoid', kasD('deltoideus', 'deltoid'), dil === 'en' ? 'dogru' : 'yazim');
      bekle('kas deltoideus yazım', kasD('deltoideus', 'deltoidues'), 'yazim');
      // --- yapışma
      bekle('yap fossa supraspinata', yapD('supraspinatus', 'origo', 'fossa supraspinata'), 'dogru');
      bekle('yap tuberculum majus', yapD('supraspinatus', 'insersiyo', 'tuberculum majus'), 'dogru');
      bekle('yap tuberculum majus humeri', yapD('supraspinatus', 'insersiyo', 'Tuberculum majus humeri'), 'dogru');
      bekle('yap tuberculum maius humeri', yapD('supraspinatus', 'insersiyo', 'tuberculum maius humeri'), 'dogru');
      bekle('yap tuberculum minus', yapD('supraspinatus', 'insersiyo', 'tuberculum minus'), 'yanlis');
      bekle('yap tuberculum (belirsiz)', yapD('supraspinatus', 'insersiyo', 'tuberculum'), 'yanlis');
      bekle('yap humerus', yapD('supraspinatus', 'insersiyo', 'humerus'), 'yanlis');
      bekle('yap tuberkulum majus (yazım)', yapD('supraspinatus', 'insersiyo', 'tuberkulum majus'), 'yazim');
      bekle('yap fibularis_longus metacarpi', yapD('fibularis_longus', 'insersiyo', 'basis ossis metacarpi I'), 'yanlis');
      bekle('yap fibularis_longus basis metatarsi', yapD('fibularis_longus', 'insersiyo', 'basis ossis metatarsi I'), 'dogru');
      bekle('yap fibularis_longus 1. metatars tabanı (belirsiz: ossa metatarsi I–V)', yapD('fibularis_longus', 'insersiyo', 'os metatarsi I'), 'yanlis');
      bekle('yap fibularis_longus cuneiforme mediale', yapD('fibularis_longus', 'insersiyo', 'os cuneiforme mediale'), 'dogru');
      bekle('yap soleus tuber calcanei', yapD('soleus', 'insersiyo', 'tuber calcanei'), 'dogru');
      bekle('yap soleus tuber + kemik adı', yapD('soleus', 'insersiyo', 'tuber calcaneus'), 'dogru');
      // --- hareket
      bekle('har rectus diz ekstansiyon', harD('rectus_femoris', 'diz', 'ekstansiyon'), 'dogru');
      bekle('har rectus diz ekstansiyonu', harD('rectus_femoris', 'diz', 'diz ekstansiyonu'), 'dogru');
      bekle('har rectus diz extension', harD('rectus_femoris', 'diz', 'Extension'), 'dogru');
      bekle('har rectus diz fleksiyon', harD('rectus_femoris', 'diz', 'fleksiyon'), 'yanlis');
      bekle('har rectus kalça fleksiyon', harD('rectus_femoris', 'kalca', 'fleksiyon'), 'dogru');
      bekle('har rectus diz ekstansyon', harD('rectus_femoris', 'diz', 'ekstansyon'), 'yazim');
      bekle('har soleus plantar fleksiyon', harD('soleus', 'ayak-bilegi', 'plantar fleksiyon'), 'dogru');
      bekle('har soleus plantarfleksiyon', harD('soleus', 'ayak-bilegi', 'plantarfleksiyon'), 'dogru');
      bekle('har soleus dorsifleksiyon', harD('soleus', 'ayak-bilegi', 'dorsifleksiyon'), 'yanlis');
      bekle('har soleus fleksiyon', harD('soleus', 'ayak-bilegi', 'fleksiyon'), 'yanlis');
      bekle('har infraspinatus dış rotasyon', harD('infraspinatus', 'omuz', 'dış rotasyon'), 'dogru');
      bekle('har infraspinatus lateral rotation', harD('infraspinatus', 'omuz', 'lateral rotation'), 'dogru');
      bekle('har infraspinatus iç rotasyon', harD('infraspinatus', 'omuz', 'iç rotasyon'), 'yanlis');

      // --- her kas, her alan: ileri ve geri sorular geçerli mi?
      let ileri = 0, geri = 0, ileriYok = [], azSecenek = 0;
      S.KASLAR.forEach(k => ['origo', 'insersiyo', 'sinir', 'hareket'].forEach(a => {
        for (let t = 0; t < 4; t++) {
          const s = S.ileriSoru(k, a);
          if (!s) { if (t === 0) ileriYok.push(k.id + '.' + a); continue; }
          ileri++;
          const dogrular = s.secenekler.filter(x => x.dogru);
          if (dogrular.length !== 1) out.basarisiz.push('ileri: doğru sayısı ' + dogrular.length + ' · ' + k.id + '.' + a);
          if (s.secenekler.length < 4) azSecenek++;
          const metinler = s.secenekler.map(x => S.degerMetin(x.d));
          if (new Set(metinler).size !== metinler.length) out.basarisiz.push('ileri: yinelenen seçenek · ' + k.id + '.' + a + ' · ' + metinler.join(' | '));
          const kendi = S.degerler(k, a);
          s.secenekler.filter(x => !x.dogru).forEach(x => { if (kendi.some(o => S.degerCakisir(x.d, o))) out.basarisiz.push('ileri: çeldirici doğruyla çakışıyor · ' + k.id + '.' + a + ' · ' + S.degerMetin(x.d)); });
          const g = S.geriSoru(k, a);
          if (g) {
            geri++;
            const adlar = g.secenekler.map(x => x.kasId);
            if (new Set(adlar).size !== adlar.length) out.basarisiz.push('geri: yinelenen kas · ' + k.id + '.' + a);
            g.secenekler.filter(x => !x.dogru).forEach(x => {
              const y = K[x.kasId], yasak = (a === 'origo' || a === 'insersiyo') ? S.degerler(y, 'origo').concat(S.degerler(y, 'insersiyo')) : S.degerler(y, a);
              if (yasak.some(o => S.degerCakisir(g.deger, o))) out.basarisiz.push('geri: çeldirici kas da doğru · ' + k.id + '.' + a + ' · ' + x.kasId);
            });
          }
        }
      }));
      out.sayilar.ileri = ileri; out.sayilar.geri = geri; out.sayilar.ileriYok = ileriYok; out.sayilar.azSecenek = azSecenek;

      // --- K2 kartları
      let k2Az = [];
      S.KASLAR.forEach(k => {
        const kartlar = S.k2Kur(k), m = kartlar.map(c => S.alanOzet(K[c.kas], c.alan));
        if (kartlar.filter(c => c.dogru).length !== 4) out.basarisiz.push('k2: doğru kart sayısı · ' + k.id);
        if (new Set(m).size !== m.length) out.basarisiz.push('k2: yinelenen kart · ' + k.id);
        if (kartlar.length < 7) k2Az.push(k.id + ':' + kartlar.length);
      });
      out.sayilar.k2Az = k2Az;

      // --- kurallar
      S.KURALLAR.forEach(r => {
        const s1 = S.kuralSorusu(r, 'kural'), s2 = S.kuralSorusu(r, 'istisna');
        if (!s1) out.basarisiz.push('kural sorusu kurulamadı · ' + r.id);
        else {
          const m = s1.secenekler.map(S.secenekMetin);
          if (new Set(m).size !== m.length || s1.secenekler.filter(x => x.dogru).length !== 1) out.basarisiz.push('kural: seçenek sorunu · ' + r.id + ' · ' + m.join(' | '));
        }
        if ((r.istisnalar || []).length && !s2) out.basarisiz.push('istisna sorusu kurulamadı · ' + r.id);
        if (s2 && s2.secenekler.filter(x => x.dogru).length !== 1) out.basarisiz.push('istisna: doğru sayısı · ' + r.id);
      });

      // --- her set: tur kur, bulmaca kur
      const turlar = {};
      S.SETLER.forEach(set => {
        const p = S.turKur([set.id], 'tur');
        if (!p) { out.basarisiz.push('tur kurulamadı · ' + set.id); return; }
        turlar[set.id] = p.bolumler.map(b => b.b + '×' + b.sorular.length).join(' ');
        const b6 = p.bolumler.filter(b => b.b === 'K6')[0];
        if (!b6) out.basarisiz.push('tur: bulmaca yok · ' + set.id);
        else {
          const B = b6.sorular[0].bulmaca;
          // doğrulama: her kelime ızgarada doğru okunuyor, komşuluk kuralları sağlanıyor
          B.kelimeler.forEach(w => {
            let okunan = '';
            for (let i = 0; i < w.kelime.length; i++) { const h = B.hucre[(w.x + (w.yon ? 0 : i)) + ',' + (w.y + (w.yon ? i : 0))]; okunan += h ? h.harf : '?'; }
            if (okunan !== w.kelime) out.basarisiz.push('bulmaca: kelime ızgarayla uyuşmuyor · ' + set.id + ' · ' + w.kelime + ' / ' + okunan);
            if (!/^[A-Z]+$/.test(w.kelime)) out.basarisiz.push('bulmaca: harf dışı · ' + w.kelime);
          });
          // ızgaradaki her yatay/dikey harf dizisi (≥2) bir kelime olmalı
          const diziler = [];
          for (let y = 0; y < B.satir; y++) { let s = '', x0 = 0; for (let x = 0; x <= B.sutun; x++) { const h = B.hucre[x + ',' + y]; if (h) { if (!s) x0 = x; s += h.harf; } else { if (s.length > 1) diziler.push(s); s = ''; } } }
          for (let x = 0; x < B.sutun; x++) { let s = ''; for (let y = 0; y <= B.satir; y++) { const h = B.hucre[x + ',' + y]; if (h) s += h.harf; else { if (s.length > 1) diziler.push(s); s = ''; } } }
          const kel = B.kelimeler.map(w => w.kelime).sort().join(','), diz = diziler.sort().join(',');
          if (kel !== diz) out.basarisiz.push('bulmaca: ızgara dizileri kelimelerle uyuşmuyor · ' + set.id + ' · ' + kel + ' ≠ ' + diz);
          if (B.sutun > 13) out.basarisiz.push('bulmaca: çok geniş · ' + set.id + ' · ' + B.sutun);
          turlar[set.id] += ' | bulmaca ' + B.kelimeler.length + ' kelime ' + B.sutun + '×' + B.satir;
        }
        ['K1', 'K2', 'K3', 'K4', 'K6', 'K7', 'K10'].forEach(b => { const q = S.turKur([set.id], b); if (!q || !q.bolumler.length) { if (b !== 'K7') out.basarisiz.push('tek biçim kurulamadı · ' + set.id + ' · ' + b); else turlar[set.id] += ' | K7 yok'; } });
      });
      out.turlar = turlar;
      return out;
    }, dil);
    console.log('=== ' + dil + ' ===');
    console.log('başarısız:', sonuc.basarisiz.length);
    sonuc.basarisiz.slice(0, 60).forEach(x => console.log('  ✗ ' + x));
    console.log('sayılar:', JSON.stringify(sonuc.sayilar));
    if (dil === 'tr') Object.keys(sonuc.turlar).forEach(k => console.log('  ' + k + ': ' + sonuc.turlar[k]));
  }
  console.log('sayfa hataları:', hatalar.length, hatalar.slice(0, 5));
  await tarayici.close();
})();
