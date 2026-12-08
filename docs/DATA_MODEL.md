# İz — Yerel Veri Modeli ve Depolama Mimarisi (`DATA_MODEL.md`)

**Şema Sürümü:** `v4` (`v1 → v2 → v3 → v4` kayıpsız geçiş; `v4` yerel `profile` tablosunu ekler)  
**Depolama Motoru:** IndexedDB (`Dexie 4.x`, veritabanı adı: `iz-local-db`)  
**Kapsam:** v1.0.0 — Tamamen yerel, çevrimdışı öncelikli (local-first) kalıcı depolama + kişisel profil + `.izbackup` tam yedekleme/geri yükleme. Otomatik demo seed kaldırılmıştır; harici sunucu veya bulut senkronizasyonu yoktur.

---

## 1. Tablolar ve Şema Evrimi (`v1 → v2 → v3`)

```ts
// v1 (Phase 02)
this.version(1).stores({
  collections: 'id, category, sortOrder, createdAt, updatedAt',
  items: 'id, collectionId, date, createdAt',
  media: 'id, createdAt',
  meta: 'key',
});

// v2 (Phase 03 — kayıpsız yükseltme)
this.version(2).stores({
  collections: 'id, category, sortOrder, createdAt, updatedAt',
  items: 'id, collectionId, date, createdAt, isFavorite, favoriteAt',
  itemMedia: 'id, itemId, mediaId, [itemId+sortOrder], createdAt',
  media: 'id, createdAt',
  meta: 'key',
});

// v3 (Phase 04 — kayıpsız yükseltme: koleksiyon türleri, şablonlar, hedefler)
this.version(3).stores({
  collections: 'id, category, collectionType, templateId, sortOrder, createdAt, updatedAt',
  collectionTargets: 'id, collectionId, [collectionId+sortOrder], templateTargetId, createdAt',
  items: 'id, collectionId, targetId, date, createdAt, isFavorite, favoriteAt',
  itemMedia: 'id, itemId, mediaId, [itemId+sortOrder], createdAt',
  media: 'id, createdAt',
  meta: 'key',
});
```

### 1.1 `v1 → v2 → v3` Güvenli Migration Süreci

- Veritabanı **asla sıfırlanmaz**; hata durumunda otomatik silme yapılmaz.
- `v2 → v3` geçişinde mevcut `collections` kayıtları otomatik sınıflandırılır: `goalCount > 0` ise `collectionType: 'numeric'`, değilse `collectionType: 'free'`; `templateId`, `templateVersion` ve `celebratedAt` alanları `null` olarak eklenir.
- Mevcut `items` kayıtlarına `targetId: null` alanı eklenir; tüm hikâyeler, konumlar, favoriler, `itemMedia` bağları, medya `Blob`'ları ve `meta.demoSeeded` bayrağı kayıpsız korunur.
- `meta.schemaVersion` değeri `3` olarak güncellenir.

### 1.2 `collections` Tablosu (`CollectionRecord` — v3)

- `collectionType`: `'free' | 'numeric' | 'checklist'`
- `templateId` / `templateVersion`: Hazır şablondan başlatıldıysa şablon referansı
- `celebratedAt`: Tamamlama kutlamasının gösterildiği zaman damgası (`null` iken koleksiyon tamamlanırsa bir kez gösterilir; koleksiyon tekrar eksik duruma düşerse sıfırlanır)

### 1.2b `collectionTargets` Tablosu (`CollectionTargetRecord` — v3)

| Alan | Tür | Açıklama |
| --- | --- | --- |
| `id` | `string` (PK) | Benzersiz hedef kimliği (`tgt-<uuid>`) |
| `collectionId` | `string` (Index) | Bağlı olduğu koleksiyonun kimliği |
| `templateTargetId` | `string \| null` | Şablondan geldiyse sabit şablon hedef kimliği |
| `title` | `string` | Hedef başlığı (örn. `Kayseri`) |
| `description` | `string` | İsteğe bağlı kısa açıklama |
| `sortOrder` | `number` (`[collectionId+sortOrder]`) | Sıralama indeksi |
| `createdAt` / `updatedAt` | `number` | Zaman damgaları |

> **Tamamlanma ve İlerleme Kuralı:** Bir hedefin tamamlanma durumu ayrı bir boolean sütununda kopyalanmaz; yalnızca `items` tablosunda `item.collectionId === target.collectionId && item.targetId === target.id` koşulunu sağlayan kayıtların varlığından türetilir. Aynı hedefe birden fazla iz bağlı olsa dahi tamamlanan benzersiz hedef sayısı yalnızca `1` artar. Hedefe bağlı son iz silindiğinde veya taşındığında hedef otomatik olarak `Bekliyor` durumuna döner. Tamamlanmış bir hedef düzenleme ekranından silindiğinde bağlı anıların `targetId` değeri `null` yapılır ve anılar korunur.

| Alan | Tür | Açıklama |
| --- | --- | --- |
| `id` | `string` (PK) | Benzersiz koleksiyon kimliği (`col-<uuid>` veya demo kimliği) |
| `title` | `string` | Koleksiyon adı (zorunlu, 1–60 karakter) |
| `category` | `CollectionCategoryId` | 10 desteklenen kategoriden biri (`seyahatler`, `deneyimler`, `kitaplar`, `filmler`, `projeler`, `basarilar`, `spor`, `ogrenme`, `anilar`, `diger`) |
| `coverAssetId` | `string \| null` | `'preset:<id>'`, `'media:<id>'` veya `null` (kategori varsayılan kapağı kullanılır) |
| `heroAssetId` | `string \| null \| undefined` | İsteğe bağlı detay üst kapak görseli (varsa detay ekranında kullanılır) |
| `goalCount` | `number \| null` | Hedefli koleksiyonlar için pozitif tam sayı (`1–9999`); serbest koleksiyonlarda `null` |
| `sortOrder` | `number` | Başlangıç sıralama indeksi |
| `createdAt` | `number` | Oluşturulma zaman damgası (UTC ms) |
| `updatedAt` | `number` | Son güncelleme zaman damgası (UTC ms) |

> **Tutarlılık Kuralı:** `itemCount` ve `progress` değerleri `collections` tablosunda kopyalanarak saklanmaz; her okumada `items` tablosundaki ilişkili kayıtlardan dinamik olarak hesaplanır. Hedefi olmayan (`goalCount === null`) koleksiyonlarda `progress` değeri `null` döner ve arayüzde ilerleme çubuğu gösterilmez.

### 1.3 `items` Tablosu (`IzRecord` — v2)

| Alan | Tür | Açıklama |
| --- | --- | --- |
| `id` | `string` (PK) | Benzersiz iz kimliği (`iz-<uuid>`) |
| `collectionId` | `string` (Index) | Bağlı olduğu koleksiyonun kimliği |
| `title` | `string` | İz başlığı |
| `date` | `string` (Index) | ISO tarih (`YYYY-MM-DD`) |
| `formattedDate` | `string` | Türkçe gösterim tarihi (örn. `21 Ekim 2026`) |
| `imageAssetId` | `string` | Ana fotoğraf (`itemMedia[sortOrder=0]`) ile atomik senkronize uyumluluk referansı |
| `imageAlt` | `string` | Erişilebilir görsel açıklaması |
| `story` | `string` | İsteğe bağlı kısa anı hikâyesi (varsayılan `""`) |
| `locationLabel` | `string` | İsteğe bağlı konum adı (varsayılan `""`, otomatik konum takibi yoktur) |
| `isFavorite` | `boolean` (Index) | Favori durumu (kopya kayıt oluşturmaz) |
| `favoriteAt` | `number \| null` (Index) | Favoriye eklenme zaman damgası |
| `createdAt` | `number` (Index) | Oluşturulma zaman damgası |
| `updatedAt` | `number` | Güncelleme zaman damgası |

### 1.4 `itemMedia` Tablosu (`ItemMediaRecord` — Çoklu Fotoğraf İlişkisi)

| Alan | Tür | Açıklama |
| --- | --- | --- |
| `id` | `string` (PK) | İlişki kaydı kimliği |
| `itemId` | `string` (Index) | Bağlı `IzRecord` kimliği |
| `mediaId` | `string` (Index) | `'preset:<id>'` veya `'media:<id>'` |
| `sortOrder` | `number` (`[itemId+sortOrder]`) | Sıralama (`0` = ana kapak fotoğrafı, `1..9` = ek fotoğraflar; en fazla 10 fotoğraf) |
| `createdAt` | `number` (Index) | Eklenme zaman damgası |

### 1.3 `media` Tablosu (`MediaBlobRecord`)

| Alan | Tür | Açıklama |
| --- | --- | --- |
| `id` | `string` (PK) | `'media:<uuid>'` formatında benzersiz medya anahtarı |
| `blob` | `Blob` | İstemci tarafında yeniden boyutlandırılmış ve sıkıştırılmış yerel `Blob` verisi |
| `mimeType` | `string` | Görsel MIME türü (`image/jpeg` vb.) |
| `width` / `height` | `number \| undefined` | Optimize edilmiş piksel boyutları |
| `createdAt` | `number` (Index) | Kayıt zaman damgası |

### 1.4 `meta` Tablosu (`MetaRecord`)

- `demoSeeded: true` — Başlangıç demo verilerinin yalnızca ilk açılışta bir kez yüklendiğini işaretler.
- `schemaVersion: 1` — Aktif veritabanı şema sürümünü kaydeder.

---

## 2. Fotoğraf Saklama, EXIF Temizliği ve Gizlilik

- Kullanıcı cihazından seçilen kapak veya iz fotoğrafları **hiçbir zaman `localStorage` içine Base64 olarak yazılmaz** ve **hiçbir harici sunucuya yüklenmez**.
- Görseller `optimizeImageFileToBlob()` ile `createImageBitmap({ imageOrientation: 'from-image' })` üzerinden EXIF yönlendirmesi korunarak en fazla `1600px` kenar uzunluğuna ölçeklenir ve HTML5 Canvas ile JPEG `%86` `Blob` olarak yeniden kodlanır; bu işlem sırasında **EXIF ve GPS konum üst verileri cihaz üzerinde otomatik olarak temizlenir**.
- Desteklenmeyen dosya türleri, `25 MB` üstü dosyalar ve tarayıcının çözemediği HEIC/HEIF dosyaları anlaşılır Türkçe hata mesajlarıyla reddedilir.
- **Paylaşım Kartı Gizliliği:** `1080×1350` PNG paylaşım kartları tamamen cihaz üzerinde üretilir; kişisel anı hikâyesi (`story`) ve konum etiketi (`locationLabel`) varsayılan olarak kartlara **dahil edilmez**.
- **Referans Sayımlı Medya Temizliği:** `deleteIzAtomic()`, `updateIz()` ve `deleteCollectionAtomic()` işlemleri sırasında yalnızca kalan hiçbir koleksiyon veya `itemMedia` kaydı tarafından referans verilmeyen (sahipsiz) `media:*` Blob kayıtları silinir; başka kayıtla paylaşılan medya Blob'ları korunur.
- **Taşıma (`moveIzToCollection`):** İz başka bir koleksiyona taşınırken medya Blob'ları kopyalanmaz; yalnızca `items.collectionId` atomik olarak güncellenir ve her iki koleksiyonun sayaç ve ilerleme değerleri otomatik yeniden hesaplanır.

---

## 3. Başlangıç Demo Verisi Politikası

- İlk açılışta `ensureInitialSeed()` yalnızca `meta.demoSeeded !== true` ise `Seyahatler`, `Deneyimler` ve `Kitaplar` başlangıç koleksiyonlarını ve ilişkili demo izlerini ekler; hemen ardından `meta.demoSeeded = true` olarak işaretler.
- Kullanıcı demo koleksiyonlarını düzenleyebilir veya silebilir.
- Silinen demo koleksiyonları sayfa yenilendiğinde **asla kendiliğinden geri gelmez**.

---

## 4. Atomik Silme ve Veri Bütünlüğü

`deleteCollectionAtomic(id)` tek bir IndexedDB `readwrite` işlemi (`db.transaction('rw', collections, items, media, ...)`) içerisinde çalışır:

1. Koleksiyona ait tüm `items` kayıtlarını bulur ve siler.
2. Koleksiyon kaydını `collections` tablosundan siler.
3. Silinen koleksiyonun ve ilişkili izlerin referans verdiği `media:*` kayıtları arasında başka bir kayıt tarafından kullanılmayan (sahipsiz) tüm `Blob` dosyalarını `media` tablosundan temizler.
4. İşlem sırasında hata oluşursa transaction geri alınır; kısmi veya bozuk veri bırakılmaz.

---

## 5. Hata Yönetimi ve Bilinen Depolama Sınırlamaları

- **Hata Yönetimi:** `QuotaExceededError`, `OpenFailedError`, `DatabaseClosedError`, `SecurityError` gibi depolama hataları `mapStorageError()` üzerinden anlaşılır Türkçe hata mesajlarına dönüştürülür.
- **iOS / Safari Kalıcılık Sınırlaması:** Apple iOS ve iPadOS Safari ortamında tarayıcı depolaması (IndexedDB), cihaz depolama alanı kritik düzeye düştüğünde veya uzun süre kullanılmayan web sitelerinde işletim sistemi tarafından temizlenebilir (eviction). Bu nedenle yerel tarayıcı verisi kalıcılığı donanım düzeyinde mutlak garanti değildir. Kapsamlı dışa aktarım ve yedekleme mekanizması sonraki fazlarda (Phase 05) planlanmıştır.
