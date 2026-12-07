import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      registerType: 'prompt',
      manifest: false,
      injectRegister: false,
      injectManifest: {
        globPatterns: [
          '**/*.{js,css,html,woff2,woff,ico,webmanifest}',
          'icons/*.png',
          'brand/logo-qasa-willay-*.png',
          'brand/favicon*.png',
          'brand/apple-touch-icon-180.png'
        ],
        globIgnores: ['descargas/**', '**/404.html', '**/*.apk', '_headers', '_redirects', '.well-known/**']
      }
    })
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  build: {
    target: 'chrome90',
    cssTarget: 'chrome90'
  }
});
