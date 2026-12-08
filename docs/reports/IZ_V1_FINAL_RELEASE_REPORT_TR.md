# İZ v1.0.0 — FİNAL SÜRÜM, KİŞİSELLEŞTİRME VE AÇIK KAYNAK YAYIN RAPORU

- **Sürüm:** `v1.0.0`
- **Durum:** `İZ v1.0.0 — RELEASED — READY FOR FINAL DEVICE ACCEPTANCE`
- **Tarih:** 2026-12-08
- **Canlı Production HTTPS Adresi:** https://iz-app.iz-app.workers.dev
- **Aktif Cloudflare Version ID:** `105ff69b-60cb-4cd2-a61a-dac1e8bd243f` *(Rollback referansı: `b1bb6451-24ae-437e-9473-5bbf325d2cac`)*
- **GitHub Public Repository:** https://github.com/ErdemYy/iz
- **GitHub Commit Hash:** `3d33a480c5533adbb8f6f1d5b3884deca71d083d`
- **GitHub Release:** https://github.com/ErdemYy/iz/releases/tag/v1.0.0
- **GitHub Actions CI:** `success` (Run ID: `48089291320`)

---

## 1. Önceki Fazların Kapanış Durumları

- **Phase 01–05:** `ACCEPTED / CLOSED`
- **Phase 06A & Phase 06B:** Tamamlandı ve kullanıcı tarafından onaylandı.
- **Final Release (v1.0.0):** Teknik kontroller, Cloudflare yayını, GitHub açık kaynak yayını, CI ve `v1.0.0` sürümü tamamlandı; fiziksel iPhone & iPad kabul testleri `PENDING USER VALIDATION` durumundadır.

## 2. Final Sürümde Tamamlanan Geliştirmeler

- **Demo Verilerinin Kaldırılması:** Otomatik demo seed kaldırıldı (`src/db/repository.ts`); temiz kurulumda 0 demo koleksiyon, 0 demo İz, 0 sahte profil kaydı bulunur. 12 hazır `Keşfet` şablonu ve yerel kapak setleri korunmuştur.
- **Tek Ekranlı Karşılama (`WelcomeScreen.tsx`):** `Hikâyen burada başlıyor.` başlığı, isteğe bağlı profil fotoğrafı ve isim alanı, `Başlayalım` ve `Şimdilik Atla` aksiyonları; üyelik/e-posta/parola yoktur. Mevcut kullanıcılar `v3 → v4` geçişinde onboarding'e zorlanmaz.
- **Boş Ana Sayfa (`HomeScreen.tsx`):** Koleksiyon yokken sade `İlk koleksiyonun` kartı, `Koleksiyon Oluştur` ve `Koleksiyonları Keşfet` aksiyonları.
- **Kişisel Profil & Düzenleme (`ProfileScreen.tsx`, `EditProfileModal.tsx`):** IndexedDB `v4` `profile` tablosu (`displayName`, `avatarMediaId`, `bio`, `onboardingCompleted`, `createdAt`, `updatedAt`); dairesel avatar veya baş harf / nötr ikon, galeri + isteğe bağlı kamera, eski avatar Blob sahipsiz medya temizliği.
- **Yedekleme Entegrasyonu (`.izbackup`):** `data/profile.json` + avatar medyası normal ve AES-256-GCM şifreli yedeklere eklendi; eski Phase 05/06 `v3` yedekleri tam geriye uyumlulukla geri yüklenir.
- **Güvenlik & Açık Kaynak Denetimi:** `npm audit --omit=dev` (`0` güvenlik açığı), 111 izlenen dosyada `0` sır/PII/yasaklı dosya, `LICENSE` (MIT) ve dosya bazlı `ASSET_LICENSES.md`, `README.md` + `README_TR.md` + `docs/showcase/` gerçek ürün görselleri, GitHub Actions CI (`success`).

## 3. Doğrulama Kanıtları (`docs/reports/evidence/final-release/`)

- `01-onboarding.png` … `14-github-ci.png` (14 görsel) + `v1-verification-report.json`.
- Tüm otomatik testler masaüstü Windows Edge/Chromium ortamında gerçekleştirilmiştir; fiziksel iPhone & iPad testleri `docs/DEVICE_ACCEPTANCE_CHECKLIST_TR.md` üzerinde **`PENDING USER VALIDATION`** olarak beklemektedir.
