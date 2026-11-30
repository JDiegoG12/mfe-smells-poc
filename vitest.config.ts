import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Workspace level run: unit tests live inside the workspace packages.
    include: ['packages/**/*.{test,spec}.{ts,tsx}', 'evaluation/**/*.{test,spec}.ts'],
    exclude: ['**/node_modules/**', '**/dist/**', 'fixtures/**'],
    environment: 'node',
    reporters: ['default'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['packages/*/src/**/*.ts'],
      exclude: ['**/*.test.ts', '**/*.spec.ts', '**/dist/**'],
    },
  },
});
