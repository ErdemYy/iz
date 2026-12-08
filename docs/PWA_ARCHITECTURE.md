# İz — Production PWA Mimarisi (`PWA_ARCHITECTURE.md`)

## 1. Genel Mimari

İz, **React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + Dexie 4 (IndexedDB) + fflate** üzerine kurulu, sıfır backend'li (static-only) bir Progressive Web App'tir.

- **Statik Barındırma:** Cloudflare Workers Static Assets (`wrangler.jsonc`, `dist/`).
- **Veri Katmanı:** IndexedDB (`iz-local-db`, şema `v3`) + ikili `Blob` fotoğraf depolama.
- **Güvenlik Başlıkları:** `public/_headers` → `dist/_headers` (CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).

## 2. Manifest ve İkon Seti

- `public/manifest.webmanifest`: kararlı `"id": "/"`, `"start_url": "/"`, `"scope": "/"`, `"display": "standalone"`, `"lang": "tr"`, yön kilidi yok (iPhone dikey + iPad dikey/yatay).
- İkonlar (`public/icons/`): `apple-touch-icon.png` (`180×180`, opak zemin), `icon-192.png` (`192×192`), `icon-512.png` (`512×512`), `icon-512-maskable.png` (`512×512`, %80 güvenli alan), `favicon-32x32.png`, `favicon-16x16.png`, `iz-icon.svg`.

## 3. Otomatik Derleme Zamanlı Service Worker (`vite.config.ts`)

`izPwaServiceWorkerPlugin`, her `npm run build` çalıştırıldığında `dist/` içindeki gerçek üretim dosyalarını tarar, SHA-256 içerik özetiyle benzersiz `CACHE_NAME` (`iz-pwa-v0.6.0-<hash10>`) oluşturur ve `dist/sw.js` dosyasını otomatik üretir:

- **Atomik Precache:** HTML kabuğu, hash'li JS/CSS paketleri, manifest, 7 ikon ve tüm yerel kapak/görseller (`26` URL). Herhangi bir dosya başarısız olursa kurulum temiz biçimde reddedilir ve mevcut çalışan SW korunur.
- **Zorunlu Olmayan Aktivasyon:** `install` aşamasında `skipWaiting()` çağrılmaz; uygulama güvenli anı bekler.
- **Fetch Stratejisi:**
  - `navigate` (SPA): Network-first + çevrimdışı `/index.html` fallback.
  - `/assets/*`, `/icons/*`, `/images/*`: Cache-first.
  - `/sw.js`: `no-cache, no-store, must-revalidate` (güncelleme algılama garantisi).
- **IndexedDB İzolasyonu:** `activate` sırasında yalnızca eski `iz-pwa-*` Cache Storage kayıtları silinir; IndexedDB kullanıcı verilerine dokunulmaz.
- **Geliştirme Ortamı Koruması:** `src/pwa/swManager.ts`, `import.meta.env.DEV` ortamında mevcut SW kayıtlarını otomatik kaldırır.

## 4. Sekmeler Arası Koordinasyon (`src/backup/crossTabLock.ts`)

- Web Locks API (`navigator.locks`) + `localStorage` TTL kilidi + `BroadcastChannel('iz-app-sync-v1')` ile geri yükleme ve güncelleme sırasında eşzamanlı yazma çakışmaları engellenir.
- `izDb.on('versionchange')` dinleyicisi eski sekme ile yeni şema sürümü arasında güvenli kapanış sağlar.
