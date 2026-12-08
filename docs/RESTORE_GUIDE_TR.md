# İz — Yedekleme ve Geri Yükleme Rehberi

Bu rehber, İz uygulamasındaki koleksiyonlarını, anılarını ve fotoğraflarını nasıl yedekleyeceğini ve başka bir cihaza veya tarayıcıya nasıl güvenle geri yükleyeceğini adım adım açıklar.

## 1. Yedek Oluşturma

1. Alt menüden **Profil** sekmesine geç.
2. **Verilerim** satırına dokun.
3. **Yedek Oluştur** seçeneğini aç.
4. (İsteğe bağlı) Yedeğini parola ile korumak istersen **Parolayla Koru** anahtarını aç ve en az 6 karakterli parolanı iki kez gir.
   - *Önemli:* Parolan cihazında veya yedek dosyasında saklanmaz. Parolayı unutursan şifreli yedek açılamaz.
5. **Yedek Oluştur** butonuna dokun.
6. Hazır olduğunda **Dosyayı Kaydet / Paylaş** ile `.izbackup` dosyasını iCloud Drive, Dosyalar (Files) veya bilgisayarına kaydet.

## 2. Yedekten Geri Yükleme

1. **Profil → Verilerim → Yedekten Geri Yükle** ekranını aç.
2. **.izbackup Dosyası Seç** alanına dokunarak daha önce kaydettiğin yedek dosyasını seç.
3. Yedek şifreliyse parolanı gir ve **Doğrula ve Önizle** butonuna dokun.
4. Uygulama dosyanın SHA-256 bütünlüğünü ve şemasını doğrular; koleksiyon, İz, fotoğraf ve hedef sayılarını sana özetler.
5. **Devam Et** dediğinde onay ekranı açılır. İstersen burada **Önce Mevcut Verilerin Güvenlik Yedeğini Al** ile cihazdaki mevcut verilerini önce yedekleyebilirsin.
6. **Geri Yüklemeyi Onayla** butonuna dokun. İşlem tamamlandığında **Uygulamaya Dön** ile tüm koleksiyon ve fotoğraflarına kaldığın yerden devam edebilirsin.

## 3. Sorun Giderme

- **“Parola hatalı veya şifreli yedek dosyası bozulmuş.”** — Parolada büyük/küçük harf veya boşluk hatası olmadığını kontrol et.
- **“Yedek bütünlüğü doğrulanamadı.”** — Dosya aktarılırken eksik inmiş veya değiştirilmiş olabilir. Orijinal `.izbackup` dosyasını tekrar kullan.
- **“Bu yedek sürümü desteklenmiyor.”** — Yedek daha yeni bir İz sürümüyle oluşturulmuş olabilir; uygulamayı güncelleyip tekrar dene.
- **Cihazda alan yetersizliği:** Geri yükleme başarısız olursa mevcut verilerin atomik geri alma (rollback) sayesinde korunur. Cihazında boş alan açıp işlemi tekrarlayabilirsin.

## 4. Cihazlar Arası (iPhone ↔ iPad) ve Localhost → Production Aktarımı

- İz otomatik bulut senkronizasyonu yapmaz; her cihazdaki veriler bağımsız tutulur.
- Kaynak cihazdan **Profil → Verilerim → Yedek Oluştur** ile `.izbackup` dosyasını oluşturup **Dosyalar / iCloud Drive** veya AirDrop ile hedef cihaza aktarın ve **Yedekten Geri Yükle** ile yükleyin.
- *Unutma:* Geri yükleme işlemi otomatik birleştirme değil, hedef cihazdaki mevcut verileri doğrulanmış yedek ile değiştirme işlemidir.

