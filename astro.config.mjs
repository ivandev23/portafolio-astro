import { defineConfig } from 'astro/config';

// Para GitHub Pages en una subcarpeta: BASE_PATH=/Portafolio npm run build
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  devToolbar: { enabled: false },
});
