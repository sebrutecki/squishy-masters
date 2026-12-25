import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Ścieżki względne, żeby gra działała pod adresem .../squishy-masters/
  base: './',
  // numer wersji na pierwszym ekranie: kiedy gra została zbudowana
  define: {
    __VERSION__: JSON.stringify(
      new Date().toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
    ),
  },
  build: { chunkSizeWarningLimit: 2000 },
  plugins: [
    // ikona na ekranie głównym i granie bez internetu; nowa wersja pobiera się sama
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png', 'icon.svg'],
      workbox: { globPatterns: ['**/*.{js,css,html,png,svg,m4a}'], maximumFileSizeToCacheInBytes: 3_000_000 },
      manifest: {
        name: 'Squishy Masters',
        short_name: 'Squishy',
        lang: 'pl',
        display: 'fullscreen',
        orientation: 'landscape',
        start_url: './',
        scope: './',
        background_color: '#ffd6e8',
        theme_color: '#ffd6e8',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
