#!/bin/bash
# Kas Öğrenme Simülatörü: derleme denetimi ve bütün sınamalar, tek komut.
#
#   bash _kaynak/kaslar/test/hepsi.sh        hızlı takım (yaklaşık 2 dakika); her devirden önce
#   bash _kaynak/kaslar/test/hepsi.sh tam    hızlı takım + 42 uçtan uca tur (yaklaşık 15 dakika); yayından önce
#
# Çıkış kodu 0 = hepsi geçti. Ayrıntılı çıktılar test/cikti/ altına yazılır (depoya girmez).
# Gerekenler: python3, node 18+, Playwright ve Chromium. Eksik paketleri bu betik kurmayı dener.
#
# Sınamalar:
#   derleme       index.html kaynak parçalarıyla aynı mı (derle.py --denetle)
#   motor         cevap denetimi, her iki dilde bütün seçmeli sorular, 26 setin tur ve bulmacaları
#   davranis      puanlama, hızlı geçiş, düzeltme bölümü, Leitner, kalıcılık, karekod, dokunma, dil değişimi
#   dayaniklilik  eksik veri, onaysız kayıt, kapalı localStorage
#   sade          "göstergeleri gizle" ayarı
#   kagit         çalışma kâğıtları, hakkında ekranı, kopya koruması; üç genişlikte axe ve taşma
#   tur-…         yalnız klavyeyle baştan sona tur (oyna.js); axe, taşma, dış istek ve konsol temiz olmalı
#   toplu-sonuc   (yalnız "tam") toplu.sh: her set bir kez, iki dil, üç genişlik, iki tema, tek biçim kipleri
# duman.js bir sınama değildir; tek bir ekranın görüntüsünü almak için yardımcıdır.
set -u
cd "$(dirname "$0")"
DEPO="$(cd ../../.. && pwd)"
KIP="${1:-hizli}"
mkdir -p cikti
KALAN=0
SONUC=()

isaretle() { # isaretle <ad> <0 = geçti>
  if [ "$2" -eq 0 ]; then SONUC+=("✓ $1"); else SONUC+=("✗ $1   (ayrıntı: _kaynak/kaslar/test/cikti/$1.txt)"); KALAN=$((KALAN + 1)); fi
}
kos() { # kos <ad> <komut…>: çıktıyı cikti/<ad>.txt dosyasına yazar
  local ad="$1"; shift
  echo "• $ad"
  "$@" > "cikti/$ad.txt" 2>&1
}
var() { grep -q -E "$2" "cikti/$1.txt"; }
say() { grep -c -E "$2" "cikti/$1.txt"; }

# 1. Derleme denetimi
kos derleme python3 ../derle.py --denetle; isaretle derleme $?
sed 's/^/  /' cikti/derleme.txt

# 2. Sınama paketleri
if ! node -e "require('axe-core');require('jsqr');require('pngjs')" > /dev/null 2>&1; then
  echo "• sınama paketleri kuruluyor (npm install)"
  if node -e "require('playwright')" > /dev/null 2>&1; then npm install --omit=optional --loglevel=error; else npm install --loglevel=error; fi
fi
if ! node -e "require('playwright');require('axe-core');require('jsqr');require('pngjs')" > /dev/null 2>&1; then
  echo "✗ Sınama paketleri eksik. Bu klasörde şunu çalıştır: npm install && npx playwright install chromium"
  exit 2
fi
if ! node -e "require('playwright').chromium.launch().then(t => t.close()).catch(() => process.exit(1))" > /dev/null 2>&1; then
  echo "• Chromium indiriliyor (npx playwright install chromium)"
  npx playwright install chromium || { echo "✗ Chromium kurulamadı"; exit 2; }
fi

# 3. Yerel sunucu (boş bir kapıda; başka bir kapı için KAS_KAPI ver)
KAPI="${KAS_KAPI:-$(python3 -c "import socket;s=socket.socket();s.bind(('127.0.0.1',0));print(s.getsockname()[1])")}"
export KAS_KOK="http://127.0.0.1:$KAPI/"
(cd "$DEPO" && exec python3 -m http.server "$KAPI" --bind 127.0.0.1) > cikti/sunucu.txt 2>&1 &
SUNUCU=$!
trap 'kill "$SUNUCU" 2> /dev/null' EXIT
HAZIR=1
for _ in $(seq 1 50); do
  if node -e "require('http').get(process.env.KAS_KOK + 'araclar/kaslar/', r => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"; then HAZIR=0; break; fi
  sleep 0.2
done
if [ $HAZIR -ne 0 ]; then echo "✗ Yerel sunucu açılamadı (ayrıntı: cikti/sunucu.txt)"; exit 2; fi

# 4. Sınamalar
kos motor node motor.js; K=$?
[ $K -eq 0 ] && [ "$(say motor '^başarısız: 0$')" = 2 ] && [ "$(say motor '"azSecenek":0')" = 2 ] \
  && ! var motor '"(ileriYok|k2Az)":\[[^]]' && var motor '^sayfa hataları: 0 '; isaretle motor $?

kos davranis node davranis.js; K=$?
[ $K -eq 0 ] && var davranis '^TOPLAM: [0-9]+ geçti, 0 kaldı$' && ! var davranis '^✗'; isaretle davranis $?

kos dayaniklilik node dayaniklilik.js; K=$?
[ $K -eq 0 ] && [ "$(say dayaniklilik '^✓')" = 4 ] && ! var dayaniklilik '^✗'; isaretle dayaniklilik $?

kos sade node sade.js; K=$?
[ $K -eq 0 ] && var sade '^✓' && ! var sade '^✗'; isaretle sade $?

kos kagit node kagit.js; K=$?
[ $K -eq 0 ] && [ "$(say kagit '^  axe:')" = 3 ] && [ "$(say kagit '^  axe: \{\} · taşma: \[\] · konsol: \[\]$')" = 3 ]; isaretle kagit $?

tur() { # tur <ad> <ayar>: bir uçtan uca tur
  kos "$1" node oyna.js "$2"; local k=$?
  [ $k -eq 0 ] && var "$1" '^axe ihlali: 0 ' && var "$1" '^taşma: 0 *$' && var "$1" '^dış istek: 0 · konsol hatası: 0 *$'; isaretle "$1" $?
}
tur tur-tr-390-koyu '{"gen":390,"yuk":800,"dil":"tr","renk":"dark","setler":["omuz"],"yanlis":3,"hizSn":3}'
tur tur-en-1100-acik '{"gen":1100,"yuk":800,"dil":"en","renk":"light","setler":["uyluk-arka","bacak-arka"],"yanlis":2,"hizSn":3}'
tur tur-tr-320-acik '{"gen":320,"yuk":800,"dil":"tr","renk":"light","setler":["el"],"yanlis":4,"hizSn":3}'

if [ "$KIP" = tam ]; then
  echo "• toplu-sonuc (42 uçtan uca tur; yaklaşık 12 dakika)"
  bash toplu.sh
  [ "$(say toplu-sonuc '^### ')" = 42 ] && [ "$(say toplu-sonuc '^axe ihlali: 0 ')" = 42 ] && [ "$(say toplu-sonuc '^taşma: 0 *$')" = 42 ] \
    && [ "$(say toplu-sonuc '^dış istek: 0 · konsol hatası: 0 *$')" = 42 ] && var toplu-sonuc '^BİTTİ$'; isaretle toplu-sonuc $?
fi

# 5. Sonuç
echo
echo "──────── SONUÇ ($KIP) ────────"
printf '%s\n' "${SONUC[@]}"
if [ $KALAN -eq 0 ]; then echo "HEPSİ GEÇTİ"; exit 0; fi
echo "$KALAN SINAMA KALDI"
exit 1
