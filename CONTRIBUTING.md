# Contributing to İz

Thank you for your interest in **İz**!

## Core Principles
- **Privacy & Local-First:** Never introduce telemetry, analytics, tracking, or server-side storage of personal user data.
- **Minimalist Light Aesthetic:** Preserve the warm porcelain light theme, photo-first cards, generous whitespace, and understated typography documented in `docs/DESIGN_SYSTEM.md`.
- **Data Safety:** Any IndexedDB schema change must be strictly additive and lossless.

## Development Workflow
1. Fork the repository and create a descriptive branch from `main`.
2. Install dependencies with `npm install`.
3. Verify zero TypeScript and build errors before opening a Pull Request:
   ```bash
   npm run typecheck
   npm run build
   ```
4. Keep Pull Requests focused, concise, and well-tested.
