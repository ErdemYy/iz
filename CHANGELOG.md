# Changelog

All notable changes to **İz** are documented in this file.

## [1.1.0] — 2026-12-09

### Added
- **Cross-Platform Android Phone & Tablet PWA Support:**
  - Real Chromium `beforeinstallprompt` capture in `swManager.ts` and minimal **"İz'i Cihazına Kur"** button inside **Profil → İz Hakkında** (hidden automatically when already running standalone), alongside platform-specific Android Chrome / Samsung Internet and iPhone / iPad Safari manual install guides.
  - Added `192×192` adaptive maskable icon (`/icons/icon-192-maskable.png`) to `manifest.webmanifest` alongside existing `192×192`, `512×512`, and `512×512` maskable icons with verified 80% Android launcher safe-zone clearance.
  - Added **Android System Back Button & Gesture Navigation** via History API (`pushState` / `popstate`) in `App.tsx`: closes Photo Viewer, sheets, modals (with 3-second accidental-back form protection), and sub-screens cleanly without trapping the user at the root tab.
  - Added `VisualViewport` height synchronization (`--iz-vvh`) in `main.tsx` and form modals so Gboard / Samsung Keyboard never obscures submit actions.
  - Refined responsive breakpoints for compact Android phones (`320×640`+) and Android portrait/landscape tablets (`600×960`–`1440×900`, 3–4 column grids).
- **Android Documentation & Showcase:** Added `docs/ANDROID_INSTALLATION_TR.md`, `docs/ANDROID_TABLET_INSTALLATION_TR.md`, `docs/ANDROID_COMPATIBILITY.md`, and Android phone/tablet showcase visuals in `README.md` and `README_TR.md`.

## [1.0.2] — 2026-12-09

### Fixed
- **iOS Home Screen Icon (Inline Data URI):** Real-device iPhone testing confirmed that inlining the opaque `180×180` brand PNG directly into `<link rel="apple-touch-icon" href="data:image/png;base64,...">` at build time (`izInlineTouchIconPlugin`) resolves the iOS Safari WebClip icon fetch issue on `workers.dev` so the custom İz brand icon displays reliably on the Home Screen.
- **iOS Standalone PWA Back Button & Navigation:**
  - Added frosted high-contrast circular surfaces and `fixed` safe-area-aware positioning to top Back (`<`) and menu (`•••`) controls on `CollectionDetailScreen`, `IzDetailScreen`, and `TemplatePreviewScreen`, ensuring the Back button never blends into dark cover photos or scrolls off-screen in iOS standalone mode.
  - Made the top Back header sticky with safe-area padding on `DiscoverScreen`, `FavoritesScreen`, `CompletedCollectionsScreen`, `MyDataScreen`, and `AboutAppScreen`.
  - Added native-style left-edge swipe-back gesture support in `App.tsx` across all sub-screens for standalone iOS usage where Safari's browser toolbar is hidden.

## [1.0.1] — 2026-12-08

### Fixed
- **iOS Home Screen Icon (Apple Touch Icon):** Added root-level opaque `180×180` PNG icons (`/apple-touch-icon.png`, `/apple-touch-icon-180x180.png`, `/apple-touch-icon-precomposed.png`) so Cloudflare Workers SPA fallback (`not_found_handling: "single-page-application"`) no longer serves `text/html` to iOS Safari root icon probes (which caused iOS to display the fallback monogram letter `"İ"`).
- **Safari Icon Cache Busting:** Added versioned icon paths (`-v101.png`) in `index.html`, `manifest.webmanifest`, and the auto-generated `iz-pwa-v1.0.1-*` Service Worker precache.

## [1.0.0] — 2026-12-08

### Added
- **Clean Personal First-Run Experience:** Removed automatic demo seeding; brand-new installs start empty with a single-screen welcome (`WelcomeScreen`) for optional name and local profile photo, plus a serene empty Home state (`İlk koleksiyonun`).
- **Personal Profile (`ProfileScreen` & `EditProfileModal`):** Local display name, optional bio, circular avatar (gallery + on-demand camera capture, initial monogram fallback, safe orphan Blob cleanup), and real collection/memory/completed counts.
- **IndexedDB `v4` Schema Migration:** Lossless upgrade adding the `profile` table while keeping existing users' data intact and skipping onboarding automatically if collections already exist.
- **Profile Backup Integration:** `.izbackup` archives now include `data/profile.json` and avatar media (both normal and AES-256-GCM encrypted) with full backwards compatibility for `v3` backups.
- **Production PWA & Offline Architecture:** Auto-generated, content-hashed Service Worker (`dist/sw.js`), full Apple/maskable icon set, safe non-interrupting update banner, `İz Hakkında` screen, and Cloudflare Workers Static Assets (`wrangler.jsonc` + `public/_headers`).
- **Backup, Restore & Data Protection:** Portable `.izbackup` ZIP format with `SHA-256` checksums, OWASP `PBKDF2-SHA256` (`600,000` iterations) + `AES-256-GCM` encryption, untrusted archive hardening, cross-tab restore locks, and atomic rollback.
- **Collections, Memories & Discovery:** 10 categories, free/numeric/checklist collections (up to 200 custom targets), 12 curated templates in `Keşfet`, up to 10 photos per memory with EXIF/GPS stripping, full-screen viewer, favorites, and `1080×1350` PNG share cards.
