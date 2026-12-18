#!/bin/bash
# Toplu uçtan uca sınama: her set bir kez, iki dil, üç genişlik, iki tema dönüşümlü; ayrıca tek biçim kipleri.
cd "$(dirname "$0")"
mkdir -p cikti
CIKTI=cikti/toplu-sonuc.txt
: > $CIKTI
setler=(omuz-kusagi omuz rotator-manset kol on-kol-on on-kol-arka el tenar hipotenar kalca kalca-dis-rotatorlar iliopsoas uyluk-on quadriceps uyluk-medial uyluk-arka diz bacak-on bacak-lateral bacak-arka ayak ayak-sirti ayak-plantar-1 ayak-plantar-2 ayak-plantar-3 ayak-plantar-4)
gen=(1100 390 320); renk=(light dark); dil=(tr en)
i=0
for s in "${setler[@]}"; do
  g=${gen[$((i % 3))]}; r=${renk[$((i % 2))]}; d=${dil[$(((i / 2) % 2))]}
  node oyna.js "{\"gen\":$g,\"yuk\":800,\"dil\":\"$d\",\"renk\":\"$r\",\"setler\":[\"$s\"],\"yanlis\":$((2 + i % 3)),\"hizSn\":3}" >> $CIKTI 2>&1
  i=$((i + 1))
done
for b in K1 K2 K3 K4 K6 K7 K10; do
  node oyna.js "{\"gen\":390,\"yuk\":800,\"dil\":\"tr\",\"renk\":\"light\",\"setler\":[\"uyluk-arka\",\"bacak-arka\"],\"bicim\":\"$b\",\"yanlis\":2,\"hizSn\":3}" >> $CIKTI 2>&1
  node oyna.js "{\"gen\":1100,\"yuk\":800,\"dil\":\"en\",\"renk\":\"dark\",\"setler\":[\"el\"],\"bicim\":\"$b\",\"yanlis\":3,\"hizSn\":3}" >> $CIKTI 2>&1
done
node oyna.js '{"gen":1100,"yuk":800,"dil":"tr","renk":"dark","setler":["omuz-kusagi","omuz","kol","on-kol-on","on-kol-arka","el"],"yanlis":4,"hizSn":3}' >> $CIKTI 2>&1
node oyna.js '{"gen":390,"yuk":800,"dil":"en","renk":"light","setler":["kalca","uyluk-on","uyluk-medial","uyluk-arka","bacak-on","bacak-lateral","bacak-arka","ayak"],"yanlis":4,"hizSn":3}' >> $CIKTI 2>&1
echo "BİTTİ" >> $CIKTI
