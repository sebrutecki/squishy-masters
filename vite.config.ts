import { defineConfig } from 'vite';

export default defineConfig({
  // Ścieżki względne, żeby gra działała pod adresem .../squishy-masters/
  base: './',
  build: { chunkSizeWarningLimit: 2000 },
});
