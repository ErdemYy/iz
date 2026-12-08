# İz — Cloudflare Workers Static Assets Yayın Rehberi (TR)

Bu rehber, **İz** uygulamasının yalnızca statik üretim dosyalarını (`dist/`) **Cloudflare Workers Static Assets** ücretsiz planı üzerinden güvenli HTTPS ile yayınlama adımlarını açıklar.

> **Önemli Gizlilik Notu:** Bu yayın yalnızca uygulamanın HTML/JS/CSS/ikon/hazır görsel dosyalarını sunar. Hiçbir backend sunucusu, D1, R2, KV veya kullanıcı hesabı kullanılmaz. Kişisel koleksiyonlarınız ve fotoğraflarınız hiçbir zaman Cloudflare sunucularına gönderilmez; yalnızca cihazınızdaki IndexedDB içinde kalır. Hosting sağlayıcısının standart HTTP erişim kayıtları (örn. `/index.html` isteği) kişisel verilerinizin saklanması anlamına gelmez.

## 1. Ücretsiz Plan Uygunluğu (Cloudflare Workers Free)

- **Statik varlık istekleri:** Sınırsız ve ücretsiz (worker scripti olmadan doğrudan statik sunum).
- **Dosya sayısı sınırı:** Sürüm başına `20,000` dosya (İz üretim paketi yalnızca `27` dosyadır).
- **Tekil dosya boyutu sınırı:** `25 MiB` (İz paketindeki en büyük dosya `< 1 MiB`).
- **Kredi kartı zorunluluğu:** Ücretsiz plan için gerekli değildir.

## 2. Hazır Yapılandırma Dosyaları

- `wrangler.jsonc` — `assets.directory: "./dist"` ve `assets.not_found_handling: "single-page-application"`
- `public/_headers` (derlemede `dist/_headers` olarak kopyalanır) — `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy` ve uygun `Cache-Control` kuralları.

## 3. Yayınlama Adımları (Kullanıcı Tarafından Çalıştırılır)

1. Kendi tarayıcınızda ücretsiz Cloudflare hesabı oluşturun veya giriş yapın:
   - Resmi giriş sayfası: `https://dash.cloudflare.com/`
2. Proje kök dizininde üretim paketini doğrulayın:
   ```powershell
   npm.cmd run deploy:check
   ```
3. Wrangler ile kendi tarayıcınız üzerinden güvenli OAuth girişi yapın (parola veya API token koda yazılmaz):
   ```powershell
   npx.cmd wrangler login
   ```
4. Statik paketi Cloudflare Workers Static Assets üzerine yayınlayın:
   ```powershell
   npx.cmd wrangler deploy
   ```
5. Komut çıktısında verilen `https://<proje>.workers.dev` (veya kendi alan adınız) HTTPS adresini not edin.

## 4. Origin Kararlılığı Uyarısı

- iOS Safari ve PWA'lar IndexedDB verilerini **origin** (`https://...`) bazında izole eder.
- Localhost (`http://localhost:5173`) üzerindeki veriler production HTTPS adresine otomatik taşınmaz; geçiş için `Profil → Verilerim → Yedek Oluştur` ile `.izbackup` dosyası oluşturup yeni adreste geri yükleyin.
- Yayın adresi belirlendikten sonra gereksiz alan adı / origin değişikliklerinden kaçının.
