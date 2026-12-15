import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Göreli yollar: GitHub Pages'te alt klasörde de (…/palet/) çalışır.
  base: './',
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    rollupOptions: { input: ['index.html', 'topluluk.html'] },
  },
  test: { include: ['tests/**/*.test.ts'] },
});
