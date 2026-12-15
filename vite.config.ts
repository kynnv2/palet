import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Göreli yollar: GitHub Pages'te alt klasörde de (…/palet/) çalışır.
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 0 },
  test: { include: ['tests/**/*.test.ts'] },
});
