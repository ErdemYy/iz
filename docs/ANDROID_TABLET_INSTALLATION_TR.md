# İz — Android Tablet Kurulum ve Kullanım Rehberi

Bu rehber, **İz — Hayatının Koleksiyonları** uygulamasının Samsung Galaxy Tab ve diğer Android tabletlerde kurulum ve dikey/yatay kullanım detaylarını açıklar.

## 1. Android Tablette Kurulum

1. Tabletinizde **Google Chrome** (önerilen) veya **Samsung Internet** ile **https://iz-app.iz-app.workers.dev** adresini açın.
2. **Profil → İz Hakkında → İz'i Cihazına Kur** butonuna veya tarayıcı adres çubuğundaki **Yükle** simgesine dokunun.
3. Onayladıktan sonra **İz** ana ekranınızdan tam ekran (`standalone`) uygulama olarak açılır.

## 2. Dikey, Yatay ve Bölünmüş Ekran Kullanımı

- İz, tablet ekran yönünü kilitlemez; hem **dikey** (`600×960`, `800×1280`, `900×1440`) hem **yatay** (`1280×800`, `1440×900`) yerleşimleri destekler.
- Geniş yatay ekranlarda Koleksiyonlar ve Keşfet galerileri otomatik olarak **3–4 sütunlu** ferah ızgara düzenine geçer.
- Formlar, düzenleme pencereleri ve yedekleme modalları geniş ekranlarda aşırı uzamaması için ortalanmış ve dengeli genişlikte (`436–444px`) sunulur.
- Android bölünmüş ekran (Split Screen) ve yeniden boyutlandırmada arayüz dinamik olarak uyum sağlar.

## 3. Samsung DeX ve Masaüstü Modu Notu

- Temel responsive kırılım noktaları geniş masaüstü pencerelerinde doğrulanmıştır; fiziksel Samsung DeX donanımı üzerinde henüz test edilmediğinden DeX için tam donanım sertifikasyonu iddia edilmemektedir.

## 4. Yedekleme ve Veri Güvenliği

- Tabletinizdeki anılar yalnızca yerel **IndexedDB** alanında saklanır.
- Android telefon, iPhone veya iPad ile veri aktarmak için **Profil → Verilerim** ekranından `.izbackup` yedeği oluşturup diğer cihazda **Yedekten Geri Yükle** ile açabilirsiniz.
