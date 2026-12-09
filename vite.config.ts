import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Automatically builds a versioned, content-hashed production Service Worker (`dist/sw.js`)
 * from the actual emitted build files in `dist/`.
 * - Precaches HTML shell, hashed JS/CSS chunks, local images, icons, and manifest.
 * - Never forces `skipWaiting()` automatically (waits for explicit safe `SKIP_WAITING` message).
 * - Never touches IndexedDB user data during cache cleanup.
 */
function izPwaServiceWorkerPlugin(): Plugin {
  return {
    name: 'iz-pwa-service-worker',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      if (!fs.existsSync(distDir)) return;

      const precachePaths: string[] = [];
      const hash = crypto.createHash('sha256');

      const walk = (dir: string) => {
        const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
          a.name.localeCompare(b.name)
        );
        for (const entry of entries) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            walk(full);
          } else {
            const rel = '/' + path.relative(distDir, full).replace(/\\/g, '/');
            // Exclude SW itself, Cloudflare _headers, index.html (canonicalized to '/' by Cloudflare html_handling), source maps, and backup files
            if (
              rel === '/sw.js' ||
              rel === '/_headers' ||
              rel === '/index.html' ||
              rel.endsWith('.map') ||
              rel.endsWith('.izbackup')
            ) {
              continue;
            }
            precachePaths.push(rel);
            hash.update(rel);
            hash.update(fs.readFileSync(full));
          }
        }
      };

      walk(distDir);
      // Include index.html content in build hash so HTML changes always bump CACHE_NAME
      const indexHtmlPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtmlPath)) {
        hash.update('/index.html');
        hash.update(fs.readFileSync(indexHtmlPath));
      }

      const buildHash = hash.digest('hex').slice(0, 10);
      const cacheName = `iz-pwa-v1.1.0-${buildHash}`;
      const precacheList = Array.from(new Set(['/', ...precachePaths]));

      const swSource = `/* İz Production Service Worker — Auto-generated at build time */
const CACHE_NAME = ${JSON.stringify(cacheName)};
const CACHE_PREFIX = 'iz-pwa-';
const APP_VERSION = '1.1.0';
const PRECACHE_URLS = ${JSON.stringify(precacheList, null, 2)};

self.addEventListener('install', (event) => {
  // Atomic precache: if any critical asset fails, install rejects cleanly and old SW stays active.
  // Deliberately does NOT call self.skipWaiting() automatically so active forms/backups/restores are never interrupted.
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(PRECACHE_URLS);
    })
  );
});

self.addEventListener('activate', (event) => {
  // Clean ONLY old Service Worker caches; NEVER touches IndexedDB user data.
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
      .then(async () => {
        const allClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const client of allClients) {
          client.postMessage({
            type: 'SW_OFFLINE_READY',
            version: APP_VERSION,
            cacheName: CACHE_NAME,
            cachedCount: PRECACHE_URLS.length,
          });
        }
      })
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (data.type === 'GET_SW_STATUS') {
    const port = event.ports && event.ports[0];
    if (!port) return;
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.keys())
      .then((keys) => {
        port.postMessage({
          type: 'SW_STATUS',
          version: APP_VERSION,
          cacheName: CACHE_NAME,
          expectedCount: PRECACHE_URLS.length,
          cachedCount: keys.length,
          offlineReady: keys.length >= PRECACHE_URLS.length,
        });
      })
      .catch(() => {
        port.postMessage({
          type: 'SW_STATUS',
          version: APP_VERSION,
          cacheName: CACHE_NAME,
          expectedCount: PRECACHE_URLS.length,
          cachedCount: 0,
          offlineReady: false,
        });
      });
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/sw.js') return;

  // Navigation requests (SPA): network-first with immediate non-redirected cached '/' fallback offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic' && !response.redirected) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/', copy)).catch(() => {});
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          const cached = (await cache.match('/')) || (await cache.match('/index.html'));
          if (cached) {
            if (cached.redirected) {
              const body = await cached.arrayBuffer();
              return new Response(body, {
                status: 200,
                headers: { 'Content-Type': 'text/html; charset=utf-8' },
              });
            }
            return cached;
          }
          return new Response(
            'Çevrimdışı önbellek henüz hazır değil. Lütfen internet bağlantısıyla uygulamayı bir kez açın.',
            {
              status: 503,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            }
          );
        })
    );
    return;
  }

  // Static precached assets (hashed JS/CSS, icons, images, manifest): cache-first
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request, { ignoreSearch: false });
      if (cached) return cached;
      try {
        const networkResponse = await fetch(request);
        if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
          cache.put(request, networkResponse.clone()).catch(() => {});
        }
        return networkResponse;
      } catch {
        const fallback = await cache.match(url.pathname);
        if (fallback) return fallback;
        return new Response('', { status: 504 });
      }
    })
  );
});
`;

      fs.writeFileSync(path.join(distDir, 'sw.js'), swSource, 'utf8');
    },
  };
}

/**
 * iOS Safari "Add to Home Screen" could not download the touch icon over the network
 * for this origin (verified on a real iPhone: a data: URI icon works, a network icon does not).
 * Inline the 180x180 opaque PNG into index.html at build time so no icon request is needed.
 */
function izInlineTouchIconPlugin(): Plugin {
  return {
    name: 'iz-inline-touch-icon',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const iconPath = path.resolve(process.cwd(), 'public', 'iz-touch-icon-180.png');
        const dataUri = `data:image/png;base64,${fs.readFileSync(iconPath).toString('base64')}`;
        return html.replace('%IZ_TOUCH_ICON_DATA_URI%', dataUri);
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), izInlineTouchIconPlugin(), izPwaServiceWorkerPlugin()],
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
});
