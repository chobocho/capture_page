import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@shared': resolve(__dirname, 'src/shared'),
      '@types': resolve(__dirname, 'src/types'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.ts'],
      exclude: [
        'src/types/**',
        'src/background/service_worker.ts',
        'src/popup/popup.ts',
        'src/content/index.ts',
      ],
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
      },
    },
    setupFiles: ['tests/setup.ts'],
  },
});
