# İz — Fiziksel iPhone & iPad Kabul Kontrol Listesi (TR)

> **Durum:** `PENDING USER VALIDATION`  
> Bu testler kullanıcının gerçek iPhone ve iPad cihazlarında, Cloudflare HTTPS yayını sonrasında manuel olarak doğrulanacaktır. Hiçbir madde masaüstü emülasyonuna dayanarak tamamlandı olarak işaretlenmemiştir.

---

## A. iPhone Kabul Testleri (`PENDING USER VALIDATION`)

- [ ] **1.** Safari üzerinden İz'in güvenli HTTPS üretim adresini aç.
- [ ] **2.** Safari → Paylaş → **Ana Ekrana Ekle** adımıyla ana ekrana kur.
- [ ] **3.** Ana ekrandaki **İz** ikonundan uygulamayı aç.
- [ ] **4.** Safari adres çubuğu olmadan tam ekran (**standalone**) görünümü ve safe-area hizalamasını doğrula.
- [ ] **5.** Yeni bir koleksiyon oluştur.
- [ ] **6.** Fotoğraf galerisinden fotoğraf seçerek İz ekle.
- [ ] **7.** Kamerayla yeni fotoğraf çekerek İz ekle.
- [ ] **8.** Tek bir İz'e birden fazla fotoğraf ekle ve tam ekran görüntüleyicide incele.
- [ ] **9.** Bir İz'i favorilere ekle ve `Profil → Favori İzler` altında doğrula.
- [ ] **10.** `Keşfet` üzerinden bir hazır koleksiyon başlat ve en az bir challenge hedefini tamamla.
- [ ] **11.** `Profil → Verilerim → Yedek Oluştur` ile normal `.izbackup` yedeği oluştur.
- [ ] **12.** `Parolayla Koru` ile şifreli `.izbackup` yedeği oluştur.
- [ ] **13.** Yedek dosyasını iOS **Dosyalar (Files) / iCloud Drive** uygulamasına kaydet.
- [ ] **14.** `Yedekten Geri Yükle` ekranından Dosyalar uygulamasındaki normal ve şifreli yedeği seçip geri yükle.
- [ ] **15.** Bir İz için `1080×1350` PNG paylaşım kartı üret ve iOS Paylaşım Menüsü ile paylaş/kaydet.
- [ ] **16.** iPhone'da **Uçak Modu**'nu aç (Wi-Fi ve Hücresel kapalı).
- [ ] **17.** Uygulamayı uygulama değiştiriciden tamamen kapat ve ana ekrandan tekrar aç.
- [ ] **18.** İnternet olmadan yeni bir İz ve fotoğraf ekle.
- [ ] **19.** iPhone'u yeniden başlat ve eklenen tüm koleksiyon/İz/fotoğrafların korunduğunu doğrula.
- [ ] **20.** Yeni bir üretim güncellemesi yayınlandığında **“İz'in yeni sürümü hazır.”** bildiriminden güncelle ve kayıtların korunduğunu doğrula.

---

## B. iPad Kabul Testleri (`PENDING USER VALIDATION`)

- [ ] **1.** Dikey (portrait) yerleşimde Ana Sayfa, Koleksiyonlar, Koleksiyon Detayı, Verilerim ve İz Hakkında ekranlarını kontrol et.
- [ ] **2.** Yatay (landscape) yerleşimde carousel, 3 sütunlu galeri ve modal hizalamalarını kontrol et.
- [ ] **3.** Carousel dokunmatik kaydırma davranışını doğrula.
- [ ] **4.** Fotoğraf galerisi ve tam ekran yakınlaştırma hareketlerini doğrula.
- [ ] **5.** Sanal klavye açıkken `Yeni İz` ve `Yeni Koleksiyon` formlarındaki giriş alanlarının ve `Kaydet` butonunun erişilebilir olduğunu doğrula.
- [ ] **6.** Safari'den Ana Ekrana Ekle ile **standalone** görünümü doğrula.
- [ ] **7.** İnternet kapalıyken uygulamayı kapatıp yeniden aç.
- [ ] **8.** iPad'den `.izbackup` yedeği oluşturup Dosyalar'a kaydet.
- [ ] **9.** iPhone'dan aktarılan `.izbackup` (normal ve şifreli) yedeğini iPad'de geri yükle ve tüm fotoğraf/koleksiyonların eksiksiz geldiğini doğrula.
