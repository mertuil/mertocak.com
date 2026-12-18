# DURUM: Oyun Tabanlı Kas Öğrenme Simülatörü

Devir teslim defteri. Çalışan araç her itişten önce günceller; sonraki araç yalnız bu dosyayı okuyarak devam edebilmelidir.
Kurallar kökteki `AGENTS.md` dosyasında, şartname `PROJE.md` dosyasındadır.

## Özet

| | |
|---|---|
| Yayındaki sürüm | 0.1.0 (`main`) · https://mertocak.com/araclar/kaslar/ · ana sayfada ve `sitemap.xml`'de |
| Çalışma dalı | `kaslar-calisma` · yayınlanmayı bekleyen: çalışma düzeni dosyaları ve `index.html`'deki derleme uyarısı yorumu (çekme isteği 2 birleşince: yok) |
| Biten aşamalar | Aşama 0 (veri: 102 kas, 42 sinir, 19 kural, 26 set), Aşama 1 (motor ve web sürümü), Aşama 4 (site entegrasyonu) |
| Kalan aşamalar | Aşama 2 (SCORM), Aşama 3 (K5, K8, K9, K11 ve analiz sayfası) |
| Son çalışan | Claude Code · 18 Aralık 2026 |
| Son sınama | 18 Aralık 2026 · `hepsi.sh tam` geçti: derleme, motor, davranış (54/54), dayanıklılık, kâğıt ve 45 uçtan uca tur · Chromium, axe-core 4.10.2 |

## Yarım iş

Yok.

## Sıradaki işler

Mert Ocak başka bir iş söylemezse en üsttekinden başla. Biten işi buradan sil ve günlüğe yaz.

1. **Dil düğmelerinin erişilebilir adı** (küçük iş; düzenin ilk denemesi için uygun).
   - Bulgu: axe-core 4.14, `label-content-name-mismatch` kuralını (WCAG 2.5.3) varsayılan olarak çalıştırıyor. Üst çubuktaki `TR` ve `EN` düğmelerinde görünen metin erişilebilir adın içinde geçmiyor (`aria-label="Türkçe"`, `aria-label="English"`).
   - Yer: `kaynak/02-govde.html`, 9. ve 10. satır. Düğmelerin durumu `kaynak/06-ekranlar.js` içindeki `dilAyarla` ile güncellenir.
   - Yapılacak: Erişilebilir ad görünen metni içersin (örneğin `aria-label="TR, Türkçe"` ya da `aria-label` yerine görünmeyen ek metin). İki dilde ve klavyeyle dene, derle.
   - Sonra `test/package.json` içinde `axe-core` sürümünü güncelle (şu an 4.10.2'ye sabit), `test/node_modules` klasörünü silip `hepsi.sh tam` çalıştır. Yeni sürüm başka bulgu verirse onları da bu maddeye yaz.
2. **Aşama 2: SCORM** (`PROJE.md` 3, 7, 10 ve 13. bölümler). Mert Ocak'ın cevapları gelene kadar `PROJE.md` 15.2'deki varsayılanlarla ilerle. Önerilen adımlar; her biri ayrı commit:
   1. `scorm12.js`: üst çerçevelerde `window.API` arar, `ORTAM`'ı belirler; `LMSInitialize`, `LMSCommit`, `LMSFinish` ve `pagehide`. Web sürümünde hiçbir şey yapmaz.
   2. `_kaynak/kaslar/scorm/test.html`: sahte LMS; paketin bütün çağrılarını kaydeder ve gösterir.
   3. Kalıcılık: SCORM'da ilerleme `cmi.suspend_data`'da (en çok 4096 karakter, sıkıştırılmış); web'de `localStorage` aynen kalır.
   4. Ödev kipi: çalışma turları ve kontrol turu (20 soru; şimdilik K2, K3, K4, K6, K7), açılma koşulu, düzeltme ve hızlı geçiş kurallarıyla puan, `lesson_status`, etkileşim kayıtları (`kasId.alan`).
   5. `build.mjs`, `odevler.json`, manifest şablonu; yazı tipleri lisanslarıyla pakete; ZIP.
   6. Sınamalar: `test.html` üzerinden alan denetimleri, `suspend_data` sınırı, dış istek olmaması. `hepsi.sh`'e eklenir.
   7. Pilot Moodle'da deneme: bunu Mert Ocak yapar; ona adım adım ne yapacağını yaz.
3. **Aşama 3** (`PROJE.md` 4, 9.2, 11 ve 13. bölümler).
   1. K11 Defter Turu, K8 Hareketi Türet, K9 Hareketten Kasa. Veri hazır; görsel gerekmez.
   2. K5 Şekil: görsel seçimi ve lisans denetimi Mert Ocak'a sorulur (`PROJE.md` 9.2).
   3. Analiz sayfası: Mert Ocak'tan örnek bir etkileşim raporu gerekir.

## Mert Ocak'tan beklenenler

Bunlar işi durdurmaz; varsayılanlarla ilerlenir. Cevap gelince `PROJE.md` 15. bölüm güncellenir ve madde buradan silinir.

1. **Çalışma düzeni dosyalarının `main`'e alınması:** çekme isteği 2 (https://github.com/mertuil/mertocak.com/pull/2), "merge commit" ile. Sitede görünen bir şey değişmez; `main`'den başlayan araçların kuralları kendiliğinden görmesi içindir. `origin/main`'de `AGENTS.md` varsa bu iş bitmiştir: bu maddeyi ve Özet'teki notu sil.
2. Aşama 1'de şartnameye eklenen dört davranışa onay (istenmeyen kapatılır): "Yeni kaslar" tanışma bölümü; yazılı cevapta ana sinirin kabul edilmesi; "Yaz" sorusunda hareketin eklemle birlikte sorulması; hız eşiğinin web sürümünde de uygulanması.
3. Aşama 2 için: pilot dersin Moodle'ında "SCORM paketi" etkinliği eklenebiliyor mu, yükleme sınırı kaç MB, pilot dersin dili ne?
4. Kontrol turunun açılma koşulu: Defter Turu (K11) Aşama 3'te geliyor. O gelene kadar bu şart 0 sayılsın mı (varsayılan), yoksa K11 öne mi alınsın?
5. iPad'de Apple Pencil ile yazma kutularına yazmayı denemek.
6. Aşama 3 için: K5'te kullanılacak görseller ve öğrenci adı içermeyen örnek bir Moodle etkileşim raporu (rapor depoya girmez).

## Bilinenler ve denenemeyenler

- Sınamalar yalnız Chromium'da çalışır. Safari, Firefox, ekran okuyucu ve Apple Pencil denenmedi.
- Sınama paketlerinin sürümleri `test/package.json` içinde sabittir; araçlar arasında aynı sonucu vermesi için böyle bırakıldı.
- `derle.py` yazı tipi tanımlarını `araclar/gorme-yolu/index.html`'den, filigranı `araclar/soru-kartlari/index.html`'den okur. O sayfalar değişirse `derle.py --denetle` fark gösterir; yeniden derlemek yeter.
- `_config.yml` içindeki `exclude` listesi GitHub Pages'in varsayılan listesinin (yalnız `CNAME`) yerine geçer; listeye ekleme yaparken `CNAME` satırını silme. 18 Aralık 2026'da site derlemesi yerelde GitHub Pages'in Jekyll sürümüyle denendi: kural dosyaları ve `_kaynak/` yayın çıktısına girmiyor.
- 29 Kasım 2026'da `araclar/kaslar/index.html` elle düzenlenmişti; 18 Aralık'ta değişiklik kaynak parçasına taşındı. Aynı şey olursa `derle.py --denetle` yakalar.

## Günlük

En yeni en üstte. Her oturum bir satır: tarih, araç, ne yapıldı, sınama sonucu.

- **18 Aralık 2026 · Claude Code.** Çok araçlı çalışma düzeni kuruldu: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `_config.yml`, `.gitignore`. Kaynak parçalar, `derle.py`, sınamalar ve belgeler `_kaynak/kaslar/` altına alındı. 29 Kasım'da `index.html`'e elle yapılan değişiklikler (`noindex`'in kaldırılması, paylaşım görseli etiketleri) `01-bas.html` parçasına taşındı. Yayındaki sayfada yalnız derleme uyarısı yorumu değişti; sürüm 0.1.0 olarak kaldı. Sınama: `hepsi.sh tam` geçti.
- **29 Kasım 2026 · Claude Code (başka bir oturum).** Araç ana sayfaya eklendi: kart, `sitemap.xml` girdisi, `thumb.jpg`, `og.jpg`; sayfadaki `noindex` kaldırıldı.
- **26 Kasım 2026 · Claude Code.** Aşama 1 yayınlandı: `/araclar/kaslar/`, sürüm 0.1.0.
- **25 Kasım 2026 · Claude Code.** Aşama 0 tamamlandı; bütün kayıtlar onaylandı.
