# Changelog

All notable changes to **İz** are documented in this file.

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
