# İz — Tasarım Sistemi (Design System)

Bu doküman, `References/İz_ Hayatın Koleksiyonları.png` bağlayıcı tasarım referansından piksel ve renk örneklemeleriyle türetilen görsel kuralları, bileşen ölçülerini ve etkileşim prensiplerini tanımlar.

---

## 1. Tasarım İlkeleri

1. **Yalnızca Açık Tema (Pure Light Aesthetic):** Koyu tema, neon efektler, keskin çerçeveler ve yoğun yapay geçişler kesinlikle kullanılmaz.
2. **Nefes Alan Boşluklar:** Boş alanlar doldurulması gereken yerler değil, fotoğrafları öne çıkaran görsel sessizlik alanlarıdır.
3. **Fotoğraf Önceliği:** Fotoğrafların üzerine yalnızca koleksiyon kapaklarında en alt bölgede doğal okunabilirlik gölgesi uygulanır; galeri fotoğraflarının üzerine hiçbir metin, rozet veya ikon bindirilmez.
4. **Apple Squircle Geometrisi:** Aksiyon butonları ve kategori rozetleri tam daire yerine yumuşak köşeli kare (*squircle*) formundadır; yalnızca koleksiyon kartı içindeki yönlendirme oku ve alt navigasyon çubuğu tam dairesel/pill formundadır.

---

## 2. Renk Paleti

| Token | Değer | Kullanım Alanı |
| --- | --- | --- |
| `--bg-canvas` | `#F7F5F4` | Ana uygulama zemini (sıcak porselen / krem beyazı) |
| `--bg-canvas-elevated` | `#FAF8F8` | Koleksiyon detayı içerik zemini |
| `--bg-surface` | `#FFFFFF` | Squircle artı butonları ve yükseltilmiş kart yüzeyleri |
| `--bg-field` | `#F2EEEF` | `Yeni İz` form giriş alanları arka planı |
| `--border-field` | `#E5E0E1` | Form giriş alanları ince kenarlığı |
| `--text-primary` | `#18181A` | Marka başlığı, ekran ve koleksiyon başlıkları, birincil ikonlar |
| `--text-secondary` | `#4A4849` | Alt başlık ve açıklama metinleri |
| `--text-muted` | `#666465` | İz sayaçları (`6 İz`), ikincil etiketler ve pasif ikonlar |
| `--btn-disabled` | `#D3D2DA` | `Kaydet` butonu pasif durumu |
| `--btn-active` | `#1C1C1E` | `Kaydet` butonu aktif durumu |
| Aktif Sekme Yüzeyi | `linear-gradient(180deg, #FCF9F8 0%, #F4EAE6 100%)` | Alt navigasyon aktif sekme sıcak krem vurgusu |
| İlerleme Çubuğu | Zemin `#E7E4E4` / Dolgu `#616062` | Koleksiyon detayı minimal ilerleme göstergesi |

---

## 3. Tipografi

**Font Ailesi:**
```css
-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Arial, system-ui, sans-serif;
```

| Stil | Boyut (Mobil / iPad) | Ağırlık | Harf Aralığı | Kullanım |
| --- | --- | --- | --- | --- |
| Marka Başlığı (`İz`) | `42px` / `46px` | `700 (Bold)` | `-0.032em` | Ana Sayfa sol üst marka yazısı |
| Detay Başlığı (`Seyahatler`) | `31px` / `34px` | `700 (Bold)` | `-0.026em` | Koleksiyon Detayı ana başlığı |
| Sekme Başlığı | `32px` / `36px` | `700 (Bold)` | `-0.028em` | Koleksiyonlar ve Profil başlıkları |
| Kart Başlığı (`Seyahatler`) | `25px` | `600 (Semibold)` | `-0.02em` | Ana Sayfa koleksiyon kartı başlığı |
| Modal Başlığı (`Yeni İz`) | `23px` | `700 (Bold)` | `-0.022em` | Yeni İz ekranı ortalanmış başlık |
| Alt Açıklama | `16.5px` / `17px` | `400 (Regular)` | `-0.012em` | Ana Sayfa marka altı açıklama metni |
| Sayaç & Form Metni | `15.5px` – `16px` | `400` – `500` | `-0.01em` | `6 İz`, `Başlık`, `Tarih`, `Fotoğraf Ekle` |

---

## 4. Köşe Yuvarlaklıkları ve Boyutlar

| Bileşen | Boyut | Köşe Yuvarlaklığı (`border-radius`) |
| --- | --- | --- |
| Ana Sayfa Aktif Koleksiyon Kartı | `calc(100% - 74px)` (maks. `328px`, iPad `366px`) | `30px` |
| Yanlardan Görünen Komşu Kartlar | `%87` ölçekli, `13px` boşluklu | `22px` |
| Yeni İz Fotoğraf Alanı | `1 : 0.97` oran | `26px` |
| Galeri Fotoğraf Kartları | `1 : 1.02` oran, 2 sütun (iPad 3 sütun), `11px` boşluk | `20px` |
| Üst Sağ Artı Butonu | `46 × 46 px` | `16px` |
| Yüzen Beyaz Artı Butonu (Detay) | `56 × 56 px` | `20px` |
| Kart İçi Cam Kategori Rozeti | `48 × 48 px` | `16px` |
| Sınır Üzeri Sıcak Cam Kategori Rozeti | `58 × 58 px` | `19px` |
| Kart İçi Ok Butonu | `38 × 38 px` | `9999px` (Tam Daire) |
| Form Giriş Alanları (`Başlık`, `Tarih`) | Yükseklik `52px` | `15px` |
| Alt Yüzen Navigasyon & `Kaydet` Butonu | Yükseklik `62px` (Nav) / `52px` (Kaydet) | `9999px` (Pill) |

---

## 5. Cam Yüzeyler (Glassmorphism) ve Gölgeler

- **Koyu Fotoğraf Üstü Cam Rozet (`.glass-badge-dark`):** `rgba(116, 108, 108, 0.32)`, `blur(14px)`, `1px solid rgba(255, 255, 255, 0.24)`.
- **Detay Sınır Rozeti (`.glass-badge-warm`):** Sıcak krem-şeftali yarı saydam geçiş (`rgba(233,226,222,0.78)` → `rgba(246,221,200,0.9)`), `blur(16px)`, `1px solid rgba(255,255,255,0.85)`.
- **Yüzen Alt Navigasyon (`.nav-floating-pill`):** `rgba(248, 246, 245, 0.9)`, `blur(20px)`, hafif doğal alt gölge.
- **Fotoğraf Alt Geçişi (Detay Hero):** Fotoğrafın alt `118px` diliminde `#FAF8F8` arka planına kesintisiz çok duraklı yumuşak geçiş.

---

## 6. Duyarlı Düzen ve Safe-Area Kuralları

- Tüm ekranlar `100dvh` ve `viewport-fit=cover` ile çalışır.
- Üst kontroller `env(safe-area-inset-top)`, alt navigasyon ve yüzen aksiyon butonları `env(safe-area-inset-bottom)` değerlerini hesaba katarak iPhone Home Indicator alanıyla çakışmaz.
- iPad (`768px` ve üzeri) görünümlerinde bileşenler orantısız biçimde tüm ekrana gerilmez; ortalanmış editoryal konteyner, dengeli komşu kart görünümü ve 3 sütunlu galeri/koleksiyon düzeni kullanılır.
- `prefers-reduced-motion: reduce` sistem tercihine tam uyum sağlanır.

---

## 7. Phase 02 Bileşen Kuralları (Koleksiyon Yönetimi)

- **Yeni Koleksiyon / Koleksiyonu Düzenle (`CollectionFormModal`):** `Yeni İz` ekranının tam görsel dilini miras alır (`26px` yuvarlatılmış kapak alanı, `52px` yüksekliğinde `#F2EEEF` giriş alanları, altta pill biçimli birincil buton). Hedef ayarı varsayılan olarak kapalıdır; yalnızca kullanıcı anahtarı açtığında açılır.
- **Kategori ve Kapak Bottom Sheet'leri:** Üst köşeleri `28px` yuvarlatılmış `#FAF8F8` zeminli sade alt sayfalar. Tüm 10 kategori için emojiden uzak, ince çizgili (`1.75–1.85px`) özel SVG ikonlar kullanılır.
- **Sıralama ve Koleksiyon Menüsü:** `Koleksiyonlar` ekranındaki sıralama menüsü ile `Koleksiyon Detayı` ekranındaki `•••` menüsü aynı yarı saydam beyaz (`bg-white/95 backdrop-blur-xl`, `18px` radius) Apple popover stilini paylaşır.
- **Güvenli Silme Onayı (`DeleteCollectionSheet`):** Sakin onay penceresi, silinecek iz sayısını açıkça vurgular; yıkıcı aksiyon yumuşak kırmızı (`#C63D3D`) pill buton, iptal aksiyonu nötr `#ECE9E9` pill buton ile sunulur.
- **Hedef İlerleme Kuralı:** İnce minimal ilerleme çubuğu yalnızca hedef belirlenmiş (`goalCount !== null`) koleksiyonlarda görünür; serbest koleksiyonlarda ilerleme çubuğu veya yüzde gösterilmez.

---

## 8. Phase 03 Bileşen Kuralları (Anı ve Koleksiyon Kartı Deneyimi)

- **İz Detay Ekranı (`IzDetailScreen`):** Koleksiyon Detayı tasarım dilinden türetilmiştir. Tam genişlikte üst fotoğraf, alt kenarda `#FAF8F8` zeminine yumuşak geçiş, üstte buzlu beyaz dairesel geri/favori/`•••` kontrolleri. Konum ve hikâye yalnızca kullanıcı tarafından girilmişse gösterilir; boş kutu veya placeholder oluşturulmaz.
- **Kademeli Detay Açılımı (`Yeni İz` / `İz'i Düzenle`):** Varsayılan görünüm Phase 01 sadeliğini korur; hikâye, konum ve çoklu fotoğraf yönetimi (10 fotoğrafa kadar sıralama, ana fotoğraf belirleme, kaldırma) yalnızca `"Anı Ekle"` kontrolü açıldığında görünür.
- **Tam Ekran Fotoğraf Görüntüleyici (`PhotoViewerModal`):** Yalnızca tam ekran görsel incelemesine özgü geçici nötr yüzey (`#161618/96`), sade sayaç (`1 / 3`), dokunmatik kaydırma, `1× / 2×` yakınlaştırma ve klavye (`Esc`, `←`, `→`) desteği. Uygulamanın genel açık temasını değiştirmez.
- **Editoryal Paylaşım Kartları (`1080 × 1350` PNG):**
  - *Klasik:* Sıcak porselen arşiv zemini (`#F7F4F1` → `#F4F0EC`), yuvarlatılmış fotoğraf çerçevesi, koleksiyon adı, İz başlığı, tarih ve sade `İz` marka imzası.
  - *Tam Fotoğraf:* Tam kanamalı fotoğraf, altta yumuşak doğal okunabilirlik gölgesi, İz başlığı, tarih ve beyaz `İz` imzası.
  - Kişisel hikâye ve konum varsayılan olarak paylaşım kartlarına yazılmaz.

---

## 9. Phase 04 Bileşen Kuralları (Keşfet, Tamamlanabilir Kartlar ve Kutlama)

- **Keşfet (`DiscoverScreen`) & Şablon Önizleme (`TemplatePreviewScreen`):** Alt navigasyona yeni sekme eklenmeden `Koleksiyonlar` üst çubuğundaki küçük `Keşfet` squircle butonuyla açılır. Fotoğraf odaklı 2 sütunlu (iPad'de 3 sütunlu) şablon kartları yalnızca kapak, başlık ve hedef sayısını taşır.
- **Tamamlanabilir Kartlar (`CollectionDetailScreen`):**
  - *Bekleyen Kart:* Sıcak açık nötr yüzey (`#F2EFED`, `1px solid rgba(0,0,0,0.045)`, `20px` radius), sade kategori ikonu, hedef adı ve `Bekliyor` alt etiketi. Kilit ikonu veya koyu/agresif efekt kullanılmaz.
  - *Tamamlanmış Kart:* Kullanıcının kendi fotoğrafı, yumuşak alt okunabilirlik gölgesi, beyaz hedef adı ve sağ üstte zarif yarı saydam onay işareti. Altın çerçeve veya oyun arayüzü dekorasyonu kullanılmaz.
  - *Filtre:* Yalnızca liste tabanlı koleksiyonlarda sade `Tümü · Tamamlananlar · Bekleyenler` pill seçicisi sunulur.
- **Koleksiyon Tamamlama Kutlaması (`CompletionCelebrationModal`):** Sıcak beyaz `#FAF8F7` zemin üzerinde koleksiyon kapağı, zarif onay ikonu, başlık, tamamlanma tarihi ve `Koleksiyonumu Gör` + isteğe bağlı `Tamamlanma Kartını Paylaş` butonları. Konfeti, havai fişek veya XP yoktur; `prefers-reduced-motion` uyumludur.

---

## 10. Phase 05 Bileşen Kuralları (Verilerim, Yedekleme ve Geri Yükleme)

- **Profil → Verilerim (`MyDataScreen`):** Alt navigasyona yeni sekme eklenmeden Profil ekranından açılır. Apple Ayarlar dilinde üç sakin grup sunar: `Depolama`, `Yedekleme` ve `Veri Yönetimi`.
- **Depolama Şeffaflığı:** Ölçülen uygulama verisi (`media` + kayıtlar) ile tarayıcı köken tahmini (`navigator.storage.estimate`) ve kalıcı depolama durumu (`persisted`) ayrı satırlarda sade tipografiyle sunulur.
- **Yedek Oluştur & Yedekten Geri Yükle (`CreateBackupModal` / `RestoreBackupModal`):** `Yeni İz` modal oranlarını (`max-w-[436px]`, `rounded-[34px]`, `#F7F5F4` zemin, altta pill aksiyonlar) korur. `Parolayla Koru` varsayılan kapalıdır; hata mesajları yumuşak kırmızı çerçeveli sade kart (`#FCEFEF` / `#A22E2E`) içinde gösterilir.
- **Yıkıcı Aksiyonların Güvenli Ayrımı:** `Tüm Verilerimi Sil` aksiyonu `Gelişmiş Veri Yönetimi` altında katlıdır, öncesinde `Önce Yedek Oluştur` önerir ve iki adımlı açık onay ister.

---

## 11. Phase 06 Bileşen Kuralları (Production PWA, Güncelleme & İz Hakkında)

- **Profil → İz Hakkında (`AboutAppScreen`):** Minimal Apple Ayarlar dilinde yalnızca sürüm, çevrimdışı hazır durumu, güncelleme durumu, Türkçe iOS Safari kurulum rehberi (standalone modda gizlenir) ve gizlilik açıklamasını gösterir. Ana Sayfaya kurulum bannerı veya teknik durum paneli eklenmez.
- **Güvenli Güncelleme Bildirimi:** Yeni Service Worker hazır olduğunda ve kullanıcı aktif bir form/yedekleme/geri yükleme yürütmüyorken alt navigasyonun üzerinde yüzen sade beyaz cam pill (`"İz'in yeni sürümü hazır."` + `"Güncelle"`) gösterilir.
- **Erişilebilirlik & iOS Klavye:** `user-scalable=no` kaldırılmıştır; dokunmatik cihazlarda (`@media (pointer: coarse)`) form girişleri `16px` tutularak iOS Safari istenmeyen otomatik yakınlaştırması önlenir.





