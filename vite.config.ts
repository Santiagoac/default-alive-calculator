import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Two pages, same app: / (Spanish) and /en/ (English). Each has its own
// static text and metadata so search engines index both languages.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        es: resolve(__dirname, 'index.html'),
        en: resolve(__dirname, 'en/index.html'),
      },
    },
  },
});
