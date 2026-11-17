import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',

    globalSetup: ['tests/global-setup.ts'],
    setupFiles: ['tests/setup.ts'],

    // All test files share ONE database, so they must run one after another.
    // Otherwise one file could empty the tables while another is using them.
    fileParallelism: false,

    hookTimeout: 30000,
    testTimeout: 15000,
  },
})