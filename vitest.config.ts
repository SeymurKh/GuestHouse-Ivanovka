import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  // Mirrors the "@/*" -> "src/*" alias from tsconfig.json, so tests can import
  // the same modules the app does (e.g. src/middleware.ts).
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['src/__tests__/**/*.test.ts'],
    coverage: {
      reporter: ['text', 'lcov'],
    },
  },
})
