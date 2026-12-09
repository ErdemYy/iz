<p align="center">
  <img src="docs/showcase/app-icon.png" alt="İz Uygulama İkonu" width="84" />
</p>

<h1 align="center">İz</h1>

<p align="center">
  <strong>Hayatının koleksiyonları.</strong><br />
  iPhone, iPad, Android telefon, Android tablet ve web için gizlilik odaklı, sakin ve fotoğraf merkezli kişisel koleksiyon ve anı günlüğü.
</p>

<p align="center">
  <a href="https://iz-app.iz-app.workers.dev"><strong>Canlı Uygulama</strong></a> ·
  <a href="README.md">English</a> ·
  <a href="CHANGELOG.md">v1.1.0</a> ·
  <a href="LICENSE">MIT Lisansı</a>
</p>

<p align="center">
  <code>v1.1.0</code> · <code>React 19</code> · <code>TypeScript</code> · <code>Yerel Öncelikli PWA</code> · <code>iPhone · iPad · Android · Android Tablet · Web</code> · <code>MIT</code>
</p>

<p align="center">
  <img src="docs/showcase/hero.webp" alt="İz — Hayatının koleksiyonları ürün sunumu" width="100%" />
</p>

---

## İz Nedir?

**İz**, hayatındaki seyahatleri, kitapları, başarıları, projeleri ve anlamlı anları sade, ferah ve fotoğraf odaklı görsel koleksiyonlara dönüştürebildiğin kişisel bir mobil web uygulamasıdır (PWA).

Tüm verilerin yalnızca kendi cihazında (IndexedDB) saklanır. Üyelik, sunucu, bulut hesabı, reklam veya takip kodu yoktur.

---

## Ürün Ekran Görüntüleri

*Sentetik vitrin verileriyle üretim web uygulamasının masaüstü tarayıcı görünümünden alınmıştır.*

| Ana Sayfa | Keşfet Şablonları | İz Detayı | Tamamlanabilir Liste |
| :---: | :---: | :---: | :---: |
| <img src="docs/showcase/home.webp" alt="Ana Sayfa" width="210" /> | <img src="docs/showcase/discover.webp" alt="Keşfet ekranı" width="210" /> | <img src="docs/showcase/memory-detail.webp" alt="İz detayı" width="210" /> | <img src="docs/showcase/challenge.webp" alt="Tamamlanabilir liste" width="210" /> |

<p align="center">
  <img src="docs/showcase/ipad.webp" alt="iPad yatay görünüm" width="760" />
</p>

| Android Telefon | Android Tablet (Yatay) |
| :---: | :---: |
| <img src="docs/showcase/android-phone-home.png" alt="Android telefon ana ekran" width="210" /> | <img src="docs/showcase/android-tablet-landscape.png" alt="Android tablet yatay görünüm" width="520" /> |

---

## Temel Özellikler

- **Kişisel Koleksiyonlar:** Serbest, sayısal hedefli veya 200 hedefe kadar kişisel tamamlanabilir listeler; 10 kategori ve yerel/cihazdan kapak seçimi.
- **Fotoğraf Odaklı Anılar:** İz başına 10 fotoğrafa kadar çoklu fotoğraf, cihaz içi optimizasyon, EXIF yönlendirme ve otomatik GPS/EXIF temizliği.
- **12 Hazır Keşfet Şablonu:** *Türkiye'nin 81 Şehri*, *100 Yaşam Deneyimi*, *50 Kitap*, *100 Film*, *12 Ay 12 Anı* ve daha fazlası.
- **Favoriler & Paylaşım Kartları:** Kopyasız canlı favoriler ve cihaz üzerinde üretilen `1080×1350` PNG editoryal paylaşım kartları.
- **Kişisel Profil:** Görünen isim, isteğe bağlı kısa açıklama ve yerel profil fotoğrafı (otomatik sahipsiz medya temizliği).
- **Çevrimdışı PWA:** Derleme zamanında otomatik üretilen içerik hash'li Service Worker ile ilk kurulumdan sonra internet olmadan tam kullanım.
- **Şifreli Yedekleme (`.izbackup`):** `SHA-256` bütünlük doğrulamalı ve isteğe bağlı `AES-256-GCM` + `PBKDF2-SHA256` (`600,000` iterasyon) parolalı tam yedekleme ve atomik geri yükleme.

---

## Canlı Uygulama

**https://iz-app.iz-app.workers.dev**

---

## iPhone, iPad ve Android Kurulumu

### Android Telefon & Tablet (Google Chrome)
1. **Google Chrome** ile **https://iz-app.iz-app.workers.dev** adresini açın.
2. **Profil → İz Hakkında → İz'i Cihazına Kur** butonuna veya Chrome menüsü (**⋮**) → **Uygulamayı yükle** seçeneğine dokunun.

### iPhone & iPad (Safari)
1. **Safari** ile **https://iz-app.iz-app.workers.dev** adresini açın.
2. Araç çubuğundaki **Paylaş** simgesine dokunun.
3. **Ana Ekrana Ekle** → **Ekle** adımlarını izleyin.

Ayrıntılı rehberler: [iPhone](docs/IPHONE_INSTALLATION_TR.md) · [iPad](docs/IPAD_INSTALLATION_TR.md) · [Android Telefon](docs/ANDROID_INSTALLATION_TR.md) · [Android Tablet](docs/ANDROID_TABLET_INSTALLATION_TR.md) · [Android Uyumluluk](docs/ANDROID_COMPATIBILITY.md)

---

## Yerel Geliştirme

Gereksinimler: **Node.js 20+** ve **npm**.

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run preview
```

---

## Gizlilik ve Veri Sahipliği

- Tüm koleksiyon, anı, fotoğraf ve profil kayıtları yalnızca cihazındaki yerel IndexedDB içinde tutulur; hiçbir sunucuya gönderilmez.
- Otomatik bulut senkronizasyonu yoktur. iPhone ↔ iPad veri aktarımı için **Profil → Verilerim** üzerinden `.izbackup` yedeği alıp hedef cihazda geri yükleyebilirsiniz.
- Safari verilerinin temizlenmesi veya uygulamanın ana ekrandan silinmesi yerel verileri silebilir; düzenli `.izbackup` yedeği önerilir.

---

## Lisans

Kaynak kodlar ve özgün vektör ikonlar [MIT Lisansı](LICENSE) altındadır. `public/images/` altındaki üçüncü taraf fotoğraflar kendi açık lisanslarına (CC0, CC BY, CC BY-SA, FAL) tabidir; ayrıntılar için [ASSET_LICENSES.md](ASSET_LICENSES.md) dosyasına bakın.

Geliştirici: [@ErdemYy](https://github.com/ErdemYy)
