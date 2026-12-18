# Oyun Tabanlı Kas Öğrenme Simülatörü (OTKÖS): proje belgesi

Origo · İnsersiyo · Sinir · Hareket
Açık sürüm 1.0 · 18 Aralık 2026 · şartname 0.7'den türetildi

- İngilizce adı: Game-Based Muscle Learning Simulator.
- Adresi: mertocak.com/araclar/kaslar/
- Sitede tam ad kullanılır; OTKÖS kısaltması makale ve sunumlarda kullanılabilir.

---

## 0. Bu belge

- Bu belge aracın şartnamesidir: ne yapılacağını ve hangi kararların verildiğini söyler. Nasıl çalışılacağı (dallar, devir teslim, derleme, sınama) kökteki `AGENTS.md` dosyasında, bugünkü durum ve sıradaki iş `DURUM.md` dosyasındadır.
- Depo herkese açık olduğu için bu belge şartnamenin açık sürümüdür. Kaynak kitap, ders malzemeleri, kurum içi ayrıntılar ve araştırma planı burada yer almaz; onlar Mert Ocak'tadır.
- Aşamalar sırayla uygulanır (Bölüm 13). Verilen kararlar ve açık kalanlar Bölüm 15'tedir; açık kalanlarda varsayılan kullanılır. Mert Ocak bir kararı değiştirirse bu belge de güncellenir.
- Sitenin düzeni: her araç `araclar/<ad>/index.html` ve bir `veri/` klasöründen oluşur; kod sade JavaScript'tir; çalışma anında dış kaynaktan hiçbir şey yüklenmez; yazı tipleri sitenin `fonts/` klasöründen gelir; lisans, filigran ve kopya koruması soru kartlarındaki gibidir (Bölüm 9).
- Kod yorumlarındaki "şartname 8.4" gibi göndermeler bu belgenin bölüm numaralarıdır.

---

## 1. Amaç ve ilkeler

**Amaç:** Fizyoterapi, diş hekimliği ve tıp öğrencilerinin kasların origo, insersiyo, sinir ve hareket bilgisini kalıcı olarak öğrenmesi.

**İlkeler**
1. **Önce öğrenme.** Her etkinlik cevabı hafızadan çağırtır, bilgiyi aralıklarla tekrar ettirir ve benzer kasları yan yana getirerek ayırt ettirir. Mümkün olan her yerde öğrenci hareketi origo ve insersiyodan kendisi çıkarır.
2. **Elle yazmak merkezde.** Cevabı üretmek, tercihen de elle yazmak (kâğıt, defter ya da ekranda kalem) her turun parçasıdır (Bölüm 6).
3. **Sıkmasın.** Varsayılan oynanış kısa ve karışık turlardır: kart, eşleştirme, bulmaca, şekil, yazma ve hız turu aynı turda karışık gelir (Bölüm 5).
4. **Tamamen ücretsiz.** Öğrenciden ücret alınmaz, kayıt istenmez, reklam gösterilmez. Ücretli servis, ücretli API ya da lisanslı görsel kullanılmaz.
5. **Kişisel veri yok.** Web sürümü hiçbir veri toplamaz. Not yalnızca Moodle'da (SCORM) tutulur.
6. **Doğru veri.** Tek ve doğrulanmış bir kas veritabanı kullanılır; ana kaynak Gray's Anatomy'nin 43. baskısıdır. Kaynaklar çeliştiğinde Gray's 43 doğru kabul edilir; istisnalar Bölüm 15.1'dedir. Mert Ocak onaylamadan hiçbir kayıt yayına girmez.
7. **Herkes kullanabilsin.** Sitenin erişilebilirlik çıtası geçerlidir: axe taraması temiz, tam klavye kullanımı, 390 ve 320 piksel genişlik, açık ve koyu tema. Sürükle-bırakın her yerde dokun-seç karşılığı vardır.
8. **Önce geri bildirim, sonra not.** Amaç öğretmektir. Öğrenci her hatasında doğrusunu ve kısa açıklamasını görür, sonra hatasını kendisi düzeltir; bu, notlanan turda da geçerlidir. Not ikinci plandadır ama hakkaniyetlidir: bilen ve hatasını düzelten kazanır, hızlı geçen tam not alamaz (Bölüm 7).

---

## 2. Kitle ve senaryolar

**Kitleler**
- **Fizyoterapi ve sağlık bilimleri:** Üst ve alt ekstremite, gövde, kök değerleri.
- **Tıp:** Tüm bölgeler.
- **Diş hekimliği:** Baş-boyun kasları: çiğneme, mimik, supra- ve infrahyoid kaslar, dil, damak, yutak.
- **Pilot:** Üst ve alt ekstremite. Baş-boyun seti sonra eklenir.

**Ortamlar**
- **Web:** mertocak.com'da herkese açık. Arayüz Türkçe ve İngilizce.
- **Moodle:** Üniversite derslerinin öğrenme yönetim sistemi. Ödevler SCORM paketi olarak yüklenir; ilk deneme Mert Ocak'ın seçeceği bir pilot derste yapılır.

Moodle paketlerinde arayüz dili ve cevap dili paket ayarıyla seçilir.

**Senaryolar**
- **A. Serbest çalışma:** Öğrenci siteye girer, bir set seçer (örneğin "Rotator manşet", "Ön kol ön bölmesi") ve 10 dakikalık karışık bir tur oynar. İlerlemesi tarayıcısında kalır.
- **B. Ödev:** Mert Ocak Moodle'a "Ödev 1: Omuz ve kol kasları" SCORM paketini yükler. Öğrenci paketi Moodle'dan açar, çalışma turlarını ve defter turunu yapar, ardından kontrol turunu çözer. Puan Moodle not defterine düşer. Hoca etkileşim raporunu Excel'e indirip analiz sayfasında açar.
- **C. Kâğıt:** Öğrenci ya da hoca setin çalışma kâğıdını (boş kas tablosu, bulmaca) yazdırır. Kâğıt elle doldurulur ve cevap anahtarıyla kontrol edilir.

---

## 3. İki dağıtım, tek motor

| | Web sürümü | SCORM paketi |
|---|---|---|
| Adres | mertocak.com/araclar/kaslar/ | Moodle'da SCORM etkinliği |
| Kimlik | Yok | Moodle hesabı |
| İlerleme | Tarayıcıda (`localStorage`) | Moodle'da (`cmi.suspend_data`) |
| Not | Yok | Ödev notu not defterine düşer (Bölüm 7) |
| Ayrıntılı cevaplar | Tutulmaz | Moodle etkileşim raporunda |
| İçerik | Tüm setler | Her paket bir ödev seti |

- Aynı kod iki ortamda da çalışır. Açılışta üst çerçevelerde SCORM API'si (`window.API`) aranır. Bulunursa `ORTAM = "scorm"`, bulunamazsa `ORTAM = "web"` olur.
- SCORM sürümü 1.2'dir. Moodle SCORM 1.2'yi tam olarak destekler; SCORM 2004 desteği yarımdır ve artık geliştirilmemektedir.
- SCORM paketi dışarıya hiçbir istek yapmaz: dış font, analiz aracı ya da CDN yoktur. Moodle, bir paketin kullanıcının adını okuyabildiğini belirtir; bu bilgi paket içinde kullanılmaz ve hiçbir yere gönderilmez.

---

## 4. Soru biçimleri

Her biçim hem web'de hem SCORM'da çalışır. "Notlanır" sütunu, biçimin kontrol turunda otomatik puanlanıp puanlanamayacağını gösterir.

| Kod | Ad | Ne yapar | El yazısı | Notlanır |
|---|---|---|---|---|
| K1 | Kart | Ön yüzde kas ve istenen bilgi yer alır. Öğrenci önce cevabı yazar, sonra kartı çevirip kendini değerlendirir (Bilmedim / Zorlandım / Bildim). | Cevap önce deftere ya da ekrandaki karalama alanına yazılır | Hayır |
| K2 | Dört Kutu | Kas adı ortadadır. Öğrenci doğru kartları Origo, İnsersiyo, Sinir ve Hareket kutularına yerleştirir. Çeldiriciler aynı bölmeden ya da pleksustan gelir. | Yok | Evet (her kutu 1/4) |
| K3 | Kim Bu Kas? | İpuçları sırayla açılır: hareket, sinir, insersiyo, origo. Kas adı yazılır ya da seçilir. | Yazma seçeneği var | Evet (1 / 0,75 / 0,5 / 0,25) |
| K4 | Yaz | Tek bir bilgi sorulur ("m. supraspinatus · sinir?") ve cevap yazılır. | Klavyeyle ya da tablette kalemle | Evet |
| K5 | Şekil | (a) Görselde işaretli kas hangisi? (b) "Origosuna dokun": öğrenci görsel üzerindeki doğru bölgeye dokunur. | Yok | Evet |
| K6 | Mini Bulmaca | 5–7 kelimelik çapraz bulmaca. İpucu biçimi "nervus … / tanım" şeklindedir. | Harf harf yazılır | Evet (doğru kelime oranı) |
| K7 | Kural ve İstisna | Önce kural sorulur ("Ön kol ön bölmesi → ?"), sonra istisna ("Bu kurala uymayan kas?"). | Yok | Evet |
| K8 | Hareketi Türet | Origo, insersiyo ve kasın çaprazladığı eklem verilir; öğrenci hareketleri seçer. | Yok | Evet (kısmi) |
| K9 | Hareketten Kasa | "Kalça fleksiyonu yapan kasları seç" gibi sorular. Ana hareket ettirici ve yardımcı kas ayrımı yapılır. | Yok | Evet (kısmi) |
| K10 | Hız Turu | 60 saniyelik hızlı çoktan seçmeli sorular. Art arda doğru cevaplarda puan katlanır. | Yok | Hayır (tur sonu bonusu) |
| K11 | Defter Turu | 4–5 kas sırayla gelir. Öğrenci her kasın dört bilgisini defterine yazar (kas başına 60–90 saniye). Sonra doğru cevaplar gösterilir ve öğrenci kendi kâğıdını işaretler. | Tamamen elle | Hayır (ödevde tamamlanma şartı olabilir) |

**Ayrıntılar**
- **K1:** Karalama alanı bir metin kutusudur (klavye ya da kalemle yazılır); isteğe bağlı olarak kalemle çizim alanı açılır. Kendini değerlendirme kutuları etkiler: "Bildim" bir üst kutu, "Zorlandım" aynı kutu, "Bilmedim" birinci kutu.
- **K2:** Önce kart, sonra kutu seçilir (dokun-seç). Sürükle-bırak isteğe bağlıdır. Her kutu ayrı bir etkileşim olarak kaydedilir. Her alanın değerleri tek kartta toplanır; dört doğru kartın yanında her alan için bir çeldirici kart bulunur.
- **K3:** Cevap seçeneklerden seçilir ya da yazılır; kasın bilgileri üst kutulardaysa yazma kipi açılır. Öğrenci kipi değiştirebilir.
- **K4:** Hareket, eklemle birlikte sorulur ("m. rectus femoris · diz · hareket?"); böylece "fleksiyon" gibi tek başına belirsiz cevaplar önlenir. Serbest metne uygun olmayan hareketler (örneğin "diz kilidini açma") yazdırılmaz.
- **Çeldiriciler:** Aynı bölge ya da bölmeden, aynı pleksustan ya da kaydın `karistirilan` alanından seçilir. Saçma çeldirici kullanılmaz. Bir soruda iki doğru cevap olabilecek seçenek bulunmaz; veri denetimi bunu kontrol eder.
- **K3, K4 ve K6:** Cevap denetimi Bölüm 8.4'teki kurallara göre yapılır.
- **Türkçe ekler:** Soru şablonları ek almayan biçimde yazılır ("m. supraspinatus · sinir?", "Sinir · m. supraspinatus"). Böylece Latince adlara ek getirirken çıkacak ünlü uyumu sorunları baştan önlenir.
- **K5:** Görseller ve bölgeleri `gorseller.js` dosyasında tanımlanır. v1 için az sayıda görsel yeterlidir.
- **K6 bulmaca üreticisi:** Kelimeleri basit bir yerleştirmeyle çapraz dizer; yerleşmeyen kelime atlanır. Çok kelimeli terimlerde bulmacaya ayırt edici kelime girer ("n. suprascapularis" → SUPRASCAPULARIS). Bu kelime gerekirse kayıttaki `bulmaca` alanıyla belirlenir.
  - İpuçları ek almayan biçimde yazılır: sinir için "nervus … · m. supraspinatus · sinir", kas için "musculus … · insersiyo: … · omuz eklemi: abduksiyon".
  - İpuçları birbirini ele vermez: adı bir sinir ipucunda geçen kas cevap olmaz; kasının adını taşıyan sinirler (örneğin n. musculi piriformis) bulmacaya girmez.
  - Izgara en çok 13 sütundur; telefonda kutular küçülür.
- **K10:** Atlanabilir. Art arda her iki doğru cevapta kat bir artar (en çok ×4). Kutuları ve tur puanını etkilemez.

**v2 biçimleri**
- **Sinir Lezyonu modu:** Sinir ve lezyon düzeyi seçilince felç olan kaslar, kaybolan hareket ve klinik bulgu gösterilir. Örnekler: düşük el, scapula alata, Trendelenburg bulgusu, düşük ayak; diş hekimliği için m. pterygoideus lateralis felcinde ağız açılırken çenenin felçli tarafa kayması. Ters yönde de çalışır: bulgudan sinire gidilir.
- **Günün Kası:** Herkes aynı gizli kası tahmin eder. Her tahminde bölge, bölme, sinir, kök değeri (↑↓) ve eklem karşılaştırılır.
- **Boyama:** Öğrenci kemik taslağında origoyu kırmızıya, insersiyoyu maviye boyar. Puan, maske karşılaştırmasıyla hesaplanır.
- **Sınıfta canlı yarışma.**

---

## 5. Karışık tur

Varsayılan oynanış "Tur"dur. Öğrenci isterse tek bir biçim de seçebilir.

**Tur kuralları**
- Bir tur 8–12 dakika sürer ve 6–8 bölümden oluşur.
- Aynı biçim art arda en çok iki kez gelir.
- Her turda en az bir el yazısı bölümü (K1, K4 ya da K11), bir görsel bölümü (K5, görsel varsa), bir bulmaca (K6) ve hız turu bitişi (K10) bulunur.

**Örnek tur**

| Sıra | Bölüm | Adet |
|---|---|---|
| 0 | Yeni kaslar: turda ilk kez gelen kasın kartı (okunur, puanlanmaz) | en çok 3 |
| 1 | Isınma: Kart (önce defterine yaz) | 4 |
| 2 | Dört Kutu | 2 |
| 3 | Kim Bu Kas? | 2 |
| 4 | Şekil (Aşama 3) | 2 |
| 5 | Kural ve İstisna | 1 kural (varsa istisnasıyla) |
| 6 | Mini Bulmaca | 1 |
| 7 | Yaz | 4 |
| 8 | Hız Turu | 60 sn |
| 9 | Düzeltme (hata varsa) | yanlış ve hızlı geçilen sorular |

**Kas ve bilgi seçimi**
- Her kasın dört bilgisi ayrı bir "bilgi kartı"dır (kas × alan). Bir öğrenci siniri bilip insersiyoyu bilmiyorsa ona yalnızca insersiyo sık gelir.
- Tekrar planlayıcı v1'de Leitner sistemidir (5 kutu). Yanlış cevap bilgiyi 1. kutuya indirir, doğru cevap bir üst kutuya çıkarır. Web'de kutu aralıkları 1, 2, 4, 8 ve 16 gündür. SCORM'da ödev birkaç güne sığdığı için kutular tur sayısıyla ilerler.
- Bir tur, tekrar zamanı gelmiş bilgilerden (öncelikli) ve yeni bilgilerden oluşur. Yeni bilgilerin oranı en çok %30'dur.
  - Uygulama: Tur 12 "odak bilgi" seçer. Yeterli tekrar varsa 8 tekrar ve 4 yeni bilgi (bir yeni kas) alınır; tekrar yetmiyorsa (örneğin ilk turlarda) boşluk yeni bilgilerle dolar. Yeni bilgiler kas kas açılır.
  - **Yeni kaslar (tanışma):** Dört bilgisi de yeni olan kasların kartı turun başında gösterilir. Böylece tur, az önce okunan bilgiyi hatırlatarak ilerler (Aşama 1'de eklendi).
  - "Yaz" soruları önce üst kutulardaki bilgilerden seçilir; yoksa turun başında kartta görülen bilgiler yazdırılır.
  - Bir bilgi bir turda en çok bir kutu yükselir; yanlış cevap her zaman birinci kutuya indirir. "Kim Bu Kas?" ve Hız Turu kutuları değiştirmez.
- Benzer kaslar aynı turda gelir; böylece öğrenci onları ayırt etmeyi öğrenir. Örnekler: m. flexor digitorum superficialis ile profundus, mm. gemelli.
- **Zorluk merdiveni:** Bir bilgi doğru bildikçe biçim zorlaşır (seçme → eşleştirme → yazma); yanlışta bir basamak iner.

**Motivasyon** (sade tutulur ve kapatılabilir)
- **Tur sonu özeti:** Kaç bilginin bir üst kutuya çıktığı ve hangi kasların karıştırıldığı.
- **Vücut haritası:** Bölgeler ustalık oranına göre renklenir.
- **Kas koleksiyonu:** Dört bilgisi de 4. kutuya ulaşan kasın kartı "toplanır".
- **Seri:** Üst üste çalışılan günler (yalnızca web'de).
- **Ceza yok.** Yanlış cevaptan sonra doğru cevap, kısa bir açıklama, varsa hafıza kancası ve "sık karıştırılan" uyarısı gösterilir. Örnek: "m. obturatorius internus'un siniri n. obturatorius değil, n. musculi obturatorii interni". Bilinen yanılgılarda kayıttaki hedefli dönüş cümlesi gösterilir (`yanilgilar` alanı, Bölüm 8.2). Dönüş cümleleri ders malzemesine gönderme yapmaz.
- **Düzeltme bölümü.** Yanlış cevaplanan sorular turun sonunda yeniden gelir; öğrenci hatasını kendisi düzeltir. Dönüş ekranındaki "Devam" düğmesi kısa bir süre sonra etkinleşir; böylece dönüş okunmadan geçilemez.
  - Aynı bilgi düzeltmede bir kez sorulur; hem seçmeli hem yazmalı soruda yanlış yapıldıysa yazmalı soru gelir.
  - Dört Kutu'da yanlış kutular tek tek seçmeli soru olarak, bulmacada yanlış kelimeler yazma sorusu olarak gelir.
  - Kartta "Bilmedim" denen bilgi, aynı turda yazdırılmayacaksa düzeltmede seçmeli soru olarak gelir.

---

## 6. El yazısı

El yazısı üç katmanda yer alır:

1. **Kâğıt.** Her set için tarayıcının yazdırma özelliğiyle basılan A4 çalışma kâğıtları (ek kütüphane gerekmez):
   - boş kas tablosu (kas, origo, insersiyo, sinir, hareket; istenirse bazı hücreler dolu gelir),
   - bulmaca ve ayrı sayfada cevap anahtarı,
   - kural ve istisna boşluk doldurma,
   - v2: kemik taslağında origo ve insersiyo işaretleme.

   Kâğıdın altında atıf satırı (Bölüm 9), web sürümünün adresi ve bir karekod bulunur. Karekod sayfada üretilir, dış servis kullanılmaz.
2. **Defter.** K11 Defter Turu ve K1 Kart'ın "önce yaz" adımı. Zamanlayıcı yazmak için süre tanır; ardından cevap gösterilir ve öğrenci kendi yazdığını işaretler.
3. **Ekranda kalem.** Yazma kutuları standart metin alanıdır. iPad'de Apple Pencil (Scribble) ve Android tabletlerde kalemle yazılan metin işletim sistemi tarafından yazıya çevrilir; telefonda Gboard'un el yazısı klavyesi kullanılabilir. Bunun için ek kod gerekmez; kutularda yalnızca `autocapitalize="off"`, `autocorrect="off"` ve `spellcheck="false"` ayarlanmalıdır. Scribble'ın dil desteği sınırlı olabilir; ancak Latince terimlerde Türkçe karakter bulunmadığından İngilizce tanıma da iş görür. K1 ve K11'de isteğe bağlı bir karalama alanı (canvas) da olur. Bu alanda yazı tanıma yoktur; öğrenci yazar ve cevapla karşılaştırır.

**Ödevde:** Notu kontrol turu belirler ve bu tur otomatik puanlanır. Defter Turu tamamlanma şartı olarak konabilir; bu şart öğrencinin dürüstlüğüne dayanır. Hoca isterse kâğıdın fotoğrafını ayrı bir Moodle ödevine yükletip elle notlar.

**Gerekçe:** Cevabı hafızadan üretmek tek başına öğrenmeyi güçlendirir; el yazısı buna motor kodlamayı ekler. 2024 tarihli bir EEG çalışmasında dijital kalemle el yazısı, klavyeyle yazmaya göre çok daha yaygın bir beyin bağlantısallığı gösterdi (Van der Weel ve Van der Meer, Front Psychol 2024; doi:10.3389/fpsyg.2023.1219945).

---

## 7. Puanlama ve Moodle not akışı

- Bir SCORM paketi bir ödevdir ve iki bölümden oluşur:
  - **Çalışma:** Karışık turlar ve Defter Turu. Sınırsızdır, notlanmaz.
  - **Kontrol:** Ödevi kapatan tur. Varsayılan olarak havuzdan rastgele seçilen 20 sorudan oluşur ve yalnızca otomatik puanlanan biçimleri (K2–K9) içerir.
- **Önce geri bildirim.** Kontrol turunda da her cevaptan sonra doğru cevap ve kısa açıklama gösterilir; bilinen yanılgılarda hedefli dönüş cümlesi çıkar.
- **Öğrenci hatasını kendisi düzeltir.** Yanlış cevaplanan her soru, turun sonundaki düzeltme bölümünde yeniden gelir. Düzeltme bölümü bitmeden tur kapanmaz ve not yazılmaz. Tur sonunda hata özeti verilir: yanlışlar, doğruları ve ilgili kasa dönüş bağlantısı.
- **Not hakkaniyetlidir ve ikinci plandadır** (karar: 25 Kasım 2026). Ödevi bitirmek tek başına not getirmez. Kontrol turunda her soru şöyle puanlanır:
  - İlk cevapta doğru: 1 puan.
  - İlk cevapta yanlış, düzeltmede doğru: 0,5 puan (`duzeltmePuani`).
  - Düzeltmede de yanlış: 0 puan; doğru cevap gösterilir.
  - **Hızlı geçiş:** Soruyu okumaya yetmeyecek kadar kısa sürede verilen cevap (`hizEsigi`; Bölüm 15.2) puan almaz ve düzeltme bölümünde yeniden sorulur. Böylece hızlı hızlı geçen öğrenci tam not alamaz.
  - Not = toplanan puan / soru sayısı × 100.
- Notun dersteki ağırlığını hoca Moodle not defterinde belirler.
- **Kontrol turunun açılma koşulu** (paket ayarı, varsayılan olarak açık): En az 2 çalışma turu ve 1 Defter Turu tamamlanmış olmalıdır.
- **Önerilen Moodle ayarı:** Sınırsız deneme ve "En yüksek not". Öğrenci ustalaşana kadar dener; böylece not öğrenmeyi ödüllendirir.
- **Geçme eşiği** paket ayarıdır (varsayılan 70). `lesson_status` buna göre `passed` ya da `failed` olur.
- **Yazım hatası:** Kontrol turunda küçük bir yazım hatası yarım puan alır ve doğru yazım gösterilir (varsayılan, paket ayarıyla değişir).
- **Çalışma turları** varsayılan olarak etkileşim kaydı üretmez (`calismaEtkilesimleri: false`). Yalnızca kontrol turu kaydedilir.
- **Güvenlik notu:** SCORM puanı tarayıcıda hesaplandığı için bilgili bir öğrenci değiştirebilir. Bu yüzden ödev ve formatif değerlendirme için uygundur, sınav için değil.
- **Web sürümünde tur puanı:** Aynı kurallar çalışma turunda da uygulanır ve tur sonunda "tur puanı" olarak gösterilir; hiçbir yere kaydedilmez. Puana K2, K3, K4, K6 ve K7 girer; Kart, Hız Turu ve tanışma kartları girmez. Web'de küçük yazım hatası tam puan alır.

### 7.1 SCORM 1.2 alanları

| Alan | Kullanım |
|---|---|
| `LMSInitialize`, `LMSFinish` | Açılış ve kapanışta; sayfa kapanırken de (`pagehide`) çağrılır |
| `cmi.core.lesson_status` | Açılışta `incomplete`; kontrol turu düzeltme bölümüyle birlikte bitince `passed` ya da `failed` |
| `cmi.core.score.raw`, `.min` (0), `.max` (100) | Kontrol turu notu (düzeltme ve hızlı geçiş kurallarıyla) |
| `cmi.core.session_time` | Oturum süresi, `HHHH:MM:SS.SS` biçiminde |
| `cmi.core.exit` | Kontrol turu bitmeden çıkılırsa `suspend` |
| `cmi.suspend_data` | Leitner kutuları ve sayaçlar, sıkıştırılmış olarak; en çok 4096 karakter |
| `cmi.interactions.n.id` | `kasId.alan` biçiminde (örnek: `supraspinatus.sinir`); yalnızca harf, rakam, nokta ve alt çizgi |
| `cmi.interactions.n.type` | `choice`, `fill-in` ya da `matching` |
| `cmi.interactions.n.student_response` ve `.correct_responses.0.pattern` | Öğrencinin cevabı ve doğru cevap; kısa kimliklerle, SCORM 1.2 uzunluk sınırları içinde |
| `cmi.interactions.n.result` | `correct` ya da `wrong`; kısmi puanda ondalık değer (örnek: `0.75`) |
| `cmi.interactions.n.latency` | Cevap süresi |
| `LMSCommit` | Her bölümün sonunda |

### 7.2 Moodle etkinlik ayarları (öneri)

Etiket adları Moodle sürümüne ve dil paketine göre değişebilir.

- Etkinlik ekle → SCORM paketi → ZIP dosyasını yükle.
- **Not:** Not verme yöntemi "En yüksek not", maksimum not 100.
- **Denemeler:** Sınırsız; deneme notlandırma "En yüksek deneme".
- **Görünüm:** "Geçerli pencere", genişlik %100, yükseklik yaklaşık 700 piksel. Mobilde kaydırma sorunu olursa "Yeni pencere" seçilir.
- Öğrenci görünümü "Öğrenci rolüne geç" ile denenir.
- Moodle mobil uygulamasının kendi SCORM oynatıcısı da kullanılabilir.

---

## 8. Veri modeli

### 8.1 Dosyalar
- `veri/kaslar.js`: kaslar
- `veri/sinirler.js`: sinirler, kök değerleri ve pleksuslar (çeldirici havuzu)
- `veri/kurallar.js`: kurallar ve istisnalar
- `veri/setler.js`: setler (bölge, bölme, kitle, ders)
- `veri/gorseller.js`: görseller, lisanslar ve K5 bölgeleri
- `veri/terimler.js`: kısaltmalar ve eş anlamlılar

### 8.2 Kas kaydı (örnek)

```js
{
  id: "supraspinatus",
  ad: { la: "Musculus supraspinatus", kisa: "m. supraspinatus", tr: "", en: "Supraspinatus" }, // tr: varsa Türkçe ad
  bolge: "ust-ekstremite", altBolge: "omuz", bolme: "skapulohumeral",
  setler: ["rotator-manset", "omuz"],
  kitle: ["dis", "fzt", "tip"],
  origo:     [ { la: "fossa supraspinata", en: "supraspinous fossa", kemik: "scapula" } ],
  insersiyo: [ { la: "tuberculum majus humeri", en: "greater tubercle of humerus", kemik: "humerus", not: "üst faset" } ],
  sinir:     [ { id: "n_suprascapularis", kok: "C5–C6" } ],
  hareket: [
    { eklem: "omuz", hareket: "abduksiyon", rol: "baslatici", not: "ilk 15°" },
    { eklem: "omuz", hareket: "stabilizasyon", rol: "ana", not: "rotator manşet; caput humeri'yi cavitas glenoidalis'te tutar" }
  ],
  kabul: { origo: ["supraspinous fossa"] },      // ek kabul edilen yazımlar
  bulmaca: { sinir: "SUPRASCAPULARIS" },         // isteğe bağlı
  karistirilan: ["infraspinatus"],
  kurallar: ["rotator-manset"],
  klinik: "Rotator manşet yırtıklarında en sık etkilenen kas.",
  kanca: "SİTS: supraspinatus, infraspinatus, teres minor, subscapularis.",
  gorseller: ["gray-202"],
  kaynak: [ { eser: "Gray's Anatomy, 43. baskı (2026)", sayfa: "" } ],
  yanilgilar: [],                                // bilinen yanılgılar: çeldirici ve hedefli dönüş (isteğe bağlı; aşağıda)
  farklar: "",                                   // kaynaklar arası anlaşmazlık notu
  dogrulandi: false, dogrulayan: "", tarih: "",
  dogrulamaTuru: ""                              // "tek-tek" | "toplu" (Bölüm 8.5)
}
```

`rol` değerleri: `ana`, `yardimci`, `baslatici`, `stabilizator`.

`yanilgilar` girdisi (örnek, m. obturatorius internus):

```js
{ alan: "sinir", yanlis: "n. obturatorius", sinir: "n_obturatorius",
  donus: "Adı benzese de m. obturatorius internus'u n. obturatorius uyarmaz; siniri plexus sacralis'ten gelen n. musculi obturatorii interni'dir. n. obturatorius m. obturatorius externus'u uyarır." }
```

- `alan`: `origo`, `insersiyo`, `sinir` ya da `hareket`.
- `yanlis`: sık verilen yanlış cevap. Yapılandırılmış hali isteğe bağlıdır (`sinir`, `kok`, `eklem` + `hareket`, `la`); böylece aynı girdi çeldirici olarak da kullanılır.
- `donus`: öğrenciye gösterilecek kısa düzeltici cümle; kendi cümlemizle yazılır.

### 8.3 Sinir kaydı (örnek)

```js
{ id: "n_suprascapularis", la: "n. suprascapularis", tam: "nervus suprascapularis",
  en: "suprascapular nerve", kok: "C5–C6", pleksus: "brachialis", koken: "truncus superior" }
```

### 8.4 Cevap denetimi (K3, K4, K6)
- Cevap küçük harfe çevrilir; Türkçe karakterler sadeleştirilir (ı→i, İ→i, ş→s, ğ→g, ü→u, ö→o, ç→c); noktalama ve fazla boşluk atılır.
- Kısaltmalar açılır: m.→musculus, mm.→musculi, n.→nervus, nn.→nervi, r.→ramus, lig.→ligamentum, proc.→processus. Liste `terimler.js` dosyasındadır. Belirsiz kısaltmalar açılmaz, ilgili kaydın kabul listesine yazılır.
- **Kabul edilenler:** Latince ad, kayıttaki `kabul` listesi ve paket dili İngilizce ise İngilizce ad.
- **Yazım toleransı** (Levenshtein): 8 harfe kadar olan kelimelerde 1, daha uzunlarda 2 harf. Tolerans içindeki cevap doğru sayılır ama doğru yazım gösterilir; kontrol turunda yarım puan alır (paket ayarı).
- **Çok parçalı bilgiler** (örneğin birkaç origo): K4 tek parça sorar ("origolarından birini yaz") ve herhangi birini kabul eder. Parçaların tamamı K2'de sorulur.
- **Uygulama ayrıntıları (Aşama 1):**
  - Yazım eşlemeleri: j/i (majus = maius), ae ve oe/e, ph/f, Roma rakamı/rakam (I = 1), peroneus = fibularis. Çekim eki farkı (humerus/humeri, quadratus/quadrati) yazım farkı sayılır.
  - Yazım toleransı yalnız başka bir terimin kendisi olmayan kelimelere uygulanır: "metacarpi" bir terim olduğu için "metatarsi" yerine kabul edilmez; "minor", "major" yerine kabul edilmez.
  - **Kısa cevap:** Parantez içi açıklamalar ve kemik adı yazılmak zorunda değildir. Eksik yazılan cevap, yalnız tek bir terimi gösteriyorsa kabul edilir ("tuberculum majus" kabul; "n. gluteus", "m. biceps", "facies posterior" kabul değil).
  - **Ana sinir:** Doğru cevap adlandırılmış bir dalsa (r. profundus n. ulnaris, r. recurrens n. mediani, n. interosseus antebrachii anterior ya da posterior), ana sinirin adı (n. ulnaris, n. medianus, n. radialis) doğru sayılır ve dönüşte "daha kesin cevap" olarak dalın adı gösterilir. Tersi geçerli değildir. n. fibularis profundus yerine n. fibularis communis ya da n. plantaris yerine n. tibialis kabul edilmez.
  - **Hareket:** Hareket adları Türkçe, İngilizce ve Latince yazımlarıyla tanınır (iç rotasyon = medial rotasyon = internal rotation). Cevapta kasın o eklemde yapmadığı bir hareket geçiyorsa cevap yanlıştır.
  - **Bilinen yanılgı:** Yazılan yanlış cevap kayıttaki `yanilgilar` girdisine uyuyorsa hedefli dönüş cümlesi gösterilir. Yapılandırılmış yanılgılar seçmeli sorularda öncelikli çeldiricidir.

### 8.5 Doğrulama iş akışı
1. **Kaynak:** Her kayıt Gray's Anatomy 43. baskıdaki karşılığına dayanır.
2. **Yazım kuralı:** Kayıtlar kısa ve kendi cümlelerimizle yazılır. Kitaptan cümle, tablo ya da görsel kopyalanmaz; her kayda bilginin alındığı sayfa numarası yazılır. Sayfa bulunamazsa bölüm başlığı yazılır.
3. **Onay:** Sette yalnızca `dogrulandi: true` olan kayıtlar görünür. Kayıtları Mert Ocak onaylar. Onaydan sonra bir kaydın anatomik içeriği yalnız onun açık onayıyla değişir; değişen kayıtta `tarih` güncellenir.
4. **Farklar:** Kaynaklar arasındaki anlaşmazlıklar ve varyasyonlar `farklar` alanına yazılır. Gerekirse iki cevap da kabul edilir ve öğrenciye not olarak gösterilir.
5. **Çelişkide karar kuralı (25 Kasım 2026):** Gray's 43 doğru kabul edilir. Tek istisna abduksiyon evreleridir; burada klasik öğreti kullanılır: 0–15° m. supraspinatus, 15–90° m. deltoideus, 90° üstü m. trapezius ve m. serratus anterior. Gray's 43'ün farklı anlatımı `farklar` alanında durur.
6. **Onay türleri:** Tek tek incelenen kayıtlar `dogrulamaTuru: "tek-tek"`, yukarıdaki kuralla topluca kabul edilenler `"toplu"` olarak işaretlidir.
7. **Yanılgılar:** Öğrencinin öğrenmiş olabileceği bilinen yanlışlar `yanilgilar` alanına yazılır (yanlış cevap ve düzeltici dönüş). Dönüş cümleleri ders malzemesine gönderme yapmaz.
8. **Yeni kayıt** (ileride başka bölgeler eklenirken): Taslak kayıt `dogrulandi: false` ile eklenir ve Mert Ocak onaylayana kadar araçta görünmez.

---

## 9. Lisans ve görseller

### 9.1 Lisans (soru kartlarındaki gibi)
- **Lisans metni:**
  - TR: "© 2026 Mert Ocak. Tüm hakları saklıdır. Kaynak gösterilerek, ticari olmayan eğitim amaçlı kullanılabilir."
  - EN: "© 2026 Mert Ocak. All rights reserved. May be used for non-commercial educational purposes with attribution."
- **Sayfada:**
  - `<meta name="copyright" content="© 2026 Mert Ocak. Tüm hakları saklıdır.">`
  - Alt yazıda lisans cümlesi.
  - Bir "Nasıl atıf yapılır" kutusu: "Ocak M. Oyun Tabanlı Kas Öğrenme Simülatörü [web aracı]. 2026. https://mertocak.com/araclar/kaslar/". DOI alınırsa eklenir.
- **Soru kartlarındaki koruma:**
  - Kart alanlarında "mertocak.com" filigranı.
  - `kopya: "yumusak"` ayarı: kopyalanan metnin sonuna atıf satırı eklenir. Atıf satırı: "© 2026 Mert Ocak · Oyun Tabanlı Kas Öğrenme Simülatörü · mertocak.com/araclar/kaslar · Tüm hakları saklıdır."
  - `"siki"` kullanılmaz, çünkü çalışma kâğıtlarının yazdırılabilmesi gerekir.
- **Diğer yerler:**
  - Yazdırılan her sayfanın altında atıf satırı bulunur.
  - SCORM paketlerinin açılış ekranında aynı lisans ve atıf satırı yer alır.
  - README'de bir lisans bölümü bulunur.
  - `TOOLS` kartında `lic: {tr:'© Tüm hakları saklıdır', en:'© All rights reserved'}` kullanılır.
- **Üçüncü taraf parçalar kendi lisanslarını korur:**
  - yazı tipleri: SIL OFL 1.1, lisans dosyalarıyla birlikte,
  - ts-fsrs kullanılırsa: MIT, lisans metniyle birlikte,
  - Gray's (1918) levhaları: kamu malı; kaynağı belirtilir.

### 9.2 Görseller
**Kullanılabilir kaynaklar**
- Mert Ocak'ın kendi çizimleri ve Baş-Boyun Anatomi Atlası modellerinden alınan görüntüler.
- **Gray's Anatomy 20. ABD baskısı (1918) levhaları.** Wikimedia Commons'ta kamu malı olarak yer alırlar. Aralarında kemik üzerinde kas yapışma yerlerini gösteren levhalar da var (örnek: skapula için Gray202 ve Gray203, ayak kemikleri için Gray268). Her dosyanın Commons sayfasındaki lisans etiketi `gorseller.js`'e yazılır. "ABD dışında kamu malı olmayabilir" uyarısı taşıyan dosyalar kullanılmadan önce Mert Ocak'a sorulur.

**Kullanılmayacaklar**
- Gray's 43 ve diğer güncel atlasların görselleri (telifli).
- UW Kas Atlası (telifli).
- Z-Anatomy: CC BY-SA lisansının "aynı lisansla paylaş" şartı, aracın "tüm hakları saklıdır" lisansıyla uyuşmaz.
- Yapay zekâ ile üretilmiş anatomik görseller (doğruluk riski).

**Her görsel kaydında bulunanlar:** dosya adı, kaynak adresi, yazar, lisans, atıf metni ve K5 bölgeleri (görsel koordinatlarında SVG çokgen).

---

## 10. Teknik mimari

- **Teknoloji:** Sade HTML, CSS ve JavaScript; framework yok. Mevcut araçlarla aynı yaklaşım ve aynı Türkçe adlandırma (`AYAR`, `KAYIT` gibi).
- **Dış istek yok.** Yazı tipleri web'de siteden gelir. SCORM paketinde Bricolage Grotesque ve Atkinson Hyperlegible dosyaları, OFL lisanslarıyla birlikte pakete kopyalanır.
- **Dil:** Arayüz metinleri `L.tr` ve `L.en` içinde. Cevap dili paket ayarıdır: `la` (varsayılan) ya da `la+en`.
- **Kalıcılık:** Web'de `localStorage` anahtarı `kas-ogrenme:v1`'dir; veri bozuksa araç sıfırdan başlar. SCORM'da ilerleme `cmi.suspend_data`'da tutulur. İsteğe bağlı olarak web'de ilerleme bir dosyaya aktarılıp geri yüklenebilir.
- **Dosya düzeni:** `index.html` arayüzü ve motoru içerir. Veri, soru kartlarındaki gibi `veri/*.js` dosyalarından `?v=` sürüm parametresiyle yüklenir. `index.html` kaynak parçalarından derlenir (10.1 ve 10.2).
- **SCORM derlemesi (Aşama 2):** `node _kaynak/kaslar/scorm/build.mjs` komutu `odevler.json`'daki her ödev için bir `_kaynak/kaslar/scorm/dist/<odev-id>.zip` üretir. ZIP'in içinde `imsmanifest.xml`, `index.html`, `veri`, `gorsel`, `fonts` ve `scorm12.js` bulunur. npm bağımlılığı yoktur; ZIP için macOS'taki `zip` komutu ya da küçük bir ZIP yazıcısı kullanılır. `dist/` klasörü depoya girmez.
- **Test ortamı:** `_kaynak/kaslar/scorm/test.html` sahte bir LMS'tir (`window.API`). Paketin tüm çağrılarını kaydedip ekranda gösterir ve Moodle'a yüklemeden önce kullanılır.

**Ödev tanımı örneği** (`odevler.json`)

```json
{
  "id": "ust-omuz-kol-1",
  "baslik": { "tr": "Ödev 1: Omuz ve kol kasları", "en": "Assignment 1: Shoulder and arm muscles" },
  "set": ["omuz", "kol"],
  "dil": "tr",
  "cevapDili": ["la"],
  "kontrolSoru": 20,
  "duzeltmePuani": 0.5,
  "gecme": 70,
  "kosul": { "calismaTuru": 2, "defterTuru": 1 },
  "yazimYarimPuan": true,
  "calismaEtkilesimleri": false
}
```

### 10.1 Dosya yapısı

Yayınlanan dosyalar `araclar/kaslar/` altındadır. Derleme, sınama ve belge dosyaları `_kaynak/kaslar/` altındadır; adı `_` ile başlayan klasörler siteye çıkmaz.

```
araclar/kaslar/           YAYINLANIR
  index.html              web sürümü (arayüz + motor); kaynak parçalarından derlenir, elle düzenlenmez
  veri/                   kaslar.js, sinirler.js, kurallar.js, setler.js, gorseller.js, terimler.js
  thumb.jpg, og.jpg       1200×640 kart görseli ve 1200×630 paylaşım görseli
  README.md               kullanım, lisans, atıflar
  gorsel/                 (Aşama 3) K5 görselleri
  analiz/index.html       (Aşama 3) Moodle etkileşim raporu analizi (yerel çalışır, noindex)

_kaynak/kaslar/           YAYINLANMAZ
  kaynak/                 01-bas.html, 02-govde.html, 03-dil.js, 04-motor.js, 05-bicimler.js, 06-ekranlar.js
  derle.py                parçaları index.html'e derler (--denetle: ikisi aynı mı diye bakar)
  karekod.txt             çalışma kâğıdındaki karekodun modül matrisi
  test/                   sınamalar; hepsi.sh hepsini çalıştırır
  scorm/                  (Aşama 2, öneri) scorm12.js, imsmanifest.sablon.xml, test.html, build.mjs, odevler.json, dist/
  DURUM.md                devir teslim defteri
  PROJE.md                bu belge
```

### 10.2 Kaynak parçaları

`index.html` şu sırayla birleştirilir: `01-bas.html`, `02-govde.html`, veri dosyalarının `<script>` etiketleri, sonra tek bir `<script>` içinde `03`–`06`.

| Parça | İçerik |
|---|---|
| `01-bas.html` | `<head>`: meta ve paylaşım etiketleri, JSON-LD ve bütün CSS (açık ve koyu tema, yazdırma kuralları). Yazı tipi ve filigran yer tutucuları derlemede dolar. |
| `02-govde.html` | Sayfa iskeleti: üst çubuk, ekran kapsayıcıları, alt yazı. |
| `03-dil.js` | `AYAR` (sürüm, `localStorage` anahtarı, adres, atıf satırları, kutu aralıkları, yeni bilgi oranı, hız eşikleri, düzeltme puanı) ve arayüz metinleri `L.tr`, `L.en`. |
| `04-motor.js` | Veri yükleme, metin yardımcıları, cevap denetimi (8.4), değerler, kalıcılık ve Leitner, soru kurucular, bulmaca üreticisi (K6), tur kurucu. |
| `05-bicimler.js` | Ortak çizim yardımcıları; seçmeli soru (K7, hız turu ve düzeltme soruları), tanışma kartı, K1, K2, K3, K4, K6, K10. |
| `06-ekranlar.js` | Tur akışı, tur sonu özeti, ekran geçişi ve dil, ana ekran, çalışma kâğıtları, hakkında, telif ve kopya koruması, açılış. |

Her parçada bölümler `/* ====… Bölüm adı */` başlıklarıyla ayrılır; aranan yer bu başlıklardan bulunur.

### 10.3 Adres seçenekleri ve sınama kancası

- `?dil=en` arayüzü İngilizce açar.
- `?sinama=1` motoru `window.KAS_SINAMA` altında dışa açar; sınamalar motoru bu nesne üzerinden çağırır. Normal kullanımda bu nesne yoktur.

---

## 11. Analiz (hoca paneli)

- **Ana panel Moodle'dır:** Temel rapor (öğrenci, deneme, puan, durum), Grafik raporu ve Etkileşim raporu. Etkileşim raporu öğrenci cevaplarını ve doğru cevapları gösterir; ODS, Excel ya da metin olarak indirilebilir.
- **Ek analiz sayfası (`analiz/index.html`):** Mert Ocak indirdiği etkileşim raporunu bu sayfada açar. Dosya tarayıcıda işlenir ve hiçbir yere gönderilmez. Sayfa şunları gösterir:
  - kas × alan hata ısı haritası,
  - en sık verilen yanlış cevaplar (örnek: "m. obturatorius internus → n. obturatorius"),
  - öğrenci başına ustalık oranı ve deneme sayısı,
  - CSV olarak dışa aktarma.
- Etkileşim raporunun sütun düzeni Moodle sürümüne göre değişebilir. Bu yüzden analiz sayfası gerçek bir örnek dosyaya göre yazılır: Aşama 3'te Mert Ocak bir örnek indirir. Öğrenci adı içermeyen bir test dersi tercih edilir. Örnek rapor depoya girmez; yerelde `_ozel/` klasöründe durur.

---

## 12. Site entegrasyonu

**Durum (29 Kasım 2026):** Yapıldı. Ana sayfaya kart eklendi, bölüm başlığındaki kısa metin güncellendi, `sitemap.xml` girdisi ile kart ve paylaşım görselleri (`thumb.jpg`, `og.jpg`) eklendi, sayfadaki `noindex` kaldırıldı. `robots.txt`'te yapay zekâ tarayıcılarına `araclar/kaslar/` kapalıdır. Aşağıdaki metin başvuru için durur.

- `TOOLS` dizisine Türkçe ve İngilizce bir kart eklenir:
  - `tp`: "Oyun tabanlı simülatör · beta · 2026" / "Game-based simulator · beta · 2026"
  - `tr`: "Oyun Tabanlı Kas Öğrenme Simülatörü" / `en`: "Game-Based Muscle Learning Simulator"
  - `d` (taslak):
    - TR: "Üst ve alt ekstremite kaslarının origo, insersiyo, sinir ve hareketlerini kart, eşleştirme, bulmaca, şekil ve yazma turlarıyla öğretir. Çalışma kâğıtları yazdırılabilir."
    - EN: "Teaches the origin, insertion, innervation and action of upper and lower limb muscles through mixed rounds of cards, matching, crosswords, images and writing. Printable worksheets. Interface in Turkish and English."
  - `go`: "Simülatörü aç" / "Open the simulator"
  - `url: '/araclar/kaslar/'`
  - `img: '/araclar/kaslar/thumb.jpg'`
  - `lic`: soru kartlarındaki gibi (Bölüm 9.1)
- SCORM paketleri sitede indirilebilir yapılırsa açıklamaya "Moodle için SCORM paketleri" eklenir.
- **Diğer eklemeler:** `sitemap.xml` girdisi, sayfada atıf kutusu ve ana sayfadaki `#araclar` bölümüne geri bağlantı.
- "Etkileşimli araçlar" bölümündeki kicker metni ("Simülatör · Soru kartları · Ücretsiz") yeni aracı da kapsayacak şekilde güncellenir (örnek: "Simülatörler · Soru kartları · Ücretsiz").
- Baş-boyun seti eklendiğinde kas kayıtlarından Baş-Boyun Anatomi Atlası'ndaki (atlas.mertocak.com) ilgili sayfalara çapraz bağlantı verilir.

---

## 13. Aşamalar ve kabul ölçütleri

### Aşama 0: Veri (üst ve alt ekstremite)
- **Yapılanlar:** Üst ve alt ekstremite kasları şemaya uygun kayıtlara dönüştürüldü; her kas Gray's 43 ile karşılaştırıldı.
- **Kabul:**
  - Şema denetimi geçer: zorunlu alanlar dolu, her sinir kimliği `sinirler.js`'de tanımlı, çift kayıt yok.
  - Her kaydın Gray's 43'ten sayfa numaralı bir kaynağı var.
- **Durum (25 Kasım 2026):** Tamamlandı. 102 kas, 42 sinir, 19 kural ve 26 set; şema denetimi geçti; bütün kayıtlar onaylı. Moore ile karşılaştırma yapılmadı.

### Aşama 1: Motor ve web sürümü
- **Yapılacaklar:**
  - K1, K2, K3, K4, K6, K7 ve K10 biçimleri.
  - Karışık tur ve Leitner tekrarı.
  - Yanlış cevapta geri bildirim: doğru cevap, kısa açıklama, hafıza kancası, "sık karıştırılan" uyarısı ve varsa `yanilgilar` dönüşü.
  - Düzeltme bölümü: yanlış cevaplanan sorular tur sonunda yeniden gelir.
  - Tur sonu özeti ve vücut haritası (basit SVG).
  - Çalışma kâğıtları (boş tablo; bulmaca ve cevap anahtarı).
  - Lisans, filigran ve kopya koruması (Bölüm 9.1).
- **Kabul:**
  - Üst ve alt ekstremite setleriyle uçtan uca bir tur oynanır.
  - Türkçe ve İngilizce, açık ve koyu tema, 390 ve 320 piksel genişlikte sorunsuz.
  - Tur baştan sona klavyeyle oynanabilir.
  - axe taramasında 0 ihlal; konsolda hata yok.
  - Yazdırılan kâğıtlar A4'te düzgün ve atıf satırını içeriyor.
  - Kopyalanan metne atıf satırı ekleniyor.
  - iPad'de yazma kutusuna Apple Pencil ile yazılabilir.
- **Durum (26 Kasım 2026):** Yazıldı, sınandı ve yayınlandı (adres mertocak.com/araclar/kaslar/).
  - Uçtan uca turlar 26 setin hepsinde, iki dilde, üç genişlikte ve iki temada yalnız klavyeyle oynandı; axe taraması ve konsol temiz, dış istek yok.
  - Çalışma kâğıtları A4 PDF olarak basıldı; her sayfada atıf satırı, adres ve karekod var.
  - Apple Pencil cihazda denenemedi: yazı kutuları standart metin alanıdır ve gerekli üç ayarı taşır; Mert Ocak iPad'de deneyecek.
  - Şartnameye göre eklenenler: "Yeni kaslar" tanışma bölümü, K4'te hareketin eklemle sorulması, cevap denetimi ayrıntıları (Bölüm 8.4).

### Aşama 2: SCORM
- **Ön kontrol (Mert Ocak, bu aşamadan önce):** Pilot dersin Moodle'ında derse "SCORM paketi" etkinliği eklenebiliyor mu, yükleme sınırı kaç MB? Pilot dersin dili Türkçe mi, İngilizce mi? Cevaplar gelene kadar 15.2'deki varsayılanlarla ilerlenir.
- **Yapılacaklar:** `scorm12.js`, kontrol turu (her cevapta geri bildirim, düzeltme bölümü, hızlı geçiş denetimi ve tur sonu hata özetiyle), etkileşim kaydı, `build.mjs`, `odevler.json` ve `scorm/test.html`.
- **Kabul:**
  - Test sayfasında tüm alanlar beklendiği gibi yazılıyor.
  - `suspend_data` hiçbir senaryoda 4096 karakteri aşmıyor.
  - Pilot Moodle'da gizli bir test etkinliğinde puan not defterine düşüyor ve etkileşim raporunda `kasId.alan` kimlikleri görünüyor (bu adımı Mert Ocak yapar).
  - Tarayıcının ağ sekmesinde dış istek yok.
  - Paket iPad Safari, Android Chrome ve masaüstü tarayıcılarda çalışıyor.
- **Not:** Kontrol turunun açılma koşulundaki Defter Turu (K11) Aşama 3'tedir; o gelene kadar `kosul.defterTuru` 0 sayılır (15.2).

### Aşama 3: Görsel, defter ve analiz
- **Yapılacaklar:** K5 (seçilmiş Gray's 1918 levhaları ve Mert Ocak'ın görselleriyle), K11 Defter Turu, K8, K9 ve analiz sayfası.
- **Kabul:**
  - Her görselin lisans ve atıf bilgisi görünüyor.
  - Analiz sayfası örnek raporu doğru okuyor.

### Aşama 4: Yayın
- **Durum (29 Kasım 2026):** Site entegrasyonu yapıldı (Bölüm 12). Araç ana sayfada ve `sitemap.xml`'dedir.
- **Sonraki yayınlar:** Çalışma dalındaki değişiklikler yalnızca Mert Ocak "yayınla" dediğinde `main`'e alınır (kökteki `AGENTS.md`, 3.5) ve yayından sonra canlı sitede doğrulanır.

### Sonra (v2)
- Baş-boyun seti (diş hekimliği) ve gövde kasları.
- Sinir Lezyonu modu, Günün Kası ve Boyama.
- Web'de gün bazlı planlama için FSRS (ts-fsrs, MIT lisanslı).
- Sınıfta canlı yarışma.

---

## 14. Araştırma (isteğe bağlı)

Bu bölüm açık sürümde yer almaz.

---

## 15. Kararlar

### 15.1 Verilen kararlar

| Konu | Karar | Kaynak |
|---|---|---|
| Ad | Oyun Tabanlı Kas Öğrenme Simülatörü (OTKÖS) | Mert Ocak, 25 Kasım 2026 |
| Lisans | Tüm hakları saklıdır; kaynak gösterilerek kullanılabilir; soru kartlarındaki gibi | Mert Ocak, 25 Kasım 2026 |
| Ana kaynak kitap | Gray's Anatomy: The Anatomical Basis of Clinical Practice, 43. baskı (2026) | Mert Ocak, 25 Kasım 2026 |
| Pilot set | Üst ve alt ekstremite | Mert Ocak, 25 Kasım 2026 |
| Pilot ortam | Moodle; pilot dersi Mert Ocak seçer | Mert Ocak, 25 Kasım 2026 |
| Not | Moodle SCORM ile ödev notu | Mert Ocak, 25 Kasım 2026 |
| Elle yazma ve karışık biçimler | Her turda elle yazma; kart, bulmaca ve şekil karışık | Mert Ocak, 25 Kasım 2026 |
| Ücret | Tamamen ücretsiz | Mert Ocak, 25 Kasım 2026 |
| Kaynak çatışması | Gray's 43 doğru kabul edilir. Tek istisna abduksiyon evreleri: klasik öğreti (0–15° m. supraspinatus, 15–90° m. deltoideus, 90° üstü m. trapezius ve m. serratus anterior) | Mert Ocak, 25 Kasım 2026 |
| Aşama 0 onayı | 25 kayıt tek tek incelendi; kalanlar "Gray's 43 esas" kararıyla toplu kabul edildi; güncellenen ve bekleyen kayıtlar da onaylandı | Mert Ocak, 25 Kasım 2026 |
| Geri bildirim | Öğrenci her hatasında doğrusunu ve açıklamasını görür, notlanan turda da; hatasını kendisi düzeltir. Önemli olan öğretmek | Mert Ocak, 25 Kasım 2026 |
| Not yöntemi | Hakkaniyetli not: doğruluğa dayanır; ödevi bitirmek tek başına not getirmez; düzeltilen hata kısmi puan alır; hızlı geçen tam not alamaz. Not ikinci plandadır | Mert Ocak, 25 Kasım 2026 |
| Adres | `/araclar/kaslar/` (önceki öneri `/araclar/kas-ogrenme/` idi) | Mert Ocak, 26 Kasım 2026 |
| İnceleme yayını | Araç depoya yüklenir ve mertocak.com/araclar/kaslar/ adresinde yayınlanır; meslektaşlara bağlantıyla gösterilir. Şimdilik ana sayfaya eklenmez | Mert Ocak, 26 Kasım 2026 |
| Ana sayfa | Araç ana sayfaya ve `sitemap.xml`'e eklendi; `noindex` kaldırıldı | 29 Kasım 2026 (depo geçmişi) |
| Çalışma düzeni | Birden çok yapay zekâ aracı sırayla çalışır. Kurallar kökteki `AGENTS.md`'dedir; ortak dal `kaslar-calisma`'dır; `main`'e yalnız "yayınla" denince geçilir | Mert Ocak, 18 Aralık 2026 |

### 15.2 Açık kalanlar (varsayılanlarıyla)

| Konu | Varsayılan | Not |
|---|---|---|
| Kısaltmanın sitede kullanımı | Sitede tam ad; OTKÖS makale ve sunumlarda | |
| Lisans cümlesindeki "ticari olmayan" ifadesi | Var | Claude'un eklemesi; Mert Ocak istemezse çıkarılır |
| Pilot dersin dili | Türkçe arayüz, Latince cevap | Ders İngilizceyse İngilizce arayüz ve Latince ya da İngilizce cevap; Aşama 2'den önce belli olmalı |
| Pilot Moodle'da SCORM yetkisi ve yükleme sınırı | Mert Ocak kontrol edecek | Aşama 2'den önce |
| Kontrol turunda yazım hatası | Yarım puan | |
| Kontrol turunun açılma koşulu | 2 çalışma turu ve 1 Defter Turu | |
| Düzeltme puanı (`duzeltmePuani`) | 0,5 | İlk cevapta yanlış, düzeltmede doğru verilen cevabın puanı |
| Hız eşiği (`hizEsigi`) | Seçmeli sorularda 2 sn, eşleştirmede 4 sn, yazmada 3 sn | Bu sürenin altındaki cevap hızlı geçiş sayılır; pilotta gerçek sürelere bakılıp ayarlanır. Web sürümünde de uygulanır; düzeltme bölümünde ve Hız Turu'nda uygulanmaz |
| Yazılı cevapta ana sinir | Kabul edilir, kesin ad gösterilir | Örnek: m. adductor pollicis için "n. ulnaris". Mert Ocak istemezse kapatılır (Bölüm 8.4) |
| "Yeni kaslar" tanışma bölümü | Açık | İlk kez gelen kasın kartı tur başında okunur; istenmezse kaldırılır |
| İngilizce arayüzde terimler | İngilizce ad gösterilir; Latince ve İngilizce cevap kabul edilir | Notlar, hafıza kancaları ve yanılgı dönüşleri şimdilik yalnız Türkçedir |
| SCORM paketleri sitede indirilebilsin mi? | Pilottan sonra karar verilecek | Lisans, başka hocaların kaynak göstererek kullanmasına izin veriyor |
| Zenodo DOI | Pilottan sonra | Atıf için kalıcı künye |
| Arayüz dili | Türkçe ve İngilizce | |
| Kontrol turu koşulunda Defter Turu | K11 gelene kadar 0 | K11 Aşama 3'tedir. Aşama 2 paketlerinde `kosul.defterTuru` 0 sayılır; Mert Ocak isterse K11 öne alınır |
| SCORM derleme dosyalarının yeri | `_kaynak/kaslar/scorm/` | Siteye çıkmamaları için (Bölüm 10.1) |

---

## Ek C. Kaynaklar

- Gray's Anatomy: The Anatomical Basis of Clinical Practice, 43. baskı (2026). Verinin ana kaynağıdır.
- Moodle Docs, "Using SCORM" (raporlar ve etkileşim raporu): https://docs.moodle.org/en/mod/scorm/report
- Moodle Docs, "SCORM FAQ" (SCORM 1.2 desteği, SCORM 2004, not verme yöntemi): https://docs.moodle.org/en/SCORM_FAQ
- SCORM `suspend_data` sınırları (SCORM 1.2 için 4096 karakter): https://userapps.support.sap.com/sap/support/knowledge/en/2506449
- Apple, "Enter text with Scribble on iPad": https://support.apple.com/en-lb/guide/ipad/enter-text-with-scribble-ipad355ab2a7/17.0/ipados
- Google, Gboard ile el yazısı: https://support.google.com/gboard/answer/9108773
- Van der Weel FR, Van der Meer ALH. Handwriting but not typewriting leads to widespread brain connectivity. Front Psychol. 2024;14:1219945. https://doi.org/10.3389/fpsyg.2023.1219945
- Gray's Anatomy (1918) levha örneği (skapula, kas yapışma yerleri): https://commons.wikimedia.org/wiki/File:Gray202.png
- ts-fsrs (v2 için): https://github.com/open-spaced-repetition/ts-fsrs

---

## Sürüm notu

- **Açık sürüm 1.0 (18 Aralık 2026):** Şartname 0.7'den türetildi; özel bölümler alınmadı. Eklenenler: dosya yapısı (10.1), kaynak parçaları (10.2), sınama kancası (10.3), 29 Kasım 2026 yayın durumu (12 ve 13) ve iki açık soru (15.2).
