# AGENTS.md

mertocak.com deposunda çalışan yapay zekâ araçlarının (Claude Code, Codex, Antigravity ve benzerleri) ortak kuralları.
Araçlar aynı işi sırayla sürdürür: biri bırakır, öbürü kaldığı yerden alır. Bu yüzden buradaki kurallar aracın kendi
varsayılanlarından önce gelir. Mert Ocak ile Türkçe konuş.

## 0. Önce: hangi iş?

- **Kas simülatörü işi (`araclar/kaslar/`):** 19 Aralık 2026 itibarıyla kas simülatörünün bütün kaynak parçaları, doğrulama veritabanı ve sınama takımı **özel (private) `mertuil/kaslar-arsiv` deposuna** taşınmıştır. Kas simülatörü geliştirmesi yalnız `mertuil/kaslar-arsiv` deposunda (ve oradaki `AGENTS.md` kurallarıyla) yapılır; bu açık depoya kaynak dosya veya açık `veri/*.js` **eklenmez**, yalnız özel depodaki `yayinla.py` aracının ürettiği tek-dosya korumalı yayın çıktısı (`araclar/kaslar/index.html`, `README.md`, `CITATION.cff`) aktarılır.
- **Başka bir iş** (ana sayfa, yayın listesi, başka bir araç): aşağıdaki 1. bölüm geçerlidir. `araclar/kaslar/` dosyalarına dokunma.

## 1. Her iş için

- Depo herkese açıktır. `main` dalı canlı sitedir (GitHub Pages, mertocak.com); `main`'e giren her şey birkaç dakikada yayına çıkar.
- **Depoya asla girmeyecekler** (dosya, belge, kod yorumu ve commit iletisi dahil):
  - kişisel veri, öğrenci verisi, not ya da Moodle raporu;
  - e-posta adresi, telefon, üçüncü kişilerin adları;
  - ders malzemesi (tablolar, slaytlar, sınav soruları) ve bunlardan çıkarılmış hata ya da fark listeleri;
  - kitap metni, tablosu, görseli, PDF'i;
  - parola, anahtar, belirteç;
  - özel bağlantılar (Drive, sohbet, önizleme) ve Mert Ocak'ın bilgisayarındaki dosya yolları.
- Özel malzeme gerekiyorsa yerelde `_ozel/` klasöründe durur (`.gitignore` içindedir). İçeriği depodaki hiçbir dosyaya taşınmaz. Bir şeyin özel olup olmadığından emin değilsen depoya koyma, sor.
- **Git güvenliği:** `--force` ile itme yok. Geçmişi yeniden yazma yok. `git reset --hard`, `git clean`, `git checkout -- .`, `git stash drop` ve dal silme, Mert Ocak açıkça istemedikçe yok. Yalnız değiştirdiğin dosyaları ekle (`git add <yol>`); `git add -A` kullanma.
- `araclar/kaslar/index.html` derlenen bir dosyadır; hangi iş için olursa olsun elle düzenlenmez (4. bölüm).

## 2. Kısa sözler

| Mert Ocak yazar | Araç yapar |
|---|---|
| `devam` | 3.2'deki başlangıç adımları, sonra `DURUM.md`'deki sıradaki iş |
| `durum` | Hiçbir şeyi değiştirmeden rapor: dal, son commit, `DURUM.md` özeti, bekleyen sorular |
| `devret` | 3.4'teki kapanış adımları (başka araca geçmeden önce) |
| `yayınla` | 3.5: çalışma dalını `main`'e alır, yani canlı siteye çıkarır |

## 3. Çalışma düzeni

### 3.1 Dallar

- `main`: canlı site. Kas simülatörü işinde `main`'e yalnız "yayınla" denince dokunulur.
- `kaslar-calisma`: ortak çalışma dalı. Bütün araçlar bu dalda çalışır ve bu dala iter. Buraya itmek yayın değildir; yedek ve devir içindir, bu yüzden sık yapılır.
- Aracın kendi dalını açmak zorundaysa (bazı bulut ortamları): dalı `origin/kaslar-calisma` üzerinden aç ve oturum bitmeden işi `kaslar-calisma` dalına birleştir. Oturum sonunda bütün iş `origin/kaslar-calisma` dalında olmalıdır; olamıyorsa Mert Ocak'a hangi çekme isteğini birleştirmesi gerektiğini söyle.

### 3.2 Başlarken (her oturumda, sırayla)

1. `git status`. Kaydedilmemiş değişiklik varsa silme; önceki araç yarıda kesilmiş olabilir. `git diff` ile bak ve `DURUM.md`'deki "Yarım iş" notuyla karşılaştır. Tutarlıysa `kaslar: YARIM (devralındı) …` iletisiyle kaydet. Emin değilsen `git stash push -u -m "devralinan-<tarih>"` ile sakla ve Mert Ocak'a söyle.
2. `git fetch origin`, sonra `git switch kaslar-calisma` (yerelde yoksa `git switch -c kaslar-calisma --track origin/kaslar-calisma`), sonra `git pull --ff-only`. İleri sarma olmuyorsa yerelde itilmemiş commit vardır: `git pull --rebase`. Çakışmada iki tarafın işini de koru; çözemiyorsan dur ve sor.
3. Bu dosyayı ve `_kaynak/kaslar/DURUM.md` dosyasını **bu daldaki hâliyle** oku. En güncel kurallar ve durum çalışma dalındadır.
4. `python3 _kaynak/kaslar/derle.py --denetle` "aynı" demeli. Demiyorsa önce onu çöz (4. bölüm).
5. Mert Ocak'a iki üç satırla son durumu ve şimdi ne yapacağını söyle, sonra başla. 6. bölümdeki durumlar dışında onay bekleme.

### 3.3 Çalışırken

- Tek seferde tek iş: Mert Ocak başka bir şey söylemediyse `DURUM.md`'deki "Sıradaki işler"in en üstündeki.
- İşe başlarken `DURUM.md`'nin "Yarım iş" bölümüne ne yaptığını ve planını yaz.
- Küçük adımlarla ilerle. Her anlamlı adımda, en geç 20–30 dakikada bir commit yap ve `git push origin kaslar-calisma` ile it. Kullanım sınırın haber vermeden bitebilir; itilmemiş iş kaybolur ya da sonraki aracı yanıltır.
- Her itişte `DURUM.md` güncel olsun. Sonraki araç yalnız o dosyayı okuyarak devam edebilmelidir.
- Commit iletisi: `kaslar: <ne yapıldı> [araç]`. Araç adı `[claude]`, `[codex]` ya da `[antigravity]`. Yarım iş: `kaslar: YARIM <ne yapıldı> [araç]`.
- İtme reddedilirse uzakta yeni commit vardır: `git pull --rebase origin kaslar-calisma`, sonra yeniden it.

### 3.4 Bırakırken ("devret" denince ya da iş bitince)

1. `bash _kaynak/kaslar/test/hepsi.sh` geçmeli. Geçmiyorsa düzelt; düzeltemiyorsan hangi sınamanın neden kaldığını `DURUM.md`'ye yaz.
2. `DURUM.md`: "Yarım iş"i temizle ya da güncelle, "Sıradaki işler"i güncelle, "Günlük"e bir satır ekle (tarih, araç, ne yapıldı, sınama sonucu).
3. Commit ve push. Sonra `git status` temiz olmalı, `git log origin/kaslar-calisma -1` senin son commit'ini göstermeli.
4. Mert Ocak'a kısa rapor: ne yapıldı, ne kaldı, ondan ne bekleniyor.

### 3.5 Yayın (yalnız Mert Ocak "yayınla" derse)

1. `bash _kaynak/kaslar/test/hepsi.sh tam` geçmeli; çalışma ağacı temiz olmalı.
2. `araclar/kaslar/` altındaki dosyalar son yayından beri değiştiyse sürümü artır: `_kaynak/kaslar/derle.py` içindeki `SURUM` ve `kaynak/03-dil.js` içindeki `AYAR.surum` (ikisi aynı olmalı), sonra derle. `sitemap.xml`'de yalnız kaslar satırının `lastmod` tarihini güncelle.
3. `git fetch origin`, sonra `git merge origin/main`. `main`'de başka işlerin değişiklikleri olabilir. Çakışmada kas simülatörü dışındaki dosyalar için `main`'deki hâl geçerlidir; kas simülatörü dosyalarında dur ve sor.
4. Hızlı sınamaları yeniden çalıştır, `DURUM.md` günlüğüne yayın satırını ekle, commit yap, `git push origin kaslar-calisma`.
5. `git push origin kaslar-calisma:main`. Bu bir ileri sarmadır; reddedilirse zorlama, 3. adımdan yeniden başla. `main`'e doğrudan itemiyorsan `kaslar-calisma` → `main` çekme isteğini **"merge commit"** ile birleştir (squash ya da rebase dalları ayırır, kullanma), sonra `git fetch origin && git merge --ff-only origin/main && git push origin kaslar-calisma` ile çalışma dalını eşitle.
6. Birkaç dakika sonra https://mertocak.com/araclar/kaslar/ adresini açıp doğrula. Açamıyorsan Mert Ocak'tan bakmasını iste.

## 4. Dosyalar, derleme, sınama

| Yol | Ne | Kural |
|---|---|---|
| `araclar/kaslar/index.html` | Yayındaki sayfa (arayüz ve motor, tek dosya) | **Derlenir; elle düzenlenmez** |
| `araclar/kaslar/veri/*.js` | Kas, sinir, kural, set, terim ve görsel verisi | Doğrudan düzenlenir; anatomik içerik onaysız değişmez (5. bölüm) |
| `araclar/kaslar/README.md`, `og.jpg`, `thumb.jpg` | Tanıtım dosyaları | |
| `_kaynak/kaslar/kaynak/01-bas.html … 06-ekranlar.js` | Sayfanın kaynak parçaları | Değişiklik burada yapılır |
| `_kaynak/kaslar/derle.py` | Parçaları `index.html`'e derler | |
| `_kaynak/kaslar/test/` | Sınamalar; hepsini `hepsi.sh` çalıştırır | Yeni davranışın sınaması da eklenir |
| `_kaynak/kaslar/DURUM.md` | Devir teslim defteri | Her itişte güncel |
| `_kaynak/kaslar/PROJE.md` | Şartname: amaç, soru biçimleri, puanlama, veri modeli, aşamalar, kararlar | Karar değişirse güncellenir |

- Adı `_` ile başlayan klasörler siteye çıkmaz. Yayınlanacak dosyalar yalnız `araclar/kaslar/` altına konur; derleme, sınama ve belge dosyaları `_kaynak/kaslar/` altında kalır.
- **Derleme:** Parçayı değiştir, `python3 _kaynak/kaslar/derle.py` çalıştır, parçaları ve `index.html`'i aynı commit'e koy. `--denetle` ikisinin aynı olup olmadığına bakar. `index.html` elle değiştirilmişse değişikliği ilgili parçaya taşı, sonra derle.
- **Sınama:** `bash _kaynak/kaslar/test/hepsi.sh` (hızlı, yaklaşık 2 dakika) ya da `bash _kaynak/kaslar/test/hepsi.sh tam` (yaklaşık 15 dakika). Ortamında tarayıcı sınamaları çalışmıyorsa en az `derle.py --denetle` çalıştır ve `DURUM.md`'ye "tarayıcı sınamaları çalıştırılmadı" yaz; sonraki araç çalıştırır.
- **Büyük dosyalar:** `index.html` (173 KB) ve `veri/kaslar.js` (190 KB) baştan sona okunmaz; arama ile ilgili yeri bul. Parçaların haritası `PROJE.md` 10.2'dedir. `PROJE.md`'nin de yalnız işle ilgili bölümünü oku.

## 5. Değişmeyecekler

Mert Ocak'ın kararlarıdır; ayrıntı `PROJE.md` 15. bölümde. Değiştirmek gerektiğini düşünüyorsan değiştirme, sor.

1. Sade HTML, CSS ve JavaScript. Çerçeve, paketleyici ya da çalışma anı bağımlılığı eklenmez. Sayfa dışarıya hiçbir istek yapmaz (yazı tipi, CDN, analiz yok). Kişisel veri toplanmaz.
2. Kod üslubu ve Türkçe adlandırma korunur (`AYAR`, `KAYIT`, `L.tr`, `L.en`). Toplu yeniden biçimlendirme, yeniden adlandırma, dosya taşıma ya da "temizlik" yapılmaz; fark küçük kalır.
3. Anatomik içerik (`veri/*.js`) Mert Ocak'ın açık onayı olmadan değişmez. Ana kaynak Gray's Anatomy 43. baskıdır. Kitaptan cümle, tablo ya da görsel kopyalanmaz; kayıt kendi cümlemizle ve sayfa numarasıyla yazılır. Hata gördüğünü düşünüyorsan düzeltme; `DURUM.md`'ye yaz ve sor.
4. Öğretim kuralları: her yanlışta doğru cevap ve açıklama gösterilir; öğrenci hatasını düzeltme bölümünde kendisi düzeltir; puanlama, hız eşiği ve tekrar kutuları `PROJE.md`'deki gibidir.
5. Arayüz Türkçe ve İngilizce birlikte güncellenir.
6. Erişilebilirlik: axe taramasında 0 ihlal, tam klavye kullanımı, 320 ve 390 piksel genişlik, açık ve koyu tema.
7. Lisans metni, atıf satırı, filigran ve kopya koruması yerinde kalır.
8. `localStorage` anahtarı `kas-ogrenme:v1`'dir. Kayıt biçimi değişecekse eski kaydı bozmayan bir geçiş yazılır.
9. Ücretli servis, telifli görsel ya da yapay zekâ üretimi anatomik görsel kullanılmaz (`PROJE.md` 9.2).

## 6. Sormadan ilerle; şu durumlarda dur ve sor

- Açık sorularda `PROJE.md` 15.2'deki varsayılanı kullan, soruyu `DURUM.md`'nin "Mert Ocak'tan beklenenler" bölümüne yaz ve işe devam et.
- Dur ve sor: anatomik içerik değişikliği; yayın; bu dosyanın 0. bölümündeki kapsamın dışındaki dosyalar; bir malzemenin özel olup olmadığı; çalışma ağacında anlamadığın değişiklik; çözemediğin birleştirme çakışması; bu dosyadaki bir kuralın değişmesi.
- Kurallar yalnız bu dosyada durur. `CLAUDE.md` ve `GEMINI.md` buraya yönlendirir; onlara kural yazılmaz.
