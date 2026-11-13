import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // Base hanya berlaku saat build. Kalau dipasang global, server pengembangan
  // ikut pindah ke /app/ dan alamat http://localhost:5173/ jadi 302.
  base: command === 'build' ? '/app/' : '/',
  server: {
    port: 5173,
    strictPort: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: './vitest.setup.ts',
    globals: true,
    css: true,
  },
  build: {
    // Hasil build masuk ke public/app milik Laravel, supaya satu
    // `php artisan serve` menyajikan SPA dan API sekaligus.
    outDir: '../public/app',
    emptyOutDir: true,
    // Rolldown (Vite 8) memakai codeSplitting, bukan manualChunks.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/ },
            { name: 'vendor-query', test: /node_modules[\\/]@tanstack[\\/]/ },
            { name: 'vendor-form', test: /node_modules[\\/](react-hook-form|zod|@hookform)[\\/]/ },
            { name: 'vendor', test: /node_modules[\\/]/ },
          ],
        },
      },
    },
  },
}))
