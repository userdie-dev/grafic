import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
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
