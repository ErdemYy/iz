# İz — Hazır Koleksiyon Şablon Kütüphanesi (`COLLECTION_TEMPLATES.md`)

**Şablon Sürümü:** `v1`  
**Kaynak Dosya:** `src/data/collectionTemplates.ts`  
**Çalışma Modeli:** Tamamen yerel ve çevrimdışı (harici API veya ağ bağlantısı gerektirmez).

---

## 1. Şablon Mimarisi

Her hazır koleksiyon şablonu aşağıdaki sabit alanlarla tanımlanır:

- `templateId`: Benzersiz sabit şablon kimliği (örn. `turkey-81-cities`)
- `templateVersion`: Şablon sürüm numarası (`1`)
- `title`: Türkçe koleksiyon başlığı
- `description`: Kısa, sakin editoryal açıklama
- `category`: 10 desteklenen kategoriden biri
- `coverAssetId` & `coverUrl`: Yerel optimize edilmiş kapak görseli (`public/images/*.jpg`)
- `collectionType`: `'checklist'` (önceden tanımlanmış benzersiz hedef listesi) veya `'numeric'` (sayısal hedef)
- `defaultGoalCount`: Varsayılan toplam hedef sayısı
- `supportsYearSelection`: Yalnızca `12 Ay, 12 Anı` için isteğe bağlı yıl seçimi (`2025` / `2026` / `2027`)
- `targets`: Liste tabanlı şablonlarda benzersiz `templateTargetId` ve Türkçe `title` dizisi

---

## 2. 12 Hazır Koleksiyon Özeti

| # | `templateId` | Başlık | Tür | Hedef | Kapak Varlığı |
| --- | --- | --- | --- | --- | --- |
| 1 | `turkey-81-cities` | Türkiye'nin 81 Şehri | Liste tabanlı (`checklist`) | 81 benzersiz il | `/images/hero-kapadokya.jpg` |
| 2 | `100-life-experiences` | 100 Yaşam Deneyimi | Liste tabanlı (`checklist`) | 100 benzersiz deneyim | `/images/hero-seyahatler.jpg` |
| 3 | `50-books` | 50 Kitap | Sayısal hedef (`numeric`) | 50 kitap | `/images/preset-kitaplar.jpg` |
| 4 | `100-movies` | 100 Film | Sayısal hedef (`numeric`) | 100 film | `/images/cover-kitaplar.jpg` |
| 5 | `explore-world` | Dünyayı Keşfet | Sayısal hedef (`numeric`) | 20 hedef *(sayısal)* | `/images/iz-akdeniz.jpg` |
| 6 | `20-software-projects` | 20 Yazılım Projesi | Sayısal hedef (`numeric`) | 20 proje | `/images/preset-projeler.jpg` |
| 7 | `30-new-flavors` | 30 Yeni Lezzet | Sayısal hedef (`numeric`) | 30 lezzet | `/images/iz-galata.jpg` |
| 8 | `30-photo-themes` | 30 Fotoğraf Deneyimi | Liste tabanlı (`checklist`) | 30 benzersiz tema | `/images/cover-deneyimler.jpg` |
| 9 | `25-new-skills` | 25 Yeni Beceri | Sayısal hedef (`numeric`) | 25 beceri | `/images/preset-ogrenme.jpg` |
| 10 | `12-months-12-memories` | 12 Ay, 12 Anı | Liste tabanlı (`checklist`) | 12 ay (yıl seçilebilir) | `/images/iz-kaputas-sahil.jpg` |
| 11 | `20-nature-experiences` | 20 Doğa Deneyimi | Liste tabanlı (`checklist`) | 20 benzersiz doğa deneyimi | `/images/iz-karli-daglar.jpg` |
| 12 | `50-personal-achievements` | 50 Kişisel Başarı | Sayısal hedef (`numeric`) | 50 başarı | `/images/iz-kackar-sis.jpg` |

---

## 3. Davranış ve Güvenlik Kuralları

- **Başlatma Öncesi Kayıt Yok:** Kullanıcı önizleme ekranında `Koleksiyona Başla` butonuna basmadan veritabanına kişisel koleksiyon veya hedef yazılmaz.
- **Çift Dokunma Koruması:** `startCollectionFromTemplate()` hem bellek içi kilit (`inFlightTemplateStarts`) hem de transaction içi yakın zaman kontrolüyle yanlışlıkla çift koleksiyon oluşmasını engeller.
- **Mevcut Şablon Algılama:** Aynı `templateId` ile daha önce başlatılmış koleksiyon varsa önizleme ekranında `Mevcut Koleksiyona Git` birincil, `Yeni Kopya Oluştur` ikincil seçenek olarak sunulur.
- **Sayısal vs. Liste Ayrımı:** `Dünyayı Keşfet` şablonunun sayısal hedef olduğu açıklamasında açıkça belirtilir; otomatik ülke doğrulaması varmış gibi davranılmaz.
- **Güvenli İçerik:** `100 Yaşam Deneyimi` ve `20 Doğa Deneyimi` listelerindeki tüm görevler güvenli, erişilebilir, tekrarsız ve Türkçedir.
