
  /* ================================================================ Ortak çizim yardımcıları */
  function terim(metin, sinif) {               // Latince terim; Türkçe arayüzde lang="la" ile işaretlenir
    var o = { metin: metin };
    if (DIL === "tr") o.lang = "la";
    return el("span" + (sinif ? "." + sinif : ""), o);
  }
  function soruBasi(kap, bicim, istem, yonerge) {
    ekle(kap, el("p.bicim-etiket", { metin: t("bicim." + bicim) }));
    ekle(kap, el("h2.istem", { id: "istem", tabindex: "-1" }, istem));
    if (yonerge) ekle(kap, el("p.yonerge", { metin: yonerge }));
  }
  function kasIstem(k, ek) { return [terim(kasAd(k), "la"), ek ? el("span.sor", { metin: " · " + ek }) : null]; }
  function soruAd(k, alan, eklem) { return kasAd(k) + " · " + (eklem ? eklemAd(eklem) + " · " : "") + kucuk(alanAd(alan)); }
  function degerListe(liste) {
    var ul = el("ul.degerler");
    liste.forEach(function (d) { var ek = degerEk(d); ekle(ul, el("li", degerMetin(d), ek ? el("span.ek", { metin: " · " + ek }) : null)); });
    return ul;
  }
  function kasKarti(k) {
    var dl = el("dl.kas-kart");
    ALANLAR.forEach(function (a) { ekle(dl, el("div", el("dt", { metin: alanAd(a) }), el("dd", degerListe(degerler(k, a))))); });
    return dl;
  }
  function kasEkNot(k) {                        // hafıza kancası ve klinik not (Türkçe)
    if (DIL !== "tr") return [];
    return [k.kanca ? dP(t("d.kanca"), k.kanca, "kucuk") : null, k.klinik ? dP(t("d.klinik"), k.klinik, "kucuk") : null];
  }
  function dP(etiket, metin, sinif) { return el("p" + (sinif ? "." + sinif : ""), etiket ? el("strong", { metin: etiket + ": " }) : null, metin); }
  function dDogrusu(k, alan, yanlis) {
    return [el("p", el("strong", { metin: (yanlis === false ? alanAd(alan) : t("d.dogrusu") + " (" + kucuk(alanAd(alan)) + ")") + ":" })), degerListe(degerler(k, alan))];
  }
  function dKarisan(k, alan) {
    var kendi = alanOzet(k, alan);
    return (k.karistirilan || []).map(function (id) { return KAS[id]; }).filter(function (y) { return y && alanOzet(y, alan) !== kendi; }).slice(0, 2).map(function (y) {
      return dP(t("d.karisir"), kasAd(y) + " · " + kucuk(alanAd(alan)) + ": " + alanOzet(y, alan), "kucuk");
    });
  }
  function yanilgiDonus(k, alan, test) {
    if (DIL !== "tr") return null;
    var y = (k.yanilgilar || []).filter(function (x) { return x.alan === alan && x.donus && test(x); })[0];
    return y ? el("p", { metin: y.donus }) : null;
  }
  function isaretle(dugme, tur) {               // renge ek olarak işaret ve metin; işaret metnin yanına yazılır
    dugme.classList.add(tur);
    var hedef = dugme.querySelector(".k-ad") || dugme.lastElementChild || dugme;
    ekle(hedef, el("span.isaret", { metin: tur === "dogru" ? " ✓" : " ✗", "aria-hidden": "true" }),
      el("span.gizli", { metin: " (" + t(tur === "dogru" ? "isaret.dogru" : "isaret.yanlis") + ")" }));
  }

  /* ================================================================ Seçmeli soru (K7, hız turu ve düzeltme soruları) */
  function secenekMetin(sec) {
    if (sec.d) return degerMetin(sec.d);
    if (sec.kasId) return kasAd(KAS[sec.kasId]);
    if (sec.kuralId) return kuralYan(KURAL[sec.kuralId], 1);
    return "";
  }
  function secmeliBaslik(soru) {
    var k = KAS[soru.kas], r = KURAL[soru.kural];
    if (soru.tur === "ileri") return { istem: kasIstem(k, kucuk(alanAd(soru.alan)) + "?"), ad: soruAd(k, soru.alan) };
    if (soru.tur === "geri") {
      var m = alanAd(soru.alan) + " · " + degerMetin(soru.deger);
      return { istem: [el("span", { metin: m }), el("span.sor", { metin: " · " + t("geri.sor") })], ad: m + " · " + t("geri.sor") };
    }
    if (soru.tur === "kural") return { istem: [el("span", { metin: kuralYan(r, 0) }), el("span.sor", { metin: " → ?" })], ad: kuralYan(r, 0) + " → ?", yonerge: t("k7.kural") };
    return { istem: [t("k7.istisna")], ad: t("k7.istisna") + " (" + kuralYan(r, 0) + ")", yonerge: t("k7.not", dilMetin(r.kural)) };
  }
  function secmeliDonus(soru, sec, dogruSec) {
    var k = KAS[soru.kas], r = KURAL[soru.kural], d = [], yanlis = !sec.dogru;
    if (soru.tur === "ileri") {
      if (yanlis) {
        d.push(dP(t("d.senin"), secenekMetin(sec) + (sec.kaynak && KAS[sec.kaynak] ? " — " + t("d.icin", kasAd(KAS[sec.kaynak])) : "")));
        if (sec.yanilgi && DIL === "tr" && sec.yanilgi.donus) d.push(el("p", { metin: sec.yanilgi.donus }));
      }
      d = d.concat(dDogrusu(k, soru.alan, yanlis));
      if (yanlis) d = d.concat(kasEkNot(k).slice(0, 1), dKarisan(k, soru.alan));
    } else if (soru.tur === "geri") {
      var y = KAS[sec.kasId];
      if (yanlis) d.push(dP(t("d.senin"), kasAd(y) + " · " + kucuk(alanAd(soru.alan)) + ": " + alanOzet(y, soru.alan)));
      d.push(dP(t("d.dogrusu"), kasAd(k)));
      d.push(degerListe(degerler(k, soru.alan)));
    } else if (soru.tur === "kural") {
      if (yanlis) d.push(dP(t("d.senin"), secenekMetin(sec)));
      d.push(dP(t("d.kural"), dilMetin(r.kural)));
    } else {
      if (yanlis) d.push(dP(t("d.senin"), secenekMetin(sec)));
      d.push(dP(t("d.istisna"), kasAd(k) + " — " + dilMetin(soru.istisna.not)));
      var diger = (r.istisnalar || []).filter(function (i) { return i.kas !== soru.kas && KAS[i.kas]; }).map(function (i) { return kasAd(KAS[i.kas]); });
      if (diger.length) d.push(dP(t("d.diger"), diger.join(", "), "kucuk"));
    }
    return d;
  }
  /* ayar.hizli(dogru, sec, dogruSec): verilirse dönüş paneli yerine bu çağrılır (hız turu) */
  function secmeliCiz(kap, ortam, soru, bicim, ayar) {
    ayar = ayar || {};
    var B = secmeliBaslik(soru), basla = Date.now(), bitti = false, dugmeler = [];
    if (bicim) ekle(kap, el("p.bicim-etiket", { metin: t("bicim." + bicim) }));
    ekle(kap, el("h2.istem", { id: "istem", tabindex: "-1" }, B.istem));
    if (B.yonerge) ekle(kap, el("p.yonerge", { metin: B.yonerge }));
    var ol = el("ol.secenekler");
    soru.secenekler.forEach(function (sec, i) {
      var d = el("button.secenek", { type: "button" }, el("span.harf", { metin: "ABCD".charAt(i), "aria-hidden": "true" }), el("span", { metin: secenekMetin(sec) }));
      d.addEventListener("click", function () { sec_(i); });
      dugmeler.push(d);
      ekle(ol, el("li", d));
    });
    ekle(kap, ol);
    ortam.tus(function (e) {
      var i = "1234".indexOf(e.key);
      if (i < 0 && e.key.length === 1) i = "abcd".indexOf(e.key.toLowerCase());
      if (i < 0 || i >= dugmeler.length) return false;
      sec_(i);
      return true;
    });
    function sec_(i) {
      if (bitti) return;
      bitti = true;
      var sec = soru.secenekler[i], di = -1;
      soru.secenekler.forEach(function (s, j) { if (s.dogru) di = j; });
      dugmeler.forEach(function (d) { d.disabled = true; });
      dugmeler[i].setAttribute("aria-pressed", "true");
      if (di > -1) isaretle(dugmeler[di], "dogru");
      if (!sec.dogru) isaretle(dugmeler[i], "yanlis");
      if (ayar.hizli) { ayar.hizli(!!sec.dogru, sec, soru.secenekler[di], B.ad); return; }
      ortam.bitti({
        hizli: ortam.hizliMi("secmeli", basla),
        parcalar: [{
          kas: soru.kas || null, bilgi: soru.kas && soru.alan ? { kas: soru.kas, alan: soru.alan } : null, ad: B.ad, enCok: 1,
          dogru: !!sec.dogru, senin: secenekMetin(sec), dogrusu: [secenekMetin(soru.secenekler[di])],
          dz: { b: "SC", bicim: bicim === "DZ" ? "DZ" : bicim, soru: soru }
        }],
        donus: secmeliDonus(soru, sec, soru.secenekler[di])
      });
    }
  }

  var BICIM = {};
  BICIM.K7 = function (s, kap, ortam) { secmeliCiz(kap, ortam, s.soru, "K7"); };
  BICIM.SC = function (s, kap, ortam) {
    if (!s.soru && s.kur) s.soru = ileriSoru(KAS[s.kur.kas], s.kur.alan);
    if (!s.soru) { ortam.atla(); return; }
    s.soru.secenekler = karistir(s.soru.secenekler);
    secmeliCiz(kap, ortam, s.soru, ortam.dz ? "DZ" : (s.bicim || "K7"));
  };

  /* ================================================================ Tanışma: turda ilk kez gelen kasın kartı */
  BICIM.TN = function (s, kap, ortam) {
    var k = KAS[s.kas];
    ekle(kap, el("p.bicim-etiket", { metin: t("tn.etiket") }));
    ekle(kap, el("h2.istem", { id: "istem", tabindex: "-1" }, terim(kasAd(k), "la"),
      DIL === "en" && k.ad.kisa ? el("span.sor", { metin: " · " + k.ad.kisa, lang: "la" }) : null));
    ekle(kap, el("p.yonerge", { metin: t("tn.yonerge") }), kasKarti(k), kasEkNot(k));
    ortam.bitti({ ozel: "tn" });
  };

  /* ================================================================ K1 Kart */
  function cizimAlani() {
    var c = el("canvas.cizim", { role: "img", "aria-label": t("k1.cizim") }), ctx = c.getContext("2d"), ciz = false, son = null;
    function hazirla() {
      var r = c.getBoundingClientRect(), o = window.devicePixelRatio || 1;
      c.width = Math.max(1, Math.round(r.width * o)); c.height = Math.max(1, Math.round(r.height * o));
    }
    function nokta(e) { var r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) * c.width / r.width, y: (e.clientY - r.top) * c.height / r.height }; }
    c.addEventListener("pointerdown", function (e) {
      if (!c.width || c.width < 10) hazirla();
      ciz = true; son = nokta(e);
      try { c.setPointerCapture(e.pointerId); } catch (x) { /* eski tarayıcı */ }
      e.preventDefault();
    });
    c.addEventListener("pointermove", function (e) {
      if (!ciz) return;
      var p = nokta(e);
      ctx.strokeStyle = getComputedStyle(c).color; ctx.lineWidth = 2.2 * (window.devicePixelRatio || 1); ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(son.x, son.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      son = p;
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (a) { c.addEventListener(a, function () { ciz = false; }); });
    return { el: c, hazirla: hazirla, temizle: function () { ctx.clearRect(0, 0, c.width, c.height); } };
  }
  BICIM.K1 = function (s, kap, ortam) {
    var k = KAS[s.kas], alan = s.alan, bitti = false;
    soruBasi(kap, "K1", kasIstem(k, kucuk(alanAd(alan)) + "?"), t("k1.yonerge"));
    var metin = el("textarea", { id: "karalama", rows: "2", autocapitalize: "off", autocorrect: "off", spellcheck: "false", autocomplete: "off" });
    var cizim = cizimAlani(), cizKap = el("div.cizim-kap", { hidden: true }, cizim.el,
      el("button.dugme.kucuk", { type: "button", metin: t("k1.temizle"), onclick: function () { cizim.temizle(); } }));
    var kalem = el("button.dugme.kucuk", { type: "button", "aria-expanded": "false", metin: t("k1.kalem") });
    kalem.addEventListener("click", function () {
      cizKap.hidden = !cizKap.hidden;
      kalem.setAttribute("aria-expanded", String(!cizKap.hidden));
      if (!cizKap.hidden) cizim.hazirla();
    });
    ekle(kap, el("div.karalama", el("label.etiket", { "for": "karalama", metin: t("k1.karalama") }), metin, el("div.eylemler.sik", kalem), cizKap));
    var cevir = el("button.dugme.asil", { type: "button", metin: t("k1.cevir") });
    var eylem = el("div.eylemler", cevir);
    ekle(kap, eylem);
    cevir.addEventListener("click", function () {
      eylem.hidden = true;
      var baslik = el("p.etiket", { tabindex: "-1", metin: alanAd(alan) });
      ekle(kap, el("div.kart-arka", baslik, degerListe(degerler(k, alan)), kasEkNot(k)));
      var grup = el("div.kendin", { role: "group", "aria-label": t("k1.deger") });
      [["k1.bilmedim", 0, ""], ["k1.zor", 1, ""], ["k1.bildim", 2, ".asil"]].forEach(function (x) {
        var d = el("button.dugme" + x[2], { type: "button", metin: t(x[0]) });
        d.addEventListener("click", function () { degerlendir(x[1], t(x[0])); });
        ekle(grup, d);
      });
      ekle(kap, grup);
      baslik.focus();
    });
    function degerlendir(r, etiket) {
      if (bitti) return;
      bitti = true;
      ortam.bitti({
        ozel: "k1",
        parcalar: [{
          kas: k.id, bilgi: { kas: k.id, alan: alan }, ad: soruAd(k, alan), enCok: 0, dogru: r === 2, ayni: r === 1, senin: etiket,
          dogrusu: [alanOzet(k, alan)], dz: r === 0 ? { b: "SC", bicim: "DZ", kur: { kas: k.id, alan: alan } } : null
        }]
      });
    }
  };

  /* ================================================================ K2 Dört Kutu */
  function k2Kur(k) {
    var kartlar = ALANLAR.map(function (a) { return { alan: a, kas: k.id, dogru: true }; });
    var metinler = kartlar.map(function (c) { return alanOzet(k, c.alan); });
    ALANLAR.forEach(function (a) {
      var yasak = yasakDegerler(k, a);
      yakinKaslar(k).some(function (y) {
        var d = a === "hareket" ? degerler(y, a).slice(0, 3) : degerler(y, a), m = alanOzet(y, a);
        if (!d.length || metinler.indexOf(m) > -1) return false;
        if (d.some(function (x) { return yasak.some(function (o) { return degerCakisir(x, o); }); })) return false;
        kartlar.push({ alan: a, kas: y.id, dogru: false });
        metinler.push(m);
        return true;
      });
    });
    return karistir(kartlar);
  }
  BICIM.K2 = function (s, kap, ortam) {
    var k = KAS[s.kas], basla = Date.now(), bitti = false, secili = null, kutular = {};
    var kartlar = s.kartlar || (s.kartlar = k2Kur(k));
    soruBasi(kap, "K2", kasIstem(k), t("k2.yonerge"));
    var canli = el("p.gizli", { "aria-live": "polite" });
    var dort = el("div.dort");
    ALANLAR.forEach(function (a) {
      var ic = el("span.k-icerik", { metin: t("k2.bos") });
      var d = el("button.kutucuk", { type: "button" }, el("span.k-ad", { metin: alanAd(a) }), ic);
      d.addEventListener("click", function () { kutuTik(a); });
      d.addEventListener("dragover", function (e) { e.preventDefault(); });
      d.addEventListener("drop", function (e) { e.preventDefault(); if (secili != null) kutuTik(a); });
      kutular[a] = { dugme: d, ic: ic, kart: null };
      ekle(dort, d);
    });
    var liste = el("ul.kartlar", { "aria-label": t("k2.kartlar") });
    var kartDugme = kartlar.map(function (kart, i) {
      var d = el("button.kart-d", { type: "button", "aria-pressed": "false", draggable: "true", metin: alanOzet(KAS[kart.kas], kart.alan) });
      d.addEventListener("click", function () { sec(secili === i ? null : i); });
      d.addEventListener("dragstart", function (e) { sec(i); try { e.dataTransfer.setData("text/plain", String(i)); } catch (x) { /* yok say */ } });
      ekle(liste, el("li", d));
      return d;
    });
    var kontrol = el("button.dugme.asil", { type: "button", disabled: true, metin: t("k2.kontrol") });
    kontrol.addEventListener("click", denetleK2);
    ekle(kap, dort, el("p.etiket.ust-bosluk", { metin: t("k2.kartlar") }), liste, el("div.eylemler", kontrol), canli);

    function sec(i) {
      if (bitti) return;
      secili = i;
      kartDugme.forEach(function (d, j) { d.setAttribute("aria-pressed", String(j === i)); });
    }
    function dolu() { return ALANLAR.every(function (a) { return kutular[a].kart != null; }); }
    function bosalt_(a) {
      var q = kutular[a];
      if (q.kart == null) return;
      kartDugme[q.kart].parentNode.hidden = false;
      q.kart = null; q.ic.textContent = t("k2.bos"); q.dugme.classList.remove("dolu");
    }
    function kutuTik(a) {
      if (bitti) return;
      var q = kutular[a];
      if (secili == null) {
        if (q.kart != null) { var geri = q.kart; bosalt_(a); canli.textContent = t("k2.geri"); kontrol.disabled = true; kartDugme[geri].focus(); }
        else canli.textContent = t("k2.once");
        return;
      }
      bosalt_(a);
      q.kart = secili;
      q.ic.textContent = kartDugme[secili].textContent;
      q.dugme.classList.add("dolu");
      kartDugme[secili].parentNode.hidden = true;
      canli.textContent = t("k2.yerlesti", alanAd(a));
      sec(null);
      kontrol.disabled = !dolu();
      var kalan = kartDugme.filter(function (d) { return !d.parentNode.hidden; })[0];
      if (!kontrol.disabled) kontrol.focus(); else if (kalan) kalan.focus();
    }
    function denetleK2() {
      if (bitti || !dolu()) return;
      bitti = true;
      var parcalar = [], donus = [], n = 0;
      ALANLAR.forEach(function (a) {
        var q = kutular[a], kart = kartlar[q.kart], dogru = kart.dogru && kart.alan === a;
        q.dugme.disabled = true;
        isaretle(q.dugme, dogru ? "dogru" : "yanlis");
        if (dogru) n++;
        else {
          var kaynak = KAS[kart.kas], neyin = t("d.icin", soruAd(kaynak, kart.alan));
          donus.push(dP(alanAd(a), t("d.senin") + ": " + alanOzet(kaynak, kart.alan) + " — " + neyin));
          donus.push(dP(t("d.dogrusu"), alanOzet(k, a), "ic"));
        }
        parcalar.push({
          kas: k.id, bilgi: { kas: k.id, alan: a }, ad: soruAd(k, a), enCok: 0.25, dogru: dogru,
          senin: alanOzet(KAS[kart.kas], kart.alan), dogrusu: [alanOzet(k, a)], dz: { b: "SC", bicim: "DZ", kur: { kas: k.id, alan: a } }
        });
      });
      kartDugme.forEach(function (d) { d.disabled = true; });
      kontrol.disabled = true;
      donus.unshift(el("p", el("strong", { metin: t("k2.sonuc", n) })));
      if (n < 4) donus = donus.concat(kasEkNot(k).slice(0, 1));
      ortam.bitti({ hizli: ortam.hizliMi("eslestirme", basla), parcalar: parcalar, donus: donus });
    }
  };

  /* ================================================================ K3 Kim Bu Kas? */
  BICIM.K3 = function (s, kap, ortam) {
    var k = KAS[s.kas], sira = ["hareket", "sinir", "insersiyo", "origo"], acik = 0, bitti = false, son = Date.now();
    var secenekler = s.secenekler || (s.secenekler = karistir([k.id].concat(yakinKaslar(k).slice(0, 3).map(function (y) { return y.id; }))));
    var yazMod = s.yaz != null ? s.yaz : (ALANLAR.reduce(function (top, a) { return top + kutuOf(k.id, a); }, 0) / 4 >= 3);
    soruBasi(kap, "K3", [t("k3.istem")], ortam.dz ? null : t("k3.yonerge"));
    var ol = el("ol.ipuclari", { "aria-live": "polite" });
    var ipucuBtn = el("button.dugme.kucuk", { type: "button" });
    var modBtn = el("button.dugme.kucuk", { type: "button" });
    var cevapKap = el("div");
    ekle(kap, ol, el("div.eylemler.sik", ipucuBtn, modBtn), cevapKap);
    function ipucuAc() {
      if (acik >= 4) return;
      var a = sira[acik++];
      ekle(ol, el("li", el("span.i-ad", { metin: alanAd(a) }), el("span", { metin: a === "hareket" ? hareketOzet(k.hareket) : alanOzet(k, a) })));
      ipucuBtn.disabled = acik >= 4;
      ipucuBtn.textContent = acik >= 4 ? t("k3.ipucu") : t("k3.ipucuN", acik + 1, 4);
      son = Date.now();
    }
    ipucuBtn.addEventListener("click", function () { if (!bitti) ipucuAc(); });
    modBtn.addEventListener("click", function () { if (bitti) return; yazMod = !yazMod; s.yaz = yazMod; cevapCiz(true); });
    function cevapCiz(odakla) {
      bosalt(cevapKap);
      modBtn.textContent = t(yazMod ? "k3.sec" : "k3.yaz");
      if (yazMod) {
        ortam.tus(null);
        var girdi = el("input", { id: "yaz-girdi", type: "text", autocapitalize: "off", autocorrect: "off", spellcheck: "false", autocomplete: "off", enterkeyhint: "done", "aria-describedby": "istem" });
        var form = el("form.yaz-satir", { novalidate: true }, el("label.gizli", { "for": "yaz-girdi", metin: t("k4.yer") }), girdi,
          el("button.dugme.asil", { type: "submit", metin: t("k4.kontrol") }));
        form.addEventListener("submit", function (e) {
          e.preventDefault();
          if (bitti) return;
          var r = denetle(girdi.value, [{ kimlik: k.id }], "kas");
          if (r.durum === "bos") { girdi.focus(); return; }
          girdi.disabled = true;
          bitir(r.durum !== "yanlis", girdi.value.trim(), r.durum === "yazim", r.baska);
        });
        ekle(cevapKap, form);
        if (odakla) girdi.focus();
      } else {
        var dugmeler = [], liste = el("ol.secenekler");
        secenekler.forEach(function (id, i) {
          var d = el("button.secenek", { type: "button" }, el("span.harf", { metin: "ABCD".charAt(i), "aria-hidden": "true" }), terim(kasAd(KAS[id])));
          d.addEventListener("click", function () { tikla(i); });
          dugmeler.push(d);
          ekle(liste, el("li", d));
        });
        var tikla = function (i) {
          if (bitti) return;
          var id = secenekler[i];
          dugmeler.forEach(function (d) { d.disabled = true; });
          isaretle(dugmeler[secenekler.indexOf(k.id)], "dogru");
          if (id !== k.id) isaretle(dugmeler[i], "yanlis");
          bitir(id === k.id, kasAd(KAS[id]), false, id === k.id ? null : id);
        };
        ortam.tus(function (e) {
          var i = "1234".indexOf(e.key);
          if (i < 0 && e.key.length === 1) i = "abcd".indexOf(e.key.toLowerCase());
          if (i < 0 || i >= dugmeler.length) return false;
          tikla(i);
          return true;
        });
        ekle(cevapKap, liste);
        if (odakla && dugmeler[0]) dugmeler[0].focus();
      }
    }
    function bitir(dogru, senin, yazim, baska) {
      bitti = true;
      var kullanilan = acik, puan = [1, 0.75, 0.5, 0.25][kullanilan - 1], hizli = ortam.hizliMi("secmeli", son);
      while (acik < 4) ipucuAc();
      ipucuBtn.disabled = true; modBtn.disabled = true;
      var d = [];
      if (dogru && !ortam.dz && !hizli) d.push(el("p", { metin: t("k3.puan", kullanilan, String(puan).replace(".", DIL === "tr" ? "," : ".")) }));
      if (dogru && yazim) d.push(dP(t("d.yazilis"), kasAd(k)));
      if (!dogru) {
        var y = baska && KAS[baska];
        d.push(dP(t("d.senin"), senin + (y && sade(senin) !== sade(kasAd(y)) ? " (" + kasAd(y) + ")" : "")));
        d.push(dP(t("d.dogrusu"), kasAd(k)));
        if (y) d.push(dP(kasAd(y), kucuk(alanAd("sinir")) + ": " + alanOzet(y, "sinir") + " · " + hareketOzet(y.hareket, 2), "kucuk"));
        d = d.concat(kasEkNot(k).slice(0, 1));
      }
      ortam.bitti({
        hizli: hizli,
        parcalar: [{ kas: k.id, bilgi: null, ad: t("k3.istem") + " " + kasAd(k), enCok: 1, puan: puan, dogru: dogru, yazim: yazim, senin: senin, dogrusu: [kasAd(k)], dz: { b: "K3", kas: k.id } }],
        donus: d
      });
    }
    if (ortam.dz) { while (acik < 4) ipucuAc(); ipucuBtn.hidden = true; } else ipucuAc();
    cevapCiz(false);
    if (yazMod) ortam.odak("yaz-girdi");
  };

  /* ================================================================ K4 Yaz */
  BICIM.K4 = function (s, kap, ortam) {
    var k = KAS[s.kas], alan = s.alan, basla = Date.now(), bitti = false, kendi = degerler(k, alan);
    var hareketli = alan === "hareket";
    var eklemDeger = hareketli ? kendi.filter(function (d) { return d.eklem === s.eklem; }) : kendi;
    var ek = hareketli ? eklemAd(s.eklem) + " · " + kucuk(alanAd(alan)) + "?" : kucuk(alanAd(alan)) + "?";
    var yonerge = hareketli ? t("k4.hareket") : t("k4.tek") + (DIL === "en" ? t("k4.en") : "") + (kendi.length > 1 ? " " + t("k4.cok") : "");
    soruBasi(kap, ortam.dz ? "DZ" : "K4", kasIstem(k, ek), yonerge);
    var girdi = el("input", { id: "yaz-girdi", type: "text", autocapitalize: "off", autocorrect: "off", spellcheck: "false", autocomplete: "off", enterkeyhint: "done", "aria-describedby": "istem" });
    var gonder = el("button.dugme.asil", { type: "submit", metin: t("k4.kontrol") });
    var bilmem = el("button.dugme", { type: "button", metin: t("k4.bilmiyorum") });
    var form = el("form.yaz-satir", { novalidate: true }, el("label.gizli", { "for": "yaz-girdi", metin: t("k4.yer") }), girdi, gonder, bilmem);
    ekle(kap, form);
    ortam.odak("yaz-girdi");
    bilmem.addEventListener("click", function () { bitir({ durum: "yanlis" }, ""); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (bitti) return;
      var v = girdi.value, r;
      if (alan === "sinir") {
        var dogrular = [];
        k.sinir.forEach(function (x) { dogrular.push({ kimlik: x.id }); sinirKaba(x.id).forEach(function (u) { dogrular.push({ kimlik: u, kaba: true }); }); });
        r = denetle(v, dogrular, "sinir", k.kabul && k.kabul.sinir);
      } else if (hareketli) r = hareketDenetle(v, eklemDeger.map(function (d) { return d.hareket; }));
      else r = denetle(v, kendi.map(function (d) { return { kimlik: d.anahtar }; }), "yapisma", k.kabul && k.kabul[alan]);
      if (r.durum === "bos") { girdi.focus(); return; }
      bitir(r, v.trim());
    });
    function eslesenMetin(r) {
      if (alan === "sinir") return sinirAd(r.kimlik);
      if (hareketli) return hareketAd(r.kimlik);
      var d = kendi.filter(function (x) { return x.anahtar === r.kimlik; })[0];
      return d ? degerMetin(d) : "";
    }
    function bitir(r, v) {
      if (bitti) return;
      bitti = true;
      girdi.disabled = true; gonder.disabled = true; bilmem.disabled = true;
      var dogru = r.durum === "dogru" || r.durum === "yazim", d = [], G = belirtecler(v);
      if (r.durum === "yazim") d.push(dP(t("d.yazilis"), eslesenMetin(r)));
      if (dogru && r.kaba) {
        var kesin = k.sinir.filter(function (x) { return sinirKaba(x.id).indexOf(r.kimlik) > -1; })[0];
        if (kesin) d.push(dP(t("d.kesin"), sinirAd(kesin.id)));
      }
      if (!dogru) {
        if (v) d.push(dP(t("d.senin"), v));
        d.push(yanilgiDonus(k, alan, function (y) {
          if (!v) return false;
          if (sade(y.yanlis) === sade(v)) return true;
          if (alan === "sinir") return !!y.sinir && r.baska === y.sinir;
          if (hareketli) return y.eklem === s.eklem && r.baska === y.hareket;
          var Y = y.la ? belirtecler(parantezsiz(y.la)) : [];
          return Y.length > 0 && (r.baska === "y:" + Y.join(" ") || (G.length >= 2 && G.every(function (w) { return Y.indexOf(w) > -1; })));
        }));
      }
      if (hareketli) d.push(el("p", el("strong", { metin: t("d.dogrusu") + " (" + eklemAd(s.eklem) + "):" })), degerListe(eklemDeger));
      else d = d.concat(dDogrusu(k, alan, !dogru));
      if (!dogru) d = d.concat(kasEkNot(k).slice(0, 1), dKarisan(k, alan));
      ortam.bitti({
        hizli: ortam.hizliMi("yazma", basla),
        parcalar: [{
          kas: k.id, bilgi: { kas: k.id, alan: alan }, ad: soruAd(k, alan, hareketli ? s.eklem : null), enCok: 1, dogru: dogru, yazim: r.durum === "yazim",
          senin: v || "—", dogrusu: [hareketli ? eklemDeger.map(function (x) { return hareketAd(x.hareket); }).join(", ") : alanOzet(k, alan)],
          dz: { b: "K4", kas: k.id, alan: alan, eklem: s.eklem }
        }],
        donus: d
      });
    }
  };

  /* ================================================================ K6 Mini Bulmaca */
  function yonAd(yon) { return t(yon ? "k6.dikey" : "k6.yatay"); }
  /* mod: "oyun" (harf kutuları), "bos" (yazdırma), "dolu" (cevap anahtarı) */
  function bulmacaTablo(B, mod, girdiler) {
    var tablo = el("table.bulmaca", { role: "presentation", style: "--sutun:" + B.sutun });
    for (var y = 0; y < B.satir; y++) {
      var tr = el("tr");
      for (var x = 0; x < B.sutun; x++) {
        var h = B.hucre[x + "," + y], td = el("td" + (h ? ".dolu" : ""));
        if (h) {
          if (h.no) ekle(td, el("span.no", { metin: String(h.no), "aria-hidden": "true" }));
          if (mod === "oyun") {
            var etiket = t("k6.hucre", y + 1, x + 1) + "; " + h.kelime.map(function (r) {
              var w = B.kelimeler[r.w];
              return w.no + " " + kucuk(yonAd(w.yon)) + " " + (r.i + 1) + "/" + w.kelime.length;
            }).join("; ");
            var g = el("input", { type: "text", "aria-label": etiket, autocapitalize: "characters", autocorrect: "off", spellcheck: "false", autocomplete: "off", "data-x": x, "data-y": y });
            girdiler[x + "," + y] = g;
            ekle(td, g);
          } else if (mod === "dolu") ekle(td, el("span.harf-d", { metin: h.harf }));
        }
        ekle(tr, td);
      }
      ekle(tablo, tr);
    }
    return tablo;
  }
  function bulmacaIpuclari(B, tikla) {
    var kap = el("div.ipucu-liste");
    [0, 1].forEach(function (yon) {
      var liste = B.kelimeler.filter(function (w) { return w.yon === yon; });
      if (!liste.length) return;
      var ol = el("ol");
      liste.forEach(function (w) {
        var no = tikla ? el("button.ipucu-d", { type: "button", metin: String(w.no), "aria-label": t("k6.git", w.no, kucuk(yonAd(yon))) })
          : el("b", { metin: w.no + ". " });
        if (tikla) no.addEventListener("click", function () { tikla(w); });
        ekle(ol, el("li", no, " " + bulmacaIpucu(w.a) + " (" + w.kelime.length + ")"));
      });
      ekle(kap, el("div", el("p.ipucu-baslik", { metin: yonAd(yon) }), ol));
    });
    return kap;
  }
  BICIM.K6 = function (s, kap, ortam) {
    var B = s.bulmaca, bitti = false, yon = 0, G = {};
    soruBasi(kap, "K6", [t("k6.istem")], t("k6.yonerge"));
    var tablo = bulmacaTablo(B, "oyun", G);
    var kontrol = el("button.dugme.asil", { type: "button", metin: t("k6.kontrol") });
    ekle(kap, el("div.bulmaca-sar", tablo), bulmacaIpuclari(B, function (w) { yon = w.yon; G[w.x + "," + w.y].focus(); }), el("div.eylemler", kontrol));
    function git(x, y) { var g = G[x + "," + y]; if (g) { g.focus(); g.select(); return true; } return false; }
    Object.keys(G).forEach(function (a) {
      var g = G[a], x = +g.getAttribute("data-x"), y = +g.getAttribute("data-y"), h = B.hucre[a];
      g.addEventListener("focus", function () {
        var yonler = h.kelime.map(function (r) { return B.kelimeler[r.w].yon; });
        if (yonler.indexOf(yon) < 0) yon = yonler[0];
      });
      g.addEventListener("input", function () {
        var v = sade(g.value).replace(/[^a-z]/g, "");
        g.value = v ? v.charAt(v.length - 1).toUpperCase() : "";
        if (g.value) git(x + (yon ? 0 : 1), y + (yon ? 1 : 0));
      });
      g.addEventListener("keydown", function (e) {
        var ok = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
        if (ok) { e.preventDefault(); if (git(x + ok[0], y + ok[1])) yon = ok[1] ? 1 : 0; return; }
        if (e.key === "Backspace" && !g.value) { e.preventDefault(); var o = G[(x - (yon ? 0 : 1)) + "," + (y - (yon ? 1 : 0))]; if (o) { o.value = ""; o.focus(); } }
        if (e.key === "Enter") { e.preventDefault(); kontrol.focus(); }
      });
    });
    kontrol.addEventListener("click", function () {
      if (bitti) return;
      bitti = true;
      kontrol.disabled = true;
      var n = B.kelimeler.length, dogruSay = 0, parcalar = [], yanlislar = [], hucreDurum = {};
      B.kelimeler.forEach(function (w) {
        var yazilan = "", tam = true;
        for (var i = 0; i < w.kelime.length; i++) {
          var a = (w.x + (w.yon ? 0 : i)) + "," + (w.y + (w.yon ? i : 0)), v = G[a].value;
          yazilan += v || "·";
          if (v !== w.kelime.charAt(i)) { tam = false; hucreDurum[a] = "yanlis"; } else if (!hucreDurum[a]) hucreDurum[a] = "dogru";
        }
        if (tam) dogruSay++; else yanlislar.push(w);
        var a0 = w.a;
        parcalar.push({
          kas: a0.kas, bilgi: a0.tur === "sinir" ? { kas: a0.kas, alan: "sinir" } : null, ad: w.no + " " + kucuk(yonAd(w.yon)) + ": " + bulmacaIpucu(a0),
          enCok: 1 / n, dogru: tam, senin: yazilan, dogrusu: [w.kelime],
          dz: a0.tur === "sinir" ? { b: "K4", kas: a0.kas, alan: "sinir" } : { b: "K3", kas: a0.kas }
        });
      });
      Object.keys(G).forEach(function (a) { G[a].readOnly = true; G[a].parentNode.classList.add(hucreDurum[a] || "yanlis"); });
      var d = [el("p", el("strong", { metin: t("k6.sonuc", dogruSay, n) }))];
      yanlislar.forEach(function (w) { d.push(dP(w.no + " " + kucuk(yonAd(w.yon)), w.kelime + " — " + bulmacaIpucu(w.a))); });
      ortam.bitti({ parcalar: parcalar, donus: d });
    });
    ortam.odak(G[B.kelimeler[0].x + "," + B.kelimeler[0].y]);
    yon = B.kelimeler[0].yon;
  };

  /* ================================================================ K10 Hız Turu */
  BICIM.K10 = function (s, kap, ortam) {
    var bitis = 0, sayac = null, bekle = null, puan = 0, seri = 0, dogruSay = 0, toplam = 0, yanlislar = [], bitti = false, sonIz = null;
    soruBasi(kap, "K10", [t("k10.istem")], t("k10.yonerge"));
    var basla = el("button.dugme.asil", { type: "button", metin: t("k10.basla") });
    var atla = el("button.dugme", { type: "button", metin: t("k10.atla") });
    ekle(kap, el("div.eylemler", basla, atla));
    atla.addEventListener("click", function () { if (!bitti) { bitti = true; ortam.atla(); } });
    ortam.temizle(function () { bitti = true; clearInterval(sayac); clearTimeout(bekle); });
    basla.addEventListener("click", function () {
      bosalt(kap);
      var pEl = el("b", { metin: "0" }), kEl = el("span", { metin: t("k10.kat", 1) }), sEl = el("span", { metin: t("k10.sure", AYAR.hizSuresi) }), cubuk = el("i");
      var soruKap = el("div");
      ekle(kap, el("p.bicim-etiket", { metin: t("bicim.K10") }), el("div.hiz-ust", el("span", pEl, " " + t("k10.puan")), kEl, sEl),
        el("div.sure-cubuk", { "aria-hidden": "true" }, cubuk), soruKap);
      bitis = Date.now() + AYAR.hizSuresi * 1000;
      var sonSn = AYAR.hizSuresi;
      sayac = setInterval(function () {
        var kalan = bitis - Date.now(), sn = Math.max(0, Math.ceil(kalan / 1000));
        cubuk.style.width = Math.max(0, kalan / (AYAR.hizSuresi * 10)) + "%";
        if (sn !== sonSn) { sonSn = sn; sEl.textContent = t("k10.sure", sn); }
        if (kalan <= 0) bitir();
      }, 200);
      function sor() {
        if (bitti) return;
        var soru = hizSorusu(ortam.havuz, ortam.odakKas, sonIz);
        if (!soru) { bitir(); return; }
        sonIz = soru.kas + "." + soru.alan;
        bosalt(soruKap);
        secmeliCiz(soruKap, ortam, soru, null, {
          hizli: function (dogru, sec, dogruSec, ad) {
            if (bitti) return;
            toplam++;
            if (dogru) { var kat = Math.min(4, 1 + Math.floor(seri / 2)); puan += 10 * kat; seri++; dogruSay++; }
            else { seri = 0; yanlislar.push({ ad: ad, dogrusu: secenekMetin(dogruSec), kas: soru.kas }); }
            pEl.textContent = String(puan);
            kEl.textContent = t("k10.kat", Math.min(4, 1 + Math.floor(seri / 2)));
            bekle = setTimeout(sor, dogru ? 450 : 1500);
          }
        });
        var h = $("istem");
        if (h) h.focus({ preventScroll: true });
      }
      function bitir() {
        if (bitti) return;
        bitti = true;
        clearInterval(sayac); clearTimeout(bekle);
        ortam.tus(null);
        Array.prototype.forEach.call(soruKap.querySelectorAll("button"), function (d) { d.disabled = true; });
        cubuk.style.width = "0%"; sEl.textContent = t("k10.sure", 0);
        var d = [el("p", el("strong", { metin: t("k10.bitti", puan, dogruSay, toplam) }))];
        yanlislar.slice(0, 6).forEach(function (y) { d.push(dP(y.ad, y.dogrusu, "kucuk")); });
        ortam.bitti({ ozel: "k10", hiz: { puan: puan, dogru: dogruSay, toplam: toplam, yanlislar: yanlislar }, donus: d });
      }
      sor();
    });
    ortam.odak(basla);
  };
