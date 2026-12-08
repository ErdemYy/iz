# Security Policy

## Local-First Security Architecture

İz is a static-only Progressive Web App with zero backend servers and zero user accounts:
- **Client-Side Storage:** All collections, memories, photos, and profile details stay exclusively in the user's browser IndexedDB.
- **Encrypted Backups:** Optional password-protected `.izbackup` archives use Web Crypto API `AES-256-GCM` with `PBKDF2-SHA256` (`600,000` iterations, 16-byte random salt, 12-byte random IV). Passwords are never stored anywhere.
- **Untrusted Archive Hardening:** Restore validates archive size, decompressed size, entry count, ZIP-bomb ratio, path traversal, duplicate paths, `SHA-256` checksums, schema integrity, foreign keys, and image magic bytes before touching IndexedDB.
- **HTTP Security Headers:** Production hosting enforces strict `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, and `Permissions-Policy`.

## Reporting a Vulnerability

If you discover a security issue in İz, please avoid posting exploit details publicly. Instead, report it privately via GitHub Security Advisories on the repository so it can be investigated and fixed responsibly.
