# Stance N Motion

React + Vite + Electron drilling timer for BJJ stance and motion work: randomized or fixed hold/move phases, optional voice cues, and session stats kept locally.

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

## Deploy (static hosting)

Build output is static files in `dist/`. Deploy `dist/` to Netlify, Vercel, GitHub Pages, Cloudflare Pages, or any static host.

- **`vite.config.ts` uses `base: './'` for production builds** so Electron can load `dist/index.html` with relative asset URLs. That base also works when the site is served from the HTTPS root (for example `https://example.com/`).
- **Subdirectory hosting** (for example GitHub Pages project sites at `https://user.github.io/repo/`): set `base` to your repo path (for example `base: '/repo-name/'`) in `vite.config.ts`, rebuild, and configure your host accordingly.

## Progressive Web App (PWA)

The web build registers a service worker via `vite-plugin-pwa` and includes a web app manifest. **Installing or using install prompts requires a secure context — typically HTTPS** (localhost is exempt). Offline caching applies after the first successful load.

## Electron packaging & code signing

`electron-builder` targets **macOS** (default `electron:pack`), **Windows** (`electron:pack:win`), and **Linux** (`electron:pack:linux`). Release artifacts go under `release/`.

**macOS distribution outside your machine** usually requires Apple Developer Program membership: **code signing and notarization**. Typical environment variables used with electron-builder include:

- `CSC_LINK` — path or URL to signing certificate (often a `.p12`)
- `CSC_KEY_PASSWORD` — password for that certificate
- `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID` — used with notarization APIs

Configure these in your CI secrets or local shell; **never commit secrets**. Unsigned local builds can still run on your Mac with Gatekeeper prompts depending on settings.

## Privacy policy page

See [`public/privacy.html`](./public/privacy.html) (served at `/privacy.html` when deployed).
