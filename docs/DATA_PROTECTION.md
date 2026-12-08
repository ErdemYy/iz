# İz — Veri Koruma ve Gizlilik Mimarisi

İz, kişisel anıların ve fotoğrafların tamamen kullanıcının kontrolünde kaldığı **yerel öncelikli (local-first)** bir PWA olarak tasarlanmıştır.

## 1. Gizlilik İlkeleri

- **Sunucusuz Mimari:** Kullanıcı verileri hiçbir üçüncü taraf sunucuya gönderilmez.
- **Çevrimdışı Çalışma:** Yedek oluşturma, şifreleme, doğrulama ve geri yükleme işlemleri tamamen cihaz içinde ve internet bağlantısı olmadan çalışır.
- **Sıfır Parola Saklama:** Şifreli yedek parolaları `IndexedDB`, `localStorage`, `sessionStorage` veya yedek dosyası içinde saklanmaz. Web Crypto API kullanılamıyorsa güvensiz bir geri dönüş (fallback) yapılmaz; şifreli yedekleme açıkça reddedilir.

## 2. Depolama Şeffaflığı

**Profil → Verilerim → Depolama** ekranı iki farklı ölçümü birbirine karıştırmadan sunar:

1. **Ölçülen Uygulama Verisi:** IndexedDB `media` tablosundaki gerçek Blob baytları + JSON kayıt boyutlarının toplamı.
2. **Tarayıcı Köken Tahmini (`navigator.storage.estimate()`):** Tarayıcının bu origin için bildirdiği tahmini toplam kullanım ve kota.
3. **Kalıcı Depolama (`navigator.storage.persisted()` / `persist()`):** Tarayıcı kalıcı depolama durumunu açıkça gösterir; garanti edilmiyorsa kullanıcı tek dokunuşla izin isteyebilir.

## 3. Atomik Geri Yükleme ve Yazma Kilidi

- Geri yükleme stratejisi açık ve deterministiktir: **mevcut veriler doğrulanmış yedek ile değiştirilir** (otomatik birleştirme yapılmaz).
- Tüm doğrulamalar (ZIP yapısı, SHA-256 checksum, şema, yabancı anahtarlar, medya magic-byte) tamamlanmadan mevcut IndexedDB verilerine dokunulmaz.
- Yazma aşaması tek bir Dexie `readwrite` transaction içinde atomik olarak yürütülür; herhangi bir hata veya kota aşımında transaction otomatik geri alınır (rollback).
- Geri yükleme sırasında `restoreWriteLock` aktif olur ve eşzamanlı kullanıcı mutasyonlarını engeller. Phase 06 itibarıyla kilit Web Locks API (`navigator.locks`), `localStorage` TTL kirası ve `BroadcastChannel` ile **sekmeler arası** olarak güçlendirilmiştir.
- İşlem sonrası kayıt sayıları (`collections`, `items`, `collectionTargets`, `media`) yedek manifesti ile karşılaştırılarak doğrulanır.

## 3.1 iOS / iPadOS Depolama ve Origin Sınırlamaları

- iOS/iPadOS tarayıcı ve PWA depolaması mutlak kalıcılık garantisi vermez (Safari verilerinin silinmesi, uygulamanın ana ekrandan kaldırılması veya cihaz depolama baskısı yerel verileri temizleyebilir).
- `http://localhost` verileri production `https://` adresine otomatik taşınmaz; Safari sekmesi ile Ana Ekran standalone uygulaması ayrı depolama alanları kullanabilir. Bu nedenle düzenli `.izbackup` yedeği önerilir.
- Yeni şifreli yedekler OWASP güncel rehberiyle uyumlu `PBKDF2-SHA256` (`600,000` iterasyon) kullanır; önceki `210,000` iterasyonlu yedekler tam uyumlu şekilde okunmaya devam eder.

## 4. Güvenli Demo Temizleme ve Tüm Verileri Silme

- **Demo İçeriklerini Kaldır:** Yalnızca başlangıç seed ID'sine sahip **ve** kullanıcı tarafından hiç değiştirilmemiş (başlık, kategori, kapak, hedef değişmemiş; içine kişisel anı eklenmemiş veya favorilenmemiş) demo koleksiyonlar ve bunların öğeleri kaldırılır. Kullanıcının düzenlediği demo koleksiyonlar ve içlerindeki öğeler korunur. `meta.demoSeeded = true` korunduğu için yenilemede demo veriler geri dönmez.
- **Tüm Verilerimi Sil:** `Gelişmiş Veri Yönetimi` altında katlı olarak bulunur, öncesinde `Önce Yedek Oluştur` seçeneği sunar ve iki adımlı açık onay gerektirir. Tüm kullanıcı tablolarını atomik olarak temizler; ancak `Keşfet` ekranındaki 12 hazır koleksiyon şablonu uygulama kodu içinde olduğundan etkilenmez.

## 5. Sakin Yedekleme Hatırlatıcısı

- Varsayılan olarak açık, kullanıcı tarafından **Profil → Verilerim** içinden kapatılabilir.
- Son yedekten bu yana 30 gün geçmişse veya hiç yedek alınmamışsa yalnızca `Verilerim` ekranında sakin bir bilgi satırı gösterilir; ana ekranı veya koleksiyon akışını kesintiye uğratmaz.
