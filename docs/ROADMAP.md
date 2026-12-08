# İz — Ürün Yol Haritası (Roadmap)

Bu yol haritası, **İz** uygulamasının görsel temelden başlayarak tam kapsamlı kişisel koleksiyon ürününe evrilme adımlarını tanımlar. Her faz, bir önceki fazın kullanıcı kabulü tamamlandıktan sonra başlatılır.

---

## Phase 01 — Premium Visual Foundation *(ACCEPTED / CLOSED — 8 Aralık 2026)*

> Kullanıcı görsel onayı: *"Tamamdır, inceledim, beğendim, aynısı."*

- Bağlayıcı referans görsele sadık açık tema tasarım sistemi (renk, tipografi, squircle köşe oranları, cam yüzeyler, gölgeler).
- **Ana Sayfa:** Yatay kaydırılabilir koleksiyon vitrini (carousel), sayfa göstergeleri ve yüzen (floating pill) alt navigasyon.
- **Koleksiyon Detayı:** Tam genişlikte yumuşak geçişli kapak fotoğrafı, sınırda kategori ikonu, ince ilerleme çubuğu, iki sütunlu sade fotoğraf galerisi ve yüzen ekleme butonu.
- **Yeni İz:** Yumuşak atmosferik fotoğraf seçme alanı, başlık ve tarih girişi, durum duyarlı `Kaydet` butonu.
- **Koleksiyonlar & Profil:** Referans tasarım dilinden türetilmiş minimal, tutarlı görsel prototip sekmeleri.
- **iPhone, iPad ve PWA Altyapısı:** Safe-area uyumu, dengeli iPad düzeni, `manifest.webmanifest`, özel uygulama ikonları.

---

## Phase 02 — Collection Management *(ACCEPTED / CLOSED — 8 Aralık 2026)*

> Kullanıcı onayı: *"Tamamdır, inceledim, güzel."*

- IndexedDB (Dexie) tabanlı tip güvenli, şema sürümlü yerel kalıcı veri katmanı ve Blob fotoğraf depolama.
- Yeni koleksiyon oluşturma (10 kategori, yerel hazır kapak veya cihazdan fotoğraf seçimi, isteğe bağlı serbest / hedefli koleksiyon).
- Koleksiyonlar ekranı (2 sütunlu görsel düzen, iPad uyumlu sütunlar, sıralama menüsü, boş durum ekranı).
- Koleksiyon düzenleme, kapak değiştirme ve atomik onaylı güvenli silme.
- Ana Sayfa carousel ve `Yeni İz` akışının gerçek kalıcı koleksiyon verilerine tam entegrasyonu.

---

## Phase 03 — Memory & Collectible Card Experience *(ACCEPTED / CLOSED — 8 Aralık 2026)*

> Kullanıcı onayı: *"Kontrol ettim, güzel."*

- IndexedDB / Dexie güvenli `v1 → v2` şema geçişi (`story`, `locationLabel`, `isFavorite`, `favoriteAt` + `itemMedia` ilişkisel tablosu).
- Editoryal İz Detay ekranı (tam genişlik fotoğraf, başlık, koleksiyon, tarih, isteğe bağlı hikâye/konum, çoklu fotoğraf galerisi, favori kalbi, `•••` menüsü).
- `Yeni İz` & `İz'i Düzenle` akışlarında varsayılan sade görünüm + isteğe bağlı `"Anı Ekle"` genişletilebilir alanı (hikâye, konum, 10 fotoğrafa kadar çoklu medya sıralama/ana fotoğraf seçimi).
- Tam ekran dokunmatik & klavye erişilebilir fotoğraf görüntüleyici (kaydırma, yakınlaştırma, sayaç).
- Favori İzler erişimi (Profil ekranında sade erişim, kopyasız canlı ilişki) ve koleksiyonlar arası atomik İz taşıma.
- Cihaz üzerinde üretilen `1080×1350` PNG editoryal Paylaşım Kartları (`Klasik` & `Tam Fotoğraf`) ve Web Share / PNG indirme desteği.
- Onaylı, atomik ve paylaşılan medya referanslarına duyarlı İz silme.

---

## Phase 04 — Collection Discovery & Completion *(ACCEPTED / CLOSED — 8 Aralık 2026)*

> Kullanıcı onayı: *"Kontrol ettim, güzel."*

- IndexedDB / Dexie güvenli `v2 → v3` şema geçişi (`collectionType`, `templateId`, `templateVersion`, `celebratedAt`, `collectionTargets` tablosu ve `items.targetId` ilişkisi).
- 12 yerel hazır koleksiyon şablonu (Türkiye'nin 81 Şehri, 100 Yaşam Deneyimi, 50 Kitap, 100 Film, Dünyayı Keşfet, 20 Yazılım Projesi, 30 Yeni Lezzet, 30 Fotoğraf Deneyimi, 25 Yeni Beceri, 12 Ay 12 Anı, 20 Doğa Deneyimi, 50 Kişisel Başarı).
- Keşfet ekranı ve şablon detay önizlemesi (çift dokunma korumalı başlatma, yıl seçimi, mevcut şablon yönetimi).
- Üç koleksiyon türü: Serbest, Sayısal Hedefli ve Liste Tabanlı (Tamamlanabilir Kartlar + Tümü/Tamamlananlar/Bekleyenler filtresi).
- Hedef tamamlama akışı, mevcut İz'i hedefe bağlama ve kişisel tamamlanabilir liste (200 hedefe kadar) oluşturma/düzenleme.
- Zarif koleksiyon tamamlama kutlaması (yenilemede tekrarlamaz) ve Profil → `Tamamladığım Koleksiyonlar` ekranı.

---

## Phase 05 — Backup, Restore & Data Protection *(ACCEPTED / CLOSED — 8 Aralık 2026)*

> Kullanıcı onayı: Phase 05 teslimi onaylandı.

- Taşınabilir, sürümlenebilir `.izbackup` ZIP yedek biçimi (ikili medya dosyaları, SHA-256 bütünlük doğrulaması).
- İsteğe bağlı Web Crypto API (`AES-256-GCM` + `PBKDF2-SHA256`, `210,000` iterasyon) parolalı şifreli yedekleme.
- Güvenilmeyen arşiv koruması (ZIP bombası, boyut/girdi sınırları, path traversal, şema ve checksum doğrulaması).
- Önizlemeli, güvenlik yedeği seçenekli, atomik geri yükleme ve hata anında rollback.
- Profil → `Verilerim` ekranı: depolama bilgisi, yedek oluşturma/geri yükleme, 30 günlük sakin hatırlatıcı, güvenli demo temizleme ve çift onaylı tüm verileri silme.

---

## Phase 06 — iPhone & iPad Production PWA Integration *(Phase 06A & 06B Tamamlandı — Fiziksel Cihaz Kabulü Bekliyor)*

- Üretim kalitesinde PWA manifest, Apple Touch & maskable ikon seti, otomatik önbellekli Service Worker ve güvenli güncelleme koordinasyonu.
- Phase 05 güvenlik boşluklarının kapatılması (sekmeler arası geri yükleme kilidi, OWASP güncel PBKDF2-SHA256 `600,000`, sıkıştırma öncesi ZIP sınır doğrulaması, zorlanmış rollback testleri).
- Cloudflare Workers Static Assets canlı HTTPS yayını (`https://iz-app.iz-app.workers.dev`) ve canlı güvenlik başlığı/çevrimdışı doğrulaması.

---

## Final Release — v1.0.0 Personalization & Open Source Launch *(RELEASED — READY FOR FINAL DEVICE ACCEPTANCE)*

- Otomatik demo seed kaldırıldı; temiz kurulumda sıfır demo koleksiyon/İz, 12 hazır `Keşfet` şablonu korunur.
- Tek ekranlı sade karşılama (`WelcomeScreen`) ve boş Ana Sayfa (`İlk koleksiyonun`).
- IndexedDB `v4` kayıpsız migration ile yerel kişisel profil (`displayName`, `bio`, `avatarMediaId`, `onboardingCompleted`) ve `Profili Düzenle` ekranı.
- `.izbackup` profil & avatar yedeği entegrasyonu (`v3` yedeklerle tam geriye uyumluluk).
- MIT açık kaynak yayını, `ASSET_LICENSES.md`, `README.md` / `README_TR.md` ürün görselleri, GitHub Actions CI, `v1.0.0` Cloudflare yayını ve GitHub Release.
- Fiziksel iPhone & iPad kabul testleri: **`PENDING USER VALIDATION`** (`docs/DEVICE_ACCEPTANCE_CHECKLIST_TR.md`).

- Cihazlar arası (iPhone ↔ iPad) gizlilik odaklı senkronizasyon mimarisi.
