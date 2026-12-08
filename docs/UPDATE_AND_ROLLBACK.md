# İz — Güvenli Uygulama Güncellemesi ve Geri Dönüş Stratejisi (`UPDATE_AND_ROLLBACK.md`)

## 1. Güvenli Güncelleme Yaşam Döngüsü

1. Yeni bir üretim sürümü Cloudflare Workers Static Assets üzerine yayınlandığında `/sw.js` dosyasının içerik hash'i değişir (`iz-pwa-vX.Y.Z-<hash10>`).
2. Tarayıcı yeni `sw.js` dosyasını arka planda indirir ve tüm yeni hash'li JS/CSS/görsel dosyalarını **yeni önbellek adına** atomik olarak önbelleğe alır (`cache.addAll`).
3. İndirme yarım kalırsa (ör. bağlantı koparsa) yeni SW kurulumu reddedilir; mevcut çalışan sürüm ve önbellek hiçbir şekilde bozulmaz.
4. Kurulum başarıyla tamamlandığında yeni SW `waiting` durumunda bekler (zorunlu `skipWaiting` yapılmaz).
5. Kullanıcı aktif bir form doldurmuyorsa ve yedekleme/geri yükleme devam etmiyorsa sade bir bildirim gösterilir: **“İz'in yeni sürümü hazır.”** + **“Güncelle”**.
6. Kullanıcı **“Güncelle”** dediğinde `applySafePwaUpdate()` aktif engelleme (form, yedek, geri yükleme, kilit) olmadığını doğrular, diğer sekmelere `sw-update-activating` yayınlar, `SKIP_WAITING` gönderir ve `controllerchange` olayında sayfayı tek sefer yeniler.
7. IndexedDB kullanıcı verileri güncelleme sırasında **asla silinmez**.

## 2. Hatalı Üretim Güncellemesinden Geri Dönüş (Rollback)

Hatalı bir sürüm yayınlandığında geri dönüş adımları:

1. **Cloudflare Workers Rollback:** Cloudflare Dashboard (`Workers & Pages → iz-app → Deployments`) üzerinden veya CLI ile (`npx wrangler rollback`) bir önceki kararlı dağıtıma anında geri dönün.
2. **Service Worker Yenilemesi:** `/sw.js` başlığı `Cache-Control: no-cache, no-store, must-revalidate` olduğu için istemciler önceki kararlı `sw.js` sürümünü yeni bir SW değişikliği olarak algılar ve eski kararlı önbelleğe geri döner.
3. **Veritabanı Şema Güvenliği:** IndexedDB şema yükseltmeleri daima geriye dönük güvenli ve eklemeli (additive) tasarlanır; şema sürümü artmışsa eski sürümde `izDb.on('versionchange')` güvenli kapanış sağlar ve kullanıcıya sayfayı yenilemesi bildirilir.
4. **Kullanıcı Kurtarma:** Her zaman bağımsız `.izbackup` dosyası üzerinden herhangi bir kararlı sürümde veriler atomik olarak geri yüklenebilir.
