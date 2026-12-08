# İz — iPad Kurulum ve Kullanım Rehberi (TR)

## 1. Ana Ekrana Kurulum (iPadOS Safari)

1. iPad'inizde **Safari**'yi açın ve İz'in güvenli **HTTPS** üretim adresine gidin.
2. İlk çevrimiçi önbelleklemenin tamamlanmasını bekleyin (`Profil → İz Hakkında → Çevrimdışı kullanım: Hazır`).
3. Üst adres çubuğunun sağındaki **Paylaş** simgesine dokunun.
4. **Ana Ekrana Ekle** seçeneğini seçin ve **Ekle**'ye dokunun.

## 2. Dikey, Yatay ve Bölünmüş Ekran (Split View) Desteği

- Manifest ekran yönünü kilitlemez; İz iPad'de hem **dikey (portrait)** hem **yatay (landscape)** hem de dar bölünmüş ekran düzenlerinde dengeli editoryal ızgara ile çalışır.

## 3. iPhone ↔ iPad Manuel Veri Aktarımı

İz yerel öncelikli (*local-first*) bir uygulamadır; iPhone ve iPad arasında otomatik bulut senkronizasyonu yoktur. İki cihaz arasında veri aktarmak için:

1. Kaynak cihazda **Profil → Verilerim → Yedek Oluştur** ile `.izbackup` (isteğe bağlı parolalı) oluşturun.
2. **Dosyayı Kaydet / Paylaş** ile dosyayı **iCloud Drive / Dosyalar** veya AirDrop üzerinden hedef cihaza aktarın.
3. Hedef cihazda **Profil → Verilerim → Yedekten Geri Yükle** ekranından `.izbackup` dosyasını seçin.
4. Doğrulama özetini kontrol edin ve **Mevcut verileri değiştirme** onayını vererek geri yükleyin.
