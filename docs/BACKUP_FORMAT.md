# İz — `.izbackup` Yedek Dosya Formatı (v1)

Bu belge, İz uygulamasının yerel IndexedDB verilerini ve ikili medya dosyalarını taşınabilir, bütünlüğü doğrulanabilir ve isteğe bağlı olarak şifrelenebilir tek bir arşivde saklamak için kullandığı `.izbackup` formatını tanımlar.

## 1. Genel Bakış

- **Uzantı:** `.izbackup`
- **Kapsayıcı:** Standart ZIP arşivi (`fflate`)
- **Format Sürümü (`formatVersion`):** `1`
- **Desteklenen Veritabanı Şema Sürümleri (`databaseSchemaVersion`):** `[3, 4]` (`v4` itibarıyla isteğe bağlı `data/profile.json` ve profil fotoğrafı medyası dahil edilir; eski `v3` yedekleri tam geriye uyumlulukla geri yüklenir)
- **Medya Saklama Kuralı:** Fotoğraflar kesinlikle JSON içine Base64 olarak gömülmez; `media/` dizininde doğrudan ikili (binary) `level: 0` (sıkıştırılmamış) olarak saklanır.
- **Bütünlük Doğrulama:** `checksums.json` içinde tüm veri ve medya dosyalarının SHA-256 özetleri yer alır.

## 2. Standart (Şifresiz) Arşiv Yapısı

```text
Iz-Yedek-YYYY-MM-DD.izbackup
├── manifest.json
├── checksums.json
├── data/
│   ├── collections.json
│   ├── collectionTargets.json
│   ├── items.json
│   ├── itemMedia.json
│   ├── mediaIndex.json
│   └── meta.json
└── media/
    ├── <mediaId>.jpg
    ├── <mediaId>.png
    └── <mediaId>.webp
```

### `manifest.json` (Standart)

```json
{
  "formatVersion": 1,
  "databaseSchemaVersion": 3,
  "applicationVersion": "0.5.0",
  "createdAt": "2026-12-08T14:00:00.000Z",
  "collectionCount": 4,
  "itemCount": 16,
  "targetCount": 2,
  "mediaCount": 2,
  "encryptionType": "none"
}
```

### `checksums.json`

Her `data/*` ve `media/*` girişi için hex biçiminde SHA-256 doğrulama özetini içerir:

```json
{
  "algorithm": "SHA-256",
  "files": {
    "data/collections.json": "<64-char-hex>",
    "data/items.json": "<64-char-hex>",
    "media/media-123.jpg": "<64-char-hex>"
  }
}
```

## 3. Şifreli Arşiv Yapısı (`Parolayla Koru`)

Şifreli yedeklerde iç arşiv (standart `.izbackup` ZIP baytları) tek parça hâlinde Web Crypto API ile şifrelenir. Dış arşivde **yalnızca** şu iki dosya bulunur:

```text
Iz-Yedek-YYYY-MM-DD-Sifreli.izbackup
├── manifest.json   (yalnızca şifreleme zarfı — koleksiyon/anı/fotoğraf verisi içermez)
└── payload.enc     (AES-256-GCM şifreli iç .izbackup ZIP baytları)
```

### Şifreleme Parametreleri

- **Şifreleme Türü (`encryptionType`):** `aes-256-gcm-pbkdf2-sha256`
- **Algoritma:** `AES-GCM` (256-bit anahtar, 12 bayt rastgele IV)
- **Anahtar Türetme (KDF):** `PBKDF2` + `SHA-256`, 16 bayt rastgele salt, `210,000` iterasyon (kabul edilen güvenli aralık: `100,000` – `600,000`)
- **Gizlilik Garantisi:** Dış `manifest.json` içinde koleksiyon adı, kayıt sayısı, hikâye, konum veya medya dosya adı yer almaz. Parola cihazda veya arşivde saklanmaz.

## 4. Güvenilmeyen Girdi Sertleştirme Limitleri

Geri yükleme motoru (`src/backup/backupEngine.ts`) her arşivi güvenilmeyen girdi olarak işler:

| Kontrol | Limit / Kural |
| --- | --- |
| Maksimum arşiv boyutu | `150 MB` |
| Maksimum açılmış toplam boyut | `350 MB` |
| Maksimum arşiv giriş sayısı | `2,500` dosya |
| Maksimum tek medya boyutu | `25 MB` |
| ZIP-bomb oranı | Açılmış / sıkıştırılmış oran sınırı |
| Yol güvenliği | `..`, başlangıç `/`, `\`, null bayt içeren yollar reddedilir |
| Çoğul giriş | Aynı dosya yolunun tekrarlanması reddedilir |
| Bütünlük | Tüm `data/*` ve `media/*` dosyaları SHA-256 ile doğrulanır |
| İlişki bütünlüğü | Benzersiz ID'ler, geçerli `collectionId`, `itemId`, `targetId` ve `mediaId` referansları kontrol edilir |
| Medya doğrulama | İkili dosyaların magic-byte (JPEG/PNG/WebP/GIF) imzaları doğrulanır |
