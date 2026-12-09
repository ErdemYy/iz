<p align="center">
  <img src="docs/showcase/app-icon.png" alt="İz App Icon" width="84" />
</p>

<h1 align="center">İz</h1>

<p align="center">
  <strong>Collect the moments that make you.</strong><br />
  A calm, privacy-first personal collection &amp; memory journal for iPhone, iPad, Android, Android Tablet, and Web.
</p>

<p align="center">
  <a href="https://iz-app.iz-app.workers.dev"><strong>Live App</strong></a> ·
  <a href="README_TR.md">Türkçe</a> ·
  <a href="CHANGELOG.md">v1.1.0</a> ·
  <a href="LICENSE">MIT License</a>
</p>

<p align="center">
  <code>v1.1.0</code> · <code>React 19</code> · <code>TypeScript</code> · <code>Local-First PWA</code> · <code>iPhone · iPad · Android · Android Tablet · Web</code> · <code>MIT</code>
</p>

<p align="center">
  <img src="docs/showcase/hero.webp" alt="İz — Hayatının koleksiyonları product showcase" width="100%" />
</p>

---

## About İz

**İz** (*“Hayatının koleksiyonları”*) turns meaningful life experiences — travels, books, milestones, films, personal projects, and everyday memories — into serene, photo-first visual collections.

Everything lives strictly on your device in IndexedDB. There are no accounts, no cloud servers, no ads, and no tracking.

---

## Product Screenshots

*Captured from the production web application in desktop browser emulation using synthetic showcase data.*

| Home Carousel | Collections & Discover | Memory Detail | Challenge Progress |
| :---: | :---: | :---: | :---: |
| <img src="docs/showcase/home.webp" alt="Home screen" width="210" /> | <img src="docs/showcase/discover.webp" alt="Discover templates" width="210" /> | <img src="docs/showcase/memory-detail.webp" alt="Memory detail screen" width="210" /> | <img src="docs/showcase/challenge.webp" alt="Checklist challenge screen" width="210" /> |

<p align="center">
  <img src="docs/showcase/ipad.webp" alt="iPad landscape layout" width="760" />
</p>

| Android Phone | Android Tablet (Landscape) |
| :---: | :---: |
| <img src="docs/showcase/android-phone-home.png" alt="Android phone home screen" width="210" /> | <img src="docs/showcase/android-tablet-landscape.png" alt="Android tablet landscape layout" width="520" /> |

---

## Key Features

- **Personal Collections:** Create free-form, numeric-goal, or custom checklist collections (up to 200 targets) with 10 categories and custom or preset covers.
- **Photo Memories:** Attach up to 10 photos per memory with on-device optimization, EXIF orientation handling, and automatic GPS/EXIF stripping.
- **12 Built-in Templates:** Ready-to-start checklists including *81 Cities of Turkey*, *100 Life Experiences*, *50 Books*, *100 Films*, *12 Months 12 Memories*, and more.
- **Favorites & Shareable Cards:** Bookmark favorite memories and export minimalist `1080×1350` PNG editorial cards directly on-device.
- **Personal Profile:** Customize your display name, optional bio, and local profile photo with automatic orphan media cleanup.
- **Offline-First PWA:** Auto-generated, content-hashed Service Worker caches all static assets for full offline use after the first load.
- **Portable Encrypted Backups (`.izbackup`):** Export and atomically restore all collections, memories, photos, and profile data with `SHA-256` integrity checks and optional Web Crypto `AES-256-GCM` + `PBKDF2-SHA256` (`600,000` iterations) encryption.

---

## Live App

Open directly on iPhone, iPad, or desktop:

**https://iz-app.iz-app.workers.dev**

---

## Installing on iPhone, iPad & Android

### Android Phone & Tablet (Google Chrome)
1. Open **https://iz-app.iz-app.workers.dev** in **Google Chrome**.
2. Open **Profile → İz Hakkında** and tap **İz'i Cihazına Kur** (when prompted by Chrome), or tap Chrome's menu (**⋮**) → **Install app**.
3. Launch **İz** from your Home Screen or App Drawer for the full-screen standalone experience.

### iPhone & iPad (Safari)
1. Open **https://iz-app.iz-app.workers.dev** in **Safari**.
2. Tap the **Share** button in Safari's toolbar.
3. Select **Add to Home Screen** and tap **Add**.
4. Launch **İz** from your Home Screen for the full-screen standalone experience.

Detailed guides: [iPhone (TR)](docs/IPHONE_INSTALLATION_TR.md) · [iPad (TR)](docs/IPAD_INSTALLATION_TR.md) · [Android (TR)](docs/ANDROID_INSTALLATION_TR.md) · [Android Tablet (TR)](docs/ANDROID_TABLET_INSTALLATION_TR.md) · [Android Compatibility](docs/ANDROID_COMPATIBILITY.md)

---

## Local Development

Requirements: **Node.js 20+** and **npm**.

```bash
# Install dependencies
npm install

# Start local development server (http://localhost:5173)
npm run dev

# Type-check
npm run typecheck

# Build production static bundle (dist/ + auto-generated dist/sw.js)
npm run build

# Preview production bundle locally (http://localhost:4173)
npm run preview
```

---

## Technology Stack

- **React 19** & **TypeScript 5.8**
- **Vite 6** (with custom build-time Service Worker precache generator)
- **Tailwind CSS v4**
- **Motion 12** (with `prefers-reduced-motion` support)
- **Dexie 4** (IndexedDB `v4` schema with lossless migrations & native `Blob` storage)
- **fflate** (streaming/binary ZIP archives for `.izbackup`)
- **Web Crypto API** (`AES-256-GCM`, `PBKDF2-SHA256`, `SHA-256`)
- **Cloudflare Workers Static Assets** (static-only HTTPS hosting)

---

## Architecture

```text
┌──────────────────────────────────────────────────────────┐
│                 User Device (iPhone / iPad / Web)        │
│                                                          │
│  React 19 + TypeScript UI  ──▶  Dexie 4 (IndexedDB v4)   │
│         │                         • collections & targets│
│         │                         • items & itemMedia    │
│         │                         • profile & meta       │
│         │                         • binary photo Blobs   │
│         ▼                                                │
│  Service Worker (dist/sw.js)   Backup Engine (.izbackup) │
│   • Offline static cache        • ZIP + SHA-256          │
│   • Safe update lifecycle       • Optional AES-256-GCM   │
└──────────────────────────────────────────────────────────┘
                         ▲
                         │ HTTPS static assets only (no user data sent)
                         ▼
         Cloudflare Workers Static Assets (dist/)
```

---

## Privacy & Data Ownership

- **100% Local-First:** All collections, memories, photos, and profile data remain inside your browser's local IndexedDB storage. Zero user data is sent to any server.
- **No Automatic Cloud Sync:** Devices stay independent. To transfer data between iPhone and iPad, export a `.izbackup` file from **Profil → Verilerim** and restore it on the target device.
- **Browser Storage Transparency:** Browser/iOS storage is not guaranteed permanent if Safari data is cleared or an app is removed from the Home Screen. Regular `.izbackup` backups to Apple Files / iCloud Drive are recommended.

---

## Documentation

- [Design System](docs/DESIGN_SYSTEM.md)
- [Data Model](docs/DATA_MODEL.md)
- [Backup Format (`.izbackup`)](docs/BACKUP_FORMAT.md)
- [Data Protection & Privacy](docs/DATA_PROTECTION.md)
- [PWA Architecture](docs/PWA_ARCHITECTURE.md)
- [Update & Rollback Strategy](docs/UPDATE_AND_ROLLBACK.md)
- [Cloudflare Deployment Guide (TR)](docs/DEPLOYMENT_GUIDE_TR.md)
- [Device Acceptance Checklist (TR)](docs/DEVICE_ACCEPTANCE_CHECKLIST_TR.md)
- [Security Policy](SECURITY.md)

---

## License

Source code and original vector artwork are licensed under the [MIT License](LICENSE).  
Third-party photography assets in `public/images/` are licensed separately under CC0, CC BY, CC BY-SA, and Free Art License — see [ASSET_LICENSES.md](ASSET_LICENSES.md) for full file-by-file attribution.

## Credits

Created by [@ErdemYy](https://github.com/ErdemYy).
