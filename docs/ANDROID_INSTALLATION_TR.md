# İz — Android Telefon Kurulum Rehberi

Bu rehber, **İz — Hayatının Koleksiyonları** uygulamasını Android telefonlara kurulabilir ve çevrimdışı çalışabilen bir Progressive Web App (PWA) olarak yükleme adımlarını açıklar.

## 1. Google Chrome ile Kurulum (Önerilen)

1. Android telefonunuzda **Google Chrome** tarayıcısını açın ve şu adrese gidin:  
   **https://iz-app.iz-app.workers.dev**
2. İsterseniz doğrudan uygulama içinden **Profil → İz Hakkında → İz'i Cihazına Kur** butonuna dokunun.
3. Veya Chrome sağ üst köşesindeki **üç nokta (⋮)** menüsüne dokunun.
4. **Uygulamayı yükle** (bazı sürümlerde *Ana ekrana ekle → Yükle*) seçeneğine dokunun.
5. Onay penceresinde **Yükle** butonuna dokunun.
6. Kısa süre içinde **İz**, orijinal marka ikonuyla uygulama çekmecenize ve ana ekranınıza eklenecektir.

> **PWA Kurulumu vs. Basit Kısayol:** Chrome’da **Yükle** ile kurulan İz, tarayıcı adres çubuğu olmadan tam ekran (`standalone`) çalışır, ayrı uygulama penceresinde açılır ve çevrimdışı önbelleğini kullanır. Yalnızca yer imi kısayolu oluşturmak yerine **Yükle** seçeneğini kullanmanız önerilir.

## 2. Samsung Internet ile Kurulum

1. **Samsung Internet** tarayıcısında https://iz-app.iz-app.workers.dev adresini açın.
2. Adres çubuğundaki **indirme/ekle** simgesine veya sağ alt menüye (**≡**) dokunun.
3. **Sayfayı ekle → Ana ekran** adımlarını izleyin ve **Ekle** ile onaylayın.

## 3. Yedekleme ve Cihazlar Arası Aktarım (`.izbackup`)

- Tüm verileriniz (koleksiyonlar, anılar, fotoğraflar, profil) yalnızca cihazınızdaki yerel **IndexedDB** alanında tutulur; hiçbir sunucuya gönderilmez.
- Yedek almak için **Profil → Verilerim → Yedek Oluştur** adımlarını kullanın (isteğe bağlı parola ile AES-256-GCM şifreleme desteklenir).
- Oluşan `.izbackup` dosyasını Android **Dosyalar** uygulamasında, harici depolamada veya kendi tercih ettiğiniz bulut sürücüsünde saklayabilirsiniz.
- Aynı `.izbackup` dosyası **Android ↔ iPhone ↔ iPad** arasında doğrudan uyumludur. Geri yükleme mevcut verilerin yerine doğrulanmış yedeği yazar.

## 4. Çevrimdışı Kullanım ve Depolama Notu

- İlk çevrimiçi açılış ve Service Worker önbelleklemesi tamamlandıktan sonra İz, uçak modunda veya internet bağlantısı olmadan çalışır.
- Chrome site verilerinin temizlenmesi veya uygulamanın kaldırılması yerel IndexedDB verilerini silebilir; düzenli `.izbackup` yedeği almanız önerilir.
