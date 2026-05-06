# Changelog

All notable changes to this project are documented in this file.

## [0.1.0] - 2026-05-05

First tagged release. Scope covers [`6c1ccdb`](https://github.com/akabbas/stance-n-motion/commit/6c1ccdb) (initial app) and [`6117bb2`](https://github.com/akabbas/stance-n-motion/commit/6117bb2) (copy pass + GitHub Pages).

### Added

- BJJ stance drilling timer (React, Vite, TypeScript): random or fixed hold and move lengths, session time goal, prep and mat breaks.
- Beeps and optional voice cues via the Web Speech API; weighted drill suggestions and rare two-move combos.
- Settings and lifetime round stats in `localStorage`; optional screen wake lock; Space / R / arrow keyboard shortcuts.
- Progressive Web App using `vite-plugin-pwa` (manifest, service worker, offline precache).
- Fonts bundled with the app (`@fontsource` Bebas Neue and Montserrat), no runtime Google Fonts.
- Electron wrapper and `electron-builder` targets for macOS (dmg, zip), Windows (NSIS, portable), and Linux (AppImage, deb).
- GitHub Actions **CI** workflow: `npm ci`, lint, tests, production build.
- Vitest tests for stats persistence helpers.
- `public/privacy.html` plus footer link; accessibility tweaks (`aria-live` for phase summaries, control labels, focus-visible styles).
- **GitHub Pages** deploy workflow (`.github/workflows/pages.yml`) that builds with `VITE_BASE_PATH` set to the repository path.
- `VITE_BASE_PATH` support in `vite.config.ts` for subdirectory hosting while keeping `./` as the default for Electron and root deploys.

### Changed

- User-facing copy and branding under **Stance N Motion**; coaching lines, drill labels, preset names, timer messages, and privacy page tightened.

[0.1.0]: https://github.com/akabbas/stance-n-motion/releases/tag/v0.1.0
