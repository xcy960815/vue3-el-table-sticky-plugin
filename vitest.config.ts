import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@plugin': resolve(__dirname, 'plugin'),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['plugin/__tests__/**/*.test.ts'],
    restoreMocks: true,
  },
});
