
  /* ================================================================ Tur akışı */
  var TUR = null, TUS = null, TEMIZLIK = [], BEKLE = null;
  document.addEventListener("keydown", function (e) {
    if (!TUS || e.ctrlKey || e.metaKey || e.altKey) return;
    var ae = document.activeElement;
    if (!ae || ae.tagName === "INPUT" || ae.tagName === "TEXTAREA" || ae.tagName === "SELECT") return;
    if (!$("soru").contains(ae)) return;      // kısayollar yalnız odak sorudayken çalışır
    if (TUS(e)) e.preventDefault();
  });
  function turTemizle() {
    TEMIZLIK.forEach(function (f) { try { f(); } catch (e) { /* yok say */ } });
    TEMIZLIK = []; TUS = null;
    clearTimeout(BEKLE);
  }
  function turBaslat(setIds, bicim) {
    var plan = turKur(setIds, bicim);
    if (!plan || !plan.bolumler.length) { duyur(t(bicim === "K6" ? "k6.yok" : bicim === "K7" ? "k7.yok" : "veri.bos")); return; }
    TUR = { plan: plan, bi: 0, si: 0, kayit: [], dz: [], dzVar: false, cikan: {}, dusen: {}, yukselen: 0, hiz: null, cevapli: false, simdi: null, k4Iz: {}, bitti: false };
    plan.bolumler.forEach(function (b) { if (b.b === "K4") b.sorular.forEach(function (s) { TUR.k4Iz[s.kas + "." + s.alan] = 1; }); });
    git("tur", true);
    soruGoster();
  }
  function soruGoster() {
    turTemizle();
    var P = TUR.plan, bolum = P.bolumler[TUR.bi], s = bolum.sorular[TUR.si];
    TUR.cevapli = false; TUR.simdi = s;
    var ad = bosalt($("adimlar"));
    P.bolumler.forEach(function (b, i) { ekle(ad, el("i" + (i < TUR.bi ? ".bitti" : i === TUR.bi ? ".simdi" : ""))); });
    $("bolum-ad").textContent = t("tur.bolum", TUR.bi + 1, P.bolumler.length, t("bicim." + bolum.b)) +
      (bolum.sorular.length > 1 ? " · " + (TUR.si + 1) + "/" + bolum.sorular.length : "");
    var kap = bosalt($("soru")), donus = $("donus"), devam = $("devam"), odak = "istem";
    donus.hidden = true; bosalt(donus); donus.className = "donus";
    devam.hidden = true; devam.disabled = false;
    if (bolum.b === "DZ" && TUR.si === 0) ekle(kap, el("p.yonerge.dz-not", { metin: t("dz.yonerge") }));
    var ortam = {
      dz: bolum.b === "DZ", havuz: P.havuz, odakKas: P.odakKas, bitti: cevapIsle, atla: sonraki,
      tus: function (f) { TUS = f; }, temizle: function (f) { TEMIZLIK.push(f); }, odak: function (o) { odak = o; },
      hizliMi: function (tur, basla) { return bolum.b !== "DZ" && Date.now() - basla < AYAR.hizEsigi[tur]; }
    };
    BICIM[s.b](s, kap, ortam);
    if (!TUR || TUR.simdi !== s) return;      // soru atlandıysa sıradaki zaten çizildi
    var o = typeof odak === "string" ? $(odak) : odak;
    window.scrollTo(0, 0);
    if (o) o.focus({ preventScroll: true });
  }
  /* Bir bilgi bir turda en çok bir kez üst kutuya çıkar; yanlış cevap her zaman 1. kutuya indirir. */
  function turIsle(bilgi, dogru, ayni) {
    var a = bilgi.kas + "." + bilgi.alan;
    if (ayni) { bilgiIsle(bilgi.kas, bilgi.alan, "ayni"); return; }
    if (!dogru) {
      if (TUR.cikan[a] === 2) TUR.yukselen--;
      TUR.cikan[a] = 0; TUR.dusen[a] = 1;
      bilgiIsle(bilgi.kas, bilgi.alan, "yanlis");
      return;
    }
    if (TUR.dusen[a] || TUR.cikan[a]) return;
    var r = bilgiIsle(bilgi.kas, bilgi.alan, "dogru");
    TUR.cikan[a] = r.sonra > r.once ? 2 : 1;
    if (r.sonra > r.once) TUR.yukselen++;
  }
  /* Düzeltme bölümüne soru ekler. Aynı bilgi iki kez sorulmaz; yazma sorusu seçmeli soruya tercih edilir. */
  function dzEkle(tanim, kayit) {
    if (!tanim) return;
    var iz = tanim.kur ? "b:" + tanim.kur.kas + "." + tanim.kur.alan
      : tanim.b === "K4" ? "b:" + tanim.kas + "." + tanim.alan
      : tanim.b === "K3" ? "k3:" + tanim.kas
      : "s:" + (tanim.soru.kural || tanim.soru.kas) + "." + tanim.soru.tur + "." + (tanim.soru.alan || "");
    var eski = TUR.dz.filter(function (d) { return d.iz === iz; })[0];
    if (eski) {
      eski.kaynaklar.push(kayit);
      if (tanim.b === "K4" && eski.b !== "K4") { eski.b = "K4"; eski.kas = tanim.kas; eski.alan = tanim.alan; eski.eklem = tanim.eklem; eski.kur = null; eski.soru = null; }
      return;
    }
    var yeni = { b: tanim.b, bicim: tanim.bicim, kur: tanim.kur || null, soru: tanim.soru || null, kas: tanim.kas, alan: tanim.alan, eklem: tanim.eklem, iz: iz, kaynaklar: [kayit] };
    TUR.dz.push(yeni);
  }
  function cevapIsle(sonuc) {
    if (!TUR || TUR.cevapli) return;
    TUR.cevapli = true;
    var bolum = TUR.plan.bolumler[TUR.bi], s = TUR.simdi, dzMod = bolum.b === "DZ";
    var parcalar = sonuc.parcalar || [];
    var hepsi = parcalar.every(function (p) { return p.dogru; }), yazim = parcalar.some(function (p) { return p.yazim && p.dogru; });
    var hizli = !!sonuc.hizli && hepsi && !dzMod && !sonuc.ozel, tekrarVar = false;
    parcalar.forEach(function (p) {
      if (dzMod) {
        (s.kaynaklar || []).forEach(function (k) { k.duzeltildi = !!p.dogru; if (p.dogru) k.puan += AYAR.duzeltmePuani * k.enCok; });
        if (p.bilgi) turIsle(p.bilgi, p.dogru, false);
        return;
      }
      var kayit = { b: s.b, ad: p.ad, kas: p.kas, iz: p.bilgi ? p.bilgi.kas + "." + p.bilgi.alan : null, enCok: p.enCok || 0, puan: 0, ilk: "", senin: p.senin, dogrusu: p.dogrusu || [], duzeltildi: null };
      if (hizli) { kayit.ilk = "hizli"; dzEkle(p.dz, kayit); tekrarVar = true; }
      else if (p.ayni) { kayit.ilk = "ayni"; if (p.bilgi) turIsle(p.bilgi, true, true); }
      else if (p.dogru) { kayit.ilk = p.yazim ? "yazim" : "dogru"; kayit.puan = (p.puan != null ? p.puan : 1) * kayit.enCok; if (p.bilgi) turIsle(p.bilgi, true, false); }
      else {
        kayit.ilk = "yanlis";
        if (p.bilgi) turIsle(p.bilgi, false, false);
        if (p.dz && !(s.b === "K1" && p.bilgi && TUR.k4Iz[p.bilgi.kas + "." + p.bilgi.alan])) { dzEkle(p.dz, kayit); tekrarVar = true; }
      }
      TUR.kayit.push(kayit);
    });
    if (sonuc.ozel === "k10") TUR.hiz = sonuc.hiz;
    kayitYaz();
    var donus = $("donus"), devam = $("devam");
    if (sonuc.ozel === "k1") { sonraki(); return; }
    if (sonuc.ozel === "tn") { devam.hidden = false; return; }
    var durum = sonuc.ozel === "k10" ? "" : hizli ? "hizli" : !hepsi ? "yanlis" : yazim ? "yazim" : "dogru";
    donus.className = "donus" + (durum ? " " + durum : "");
    bosalt(donus);
    ekle(donus, el("h2", { metin: durum ? t("d." + durum) : t("bicim.K10") }));
    if (hizli) ekle(donus, el("p", { metin: t("d.hizli.acik") }));
    ekle(donus, sonuc.donus || []);
    if (tekrarVar && !hizli) ekle(donus, el("p.kucuk", { metin: t("d.duzeltme") }));
    donus.hidden = false; devam.hidden = false;
    var beklet = durum === "yanlis" || durum === "hizli";
    devam.disabled = beklet;
    if (beklet) {
      donus.focus({ preventScroll: true });
      BEKLE = setTimeout(function () {
        devam.disabled = false;
        var ae = document.activeElement;
        if (ae === donus || ae === document.body || !ae) devam.focus({ preventScroll: true });
      }, AYAR.donusBekleme);
    } else devam.focus({ preventScroll: true });
    if (donus.scrollIntoView) donus.scrollIntoView({ block: "nearest" });
  }
  function sonraki() {
    if (!TUR || TUR.bitti) return;
    var P = TUR.plan;
    TUR.si++;
    if (TUR.si >= P.bolumler[TUR.bi].sorular.length) { TUR.bi++; TUR.si = 0; }
    if (TUR.bi >= P.bolumler.length) {
      if (!TUR.dzVar && TUR.dz.length) { TUR.dzVar = true; P.bolumler.push({ b: "DZ", sorular: TUR.dz }); }
      else { turBitir(); return; }
    }
    soruGoster();
  }
  function turBitir() {
    turTemizle();
    TUR.bitti = true;
    KAYIT.tur++;
    seriIsle();
    if (TUR.hiz && TUR.hiz.puan > KAYIT.hiz) KAYIT.hiz = TUR.hiz.puan;
    kayitYaz();
    ozetCiz();
    git("ozet");
  }

  /* ================================================================ Tur sonu özeti */
  function ozetCiz() {
    if (!TUR) return;
    var K = TUR.kayit, notlu = K.filter(function (k) { return k.enCok > 0; });
    var enCok = 0, puan = 0;
    notlu.forEach(function (k) { enCok += k.enCok; puan += k.puan; });
    var ilkDogru = notlu.filter(function (k) { return k.ilk === "dogru" || k.ilk === "yazim"; }).length;
    var duzeltilen = K.filter(function (k) { return k.duzeltildi === true; }).length;
    var bilgiler = {};
    K.forEach(function (k) { bilgiler[k.ad] = 1; });
    $("ozet-metin").textContent = t("ozet.metin", Object.keys(bilgiler).length);
    var ul = bosalt($("ozet-sayilar"));
    function sayi(deger, etiket) { ekle(ul, el("li", el("b", { metin: String(deger) }), el("span", { metin: etiket }))); }
    if (enCok > 0) sayi(Math.round(puan / enCok * 100), t("ozet.puan"));
    if (notlu.length) sayi(ilkDogru + "/" + notlu.length, t("ozet.dogru"));
    var g = bosalt($("ozet-govde"));
    var hatalar = K.filter(function (k) { return k.ilk === "yanlis" || k.ilk === "hizli"; });
    /* Kartta "Bilmedim" denen bilgi aynı turda sonradan doğru cevaplandıysa düzeltilmiş sayılır. */
    hatalar.forEach(function (k) {
      if (k.b !== "K1" || k.duzeltildi != null || !k.iz) return;
      var sonra = K.slice(K.indexOf(k) + 1).filter(function (o) { return o.iz === k.iz; });
      if (sonra.some(function (o) { return o.ilk === "dogru" || o.ilk === "yazim" || o.duzeltildi === true; })) k.duzeltildi = true;
    });
    duzeltilen = K.filter(function (k) { return k.duzeltildi === true; }).length;
    ekle(g, el("h2.alt-baslik", { metin: t("ozet.hatalar") }));
    if (!hatalar.length) ekle(g, el("p.ozet-metin", { metin: t("ozet.hatasiz") }));
    else {
      var liste = el("ul.hata-liste");
      hatalar.forEach(function (k) {
        var rozet = k.ilk === "hizli" ? el("span.rozet", { metin: t("d.hizli") }) : null;
        var sonuc = k.duzeltildi === true ? el("span.rozet.ok", { metin: t("ozet.duzeldi") }) : k.duzeltildi === false ? el("span.rozet", { metin: t("ozet.duzelmedi") }) : null;
        ekle(liste, el("li", el("p.soru-ad", k.ad + " ", rozet, rozet && sonuc ? " " : null, sonuc),
          k.ilk === "yanlis" && k.senin ? el("p.senin", el("strong", { metin: t("d.senin") + ": " }), k.senin) : null,
          el("p.dogrusu", el("strong", { metin: t("d.dogrusu") + ": " }), k.dogrusu.join("; "))));
      });
      ekle(g, liste);
    }
    sayi(duzeltilen, t("ozet.duzeltilen"));
    sayi(Math.max(0, TUR.yukselen), t("ozet.yukselen"));
    if (TUR.hiz) sayi(TUR.hiz.puan, t("ozet.hiz"));
    var kasIds = [];
    hatalar.forEach(function (k) { if (k.kas && kasIds.indexOf(k.kas) < 0) kasIds.push(k.kas); });
    if (TUR.hiz) TUR.hiz.yanlislar.forEach(function (y) { if (y.kas && kasIds.indexOf(y.kas) < 0) kasIds.push(y.kas); });
    if (kasIds.length) {
      ekle(g, el("h2.alt-baslik", { metin: t("ozet.karisan") }));
      kasIds.slice(0, 12).forEach(function (id) {
        var k = KAS[id];
        ekle(g, el("details.kart-ac", el("summary", terim(kasAd(k)), " · " + t("ozet.kart")), kasKarti(k), kasEkNot(k)));
      });
    }
  }

  /* ================================================================ Ekran geçişi ve dil */
  var EKRANLAR = ["ana", "tur", "ozet", "kagit", "hakkinda"], EKRAN = "ana";
  var SECIM = { bolge: "ust-ekstremite", setler: [] };
  function duyur(metin) { var c = $("canli"); c.textContent = ""; setTimeout(function () { c.textContent = metin; }, 30); var u = $("sec-uyari"); u.textContent = metin; u.hidden = !metin; }
  function git(ad, odaksiz) {
    if (EKRAN === "tur" && ad !== "tur") { turTemizle(); if (ad !== "ozet") TUR = null; }
    EKRAN = ad;
    EKRANLAR.forEach(function (e) { $("e-" + e).hidden = e !== ad; });
    document.documentElement.classList.toggle("kagit-yazdir", ad === "kagit");
    Array.prototype.forEach.call($("menu").querySelectorAll("[data-git]"), function (d) {
      var hedef = d.getAttribute("data-git");
      if (hedef === ad || (hedef === "ana" && (ad === "tur" || ad === "ozet"))) d.setAttribute("aria-current", "page"); else d.removeAttribute("aria-current");
    });
    if (ad === "ana") anaCiz();
    if (ad === "kagit") kagitCiz();
    if (ad === "hakkinda") hakkindaCiz();
    try { history.replaceState(null, "", ad === "kagit" || ad === "hakkinda" ? "#" + ad : location.pathname + location.search); } catch (e) { /* dosyadan açıldıysa yok say */ }
    window.scrollTo(0, 0);
    if (!odaksiz) { var h = $("e-" + ad).querySelector("h1"); if (h) h.focus({ preventScroll: true }); }
  }
  function dilUygula() {
    document.documentElement.lang = DIL;
    Array.prototype.forEach.call(document.querySelectorAll("[data-l]"), function (e) { e.textContent = t(e.getAttribute("data-l")); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-la]"), function (e) { e.setAttribute("aria-label", t(e.getAttribute("data-la"))); });
    $("dil-tr").setAttribute("aria-pressed", String(DIL === "tr"));
    $("dil-en").setAttribute("aria-pressed", String(DIL === "en"));
    document.title = t("baslik");
    $("telif-satir").textContent = t("telif");
    var sec = $("bicim-sec"), deger = sec.value || KAYIT.bicim || "tur";
    bosalt(sec);
    ["tur", "K1", "K2", "K3", "K4", "K6", "K7", "K10"].forEach(function (b) { ekle(sec, el("option", { value: b, metin: t("bicim." + b) })); });
    sec.value = deger;
    if (!sec.value) sec.value = "tur";
  }
  function dilAyarla(d) {
    if (d === DIL) return;
    DIL = d; KAYIT.dil = d; kayitYaz();
    dilUygula();
    if (EKRAN === "ana") anaCiz();
    else if (EKRAN === "kagit") kagitCiz();
    else if (EKRAN === "hakkinda") hakkindaCiz();
    else if (EKRAN === "ozet") ozetCiz();
    else if (EKRAN === "tur" && TUR && !TUR.cevapli && TUR.simdi && TUR.simdi.b !== "K10") soruGoster();
  }

  /* ================================================================ Ana ekran */
  function secimKaydet() { KAYIT.secim = SECIM.setler.slice(); KAYIT.bolge = SECIM.bolge; kayitYaz(); }
  function baslaDurum() {
    var kaslar = havuzKaslari(SECIM.setler);
    $("basla").disabled = !kaslar.length;
    var adlar = SECIM.setler.map(function (id) { return SET[id] ? setAd(SET[id]) : null; }).filter(Boolean);
    $("secim-ozet").textContent = adlar.length ? t("ana.secili", adlar.join(", "), kaslar.length) : t("ana.sec-uyari");
    var u = $("sec-uyari"); u.hidden = true; u.textContent = "";
  }
  function anaCiz() {
    var uyari = $("veri-uyari");
    uyari.hidden = KASLAR.length > 0;
    uyari.textContent = KASLAR.length ? "" : t("veri.yok");
    Array.prototype.forEach.call($("bolge-sekme").querySelectorAll("button"), function (d) {
      d.setAttribute("aria-pressed", String(d.getAttribute("data-bolge") === SECIM.bolge));
    });
    var kap = $("set-liste");
    Array.prototype.slice.call(kap.querySelectorAll(".set")).forEach(function (e) { kap.removeChild(e); });
    SETLER.filter(function (s) { return s.bolge === SECIM.bolge; }).forEach(function (s) {
      var id = "set-" + s.id, u = Math.round(ustalik(s.kaslar) * 100), v = vadesiGelen(s.kaslar);
      var kutu = el("input", { type: "checkbox", id: id, value: s.id });
      kutu.checked = SECIM.setler.indexOf(s.id) > -1;
      kutu.addEventListener("change", function () {
        var i = SECIM.setler.indexOf(s.id);
        if (kutu.checked && i < 0) SECIM.setler.push(s.id);
        if (!kutu.checked && i > -1) SECIM.setler.splice(i, 1);
        secimKaydet(); baslaDurum();
      });
      ekle(kap, el("div.set", kutu, el("label", { "for": id },
        el("span.ad", { metin: setAd(s) }),
        el("span.bilgi", el("span", { metin: t("set.kas", s.kaslar.length) }), v ? el("span", { metin: t("set.tekrar", v) }) : null, el("span", { metin: t("set.usta", u) })),
        el("span.cubuk", { "aria-hidden": "true" }, el("i", { style: "width:" + u + "%" })))));
    });
    /* Motivasyon göstergeleri (harita, seri, koleksiyon) kapatılabilir. */
    var sade = !!KAYIT.sade, sb = $("sade-btn");
    $("harita-kutu").hidden = sade; $("sayilar").hidden = sade;
    sb.textContent = t(sade ? "ilerleme.sade-ac" : "ilerleme.sade");
    sb.setAttribute("aria-pressed", String(sade));
    haritaCiz();
    var ul = bosalt($("sayilar"));
    [[seriGun(), "ilerleme.seri"], [toplananKas(), "ilerleme.toplanan"], [KAYIT.tur, "ilerleme.tur"]].forEach(function (x) {
      ekle(ul, el("li", el("b", { metin: String(x[0]) }), el("span", { metin: t(x[1]) })));
    });
    baslaDurum();
  }
  /* Vücut haritası: önden görünüş, basit şekiller. Bölgeler ustalık oranına göre renklenir. */
  var HARITA = [
    ["omuz-kusagi", [["r", 66, 58, 68, 30, 13]]],
    ["kalca", [["r", 68, 150, 64, 36, 13]]],
    ["omuz", [["c", 54, 76, 15], ["c", 146, 76, 15]]],
    ["kol", [["r", 40, 93, 24, 68, 11], ["r", 136, 93, 24, 68, 11]]],
    ["on-kol", [["r", 36, 165, 22, 66, 10], ["r", 142, 165, 22, 66, 10]]],
    ["el", [["r", 33, 235, 21, 30, 9], ["r", 146, 235, 21, 30, 9]]],
    ["uyluk", [["r", 69, 190, 29, 80, 12], ["r", 102, 190, 29, 80, 12]]],
    ["bacak", [["r", 71, 274, 25, 72, 10], ["r", 104, 274, 25, 72, 10]]],
    ["ayak", [["r", 64, 350, 33, 17, 8], ["r", 103, 350, 33, 17, 8]]]
  ];
  function svgEl(ad, oz) {
    var e = document.createElementNS("http://www.w3.org/2000/svg", ad);
    Object.keys(oz || {}).forEach(function (a) { e.setAttribute(a, oz[a]); });
    return e;
  }
  function sekil(s) {
    return s[0] === "c" ? svgEl("circle", { cx: s[1], cy: s[2], r: s[3] }) : svgEl("rect", { x: s[1], y: s[2], width: s[3], height: s[4], rx: s[5] });
  }
  function haritaCiz(odakAlt) {
    var kap = bosalt($("harita")), svg = svgEl("svg", { viewBox: "0 0 200 372", role: "group", "aria-label": t("harita.baslik") });
    [["c", 100, 28, 20], ["r", 91, 44, 18, 18, 6], ["r", 68, 58, 64, 126, 14]].forEach(function (s) {
      var e = sekil(s); e.setAttribute("class", "govde"); e.setAttribute("aria-hidden", "true"); svg.appendChild(e);
    });
    HARITA.forEach(function (b) {
      var alt = b[0], kaslar = KASLAR.filter(function (k) { return k.altBolge === alt; }).map(function (k) { return k.id; });
      if (!kaslar.length) return;
      var u = ustalik(kaslar), l = u <= 0 ? 0 : u <= 0.25 ? 1 : u <= 0.5 ? 2 : u <= 0.75 ? 3 : 4;
      var etiket = t("harita.bolge", altBolgeAd(alt), Math.round(u * 100));
      var g = svgEl("g", { "class": "bolge l" + l, role: "button", tabindex: "0", "aria-label": etiket, "data-alt": alt });
      var baslik = svgEl("title"); baslik.textContent = etiket; g.appendChild(baslik);
      b[1].forEach(function (s) { g.appendChild(sekil(s)); });
      g.addEventListener("click", function () { bolgeSec(alt); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); bolgeSec(alt); } });
      svg.appendChild(g);
    });
    kap.appendChild(svg);
    if (odakAlt) { var o = svg.querySelector('[data-alt="' + odakAlt + '"]'); if (o) o.focus(); }
  }
  function bolgeSec(alt) {
    var tam = SETLER.filter(function (s) { return s.kaslar.every(function (id) { return KAS[id].altBolge === alt; }); });
    if (!tam.length) tam = SETLER.filter(function (s) { return s.kaslar.some(function (id) { return KAS[id].altBolge === alt; }); });
    if (!tam.length) return;
    SECIM.setler = tam.map(function (s) { return s.id; });
    SECIM.bolge = tam[0].bolge;
    secimKaydet();
    anaCiz();
    haritaCiz(alt);
    var c = $("canli"); c.textContent = ""; setTimeout(function () { c.textContent = t("harita.secildi", altBolgeAd(alt)); }, 30);
  }

  /* ================================================================ Çalışma kâğıtları */
  var KAGIT_BULMACA = {};
  function karekodSvg() {
    var satirlar = String(AYAR.karekod).split("|"), n = satirlar.length, b = 4, d = "";
    if (n < 21) return null;
    satirlar.forEach(function (s, y) { for (var x = 0; x < s.length; x++) if (s.charAt(x) === "1") d += "M" + (x + b) + " " + (y + b) + "h1v1h-1z"; });
    var svg = svgEl("svg", { viewBox: "0 0 " + (n + 2 * b) + " " + (n + 2 * b), role: "img", "aria-label": t("kagit.karekod") });
    svg.appendChild(svgEl("rect", { width: n + 2 * b, height: n + 2 * b, fill: "#fff" }));
    svg.appendChild(svgEl("path", { d: d, fill: "#000" }));
    return svg;
  }
  function kagitAlt() {
    return el("div.kagit-alt", karekodSvg(), el("div", el("p", { metin: atifSatiri() }), el("p", { metin: AYAR.adres })));
  }
  function kagitHucre(k, alan) {
    if (alan === "hareket") return hareketOzet(k.hareket);
    return degerler(k, alan).map(function (d) { return degerMetin(d) + (d.kok ? " (" + d.kok + ")" : ""); }).join("; ");
  }
  function kagitTablo(s, anahtar, dolu) {
    var tablo = el("table.kas-tablo", el("caption.gizli", { metin: setAd(s) }),
      el("colgroup", ["s-kas", "s-o", "s-i", "s-s", "s-h"].map(function (c) { return el("col." + c); }))), bas = el("tr");
    [t("kagit.kas")].concat(ALANLAR.map(alanAd)).forEach(function (m) { ekle(bas, el("th", { scope: "col", metin: m })); });
    ekle(tablo, el("thead", bas), el("tfoot", { "aria-hidden": "true" }, el("tr", el("td.alt-bosluk", { colspan: "5" }))));
    var tb = el("tbody");
    s.kaslar.forEach(function (id, i) {
      var k = KAS[id], tr = el("tr", el("th.ad", { scope: "row" }, terim(kasAd(k))));
      var doluAlan = dolu && !anahtar ? ALANLAR[(i * 3 + s.id.length) % 4] : null;
      ALANLAR.forEach(function (a) { ekle(tr, el("td", anahtar || a === doluAlan ? kagitHucre(k, a) : null)); });
      ekle(tb, tr);
    });
    ekle(tablo, tb);
    return tablo;
  }
  function sayfaDuzen(icerik, sinif) {            // yazdırırken her sayfanın altında atıf satırına yer bırakır
    return el("table.sayfa-duzen" + (sinif || ""), { role: "presentation" },
      el("tfoot", { "aria-hidden": "true" }, el("tr", el("td.alt-bosluk"))), el("tbody", el("tr", el("td", icerik))));
  }
  function kagitBaslik(s, tur, adSatiri) {
    return [el("p.kagit-baslik", { metin: setAd(s) + " · " + t("kagit.t." + tur) }),
      adSatiri ? el("p.kagit-ad", el("span", { metin: t("kagit.ad") + ": ______________________" }), el("span", { metin: t("kagit.tarih") + ": ____________" })) : null];
  }
  function kagitCiz() {
    var sec = $("kagit-set"), onceki = sec.value;
    if (sec.getAttribute("data-dil") !== DIL) {
      bosalt(sec);
      [["ust-ekstremite", "bolge.ust"], ["alt-ekstremite", "bolge.alt"]].forEach(function (b) {
        var grup = el("optgroup", { label: t(b[1]) });
        SETLER.filter(function (s) { return s.bolge === b[0]; }).forEach(function (s) { ekle(grup, el("option", { value: s.id, metin: setAd(s) + " (" + s.kaslar.length + ")" })); });
        if (grup.childNodes.length) ekle(sec, grup);
      });
      sec.setAttribute("data-dil", DIL);
      sec.value = SET[onceki] ? onceki : (SECIM.setler[0] && SET[SECIM.setler[0]] ? SECIM.setler[0] : (SETLER[0] ? SETLER[0].id : ""));
    }
    var s = SET[sec.value], tur = $("kagit-tur").value, on = bosalt($("onizleme")), yz = bosalt($("yazdir"));
    $("kagit-dolu").disabled = tur !== "tablo";
    $("yazdir-btn").disabled = !s;
    if (!s) return;
    var govde = el("div.govde");
    if (tur === "bulmaca") {
      var B = KAGIT_BULMACA[s.id];
      if (!B) {
        var kaslar = s.kaslar.map(function (id) { return KAS[id]; }), aday = bulmacaAdaylari(kaslar);
        if (aday.length < 4) aday = bulmacaAdaylari(kaslar.concat(yakinKaslar(kaslar[0]).slice(0, 6)));
        B = KAGIT_BULMACA[s.id] = bulmacaKur(aday, 7);
      }
      if (!B) ekle(govde, el("p", { metin: t("k6.yok") }));
      else {
        ekle(govde, sayfaDuzen([kagitBaslik(s, "bulmaca", true), el("div.bulmaca-sar", bulmacaTablo(B, "bos")), bulmacaIpuclari(B, null)]));
        var cevaplar = el("ol.cevap-liste");
        B.kelimeler.forEach(function (w) {
          var tam = w.a.tur === "sinir" ? (SINIR[w.a.sinir].tam || SINIR[w.a.sinir].la) : KAS[w.a.kas].ad.la;
          ekle(cevaplar, el("li", el("b", { metin: w.no + " " + kucuk(yonAd(w.yon)) + ": " }), w.kelime + " — ", el("span", { lang: "la", metin: tam })));
        });
        ekle(govde, sayfaDuzen([kagitBaslik(s, "anahtar", false), el("div.bulmaca-sar", bulmacaTablo(B, "dolu")), cevaplar], ".sayfa-sonu"));
      }
    } else ekle(govde, kagitBaslik(s, tur, tur === "tablo"), kagitTablo(s, tur === "anahtar", $("kagit-dolu").checked));
    var alt = kagitAlt();
    ekle(on, govde, alt);
    ekle(yz, govde.cloneNode(true), alt.cloneNode(true));
  }

  /* ================================================================ Hakkında */
  var HAKKINDA = {
    tr: function () {
      return [
        ["Ne işe yarar", ["Simülatör, üst ve alt ekstremite kaslarının origo, insersiyo, sinir ve hareket bilgisini kalıcı öğrenmen için hazırlandı. " + KASLAR.length + " kas, kısa ve karışık turlarla çalışılır. Ücretsizdir; kayıt istemez."]],
        ["Bir tur nasıl işler", [[
          "Yeni kaslar: turda ilk kez gelen kasın kartını okursun.",
          "Kart: önce cevabını yaz, sonra kartı çevir ve kendini değerlendir.",
          "Dört Kutu: kartları Origo, İnsersiyo, Sinir ve Hareket kutularına yerleştir.",
          "Kim Bu Kas?: ipuçları sırayla açılır; az ipucuyla bilmek daha çok puan getirir.",
          "Kural ve İstisna: bölmenin sinirini, sonra kurala uymayan kası bul.",
          "Mini Bulmaca ve Yaz: cevabı harf harf ya da tam olarak yazarsın.",
          "Hız Turu: 60 saniyelik hızlı sorular.",
          "Düzeltme: yanlış yaptığın ve çok hızlı geçtiğin bilgiler yeniden gelir; hatanı kendin düzeltirsin."]]],
        ["Tekrar ve puan", ["Her kasın dört bilgisi ayrı izlenir. Doğru bildiğin bilgi bir üst kutuya çıkar ve daha seyrek gelir (1, 2, 4, 8 ve 16 gün); yanlış bildiğin bilgi birinci kutuya döner.",
          "Tur puanında ilk cevapta doğru 1 puan, düzeltmede doğru yarım puan alır. Soruyu okumaya yetmeyecek kadar hızlı verilen cevap puan almaz ve yeniden sorulur. Kart ve Hız Turu puana girmez."]],
        ["Yazarken", ["Cevapları Latince yaz. Büyük-küçük harf, \"m.\" ve \"n.\" kısaltmaları ve küçük yazım hataları sorun olmaz; doğru yazılışı gösterilir. Bir sinirin dalı yerine ana sinirin adını yazarsan cevap doğru sayılır ve kesin ad gösterilir.",
          "Tablette yazı kutusuna kalemle yazabilirsin (iPad'de Apple Pencil). Kartlarda istersen kalemle karalama alanını da açabilirsin."]],
        ["Kaynak ve doğruluk", ["Kayıtlar Gray's Anatomy'nin 43. baskısı (2026) esas alınarak kendi cümlelerimizle yazıldı ve Mert Ocak tarafından onaylandı. Kitaptan metin ya da görsel alınmadı.",
          "Abduksiyon evrelerinde klasik öğreti kullanılır: ilk 15° m. supraspinatus, 15–90° m. deltoideus, 90° üstü m. trapezius ve m. serratus anterior.",
          "Kaynaklar arasında farklar ve kişiden kişiye varyasyonlar olabilir. Bu araç ders kitabının yerini tutmaz."]],
        ["Gizlilik", ["Hesap, kayıt ya da çerez yoktur; hiçbir veri toplanmaz ve sayfa dış kaynak yüklemez. İlerlemen yalnızca bu tarayıcıda saklanır; ana ekrandaki \"İlerlemeyi sıfırla\" düğmesiyle silebilirsin."]],
        ["Lisans", [L.tr.telif, "Yazı tipleri (Bricolage Grotesque, Atkinson Hyperlegible Next ve Atkinson Hyperlegible Mono) SIL Open Font License 1.1 ile lisanslıdır."]],
        ["Nasıl atıf yapılır", []]
      ];
    },
    en: function () {
      return [
        ["What it is for", ["The simulator helps you retain the origin, insertion, innervation and action of the upper and lower limb muscles. " + KASLAR.length + " muscles are practised in short mixed rounds. It is free and needs no account."]],
        ["How a round works", [[
          "New muscles: read the card of a muscle that appears for the first time.",
          "Card: write your answer first, then flip the card and rate yourself.",
          "Four Boxes: place the cards in the Origin, Insertion, Nerve and Action boxes.",
          "Which Muscle?: clues open one by one; fewer clues earn more points.",
          "Rule and Exception: find the nerve of the compartment, then the muscle that breaks the rule.",
          "Mini Crossword and Write: produce the answer letter by letter or in full.",
          "Speed Round: quick questions for 60 seconds.",
          "Corrections: the facts you missed or rushed come back, and you correct your own mistakes."]]],
        ["Review and score", ["Each of the four facts of a muscle is tracked separately. A fact you know moves up a box and returns less often (after 1, 2, 4, 8 and 16 days); a fact you miss goes back to the first box.",
          "In the round score a first-time correct answer earns 1 point and a corrected answer half a point. An answer given faster than the question can be read earns nothing and is asked again. Cards and the Speed Round do not count."]],
        ["When you write", ["Latin and English terms are accepted. Case, the abbreviations \"m.\" and \"n.\" and small spelling slips are tolerated; the correct spelling is shown. If you give the parent nerve instead of a named branch, the answer counts and the precise name is shown.",
          "On a tablet you can write into the answer box with a pen (Apple Pencil on iPad). Cards also offer an optional pen scratch area."]],
        ["Sources and accuracy", ["The records follow Gray's Anatomy, 43rd edition (2026), are written in our own words and were approved by Mert Ocak. No text or image was taken from the book.",
          "For the phases of abduction the classical teaching is used: first 15° supraspinatus, 15–90° deltoid, above 90° trapezius and serratus anterior.",
          "Sources differ in places and anatomy varies between individuals. This tool does not replace your textbook. Notes and memory hooks are currently available in Turkish only."]],
        ["Privacy", ["There are no accounts, sign-ups or cookies; no data is collected and the page loads nothing from other sites. Your progress is stored only in this browser; you can erase it with \"Reset progress\" on the home screen."]],
        ["Licence", [L.en.telif, "The typefaces (Bricolage Grotesque, Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono) are licensed under the SIL Open Font License 1.1."]],
        ["How to cite", []]
      ];
    }
  };
  function hakkindaCiz() {
    var g = bosalt($("hakkinda-govde")), M = (HAKKINDA[DIL] || HAKKINDA.tr)();
    M.forEach(function (b) {
      ekle(g, el("h2", { metin: b[0] }));
      b[1].forEach(function (p) { ekle(g, typeof p === "string" ? el("p", { metin: p }) : el("ul", p.map(function (x) { return el("li", { metin: x }); }))); });
    });
    ekle(g, el("p.atif-kutu", { metin: DIL === "en" ? AYAR.kunyeEn : AYAR.kunye }));
  }

  /* ================================================================ Telif ve kopya koruması
     Tarayıcıda çalışan hiçbir önlem kopyalamayı tümüyle engelleyemez. "yumusak" ayarında metin kopyalanabilir;
     80 karakterden uzun kopyaların sonuna atıf satırı eklenir. Yazı kutuları bunun dışındadır. */
  document.documentElement.setAttribute("data-kopya", AYAR.kopya);
  document.addEventListener("copy", function (e) {
    if (AYAR.kopya !== "yumusak") return;
    var ae = document.activeElement;
    if (ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA")) return;
    var sel = window.getSelection();
    if (!sel || sel.isCollapsed || !e.clipboardData) return;
    var metin = String(sel);
    if (metin.length < 80) return;
    e.clipboardData.setData("text/plain", metin + "\n\n" + atifSatiri());
    e.preventDefault();
  });

  /* ================================================================ Açılış */
  (function () {
    var q = location.search;
    DIL = /[?&]dil=en\b/.test(q) ? "en" : /[?&]dil=tr\b/.test(q) ? "tr" : (KAYIT.dil || "tr");
    SECIM.bolge = KAYIT.bolge && SETLER.some(function (s) { return s.bolge === KAYIT.bolge; }) ? KAYIT.bolge : (SETLER[0] ? SETLER[0].bolge : "ust-ekstremite");
    SECIM.setler = (KAYIT.secim || []).filter(function (id) { return SET[id]; });
    if (!KAYIT.secim && SETLER.length) SECIM.setler = [SETLER.filter(function (s) { return s.bolge === SECIM.bolge; })[0].id];

    document.addEventListener("click", function (e) {
      var d = e.target.closest ? e.target.closest("[data-git]") : null;
      if (d) git(d.getAttribute("data-git"));
    });
    $("dil-tr").addEventListener("click", function () { dilAyarla("tr"); });
    $("dil-en").addEventListener("click", function () { dilAyarla("en"); });
    Array.prototype.forEach.call($("bolge-sekme").querySelectorAll("button"), function (d) {
      d.addEventListener("click", function () { SECIM.bolge = d.getAttribute("data-bolge"); secimKaydet(); anaCiz(); });
    });
    $("bicim-sec").addEventListener("change", function () { KAYIT.bicim = $("bicim-sec").value; kayitYaz(); });
    $("basla").addEventListener("click", function () { turBaslat(SECIM.setler.slice(), $("bicim-sec").value); });
    $("tur-cik").addEventListener("click", function () { git("ana"); });
    $("devam").addEventListener("click", sonraki);
    $("yeni-tur").addEventListener("click", function () {
      var P = TUR && TUR.plan;
      if (P) turBaslat(P.setler, P.bicim); else git("ana");
    });
    $("sade-btn").addEventListener("click", function () { KAYIT.sade = !KAYIT.sade; kayitYaz(); anaCiz(); $("sade-btn").focus(); });
    var onay = $("sifirla-onay");
    $("sifirla").addEventListener("click", function () {
      bosalt(onay);
      var evet = el("button.dugme.kucuk", { type: "button", metin: t("ilerleme.evet") }), hayir = el("button.dugme.kucuk", { type: "button", metin: t("ilerleme.vazgec") });
      ekle(onay, el("span", { metin: t("ilerleme.emin") + " " }), evet, " ", hayir);
      onay.hidden = false; $("sifirla").hidden = true;
      evet.focus();
      hayir.addEventListener("click", function () { onay.hidden = true; $("sifirla").hidden = false; $("sifirla").focus(); });
      evet.addEventListener("click", function () {
        var dil = KAYIT.dil, sade = KAYIT.sade;
        KAYIT = kayitBos(); KAYIT.dil = dil; KAYIT.sade = sade;
        secimKaydet();
        onay.hidden = true; $("sifirla").hidden = false;
        anaCiz();
        $("sifirla").focus();
        var c = $("canli"); c.textContent = ""; setTimeout(function () { c.textContent = t("ilerleme.silindi"); }, 30);
      });
    });
    ["kagit-set", "kagit-tur", "kagit-dolu"].forEach(function (id) { $(id).addEventListener("change", kagitCiz); });
    $("yazdir-btn").addEventListener("click", function () { window.print(); });

    if (/[?&]sinama=1\b/.test(q)) window.KAS_SINAMA = {
      AYAR: AYAR, KASLAR: KASLAR, KAS: KAS, SINIR: SINIR, SETLER: SETLER, KURALLAR: KURALLAR, denetle: denetle, hareketDenetle: hareketDenetle, belirtecler: belirtecler,
      turKur: turKur, bulmacaKur: bulmacaKur, bulmacaAdaylari: bulmacaAdaylari, ileriSoru: ileriSoru, geriSoru: geriSoru, k2Kur: k2Kur, kuralSorusu: kuralSorusu,
      degerMetin: degerMetin, degerler: degerler, degerCakisir: degerCakisir, sinirKaba: sinirKaba, sinirAtalar: sinirAtalar, alanOzet: alanOzet, secenekMetin: secenekMetin,
      kayit: function () { return KAYIT; }, tur: function () { return TUR; }, gunNo: gunNo, kayitYaz: kayitYaz,
      /* sınama: verilen soru tanımlarıyla tek bölümlük tur başlatır */
      sor: function (sorular) {
        var b = sorular[0].b === "SC" ? "K7" : sorular[0].b;
        TUR = { plan: { bolumler: [{ b: b, sorular: sorular }], havuz: KASLAR.map(function (k) { return k.id; }), odakKas: [], setler: SECIM.setler.slice(), bicim: "tur" },
          bi: 0, si: 0, kayit: [], dz: [], dzVar: false, cikan: {}, dusen: {}, yukselen: 0, hiz: null, cevapli: false, simdi: null, k4Iz: {}, bitti: false };
        git("tur", true); soruGoster();
      },
      evren: evren, kapsama: kapsama, sozEsit: sozEsit, levenshtein: levenshtein, govde: govde, sade: sade, hizSorusu: hizSorusu, bilgiIsle: bilgiIsle, kutuOf: kutuOf, odakSec: odakSec
    };

    dilUygula();
    var h = location.hash.replace("#", "");
    git(h === "kagit" || h === "hakkinda" ? h : "ana", true);
  })();
})();
