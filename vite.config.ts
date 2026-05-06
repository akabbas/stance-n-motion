import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

const repoPagesBase =
  typeof process.env.VITE_BASE_PATH === 'string' && process.env.VITE_BASE_PATH.length > 0
    ? process.env.VITE_BASE_PATH
    : null

export default defineConfig(({ command }) => ({
  // Default production base is `./` so Electron `loadFile(dist/index.html)` resolves assets.
  // For GitHub Pages project sites, CI sets `VITE_BASE_PATH` (e.g. `/stance-n-motion/`).
  base: command === 'build' ? (repoPagesBase ?? './') : '/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['favicon.svg', 'icons.svg'],
      manifest: {
        name: 'Stance N Motion',
        short_name: 'Stance N Motion',
        description: 'BJJ stance drilling timer with voice cues and local session stats',
        theme_color: '#0a0a0a',
        background_color: '#0a0a0a',
        display: 'standalone',
        start_url: './',
        scope: './',
        icons: [
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,woff,ttf}'],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
}))
