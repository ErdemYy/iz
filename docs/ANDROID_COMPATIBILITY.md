# İz — Android Compatibility & Technical Verification (`v1.1.0`)

## Supported Platforms & Browsers

| Platform | Primary Browser | Secondary Browsers | Status |
| :--- | :--- | :--- | :--- |
| **Android Phone** | Google Chrome | Samsung Internet, Microsoft Edge (Chromium) | Emulated QA Passed · Physical Device `PENDING USER VALIDATION` |
| **Android Tablet** | Google Chrome | Samsung Internet, Microsoft Edge (Chromium) | Emulated QA Passed · Physical Device `PENDING USER VALIDATION` |
| **iPhone / iPad** | Safari | — | Verified (`v1.0.2`), Zero Regression in `v1.1.0` |
| **Desktop Web** | Chrome, Edge, Safari, Firefox | — | Supported |

> Feature detection (`beforeinstallprompt`, `navigator.share`, `navigator.canShare`, `window.visualViewport`, `serviceWorker`) is used throughout. Unsupported browsers degrade cleanly without breaking core functionality.

## PWA Manifest & Adaptive Icons

- **Manifest:** `public/manifest.webmanifest`
  - Stable `id: "/"`, `start_url: "/"`, `scope: "/"`, `display: "standalone"`, `lang: "tr"`, `theme_color: "#F7F5F4"`, `background_color: "#F7F5F4"`.
  - Orientation is intentionally unlocked for portrait/landscape phones and tablets.
- **Icons:**
  - `192×192` standard (`purpose: "any"`) — `/icons/icon-192-v101.png`
  - `512×512` standard (`purpose: "any"`) — `/icons/icon-512-v101.png`
  - `192×192` adaptive maskable (`purpose: "maskable"`) — `/icons/icon-192-maskable.png`
  - `512×512` adaptive maskable (`purpose: "maskable"`) — `/icons/icon-512-maskable-v101.png`
  - Maskable icons keep the İz mountain+sun mark comfortably inside the inner 80% safe circle with opaque porcelain background so Circle, Squircle, Rounded Square, and Teardrop Android launcher masks never clip the logo or add white frames.
  - Existing inline `data:image/png;base64,...` `apple-touch-icon` for iOS remains untouched.

## Android System Back & History API

- `src/App.tsx` synchronizes active UI layers (Photo Viewer → Share/Confirmation Sheets → Form Modals → Sub-screens → Primary Tabs) with `window.history.pushState` / `popstate`.
- Pressing the Android system Back button or performing the system Back gesture closes the topmost layer first.
- Open form modals (`NewIzModal`, `CollectionFormModal`, `EditProfileModal`) guard against accidental single Back press data loss via a 3-second double-back confirmation toast (`Formu kapatmak için tekrar geri basın`).
- At the root tab level (depth `0`), Back is never blocked so Android exits the PWA naturally.

## Keyboard, Touch & Camera / Sharing

- **Virtual Keyboard (`VisualViewport`):** `src/main.tsx` syncs `window.visualViewport.height` to `--iz-vvh`, keeping form modals (`NewIzModal`, `CollectionFormModal`, `EditProfileModal`) and their submit buttons reachable when Gboard or Samsung Keyboard opens.
- **Camera & Gallery:** Standard `<input type="file" accept="image/*" multiple>` and on-demand `capture="environment"` / `capture="user"` inputs require zero upfront permissions; EXIF orientation is handled and EXIF/GPS metadata is stripped on-device during canvas optimization (max 10 photos/memory, 25 MB/file).
- **Web Share API:** `ShareIzModal` and `.izbackup` export use `navigator.canShare({ files })` + `navigator.share`, silently ignore user cancellation (`AbortError`), and fall back to standard file download when unsupported.

## Cross-Platform `.izbackup` Portability & Offline Support

- IndexedDB schema `v4` and `.izbackup` format `v1` are platform-independent and identical across iOS, iPadOS, Android, and Desktop.
- Auto-generated Service Worker (`iz-pwa-v1.1.0-*`) precaches all static bundles, local images, templates, and icons without ever touching IndexedDB user data during cache updates.
- Note: Android OS storage eviction or clearing Chrome site data can remove local browser storage; periodic `.izbackup` exports remain recommended.

## Emulated Viewport Matrix Verified (`v1.1.0`)

- **Android Phones (Zero Horizontal Overflow):** `320×640`, `360×800`, `360×780`, `393×873`, `412×915`, `432×960`
- **Android Tablets (Zero Horizontal Overflow):** `600×960`, `800×1280`, `900×1440`, `1280×800`, `1440×900`, `1024×1366`
- **iOS / iPadOS Regression:** `390×844`, `820×1180`
- **Physical Android Hardware:** `PENDING USER VALIDATION` (Playwright Chromium emulation is not reported as physical hardware testing).
