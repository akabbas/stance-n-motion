# Stance N Motion

React + Vite + Electron timer for BJJ stance drilling: random or fixed hold and move phases, optional voice, stats kept on the device.

## Scripts

```bash
npm install
npm run dev              # Vite dev server
npm run build            # Typecheck + production bundle (dist/)
npm run lint             # ESLint
npm test                 # Vitest (unit tests)
npm run preview          # Preview production build locally
npm run electron:dev     # Vite + Electron against localhost
npm run electron:pack    # Build app then package for macOS (dmg + zip)
npm run electron:pack:win    # Build + Windows targets (NSIS installer + portable)
npm run electron:pack:linux  # Build + Linux targets (AppImage + deb)
```

## GitHub Pages

This repo includes **Deploy to GitHub Pages** (`.github/workflows/pages.yml`). On each push to `main` the workflow sets `VITE_BASE_PATH` to `/<repository-name>/` so assets load correctly at `https://<user>.github.io/<repository-name>/`.

1. Repo **Settings → Pages**: set **Source** to **GitHub Actions**.
2. After the first workflow run, open the deployment URL from the workflow summary.

Local Electron builds still use the default `npm run build` (relative `./` base). The Pages workflow passes `VITE_BASE_PATH` only in that job.

## Deploy (other static hosts)

Build output is static files in `dist/`. Deploy `dist/` to Netlify, Vercel, Cloudflare Pages, or any static host.

- **Default production `base` is `./`** in `vite.config.ts` so Electron can open `dist/index.html` and so hosts at the domain root work without edits.
- **Subdirectory hosting**: set the `VITE_BASE_PATH` env var when building (must include leading and trailing slashes, e.g. `/stance-n-motion/`), matching your host path.

## Progressive Web App (PWA)

The web build registers a service worker via `vite-plugin-pwa` and ships a manifest. **Install prompts need a secure context, usually HTTPS** (localhost counts). Offline caching starts after the first full load.

## Electron packaging & code signing

`electron-builder` targets **macOS** (default `electron:pack`), **Windows** (`electron:pack:win`), and **Linux** (`electron:pack:linux`). Release artifacts go under `release/`.

**macOS distribution outside your machine** usually requires Apple Developer Program membership: **code signing and notarization**. Typical environment variables used with electron-builder include:

- `CSC_LINK`: path or URL to the signing certificate (often `.p12`)
- `CSC_KEY_PASSWORD`: password for that file
- `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`: used for notarization

Configure these in your CI secrets or local shell; **never commit secrets**. Unsigned local builds can still run on your Mac with Gatekeeper prompts depending on settings.

## Privacy policy page

See [`public/privacy.html`](./public/privacy.html) (served as `/privacy.html` at the site root, or under your `VITE_BASE_PATH` on GitHub Pages).
