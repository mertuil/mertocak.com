
  /* ================================================================ Veri
     Yalnız doğrulanmış kayıtlar kullanılır (dogrulandi: true). */
  var HAM = window.KAS_VERI || {};
  var TERIM = HAM.terimler || {};
  ["kisaltmalar", "roller", "eklemler", "hareketler"].forEach(function (a) { TERIM[a] = TERIM[a] || {}; });
  var ALANLAR = ["origo", "insersiyo", "sinir", "hareket"];
  var ALAN_KISA = { origo: "o", insersiyo: "i", sinir: "s", hareket: "h" };
  var KASLAR = (HAM.kaslar || []).filter(function (k) { return k && k.dogrulandi === true && k.id && k.ad; });
  var KAS = {}; KASLAR.forEach(function (k) { KAS[k.id] = k; });
  var SINIR = {}; (HAM.sinirler || []).forEach(function (s) { if (s && s.id) SINIR[s.id] = s; });
  var SETLER = (HAM.setler || []).map(function (s) {
    return { id: s.id, ad: s.ad || {}, bolge: s.bolge, kaslar: (s.kaslar || []).filter(function (id) { return KAS[id]; }) };
  }).filter(function (s) { return s.kaslar.length; });
  var SET = {}; SETLER.forEach(function (s) { SET[s.id] = s; });
  var KURALLAR = (HAM.kurallar || []).filter(function (r) { return r && r.kapsam === "pilot" && r.dogrulandi !== false && r.kural; });
  var KURAL = {}; KURALLAR.forEach(function (r) { KURAL[r.id] = r; });

  /* Sinir soy ağacı: "koken" alanı başka bir sinirin adıysa o sinir üst sinirdir. */
  var SINIR_UST = {};
  (function () {
    var liste = Object.keys(SINIR).map(function (id) { return SINIR[id]; });
    liste.forEach(function (s) {
      var k = String(s.koken || "").toLowerCase().trim();
      if (!k) return;
      var tam = liste.filter(function (p) { return p.id !== s.id && String(p.la).toLowerCase() === k; });
      if (tam.length === 1) { SINIR_UST[s.id] = tam[0].id; return; }
      var aday = liste.filter(function (p) { return p.id !== s.id && String(p.la).toLowerCase().indexOf(k + " (") === 0; });
      if (!aday.length) return;
      var sozcuk = String(s.la).toLowerCase().replace(/^[a-z]+\.\s*/, "").split(/\s+/);
      var uyan = aday.filter(function (p) { return sozcuk.some(function (w) { return w.length > 3 && String(p.la).toLowerCase().indexOf(w) > -1; }); });
      if (uyan.length === 1) SINIR_UST[s.id] = uyan[0].id;
    });
  })();
  function sinirAtalar(id) { var out = [], g = 0; while (SINIR_UST[id] && g++ < 6) { id = SINIR_UST[id]; out.push(id); } return out; }
  function sinirAkraba(a, b) { return a === b || sinirAtalar(a).indexOf(b) > -1 || sinirAtalar(b).indexOf(a) > -1; }
  /* Yazılı cevapta daha genel ad da doğru sayılır: adlandırılmış bir dal (r. …) ya da
     n. interosseus antebrachii anterior/posterior doğru cevapsa ana sinirin adı kabul edilir; dönüşte kesin ad gösterilir. */
  function sinirKaba(id) {
    var out = [], s = SINIR[id], g = 0;
    while (s && g++ < 4 && SINIR_UST[s.id] && (/^r\.\s/.test(s.la) || /^n_interosseus_antebrachii/.test(s.id))) { s = SINIR[SINIR_UST[s.id]]; if (s) out.push(s.id); }
    return out;
  }

  /* ================================================================ Metin */
  function dilMetin(o) { return (o && (o[DIL] || o.tr || o.en)) || ""; }
  function kasAd(k) { return DIL === "en" && k.ad.en ? k.ad.en : (k.ad.kisa || k.ad.la); }
  function sinirAd(id) { var s = SINIR[id]; return !s ? id : (DIL === "en" && s.en ? s.en : s.la); }
  function eklemAd(e) { return dilMetin(TERIM.eklemler[e]) || e; }
  function hareketAd(h) { return dilMetin(TERIM.hareketler[h]) || h; }
  function rolAd(r) { return dilMetin(TERIM.roller[r]) || r; }
  function alanAd(a) { return t("alan." + a); }
  function setAd(s) { return dilMetin(s.ad) || s.id; }
  function altBolgeAd(a) { return dilMetin(ALTBOLGE[a]) || a; }

  /* ================================================================ Cevap denetimi (şartname 8.4) */
  var ROMA = { i: "1", ii: "2", iii: "3", iv: "4", v: "5", vi: "6", vii: "7", viii: "8", ix: "9", x: "10", xi: "11", xii: "12" };
  var NOKTASIZ = { m: "m.", mm: "mm.", n: "n.", nn: "nn.", r: "r.", rr: "rr.", lig: "lig.", ligg: "ligg.", proc: "proc." };
  var ESANLAM = { peroneus: "fibularis", peronealis: "fibularis", peroneal: "fibular", sciaticus: "ischiadicus" };
  var GENEL = {};
  "musculus musculi nervus nervi nervorum ramus rami os ossis ossa ossium pars muscle muscles nerve nerves branch branches bone of the and to et ve ile".split(" ").forEach(function (w) { GENEL[w] = 1; });

  function sade(s) {
    s = String(s == null ? "" : s).replace(/[İIı]/g, "i").replace(/[şŞ]/g, "s").replace(/[ğĞ]/g, "g").replace(/[üÜ]/g, "u").replace(/[öÖ]/g, "o").replace(/[çÇ]/g, "c").toLowerCase();
    if (s.normalize) s = s.normalize("NFD").replace(/[̀-ͯ]/g, "");
    s = s.replace(/['’`´][a-z]+/g, " ");                                  // Türkçe ekler: humerus'un → humerus
    s = s.replace(/\b([a-z]{1,4})\./g, function (m, a) { var k = TERIM.kisaltmalar[a + "."]; return (k || a) + " "; });
    return s.replace(/[^a-z0-9]+/g, " ").trim();
  }
  function belirtecler(metin) {
    var s = sade(metin);
    if (!s) return [];
    return s.split(" ").map(function (w) {
      if (NOKTASIZ[w] && TERIM.kisaltmalar[NOKTASIZ[w]]) w = TERIM.kisaltmalar[NOKTASIZ[w]];
      if (ROMA[w]) return ROMA[w];
      w = w.replace(/j/g, "i").replace(/ae|oe/g, "e").replace(/ph/g, "f");
      return ESANLAM[w] || w;
    }).filter(function (w) { return w && !GENEL[w]; });
  }
  function parantezsiz(metin) { return String(metin || "").replace(/\([^)]*\)/g, " "); }
  function cekirdek(metin) { return belirtecler(parantezsiz(metin)).join(" "); }

  var EKLER = ["orum", "arum", "ibus", "atis", "us", "um", "is", "es", "as", "a", "i", "e", "o"];
  function govde(w) {
    if (/\d/.test(w)) return w;
    if (/oid(eus|eum|ea|ei|eo|e)?$/.test(w)) return w.replace(/oid(eus|eum|ea|ei|eo|e)?$/, "oid");
    for (var i = 0; i < EKLER.length; i++) { var e = EKLER[i]; if (w.length - e.length >= 3 && w.slice(-e.length) === e) return w.slice(0, -e.length); }
    return w;
  }
  function levenshtein(a, b) {
    if (a === b) return 0;
    var m = a.length, n = b.length, i, j;
    if (!m) return n; if (!n) return m;
    var once = [], simdi = [];
    for (j = 0; j <= n; j++) once[j] = j;
    for (i = 1; i <= m; i++) {
      simdi = [i];
      for (j = 1; j <= n; j++) simdi[j] = Math.min(once[j] + 1, simdi[j - 1] + 1, once[j - 1] + (a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1));
      once = simdi;
    }
    return once[n];
  }

  /* Terim evrenleri: kas adları, sinir adları, yapışma yerleri.
     Her terimin çekirdek sözcükleri (parantez dışı) ve ek sözcükleri (parantez içi, kemik adı, not) vardır.
     Girdi bir terimin çekirdeğini ne kadar karşılıyorsa o kadar puan alır; kabul için doğru terim,
     yanlış terimlerin hepsinden daha iyi karşılanmış olmalıdır. Böylece "n. gluteus" gibi iki sinire de uyan cevap kabul edilmez. */
  var EVREN = {};
  function evren(tur) {
    var a = tur + ":" + DIL;
    if (EVREN[a]) return EVREN[a];
    var dizi = [], harita = {}, soz = {};
    function koy(kimlik, metinler, ekMetin) {
      var g = harita[kimlik];
      if (!g) { g = harita[kimlik] = { kimlik: kimlik, bel: [], gorulen: {} }; dizi.push(g); }
      metinler.forEach(function (m) {
        if (!m) return;
        var tam = belirtecler(m), cek = belirtecler(parantezsiz(m));
        if (!cek.length) cek = tam;
        var iz = tam.join(" ");
        if (!tam.length || g.gorulen[iz]) return;
        g.gorulen[iz] = 1;
        var ek = tam.slice();
        cek.forEach(function (w) { var i = ek.indexOf(w); if (i > -1) ek.splice(i, 1); });
        cek.forEach(function (w) { soz[w] = 1; soz["g:" + govde(w)] = 1; });      // sözlük: yalnız terimin kendi sözcükleri
        (ekMetin || []).forEach(function (e) { belirtecler(e).forEach(function (w) { if (ek.indexOf(w) < 0) ek.push(w); }); });
        g.bel.push({ cek: cek, ek: ek });
      });
    }
    var en = DIL === "en";
    if (tur === "kas") KASLAR.forEach(function (k) { koy(k.id, [k.ad.la, k.ad.kisa, en ? k.ad.en : null].concat((k.kabul && k.kabul.ad) || [])); });
    else if (tur === "sinir") Object.keys(SINIR).forEach(function (id) { var s = SINIR[id]; koy(id, [s.la, s.tam, en ? s.en : null]); });
    else KASLAR.forEach(function (k) {
      k.origo.concat(k.insersiyo).forEach(function (y) { koy("y:" + cekirdek(y.la), [y.la, en ? y.en : null], [y.kemik, y.not]); });
    });
    return (EVREN[a] = { girdiler: dizi, soz: soz });
  }
  function sozEsit(a, b, mod, soz) {            // 2: aynı, 1: çekim eki ya da küçük yazım farkı, 0: farklı
    if (a === b) return 2;
    if (!mod) return 0;
    if (govde(a) === govde(b)) return 1;
    if (soz[a] || soz["g:" + govde(a)]) return 0;                          // başka bir terimse yazım hatası sayılmaz
    if (/\d/.test(a) || /\d/.test(b)) return 0;
    var tol = b.length <= 8 ? 1 : 2;
    return Math.abs(a.length - b.length) <= tol && levenshtein(a, b) <= tol ? 1 : 0;
  }
  /* Girdinin bir yazılışı karşılama oranı (0–1); girdide o yazılışta bulunmayan sözcük varsa -1 */
  function kapsama(G, b, mod, soz) {
    if (G.join("") === b.cek.join("")) return 1;
    if (G.length > b.cek.length + b.ek.length) return -1;
    var kulC = [], kulE = [], n = 0;
    for (var i = 0; i < G.length; i++) {
      var yer = -1, guc = 0, j, e;
      for (j = 0; j < b.cek.length; j++) {
        if (kulC[j]) continue;
        e = sozEsit(G[i], b.cek[j], mod, soz);
        if (e > guc) { guc = e; yer = j; if (e === 2) break; }
      }
      if (yer > -1) { kulC[yer] = 1; n++; continue; }
      for (j = 0; j < b.ek.length; j++) { if (!kulE[j] && sozEsit(G[i], b.ek[j], mod, soz)) { yer = j; break; } }
      if (yer < 0) return -1;
      kulE[yer] = 1;
    }
    return n / b.cek.length;
  }
  function girdiKapsama(G, giris, mod, soz) {
    var en = -1;
    for (var i = 0; i < giris.bel.length && en < 1; i++) en = Math.max(en, kapsama(G, giris.bel[i], mod, soz));
    return en;
  }
  /* dogrular: [{ kimlik, kaba }] · dönüş: { durum: "dogru" | "yazim" | "yanlis" | "bos", kimlik, kaba, baska } */
  function denetle(girdi, dogrular, tur, ekKabul) {
    var G = belirtecler(girdi);
    if (!G.length) return { durum: "bos" };
    var E = evren(tur), dogruMu = {}, baska = null;
    dogrular.forEach(function (d) { if (!dogruMu[d.kimlik] || !d.kaba) dogruMu[d.kimlik] = d; });
    var ek = (ekKabul || []).some(function (m) { var b = belirtecler(m); return b.length && (b.join(" ") === G.join(" ") || b.join("") === G.join("")); });
    if (ek) return { durum: "dogru", kimlik: dogrular[0] && dogrular[0].kimlik };
    for (var mod = 0; mod < 2; mod++) {
      var enD = -1, girD = null, enY = -1, girY = null;
      E.girdiler.forEach(function (g) {
        var p = girdiKapsama(G, g, mod, E.soz);
        if (p < 0) return;
        var d = dogruMu[g.kimlik];
        if (d) { if (p > enD || (p === enD && girD && dogruMu[girD.kimlik].kaba && !d.kaba)) { enD = p; girD = g; } }
        else if (p > enY) { enY = p; girY = g; }
      });
      if (girD && (enD === 1 || (enD >= 0.5 && enD > enY))) return { durum: mod ? "yazim" : "dogru", kimlik: girD.kimlik, kaba: !!dogruMu[girD.kimlik].kaba };
      if (enY === 1) { baska = girY.kimlik; if (!mod) break; }
    }
    return { durum: "yanlis", baska: baska };
  }

  /* Hareket adları: Türkçe, İngilizce ve Latince yazımlar */
  var HAREKET_ES = {
    "fleksiyon": ["flexio"], "ekstansiyon": ["extensio", "ekstensiyon"], "abduksiyon": ["abductio"], "adduksiyon": ["adductio"],
    "ic-rotasyon": ["medial rotasyon", "internal rotasyon", "internal rotation", "ice rotasyon", "endorotasyon", "rotatio medialis"],
    "dis-rotasyon": ["lateral rotasyon", "eksternal rotasyon", "external rotasyon", "external rotation", "disa rotasyon", "ekzorotasyon", "rotatio lateralis"],
    "lateral-fleksiyon": ["yana fleksiyon"], "elevasyon": ["elevatio"], "depresyon": ["depressio"], "protraksiyon": ["protractio"], "retraksiyon": ["retractio"],
    "pronasyon": ["pronatio"], "supinasyon": ["supinatio"], "opozisyon": ["oppositio"],
    "dorsifleksiyon": ["dorsi fleksiyon", "dorsal fleksiyon", "dorsal flexion", "dorsi flexion"],
    "plantar-fleksiyon": ["plantarfleksiyon", "plantarflexion", "plantar flexion"],
    "inversiyon": ["inversio"], "eversiyon": ["eversio"], "stabilizasyon": ["stabilization", "stabilisation", "stabilize"]
  };
  /* K4'te yazdırılmayan, serbest metne uygun olmayan hareketler */
  var YAZILMAZ = { "kilit-acma": 1, "tirmanma": 1, "zorlu-inspirasyon": 1, "zorlu-ekspirasyon": 1, "deri-germe": 1, "sinovyal-germe": 1, "stabilizasyon": 1 };
  var KARSIT = {
    "fleksiyon": "ekstansiyon", "ekstansiyon": "fleksiyon", "abduksiyon": "adduksiyon", "adduksiyon": "abduksiyon",
    "ic-rotasyon": "dis-rotasyon", "dis-rotasyon": "ic-rotasyon", "elevasyon": "depresyon", "depresyon": "elevasyon",
    "protraksiyon": "retraksiyon", "retraksiyon": "protraksiyon", "yukari-rotasyon": "asagi-rotasyon", "asagi-rotasyon": "yukari-rotasyon",
    "pronasyon": "supinasyon", "supinasyon": "pronasyon", "dorsifleksiyon": "plantar-fleksiyon", "plantar-fleksiyon": "dorsifleksiyon",
    "inversiyon": "eversiyon", "eversiyon": "inversiyon"
  };
  var HAREKET_OBEK = null;
  function hareketObekleri() {
    if (HAREKET_OBEK) return HAREKET_OBEK;
    var out = [], g = {};
    Object.keys(TERIM.hareketler).forEach(function (a) {
      var h = TERIM.hareketler[a];
      [h.tr, h.en, a.replace(/-/g, " ")].concat(HAREKET_ES[a] || []).forEach(function (m) {
        var s = sade(m);
        if (s && !g[s + "|" + a]) { g[s + "|" + a] = 1; out.push({ obek: s, anahtar: a }); }
      });
    });
    out.sort(function (x, y) { return y.obek.length - x.obek.length; });
    return (HAREKET_OBEK = out);
  }
  function hareketBul(girdi) {                 // girdide adı geçen hareket anahtarları
    var s = " " + sade(girdi) + " ", bulunan = [];
    hareketObekleri().forEach(function (o) {
      var i = s.indexOf(" " + o.obek);
      if (i < 0) return;
      if (bulunan.indexOf(o.anahtar) < 0) bulunan.push(o.anahtar);
      s = s.slice(0, i + 1) + new Array(o.obek.length + 1).join("#") + s.slice(i + 1 + o.obek.length);
    });
    return bulunan;
  }
  function hareketDenetle(girdi, dogruAnahtarlar) {
    var s = sade(girdi);
    if (!s) return { durum: "bos" };
    var bulunan = hareketBul(girdi);
    if (bulunan.length) {
      var yanlis = bulunan.filter(function (a) { return dogruAnahtarlar.indexOf(a) < 0; });
      return yanlis.length ? { durum: "yanlis", baska: yanlis[0] } : { durum: "dogru", kimlik: bulunan[0] };
    }
    var en = null, enUzak = 9, cift = false;
    hareketObekleri().forEach(function (o) {
      var tol = o.obek.length <= 8 ? 1 : 2;
      if (Math.abs(o.obek.length - s.length) > tol) return;
      var d = levenshtein(s, o.obek);
      if (d > tol) return;
      if (d < enUzak) { enUzak = d; en = o.anahtar; cift = false; } else if (d === enUzak && o.anahtar !== en) cift = true;
    });
    if (en && !cift) return dogruAnahtarlar.indexOf(en) > -1 ? { durum: "yazim", kimlik: en } : { durum: "yanlis", baska: en };
    return { durum: "yanlis" };
  }

  /* ================================================================ Değerler
     Bir kasın bir alandaki her değeri: { alan, anahtar, ... }. Karşılaştırmalar anahtar ve belirteçlerle yapılır. */
  function degerler(k, alan) {
    if (alan === "sinir") return k.sinir.map(function (s) { return { alan: alan, anahtar: "s:" + s.id, sinir: s.id, kok: s.kok, not: s.not }; });
    if (alan === "hareket") return k.hareket.map(function (h) { return { alan: alan, anahtar: "h:" + h.eklem + "|" + h.hareket, eklem: h.eklem, hareket: h.hareket, rol: h.rol, not: h.not }; });
    return (k[alan] || []).map(function (y) { return { alan: alan, anahtar: "y:" + cekirdek(y.la), la: y.la, en: y.en, kemik: y.kemik, not: y.not }; });
  }
  function degerMetin(d) {
    if (d.sinir) return sinirAd(d.sinir);
    if (d.hareket) return eklemAd(d.eklem) + " · " + hareketAd(d.hareket);
    return DIL === "en" && d.en ? d.en : d.la;
  }
  function degerEk(d) {                         // ikincil bilgi: kök değeri, rol, not (notlar Türkçedir)
    var p = [];
    if (d.sinir && d.kok) p.push(d.kok);
    if (d.hareket && d.rol) p.push(rolAd(d.rol));
    if (!d.sinir && !d.hareket && DIL === "en" && d.en && d.la) p.push(parantezsiz(d.la).replace(/ ve /g, " et ").replace(/\s+/g, " ").trim());   // Latince karşılık (Türkçe açıklamalar olmadan)
    if (d.not && DIL === "tr") p.push(d.not);
    return p.join(" · ");
  }
  function yapismaBel(d) { return d._bel || (d._bel = belirtecler(parantezsiz(d.la))); }
  function degerCakisir(a, b) {
    if (a.sinir || b.sinir) return !!(a.sinir && b.sinir && sinirAkraba(a.sinir, b.sinir));
    if (a.hareket || b.hareket) return a.eklem === b.eklem && a.hareket === b.hareket;
    var A = yapismaBel(a), B = yapismaBel(b);
    if (!A.length || !B.length) return true;
    var kisa = A.length <= B.length ? A : B, uzun = kisa === A ? B : A;
    return kisa.every(function (w) { return uzun.indexOf(w) > -1; });
  }
  /* Hareketleri ekleme göre toplar: "omuz eklemi: abduksiyon, fleksiyon" */
  function hareketOzet(liste, enCok) {
    var sira = [], grup = {};
    liste.slice(0, enCok || liste.length).forEach(function (h) {
      if (!grup[h.eklem]) { grup[h.eklem] = []; sira.push(h.eklem); }
      if (grup[h.eklem].indexOf(h.hareket) < 0) grup[h.eklem].push(h.hareket);
    });
    return sira.map(function (e) { return eklemAd(e) + ": " + grup[e].map(hareketAd).join(", "); }).join("; ");
  }
  /* Bir alanın tamamı tek satırda (K2 kartı, K3 ipucu, bulmaca ipucu) */
  function alanOzet(k, alan) {
    if (alan === "hareket") return hareketOzet(k.hareket, 3);
    return degerler(k, alan).map(degerMetin).join(alan === "sinir" ? " + " : "; ");
  }
  function yanilgiDeger(y) {
    if (y.alan === "sinir") return y.sinir && SINIR[y.sinir] ? { alan: "sinir", anahtar: "s:" + y.sinir, sinir: y.sinir } : null;
    if (y.alan === "hareket") return y.eklem && y.hareket ? { alan: "hareket", anahtar: "h:" + y.eklem + "|" + y.hareket, eklem: y.eklem, hareket: y.hareket } : null;
    if (!y.la || (DIL === "en" && !y.en)) return null;
    return { alan: y.alan, anahtar: "y:" + cekirdek(y.la), la: y.la, en: y.en };
  }
  function yakinKaslar(k) {
    var out = [], g = {};
    g[k.id] = 1;
    function ekleL(l) { karistir(l).forEach(function (y) { if (y && !g[y.id]) { g[y.id] = 1; out.push(y); } }); }
    ekleL((k.karistirilan || []).map(function (id) { return KAS[id]; }));
    ekleL(KASLAR.filter(function (y) { return y.altBolge === k.altBolge && y.bolme === k.bolme; }));
    ekleL(KASLAR.filter(function (y) { return y.altBolge === k.altBolge; }));
    ekleL(KASLAR.filter(function (y) { return y.bolge === k.bolge; }));
    ekleL(KASLAR);
    return out;
  }
  function yasakDegerler(k, alan) {
    return alan === "origo" || alan === "insersiyo" ? degerler(k, "origo").concat(degerler(k, "insersiyo")) : degerler(k, alan);
  }
  /* İleri soru ("m. X · sinir?") için çeldirici değerler: bilinen yanılgılar, karşıt hareketler, yakın kasların değerleri.
     Kasın kendi değerleriyle ve birbirleriyle çakışan değer alınmaz. */
  function celdiriciDegerler(k, alan, n) {
    var yasak = yasakDegerler(k, alan), out = [];
    function dene(d, kaynak, yanilgi) {
      if (out.length >= n || !d || (d.hareket && YAZILMAZ[d.hareket])) return false;
      if (yasak.some(function (o) { return degerCakisir(d, o) || degerMetin(d) === degerMetin(o); })) return false;
      if (out.some(function (o) { return degerCakisir(d, o.d) || degerMetin(d) === degerMetin(o.d); })) return false;
      out.push({ d: d, kaynak: kaynak, yanilgi: yanilgi });
      return true;
    }
    (k.yanilgilar || []).forEach(function (y) { if (y.alan === alan) dene(yanilgiDeger(y), null, y); });
    if (alan === "hareket") {
      var kar = 0;
      karistir(degerler(k, alan)).forEach(function (d) {
        var z = KARSIT[d.hareket];
        if (z && kar < 2 && dene({ alan: alan, anahtar: "h:" + d.eklem + "|" + z, eklem: d.eklem, hareket: z }, null, null)) kar++;
      });
    }
    yakinKaslar(k).some(function (y) {
      karistir(degerler(y, alan)).some(function (d) { return dene(d, y.id, null); });
      return out.length >= n;
    });
    return out;
  }
  /* Geri soru ("n. axillaris · hangi kas?") için çeldirici kaslar: o değeri taşımayan yakın kaslar */
  function celdiriciKaslar(k, d, n) {
    var out = [];
    yakinKaslar(k).some(function (y) {
      if (!yasakDegerler(y, d.alan).some(function (o) { return degerCakisir(d, o); })) out.push(y);
      return out.length >= n;
    });
    return out;
  }
  function yazilirHareketler(k) { return k.hareket.filter(function (h) { return !YAZILMAZ[h.hareket]; }); }

  /* ================================================================ Kalıcılık ve Leitner */
  function gunNo() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
  function kayitBos() { return { s: 1, dil: null, b: {}, gun: { son: 0, seri: 0 }, tur: 0, hiz: 0, secim: null, bolge: null, bicim: "tur", sade: false }; }
  function kayitOku() {
    try {
      var h = JSON.parse(localStorage.getItem(AYAR.depoAnahtari));
      if (h && h.s === 1 && h.b && typeof h.b === "object" && !Array.isArray(h.b)) {
        var bos = kayitBos(), temiz = {};
        Object.keys(h.b).forEach(function (a) {
          var v = h.b[a];
          if (Array.isArray(v) && v.length >= 2 && v.every(function (x) { return typeof x === "number" && isFinite(x); }) && v[0] >= 0 && v[0] <= 5) temiz[a] = [v[0], v[1], v[2] || 0, v[3] || 0];
        });
        bos.b = temiz;
        if (h.dil === "tr" || h.dil === "en") bos.dil = h.dil;
        if (h.gun && typeof h.gun.son === "number" && typeof h.gun.seri === "number") bos.gun = { son: h.gun.son, seri: h.gun.seri };
        if (typeof h.tur === "number") bos.tur = h.tur;
        if (typeof h.hiz === "number") bos.hiz = h.hiz;
        if (Array.isArray(h.secim)) bos.secim = h.secim.filter(function (x) { return typeof x === "string"; });
        if (typeof h.bolge === "string") bos.bolge = h.bolge;
        if (typeof h.bicim === "string") bos.bicim = h.bicim;
        bos.sade = h.sade === true;
        return bos;
      }
    } catch (e) { /* bozuk ya da erişilemeyen kayıt: sıfırdan başlanır */ }
    return kayitBos();
  }
  var KAYIT = kayitOku();
  function kayitYaz() { try { localStorage.setItem(AYAR.depoAnahtari, JSON.stringify(KAYIT)); } catch (e) { /* özel gezinme ya da dolu depo: ilerleme yalnız bu oturumda kalır */ } }
  function bilgiAnahtar(kasId, alan) { return kasId + "." + ALAN_KISA[alan]; }
  function kutuOf(kasId, alan) { var b = KAYIT.b[bilgiAnahtar(kasId, alan)]; return b ? b[0] : 0; }
  function vadeOf(kasId, alan) { var b = KAYIT.b[bilgiAnahtar(kasId, alan)]; return b ? b[1] : 0; }
  /* sonuc: "dogru" (bir üst kutu), "yanlis" (1. kutu), "ayni" (kutu değişmez; yeni bilgi 1. kutuya girer) */
  function bilgiIsle(kasId, alan, sonuc) {
    var a = bilgiAnahtar(kasId, alan), b = KAYIT.b[a] || [0, 0, 0, 0], once = b[0];
    if (sonuc === "dogru") { b[0] = Math.min(5, b[0] + 1); b[2]++; }
    else if (sonuc === "yanlis") { b[0] = 1; b[3]++; }
    else b[0] = Math.max(1, b[0]);
    b[1] = gunNo() + AYAR.kutuGun[b[0] - 1];
    KAYIT.b[a] = b;
    return { once: once, sonra: b[0] };
  }
  function ustalik(kasIds) {                   // 0–1: bilgilerin 4. kutuya yakınlığı
    if (!kasIds.length) return 0;
    var top = 0;
    kasIds.forEach(function (id) { ALANLAR.forEach(function (a) { top += Math.min(4, kutuOf(id, a)) / 4; }); });
    return top / (kasIds.length * ALANLAR.length);
  }
  function vadesiGelen(kasIds) {
    var bugun = gunNo(), n = 0;
    kasIds.forEach(function (id) { ALANLAR.forEach(function (a) { if (kutuOf(id, a) > 0 && vadeOf(id, a) <= bugun) n++; }); });
    return n;
  }
  function toplananKas() { return KASLAR.filter(function (k) { return ALANLAR.every(function (a) { return kutuOf(k.id, a) >= 4; }); }).length; }
  function seriGun() { var bugun = gunNo(); return KAYIT.gun.son >= bugun - 1 ? KAYIT.gun.seri : 0; }
  function seriIsle() {
    var bugun = gunNo();
    if (KAYIT.gun.son === bugun) return;
    KAYIT.gun.seri = KAYIT.gun.son === bugun - 1 ? KAYIT.gun.seri + 1 : 1;
    KAYIT.gun.son = bugun;
  }

  /* ================================================================ Soru kurucular */
  function ileriSoru(k, alan) {                // "m. X · alan?" → değer seç
    var kendi = degerler(k, alan);
    if (!kendi.length) return null;
    var ana = alan === "hareket" ? kendi.filter(function (d) { return d.rol === "ana" || d.rol === "baslatici"; }) : kendi;
    var dogru = karistir(ana.length ? ana : kendi)[0];
    var cel = celdiriciDegerler(k, alan, 3);
    if (cel.length < 2) return null;
    var sec = karistir([{ d: dogru, dogru: true }].concat(cel.map(function (c) { return { d: c.d, kaynak: c.kaynak, yanilgi: c.yanilgi }; })));
    return { tur: "ileri", kas: k.id, alan: alan, secenekler: sec };
  }
  function geriSoru(k, alan) {                 // "değer · hangi kas?" → kas seç
    var kendi = degerler(k, alan);
    if (!kendi.length) return null;
    var ana = alan === "hareket" ? kendi.filter(function (d) { return (d.rol === "ana" || d.rol === "baslatici") && !YAZILMAZ[d.hareket]; }) : kendi;
    if (!ana.length) return null;
    var d = karistir(ana)[0], cel = celdiriciKaslar(k, d, 3);
    if (cel.length < 2) return null;
    var sec = karistir([{ kasId: k.id, dogru: true }].concat(cel.map(function (y) { return { kasId: y.id }; })));
    return { tur: "geri", kas: k.id, alan: alan, deger: d, secenekler: sec };
  }
  function kuralSorusu(r, adim, havuzIds) {
    var soru = { tur: adim, kural: r.id, secenekler: [] }, yon = r.sinir ? "sinir" : "insersiyo";
    if (adim === "kural") {
      var digerleri = KURALLAR.filter(function (x) { return x.id !== r.id && !!x.sinir === !!r.sinir; });
      var ayni = digerleri.filter(function (x) { return kuralBolge(x) === kuralBolge(r); });
      var aday = karistir(ayni).concat(karistir(digerleri.filter(function (x) { return ayni.indexOf(x) < 0; })));
      var sec = [{ kuralId: r.id, dogru: true }], gorulen = {};
      gorulen[r.sinir || r.id] = 1;
      if (r.sinir) aday.forEach(function (x) { if (sec.length < 4 && !gorulen[x.sinir] && !sinirAkraba(x.sinir, r.sinir)) { gorulen[x.sinir] = 1; sec.push({ kuralId: x.id }); } });
      else {
        var kas0 = KAS[r.kaslar[0]], dogruD = kas0 ? degerler(kas0, yon) : [];
        var yasak = [];
        r.kaslar.forEach(function (id) { if (KAS[id]) yasak = yasak.concat(degerler(KAS[id], "origo"), degerler(KAS[id], "insersiyo")); });
        if (kas0) yakinKaslar(kas0).some(function (y) {
          if (r.kaslar.indexOf(y.id) > -1) return false;
          var d = karistir(degerler(y, yon))[0];
          if (d && !yasak.some(function (o) { return degerCakisir(d, o); }) && !sec.some(function (s) { return s.d && degerCakisir(s.d, d); })) sec.push({ d: d });
          return sec.length >= 4;
        });
        soru.dogruDeger = dogruD[0] || null;
      }
      if (sec.length < 3) return null;
      soru.secenekler = karistir(sec);
      return soru;
    }
    var ist = (r.istisnalar || []).filter(function (i) { return KAS[i.kas]; });
    if (!ist.length) return null;
    var havuzda = ist.filter(function (i) { return !havuzIds || havuzIds.indexOf(i.kas) > -1; });
    var secilen = karistir(havuzda.length ? havuzda : ist)[0];
    var istKimlik = ist.map(function (i) { return i.kas; });
    var uyan = karistir(r.kaslar.filter(function (id) { return KAS[id] && istKimlik.indexOf(id) < 0; })).slice(0, 3);
    if (uyan.length < 2) return null;
    soru.kas = secilen.kas; soru.alan = yon; soru.istisna = secilen;
    soru.secenekler = karistir([{ kasId: secilen.kas, dogru: true }].concat(uyan.map(function (id) { return { kasId: id }; })));
    return soru;
  }
  function kuralBolge(r) { var k = KAS[(r.kaslar || [])[0]]; return k ? k.bolge : ""; }
  function kuralYan(r, yan) { var p = String(dilMetin(r.kural)).split("→"); return (p[yan] || "").trim(); }

  /* ================================================================ Bulmaca (K6) */
  function latSozcukler(metin) {
    return parantezsiz(metin).split(/[^A-Za-z]+/).filter(function (w) { return w.length >= 5 && w.length <= 15 && !GENEL[w.toLowerCase()]; })
      .map(function (w) { return w.toUpperCase(); });
  }
  function gizle(metin, kelime) {
    var re = new RegExp("(^|[^A-Za-z])" + kelime + "(?![A-Za-z])", "i");
    return String(metin).replace(re, "$1…");
  }
  function bulmacaAdaylari(kaslar) {
    var out = [], gorulen = {};
    function sec(sozcukler, sayim, tercih) {
      if (tercih) return String(tercih).toUpperCase().replace(/[^A-Z]/g, "");
      var tekil = sozcukler.filter(function (w) { return sayim[w] === 1 && !gorulen[w]; });
      tekil.sort(function (a, b) { return b.length - a.length; });
      return tekil[0] || null;
    }
    var sinirIds = [], sayS = {}, ipucuIz = {}, ornekKas = {};
    kaslar.forEach(function (k) { k.sinir.forEach(function (s) { if (SINIR[s.id] && sinirIds.indexOf(s.id) < 0) sinirIds.push(s.id); }); });
    sinirIds.forEach(function (id) { benzersiz(latSozcukler(SINIR[id].tam || SINIR[id].la), function (w) { return w; }).forEach(function (w) { sayS[w] = (sayS[w] || 0) + 1; }); });
    karistir(sinirIds).forEach(function (id) {
      var s = SINIR[id], tam = s.tam || s.la;
      var sahipler = kaslar.filter(function (k) { return k.sinir.some(function (x) { return x.id === id; }); });
      sahipler.sort(function (a, b) { return kutuOf(a.id, "sinir") - kutuOf(b.id, "sinir"); });
      var tercih = sahipler[0].bulmaca && sahipler[0].bulmaca.sinir && sahipler[0].sinir.length === 1 ? sahipler[0].bulmaca.sinir : null;
      var w = sec(latSozcukler(tam), sayS, tercih);
      if (!w || gorulen[w]) return;
      /* Aynı ipucu iki kelimeye çıkmasın ("nervus subscapularis … · m. subscapularis"): başka bir örnek kas denenir. */
      var gizli = gizle(tam, w), wg = govde(w.toLowerCase());
      var ornek = sahipler.filter(function (k) {
        return !ipucuIz[gizli + "|" + k.id] && !belirtecler(k.ad.la).some(function (x) { return govde(x) === wg; });
      })[0];
      if (!ornek) return;
      ipucuIz[gizli + "|" + ornek.id] = 1;
      ornekKas[ornek.id] = 1;
      gorulen[w] = 1;
      out.push({ kelime: w, tur: "sinir", sinir: id, kas: ornek.id, alan: "sinir", gizli: gizli });
    });
    var sayK = {};
    kaslar.forEach(function (k) { benzersiz(latSozcukler(k.ad.la), function (w) { return w; }).forEach(function (w) { sayK[w] = (sayK[w] || 0) + 1; }); });
    karistir(kaslar).forEach(function (k) {
      if (ornekKas[k.id]) return;                // adı bir sinir ipucunda geçen kas, cevap olamaz
      var w = sec(latSozcukler(k.ad.la), sayK, k.bulmaca && k.bulmaca.ad);
      if (!w || gorulen[w]) return;
      gorulen[w] = 1;
      out.push({ kelime: w, tur: "kas", kas: k.id, gizli: gizle(k.ad.la, w).replace(/^M/, "m") });
    });
    return out;
  }
  function bulmacaIpucu(a) {
    var k = KAS[a.kas];
    if (a.tur === "sinir") return a.gizli + " · " + kasAd(k) + " · " + kucuk(alanAd("sinir"));
    var ins = degerler(k, "insersiyo")[0];
    return a.gizli + (ins ? " · " + kucuk(alanAd("insersiyo")) + ": " + degerMetin(ins) : "") + " · " + hareketOzet(k.hareket, 2);
  }
  /* Kelimeleri çapraz dizer. Her denemede ilk kelime yatay konur; diğerleri ortak harften dik yönde eklenir.
     Yerleşmeyen kelime atlanır. En çok kelime yerleştiren, en derli toplu deneme seçilir. */
  function bulmacaKur(adaylar, hedef) {
    hedef = hedef || 6;
    if (adaylar.length < 2) return null;
    var enIyi = null;
    for (var deneme = 0; deneme < 50; deneme++) {
      var sira = adaylar.map(function (a) { return { a: a, p: a.kelime.length + Math.random() * 4 }; })
        .sort(function (x, y) { return y.p - x.p; }).map(function (x) { return x.a; });
      var izgara = {}, kapla = {}, yer = [], sinir = { x0: 0, y0: 0, x1: 0, y1: 0 };
      var h = function (x, y) { return izgara[x + "," + y]; };
      var koy = function (a, x, y, yon) {
        for (var i = 0; i < a.kelime.length; i++) {
          var cx = x + (yon ? 0 : i), cy = y + (yon ? i : 0);
          izgara[cx + "," + cy] = a.kelime.charAt(i);
          kapla[cx + "," + cy] = (kapla[cx + "," + cy] || 0) | (yon ? 2 : 1);
          sinir.x0 = Math.min(sinir.x0, cx); sinir.x1 = Math.max(sinir.x1, cx); sinir.y0 = Math.min(sinir.y0, cy); sinir.y1 = Math.max(sinir.y1, cy);
        }
        yer.push({ a: a, x: x, y: y, yon: yon });
      };
      var uygun = function (w, x, y, yon) {
        var dx = yon ? 0 : 1, dy = yon ? 1 : 0, kesisim = 0;
        if (h(x - dx, y - dy) || h(x + dx * w.length, y + dy * w.length)) return 0;
        for (var i = 0; i < w.length; i++) {
          var cx = x + dx * i, cy = y + dy * i, c = h(cx, cy);
          if (c) {
            if (c !== w.charAt(i) || (kapla[cx + "," + cy] & (yon ? 2 : 1))) return 0;
            kesisim++;
          } else if (h(cx + dy, cy + dx) || h(cx - dy, cy - dx)) return 0;
        }
        return kesisim;
      };
      koy(sira[0], 0, 0, 0);
      var bekleyen = sira.slice(1), gecis = 0;
      while (bekleyen.length && yer.length < hedef && gecis < 2) {
        var kalan = [];
        bekleyen.forEach(function (a) {
          if (yer.length >= hedef) return;
          var w = a.kelime, secenek = [];
          yer.forEach(function (p) {
            var pw = p.a.kelime, yon = p.yon ? 0 : 1;
            for (var i = 0; i < pw.length; i++) for (var j = 0; j < w.length; j++) {
              if (pw.charAt(i) !== w.charAt(j)) continue;
              var cx = p.x + (p.yon ? 0 : i), cy = p.y + (p.yon ? i : 0);
              var x = cx - (yon ? 0 : j), y = cy - (yon ? j : 0);
              var k = uygun(w, x, y, yon);
              if (!k) continue;
              var x0 = Math.min(sinir.x0, x), y0 = Math.min(sinir.y0, y);
              var x1 = Math.max(sinir.x1, x + (yon ? 0 : w.length - 1)), y1 = Math.max(sinir.y1, y + (yon ? w.length - 1 : 0));
              var gen = x1 - x0 + 1, yuk = y1 - y0 + 1;
              if (Math.min(gen, yuk) > 13 || Math.max(gen, yuk) > 17) continue;
              secenek.push({ x: x, y: y, yon: yon, puan: k * 40 - gen * yuk + Math.random() * 6 });
            }
          });
          if (!secenek.length) { kalan.push(a); return; }
          secenek.sort(function (m, n) { return n.puan - m.puan; });
          koy(a, secenek[0].x, secenek[0].y, secenek[0].yon);
        });
        bekleyen = kalan; gecis++;
      }
      var alan = (sinir.x1 - sinir.x0 + 1) * (sinir.y1 - sinir.y0 + 1);
      var puan = yer.length * 1000 - alan;
      if (!enIyi || puan > enIyi.puan) enIyi = { puan: puan, yer: yer, sinir: sinir };
      if (yer.length >= hedef && deneme >= 12) break;
    }
    if (!enIyi || enIyi.yer.length < 2) return null;
    var S = enIyi.sinir, gen = S.x1 - S.x0 + 1, yuk = S.y1 - S.y0 + 1, cevir = gen > yuk;
    var kelimeler = enIyi.yer.map(function (p) {
      var x = p.x - S.x0, y = p.y - S.y0;
      return cevir ? { a: p.a, x: y, y: x, yon: p.yon ? 0 : 1 } : { a: p.a, x: x, y: y, yon: p.yon };
    });
    var hucre = {}, baslar = {};
    kelimeler.forEach(function (w, wi) {
      for (var i = 0; i < w.a.kelime.length; i++) {
        var a = (w.x + (w.yon ? 0 : i)) + "," + (w.y + (w.yon ? i : 0));
        hucre[a] = hucre[a] || { harf: w.a.kelime.charAt(i), kelime: [] };
        hucre[a].kelime.push({ w: wi, i: i });
      }
      baslar[w.x + "," + w.y] = 1;
    });
    var no = 0, sutun = cevir ? yuk : gen, satir = cevir ? gen : yuk;
    for (var y = 0; y < satir; y++) for (var x = 0; x < sutun; x++) if (baslar[x + "," + y]) hucre[x + "," + y].no = ++no;
    kelimeler.forEach(function (w) { w.no = hucre[w.x + "," + w.y].no; w.kelime = w.a.kelime; });
    kelimeler.sort(function (a, b) { return a.yon - b.yon || a.no - b.no; });
    Object.keys(hucre).forEach(function (a) { hucre[a].kelime = []; });
    kelimeler.forEach(function (w, wi) {
      for (var i = 0; i < w.kelime.length; i++) hucre[(w.x + (w.yon ? 0 : i)) + "," + (w.y + (w.yon ? i : 0))].kelime.push({ w: wi, i: i });
    });
    return { sutun: sutun, satir: satir, hucre: hucre, kelimeler: kelimeler };
  }

  /* ================================================================ Tur kurucu */
  function havuzKaslari(setIds) {
    var out = [], g = {};
    setIds.forEach(function (sid) { var s = SET[sid]; if (s) s.kaslar.forEach(function (id) { if (!g[id]) { g[id] = 1; out.push(KAS[id]); } }); });
    return out;
  }
  /* Turun odak bilgileri: vadesi gelenler öncelikli, yeni bilgiler en çok %30 (yeterli tekrar varsa), gerekirse vadesi gelmemişler */
  function odakSec(havuz, n) {
    var bugun = gunNo(), vade = [], yeni = [], bekle = [];
    havuz.forEach(function (k, ki) {
      ALANLAR.forEach(function (a, ai) {
        var kutu = kutuOf(k.id, a), v = vadeOf(k.id, a), b = { kas: k.id, alan: a, kutu: kutu, vade: v, sira: ki * 4 + ai, r: Math.random() };
        if (!kutu) yeni.push(b); else if (v <= bugun) vade.push(b); else bekle.push(b);
      });
    });
    vade.sort(function (x, y) { return x.vade - y.vade || x.kutu - y.kutu || x.r - y.r; });
    bekle.sort(function (x, y) { return x.vade - y.vade || x.r - y.r; });
    /* Yeni bilgiler kas kas açılır; sık karıştırılan kaslar art arda gelir. */
    var yeniKas = [], gor = {};
    yeni.forEach(function (b) { if (!gor[b.kas]) { gor[b.kas] = 1; yeniKas.push(b.kas); } });
    var sirali = [], kalan = yeniKas.slice();
    while (kalan.length) {
      var id = kalan.shift();
      sirali.push(id);
      (KAS[id].karistirilan || []).forEach(function (o) { var i = kalan.indexOf(o); if (i > -1) { kalan.splice(i, 1); sirali.push(o); } });
    }
    yeni.sort(function (x, y) { return sirali.indexOf(x.kas) - sirali.indexOf(y.kas) || x.sira - y.sira; });
    var nYeni = Math.min(yeni.length, Math.max(Math.ceil(n * AYAR.yeniOran), n - vade.length));
    var nVade = Math.min(vade.length, n - nYeni);
    var out = vade.slice(0, nVade).concat(yeni.slice(0, nYeni));
    if (out.length < n) out = out.concat(vade.slice(nVade, nVade + n - out.length));
    if (out.length < n) out = out.concat(yeni.slice(nYeni, nYeni + n - out.length));
    if (out.length < n) out = out.concat(bekle.slice(0, n - out.length));
    return out;
  }
  function k4Tanimi(b) {                       // yazılabilir bir bilgi mi? hareket için eklem seçilir
    var k = KAS[b.kas];
    if (b.alan !== "hareket") return { b: "K4", kas: b.kas, alan: b.alan };
    var y = yazilirHareketler(k);
    if (!y.length) return { b: "K4", kas: b.kas, alan: "sinir" };
    var ana = y.filter(function (h) { return h.rol === "ana" || h.rol === "baslatici"; });
    return { b: "K4", kas: b.kas, alan: "hareket", eklem: karistir(ana.length ? ana : y)[0].eklem };
  }
  function kuralSec(havuz, adet) {
    var ids = havuz.map(function (k) { return k.id; });
    var uygun = KURALLAR.map(function (r) {
      var ortak = r.kaslar.filter(function (id) { return ids.indexOf(id) > -1; }).length;
      return { r: r, p: ortak + ((r.istisnalar || []).some(function (i) { return ids.indexOf(i.kas) > -1; }) ? 2 : 0) + Math.random() };
    }).filter(function (x) { return x.p >= 1; });
    uygun.sort(function (a, b) { return b.p - a.p; });
    return uygun.slice(0, adet).map(function (x) { return x.r; });
  }
  function kuralBolumu(havuz, adet) {
    var ids = havuz.map(function (k) { return k.id; }), sorular = [];
    kuralSec(havuz, adet).forEach(function (r) {
      var s1 = kuralSorusu(r, "kural", ids), s2 = kuralSorusu(r, "istisna", ids);
      if (s1) sorular.push({ b: "K7", soru: s1 });
      if (s2) sorular.push({ b: "K7", soru: s2 });
    });
    return sorular;
  }
  function bulmacaBolumu(havuz) {
    var aday = bulmacaAdaylari(havuz);
    if (aday.length < 3) aday = bulmacaAdaylari(havuz.concat(havuz.length ? yakinKaslar(havuz[0]).slice(0, 6) : []));
    var b = bulmacaKur(aday, 6);
    return b && b.kelimeler.length >= 3 ? [{ b: "K6", bulmaca: b }] : [];
  }
  function turKur(setIds, bicim) {
    var havuz = havuzKaslari(setIds);
    if (!havuz.length) return null;
    var ids = havuz.map(function (k) { return k.id; });
    var tekBicim = bicim && bicim !== "tur" ? bicim : null;
    var odak = odakSec(havuz, tekBicim === "K1" || tekBicim === "K4" ? 8 : 12);
    var sayim = {}, odakKas = [];
    odak.forEach(function (b) { if (!sayim[b.kas]) { sayim[b.kas] = 0; odakKas.push(b.kas); } sayim[b.kas]++; });
    odakKas.sort(function (x, y) { return sayim[y] - sayim[x]; });
    var bolumler = [];
    function bolum(b, sorular) { if (sorular.length) bolumler.push({ b: b, sorular: sorular }); }
    /* En düşük kutudaki bilgiler; kaslara ve alanlara dağıtılır */
    function serpistir(liste, adet) {
      var out = [], kalan = liste.slice();
      while (out.length < adet && kalan.length) {
        var en = 0, enP = Infinity;
        kalan.forEach(function (b, i) {
          var p = b.kutu * 100 + out.filter(function (o) { return o.kas === b.kas; }).length * 10 + out.filter(function (o) { return o.alan === b.alan; }).length * 3 + b.r;
          if (p < enP) { enP = p; en = i; }
        });
        out.push(kalan.splice(en, 1)[0]);
      }
      return out;
    }

    if (tekBicim === "K10") { bolum("K10", [{ b: "K10" }]); return { bolumler: bolumler, havuz: ids, odakKas: odakKas, setler: setIds, bicim: bicim }; }
    if (tekBicim === "K6") { bolum("K6", bulmacaBolumu(havuz)); return { bolumler: bolumler, havuz: ids, odakKas: odakKas, setler: setIds, bicim: bicim }; }
    if (tekBicim === "K7") { bolum("K7", kuralBolumu(havuz, 3)); return { bolumler: bolumler, havuz: ids, odakKas: odakKas, setler: setIds, bicim: bicim }; }

    /* Tanışma: bu turda ilk kez gelen (dört bilgisi de yeni) kasların kartı */
    var yeniKas = odakKas.filter(function (id) { return ALANLAR.every(function (a) { return !kutuOf(id, a); }); }).slice(0, 3);
    if (!tekBicim || tekBicim === "K2" || tekBicim === "K3") bolum("TN", yeniKas.map(function (id) { return { b: "TN", kas: id }; }));

    var k1Bilgi = serpistir(odak, tekBicim === "K1" ? 8 : 4);
    var k1 = k1Bilgi.map(function (b) { return { b: "K1", kas: b.kas, alan: b.alan }; });
    var k2Kas = odakKas.slice(0, tekBicim === "K2" ? 4 : 2);
    var k3Aday = odakKas.filter(function (id) { return k2Kas.indexOf(id) < 0; }).concat(k2Kas.slice().reverse());
    if (tekBicim === "K3") k3Aday = odakKas.slice();
    var k3Kas = k3Aday.slice(0, tekBicim === "K3" ? 4 : 2);
    var k1Iz = {}; k1.forEach(function (s) { k1Iz[s.kas + "." + s.alan] = 1; });
    var ust = odak.filter(function (b) { return b.kutu >= 2 && !k1Iz[b.kas + "." + b.alan]; }).sort(function (x, y) { return y.kutu - x.kutu || x.r - y.r; });
    var k4Kaynak = ust.concat(k1Bilgi, odak.filter(function (b) { return ust.indexOf(b) < 0 && k1Bilgi.indexOf(b) < 0; }));
    var k4 = [], k4Iz = {};
    k4Kaynak.forEach(function (b) {
      if (k4.length >= (tekBicim === "K4" ? 6 : 4)) return;
      var s = k4Tanimi(b), iz = s.kas + "." + s.alan;
      if (k4Iz[iz]) return;
      k4Iz[iz] = 1; k4.push(s);
    });

    if (tekBicim === "K1") bolum("K1", k1);
    else if (tekBicim === "K2") bolum("K2", k2Kas.map(function (id) { return { b: "K2", kas: id }; }));
    else if (tekBicim === "K3") bolum("K3", k3Kas.map(function (id) { return { b: "K3", kas: id }; }));
    else if (tekBicim === "K4") bolum("K4", k4);
    else {
      bolum("K1", k1);
      bolum("K2", k2Kas.map(function (id) { return { b: "K2", kas: id }; }));
      bolum("K3", k3Kas.map(function (id) { return { b: "K3", kas: id }; }));
      bolum("K7", kuralBolumu(havuz, 1));
      bolum("K6", bulmacaBolumu(havuz));
      bolum("K4", k4);
      bolum("K10", [{ b: "K10" }]);
    }
    return { bolumler: bolumler, havuz: ids, odakKas: odakKas, setler: setIds, bicim: bicim || "tur" };
  }
  /* Hız turu sorusu: havuzdan rastgele bilgi, ileri ya da geri yönde */
  function hizSorusu(havuzIds, odakKas, son) {
    for (var deneme = 0; deneme < 12; deneme++) {
      var kaynak = odakKas && odakKas.length && Math.random() < 0.6 ? odakKas : havuzIds;
      var k = KAS[kaynak[Math.floor(Math.random() * kaynak.length)]];
      var alan = ALANLAR[Math.floor(Math.random() * ALANLAR.length)];
      if (son && son === k.id + "." + alan && havuzIds.length > 1) continue;
      var s = Math.random() < 0.6 ? ileriSoru(k, alan) : geriSoru(k, alan);
      if (s) return s;
    }
    return null;
  }
