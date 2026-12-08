# İZ — PHASE 05: BACKUP, RESTORE & DATA PROTECTION RAPORU

- **Faz:** Phase 05 — Backup, Restore & Data Protection
- **Durum:** `ACCEPTED / CLOSED` (Kullanıcı tarafından onaylandı — 8 Aralık 2026)
- **Tarih:** 2026-12-08
- **Önceki Fazlar:** Phase 01 (`ACCEPTED / CLOSED`), Phase 02 (`ACCEPTED / CLOSED`), Phase 03 (`ACCEPTED / CLOSED`), Phase 04 (`ACCEPTED / CLOSED`)

## 1. Özet

Phase 05 kapsamında İz uygulamasına tamamen yerel ve çevrimdışı çalışan `.izbackup` tam yedekleme, isteğe bağlı AES-256-GCM + PBKDF2-SHA256 parola şifreleme, SHA-256 bütünlük doğrulamalı atomik geri yükleme, şeffaf depolama yönetimi, güvenli demo temizleme ve iki adımlı tüm verileri silme yetenekleri eklendi. Phase 01–04 görsel dili ve alt navigasyon yapısı (3 sekme) korunarak tüm veri yönetimi **Profil → Verilerim** altına yerleştirildi.

## 2. Eklenen ve Güncellenen Dosyalar

- `src/backup/backupCrypto.ts` — Web Crypto API `AES-256-GCM`, `PBKDF2-SHA256` (`210,000` iterasyon), `SHA-256` özetleme
- `src/backup/backupEngine.ts` — `.izbackup` ZIP paketleme (`fflate`), güvenilmeyen girdi sertleştirme, SHA-256 & şema & yabancı anahtar & medya magic-byte doğrulama, atomik Dexie `readwrite` geri yükleme ve `restoreWriteLock`
- `src/backup/dataProtectionService.ts` — Ölçülen IndexedDB depolama + tarayıcı tahmini + kalıcı depolama izni, güvenli demo temizleme, atomik tüm verileri silme
- `src/components/MyDataScreen.tsx` — Apple Settings estetiğinde Depolama, Yedekleme ve Veri Yönetimi ekranı
- `src/components/CreateBackupModal.tsx` — Yedek oluşturma, isteğe bağlı parola koruma, ölçülebilir ilerleme ve kaydet/paylaş akışı
- `src/components/RestoreBackupModal.tsx` — 6 adımlı doğrulamalı geri yükleme ve geri yükleme öncesi güvenlik yedeği akışı
- `src/components/ProfileScreen.tsx`, `src/components/Icons.tsx`, `src/App.tsx` — `Verilerim` girişi ve geri yükleme kilidi koruması
- `.gitignore` — Gerçek kullanıcı `*.izbackup` dosyalarının Git'e eklenmesini önleme kuralı

## 3. Otomatik Doğrulama ve Kanıt Özeti

Tüm senaryolar masaüstü Windows Edge/Chromium ortamında (`channel: 'msedge'`) bağımsız tarayıcı bağlamlarında sentetik verilerle çalıştırıldı ve **0 konsol hatası, 0 sayfa hatası** ile geçti. Makine tarafından okunabilir rapor: `docs/reports/evidence/phase-05/backup-verification-report.json`.

| Kontrol | Sonuç |
| --- | --- |
| Standart `.izbackup` oluşturma + ZIP/SHA-256 yapısı | GEÇTİ (`288,187` bayt, 9 checksum) |
| Şifreli `.izbackup` (AES-256-GCM + PBKDF2 210k) + sıfır düz metin sızıntısı | GEÇTİ (yalnızca `manifest.json` + `payload.enc`) |
| Çevrimdışı (`offline: true`) yedek oluşturma | GEÇTİ |
| Bağımsız tarayıcı bağlamında normal geri yükleme + Blob görsel doğrulama | GEÇTİ (`naturalWidth > 0`, birebir kayıt eşleşmesi) |
| Bağımsız tarayıcı bağlamında şifreli geri yükleme (doğru parola) | GEÇTİ |
| Yanlış parola reddi + mevcut verilerin korunması | GEÇTİ |
| Güvenilmeyen arşiv testleri (bozuk ZIP, değiştirilmiş checksum, eksik medya, geçersiz sürüm, path traversal) | 5/5 REDDEDİLDİ, mevcut veriler korundu |
| Geri yükleme iptali (`Vazgeç`) + mevcut verilerin korunması | GEÇTİ |
| Güvenli demo temizleme (düzenlenen demo koleksiyon ve içindeki 6 İz korundu, 2 değişmemiş demo kaldırıldı, yenilemede geri dönmedi) | GEÇTİ |
| Tüm verileri silme (iptal testi + 2 adımlı onay + yenilemede demo geri dönmedi + 12 hazır şablon korundu) | GEÇTİ |
| Sentetik büyük veri seti (65 fotoğraf + 200 hedef, `16.39 MB`, masaüstü Edge/Chromium) | Yedek: `131 ms`, Doğrulama: `58 ms`, Geri Yükleme: `65 ms` |

## 4. Görsel ve Dosya Kanıtları (`docs/reports/evidence/phase-05/`)

- 15 ekran görüntüsü (`01-home-regression.png` … `15-ipad-my-data.png`)
- 2 sentetik örnek yedek (yalnızca yerel QA doğrulaması için üretildi; public repository'ye dahil edilmez)
- Makine raporu: `backup-verification-report.json`

## 5. Açık Maddeler ve Sınırlamalar

- **Fiziksel iPhone / iPad / iOS Safari testi:** Bu makine Windows ortamında olduğundan fiziksel Apple donanımı ve iOS Safari Files/Share Sheet davranışı test edilememiştir; manuel cihaz incelemesi önerilir.
- **Git checkpoint commit:** Yerel Git deposunda kullanıcı kimliği (`user.name` / `user.email`) tanımlı olmadığından sahte kimlik uydurulmamış ve commit oluşturulmamıştır.
