/* Oyun Tabanlı Kas Öğrenme Simülatörü (OTKÖS) · © 2026 Mert Ocak. Tüm hakları saklıdır.
   Tek dosyalık arayüz ve motor; veri veri/*.js dosyalarından gelir. Dış istek yapılmaz. */
(function () {
  "use strict";

  var AYAR = {
    surum: "0.1.0",
    depoAnahtari: "kas-ogrenme:v1",
    adres: "https://mertocak.com/araclar/kaslar/",
    // Telif koruması: "yumusak" (kopyalanan metnin sonuna atıf satırı eklenir). "siki" kullanılmaz: çalışma kâğıtları yazdırılabilmeli.
    kopya: "yumusak",
    atif: "© 2026 Mert Ocak · Oyun Tabanlı Kas Öğrenme Simülatörü · mertocak.com/araclar/kaslar · Tüm hakları saklıdır.",
    atifEn: "© 2026 Mert Ocak · Game-Based Muscle Learning Simulator · mertocak.com/araclar/kaslar · All rights reserved.",
    kunyeEn: "Ocak M. Game-Based Muscle Learning Simulator [web tool]. 2026. https://mertocak.com/araclar/kaslar/",
    kunye: "Ocak M. Oyun Tabanlı Kas Öğrenme Simülatörü [web aracı]. 2026. https://mertocak.com/araclar/kaslar/",
    kutuGun: [1, 2, 4, 8, 16],          // Leitner kutularının tekrar aralığı (gün)
    yeniOran: 0.3,                       // bir turda yeni bilgilerin en yüksek oranı
    hizEsigi: { secmeli: 2000, eslestirme: 4000, yazma: 3000 },   // ms; altındaki cevap "hızlı geçiş" sayılır
    donusBekleme: 1200,                  // yanlış cevaptan sonra "Devam" düğmesinin etkinleşme süresi (ms)
    duzeltmePuani: 0.5,
    hizSuresi: 60,                       // hız turu (sn)
    karekod: "/*KAREKOD*/"
  };

  var L = {
    tr: {
      "baslik": "Oyun Tabanlı Kas Öğrenme Simülatörü · Origo, insersiyo, sinir, hareket",
      "marka": "Kas Öğrenme Simülatörü", "menu.calis": "Çalış", "menu.kagit": "Çalışma kâğıdı", "menu.hakkinda": "Hakkında",
      "a.menu": "Ana menü", "a.bolge": "Bölge", "a.onizleme": "Önizleme",
      "ana.baslik": "Kasları turlarla öğren: origo, insersiyo, sinir, hareket",
      "ana.ozet": "Bir set seç ve 10 dakikalık karışık bir tur oyna: kart, dört kutu, kim bu kas, bulmaca, yazma ve hız turu. Yanlış yaptığın bilgiyi tur sonunda kendin düzeltirsin. İlerlemen bu tarayıcıda kalır.",
      "ana.setsec": "Set seç", "ana.basla": "Tura başla", "ana.bicim": "Oynanış",
      "ana.secili": "Seçili: {0} · {1} kas", "ana.sec-uyari": "Önce en az bir set seç.",
      "bicim.tur": "Karışık tur (önerilen)", "bicim.K1": "Kart", "bicim.K2": "Dört Kutu", "bicim.K3": "Kim Bu Kas?", "bicim.K4": "Yaz",
      "bicim.K6": "Mini Bulmaca", "bicim.K7": "Kural ve İstisna", "bicim.K10": "Hız Turu", "bicim.DZ": "Düzeltme", "bicim.TN": "Yeni kaslar",
      "bolge.ust": "Üst ekstremite", "bolge.alt": "Alt ekstremite",
      "set.kas": "{0} kas", "set.tekrar": "bugün {0} tekrar", "set.usta": "%{0} usta",
      "harita.baslik": "Vücut haritası", "harita.az": "yeni", "harita.cok": "usta", "harita.bolge": "{0}: ustalık %{1}", "harita.secildi": "{0} setleri seçildi.",
      "ilerleme.baslik": "İlerlemen", "ilerleme.seri": "gün üst üste", "ilerleme.toplanan": "toplanan kas", "ilerleme.tur": "tur",
      "ilerleme.sade": "Göstergeleri gizle", "ilerleme.sade-ac": "Göstergeleri göster",
      "ilerleme.sifirla": "İlerlemeyi sıfırla", "ilerleme.emin": "Tüm ilerleme silinsin mi?", "ilerleme.evet": "Evet, sil", "ilerleme.vazgec": "Vazgeç", "ilerleme.silindi": "İlerleme silindi.",
      "tur.baslik": "Tur", "tur.cik": "Turdan çık", "tur.devam": "Devam", "tur.bolum": "Bölüm {0}/{1} · {2}",
      "alan.origo": "Origo", "alan.insersiyo": "İnsersiyo", "alan.sinir": "Sinir", "alan.hareket": "Hareket",
      "k1.yonerge": "Önce cevabını defterine ya da aşağıdaki karalama alanına yaz. Sonra kartı çevir ve kendini değerlendir.",
      "k1.karalama": "Karalama alanı (kaydedilmez)", "k1.cevir": "Kartı çevir", "k1.bilmedim": "Bilmedim", "k1.zor": "Zorlandım", "k1.bildim": "Bildim", "k1.deger": "Kendini değerlendir",
      "k1.kalem": "Kalemle yaz", "k1.temizle": "Temizle", "k1.cizim": "Kalemle karalama alanı",
      "tn.etiket": "Yeni kas", "tn.yonerge": "Bu kas bu turda ilk kez geliyor. Dört bilgisini oku; birazdan sorulacak.",
      "k2.yonerge": "Bir kart seç, sonra ait olduğu kutuya bas. Dört kutuyu doldurunca kontrol et. Fazla kartlar çeldiricidir.",
      "k2.kartlar": "Kartlar", "k2.bos": "boş", "k2.kontrol": "Kontrol et", "k2.sonuc": "{0}/4 kutu doğru",
      "k2.yerlesti": "Kart {0} kutusuna yerleştirildi.", "k2.geri": "Kart geri alındı.", "k2.once": "Önce bir kart seç.",
      "k3.istem": "Kim bu kas?", "k3.yonerge": "İpuçları sırayla açılır. Ne kadar az ipucuyla bilirsen o kadar çok puan alırsın.", "k3.ipucu": "Sonraki ipucu", "k3.ipucuN": "Sonraki ipucu ({0}/{1})", "k3.puan": "{0} ipucuyla bildin: {1} puan",
      "k3.yaz": "Yazarak cevapla", "k3.sec": "Seçeneklerden seç",
      "k4.tek": "Cevabı Latince yaz.", "k4.cok": "Birden fazla doğru var; birini yazman yeterli.", "k4.hareket": "Hareketin adını yaz (örnek: fleksiyon).", "k4.en": " İngilizcesi de kabul edilir.", "k4.yer": "Cevabın", "k4.kontrol": "Kontrol et", "k4.bilmiyorum": "Bilmiyorum",
      "k6.istem": "Mini bulmaca", "k6.yonerge": "Kutulara harfleri yaz; ok tuşlarıyla gezebilirsin.", "k6.yatay": "Soldan sağa", "k6.dikey": "Yukarıdan aşağıya", "k6.kontrol": "Kontrol et", "k6.sonuc": "{0}/{1} kelime doğru",
      "k6.hucre": "Satır {0}, sütun {1}", "k6.git": "{0} {1}: ilk kutuya git", "k6.yok": "Bu set için bulmaca kurulamadı.",
      "k7.kural": "Kuralı tamamla.", "k7.istisna": "Bu kurala uymayan kas hangisi?", "k7.not": "Kural: {0}", "k7.yok": "Bu setlerde kural sorusu yok.",
      "geri.sor": "hangi kas?",
      "k10.istem": "Hız turu", "k10.yonerge": "60 saniye boyunca hızlı sorular. Art arda doğru cevaplarda puan katlanır. Bu bölüm kutuları değiştirmez.", "k10.basla": "Başlat", "k10.atla": "Hız turunu atla", "k10.puan": "puan", "k10.kat": "kat ×{0}", "k10.sure": "{0} sn kaldı", "k10.bitti": "Süre doldu: {0} puan, {1}/{2} doğru.",
      "dz.yonerge": "Bu turda yanlış yaptığın ya da çok hızlı geçtiğin bilgiler yeniden geliyor. Hatanı kendin düzelt.",
      "d.dogru": "Doğru", "d.yanlis": "Yanlış", "d.yazim": "Doğru, ama yazıma dikkat", "d.hizli": "Çok hızlı geçtin",
      "d.hizli.acik": "Soruyu okumaya yetmeyecek kadar kısa sürede cevapladın. Bu bilgi düzeltme bölümünde yeniden gelecek.",
      "d.dogrusu": "Doğrusu", "d.kanca": "Hafıza kancası", "d.klinik": "Klinik not", "d.karisir": "Sık karıştırılır", "d.senin": "Senin cevabın", "d.duzeltme": "Bu bilgi düzeltme bölümünde yeniden gelecek.", "d.yazilis": "Doğru yazılışı",
      "d.icin": "{0} için doğru", "d.kesin": "Daha kesin cevap", "d.kural": "Kural", "d.istisna": "İstisna", "d.diger": "Diğer istisnalar",
      "isaret.dogru": "doğru cevap", "isaret.yanlis": "yanlış",
      "ozet.baslik": "Tur bitti", "ozet.metin": "Bu turda {0} bilgi üzerinde çalıştın.", "ozet.yeni": "Yeni tur", "ozet.ana": "Set seçimine dön",
      "ozet.puan": "tur puanı (100 üzerinden)", "ozet.dogru": "ilk cevapta doğru", "ozet.duzeltilen": "kendin düzelttin", "ozet.yukselen": "bilgi üst kutuya çıktı", "ozet.hiz": "hız turu puanı",
      "ozet.hatalar": "Hata özeti", "ozet.hatasiz": "Bu turda hata yapmadın.", "ozet.karisan": "Yeniden bakman gereken kaslar", "ozet.duzeldi": "düzelttin", "ozet.duzelmedi": "yeniden çalış", "ozet.kart": "kas kartı",
      "kagit.baslik": "Çalışma kâğıtları", "kagit.ozet": "Seçtiğin setin boş kas tablosunu ya da bulmacasını A4'e yazdır, elle doldur, sonra cevap anahtarıyla karşılaştır.",
      "kagit.set": "Set", "kagit.tur": "Kâğıt", "kagit.tablo": "Boş kas tablosu", "kagit.anahtar": "Kas tablosu cevap anahtarı", "kagit.bulmaca": "Bulmaca ve cevap anahtarı", "kagit.dolu": "Bazı hücreler dolu gelsin", "kagit.yazdir": "Yazdır",
      "kagit.ad": "Ad Soyad", "kagit.tarih": "Tarih", "kagit.kas": "Kas", "kagit.t.tablo": "Kas tablosu", "kagit.t.anahtar": "Cevap anahtarı", "kagit.t.bulmaca": "Bulmaca",
      "kagit.karekod": "Karekod: mertocak.com/araclar/kaslar",
      "hk.baslik": "Simülatör hakkında", "telif.araclar": "Araçlar", "telif.atlas": "Baş-Boyun Anatomi Atlası",
      "telif": "© 2026 Mert Ocak. Tüm hakları saklıdır. Kaynak gösterilerek, ticari olmayan eğitim amaçlı kullanılabilir.",
      "veri.yok": "Kas verisi yüklenemedi. Sayfayı yenileyip yeniden dene.", "veri.bos": "Bu sette doğrulanmış kayıt yok."
    },
    en: {
      "baslik": "Game-Based Muscle Learning Simulator · Origin, insertion, nerve, action",
      "marka": "Muscle Learning Simulator", "menu.calis": "Study", "menu.kagit": "Worksheets", "menu.hakkinda": "About",
      "a.menu": "Main menu", "a.bolge": "Region", "a.onizleme": "Preview",
      "ana.baslik": "Learn the muscles in rounds: origin, insertion, nerve, action",
      "ana.ozet": "Pick a set and play a ten-minute mixed round: cards, four boxes, which muscle, a crossword, writing and a speed round. At the end you correct your own mistakes. Your progress stays in this browser.",
      "ana.setsec": "Choose a set", "ana.basla": "Start a round", "ana.bicim": "Mode",
      "ana.secili": "Selected: {0} · {1} muscles", "ana.sec-uyari": "Choose at least one set first.",
      "bicim.tur": "Mixed round (recommended)", "bicim.K1": "Card", "bicim.K2": "Four Boxes", "bicim.K3": "Which Muscle?", "bicim.K4": "Write",
      "bicim.K6": "Mini Crossword", "bicim.K7": "Rule and Exception", "bicim.K10": "Speed Round", "bicim.DZ": "Corrections", "bicim.TN": "New muscles",
      "bolge.ust": "Upper limb", "bolge.alt": "Lower limb",
      "set.kas": "{0} muscles", "set.tekrar": "{0} due today", "set.usta": "{0}% mastered",
      "harita.baslik": "Body map", "harita.az": "new", "harita.cok": "mastered", "harita.bolge": "{0}: {1}% mastered", "harita.secildi": "{0} sets selected.",
      "ilerleme.baslik": "Your progress", "ilerleme.seri": "day streak", "ilerleme.toplanan": "muscles collected", "ilerleme.tur": "rounds",
      "ilerleme.sade": "Hide indicators", "ilerleme.sade-ac": "Show indicators",
      "ilerleme.sifirla": "Reset progress", "ilerleme.emin": "Erase all progress?", "ilerleme.evet": "Yes, erase", "ilerleme.vazgec": "Cancel", "ilerleme.silindi": "Progress erased.",
      "tur.baslik": "Round", "tur.cik": "Leave round", "tur.devam": "Continue", "tur.bolum": "Part {0}/{1} · {2}",
      "alan.origo": "Origin", "alan.insersiyo": "Insertion", "alan.sinir": "Nerve", "alan.hareket": "Action",
      "k1.yonerge": "First write your answer on paper or in the scratch area below. Then flip the card and rate yourself.",
      "k1.karalama": "Scratch area (not saved)", "k1.cevir": "Flip the card", "k1.bilmedim": "Didn't know", "k1.zor": "Struggled", "k1.bildim": "Knew it", "k1.deger": "Rate yourself",
      "k1.kalem": "Write with a pen", "k1.temizle": "Clear", "k1.cizim": "Pen scratch area",
      "tn.etiket": "New muscle", "tn.yonerge": "This muscle appears for the first time in this round. Read its four facts; you will be asked about them shortly.",
      "k2.yonerge": "Pick a card, then press the box it belongs to. Fill all four boxes and check. Extra cards are distractors.",
      "k2.kartlar": "Cards", "k2.bos": "empty", "k2.kontrol": "Check", "k2.sonuc": "{0}/4 boxes correct",
      "k2.yerlesti": "Card placed in the {0} box.", "k2.geri": "Card taken back.", "k2.once": "Pick a card first.",
      "k3.istem": "Which muscle is this?", "k3.yonerge": "Clues open one by one. The fewer clues you need, the more points you get.", "k3.ipucu": "Next clue", "k3.ipucuN": "Next clue ({0}/{1})", "k3.puan": "Solved with {0} clue(s): {1} points",
      "k3.yaz": "Type the answer", "k3.sec": "Choose from options",
      "k4.tek": "Write the answer in Latin.", "k4.cok": "There is more than one; writing one is enough.", "k4.hareket": "Write the name of the movement (for example: flexion).", "k4.en": " English is accepted too.", "k4.yer": "Your answer", "k4.kontrol": "Check", "k4.bilmiyorum": "I don't know",
      "k6.istem": "Mini crossword", "k6.yonerge": "Type letters into the boxes; use the arrow keys to move around.", "k6.yatay": "Across", "k6.dikey": "Down", "k6.kontrol": "Check", "k6.sonuc": "{0}/{1} words correct",
      "k6.hucre": "Row {0}, column {1}", "k6.git": "{0} {1}: go to the first box", "k6.yok": "No crossword could be built for this set.",
      "k7.kural": "Complete the rule.", "k7.istisna": "Which muscle is the exception to this rule?", "k7.not": "Rule: {0}", "k7.yok": "These sets have no rule questions.",
      "geri.sor": "which muscle?",
      "k10.istem": "Speed round", "k10.yonerge": "Quick questions for 60 seconds. Consecutive correct answers multiply your points. This part does not change the boxes.", "k10.basla": "Start", "k10.atla": "Skip the speed round", "k10.puan": "points", "k10.kat": "combo ×{0}", "k10.sure": "{0} s left", "k10.bitti": "Time's up: {0} points, {1}/{2} correct.",
      "dz.yonerge": "The facts you missed or rushed in this round come back. Correct your own mistakes.",
      "d.dogru": "Correct", "d.yanlis": "Not quite", "d.yazim": "Correct, but mind the spelling", "d.hizli": "Too fast",
      "d.hizli.acik": "You answered faster than the question can be read. This fact will come back in the corrections part.",
      "d.dogrusu": "Correct answer", "d.kanca": "Memory hook", "d.klinik": "Clinical note", "d.karisir": "Often confused with", "d.senin": "Your answer", "d.duzeltme": "This fact will come back in the corrections part.", "d.yazilis": "Correct spelling",
      "d.icin": "correct for {0}", "d.kesin": "More precise answer", "d.kural": "Rule", "d.istisna": "Exception", "d.diger": "Other exceptions",
      "isaret.dogru": "correct answer", "isaret.yanlis": "wrong",
      "ozet.baslik": "Round complete", "ozet.metin": "You worked on {0} facts in this round.", "ozet.yeni": "New round", "ozet.ana": "Back to sets",
      "ozet.puan": "round score (out of 100)", "ozet.dogru": "right first time", "ozet.duzeltilen": "self-corrected", "ozet.yukselen": "facts moved up a box", "ozet.hiz": "speed round points",
      "ozet.hatalar": "Your mistakes", "ozet.hatasiz": "No mistakes in this round.", "ozet.karisan": "Muscles to look at again", "ozet.duzeldi": "corrected", "ozet.duzelmedi": "study again", "ozet.kart": "muscle card",
      "kagit.baslik": "Worksheets", "kagit.ozet": "Print the blank muscle table or the crossword for a set on A4, fill it in by hand, then compare with the answer key.",
      "kagit.set": "Set", "kagit.tur": "Sheet", "kagit.tablo": "Blank muscle table", "kagit.anahtar": "Muscle table answer key", "kagit.bulmaca": "Crossword and answer key", "kagit.dolu": "Pre-fill some cells", "kagit.yazdir": "Print",
      "kagit.ad": "Name", "kagit.tarih": "Date", "kagit.kas": "Muscle", "kagit.t.tablo": "Muscle table", "kagit.t.anahtar": "Answer key", "kagit.t.bulmaca": "Crossword",
      "kagit.karekod": "QR code: mertocak.com/araclar/kaslar",
      "hk.baslik": "About the simulator", "telif.araclar": "Tools", "telif.atlas": "Head and Neck Anatomy Atlas",
      "telif": "© 2026 Mert Ocak. All rights reserved. May be used for non-commercial educational purposes with attribution.",
      "veri.yok": "The muscle data could not be loaded. Refresh the page and try again.", "veri.bos": "This set has no verified records."
    }
  };
  var ALTBOLGE = {
    "omuz-kusagi": { tr: "Omuz kuşağı", en: "Shoulder girdle" }, "omuz": { tr: "Omuz", en: "Shoulder" }, "kol": { tr: "Kol", en: "Arm" },
    "on-kol": { tr: "Ön kol", en: "Forearm" }, "el": { tr: "El", en: "Hand" }, "kalca": { tr: "Kalça", en: "Hip" },
    "uyluk": { tr: "Uyluk", en: "Thigh" }, "bacak": { tr: "Bacak", en: "Leg" }, "ayak": { tr: "Ayak", en: "Foot" }
  };

  var DIL = "tr";
  function t(anahtar) {
    var s = (L[DIL] && L[DIL][anahtar]) || L.tr[anahtar] || anahtar, a = arguments;
    return s.replace(/\{(\d)\}/g, function (_, i) { return a[+i + 1] == null ? "" : a[+i + 1]; });
  }
  function atifSatiri() { return DIL === "en" ? AYAR.atifEn : AYAR.atif; }
  function kucuk(m) { return String(m).toLocaleLowerCase(DIL === "tr" ? "tr" : "en"); }   // "İnsersiyo" → "insersiyo"
  var $ = function (id) { return document.getElementById(id); };
  /* Küçük DOM yardımcıları: metin her zaman textContent ile yazılır. */
  function el(etiket, ozellik) {
    var parca = etiket.split("."), e = document.createElement(parca[0]);
    if (parca.length > 1) e.className = parca.slice(1).join(" ");
    var i = 1;
    if (ozellik && typeof ozellik === "object" && !ozellik.nodeType && !Array.isArray(ozellik)) {
      Object.keys(ozellik).forEach(function (a) {
        var v = ozellik[a];
        if (v == null || v === false) return;
        if (a === "metin") e.textContent = v; else if (a.slice(0, 2) === "on") e.addEventListener(a.slice(2), v); else e.setAttribute(a, v === true ? "" : v);
      });
      i = 2;
    }
    for (; i < arguments.length; i++) ekle(e, arguments[i]);
    return e;
  }
  function ekle(ana) {                           // ekle(ana, çocuk, çocuk, …): düğüm, metin, dizi ya da boş değer alır
    for (var i = 1; i < arguments.length; i++) {
      var cocuk = arguments[i];
      if (cocuk == null || cocuk === false) continue;
      if (Array.isArray(cocuk)) { for (var j = 0; j < cocuk.length; j++) ekle(ana, cocuk[j]); continue; }
      ana.appendChild(cocuk.nodeType ? cocuk : document.createTextNode(String(cocuk)));
    }
    return ana;
  }
  function bosalt(e) { while (e.firstChild) e.removeChild(e.firstChild); return e; }
  function karistir(dizi) {
    var a = dizi.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  function benzersiz(dizi, anahtar) { var g = {}, out = []; dizi.forEach(function (x) { var k = anahtar(x); if (!g[k]) { g[k] = 1; out.push(x); } }); return out; }
