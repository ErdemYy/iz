# İZ — PHASE 01: PREMIUM VISUAL FOUNDATION TESLİM RAPORU

**Tarih:** 8 Aralık 2026  
**Durum:** `ACCEPTED / CLOSED`  
**Kullanıcı Onayı:** *"Tamamdır, inceledim, beğendim, aynısı."* (8 Aralık 2026)

---

## 1. Tamamlanan Ekranlar

1. **Ana Sayfa (`HomeScreen.tsx`):**
   - Sol üstte `İz` marka başlığı, sağ üstte yumuşak köşeli açık renkli squircle `+` butonu ve iki satırlı açıklama metni.
   - Merkezde yatay dokunmatik kaydırılabilir (pointer/touch swipe) koleksiyon kartı vitrini (carousel), sağ ve soldan kısmen görünen komşu kart kenarları, sol üst buzlu cam kategori rozeti, sol altta başlık + iz sayısı (`6 İz`), sağ altta dairesel ok butonu.
   - Kart altında 3 noktalı sayfa göstergesi ve en altta yazısız, ikon tabanlı yüzen (floating pill) navigasyon.
2. **Koleksiyon Detayı (`CollectionDetailScreen.tsx`):**
   - Ekran genişliğini kaplayan Kapadokya kapak fotoğrafı, sol üstte geri (`<`) ve sağ üstte üç nokta (`•••`) kontrolleri.
   - Fotoğrafın alt kenarında sayfa arka planına (`#FAF8F8`) yumuşak, kesintisiz geçiş ve geçiş sınırında sıcak cam efektli kategori rozeti.
   - `Seyahatler` başlığı, `6 İz` sayacı ve ince minimal ilerleme çizgisi.
   - Üzerinde metin, rozet veya ikon bulunmayan iki sütunlu (iPad'de üç sütunlu) yuvarlatılmış fotoğraf galerisi (Galata Kulesi, Akdeniz kıyıları, Kapadokya vadileri, Karlı dağlar ve kaydırma ile erişilen ek anılar).
   - Sağ alt köşede yüzen beyaz squircle `+` butonu. Referanstaki gibi bu ekranda ana alt navigasyon gizlenmiştir.
3. **Yeni İz (`NewIzModal.tsx`):**
   - Sol üstte kapatma (`✕`) butonu ve ortalanmış `Yeni İz` başlığı.
   - Yumuşak bulanık dağ şafağı atmosferine sahip fotoğraf seçme alanı, ortalanmış çerçeveli manzara ikonu ve `Fotoğraf Ekle` etiketi; gerçek dosya seçimi ve anlık fotoğraf önizlemesi.
   - Yuvarlatılmış `Başlık` metin girişi ve takvim ikonlu `Tarih` seçim alanı.
   - Alanlar boşken pasif (`#D3D2DA`), fotoğraf + başlık + tarih girildiğinde aktif (`#1C1C1E`) duruma geçen pill biçimli `Kaydet` butonu.
4. **Koleksiyonlar & Profil (`CollectionsScreen.tsx`, `ProfileScreen.tsx`):**
   - Ana navigasyondaki diğer iki sekme için referans tasarım sisteminden türetilen, istatistik veya karmaşık menü barındırmayan minimal görsel prototipler.

---

## 2. Referans Görsele Uygunluk Değerlendirmesi

`References/İz_ Hayatın Koleksiyonları.png` görseli yakınlaştırılarak renk, oran, tipografi, köşe yarıçapı ve gölge düzeyinde incelenmiş; geliştirme sonrasında alınan ekran görüntüleriyle yan yana karşılaştırılmıştır:

- **Renk Paleti & Açık Tema:** Sıcak porselen arka plan (`#F7F5F4` / `#FAF8F8`), form alanı yüzeyi (`#F2EEEF`), pasif buton tonu (`#D3D2DA`) ve aktif sekme sıcak krem vurgusu referanstan örneklenerek birebir uygulanmıştır.
- **Kart ve Buton Geometrisi:** Üst ve alt `+` butonları ile kategori rozetlerinde referanstaki yumuşak köşeli *squircle* formu; kart içi yönlendirme okunda tam daire; alt navigasyon ve `Kaydet` butonunda *pill* formu korunmuştur.
- **Sistem Çerçevesi Ayrımı:** Referans sunumundaki telefon kasaları, sahte `9:41` durum çubuğu, sinyal/pil ikonları ve alt tanıtım şeridi gerçek arayüze dahil edilmemiş; yalnızca gerçek uygulama içeriği HTML, CSS ve React bileşenleriyle inşa edilmiştir.
- **Kapsam Sadakati:** Referansta bulunmayan hiçbir istatistik, grafik, banner, rozet, koyu tema anahtarı veya ek form alanı eklenmemiştir.

---

## 3. Kullanılan Teknolojiler

- **React 19.1** & **TypeScript 5.8**
- **Vite 6** (`@vitejs/plugin-react`)
- **Tailwind CSS 4** (`@tailwindcss/vite`) + özel CSS değişkenleri ve cam yüzeyi sınıfları (`src/index.css`)
- **Motion 12** (`motion/react` — yay tabanlı doğal kart, sekme ve modal geçişleri; `prefers-reduced-motion` desteği)
- **Özel Çizim SVG İkon Bileşenleri** (`src/components/Icons.tsx` — referanstaki dağ, yıldız, kitap, ev, katmanlar, profil, takvim ve fotoğraf çerçevesi ikonlarıyla uyumlu)
- **PWA Altyapısı** (`public/manifest.webmanifest`, `public/sw.js`, özel SVG ve 180/192/512 PNG uygulama ikonları)

---

## 4. Görsel Varlıkların Kaynakları

Görsel üretim servisinde anlık sunucu kapasite sınırı (`503 MODEL_CAPACITY_EXHAUSTED`) nedeniyle, şartnamenin 8. maddesindeki yedek kural doğrultusunda açık lisanslı (CC0 / Unsplash Arşivi ve Creative Commons Wikimedia Commons) yüksek çözünürlüklü gerçek fotoğraflar temin edilmiş; yerel olarak kırpılmış, referansın pastel gün doğumu/gün batımı renk atmosferine uyarlanmış ve `public/images/` altında optimize edilerek saklanmıştır:

- `public/images/hero-seyahatler.jpg` — Dağ sırtında gün batımına bakan sırt çantalı gezgin (`One mountain hiker under the sunset`, Wikimedia Commons, CC BY-SA 4.0)
- `public/images/hero-kapadokya.jpg` — Kapadokya gün doğumunda sıcak hava balonları (`Hot air balloon ride at sunrise in Cappadocia`, Wikimedia Commons, CC BY-SA 3.0)
- `public/images/iz-galata.jpg` — Galata Kulesi ve tarihi İstanbul çatıları (`Istanbul asv2020-02 img48 Galata Tower`, A.Savin, Wikimedia Commons, FAL / Özgür Sanat Lisansı)
- `public/images/iz-akdeniz.jpg` — Akdeniz turkuaz koy ve kayalık yamaçlar (`Kelebekler Vadisi (1)`, Wikimedia Commons, CC BY 2.0)
- `public/images/iz-kapadokya-vadisi.jpg` — Kapadokya vadileri üzerinde sabah balonları (`Hot air balloons over valleys near Göreme, Cappadocia at dawn 2`, Wikimedia Commons, CC BY-SA 4.0)
- `public/images/iz-karli-daglar.jpg` — Karlı zirve ve çam ağaçları (`White mountain with wooded slopes (Unsplash)`, Wikimedia Commons, CC0)
- `public/images/iz-kaputas-sahil.jpg` — Turkuaz Kaputaş sahili (`Kaputas Beach`, Wikimedia Commons, CC BY-SA 3.0)
- `public/images/iz-kackar-sis.jpg` — Sisli dağ sırtları (`Alone in the unspoilt wilderness (Unsplash)`, Wikimedia Commons, CC0)
- `public/images/cover-deneyimler.jpg` — Peri bacaları ve balonlar (`Hot air balloons over valleys near Göreme 5`, Wikimedia Commons, CC BY-SA 4.0)
- `public/images/cover-kitaplar.jpg` — İstanbul gün batımı ufku (`Galata Tower Sunset Golden Horn View Istanbul`, Wikimedia Commons, CC BY 4.0)
- `public/images/new-iz-backdrop.jpg` — Yumuşak bulanık şafak/dağ atmosferi (`Sunrise hiking views (Unsplash)` tabanlı yerel atmosferik kompozisyon, CC0)

Dış URL bağlantısı veya kırık/placeholder görsel bulunmamaktadır. `References/` klasöründeki orijinal referans dosyasına dokunulmamıştır.

---

## 5. Test Sonuçları

- **TypeScript Kontrolü (`npm run typecheck`):** Başarılı (`0` hata).
- **Production Derlemesi (`npm run build`):** Başarılı (`tsc -b && vite build`, `dist/` çıktısı üretildi, Türkçe `İz` klasör yolu sorunsuz doğrulandı).
- **Etkileşim Testleri (Playwright + Chromium/Edge):**
  - Ana Sayfa dokunmatik/pointer yatay carousel sürükleme geçişi: **Başarılı**
  - Sayfa göstergesi ve koleksiyon detayına geçiş / geri dönüş: **Başarılı**
  - Alt yüzen navigasyon ile `Ana Sayfa`, `Koleksiyonlar`, `Profil` geçişleri: **Başarılı**
  - `Yeni İz` açılış/kapanış, boşken `Kaydet` pasifliği, fotoğraf yükleme + başlık + tarih seçimi sonrası `Kaydet` aktifleşmesi: **Başarılı**
  - Kırık görsel kontrolü (`naturalWidth > 0`): **Tüm ekranlarda 0 kırık görsel**
- **Responsive Boyut Kontrolleri (Yatay taşma ve yerleşim doğrulaması):**
  - `375 × 812` — Başarılı
  - `390 × 844` — Başarılı
  - `393 × 852` — Başarılı
  - `430 × 932` — Başarılı
  - `768 × 1024` — Başarılı
  - `820 × 1180` — Başarılı
  - `1024 × 1366` — Başarılı

---

## 6. Ekran Görüntülerinin Konumları

Tüm doğrulama ekran görüntüleri `docs/reports/evidence/phase-01/` klasörüne kaydedilmiştir:

- `docs/reports/evidence/phase-01/01-home.png` (Ana Sayfa — `390 × 844`)
- `docs/reports/evidence/phase-01/02-home-carousel.png` (Ana Sayfa Carousel Kaydırma — `390 × 844`)
- `docs/reports/evidence/phase-01/03-collection-detail.png` (Koleksiyon Detayı — `390 × 844`)
- `docs/reports/evidence/phase-01/04-new-iz.png` (Yeni İz Boş / Pasif Durum — `390 × 844`)
- `docs/reports/evidence/phase-01/05-new-iz-active.png` (Yeni İz Dolu / Aktif Durum — `390 × 844`)
- `docs/reports/evidence/phase-01/06-collections.png` (Koleksiyonlar Sekmesi — `390 × 844`)
- `docs/reports/evidence/phase-01/07-profile.png` (Profil Sekmesi — `390 × 844`)
- `docs/reports/evidence/phase-01/08-ipad-home.png` (iPad Ana Sayfa — `820 × 1180`)
- `docs/reports/evidence/phase-01/09-ipad-collection-detail.png` (iPad Koleksiyon Detayı — `820 × 1180`)

---

## 7. Yerel Erişim Adresi

Yerel Vite geliştirme sunucusu aktif olarak çalışmaktadır:

- **Yerel Adres:** `http://localhost:5173/`

---

## 8. Bilinen Eksiklikler ve Sınırlamalar

1. **Gerçek Fiziksel Cihaz / Safari Testi:** Geliştirme ortamı Windows üzerinde çalıştığından fiziksel bir Apple iPhone, Apple iPad veya gerçek iOS Safari üzerinde donanım testi yapılamamıştır; doğrulamalar Playwright dokunmatik ve retina (`2x`) viewport emülasyonu ile gerçekleştirilmiştir.
2. **Geçici Bellek İçi Veri (Phase 01 Kapsamı):** Şartname gereği kalıcı veri saklama bu fazın kapsamı dışındadır. `Yeni İz` ekranından eklenen kayıtlar oturum boyunca uygulama durumunda görünür, sayfa yenilendiğinde başlangıç demo verilerine döner.
3. **Koleksiyonlar ve Profil Ekranları:** Referans görselde ayrıntılı olarak yer almadıkları için bu fazda tasarım sistemine sadık minimal görsel prototipler olarak tutulmuştur; sonraki fazlarda detaylandırılacaktır.

---

## 9. Kullanıcı Manuel Kabul Kontrol Listesi

- [ ] `http://localhost:5173/` adresinde Ana Sayfa açık, ferah ve referans görseldeki sol ekranla uyumlu mu?
- [ ] Ana Sayfa koleksiyon kartı sağa/sola kaydırıldığında komşu koleksiyonlara yumuşak geçiş yapıyor mu?
- [ ] `Seyahatler` kartına dokunulduğunda Kapadokya kapaklı Koleksiyon Detayı ekranı referanstaki orta ekranla uyumlu biçimde açılıyor mu?
- [ ] Koleksiyon Detayı ve Ana Sayfadaki `+` butonları `Yeni İz` ekranını yumuşak biçimde açıyor mu?
- [ ] `Yeni İz` ekranında fotoğraf seçme, başlık yazma ve tarih seçme sonrasında `Kaydet` butonu aktif hale gelip listeye yeni iz ekliyor mu?
- [ ] Alt yüzen navigasyondaki `Ana Sayfa`, `Koleksiyonlar` ve `Profil` geçişleri akıcı çalışıyor mu?
- [ ] iPhone / iPad Safari üzerinden (aynı yerel ağda) açıldığında ve Ana Ekrana eklendiğinde safe-area boşlukları ve uygulama ikonu beklenen görünümü veriyor mu?
