#!/usr/bin/env python3
"""Kas Öğrenme Simülatörü: kaynak parçalarını tek index.html'e derler.

Kullanım (herhangi bir klasörden çalışır):
    python3 _kaynak/kaslar/derle.py            derler ve araclar/kaslar/index.html'i yazar
    python3 _kaynak/kaslar/derle.py --denetle  yazmaz; index.html parçalarla aynı mı diye bakar (değilse çıkış kodu 1)
    python3 _kaynak/kaslar/derle.py --karekod  adres değiştiyse karekod.txt'yi yeniden üretir (segno gerekir), sonra derler

Girdi:  _kaynak/kaslar/kaynak/01-bas.html … 06-ekranlar.js ve _kaynak/kaslar/karekod.txt
Çıktı:  araclar/kaslar/index.html (ELLE DÜZENLENMEZ; değişiklik parçalarda yapılır, sonra derlenir)
Veri:   araclar/kaslar/veri/*.js doğrudan düzenlenir. Bu betik veriye dokunmaz, yalnız dosyaların varlığına bakar.
Not:    Yazı tipi tanımları araclar/gorme-yolu/index.html'den, filigran araclar/soru-kartlari/index.html'den
        okunur (aynı dosyalar, aynı görünüm). O sayfalar değişirse --denetle farkı gösterir; o zaman yeniden derle.
Yalnız Python 3 standart kitaplığı kullanılır.
"""
import json
import pathlib
import re
import sys

BURASI = pathlib.Path(__file__).resolve().parent
DEPO = BURASI.parent.parent
KAYNAK = BURASI / "kaynak"
CIKTI = DEPO / "araclar" / "kaslar"
KAREKOD_DOSYA = BURASI / "karekod.txt"
SURUM = "0.1.0"  # veri dosyalarının ?v= parametresi; kaynak/03-dil.js içindeki AYAR.surum ile aynı olmalı
ADRES = "https://mertocak.com/araclar/kaslar/"
VERILER = ["terimler", "sinirler", "kurallar", "setler", "kaslar", "gorseller"]
UYARI = ("<!-- DİKKAT: Bu dosya derlenir, elle düzenlenmez. Kaynağı depoda _kaynak/kaslar/kaynak/ altındadır "
         "(01-bas.html … 06-ekranlar.js); derleme: python3 _kaynak/kaslar/derle.py -->\n")

SECENEK = set(sys.argv[1:])
if SECENEK - {"--denetle", "--karekod"}:
    sys.exit(__doc__)


def oku(yol):
    return pathlib.Path(yol).read_text(encoding="utf-8")


def dur(ileti):
    sys.exit("derle.py: " + ileti)


def gerek(kosul, ileti):
    if not kosul:
        dur(ileti)


def karekod_matrisi():
    """Karekod sayfada SVG olarak çizilir; burada yalnız modül matrisi okunur (dış servis yok)."""
    if "--karekod" in SECENEK:
        try:
            import segno
        except ImportError:
            dur("--karekod için segno gerekir: python3 -m pip install segno")
        kk = segno.make(ADRES, error="m", micro=False)
        matris = "|".join("".join("1" if h else "0" for h in satir) for satir in kk.matrix)
        KAREKOD_DOSYA.write_text(ADRES + "\n" + matris + "\n", encoding="utf-8")
    adres, matris = oku(KAREKOD_DOSYA).split("\n")[:2]
    gerek(adres == ADRES, "karekod.txt başka bir adres için üretilmiş; --karekod ile yeniden üret")
    return matris


def derle():
    # Yazı tipi tanımları ve filigran, sitedeki mevcut araçlardan alınır.
    gorme = oku(DEPO / "araclar" / "gorme-yolu" / "index.html").split("\n")
    yazitipleri = "\n".join(s for s in gorme if s.startswith("@font-face{"))
    gerek(yazitipleri.count("@font-face") == 7, "gorme-yolu sayfasında 7 @font-face satırı bekleniyordu")
    kartlar = oku(DEPO / "araclar" / "soru-kartlari" / "index.html")
    filigranlar = re.findall(r"--filigran:\s*(url\(\"data:image/svg\+xml,[^\"]+\"\));", kartlar)
    gerek(len(filigranlar) >= 2, "soru-kartlari sayfasında filigran bulunamadı")
    acik = filigranlar[0]
    koyu = next((f for f in filigranlar if "E5E8E9" in f), None)
    gerek(koyu is not None and "1B2024" in acik, "filigran renkleri beklenenden farklı")

    bas = oku(KAYNAK / "01-bas.html")
    gerek(bas.count("/*YAZITIPLERI*/") == 1 and bas.count("/*FILIGRAN-ACIK*/") == 1
          and bas.count("/*FILIGRAN-KOYU*/") == 2, "01-bas.html içindeki yer tutucular eksik ya da fazla")
    bas = bas.replace("/*YAZITIPLERI*/", yazitipleri).replace("/*FILIGRAN-ACIK*/", acik).replace("/*FILIGRAN-KOYU*/", koyu)
    ILK = "<!doctype html>\n"
    gerek(bas.startswith(ILK), "01-bas.html <!doctype html> satırıyla başlamalı")
    bas = ILK + UYARI + bas[len(ILK):]

    govde = oku(KAYNAK / "02-govde.html")
    dil = oku(KAYNAK / "03-dil.js")
    gerek('surum: "%s"' % SURUM in dil, "SURUM (derle.py) ile AYAR.surum (03-dil.js) aynı değil")
    betik = dil + "".join(oku(KAYNAK / ad) for ad in ["04-motor.js", "05-bicimler.js", "06-ekranlar.js"])
    gerek(betik.count('"/*KAREKOD*/"') == 1, "03-dil.js içindeki karekod yer tutucusu eksik ya da fazla")
    betik = betik.replace('"/*KAREKOD*/"', json.dumps(karekod_matrisi()))
    gerek("</script" not in betik.lower(), "betik içinde </script geçiyor; sayfayı böler")

    for v in VERILER:
        gerek((CIKTI / "veri" / (v + ".js")).is_file(), "veri dosyası yok: araclar/kaslar/veri/%s.js" % v)
    etiketler = "\n".join('<script src="veri/%s.js?v=%s"></script>' % (v, SURUM) for v in VERILER)
    return bas + govde + etiketler + "\n<script>\n" + betik + "</script>\n</body>\n</html>\n"


sayfa = derle()
hedef = CIKTI / "index.html"
boyut = len(sayfa.encode("utf-8"))
if "--denetle" in SECENEK:
    eski = oku(hedef) if hedef.is_file() else ""
    if eski == sayfa:
        print("derle.py: index.html kaynak parçalarıyla aynı (%d bayt, sürüm %s)" % (boyut, SURUM))
    else:
        a, b = eski.split("\n"), sayfa.split("\n")
        satir = next((i for i, (x, y) in enumerate(zip(a, b), 1) if x != y), min(len(a), len(b)) + 1)
        dur("araclar/kaslar/index.html kaynak parçalarıyla AYNI DEĞİL (ilk fark %d. satırda).\n"
            "  Parçaları değiştirdiysen: python3 _kaynak/kaslar/derle.py\n"
            "  index.html elle değiştirildiyse: değişikliği _kaynak/kaslar/kaynak/ altındaki parçaya taşı, sonra derle." % satir)
else:
    hedef.write_text(sayfa, encoding="utf-8")
    print("derle.py: araclar/kaslar/index.html yazıldı (%d bayt, sürüm %s)" % (boyut, SURUM))
