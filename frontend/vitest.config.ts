import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Resolve the PWA virtual module for coverage without generating a service worker.
  plugins: [react(), VitePWA({ disable: true })],
  define: { __APP_VERSION__: JSON.stringify('0.0.0-test') },
  resolve: { alias: {
    '@': fileURLToPath(new URL('./src', import.meta.url)),
  } },
  test: {
    environment: 'happy-dom',
    globals: true,
    testTimeout: 30000,
    include: ['tests/**/*.spec.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      thresholds: { statements: 26, branches: 18, functions: 25, lines: 25 },
    },
  },
})
