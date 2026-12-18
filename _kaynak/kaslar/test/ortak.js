// Sınamaların ortak ayarları: sayfanın adresi, çıktı klasörü ve axe-core'un yolu.
// Sunucuyu hepsi.sh başlatır. Tek bir sınamayı elle çalıştırmak için önce depo kökünde
//   python3 -m http.server 8765 --bind 127.0.0.1
// komutunu başlat; başka bir kapı kullanacaksan KAS_KOK=http://127.0.0.1:<kapı>/ ver.
const path = require('path');
const fs = require('fs');

const KOK = process.env.KAS_KOK || 'http://127.0.0.1:8765/';
const CIKTI = path.join(__dirname, 'cikti'); // ekran görüntüleri ve PDF'ler; depoya girmez (.gitignore)
['ekran', 'yazdir'].forEach(a => fs.mkdirSync(path.join(CIKTI, a), { recursive: true }));

module.exports = {
  KOK,
  CIKTI,
  get AXE() { return require.resolve('axe-core/axe.min.js'); }
};
